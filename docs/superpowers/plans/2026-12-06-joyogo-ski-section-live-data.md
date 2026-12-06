# 滑雪专题接入真实数据 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把 `joho.cn/ski` 从静态原型接入 Strapi 真实数据：课程读 product、案例读 case、问答读 faq、攻略读 geo-article、资讯读 article，固定文案由 `section.content` 维护。

**Architecture:** 后台先补齐 `section.content` 与 `case.section`，让七类内容都能按板块聚合；前台把 `SectionKind` 收敛为 `guides|blog|courses|cases`（`courses` 指向 `/products`），由 `SectionHomeView` 按原型顺序渲染九个模块，并输出 `ItemList` 与 `FAQPage` 两个 JSON-LD 块；四套 token 完整主题通过 `data-ski-theme` 注入。

**Tech Stack:** Strapi v5 插件（zhao-website）、Next.js 15 静态导出（strapi-site）、原生 CSS 变量、Node 临时校验脚本。

**前置事实：**
- 仓库一：`E:\code\basic`（插件 + Strapi），分支 `main`
- 仓库二：`E:\code\strapi-site`（前台），分支 `main`
- 现有 `/{section}` 与 `/{section}/{kind}` 路由已完成，`SECTION_KINDS` 当前为 `guides|blog|courses|products`
- `themes.css` 只有 4 套 token 完整主题：`nordic` / `energy` / `warm` / `amber`；`dark` / `editorial` / `minimal` 是早期原型，硬编码色值，本期不进入主题注册表

---

### Task 1: `section` 模型新增 `content` 与 `cases`

**Files:**
- Modify: `E:\code\basic\plugins\zhao-website\server\src\content-types\section\schema.json`

- [ ] **Step 1: 在 `themeConfig` 之后插入 `content`**

```json
    "content": {
      "type": "json",
      "default": {},
      "localized": true
    },
```

- [ ] **Step 2: 在 `downloads` 之后插入 `cases` 反向关系**

```json
    "cases": { "type": "relation", "relation": "oneToMany", "target": "plugin::zhao-website.case", "mappedBy": "section" },
```

- [ ] **Step 3: 校验 JSON 合法**

Run: `node -e "JSON.parse(require('fs').readFileSync('plugins/zhao-website/server/src/content-types/section/schema.json','utf8'));console.log('OK')"`

工作目录：`E:\code\basic`
Expected: `OK`

- [ ] **Step 4: 提交**

```bash
git add plugins/zhao-website/server/src/content-types/section/schema.json
git commit -m "feat(section): 新增专题内容配置与案例反向关系"
```

---

### Task 2: `case` 模型新增 `section`

**Files:**
- Modify: `E:\code\basic\plugins\zhao-website\server\src\content-types\case\schema.json`

- [ ] **Step 1: 在 `deletedAt` 之后插入 `section`**

```json
    "deletedAt": {
      "type": "datetime",
      "default": null
    },
    "section": {
      "type": "relation",
      "relation": "manyToOne",
      "target": "plugin::zhao-website.section",
      "inversedBy": "cases"
    }
```

注意把原 `"deletedAt": {...}` 后的闭合逗号改为上例形态（`deletedAt` 对象后加逗号，`section` 为最后一项）。

- [ ] **Step 2: 校验 JSON 合法**

Run: `node -e "const s=JSON.parse(require('fs').readFileSync('plugins/zhao-website/server/src/content-types/case/schema.json','utf8'));console.log(s.attributes.section.relation, s.attributes.section.inversedBy)"`

工作目录：`E:\code\basic`
Expected: `manyToOne cases`

- [ ] **Step 3: 提交**

```bash
git add plugins/zhao-website/server/src/content-types/case/schema.json
git commit -m "feat(case): 新增所属板块关系"
```

---

### Task 3: `case` service 支持板块过滤与 slug 前缀

**Files:**
- Modify: `E:\code\basic\plugins\zhao-website\server\src\services\case.ts`

- [ ] **Step 1: 顶部引入板块工具**

```ts
import { resolveSectionFilter, getSectionSlug } from "./utils/section-filter";
```

- [ ] **Step 2: `find` 增加 `section` 过滤**

把方法开头改为：

```ts
  async find(siteId: number, query: any = {}) {
    const { page = 1, pageSize = 20, tag, status, isFeatured, q, section } = query;
    const extra: any = {};
    if (status) extra.status = status;
    if (isFeatured !== undefined) extra.isFeatured = isFeatured === "true" || isFeatured === true;
    if (section) extra.section = await resolveSectionFilter(strapi, siteId, section);
```

- [ ] **Step 3: `findOneAdmin` 补充 `section` 以便 update 取到原板块**

在 `populate: { ... structuredData: true, }` 内加一行：

```ts
        section: true,
```

- [ ] **Step 4: `create` 生成带板块前缀的 slug**

把 `create` 前两行改为：

```ts
  async create(siteId: number, data: any) {
    const prefix = await getSectionSlug(strapi, siteId, data.section);
    const slug = data.slug || await generateUniqueSlug(strapi, UID, siteId, data.title || "untitled", undefined, prefix);
```

- [ ] **Step 5: `update` 生成带板块前缀的 slug**

把 `update` 中的 slug 分支改为：

```ts
    const prefix = await getSectionSlug(strapi, siteId, data.section ?? existing.section);
    if (data.slug && data.slug !== existing.slug) {
      updateData.slug = await generateUniqueSlug(strapi, UID, siteId, data.slug, documentId, prefix);
    }
```

