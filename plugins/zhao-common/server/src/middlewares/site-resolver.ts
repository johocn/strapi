import type { Core } from "@strapi/strapi";

const SITE_CONFIG_UID = "plugin::zhao-common.site-config";

/**
 * 从输入值提取 host（去协议、去端口、去路径）
 * 支持纯 host、带端口 host、完整 URL 三种格式
 */
function extractHost(input: string): string {
  const v = (input || "").trim();
  if (!v) return "";
  // 完整 URL：提取 host 部分
  if (/^https?:\/\//i.test(v)) {
    try {
      return new URL(v).hostname || "";
    } catch {
      return "";
    }
  }
  // 去端口
  return v.replace(/:\d+$/, "");
}

/**
 * 站点识别中间件
 * 识别顺序：query.domain → header x-site-domain → host
 * 输入值支持：纯 host（localhost）、带端口（localhost:5173）、完整 URL（http://localhost:5173/）
 * 未匹配到时不兜底，保持 siteId 为 null，由下游处理（多租户安全）
 *
 * 重要：next() 只能在最后调用一次，否则 koa-compose 会抛出 "next() called multiple times"
 */
const siteResolver: Core.MiddlewareFactory = (config, { strapi }) => {
  return async (ctx: any, next: any) => {
    // 若上游 tenant-context-resolver 已通过 x-site-id header / ?siteId 设置 siteId，跳过域名识别
    if (ctx.state?.siteId) {
      return await next();
    }
    // 上游显式带了 siteId 但查不到：不再按域名/默认站点猜测，避免串到别的租户
    if (ctx.state?.siteIdRejected) {
      return await next();
    }

    const raw =
      (typeof ctx.query?.domain === "string" && ctx.query.domain) ||
      (typeof ctx.request?.header?.["x-site-domain"] === "string" && ctx.request.header["x-site-domain"]) ||
      ctx.request.header.host ||
      "";
    const domain = extractHost(raw);

    let resolved = false;

    try {
      if (domain) {
        const records = await strapi.documents(SITE_CONFIG_UID).findMany({
          filters: { domain },
          populate: ["channels", "template"],
          limit: 1,
        });

        if (Array.isArray(records) && records.length > 0) {
          const site = records[0];
          ctx.state.siteId = site.id;
          ctx.state.siteDocumentId = site.documentId;
          resolved = true;
        } else {
          // domain 未匹配 → 回退到默认站点
          strapi.log.warn(`[site-resolver] domain "${domain}" 未匹配，回退到默认站点`);
        }
      }

      if (!resolved) {
        // 灰度开关：严格模式下 domain 未匹配不再兜底默认站点，避免跨租户串数据
        const strictConfig = strapi?.config?.get?.("plugin::zhao-common.strictSiteResolution");
        const strictMode = strictConfig === true || strictConfig === "true" ||
          (strictConfig == null && process.env.STRICT_SITE_RESOLUTION === "true");
        if (strictMode) {
          strapi.log.warn(`[site-resolver] domain "${domain}" 未匹配，严格模式下不兜底`);
          return await next();
        }
        // 兼容模式：取 id 最小的站点作为默认（bootstrap 种子记录 id=1）
        const fallback = await strapi.documents(SITE_CONFIG_UID).findMany({
          sort: { id: "asc" },
          limit: 1,
          populate: ["channels", "template"],
        });
        if (Array.isArray(fallback) && fallback.length > 0) {
          const site = fallback[0];
          ctx.state.siteId = site.id;
          ctx.state.siteDocumentId = site.documentId;
        }
      }
    } catch (error) {
      strapi.log.error("[site-resolver] Failed to resolve site:", error);
    }

    // next() 只调用一次，避免 "next() called multiple times"
    return await next();
  };
};

export default siteResolver;
