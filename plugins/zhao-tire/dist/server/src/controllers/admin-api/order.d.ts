declare const _default: {
    find(ctx: any): Promise<void>;
    findOne(ctx: any): Promise<void>;
    update(ctx: any): Promise<void>;
    accept(ctx: any): Promise<void>;
    reject(ctx: any): Promise<void>;
    approveOutbound(ctx: any): Promise<void>;
    rejectOutbound(ctx: any): Promise<void>;
    inbound(ctx: any): Promise<void>;
    outbound(ctx: any): Promise<void>;
    payment(ctx: any): Promise<void>;
    /** 运营确认续费收款：把待确认续费记录置为 confirmed 并顺延 expireAt */
    confirmRenewal(ctx: any): Promise<void>;
    refund(ctx: any): Promise<void>;
    exportExcel(ctx: any): Promise<void>;
};
export default _default;
