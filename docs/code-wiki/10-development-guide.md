# 10 · 开发指南

> 本篇要点：本地开发循环、新增 Content-Type / 插件 / 路由的标准步骤、`scripts/` 与 `tests/` 的用法、`web-games` 子项目、常见陷阱与调试手段。

## 1. 本地开发循环

```bash
pnpm install
pnpm develop          # strapi develop（TS 插件即时编译，改 server 代码自动重启）
pnpm build && pnpm start   # 验证生产产物
```

- 改 **content-type schema** 会触发数据库同步（`DATABASE_FORCE_MIGRATION=true`），改动前先备份本地 SQLite/PG。
- 改 **插件目录结构**、新增插件需完全重启。
- Admin 前端改动在 `develop` 下会重建；生产必须 `strapi build`。
- 建议开启 `strapi console`（REPL）快速验证 service：
  ```
  strapi console
  > await strapi.plugin("zhao-point").service("point").balance(userId)
  ```

## 2. scripts/ 脚本分类

`scripts/` 约 120 个文件，实质是「运维/验收工具集」，按前缀归类：

| 前缀 | 用途 | 示例 |
| --- | --- | --- |
| `accept-*.cjs` | 业务验收脚本（黑盒打 API，断言结果） | `accept-activity.cjs`、`accept-course-completion.cjs`、`accept-sop.cjs`、`accept-wechat-official.cjs`、`accept-ab-test.cjs` |
| `migrate*.js / .sql` | 数据/结构迁移 | `migrate-zhao-roles.js`、`migrate-coursetype.js`、`migrate_geo_risk_type.sql` |
| `seed*.js / .cjs / .ps1` | 种子数据 | `seed-tag-groups.js`、`seed-poster-templates.cjs`、`seed-website-test-data.js` |
| `check*.js / .sh` | 数据自检与诊断 | `check-tables.js`、`check-user-channel-scope.js`、`check-permissions.js` |
| `query*.mjs / verify*.mjs` | 线上数据查询/核对 | `query-wealth.mjs`、`verify-metrics.mjs` |
| `fix*.js / .sql` | 数据修复 | `fix-channel-member-role.sql`、`fix-published-at.js` |
| `_*.js / _*.sh` | 私有/临时排查（下划线前缀） | `_query-users-prod.cjs` |
| 运维 | 部署/重启/健康 | `deploy.mjs`、`safe-restart.sh`、`healthcheck.sh`、`clear-redis-cache.js` |
| 构建 | 插件批量构建 | `build-plugins.sh`、`build-plugins.ps1`、`dev.ps1` |

**约定**：

- 新功能交付附一个 `accept-<feature>.cjs`，可重复执行、幂等、输出 PASS/FAIL。
- 临时排查脚本以 `_` 开头，避免被误当作正式流程。
- 脚本连接数据库/HTTP 时从 `.env` 读配置，禁止硬编码域名与密码。

运行示例：

```bash
node scripts/accept-activity-form.cjs
node scripts/verify-metrics.mjs
```

## 3. tests/

`tests/e2e/` 目前是**诊断脚本集合**（非 Jest/Playwright 测试框架）：

| 文件 | 用途 |
| --- | --- |
| `diag-api.js` / `diag-progress.js` / `diag-table.js` / `diag-user.js` | 接口/进度/表结构/用户态诊断 |
| `cols.js` / `cols2.js` / `inspect.js` | 表字段与数据结构检查 |
| `reset-progress.js` / `seed-quiz.js` | 重置课程进度、灌题库数据 |

建议后续把 `accept-*` 与这些诊断脚本统一到测试框架，但**当前不要假设存在 CI**。

## 4. 新增 Content-Type

