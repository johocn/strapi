import type { Core } from "@strapi/strapi";
import { createError } from "../utils/errors";
import {
  addDays,
  buildOverdueQuote,
  resolveFreeDays,
  resolveSets,
  todayDate,
  type OverdueQuote,
} from "../utils/overdue-billing";
import {
  assertAgreementReady,
  assertTransition,
  resolveAgreementVersion,
} from "../utils/order-state";

const ORDER_UID = "plugin::zhao-tire.tire-order";
const CONFIG_UID = "plugin::zhao-tire.tire-config";
const STATION_UID = "plugin::zhao-tire.tire-station-message";
const HOLD_UID = "plugin::zhao-tire.tire-hold-fund";
const FULL_ROLES = ["strapi-super-admin", "tire-admin"];
const DISPOSAL_METHODS = ["discount", "sale", "scrap"];
const NOTICE_PERIOD_DAYS = 60;
const HOLD_PERIOD_DAYS = 365;

export type Actor = {
  id?: number;
  name?: string;
  roleCodes?: string[];
};

const toInt = (value: unknown, fallback = 0): number => {
  const num = Number(value);
  return Number.isFinite(num) ? Math.trunc(num) : fallback;
};

const dayOnly = (value: unknown): string => {
  const text = String(value || "").trim();
  if (!text) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
  // 时间戳统一按 Asia/Shanghai 取日期，避免 UTC 与本地日期跨天误判
  const parsed = new Date(text);
  return Number.isNaN(parsed.getTime()) ? text.slice(0, 10) : todayDate(parsed);
};

/**
 * 上线闸门：自动推进只作用于「起始日之后入库」的订单。
 * 未配置 overdueAutoStartDate 时取当天，即仅上线后新入库的订单自动推进；
 * 上线前的老订单一律跳过，只能人工操作。
 */
const resolveAutoStartDate = (config: any): string =>
  dayOnly(config?.overdueAutoStartDate) || todayDate();

const canAutoAdvance = (order: any, gate: string): boolean => {
  const inbound = dayOnly(order?.inboundAt);
  return Boolean(inbound) && inbound >= gate;
};

const isFullAccess = (actor?: Actor): boolean =>
  (actor?.roleCodes || []).some((code) => FULL_ROLES.includes(code));

const requireFullAccess = (actor: Actor | undefined, message: string): void => {
  if (!isFullAccess(actor)) {
    throw createError("FORBIDDEN", 403, message);
  }
};

const appendTimeline = (
  order: any,
  event: string,
  detail?: string,
  operatorId?: number
) => [
  ...(order.timeline || []),
  {
    at: new Date().toISOString(),
    event,
    ...(operatorId ? { operatorId } : {}),
    ...(detail ? { detail } : {}),
  },
];

const getOrder = async (strapi: Core.Strapi, orderNo: string): Promise<any> => {
  const order = await strapi.db.query(ORDER_UID).findOne({
    where: { orderNo: String(orderNo || "") },
  });
  if (!order) throw createError("ORDER_NOT_FOUND", 404, "订单不存在");
  return order;
};

/** 逾期天数与计费快照（纯计算，不落库） */
export const quoteOrder = (order: any, outboundDate?: string): OverdueQuote => {
  const snapshot = order?.packageSnapshot || {};
  const freeDays =
    toInt(order?.freeDays) > 0 ? toInt(order?.freeDays) : resolveFreeDays(snapshot);
  return buildOverdueQuote({
    freeUntil: order?.freeUntil || order?.expireAt,
    freeDays,
    outboundDate: outboundDate || todayDate(),
    sets: toInt(order?.tireSets) > 0 ? toInt(order?.tireSets) : resolveSets(1),
  });
};

