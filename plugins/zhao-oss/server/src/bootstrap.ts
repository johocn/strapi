import type { Core } from "@strapi/strapi";
import type { PluginConfig } from "./types";
import * as fs from "fs/promises";
import { createReadStream } from "fs";
import * as path from "path";

function extractMediaFiles(obj: any, collected: Array<{ id: number; url: string }> = []): Array<{ id: number; url: string }> {
  if (!obj || typeof obj !== "object") return collected;
  if (Array.isArray(obj)) {
    for (const item of obj) {
      extractMediaFiles(item, collected);
    }
    return collected;
  }
  if (obj.id && typeof obj.id === "number" && typeof obj.url === "string" && obj.provider !== undefined) {
    collected.push({ id: obj.id, url: obj.url });
  }
  for (const value of Object.values(obj)) {
    if (value && typeof value === "object") {
      extractMediaFiles(value, collected);
    }
  }
  return collected;
}

function replaceUrls(obj: any, urlMap: Map<number, string>): void {
  if (!obj || typeof obj !== "object") return;
  if (Array.isArray(obj)) {
    for (const item of obj) {
      replaceUrls(item, urlMap);
    }
    return;
  }
  if (obj.id && typeof obj.id === "number" && typeof obj.url === "string" && obj.provider !== undefined) {
    const resolved = urlMap.get(obj.id);
    if (resolved && resolved !== obj.url) {
      obj.url = resolved;
    }
    return;
  }
  for (const value of Object.values(obj)) {
    if (value && typeof value === "object") {
      replaceUrls(value, urlMap);
    }
  }
}

