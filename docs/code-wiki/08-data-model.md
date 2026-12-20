# 08 · 数据模型

> 本篇要点：全仓库约 180 个 Content-Type 按插件分组目录、核心实体关键字段、主关系图，以及建模约定（软删除、渠道域、站点归属、媒体、多语言）。

## 1. 建模约定（所有表通用）

| 约定 | 说明 |
| --- | --- |
| 主键 | Strapi 5 每张表有自增 `id` 与 `documentId`（对外 API 用 `documentId`） |
| 软删除 | 业务表普遍带 `deletedAt`(datetime)；统一走 zhao-common 的 `/v1/admin/soft-delete/:contentType/:documentId`，不物理删除 |
| 渠道域 | `channelScope`(enumeration) + `channelIds`(json) + `allowCrossChannel`(boolean)，由 `has-channel-scope` 过滤 |
| 站点归属 | 内容型表带 `site`(manyToOne) 指向 `plugin::zhao-common.site-config`，并在 site-config 上有反向 relation |
| 媒体 | 字段类型 `media`，通过 zhao-oss 管理；新增字段需登记 `referenceMap`（见 [04](./04-plugins-foundation.md#zhao-oss)） |
| 多语言 | 开关型用 i18n 的 `localized: true`；后台可编辑文案常为 `json`（locale → 文本），前端做逐级回退 |
| 业务唯一键 | `slug`(uid) / `code` / `couponId` / `productCode` 等，用于外部对接与 SEO URL |
| 状态 | `status` 或 `auditStatus`（enumeration），与 `publishedAt` 配合控制对外可见 |
| 审计 | 关键表带 `createdAt`/`updatedAt`；角色变更另有 `role-action-log`，知识变更另有 `knowledge-audit-log` |

## 2. 核心关系图（主线）

```mermaid
erDiagram
  CHANNEL ||--o{ CHANNEL : parentChild
  CHANNEL }o--o{ SITE_CONFIG : sites
  USER }o--o{ CHANNEL : "channel-member / user-channel"
  USER ||--o| USER_INVITE : invite
  SITE_CONFIG ||--o{ ARTICLE : website_articles
  SITE_CONFIG ||--o{ COURSE : "（经渠道/站点配置间接）"
  COURSE ||--o{ COURSE_LESSON : lessons
  COURSE ||--o{ COURSE_ENROLLMENT : enrollments
  COURSE ||--o{ COURSE_PROGRESS : progress
  COURSE_LESSON ||--o{ LESSON_PROGRESS : progress
  COURSE ||--o{ QUIZ_EXAM : exams
  QUIZ ||--o{ QUIZ_RECORD : records
  ACTIVITY ||--o{ ACTIVITY_SIGNUP : signups
  ACTIVITY ||--o{ ACTIVITY_ATTENDANCE : attendance
  ACTIVITY_LEDGER }o--|| USER : user
  POINT_RECORD }o--|| USER : user
  COUPON }o--o| PRODUCT : product
  CLICK_EVENT }o--o| COUPON : target
  CLICK_EVENT }o--o| ORDER : attribution
  WEALTH_PRODUCT ||--o{ WEALTH_NAV : navs
  WEALTH_PRODUCT ||--o{ WEALTH_RISK_METRIC : riskMetrics
  WEALTH_PRODUCT ||--o{ WEALTH_SCORE_SNAPSHOT : scoreSnapshots
```

> 图中仅表达主线；实际 `site-config` 反向关系达 60+ 条，`channelScope` 过滤在查询层而非数据库约束层。

## 3. 全量 Content-Type 目录

### 基础域

| 插件 | Content-Type | 用途 |
| --- | --- | --- |
| zhao-auth | `permission` / `role-channel` / `role-action-log` | 角色权限定义 / 角色渠道授权 / 角色操作审计 |
| zhao-channel | `channel` / `channel-member` / `user-channel` / `user-invite` | 渠道树 / 渠道成员 / 用户渠道授权 / 邀请码与分销链 |
| zhao-common | `global-config` / `site-config` / `site-template` | 全局配置 / 站点配置与内容聚合 / 站点模板 |
| zhao-oss | `media-meta` / `sync-record` | 媒体元数据 / 同步记录 |
| zhao-third | `third-party-config` / `third-party-account` | 平台配置 / 三方账号绑定 |
| zhao-sso | `sso-app`、`auth-code`、`token`、`user`、`user-profile`、`channel`、`invite-code`、`invite-stats`、`invite-usage`、`login-log`、`oauth-config`、`quota-config`、`referral-relation`、`sms-code`、`third-party-binding`、`user-app-role`、`msg-template`、`msg-template-version`、`msg-job`、`sop-rule`、`manual-sop-todo`、`sso-follow-up`、`wx-article`、`wx-event`、`wx-material`、`wx-menu`、`wx-qrcode`、`wx-reply` | SSO 应用与授权码、用户与档案、渠道/邀请/裂变、登录日志、OAuth/配额、消息模板与任务、SOP、公众号运营 |

### 内容域

| 插件 | Content-Type | 用途 |
| --- | --- | --- |
| zhao-course | `course` / `course-category` / `course-lesson` / `course-enrollment` / `course-progress` / `lesson-progress` / `user-course-auth` / `course-access-code` | 课程、分类、课时、报名、课程进度、课时进度、临时授权、开通码 |
| zhao-quiz | `quiz` / `quiz-batch` / `quiz-exam` / `quiz-exam-attempt` / `quiz-record` / `wrong-quiz` | 题目、导入批次、试卷、考试作答、单题记录、错题本 |
| zhao-point | `activity`、`activity-series`、`activity-signup`、`activity-attendance`、`activity-checkin-ticket`、`activity-ledger`、`activity-message`、`activity-referral-reward`、`activity-share-visit`、`channel-verification`、`lecturer`、`pickup-location`、`point-config`、`point-product`、`point-record`、`point-redemption`、`point-rule`、`point-type`、`rule-template`、`sign-in-record`、`tour-story`、`venue`、`product-survey-demand`、`product-survey-vote` | 活动全生命周期、积分规则/商品/记录/兑换、核销、签到、讲师场地、故事路线、问卷 |
| zhao-tag | `tag` / `tag-group` / `tag-index` / `knowledge-point` | 标签、标签组、多态标签索引、知识点 |
| zhao-website | `article`、`geo-article`、`article-category`、`author`、`brand-info`、`brand-voice`、`case`、`compliance`、`download`、`faq`、`first-truth-policy`、`interaction`、`invite-trace`、`knowledge-audit-log`、`knowledge-entity`、`knowledge-relation`、`lead`、`product`、`redirect-rule`、`search-log`、`seo-config`、`tutorial`、`visit-log`、`ai-content-summary` | 官网内容、GEO 文章、品牌信息/话术、案例/FAQ/教程/下载/合规、知识图谱与第一真值、线索与访问分析、SEO 配置、机器可读摘要 |

### 增长域

| 插件 | Content-Type | 用途 |
| --- | --- | --- |
| zhao-deal | `platform` / `category` / `coupon` / `coupon-candidate` / `coupon-collection` / `product` / `product-candidate` | 平台、分类、券、券候选、券合集、商品、商品候选 |
| zhao-track | `click-event` / `source-tag` / `order` | 点击事件、来源标记、归因订单 |
| zhao-logistics | `quote-field-rule`、`quote-price-rule`、`quote-price-formula`、`quote-request`、`tracking-provider`、`tracking-shipment`、`tracking-node`、`subscription`、`landing-page`、`intent-order`、`customer-profile`、`conversion-event`、`conversion-funnel`、`referral`、`review`、`contact-matrix` | 报价表单/规则/公式/报价单、物流 provider/运单/节点/订阅、落地页、意向单、客户档案、漏斗、推荐、评价、联系矩阵 |
| zhao-tour | `event-info` / `site-profile` / `venue` / `culture-guide` / `attraction` / `hotel` / `itinerary` | 活动信息、站点档案、场地、文化导览、景点、酒店、行程 |
| zhao-geo | `country-profile` / `geo-locale-map` | 国家差异化档案、语言/地区映射 |

### 数据域

| 插件 | Content-Type | 用途 |
| --- | --- | --- |
| zhao-studio | `collect-source`、`collect-task`、`knowledge-point-index`、`article-draft`、`sync-event`、`publish-platform`、`publish-account`、`publish-record`、`publish-schedule`、`publish-gallery`、`publish-video`、`channel-platform-config`、`promo-campaign`、`promo-channel`、`ad-zone`、`ad-slot`、`ad-content`、`poster-template`、`poster-element`、`stat-summary`、`ab-experiment`、`ab-variant`、`browser-log` | 采集源/任务/草稿、发布平台/账号/记录/排期/图集/视频、推广活动与渠道、广告位、海报模板/元素、统计、AB 实验、浏览器日志 |
| zhao-wealth | `wealth-product`、`wealth-nav`、`wealth-risk-metric`、`wealth-score-snapshot`、`wealth-annual-snapshot`、`money-income`、`wealth-yearly-return`、`company`、`collect-config`、`disclosure`、`consultation`、`consult-config`、`consult-contact`、`customer-holding`、`customer-product`、`portfolio-plan`、`recommend-config` | 产品、净值、风险指标、评分、年度快照、万份收益、年度收益、公司、采集配置、披露、咨询、持仓、组合、推荐 |
| zhao-search | —（无 CT） | 仅索引同步 |

## 4. 关键实体字段摘录

### `plugin::zhao-channel.channel`

`name`、`code`、`channelTier`(enum)、`parentChannel`(m2o)、`childChannels`(o2m)、`sites`(m2m)、`members`(o2m)、`status`、`description`、`path`(text 物化路径)、`depth`(int)、`deletedAt`、`extraConfig`(json)。

### `plugin::zhao-common.site-config`

`siteName`、`siteDescription`、`domain`、`logo`/`favicon`/`shareImage`(media)、`icpNumber`、SEO 三件套、`tencentMapKey`、分享三件套、`customerServiceUrl`、`channels`(m2m)、`featureFlags`、`moduleVisibility`、`template`(m2o → site-template)、`themeConfig`、`extraConfig`、`channelUsage`(enum)、`tags`/`tagGroups`，以及 `website_*`（24 类）、`logistics_*`（16 类）、`studio_sync_events` 等反向关系。

### `plugin::zhao-course.course`

`title`、`slug`(uid)、`description`、`cover`/`thumbnail`、`author`、`difficulty`/`level`/`language`、`keywords`(json)、`studentCount`/`viewCount`/`likeCount`、`isFeatured`/`isTop`/`isRecommended`、`featureFlags`(json)、`isFree`/`originalPrice`/`discountPrice`/`isPaid`/`price`、`pointsPrice`、`enrollMode`、`enrollStartDate`/`enrollEndDate`/`courseStartDate`/`courseEndDate`/`publishDate`、`status`/`auditStatus`、`rating`/`ratingCount`、`category`、`tags`(m2m)、`lessons`/`quizzes`/`exams`/`enrollments`/`accessCodes`、`category` 关联、`sort`、`sequenceNumber`、`enablePoints`/`points`/`pointsType`（本表 `pointsType` 为 enum）、`channelScope`/`channelIds`/`visibleToRoles`/`allowCrossChannel`、`pointChannel`、`enforceSequence`/`sequenceTag`、`allowRetakeQuiz`/`quizRetryCount`、`deletedAt`。

### `plugin::zhao-point.activity`

活动主表：标题/封面/内容、起止时间、报名方式与限额、`channelScope`/`channelIds`、关联 `activity-series`、场地/讲师、费用规则、签到配置、表单配置、状态（报名中/进行中/已结束/已归档）。报名、签到、核销、账本、消息均以 `activity` 为外键。

### `plugin::zhao-website.article`

`site`、`title`、`slug`、`excerpt`、`content`、`coverImage`、`category`、`tags`、`author`/`authorTitle`、`isFeatured`/`isPinned`、`viewCount`/`likeCount`/`collectCount`/`shareCount`、`readingTime`/`wordCount`、SEO 组（`seoTitle`/`seoDescription`/`seoKeywords`/`canonicalUrl`/`og*`/`twitterCard`/`schemaType`/`schemaJson`/`allowIndex`/`noFollow`/`sitemapPriority`/`sitemapFrequency`）、来源组（`sourceType`/`sourceUrl`/`sourceArticleDraft`）、知识组（`mainEntity`/`mentionedEntities`/`structuredData`）、`brandVoiceRef`、`status`/`publishedAt`/`deletedAt`。

### `plugin::zhao-wealth.wealth-product`

`productCode`、`productName`、`productNameCw`（中文名）、`saleCode`、`productType`、`registerCode`、`navSourceUrl`、`riskLevel`、`termType`、`issueDate`/`maturityDate`、`company`、派生关系（`navs`/`moneyIncomes`/`annualSnapshots`/`yearlyReturns`/`riskMetrics`/`scoreSnapshots`）、推荐组（`recommendWeight`/`recommendTags`/`recommendEnabled`/`recommendReason`）、`status`、`benchmark`、`operationMode`、`productStatus`、`remark`。

### `plugin::zhao-sso.sso-app` / `token` / `auth-code`

- `sso-app`：应用标识、回调白名单、密钥、配额与开关。
- `auth-code`：一次性授权码（短时效、绑定应用与用户）。
- `token`：refresh token / access token 记录，支持吊销。

## 5. 关系与索引建议

- **高频过滤字段**：`channelIds`（json）、`site`、`status`、`publishedAt`、`deletedAt`、`user`、`course`、`activity`。
  - json 数组的 `$in` 查询在 PostgreSQL 上建议配合 GIN 索引或改用关联表（当前实现以 json 为主，规模变大后需评估）。
- **物化路径**：`channel.path` / `depth` 适合子树查询（`path LIKE '/a/b/%'`），比递归 CTE 更简单。
- **幂等键**：`point-record`（用户 + 事件）、`wealth-nav`（产品 + 日期 + 来源）、`click-event`（事件 ID）都需要唯一约束或应用层去重。
- **软删除一致性**：`deletedAt` 必须参与所有默认查询；zhao-common 的软删除服务统一处理，业务侧不要各自实现。

## 6. 新增表检查清单

1. 是否需要 `deletedAt`？若需要，加入 zhao-common 软删除白名单。
2. 是否属于站点内容？若是，加 `site` 关联并在 `site-config` 登记反向 relation。
3. 是否受渠道控制？若是，加 `channelScope` / `channelIds` 并在路由上挂 `has-channel-scope`。
4. 是否含媒体？若有，在 `config/plugins.ts` 的 `referenceMap` 补映射。
5. 是否需要被搜索？若是，在 zhao-search 的 `content-sync` 中登记。
6. 是否需要审计/操作日志？关键配置类表建议仿照 `role-action-log` / `knowledge-audit-log`。

## 相关内容

- 插件职责 → [03-plugin-system.md](./03-plugin-system.md)
- 路由与 policy → [09-api-reference.md](./09-api-reference.md)
- 软删除接口 → [04-plugins-foundation.md](./04-plugins-foundation.md#zhao-common)
