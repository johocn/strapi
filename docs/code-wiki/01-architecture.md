# 01 · 整体架构

> 本篇要点：系统边界、代码分层、一次请求的完整生命周期、认证授权模型、多租户/多站点模型、配置回退链、跨插件通信与异步任务。

## 1. 系统边界

```mermaid
flowchart LR
  subgraph Clients["调用方"]
    A1[Admin 管理端<br/>/admin]
    A2[商城 / 官网 H5<br/>nshop · vshop]
    A3[小程序 / 公众号 / App]
    A4[第三方平台<br/>淘宝·京东·抖音·SSO 应用]
  end

  subgraph Strapi["Strapi 5 应用 :1337"]
    M[Koa 中间件链]
    P[19 个 zhao-* 插件]
    C[core API<br/>src/api]
  end

  subgraph Infra["基础设施"]
    DB[(PostgreSQL / SQLite)]
    R[(Redis)]
    MQ[Bull / BullMQ 队列]
    MS[(MeiliSearch)]
    OSS[(阿里云 OSS)]
    PW[Playwright 浏览器]
  end

  subgraph Ext["外部系统"]
    V[Vendure 商城<br/>:3020]
    WX[微信开放平台]
    ALI[支付宝]
    BANK[银行 / 基金披露站点]
  end

  Clients --> M --> P & C
  P --> DB
  P --> R
  P --> MQ
  P --> MS
  P --> OSS
  P --> PW
  P <--> V
  P <--> WX & ALI
  P --> BANK
```

要点：

- 主应用（`src/` + `config/`）**只承载全局能力**：配置、中间件、Cron 注册、i18n、Admin 构建。
- 所有业务域收敛在 `plugins/zhao-*`，插件之间允许互相调用 service 与引用彼此的 Content-Type。
- `Vendure` 是外接商城（课程权益、会员档案、商品页联动通过 `zhao-course/vendure-profile` 等适配层访问）。

## 2. 代码分层

```mermaid
flowchart TB
  subgraph App["主应用"]
    CFG[config/*.ts]
    IDX[src/index.ts<br/>register / bootstrap]
    ADM[src/admin<br/>vite polyfill · 自定义]
    EXT[src/extensions/users-permissions]
    CORE[src/api/* core API]
  end

  subgraph Plugin["单个插件 plugins/zhao-x"]
    direction TB
    SJ[strapi-server.js<br/>导出 server]
    SA[strapi-admin.js<br/>导出 admin]
    RT[routes/<br/>content-api · admin-api]
    CTL[controllers/]
    SVC[services/]
    POL[policies/]
    MID[middlewares/]
    CT[content-types/<br/>schema.json]
    BS[bootstrap.ts / cron.ts]
  end

  SJ --> RT --> CTL --> SVC
  RT --> POL
  MID --> CTL
  SVC --> CT
  BS --> SVC
  App --> Plugin
```

职责边界：

