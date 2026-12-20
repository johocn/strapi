# Strapi 多租户内容与营销中台 · Code Wiki

> 本 Wiki 面向接手/维护 `d:\zhao\strapi` 仓库的开发者，系统说明**架构、模块职责、关键类与函数、依赖关系、运行与部署方式**。
> 内容基于当前仓库源码（Strapi 5.47.0）静态分析整理，所有文件引用均可点击跳转。

## 项目定位

一套以 **Strapi 5 为内核**的「多租户 / 多渠道 / 多站点」业务中台。主应用只保留全局配置与少量 core API，**绝大部分业务能力以 19 个本地插件 `plugins/zhao-*` 的形式实现**，覆盖：

- 统一认证与权限（JWT、角色权限树、渠道数据域、租户切换、SSO）
- 渠道三级体系与邀请码裂变、站点配置与模板
- 课程/考试/积分/活动运营、优惠券聚合、埋点归因、物流报价与轨迹
- 官网内容营销（SEO / AEO / GEO / 知识图谱 / 线索）
- 内容采集发布 RPA、理财产品数据、MeiliSearch 检索
- 对象存储与媒体访问控制

此外仓库内含独立前端子项目 `web-games`（Vue3 + vite-ssg 的多语言 Geo 宣传站）。

## 技术栈

| 层 | 技术 |
| --- | --- |
| 内核 | Strapi 5.47.0（`@strapi/strapi`）、Koa、Content-Type `schema.json` |
| 语言 | TypeScript（主应用与多数插件）、少量 JS 插件（zhao-geo / zhao-tour） |
| 数据库 | 默认 SQLite；生产 PostgreSQL（`pg`），可切 MySQL |
| 缓存/队列 | Redis（`ioredis`）、Bull / BullMQ（`bull`、`bullmq`） |
| 搜索 | MeiliSearch（`zhao-search`） |
| 存储 | 阿里云 OSS（`ali-oss`，`zhao-oss`） |
| 浏览器自动化 | Playwright（采集 / RPA / 截图） |
| 其它 | `xlsx`（题库导入导出）、`expr-eval`（报价公式）、`cheerio`、`ua-parser-js`、`jsonwebtoken`、`echarts`（Admin 图表）、`antd` |
| 前端子项目 | Vue 3 + Vite + vite-ssg + vue-i18n + Pinia + Tailwind + Leaflet |
| 进程管理 | PM2（`ecosystem.config.cjs`） |

## 文档导航

| 篇章 | 文件 | 适合谁 |
| --- | --- | --- |
| 总览 | [README.md](./README.md) | 所有人 |
| 整体架构 | [01-architecture.md](./01-architecture.md) | 新人、架构评审 |
| 运行与部署 | [02-runtime-and-deploy.md](./02-runtime-and-deploy.md) | 运维、后端 |
| 插件体系与依赖 | [03-plugin-system.md](./03-plugin-system.md) | 后端、跨模块开发 |
| 插件分册 · 基础域 | [04-plugins-foundation.md](./04-plugins-foundation.md) | 后端 |
| 插件分册 · 内容域 | [05-plugins-content.md](./05-plugins-content.md) | 业务后端 |
| 插件分册 · 增长域 | [06-plugins-growth.md](./06-plugins-growth.md) | 业务后端 |
| 插件分册 · 数据域 | [07-plugins-data.md](./07-plugins-data.md) | 数据/后端 |
| 数据模型 | [08-data-model.md](./08-data-model.md) | 后端、前端对接 |
| API 索引 | [09-api-reference.md](./09-api-reference.md) | 前端、第三方对接 |
| 开发指南 | [10-development-guide.md](./10-development-guide.md) | 开发者 |
| 附录 | [11-appendix.md](./11-appendix.md) | 所有人 |

## 快速上手（本地）

```bash
# 依赖（仓库约定使用 pnpm）
pnpm install

# 开发（watch + 自动重建 admin）
pnpm develop            # 等价 npx strapi develop
# 或 Windows 脚本
powershell -File scripts/dev.ps1

# 生产构建（本地，产物在根 dist/）
pnpm build              # npx strapi build

# 启动（读取根 dist/）
pnpm start              # npx strapi start
```

默认入口：`http://localhost:1337`，Admin 面板 `/admin`，业务 API 统一前缀 `/v1`（例外见 [09-api-reference.md](./09-api-reference.md)）。

## 目录速览

```
d:\zhao\strapi
├─ config/                 # 全局配置：server / database / admin / middlewares / api / cron / plugins
├─ src/
│  ├─ index.ts             # register / bootstrap（基本为空）
│  ├─ admin/               # Admin 扩展与 vite polyfill
│  ├─ api/                 # 少量 core API（如 jianghu-event-copy）
│  └─ extensions/          # users-permissions 扩展（User 增加 zhaoRoles）
├─ plugins/                # 19 个本地插件 zhao-*
├─ public/                 # 静态资源、上传目录
├─ scripts/                # 部署、验收(accept-*)、迁移、运维、种子数据
├─ tests/e2e/              # 诊断/回归脚本
├─ deploy/ nginx/          # Nginx 站点配置样例
├─ web-games/              # 独立 Vue3 多语言宣传站
├─ docs/                   # 既有业务文档（本 Wiki 位于 docs/code-wiki/）
├─ Dockerfile / docker-compose.yml / ecosystem.config.cjs
└─ dist/                   # 本地构建产物（不入库）
```

## 三条最重要的约定

1. **构建只在本地做**：服务器内存 2G，`strapi build` 会 OOM。部署流程固定为「本地构建 → 上传 `dist/` → 服务器错峰重启」，见 [02-runtime-and-deploy.md](./02-runtime-and-deploy.md)。
2. **业务能力优先做成插件**：插件通过 `strapi.plugin("zhao-x").service("y")` 互相调用；跨插件的数据关联通过 Content-Type UID 建立 relation，详见 [03-plugin-system.md](./03-plugin-system.md)。
3. **多租户三重上下文**：`channel`（渠道树）→ `site`（站点）→ `tenant`（租户），由 `zhao-common` 的 `site-resolver` / `tenant-context-resolver` 中间件注入，配置按五级回退合并，详见 [01-architecture.md](./01-architecture.md#多租户与多站点模型)。