- [ ] **Step 6: 类型检查**

Run: `npx tsc -p tsconfig.server.json --noEmit`

工作目录：`E:\code\basic`
Expected: 无输出（退出码 0）

- [ ] **Step 7: 提交**

```bash
git add plugins/zhao-website/server/src/services/case.ts
git commit -m "feat(case): 支持按板块过滤与板块前缀 slug"
```

---

### Task 4: `section` service 统计增加 `case`

**Files:**
- Modify: `E:\code\basic\plugins\zhao-website\server\src\services\section.ts`

- [ ] **Step 1: `CONTENT_UIDS` 增加 case**

```ts
const CONTENT_UIDS = [
  "plugin::zhao-website.article",
  "plugin::zhao-website.geo-article",
  "plugin::zhao-website.tutorial",
  "plugin::zhao-website.faq",
  "plugin::zhao-website.product",
  "plugin::zhao-website.download",
  "plugin::zhao-website.case",
];
```

- [ ] **Step 2: 类型检查**

Run: `npx tsc -p tsconfig.server.json --noEmit`

工作目录：`E:\code\basic`
Expected: 无输出

- [ ] **Step 3: 提交**

```bash
git add plugins/zhao-website/server/src/services/section.ts
git commit -m "feat(section): 聚合统计包含案例"
```

---

### Task 5: 后台 schema 与类型整体校验

**Files:**
- Create: `E:\code\.tmp\verify-ski-schema.js`（临时文件，不提交）

- [ ] **Step 1: 写校验脚本**

```js
const fs = require("fs");
const assert = require("assert");

const base = "E:/code/basic/plugins/zhao-website/server/src/content-types";
const section = JSON.parse(fs.readFileSync(`${base}/section/schema.json`, "utf8"));
const kase = JSON.parse(fs.readFileSync(`${base}/case/schema.json`, "utf8"));

assert.ok(section.attributes.content, "section.content 缺失");
assert.strictEqual(section.attributes.content.localized, true);
assert.ok(section.attributes.cases, "section.cases 缺失");
assert.strictEqual(section.attributes.cases.mappedBy, "section");
assert.strictEqual(kase.attributes.section.relation, "manyToOne");
assert.strictEqual(kase.attributes.section.inversedBy, "cases");
console.log("PASS schema");
```

- [ ] **Step 2: 运行**

Run: `node .tmp/verify-ski-schema.js`

工作目录：`E:\code`
Expected: `PASS schema`

- [ ] **Step 3: 运行类型检查**

Run: `npx tsc -p tsconfig.server.json --noEmit`

工作目录：`E:\code\basic`
Expected: 无输出

---

### Task 6: 前台数据层收敛类型与接口

**Files:**
- Modify: `E:\code\strapi-site\lib\section.ts`

- [ ] **Step 1: 用以下完整内容替换文件**