const bootstrap = async ({ strapi }: { strapi: Core.Strapi }) => {
  const logger = strapi.plugin("zhao-common")?.service("logger") || strapi.log;
  const isTest = process.env.NODE_ENV === "test";

  if (!isTest) logger.info("[zhao-oss] Initializing OSS backup plugin...");

  const pluginConfig = strapi.config.get("plugin::zhao-oss") as PluginConfig | undefined;
  if (!pluginConfig?.enabled) {
    if (!isTest) logger.info("[zhao-oss] Plugin is disabled, skipping initialization");
    return;
  }

  const registry = strapi.plugin("zhao-oss").service("provider-registry");
  await registry.reloadProviders(pluginConfig);

  const activeProviders = registry.getActiveProviders();
  if (activeProviders.length === 0 && !isTest) {
    logger.warn("[zhao-oss] No OSS providers configured. Plugin will run in monitoring mode only.");
  }

  const isHealthy = await registry.isPrimaryHealthy();
  if (!isHealthy && activeProviders.length > 0 && !isTest) {
    logger.warn("[zhao-oss] Primary OSS provider is not healthy. Falling back to local storage mode.");
    if (!pluginConfig.fallbackToLocal) {
      logger.warn("[zhao-oss] Fallback to local is disabled. Uploads may fail.");
    }
  }

  // 一次性 URL 迁移：旧记录 url 形如 /covers/xxx.png → /static/covers/xxx.png
  // 幂等：用 !url.startsWith("/static") 判断，已迁移的记录不会被重复处理
  try {
    const FILE_UID = "plugin::upload.file";
    const staleFiles = await strapi.db.query(FILE_UID).findMany({
      where: { provider: "zhao-oss-local" },
    });
    let migrated = 0;
    for (const f of staleFiles) {
      const updateData: any = {};
      // url 字段
      if (f.url && !f.url.startsWith("http") && !f.url.startsWith("/static")) {
        updateData.url = `/static${f.url}`;
      }
      // provider_metadata.localUrl 字段
      const meta = f.provider_metadata;
      if (meta?.localUrl && !meta.localUrl.startsWith("http") && !meta.localUrl.startsWith("/static")) {
        updateData.provider_metadata = { ...meta, localUrl: `/static${meta.localUrl}` };
      }
      if (Object.keys(updateData).length === 0) continue;
      await strapi.documents(FILE_UID).update({
        documentId: f.documentId,
        data: updateData,
      });
      migrated++;
      logger.info(`[zhao-oss] Migrated file ${f.id}: url=${updateData.url || f.url}`);
    }
    if (migrated > 0) {
      logger.info(`[zhao-oss] URL migration completed: ${migrated} files migrated`);
    }
  } catch (e) {
    logger.warn(`[zhao-oss] URL migration failed: ${(e as Error).message}`);
  }

  const FOLDER_UID = "plugin::upload.folder";

  const DEFAULT_FOLDERS = [
    { name: "general", parent: null },
    { name: "avatars", parent: null },
    { name: "course", parent: null },
    { name: "covers", parent: "course" },
    { name: "thumbnails", parent: "course" },
    { name: "images", parent: "course" },
    { name: "videos", parent: "course" },
    { name: "audios", parent: "course" },
    { name: "attachments", parent: "course" },
    { name: "lessons", parent: "course" },
  ];

  try {
    const existingFolders = await strapi.db.query(FOLDER_UID).findMany({});
    const folderMap = new Map<string, any>();
    for (const f of existingFolders) {
      folderMap.set(f.name, f);
    }

    for (const def of DEFAULT_FOLDERS) {
      if (folderMap.has(def.name)) continue;

      let parentId: number | null = null;
      let parentPath = "/";

      if (def.parent) {
        const parentFolder = folderMap.get(def.parent);
        if (!parentFolder) continue;
        parentId = parentFolder.id;
        parentPath = parentFolder.path;
      }

      const pathIdResult = (await strapi.db.queryBuilder(FOLDER_UID).max("pathId").first().execute()) as { max?: number } | null;
      const pathId = (pathIdResult?.max || 0) + 1;
      const newPath = parentPath === "/" ? `/${pathId}` : `${parentPath}/${pathId}`;

      const created = await strapi.db.query(FOLDER_UID).create({
        data: {
          name: def.name,
          pathId,
          path: newPath,
          parent: parentId,
        },
      });
      folderMap.set(def.name, created);
      if (!isTest) logger.info(`[zhao-oss] Created default folder: ${def.name} (path=${newPath})`);
    }
  } catch (err) {
    logger.warn("[zhao-oss] Default folders initialization failed", { error: (err as Error).message });
  }

  // 3. 订阅 upload file 生命周期事件（仅写操作）
  strapi.db?.lifecycles.subscribe({
    models: ["plugin::upload.file"],

    async afterCreate(event: any) {
      const { result } = event;
      if (!result || !result.id) return;

      const enableSync = strapi.config.get("plugin::zhao-oss.enabled") !== false;
      if (!enableSync) return;

      try {
        const syncService = strapi.plugin("zhao-oss").service("sync-service");
        setImmediate(async () => {
          try {
            await syncService.backupFile(result.id);
          } catch (err) {
            logger.error("[zhao-oss] Async backup failed", {
              fileId: result.id,
              error: (err as Error).message,
            });
          }
        });
      } catch (err) {
        logger.error("[zhao-oss] Failed to trigger backup", {
          fileId: result.id,
          error: (err as Error).message,
        });
      }
    },

    async beforeDelete(event: any) {
      const { where } = event;
      if (!where?.id) return;

      const syncDelete = strapi.config.get("plugin::zhao-oss.syncDelete") !== false;
      if (!syncDelete) return;

      try {
        const records = await strapi.db.query("plugin::zhao-oss.sync-record").findMany({
          where: { fileId: where.id },
        });

        for (const record of records) {
          if (record.status === "success" && record.remoteUrl) {
            const syncService = strapi.plugin("zhao-oss").service("sync-service");
            await syncService.deleteRemote(record.id);
          }
        }
      } catch (err) {
        logger.warn("[zhao-oss] Failed to clean up remote file on delete", {
          fileId: where.id,
          error: (err as Error).message,
        });
      }
    },
  });

  // 监听 site-config 创建 → 自动创建站点默认媒体文件夹
  strapi.db?.lifecycles.subscribe({
    models: ["plugin::zhao-common.site-config"],
    async afterCreate(event: any) {
      const siteId = event.result?.id;
      if (!siteId) return;
      try {
        await strapi.plugin("zhao-oss").service("media-service").ensureSiteDefaultFolders(siteId);
        if (!isTest) logger.info(`[zhao-oss] Created default folders for site ${siteId}`);
      } catch (err) {
        logger.error(`[zhao-oss] Failed to create default folders for site ${siteId}:`, { error: (err as Error).message });
      }
    },
  });

  if (!isTest) logger.info("[zhao-oss] Upload lifecycle hooks registered successfully");

  // 媒体签名密钥缺失时启动即报 error（不阻断启动），运行时签发/校验一律拒绝
  if (!isTest) {
    const signSecret = String(process.env.ZHAO_MEDIA_SIGN_SECRET || "").trim();
    if (signSecret.length < 32) {
      logger.error(
        "[zhao-oss] ZHAO_MEDIA_SIGN_SECRET 未配置或长度不足 32：媒体播放签名已禁用（签发/校验均拒绝）"
      );
    }
  }

  // 3.4 注册静态文件中间件（处理 /static/* 请求，映射到 public 目录）
  // 本地开发环境无 nginx，由 Strapi 直接服务 /static/* 路径下的静态文件
  const PROTECTED_STATIC_EXT =
    /\.(mp4|m3u8|ts|webm|mov|mkv|mp3|m4a|aac|wav|flac|ogg|pdf)$/i;
  strapi.server.use(async (ctx: any, next: any) => {
    if ((ctx.method === "GET" || ctx.method === "HEAD") && ctx.path.startsWith("/static/")) {
      // 受保护媒体（视频/音频/PDF）禁止直接命中，必须走 /media/stream 验签
      if (PROTECTED_STATIC_EXT.test(ctx.path)) {
        ctx.status = 403;
        ctx.body = {
          code: "MEDIA_FORBIDDEN",
          message: "受保护媒体请通过签名播放接口访问",
        };
        return;
      }
      const publicDir = strapi.dirs.static.public;
      const relativePath = decodeURIComponent(ctx.path.slice("/static".length));
      const filePath = path.resolve(publicDir, "." + relativePath);
      // 安全检查：防止路径遍历
      if (filePath.startsWith(publicDir)) {
        try {
          const stats = await fs.stat(filePath);
          if (stats.isFile()) {
            const fileSize = stats.size;
            ctx.type = path.extname(filePath);
            ctx.set("Accept-Ranges", "bytes");

            // 支持 Range 请求（视频播放必需）
            const rangeHeader = ctx.headers.range;
            if (rangeHeader) {
              const match = /bytes=(\d+)-(\d*)/.exec(rangeHeader);
              if (match) {
                const start = parseInt(match[1], 10);
                const end = match[2] ? parseInt(match[2], 10) : fileSize - 1;
                if (start >= 0 && end < fileSize && start <= end) {
                  ctx.status = 206;
                  ctx.set("Content-Range", `bytes ${start}-${end}/${fileSize}`);
                  ctx.set("Content-Length", String(end - start + 1));
                  if (ctx.method !== "HEAD") {
                    ctx.body = createReadStream(filePath, { start, end });
                  }
                  return;
                }
              }
            }

            // 完整文件响应
            ctx.set("Content-Length", String(fileSize));
            if (ctx.method !== "HEAD") {
              ctx.body = await fs.readFile(filePath);
            }
            return;
          }
        } catch (err) {
          // 文件不存在，继续执行后续中间件
        }
      }
    }
    await next();
  });

  if (!isTest) logger.info("[zhao-oss] Static file middleware registered (/static/* → public/*)");

  // 3.5 注册 URL 重写中间件（Koa middleware，拦截响应替换媒体 URL）
  strapi.server.use(async (ctx: any, next: any) => {
    await next();

    const enableUrlRewrite = strapi.config.get("plugin::zhao-oss.enableUrlRewrite") !== false;
    if (!enableUrlRewrite) return;

    if (!ctx.body || typeof ctx.body !== "object") return;
    if (ctx.path.startsWith("/admin")) return;

    try {
      const mediaFiles = extractMediaFiles(ctx.body);
      if (mediaFiles.length === 0) return;

      const urlResolver = strapi.plugin("zhao-oss").service("url-resolver");
      const urlMap = await urlResolver.resolveUrls(mediaFiles);

      replaceUrls(ctx.body, urlMap);
    } catch (err) {
      logger.debug("[zhao-oss] URL rewrite middleware failed", {
        path: ctx.path,
        error: (err as Error).message,
      });
    }
  });

  if (!isTest) logger.info("[zhao-oss] URL rewrite middleware registered");

  // 4. 启动定时健康检查
  const healthCheckInterval = pluginConfig.healthCheckIntervalMs || 60000;
  let healthOk = isHealthy;

  const healthInterval = setInterval(async () => {
    try {
      const currentHealth = await registry.isPrimaryHealthy();
      if (currentHealth !== healthOk) {
        healthOk = currentHealth;
        if (currentHealth) {
          logger.info("[zhao-oss] OSS provider recovered and is healthy again");
        } else {
          logger.warn("[zhao-oss] OSS provider is unhealthy, switching to fallback mode");
        }
      }
    } catch {
      // 静默失败
    }
  }, healthCheckInterval);

  // 5. 清理钩子
  strapi.plugin("zhao-oss").destroy = async () => {
    clearInterval(healthInterval);
  };

  if (!isTest) logger.info("[zhao-oss] Plugin initialized successfully", {
    providers: activeProviders,
    healthy: isHealthy,
    fallbackEnabled: pluginConfig.fallbackToLocal,
    urlRewriteEnabled: pluginConfig.enableUrlRewrite !== false,
  });
};

export default bootstrap;