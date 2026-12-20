# 09 · API 索引

> 本篇要点：调用约定（前缀、鉴权、分站头、分页）、按插件分组的端点索引、policy 语义、以及必须知道的例外（zhao-deal 无 `/v1`、zhao-search 无鉴权、zhao-oss 媒体流）。

## 1. 调用约定

| 项 | 说明 |
| --- | --- |
| Base URL | `http://<host>:1337` |
| 业务前缀 | `/v1`（管理端 `/v1/admin`）；**例外**：zhao-deal 无前缀 |
| Strapi 内置 | `/admin`（Admin 面板与 Admin API）、`/api/*`（core API，如 `jianghu-event-copy`）、`/uploads/*`（静态，生产建议关闭直连） |
| 鉴权 | `Authorization: Bearer <JWT>`；未登录接口在路由上 `auth: false` 或 publicRoute |
| 多站点 | `x-site-id: <documentId>` 或 `x-site-domain: <domain>`（Nginx 必须透传） |
| 多语言 | `Accept-Language: zh-CN|en|ja|ko|ru`，或 `?locale=` |
| 渠道 | 多数接口通过 JWT 用户渠道域自动过滤；管理端可显式传渠道参数 |
| 分页 | `pagination[page]`、`pagination[pageSize]`（默认 25，最大 100）、`sort`、`filters[*]`、`populate` |
| 响应 | Strapi 5 默认 `{ data, meta }`；错误 `{ data: null, error: { status, name, message, details } }` |

### Policy 语义速查

| Policy | 含义 |
| --- | --- |
| `plugin::zhao-auth.is-authenticated` | 需登录 |
| `plugin::zhao-auth.has-permission` | 需指定权限点（管理端） |
| `plugin::zhao-auth.has-channel-scope` | 请求数据需在用户渠道域内 |
| `plugin::zhao-auth.has-channel-access` | 需对该渠道有访问权 |
| `plugin::zhao-auth.has-tenant-access` | 需租户归属 |
| `plugin::zhao-common.has-tenant-access-loose` / `-strict` | 租户校验宽松/严格 |
| `plugin::zhao-channel.sso-app-auth` | SSO 应用级鉴权（内部同步） |
| `plugin::zhao-website.has-website-permission` | 官网管理端权限 |

## 2. zhao-auth

| 类型 | 端点 |
| --- | --- |
| 公开 | `GET /v1/auth/config`、`POST /v1/login`、`POST /v1/register`、`POST /v1/reset-password`、`POST /v1/admin/auth/local` |
| 用户 | `POST /v1/auth/switch-tenant`、`POST /v1/auth/sync-sso-profile`、`GET /v1/my/roles`、`GET /v1/my/permissions`、`GET /v1/my/permission-keys`、`GET /v1/my/channel-scope`、`GET /v1/my/tenants`、`GET /v1/admin/me` |
| 管理 | `/v1/admin/roles`（CRUD）、`/v1/admin/roles/assign|revoke|batch-assign|logs`、`/v1/admin/users/:id/roles`、`/v1/admin/assignable-roles`、`/v1/admin/permissions/tree|role/:role|init|matrix|roles/:role`、`/v1/admin/role-channels*`、`/v1/admin/logs`、`/v1/admin/check` |

## 3. zhao-channel

| 类型 | 端点 |
| --- | --- |
| 公开 | `GET /v1/channel/public/:id`、`POST /v1/channel/validate/public`、`POST /v1/channel/register/public` |
| 用户 | `/v1/my/channels*`、`POST /v1/my/channel/register|validate`、`GET /v1/my/channels/accessible|tree`、`GET /v1/my/invite/chain|downstream|stats`、`POST /v1/user-invites/use`、`POST /v1/channel-invite/join` |
| 管理 | `/v1/admin/channels*`、`GET /v1/admin/channels/tier-tree/:parentTier`、`/children`、`/hierarchy`、`/config`、`GET /v1/admin/channel`、`/v1/admin/channel-members*`、`POST /v1/admin/channel-permissions/check`、`GET /v1/admin/channel-permissions/user/:userId`、`/v1/admin/user-invites*`（含 `sync`）、`GET /v1/admin/dashboard` |

## 4. zhao-common

| 类型 | 端点 |
| --- | --- |
| 公开 | `GET /v1/public/config`、`GET /v1/site-config/merged`、`GET /v1/channels/available` |
| 用户 | `GET /v1/site-config/*`（loose/strict 版本按需） |
| 管理 | `/v1/admin/config/site*`、`/v1/admin/config/third*`、`/v1/admin/config/points`、`/v1/admin/config/oss`、`/v1/admin/config/sso*`、`/v1/admin/config/sites`、`/v1/admin/global-config`、`/v1/admin/templates*`（含 `apply`）、`/v1/admin/soft-delete/:contentType/:documentId`（含 `restore`、`deleted`） |

