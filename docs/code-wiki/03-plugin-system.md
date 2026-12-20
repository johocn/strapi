# 03 · 插件体系、职责与依赖

> 本篇要点：本地插件的目录规范与导出方式、路由工厂约定、19 个插件一览、跨插件依赖矩阵、插件间通信的四种方式，以及新增/关闭插件的注意事项。

## 1. 插件目录规范

```
plugins/zhao-xxx/
├─ package.json            # name: "zhao-xxx"（Strapi 插件名）
├─ strapi-server.js        # 导出 ./dist/server 或 ./server/src/index
├─ strapi-admin.js         # 导出 ./dist/admin 或 ./admin/src/index
├─ server/
│  ├─ src/
│  │  ├─ index.ts          # register / bootstrap / destroy
│  │  ├─ routes/           # index.ts + content-api.ts / admin-api.ts / admin.ts / api.ts
│  │  ├─ controllers/      # 按资源拆分
│  │  ├─ services/         # 业务服务（跨插件调用入口）
│  │  ├─ policies/         # 策略（以 plugin::zhao-x.<name> 引用）
│  │  ├─ middlewares/      # 可选（如 site-resolver）
│  │  ├─ content-types/    # <name>/schema.json
│  │  ├─ bootstrap.ts      # 初始化：默认数据、权限树、队列
│  │  └─ cron.ts           # 定时任务声明
│  ├─ dist/                # 编译产物（多数插件随 git 提交）
│  └─ package.json
├─ admin/src/              # Admin 侧扩展（可选）
└─ dist/                  # 插件整体产物（部分插件）
```

- 少数插件（`zhao-geo`、`zhao-tour`）为纯 JS 实现，目录为 `server/routes/*.js`、`server/content-types/*.json`，无 TS 编译。
- `strapi-server.js` / `strapi-admin.js` 只是「产物转发」入口，真正逻辑在 `server/src`。

## 2. 路由工厂约定

各插件的 `routes/*.ts` 都会先定义一组工厂函数，再批量拼装路由，统一前缀与 policy：

```ts
// 以 zhao-course/server/src/routes/content-api.ts 为例（简化）
const publicRoute = (method, path, handler) => ({
  method, path: `/v1${path}`, handler,
  policies: ["plugin::zhao-auth.has-channel-scope"],
});
const userRoute = (method, path, handler) => ({
  method, path: `/v1${path}`, handler,
  policies: ["plugin::zhao-auth.is-authenticated"],
});
const channelScopeRoute = (method, path, handler, permission) => ({
  method, path: `/v1/admin${path}`, handler,
  policies: [/* is-authenticated + has-permission + has-channel-scope */],
});
```

| 工厂 | 前缀 | 典型 policy | 使用者 |
| --- | --- | --- | --- |
| `publicRoute` | `/v1` | 无 或 `has-channel-scope` | point / course / geo / tour / website / sso |
| `publicChannelScopeRoute` | `/v1` | `has-channel-scope` | course |
| `userRoute` | `/v1` | `is-authenticated` | 大多数插件 |
| `looseUserRoute` / `strictUserRoute` | `/v1` | `has-tenant-access-loose` / `-strict` | zhao-common |
| `memberRoute` | `/v1` | `is-authenticated` + channel member 校验 | zhao-channel |
| `adminRoute` / `channelScopeRoute` | `/v1/admin` | `is-authenticated` + `has-permission` (+ scope) | 几乎所有插件 |
| `apiRoute` | `/v1` | 单条自定义（如媒体流） | zhao-oss |
| `ssoSyncRoute` | `/v1/admin` | `plugin::zhao-channel.sso-app-auth` | zhao-channel |
| `type: "admin"` | `/admin`（Strapi Admin API） | Admin 内置鉴权 | zhao-common `routes/admin.ts` |

**前缀例外**：`zhao-deal` 的路由**不加 `/v1`**（公开 `/coupons`、`/products`、`/categories`；管理端 `/admin/sync/trigger` 等），对接时需特别注意。

## 3. 19 个插件一览

按领域分组（详细分册见 [04](./04-plugins-foundation.md)–[07](./07-plugins-data.md)）：