```ts
import { API_ROOT } from "@/lib/env";

/**
 * 业务板块前台数据层（公开接口）。
 *
 * 数据源：
 * - GET /sections?locale=           板块列表
 * - GET /sections/{slug}?locale=    板块详情（含七类已发布内容计数与 content 配置）
 * - GET /geo-articles|/articles|/products|/cases|/faqs?section=  板块内内容
 */

export type SectionKind = "guides" | "blog" | "courses" | "cases";

export type SectionThemeConfig = { mode?: "inherit" | "custom"; theme?: string };

export type SectionHero = {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  primaryCta?: { label?: string; href?: string };
  secondaryCta?: { label?: string; href?: string };
};

export type SectionBoardType = { name?: string; tag?: string; desc?: string };
export type SectionVenue = { code?: string; name?: string; desc?: string; tag?: string };
export type SectionContact = { phone?: string; wechat?: string; address?: string; note?: string };

export type SectionContent = {
  hero?: SectionHero;
  boardTypes?: SectionBoardType[];
  venues?: SectionVenue[];
  contact?: SectionContact;
};

export type Section = {
  id: number;
  documentId: string;
  name: string;
  slug: string;
  description?: string;
  seoTitle?: string;
  seoDescription?: string;
  themeConfig?: SectionThemeConfig;
  content?: SectionContent;
  icon?: { url?: string } | null;
  cover?: { url?: string } | null;
  order?: number;
  /** 七类已发布内容计数，键为模型名：article / geo-article / tutorial / faq / product / download / case */
  counts?: Record<string, number>;
};

export type SectionItem = {
  id: number;
  documentId?: string;
  title: string;
  slug: string;
  excerpt?: string;
  publishedAt?: string;
  coverImage?: any;
  price?: number | string | null;
  priceRange?: string;
  priceUnit?: string;
  features?: unknown;
  testimonial?: string;
  clientName?: string;
  question?: string;
  answer?: string;
};

export type SectionFaq = { question: string; answer: string };

export const SECTION_KINDS: SectionKind[] = ["guides", "blog", "courses", "cases"];

export const SECTION_KIND_META: Record<
  SectionKind,
  { endpoint: string; countKey: string; zh: string; en: string }
> = {
  guides: { endpoint: "/geo-articles", countKey: "geo-article", zh: "攻略指南", en: "Guides" },
  blog: { endpoint: "/articles", countKey: "article", zh: "资讯文章", en: "Blog" },
  courses: { endpoint: "/products", countKey: "product", zh: "课程", en: "Courses" },
  cases: { endpoint: "/cases", countKey: "case", zh: "教学案例", en: "Cases" },
};

/** 已存在的详情路由；courses / cases 首期不产生链接 */
const DETAIL_ROUTE: Partial<Record<SectionKind, string>> = {
  guides: "/geo-article",
  blog: "/articles",
};

export function isSectionKind(value: string | undefined): value is SectionKind {
  return !!value && (SECTION_KINDS as string[]).includes(value);
}

export function sectionKindLabel(kind: SectionKind, locale: string): string {
  const meta = SECTION_KIND_META[kind];
  return locale === "en" ? meta.en : meta.zh;
}

export function sectionCount(section: Section, kind: SectionKind): number {
  return Number(section.counts?.[SECTION_KIND_META[kind].countKey] ?? 0);
}

/** 板块内内容的详情链接（无对应详情页时返回 null） */
export function sectionItemPath(locale: string, slug: string, kind: SectionKind): string | null {
  const prefix = DETAIL_ROUTE[kind];
  if (!prefix) return null;
  const base = `${prefix}/${encodeURIComponent(slug)}`;
  return locale === "en" ? `/en${base}` : base;
}

/** 主题解析：custom 用板块主题，inherit 用站点默认（当前由调用方传 amber） */
export function resolveSectionTheme(section: Section, siteDefault = "amber"): string {
  const cfg = section.themeConfig || {};
  return cfg.mode === "custom" && cfg.theme ? cfg.theme : siteDefault;
}

async function getJson(url: string): Promise<any | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

function normalizeItem(raw: any): SectionItem | null {
  const slug = String(raw?.slug ?? "").trim();
  if (!slug) return null;
  return {
    id: Number(raw?.id ?? 0),
    documentId: raw?.documentId,
    title: String(raw?.title ?? raw?.name ?? raw?.question ?? slug),
    slug,
    excerpt: raw?.excerpt ?? raw?.summary ?? undefined,
    publishedAt: raw?.publishedAt,
    coverImage: raw?.coverImage,
    price: raw?.price ?? undefined,
    priceRange: raw?.priceRange ?? undefined,
    priceUnit: raw?.priceUnit ?? undefined,
    features: raw?.features ?? undefined,
    testimonial: raw?.testimonial ?? undefined,
    clientName: raw?.clientName ?? undefined,
    question: raw?.question ?? undefined,
    answer: raw?.answer ?? undefined,
  };
}

export async function listSections(locale: string): Promise<Section[]> {
  const data = await getJson(`${API_ROOT}/sections?locale=${encodeURIComponent(locale)}`);
  const list = Array.isArray(data) ? data : data?.results ?? [];
  return list.filter((s: any) => s?.slug);
}

export async function getSection(slug: string, locale: string): Promise<Section | null> {
  if (!slug) return null;
  const data = await getJson(
    `${API_ROOT}/sections/${encodeURIComponent(slug)}?locale=${encodeURIComponent(locale)}`
  );
  if (!data || !data.slug) return null;
  return data as Section;
}

export async function listSectionContent(
  kind: SectionKind,
  sectionSlug: string,
  locale: string,
  pageSize = 60
): Promise<SectionItem[]> {
  const { endpoint } = SECTION_KIND_META[kind];
  const data = await getJson(
    `${API_ROOT}${endpoint}?section=${encodeURIComponent(sectionSlug)}&locale=${encodeURIComponent(locale)}&pageSize=${pageSize}`
  );
  const list = Array.isArray(data) ? data : data?.results ?? [];
  return list.map(normalizeItem).filter(Boolean) as SectionItem[];
}

/** 板块首页聚合：各类型取前 N 条 */
export async function listSectionHighlights(
  sectionSlug: string,
  locale: string,
  limit = 6
): Promise<{ kind: SectionKind; items: SectionItem[] }[]> {
  return Promise.all(
    SECTION_KINDS.map(async (kind) => ({
      kind,
      items: await listSectionContent(kind, sectionSlug, locale, limit),
    }))
  );
}

/** 板块问答：仅取已发布，默认 8 条 */
export async function listSectionFaqs(
  sectionSlug: string,
  locale: string,
  limit = 8
): Promise<SectionFaq[]> {
  const data = await getJson(
    `${API_ROOT}/faqs?section=${encodeURIComponent(sectionSlug)}&locale=${encodeURIComponent(locale)}&pageSize=${limit}`
  );
  const list = Array.isArray(data) ? data : data?.results ?? [];
  return list
    .map((raw: any) => ({
      question: String(raw?.question ?? "").trim(),
      answer: String(raw?.answer ?? "").trim(),
    }))
    .filter((f: SectionFaq) => f.question && f.answer);
}
```

- [ ] **Step 2: 类型检查**

Run: `npx tsc --noEmit`

工作目录：`E:\code\strapi-site`
Expected: 此时 `SectionView.tsx` 会因 `products` 类型与新增 props 报错，属预期，Task 8 修复。

- [ ] **Step 3: 提交（与 Task 8 合并提交，此处不单独提交）**

---

### Task 7: 新增 FAQ 结构化数据生成器

**Files:**
- Create: `E:\code\strapi-site\lib\section-seo.ts`

- [ ] **Step 1: 写文件**