## 5. zhao-oss

| 类型 | 端点 |
| --- | --- |
| 上传/媒体 | `POST /v1/upload`、`GET /v1/media/list`、`GET /v1/media/folders`、`GET /v1/media/:fileId/references`、`DELETE /v1/media/:fileId` |
| 私有访问 | `POST /v1/media/stream-token`（需登录）、`GET /v1/media/stream`（`auth:false`，凭 token）、`GET /v1/share/:key(.*)`（`auth:false`） |
| 同步 | `GET /v1/sync/status/:fileId`、`/v1/admin/sync/dashboard|records|trigger|batch|remote/:recordId|health` |
| 管理 | `/v1/admin/settings*`、`POST /v1/admin/repair/folders` |

## 6. zhao-third

`POST /v1/third/auth-url`、`POST /v1/third/qrconnect-url`、`POST /v1/third/callback`、`POST /v1/wechat/callback`、`GET /v1/third/config/:platform/:appType`、`POST /v1/third/jssdk-signature`、`POST /v1/third/profile/update`、`/v1/admin/third-party-config*`、`GET /v1/admin/third-party-accounts`。

## 7. zhao-sso

| 类型 | 端点 |
| --- | --- |
| 认证 | `/v1/auth/login|register|send-sms|refresh|authorize|token|exchange-token|verify|logout`、`/v1/auth/wechat|wechat/callback|wechat/miniprogram|wechat/app`、`/v1/auth/alipay|alipay/callback`、`/v1/auth/password-authorize`、`/v1/auth/jssdk-signature`、`/v1/auth/wechat/config` |
| 用户 | `/v1/user/me|bind|unbind|change-password|profile`、`/v1/my/notices`、`/v1/my/notices/:id/read`、`/v1/recommend` |
| 内部/回调 | `POST /v1/msg/template-send`、`POST /v1/channel/track`、`POST /v1/channel/internal-upsert`、`GET|POST /v1/wechat/callback`、`GET /v1/wx/qrcode` |
| 管理 | `/v1/admin/dashboard|users|apps|channels|login-logs|channel-report|tokens|auth-codes|bindings|oauth-configs|user-app-roles|invite-codes|invite-funnel|invite-usages|referral-relations|sms-codes|msg-templates|msg-jobs`、`/v1/admin/users/:id/subscribe`、`/v1/admin/msg-templates/:templateId/versions` |

## 8. zhao-course

| 类型 | 端点 |
| --- | --- |
| 公开 | `/v1/courses*`、`/v1/course-categories*`、`/v1/course-lessons*`、`/v1/lessons*` |
| 用户 | `/v1/my/courses`、`/v1/my/course-progresses`、`/v1/my/lesson-progresses`、`/v1/my/lesson-progress`、`POST /v1/my/lesson-answer/:documentId`、`POST /v1/my/claim-lesson-points/:documentId`、`POST /v1/my/claim-course-points/:documentId`、`GET /v1/my/course-auth/:courseDocumentId`、`GET /v1/my/course-suggestions`、`/v1/enrollments*` |
| 管理 | `/v1/admin/courses*`（`publish`/`unpublish`/`channel-config-invalid`）、`/v1/admin/course-categories*`、`/v1/admin/course-lessons*`、`/v1/admin/lessons*`、`/v1/admin/user-courses*`、`/v1/admin/course-progresses*`、`/v1/admin/lesson-progresses*`、`/v1/admin/enrollments*`（`approve`/`reject`/`revoke`）、`/v1/admin/access-codes*` |

## 9. zhao-quiz

| 类型 | 端点 |
| --- | --- |
| 公开 | `GET /v1/quizzes`、`GET /v1/quizzes/:documentId`、`GET /v1/quiz-exams`、`GET /v1/quiz-exams/:documentId` |
| 用户 | `POST /v1/my/quiz-records/submit`、`GET /v1/my/quiz-records`、`POST /v1/my/quiz/start|check-answer|claim-points`、`POST /v1/my/quiz-exam-attempts/start`、`POST /v1/my/quiz-exam-attempts/:documentId/submit`、`GET /v1/my/exam-attempts`、`GET /v1/my/quiz-exams/:documentId/questions|paper`、`GET /v1/my/wrong-quizzes`、`GET /v1/my/wrong-quizzes/due` |
| 管理 | `/v1/admin/quizzes*`（`batch-associate`）、`/v1/admin/quiz-exams*`、`/v1/admin/quiz-records*`（`grade`、`pending-grading`）、`/v1/admin/quiz-exam-attempts*`、`/v1/admin/quiz-batches*`（`import`、`template/download`、`export`） |

