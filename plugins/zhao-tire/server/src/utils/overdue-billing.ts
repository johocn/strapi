/**
 * 逾期计费纯函数（单位：分）
 *
 * 口径：
 * - 免费期跟随套餐，缺省/基础套餐按 180 天，从入库日算起
 * - 免费期结束后 7 天为宽限期，只提醒不计费
 * - 第 8–37 天 ¥1/天/套，第 38–67 天 ¥2/天/套，第 68 天起 ¥3/天/套
 * - 单套封顶 ¥300；4 条轮胎为 1 套，不足一天按一天
 */

export const DEFAULT_FREE_DAYS = 180;
export const GRACE_DAYS = 7;
export const DAY_MS = 24 * 60 * 60 * 1000;
export const CAP_PER_SET = 30000; // ¥300 / 套
export const TIRES_PER_SET = 4;

export const OVERDUE_TIERS = [
  { fromDay: 8, toDay: 37, pricePerDay: 100 },
  { fromDay: 38, toDay: 67, pricePerDay: 200 },
  { fromDay: 68, toDay: null as number | null, pricePerDay: 300 },
];

const toInt = (value: unknown, fallback = 0): number => {
  const num = Number(value);
  return Number.isFinite(num) ? Math.trunc(num) : fallback;
};

export const toDateOnly = (value: unknown): string => {
  if (!value) return "";
  return String(value).slice(0, 10);
};

const SHANGHAI_FORMATTER = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Shanghai",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Asia/Shanghai 时区下的今天（YYYY-MM-DD） */
export const todayDate = (now: Date = new Date()): string => {
  const parts = SHANGHAI_FORMATTER.formatToParts(now);
  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value || "";
  return `${get("year")}-${get("month")}-${get("day")}`;
};

/** YYYY-MM-DD 加天数，返回 YYYY-MM-DD */
export const addDays = (date: string, days: number): string => {
  const text = toDateOnly(date);
  if (!text) return "";
  const base = Date.parse(`${text}T00:00:00Z`);
  if (Number.isNaN(base)) return "";
  return new Date(base + toInt(days) * DAY_MS).toISOString().slice(0, 10);
};

/** 两个时间点之间的天数，不足一天按一天（结束早于开始返回 0） */
export const daysBetweenCeil = (from: unknown, to: unknown): number => {
  const fromTime = Date.parse(String(from || ""));
  const toTime = Date.parse(String(to || ""));
  if (Number.isNaN(fromTime) || Number.isNaN(toTime)) return 0;
  const diff = Math.ceil((toTime - fromTime) / DAY_MS);
  return diff > 0 ? diff : 0;
};

/** 套餐免费天数：优先套餐自定义 freeDays，其次按 baseMonths×30，最后 180 天兜底 */
export const resolveFreeDays = (pkg: any = {}): number => {
  const explicit = toInt(pkg?.freeDays);
  if (explicit > 0) return explicit;
  const months = toInt(pkg?.baseMonths);
  if (months > 0) return months * 30;
  return DEFAULT_FREE_DAYS;
};

/** 轮胎条数 → 套数（4 条 1 套，向上取整） */
export const resolveSets = (tires: unknown): number => {
  const count = toInt(tires, TIRES_PER_SET);
  if (count <= 0) return 1;
  return Math.ceil(count / TIRES_PER_SET);
};

/**
 * 单套逾期费（分）
 * days 为「出库日 − 免费期结束日」的天数；1–7 天不计费
 */
export const calcOverdueFeePerSet = (days: number): number => {
  const day = Math.max(0, toInt(days));
  if (day <= GRACE_DAYS) return 0;

  let fee = 0;
  for (const tier of OVERDUE_TIERS) {
    const start = tier.fromDay;
    const end = tier.toDay === null ? day : Math.min(day, tier.toDay);
    if (end < start) continue;
    fee += (end - start + 1) * tier.pricePerDay;
    if (end >= day) break;
  }

  return Math.min(fee, CAP_PER_SET);
};

/** 多套逾期费（分），按套独立封顶 */
export const calcOverdueFee = (days: number, sets: number = 1): number => {
  const count = Math.max(1, toInt(sets, 1));
  return calcOverdueFeePerSet(days) * count;
};

export type OverdueQuote = {
  freeDays: number;
  freeUntil: string;
  outboundDate: string;
  days: number;
  graceDays: number;
  billableDays: number;
  sets: number;
  feePerSet: number;
  fee: number;
  capPerSet: number;
};

/**
 * 生成逾期计费快照
 * freeUntil 缺失时用 expireAt 兜底，保证历史订单也可计算
 */
export const buildOverdueQuote = (params: {
  freeUntil?: unknown;
  expireAt?: unknown;
  freeDays?: unknown;
  outboundDate?: unknown;
  sets?: unknown;
}): OverdueQuote => {
  const freeUntil =
    toDateOnly(params.freeUntil) || toDateOnly(params.expireAt);
  const outboundDate = toDateOnly(params.outboundDate) || toDateOnly(new Date());
  const days = daysBetweenCeil(`${freeUntil}T00:00:00+08:00`, `${outboundDate}T00:00:00+08:00`);
  const sets = resolveSets(params.sets);
  const freeDays = toInt(params.freeDays) > 0 ? toInt(params.freeDays) : DEFAULT_FREE_DAYS;
  const billableDays = Math.max(0, days - GRACE_DAYS);
  const feePerSet = calcOverdueFeePerSet(days);

  return {
    freeDays,
    freeUntil,
    outboundDate,
    days,
    graceDays: GRACE_DAYS,
    billableDays,
    sets,
    feePerSet,
    fee: feePerSet * sets,
    capPerSet: CAP_PER_SET,
  };
};
