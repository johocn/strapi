/**
 * 订单主状态机（含逾期处置分支）
 *
 * stored → overdue → notice → pending_disposal → disposed
 * 只允许前进，禁止回退；取货仍可走 pending_outbound → completed。
 */
export declare const ORDER_STATUS_TRANSITIONS: Record<string, string[]>;
export declare const OVERDUE_STATUSES: string[];
export declare const canTransition: (from: string, to: string) => boolean;
export declare const assertTransition: (from: string, to: string, createError: (code: any, status: number, message: string) => any) => void;
/** 处置前置校验：必须有同意时间，且入库/下单版本至少一个非空 */
export declare const assertAgreementReady: (order: any, createError: (code: any, status: number, message: string, details?: unknown) => any) => void;
/** 处置判定使用的条款版本：入库版本优先，缺失回退下单版本 */
export declare const resolveAgreementVersion: (order: any) => string;
