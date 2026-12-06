# www.joho.cn 多板块内容模型与主题作用域设计

日期：2026-11-04（2026-12-06 增补滑雪专题接入真实数据）
状态：已评审，分阶段实施中
范围：zhao-website / zhao-common 插件的数据模型规划 + 静态主题演示页「设为默认」+ 滑雪板块专题前台接入

## 1. 背景与目标

www.joho.cn 是综合站点，滑雪只是首个专题板块，后续会有温泉、包车、研学等板块。现有内容类型只关联 `site` 与 `article-category`，没有板块概念，导致：

- 板块只能靠分类树隐式表达，与「内容主题分类」语义混叠；
- 查询服务不支持按板块过滤，无法做板块独立首页、独立导航、独立主题；
- 新增板块时无法收敛影响面。

目标：

1. 引入独立「业务板块」实体，内容按板块归属，板块侧反向聚合；
2. 主题支持站点默认 + 板块覆盖两级作用域；
3. 前台路径按板块分区，SEO 权重可独立累积；
4. 静态演示页提供可验收的「设为默认」交互；
5. 滑雪专题页（原型 `ski-demo/themes/home.html`）接入 Strapi 真实数据，课程、案例、问答、攻略分别对应已有内容模型，固定文案由板块配置维护。

非目标：本期不做板块后台 CRUD 管理页，不做课程/案例/产品详情页，不迁移历史内容。

## 2. 现状事实（代码依据）

- 内容类型清单：`plugins/zhao-website/server/src/content-types/index.ts`
- 各内容仅关联 `site` + `category`：`article` / `geo-article` / `faq` / `tutorial` / `product` 的 `schema.json`
- 分类树支持父子，并被 articles/tutorials/faqs/downloads/products 反引用：`article-category/schema.json`
- 查询过滤只处理 `siteId/status/deletedAt/allowIndex/locale`：`services/content-filter.ts`
- 站点主题存储：`zhao-common site-config.themeConfig`（json）、`site-template.themeConfig`（json）
- 对外路由：`routes/content-api.ts`，无板块维度
- `case` 模型字段完整（challenge/solution/results/testimonial/relatedProducts），但**没有 `section`**，服务与前台均无板块能力
- `product` 具备 `section`、`price/priceUnit/priceRange`、`features/specifications`（json）、`availability`
- `faq` 具备 `section`、`order`，无 `allowIndex`
- 前台已实现 `/{section}` 与 `/{section}/{kind}`，kind 为 `guides|blog|courses|products`；详情仍走扁平路由

## 3. 数据模型

### 3.1 新增 `plugin::zhao-website.section`

| 字段 | 类型 | 约束 | 说明 |
|---|---|---|---|
| site | relation manyToOne → `plugin::zhao-common.site-config` | 必填，inversedBy `website_sections` | 板块归属站点 |
| name | string(100) | 必填、localized | 板块名 |
| slug | uid(name) | 必填、localized | 前台路径段 |
| description | text | localized | 板块简介 |
| icon / cover | media(images) | 可空 | 导航图标 / 首页视觉 |
| themeConfig | json | 默认 `{"mode":"inherit","theme":"amber"}` | 板块主题策略 |
| content | json | 默认 `{}`、localized | 专题固定文案（见 §7.1） |
| order | integer | 默认 0 | 导航排序 |
| status | boolean | 默认 true | 上下线 |
| seoTitle / seoDescription | string(60/160) | localized | 板块 SEO |
| deletedAt | datetime | 默认 null | 软删除 |
| articles / geoArticles / tutorials / faqs / products / downloads / cases | relation oneToMany | mappedBy `section` | 聚合列表 |

`section.themeConfig.mode`：`inherit` 继承站点默认；`custom` 使用 `theme` 指定主题。

`section.content` 是模板型内容的唯一来源，不参与文章检索，也不产生前台独立路由。

### 3.2 内容类型新增 `section`

对 `article`、`geo-article`、`tutorial`、`faq`、`product`、`download`、`case` 统一新增：

```json
"section": {
  "type": "relation",
  "relation": "manyToOne",
  "target": "plugin::zhao-website.section",
  "inversedBy": "articles"
}
```

字段可空：历史内容与站点级通用页（关于我们、隐私政策）不选板块，仍按原扁平路径渲染。`case` 为本期新增关联对象，其余六类已在阶段三完成。各类型 `inversedBy` 分别为 `articles` / `geoArticles` / `tutorials` / `faqs` / `products` / `downloads` / `cases`。