| 层 | 位置 | 职责 |
| --- | --- | --- |
| 配置层 | [config/](file:///d:/zhao/strapi/config) | 服务端口、数据库、中间件、API 限制、Cron、插件开关与密钥 |
| 内核装配 | [src/index.ts](file:///d:/zhao/strapi/src/index.ts) | `register` / `bootstrap`（当前基本为空，仅保留重载触发注释） |
| Admin 构建 | [src/admin/vite.config.ts](file:///d:/zhao/strapi/src/admin/vite.config.ts) | 为 `sanitize-html` 提供 Node 内置模块浏览器 polyfill |
| 用户模型扩展 | [src/extensions/users-permissions/content-types/user/schema.json](file:///d:/zhao/strapi/src/extensions/users-permissions/content-types/user/schema.json) | 原生 User 增加 `zhaoRoles`（json），与 zhao-auth 角色体系对接 |
| Core API | [src/api/jianghu-event-copy](file:///d:/zhao/strapi/src/api/jianghu-event-copy) | 极少数用标准 `factories.createCoreRouter` 的业务表 |
| 插件 | `plugins/zhao-*` | 全部领域业务、路由、策略、模型、定时任务 |

## 3. 一次请求的生命周期

```mermaid
sequenceDiagram
  participant C as Client
  participant MW as Koa 中间件链
  participant TR as Route (content-api)
  participant PL as Policy
  participant CT as Controller
  participant SV as Service
  participant DB as DB / 外部服务

  C->>MW: HTTP 请求
  MW->>MW: logger · errors · security · cors · poweredBy<br/>query · body(text 5MB) · session · favicon · public
  MW->>MW: site-resolver / tenant-context-resolver（zhao-common）
  MW->>TR: 匹配 method + path
  TR->>PL: 执行 policies
  PL-->>TR: 通过 / 401 / 403
  TR->>CT: 调用 handler
  CT->>SV: 业务逻辑
  SV->>DB: entityService / queryEngine / 外部 API
  DB-->>SV: 数据
  SV-->>CT: 结果
  CT-->>C: JSON（Strapi 统一响应/错误格式）
```

中间件清单见 [config/middlewares.ts](file:///d:/zhao/strapi/config/middlewares.ts)：

- `logger` / `errors` / `security` / `poweredBy` / `query` / `session` / `favicon` / `public`
- `cors`：额外放行 `x-site-id`、`x-site-domain` 头（多站点识别）
- `body`：`text: true`、`textLimit: 5mb`（微信 XML 回调所需）

## 4. 认证与授权体系（zhao-auth）

```mermaid
flowchart LR
  U[User JWT] --> P1[is-authenticated]
  P1 --> P2[has-channel-scope<br/>渠道数据域]
  P1 --> P3[has-permission<br/>权限点]
  P1 --> P4[has-channel-access]
  P1 --> P5[has-tenant-access]
  P2 & P3 & P4 & P5 --> CTL[Controller]
```

- 登录入口：`/v1/login`、`/v1/register`、`/v1/admin/auth/local`、`/v1/auth/switch-tenant`。
- JWT 由 `plugins/zhao-auth/server/src/services/jwt.service.ts` 签发/校验；用户模型复用 `users-permissions` 的 `up_users`。
- 角色不做成 relation，而是把角色数组存入 User 的 `zhaoRoles`（json），权限定义在 `plugin::zhao-auth.permission`（`role` + `permissions` json 权限树）。
- `role-channel` 表负责「角色 × 渠道」的数据域授权；`channel-scope.service` 据此计算当前用户可见渠道集合。
- `permission.service` 维护权限树（Admin 侧菜单/按钮），`permission-check.service` 做运行时校验，`role-management.service` 负责分配/回收与 `role-action-log` 审计。
- 6 个 policy 均以 `plugin::zhao-auth.<name>` 形式被其它插件路由引用（详见 [04-plugins-foundation.md](./04-plugins-foundation.md#zhao-auth)）。

## 5. 多租户与多站点模型

```mermaid
flowchart TB
  T[tenant 租户] --> CH[channel 渠道树<br/>channelTier 三级]
  CH --> CH1[tier1 总渠道]
  CH1 --> CH2[tier2 区域/门店]
  CH2 --> CH3[tier3 末端渠道]
  CH <--> S[site 站点<br/>site-config]
  S --> TPL[site-template 站点模板]
  TPL --> GC[global-config 全局配置]
  U[User] --> CM[channel-member<br/>成员/角色]
  U --> UC[user-channel<br/>显式授权]
  U --> UI[user-invite<br/>邀请码/分销链]
```

- **渠道**：`plugin::zhao-channel.channel` 自关联 `parentChannel` / `childChannels`，带 `path`、`depth`、`channelTier`（枚举）与 `deletedAt`。
- **渠道数据域**：业务表普遍带 `channelScope`（enumeration）+ `channelIds`（json）+ `allowCrossChannel`，由 `has-channel-scope` / `resolve-channel-scope` 策略在查询层过滤。
- **站点**：`plugin::zhao-common.site-config` 是站点主表，`domain` + `channels`（manyToMany）决定命中关系；请求头 `x-site-id` / `x-site-domain` 与 `site-resolver` 中间件共同完成站点解析。
- **租户**：`tenant-context-resolver` 注入当前租户上下文，`has-tenant-access-loose` / `has-tenant-access-strict` 两种粒度做校验；`/v1/auth/switch-tenant`、`/v1/my/tenants` 提供切换能力。
- **站点配置聚合**：`site-config` 上挂了 60+ 个到各插件内容表的 relation（website_*、logistics_*、studio_sync_events、tags/tagGroups 等），使「一个站点」可一次性聚合其全部业务内容，并支持级联删除/统计。

## 6. 配置回退模型（五级合并）

后台可配置的展示/样式参数按下列优先级合并，**后者覆盖前者，null 跳过，数组/标量直接覆盖**：

```
L0 全局默认（代码内建默认，纯函数兜底）
 ← L1 全局配置   plugin::zhao-common.global-config
 ← L2 站点模板   plugin::zhao-common.site-template（presetConfig / themeConfig）
 ← L3 站点覆盖   plugin::zhao-common.site-config（themeConfig / extraConfig / featureFlags）
 ← L4 页面/模块内建默认（DetailConfig 等页面级配置）
```

- `moduleEnabled` / `moduleVisibility` / `moduleTenantGrants` 在 `global-config` 中控制模块开关与租户可见性。
- `site-config.featureFlags` 是站点级功能开关，被 zhao-course / zhao-quiz 等插件读取。
- 合并实现分散在各消费端（`config-manager.service` 提供基础能力），设计约束是「未引用/引用失效模板时返回 null，逐级回退，而不是自动取最新启用模板」。

## 7. 跨插件通信

三种方式，均在实际代码中出现：

| 方式 | 示例 | 说明 |
| --- | --- | --- |
| 运行时取 service | `strapi.plugin("zhao-point").service("point")` | 最常见；调用方需保证被依赖插件已启用 |
| Content-Type UID 关联 | `plugin::zhao-tag.tag`、`plugin::zhao-auth.permission` | 用于 relation 与 `entityService` 查询 |
| 策略引用 | `plugin::zhao-auth.has-channel-scope` | 路由层声明式依赖 |
| HTTP 回调/内部接口 | `/v1/channel/internal-upsert`（zhao-sso → zhao-channel） | 跨进程/跨应用场景 |

完整依赖矩阵见 [03-plugin-system.md](./03-plugin-system.md#跨插件依赖矩阵)。

## 8. 异步与定时任务

- **Bull / BullMQ**：`zhao-channel`（注册/邀请码异步处理）、`zhao-studio`（采集/发布）、`zhao-wealth`（净值采集/计算）各自维护队列与 `queue-setup`。
- **Cron**：主应用 [config/cron.ts](file:///d:/zhao/strapi/config/cron.ts) 汇总 `zhao-logistics`、`zhao-track`、`zhao-deal` 的 cron，并且**只在 `NODE_APP_INSTANCE === "0"` 的实例注册**（多实例防重复执行）。
- 插件内另有自己的 cron 声明（如 `zhao-wealth` 18:00 采集、20:00 年化快照、20:30 风险指标）。
- **启动期任务**：`zhao-search` 在 bootstrap 时触发全量索引（约 110 秒、内存峰值较高），这是部署脚本必须 `settle` 的原因之一。

## 9. Admin 扩展

- 插件 Admin 侧入口为 `plugins/*/strapi-admin.js`，部分插件在 `admin/src/` 提供自定义页面/组件。
- Admin 前端打包受 [src/admin/vite.config.ts](file:///d:/zhao/strapi/src/admin/vite.config.ts) 控制：为 `sanitize-html` 注入 `path`/`fs`/`url`/`source-map-js` polyfill，并 `define global=globalThis`，include `sanitize-html`、`postcss`。
- 权限树中的菜单项（如 `menu.sso-app`）由 `zhao-auth.bootstrap` 懒初始化；`src/index.ts` 的注释表明：**改动权限树后需重载触发刷新**。

## 10. 三条典型业务链路（帮助建立心智模型）

1. **登录 → 授权 → 访问业务**
   `/v1/login`（zhao-auth 签发 JWT）→ 请求携带 JWT → `is-authenticated` → 业务 policy（`has-channel-scope` / `has-permission`）→ controller → service。
2. **用户学习课程并得积分**
   `zhao-course` 记录 `lesson-progress` → 完成后调用 `zhao-point` 的 `point` service 发放积分 → `point-record` 落账；课时顺序由 `enforceSequence` + `sequenceTag` 控制。
3. **官网内容被搜索引擎/AI 抓取**
   `zhao-website` 生成 `/v1/sitemap.xml`、`/v1/robots.txt`、`/v1/llms.txt`、`/v1/knowledge-graph.json`、schema.org JSON-LD；内容与实体关系存于 `article` / `knowledge-entity` / `knowledge-relation` / `first-truth-policy`，由 `zhao-search` 建索引。

## 相关内容

- 运行与部署细节 → [02-runtime-and-deploy.md](./02-runtime-and-deploy.md)
- 插件清单与依赖矩阵 → [03-plugin-system.md](./03-plugin-system.md)
- 模型字段 → [08-data-model.md](./08-data-model.md)
- 路由清单 → [09-api-reference.md](./09-api-reference.md)