```ts
/** 板块页结构化数据生成（与 lib/geo-seo.ts 同层） */

function stripHtml(input: string): string {
  return String(input || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * FAQPage：仅输出页面真实展示的问答。
 * - 纯文本（去标签）
 * - 空问题/空答案丢弃，按问题去重
 * - 无有效条目返回 null，调用方不渲染 script
 */
export function buildFaqJsonLd(
  faqs: { question: string; answer: string }[]
): Record<string, unknown> | null {
  const seen = new Set<string>();
  const entities = faqs
    .map((f) => ({ question: stripHtml(f.question), answer: stripHtml(f.answer) }))
    .filter((f) => f.question && f.answer)
    .filter((f) => (seen.has(f.question) ? false : (seen.add(f.question), true)))
    .map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    }));

  if (entities.length === 0) return null;
  return { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: entities };
}
```

- [ ] **Step 2: 用 node 快速验证行为**

Create `E:\code\.tmp\verify-faq-jsonld.js`:

```js
const assert = require("assert");
const { buildFaqJsonLd } = require("./faq-jsonld.cjs");

assert.strictEqual(buildFaqJsonLd([]), null);
assert.strictEqual(buildFaqJsonLd([{ question: " ", answer: "x" }]), null);

const one = buildFaqJsonLd([{ question: "怕摔怎么办？", answer: "<p>先上平地课</p>" }]);
assert.strictEqual(one["@type"], "FAQPage");
assert.strictEqual(one.mainEntity[0].acceptedAnswer.text, "先上平地课");

const dup = buildFaqJsonLd([
  { question: "怕摔怎么办？", answer: "A" },
  { question: "怕摔怎么办？", answer: "B" },
]);
assert.strictEqual(dup.mainEntity.length, 1);

console.log("PASS faq-jsonld");
```

把 `lib/section-seo.ts` 的 `buildFaqJsonLd` 与 `stripHtml` 复制到 `E:\code\.tmp\faq-jsonld.cjs`，末尾加 `module.exports = { buildFaqJsonLd };`，然后运行：

Run: `node .tmp/verify-faq-jsonld.js`

工作目录：`E:\code`
Expected: `PASS faq-jsonld`

- [ ] **Step 3: 类型检查**

Run: `npx tsc --noEmit`

工作目录：`E:\code\strapi-site`
Expected: 仅剩 `SectionView.tsx` 的预期报错

---

### Task 8: 重写板块视图（九个模块 + 两个 JSON-LD）

**Files:**
- Modify: `E:\code\strapi-site\components\views\SectionView.tsx`
- Create: `E:\code\strapi-site\components\views\SkiThemePreview.tsx`

- [ ] **Step 1: 新增主题预览客户端组件**

```tsx
"use client";

import { useEffect } from "react";

/** 仅预览：?theme= 覆盖页面根节点主题，不写入存储、不改变 canonical */
export default function SkiThemePreview() {
  useEffect(() => {
    const theme = new URLSearchParams(window.location.search).get("theme");
    if (!theme || !/^[a-z-]{1,20}$/.test(theme)) return;
    const root = document.querySelector(".section-page");
    if (root) root.setAttribute("data-ski-theme", theme);
  }, []);
  return null;
}
```

- [ ] **Step 2: 用以下完整内容替换 `SectionView.tsx`**

