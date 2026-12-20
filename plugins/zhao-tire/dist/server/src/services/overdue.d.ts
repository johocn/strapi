import { Core } from '@strapi/strapi';
import { OverdueQuote } from '../utils/overdue-billing';
export type Actor = {
    id?: number;
    name?: string;
    roleCodes?: string[];
};
/** 逾期天数与计费快照（纯计算，不落库） */
export declare const quoteOrder: (order: any, outboundDate?: string) => OverdueQuote;
export declare const settlementOf: (order: any, quote: OverdueQuote) => {
    quote: OverdueQuote;
    feeOriginal: number;
    waived: number;
    payable: number;
    paid: number;
    overdueUnpaid: number;
    storageUnpaid: number;
    totalUnpaid: number;
};
export declare const createOverdueService: ({ strapi }: {
    strapi: Core.Strapi;
}) => {
    quote(order: any, outboundDate?: string): {
        orderNo: any;
        status: any;
        agreementAcceptedAt: any;
        agreementVersionResolved: string;
        billing: OverdueQuote;
        settlement: {
            quote: OverdueQuote;
            feeOriginal: number;
            waived: number;
            payable: number;
            paid: number;
            overdueUnpaid: number;
            storageUnpaid: number;
            totalUnpaid: number;
        };
    };
    getQuote(orderNo: string, outboundDate?: string): Promise<{
        orderNo: any;
        status: any;
        agreementAcceptedAt: any;
        agreementVersionResolved: string;
        billing: OverdueQuote;
        settlement: {
            quote: OverdueQuote;
            feeOriginal: number;
            waived: number;
            payable: number;
            paid: number;
            overdueUnpaid: number;
            storageUnpaid: number;
            totalUnpaid: number;
        };
    }>;
    /** 逾期 30 天：写入逾期状态并发站内信 */
    markOverdue(orderNo: string, actor?: Actor): Promise<{
        orderNo: any;
        status: string;
        overdueAt: string;
        billing: OverdueQuote;
        order: any;
    }>;
    /**
     * 逾期结算（取货时一次性计算）
     * - 传入 paymentMethod 时按所选渠道登记后台收款（套餐未结 + 逾期费）
     * - 未传且仍有未结金额时抛出 PAYMENT_REQUIRED
     */
    settle(orderNo: string, payload?: any, actor?: Actor): Promise<{
        duplicated: boolean;
        orderNo: any;
        paymentMethod: any;
        billing: OverdueQuote;
        settlement: {
            quote: OverdueQuote;
            feeOriginal: number;
            waived: number;
            payable: number;
            paid: number;
            overdueUnpaid: number;
            storageUnpaid: number;
            totalUnpaid: number;
        };
        payments: any[];
    } | {
        orderNo: any;
        paymentMethod: string;
        billing: OverdueQuote;
        settlement: {
            paidFee: number;
            quote: OverdueQuote;
            feeOriginal: number;
            waived: number;
            payable: number;
            paid: number;
            overdueUnpaid: number;
            storageUnpaid: number;
            totalUnpaid: number;
        };
        payments: {
            paymentNo: any;
            amount: any;
            category: any;
            channel: any;
        }[];
        duplicated?: undefined;
    }>;
    /** 减免：仅运营管理员（tire-admin / 超管），必须留痕 */
    deduct(orderNo: string, payload?: any, actor?: Actor): Promise<{
        orderNo: any;
        originalAmount: number;
        deductedAmount: number;
        finalAmount: number;
        records: any[];
        order: any;
    }>;
    /** 催告：逾期满 60 天，必须留凭证；重复调用仅补传凭证 */
    sendNotice(orderNo: string, payload?: any, actor?: Actor, options?: {
        system?: boolean;
    }): Promise<{
        orderNo: any;
        status: string;
        order: any;
        noticeAt?: undefined;
        noticeDeadline?: undefined;
        agreementVersion?: undefined;
        billing?: undefined;
    } | {
        orderNo: any;
        status: string;
        noticeAt: string;
        noticeDeadline: string;
        agreementVersion: string;
        billing: OverdueQuote;
        order: any;
    }>;
    /** 催告满 60 日仍未取 → pending_disposal（强制校验） */
    toPendingDisposal(orderNo: string, payload?: any, actor?: Actor, options?: {
        system?: boolean;
    }): Promise<{
        orderNo: any;
        status: string;
        pendingDisposalAt: string;
        order: any;
    }>;
    /** 处置登记：方式 / 金额 / 审批人 / 凭证 / 备注；所得先冲欠费，余款挂账 1 年 */
    dispose(orderNo: string, payload?: any, actor?: Actor): Promise<{
        orderNo: any;
        status: string;
        disposedAt: string;
        disposal: {
            method: string;
            amount: number;
            approver: string;
            proofIds: number[];
            agreementVersion: string;
            remark: string;
            operatorId: number;
            operatorName: string;
            disposedAt: string;
            holdUntil: string;
        };
        settlement: {
            disposalAmount: number;
            overdueFeeOriginal: number;
            overdueFeeWaived: number;
            overdueFeePayable: number;
            overdueFeeUnpaid: number;
            storageUnpaid: number;
            offsetOverdue: number;
            offsetStorage: number;
            offsetTotal: number;
            holdAmount: number;
            holdUntil: string;
            payments: {
                paymentNo: any;
                amount: any;
                category: any;
            }[];
        };
        order: any;
    }>;
    findHoldFunds(query?: any): Promise<{
        data: any[];
        pagination: {
            page: number;
            pageSize: number;
            total: number;
            pageCount: number;
        };
    }>;
    claimHoldFund(id: unknown, payload?: any, actor?: Actor): Promise<{
        id: any;
        claimedAmount: number;
        remaining: number;
        status: string;
        order: any;
    }>;
    /** 每日扫描：自动结束免费期 30 天进入逾期，并提示运营催告/处置（受上线闸门约束） */
    scan(): Promise<{
        overdue: number;
        reminders: number;
        skippedLegacy: number;
        autoStartDate: string;
    }>;
};
export default createOverdueService;
