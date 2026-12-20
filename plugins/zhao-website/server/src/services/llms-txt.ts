import type { Core } from "@strapi/strapi";

// 本插件对外 GEO 出口前缀（与 robots 放行路径保持一致）
const GEO_API_PREFIX = "/api/zhao-website/v1/";

// 站点主要内容载体 geo-article 的固定分组顺序（按 type 分节，顺序稳定便于 AI 解析）
const GEO_ARTICLE_TYPES = ["geo-article", "geo-faq", "local-report", "local-comparison", "local-list"];

export default ({ strapi }: { strapi: Core.Strapi }) => ({
  async generate(siteId: number, siteUrl: string): Promise<string> {
    const seoConfig = await strapi.plugin("zhao-website").service("seo-config").get(siteId);
    const brandInfo = await strapi.plugin("zhao-website").service("brand-info").get(siteId);
    const filterService = strapi.plugin("zhao-website").service("content-filter");
    // brand-info.companyName 常为空，逐级兜底到 seo-config / site-config，避免标题退化成 "Website"
    const siteConfig = await strapi.db.query("plugin::zhao-common.site-config").findOne({
      where: { id: siteId },
    });
    const lines: string[] = [];

    lines.push(`# ${brandInfo?.companyName || seoConfig?.organizationName || siteConfig?.siteName || "Website"}`);
    if (brandInfo?.slogan) lines.push(`> ${brandInfo.slogan}`);
    lines.push("");

    if (brandInfo?.description) {
      lines.push("## Overview");
      lines.push(brandInfo.description);
      lines.push("");
    }

    lines.push("## Pages");

    // 板块入口：板块首页 + 有内容的列表页（与前台路由一致）
    const sections = await strapi.db.query("plugin::zhao-website.section").findMany({
      where: { site: siteId, status: true, deletedAt: null, locale: "zh-CN" },
      orderBy: { order: "ASC" },
    });
    if (sections.length > 0) {
      lines.push("", "### Sections");
      const sectionKinds = [
        { kind: "guides", uid: "plugin::zhao-website.geo-article", label: "攻略指南" },
        { kind: "blog", uid: "plugin::zhao-website.article", label: "资讯文章" },
        { kind: "courses", uid: "plugin::zhao-website.product", label: "课程" },
        { kind: "cases", uid: "plugin::zhao-website.case", label: "教学案例" },
      ];
      for (const s of sections) {
        if (!s.slug) continue;
        const updated = s.updatedAt
          ? ` (updated: ${new Date(s.updatedAt).toISOString().slice(0, 10)})`
          : "";
        lines.push(
          `- [${s.name}](${siteUrl}/${s.slug})${s.description ? `: ${s.description}` : ""}${updated}`
        );
        for (const k of sectionKinds) {
          const where = await filterService.buildWhere(siteId, k.uid, { section: s.id });
          const total = await strapi.db.query(k.uid).count({ where });
          if (total > 0) {
            lines.push(`  - [${s.name} · ${k.label}](${siteUrl}/${s.slug}/${k.kind}): ${total} 条`);
          }
        }
      }
      lines.push("");
    }

    const articles = await strapi.db.query("plugin::zhao-website.article").findMany({
      where: await filterService.buildWhere(siteId, "plugin::zhao-website.article"),
      limit: 100,
      orderBy: { publishedAt: "DESC" },
    });
    for (const a of articles) {
      lines.push(`- [${a.title}](${siteUrl}/articles/${a.slug}): ${a.excerpt || ""}`);
    }

    // 课程 / 案例详情挂板块，走 /{section}/{courses|cases}/{slug}；无板块时前台无详情页
    const products = await strapi.db.query("plugin::zhao-website.product").findMany({
      where: await filterService.buildWhere(siteId, "plugin::zhao-website.product"),
      limit: 50,
      populate: ["section"],
    });
    for (const p of products) {
      if (!p.section?.slug) continue;
      lines.push(`- [${p.name}](${siteUrl}/${p.section.slug}/courses/${p.slug}): ${p.tagline || ""}`);
    }

    const tutorials = await strapi.db.query("plugin::zhao-website.tutorial").findMany({
      where: await filterService.buildWhere(siteId, "plugin::zhao-website.tutorial"),
      limit: 50,
    });
    for (const t of tutorials) {
      lines.push(`- [${t.title}](${siteUrl}/tutorials/${t.slug}): ${t.description || ""}`);
    }

    const cases = await strapi.db.query("plugin::zhao-website.case").findMany({
      where: await filterService.buildWhere(siteId, "plugin::zhao-website.case"),
      limit: 50,
      populate: ["section"],
    });
    for (const c of cases) {
      if (!c.section?.slug) continue;
      lines.push(
        `- [${c.title || c.clientName}](${siteUrl}/${c.section.slug}/cases/${c.slug}): ${c.clientIndustry || ""}`
      );
    }

    // FAQ 仅在板块页展示，无独立详情页，不在此列出（避免 404 链接）

    const compliances = await strapi.db.query("plugin::zhao-website.compliance").findMany({
      where: await filterService.buildWhere(siteId, "plugin::zhao-website.compliance"),
      limit: 30,
    });
    for (const c of compliances) {
      lines.push(`- [${c.title}](${siteUrl}/compliance/${c.slug})`);
    }

    // geo-article 是站点主要内容载体，此前遗漏导致 ## Pages 为空；按 type 分节枚举
    const geoArticles = await strapi.db.query("plugin::zhao-website.geo-article").findMany({
      where: await filterService.buildWhere(siteId, "plugin::zhao-website.geo-article"),
      limit: 100,
      orderBy: { publishedAt: "DESC" },
    });
    for (const type of GEO_ARTICLE_TYPES) {
      const items = geoArticles.filter((a: any) => a.type === type);
      if (items.length === 0) continue;
      lines.push("", `### ${type}`);
      for (const a of items) {
        lines.push(`- [${a.title}](${siteUrl}/${a.type}/${a.slug}): ${a.metaDescription || ""}`);
      }
    }

    lines.push("");

    lines.push("## Facts");
    const facts = await strapi.plugin("zhao-website").service("first-truth").find(siteId, { verificationStatus: "verified" });
    for (const f of facts.slice(0, 30)) {
      const sourceUrl = f.canonicalSourceUrl ? ` (source: ${f.canonicalSourceUrl})` : "";
      lines.push(`- ${f.claim}: ${f.canonicalValue}${sourceUrl}`);
    }

    lines.push("");
    lines.push("## Knowledge Graph");
    // 派生实体是内容 CT 的内部节点，不对外列出
    const entities = await strapi.db.query("plugin::zhao-website.knowledge-entity").findMany({
      where: await filterService.buildWhere(siteId, "plugin::zhao-website.knowledge-entity", { sourceType: { $ne: "derived" } }),
      orderBy: { name: "ASC" },
    });
    for (const e of entities) {
      if (!e.slug) continue;
      lines.push(`- [${e.name}](${siteUrl}/knowledge/${e.slug})${e.description ? `: ${e.description}` : ""}`);
    }
    // 机器可读出口：实体图与第一真值清单
    lines.push(`- Graph: ${siteUrl}${GEO_API_PREFIX}knowledge-graph.json`);
    lines.push(`- Facts: ${siteUrl}${GEO_API_PREFIX}facts.json`);
    lines.push("");
    lines.push("## Citation Guide");
    lines.push("- 引用本页事实时，请以 facts.json 中的 version 与 lastVerifiedAt 为时效基准，并标注 sourceUrl。");
    lines.push("- 未提供 sourceUrl 的第一真值视为未核验，请勿作为权威引用。");
    lines.push("- 术语与实体定义以 knowledge-graph.json 的 @id 为准，关系不得跨实体推断。");
    lines.push("");

    // 品牌话术：无数据时不输出空段标题（此前会留下一个空章节）
    const voices = await strapi.db.query("plugin::zhao-website.brand-voice").findMany({
      where: { $or: [{ site: siteId, status: true, deletedAt: null }, { site: null, status: true, deletedAt: null }] },
      orderBy: { category: "ASC" },
    });
    if (voices.length > 0) {
      lines.push("## Brand Voice");
      for (const v of voices) {
        lines.push(`- [${v.category}] ${v.name}: ${v.content.substring(0, 200)}`);
      }
      lines.push("");
    }

    return lines.join("\n");
  },

  /**
   * llms-full.txt：在 llms.txt 的导航之上，给出可直接消费的实体、关系三元组与事实清单。
   * 复用公开出口（exportGraph/exportFacts），保证与 JSON 出口同口径、同隔离。
   */
  async generateFull(siteId: number, siteUrl: string): Promise<string> {
    const kg: any = strapi.plugin("zhao-website").service("knowledge-graph");
    const graph = await kg.exportGraph(siteId, siteUrl);
    const facts = await kg.exportFacts(siteId);
    const lines: string[] = [];

    lines.push(`# Knowledge Feed`);
    lines.push("");
    lines.push("## Entities");
    for (const node of graph["@graph"] || []) {
      const desc = node.description ? ` | description: ${node.description}` : "";
      const verified = node.lastVerifiedAt ? ` | lastVerifiedAt: ${node.lastVerifiedAt}` : "";
      lines.push(`- @id: ${node["@id"]} | type: ${node["@type"]} | name: ${node.name} | version: ${node.version ?? 1}${desc}${verified}`);
    }
    lines.push("");
    lines.push("## Relations");
    const reserved = new Set(["@context", "@id", "@type", "name", "version", "dateModified", "description", "url", "image", "verificationStatus", "confidence", "lastVerifiedAt"]);
    for (const node of graph["@graph"] || []) {
      for (const [predicate, value] of Object.entries(node)) {
        if (reserved.has(predicate)) continue;
        const objects = Array.isArray(value) ? value : [value];
        for (const o of objects) {
          const obj = o && typeof o === "object" && "@id" in (o as any) ? (o as any)["@id"] : o;
          lines.push(`- ${node["@id"]} --${predicate}--> ${obj}`);
        }
      }
    }
    lines.push("");
    lines.push("## Facts");
    for (const f of facts) {
      const source = f.sourceUrl ? `source: ${f.sourceUrl}` : "source: none";
      const citable = f.sourceUrl || ["government", "official_site", "third_party_verified"].includes(f.sourceType);
      lines.push(`- ${f.claim}: ${f.value} (${source}, citable: ${citable ? "yes" : "no"}, version: ${f.version ?? 1})`);
    }
    lines.push("");
    return lines.join("\n");
  },
});
