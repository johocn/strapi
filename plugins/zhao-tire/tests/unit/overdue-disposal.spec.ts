import overdueFactory from "../../server/src/services/overdue";
import paymentFactory from "../../server/src/services/payment";
import { addDays, todayDate } from "../../server/src/utils/overdue-billing";

const ORDER_UID = "plugin::zhao-tire.tire-order";
const CONFIG_UID = "plugin::zhao-tire.tire-config";
const PAYMENT_UID = "plugin::zhao-tire.tire-payment";
const STATION_UID = "plugin::zhao-tire.tire-station-message";
const HOLD_UID = "plugin::zhao-tire.tire-hold-fund";

const iso = (offsetDays: number): string =>
  `${addDays(todayDate(), offsetDays)}T12:00:00.000+08:00`;
const dateOnly = (offsetDays: number): string => addDays(todayDate(), offsetDays);

function matches(row: any, where: any): boolean {
  return Object.entries(where || {}).every(([key, value]: [string, any]) => {
    if (value && typeof value === "object" && "$ne" in value) {
      return row[key] !== value.$ne;
    }
    return row[key] === value;
  });
}

function createStrapi(orderInput: any = {}) {
  const order: any = {
    id: 1,
    orderNo: "XT-1",
    status: "stored",
    customerName: "张三",
    phone: "13800000000",
    plateNo: "辽A12345",
    amountTotal: 10000,
    paidAmount: 10000,
    paymentStatus: "paid",
    paymentMethod: "store_pay",
    freeDays: 180,
    freeUntil: dateOnly(-200),
    tireSets: 1,
    overdueFee: 0,
    overdueFeePayable: 0,
    overdueFeeWaived: 0,
    overdueFeePaid: 0,
    agreementAcceptedAt: iso(-260),
    agreementVersionOrder: "2026.01.01-1",
    agreementVersionInbound: "2026.01.01-1",
    timeline: [],
    ...orderInput,
  };

  const tables: Record<string, any[]> = {
    [ORDER_UID]: [order],
    [PAYMENT_UID]: [],
    [STATION_UID]: [],
    [HOLD_UID]: [],
  };

  let nextId = 1000;

  const strapi: any = {
    db: {
      query(uid: string) {
        const table = tables[uid] || (tables[uid] = []);
        const find = (where: any) => table.find((row) => matches(row, where));
        return {
          findOne: jest.fn(async ({ where }: any) => find(where) || null),
          findMany: jest.fn(async ({ where }: any = {}) =>
            table.filter((row) => matches(row, where || {}))
          ),
          count: jest.fn(async ({ where }: any = {}) =>
            table.filter((row) => matches(row, where || {})).length
          ),
          create: jest.fn(async ({ data }: any) => {
            const row = { id: nextId++, createdAt: iso(0), ...data };
            table.push(row);
            return row;
          }),
          update: jest.fn(async ({ where, data }: any) => {
            const row = find(where);
            if (!row) return null;
            Object.assign(row, data);
            return row;
          }),
        };
      },
    },
    plugin() {
      return {
        service(name: string) {
          if (name === "payment") return payment;
          if (name === "overdue") return overdue;
          return {};
        },
      };
    },
    log: { warn: jest.fn(), info: jest.fn(), error: jest.fn() },
    __tables: tables,
    __order: order,
  };

  const payment = paymentFactory({ strapi });
  const overdue = overdueFactory({ strapi });
  strapi.__payment = payment;
  strapi.__overdue = overdue;

  return strapi;
}

describe("逾期状态机", () => {
  test("非法跳转被拒：stored 不能直接进入 notice", async () => {
    const strapi = createStrapi({ status: "stored", freeUntil: dateOnly(-61) });
    await expect(
      strapi.__overdue.sendNotice("XT-1", { proofIds: [9] })
    ).rejects.toMatchObject({ code: "STATE_INVALID", status: 400 });
  });

  test("非法跳转被拒：已处置订单不能再次流转", async () => {
    const strapi = createStrapi({ status: "disposed" });
    await expect(
      strapi.__overdue.toPendingDisposal("XT-1")
    ).rejects.toMatchObject({ code: "STATE_INVALID", status: 400 });
  });

  test("逾期未满 30 天不能标记 overdue", async () => {
    const strapi = createStrapi({ status: "stored", freeUntil: dateOnly(-10) });
    await expect(strapi.__overdue.markOverdue("XT-1")).rejects.toMatchObject({
      code: "STATE_INVALID",
      status: 400,
      details: { overdueDays: 10 },
    });
  });

  test("逾期满 30 天标记 overdue 并写站内信（不写短信日志）", async () => {
    const strapi = createStrapi({ status: "stored", freeUntil: dateOnly(-40) });
    const result = await strapi.__overdue.markOverdue("XT-1");

    expect(result.status).toBe("overdue");
    expect(strapi.__order.status).toBe("overdue");
    expect(strapi.__tables[STATION_UID]).toHaveLength(1);
    expect(strapi.__tables[STATION_UID][0]).toMatchObject({
      type: "overdue",
      orderNo: "XT-1",
      status: "unread",
    });
  });
});