### 3.3 分类与板块

`article-category` 新增 `section`（manyToOne，可空），仅用于板块内分类导航与筛选。

单一真相：**内容的板块归属只看内容自身的 `section`**，不通过分类继承。分类允许跨板块复用同名主题（例如「安全须知」），但同一篇内容只属一个板块。

### 3.4 slug 唯一性

Strapi `uid` 唯一性在同类型内全局生效，板块前缀不会让其细分。采用方案 A：保存时自动拼板块前缀，`slug` 生成为 `{section.slug}-{原标题}`；板块为空时保持原生成规则。前台路径仍按 `/{板块}/{类型}/{slug}` 组织，slug 前缀只用于满足全局唯一约束，不在页面上展示。

### 3.5 内容与模型映射（滑雪专题）

| 专题区块 | 模型 | 筛选 | 展示字段 | 链接 |
|---|---|---|---|---|
| 课程 | `product` | `?section=ski` | name、price/priceUnit、features | 无详情，滚到咨询 |
| 教学案例 | `case` | `?section=ski` | title、testimonial、challenge/solution | 无详情，卡片展开原话 |
| 常见问题 | `faq` | `?section=ski` | question、answer | 首页折叠，不做详情 |
| 攻略 | `geo-article` | `?section=ski` | title、excerpt、type | `/geo-article/{slug}` |
| 资讯 | `article` | `?section=ski` | title、excerpt | `/articles/{slug}` |
| Hero / 选板型 / 雪场 / 联系 | `section.content` | 当前板块 | 见 §7.1 | 无 |
| 教程 / 下载 | `tutorial` / `download` | `?section=ski` | 暂不进入滑雪首页 | 无 |

课程的教学属性（课时、级别、装备、结业标准）写在 `product.features` / `product.specifications`，不做专用字段；后台为裸 JSON，需按约定键名维护。

## 4. 主题作用域

生效优先级（高 → 低）：

1. URL `?theme=`：仅评审/预览使用，不写入任何存储；
2. 板块 `section.themeConfig`：`mode=custom` 时取 `theme`；
3. 站点 `site-config.themeConfig.defaultTheme`：后台「设为默认」写入此处；
4. 模板 `site-template.themeConfig.defaultTheme`：新建站点的预设值；
5. 兜底 `amber`。

约束：

- 「设为默认」只影响 `mode=inherit` 的板块；`custom` 板块保持不变，按钮区域须显示「将影响 N / M 个板块」。
- 主题差异只允许落在 token（颜色、圆角、阴影、焦点环）；结构、间距、栏目顺序在任何主题下完全一致。
- 前台构建时把生效主题写到页面根节点 `data-ski-theme`；`?theme=` 只由客户端脚本切换，canonical 固定为不带参数的路径。

## 5. 后台组织

- 内容管理器新增分组「业务板块」，下挂：板块、文章分类、文章、GEO 文章、教程、问答、产品、下载、案例。
- 板块编辑页四个 tab：基础信息（name/slug/description/cover/order/status/SEO）、主题（继承/指定 + 主题选择器）、专题内容（`content` JSON 表单：Hero / 选板型 / 雪场 / 联系）、聚合列表（七类内容，可按类型与状态筛选）。
- 内容编辑页新增「所属板块」选择器，置于分类之前，便于按板块收窄分类候选。
- 主题配置页展示每个主题的生效范围（哪些板块继承、哪些板块自定义）。

## 6. 前台路径

已实现路由采用「首段兼任板块」：`[locale]` 首段未命中语言时按板块 slug 解析。

| 页面 | 路径 |
|---|---|
| 板块首页 | `/{section}`、`/en/{section}` |
| 板块列表 | `/{section}/{kind}`、`/en/{section}/{kind}`，kind ∈ `guides\|blog\|courses\|cases` |
| GEO 文章详情 | `/geo-article/{slug}`、`/en/geo-article/{slug}`（首期沿用扁平） |
| 普通文章详情 | `/articles/{slug}`、`/en/articles/{slug}` |
| 课程 / 案例 / 产品详情 | 首期不做 |
| 问答 | 仅板块首页内嵌，不做列表与详情 |
| 站点级通用页 | `/about`、`/privacy` 等扁平路径 |

板块首页输出 `ItemList` 结构化数据，聚合该板块下已发布且有详情路径的内容；未选板块的内容不进入任何板块页。

