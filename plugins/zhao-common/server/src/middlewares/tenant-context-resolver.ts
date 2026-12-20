import type { Core } from "@strapi/strapi";

const SITE_CONFIG_UID = "plugin::zhao-common.site-config";

/**
 * 租户上下文识别中间件
 * 优先级：x-site-id header > ?siteId query > 不处理（fallback 到 site-resolver）
 * 必须在 site-resolver 之前挂载，使 header/query 优先于域名识别
 * 输出：ctx.state.siteId（数字 id，用于 db.query）、ctx.state.siteDocumentId（documentId 字符串，用于 documentService）
 */
const tenantContextResolver: Core.MiddlewareFactory = (
  config,
  { strapi }: { strapi: Core.Strapi }
) => {
  return async (ctx: any, next: () => Promise<void>) => {
    // 若上游已设置 siteId，不覆盖
    if (ctx.state?.siteId) {
      return await next();
    }

    const siteIdFromHeader = ctx.request?.headers?.["x-site-id"];
    const siteIdFromQuery = ctx.query?.siteId;
    const rawSiteId = siteIdFromHeader || siteIdFromQuery;

    if (rawSiteId) {
      const value = String(rawSiteId);
      try {
        // 兼容 documentId 与数字 id（后台历史 store 可能存数字 id）
        let site = await strapi.db.query(SITE_CONFIG_UID).findOne({
          where: { documentId: value },
        });
        if (!site && /^\d+$/.test(value)) {
          site = await strapi.db.query(SITE_CONFIG_UID).findOne({
            where: { id: Number(value) },
          });
        }
        if (site) {
          ctx.state.siteId = site.id;
          ctx.state.siteDocumentId = site.documentId;
        } else {
          // 显式带了非法 siteId：标记拒绝，site-resolver 不再按域名猜，避免串到别的租户
          ctx.state.siteIdRejected = true;
          strapi.log.warn(`[tenant-context-resolver] 无效 siteId: ${value}`);
        }
      } catch (error) {
        ctx.state.siteIdRejected = true;
        strapi.log.error("[tenant-context-resolver] 站点查询失败:", error);
      }
    }

    // 若两种来源都未命中，保持 ctx.state.siteId 为 undefined，由下游 site-resolver 处理
    return await next();
  };
};

export default tenantContextResolver;
