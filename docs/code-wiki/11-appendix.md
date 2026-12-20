# 11 · 附录

> 本篇要点：既有文档索引、术语表、关键文件速查、仓库历史遗留物说明，以及本 Wiki 的维护约定。

## 1. 既有文档索引（docs/）

本 Wiki 不替代既有业务文档，而是提供**代码视角的全局索引**。阅读顺序建议：本 Wiki → 对应业务文档。

### 目录

| 目录 | 内容 |
| --- | --- |
| `docs/deployment/` | 部署相关补充说明 |
| `docs/domains/` | 域名与多站点配置 |
| `docs/manual/` | 操作手册：`admin/`、`user-guide/`、`odoo/`、`shao-catalog/` |
| `docs/operations/` | 运维记录与流程 |
| `docs/plans/` | 阶段性方案 |
| `docs/specs/` | 需求/技术规格 |
| `docs/superpowers/` | 方案沉淀（设计稿/评审） |
| `docs/wealth-score-model-guide/` | 理财评分模型（改评分逻辑前必读） |

### 单篇

| 文档 | 主题 |
| --- | --- |
| [2026-06-21-multi-tenant-template-design.md](file:///d:/zhao/strapi/docs/2026-06-21-multi-tenant-template-design.md) | 多租户 + 站点模板设计 |
| [2026-06-21-wechat-login-design.md](file:///d:/zhao/strapi/docs/2026-06-21-wechat-login-design.md) | 微信登录设计 |
| [2026-07-07-zhao-website-user-guide.md](file:///d:/zhao/strapi/docs/2026-07-07-zhao-website-user-guide.md) | 官网后台使用手册 |
| [strapi-admin-plugin-guide.md](file:///d:/zhao/strapi/docs/strapi-admin-plugin-guide.md) | Admin 插件开发指南 |
| [zhao-auth-channel-permission-guide.md](file:///d:/zhao/strapi/docs/zhao-auth-channel-permission-guide.md) | 认证与渠道权限落地 |
| [zhao-oss-api.md](file:///d:/zhao/strapi/docs/zhao-oss-api.md) / [zhao-oss-test-doc.md](file:///d:/zhao/strapi/docs/zhao-oss-test-doc.md) | 媒体 API 与测试 |
| [zhao-plugin-todo.md](file:///d:/zhao/strapi/docs/zhao-plugin-todo.md) | 插件待办与规划 |
| [admin-manual.md](file:///d:/zhao/strapi/docs/admin-manual.md) | 管理端操作 |
| [GEO文章写作手册.md](file:///d:/zhao/strapi/docs/GEO文章写作手册.md) / [GEO文章发布全流程手册.md](file:///d:/zhao/strapi/docs/GEO文章发布全流程手册.md) | GEO 内容生产规范 |
| [activity-ai-import-contract.md](file:///d:/zhao/strapi/docs/activity-ai-import-contract.md) | 活动 AI 导入契约 |
| [sso-邀请码闭环与用户对齐-20260904.md](file:///d:/zhao/strapi/docs/sso-邀请码闭环与用户对齐-20260904.md) / [sso-登录回传邀请码与来源页回跳-20260905.md](file:///d:/zhao/strapi/docs/sso-登录回传邀请码与来源页回跳-20260905.md) / [sso-序列失步自愈-20260913.md](file:///d:/zhao/strapi/docs/sso-序列失步自愈-20260913.md) | SSO 裂变与自愈 |
| [2026-08-30-数据清理与账号对齐操作报告.md](file:///d:/zhao/strapi/docs/2026-08-30-数据清理与账号对齐操作报告.md) | 数据治理实例 |
| [跨服务器配置.md](file:///d:/zhao/strapi/docs/跨服务器配置.md) | 跨机部署 |
| [INSTALL.md](file:///d:/zhao/strapi/docs/INSTALL.md) / [1panel-install.md](file:///d:/zhao/strapi/1panel-install.md) / [database-install.md](file:///d:/zhao/strapi/database-install.md) | 环境安装 |
| [官网使用手册.html](file:///d:/zhao/strapi/docs/官网使用手册.html) | 官网运营手册（HTML） |

## 2. 术语表

| 术语 | 含义 |
| --- | --- |
| **channel（渠道）** | 业务归属单元，三级树（`channelTier`）；带物化路径 `path`/`depth` |
| **tier** | 渠道层级（tier1 总渠道 / tier2 区域 / tier3 末端） |
| **site（站点）** | 对外展示站点，绑定域名与多个渠道，聚合全部站点内容 |
| **tenant（租户）** | 更上层的隔离维度，用户可多租户并可切换 |
| **channelScope** | 业务表的渠道可见范围（all / specific / none） |
| **documentId** | Strapi 5 对外主键（区别于自增 `id`） |
| **policy** | 路由级鉴权函数，写作 `plugin::zhao-x.<name>` |
| **软删除** | 写 `deletedAt` 而非物理删除，统一由 zhao-common 处理 |
| **临时授权** | `user-course-auth`，按活动/课时授予限时看课权限 |
| **积分核销** | 兑换后用凭证（二维码/码）到店核销，落 `verification` 日志 |
| **活动账本** | `activity-ledger`，活动维度的积分/费用流水 |
| **归因** | 把订单转化归到某次点击/来源，`zhao-track` 负责 |
| **报价引擎** | 动态表单 + 价格规则 + 表达式计算，输出物流/服务报价 |
| **净值 / 万份收益** | 理财产品每日单位净值 / 货币基金收益指标 |
| **最大回撤 / 夏普** | 风险指标，存 `wealth-risk-metric` |
| **第一真值** | 同一事实的唯一定义与来源，防 AI 引用口径冲突 |
| **GEO / AEO / SEO** | 地域化内容 / AI 引擎优化 / 搜索引擎优化 |
| **SOP** | 标准作业流程，`sop-rule` + `manual-sop-todo` + `sso-follow-up` |
| **裂变** | 邀请码 + 关系链 + 奖励（`invite-*` / `referral-*`） |
| **授权码模式** | OAuth2 authorization code，SSO 应用接入方式 |
| **JS-SDK 签名** | 微信分享/支付所需的 `signature`，需缓存 ticket |
| **RPA** | Playwright 驱动的界面自动化（发布/采集） |
| **AB 实验** | `ab-experiment` + `ab-variant`，track 分流 |

## 3. 关键文件速查

| 目标 | 文件 |
| --- | --- |
| 插件开关与参数 | [config/plugins.ts](file:///d:/zhao/strapi/config/plugins.ts) |
| 数据库 | [config/database.ts](file:///d:/zhao/strapi/config/database.ts) |
| 中间件与 CORS | [config/middlewares.ts](file:///d:/zhao/strapi/config/middlewares.ts) |
| REST 限额 | [config/api.ts](file:///d:/zhao/strapi/config/api.ts) |
| 全局 Cron | [config/cron.ts](file:///d:/zhao/strapi/config/cron.ts) |
| 启动钩子 | [src/index.ts](file:///d:/zhao/strapi/src/index.ts) |
| Admin 构建 polyfill | [src/admin/vite.config.ts](file:///d:/zhao/strapi/src/admin/vite.config.ts) |
| User 扩展 | [src/extensions/users-permissions/content-types/user/schema.json](file:///d:/zhao/strapi/src/extensions/users-permissions/content-types/user/schema.json) |
| 部署脚本 | [scripts/deploy.mjs](file:///d:/zhao/strapi/scripts/deploy.mjs) |
| 错峰重启 | [scripts/safe-restart.sh](file:///d:/zhao/strapi/scripts/safe-restart.sh) |
| PM2 | [ecosystem.config.cjs](file:///d:/zhao/strapi/ecosystem.config.cjs) |
| 环境变量模板 | [.env.example](file:///d:/zhao/strapi/.env.example) |
| Nginx 多站点 | [nginx/multi-site.conf](file:///d:/zhao/strapi/nginx/multi-site.conf) |
| 容器 | [Dockerfile](file:///d:/zhao/strapi/Dockerfile) / [docker-compose.yml](file:///d:/zhao/strapi/docker-compose.yml) |
| 前端子项目 | [web-games/package.json](file:///d:/zhao/strapi/web-games/package.json) |

## 4. 仓库历史遗留物

根目录存在大量一次性调试脚本与日志（`deploy2.sh`…`deploy6.sh`、`debug-*.sh`、`check-*.js`、`fix-*.js`、`log.txt`、`strapi-restart.log` 等）。

- **不要作为标准流程参考**；标准流程仅 `scripts/deploy.mjs` + `scripts/safe-restart.sh`。
- [ecosystem.config.js](file:///d:/zhao/strapi/ecosystem.config.js) 为旧版（500MB、`/www/apps/strapi`），已被 `.cjs` 取代。
- `dist/`、`.strapi/`、`.pm2-logs/`、`.tmp/` 为运行产物，不入库。
- `plugins/*/dist` 多数随 git 提交（服务器不构建），提交插件改动时需一并提交产物（以仓库现有惯例为准）。

## 5. 本 Wiki 的维护约定

1. 新增插件：更新 [03-plugin-system.md](./03-plugin-system.md)（一览表 + 依赖矩阵）并在 [08-data-model.md](./08-data-model.md) 增加表清单，必要时在 [09-api-reference.md](./09-api-reference.md) 增补端点。
2. 新增配置项：更新 [02-runtime-and-deploy.md](./02-runtime-and-deploy.md)。
3. 调整部署流程：必须同步更新 [02](./02-runtime-and-deploy.md) 的部署链路图与 `safe-restart.sh` 说明。
4. 文档中的「待确认」标注表示静态分析无法确定，需运行期验证后回填。
5. 每篇保持「本篇要点 → 正文 → 相关内容」结构，跨篇使用相对链接。

## 6. 已知待确认项

| 项 | 说明 |
| --- | --- |
| 部分插件的 cron 周期 | 主应用只汇总三个插件的 cron；插件内部 cron 具体表达式未逐一核对 |
| zhao-logistics 与其它插件的服务依赖 | 未发现 `strapi.plugin("zhao-x")` 强引用，但可能存在 UID 关联 |
| Docker 路径是否仍在用 | 生产以 PM2 为主，容器方案是否仍维护需确认 |

> 已确认并移出待确认项：**zhao-point ↔ zhao-course 依赖方向**。`zhao-course → zhao-point` 为运行时 service 调用（发放积分）；`zhao-point → zhao-course` 为数据级/源码级耦合（直接读写 `user-course-auth`、activity schema relation 引用 `course-lesson`、import `zhao-course/.../role-gate`），不存在 service 调用。详见 [03-plugin-system.md](./03-plugin-system.md#4-跨插件依赖矩阵) 与 [05-plugins-content.md](./05-plugins-content.md#与-zhao-course-的依赖方向已核实)。

## 相关内容

- 返回导航 → [README.md](./README.md)
- 架构总览 → [01-architecture.md](./01-architecture.md)