## 7. 滑雪专题首页

### 7.1 `section.content` 结构

```json
{
  "hero": {
    "eyebrow": "JOYOGO SKI ACADEMY",
    "title": "吉林市新手滑雪，第一次就学会停住",
    "subtitle": "零基础小班教学，松花湖 / 北大湖 / 五家山",
    "primaryCta": { "label": "预约咨询", "href": "#lead" },
    "secondaryCta": { "label": "查看选板型", "href": "#types" }
  },
  "boardTypes": [
    { "name": "双板", "tag": "入门简单，上手慢", "desc": "两只板更稳，第一节课能自己刹车" },
    { "name": "单板", "tag": "入门难，上手快", "desc": "先学侧向站姿与横滑，再谈换刃" }
  ],
  "venues": [
    { "code": "A", "name": "松花湖", "desc": "初级道独立，配套成熟", "tag": "适合首课" }
  ],
  "contact": {
    "phone": "",
    "wechat": "",
    "address": "",
    "note": "价格随班型与场地不同，客服先说明全含范围"
  }
}
```

缺省与兜底：`content` 为空对象或缺字段时，前台回退原型默认文案，页面不报错；`contact.phone` 为空时不渲染电话行。

### 7.2 模块顺序与数据源

```
Hero(content) → 选板型(content) → 课程(product) → 教学案例(case)
→ 三家雪场(content) → 攻略(geo-article) → 资讯(article)
→ 常见问题(faq 折叠) → 咨询(content.contact)
```

- 首页聚合 `guides`（geo-article）、`blog`（article）、`courses`（product）、`cases`（case）四类各取前 6 条；列表页 `pageSize=60`
- `courses` 类型的接口指向 `/products`，原 `products` 类型取消，避免两个入口取同一份数据
- 课程卡片显示 `price`/`priceUnit`，`features` 逐条列出；无价格时显示「咨询报价」
- 案例卡片显示 `testimonial`，点击展开 `challenge/solution/results`
- 攻略、资讯保留详情链接；其余卡片不产生链接

### 7.3 FAQ 结构化数据

数据来源与可见内容同源：

```
GET /api/zhao-website/v1/faqs?section=ski&locale=zh-CN&pageSize=8
```

后端 `buildWhere` 强制 `status=published`、`deletedAt=null`、`site=当前站点`；`faq` 无 `allowIndex`，不受该项过滤。排序 `order ASC`，同序按 `publishedAt DESC`，取前 8 条。

输出形态：

```json
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "吉林市第一次滑雪怕摔怎么办？",
      "acceptedAnswer": { "@type": "Answer", "text": "先上平地课，教练检查护具贴合度，再从百米缓坡开始……" }
    }
  ]
}
```

实现约定：

- 新增 `lib/section-seo.ts` 的 `buildFaqJsonLd(faqs)`，与 `lib/geo-seo.ts` 同层；数据层 `lib/section.ts` 不掺 SEO
- `Answer.text` 为纯文本：去标签（`replace(/<[^>]+>/g," ")`）+ 折叠空白
- 过滤空 `question`/`answer`，按 question 去重；有效条目为 0 时返回 `null`，不渲染 script
- 在 `SectionHomeView` 用原生 `<script type="application/ld+json">` 输出，`JSON.stringify(...).replace(/</g,"\\u003c")` 防提前闭合
- 与 `ItemList` 是两个独立 JSON-LD 块，允许并存；每页只输出一个 `FAQPage`
- 必须在静态产物 `out/ski.html` 中可直接搜到 `FAQPage`
- 折叠面板保留在 HTML 中，满足「结构化数据与可见内容一致」
- 不做 FAQ 详情页，避免同一问答重复标记

预期：Google 自 2023 年起仅对政务/医疗站点展示 FAQ 富媒体结果，普通站点校验通过但通常不显示折叠样式；该项主要服务于 AI 检索与结构化解析。

## 8. 静态演示页「设为默认」

文件：`docs/superpowers/specs/ski-theme/admin.html`

行为：

1. 点击任意主题卡片的「设为默认」→ 写入站点默认（演示期以 `localStorage["joyogo-ski-theme-default"]` 模拟站点级配置）；
2. 立即重载全部预览 iframe（带缓存清除参数），保证预览渲染与最新主题变量一致；卡片 iframe 固定展示各自主题，不随站点默认切换；
3. 更新顶部状态行三栏（后台默认 / 本机覆盖 / 当前生效）、卡片徽标、可复制配置片段；「后台默认」实时显示刚设定的主题名；
4. Toast 提示主题名，并注明影响范围；
5. 提供「恢复内置默认」，清除演示期写入的站点默认，回到 `theme.config.js` 的 `default`。

