# 04 · 插件分册（一）基础域

> 覆盖：`zhao-auth`（认证授权）、`zhao-channel`（渠道）、`zhao-common`（配置与多租户）、`zhao-oss`（对象存储）、`zhao-sso`（单点登录）、`zhao-third`（三方平台）。
> 这 6 个插件是其它所有业务插件的地基，改动风险最高。

---

## zhao-auth

### 定位

统一认证与授权中心：账号登录/注册/改密、JWT、角色与权限树、渠道数据域、租户切换、角色变更审计。**不做**业务权限判断的具体规则（由各插件用 policy 组合）。

### 目录要点

```
plugins/zhao-auth/server/src/
├─ services/
│  ├─ auth.service.ts            # 登录/注册/改密/租户切换等主流程
│  ├─ jwt.service.ts             # JWT 签发与校验
│  ├─ permission.service.ts      # 权限树维护（菜单/按钮/API 权限点）
│  ├─ permission-check.service.ts# 运行时权限校验（供 has-permission 使用）
│  ├─ role-management.service.ts # 角色 CRUD、分配/回收、批量操作
│  ├─ role-channel.service.ts    # 角色 × 渠道数据域绑定
│  ├─ tenant.service.ts          # 租户列表与上下文
│  └─ channel-scope.service.ts   # 计算用户可见渠道集合
├─ policies/                     # 6 个策略（见下）
├─ controllers/                  # auth / role-management / permission / permission-check
│                                # role-channel / channel-scope / tenant / logs
├─ content-types/                # permission / role-channel / role-action-log
└─ bootstrap.ts                  # 懒初始化默认角色与管理员（INIT_ADMIN_*）
```

### 关键 Content-Type

| UID | 说明 | 关键字段 |
| --- | --- | --- |
| `plugin::zhao-auth.permission` | 角色权限定义 | `role`、`displayName`、`description`、`permissions`(json 权限树)、`isSystem`、`level`、`seedVersion` |
| `plugin::zhao-auth.role-channel` | 角色可访问渠道 | `role`、`channel`(manyToOne)、`assignedBy` |
| `plugin::zhao-auth.role-action-log` | 角色操作审计 | `operatorId`、`targetUserId`、`action`、`role`、`reason`、`timestamp` |