```tsx
import Link from "next/link";
import {
  SECTION_KINDS,
  SECTION_KIND_META,
  resolveSectionTheme,
  sectionCount,
  sectionItemPath,
  sectionKindLabel,
  type Section,
  type SectionFaq,
  type SectionItem,
  type SectionKind,
} from "@/lib/section";
import { buildFaqJsonLd } from "@/lib/section-seo";
import { sectionPath } from "@/lib/section-route";
import SkiThemePreview from "./SkiThemePreview";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

const DEFAULT_HERO = {
  eyebrow: "JOYOGO SKI ACADEMY",
  title: "吉林市新手滑雪，第一次就学会停住",
  subtitle: "零基础小班教学，松花湖 / 北大湖 / 五家山",
  primaryCta: { label: "预约咨询", href: "#lead" },
  secondaryCta: { label: "查看选板型", href: "#types" },
};

const DEFAULT_BOARD_TYPES = [
  { name: "双板", tag: "入门简单，上手慢", desc: "两只板更稳，第一节课就能自己刹车。" },
  { name: "单板", tag: "入门难，上手快", desc: "先学侧向站姿与横滑，再谈换刃。" },
];

const DEFAULT_VENUES = [
  { code: "A", name: "松花湖", desc: "初级道独立，配套成熟，距市区较近。", tag: "适合首课" },
  { code: "B", name: "北大湖", desc: "雪质好、中高级道多，新手建议错峰。", tag: "需错峰" },
  { code: "C", name: "五家山", desc: "相对小众、人流少，适合怕拥挤的初学者。", tag: "人流少" },
];

const DEFAULT_CONTACT = { note: "价格随班型与场地不同，客服先说明全含范围" };

function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

function ItemCard({
  item,
  kind,
  locale,
}: {
  item: SectionItem;
  kind: SectionKind;
  locale: string;
}) {
  const href = sectionItemPath(locale, item.slug, kind);
  const price = item.price ?? item.priceRange;
  const body = (
    <>
      <h3>{item.title}</h3>
      {kind === "courses" ? (
        <p className="ski-price">
          {price ? `${price}${item.priceUnit ? ` / ${item.priceUnit}` : ""}` : "咨询报价"}
        </p>
      ) : null}
      {kind === "cases" && item.testimonial ? (
        <blockquote className="ski-quote">{item.testimonial}</blockquote>
      ) : null}
      {kind !== "courses" && kind !== "cases" && item.excerpt ? <p>{item.excerpt}</p> : null}
    </>
  );
  return <li className="ski-card">{href ? <Link href={href}>{body}</Link> : body}</li>;
}

function ItemList({
  items,
  kind,
  locale,
}: {
  items: SectionItem[];
  kind: SectionKind;
  locale: string;
}) {
  if (items.length === 0) return <p className="ski-empty">暂无内容</p>;
  return (
    <ul className="ski-grid">
      {items.map((item) => (
        <ItemCard key={item.id || item.slug} item={item} kind={kind} locale={locale} />
      ))}
    </ul>
  );
}

type SectionCommonProps = { section: Section; locale: string };

/** 板块首页：九模块 + ItemList + FAQPage */
export function SectionHomeView({
  section,
  locale,
  highlights,
  faqs,
}: SectionCommonProps & {
  highlights: { kind: SectionKind; items: SectionItem[] }[];
  faqs: SectionFaq[];
}) {
  const theme = resolveSectionTheme(section);
  const content = section.content || {};
  const hero = { ...DEFAULT_HERO, ...(content.hero || {}) };
  const boardTypes = content.boardTypes?.length ? content.boardTypes : DEFAULT_BOARD_TYPES;
  const venues = content.venues?.length ? content.venues : DEFAULT_VENUES;
  const contact = { ...DEFAULT_CONTACT, ...(content.contact || {}) };
  const canonical = `${SITE_URL}${locale === "en" ? `/en/${section.slug}` : `/${section.slug}`}`;

  const listEntries = highlights.flatMap(({ kind, items }) =>
    items
      .map((item) => ({ name: item.title, path: sectionItemPath(locale, item.slug, kind) }))
      .filter((entry): entry is { name: string; path: string } => !!entry.path)
  );
  const listItems = listEntries.map((entry, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: entry.name,
    url: `${SITE_URL}${entry.path}`,
  }));
  const faqJsonLd = buildFaqJsonLd(faqs);
  const kindItems = (kind: SectionKind) => highlights.find((h) => h.kind === kind)?.items ?? [];

  return (
    <main className="section-page" data-ski-theme={theme}>
      <SkiThemePreview />

      <section className="ski-hero" id="hero">
        <p className="ski-eyebrow">{hero.eyebrow}</p>
        <h1>{hero.title}</h1>
        <p>{hero.subtitle}</p>
        <div className="ski-actions">
          <Link className="ski-btn" href={hero.primaryCta?.href || "#lead"}>
            {hero.primaryCta?.label || "预约咨询"}
          </Link>
          <Link className="ski-btn ski-btn-line" href={hero.secondaryCta?.href || "#types"}>
            {hero.secondaryCta?.label || "查看选板型"}
          </Link>
        </div>
      </section>

      <section className="ski-block" id="types">
        <h2>双板还是单板</h2>
        <ul className="ski-grid">
          {boardTypes.map((t, i) => (
            <li key={i} className="ski-card">
              <h3>{t.name}</h3>
              <p className="ski-tag">{t.tag}</p>
              <p>{t.desc}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="ski-block" id="courses">
        <h2>课程</h2>
        <ItemList items={kindItems("courses")} kind="courses" locale={locale} />
      </section>

      <section className="ski-block" id="cases">
        <h2>教学案例展示</h2>
        <ItemList items={kindItems("cases")} kind="cases" locale={locale} />
      </section>

      <section className="ski-block" id="venues">
        <h2>三家雪场介绍</h2>
        <ul className="ski-grid">
          {venues.map((v, i) => (
            <li key={i} className="ski-card">
              <span className="ski-code">{v.code}</span>
              <h3>{v.name}</h3>
              <p>{v.desc}</p>
              {v.tag ? <p className="ski-tag">{v.tag}</p> : null}
            </li>
          ))}
        </ul>
      </section>

      <section className="ski-block" id="guides">
        <h2>来之前先看懂</h2>
        <ItemList items={kindItems("guides")} kind="guides" locale={locale} />
      </section>

      <section className="ski-block" id="articles">
        <h2>本地资讯</h2>
        <ItemList items={kindItems("blog")} kind="blog" locale={locale} />
      </section>

      <section className="ski-block" id="faq">
        <h2>常见问题</h2>
        {faqs.length === 0 ? (
          <p className="ski-empty">暂无内容</p>
        ) : (
          <div className="ski-faq">
            {faqs.map((f) => (
              <details key={f.question}>
                <summary>{f.question}</summary>
                <p>{f.answer}</p>
              </details>
            ))}
          </div>
        )}
      </section>

      <section className="ski-block ski-contact" id="lead">
        <h2>先聊聊，再决定上不上雪</h2>
        {contact.note ? <p>{contact.note}</p> : null}
        {contact.phone ? <p>电话 {contact.phone}</p> : null}
        {contact.wechat ? <p>微信 {contact.wechat}</p> : null}
        {contact.address ? <p>地址 {contact.address}</p> : null}
      </section>

      {listItems.length > 0 ? (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: section.name,
            url: canonical,
            numberOfItems: listItems.length,
            itemListElement: listItems,
          }}
        />
      ) : null}
      {faqJsonLd ? <JsonLd data={faqJsonLd} /> : null}
    </main>
  );
}

/** 板块列表页：guides / blog / courses / cases */
export function SectionListView({
  section,
  locale,
  kind,
  items,
}: SectionCommonProps & { kind: SectionKind; items: SectionItem[] }) {
  const theme = resolveSectionTheme(section);
  return (
    <main className="section-page" data-ski-theme={theme}>
      <SkiThemePreview />
      <section className="ski-block">
        <h2>
          {section.name} · {SECTION_KIND_META[kind][locale === "en" ? "en" : "zh"]}
        </h2>
        <ItemList items={items} kind={kind} locale={locale} />
      </section>
    </main>
  );
}
```