describe("逾期催告与处置前置校验", () => {
  test("逾期满 60 天但无凭证：拒绝催告", async () => {
    const strapi = createStrapi({ status: "overdue", freeUntil: dateOnly(-61) });
    await expect(strapi.__overdue.sendNotice("XT-1", {})).rejects.toMatchObject({
      code: "NOTICE_PROOF_REQUIRED",
      status: 400,
    });
  });

  test("缺少协议同意记录/版本：拒绝催告后的流程", async () => {
    const strapi = createStrapi({
      status: "overdue",
      freeUntil: dateOnly(-61),
      agreementAcceptedAt: null,
      agreementVersionOrder: null,
      agreementVersionInbound: null,
    });
    await expect(
      strapi.__overdue.sendNotice("XT-1", { proofIds: [7] })
    ).rejects.toMatchObject({ code: "AGREEMENT_MISSING", status: 400 });
  });

  test("催告成功：写入 60 日履行期与凭证", async () => {
    const strapi = createStrapi({ status: "overdue", freeUntil: dateOnly(-61) });
    const result = await strapi.__overdue.sendNotice("XT-1", { proofIds: [7] });

    expect(result.status).toBe("notice");
    expect(strapi.__order.noticeDeadline).toBe(addDays(todayDate(), 60));
    expect(strapi.__order.noticeProof).toEqual([{ id: 7 }]);
  });

  test("催告未满 60 日：拒绝进入待处置", async () => {
    const strapi = createStrapi({
      status: "notice",
      freeUntil: dateOnly(-90),
      noticeAt: iso(-30),
    });
    await expect(
      strapi.__overdue.toPendingDisposal("XT-1")
    ).rejects.toMatchObject({ code: "NOTICE_NOT_DUE", status: 400 });
  });

  test("催告满 60 日：允许进入待处置", async () => {
    const strapi = createStrapi({
      status: "notice",
      freeUntil: dateOnly(-120),
      noticeAt: iso(-61),
    });
    const result = await strapi.__overdue.toPendingDisposal("XT-1");
    expect(result.status).toBe("pending_disposal");
    expect(strapi.__order.status).toBe("pending_disposal");
  });
});

describe("上线闸门", () => {
  test("自动扫描只推进上线后入库订单，老单跳过", async () => {
    const strapi = createStrapi({
      status: "stored",
      freeUntil: dateOnly(-40),
      inboundAt: iso(-200),
    });
    strapi.__order.orderNo = "XT-OLD";
    strapi.__tables[ORDER_UID].push({
      ...strapi.__order,
      id: 2,
      orderNo: "XT-NEW",
      inboundAt: iso(0),
      timeline: [],
    });
    strapi.__tables[CONFIG_UID] = [
      { id: 1, overdueAutoStartDate: todayDate() },
    ];

    const stats = await strapi.__overdue.scan();
    expect(stats.autoStartDate).toBe(todayDate());
    expect(stats.overdue).toBe(1);
    expect(stats.skippedLegacy).toBe(1);

    const legacy = strapi.__tables[ORDER_UID].find(
      (row: any) => row.orderNo === "XT-OLD"
    );
    const fresh = strapi.__tables[ORDER_UID].find(
      (row: any) => row.orderNo === "XT-NEW"
    );
    expect(legacy.status).toBe("stored");
    expect(fresh.status).toBe("overdue");
  });

  test("起始日未配置时按当天生效，老单不自动推进", async () => {
    const strapi = createStrapi({
      status: "stored",
      freeUntil: dateOnly(-40),
      inboundAt: iso(-10),
    });
    const stats = await strapi.__overdue.scan();
    expect(stats.overdue).toBe(0);
    expect(stats.skippedLegacy).toBe(1);
    expect(strapi.__order.status).toBe("stored");
  });
});

