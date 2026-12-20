import {
  DEFAULT_FREE_DAYS,
  GRACE_DAYS,
  calcOverdueFee,
  calcOverdueFeePerSet,
  buildOverdueQuote,
  resolveFreeDays,
  resolveSets,
} from "../../server/src/utils/overdue-billing";

describe("逾期计费：免费期与套餐", () => {
  test("套餐未定义免费期时按 180 天兜底", () => {
    expect(resolveFreeDays({})).toBe(DEFAULT_FREE_DAYS);
    expect(resolveFreeDays({ baseMonths: 0 })).toBe(180);
  });

  test("套餐自定义免费期优先，其次 baseMonths×30", () => {
    expect(resolveFreeDays({ freeDays: 90, baseMonths: 6 })).toBe(90);
    expect(resolveFreeDays({ baseMonths: 6 })).toBe(180);
    expect(resolveFreeDays({ baseMonths: 12 })).toBe(360);
  });

  test("4 条为 1 套，不足/超过按套向上取整", () => {
    expect(resolveSets(undefined)).toBe(1);
    expect(resolveSets(4)).toBe(1);
    expect(resolveSets(5)).toBe(2);
    expect(resolveSets(8)).toBe(2);
  });
});

describe("逾期计费：宽限期与阶梯边界", () => {
  test("免费期后 7 天只提醒不计费", () => {
    for (let day = 0; day <= GRACE_DAYS; day += 1) {
      expect(calcOverdueFeePerSet(day)).toBe(0);
    }
  });

  test("第 8 天起 ¥1/天", () => {
    expect(calcOverdueFeePerSet(8)).toBe(100);
    expect(calcOverdueFeePerSet(37)).toBe(3000);
  });

  test("第 38 天进入 ¥2/天档", () => {
    expect(calcOverdueFeePerSet(38)).toBe(3200);
    expect(calcOverdueFeePerSet(67)).toBe(9000);
  });

  test("第 68 天进入 ¥3/天档", () => {
    expect(calcOverdueFeePerSet(68)).toBe(9300);
    expect(calcOverdueFeePerSet(136)).toBe(29700);
  });

  test("单套封顶 ¥300", () => {
    expect(calcOverdueFeePerSet(137)).toBe(30000);
    expect(calcOverdueFeePerSet(200)).toBe(30000);
  });

  test("多套按套叠加且每套独立封顶", () => {
    expect(calcOverdueFee(8, 2)).toBe(200);
    expect(calcOverdueFee(200, 2)).toBe(60000);
  });
});

describe("逾期计费：按天快照", () => {
  test("出库日晚于免费期结束不足一天按一天", () => {
    const quote = buildOverdueQuote({
      freeUntil: "2026-11-01",
      outboundDate: "2026-11-02",
      freeDays: 180,
    });
    expect(quote.days).toBe(1);
    expect(quote.billableDays).toBe(0);
    expect(quote.fee).toBe(0);
  });

  test("出库日等于免费期结束日不计费", () => {
    const quote = buildOverdueQuote({
      freeUntil: "2026-11-01",
      outboundDate: "2026-11-01",
    });
    expect(quote.days).toBe(0);
    expect(quote.fee).toBe(0);
  });

  test("固定快照：第 38 天跨档金额正确", () => {
    const quote = buildOverdueQuote({
      freeUntil: "2026-11-01",
      outboundDate: "2026-12-09",
    });
    expect(quote.days).toBe(38);
    expect(quote.feePerSet).toBe(3200);
    expect(quote.fee).toBe(3200);
  });

  test("freeUntil 缺失时回退 expireAt", () => {
    const quote = buildOverdueQuote({
      expireAt: "2026-11-01",
      outboundDate: "2026-11-20",
      freeDays: 180,
    });
    expect(quote.freeUntil).toBe("2026-11-01");
    expect(quote.days).toBe(19);
    expect(quote.fee).toBe(1200);
  });
});