- [ ] **Step 3: 类型检查**

Run: `npx tsc --noEmit`

工作目录：`E:\code\strapi-site`
Expected: 无输出

- [ ] **Step 4: 提交**

```bash
git add lib/section.ts lib/section-seo.ts components/views/SectionView.tsx components/views/SkiThemePreview.tsx
git commit -m "feat(section): 板块首页接入真实数据与 FAQ 结构化数据"
```

---

### Task 9: 四套主题变量与板块样式

**Files:**
- Create: `E:\code\strapi-site\app\ski-theme.css`
- Modify: `E:\code\strapi-site\app\layout.tsx`

- [ ] **Step 1: 新建 `app/ski-theme.css`**

```css
/* Joyogo 板块主题：仅 token，不改结构与布局。
   4 套 token 完整主题；dark/editorial/minimal 为早期原型，未纳入注册表。 */

[data-ski-theme="nordic"] {
  --ski-bg: #fcfcfb;
  --ski-surface: #ffffff;
  --ski-ink: #111214;
  --ski-body: #34383c;
  --ski-mute: #8a8984;
  --ski-line: #e7e5e0;
  --ski-primary: #3f6f93;
  --ski-primary-deep: #2f5876;
  --ski-primary-wash: #eef3f6;
  --ski-on-primary: #ffffff;
  --ski-accent: #dbe7ee;
  --ski-accent-ink: #2f5876;
  --ski-radius: 2px;
  --ski-shadow: 0 1px 2px rgba(17,18,20,.03), 0 6px 18px rgba(17,18,20,.05);
}

[data-ski-theme="energy"] {
  --ski-bg: #071528;
  --ski-surface: #0d2140;
  --ski-ink: #f7f5ee;
  --ski-body: #dfe6ef;
  --ski-mute: #8ea3bd;
  --ski-line: rgba(247,245,238,.14);
  --ski-primary: #e8ff3f;
  --ski-primary-deep: #c9e21a;
  --ski-primary-wash: rgba(232,255,63,.14);
  --ski-on-primary: #071528;
  --ski-accent: #d97757;
  --ski-accent-ink: #2a1208;
  --ski-radius: 0px;
  --ski-shadow: 0 1px 2px rgba(0,0,0,.30), 0 10px 26px rgba(0,0,0,.35);
  color-scheme: dark;
}

[data-ski-theme="warm"] {
  --ski-bg: #faf9f5;
  --ski-surface: #ffffff;
  --ski-ink: #141413;
  --ski-body: #33322d;
  --ski-mute: #6f6d64;
  --ski-line: rgba(20,20,19,.12);
  --ski-primary: #2f7fd0;
  --ski-primary-deep: #1b5b96;
  --ski-primary-wash: #eaf3fb;
  --ski-on-primary: #ffffff;
  --ski-accent: #f6c445;
  --ski-accent-ink: #4a3600;
  --ski-radius: 18px;
  --ski-shadow: 0 1px 2px rgba(20,20,19,.04), 0 10px 28px rgba(20,20,19,.06);
}

[data-ski-theme="amber"] {
  --ski-bg: #faf9f5;
  --ski-surface: #ffffff;
  --ski-ink: #141413;
  --ski-body: #33322d;
  --ski-mute: #6f6d64;
  --ski-line: rgba(20,20,19,.12);
  --ski-primary: #b4512c;
  --ski-primary-deep: #8f4526;
  --ski-primary-wash: #f8ede6;
  --ski-on-primary: #ffffff;
  --ski-accent: #f6c445;
  --ski-accent-ink: #4a3600;
  --ski-radius: 18px;
  --ski-shadow: 0 1px 2px rgba(20,20,19,.04), 0 10px 28px rgba(20,20,19,.06);
}

.section-page {
  background: var(--ski-bg, #faf9f5);
  color: var(--ski-body, #33322d);
  min-height: 60vh;
  padding: 0 24px 64px;
}

.section-page h1,
.section-page h2,
.section-page h3 {
  color: var(--ski-ink, #141413);
}

.ski-hero {
  max-width: 960px;
  margin: 0 auto;
  padding: 56px 0 32px;
}

.ski-eyebrow {
  font-size: 12px;
  letter-spacing: .16em;
  color: var(--ski-primary-deep, #8f4526);
  margin-bottom: 12px;
}

.ski-hero h1 {
  font-size: clamp(28px, 4vw, 44px);
  line-height: 1.2;
  margin-bottom: 12px;
}

.ski-hero p {
  color: var(--ski-mute, #6f6d64);
}

.ski-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 20px;
}

.ski-btn {
  display: inline-flex;
  align-items: center;
  padding: 10px 20px;
  border-radius: var(--ski-radius, 18px);
  background: var(--ski-primary, #b4512c);
  color: var(--ski-on-primary, #fff);
  text-decoration: none;
  border: 1px solid var(--ski-primary, #b4512c);
}

.ski-btn-line {
  background: transparent;
  color: var(--ski-primary-deep, #8f4526);
}

.ski-block {
  max-width: 960px;
  margin: 0 auto;
  padding: 32px 0;
  border-top: 1px solid var(--ski-line, rgba(20,20,19,.12));
}

.ski-block h2 {
  font-size: 22px;
  margin-bottom: 16px;
}

.ski-grid {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 16px;
}

.ski-card {
  background: var(--ski-surface, #fff);
  border: 1px solid var(--ski-line, rgba(20,20,19,.12));
  border-radius: var(--ski-radius, 18px);
  padding: 18px 20px;
  box-shadow: var(--ski-shadow, none);
}

.ski-card a {
  color: inherit;
  text-decoration: none;
}

.ski-card h3 {
  font-size: 16px;
  margin-bottom: 6px;
}

.ski-price {
  color: var(--ski-primary-deep, #8f4526);
  font-weight: 600;
}

.ski-tag {
  display: inline-block;
  font-size: 12px;
  color: var(--ski-accent-ink, #4a3600);
  background: var(--ski-accent, #f6c445);
  border-radius: 999px;
  padding: 2px 10px;
  margin: 6px 0;
}

.ski-quote {
  margin: 8px 0 0;
  padding-left: 12px;
  border-left: 3px solid var(--ski-primary, #b4512c);
  color: var(--ski-body, #33322d);
}

.ski-code {
  font-size: 12px;
  color: var(--ski-mute, #6f6d64);
}

.ski-empty {
  color: var(--ski-mute, #6f6d64);
  font-size: 14px;
}

.ski-faq details {
  border-bottom: 1px solid var(--ski-line, rgba(20,20,19,.12));
  padding: 12px 0;
}

.ski-faq summary {
  cursor: pointer;
  font-weight: 500;
  color: var(--ski-ink, #141413);
}

.ski-faq p {
  margin-top: 8px;
  color: var(--ski-body, #33322d);
}

.ski-contact p {
  margin: 6px 0;
  color: var(--ski-body, #33322d);
}
```

