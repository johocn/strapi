import { Core } from '@strapi/strapi';
declare const _default: ({ strapi }: {
    strapi: Core.Strapi;
}) => {
    checkPermission(ctx: any): Promise<void>;
    getUserChannels(ctx: any): Promise<void>;
    getMyChannelTree(ctx: any): Promise<void>;
    batchGrant(ctx: any): Promise<void>;
    /** 后台渠道权限页：列出全部用户-渠道关联 */
    listUserChannels(ctx: any): Promise<void>;
    /** 后台渠道权限页：给单个用户分配单个渠道 */
    assignUserChannel(ctx: any): Promise<void>;
    /** 后台渠道权限页：按关联记录 id 撤销 */
    revokeUserChannel(ctx: any): Promise<void>;
};
export default _default;