用户本体仍在 `plugin::users-permissions.user`（`up_users`），通过 [扩展 schema](file:///d:/zhao/strapi/src/extensions/users-permissions/content-types/user/schema.json) 增加 `zhaoRoles`(json)。因此**一个用户可以持有多个角色**，而不受 users-permissions 单 `role` 限制。

### 6 个策略

| Policy | 作用 |
| --- | --- |
| `plugin::zhao-auth.is-authenticated` | 校验 JWT，注入 `ctx.state.user` |
| `plugin::zhao-auth.has-permission` | 校验权限点（可带渠道维度） |
| `plugin::zhao-auth.has-channel-access` | 校验对指定渠道是否有访问权 |
| `plugin::zhao-auth.has-channel-scope` | 校验请求涉及的渠道是否在用户数据域内（列表查询的关键） |
| `plugin::zhao-auth.has-tenant-access` | 校验租户归属 |
| `plugin::zhao-auth.tenant-context-injector` | 注入租户上下文（非拦截型） |

### 主要路由族

| 分组 | 端点 |
| --- | --- |
| 公开 | `POST /v1/login`、`POST /v1/register`、`POST /v1/reset-password`、`GET /v1/auth/config`、`POST /v1/admin/auth/local` |
| 用户 | `POST /v1/auth/switch-tenant`、`POST /v1/auth/sync-sso-profile`、`GET /v1/my/roles`、`GET /v1/my/permissions`、`GET /v1/my/permission-keys`、`GET /v1/my/channel-scope`、`GET /v1/my/tenants`、`GET /v1/admin/me` |
| 管理 | `/v1/admin/roles*`（含 `assign` / `revoke` / `batch-assign` / `logs`）、`/v1/admin/users/:id/roles`、`/v1/admin/assignable-roles`、`/v1/admin/permissions/tree|role/:role|init|matrix|roles/:role`、`/v1/admin/role-channels*`、`/v1/admin/logs`、`/v1/admin/check` |

### 扩展点

- 新业务插件若要接入权限体系：在 `permission.service` 的权限树中登记 key，管理端用 `has-permission` 校验。
- 渠道数据域过滤：列表接口统一在 controller/service 层调用 `channel-scope.service` 拿范围，再拼 `$in` 查询。

---

## zhao-channel

### 定位

渠道体系与渠道侧用户关系：三级渠道树、成员与角色、用户渠道授权、邀请码/分销链、注册与迁移、渠道统计。是所有「渠道数据域」的实体来源。

### 关键 Content-Type

| UID | 说明 | 关键字段 |
| --- | --- | --- |
| `channel` | 渠道 | `name`、`code`、`channelTier`(enum)、`parentChannel`/`childChannels`、`sites`(m2m)、`members`、`status`、`path`、`depth`、`deletedAt`、`extraConfig` |
| `channel-member` | 渠道成员 | `channel`、`user`、`role`(enum)、`invitedBy`、`isCurrent` |
| `user-channel` | 用户渠道授权 | `user`、`channel`、`grantedBy` |
| `user-invite` | 邀请码/分销 | `user`(oneToOne)、`inviteCode`、`invitedBy`、`inviteChannel`、`inviteMethod`、`distributionPath`、`distributionDepth` |

### 核心服务

| 服务 | 职责 |
| --- | --- |
| `channel` | 渠道 CRUD、树构建（`/tree`、`/tier-tree/:parentTier`、`/hierarchy`）、迁移/合并 |
| `channel-member` | 成员增删、当前渠道切换（`isCurrent`）、按渠道查成员 |
| `channel-permission` | 渠道级权限检查（`/admin/channel-permissions/check`、`/user/:userId`） |
| `channel-stats` | Dashboard 与渠道统计（`/admin/dashboard`、`/channel/:id/stats`） |
| `user-invite` | 邀请码生成/校验/使用、分销链上下游（`/my/invite/chain|downstream|stats`） |

### 基础设施

- `utils/queue.ts` + `utils/redis.ts`：Bull + ioredis，处理注册/邀请码等异步任务。
- `utils/registration-context.ts`：注册上下文（来源渠道、邀请码、落地页）传递，供 zhao-sso/zhao-auth 复用。
- `utils/path.ts`：渠道路径（物化路径）生成，用于 `path`/`depth` 快速子树查询。

### 主要路由族

| 分组 | 端点 |
| --- | --- |
| 公开 | `GET /v1/channel/public/:id`、`POST /v1/channel/validate/public`、`POST /v1/channel/register/public` |
| 用户 | `/v1/my/channels*`、`/v1/my/channel/register|validate`、`/v1/my/channels/accessible|tree`、`/v1/my/invite/chain|downstream|stats`、`/v1/user-invites/use`、`/v1/channel-invite/join` |
| 管理 | `/v1/admin/channels*`（`tier-tree/:parentTier`、`children`、`hierarchy`、`config`）、`/v1/admin/channel`、`/v1/admin/channel-members*`、`/v1/admin/channel-permissions/*`、`/v1/admin/user-invites*`（含 `sync`）、`/v1/admin/dashboard` |
| SSO 同步 | `/v1/admin/user-invites/sync` 等（`policy: plugin::zhao-channel.sso-app-auth`） |

### 扩展点

- 渠道与站点是 manyToMany：新站点接入需同时绑定 `channels`。
- 业务表的 `channelScope` 枚举（如 `all` / `specific` / `none`）与 `channelIds` 必须与 `channel` 的 `code`/`documentId` 约定一致，前端做选择器时以 `/v1/my/channels/accessible` 为数据源。

---

## zhao-common

### 定位

平台级公共能力：配置（全局/站点/模板）、多租户中间件、软删除、i18n、日志与错误处理、迁移/种子、浏览器管理。`site-config` 还是**站点内容聚合中心**。

### 关键 Content-Type

| UID | 说明 | 关键字段 |
| --- | --- | --- |
| `global-config` | 全局配置 | `moduleEnabled`、`moduleTenantGrants`、`moduleVisibility`（均为 json） |
| `site-config` | 站点配置（核心） | `siteName`、`domain`、`logo`/`favicon`/`shareImage`(media)、SEO 字段、`channels`(m2m)、`featureFlags`、`moduleVisibility`、`template`、`themeConfig`、`extraConfig`、`channelUsage`，以及 **60+ 个到各插件业务表的 relation** |
| `site-template` | 站点模板 | `name`、`displayName`、`presetConfig`、`fieldConstraints`、`enabled`、`isDefault`、`themeConfig`、`sites` |

`site-config` 的关系字段按前缀分组：`website_*`（文章/案例/FAQ/教程/合规/下载/线索/知识图谱…）、`logistics_*`（轨迹/报价/客户档案/漏斗…）、`studio_sync_events`、`tags`/`tagGroups` 等。**新增业务表若需站点级聚合，应在此登记 relation。**

### 核心服务

| 服务 | 职责 |
| --- | --- |
| `config-manager` | 多级配置读写与合并的底层能力（被 zhao-track 等复用） |
| `config` | 配置类 controller 的聚合服务（`/v1/public/config`、`/v1/admin/config/*`） |
| `site-config` / `site-template` / `global-config` | 三类配置的 CRUD、`merged` 合并、模板 `apply` |
| `soft-delete` | 统一软删除（写 `deletedAt`）、恢复、已删列表；白名单跨插件 |
| `migration-runner` / `seed-runner` | 结构化迁移与种子数据执行器 |
| `i18n` | 后端多语言取值（与前端 i18n 字典区分） |
| `logger` / `error-handler` | 统一日志与异常包装 |
| `browser-manager` | Playwright 实例复用（供采集/RPA 插件调用） |
| `db-helper` | 事务、批量写入、原生 SQL 辅助 |

### 中间件与策略

| 名称 | 类型 | 作用 |
| --- | --- | --- |
| `site-resolver` | middleware | 依据 `x-site-id` / `x-site-domain` / Host 解析当前站点，挂到 `ctx.state.site` |
| `tenant-context-resolver` | middleware | 解析并注入租户上下文 |
| `has-tenant-access-loose` | policy | 宽松校验（缺上下文时放行） |
| `has-tenant-access-strict` | policy | 严格校验（缺上下文即拒绝） |
| `resolve-channel-scope` | policy | 把渠道范围解析结果挂到 `ctx.state` 供 controller 使用 |

### 主要路由族

`/v1/public/config`、`/v1/site-config/merged`、`/v1/channels/available`；
`/v1/admin/config/site*`、`/v1/admin/config/third*`、`/v1/admin/config/points`、`/v1/admin/config/oss`、`/v1/admin/config/sso*`、`/v1/admin/templates*`（含 `apply`）、`/v1/admin/global-config`、`/v1/admin/soft-delete/:contentType/:documentId`（含 `restore`、`deleted`）；另有 `routes/admin.ts`（`type: "admin"`）暴露 Strapi Admin API 侧能力。

### 扩展点

- 软删除：新增业务表只要带 `deletedAt` 并加入白名单即可复用统一接口，避免各插件重复实现。
- 站点解析：所有多站点相关接口必须读取 `ctx.state.site`，**不要**直接读 Host。

---

## zhao-oss

### 定位

媒体资产中心：上传、OSS 存储、媒体元数据、引用反查（删除保护）、私有流式访问与临时分享。上传目录**不对外直连**，统一走签名/流式接口。

### 关键 Content-Type

| UID | 说明 | 关键字段（据 schema） |
| --- | --- | --- |
| `media-meta` | 媒体元数据 | 文件信息、provider、尺寸、hash、引用计数等（详见 schema） |
| `sync-record` | 同步记录 | 本地 ↔ OSS 同步状态、远端标识、错误信息 |

### 核心服务

| 服务 | 职责 |
| --- | --- |
| `media-service` | 上传、列表（`/v1/media/list`、`/v1/media/folders`）、删除、引用查询 |
| `media-stream` | 流式读取与 Range 支持（私有文件） |
| `provider-registry` | 存储 provider 注册（当前 `aliyun`，可扩展） |
| `sync-service` | 同步任务、状态、批量触发、健康检查（`/v1/admin/sync/*`） |
| `url-resolver` | 依据场景生成公开/签名/走 CDN 的 URL |
| `providers/aliyun` | 阿里云 OSS SDK 封装（`ali-oss`） |

### 关键机制：referenceMap

[config/plugins.ts](file:///d:/zhao/strapi/config/plugins.ts) 中 `zhao-oss` 的 `referenceMap` 维护了约 60+ 条「媒体字段 → 业务 Content-Type」映射，用于：

- 查某文件被哪些业务引用（`GET /v1/media/:fileId/references`）；
- 删除前做引用保护（避免误删站点 logo、课程封面等）。

新增媒体字段时**必须同步补充 referenceMap**，否则引用关系查不到、删除不受保护。

### 主要路由族

| 分组 | 端点 |
| --- | --- |
| 上传/媒体 | `POST /v1/upload`、`GET /v1/media/list`、`GET /v1/media/folders`、`DELETE /v1/media/:fileId`、`GET /v1/media/:fileId/references` |
| 私有访问 | `POST /v1/media/stream-token`（登录用户签发）、`GET /v1/media/stream`（`auth: false`，凭 token）、`GET /v1/share/:key(.*)`（分享） |
| 同步管理 | `/v1/admin/sync/dashboard|records|trigger|batch|remote/:recordId|health`、`/v1/admin/settings*`、`/v1/admin/repair/folders` |
| 状态 | `GET /v1/sync/status/:fileId` |

---

## zhao-sso

### 定位

独立的**单点登录与用户中心**（可作为独立应用对外提供服务）：OAuth2 授权码 + refresh token、微信/支付宝登录、公众号/小程序、短信验证码、邀请码与裂变、消息模板与任务、SOP、配额、登录日志。是仓库内 CT 与 service 数量最多的插件之一。

### 关键 Content-Type（28）

| 分组 | 表 |
| --- | --- |
| 应用与授权 | `sso-app`、`auth-code`、`token`、`oauth-config`、`quota-config` |
| 用户 | `user`、`user-profile`、`user-app-role`、`third-party-binding`、`sms-code`、`login-log` |
| 渠道与裂变 | `channel`、`invite-code`、`invite-stats`、`invite-usage`、`referral-relation` |
| 消息 | `msg-template`、`msg-template-version`、`msg-job` |
| SOP | `sop-rule`、`manual-sop-todo`、`sso-follow-up` |
| 公众号 | `wx-article`、`wx-event`、`wx-material`、`wx-menu`、`wx-qrcode`、`wx-reply` |

> 注意：zhao-sso 的 `user` / `channel` 与主应用 `users-permissions.user`、`zhao-channel.channel` **不是同一张表**，跨体系同步通过接口（如 `/v1/channel/internal-upsert`）或迁移脚本完成。

### 服务域（20+ services）

- 认证：登录（密码/短信/微信/支付宝/小程序）、授权码签发与兑换（`/v1/auth/authorize`、`/v1/auth/token`、`/v1/auth/exchange-token`）、refresh、logout、JWT 与 JS-SDK 签名。
- 用户：资料、绑定/解绑、改密、我的应用角色、推荐。
- 裂变：邀请码生成/校验/统计、关系链、漏斗。
- 消息：模板（含版本）、任务投递、订阅、我的通知。
- SOP：规则匹配、人工待办、跟进记录。
- 微信：素材/菜单/二维码/自动回复/事件接收。

### 主要路由族

| 分组 | 端点 |
| --- | --- |
| 认证 | `/v1/auth/login|register|send-sms|refresh|authorize|token|exchange-token|verify|logout`、`/v1/auth/wechat|wechat/callback|wechat/miniprogram|wechat/app`、`/v1/auth/alipay|alipay/callback`、`/v1/auth/password-authorize`、`/v1/auth/jssdk-signature`、`/v1/auth/wechat/config` |
| 用户 | `/v1/user/me|bind|unbind|change-password|profile`、`/v1/my/notices`、`/v1/my/notices/:id/read` |
| 消息/渠道 | `/v1/msg/template-send`、`/v1/channel/track`、`/v1/channel/internal-upsert` |
| 微信 | `GET|POST /v1/wechat/callback`、`/v1/wx/qrcode` |
| 管理 | `/v1/admin/dashboard|users|apps|channels|login-logs|channel-report|tokens|auth-codes|bindings|oauth-configs|user-app-roles|invite-codes|invite-funnel|invite-usages|referral-relations|sms-codes|msg-templates|msg-jobs`、`/v1/admin/users/:id/subscribe`、`/v1/admin/msg-templates/:templateId/versions` |

### 扩展点

- 新增接入应用：配置 `sso-app` + `oauth-config`，即可用标准授权码流程接入第三方前端。
- 消息触达：新增模板 → 发版 `msg-template-version` → 通过 `msg-job` 投递，避免直接硬编码文案。

---

## zhao-third

### 定位

主应用侧的三方平台接入：微信（公众号/开放平台/小程序）、支付宝、抖音的配置与账号绑定、扫码登录 URL、回调处理、JS-SDK 签名、资料更新。

### 关键 Content-Type

| UID | 说明 |
| --- | --- |
| `third-party-config` | 平台配置（`platform` + `appType` 维度，凭据/回调地址/开关） |
| `third-party-account` | 用户三方账号绑定（openid/unionid、平台、用户） |

### 关键模块

- `wechat-crypto`：微信消息加解密（依赖 `config/middlewares.ts` 的 `body.text` 支持 XML）。
- 与 `zhao-auth` 协作签发 JWT；与 `zhao-common` 协作读取 site-config（分享标题/图片等）。

### 主要路由族

`/v1/third/auth-url`、`/v1/third/qrconnect-url`、`/v1/third/callback`、`/v1/wechat/callback`、`/v1/third/config/:platform/:appType`、`/v1/third/jssdk-signature`、`/v1/third/profile/update`；
`/v1/admin/third-party-config*`、`/v1/admin/third-party-accounts`。

> JS-SDK 签名需缓存 `access_token` / `jsapi_ticket`，否则易触发微信频率限制；同一公众号可配置多个「JS 接口安全域名」，多个商城可共用同一签名接口。

---

## 相关内容

- 内容域插件 → [05-plugins-content.md](./05-plugins-content.md)
- 认证策略在业务插件中的用法 → [09-api-reference.md](./09-api-reference.md)
- 基础域表结构 → [08-data-model.md](./08-data-model.md#基础域)