- [ ] **Step 2: 在 `app/layout.tsx` 引入样式**

```tsx
import "./globals.css";
import "./ski-theme.css";
```

- [ ] **Step 3: 类型/构建检查（先跳过完整构建）**

Run: `npx tsc --noEmit`

工作目录：`E:\code\strapi-site`
Expected: 无输出

- [ ] **Step 4: 提交（与 Task 10 合并）**

---

### Task 10: 路由传入问答数据

**Files:**
- Modify: `E:\code\strapi-site\app\[locale]\[section]\page.tsx`
- Modify: `E:\code\strapi-site\app\[locale]\page.tsx`

- [ ] **Step 1: `[section]/page.tsx` 引入 `listSectionFaqs`**

```ts
import {
  SECTION_KINDS,
  getSection,
  listSectionContent,
  listSectionFaqs,
  listSectionHighlights,
  listSections,
  sectionKindLabel,
} from "@/lib/section";
```

- [ ] **Step 2: 首页分支并发取问答并传入**

```tsx
  if (!route.kind) {
    const [highlights, faqs] = await Promise.all([
      listSectionHighlights(section.slug, route.locale),
      listSectionFaqs(section.slug, route.locale),
    ]);
    return (
      <SectionHomeView
        section={section}
        locale={route.locale}
        highlights={highlights}
        faqs={faqs}
      />
    );
  }
```

- [ ] **Step 3: `[locale]/page.tsx` 的板块分支同样处理**

```ts
import { listSections, getSection, listSectionHighlights, listSectionFaqs } from "@/lib/section";
```

```tsx
    if (section) {
      const [highlights, faqs] = await Promise.all([
        listSectionHighlights(section.slug, sectionRoute.locale),
        listSectionFaqs(section.slug, sectionRoute.locale),
      ]);
      return (
        <SectionHomeView
          section={section}
          locale={sectionRoute.locale}
          highlights={highlights}
          faqs={faqs}
        />
      );
    }
```

- [ ] **Step 4: 类型检查**

Run: `npx tsc --noEmit`

工作目录：`E:\code\strapi-site`
Expected: 无输出

- [ ] **Step 5: 提交**

```bash
git add app/ski-theme.css app/layout.tsx app/[locale]/[section]/page.tsx app/[locale]/page.tsx
git commit -m "feat(section): 首页模块样式与问答数据接入"
```

---

### Task 11: 本地 mock 构建与产物校验

**Files:**
- Create: `E:\code\.tmp\mock-ski-api.js`（临时，不提交）
- Create: `E:\code\.tmp\check-ski-out.js`（临时，不提交）

- [ ] **Step 1: 写 mock 服务**