| # | 插件 | 领域 | 主要职责 | CT 数 |
| --- | --- | --- | --- | --- |
| 1 | `zhao-auth` | 基础 | JWT 登录注册、角色权限树、渠道数据域、租户切换、操作审计 | 3 |
| 2 | `zhao-channel` | 基础 | 渠道三级树、成员、用户授权、邀请码/分销链、渠道统计 | 4 |
| 3 | `zhao-common` | 基础 | 全局/站点配置、站点模板、租户中间件、软删除、i18n、迁移/种子 | 3 |
| 4 | `zhao-oss` | 基础 | 媒体上传、OSS 存储、引用反查、私有流式访问、分享 | 2 |
| 5 | `zhao-sso` | 基础 | 独立 SSO（OAuth2/授权码）、微信/支付宝登录、消息中心、邀请裂变、SOP | 28 |
| 6 | `zhao-third` | 基础 | 三方账号绑定、平台配置、微信加密回调、JS-SDK 签名 | 2 |
| 7 | `zhao-course` | 内容 | 课程/课时/报名/进度/开通码/临时授权、积分联动、推荐 | 8 |
| 8 | `zhao-quiz` | 内容 | 题库、试卷、考试、作答记录、错题本、Excel 导入导出 | 6 |
| 9 | `zhao-point` | 内容 | 积分规则/兑换/核销、签到、活动报名与签到、日历/费用/排期、系列、问卷 | 24 |
| 10 | `zhao-tag` | 内容 | 标签/标签组、标签索引、知识点、相关内容推荐 | 4 |
| 11 | `zhao-website` | 内容 | 官网内容、SEO/AEO/GEO、知识图谱、第一真值、线索、访问分析 | 24 |
| 12 | `zhao-deal` | 增长 | 优惠券/商品聚合、多平台采集同步、候选审核入库 | 7 |
| 13 | `zhao-track` | 增长 | 点击埋点、来源标记、归因、订单同步、限流 | 3 |
| 14 | `zhao-logistics` | 增长 | 报价引擎（表单规则/价格公式）、物流轨迹聚合、漏斗、意向订单、客户档案 | 16 |
| 15 | `zhao-tour` | 增长 | 旅游内容：活动信息、场地、文化导览、景点、酒店、行程 | 7 |
| 16 | `zhao-geo` | 增长 | 国家差异化档案、语言/地区映射 | 2 |
| 17 | `zhao-studio` | 数据 | 内容采集、多平台发布、RPA、OAuth、AB 实验、广告位、海报、AI、统计 | 23 |
| 18 | `zhao-wealth` | 数据 | 理财产品净值采集、年化/年度收益、风险指标、评分、推荐、咨询、持仓 | 17 |
| 19 | `zhao-search` | 数据 | MeiliSearch 索引全量/增量同步、检索健康检查 | 0 |

> CT 数为粗略统计（部分插件有 20+ 表），精确清单见 [08-data-model.md](./08-data-model.md)。

## 4. 跨插件依赖矩阵

以下依赖**已在源码中确认**（`strapi.plugin("zhao-x").service(...)` 或 `plugin::zhao-x.<uid>` 引用）：

| 插件 | 依赖 | 依赖内容 |
| --- | --- | --- |
| `zhao-third` | `zhao-auth`、`zhao-common` | 签发 JWT、读取 site-config |
| `zhao-course` | `zhao-common`、`zhao-point`、`zhao-channel`、`zhao-tag`、`zhao-sso` | i18n、积分发放、渠道成员校验、标签索引、SOP 跟进 |
| `zhao-quiz` | `zhao-common`、`zhao-channel`、`zhao-point` | i18n/feature flag/site-config、成员校验、积分发放 |
| `zhao-track` | `zhao-studio`、`zhao-deal`、`zhao-common` | AB 实验分流、优惠券/商品信息、配置管理 |
| `zhao-common` | `zhao-tag`、`zhao-quiz`、`zhao-course`、`zhao-channel`、`zhao-point`、`zhao-website`、`zhao-oss` | 软删除白名单按 UID 跨插件生效 |
| `zhao-channel` | `zhao-auth` | 路由/策略使用 auth 的 policy 与 JWT |
| `zhao-geo` / `zhao-tour` / `zhao-course` / `zhao-website` | `zhao-auth` | 公开路由使用 `has-channel-scope` |
| `zhao-website` | `zhao-auth` | 管理端自定义策略 `has-website-permission` |
| `zhao-point` | `zhao-course`（**数据级/源码级**，非 service 级） | 直接读写 `plugin::zhao-course.user-course-auth`；`activity` schema 以 relation 引用 `plugin::zhao-course.course-lesson`；源码 import `zhao-course/server/src/utils/role-gate` |
| `zhao-studio` | 被 `zhao-track` 依赖 | AB 实验、内容/渠道数据 |
| `zhao-sso` | `zhao-channel` | `/v1/channel/internal-upsert` 内部同步渠道 |
| `zhao-deal` | 被 `zhao-track` 依赖 | 券与商品作为归因落地页 |

```mermaid
flowchart LR
  auth[zhao-auth] --> channel[zhao-channel]
  auth --> common[zhao-common]
  auth --> course[zhao-course]
  auth --> geo[zhao-geo]
  auth --> tour[zhao-tour]
  auth --> website[zhao-website]
  auth --> third[zhao-third]
  channel --> course & quiz[zhao-quiz] & sso[zhao-sso]
  common --> course & quiz & third
  course --> point[zhao-point]
  point -.->|直接读写 user-course-auth / course-lesson| course
  tag[zhao-tag] --> course
  studio[zhao-studio] --> track[zhao-track]
  deal[zhao-deal] --> track
  oss[zhao-oss] --> common
```