解析优先级（演示页与三张页面一致）：`?theme=` > 本机覆盖（`joyogo-ski-theme`）> 站点默认（`joyogo-ski-theme-default`）> `theme.config.js` 的 `default`。

演示页须明确标注边界：静态站无写库能力，真实全站生效需替换 `theme.config.js` 或后续接入 Strapi 的 `site-config.themeConfig`。

## 9. 查询与接口

- `services/content-filter.ts` 增加 `sectionSlug` / `sectionId` 维度，与现有 `siteId/status/locale` 组合过滤；
- `routes/content-api.ts` 增加 `GET /sections`、`GET /sections/:slug`（含内容聚合与主题配置）；
- 内容服务通过 `resolveSectionFilter` 把 slug/documentId/数字 id 统一解析为 `section.id`；
- 现有 `/articles`、`/geo-articles`、`/tutorials`、`/faqs`、`/products`、`/cases` 增加可选 `section` 过滤参数，缺省行为保持不变；
- `/sections/:slug` 的 `counts` 覆盖 article、geo-article、tutorial、faq、product、download、case 七类已发布数；
- `section` 详情返回 `content` 与兜底后的 `themeConfig`。

## 10. 迁移与兼容

- 新增字段全部可空，历史数据无需回填即可上线；
- 上线后按板块逐批回填 `section`，未回填内容继续走扁平路径；
- 板块删除使用软删除，已关联内容置空 `section` 而非级联删除；
- `section` 与 `case` 的 schema 变更需 rebuild 插件并重启 Strapi；前台为静态导出，内容更新后必须重新构建才可见。

## 11. 风险

| 风险 | 处理 |
|---|---|
| slug 全局唯一导致跨板块同名冲突 | 方案 A：保存时自动拼板块前缀 |
| 板块主题与站点默认不一致时出现漏色 | 全部颜色已 token 化，主题仅替换变量；新增组件必须只用 token |
| 跨板块内容需要复用 | 人工复制一份并各自归属，不做多板块关系，避免去重与排序歧义 |
| 板块结构与内容分类职责再次混叠 | 分类不参与板块归属判定，仅用于板块内导航 |
| 权限 | 「设为默认」限定超级管理员；普通编辑只能查看 |
| `case` 缺 `section` 导致案例无法按板块聚合 | 本期补关系、服务过滤、slug 前缀与计数 |
| `product.features/specifications` 为裸 JSON，无表单约束 | 约定键名写入文档；后台仅做 JSON 校验，不做字段级表单 |
| `section.content` 为 localized，英文版不会自动生成 | 英文版单独维护；缺失时回退默认文案 |
| 静态导出导致发布后不即时生效 | 发布流程固定追加前台 rebuild 步骤 |
| FAQ 富媒体结果受站点类型限制 | 定位为 GEO/AI 解析用途，不以 Google 折叠样式为验收目标 |

## 12. 验收标准

1. 四套主题下，任意页面的栏目结构、元素位置、间距完全一致，仅颜色/圆角/阴影不同；
2. 后台「设为默认」点击后，状态行「后台默认」、卡片徽标、配置片段、全部预览 iframe 均更新，无残留旧主题渲染；
3. 板块模型上线后，`section` 为空的历史内容访问路径与现状完全一致；
4. 同一板块前缀下不同板块的同名内容可正常保存与访问；
5. `/{section}` 首页只聚合本板块已发布内容，且输出 ItemList 结构化数据；
6. `/ski` 渲染 `section.content` 的 Hero、选板型、雪场、联系；配置为空时回退默认文案且不报错；
7. 课程卡显示价格与特性，案例卡显示学员原话；`/sections/ski` 的 `counts.case` 与实际已发布案例数一致；
8. `/ski/cases` 只列出本板块已发布案例，`/cases?section=ski` 返回结果与之相同；
9. `/ski` 同时输出 ItemList 与 FAQPage；FAQPage 条目与页面可见问答一一对应，无有效问答时不输出 script；
10. `?theme=` 切换不改变 canonical、不写入存储，静态产物中 canonical 固定为 `/ski`。