export const settlementOf = (order: any, quote: OverdueQuote) => {
  const feeOriginal = order?.overdueSettledAt
    ? toInt(order?.overdueFee)
    : quote.fee;
  const waived = Math.min(toInt(order?.overdueFeeWaived), feeOriginal);
  const payable = Math.max(0, feeOriginal - waived);
  const paid = Math.max(0, toInt(order?.overdueFeePaid));
  const overdueUnpaid = Math.max(0, payable - paid);
  const storageUnpaid = Math.max(0, toInt(order?.amountTotal) - toInt(order?.paidAmount));

  return {
    quote,
    feeOriginal,
    waived,
    payable,
    paid,
    overdueUnpaid,
    storageUnpaid,
    totalUnpaid: overdueUnpaid + storageUnpaid,
  };
};

const pushStationMessage = async (
  strapi: Core.Strapi,
  params: {
    type: string;
    order: any;
    title: string;
    content: string;
    level?: "info" | "warning" | "urgent";
    operatorId?: number;
    meta?: any;
  }
): Promise<void> => {
  try {
    const data: any = {
      type: params.type,
      title: params.title,
      content: params.content,
      level: params.level || "info",
      status: "unread",
      orderNo: params.order?.orderNo || null,
      orderId: params.order?.id || null,
      customerPhone: params.order?.phone || null,
      meta: params.meta || null,
    };
    if (params.order?.id) data.order = { id: params.order.id };
    if (params.operatorId) data.operator = { id: params.operatorId };
    await strapi.db.query(STATION_UID).create({ data });
  } catch (error) {
    strapi.log.warn(`[zhao-tire] 站内信写入失败：${error}`);
  }
};

const noticeText = (order: any, deadline: string, overdueDays: number): string =>
  `【寄存逾期催告】订单 ${order.orderNo}（${order.customerName}，${order.plateNo || "未登记车牌"}）` +
  `已逾期 ${overdueDays} 天。请于 ${deadline} 前（自本催告送达之日起 60 日内）到店办理取货并结清保管费与逾期费；` +
  `逾期未办理的，将按寄存协议进入处置流程。`;

