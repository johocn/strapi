/**
 * 逾期计费纯函数（单位：分）
 *
 * 口径：
 * - 免费期跟随套餐，缺省/基础套餐按 180 天，从入库日算起
 * - 免费期结束后 7 天为宽限期，只提醒不计费
 * - 第 8–37 天 ¥1/天/套，第 38–67 天 ¥2/天/套，第 68 天起 ¥3/天/套
 * - 单套封顶 ¥300；4 条轮胎为 1 套，不足一天按一天
 */
export declare const DEFAULT_FREE_DAYS = 180;
export declare const GRACE_DAYS = 7;
export declare const DAY_MS: number;
export declare const CAP_PER_SET = 30000;
export declare const TIRES_PER_SET = 4;
export declare const OVERDUE_TIERS: {
    fromDay: number;
    toDay: number;
    pricePerDay: number;
}[];
export declare const toDateOnly: (value: unknown) => string;
/** Asia/Shanghai 时区下的今天（YYYY-MM-DD） */
export declare const todayDate: (now?: Date) => string;
/** YYYY-MM-DD 加天数，返回 YYYY-MM-DD */
export declare const addDays: (date: string, days: number) => string;
/** 两个时间点之间的天数，不足一天按一天（结束早于开始返回 0） */
export declare const daysBetweenCeil: (from: unknown, to: unknown) => number;
/** 套餐免费天数：优先套餐自定义 freeDays，其次按 baseMonths×30，最后 180 天兜底 */
export declare const resolveFreeDays: (pkg?: any) => number;
/** 轮胎条数 → 套数（4 条 1 套，向上取整） */
export declare const resolveSets: (tires: unknown) => number;
/**
 * 单套逾期费（分）
 * days 为「出库日 − 免费期结束日」的天数；1–7 天不计费
 */
export declare const calcOverdueFeePerSet: (days: number) => number;
/** 多套逾期费（分），按套独立封顶 */
export declare const calcOverdueFee: (days: number, sets?: number) => number;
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
export declare const buildOverdueQuote: (params: {
    freeUntil?: unknown;
    expireAt?: unknown;
    freeDays?: unknown;
    outboundDate?: unknown;
    sets?: unknown;
}) => OverdueQuote;