## 10. zhao-point

| 类型 | 端点 |
| --- | --- |
| 公开 | `GET /v1/point/rules`、`/v1/point/pickup-locations*`、`/v1/point/exchange-rate`、`/v1/point/feature-flags`、`/v1/activities*`、`/v1/activities/categories`、`/v1/activities/calendar`、`/v1/promo/activity/:documentId`、`/v1/series*` |
| 用户 | `/v1/my/point/{balance,records,statistics,redeem,redeem/records,verify/qrcode,verify/scan,verify/manual,verify/log,eligible-actions,sign-in,sign-in/status,earn/share,earn/action,share/status,tasks,share/visit}`、`POST /v1/my/activity/signup`、`/v1/my/activity/:documentId/{unlock-check,cancel,checkin,checkin-ticket,message,messages,learning}`、`/v1/my/activity/signup/:signupId/{questionnaire,contact,subscribe,unlock-status}`、`GET /v1/my/activities`、`GET /v1/my/invitation`、`/v1/my/tour/{story,choose-role,checkin-station,answer-main,claim-finale}`、`POST /v1/activities/:documentId/review`、`GET /v1/activities/:documentId/reviews`、`GET /v1/my/lesson/temp-auth/status`、`POST /v1/my/product-survey/vote` |
| 管理 | `/v1/admin/point/*`、`/v1/admin/point-types*`、`/v1/admin/point-rules*`、`/v1/admin/rule-templates*`、`/v1/admin/point-records*`、`/v1/admin/point-redemptions*`、`/v1/admin/pickup-locations*`、`/v1/admin/products*`、`/v1/admin/config`、`/v1/admin/verifications*`、`/v1/admin/sign-in-records`、`/v1/admin/dashboard`、`/v1/admin/adm/*`（activities/calendar/signups/scan-checkin/attendance/share-leaderboard/close/archive/reviews/overview/ledgers/messages/lessons-temp-auth/lecturers/venues/schedules/series）、`/v1/admin/product-survey/board` |

## 11. zhao-deal（无 `/v1`）

| 类型 | 端点 |
| --- | --- |
| 公开 | `GET /coupons`、`GET /coupons/:couponId`、`GET /products`、`GET /products/:productId`、`GET /categories`、`GET /platforms`、`GET /collections`、`GET /collections/:code` |
| 管理 | `POST /admin/sync/trigger`、`POST /admin/coupon-candidates/:documentId/approve|reject`、`POST /admin/product-candidates/:documentId/approve`、`POST /admin/coupon-candidates/batch-approve|batch-reject` |

## 12. zhao-track

公开 `POST /v1/zhao-track/click`、`POST /v1/zhao-track/source/identify`；
用户 `GET /v1/zhao-track/clicks|orders|source-tags`、`GET /v1/zhao-track/attribution/report`；
管理 `POST /v1/admin/zhao-track/sync/trigger`、`POST /v1/admin/zhao-track/attribution/run`。

## 13. zhao-logistics

| 类型 | 端点 |
| --- | --- |
| 公开 | `GET /v1/quote/fields`、`POST /v1/quote/calculate`、`POST /v1/quote/submit`、`GET /v1/tracking/:trackingNo`、`POST /v1/tracking/batch|subscribe`、`GET /v1/contact-matrix/:lang`、`GET /v1/reviews`、`POST /v1/reviews/submit`、`GET /v1/landing-pages/:slug`、`GET /v1/intent-orders/:orderNo`、`POST /v1/funnel/track`、`POST /v1/referral/apply`、`GET /v1/referral/validate/:code`、`GET /v1/customer-profile` |
| 管理 | CT CRUD + `/v1/admin/quote-engine/calculate|calculate-multi|save-quote`、`tracking-aggregator`、评价审核、`intent-order/convert`、`customer-profile/merge`、`funnels/stats`、`referrals/stats`、`dynamic-form` |

## 14. zhao-tour / zhao-geo

- tour 公开：`/v1/zhao-tour/{event-info,site-profile,venues,venues/:slug,culture-guides,culture-guides/:slug,attractions,attractions/:slug,hotels,itineraries,bundle}`；管理：`/v1/admin/zhao-tour/:resource`。
- geo：`GET /v1/zhao-geo/locale-map`、`GET /v1/zhao-geo/country-profile/:code`、`GET /v1/zhao-geo/resolve`。

