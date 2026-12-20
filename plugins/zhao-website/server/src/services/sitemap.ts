import type { Core } from "@strapi/strapi";

type IndexableCt = {
  uid: string;
  /** 独立详情前缀；null = 走板块内嵌套路径 */
  pathPrefix: string | null;
  /** 板块列表类型（courses / cases） */
  sectionKind?: string;
  priority: number;
  imageField: string | null;
};

const INDEXABLE_CTS: IndexableCt[] = [
  { uid: "plugin::zhao-website.article", pathPrefix: "/articles", priority: 0.7, imageField: "coverImage" },
  { uid: "plugin::zhao-website.product", pathPrefix: null, sectionKind: "courses", priority: 0.8, imageField: "coverImage" },
  { uid: "plugin::zhao-website.case", pathPrefix: null, sectionKind: "cases", priority: 0.6, imageField: null },
  { uid: "plugin::zhao-website.tutorial", pathPrefix: "/tutorials", priority: 0.6, imageField: "coverImage" },
];

/** 板块列表页类型 → 内容 UID（与前台 SectionKind 对齐） */
const SECTION_KINDS = [
  { kind: "guides", uid: "plugin::zhao-website.geo-article" },
  { kind: "blog", uid: "plugin::zhao-website.article" },
  { kind: "courses", uid: "plugin::zhao-website.product" },
  { kind: "cases", uid: "plugin::zhao-website.case" },
];

/** GEO 文章类型 → 前端静态页路径前缀（strapi-site 路由，无 en 翻译不附加 hreflang） */
const GEO_TYPE_PREFIX: Record<string, string> = {
  "geo-article": "/geo-article",
  "geo-faq": "/geo-faq",
  "local-report": "/local-report",
  "local-comparison": "/local-comparison",
  "local-list": "/local-list",
};

