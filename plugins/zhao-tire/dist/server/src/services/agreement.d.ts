import { Core } from '@strapi/strapi';
/**
 * 条款版本历史（只增不改）
 * 版本号格式 YYYY.MM.DD-N，由运营手工维护。
 */
declare const _default: ({ strapi }: {
    strapi: Core.Strapi;
}) => {
    history(): Promise<{
        agreementVersion: any;
        agreementHistory: any[];
    }>;
    resolveText(version: string): Promise<any>;
    /** 追加版本；同版本已存在则拒绝（只增不改） */
    append(payload?: any, operatorName?: string): Promise<{
        version: string;
        entry: {
            version: string;
            effectiveAt: any;
            content: string;
            note: string;
            operatorName: string;
            createdAt: string;
        };
        agreementVersion: any;
        count: number;
    }>;
    /**
     * 幂等补录：当前配置已有版本号与正文、但历史里还没有该版本时写入一条。
     * 仅用于迁移初始化，不覆盖任何已有历史。
     */
    syncCurrent(): Promise<{
        appended: boolean;
        version?: undefined;
    } | {
        appended: boolean;
        version: string;
    }>;
};
export default _default;
