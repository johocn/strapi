/**
 * 租户上下文注入策略（Strapi v5 原生签名）
 * 已认证用户 JWT 中的 currentTenantId 是显式选择的租户，始终优先覆盖 siteDocumentId
 * （site-resolver 中间件在 h.joho.cn 无域名匹配时会兜底为默认站点，必须被 JWT 覆盖）
 * 未切换租户（无 currentTenantId）时保留 site-resolver 的域名/兜底解析结果
 *
 * 必须在 is-authenticated 之后、has-permission 之前执行
 */
const SITE_CONFIG_UID = "plugin::zhao-common.site-config";

const tenantContextInjector = async (policyContext: any, config: any, { strapi }: { strapi: any }) => {
  const user = policyContext.state?.user;
  const currentTenantId = (user as any)?.currentTenantId;
  if (currentTenantId) {
    const value = String(currentTenantId);
    // 内容服务按数字 siteId 过滤、公开配置按 siteDocumentId，二者必须同步覆盖
    try {
      const query = strapi?.db?.query(SITE_CONFIG_UID);
      let site = query ? await query.findOne({ where: { documentId: value } }) : null;
      if (!site && /^\d+$/.test(value) && query) {
        site = await query.findOne({ where: { id: Number(value) } });
      }
      if (site) {
        policyContext.state.siteDocumentId = site.documentId;
        policyContext.state.siteId = site.id;
      } else {
        policyContext.state.siteDocumentId = value;
      }
    } catch (error) {
      policyContext.state.siteDocumentId = value;
      strapi?.log?.warn?.(`[tenant-context-injector] 站点查询失败: ${error}`);
    }
  }
  // 非阻断策略，始终放行
  return true;
};

export default tenantContextInjector;