## 15. zhao-website

| 类型 | 端点 |
| --- | --- |
| 公开内容 | `/v1/articles*`、`/v1/geo-articles*`、`/v1/products*`、`/v1/cases*`、`/v1/faqs*`、`/v1/tutorials*`、`/v1/compliance*`、`/v1/downloads*`、`/v1/brand-voices*` |
| 机器可读 | `/v1/sitemap.xml`、`/v1/robots.txt`、`/v1/llms.txt`、`/v1/llms-full.txt`、`/v1/manifest.json`、`/v1/site-info`、`/v1/seo-meta`、`/v1/knowledge-graph.json`、`/v1/knowledge-graph/:slug`、`/v1/knowledge-graph/facts.json`、`/v1/feed.xml`、`/v1/atom.xml` |
| 转化 | `POST /v1/leads/submit`、`POST /v1/interactions/track`、`GET /v1/interactions/stats`、`POST /v1/invite-flow/track` |
| 管理 | `/v1/admin/articles*`、`/v1/admin/seo-config`、`/v1/admin/brand-info`、`/v1/admin/article-categories*`、`/v1/admin/authors*`、`/v1/admin/products*`、`/v1/admin/cases*`、`/v1/admin/compliance*`、`/v1/admin/faqs*`、`/v1/admin/tutorials*`、`/v1/admin/downloads*` |

## 16. zhao-studio

公开：`/v1/articles`、`/v1/articles/:id`、`/v1/articles/search`、`/v1/categories`、`/v1/channels`、`POST /v1/analytics/{page-view,invite-view,ad-click,read-behavior,user-register}`、`POST /v1/oauth/callback/:platformType`、`POST /v1/webhooks/sync-event`。
管理：`/v1/admin/{sources,tasks,platforms,accounts,publish,records,schedules,ai,ad-slots,stats/*,articles,knowledge-indices,browser-logs,stat-summaries,sync-events,channels,oauth/*}`。

## 17. zhao-wealth

| 类型 | 端点 |
| --- | --- |
| 公开 | `/v1/wealth/products*`、`/v1/wealth/nav`、`/v1/wealth/money-incomes`、`/v1/wealth/annual-snapshot`、`/v1/wealth/yearly-return`、`/v1/wealth/recommend`、`/v1/wealth/risk-metrics`、`/v1/wealth/disclosure`、`/v1/wealth/compare`、`/v1/wealth/compare/trend`、`/v1/wealth/scores/leaderboard`、`/v1/wealth/scores/recalculate`、`/v1/wealth/portfolio-plans*`、`/v1/wealth/consultations*`、`/v1/wealth/risk-disclosure`、`/v1/wealth/consult/config` |
| 管理 | `/v1/admin/companies*`、`/v1/admin/products*`、`/v1/admin/collect-configs*`、`/v1/admin/collect/trigger|status`、`/v1/admin/nav`、`/v1/admin/recalculate`、`/v1/admin/recommend-configs*`、`/v1/admin/stats*`、`/v1/admin/recalculate-risk-metric`、`/v1/admin/recalculate-scores`、`/v1/admin/risk-metrics/*`、`/v1/admin/monitor/products`、`/v1/admin/disclosures*`、`/v1/admin/consultations*`、`/v1/admin/consult-config`、`/v1/admin/consult-contacts*`、`/v1/admin/holdings*` |

## 18. zhao-search

`POST /v1/zhao-search/reindex`、`GET /v1/zhao-search/health`（均 `auth: false`，需共享密钥）。

## 19. 对接建议

- **前端首屏**：`GET /v1/public/config` + `GET /v1/site-config/merged` + `GET /v1/channels/available` 一次拿到站点配置与渠道。
- **登录态**：JWT 放 `Authorization`，并带 `x-site-id`；切换渠道用 `/v1/my/channels/accessible`，切换租户用 `/v1/auth/switch-tenant`。
- **列表页**：优先用插件提供的聚合接口（如 `/v1/activities/calendar`、`/v1/wealth/scores/leaderboard`），不要直接打 Strapi 的 `/api/*` core 路由。
- **上传**：走 `/v1/upload` 拿文件 ID，业务表只存 media relation，不存裸 URL。
- **生产环境 `/admin` 可能 404**：健康检查请用 `/` 或 `/v1/public/config`。

## 相关内容

- 路由实现位置 → 各插件 `plugins/*/server/src/routes/`
- 鉴权细节 → [04-plugins-foundation.md](./04-plugins-foundation.md#zhao-auth)
- 数据字段 → [08-data-model.md](./08-data-model.md)
