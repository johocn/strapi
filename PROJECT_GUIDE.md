# 项目文档入口

本仓库属于 `d:\zhao` mono 工作区，完整开发文档在：

- 文档总览：`../docs/README.md`
- Strapi 项目入口：`../docs/projects/strapi/README.md`
- 后端开发：`../docs/projects/strapi/02-backend.md`
- 业务域：`../docs/projects/strapi/03-backend-domains.md`
- 开发检查清单：`../docs/projects/strapi/08-dev-checklist.md`
- 架构地图：`../docs/project-architecture.md`
- 仓库内深度资料：`docs/code-wiki/README.md`

常用命令：

```powershell
cd d:\zhao\strapi
pnpm install
pnpm develop        # http://localhost:1337/admin
pnpm build          # 本地构建，服务器不构建
pnpm start
```

注意：

- 业务写在 `plugins/zhao-*`，不要写进 `src/api/`。
- 服务器 2G 内存，禁止在服务器构建或直接 `pm2 restart`，走 `scripts/safe-restart.sh`。
- Vendure 电商项目（`vendure` / `vshop`）与 Strapi 内容平台是两套独立系统，排障时先确认接口与域名归属。
