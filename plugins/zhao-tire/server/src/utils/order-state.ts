/**
 * 订单主状态机（含逾期处置分支）
 *
 * stored → overdue → notice → pending_disposal → disposed
 * 只允许前进，禁止回退；取货仍可走 pending_outbound → completed。
 */
export const ORDER_STATUS_TRANSITIONS: Record<string, string[]> = {
  pending_accept: ["accepted", "rejected", "canceled"],
  accepted: ["stored"],
  stored: ["pending_outbound", "overdue"],
  pending_outbound: ["completed"],
  overdue: ["pending_outbound", "notice", "completed"],
  notice: ["pending_disposal", "completed"],
  pending_disposal: ["disposed"],
  disposed: [],
  completed: [],
  rejected: [],
  canceled: [],
};

export const OVERDUE_STATUSES = ["overdue", "notice", "pending_disposal"];

export const canTransition = (from: string, to: string): boolean =>
  (ORDER_STATUS_TRANSITIONS[String(from || "")] || []).includes(String(to));

export const assertTransition = (
  from: string,
  to: string,
  createError: (code: any, status: number, message: string) => any
): void => {
  if (!canTransition(from, to)) {
    throw createError(
      "STATE_INVALID",
      400,
      `不允许的状态流转：${from || "-"} → ${to}`
    );
  }
};

/** 处置前置校验：必须有同意时间，且入库/下单版本至少一个非空 */
export const assertAgreementReady = (
  order: any,
  createError: (code: any, status: number, message: string, details?: unknown) => any
): void => {
  const acceptedAt = order?.agreementAcceptedAt;
  const version =
    String(order?.agreementVersionInbound || "").trim() ||
    String(order?.agreementVersionOrder || "").trim();
  if (!acceptedAt || !version) {
    throw createError(
      "AGREEMENT_MISSING",
      400,
      "缺少协议同意记录或条款版本，不能进入催告之后的流程",
      {
        agreementAcceptedAt: acceptedAt || null,
        agreementVersionInbound: order?.agreementVersionInbound || null,
        agreementVersionOrder: order?.agreementVersionOrder || null,
      }
    );
  }
};

/** 处置判定使用的条款版本：入库版本优先，缺失回退下单版本 */
export const resolveAgreementVersion = (order: any): string =>
  String(order?.agreementVersionInbound || "").trim() ||
  String(order?.agreementVersionOrder || "").trim();