```js
const http = require("http");
const https = require("https");

const section = {
  id: 1,
  documentId: "ski-doc",
  name: "滑雪",
  slug: "ski",
  description: "吉林市新手滑雪",
  order: 1,
  themeConfig: { mode: "custom", theme: "amber" },
  content: { hero: { title: "测试 Hero" }, contact: { phone: "13800000000" } },
  counts: { "geo-article": 1, article: 1, product: 1, case: 1 },
};

const items = {
  "/geo-articles": { results: [{ id: 11, title: "测试攻略", slug: "ski-guide", excerpt: "摘要" }] },
  "/articles": { results: [{ id: 12, title: "测试资讯", slug: "ski-news", excerpt: "摘要" }] },
  "/products": { results: [{ id: 13, name: "启蒙班", slug: "ski-intro", price: 399, priceUnit: "次", features: [{ title: "2 小时" }] }] },
  "/cases": { results: [{ id: 14, title: "不敢上坡到自己停住", slug: "ski-case", testimonial: "结课能自己刹车" }] },
  "/faqs": { results: [{ id: 15, question: "第一次滑雪怕摔怎么办？", answer: "先上平地课。" }] },
};

http
  .createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1:4567");
    const path = url.pathname.replace("/api/zhao-website/v1", "");
    const send = (data) => {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify(data));
    };
    if (path === "/sections") return send([section]);
    if (path === "/sections/ski") return send(section);
    if (items[path]) return send(items[path]);
    https
      .get(`https://www.joho.cn${req.url}`, (up) => {
        res.writeHead(up.statusCode || 502, up.headers);
        up.pipe(res);
      })
      .on("error", () => {
        res.writeHead(502);
        res.end("");
      });
  })
  .listen(4567, "127.0.0.1", () => console.log("mock on 4567"));
```

- [ ] **Step 2: 写产物检查脚本**

```js
const fs = require("fs");
const path = require("path");

const html = fs.readFileSync(path.join("out", "ski.html"), "utf8");
for (const marker of ["FAQPage", "ItemList", 'data-ski-theme="amber"', "启蒙班", "结课能自己刹车", "第一次滑雪怕摔怎么办"]) {
  if (!html.includes(marker)) throw new Error(`missing in out/ski.html: ${marker}`);
}
for (const f of ["out/ski/courses.html", "out/ski/cases.html", "out/en/ski.html"]) {
  if (!fs.existsSync(f)) throw new Error(`missing file: ${f}`);
}
console.log("PASS out");
```

- [ ] **Step 3: 启动 mock（后台）**

Run: `node .tmp/mock-ski-api.js`

工作目录：`E:\code`
Expected: `mock on 4567`

- [ ] **Step 4: 用 mock 构建前台**

```powershell
$env:NEXT_PUBLIC_API_ORIGIN="http://127.0.0.1:4567"
npx next build
```

工作目录：`E:\code\strapi-site`
Expected: 构建成功，路由列表包含 `/ski`、`/ski/courses`、`/ski/cases`、`/en/ski`

- [ ] **Step 5: 检查产物**

Run: `node .tmp/check-ski-out.js`

工作目录：`E:\code\strapi-site`
Expected: `PASS out`

- [ ] **Step 6: 停止 mock 进程**

在 mock 终端按 `Ctrl+C`；或用 PowerShell 按端口结束：

```powershell
Get-NetTCPConnection -LocalPort 4567 | Select-Object -ExpandProperty OwningProcess | ForEach-Object { Stop-Process -Id $_ -Force }
```

- [ ] **Step 7: 恢复构建环境**

关闭终端环境变量即可；`E:\code\strapi-site\.env.local` 中 `NEXT_PUBLIC_API_ORIGIN=https://www.joho.cn` 保持不变。

---

### Task 12: 提交与推送

- [ ] **Step 1: 确认前台待提交文件**

Run: `git status --short`

工作目录：`E:\code\strapi-site`
Expected 至少包含：

```
 M app/[locale]/page.tsx
 M app/layout.tsx
 M app/[locale]/[section]/page.tsx
?? app/ski-theme.css
?? components/views/SkiThemePreview.tsx
?? components/views/SectionView.tsx
?? lib/section-seo.ts
?? lib/section.ts
```

- [ ] **Step 2: 提交前台**

```bash
git add app/ski-theme.css app/layout.tsx "app/[locale]/page.tsx" "app/[locale]/[section]/page.tsx" components/views/SectionView.tsx components/views/SkiThemePreview.tsx lib/section.ts lib/section-seo.ts
git commit -m "feat(site): 滑雪板块接入真实内容与主题变量"
git push
```

- [ ] **Step 3: 提交插件仓库**

```bash
cd E:\code\basic
git status --short
git push
```

`basic` 的各任务已在 Task 1–4 分别提交，这里只做最终推送确认。

- [ ] **Step 4: 生产生效（沿用阶段三流程）**

1. `zhao-website` 插件 rebuild（`dist` 未纳入版本控制）
2. 重启 Strapi，确认 `/api/zhao-website/v1/sections/ski` 返回 `content` 与 `counts.case`
3. 重新构建 `strapi-site` 并部署 `out/`，确认线上 `/ski`、`/ski/courses`、`/ski/cases` 为真实数据

---

## 自审记录

- **Spec 覆盖**：§3.1 `content`/`cases` → Task 1；§3.2 case 关系 → Task 2；§3.5 映射 → Task 6/8；§4 主题 → Task 8/9；§6 路径 → Task 6/10；§7.2 模块 → Task 8；§7.3 FAQ JSON-LD → Task 7/8；§9 接口 → Task 3/4；§10 迁移 → Task 12；§12 验收 → Task 11
- **范围裁定**：`dark` / `editorial` / `minimal` 三套早期原型无完整 token 集，本期不进入主题注册表；`SECTION_KINDS` 由五类收敛为四类，`courses` 指向 `/products`
- **类型一致性**：`SectionKind = guides|blog|courses|cases`；`SectionItem` 新增字段在 `normalizeItem` 中全部赋值；`resolveSectionTheme(section, siteDefault)` 在两个视图中调用