describe("减免权限与留痕", () => {
  test("门店收银/仓管调用减免：403", async () => {
    const strapi = createStrapi({ status: "overdue", freeUntil: dateOnly(-40) });
    for (const role of ["tire-warehouse", "tire-cashier"]) {
      await expect(
        strapi.__overdue.deduct(
          "XT-1",
          { amount: 1000, reason: "客户协商" },
          { id: 9, name: "taikucun", roleCodes: [role] }
        )
      ).rejects.toMatchObject({ code: "FORBIDDEN", status: 403 });
    }
  });

  test("运营管理员可减免，且记录操作人/原因/原金额/减免后金额", async () => {
    const strapi = createStrapi({ status: "overdue", freeUntil: dateOnly(-40) });
    const result = await strapi.__overdue.deduct(
      "XT-1",
      { amount: 2000, reason: "老客户关怀" },
      { id: 8, name: "taiadmin", roleCodes: ["tire-admin"] }
    );

    expect(result.originalAmount).toBe(3600);
    expect(result.finalAmount).toBe(1600);
    expect(result.records[0]).toMatchObject({
      operatorId: 8,
      operatorName: "taiadmin",
      reason: "老客户关怀",
      deductedAmount: 2000,
      finalAmount: 1600,
    });
    expect(strapi.__order.overdueFeeWaived).toBe(2000);
  });
});

describe("处置所得抵扣与挂账", () => {
  const base = () => ({
    status: "pending_disposal",
    freeUntil: dateOnly(-200),
    noticeAt: iso(-61),
    amountTotal: 3000,
    paidAmount: 0,
    paymentStatus: "unpaid",
  });

  test("处置所得先冲未结逾期费与保管费", async () => {
    const strapi = createStrapi(base());
    const result = await strapi.__overdue.dispose(
      "XT-1",
      {
        method: "sale",
        amount: 40000,
        approver: "taiadmin",
        proofIds: [11],
        remark: "变卖完成",
      },
      { id: 8, name: "taiadmin", roleCodes: ["tire-admin"] }
    );

    expect(result.status).toBe("disposed");
    expect(result.settlement).toMatchObject({
      disposalAmount: 40000,
      overdueFeePayable: 30000,
      offsetOverdue: 30000,
      offsetStorage: 3000,
      offsetTotal: 33000,
      holdAmount: 7000,
    });
    expect(strapi.__order.overdueFeePaid).toBe(30000);
    expect(strapi.__order.paidAmount).toBe(3000);
    expect(strapi.__order.paymentStatus).toBe("paid");
    expect(strapi.__order.status).toBe("disposed");
    expect(strapi.__tables[HOLD_UID]).toHaveLength(1);
    expect(strapi.__tables[HOLD_UID][0]).toMatchObject({
      orderNo: "XT-1",
      amount: 7000,
      claimedAmount: 0,
      status: "held",
    });
    // 处置抵扣流水独立落库
    expect(strapi.__tables[PAYMENT_UID].length).toBeGreaterThanOrEqual(2);
  });

  test("处置所得不足抵扣：不产生挂账", async () => {
    const strapi = createStrapi(base());
    const result = await strapi.__overdue.dispose(
      "XT-1",
      { method: "scrap", amount: 5000, approver: "taiadmin", proofIds: [12] },
      { id: 8, name: "taiadmin", roleCodes: ["tire-admin"] }
    );

    expect(result.settlement).toMatchObject({
      offsetOverdue: 5000,
      offsetStorage: 0,
      holdAmount: 0,
    });
    expect(strapi.__tables[HOLD_UID]).toHaveLength(0);
    expect(strapi.__order.overdueFeePaid).toBe(5000);
    expect(strapi.__order.paidAmount).toBe(0);
  });

  test("挂账 1 年内可申领，重复申领被拒", async () => {
    const strapi = createStrapi(base());
    await strapi.__overdue.dispose(
      "XT-1",
      { method: "sale", amount: 40000, approver: "taiadmin", proofIds: [13] },
      { id: 8, name: "taiadmin", roleCodes: ["tire-admin"] }
    );
    const fund = strapi.__tables[HOLD_UID][0];

    const claimed = await strapi.__overdue.claimHoldFund(
      fund.id,
      { note: "客户已领取" },
      { id: 8, name: "taiadmin", roleCodes: ["tire-admin"] }
    );
    expect(claimed).toMatchObject({ claimedAmount: 7000, remaining: 0, status: "claimed" });

    await expect(
      strapi.__overdue.claimHoldFund(fund.id, {}, { roleCodes: ["tire-admin"] })
    ).rejects.toMatchObject({ code: "HOLD_NOT_CLAIMABLE", status: 400 });
  });
});
