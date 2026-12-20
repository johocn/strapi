import { Core } from '@strapi/strapi';
declare const _default: ({ strapi }: {
    strapi: Core.Strapi;
}) => {
    grantChannelsToUser(userId: number, channelIds: number[], grantedBy: number): Promise<{
        granted: number;
        channelIds: number[];
    }>;
    grantChannelsToRole(roleName: string, channelIds: number[], grantedBy: number): Promise<{
        granted: number;
        channelIds: number[];
    }>;
    batchGrantAsync(type: "user" | "role", targetId: number | string, channelIds: number[], grantedBy: number): Promise<{
        jobId: any;
        status: string;
        type: "user" | "role";
        targetId: string | number;
        channelCount: number;
    }>;
    revokeChannelsFromUser(userId: number, channelIds: number[]): Promise<{
        revoked: number;
        channelIds: number[];
    }>;
    revokeChannelsFromRole(roleName: string, channelIds: number[]): Promise<{
        revoked: number;
        channelIds: number[];
    }>;
    getUserChannels(userId: number): Promise<{
        id: any;
        name: any;
    }[]>;
    /** 后台渠道权限页：列出全部用户-渠道关联（含 user/channel 详情） */
    listUserChannels(): Promise<any[]>;
    /** 后台渠道权限页：给单个用户分配单个渠道（复用 grantChannelsToUser 以同步缓存） */
    assignUserChannel(userId: number, channelId: number, grantedBy?: number): Promise<any>;
    /** 后台渠道权限页：按关联记录 id 撤销（先取 user/channel 再复用 revokeChannelsFromUser 以同步缓存） */
    revokeUserChannelById(id: number): Promise<{
        revoked: number;
        userId?: undefined;
        channelId?: undefined;
    } | {
        revoked: number;
        userId: any;
        channelId: any;
    }>;
    /**
     * 返回当前用户授权的渠道（含子树扩展，完整字段）
     * 与 getUserChannels 的差异：
     * - getUserChannels 仅查 user-channel 表，返回 {id, name}（用于权限校验场景）
     * - getMyChannelTree 三表合并 + 子树扩展，返回完整字段（用于 UI 展示）
     */
    getMyChannelTree(userId: number): Promise<any[]>;
    getRoleChannels(roleName: string): Promise<{
        id: any;
        name: any;
    }[]>;
    getBatchGrantStatus(jobId: string): Promise<{
        jobId: string;
        status: string;
        type?: undefined;
        targetId?: undefined;
        channelCount?: undefined;
        finishedPercent?: undefined;
    } | {
        jobId: import('bull').JobId;
        status: import('bull').JobStatus | "stuck";
        type: any;
        targetId: any;
        channelCount: any;
        finishedPercent: number;
    }>;
    getUserAllChannels(userId: number): Promise<number[]>;
    /**
     * 获取用户直接关联的渠道（不扩展子树）
     * 与 getUserAllChannels 的差异：不调用 getDescendantIdsByPath，仅返回三源直接关联的渠道 id
     * 适用场景：/channels/available 等仅需直接渠道的端点
     * 不走 Redis 缓存，直接查 DB
     */
    getUserDirectChannels(userId: number): Promise<number[]>;
    /**
     * 角色等级映射
     */
    ROLE_LEVELS: Record<string, number>;
    /**
     * 检查用户是否有渠道访问权限
     */
    checkUserChannelPermission(userId: number, channelId: number): Promise<boolean>;
    /**
     * 获取用户在指定渠道的 channel-member 角色及等级值
     */
    getChannelMemberRole(userId: number, channelId: number): Promise<{
        role: string;
        level: number;
        isCurrent: boolean;
    }>;
    /**
     * 检查用户角色是否达到指定等级
     */
    checkChannelMemberRole(userId: number, channelId: number, minLevel: number): Promise<boolean>;
};
export default _default;