> **依赖方向结论（已核实）**：`zhao-point → zhao-course` 不存在 `strapi.plugin("zhao-course").service(...)` 调用；两者的耦合是「数据级 + 源码级」：
> - `plugins/zhao-point/server/src/services/activity.ts` 定义 `AUTH_UID = "plugin::zhao-course.user-course-auth"`，直接 `strapi.db.query(AUTH_UID)` 读写课程授权表；
> - `plugins/zhao-point/server/src/content-types/activity/schema.json` 的 `preUnlockLessons` / `learningPackageLessons` relation 指向 `plugin::zhao-course.course-lesson`；
> - `plugins/zhao-point/server/src/controllers/activity.ts` 直接 `import { resolveUserRoles } from "../../../../zhao-course/server/src/utils/role-gate"`（编译期跨插件源码引用）。
>
> 反向 `zhao-course → zhao-point` 是**运行时 service 调用**：`course-progress.ts`、`enrollment.ts`、`lesson-progress.ts` 均调用 `strapi.plugin("zhao-point")?.service("point").earnPoints(...)` 发放积分。其余插件（logistics、wealth、search）未发现强跨插件引用，主要为独立域。

## 5. 插件间通信的四种方式

1. **Service 直调（最常用）**
   ```ts
   const pointService = strapi.plugin("zhao-point").service("point");
   await pointService.addPoints(userId, amount, reason);
   ```
   注意：被依赖插件未启用时 `plugin()` 返回 `undefined`，调用前需判空或保证 `config/plugins.ts` 中已启用。

2. **Content-Type UID 关联/查询**
   ```ts
   "target": "plugin::zhao-tag.tag"
   strapi.db.query("plugin::zhao-auth.permission").findMany(...)
   ```

3. **Policy 声明式依赖**：路由 `policies: ["plugin::zhao-auth.has-channel-scope"]`。

4. **HTTP 内部接口/回调**：如 zhao-sso 调 `/v1/channel/internal-upsert`，微信/支付宝回调 `/v1/third/callback`。

## 6. Bootstrap 与初始化顺序

- `bootstrap.ts` 典型职责：写入默认角色/权限树（zhao-auth）、初始化队列（zhao-studio / zhao-wealth）、启动全量索引（zhao-search）、补齐站点默认配置（zhao-common）。
- 依赖顺序问题：若 A 插件 bootstrap 需要 B 插件的数据表，需保证 B 已启用且迁移已执行；Strapi 按插件注册顺序执行，实际以「先建表再读」为原则，脚本化初始化（`scripts/seed-*`）更安全。
- `zhao-auth` 的默认管理员/角色由 `INIT_ADMIN_*` 环境变量控制，且采用**懒初始化**（首次访问时才补齐），避免每次启动重复写库。

## 7. 新增 / 关闭插件

**新增**：

1. 复制一个结构完整的插件（推荐 `zhao-tag` 作为最小 TS 模板）。
2. 修改 `package.json` 的 `name` 为 `zhao-xxx`，同步 `strapi-server.js` / `strapi-admin.js` 导出路径。
3. 在 [config/plugins.ts](file:///d:/zhao/strapi/config/plugins.ts) 增加 `"zhao-xxx": { enabled: true, config: {...} }`。
4. `pnpm install` → `pnpm develop`，确认路由与 Content-Type 出现在 Admin。
5. 若需 Admin 菜单权限，在 zhao-auth 权限树中登记（参考 `zhao-plugin-todo.md`）。

**关闭**：把 `enabled` 设为 `false` 即可，但要注意**其它插件可能依赖它**（见依赖矩阵）；关闭 `zhao-auth` / `zhao-channel` / `zhao-common` 会导致大面积 401/500。

## 8. 与主应用的边界

| 能力 | 放在主应用 | 放在插件 |
| --- | --- | --- |
| 端口/数据库/中间件/API 限额 | ✅ | — |
| 多实例 Cron 注册去重 | ✅（`config/cron.ts`） | 插件只导出 cron 定义 |
| 用户基础模型 | ✅（users-permissions 扩展） | 角色/权限逻辑在 zhao-auth |
| 业务表、路由、策略、服务 | — | ✅ |
| Admin 前端定制 | ✅（vite polyfill） | 插件各自 `admin/src` |

## 相关内容

- 各插件细节 → [04](./04-plugins-foundation.md) / [05](./05-plugins-content.md) / [06](./06-plugins-growth.md) / [07](./07-plugins-data.md)
- 表清单 → [08-data-model.md](./08-data-model.md)
- 路由全量 → [09-api-reference.md](./09-api-reference.md)
