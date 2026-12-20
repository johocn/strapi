# 02 · 运行方式与部署

> 本篇要点：环境变量、7 个配置文件、npm 脚本、本地开发/构建、`dist/` 产物结构、`deploy.mjs` + `safe-restart.sh` 的部署链路、PM2 与 Nginx/Docker 配置，以及 2G 服务器下的 OOM 防护约定。

## 1. 环境变量

模板见 [.env.example](file:///d:/zhao/strapi/.env.example)。按用途分组：

| 分组 | 变量 | 说明 |
| --- | --- | --- |
| 基础 | `HOST` / `PORT` | 默认 `0.0.0.0` / `1337` |
| 密钥 | `APP_KEYS` | Koa session 签名，多个用逗号分隔 |
| 密钥 | `ADMIN_JWT_SECRET` / `API_TOKEN_SALT` / `TRANSFER_TOKEN_SALT` / `ENCRYPTION_KEY` | Admin 与 API Token、传输、字段加密 |
| 数据库 | `DATABASE_CLIENT` / `DATABASE_HOST` / `DATABASE_PORT` / `DATABASE_NAME` / `DATABASE_USERNAME` / `DATABASE_PASSWORD` / `DATABASE_SSL` | 生产为 `postgres`，本地可留空走 SQLite |
| 数据库 | `DATABASE_POOL_MIN` / `DATABASE_POOL_MAX` | PM2 中设为 `1` / `3`（省内存） |
| 缓存 | `REDIS_HOST` / `REDIS_PORT` / `REDIS_PASSWORD` | ioredis / Bull 队列 |
| 存储 | 阿里云 OSS 相关（`OSS_*`） | `zhao-oss` 的 `aliyun` provider |
| SSO | `SSO_DEFAULT_APP_SECRET` | `zhao-sso` JWT 签发 |
| 采集 | `PLAYWRIGHT_CHROME_PATH` | Playwright 使用本地 Chrome 而非下载内核 |
| 搜索 | `MEILI_HOST` / `MEILI_ADMIN_KEY` / `ZHAO_SEARCH_SHARED_SECRET` | `zhao-search` |
| 部署 | `SERVER_HOST` / `SERVER_USER` / `SERVER_PORT` / `REMOTE_DIR` / `APP_NAME` | 仅 `scripts/deploy.mjs` 使用 |
| 部署 | `SKIP_BUILD` / `SKIP_RESTART` | `1` 表示跳过对应阶段 |

> 注意：值中若含 `#` 必须用双引号包裹，否则会被 dotenv 当作行内注释截断。

## 2. 配置文件

| 文件 | 关键内容 |
| --- | --- |
| [config/server.ts](file:///d:/zhao/strapi/config/server.ts) | `host: env("HOST", "0.0.0.0")`、`port: env.int("PORT", 1337)`、`app.keys: env.array("APP_KEYS")` |
| [config/database.ts](file:///d:/zhao/strapi/config/database.ts) | mysql / postgres / sqlite 三套连接；默认 sqlite；`pool: { min: 1, max: 5 }`；`DATABASE_FORCE_MIGRATION` 默认 `true` |
| [config/admin.ts](file:///d:/zhao/strapi/config/admin.ts) | `ADMIN_JWT_SECRET`、`API_TOKEN_SALT`、`TRANSFER_TOKEN_SALT`、`ENCRYPTION_KEY`、`flags` |
| [config/middlewares.ts](file:///d:/zhao/strapi/config/middlewares.ts) | 中间件顺序；CORS 放行 `x-site-id` / `x-site-domain`；body `text: true`、`textLimit: 5mb`（微信 XML 回调） |
| [config/api.ts](file:///d:/zhao/strapi/config/api.ts) | REST `defaultLimit: 25`、`maxLimit: 100`、`withCount: true` |
| [config/cron.ts](file:///d:/zhao/strapi/config/cron.ts) | 汇总 zhao-logistics / zhao-track / zhao-deal 的 cron，仅 `NODE_APP_INSTANCE !== "0"` 时跳过注册 |
| [config/plugins.ts](file:///d:/zhao/strapi/config/plugins.ts) | 19 个插件启用与参数（i18n、OSS referenceMap、SSO secret、三方平台配置、auth publicPaths 等） |

### plugins.ts 关键点

- **i18n**：`defaultLocale: "zh-CN"`，`locales` 追加 `en` / `ja` / `ko` / `ru`。
- **zhao-auth**：通过 `publicPaths` 显式声明免鉴权路径（登录、注册、回调、健康检查等）。
- **zhao-oss**：`providers.aliyun` + `referenceMap`（约 60+ 媒体字段 → 业务表映射），用于「媒体被哪些业务引用」的反查与删除保护。
- **zhao-third**：微信（公众号/开放平台/小程序）、支付宝、抖音三套平台凭据与回调。
- **zhao-sso**：独立的 JWT secret 与 token 有效期。
- 其余插件多为 `enabled: true` + 少量业务参数。

## 3. npm 脚本

[package.json](file:///d:/zhao/strapi/package.json)（`name: basic`，`0.1.0`，包管理器 pnpm）：

| 脚本 | 命令 | 用途 |
| --- | --- | --- |
| `develop` | `strapi develop` | 本地开发（热重载 + Admin 重建） |
| `dev` | `strapi develop --watch-admin` | 开发并监听 Admin |
| `build` | `strapi build` | 生产构建（后端编译 + Admin 打包），内存占用高 |
| `start` | `strapi start` | 从 `dist/` 启动生产服务 |
| `strapi` / `console` | `strapi` / `strapi console` | CLI 与 REPL |
| `deploy` | `node scripts/deploy.mjs` | 一键部署（见下） |
| `upgrade` | `strapi upgrade` | 内核升级 |
| `lint` | ESLint | 代码检查 |

另有 Windows 辅助脚本：`scripts/dev.ps1`、`scripts/build-plugins.ps1`、`build-prod.bat`。

## 4. 构建产物结构

`strapi build` 后的根 `dist/`：

```
dist/
├─ build/            # Admin 前端（index.html 必须存在）
├─ config/           # 后端编译后的配置
├─ plugins/          # 插件编译产物（部分插件 dist/ 随 git 提交）
└─ src/              # 主应用后端编译产物（index.js 等）
```

`scripts/deploy.mjs` 的产物校验规则：`dist/src/index.js` 或 `dist/config/server.js` 至少一个存在，且 `dist/build/index.html` 必须存在。

[tsconfig.json](file:///d:/zhao/strapi/tsconfig.json)：`rootDir: "."`、`outDir: "dist"`，排除 `plugins/**/dist`、`build`、`dist`、`src/admin` 等。

## 5. 本地开发

```bash
pnpm install
pnpm develop                 # http://localhost:1337/admin
```

- 首次启动会自动建表；`DATABASE_FORCE_MIGRATION=true` 让 Strapi 在 schema 变更时强制同步。
- 新增插件后需重启（Strapi 不热加载插件目录）。
- 插件内改动：TS 插件在 `develop` 下由 Strapi 即时编译；提交时注意 `plugins/*/dist` 是否随仓库维护（本仓库多数插件的 `dist` 随 git，服务器不做构建）。

## 6. 部署链路（铁律：本地构建）

```mermaid
flowchart TB
  A[本地 pnpm build<br/>NODE_OPTIONS=8G] --> B{校验 dist<br/>src/index.js + build/index.html}
  B -->|缺失| X[中止部署]
  B -->|通过| C[scp dist → 服务器 /tmp/strapi-deploy]
  C --> D[sudo 原子替换 REMOTE_DIR/dist]
  D --> E[safe-restart.sh]
  E --> F[停 vendure + nshop 释放内存]
  F --> G[pm2 delete/start strapi<br/>以 ecosystem.config.cjs]
  G --> H[轮询 :1337 任意 HTTP 响应<br/>最长 300s]
  H --> I[settle 90s<br/>等 zhao-search 全量索引内存峰值回落]
  I --> J[回起 vendure 等健康]
  J --> K[回起 nshop + pm2 save]
```

命令：

```bash
node scripts/deploy.mjs                  # 构建 + 上传 + 重启
SKIP_BUILD=1 node scripts/deploy.mjs     # 仅上传已有 dist + 重启
SKIP_RESTART=1 node scripts/deploy.mjs   # 构建 + 上传，不重启
```

### 为什么不能「服务器构建」/「直接 pm2 restart」

[safe-restart.sh](file:///d:/zhao/strapi/scripts/safe-restart.sh) 文件头记录了实测结论：

- 服务器总内存 1.87G，常驻 `vendure(~400M) + nshop(~150M) + postgres(~400M)`。
- strapi 启动峰值约 460M，若 vendure 运行中启动会顶穿内存被 OOM Killer 杀。
- strapi **每次启动**都会跑 `zhao-search` 全量索引（约 110s），进程被杀后 PM2 重启 → 又跑索引 → crash loop（曾出现 `↺ 6200+`）。
- 因此：停 vendure/nshop → 启 strapi → 端口响应后再 `settle 90s`（等索引内存峰值回落）→ 再回起 vendure → 最后 nshop。
- 健康判据是 `http://127.0.0.1:1337/` **任意 HTTP 响应**（含 404/401），不能用 `/admin`（production 下可能 404）。
- 失败时 vendure/nshop 保持停止，避免再次挤死 strapi；手动恢复：`pm2 start vendure nshop`。

## 7. PM2 配置

[ecosystem.config.cjs](file:///d:/zhao/strapi/ecosystem.config.cjs)：

| 配置 | 值 | 作用 |
| --- | --- | --- |
| `name` / `script` | `strapi` / `npm run start` | 进程名与启动方式 |
| `node_args` | `--max-old-space-size=1280` | 限制堆，避免拖垮整机 |
| `env` | `DATABASE_POOL_MIN=1`、`DATABASE_POOL_MAX=3` | 省数据库连接内存 |
| `max_memory_restart` | `2048M` | 超限重启 |
| `min_uptime` | `150000` | 存活 150s 才算启动成功（覆盖索引耗时） |
| `max_restarts` | `5` | 防 crash loop 无限重启 |
| `exp_backoff` | `10s` | 指数退避重启 |

> 另有历史遗留 [ecosystem.config.js](file:///d:/zhao/strapi/ecosystem.config.js)（`/www/apps/strapi`，500MB 堆），**已不使用**，以 `.cjs` 为准。

## 8. Nginx 与 Docker

| 文件 | 说明 |
| --- | --- |
| [nginx/multi-site.conf](file:///d:/zhao/strapi/nginx/multi-site.conf) | 多站点 server_name → 同一 Strapi 后端，透传站点识别头 |
| [deploy/nginx/www.shenglin.vip.conf](file:///d:/zhao/strapi/deploy/nginx/www.shenglin.vip.conf) | 单站点样例（含反代/静态/缓存头） |
| [Dockerfile](file:///d:/zhao/strapi/Dockerfile) / [docker-compose.yml](file:///d:/zhao/strapi/docker-compose.yml) | 容器化部署（非当前生产主路径，生产以 PM2 为主） |
| [1panel-install.md](file:///d:/zhao/strapi/1panel-install.md) / [database-install.md](file:///d:/zhao/strapi/database-install.md) | 服务器环境安装说明 |

多站点要点：`site-resolver` 依赖 `x-site-id` / `x-site-domain` 或 Host 判断当前站点；Nginx 必须透传这两个头，否则多站点配置会落到默认站点。

## 9. 运维脚本速查

| 脚本 | 用途 |
| --- | --- |
| [scripts/safe-restart.sh](file:///d:/zhao/strapi/scripts/safe-restart.sh) | 错峰重启（部署默认入口） |
| [scripts/healthcheck.sh](file:///d:/zhao/strapi/scripts/healthcheck.sh) | 健康检查 |
| [scripts/install.sh](file:///d:/zhao/strapi/scripts/install.sh) | 服务器安装 |
| [scripts/build-plugins.sh](file:///d:/zhao/strapi/scripts/build-plugins.sh) / `.ps1` | 批量构建插件 |
| [scripts/clear-redis-cache.js](file:///d:/zhao/strapi/scripts/clear-redis-cache.js) | 清理 Redis 缓存 |
| [scripts/init-channel-admin.js](file:///d:/zhao/strapi/scripts/init-channel-admin.js) | 初始化渠道管理员 |
| [scripts/migrate-zhao-roles.js](file:///d:/zhao/strapi/scripts/migrate-zhao-roles.js) | 角色数据迁移 |
| `scripts/accept-*.cjs` | 业务验收脚本（见 [10-development-guide.md](./10-development-guide.md#2-scripts-脚本分类)） |

根目录另有大量历史调试脚本（`deploy*.sh`、`check-*.js`、`debug-*.sh`），仅作考古用途，**不要作为标准流程**。

## 10. 启动自检清单

1. `pnpm build` 成功且 `dist/build/index.html` 存在。
2. `.env` 中数据库、Redis、OSS、Meili 凭据齐全（缺 Redis 时队列相关插件会报错）。
3. postgres 已启动且 `DATABASE_FORCE_MIGRATION=true` 允许自动建表。
4. 首次启动后执行 `scripts/ensure-admin.js` / `init-channel-admin.js` 初始化管理员（如需要）。
5. 访问 `http://<host>:1337/` 有任意 HTTP 响应；业务验证用 `/v1/public/config`。

## 相关内容

- 插件启用配置逐项 → [03-plugin-system.md](./03-plugin-system.md)
- 开发/脚本/坑位 → [10-development-guide.md](./10-development-guide.md)
- 既有部署文档 → [11-appendix.md](./11-appendix.md)