1. 在 `plugins/zhao-x/server/src/content-types/<name>/schema.json` 建 schema（`collectionName`、`info`、`attributes`）。
2. 若需软删除：加 `deletedAt`，并把 UID 加入 zhao-common 软删除白名单。
3. 若含媒体：在 [config/plugins.ts](file:///d:/zhao/strapi/config/plugins.ts) 的 `zhao-oss.referenceMap` 补映射。
4. 若是站点内容：加 `site` 关联，并在 `site-config` schema 中加反向 relation。
5. 若受渠道控制：加 `channelScope` / `channelIds` / `allowCrossChannel`，路由挂 `has-channel-scope`。
6. 若需被搜索：在 zhao-search `content-sync` 登记。
7. 重启 → Admin 中配置权限 → 写 `accept-*.cjs` 验证 CRUD 与权限。

## 5. 新增路由 / Controller / Service

```ts
// routes/content-api.ts 片段
export default {
  type: "content-api",
  routes: [
    publicRoute("GET", "/my-feature/items", "my-feature.list"),
    userRoute("POST", "/my-feature/items", "my-feature.create"),
    adminRoute("GET", "/my-feature/items", "my-feature.adminList", "plugin::zhao-x.my-feature.read"),
  ],
};
```

- Controller 只做参数解析 + 调用 service，**业务规则放 service**（便于跨插件复用与单测）。
- 返回值遵循 Strapi 格式；错误用 `ctx.throw(status, message)` 或抛 `ApplicationError`。
- 列表接口必须处理渠道域：从 `ctx.state` 取范围，拼 `$in` 条件。

## 6. 多语言与多城市（平台规范）

| 规范 | 做法 |
| --- | --- |
| 固定文案 | 前端走 i18n 字典；后端用 `zhao-common` 的 i18n service |
| 后台可编辑文案 | `LocalizedText` = `string \| Record<locale, string>`，按「当前 locale → defaultLocale → 首个值 → 占位」回退 |
| 数组型文案 | 前端必须用 `tm()` 而不是 `t()` |
| 语言包 | 新增文案必须同步 zh-CN / en / ja / ko / ru |
| 多城市 | 配送/仓储/库存判断基于当前选中城市，不可硬编码地址 |
| 静态资源 | 用当前访问域名拼 URL，禁止硬编码域名 |

> Vendure 后端多语言经 HTTP 头走 `LanguageCode` 枚举，常见映射坑：前端 `zh-CN` → Vendure `zh_Hans`。

## 7. 前端子项目 web-games

```
web-games/
├─ src/{api,components,composables,content,i18n,pages,router,styles}
├─ scripts/{fetch-content.mjs, generate-seo.mjs, smoke.mjs}
├─ vite.config.ts / tailwind.config.js
└─ nginx/ dist/ public/
```

| 脚本 | 说明 |
| --- | --- |
| `npm run dev` | 本地开发 |
| `npm run build` | 先 `fetch-content.mjs` 拉取后端内容，再 `vite-ssg build` 静态生成 |
| `postbuild` | `generate-seo.mjs` 生成 SEO 文件 |
| `npm run preview` | 预览（端口 4178） |
| `npm run typecheck` / `smoke` | 类型检查 / 冒烟 |

定位：长春大运会多语言（en/ja/ko/ru）Geo 宣传站；技术栈 Vue3 + vue-i18n + Pinia + Leaflet + Tailwind + vite-ssg。

## 8. 主应用扩展点

| 扩展 | 位置 | 说明 |
| --- | --- | --- |
| User 模型 | [src/extensions/users-permissions](file:///d:/zhao/strapi/src/extensions/users-permissions) | 在原生字段上追加 `zhaoRoles`(json)；`strapi-server.js` 原样返回 plugin |
| Admin 构建 | [src/admin/vite.config.ts](file:///d:/zhao/strapi/src/admin/vite.config.ts) | polyfill `path`/`fs`/`url`/`source-map-js`，`global=globalThis`，`optimizeDeps` 含 `sanitize-html` |
| Core API | `src/api/*` | 目前仅有 `jianghu-event-copy`（标准 `createCoreRouter`） |
| 启动钩子 | [src/index.ts](file:///d:/zhao/strapi/src/index.ts) | 空实现；改动权限树后重载可刷新 `menu.sso-app` |

## 9. 常见陷阱

### 9.1 部署相关
- **服务器构建必 OOM**：一律本地 `strapi build` 后上传。
- **不要在 vendure 运行时启动 strapi**：会 OOM，必须走 `safe-restart.sh`。
- **健康检查别用 `/admin`**：生产可能 404，用 `/` 任意响应。
- **索引耗时**：zhao-search 启动全量索引 ~110s，`min_uptime` 必须 ≥150s。

### 9.2 运行相关
- **Cron 多实例重复**：主应用只允许 `NODE_APP_INSTANCE=0` 注册；插件内 cron 也要遵循同一判断。
- **Redis 不可用**：zhao-channel/zhao-studio/zhao-wealth 的队列会失败，启动前先确认 Redis。
- **插件互相依赖**：关闭 `zhao-auth`/`zhao-channel`/`zhao-common` 会连锁 401/500。
- **多站点错乱**：Nginx 未透传 `x-site-id`/`x-site-domain` 时会落到默认站点。

### 9.3 环境与编码
- **`.env` 值含 `#`** 必须加双引号，否则被当成行内注释截断。
- **PowerShell 环境**：不支持 `&&`（用 `;`）；`curl.exe -d '{json}'` 内层引号会被吞，JSON 写临时文件用 `--data-binary "@file"`；多行 git commit 用 `git commit -F` 且用 `[IO.File]::WriteAllText(..., UTF8Encoding($false))` 避免 BOM。
- **Windows 路径**：脚本内用 `path.join`/`fileURLToPath`，不要手拼分隔符。

### 9.4 数据相关
- **软删除查询**：默认查询必须带 `deletedAt: null`，否则会查出已删数据。
- **json 数组过滤**：`channelIds` 用 `$in` 在大表上可能慢，规模上来需评估 GIN 索引或关联表。
- **派生数据不可覆盖**：评分/年化/索引都应可从原始表重建（见 [07](./07-plugins-data.md)）。

## 10. 调试手段

| 场景 | 手段 |
| --- | --- |
| 接口 401/403 | 先看路由 policy 组合；用 `/v1/admin/check`、`/v1/my/permissions` 核对权限点 |
| 渠道数据看不到 | `/v1/my/channel-scope` 看范围；检查 `channelScope`/`channelIds` 数据 |
| 多站点配置不对 | 打印 `ctx.state.site`；核对请求头与 `site-config.domain`/`channels` |
| 队列不跑 | `redis-cli` 看 key；检查 `queue-setup` 是否在该实例执行 |
| 部署后白屏 | 查 `dist/build/index.html` 是否存在；Admin 构建是否成功 |
| 启动即被杀 | `dmesg` 看 OOM；按 `safe-restart.sh` 顺序重启 |
| 生产数据核对 | 用 `scripts/query-*.mjs`、`verify-*.mjs`（只读） |

## 11. 代码索引入口

| 想找什么 | 去哪 |
| --- | --- |
| 路由 | `plugins/zhao-*/server/src/routes/content-api.ts`（少数为 `admin-api.ts`/`admin.ts`/`api.ts`） |
| 业务逻辑 | `plugins/zhao-*/server/src/services/` |
| 表结构 | `plugins/zhao-*/server/src/content-types/*/schema.json` |
| 初始化 | `plugins/zhao-*/server/src/bootstrap.ts`、`src/index.ts` |
| 定时任务 | `config/cron.ts` + 各插件 `cron.ts` |
| 插件开关 | [config/plugins.ts](file:///d:/zhao/strapi/config/plugins.ts) |
| 全局中间件 | [config/middlewares.ts](file:///d:/zhao/strapi/config/middlewares.ts) |

## 相关内容

- 部署与 OOM 防护 → [02-runtime-and-deploy.md](./02-runtime-and-deploy.md)
- 插件规范 → [03-plugin-system.md](./03-plugin-system.md)
- 既有业务文档索引 → [11-appendix.md](./11-appendix.md)
