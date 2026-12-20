import { Core } from '@strapi/strapi';
/**
 * 每日扫描：
 * - 免费期结束满 30 天 → overdue + 站内信
 * - 逾期满 60 天 → 站内信提示运营补凭证发催告
 * - 催告满 60 日 → pending_disposal
 */
declare const runOverdueScan: ({ strapi }: {
    strapi: Core.Strapi;
}) => Promise<void>;
export default runOverdueScan;