export default ({ strapi }: { strapi: Core.Strapi }) => ({
  async generate(siteId: number, siteUrl: string): Promise<string> {
    const seoConfig = await strapi.plugin("zhao-website").service("seo-config").get(siteId);
    const siteConfig = await strapi.db.query("plugin::zhao-common.site-config").findOne({ where: { id: siteId } });
    const excludeTypes = seoConfig?.sitemapExcludeTypes || [];
    const urls: string[] = [];

    const hreflangEntries = this._buildHreflangEntries(seoConfig, siteUrl);

    urls.push(this._urlEntry(siteUrl, "/", "1.0", "daily", siteConfig?.updatedAt, undefined, hreflangEntries));

    // 板块页：板块首页 + 有内容的类型列表（空列表页前台 noindex，故不收录）
    const defaultLocale = seoConfig?.defaultLocale || "zh-CN";
    const sections = await strapi.db.query("plugin::zhao-website.section").findMany({
      where: { site: siteId, status: true, deletedAt: null, locale: defaultLocale },
      orderBy: { order: "ASC" },
    });
    for (const section of sections) {
      if (!section.slug) continue;
      urls.push(this._urlEntry(siteUrl, `/${section.slug}`, "0.8", "weekly", section.updatedAt));
      for (const { kind, uid } of SECTION_KINDS) {
        if (excludeTypes.includes(uid.split(".").pop())) continue;
        const filterService = strapi.plugin("zhao-website").service("content-filter");
        const where = await filterService.buildWhere(siteId, uid, { section: section.id });
        const total = await strapi.db.query(uid).count({ where });
        if (total > 0) {
          urls.push(this._urlEntry(siteUrl, `/${section.slug}/${kind}`, "0.6", "weekly", section.updatedAt));
        }
      }
    }

    for (const ct of INDEXABLE_CTS) {
      if (excludeTypes.includes(ct.uid.split(".").pop())) continue;
      const populate: string[] = [];
      if (ct.sectionKind) populate.push("section");
      if (ct.imageField) populate.push(ct.imageField);
      const filterService = strapi.plugin("zhao-website").service("content-filter");
      const where = await filterService.buildWhere(siteId, ct.uid);
      const items = await strapi.db.query(ct.uid).findMany({
        where,
        orderBy: { publishedAt: "DESC" },
        populate: populate.length > 0 ? populate : undefined,
      });
      for (const item of items) {
        if (!item.slug) continue;
        // 板块内内容（课程/案例）走 /{section}/{kind}/{slug}；无板块时前台无详情页，不收录
        const path = ct.sectionKind
          ? item.section?.slug
            ? `/${item.section.slug}/${ct.sectionKind}/${item.slug}`
            : null
          : `${ct.pathPrefix}/${item.slug}`;
        if (!path) continue;
        const lastmod = item.updatedAt || item.publishedAt;
        const imageUrl = ct.imageField && item[ct.imageField]?.url
          ? `${siteUrl}${item[ct.imageField].url}`
          : undefined;
        const itemHreflang = ct.sectionKind
          ? undefined
          : this._buildItemHreflang(seoConfig, siteUrl, path);
        urls.push(this._urlEntry(siteUrl, path, String(ct.priority), "weekly", lastmod, imageUrl, itemHreflang));
      }
    }

    // GEO 文章：路径前缀随 type 变化，按 type 分组生成（无 en 翻译，不附加 itemHreflang 避免 404 链接）
    if (!excludeTypes.includes("geo-article")) {
      const filterService = strapi.plugin("zhao-website").service("content-filter");
      const where = await filterService.buildWhere(siteId, "plugin::zhao-website.geo-article");
      const items = await strapi.db.query("plugin::zhao-website.geo-article").findMany({
        where,
        orderBy: { publishedAt: "DESC" },
        populate: ["coverImage"],
      });
      for (const item of items) {
        const prefix = GEO_TYPE_PREFIX[item.type];
        if (!prefix) continue;
        const lastmod = item.updatedAt || item.publishedAt;
        const imageUrl = item.coverImage?.url ? `${siteUrl}${item.coverImage.url}` : undefined;
        urls.push(this._urlEntry(siteUrl, `${prefix}/${item.slug}`, "0.8", "weekly", lastmod, imageUrl));
      }
    }

    // 知识实体静态页 /knowledge/[slug]（strapi-site 构建期枚举；无 en 翻译，不附加 itemHreflang）
    if (!excludeTypes.includes("knowledge-entity")) {
      const filterService = strapi.plugin("zhao-website").service("content-filter");
      const where = await filterService.buildWhere(siteId, "plugin::zhao-website.knowledge-entity", { sourceType: { $ne: "derived" } });
      const items = await strapi.db.query("plugin::zhao-website.knowledge-entity").findMany({
        where,
        orderBy: { publishedAt: "DESC" },
      });
      for (const item of items) {
        if (!item.slug) continue;
        const lastmod = item.updatedAt || item.publishedAt;
        urls.push(this._urlEntry(siteUrl, `/knowledge/${item.slug}`, "0.6", "monthly", lastmod));
      }
    }

    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join("\n")}\n</urlset>`;
  },

  _urlEntry(siteUrl: string, path: string, priority: string, changefreq: string, lastmod?: string, imageUrl?: string, hreflangEntries?: Array<{ hreflang: string; href: string }>): string {
    const lm = lastmod ? `<lastmod>${new Date(lastmod).toISOString()}</lastmod>` : "";
    const img = imageUrl
      ? `<image:image><image:loc>${imageUrl}</image:loc></image:image>`
      : "";
    const alternates = hreflangEntries && hreflangEntries.length > 0
      ? hreflangEntries.map(h => `<xhtml:link rel="alternate" hreflang="${h.hreflang}" href="${h.href}"/>`).join("")
      : "";
    return `  <url><loc>${siteUrl}${path}</loc>${lm}<changefreq>${changefreq}</changefreq><priority>${priority}</priority>${img}${alternates}</url>`;
  },

  _buildHreflangEntries(seoConfig: any, siteUrl: string): Array<{ hreflang: string; href: string }> {
    if (!seoConfig || seoConfig.hreflangStrategy === "none") return [];
    const defaultLocale = seoConfig.defaultLocale || "zh-CN";
    const alternates: string[] = seoConfig.alternateLocales || [];
    const strategy = seoConfig.hreflangStrategy || "subdirectory";
    const result: Array<{ hreflang: string; href: string }> = [];

    const buildUrl = (locale: string, path: string): string => {
      const { origin, host, protocol } = new URL(siteUrl);
      switch (strategy) {
        case "subdirectory":
          return locale === defaultLocale ? `${siteUrl}${path}` : `${origin}/${locale}${path}`;
        case "subdomain":
          return locale === defaultLocale ? `${siteUrl}${path}` : `${protocol}//${locale}.${host}${path}`;
        case "tld":
          return `${siteUrl}${path}`;
        default:
          return `${siteUrl}${path}`;
      }
    };

    result.push({ hreflang: defaultLocale, href: buildUrl(defaultLocale, "") });
    for (const alt of alternates) {
      result.push({ hreflang: alt, href: buildUrl(alt, "") });
    }
    result.push({ hreflang: "x-default", href: `${siteUrl}` });
    return result;
  },

  _buildItemHreflang(seoConfig: any, siteUrl: string, path: string): Array<{ hreflang: string; href: string }> {
    if (!seoConfig || seoConfig.hreflangStrategy === "none") return [];
    const defaultLocale = seoConfig.defaultLocale || "zh-CN";
    const alternates: string[] = seoConfig.alternateLocales || [];
    const strategy = seoConfig.hreflangStrategy || "subdirectory";
    const result: Array<{ hreflang: string; href: string }> = [];

    const buildUrl = (locale: string): string => {
      const { origin, host, protocol } = new URL(siteUrl);
      switch (strategy) {
        case "subdirectory":
          return locale === defaultLocale ? `${siteUrl}${path}` : `${origin}/${locale}${path}`;
        case "subdomain":
          return locale === defaultLocale ? `${siteUrl}${path}` : `${protocol}//${locale}.${host}${path}`;
        default:
          return `${siteUrl}${path}`;
      }
    };

    result.push({ hreflang: defaultLocale, href: buildUrl(defaultLocale) });
    for (const alt of alternates) {
      result.push({ hreflang: alt, href: buildUrl(alt) });
    }
    result.push({ hreflang: "x-default", href: `${siteUrl}${path}` });
    return result;
  },
});