export const createOverdueService = ({ strapi }: { strapi: Core.Strapi }) => {
  const service = {
    quote(order: any, outboundDate?: string) {
      const billing = quoteOrder(order, outboundDate);
      return {
        orderNo: order?.orderNo,
        status: order?.status,
        agreementAcceptedAt: order?.agreementAcceptedAt || null,
        agreementVersionResolved: resolveAgreementVersion(order) || null,
        billing,
        settlement: settlementOf(order, billing),
      };
    },

    async getQuote(orderNo: string, outboundDate?: string) {
      const order: any = await getOrder(strapi, orderNo);
      return service.quote(order, outboundDate);
    },

    /** 逾期 30 天：写入逾期状态并发站内信 */
    async markOverdue(orderNo: string, actor?: Actor) {
      const order: any = await getOrder(strapi, orderNo);
      assertTransition(order.status, "overdue", createError);
      const quote = quoteOrder(order, todayDate());
      if (quote.days < 30) {
        throw createError("STATE_INVALID", 400, "未满逾期 30 天，不能标记为逾期", {
          overdueDays: quote.days,
        });
      }

      const overdueAt = new Date().toISOString();
      const timeline = appendTimeline(
        order,
        "overdue",
        `逾期 ${quote.days} 天，应计逾期费 ${quote.fee} 分`,
        actor?.id
      );
      const updated: any = await strapi.db.query(ORDER_UID).update({
        where: { id: order.id },
        data: {
          status: "overdue",
          overdueAt,
          overdueDays: quote.days,
          overdueFee: quote.fee,
          overdueQuote: quote,
          timeline,
        },
      });

      await pushStationMessage(strapi, {
        type: "overdue",
        order,
        title: "寄存订单已逾期",
        content:
          `订单 ${order.orderNo} 已逾期 ${quote.days} 天，应计逾期费 ${quote.fee} 分（单套 ${quote.feePerSet} 分，封顶 ${quote.capPerSet} 分）。` +
          `请尽快联系客户取货。`,
        level: "warning",
        operatorId: actor?.id,
      });

      return {
        orderNo: order.orderNo,
        status: "overdue",
        overdueAt,
        billing: quote,
        order: updated,
      };
    },

    /**
     * 逾期结算（取货时一次性计算）
     * - 传入 paymentMethod 时按所选渠道登记后台收款（套餐未结 + 逾期费）
     * - 未传且仍有未结金额时抛出 PAYMENT_REQUIRED
     */
    async settle(
      orderNo: string,
      payload: any = {},
      actor?: Actor
    ) {
      const order: any = await getOrder(strapi, orderNo);
      if (["disposed", "completed", "rejected", "canceled"].includes(order.status)) {
        throw createError("STATE_INVALID", 400, "当前订单状态不可结算");
      }

      if (order.overdueSettledAt) {
        const frozen: OverdueQuote = order.overdueQuote || quoteOrder(order);
        return {
          duplicated: true,
          orderNo: order.orderNo,
          paymentMethod: order.paymentMethod,
          billing: frozen,
          settlement: settlementOf(order, frozen),
          payments: [],
        };
      }

      const method = String(
        payload.paymentMethod || payload.method || order.paymentMethod || "store_pay"
      );
      const quote = quoteOrder(order, payload.outboundDate);
      const settlement = settlementOf(order, quote);

      if (settlement.totalUnpaid > 0 && !payload.paymentMethod && !payload.method) {
        throw createError("PAYMENT_REQUIRED", 400, "订单尚未结清，请先完成收款", {
          storageUnpaid: settlement.storageUnpaid,
          overdueUnpaid: settlement.overdueUnpaid,
          overdueDays: quote.days,
          overdueFee: quote.fee,
        });
      }

      // 先落逾期计费快照，后续收款按快照金额校验
      const settledAt = order.overdueSettledAt || new Date().toISOString();
      await strapi.db.query(ORDER_UID).update({
        where: { id: order.id },
        data: {
          overdueDays: quote.days,
          overdueFee: quote.fee,
          overdueFeePayable: settlement.payable,
          overdueQuote: order.overdueQuote || quote,
          overdueSettledAt: settledAt,
        },
      });

      const paymentService: any = strapi.plugin("zhao-tire").service("payment");
      const created: any[] = [];
      let overdueCollected = 0;

      if (settlement.storageUnpaid > 0) {
        const result = await paymentService.recordManual({
          order,
          amount: settlement.storageUnpaid,
          channel: method,
          category: "package",
          idempotencyKey: `pickup:${order.orderNo}:package:${settlement.storageUnpaid}`,
          operatorId: actor?.id,
          operatorName: actor?.name,
          note: "取货结算：套餐/增值未结清部分",
        });
        created.push(result.payment);
      }

      if (settlement.overdueUnpaid > 0) {
        const fresh: any = await getOrder(strapi, orderNo);
        const result = await paymentService.recordOverdueFee({
          order: fresh,
          amount: settlement.overdueUnpaid,
          channel: method,
          idempotencyKey: `pickup:${order.orderNo}:overdue:${settlement.overdueUnpaid}`,
          operatorId: actor?.id,
          operatorName: actor?.name,
          note: "取货结算：逾期费（独立流水）",
        });
        created.push(result.payment);
        if (!result.duplicated) overdueCollected = settlement.overdueUnpaid;
      }

      const latest: any = await getOrder(strapi, orderNo);
      const paidFee = Math.min(
        settlement.payable,
        toInt(latest.overdueFeePaid) + overdueCollected
      );
      const timeline = appendTimeline(
        latest,
        "overdue_settled",
        `逾期 ${quote.days} 天，应计 ${quote.fee} 分，减免 ${settlement.waived} 分，应收 ${settlement.payable} 分，已收 ${paidFee} 分`,
        actor?.id
      );
      const updated: any = await strapi.db.query(ORDER_UID).update({
        where: { id: latest.id },
        data: {
          overdueDays: quote.days,
          overdueFee: quote.fee,
          overdueFeePayable: settlement.payable,
          overdueFeePaid: paidFee,
          overdueQuote: latest.overdueQuote || quote,
          overdueSettledAt: settledAt,
          timeline,
        },
      });

      return {
        orderNo: order.orderNo,
        paymentMethod: method,
        billing: quote,
        settlement: {
          ...settlementOf(updated, quote),
          paidFee,
        },
        payments: created.map((item: any) => ({
          paymentNo: item?.paymentNo,
          amount: item?.amount,
          category: item?.category,
          channel: item?.channel,
        })),
      };
    },

    /** 减免：仅运营管理员（tire-admin / 超管），必须留痕 */
    async deduct(
      orderNo: string,
      payload: any = {},
      actor?: Actor
    ) {
      requireFullAccess(actor, "无减免权限（仅运营管理员可减免逾期费）");
      const order: any = await getOrder(strapi, orderNo);
      if (["disposed", "completed", "rejected", "canceled"].includes(order.status)) {
        throw createError("STATE_INVALID", 400, "当前订单状态不可减免");
      }

      const amount = toInt(payload.amount);
      const reason = String(payload.reason || "").trim();
      if (amount <= 0) {
        throw createError("VALIDATION_FAILED", 400, "减免金额必须大于 0");
      }
      if (!reason) {
        throw createError("VALIDATION_FAILED", 400, "请填写减免原因");
      }

      const quote = quoteOrder(order, payload.outboundDate);
      const feeOriginal = order.overdueSettledAt
        ? toInt(order.overdueFee)
        : quote.fee;
      const waived = toInt(order.overdueFeeWaived);
      if (waived + amount > feeOriginal) {
        throw createError("AMOUNT_EXCEEDED", 400, "减免金额超过应计逾期费", {
          feeOriginal,
          waived,
          amount,
        });
      }

      const finalAmount = Math.max(0, feeOriginal - waived - amount);
      const records = [
        ...(order.overdueDeductions || []),
        {
          at: new Date().toISOString(),
          operatorId: actor?.id || null,
          operatorName: actor?.name || null,
          reason,
          originalAmount: feeOriginal - waived,
          deductedAmount: amount,
          finalAmount,
        },
      ];
      const timeline = appendTimeline(
        order,
        "overdue_deducted",
        `减免 ${amount} 分，原因：${reason}；减免后应收 ${finalAmount} 分`,
        actor?.id
      );

      const updated: any = await strapi.db.query(ORDER_UID).update({
        where: { id: order.id },
        data: {
          overdueFee: feeOriginal,
          overdueFeeWaived: waived + amount,
          overdueFeePayable: finalAmount,
          overdueDeductions: records,
          overdueQuote: order.overdueQuote || quote,
          timeline,
        },
      });

      return {
        orderNo: order.orderNo,
        originalAmount: feeOriginal - waived,
        deductedAmount: amount,
        finalAmount,
        records,
        order: updated,
      };
    },

    /** 催告：逾期满 60 天，必须留凭证；重复调用仅补传凭证 */
    async sendNotice(
      orderNo: string,
      payload: any = {},
      actor?: Actor,
      options: { system?: boolean } = {}
    ) {
      const order: any = await getOrder(strapi, orderNo);
      const proofIds = Array.from(
        new Set<number>(
          (Array.isArray(payload.proofIds) ? payload.proofIds : [])
            .map((id: unknown) => Number(id))
            .filter((id: number) => Number.isInteger(id) && id > 0)
        )
      );

      if (order.status === "notice") {
        const timeline = appendTimeline(
          order,
          "notice_proof",
          `补传催告凭证 ${proofIds.length} 张`,
          actor?.id
        );
        const updated = await strapi.db.query(ORDER_UID).update({
          where: { id: order.id },
          data: {
            ...(proofIds.length > 0 ? { noticeProof: proofIds.map((id) => ({ id })) } : {}),
            ...(payload.content ? { noticeContent: String(payload.content) } : {}),
            timeline,
          },
        });
        return { orderNo: order.orderNo, status: "notice", order: updated };
      }

      assertTransition(order.status, "notice", createError);
      assertAgreementReady(order, createError);
      const quote = quoteOrder(order, todayDate());
      if (quote.days < 60) {
        throw createError("NOTICE_NOT_DUE", 400, "逾期未满 60 天，不能发送催告", {
          overdueDays: quote.days,
        });
      }
      if (!options.system && proofIds.length === 0) {
        throw createError(
          "NOTICE_PROOF_REQUIRED",
          400,
          "请上传催告凭证（书面催告/邮寄/短信截图等）"
        );
      }

      const noticeAt = new Date().toISOString();
      const noticeDeadline = addDays(todayDate(), NOTICE_PERIOD_DAYS);
      const content =
        String(payload.content || "").trim() ||
        noticeText(order, noticeDeadline, quote.days);
      const timeline = appendTimeline(
        order,
        "notice",
        `已发书面催告，履行期至 ${noticeDeadline}`,
        actor?.id
      );

      const updated: any = await strapi.db.query(ORDER_UID).update({
        where: { id: order.id },
        data: {
          status: "notice",
          noticeAt,
          noticeDeadline,
          noticeContent: content,
          ...(proofIds.length > 0 ? { noticeProof: proofIds.map((id) => ({ id })) } : {}),
          ...(actor?.id ? { noticeOperator: { id: actor.id } } : {}),
          timeline,
        },
      });

      await pushStationMessage(strapi, {
        type: "notice",
        order,
        title: "寄存逾期催告已发出",
        content,
        level: "urgent",
        operatorId: actor?.id,
        meta: { noticeDeadline, agreementVersion: resolveAgreementVersion(order) },
      });

      return {
        orderNo: order.orderNo,
        status: "notice",
        noticeAt,
        noticeDeadline,
        agreementVersion: resolveAgreementVersion(order),
        billing: quote,
        order: updated,
      };
    },

    /** 催告满 60 日仍未取 → pending_disposal（强制校验） */
    async toPendingDisposal(
      orderNo: string,
      payload: any = {},
      actor?: Actor,
      options: { system?: boolean } = {}
    ) {
      const order: any = await getOrder(strapi, orderNo);
      assertTransition(order.status, "pending_disposal", createError);
      assertAgreementReady(order, createError);

      if (!order.noticeAt) {
        throw createError("NOTICE_NOT_DUE", 400, "尚未发送催告，不能进入待处置");
      }
      const noticeAtMs = Date.parse(String(order.noticeAt));
      const deadlineMs = noticeAtMs + NOTICE_PERIOD_DAYS * 86400000;
      if (Number.isNaN(noticeAtMs) || Date.now() < deadlineMs) {
        throw createError("NOTICE_NOT_DUE", 400, "催告未满 60 日，拒绝进入待处置", {
          noticeAt: order.noticeAt,
          noticeDeadline: order.noticeDeadline || null,
          requiredBy: new Date(deadlineMs).toISOString(),
        });
      }

      const pendingDisposalAt = new Date().toISOString();
      const timeline = appendTimeline(
        order,
        "pending_disposal",
        "催告满 60 日仍未取货，转入待处置",
        actor?.id
      );
      const updated: any = await strapi.db.query(ORDER_UID).update({
        where: { id: order.id },
        data: {
          status: "pending_disposal",
          pendingDisposalAt,
          timeline,
        },
      });

      await pushStationMessage(strapi, {
        type: "pending_disposal",
        order,
        title: "订单转入待处置",
        content: `订单 ${order.orderNo} 催告满 60 日仍未取货，已转入待处置，请登记处置结果。`,
        level: "urgent",
        operatorId: actor?.id,
      });

      return {
        orderNo: order.orderNo,
        status: "pending_disposal",
        pendingDisposalAt,
        order: updated,
      };
    },

    /** 处置登记：方式 / 金额 / 审批人 / 凭证 / 备注；所得先冲欠费，余款挂账 1 年 */
    async dispose(orderNo: string, payload: any = {}, actor?: Actor) {
      const order: any = await getOrder(strapi, orderNo);
      assertTransition(order.status, "disposed", createError);
      assertAgreementReady(order, createError);

      const method = String(payload.method || "").trim();
      if (!DISPOSAL_METHODS.includes(method)) {
        throw createError("VALIDATION_FAILED", 400, "处置方式不合法（折价/变卖/报废）");
      }
      const amount = toInt(payload.amount);
      if (amount < 0) {
        throw createError("VALIDATION_FAILED", 400, "处置金额不合法");
      }
      const approver = String(payload.approver || "").trim();
      if (!approver) {
        throw createError("VALIDATION_FAILED", 400, "请填写处置审批人");
      }
      const proofIds = Array.from(
        new Set<number>(
          (Array.isArray(payload.proofIds) ? payload.proofIds : [])
            .map((id: unknown) => Number(id))
            .filter((id: number) => Number.isInteger(id) && id > 0)
        )
      );
      if (proofIds.length === 0) {
        throw createError("VALIDATION_FAILED", 400, "请至少上传一张处置凭证");
      }

      const quote = quoteOrder(order, todayDate());
      const settlement = settlementOf(order, quote);
      const proceeds = amount;
      const offsetOverdue = Math.min(proceeds, settlement.overdueUnpaid);
      const offsetStorage = Math.min(
        proceeds - offsetOverdue,
        settlement.storageUnpaid
      );
      const holdAmount = Math.max(
        0,
        proceeds - offsetOverdue - offsetStorage
      );

      const paymentService: any = strapi.plugin("zhao-tire").service("payment");
      const payments: any[] = [];
      if (offsetStorage > 0) {
        payments.push(
          await paymentService.recordOffset({
            order,
            amount: offsetStorage,
            feeType: "order",
            idempotencyKey: `disposal:${order.orderNo}:storage:${offsetStorage}`,
            operatorId: actor?.id,
            operatorName: actor?.name,
            note: "处置所得抵扣未结保管费",
          })
        );
      }
      if (offsetOverdue > 0) {
        payments.push(
          await paymentService.recordOffset({
            order,
            amount: offsetOverdue,
            feeType: "overdue",
            idempotencyKey: `disposal:${order.orderNo}:overdue:${offsetOverdue}`,
            operatorId: actor?.id,
            operatorName: actor?.name,
            note: "处置所得抵扣未结逾期费",
          })
        );
      }

      const latest: any = await getOrder(strapi, orderNo);
      const disposedAt = new Date().toISOString();
      const holdUntil = addDays(todayDate(), HOLD_PERIOD_DAYS);
      const paidAmount = Math.min(
        toInt(latest.amountTotal),
        toInt(latest.paidAmount) + offsetStorage
      );
      const paymentStatus =
        toInt(latest.amountTotal) <= 0 || paidAmount >= toInt(latest.amountTotal)
          ? "paid"
          : paidAmount > 0
            ? "deposit_paid"
            : "unpaid";
      const overdueFeePaid = Math.min(
        settlement.payable,
        settlement.paid + offsetOverdue
      );

      const disposal = {
        method,
        amount,
        approver,
        proofIds,
        agreementVersion: resolveAgreementVersion(order),
        remark: String(payload.remark || "").trim() || null,
        operatorId: actor?.id || null,
        operatorName: actor?.name || null,
        disposedAt,
        holdUntil,
      };
      const settlementRecord = {
        disposalAmount: amount,
        overdueFeeOriginal: settlement.feeOriginal,
        overdueFeeWaived: settlement.waived,
        overdueFeePayable: settlement.payable,
        overdueFeeUnpaid: settlement.overdueUnpaid,
        storageUnpaid: settlement.storageUnpaid,
        offsetOverdue,
        offsetStorage,
        offsetTotal: offsetOverdue + offsetStorage,
        holdAmount,
        holdUntil,
        payments: payments.map((item) => ({
          paymentNo: item?.paymentNo,
          amount: item?.amount,
          category: item?.category,
        })),
      };
      const timeline = appendTimeline(
        latest,
        "disposed",
        `处置完成：${method}，所得 ${amount} 分，抵扣 ${offsetOverdue + offsetStorage} 分，挂账 ${holdAmount} 分至 ${holdUntil}`,
        actor?.id
      );

      const updated: any = await strapi.db.query(ORDER_UID).update({
        where: { id: latest.id },
        data: {
          status: "disposed",
          disposedAt,
          disposal,
          disposalProof: proofIds.map((id) => ({ id })),
          ...(actor?.id ? { disposalOperator: { id: actor.id } } : {}),
          settlement: settlementRecord,
          overdueFee: settlement.feeOriginal,
          overdueFeePayable: settlement.payable,
          overdueFeePaid: overdueFeePaid,
          overdueSettledAt: latest.overdueSettledAt || new Date().toISOString(),
          paidAmount,
          paymentStatus,
          timeline,
        },
      });

      if (holdAmount > 0) {
        await strapi.db.query(HOLD_UID).create({
          data: {
            orderNo: order.orderNo,
            orderId: order.id,
            amount: holdAmount,
            claimedAmount: 0,
            status: "held",
            expireAt: `${holdUntil}T23:59:59.999+08:00`,
            note: `处置所得余款挂账（${method}）`,
            operator: actor?.id ? { id: actor.id } : null,
          },
        });
      }

      await pushStationMessage(strapi, {
        type: "disposal",
        order,
        title: "处置登记完成",
        content:
          `订单 ${order.orderNo} 已处置（${method}），所得 ${amount} 分，` +
          `抵扣逾期费 ${offsetOverdue} 分、保管费 ${offsetStorage} 分，余款挂账 ${holdAmount} 分。`,
        level: "urgent",
        operatorId: actor?.id,
        meta: settlementRecord,
      });

      return {
        orderNo: order.orderNo,
        status: "disposed",
        disposedAt,
        disposal,
        settlement: settlementRecord,
        order: updated,
      };
    },

    async findHoldFunds(query: any = {}) {
      const page = Math.max(1, Number(query.page) || 1);
      const pageSize = Math.min(100, Math.max(1, Number(query.pageSize) || 20));
      const where: any = {};
      if (query.status) where.status = String(query.status);
      if (query.orderNo) where.orderNo = { $containsi: String(query.orderNo) };

      const [rows, total] = await Promise.all([
        strapi.db.query(HOLD_UID).findMany({
          where,
          orderBy: { id: "DESC" },
          limit: pageSize,
          offset: (page - 1) * pageSize,
        }),
        strapi.db.query(HOLD_UID).count({ where }),
      ]);

      return {
        data: rows,
        pagination: {
          page,
          pageSize,
          total,
          pageCount: Math.ceil(total / pageSize),
        },
      };
    },

    async claimHoldFund(id: unknown, payload: any = {}, actor?: Actor) {
      const fundId = Number(id);
      if (!Number.isInteger(fundId) || fundId <= 0) {
        throw createError("VALIDATION_FAILED", 400, "挂账记录 id 不合法");
      }
      const fund: any = await strapi.db.query(HOLD_UID).findOne({
        where: { id: fundId },
      });
      if (!fund) throw createError("ORDER_NOT_FOUND", 404, "挂账记录不存在");
      if (fund.status !== "held") {
        throw createError("HOLD_NOT_CLAIMABLE", 400, "该挂账记录已申领或已过期");
      }
      const expireAt = Date.parse(String(fund.expireAt || ""));
      if (!Number.isNaN(expireAt) && Date.now() > expireAt) {
        throw createError("HOLD_NOT_CLAIMABLE", 400, "挂账已超过 1 年保留期");
      }

      const amount = Math.min(
        toInt(fund.amount),
        toInt(payload.amount) > 0 ? toInt(payload.amount) : toInt(fund.amount)
      );
      const claimedAmount = Math.min(
        toInt(fund.amount),
        toInt(fund.claimedAmount) + amount
      );
      const status = claimedAmount >= toInt(fund.amount) ? "claimed" : "held";
      const claimedAt = new Date().toISOString();
      const updated: any = await strapi.db.query(HOLD_UID).update({
        where: { id: fund.id },
        data: {
          claimedAmount,
          status,
          claimedAt,
          claimNote: String(payload.note || "").trim() || null,
          ...(actor?.id ? { claimOperator: { id: actor.id } } : {}),
        },
      });

      try {
        const order: any = await strapi.db.query(ORDER_UID).findOne({
          where: { orderNo: fund.orderNo },
        });
        if (order) {
          await strapi.db.query(ORDER_UID).update({
            where: { id: order.id },
            data: {
              timeline: appendTimeline(
                order,
                "hold_claimed",
                `挂账申领 ${amount} 分，剩余 ${Math.max(0, toInt(fund.amount) - claimedAmount)} 分`,
                actor?.id
              ),
            },
          });
        }
      } catch (error) {
        strapi.log.warn(`[zhao-tire] 挂账申领时间线写入失败：${error}`);
      }

      return {
        id: fund.id,
        claimedAmount,
        remaining: toInt(fund.amount) - claimedAmount,
        status,
        order: updated,
      };
    },

    /** 每日扫描：自动结束免费期 30 天进入逾期，并提示运营催告/处置（受上线闸门约束） */
    async scan(): Promise<{
      overdue: number;
      reminders: number;
      skippedLegacy: number;
      autoStartDate: string;
    }> {
      const today = todayDate();
      let overdueCount = 0;
      let reminders = 0;
      let skippedLegacy = 0;

      let config: any = null;
      try {
        config = await strapi.db.query(CONFIG_UID).findOne({});
      } catch (error) {
        strapi.log.warn(`[zhao-tire] 读取上线闸门配置失败：${error}`);
      }
      const gate = resolveAutoStartDate(config);

      const stored = await strapi.db.query(ORDER_UID).findMany({
        where: { status: "stored" },
      });
      for (const order of stored) {
        if (!canAutoAdvance(order, gate)) {
          skippedLegacy += 1;
          continue;
        }
        const quote = quoteOrder(order, today);
        if (quote.days >= 30) {
          try {
            await service.markOverdue(order.orderNo);
            overdueCount += 1;
          } catch (error) {
            strapi.log.warn(`[zhao-tire] 自动转逾期失败（${order.orderNo}）：${error}`);
          }
        }
      }

      const overdue = await strapi.db.query(ORDER_UID).findMany({
        where: { status: "overdue" },
      });
      for (const order of overdue) {
        if (!canAutoAdvance(order, gate)) {
          skippedLegacy += 1;
          continue;
        }
        const quote = quoteOrder(order, today);
        if (quote.days < 60) continue;
        try {
          const ready = Boolean(
            order.agreementAcceptedAt &&
              (String(order.agreementVersionInbound || "").trim() ||
                String(order.agreementVersionOrder || "").trim())
          );
          await pushStationMessage(strapi, {
            type: "notice",
            order,
            title: ready ? "催告待办：逾期已满 60 天" : "协议信息缺失，无法催告",
            content: ready
              ? `订单 ${order.orderNo} 已逾期 ${quote.days} 天，请上传书面催告凭证并发送催告。`
              : `订单 ${order.orderNo} 缺少协议同意时间或条款版本，按口径不得进入催告后的处置流程，请人工核对。`,
            level: "urgent",
          });
          reminders += 1;
        } catch (error) {
          strapi.log.warn(`[zhao-tire] 催告提醒失败（${order.orderNo}）：${error}`);
        }
      }

      const notice = await strapi.db.query(ORDER_UID).findMany({
        where: { status: "notice" },
      });
      for (const order of notice) {
        if (!canAutoAdvance(order, gate)) {
          skippedLegacy += 1;
          continue;
        }
        const noticeAtMs = Date.parse(String(order.noticeAt || ""));
        if (Number.isNaN(noticeAtMs)) continue;
        if (Date.now() < noticeAtMs + NOTICE_PERIOD_DAYS * 86400000) continue;
        try {
          await service.toPendingDisposal(order.orderNo, {}, undefined, { system: true });
          reminders += 1;
        } catch (error) {
          strapi.log.warn(
            `[zhao-tire] 自动转待处置失败（${order.orderNo}）：${error}`
          );
        }
      }

      return {
        overdue: overdueCount,
        reminders,
        skippedLegacy,
        autoStartDate: gate,
      };
    },
  };

  return service;
};

export default createOverdueService;
