"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
Object.defineProperties(exports, { __esModule: { value: true }, [Symbol.toStringTag]: { value: "Module" } });
const bullmq = require("bullmq");
const Redis = require("ioredis");
const crypto = require("crypto");
const os = require("os");
const fs = require("fs");
const path = require("path");
const _interopDefault = (e) => e && e.__esModule ? e : { default: e };
function _interopNamespace(e) {
  if (e && e.__esModule) return e;
  const n = Object.create(null, { [Symbol.toStringTag]: { value: "Module" } });
  if (e) {
    for (const k in e) {
      if (k !== "default") {
        const d = Object.getOwnPropertyDescriptor(e, k);
        Object.defineProperty(n, k, d.get ? d : {
          enumerable: true,
          get: () => e[k]
        });
      }
    }
  }
  n.default = e;
  return Object.freeze(n);
}
const Redis__default = /* @__PURE__ */ _interopDefault(Redis);
const crypto__namespace = /* @__PURE__ */ _interopNamespace(crypto);
const os__namespace = /* @__PURE__ */ _interopNamespace(os);
const fs__namespace = /* @__PURE__ */ _interopNamespace(fs);
const path__namespace = /* @__PURE__ */ _interopNamespace(path);
const actions = [
  // === 基础 CRUD ===
  { section: "plugins", displayName: "Read", uid: "read", pluginName: "zhao-studio" },
  { section: "plugins", displayName: "Create", uid: "create", pluginName: "zhao-studio" },
  { section: "plugins", displayName: "Update", uid: "update", pluginName: "zhao-studio" },
  { section: "plugins", displayName: "Delete", uid: "delete", pluginName: "zhao-studio" },
  // === 采集模块 ===
  { section: "plugins", displayName: "Collect Source Manage", uid: "collect-source.manage", pluginName: "zhao-studio" },
  { section: "plugins", displayName: "Collect Task Manage", uid: "collect-task.manage", pluginName: "zhao-studio" },
  // === 发布模块 ===
  { section: "plugins", displayName: "Publish Platform Manage", uid: "publish-platform.manage", pluginName: "zhao-studio" },
  { section: "plugins", displayName: "Publish Account Manage", uid: "publish-account.manage", pluginName: "zhao-studio" },
  { section: "plugins", displayName: "Publish Video Manage", uid: "publish-video.manage", pluginName: "zhao-studio" },
  { section: "plugins", displayName: "Publish Gallery Manage", uid: "publish-gallery.manage", pluginName: "zhao-studio" },
  { section: "plugins", displayName: "Publish Record Manage", uid: "publish-record.manage", pluginName: "zhao-studio" },
  { section: "plugins", displayName: "Publish Action", uid: "publish.publish", pluginName: "zhao-studio" },
  // === 文章草稿 ===
  { section: "plugins", displayName: "Article Draft Manage", uid: "article-draft.manage", pluginName: "zhao-studio" },
  // === 知识库 ===
  { section: "plugins", displayName: "Knowledge Index Manage", uid: "knowledge-index.manage", pluginName: "zhao-studio" },
  // === 统计 ===
  { section: "plugins", displayName: "Stat Summary View", uid: "stat-summary.view", pluginName: "zhao-studio" },
  { section: "plugins", displayName: "Browser Log View", uid: "browser-log.view", pluginName: "zhao-studio" },
  // === AI ===
  { section: "plugins", displayName: "AI Manage", uid: "ai.manage", pluginName: "zhao-studio" },
  // === 广告 ===
  { section: "plugins", displayName: "Ad Zone Manage", uid: "ad-zone.manage", pluginName: "zhao-studio" },
  { section: "plugins", displayName: "Ad Content Manage", uid: "ad-content.manage", pluginName: "zhao-studio" },
  { section: "plugins", displayName: "Ad Slot Manage", uid: "ad-slot.manage", pluginName: "zhao-studio" },
  // === 海报 ===
  { section: "plugins", displayName: "Poster Template Manage", uid: "poster-template.manage", pluginName: "zhao-studio" },
  { section: "plugins", displayName: "Poster Element Manage", uid: "poster-element.manage", pluginName: "zhao-studio" },
  // === 同步事件 ===
  { section: "plugins", displayName: "Sync Event Manage", uid: "sync-event.manage", pluginName: "zhao-studio" },
  { section: "plugins", displayName: "Sync Event Resolve", uid: "sync-event.resolve", pluginName: "zhao-studio" },
  // === 推广渠道 ===
  { section: "plugins", displayName: "Promo Channel Manage", uid: "promo-channel.manage", pluginName: "zhao-studio" },
  { section: "plugins", displayName: "Promo Campaign Manage", uid: "promo-campaign.manage", pluginName: "zhao-studio" },
  // === A/B 测试 ===
  { section: "plugins", displayName: "AB Experiment Manage", uid: "ab-experiment.manage", pluginName: "zhao-studio" },
  { section: "plugins", displayName: "AB Experiment Start", uid: "ab-experiment.start", pluginName: "zhao-studio" },
  { section: "plugins", displayName: "AB Experiment Stop", uid: "ab-experiment.stop", pluginName: "zhao-studio" },
  // === 渠道报表 ===
  { section: "plugins", displayName: "Channel Report View", uid: "channel-report.view", pluginName: "zhao-studio" }
];
const permissions = { actions };
const register = ({ strapi: strapi2 }) => {
  strapi2.admin.services.permission.actionProvider.registerMany(
    permissions.actions
  );
  try {
    strapi2.plugin("zhao-common").service("i18n").setMessages({
      STUDIO_PROMO_CHANNEL_NOT_FOUND: "推广渠道不存在",
      STUDIO_PROMO_CHANNEL_CODE_DUPLICATE: "渠道 code 重复",
      STUDIO_PROMO_CAMPAIGN_NOT_FOUND: "营销活动不存在",
      STUDIO_PROMO_CAMPAIGN_CODE_DUPLICATE: "活动 code 重复",
      STUDIO_PROMO_CAMPAIGN_CHANNEL_REQUIRED: "活动必须关联渠道",
      STUDIO_PROMO_EXPERIMENT_NOT_FOUND: "A/B 实验不存在",
      STUDIO_PROMO_EXPERIMENT_NO_VARIANTS: "实验无变体",
      STUDIO_PROMO_EXPERIMENT_NOT_RUNNING: "实验未运行",
      STUDIO_PROMO_VARIANT_NOT_FOUND: "变体不存在",
      STUDIO_PROMO_VARIANT_NO_CONTENT: "变体未关联文章或优惠券",
      STUDIO_PROMO_PLATFORM_CONFIG_DUPLICATE: "渠道+平台配置重复",
      STUDIO_AD_ZONE_NOT_FOUND: "广告区域不存在",
      STUDIO_AD_ZONE_CODE_DUPLICATE: "广告区域 code 重复",
      STUDIO_AD_CONTENT_NOT_FOUND: "广告内容不存在",
      STUDIO_POSTER_TEMPLATE_NOT_FOUND: "海报模板不存在",
      STUDIO_POSTER_TEMPLATE_CODE_DUPLICATE: "海报模板 code 重复",
      STUDIO_POSTER_MISSING_REQUIRED_VAR: "缺少必传变量"
    });
  } catch {
  }
};
function getRedisConnection() {
  return {
    host: process.env.REDIS_HOST || "localhost",
    port: parseInt(process.env.REDIS_PORT || "6379", 10),
    username: process.env.REDIS_USER || void 0,
    password: process.env.REDIS_PASSWORD || void 0,
    db: parseInt(process.env.REDIS_DB || "0", 10)
  };
}
function getRedisOptions() {
  return {
    ...getRedisConnection(),
    lazyConnect: true,
    maxRetriesPerRequest: 1,
    retryStrategy: () => null
  };
}
function getCleanRedisConfig() {
  const cfg = getRedisConnection();
  const clean = { host: cfg.host, port: cfg.port, db: cfg.db };
  clean.maxRetriesPerRequest = null;
  if (cfg.username) clean.username = cfg.username;
  if (cfg.password) clean.password = cfg.password;
  return clean;
}
let redisClient = null;
let queuesAvailable = null;
let publishQueue$1 = null;
let schedulerQueue = null;
const registeredWorkers = [];
async function initStudioQueues() {
  if (queuesAvailable === false) {
    return { publish: null, scheduler: null };
  }
  try {
    const cfg = getCleanRedisConfig();
    redisClient = new Redis__default.default(cfg);
    redisClient.on("error", () => {
      queuesAvailable = false;
    });
    await redisClient.ping();
    queuesAvailable = true;
    publishQueue$1 = new bullmq.Queue("studio-publish", { connection: redisClient });
    schedulerQueue = new bullmq.Queue("studio-scheduler", { connection: redisClient });
    return { publish: publishQueue$1, scheduler: schedulerQueue };
  } catch (err) {
    queuesAvailable = false;
    return { publish: null, scheduler: null };
  }
}
function getRedis() {
  return redisClient;
}
function getPublishQueue() {
  return publishQueue$1;
}
function getSchedulerQueue() {
  return schedulerQueue;
}
function registerWorker(w) {
  registeredWorkers.push(w);
}
async function closeStudioQueues() {
  for (const w of registeredWorkers) {
    try {
      await w.close();
    } catch {
    }
  }
  registeredWorkers.length = 0;
  if (publishQueue$1) {
    try {
      await publishQueue$1.close();
    } catch {
    }
  }
  if (schedulerQueue) {
    try {
      await schedulerQueue.close();
    } catch {
    }
  }
  if (redisClient) {
    try {
      await redisClient.quit();
    } catch {
    }
  }
  publishQueue$1 = null;
  schedulerQueue = null;
  redisClient = null;
  queuesAvailable = null;
}
const queue = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  closeStudioQueues,
  getPublishQueue,
  getRedis,
  getSchedulerQueue,
  initStudioQueues,
  registerWorker
}, Symbol.toStringTag, { value: "Module" }));
const bootstrap = async ({ strapi: strapi2 }) => {
  try {
    const { publish: publish2, scheduler: scheduler2 } = await initStudioQueues();
    if (publish2) {
      const pqSvc = strapi2.plugin("zhao-studio").service("publish-queue");
      if (pqSvc?.registerProcessors) {
        pqSvc.registerProcessors();
        strapi2.log.info("[zhao-studio] studio-publish queue processors registered");
      }
    }
    if (scheduler2) {
      const schSvc = strapi2.plugin("zhao-studio").service("scheduler");
      if (schSvc?.registerSchedulers) {
        schSvc.registerSchedulers();
        strapi2.log.info("[zhao-studio] studio-scheduler queue registered");
      }
    }
  } catch (e) {
    strapi2.log.warn(`[zhao-studio] Bull queue init skipped: ${e.message}`);
  }
  const checkPlugin = (name) => {
    try {
      const p = strapi2.plugin(name);
      if (!p) {
        strapi2.log.warn(`[zhao-studio] 依赖插件 ${name} 未启用，推广渠道跨插件功能将不可用`);
      }
    } catch {
      strapi2.log.warn(`[zhao-studio] 依赖插件 ${name} 未启用，推广渠道跨插件功能将不可用`);
    }
  };
  checkPlugin("zhao-track");
  checkPlugin("zhao-deal");
  try {
    const posterService = strapi2.plugin("zhao-studio").service("poster");
    if (posterService && typeof posterService.seedDefaultTemplate === "function") {
      const result = await posterService.seedDefaultTemplate();
      strapi2.log.info(`[zhao-studio] Poster seed result: ${JSON.stringify(result)}`);
    } else {
      strapi2.log.warn("[zhao-studio] poster service or seedDefaultTemplate not found");
    }
  } catch (e) {
    strapi2.log.error(`[zhao-studio] Failed to seed default poster template: ${e.message}`);
    strapi2.log.error(`[zhao-studio] Seed error stack: ${e.stack}`);
  }
  try {
    const adResult = await seedAdData(strapi2);
    strapi2.log.info(`[zhao-studio] Ad seed result: ${JSON.stringify(adResult)}`);
  } catch (e) {
    strapi2.log.error(`[zhao-studio] Failed to seed ad data: ${e.message}`);
    strapi2.log.error(`[zhao-studio] Ad seed error stack: ${e.stack}`);
  }
  try {
    const noticeResult = await seedNoticeData(strapi2);
    strapi2.log.info(`[zhao-studio] Notice seed result: ${JSON.stringify(noticeResult)}`);
  } catch (e) {
    strapi2.log.error(`[zhao-studio] Failed to seed notice data: ${e.message}`);
    strapi2.log.error(`[zhao-studio] Notice seed error stack: ${e.stack}`);
  }
  try {
    const pubResult = await seedPublishPlatformsAndLinkAccounts(strapi2);
    strapi2.log.info(`[zhao-studio] Publish seed result: ${JSON.stringify(pubResult)}`);
  } catch (e) {
    strapi2.log.error(`[zhao-studio] Failed to seed publish platforms: ${e.message}`);
    strapi2.log.error(`[zhao-studio] Publish seed error stack: ${e.stack}`);
  }
  try {
    const readyVideos = await strapi2.documents("plugin::zhao-studio.publish-video").findMany({
      filters: { status: "ready" },
      limit: 1
    });
    if (readyVideos.length === 0) {
      const anyVideo = await strapi2.documents("plugin::zhao-studio.publish-video").findMany({
        limit: 1
      });
      if (anyVideo.length > 0) {
        await strapi2.documents("plugin::zhao-studio.publish-video").update({
          documentId: anyVideo[0].documentId,
          data: { status: "ready" }
        });
        strapi2.log.info(`[zhao-studio] Auto-set video "${anyVideo[0].title || anyVideo[0].documentId}" → status=ready (for testing)`);
      } else {
        strapi2.log.info("[zhao-studio] No publish-video exists yet, skip ready-status seed");
      }
    }
  } catch (e) {
    strapi2.log.warn(`[zhao-studio] ready-video seed skipped: ${e.message}`);
  }
};
async function seedAdData(strapi2) {
  strapi2.log.info("[zhao-studio] Starting ad data seed...");
  const sites = await strapi2.documents("plugin::zhao-common.site-config").findMany({ limit: 1 });
  if (!sites || sites.length === 0) {
    strapi2.log.warn("[zhao-studio] No site found, skipping ad seed");
    return { success: false, reason: "no_site" };
  }
  const siteId = sites[0].documentId;
  strapi2.log.info(`[zhao-studio] Ad seed using site documentId: ${siteId}`);
  const existingZones = await strapi2.documents("plugin::zhao-studio.ad-zone").findMany({
    filters: { code: "course-home-banner" },
    limit: 1
  });
  if (existingZones && existingZones.length > 0) {
    strapi2.log.info('[zhao-studio] Ad zone "course-home-banner" already exists, skipping seed');
    return { success: true, reason: "already_exists", zoneId: existingZones[0].documentId };
  }
  const zone = await strapi2.documents("plugin::zhao-studio.ad-zone").create({
    data: {
      name: "课程首页",
      code: "course-home-banner",
      position: "home-banner",
      displayMode: "slideshow",
      isActive: true,
      suggestedWidth: 750,
      suggestedHeight: 300,
      site: siteId
    }
  });
  strapi2.log.info(`[zhao-studio] Ad zone created: course-home-banner (documentId: ${zone.documentId})`);
  await strapi2.documents("plugin::zhao-studio.ad-content").create({
    data: {
      name: "首页轮播广告",
      contentType: "slideshow",
      title: "精选好课 限时免费",
      images: [
        { url: "/static/ads/banner-courses.jpg", title: "精选好课 限时免费", subtitle: "名师授课，品质保证" },
        { url: "/static/ads/banner-points.jpg", title: "学习赚积分", subtitle: "积分兑换好礼" }
      ],
      linkType: "internal",
      linkUrl: "/pages/index/index",
      isActive: true,
      sortOrder: 0,
      priority: 10,
      slideshowAutoplay: true,
      slideshowInterval: 4e3,
      slideshowLoop: true,
      slideshowShowDots: true,
      adZone: zone.documentId,
      site: siteId
    }
  });
  strapi2.log.info("[zhao-studio] Ad content created: 首页轮播广告 (2 images)");
  strapi2.log.info("[zhao-studio] Ad data seed completed: 1 zone + 1 content (2 images)");
  return { success: true, zoneId: zone.documentId, contents: 1, images: 2 };
}
async function seedNoticeData(strapi2) {
  strapi2.log.info("[zhao-studio] Starting notice data seed...");
  const sites = await strapi2.documents("plugin::zhao-common.site-config").findMany({ limit: 1 });
  if (!sites || sites.length === 0) {
    strapi2.log.warn("[zhao-studio] No site found, skipping notice seed");
    return { success: false, reason: "no_site" };
  }
  const siteId = sites[0].documentId;
  const existingZones = await strapi2.documents("plugin::zhao-studio.ad-zone").findMany({
    filters: { code: "course-home-notice" },
    limit: 1
  });
  if (existingZones && existingZones.length > 0) {
    strapi2.log.info('[zhao-studio] Notice zone "course-home-notice" already exists, skipping seed');
    return { success: true, reason: "already_exists", zoneId: existingZones[0].documentId };
  }
  const zone = await strapi2.documents("plugin::zhao-studio.ad-zone").create({
    data: {
      name: "课程首页公告",
      code: "course-home-notice",
      position: "home-notice",
      displayMode: "single",
      isActive: true,
      suggestedWidth: 750,
      suggestedHeight: 64,
      site: siteId
    }
  });
  strapi2.log.info(`[zhao-studio] Notice zone created: course-home-notice (documentId: ${zone.documentId})`);
  const noticeHtml = `<div style="padding: 10px 0;">
  <h2 style="color: #0056D2; font-size: 18px; text-align: center; margin-bottom: 15px;">🎉 新学期优惠活动开启</h2>
  <p style="color: #333; font-size: 14px; line-height: 1.8;">亲爱的学员们，新学期来临之际，我们为您准备了丰厚的优惠活动：</p>
  <ul style="color: #666; font-size: 14px; line-height: 2; padding-left: 20px;">
    <li>🎁 全场课程限时免费学习</li>
    <li>💰 签到积分翻倍，连续签到7天得额外500积分</li>
    <li>🏆 邀请好友注册，双方各得200积分</li>
    <li>📚 精品课程包立减50%</li>
  </ul>
  <p style="color: #999; font-size: 12px; text-align: center; margin-top: 15px;">活动时间：2026年8月9日 - 8月31日</p>
  <p style="color: #999; font-size: 12px; text-align: center;">最终解释权归圣麟教育所有</p>
</div>`;
  await strapi2.documents("plugin::zhao-studio.ad-content").create({
    data: {
      name: "首页公告",
      contentType: "html",
      title: "🎉 新学期优惠活动开启，全场课程限时免费！签到积分翻倍，邀请好友各得200积分！",
      htmlContent: noticeHtml,
      linkType: "none",
      isActive: true,
      sortOrder: 0,
      priority: 10,
      adZone: zone.documentId,
      site: siteId
    }
  });
  strapi2.log.info("[zhao-studio] Notice content created: 首页公告 (html)");
  strapi2.log.info("[zhao-studio] Notice data seed completed: 1 zone + 1 content");
  return { success: true, zoneId: zone.documentId, contents: 1 };
}
async function seedPublishPlatformsAndLinkAccounts(strapi2) {
  strapi2.log.info("[zhao-studio] Starting publish-platforms seed + account auto-link...");
  const PLATFORM_SEEDS = [
    { type: "wechat", name: "微信公众号", category: "content" },
    { type: "douyin", name: "抖音", category: "content" },
    { type: "xiaohongshu", name: "小红书", category: "content" },
    { type: "toutiao", name: "头条", category: "content" },
    { type: "bilibili", name: "B站", category: "content" },
    { type: "internal", name: "内部渠道", category: "custom" },
    { type: "custom", name: "自定义", category: "custom" }
  ];
  const created = [];
  const existing = [];
  for (const seed of PLATFORM_SEEDS) {
    const found = await strapi2.documents("plugin::zhao-studio.publish-platform").findMany({
      filters: { type: seed.type },
      limit: 1
    });
    if (found.length === 0) {
      const p = await strapi2.documents("plugin::zhao-studio.publish-platform").create({ data: { ...seed, isActive: true } });
      created.push(seed.type);
      strapi2.log.info(`[zhao-studio] Seed platform ${seed.type} → ${p.documentId}`);
    } else {
      existing.push(seed.type);
    }
  }
  const allPlatforms = await strapi2.documents("plugin::zhao-studio.publish-platform").findMany({ limit: 50 });
  const typeToDocId = {};
  for (const p of allPlatforms) {
    if (p.type) typeToDocId[p.type] = p.documentId;
  }
  const orphans = await strapi2.documents("plugin::zhao-studio.publish-account").findMany({
    filters: { platform: null },
    limit: 50
  });
  let linked = 0;
  for (const acc of orphans) {
    const inferredType = inferPlatformType(acc);
    const targetDocId = typeToDocId[inferredType];
    if (!targetDocId) {
      strapi2.log.warn(`[zhao-studio] Cannot find platform doc for type=${inferredType}, skip linking account=${acc.documentId}`);
      continue;
    }
    await strapi2.documents("plugin::zhao-studio.publish-account").update({
      documentId: acc.documentId,
      data: { platform: { connect: [{ documentId: targetDocId }] } }
    });
    linked++;
    strapi2.log.info(`[zhao-studio] Auto-linked account "${acc.name}" (${acc.documentId}) → platform=${inferredType}`);
  }
  let fixedActive = 0;
  const allAccounts = await strapi2.documents("plugin::zhao-studio.publish-account").findMany({ limit: 200 });
  for (const acc of allAccounts) {
    if (acc.isActive !== true) {
      await strapi2.documents("plugin::zhao-studio.publish-account").update({
        documentId: acc.documentId,
        data: { isActive: true }
      });
      fixedActive++;
    }
  }
  return {
    platforms: { created, existing, total: allPlatforms.length },
    orphanAccounts: { found: orphans.length, linked },
    isActiveFixed: fixedActive
  };
}
function inferPlatformType(acc) {
  const name = (acc.name || "").toLowerCase();
  const cfg = acc.config || {};
  if (/公众号|微信|wechat/i.test(name)) return "wechat";
  if (/douyin|抖音/i.test(name)) return "douyin";
  if (/xiaohongshu|小红书/i.test(name)) return "xiaohongshu";
  if (/toutiao|头条/i.test(name)) return "toutiao";
  if (/bilibili|b站|b站/i.test(name)) return "bilibili";
  if (/internal|内部|e2e/i.test(name)) return "internal";
  if (cfg.appId || cfg.mediaId) return "wechat";
  return "internal";
}
const destroy = async () => {
  try {
    await closeStudioQueues();
  } catch {
  }
};
const config = {
  default: {
    ai: {
      enabled: false,
      provider: "qwen",
      maxTokens: 2e3,
      temperature: 0.7
    }
  },
  validator() {
  }
};
const collect$1 = ({ strapi: strapi2 }) => ({
  async listSources(ctx) {
    const sources = await strapi2.documents("plugin::zhao-studio.collect-source").findMany();
    ctx.body = { data: sources };
  },
  async createSource(ctx) {
    const { data: data2 } = ctx.request.body;
    const source = await strapi2.documents("plugin::zhao-studio.collect-source").create({ data: data2 });
    ctx.body = { data: source };
  },
  async updateSource(ctx) {
    const { id } = ctx.params;
    const { data: data2 } = ctx.request.body;
    const source = await strapi2.documents("plugin::zhao-studio.collect-source").update({ documentId: id, data: data2 });
    ctx.body = { data: source };
  },
  async deleteSource(ctx) {
    const { id } = ctx.params;
    const source = await strapi2.documents("plugin::zhao-studio.collect-source").delete({ documentId: id });
    ctx.body = { data: source };
  },
  async createTask(ctx) {
    const { sourceId } = ctx.request.body;
    const collectService = strapi2.plugin("zhao-studio").service("collect");
    const task = await collectService.createTask(sourceId);
    ctx.body = { data: task };
  },
  async fetchSelectedContent(ctx) {
    const { taskId } = ctx.params;
    const { selectedTitles } = ctx.request.body;
    const collectService = strapi2.plugin("zhao-studio").service("collect");
    const contents2 = await collectService.fetchSelectedContent(taskId, selectedTitles);
    ctx.body = { data: contents2 };
  },
  async confirmImport(ctx) {
    const { taskId } = ctx.params;
    const { confirmedContents } = ctx.request.body;
    const collectService = strapi2.plugin("zhao-studio").service("collect");
    const result = await collectService.confirmImport(taskId, confirmedContents);
    ctx.body = { data: result };
  },
  async listTasks(ctx) {
    const tasks = await strapi2.documents("plugin::zhao-studio.collect-task").findMany();
    ctx.body = { data: tasks };
  },
  async getTask(ctx) {
    const { id } = ctx.params;
    const task = await strapi2.documents("plugin::zhao-studio.collect-task").findOne({ documentId: id });
    ctx.body = { data: task };
  },
  async findOne(ctx) {
    const { id } = ctx.params;
    const source = await strapi2.documents("plugin::zhao-studio.collect-source").findOne({ documentId: id });
    ctx.body = { data: source };
  }
});
const draft = ({ strapi: strapi2 }) => ({
  async list(ctx) {
    const user = ctx.state.user;
    const hasTenantPermission = user?.permissions?.some(
      (p) => typeof p === "string" ? p === "menu.tenant" : p?.action === "menu.tenant"
    ) ?? false;
    const query = { ...ctx.query };
    if (!hasTenantPermission) {
      query.filters = { ...query.filters || {}, scope: "current" };
    }
    const drafts = await strapi2.documents("plugin::zhao-studio.article-draft").findMany(query);
    ctx.body = { data: drafts };
  },
  async findOne(ctx) {
    const { id } = ctx.params;
    const draft2 = await strapi2.documents("plugin::zhao-studio.article-draft").findOne({ documentId: id });
    ctx.body = { data: draft2 };
  },
  async create(ctx) {
    const user = ctx.state.user;
    const hasTenantPermission = user?.permissions?.some(
      (p) => typeof p === "string" ? p === "menu.tenant" : p?.action === "menu.tenant"
    ) ?? false;
    const data2 = { ...ctx.request.body.data };
    if (!hasTenantPermission) {
      data2.scope = "current";
      delete data2.scopeTenantId;
    }
    const draft2 = await strapi2.documents("plugin::zhao-studio.article-draft").create({ data: data2 });
    ctx.body = { data: draft2 };
  },
  async update(ctx) {
    const { id } = ctx.params;
    const user = ctx.state.user;
    const hasTenantPermission = user?.permissions?.some(
      (p) => typeof p === "string" ? p === "menu.tenant" : p?.action === "menu.tenant"
    ) ?? false;
    const data2 = { ...ctx.request.body.data };
    if (!hasTenantPermission) {
      data2.scope = "current";
      delete data2.scopeTenantId;
    }
    const draft2 = await strapi2.documents("plugin::zhao-studio.article-draft").update({ documentId: id, data: data2 });
    ctx.body = { data: draft2 };
  },
  async delete(ctx) {
    const { id } = ctx.params;
    await strapi2.documents("plugin::zhao-studio.article-draft").delete({ documentId: id });
    ctx.body = { data: { success: true } };
  }
});
const publish$1 = ({ strapi: strapi2 }) => ({
  async listPlatforms(ctx) {
    const publishService = strapi2.plugin("zhao-studio").service("publish");
    const result = await publishService.listPlatforms(ctx.query);
    ctx.body = { data: result.records, meta: { pagination: result.pagination } };
  },
  async createPlatform(ctx) {
    const { data: data2 } = ctx.request.body;
    const publishService = strapi2.plugin("zhao-studio").service("publish");
    const platform2 = await publishService.createPlatform(data2);
    ctx.body = { data: platform2 };
  },
  async updatePlatform(ctx) {
    const { id } = ctx.params;
    const { data: data2 } = ctx.request.body;
    const publishService = strapi2.plugin("zhao-studio").service("publish");
    const platform2 = await publishService.updatePlatform(id, data2);
    ctx.body = { data: platform2 };
  },
  async deletePlatform(ctx) {
    const { id } = ctx.params;
    const publishService = strapi2.plugin("zhao-studio").service("publish");
    await publishService.deletePlatform(id);
    ctx.body = { data: { success: true } };
  },
  async listAccounts(ctx) {
    const publishService = strapi2.plugin("zhao-studio").service("publish");
    const result = await publishService.listAccounts(ctx.query);
    ctx.body = { data: result.records, meta: { pagination: result.pagination } };
  },
  async createAccount(ctx) {
    const { data: data2 } = ctx.request.body;
    const publishService = strapi2.plugin("zhao-studio").service("publish");
    const account = await publishService.createAccount(data2);
    ctx.body = { data: account };
  },
  async updateAccount(ctx) {
    const { id } = ctx.params;
    const { data: data2 } = ctx.request.body;
    const publishService = strapi2.plugin("zhao-studio").service("publish");
    const account = await publishService.updateAccount(id, data2);
    ctx.body = { data: account };
  },
  async deleteAccount(ctx) {
    const { id } = ctx.params;
    const publishService = strapi2.plugin("zhao-studio").service("publish");
    await publishService.deleteAccount(id);
    ctx.body = { data: { success: true } };
  },
  async publishArticle(ctx) {
    const { articleId } = ctx.params;
    const { accountIds } = ctx.request.body;
    const publishService = strapi2.plugin("zhao-studio").service("publish");
    const results = await publishService.publishArticle(articleId, accountIds);
    ctx.body = { data: results };
  },
  async publishVideo(ctx) {
    const { videoId } = ctx.params;
    const { accountIds } = ctx.request.body;
    const publishService = strapi2.plugin("zhao-studio").service("publish");
    const results = await publishService.publishContent({ type: "video", contentId: videoId, accountIds });
    ctx.body = { data: results };
  },
  async publishGallery(ctx) {
    const { galleryId } = ctx.params;
    const { accountIds } = ctx.request.body;
    const publishService = strapi2.plugin("zhao-studio").service("publish");
    const results = await publishService.publishContent({ type: "gallery", contentId: galleryId, accountIds });
    ctx.body = { data: results };
  },
  async publishContent(ctx) {
    const { type, contentId, accountIds } = ctx.request.body;
    if (!["article", "video", "gallery"].includes(type)) {
      return ctx.throw(400, `不支持的 type: ${type}`);
    }
    if (!contentId) return ctx.throw(400, "contentId 必填");
    if (!Array.isArray(accountIds) || accountIds.length === 0) {
      return ctx.throw(400, "accountIds 必须是非空数组");
    }
    const publishService = strapi2.plugin("zhao-studio").service("publish");
    const results = await publishService.publishContent({ type, contentId, accountIds });
    ctx.body = { data: results };
  },
  async listRecords(ctx) {
    const publishService = strapi2.plugin("zhao-studio").service("publish");
    const result = await publishService.listRecords(ctx.query);
    ctx.body = { data: result.records, meta: { pagination: result.pagination } };
  },
  async getRecordDetail(ctx) {
    const { recordId } = ctx.params;
    const publishService = strapi2.plugin("zhao-studio").service("publish");
    const record = await publishService.getRecordDetail(recordId);
    if (!record) return ctx.throw(404, "发布记录不存在");
    ctx.body = { data: record };
  },
  async retryPublish(ctx) {
    const { recordId } = ctx.params;
    try {
      const publishService = strapi2.plugin("zhao-studio").service("publish");
      const result = await publishService.retryPublish(recordId);
      ctx.body = { data: result };
    } catch (e) {
      ctx.throw(400, e.message);
    }
  },
  async syncStatus(ctx) {
    const { articleId } = ctx.params;
    const statusSync2 = strapi2.plugin("zhao-studio").service("status-sync");
    await statusSync2.syncPublishStatus(articleId);
    ctx.body = { data: { success: true } };
  },
  async findOne(ctx) {
    const record = await strapi2.documents("plugin::zhao-studio.publish-record").findOne({
      documentId: ctx.params.id,
      populate: { account: { populate: { platform: true } }, article: true, video: true, gallery: true }
    });
    ctx.body = { data: record };
  },
  async findOnePlatform(ctx) {
    const platform2 = await strapi2.documents("plugin::zhao-studio.publish-platform").findOne({ documentId: ctx.params.id });
    ctx.body = { data: platform2 };
  },
  async findOneAccount(ctx) {
    const account = await strapi2.documents("plugin::zhao-studio.publish-account").findOne({ documentId: ctx.params.id });
    ctx.body = { data: account };
  },
  // ============ P2 定时发布 ============
  async createSchedule(ctx) {
    try {
      const { articleId, videoId, galleryId, accountIds, scheduledAt, name } = ctx.request.body;
      if (!scheduledAt) {
        ctx.throw(400, "scheduledAt 必填");
        return;
      }
      if (!articleId && !videoId && !galleryId) {
        ctx.throw(400, "必须提供 articleId / videoId / galleryId 之一");
        return;
      }
      const schedTime = new Date(scheduledAt).getTime();
      if (isNaN(schedTime)) {
        ctx.throw(400, "scheduledAt 格式无效");
        return;
      }
      if (schedTime <= Date.now()) {
        ctx.throw(400, "scheduledAt 必须晚于当前时间");
        return;
      }
      const publishService = strapi2.plugin("zhao-studio").service("publish");
      const result = await publishService.createSchedule({ articleId, videoId, galleryId, accountIds, scheduledAt, name });
      ctx.body = { data: result };
    } catch (e) {
      ctx.throw(400, e.message);
    }
  },
  async listSchedules(ctx) {
    try {
      const publishService = strapi2.plugin("zhao-studio").service("publish");
      const result = await publishService.listSchedules(ctx.query);
      ctx.body = { data: result.list, meta: { pagination: result.pagination } };
    } catch (e) {
      ctx.throw(500, e.message);
    }
  },
  async findOneSchedule(ctx) {
    try {
      const publishService = strapi2.plugin("zhao-studio").service("publish");
      const schedule = await publishService.findOneSchedule(ctx.params.id, ctx.query.populate);
      if (!schedule) return ctx.throw(404, "定时任务不存在");
      ctx.body = { data: schedule };
    } catch (e) {
      ctx.throw(400, e.message);
    }
  },
  async cancelSchedule(ctx) {
    try {
      const publishService = strapi2.plugin("zhao-studio").service("publish");
      const schedule = await publishService.cancelSchedule(ctx.params.id);
      ctx.body = { data: schedule };
    } catch (e) {
      ctx.throw(400, e.message);
    }
  },
  // ============ P3 基础补齐 ============
  async getDouyinSchema(ctx) {
    try {
      const publishService = strapi2.plugin("zhao-studio").service("publish");
      const result = await publishService.getDouyinSchema(ctx.params.recordId);
      ctx.body = { data: result };
    } catch (e) {
      if (e.message?.includes("不存在")) return ctx.throw(404, e.message);
      ctx.throw(400, e.message);
    }
  },
  async previewPublish(ctx) {
    try {
      const { articleId, accountIds } = ctx.request.body;
      const publishService = strapi2.plugin("zhao-studio").service("publish");
      const result = await publishService.previewPublish(articleId, accountIds);
      ctx.body = { data: result };
    } catch (e) {
      if (e.message?.includes("不存在")) return ctx.throw(404, e.message);
      ctx.throw(400, e.message);
    }
  }
});
const UID$2 = "plugin::zhao-studio.publish-video";
const publishVideo$1 = ({ strapi: strapi2 }) => ({
  async list(ctx) {
    const query = { ...ctx.query };
    const page = Number(query.pagination?.page) || 1;
    const pageSize = Number(query.pagination?.pageSize) || 10;
    const findManyRes = await strapi2.documents(UID$2).findMany({
      ...query,
      pagination: { page, pageSize },
      sort: { createdAt: "desc" }
    });
    const records = Array.isArray(findManyRes) ? findManyRes : findManyRes?.records || [];
    const total = await strapi2.documents(UID$2).count({ filters: query.filters || {} });
    ctx.body = {
      data: records,
      meta: { pagination: { page, pageSize, total, pageCount: Math.ceil(total / pageSize) } }
    };
  },
  async findOne(ctx) {
    const record = await strapi2.documents(UID$2).findOne({ documentId: ctx.params.id });
    ctx.body = { data: record };
  },
  async create(ctx) {
    const { data: data2 } = ctx.request.body;
    const record = await strapi2.documents(UID$2).create({ data: data2 });
    ctx.body = { data: record };
  },
  async update(ctx) {
    const { id } = ctx.params;
    const { data: data2 } = ctx.request.body;
    const record = await strapi2.documents(UID$2).update({ documentId: id, data: data2 });
    ctx.body = { data: record };
  },
  async delete(ctx) {
    await strapi2.documents(UID$2).delete({ documentId: ctx.params.id });
    ctx.body = { data: { success: true } };
  }
});
const UID$1 = "plugin::zhao-studio.publish-gallery";
const publishGallery$1 = ({ strapi: strapi2 }) => ({
  async list(ctx) {
    const query = { ...ctx.query };
    const page = Number(query.pagination?.page) || 1;
    const pageSize = Number(query.pagination?.pageSize) || 10;
    const findManyRes = await strapi2.documents(UID$1).findMany({
      ...query,
      pagination: { page, pageSize },
      sort: { createdAt: "desc" }
    });
    const records = Array.isArray(findManyRes) ? findManyRes : findManyRes?.records || [];
    const total = await strapi2.documents(UID$1).count({ filters: query.filters || {} });
    ctx.body = {
      data: records,
      meta: { pagination: { page, pageSize, total, pageCount: Math.ceil(total / pageSize) } }
    };
  },
  async findOne(ctx) {
    const record = await strapi2.documents(UID$1).findOne({ documentId: ctx.params.id });
    ctx.body = { data: record };
  },
  async create(ctx) {
    const { data: data2 } = ctx.request.body;
    const record = await strapi2.documents(UID$1).create({ data: data2 });
    ctx.body = { data: record };
  },
  async update(ctx) {
    const { id } = ctx.params;
    const { data: data2 } = ctx.request.body;
    const record = await strapi2.documents(UID$1).update({ documentId: id, data: data2 });
    ctx.body = { data: record };
  },
  async delete(ctx) {
    await strapi2.documents(UID$1).delete({ documentId: ctx.params.id });
    ctx.body = { data: { success: true } };
  }
});
const internalApi$1 = ({ strapi: strapi2 }) => ({
  async listArticles(ctx) {
    const { channel, category, tag, page, pageSize } = ctx.query;
    const internalApiService = strapi2.plugin("zhao-studio").service("internal-api");
    const articles = await internalApiService.listArticles({
      channel,
      category,
      tag,
      page: parseInt(page) || 1,
      pageSize: parseInt(pageSize) || 20
    });
    ctx.body = { data: articles };
  },
  async getArticle(ctx) {
    const { id } = ctx.params;
    const internalApiService = strapi2.plugin("zhao-studio").service("internal-api");
    const article = await internalApiService.getArticle(id);
    ctx.body = { data: article };
  },
  async searchArticles(ctx) {
    const { q, page, pageSize } = ctx.query;
    if (!q) {
      ctx.body = { data: [] };
      return;
    }
    const internalApiService = strapi2.plugin("zhao-studio").service("internal-api");
    const articles = await internalApiService.searchArticles(q, {
      page: parseInt(page) || 1,
      pageSize: parseInt(pageSize) || 20
    });
    ctx.body = { data: articles };
  },
  async getCategories(ctx) {
    const internalApiService = strapi2.plugin("zhao-studio").service("internal-api");
    const categories = await internalApiService.getCategories();
    ctx.body = { data: categories };
  },
  async getChannels(ctx) {
    const internalApiService = strapi2.plugin("zhao-studio").service("internal-api");
    const channels = await internalApiService.getChannels();
    ctx.body = { data: channels };
  }
});
const ai = ({ strapi: strapi2 }) => ({
  async getConfig(ctx) {
    const config2 = strapi2.config.get("plugin.zhao-studio.ai");
    ctx.body = { data: config2 };
  },
  async updateConfig(ctx) {
    const { data: data2 } = ctx.request.body;
    ctx.body = { data: { success: true, config: data2 } };
  },
  async generateSummary(ctx) {
    const { articleId } = ctx.params;
    const { length } = ctx.query;
    const aiService = strapi2.plugin("zhao-studio").service("ai-assist");
    const summary = await aiService.generateSummary(articleId, { length });
    ctx.body = { data: { summary } };
  },
  async optimizeTitle(ctx) {
    const { articleId } = ctx.params;
    const { style } = ctx.query;
    const aiService = strapi2.plugin("zhao-studio").service("ai-assist");
    const optimizedTitle = await aiService.optimizeTitle(articleId, style);
    ctx.body = { data: { optimizedTitle } };
  },
  async rewriteContent(ctx) {
    const { articleId } = ctx.params;
    const { tone } = ctx.query;
    const aiService = strapi2.plugin("zhao-studio").service("ai-assist");
    const rewrittenContent = await aiService.rewriteContent(articleId, tone);
    ctx.body = { data: { rewrittenContent } };
  },
  async convertLanguage(ctx) {
    const { articleId } = ctx.params;
    const { target } = ctx.query;
    const aiService = strapi2.plugin("zhao-studio").service("ai-assist");
    const convertedContent = await aiService.convertLanguage(articleId, target);
    ctx.body = { data: { convertedContent } };
  },
  async testConnection(ctx) {
    const { provider, apiKey, endpoint } = ctx.request.body;
    try {
      const aiService = strapi2.plugin("zhao-studio").service("ai-assist");
      const result = await aiService.callAI({
        prompt: "测试连接",
        type: "test"
      });
      ctx.body = { data: { success: true, message: "连接成功" } };
    } catch (error) {
      ctx.body = { data: { success: false, message: error.message } };
    }
  },
  async chat(ctx) {
    const { messages } = ctx.request.body;
    if (!Array.isArray(messages) || messages.length === 0) {
      return ctx.badRequest("messages is required");
    }
    try {
      const aiService = strapi2.plugin("zhao-studio").service("ai-assist");
      const result = await aiService.chat(messages);
      ctx.body = { data: result };
    } catch (error) {
      ctx.body = { data: { error: error.message } };
    }
  }
});
const analytics$1 = ({ strapi: strapi2 }) => ({
  async trackPageView(ctx) {
    const { data: data2 } = ctx.request.body;
    const analyticsService = strapi2.plugin("zhao-studio").service("analytics");
    const log = await analyticsService.trackPageView(data2);
    ctx.body = { data: log };
  },
  // 邀请链接打开埋点：ip 用服务端视角取（ctx.request.ip），避免客户端伪造
  async trackInviteView(ctx) {
    const { data: data2 } = ctx.request.body;
    const analyticsService = strapi2.plugin("zhao-studio").service("analytics");
    const log = await analyticsService.trackInviteView({
      ...data2,
      ip: ctx.request.ip
    });
    ctx.body = { data: log };
  },
  async trackAdClick(ctx) {
    const { data: data2 } = ctx.request.body;
    const analyticsService = strapi2.plugin("zhao-studio").service("analytics");
    const log = await analyticsService.trackAdClick(data2);
    ctx.body = { data: log };
  },
  async trackReadBehavior(ctx) {
    const { data: data2 } = ctx.request.body;
    const analyticsService = strapi2.plugin("zhao-studio").service("analytics");
    const log = await analyticsService.trackReadBehavior(data2);
    ctx.body = { data: log };
  },
  async trackUserRegister(ctx) {
    const { data: data2 } = ctx.request.body;
    const analyticsService = strapi2.plugin("zhao-studio").service("analytics");
    const log = await analyticsService.trackUserRegister(data2);
    ctx.body = { data: log };
  },
  _tenantOpts(ctx) {
    const roles = ctx.state?.user?.zhaoRoles;
    const isAdmin = Array.isArray(roles) ? roles.includes("admin") : ctx.state?.user?.role?.type === "admin";
    return { siteDocumentId: ctx.state?.siteDocumentId, isAdmin };
  },
  async listAdSlots(ctx) {
    const analyticsService = strapi2.plugin("zhao-studio").service("analytics");
    const adSlots = await analyticsService.listAdSlots(this._tenantOpts(ctx));
    ctx.body = { data: adSlots };
  },
  async createAdSlot(ctx) {
    const { data: data2 } = ctx.request.body;
    const analyticsService = strapi2.plugin("zhao-studio").service("analytics");
    const adSlot2 = await analyticsService.createAdSlot(data2, this._tenantOpts(ctx));
    ctx.body = { data: adSlot2 };
  },
  async updateAdSlot(ctx) {
    const { id } = ctx.params;
    const { data: data2 } = ctx.request.body;
    const analyticsService = strapi2.plugin("zhao-studio").service("analytics");
    const adSlot2 = await analyticsService.updateAdSlot(id, data2, this._tenantOpts(ctx));
    if (!adSlot2) {
      ctx.status = 404;
      ctx.body = { error: { code: "AD_001", message: "Ad slot not found" } };
      return;
    }
    ctx.body = { data: adSlot2 };
  },
  async deleteAdSlot(ctx) {
    const { id } = ctx.params;
    const analyticsService = strapi2.plugin("zhao-studio").service("analytics");
    const ok = await analyticsService.deleteAdSlot(id, this._tenantOpts(ctx));
    if (!ok) {
      ctx.status = 404;
      ctx.body = { error: { code: "AD_001", message: "Ad slot not found" } };
      return;
    }
    ctx.body = { data: { success: true } };
  },
  async getOverview(ctx) {
    const { startDate, endDate } = ctx.query;
    const analyticsService = strapi2.plugin("zhao-studio").service("analytics");
    const overview = await analyticsService.getOverview({
      startDate: new Date(startDate),
      endDate: new Date(endDate)
    });
    ctx.body = { data: overview };
  },
  async getArticleStats(ctx) {
    const { articleId, startDate, endDate } = ctx.query;
    const analyticsService = strapi2.plugin("zhao-studio").service("analytics");
    const stats = await analyticsService.getArticleStats({
      articleId,
      startDate: new Date(startDate),
      endDate: new Date(endDate)
    });
    ctx.body = { data: stats };
  },
  async getAdSlotStats(ctx) {
    const { adSlotId, startDate, endDate } = ctx.query;
    const analyticsService = strapi2.plugin("zhao-studio").service("analytics");
    const stats = await analyticsService.getAdSlotStats({
      adSlotId,
      startDate: new Date(startDate),
      endDate: new Date(endDate)
    });
    ctx.body = { data: stats };
  },
  async getDeviceStats(ctx) {
    const { startDate, endDate } = ctx.query;
    const analyticsService = strapi2.plugin("zhao-studio").service("analytics");
    const stats = await analyticsService.getDeviceStats({
      startDate: new Date(startDate),
      endDate: new Date(endDate)
    });
    ctx.body = { data: stats };
  },
  async getRegionStats(ctx) {
    const { startDate, endDate } = ctx.query;
    const analyticsService = strapi2.plugin("zhao-studio").service("analytics");
    const stats = await analyticsService.getRegionStats({
      startDate: new Date(startDate),
      endDate: new Date(endDate)
    });
    ctx.body = { data: stats };
  },
  async getUserStats(ctx) {
    const { startDate, endDate } = ctx.query;
    const analyticsService = strapi2.plugin("zhao-studio").service("analytics");
    const stats = await analyticsService.getUserStats({
      startDate: new Date(startDate),
      endDate: new Date(endDate)
    });
    ctx.body = { data: stats };
  },
  async findOneAdSlot(ctx) {
    const analyticsService = strapi2.plugin("zhao-studio").service("analytics");
    const slot = await analyticsService.findAdSlot(ctx.params.id);
    const opts = this._tenantOpts(ctx);
    const s = slot?.site;
    const docId = typeof s === "object" ? s?.documentId : void 0;
    if (!opts.isAdmin && docId !== opts.siteDocumentId) {
      ctx.status = 404;
      ctx.body = { error: { code: "AD_001", message: "Ad slot not found" } };
      return;
    }
    ctx.body = { data: slot };
  }
});
const knowledgeIndex = ({ strapi: strapi2 }) => ({
  async list(ctx) {
    const results = await strapi2.documents("plugin::zhao-studio.knowledge-point-index").findMany(ctx.query);
    ctx.body = { data: results, meta: { pagination: ctx.query?.pagination || {} } };
  },
  async findOne(ctx) {
    const { id } = ctx.params;
    const record = await strapi2.documents("plugin::zhao-studio.knowledge-point-index").findOne({ documentId: id });
    ctx.body = { data: record };
  },
  async create(ctx) {
    const record = await strapi2.documents("plugin::zhao-studio.knowledge-point-index").create({ data: ctx.request.body });
    ctx.body = { data: record };
  },
  async update(ctx) {
    const { id } = ctx.params;
    const record = await strapi2.documents("plugin::zhao-studio.knowledge-point-index").update({ documentId: id, data: ctx.request.body });
    ctx.body = { data: record };
  },
  async delete(ctx) {
    const { id } = ctx.params;
    await strapi2.documents("plugin::zhao-studio.knowledge-point-index").delete({ documentId: id });
    ctx.body = { data: { success: true } };
  }
});
const browserLog$1 = ({ strapi: strapi2 }) => ({
  async list(ctx) {
    const query = { ...ctx.query };
    const topLevelFilters = {};
    if (ctx.query.eventType) topLevelFilters.eventType = ctx.query.eventType;
    if (ctx.query.deviceType) topLevelFilters.deviceType = ctx.query.deviceType;
    if (ctx.query.city) topLevelFilters.city = ctx.query.city;
    if (ctx.query.sessionId) topLevelFilters.sessionId = ctx.query.sessionId;
    if (Object.keys(topLevelFilters).length > 0) {
      query.filters = { ...query.filters || {}, ...topLevelFilters };
    }
    const page = Number(query.pagination?.page) || 1;
    const pageSize = Number(query.pagination?.pageSize) || 10;
    const findManyRes = await strapi2.documents("plugin::zhao-studio.browser-log").findMany({ ...query, pagination: { page, pageSize } });
    const records = Array.isArray(findManyRes) ? findManyRes : findManyRes?.records || [];
    const total = await strapi2.documents("plugin::zhao-studio.browser-log").count({ filters: query.filters || {} });
    ctx.body = {
      data: records,
      meta: { pagination: { page, pageSize, total, pageCount: Math.ceil(total / pageSize) } }
    };
  },
  async findOne(ctx) {
    const { id } = ctx.params;
    const record = await strapi2.documents("plugin::zhao-studio.browser-log").findOne({ documentId: id });
    ctx.body = { data: record };
  }
});
const statSummary$1 = ({ strapi: strapi2 }) => ({
  async list(ctx) {
    const query = { ...ctx.query };
    const topLevelFilters = {};
    if (ctx.query.summaryType) topLevelFilters.summaryType = ctx.query.summaryType;
    if (ctx.query.date) topLevelFilters.date = ctx.query.date;
    if (Object.keys(topLevelFilters).length > 0) {
      query.filters = { ...query.filters || {}, ...topLevelFilters };
    }
    const page = Number(query.pagination?.page) || 1;
    const pageSize = Number(query.pagination?.pageSize) || 10;
    const findManyRes = await strapi2.documents("plugin::zhao-studio.stat-summary").findMany({ ...query, pagination: { page, pageSize } });
    const records = Array.isArray(findManyRes) ? findManyRes : findManyRes?.records || [];
    const total = await strapi2.documents("plugin::zhao-studio.stat-summary").count({ filters: query.filters || {} });
    ctx.body = {
      data: records,
      meta: { pagination: { page, pageSize, total, pageCount: Math.ceil(total / pageSize) } }
    };
  },
  async findOne(ctx) {
    const { id } = ctx.params;
    const record = await strapi2.documents("plugin::zhao-studio.stat-summary").findOne({ documentId: id });
    ctx.body = { data: record };
  }
});
const syncEventApi = {
  async list(ctx) {
    ctx.body = await strapi.plugin("zhao-studio").service("sync-event").list(ctx.state.siteId, ctx.query);
  },
  async findOne(ctx) {
    ctx.body = await strapi.plugin("zhao-studio").service("sync-event").findOne(ctx.state.siteId, ctx.params.documentId);
  },
  async resolve(ctx) {
    ctx.body = await strapi.plugin("zhao-studio").service("sync-event").resolve(
      ctx.state.siteId,
      ctx.params.documentId,
      ctx.request.body
    );
  },
  async createFromWebhook(ctx) {
    ctx.body = await strapi.plugin("zhao-studio").service("sync-event").createFromWebhook(ctx.request.body);
  }
};
const promoChannel$2 = ({ strapi: strapi2 }) => ({
  async list(ctx) {
    const service = strapi2.plugin("zhao-studio").service("promo-channel");
    const { page = 1, pageSize = 10, scene } = ctx.query;
    const result = await service.listChannels({ page: Number(page), pageSize: Number(pageSize), scene });
    ctx.body = { data: result };
  },
  async findOne(ctx) {
    const service = strapi2.plugin("zhao-studio").service("promo-channel");
    const result = await service.getChannel(ctx.params.id);
    ctx.body = { data: result };
  },
  async create(ctx) {
    const service = strapi2.plugin("zhao-studio").service("promo-channel");
    const result = await service.createChannel(ctx.request.body.data);
    ctx.body = { data: result };
  },
  async update(ctx) {
    const service = strapi2.plugin("zhao-studio").service("promo-channel");
    const result = await service.updateChannel(ctx.params.id, ctx.request.body.data);
    ctx.body = { data: result };
  },
  async delete(ctx) {
    const service = strapi2.plugin("zhao-studio").service("promo-channel");
    await service.deleteChannel(ctx.params.id);
    ctx.body = { data: { success: true } };
  }
});
const promoCampaign$2 = ({ strapi: strapi2 }) => ({
  async list(ctx) {
    const service = strapi2.plugin("zhao-studio").service("promo-campaign");
    const { page = 1, pageSize = 10, channelId, status } = ctx.query;
    const result = await service.listCampaigns({
      page: Number(page),
      pageSize: Number(pageSize),
      channelId,
      status: status !== void 0 ? status === "true" : void 0
    });
    ctx.body = { data: result };
  },
  async findOne(ctx) {
    const service = strapi2.plugin("zhao-studio").service("promo-campaign");
    const result = await service.getCampaign(ctx.params.id);
    ctx.body = { data: result };
  },
  async create(ctx) {
    const service = strapi2.plugin("zhao-studio").service("promo-campaign");
    const result = await service.createCampaign(ctx.request.body.data);
    ctx.body = { data: result };
  },
  async update(ctx) {
    const service = strapi2.plugin("zhao-studio").service("promo-campaign");
    const result = await service.updateCampaign(ctx.params.id, ctx.request.body.data);
    ctx.body = { data: result };
  },
  async delete(ctx) {
    const service = strapi2.plugin("zhao-studio").service("promo-campaign");
    await service.deleteCampaign(ctx.params.id);
    ctx.body = { data: { success: true } };
  }
});
const abTest$1 = ({ strapi: strapi2 }) => ({
  async list(ctx) {
    const service = strapi2.plugin("zhao-studio").service("ab-test");
    const { page = 1, pageSize = 10, channelId, campaignId, status } = ctx.query;
    const result = await service.listExperiments({
      page: Number(page),
      pageSize: Number(pageSize),
      channelId,
      campaignId,
      status
    });
    ctx.body = { data: result };
  },
  async findOne(ctx) {
    const service = strapi2.plugin("zhao-studio").service("ab-test");
    const result = await service.getExperiment(ctx.params.id);
    ctx.body = { data: result };
  },
  async create(ctx) {
    const service = strapi2.plugin("zhao-studio").service("ab-test");
    const result = await service.createExperiment(ctx.request.body.data);
    ctx.body = { data: result };
  },
  async start(ctx) {
    const service = strapi2.plugin("zhao-studio").service("ab-test");
    const result = await service.startExperiment(ctx.params.id);
    ctx.body = { data: result };
  },
  async stop(ctx) {
    const service = strapi2.plugin("zhao-studio").service("ab-test");
    const result = await service.stopExperiment(ctx.params.id);
    ctx.body = { data: result };
  },
  async report(ctx) {
    const service = strapi2.plugin("zhao-studio").service("ab-test");
    const { startDate, endDate } = ctx.query;
    const result = await service.getExperimentReport(ctx.params.id, { startDate, endDate });
    ctx.body = { data: result };
  },
  async pickVariant(ctx) {
    const service = strapi2.plugin("zhao-studio").service("ab-test");
    const { sourceTagId, campaignId } = ctx.query;
    let channelId;
    if (sourceTagId) {
      try {
        const tags = await strapi2.documents("plugin::zhao-track.source-tag").findMany({
          filters: { tagId: sourceTagId },
          populate: { promoCampaign: { populate: { channel: true } } },
          limit: 1
        });
        if (tags && tags.length > 0) {
          channelId = tags[0].promoCampaign?.channel?.documentId;
        }
      } catch (err) {
        strapi2.log.warn(`[ab-test] pickVariant sourceTag lookup failed: ${err.message}`);
      }
    }
    const result = await service.pickVariant({ channelId, campaignId });
    ctx.body = { data: result };
  }
});
const channelReport$1 = ({ strapi: strapi2 }) => ({
  async getChannelReport(ctx) {
    const service = strapi2.plugin("zhao-studio").service("channel-report");
    const { channelCode, startDate, endDate, groupBy } = ctx.query;
    const result = await service.getChannelReport({ channelCode, startDate, endDate, groupBy });
    ctx.body = { data: result };
  }
});
const ad$1 = ({ strapi: strapi2 }) => {
  const tenantOpts = (ctx) => ({
    siteDocumentId: ctx.state?.siteDocumentId,
    isAdmin: (() => {
      const roles = ctx.state?.user?.zhaoRoles;
      return Array.isArray(roles) ? roles.includes("admin") : ctx.state?.user?.role?.type === "admin";
    })()
  });
  return {
    // Public: Get ad zone by position
    async getZoneByPosition(ctx) {
      try {
        const { position } = ctx.params;
        const { site } = ctx.query;
        const adService = strapi2.plugin("zhao-studio").service("ad");
        const result = await adService.getZoneByPosition(
          position,
          site,
          ctx.state?.siteDocumentId
        );
        ctx.body = { data: result };
      } catch (err) {
        console.error("[AD_DIAG]", err?.name, err?.message, err?.stack);
        ctx.status = 500;
        ctx.body = { error: { code: "AD_500", message: "Internal error: " + (err?.message || err) } };
      }
    },
    // Public: Get all active zones
    async getAllZones(ctx) {
      try {
        const { site } = ctx.query;
        const adService = strapi2.plugin("zhao-studio").service("ad");
        const zones = await adService.getAllZones(site, ctx.state?.siteDocumentId);
        ctx.body = { data: zones };
      } catch (err) {
        ctx.status = 500;
        ctx.body = { error: { code: "AD_500", message: "Internal error" } };
      }
    },
    // Admin: Zone CRUD
    async listZones(ctx) {
      try {
        const adService = strapi2.plugin("zhao-studio").service("ad");
        const result = await adService.listZones(ctx.query, tenantOpts(ctx));
        ctx.body = { data: result.records, meta: result.meta };
      } catch (err) {
        ctx.status = 500;
        ctx.body = { error: { code: "AD_500", message: err.message } };
      }
    },
    async createZone(ctx) {
      try {
        const { data: data2 } = ctx.request.body;
        const adService = strapi2.plugin("zhao-studio").service("ad");
        const zone = await adService.createZone(data2, tenantOpts(ctx));
        ctx.body = { data: zone };
      } catch (err) {
        ctx.status = 400;
        ctx.body = { error: { code: "AD_400", message: err.message } };
      }
    },
    async findOneZone(ctx) {
      try {
        const { id } = ctx.params;
        const adService = strapi2.plugin("zhao-studio").service("ad");
        const zone = await adService.findOneZone(id, tenantOpts(ctx));
        if (!zone) {
          ctx.status = 404;
          ctx.body = { error: { code: "AD_001", message: "Zone not found" } };
          return;
        }
        ctx.body = { data: zone };
      } catch (err) {
        ctx.status = 500;
        ctx.body = { error: { code: "AD_500", message: err.message } };
      }
    },
    async updateZone(ctx) {
      try {
        const { id } = ctx.params;
        const { data: data2 } = ctx.request.body;
        const adService = strapi2.plugin("zhao-studio").service("ad");
        const zone = await adService.updateZone(id, data2, tenantOpts(ctx));
        ctx.body = { data: zone };
      } catch (err) {
        ctx.status = 400;
        ctx.body = { error: { code: "AD_400", message: err.message } };
      }
    },
    async deleteZone(ctx) {
      try {
        const { id } = ctx.params;
        const adService = strapi2.plugin("zhao-studio").service("ad");
        const ok = await adService.deleteZone(id, tenantOpts(ctx));
        if (!ok) {
          ctx.status = 404;
          ctx.body = { error: { code: "AD_001", message: "Zone not found" } };
          return;
        }
        ctx.body = { data: { success: true } };
      } catch (err) {
        ctx.status = 500;
        ctx.body = { error: { code: "AD_500", message: err.message } };
      }
    },
    // Admin: Content CRUD
    async listContents(ctx) {
      try {
        const adService = strapi2.plugin("zhao-studio").service("ad");
        const result = await adService.listContents(ctx.query, tenantOpts(ctx));
        ctx.body = { data: result.records, meta: result.meta };
      } catch (err) {
        ctx.status = 500;
        ctx.body = { error: { code: "AD_500", message: err.message } };
      }
    },
    async createContent(ctx) {
      try {
        const { data: data2 } = ctx.request.body;
        const adService = strapi2.plugin("zhao-studio").service("ad");
        const content = await adService.createContent(data2, tenantOpts(ctx));
        ctx.body = { data: content };
      } catch (err) {
        ctx.status = 400;
        ctx.body = { error: { code: "AD_400", message: err.message } };
      }
    },
    async findOneContent(ctx) {
      try {
        const { id } = ctx.params;
        const adService = strapi2.plugin("zhao-studio").service("ad");
        const content = await adService.findOneContent(id, tenantOpts(ctx));
        if (!content) {
          ctx.status = 404;
          ctx.body = { error: { code: "AD_002", message: "Content not found" } };
          return;
        }
        ctx.body = { data: content };
      } catch (err) {
        ctx.status = 500;
        ctx.body = { error: { code: "AD_500", message: err.message } };
      }
    },
    async updateContent(ctx) {
      try {
        const { id } = ctx.params;
        const { data: data2 } = ctx.request.body;
        const adService = strapi2.plugin("zhao-studio").service("ad");
        const content = await adService.updateContent(id, data2, tenantOpts(ctx));
        ctx.body = { data: content };
      } catch (err) {
        ctx.status = 400;
        ctx.body = { error: { code: "AD_400", message: err.message } };
      }
    },
    async deleteContent(ctx) {
      try {
        const { id } = ctx.params;
        const adService = strapi2.plugin("zhao-studio").service("ad");
        const ok = await adService.deleteContent(id, tenantOpts(ctx));
        if (!ok) {
          ctx.status = 404;
          ctx.body = { error: { code: "AD_002", message: "Content not found" } };
          return;
        }
        ctx.body = { data: { success: true } };
      } catch (err) {
        ctx.status = 500;
        ctx.body = { error: { code: "AD_500", message: err.message } };
      }
    }
  };
};
const poster$1 = ({ strapi: strapi2 }) => ({
  // Public: Get template by code
  async getTemplate(ctx) {
    const { code } = ctx.params;
    const posterService = strapi2.plugin("zhao-studio").service("poster");
    const template = await posterService.getTemplate(code);
    if (!template) {
      ctx.status = 404;
      ctx.body = { error: { code: "POSTER_001", message: "Template not found" } };
      return;
    }
    ctx.body = { data: template };
  },
  // Public: Resolve template with variables
  async resolveTemplate(ctx) {
    const { templateCode, variables } = ctx.request.body;
    const posterService = strapi2.plugin("zhao-studio").service("poster");
    try {
      const result = await posterService.resolveTemplate(templateCode, variables || {});
      if (!result) {
        ctx.status = 404;
        ctx.body = { error: { code: "POSTER_001", message: "Template not found" } };
        return;
      }
      ctx.body = { data: result };
    } catch (err) {
      if (err.code === "POSTER_002") {
        ctx.status = 400;
        ctx.body = { error: { code: err.code, message: err.message, details: err.details } };
      } else {
        ctx.status = 500;
        ctx.body = { error: { code: "POSTER_500", message: "Internal error" } };
      }
    }
  },
  // Public: Manually trigger seed (for debugging/fixing)
  async seedTemplates(ctx) {
    try {
      const posterService = strapi2.plugin("zhao-studio").service("poster");
      const result = await posterService.seedDefaultTemplate();
      ctx.body = { data: result };
    } catch (err) {
      strapi2.log.error("[zhao-studio] Seed error:", err);
      ctx.status = 500;
      ctx.body = { error: { code: "POSTER_500", message: err.message, stack: err.stack } };
    }
  },
  // Admin: Template CRUD
  async listTemplates(ctx) {
    try {
      const posterService = strapi2.plugin("zhao-studio").service("poster");
      const templates = await posterService.listTemplates(ctx.query.filters || {});
      ctx.body = { data: templates };
    } catch (err) {
      ctx.status = 500;
      ctx.body = { error: { code: "POSTER_500", message: err.message } };
    }
  },
  async createTemplate(ctx) {
    try {
      const { data: data2 } = ctx.request.body;
      const posterService = strapi2.plugin("zhao-studio").service("poster");
      const template = await posterService.createTemplate(data2);
      ctx.body = { data: template };
    } catch (err) {
      ctx.status = 400;
      ctx.body = { error: { code: "POSTER_400", message: err.message } };
    }
  },
  async findOneTemplate(ctx) {
    try {
      const { id } = ctx.params;
      const posterService = strapi2.plugin("zhao-studio").service("poster");
      const template = await posterService.findOneTemplate(id);
      if (!template) {
        ctx.status = 404;
        ctx.body = { error: { code: "POSTER_001", message: "Template not found" } };
        return;
      }
      ctx.body = { data: template };
    } catch (err) {
      ctx.status = 500;
      ctx.body = { error: { code: "POSTER_500", message: err.message } };
    }
  },
  async updateTemplate(ctx) {
    try {
      const { id } = ctx.params;
      const { data: data2 } = ctx.request.body;
      const posterService = strapi2.plugin("zhao-studio").service("poster");
      const template = await posterService.updateTemplate(id, data2);
      ctx.body = { data: template };
    } catch (err) {
      ctx.status = 400;
      ctx.body = { error: { code: "POSTER_400", message: err.message } };
    }
  },
  async deleteTemplate(ctx) {
    try {
      const { id } = ctx.params;
      const posterService = strapi2.plugin("zhao-studio").service("poster");
      await posterService.deleteTemplate(id);
      ctx.body = { data: { success: true } };
    } catch (err) {
      ctx.status = 500;
      ctx.body = { error: { code: "POSTER_500", message: err.message } };
    }
  },
  async cloneTemplate(ctx) {
    try {
      const { id } = ctx.params;
      const posterService = strapi2.plugin("zhao-studio").service("poster");
      const cloned = await posterService.cloneTemplate(id);
      ctx.body = { data: cloned };
    } catch (err) {
      ctx.status = 400;
      ctx.body = { error: { code: "POSTER_400", message: err.message } };
    }
  },
  // Admin: Batch save elements
  async batchSaveElements(ctx) {
    try {
      const { id } = ctx.params;
      const { elements } = ctx.request.body;
      const posterService = strapi2.plugin("zhao-studio").service("poster");
      const saved = await posterService.batchSaveElements(id, elements || []);
      ctx.body = { data: saved };
    } catch (err) {
      ctx.status = 500;
      ctx.body = { error: { code: "POSTER_500", message: err.message } };
    }
  },
  // Admin: Element CRUD
  async listElements(ctx) {
    try {
      const posterService = strapi2.plugin("zhao-studio").service("poster");
      const elements = await posterService.listElements(ctx.query.filters || {});
      ctx.body = { data: elements };
    } catch (err) {
      ctx.status = 500;
      ctx.body = { error: { code: "POSTER_500", message: err.message } };
    }
  },
  async createElement(ctx) {
    try {
      const { data: data2 } = ctx.request.body;
      const posterService = strapi2.plugin("zhao-studio").service("poster");
      const element = await posterService.createElement(data2);
      ctx.body = { data: element };
    } catch (err) {
      ctx.status = 400;
      ctx.body = { error: { code: "POSTER_400", message: err.message } };
    }
  },
  async updateElement(ctx) {
    try {
      const { id } = ctx.params;
      const { data: data2 } = ctx.request.body;
      const posterService = strapi2.plugin("zhao-studio").service("poster");
      const element = await posterService.updateElement(id, data2);
      ctx.body = { data: element };
    } catch (err) {
      ctx.status = 400;
      ctx.body = { error: { code: "POSTER_400", message: err.message } };
    }
  },
  async deleteElement(ctx) {
    try {
      const { id } = ctx.params;
      const posterService = strapi2.plugin("zhao-studio").service("poster");
      await posterService.deleteElement(id);
      ctx.body = { data: { success: true } };
    } catch (err) {
      ctx.status = 500;
      ctx.body = { error: { code: "POSTER_500", message: err.message } };
    }
  }
});
const oauth = ({ strapi: strapi2 }) => ({
  async getAuthorizeUrl(ctx) {
    try {
      const { accountId } = ctx.params;
      const manager = strapi2.plugin("zhao-studio").service("oauth-manager");
      const url = await manager.getAuthorizeUrl(accountId);
      ctx.body = { data: { url } };
    } catch (e) {
      ctx.status = 400;
      ctx.body = { ok: false, error: e.message };
    }
  },
  async handleCallback(ctx) {
    const { platformType } = ctx.params;
    const { code, state, error, error_description } = ctx.query;
    if (error) {
      ctx.body = { ok: false, error, error_description: error_description || "" };
      ctx.status = 400;
      return;
    }
    if (!code) {
      ctx.body = { ok: false, error: "missing_code" };
      ctx.status = 400;
      return;
    }
    try {
      const manager = strapi2.plugin("zhao-studio").service("oauth-manager");
      const result = await manager.handleCallback(platformType, code, state);
      ctx.body = { ok: true, ...result };
    } catch (e) {
      ctx.status = 400;
      ctx.body = { ok: false, error: e.message };
    }
  },
  async getStatus(ctx) {
    try {
      const { accountId } = ctx.params;
      const manager = strapi2.plugin("zhao-studio").service("oauth-manager");
      const status = await manager.getStatus(accountId);
      ctx.body = { ok: true, data: status };
    } catch (e) {
      ctx.status = 400;
      ctx.body = { ok: false, error: e.message };
    }
  },
  async revoke(ctx) {
    try {
      const { accountId } = ctx.params;
      const manager = strapi2.plugin("zhao-studio").service("oauth-manager");
      await manager.revokeAuthorization(accountId);
      ctx.body = { ok: true };
    } catch (e) {
      ctx.status = 400;
      ctx.body = { ok: false, error: e.message };
    }
  }
});
const rpa = ({ strapi: strapi2 }) => ({
  async getCookiesStatus(ctx) {
    try {
      const { accountId } = ctx.params;
      const rpaClient2 = strapi2.plugin("zhao-studio").service("rpa-client");
      const data2 = await rpaClient2.getCookiesStatus(accountId);
      ctx.body = { ok: true, data: data2 };
    } catch (e) {
      ctx.status = 400;
      ctx.body = { ok: false, error: e.message };
    }
  },
  /** 手动录入：从浏览器 DevTools 复制的 cookie JSON 数组 */
  async saveCookies(ctx) {
    try {
      const { accountId } = ctx.params;
      const { cookies: cookies2 } = ctx.request.body || {};
      if (!Array.isArray(cookies2)) {
        ctx.status = 400;
        ctx.body = { ok: false, error: "cookies 必须是数组" };
        return;
      }
      const rpaClient2 = strapi2.plugin("zhao-studio").service("rpa-client");
      await rpaClient2.resolveAccountPlatform(accountId);
      await rpaClient2.saveCookies(accountId, cookies2);
      ctx.body = { ok: true, data: { cookieCount: cookies2.length } };
    } catch (e) {
      ctx.status = 400;
      ctx.body = { ok: false, error: e.message };
    }
  },
  async clearCookies(ctx) {
    try {
      const { accountId } = ctx.params;
      const rpaClient2 = strapi2.plugin("zhao-studio").service("rpa-client");
      await rpaClient2.resolveAccountPlatform(accountId);
      await rpaClient2.clearCookies(accountId);
      ctx.body = { ok: true };
    } catch (e) {
      ctx.status = 400;
      ctx.body = { ok: false, error: e.message };
    }
  },
  /** 扫码登录：返回二维码截图（dataURL），会话在进程内保留 5 分钟 */
  async startLogin(ctx) {
    try {
      const { accountId } = ctx.params;
      const rpaClient2 = strapi2.plugin("zhao-studio").service("rpa-client");
      const data2 = await rpaClient2.openLoginSession(accountId);
      ctx.body = { ok: true, data: data2 };
    } catch (e) {
      ctx.status = 400;
      ctx.body = { ok: false, error: e.message };
    }
  },
  /** 扫码完成后抓取并保存 cookie */
  async finishLogin(ctx) {
    try {
      const { accountId } = ctx.params;
      const rpaClient2 = strapi2.plugin("zhao-studio").service("rpa-client");
      const data2 = await rpaClient2.finishLoginSession(accountId);
      ctx.body = { ok: true, data: data2 };
    } catch (e) {
      ctx.status = 400;
      ctx.body = { ok: false, error: e.message };
    }
  },
  async cancelLogin(ctx) {
    try {
      const { accountId } = ctx.params;
      const rpaClient2 = strapi2.plugin("zhao-studio").service("rpa-client");
      await rpaClient2.closeLoginSession(accountId);
      ctx.body = { ok: true };
    } catch (e) {
      ctx.status = 400;
      ctx.body = { ok: false, error: e.message };
    }
  }
});
const controllers = {
  collect: collect$1,
  draft,
  publish: publish$1,
  "publish-video": publishVideo$1,
  "publish-gallery": publishGallery$1,
  "internal-api": internalApi$1,
  ai,
  analytics: analytics$1,
  "knowledge-index": knowledgeIndex,
  "browser-log": browserLog$1,
  "stat-summary": statSummary$1,
  "sync-event-api": syncEventApi,
  "promo-channel": promoChannel$2,
  "promo-campaign": promoCampaign$2,
  "ab-test": abTest$1,
  "channel-report": channelReport$1,
  ad: ad$1,
  "poster": poster$1,
  oauth,
  rpa
};
const adminRoutes = () => ({
  type: "admin",
  routes: []
});
const publicRoute = (method, path2, handler) => ({
  method,
  path: `/v1${path2}`,
  handler,
  config: { auth: false }
});
const adminRoute = (method, path2, handler, permission) => ({
  method,
  path: `/v1/admin${path2}`,
  handler,
  config: {
    auth: false,
    policies: [
      "plugin::zhao-auth.is-authenticated",
      { name: "plugin::zhao-auth.has-permission", config: { action: permission } },
      "plugin::zhao-auth.has-channel-scope",
      "plugin::zhao-auth.has-tenant-access"
    ]
  }
});
const contentApiRoutes = () => ({
  type: "content-api",
  routes: [
    publicRoute("GET", "/articles", "internal-api.listArticles"),
    publicRoute("GET", "/articles/:id", "internal-api.getArticle"),
    publicRoute("GET", "/articles/search", "internal-api.searchArticles"),
    publicRoute("GET", "/categories", "internal-api.getCategories"),
    publicRoute("GET", "/channels", "internal-api.getChannels"),
    publicRoute("POST", "/analytics/page-view", "analytics.trackPageView"),
    publicRoute("POST", "/analytics/invite-view", "analytics.trackInviteView"),
    publicRoute("POST", "/analytics/ad-click", "analytics.trackAdClick"),
    publicRoute("POST", "/analytics/read-behavior", "analytics.trackReadBehavior"),
    publicRoute("POST", "/analytics/user-register", "analytics.trackUserRegister"),
    adminRoute("GET", "/sources", "collect.listSources", "zhao-studio.collect-source.manage"),
    adminRoute("POST", "/sources", "collect.createSource", "zhao-studio.collect-source.manage"),
    adminRoute("PUT", "/sources/:id", "collect.updateSource", "zhao-studio.collect-source.manage"),
    adminRoute("DELETE", "/sources/:id", "collect.deleteSource", "zhao-studio.collect-source.manage"),
    adminRoute("POST", "/tasks", "collect.createTask", "zhao-studio.collect-task.manage"),
    adminRoute("GET", "/tasks", "collect.listTasks", "zhao-studio.collect-task.manage"),
    adminRoute("GET", "/tasks/:id", "collect.getTask", "zhao-studio.collect-task.manage"),
    adminRoute("POST", "/tasks/:taskId/content", "collect.fetchSelectedContent", "zhao-studio.collect-task.manage"),
    adminRoute("POST", "/tasks/:taskId/confirm", "collect.confirmImport", "zhao-studio.collect-task.manage"),
    adminRoute("GET", "/platforms", "publish.listPlatforms", "zhao-studio.publish-platform.manage"),
    adminRoute("POST", "/platforms", "publish.createPlatform", "zhao-studio.publish-platform.manage"),
    adminRoute("PUT", "/platforms/:id", "publish.updatePlatform", "zhao-studio.publish-platform.manage"),
    adminRoute("DELETE", "/platforms/:id", "publish.deletePlatform", "zhao-studio.publish-platform.manage"),
    adminRoute("GET", "/accounts", "publish.listAccounts", "zhao-studio.publish-account.manage"),
    adminRoute("POST", "/accounts", "publish.createAccount", "zhao-studio.publish-account.manage"),
    adminRoute("PUT", "/accounts/:id", "publish.updateAccount", "zhao-studio.publish-account.manage"),
    adminRoute("DELETE", "/accounts/:id", "publish.deleteAccount", "zhao-studio.publish-account.manage"),
    adminRoute("POST", "/articles/:articleId/publish", "publish.publishArticle", "zhao-studio.publish.publish"),
    adminRoute("POST", "/videos/:videoId/publish", "publish.publishVideo", "zhao-studio.publish.publish"),
    adminRoute("POST", "/galleries/:galleryId/publish", "publish.publishGallery", "zhao-studio.publish.publish"),
    adminRoute("POST", "/publish/content", "publish.publishContent", "zhao-studio.publish.publish"),
    // ============ publish-video CRUD ============
    adminRoute("GET", "/publish-videos", "publish-video.list", "zhao-studio.publish-video.manage"),
    adminRoute("GET", "/publish-videos/:id", "publish-video.findOne", "zhao-studio.publish-video.manage"),
    adminRoute("POST", "/publish-videos", "publish-video.create", "zhao-studio.publish-video.manage"),
    adminRoute("PUT", "/publish-videos/:id", "publish-video.update", "zhao-studio.publish-video.manage"),
    adminRoute("DELETE", "/publish-videos/:id", "publish-video.delete", "zhao-studio.publish-video.manage"),
    // ============ publish-gallery CRUD ============
    adminRoute("GET", "/publish-galleries", "publish-gallery.list", "zhao-studio.publish-gallery.manage"),
    adminRoute("GET", "/publish-galleries/:id", "publish-gallery.findOne", "zhao-studio.publish-gallery.manage"),
    adminRoute("POST", "/publish-galleries", "publish-gallery.create", "zhao-studio.publish-gallery.manage"),
    adminRoute("PUT", "/publish-galleries/:id", "publish-gallery.update", "zhao-studio.publish-gallery.manage"),
    adminRoute("DELETE", "/publish-galleries/:id", "publish-gallery.delete", "zhao-studio.publish-gallery.manage"),
    adminRoute("GET", "/records", "publish.listRecords", "zhao-studio.publish-record.manage"),
    adminRoute("GET", "/records/:recordId", "publish.getRecordDetail", "zhao-studio.publish-record.manage"),
    adminRoute("POST", "/records/:recordId/retry", "publish.retryPublish", "zhao-studio.publish-record.manage"),
    adminRoute("POST", "/articles/:articleId/sync", "publish.syncStatus", "zhao-studio.publish-record.manage"),
    // ============ 定时发布（P2 新增） ============
    adminRoute("POST", "/schedules", "publish.createSchedule", "zhao-studio.publish.publish"),
    adminRoute("GET", "/schedules", "publish.listSchedules", "zhao-studio.publish-record.manage"),
    adminRoute("GET", "/schedules/:id", "publish.findOneSchedule", "zhao-studio.publish-record.manage"),
    adminRoute("POST", "/schedules/:id/cancel", "publish.cancelSchedule", "zhao-studio.publish.publish"),
    // ============ P3 基础补齐 ============
    adminRoute("GET", "/oauth/douyin-schema/:recordId", "publish.getDouyinSchema", "zhao-studio.publish-record.manage"),
    adminRoute("POST", "/publish/preview", "publish.previewPublish", "zhao-studio.publish.publish"),
    adminRoute("GET", "/ai/config", "ai.getConfig", "zhao-studio.ai.manage"),
    adminRoute("POST", "/ai/config", "ai.updateConfig", "zhao-studio.ai.manage"),
    adminRoute("POST", "/ai/test", "ai.testConnection", "zhao-studio.ai.manage"),
    adminRoute("POST", "/ai/articles/:articleId/summary", "ai.generateSummary", "zhao-studio.ai.manage"),
    adminRoute("POST", "/ai/articles/:articleId/title", "ai.optimizeTitle", "zhao-studio.ai.manage"),
    adminRoute("POST", "/ai/articles/:articleId/rewrite", "ai.rewriteContent", "zhao-studio.ai.manage"),
    adminRoute("POST", "/ai/articles/:articleId/convert", "ai.convertLanguage", "zhao-studio.ai.manage"),
    adminRoute("POST", "/ai/chat", "ai.chat", "zhao-studio.ai.manage"),
    adminRoute("GET", "/ad-slots", "analytics.listAdSlots", "zhao-studio.ad-slot.manage"),
    adminRoute("POST", "/ad-slots", "analytics.createAdSlot", "zhao-studio.ad-slot.manage"),
    adminRoute("PUT", "/ad-slots/:id", "analytics.updateAdSlot", "zhao-studio.ad-slot.manage"),
    adminRoute("DELETE", "/ad-slots/:id", "analytics.deleteAdSlot", "zhao-studio.ad-slot.manage"),
    adminRoute("GET", "/stats/overview", "analytics.getOverview", "zhao-studio.stat-summary.view"),
    adminRoute("GET", "/stats/articles", "analytics.getArticleStats", "zhao-studio.stat-summary.view"),
    adminRoute("GET", "/stats/ad-slots", "analytics.getAdSlotStats", "zhao-studio.stat-summary.view"),
    adminRoute("GET", "/stats/devices", "analytics.getDeviceStats", "zhao-studio.stat-summary.view"),
    adminRoute("GET", "/stats/regions", "analytics.getRegionStats", "zhao-studio.stat-summary.view"),
    adminRoute("GET", "/stats/users", "analytics.getUserStats", "zhao-studio.stat-summary.view"),
    // 草稿文章 admin CRUD
    adminRoute("GET", "/articles", "draft.list", "zhao-studio.article-draft.manage"),
    adminRoute("GET", "/articles/:id", "draft.findOne", "zhao-studio.article-draft.manage"),
    adminRoute("POST", "/articles", "draft.create", "zhao-studio.article-draft.manage"),
    adminRoute("PUT", "/articles/:id", "draft.update", "zhao-studio.article-draft.manage"),
    adminRoute("DELETE", "/articles/:id", "draft.delete", "zhao-studio.article-draft.manage"),
    // knowledge-index CRUD
    adminRoute("GET", "/knowledge-indices", "knowledge-index.list", "zhao-studio.knowledge-index.manage"),
    adminRoute("GET", "/knowledge-indices/:id", "knowledge-index.findOne", "zhao-studio.knowledge-index.manage"),
    adminRoute("POST", "/knowledge-indices", "knowledge-index.create", "zhao-studio.knowledge-index.manage"),
    adminRoute("PUT", "/knowledge-indices/:id", "knowledge-index.update", "zhao-studio.knowledge-index.manage"),
    adminRoute("DELETE", "/knowledge-indices/:id", "knowledge-index.delete", "zhao-studio.knowledge-index.manage"),
    // browser-log 查询
    adminRoute("GET", "/browser-logs", "browser-log.list", "zhao-studio.browser-log.view"),
    adminRoute("GET", "/browser-logs/:id", "browser-log.findOne", "zhao-studio.browser-log.view"),
    // stat-summary 查询
    adminRoute("GET", "/stat-summaries", "stat-summary.list", "zhao-studio.stat-summary.view"),
    adminRoute("GET", "/stat-summaries/:id", "stat-summary.findOne", "zhao-studio.stat-summary.view"),
    // 详情查询补全
    adminRoute("GET", "/sources/:id", "collect.findOne", "zhao-studio.collect-source.manage"),
    adminRoute("GET", "/records/:id", "publish.findOne", "zhao-studio.publish-record.manage"),
    adminRoute("GET", "/platforms/:id", "publish.findOnePlatform", "zhao-studio.publish-platform.manage"),
    adminRoute("GET", "/accounts/:id", "publish.findOneAccount", "zhao-studio.publish-account.manage"),
    adminRoute("GET", "/ad-slots/:id", "analytics.findOneAdSlot", "zhao-studio.ad-slot.manage"),
    // 同步事件 admin 路由
    adminRoute("GET", "/sync-events", "sync-event-api.list", "zhao-studio.sync-event.manage"),
    adminRoute("GET", "/sync-events/:documentId", "sync-event-api.findOne", "zhao-studio.sync-event.manage"),
    adminRoute("POST", "/sync-events/:documentId/resolve", "sync-event-api.resolve", "zhao-studio.sync-event.resolve"),
    // webhook 公开路由（zhao-website → zhao-studio）
    publicRoute("POST", "/webhooks/sync-event", "sync-event-api.createFromWebhook"),
    // ============ 推广渠道模块 ============
    adminRoute("GET", "/channels", "promo-channel.list", "zhao-studio.promo-channel.manage"),
    adminRoute("POST", "/channels", "promo-channel.create", "zhao-studio.promo-channel.manage"),
    adminRoute("GET", "/channels/:id", "promo-channel.findOne", "zhao-studio.promo-channel.manage"),
    adminRoute("PUT", "/channels/:id", "promo-channel.update", "zhao-studio.promo-channel.manage"),
    adminRoute("DELETE", "/channels/:id", "promo-channel.delete", "zhao-studio.promo-channel.manage"),
    adminRoute("GET", "/campaigns", "promo-campaign.list", "zhao-studio.promo-campaign.manage"),
    adminRoute("POST", "/campaigns", "promo-campaign.create", "zhao-studio.promo-campaign.manage"),
    adminRoute("GET", "/campaigns/:id", "promo-campaign.findOne", "zhao-studio.promo-campaign.manage"),
    adminRoute("PUT", "/campaigns/:id", "promo-campaign.update", "zhao-studio.promo-campaign.manage"),
    adminRoute("DELETE", "/campaigns/:id", "promo-campaign.delete", "zhao-studio.promo-campaign.manage"),
    adminRoute("GET", "/experiments", "ab-test.list", "zhao-studio.ab-experiment.manage"),
    adminRoute("POST", "/experiments", "ab-test.create", "zhao-studio.ab-experiment.manage"),
    adminRoute("GET", "/experiments/:id", "ab-test.findOne", "zhao-studio.ab-experiment.manage"),
    adminRoute("PUT", "/experiments/:id/start", "ab-test.start", "zhao-studio.ab-experiment.start"),
    adminRoute("PUT", "/experiments/:id/stop", "ab-test.stop", "zhao-studio.ab-experiment.stop"),
    adminRoute("GET", "/experiments/:id/report", "ab-test.report", "zhao-studio.ab-experiment.manage"),
    adminRoute("GET", "/channel-report", "channel-report.getChannelReport", "zhao-studio.channel-report.view"),
    // 公开路由：A/B 变体选择
    publicRoute("GET", "/variants/pick", "ab-test.pickVariant"),
    // ============ 广告展示管理 ============
    publicRoute("GET", "/ads/zones/:position", "ad.getZoneByPosition"),
    publicRoute("GET", "/ads/zones", "ad.getAllZones"),
    adminRoute("GET", "/ad-zones", "ad.listZones", "zhao-studio.ad-zone.manage"),
    adminRoute("POST", "/ad-zones", "ad.createZone", "zhao-studio.ad-zone.manage"),
    adminRoute("GET", "/ad-zones/:id", "ad.findOneZone", "zhao-studio.ad-zone.manage"),
    adminRoute("PUT", "/ad-zones/:id", "ad.updateZone", "zhao-studio.ad-zone.manage"),
    adminRoute("DELETE", "/ad-zones/:id", "ad.deleteZone", "zhao-studio.ad-zone.manage"),
    adminRoute("GET", "/ad-contents", "ad.listContents", "zhao-studio.ad-content.manage"),
    adminRoute("POST", "/ad-contents", "ad.createContent", "zhao-studio.ad-content.manage"),
    adminRoute("GET", "/ad-contents/:id", "ad.findOneContent", "zhao-studio.ad-content.manage"),
    adminRoute("PUT", "/ad-contents/:id", "ad.updateContent", "zhao-studio.ad-content.manage"),
    adminRoute("DELETE", "/ad-contents/:id", "ad.deleteContent", "zhao-studio.ad-content.manage"),
    // ============ 海报模板管理 ============
    publicRoute("GET", "/posters/templates/:code", "poster.getTemplate"),
    publicRoute("POST", "/posters/render", "poster.resolveTemplate"),
    publicRoute("POST", "/posters/seed", "poster.seedTemplates"),
    adminRoute("GET", "/poster-templates", "poster.listTemplates", "zhao-studio.poster-template.manage"),
    adminRoute("POST", "/poster-templates", "poster.createTemplate", "zhao-studio.poster-template.manage"),
    adminRoute("GET", "/poster-templates/:id", "poster.findOneTemplate", "zhao-studio.poster-template.manage"),
    adminRoute("PUT", "/poster-templates/:id", "poster.updateTemplate", "zhao-studio.poster-template.manage"),
    adminRoute("DELETE", "/poster-templates/:id", "poster.deleteTemplate", "zhao-studio.poster-template.manage"),
    adminRoute("POST", "/poster-templates/:id/clone", "poster.cloneTemplate", "zhao-studio.poster-template.manage"),
    adminRoute("PUT", "/poster-templates/:id/elements", "poster.batchSaveElements", "zhao-studio.poster-template.manage"),
    adminRoute("GET", "/poster-elements", "poster.listElements", "zhao-studio.poster-element.manage"),
    adminRoute("POST", "/poster-elements", "poster.createElement", "zhao-studio.poster-element.manage"),
    adminRoute("PUT", "/poster-elements/:id", "poster.updateElement", "zhao-studio.poster-element.manage"),
    adminRoute("DELETE", "/poster-elements/:id", "poster.deleteElement", "zhao-studio.poster-element.manage"),
    // ============ OAuth 授权路由 ============
    adminRoute("GET", "/oauth/authorize/:accountId", "oauth.getAuthorizeUrl", "zhao-studio.publish-account.manage"),
    adminRoute("GET", "/oauth/status/:accountId", "oauth.getStatus", "zhao-studio.publish-account.manage"),
    adminRoute("POST", "/oauth/revoke/:accountId", "oauth.revoke", "zhao-studio.publish-account.manage"),
    publicRoute("GET", "/oauth/callback/:platformType", "oauth.handleCallback"),
    // ============ RPA cookie 录入链路（xiaohongshu / toutiao） ============
    adminRoute("GET", "/rpa/cookies/:accountId", "rpa.getCookiesStatus", "zhao-studio.publish-account.manage"),
    adminRoute("POST", "/rpa/cookies/:accountId", "rpa.saveCookies", "zhao-studio.publish-account.manage"),
    adminRoute("DELETE", "/rpa/cookies/:accountId", "rpa.clearCookies", "zhao-studio.publish-account.manage"),
    adminRoute("POST", "/rpa/login/:accountId", "rpa.startLogin", "zhao-studio.publish-account.manage"),
    adminRoute("POST", "/rpa/login/:accountId/finish", "rpa.finishLogin", "zhao-studio.publish-account.manage"),
    adminRoute("POST", "/rpa/login/:accountId/cancel", "rpa.cancelLogin", "zhao-studio.publish-account.manage")
  ]
});
const routes = {
  admin: {
    type: "admin",
    routes: adminRoutes().routes
  },
  "content-api": {
    type: "content-api",
    routes: contentApiRoutes().routes
  }
};
const collect = ({ strapi: strapi2 }) => ({
  async createTask(sourceId) {
    const scraper2 = strapi2.plugin("zhao-studio").service("scraper");
    const titles = await scraper2.fetchTitles(sourceId);
    const task = await strapi2.documents("plugin::zhao-studio.collect-task").create({
      data: {
        source: sourceId,
        titles,
        status: "waiting_selection"
      }
    });
    await strapi2.documents("plugin::zhao-studio.collect-source").update({
      documentId: sourceId,
      data: {
        lastCollectedAt: /* @__PURE__ */ new Date()
      }
    });
    return task;
  },
  async fetchSelectedContent(taskId, selectedTitles) {
    const task = await strapi2.documents("plugin::zhao-studio.collect-task").findOne({ documentId: taskId });
    if (!task) {
      throw new Error("采集任务不存在");
    }
    await strapi2.documents("plugin::zhao-studio.collect-task").update({
      documentId: taskId,
      data: {
        status: "fetching_content"
      }
    });
    const scraper2 = strapi2.plugin("zhao-studio").service("scraper");
    const qualityService = strapi2.plugin("zhao-studio").service("quality");
    const contents2 = [];
    for (const titleUrl of selectedTitles) {
      try {
        const content = await scraper2.fetchContent(titleUrl, task.source.documentId);
        const qualityScore = qualityService.calculateQuality(content);
        contents2.push({
          title: content.title,
          content: content.body,
          sourceUrl: titleUrl,
          sourceAuthor: content.author,
          sourcePublishedAt: content.date,
          images: content.images,
          qualityScore
        });
      } catch (error) {
        contents2.push({
          title: "",
          content: "",
          sourceUrl: titleUrl,
          error: error.message,
          qualityScore: { total: 0, details: {} }
        });
      }
    }
    await strapi2.documents("plugin::zhao-studio.collect-task").update({
      documentId: taskId,
      data: {
        selectedTitles: contents2,
        status: "completed"
      }
    });
    return contents2;
  },
  async confirmImport(taskId, confirmedContents) {
    const task = await strapi2.documents("plugin::zhao-studio.collect-task").findOne({ documentId: taskId });
    if (!task) {
      throw new Error("采集任务不存在");
    }
    const qualityService = strapi2.plugin("zhao-studio").service("quality");
    const importedArticles = [];
    for (const content of confirmedContents) {
      if (content.error) {
        continue;
      }
      const isAcceptable = qualityService.isQualityAcceptable(content.qualityScore);
      if (!isAcceptable) {
        continue;
      }
      const article = await strapi2.documents("plugin::zhao-studio.article-draft").create({
        data: {
          title: content.title,
          content: content.content,
          sourceUrl: content.sourceUrl,
          sourceAuthor: content.sourceAuthor,
          sourcePublishedAt: content.sourcePublishedAt,
          status: "draft",
          category: "",
          aiProcessed: false
        }
      });
      importedArticles.push(article);
    }
    await strapi2.documents("plugin::zhao-studio.collect-task").update({
      documentId: taskId,
      data: {
        status: "completed"
      }
    });
    return { imported: importedArticles.length, articles: importedArticles };
  }
});
function bind(fn, thisArg) {
  return function wrap2() {
    return fn.apply(thisArg, arguments);
  };
}
const { toString: toString$1 } = Object.prototype;
const { getPrototypeOf } = Object;
const { iterator, toStringTag } = Symbol;
const hasOwnProperty = (({ hasOwnProperty: hasOwnProperty2 }) => (obj, prop2) => hasOwnProperty2.call(obj, prop2))(Object.prototype);
const hasOwnInPrototypeChain = (thing, prop2) => {
  let obj = thing;
  const seen = [];
  while (obj != null && obj !== Object.prototype) {
    if (seen.indexOf(obj) !== -1) {
      return false;
    }
    seen.push(obj);
    if (hasOwnProperty(obj, prop2)) {
      return true;
    }
    obj = getPrototypeOf(obj);
  }
  return false;
};
const getSafeProp = (obj, prop2) => obj != null && hasOwnInPrototypeChain(obj, prop2) ? obj[prop2] : void 0;
const kindOf = /* @__PURE__ */ ((cache) => (thing) => {
  const str = toString$1.call(thing);
  return cache[str] || (cache[str] = str.slice(8, -1).toLowerCase());
})(/* @__PURE__ */ Object.create(null));
const kindOfTest = (type) => {
  type = type.toLowerCase();
  return (thing) => kindOf(thing) === type;
};
const typeOfTest = (type) => (thing) => typeof thing === type;
const { isArray } = Array;
const isUndefined = typeOfTest("undefined");
function isBuffer(val2) {
  return val2 !== null && !isUndefined(val2) && val2.constructor !== null && !isUndefined(val2.constructor) && isFunction$1(val2.constructor.isBuffer) && val2.constructor.isBuffer(val2);
}
const isArrayBuffer = kindOfTest("ArrayBuffer");
function isArrayBufferView(val2) {
  let result;
  if (typeof ArrayBuffer !== "undefined" && ArrayBuffer.isView) {
    result = ArrayBuffer.isView(val2);
  } else {
    result = val2 && val2.buffer && isArrayBuffer(val2.buffer);
  }
  return result;
}
const isString = typeOfTest("string");
const isFunction$1 = typeOfTest("function");
const isNumber$2 = typeOfTest("number");
const isObject = (thing) => thing !== null && typeof thing === "object";
const isBoolean = (thing) => thing === true || thing === false;
const isPlainObject = (val2) => {
  if (!isObject(val2)) {
    return false;
  }
  const prototype2 = getPrototypeOf(val2);
  return (prototype2 === null || prototype2 === Object.prototype || getPrototypeOf(prototype2) === null) && // Treat any genuine (non-Object.prototype-polluted) Symbol.toStringTag or
  // Symbol.iterator as evidence the value is a tagged/iterable type rather
  // than a plain object, while ignoring keys injected onto Object.prototype.
  !hasOwnInPrototypeChain(val2, toStringTag) && !hasOwnInPrototypeChain(val2, iterator);
};
const isEmptyObject = (val2) => {
  if (!isObject(val2) || isBuffer(val2)) {
    return false;
  }
  try {
    return Object.keys(val2).length === 0 && Object.getPrototypeOf(val2) === Object.prototype;
  } catch (e) {
    return false;
  }
};
const isDate = kindOfTest("Date");
const isFile = kindOfTest("File");
const isReactNativeBlob = (value) => {
  return !!(value && typeof value.uri !== "undefined");
};
const isReactNative = (formData) => formData && typeof formData.getParts !== "undefined";
const isBlob = kindOfTest("Blob");
const isFileList = kindOfTest("FileList");
const isStream = (val2) => isObject(val2) && isFunction$1(val2.pipe);
function getGlobal() {
  if (typeof globalThis !== "undefined") return globalThis;
  if (typeof self !== "undefined") return self;
  if (typeof window !== "undefined") return window;
  if (typeof global !== "undefined") return global;
  return {};
}
const G = getGlobal();
const FormDataCtor = typeof G.FormData !== "undefined" ? G.FormData : void 0;
const isFormData = (thing) => {
  if (!thing) return false;
  if (FormDataCtor && thing instanceof FormDataCtor) return true;
  const proto = getPrototypeOf(thing);
  if (!proto || proto === Object.prototype) return false;
  if (!isFunction$1(thing.append)) return false;
  const kind2 = kindOf(thing);
  return kind2 === "formdata" || // detect form-data instance
  kind2 === "object" && isFunction$1(thing.toString) && thing.toString() === "[object FormData]";
};
const isURLSearchParams = kindOfTest("URLSearchParams");
const [isReadableStream, isRequest, isResponse, isHeaders] = [
  "ReadableStream",
  "Request",
  "Response",
  "Headers"
].map(kindOfTest);
const trim = (str) => {
  return str.trim ? str.trim() : str.replace(/^[\s\uFEFF\xA0]+|[\s\uFEFF\xA0]+$/g, "");
};
function forEach(obj, fn, { allOwnKeys = false } = {}) {
  if (obj === null || typeof obj === "undefined") {
    return;
  }
  let i;
  let l;
  if (typeof obj !== "object") {
    obj = [obj];
  }
  if (isArray(obj)) {
    for (i = 0, l = obj.length; i < l; i++) {
      fn.call(null, obj[i], i, obj);
    }
  } else {
    if (isBuffer(obj)) {
      return;
    }
    const keys = allOwnKeys ? Object.getOwnPropertyNames(obj) : Object.keys(obj);
    const len = keys.length;
    let key;
    for (i = 0; i < len; i++) {
      key = keys[i];
      fn.call(null, obj[key], key, obj);
    }
  }
}
function findKey(obj, key) {
  if (isBuffer(obj)) {
    return null;
  }
  key = key.toLowerCase();
  const keys = Object.keys(obj);
  let i = keys.length;
  let _key;
  while (i-- > 0) {
    _key = keys[i];
    if (key === _key.toLowerCase()) {
      return _key;
    }
  }
  return null;
}
const _global = (() => {
  if (typeof globalThis !== "undefined") return globalThis;
  return typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : global;
})();
const isContextDefined = (context) => !isUndefined(context) && context !== _global;
function merge$1(...objs) {
  const { caseless, skipUndefined } = isContextDefined(this) && this || {};
  const result = {};
  const assignValue = (val2, key) => {
    if (key === "__proto__" || key === "constructor" || key === "prototype") {
      return;
    }
    const targetKey = caseless && typeof key === "string" && findKey(result, key) || key;
    const existing = hasOwnProperty(result, targetKey) ? result[targetKey] : void 0;
    if (isPlainObject(existing) && isPlainObject(val2)) {
      result[targetKey] = merge$1(existing, val2);
    } else if (isPlainObject(val2)) {
      result[targetKey] = merge$1({}, val2);
    } else if (isArray(val2)) {
      result[targetKey] = val2.slice();
    } else if (!skipUndefined || !isUndefined(val2)) {
      result[targetKey] = val2;
    }
  };
  for (let i = 0, l = objs.length; i < l; i++) {
    const source = objs[i];
    if (!source || isBuffer(source)) {
      continue;
    }
    forEach(source, assignValue);
    if (typeof source !== "object" || isArray(source)) {
      continue;
    }
    const symbols = Object.getOwnPropertySymbols(source);
    for (let j = 0; j < symbols.length; j++) {
      const symbol = symbols[j];
      if (propertyIsEnumerable.call(source, symbol)) {
        assignValue(source[symbol], symbol);
      }
    }
  }
  return result;
}
const extend = (a, b, thisArg, { allOwnKeys } = {}) => {
  forEach(
    b,
    (val2, key) => {
      if (thisArg && isFunction$1(val2)) {
        Object.defineProperty(a, key, {
          // Null-proto descriptor so a polluted Object.prototype.get cannot
          // hijack defineProperty's accessor-vs-data resolution.
          __proto__: null,
          value: bind(val2, thisArg),
          writable: true,
          enumerable: true,
          configurable: true
        });
      } else {
        Object.defineProperty(a, key, {
          __proto__: null,
          value: val2,
          writable: true,
          enumerable: true,
          configurable: true
        });
      }
    },
    { allOwnKeys }
  );
  return a;
};
const stripBOM = (content) => {
  if (content.charCodeAt(0) === 65279) {
    content = content.slice(1);
  }
  return content;
};
const inherits = (constructor, superConstructor, props, descriptors) => {
  constructor.prototype = Object.create(superConstructor.prototype, descriptors);
  Object.defineProperty(constructor.prototype, "constructor", {
    __proto__: null,
    value: constructor,
    writable: true,
    enumerable: false,
    configurable: true
  });
  Object.defineProperty(constructor, "super", {
    __proto__: null,
    value: superConstructor.prototype
  });
  props && Object.assign(constructor.prototype, props);
};
const toFlatObject = (sourceObj, destObj, filter3, propFilter) => {
  let props;
  let i;
  let prop2;
  const merged = {};
  destObj = destObj || {};
  if (sourceObj == null) return destObj;
  do {
    props = Object.getOwnPropertyNames(sourceObj);
    i = props.length;
    while (i-- > 0) {
      prop2 = props[i];
      if ((!propFilter || propFilter(prop2, sourceObj, destObj)) && !merged[prop2]) {
        destObj[prop2] = sourceObj[prop2];
        merged[prop2] = true;
      }
    }
    sourceObj = filter3 !== false && getPrototypeOf(sourceObj);
  } while (sourceObj && (!filter3 || filter3(sourceObj, destObj)) && sourceObj !== Object.prototype);
  return destObj;
};
const endsWith = (str, searchString, position) => {
  str = String(str);
  if (position === void 0 || position > str.length) {
    position = str.length;
  }
  position -= searchString.length;
  const lastIndex = str.indexOf(searchString, position);
  return lastIndex !== -1 && lastIndex === position;
};
const toArray$1 = (thing) => {
  if (!thing) return null;
  if (isArray(thing)) return thing;
  let i = thing.length;
  if (!isNumber$2(i)) return null;
  const arr = new Array(i);
  while (i-- > 0) {
    arr[i] = thing[i];
  }
  return arr;
};
const isTypedArray = /* @__PURE__ */ ((TypedArray) => {
  return (thing) => {
    return TypedArray && thing instanceof TypedArray;
  };
})(typeof Uint8Array !== "undefined" && getPrototypeOf(Uint8Array));
const forEachEntry = (obj, fn) => {
  const generator = obj && obj[iterator];
  const _iterator = generator.call(obj);
  let result;
  while ((result = _iterator.next()) && !result.done) {
    const pair = result.value;
    fn.call(obj, pair[0], pair[1]);
  }
};
const matchAll = (regExp, str) => {
  let matches;
  const arr = [];
  while ((matches = regExp.exec(str)) !== null) {
    arr.push(matches);
  }
  return arr;
};
const isHTMLForm = kindOfTest("HTMLFormElement");
const toCamelCase = (str) => {
  return str.toLowerCase().replace(/[-_\s]([a-z\d])(\w*)/g, function replacer(m, p1, p2) {
    return p1.toUpperCase() + p2;
  });
};
const { propertyIsEnumerable } = Object.prototype;
const isRegExp = kindOfTest("RegExp");
const reduceDescriptors = (obj, reducer) => {
  const descriptors = Object.getOwnPropertyDescriptors(obj);
  const reducedDescriptors = {};
  forEach(descriptors, (descriptor, name) => {
    let ret;
    if ((ret = reducer(descriptor, name, obj)) !== false) {
      reducedDescriptors[name] = ret || descriptor;
    }
  });
  Object.defineProperties(obj, reducedDescriptors);
};
const freezeMethods = (obj) => {
  reduceDescriptors(obj, (descriptor, name) => {
    if (isFunction$1(obj) && ["arguments", "caller", "callee"].includes(name)) {
      return false;
    }
    const value = obj[name];
    if (!isFunction$1(value)) return;
    descriptor.enumerable = false;
    if ("writable" in descriptor) {
      descriptor.writable = false;
      return;
    }
    if (!descriptor.set) {
      descriptor.set = () => {
        throw Error("Can not rewrite read-only method '" + name + "'");
      };
    }
  });
};
const toObjectSet = (arrayOrString, delimiter) => {
  const obj = {};
  const define = (arr) => {
    arr.forEach((value) => {
      obj[value] = true;
    });
  };
  isArray(arrayOrString) ? define(arrayOrString) : define(String(arrayOrString).split(delimiter));
  return obj;
};
const noop = () => {
};
const toFiniteNumber = (value, defaultValue) => {
  return value != null && Number.isFinite(value = +value) ? value : defaultValue;
};
function isSpecCompliantForm(thing) {
  return !!(thing && isFunction$1(thing.append) && thing[toStringTag] === "FormData" && thing[iterator]);
}
const toJSONObject = (obj) => {
  const visited = /* @__PURE__ */ new WeakSet();
  const visit = (source) => {
    if (isObject(source)) {
      if (visited.has(source)) {
        return;
      }
      if (isBuffer(source)) {
        return source;
      }
      if (!("toJSON" in source)) {
        visited.add(source);
        const target = isArray(source) ? [] : {};
        forEach(source, (value, key) => {
          const reducedValue = visit(value);
          !isUndefined(reducedValue) && (target[key] = reducedValue);
        });
        visited.delete(source);
        return target;
      }
    }
    return source;
  };
  return visit(obj);
};
const isAsyncFn = kindOfTest("AsyncFunction");
const isThenable = (thing) => thing && (isObject(thing) || isFunction$1(thing)) && isFunction$1(thing.then) && isFunction$1(thing.catch);
const _setImmediate = ((setImmediateSupported, postMessageSupported) => {
  if (setImmediateSupported) {
    return setImmediate;
  }
  return postMessageSupported ? ((token, callbacks) => {
    _global.addEventListener(
      "message",
      ({ source, data: data2 }) => {
        if (source === _global && data2 === token) {
          callbacks.length && callbacks.shift()();
        }
      },
      false
    );
    return (cb) => {
      callbacks.push(cb);
      _global.postMessage(token, "*");
    };
  })(`axios@${Math.random()}`, []) : (cb) => setTimeout(cb);
})(typeof setImmediate === "function", isFunction$1(_global.postMessage));
const asap = typeof queueMicrotask !== "undefined" ? queueMicrotask.bind(_global) : typeof process !== "undefined" && process.nextTick || _setImmediate;
const isIterable = (thing) => thing != null && isFunction$1(thing[iterator]);
const isSafeIterable = (thing) => thing != null && hasOwnInPrototypeChain(thing, iterator) && isIterable(thing);
const utils$1 = {
  isArray,
  isArrayBuffer,
  isBuffer,
  isFormData,
  isArrayBufferView,
  isString,
  isNumber: isNumber$2,
  isBoolean,
  isObject,
  isPlainObject,
  isEmptyObject,
  isReadableStream,
  isRequest,
  isResponse,
  isHeaders,
  isUndefined,
  isDate,
  isFile,
  isReactNativeBlob,
  isReactNative,
  isBlob,
  isRegExp,
  isFunction: isFunction$1,
  isStream,
  isURLSearchParams,
  isTypedArray,
  isFileList,
  forEach,
  merge: merge$1,
  extend,
  trim,
  stripBOM,
  inherits,
  toFlatObject,
  kindOf,
  kindOfTest,
  endsWith,
  toArray: toArray$1,
  forEachEntry,
  matchAll,
  isHTMLForm,
  hasOwnProperty,
  hasOwnProp: hasOwnProperty,
  // an alias to avoid ESLint no-prototype-builtins detection
  hasOwnInPrototypeChain,
  getSafeProp,
  reduceDescriptors,
  freezeMethods,
  toObjectSet,
  toCamelCase,
  noop,
  toFiniteNumber,
  findKey,
  global: _global,
  isContextDefined,
  isSpecCompliantForm,
  toJSONObject,
  isAsyncFn,
  isThenable,
  setImmediate: _setImmediate,
  asap,
  isIterable,
  isSafeIterable
};
const ignoreDuplicateOf = utils$1.toObjectSet([
  "age",
  "authorization",
  "content-length",
  "content-type",
  "etag",
  "expires",
  "from",
  "host",
  "if-modified-since",
  "if-unmodified-since",
  "last-modified",
  "location",
  "max-forwards",
  "proxy-authorization",
  "referer",
  "retry-after",
  "user-agent"
]);
const parseHeaders = (rawHeaders) => {
  const parsed = {};
  let key;
  let val2;
  let i;
  rawHeaders && rawHeaders.split("\n").forEach(function parser(line) {
    i = line.indexOf(":");
    key = line.substring(0, i).trim().toLowerCase();
    val2 = line.substring(i + 1).trim();
    if (!key || parsed[key] && ignoreDuplicateOf[key]) {
      return;
    }
    if (key === "set-cookie") {
      if (parsed[key]) {
        parsed[key].push(val2);
      } else {
        parsed[key] = [val2];
      }
    } else {
      parsed[key] = parsed[key] ? parsed[key] + ", " + val2 : val2;
    }
  });
  return parsed;
};
function trimSPorHTAB(str) {
  let start = 0;
  let end2 = str.length;
  while (start < end2) {
    const code = str.charCodeAt(start);
    if (code !== 9 && code !== 32) {
      break;
    }
    start += 1;
  }
  while (end2 > start) {
    const code = str.charCodeAt(end2 - 1);
    if (code !== 9 && code !== 32) {
      break;
    }
    end2 -= 1;
  }
  return start === 0 && end2 === str.length ? str : str.slice(start, end2);
}
const INVALID_UNICODE_HEADER_VALUE_CHARS = new RegExp("[\\u0000-\\u0008\\u000a-\\u001f\\u007f]+", "g");
const INVALID_BYTE_STRING_HEADER_VALUE_CHARS = new RegExp("[^\\u0009\\u0020-\\u007e\\u0080-\\u00ff]+", "g");
function sanitizeValue(value, invalidChars) {
  if (utils$1.isArray(value)) {
    return value.map((item) => sanitizeValue(item, invalidChars));
  }
  return trimSPorHTAB(String(value).replace(invalidChars, ""));
}
const sanitizeHeaderValue = (value) => sanitizeValue(value, INVALID_UNICODE_HEADER_VALUE_CHARS);
const sanitizeByteStringHeaderValue = (value) => sanitizeValue(value, INVALID_BYTE_STRING_HEADER_VALUE_CHARS);
function toByteStringHeaderObject(headers) {
  const byteStringHeaders = /* @__PURE__ */ Object.create(null);
  utils$1.forEach(headers.toJSON(), (value, header) => {
    byteStringHeaders[header] = sanitizeByteStringHeaderValue(value);
  });
  return byteStringHeaders;
}
const $internals = Symbol("internals");
function normalizeHeader(header) {
  return header && String(header).trim().toLowerCase();
}
function normalizeValue(value) {
  if (value === false || value == null) {
    return value;
  }
  return utils$1.isArray(value) ? value.map(normalizeValue) : sanitizeHeaderValue(String(value));
}
function parseTokens(str) {
  const tokens = /* @__PURE__ */ Object.create(null);
  const tokensRE = /([^\s,;=]+)\s*(?:=\s*([^,;]+))?/g;
  let match;
  while (match = tokensRE.exec(str)) {
    tokens[match[1]] = match[2];
  }
  return tokens;
}
const isValidHeaderName = (str) => /^[-_a-zA-Z0-9^`|~,!#$%&'*+.]+$/.test(str.trim());
function matchHeaderValue(context, value, header, filter3, isHeaderNameFilter) {
  if (utils$1.isFunction(filter3)) {
    return filter3.call(this, value, header);
  }
  if (isHeaderNameFilter) {
    value = header;
  }
  if (!utils$1.isString(value)) return;
  if (utils$1.isString(filter3)) {
    return value.indexOf(filter3) !== -1;
  }
  if (utils$1.isRegExp(filter3)) {
    return filter3.test(value);
  }
}
function formatHeader(header) {
  return header.trim().toLowerCase().replace(/([a-z\d])(\w*)/g, (w, char, str) => {
    return char.toUpperCase() + str;
  });
}
function buildAccessors(obj, header) {
  const accessorName = utils$1.toCamelCase(" " + header);
  ["get", "set", "has"].forEach((methodName) => {
    Object.defineProperty(obj, methodName + accessorName, {
      // Null-proto descriptor so a polluted Object.prototype.get cannot turn
      // this data descriptor into an accessor descriptor on the way in.
      __proto__: null,
      value: function(arg1, arg2, arg3) {
        return this[methodName].call(this, header, arg1, arg2, arg3);
      },
      configurable: true
    });
  });
}
let AxiosHeaders$1 = class AxiosHeaders {
  constructor(headers) {
    headers && this.set(headers);
  }
  set(header, valueOrRewrite, rewrite) {
    const self2 = this;
    function setHeader(_value, _header, _rewrite) {
      const lHeader = normalizeHeader(_header);
      if (!lHeader) {
        return;
      }
      const key = utils$1.findKey(self2, lHeader);
      if (!key || self2[key] === void 0 || _rewrite === true || _rewrite === void 0 && self2[key] !== false) {
        self2[key || _header] = normalizeValue(_value);
      }
    }
    const setHeaders = (headers, _rewrite) => utils$1.forEach(headers, (_value, _header) => setHeader(_value, _header, _rewrite));
    if (utils$1.isPlainObject(header) || header instanceof this.constructor) {
      setHeaders(header, valueOrRewrite);
    } else if (utils$1.isString(header) && (header = header.trim()) && !isValidHeaderName(header)) {
      setHeaders(parseHeaders(header), valueOrRewrite);
    } else if (utils$1.isObject(header) && utils$1.isSafeIterable(header)) {
      let obj = /* @__PURE__ */ Object.create(null), dest, key;
      for (const entry of header) {
        if (!utils$1.isArray(entry)) {
          throw new TypeError("Object iterator must return a key-value pair");
        }
        key = entry[0];
        if (utils$1.hasOwnProp(obj, key)) {
          dest = obj[key];
          obj[key] = utils$1.isArray(dest) ? [...dest, entry[1]] : [dest, entry[1]];
        } else {
          obj[key] = entry[1];
        }
      }
      setHeaders(obj, valueOrRewrite);
    } else {
      header != null && setHeader(valueOrRewrite, header, rewrite);
    }
    return this;
  }
  get(header, parser) {
    header = normalizeHeader(header);
    if (header) {
      const key = utils$1.findKey(this, header);
      if (key) {
        const value = this[key];
        if (!parser) {
          return value;
        }
        if (parser === true) {
          return parseTokens(value);
        }
        if (utils$1.isFunction(parser)) {
          return parser.call(this, value, key);
        }
        if (utils$1.isRegExp(parser)) {
          return parser.exec(value);
        }
        throw new TypeError("parser must be boolean|regexp|function");
      }
    }
  }
  has(header, matcher) {
    header = normalizeHeader(header);
    if (header) {
      const key = utils$1.findKey(this, header);
      return !!(key && this[key] !== void 0 && (!matcher || matchHeaderValue(this, this[key], key, matcher)));
    }
    return false;
  }
  delete(header, matcher) {
    const self2 = this;
    let deleted = false;
    function deleteHeader(_header) {
      _header = normalizeHeader(_header);
      if (_header) {
        const key = utils$1.findKey(self2, _header);
        if (key && (!matcher || matchHeaderValue(self2, self2[key], key, matcher))) {
          delete self2[key];
          deleted = true;
        }
      }
    }
    if (utils$1.isArray(header)) {
      header.forEach(deleteHeader);
    } else {
      deleteHeader(header);
    }
    return deleted;
  }
  clear(matcher) {
    const keys = Object.keys(this);
    let i = keys.length;
    let deleted = false;
    while (i--) {
      const key = keys[i];
      if (!matcher || matchHeaderValue(this, this[key], key, matcher, true)) {
        delete this[key];
        deleted = true;
      }
    }
    return deleted;
  }
  normalize(format) {
    const self2 = this;
    const headers = {};
    utils$1.forEach(this, (value, header) => {
      const key = utils$1.findKey(headers, header);
      if (key) {
        self2[key] = normalizeValue(value);
        delete self2[header];
        return;
      }
      const normalized = format ? formatHeader(header) : String(header).trim();
      if (normalized !== header) {
        delete self2[header];
      }
      self2[normalized] = normalizeValue(value);
      headers[normalized] = true;
    });
    return this;
  }
  concat(...targets) {
    return this.constructor.concat(this, ...targets);
  }
  toJSON(asStrings) {
    const obj = /* @__PURE__ */ Object.create(null);
    utils$1.forEach(this, (value, header) => {
      value != null && value !== false && (obj[header] = asStrings && utils$1.isArray(value) ? value.join(", ") : value);
    });
    return obj;
  }
  [Symbol.iterator]() {
    return Object.entries(this.toJSON())[Symbol.iterator]();
  }
  toString() {
    return Object.entries(this.toJSON()).map(([header, value]) => header + ": " + value).join("\n");
  }
  getSetCookie() {
    return this.get("set-cookie") || [];
  }
  get [Symbol.toStringTag]() {
    return "AxiosHeaders";
  }
  static from(thing) {
    return thing instanceof this ? thing : new this(thing);
  }
  static concat(first2, ...targets) {
    const computed = new this(first2);
    targets.forEach((target) => computed.set(target));
    return computed;
  }
  static accessor(header) {
    const internals = this[$internals] = this[$internals] = {
      accessors: {}
    };
    const accessors = internals.accessors;
    const prototype2 = this.prototype;
    function defineAccessor(_header) {
      const lHeader = normalizeHeader(_header);
      if (!accessors[lHeader]) {
        buildAccessors(prototype2, _header);
        accessors[lHeader] = true;
      }
    }
    utils$1.isArray(header) ? header.forEach(defineAccessor) : defineAccessor(header);
    return this;
  }
};
AxiosHeaders$1.accessor([
  "Content-Type",
  "Content-Length",
  "Accept",
  "Accept-Encoding",
  "User-Agent",
  "Authorization"
]);
utils$1.reduceDescriptors(AxiosHeaders$1.prototype, ({ value }, key) => {
  let mapped = key[0].toUpperCase() + key.slice(1);
  return {
    get: () => value,
    set(headerValue) {
      this[mapped] = headerValue;
    }
  };
});
utils$1.freezeMethods(AxiosHeaders$1);
const REDACTED = "[REDACTED ****]";
function hasOwnOrPrototypeToJSON(source) {
  if (utils$1.hasOwnProp(source, "toJSON")) {
    return true;
  }
  let prototype2 = Object.getPrototypeOf(source);
  while (prototype2 && prototype2 !== Object.prototype) {
    if (utils$1.hasOwnProp(prototype2, "toJSON")) {
      return true;
    }
    prototype2 = Object.getPrototypeOf(prototype2);
  }
  return false;
}
function redactConfig(config2, redactKeys) {
  const lowerKeys = new Set(redactKeys.map((k) => String(k).toLowerCase()));
  const seen = [];
  const visit = (source) => {
    if (source === null || typeof source !== "object") return source;
    if (utils$1.isBuffer(source)) return source;
    if (seen.indexOf(source) !== -1) return void 0;
    if (source instanceof AxiosHeaders$1) {
      source = source.toJSON();
    }
    seen.push(source);
    let result;
    if (utils$1.isArray(source)) {
      result = [];
      source.forEach((v, i) => {
        const reducedValue = visit(v);
        if (!utils$1.isUndefined(reducedValue)) {
          result[i] = reducedValue;
        }
      });
    } else {
      if (!utils$1.isPlainObject(source) && hasOwnOrPrototypeToJSON(source)) {
        seen.pop();
        return source;
      }
      result = /* @__PURE__ */ Object.create(null);
      for (const [key, value] of Object.entries(source)) {
        const reducedValue = lowerKeys.has(key.toLowerCase()) ? REDACTED : visit(value);
        if (!utils$1.isUndefined(reducedValue)) {
          result[key] = reducedValue;
        }
      }
    }
    seen.pop();
    return result;
  };
  return visit(config2);
}
let AxiosError$1 = class AxiosError extends Error {
  static from(error, code, config2, request, response, customProps) {
    const axiosError = new AxiosError(error.message, code || error.code, config2, request, response);
    axiosError.cause = error;
    axiosError.name = error.name;
    if (error.status != null && axiosError.status == null) {
      axiosError.status = error.status;
    }
    customProps && Object.assign(axiosError, customProps);
    return axiosError;
  }
  /**
   * Create an Error with the specified message, config, error code, request and response.
   *
   * @param {string} message The error message.
   * @param {string} [code] The error code (for example, 'ECONNABORTED').
   * @param {Object} [config] The config.
   * @param {Object} [request] The request.
   * @param {Object} [response] The response.
   *
   * @returns {Error} The created error.
   */
  constructor(message, code, config2, request, response) {
    super(message);
    Object.defineProperty(this, "message", {
      // Null-proto descriptor so a polluted Object.prototype.get cannot turn
      // this data descriptor into an accessor descriptor on the way in.
      __proto__: null,
      value: message,
      enumerable: true,
      writable: true,
      configurable: true
    });
    this.name = "AxiosError";
    this.isAxiosError = true;
    code && (this.code = code);
    config2 && (this.config = config2);
    request && (this.request = request);
    if (response) {
      this.response = response;
      this.status = response.status;
    }
  }
  toJSON() {
    const config2 = this.config;
    const redactKeys = config2 && utils$1.hasOwnProp(config2, "redact") ? config2.redact : void 0;
    const serializedConfig = utils$1.isArray(redactKeys) && redactKeys.length > 0 ? redactConfig(config2, redactKeys) : utils$1.toJSONObject(config2);
    return {
      // Standard
      message: this.message,
      name: this.name,
      // Microsoft
      description: this.description,
      number: this.number,
      // Mozilla
      fileName: this.fileName,
      lineNumber: this.lineNumber,
      columnNumber: this.columnNumber,
      stack: this.stack,
      // Axios
      config: serializedConfig,
      code: this.code,
      status: this.status
    };
  }
};
AxiosError$1.ERR_BAD_OPTION_VALUE = "ERR_BAD_OPTION_VALUE";
AxiosError$1.ERR_BAD_OPTION = "ERR_BAD_OPTION";
AxiosError$1.ECONNABORTED = "ECONNABORTED";
AxiosError$1.ETIMEDOUT = "ETIMEDOUT";
AxiosError$1.ECONNREFUSED = "ECONNREFUSED";
AxiosError$1.ERR_NETWORK = "ERR_NETWORK";
AxiosError$1.ERR_FR_TOO_MANY_REDIRECTS = "ERR_FR_TOO_MANY_REDIRECTS";
AxiosError$1.ERR_DEPRECATED = "ERR_DEPRECATED";
AxiosError$1.ERR_BAD_RESPONSE = "ERR_BAD_RESPONSE";
AxiosError$1.ERR_BAD_REQUEST = "ERR_BAD_REQUEST";
AxiosError$1.ERR_CANCELED = "ERR_CANCELED";
AxiosError$1.ERR_NOT_SUPPORT = "ERR_NOT_SUPPORT";
AxiosError$1.ERR_INVALID_URL = "ERR_INVALID_URL";
AxiosError$1.ERR_FORM_DATA_DEPTH_EXCEEDED = "ERR_FORM_DATA_DEPTH_EXCEEDED";
const httpAdapter = null;
const DEFAULT_FORM_DATA_MAX_DEPTH = 100;
function isVisitable(thing) {
  return utils$1.isPlainObject(thing) || utils$1.isArray(thing);
}
function removeBrackets(key) {
  return utils$1.endsWith(key, "[]") ? key.slice(0, -2) : key;
}
function renderKey(path2, key, dots) {
  if (!path2) return key;
  return path2.concat(key).map(function each2(token, i) {
    token = removeBrackets(token);
    return !dots && i ? "[" + token + "]" : token;
  }).join(dots ? "." : "");
}
function isFlatArray(arr) {
  return utils$1.isArray(arr) && !arr.some(isVisitable);
}
const predicates = utils$1.toFlatObject(utils$1, {}, null, function filter(prop2) {
  return /^is[A-Z]/.test(prop2);
});
function toFormData$1(obj, formData, options2) {
  if (!utils$1.isObject(obj)) {
    throw new TypeError("target must be an object");
  }
  formData = formData || new FormData();
  options2 = utils$1.toFlatObject(
    options2,
    {
      metaTokens: true,
      dots: false,
      indexes: false
    },
    false,
    function defined(option, source) {
      return !utils$1.isUndefined(source[option]);
    }
  );
  const metaTokens = options2.metaTokens;
  const visitor = options2.visitor || defaultVisitor;
  const dots = options2.dots;
  const indexes = options2.indexes;
  const _Blob = options2.Blob || typeof Blob !== "undefined" && Blob;
  const maxDepth = options2.maxDepth === void 0 ? DEFAULT_FORM_DATA_MAX_DEPTH : options2.maxDepth;
  const useBlob = _Blob && utils$1.isSpecCompliantForm(formData);
  const stack = [];
  if (!utils$1.isFunction(visitor)) {
    throw new TypeError("visitor must be a function");
  }
  function convertValue(value) {
    if (value === null) return "";
    if (utils$1.isDate(value)) {
      return value.toISOString();
    }
    if (utils$1.isBoolean(value)) {
      return value.toString();
    }
    if (!useBlob && utils$1.isBlob(value)) {
      throw new AxiosError$1("Blob is not supported. Use a Buffer instead.");
    }
    if (utils$1.isArrayBuffer(value) || utils$1.isTypedArray(value)) {
      return useBlob && typeof Blob === "function" ? new Blob([value]) : Buffer.from(value);
    }
    return value;
  }
  function throwIfMaxDepthExceeded(depth) {
    if (depth > maxDepth) {
      throw new AxiosError$1(
        "Object is too deeply nested (" + depth + " levels). Max depth: " + maxDepth,
        AxiosError$1.ERR_FORM_DATA_DEPTH_EXCEEDED
      );
    }
  }
  function stringifyWithDepthLimit(value, depth) {
    if (maxDepth === Infinity) {
      return JSON.stringify(value);
    }
    const ancestors = [];
    return JSON.stringify(value, function limitDepth(_key, currentValue) {
      if (!utils$1.isObject(currentValue)) {
        return currentValue;
      }
      while (ancestors.length && ancestors[ancestors.length - 1] !== this) {
        ancestors.pop();
      }
      ancestors.push(currentValue);
      throwIfMaxDepthExceeded(depth + ancestors.length - 1);
      return currentValue;
    });
  }
  function defaultVisitor(value, key, path2) {
    let arr = value;
    if (utils$1.isReactNative(formData) && utils$1.isReactNativeBlob(value)) {
      formData.append(renderKey(path2, key, dots), convertValue(value));
      return false;
    }
    if (value && !path2 && typeof value === "object") {
      if (utils$1.endsWith(key, "{}")) {
        key = metaTokens ? key : key.slice(0, -2);
        value = stringifyWithDepthLimit(value, 1);
      } else if (utils$1.isArray(value) && isFlatArray(value) || (utils$1.isFileList(value) || utils$1.endsWith(key, "[]")) && (arr = utils$1.toArray(value))) {
        key = removeBrackets(key);
        arr.forEach(function each2(el, index2) {
          !(utils$1.isUndefined(el) || el === null) && formData.append(
            // eslint-disable-next-line no-nested-ternary
            indexes === true ? renderKey([key], index2, dots) : indexes === null ? key : key + "[]",
            convertValue(el)
          );
        });
        return false;
      }
    }
    if (isVisitable(value)) {
      return true;
    }
    formData.append(renderKey(path2, key, dots), convertValue(value));
    return false;
  }
  const exposedHelpers = Object.assign(predicates, {
    defaultVisitor,
    convertValue,
    isVisitable
  });
  function build(value, path2, depth = 0) {
    if (utils$1.isUndefined(value)) return;
    throwIfMaxDepthExceeded(depth);
    if (stack.indexOf(value) !== -1) {
      throw new Error("Circular reference detected in " + path2.join("."));
    }
    stack.push(value);
    utils$1.forEach(value, function each2(el, key) {
      const result = !(utils$1.isUndefined(el) || el === null) && visitor.call(formData, el, utils$1.isString(key) ? key.trim() : key, path2, exposedHelpers);
      if (result === true) {
        build(el, path2 ? path2.concat(key) : [key], depth + 1);
      }
    });
    stack.pop();
  }
  if (!utils$1.isObject(obj)) {
    throw new TypeError("data must be an object");
  }
  build(obj);
  return formData;
}
function encode$1(str) {
  const charMap = {
    "!": "%21",
    "'": "%27",
    "(": "%28",
    ")": "%29",
    "~": "%7E",
    "%20": "+"
  };
  return encodeURIComponent(str).replace(/[!'()~]|%20/g, function replacer(match) {
    return charMap[match];
  });
}
function AxiosURLSearchParams(params, options2) {
  this._pairs = [];
  params && toFormData$1(params, this, options2);
}
const prototype = AxiosURLSearchParams.prototype;
prototype.append = function append(name, value) {
  this._pairs.push([name, value]);
};
prototype.toString = function toString(encoder) {
  const _encode = encoder ? function(value) {
    return encoder.call(this, value, encode$1);
  } : encode$1;
  return this._pairs.map(function each2(pair) {
    return _encode(pair[0]) + "=" + _encode(pair[1]);
  }, "").join("&");
};
function encode(val2) {
  return encodeURIComponent(val2).replace(/%3A/gi, ":").replace(/%24/g, "$").replace(/%2C/gi, ",").replace(/%20/g, "+");
}
function buildURL(url, params, options2) {
  if (!params) {
    return url;
  }
  const _options = utils$1.isFunction(options2) ? {
    serialize: options2
  } : options2;
  const _encode = utils$1.getSafeProp(_options, "encode") || encode;
  const serializeFn = utils$1.getSafeProp(_options, "serialize");
  let serializedParams;
  if (serializeFn) {
    serializedParams = serializeFn(params, _options);
  } else {
    serializedParams = utils$1.isURLSearchParams(params) ? params.toString() : new AxiosURLSearchParams(params, _options).toString(_encode);
  }
  if (serializedParams) {
    const hashmarkIndex = url.indexOf("#");
    if (hashmarkIndex !== -1) {
      url = url.slice(0, hashmarkIndex);
    }
    url += (url.indexOf("?") === -1 ? "?" : "&") + serializedParams;
  }
  return url;
}
class InterceptorManager {
  constructor() {
    this.handlers = [];
  }
  /**
   * Add a new interceptor to the stack
   *
   * @param {Function} fulfilled The function to handle `then` for a `Promise`
   * @param {Function} rejected The function to handle `reject` for a `Promise`
   * @param {Object} options The options for the interceptor, synchronous and runWhen
   *
   * @return {Number} An ID used to remove interceptor later
   */
  use(fulfilled, rejected, options2) {
    this.handlers.push({
      fulfilled,
      rejected,
      synchronous: options2 ? options2.synchronous : false,
      runWhen: options2 ? options2.runWhen : null
    });
    return this.handlers.length - 1;
  }
  /**
   * Remove an interceptor from the stack
   *
   * @param {Number} id The ID that was returned by `use`
   *
   * @returns {void}
   */
  eject(id) {
    if (this.handlers[id]) {
      this.handlers[id] = null;
    }
  }
  /**
   * Clear all interceptors from the stack
   *
   * @returns {void}
   */
  clear() {
    if (this.handlers) {
      this.handlers = [];
    }
  }
  /**
   * Iterate over all the registered interceptors
   *
   * This method is particularly useful for skipping over any
   * interceptors that may have become `null` calling `eject`.
   *
   * @param {Function} fn The function to call for each interceptor
   *
   * @returns {void}
   */
  forEach(fn) {
    utils$1.forEach(this.handlers, function forEachHandler(h) {
      if (h !== null) {
        fn(h);
      }
    });
  }
}
const transitionalDefaults = {
  silentJSONParsing: true,
  forcedJSONParsing: true,
  clarifyTimeoutError: false,
  legacyInterceptorReqResOrdering: true,
  advertiseZstdAcceptEncoding: false,
  validateStatusUndefinedResolves: true
};
const URLSearchParams$1 = typeof URLSearchParams !== "undefined" ? URLSearchParams : AxiosURLSearchParams;
const FormData$1 = typeof FormData !== "undefined" ? FormData : null;
const Blob$1 = typeof Blob !== "undefined" ? Blob : null;
const platform$1 = {
  isBrowser: true,
  classes: {
    URLSearchParams: URLSearchParams$1,
    FormData: FormData$1,
    Blob: Blob$1
  },
  protocols: ["http", "https", "file", "blob", "url", "data"]
};
const hasBrowserEnv = typeof window !== "undefined" && typeof document !== "undefined";
const _navigator = typeof navigator === "object" && navigator || void 0;
const hasStandardBrowserEnv = hasBrowserEnv && (!_navigator || ["ReactNative", "NativeScript", "NS"].indexOf(_navigator.product) < 0);
const hasStandardBrowserWebWorkerEnv = (() => {
  return typeof WorkerGlobalScope !== "undefined" && // eslint-disable-next-line no-undef
  self instanceof WorkerGlobalScope && typeof self.importScripts === "function";
})();
const origin = hasBrowserEnv && window.location.href || "http://localhost";
const utils = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  hasBrowserEnv,
  hasStandardBrowserEnv,
  hasStandardBrowserWebWorkerEnv,
  navigator: _navigator,
  origin
}, Symbol.toStringTag, { value: "Module" }));
const platform = {
  ...utils,
  ...platform$1
};
function toURLEncodedForm(data2, options2) {
  return toFormData$1(data2, new platform.classes.URLSearchParams(), {
    visitor: function(value, key, path2, helpers) {
      if (platform.isNode && utils$1.isBuffer(value)) {
        this.append(key, value.toString("base64"));
        return false;
      }
      return helpers.defaultVisitor.apply(this, arguments);
    },
    ...options2
  });
}
const MAX_DEPTH = DEFAULT_FORM_DATA_MAX_DEPTH;
function throwIfDepthExceeded(index2) {
  if (index2 > MAX_DEPTH) {
    throw new AxiosError$1(
      "FormData field is too deeply nested (" + index2 + " levels). Max depth: " + MAX_DEPTH,
      AxiosError$1.ERR_FORM_DATA_DEPTH_EXCEEDED
    );
  }
}
function parsePropPath(name) {
  const path2 = [];
  const pattern = /\w+|\[(\w*)]/g;
  let match;
  while ((match = pattern.exec(name)) !== null) {
    throwIfDepthExceeded(path2.length);
    path2.push(match[0] === "[]" ? "" : match[1] || match[0]);
  }
  return path2;
}
function arrayToObject(arr) {
  const obj = {};
  const keys = Object.keys(arr);
  let i;
  const len = keys.length;
  let key;
  for (i = 0; i < len; i++) {
    key = keys[i];
    obj[key] = arr[key];
  }
  return obj;
}
function formDataToJSON(formData) {
  function buildPath(path2, value, target, index2) {
    throwIfDepthExceeded(index2);
    let name = path2[index2++];
    if (name === "__proto__") return true;
    const isNumericKey = Number.isFinite(+name);
    const isLast = index2 >= path2.length;
    name = !name && utils$1.isArray(target) ? target.length : name;
    if (isLast) {
      if (utils$1.hasOwnProp(target, name)) {
        target[name] = utils$1.isArray(target[name]) ? target[name].concat(value) : [target[name], value];
      } else {
        target[name] = value;
      }
      return !isNumericKey;
    }
    if (!utils$1.hasOwnProp(target, name) || !utils$1.isObject(target[name])) {
      target[name] = [];
    }
    const result = buildPath(path2, value, target[name], index2);
    if (result && utils$1.isArray(target[name])) {
      target[name] = arrayToObject(target[name]);
    }
    return !isNumericKey;
  }
  if (utils$1.isFormData(formData) && utils$1.isFunction(formData.entries)) {
    const obj = {};
    utils$1.forEachEntry(formData, (name, value) => {
      buildPath(parsePropPath(name), value, obj, 0);
    });
    return obj;
  }
  return null;
}
const own = (obj, key) => obj != null && utils$1.hasOwnProp(obj, key) ? obj[key] : void 0;
function stringifySafely(rawValue, parser, encoder) {
  if (utils$1.isString(rawValue)) {
    try {
      (parser || JSON.parse)(rawValue);
      return utils$1.trim(rawValue);
    } catch (e) {
      if (e.name !== "SyntaxError") {
        throw e;
      }
    }
  }
  return (encoder || JSON.stringify)(rawValue);
}
const defaults = {
  transitional: transitionalDefaults,
  adapter: ["xhr", "http", "fetch"],
  transformRequest: [
    function transformRequest(data2, headers) {
      const contentType = headers.getContentType() || "";
      const hasJSONContentType = contentType.indexOf("application/json") > -1;
      const isObjectPayload = utils$1.isObject(data2);
      if (isObjectPayload && utils$1.isHTMLForm(data2)) {
        data2 = new FormData(data2);
      }
      const isFormData2 = utils$1.isFormData(data2);
      if (isFormData2) {
        return hasJSONContentType ? JSON.stringify(formDataToJSON(data2)) : data2;
      }
      if (utils$1.isArrayBuffer(data2) || utils$1.isBuffer(data2) || utils$1.isStream(data2) || utils$1.isFile(data2) || utils$1.isBlob(data2) || utils$1.isReadableStream(data2)) {
        return data2;
      }
      if (utils$1.isArrayBufferView(data2)) {
        return data2.buffer;
      }
      if (utils$1.isURLSearchParams(data2)) {
        headers.setContentType("application/x-www-form-urlencoded;charset=utf-8", false);
        return data2.toString();
      }
      let isFileList2;
      if (isObjectPayload) {
        const formSerializer = own(this, "formSerializer");
        if (contentType.indexOf("application/x-www-form-urlencoded") > -1) {
          return toURLEncodedForm(data2, formSerializer).toString();
        }
        if ((isFileList2 = utils$1.isFileList(data2)) || contentType.indexOf("multipart/form-data") > -1) {
          const env = own(this, "env");
          const _FormData = env && env.FormData;
          return toFormData$1(
            isFileList2 ? { "files[]": data2 } : data2,
            _FormData && new _FormData(),
            formSerializer
          );
        }
      }
      if (isObjectPayload || hasJSONContentType) {
        headers.setContentType("application/json", false);
        return stringifySafely(data2);
      }
      return data2;
    }
  ],
  transformResponse: [
    function transformResponse(data2) {
      const transitional2 = own(this, "transitional") || defaults.transitional;
      const forcedJSONParsing = transitional2 && transitional2.forcedJSONParsing;
      const responseType = own(this, "responseType");
      const JSONRequested = responseType === "json";
      if (utils$1.isResponse(data2) || utils$1.isReadableStream(data2)) {
        return data2;
      }
      if (data2 && utils$1.isString(data2) && (forcedJSONParsing && !responseType || JSONRequested)) {
        const silentJSONParsing = transitional2 && transitional2.silentJSONParsing;
        const strictJSONParsing = !silentJSONParsing && JSONRequested;
        try {
          return JSON.parse(data2, own(this, "parseReviver"));
        } catch (e) {
          if (strictJSONParsing) {
            if (e.name === "SyntaxError") {
              throw AxiosError$1.from(e, AxiosError$1.ERR_BAD_RESPONSE, this, null, own(this, "response"));
            }
            throw e;
          }
        }
      }
      return data2;
    }
  ],
  /**
   * A timeout in milliseconds to abort a request. If set to 0 (default) a
   * timeout is not created.
   */
  timeout: 0,
  xsrfCookieName: "XSRF-TOKEN",
  xsrfHeaderName: "X-XSRF-TOKEN",
  maxContentLength: -1,
  maxBodyLength: -1,
  env: {
    FormData: platform.classes.FormData,
    Blob: platform.classes.Blob
  },
  validateStatus: function validateStatus(status) {
    return status >= 200 && status < 300;
  },
  headers: {
    common: {
      Accept: "application/json, text/plain, */*",
      "Content-Type": void 0
    }
  }
};
utils$1.forEach(["delete", "get", "head", "post", "put", "patch", "query"], (method) => {
  defaults.headers[method] = {};
});
function transformData(fns, response) {
  const config2 = this || defaults;
  const context = response || config2;
  const headers = AxiosHeaders$1.from(context.headers);
  let data2 = context.data;
  utils$1.forEach(fns, function transform(fn) {
    data2 = fn.call(config2, data2, headers.normalize(), response ? response.status : void 0);
  });
  headers.normalize();
  return data2;
}
function isCancel$1(value) {
  return !!(value && value.__CANCEL__);
}
let CanceledError$1 = class CanceledError extends AxiosError$1 {
  /**
   * A `CanceledError` is an object that is thrown when an operation is canceled.
   *
   * @param {string=} message The message.
   * @param {Object=} config The config.
   * @param {Object=} request The request.
   *
   * @returns {CanceledError} The created error.
   */
  constructor(message, config2, request) {
    super(message == null ? "canceled" : message, AxiosError$1.ERR_CANCELED, config2, request);
    this.name = "CanceledError";
    this.__CANCEL__ = true;
  }
};
function settle(resolve, reject, response) {
  const validateStatus2 = response.config.validateStatus;
  if (!response.status || !validateStatus2 || validateStatus2(response.status)) {
    resolve(response);
  } else {
    reject(new AxiosError$1(
      "Request failed with status code " + response.status,
      response.status >= 400 && response.status < 500 ? AxiosError$1.ERR_BAD_REQUEST : AxiosError$1.ERR_BAD_RESPONSE,
      response.config,
      response.request,
      response
    ));
  }
}
function parseProtocol(url) {
  const match = /^([-+\w]{1,25}):(?:\/\/)?/.exec(url);
  return match && match[1] || "";
}
function speedometer(samplesCount, min) {
  samplesCount = samplesCount || 10;
  const bytes = new Array(samplesCount);
  const timestamps = new Array(samplesCount);
  let head = 0;
  let tail = 0;
  let firstSampleTS;
  min = min !== void 0 ? min : 1e3;
  return function push(chunkLength) {
    const now = Date.now();
    const startedAt = timestamps[tail];
    if (!firstSampleTS) {
      firstSampleTS = now;
    }
    bytes[head] = chunkLength;
    timestamps[head] = now;
    let i = tail;
    let bytesCount = 0;
    while (i !== head) {
      bytesCount += bytes[i++];
      i = i % samplesCount;
    }
    head = (head + 1) % samplesCount;
    if (head === tail) {
      tail = (tail + 1) % samplesCount;
    }
    if (now - firstSampleTS < min) {
      return;
    }
    const passed = startedAt && now - startedAt;
    return passed ? Math.round(bytesCount * 1e3 / passed) : void 0;
  };
}
function throttle(fn, freq) {
  let timestamp = 0;
  let threshold = 1e3 / freq;
  let lastArgs;
  let timer;
  const invoke = (args, now = Date.now()) => {
    timestamp = now;
    lastArgs = null;
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
    fn(...args);
  };
  const throttled = (...args) => {
    const now = Date.now();
    const passed = now - timestamp;
    if (passed >= threshold) {
      invoke(args, now);
    } else {
      lastArgs = args;
      if (!timer) {
        timer = setTimeout(() => {
          timer = null;
          invoke(lastArgs);
        }, threshold - passed);
      }
    }
  };
  const flush = () => lastArgs && invoke(lastArgs);
  return [throttled, flush];
}
const progressEventReducer = (listener, isDownloadStream, freq = 3) => {
  let bytesNotified = 0;
  const _speedometer = speedometer(50, 250);
  return throttle((e) => {
    if (!e || typeof e.loaded !== "number") {
      return;
    }
    const rawLoaded = e.loaded;
    const total = e.lengthComputable ? e.total : void 0;
    const loaded = total != null ? Math.min(rawLoaded, total) : rawLoaded;
    const progressBytes = Math.max(0, loaded - bytesNotified);
    const rate = _speedometer(progressBytes);
    bytesNotified = Math.max(bytesNotified, loaded);
    const data2 = {
      loaded,
      total,
      progress: total ? loaded / total : void 0,
      bytes: progressBytes,
      rate: rate ? rate : void 0,
      estimated: rate && total ? (total - loaded) / rate : void 0,
      event: e,
      lengthComputable: total != null,
      [isDownloadStream ? "download" : "upload"]: true
    };
    listener(data2);
  }, freq);
};
const progressEventDecorator = (total, throttled) => {
  const lengthComputable = total != null;
  return [
    (loaded) => throttled[0]({
      lengthComputable,
      total,
      loaded
    }),
    throttled[1]
  ];
};
const asyncDecorator = (fn) => (...args) => utils$1.asap(() => fn(...args));
const isURLSameOrigin = platform.hasStandardBrowserEnv ? /* @__PURE__ */ ((origin2, isMSIE) => (url) => {
  url = new URL(url, platform.origin);
  return origin2.protocol === url.protocol && origin2.host === url.host && (isMSIE || origin2.port === url.port);
})(
  new URL(platform.origin),
  platform.navigator && /(msie|trident)/i.test(platform.navigator.userAgent)
) : () => true;
const cookies = platform.hasStandardBrowserEnv ? (
  // Standard browser envs support document.cookie
  {
    write(name, value, expires, path2, domain, secure, sameSite) {
      if (typeof document === "undefined") return;
      const cookie = [`${name}=${encodeURIComponent(value)}`];
      if (utils$1.isNumber(expires)) {
        cookie.push(`expires=${new Date(expires).toUTCString()}`);
      }
      if (utils$1.isString(path2)) {
        cookie.push(`path=${path2}`);
      }
      if (utils$1.isString(domain)) {
        cookie.push(`domain=${domain}`);
      }
      if (secure === true) {
        cookie.push("secure");
      }
      if (utils$1.isString(sameSite)) {
        cookie.push(`SameSite=${sameSite}`);
      }
      document.cookie = cookie.join("; ");
    },
    read(name) {
      if (typeof document === "undefined") return null;
      const cookies2 = document.cookie.split(";");
      for (let i = 0; i < cookies2.length; i++) {
        const cookie = cookies2[i].replace(/^\s+/, "");
        const eq2 = cookie.indexOf("=");
        if (eq2 !== -1 && cookie.slice(0, eq2) === name) {
          return decodeURIComponent(cookie.slice(eq2 + 1));
        }
      }
      return null;
    },
    remove(name) {
      this.write(name, "", Date.now() - 864e5, "/");
    }
  }
) : (
  // Non-standard browser env (web workers, react-native) lack needed support.
  {
    write() {
    },
    read() {
      return null;
    },
    remove() {
    }
  }
);
function isAbsoluteURL(url) {
  if (typeof url !== "string") {
    return false;
  }
  return /^([a-z][a-z\d+\-.]*:)?\/\//i.test(url);
}
function combineURLs(baseURL, relativeURL) {
  return relativeURL ? baseURL.replace(/\/?\/$/, "") + "/" + relativeURL.replace(/^\/+/, "") : baseURL;
}
const malformedHttpProtocol = /^https?:(?!\/\/)/i;
const httpProtocolControlCharacters = /[\t\n\r]/g;
function stripLeadingC0ControlOrSpace(url) {
  let i = 0;
  while (i < url.length && url.charCodeAt(i) <= 32) {
    i++;
  }
  return url.slice(i);
}
function normalizeURLForProtocolCheck(url) {
  return stripLeadingC0ControlOrSpace(url).replace(httpProtocolControlCharacters, "");
}
function assertValidHttpProtocolURL(url, config2) {
  if (typeof url === "string" && malformedHttpProtocol.test(normalizeURLForProtocolCheck(url))) {
    throw new AxiosError$1(
      'Invalid URL: missing "//" after protocol',
      AxiosError$1.ERR_INVALID_URL,
      config2
    );
  }
}
function buildFullPath(baseURL, requestedURL, allowAbsoluteUrls, config2) {
  assertValidHttpProtocolURL(requestedURL, config2);
  let isRelativeUrl = !isAbsoluteURL(requestedURL);
  if (baseURL && (isRelativeUrl || allowAbsoluteUrls === false)) {
    assertValidHttpProtocolURL(baseURL, config2);
    return combineURLs(baseURL, requestedURL);
  }
  return requestedURL;
}
const headersToObject = (thing) => thing instanceof AxiosHeaders$1 ? { ...thing } : thing;
function mergeConfig$1(config1, config2) {
  config2 = config2 || {};
  const config3 = /* @__PURE__ */ Object.create(null);
  Object.defineProperty(config3, "hasOwnProperty", {
    // Null-proto descriptor so a polluted Object.prototype.get cannot turn
    // this data descriptor into an accessor descriptor on the way in.
    __proto__: null,
    value: Object.prototype.hasOwnProperty,
    enumerable: false,
    writable: true,
    configurable: true
  });
  function getMergedValue(target, source, prop2, caseless) {
    if (utils$1.isPlainObject(target) && utils$1.isPlainObject(source)) {
      return utils$1.merge.call({ caseless }, target, source);
    } else if (utils$1.isPlainObject(source)) {
      return utils$1.merge({}, source);
    } else if (utils$1.isArray(source)) {
      return source.slice();
    }
    return source;
  }
  function mergeDeepProperties(a, b, prop2, caseless) {
    if (!utils$1.isUndefined(b)) {
      return getMergedValue(a, b, prop2, caseless);
    } else if (!utils$1.isUndefined(a)) {
      return getMergedValue(void 0, a, prop2, caseless);
    }
  }
  function valueFromConfig2(a, b) {
    if (!utils$1.isUndefined(b)) {
      return getMergedValue(void 0, b);
    }
  }
  function defaultToConfig2(a, b) {
    if (!utils$1.isUndefined(b)) {
      return getMergedValue(void 0, b);
    } else if (!utils$1.isUndefined(a)) {
      return getMergedValue(void 0, a);
    }
  }
  function getMergedTransitionalOption(prop2) {
    const transitional2 = utils$1.hasOwnProp(config2, "transitional") ? config2.transitional : void 0;
    if (!utils$1.isUndefined(transitional2)) {
      if (utils$1.isPlainObject(transitional2)) {
        if (utils$1.hasOwnProp(transitional2, prop2)) {
          return transitional2[prop2];
        }
      } else {
        return void 0;
      }
    }
    const transitional1 = utils$1.hasOwnProp(config1, "transitional") ? config1.transitional : void 0;
    if (utils$1.isPlainObject(transitional1) && utils$1.hasOwnProp(transitional1, prop2)) {
      return transitional1[prop2];
    }
    return void 0;
  }
  function mergeDirectKeys(a, b, prop2) {
    if (utils$1.hasOwnProp(config2, prop2)) {
      return getMergedValue(a, b);
    } else if (utils$1.hasOwnProp(config1, prop2)) {
      return getMergedValue(void 0, a);
    }
  }
  const mergeMap = {
    url: valueFromConfig2,
    method: valueFromConfig2,
    data: valueFromConfig2,
    baseURL: defaultToConfig2,
    transformRequest: defaultToConfig2,
    transformResponse: defaultToConfig2,
    paramsSerializer: defaultToConfig2,
    timeout: defaultToConfig2,
    timeoutMessage: defaultToConfig2,
    withCredentials: defaultToConfig2,
    withXSRFToken: defaultToConfig2,
    adapter: defaultToConfig2,
    responseType: defaultToConfig2,
    xsrfCookieName: defaultToConfig2,
    xsrfHeaderName: defaultToConfig2,
    onUploadProgress: defaultToConfig2,
    onDownloadProgress: defaultToConfig2,
    decompress: defaultToConfig2,
    maxContentLength: defaultToConfig2,
    maxBodyLength: defaultToConfig2,
    beforeRedirect: defaultToConfig2,
    transport: defaultToConfig2,
    httpAgent: defaultToConfig2,
    httpsAgent: defaultToConfig2,
    cancelToken: defaultToConfig2,
    socketPath: defaultToConfig2,
    allowedSocketPaths: defaultToConfig2,
    responseEncoding: defaultToConfig2,
    validateStatus: mergeDirectKeys,
    headers: (a, b, prop2) => mergeDeepProperties(headersToObject(a), headersToObject(b), prop2, true)
  };
  utils$1.forEach(Object.keys({ ...config1, ...config2 }), function computeConfigValue(prop2) {
    if (prop2 === "__proto__" || prop2 === "constructor" || prop2 === "prototype") return;
    const merge2 = utils$1.hasOwnProp(mergeMap, prop2) ? mergeMap[prop2] : mergeDeepProperties;
    const a = utils$1.hasOwnProp(config1, prop2) ? config1[prop2] : void 0;
    const b = utils$1.hasOwnProp(config2, prop2) ? config2[prop2] : void 0;
    const configValue = merge2(a, b, prop2);
    utils$1.isUndefined(configValue) && merge2 !== mergeDirectKeys || (config3[prop2] = configValue);
  });
  if (utils$1.hasOwnProp(config2, "validateStatus") && utils$1.isUndefined(config2.validateStatus) && getMergedTransitionalOption("validateStatusUndefinedResolves") === false) {
    if (utils$1.hasOwnProp(config1, "validateStatus")) {
      config3.validateStatus = getMergedValue(void 0, config1.validateStatus);
    } else {
      delete config3.validateStatus;
    }
  }
  return config3;
}
const FORM_DATA_CONTENT_HEADERS = ["content-type", "content-length"];
function setFormDataHeaders(headers, formHeaders, policy) {
  if (policy !== "content-only") {
    headers.set(formHeaders);
    return;
  }
  Object.entries(formHeaders).forEach(([key, val2]) => {
    if (FORM_DATA_CONTENT_HEADERS.includes(key.toLowerCase())) {
      headers.set(key, val2);
    }
  });
}
const encodeUTF8$1 = (str) => encodeURIComponent(str).replace(
  /%([0-9A-F]{2})/gi,
  (_, hex) => String.fromCharCode(parseInt(hex, 16))
);
function resolveConfig(config2) {
  const newConfig = mergeConfig$1({}, config2);
  const own2 = (key) => utils$1.hasOwnProp(newConfig, key) ? newConfig[key] : void 0;
  const data2 = own2("data");
  let withXSRFToken = own2("withXSRFToken");
  const xsrfHeaderName = own2("xsrfHeaderName");
  const xsrfCookieName = own2("xsrfCookieName");
  let headers = own2("headers");
  const auth = own2("auth");
  const baseURL = own2("baseURL");
  const allowAbsoluteUrls = own2("allowAbsoluteUrls");
  const url = own2("url");
  newConfig.headers = headers = AxiosHeaders$1.from(headers);
  newConfig.url = buildURL(
    buildFullPath(baseURL, url, allowAbsoluteUrls, newConfig),
    own2("params"),
    own2("paramsSerializer")
  );
  if (auth) {
    const username = utils$1.getSafeProp(auth, "username") || "";
    const password = utils$1.getSafeProp(auth, "password") || "";
    headers.set(
      "Authorization",
      "Basic " + btoa(username + ":" + (password ? encodeUTF8$1(password) : ""))
    );
  }
  if (utils$1.isFormData(data2)) {
    if (platform.hasStandardBrowserEnv || platform.hasStandardBrowserWebWorkerEnv || utils$1.isReactNative(data2)) {
      headers.setContentType(void 0);
    } else if (utils$1.isFunction(data2.getHeaders)) {
      setFormDataHeaders(headers, data2.getHeaders(), own2("formDataHeaderPolicy"));
    }
  }
  if (platform.hasStandardBrowserEnv) {
    if (utils$1.isFunction(withXSRFToken)) {
      withXSRFToken = withXSRFToken(newConfig);
    }
    const shouldSendXSRF = withXSRFToken === true || withXSRFToken == null && isURLSameOrigin(newConfig.url);
    if (shouldSendXSRF) {
      const xsrfValue = xsrfHeaderName && xsrfCookieName && cookies.read(xsrfCookieName);
      if (xsrfValue) {
        headers.set(xsrfHeaderName, xsrfValue);
      }
    }
  }
  return newConfig;
}
const isXHRAdapterSupported = typeof XMLHttpRequest !== "undefined";
const xhrAdapter = isXHRAdapterSupported && function(config2) {
  return new Promise(function dispatchXhrRequest(resolve, reject) {
    const _config = resolveConfig(config2);
    let requestData = _config.data;
    const requestHeaders = AxiosHeaders$1.from(_config.headers).normalize();
    let { responseType, onUploadProgress, onDownloadProgress } = _config;
    let onCanceled;
    let uploadThrottled, downloadThrottled;
    let flushUpload, flushDownload;
    function done() {
      flushUpload && flushUpload();
      flushDownload && flushDownload();
      _config.cancelToken && _config.cancelToken.unsubscribe(onCanceled);
      _config.signal && _config.signal.removeEventListener("abort", onCanceled);
    }
    let request = new XMLHttpRequest();
    request.open(_config.method.toUpperCase(), _config.url, true);
    request.timeout = _config.timeout;
    function onloadend() {
      if (!request) {
        return;
      }
      const responseHeaders = AxiosHeaders$1.from(
        "getAllResponseHeaders" in request && request.getAllResponseHeaders()
      );
      const responseData = !responseType || responseType === "text" || responseType === "json" ? request.responseText : request.response;
      const response = {
        data: responseData,
        status: request.status,
        statusText: request.statusText,
        headers: responseHeaders,
        config: config2,
        request
      };
      settle(
        function _resolve(value) {
          resolve(value);
          done();
        },
        function _reject(err) {
          reject(err);
          done();
        },
        response
      );
      request = null;
    }
    if ("onloadend" in request) {
      request.onloadend = onloadend;
    } else {
      request.onreadystatechange = function handleLoad() {
        if (!request || request.readyState !== 4) {
          return;
        }
        if (request.status === 0 && !(request.responseURL && request.responseURL.startsWith("file:"))) {
          return;
        }
        setTimeout(onloadend);
      };
    }
    request.onabort = function handleAbort() {
      if (!request) {
        return;
      }
      reject(new AxiosError$1("Request aborted", AxiosError$1.ECONNABORTED, config2, request));
      done();
      request = null;
    };
    request.onerror = function handleError(event) {
      const msg = event && event.message ? event.message : "Network Error";
      const err = new AxiosError$1(msg, AxiosError$1.ERR_NETWORK, config2, request);
      err.event = event || null;
      reject(err);
      done();
      request = null;
    };
    request.ontimeout = function handleTimeout() {
      let timeoutErrorMessage = _config.timeout ? "timeout of " + _config.timeout + "ms exceeded" : "timeout exceeded";
      const transitional2 = _config.transitional || transitionalDefaults;
      if (_config.timeoutErrorMessage) {
        timeoutErrorMessage = _config.timeoutErrorMessage;
      }
      reject(
        new AxiosError$1(
          timeoutErrorMessage,
          transitional2.clarifyTimeoutError ? AxiosError$1.ETIMEDOUT : AxiosError$1.ECONNABORTED,
          config2,
          request
        )
      );
      done();
      request = null;
    };
    requestData === void 0 && requestHeaders.setContentType(null);
    if ("setRequestHeader" in request) {
      utils$1.forEach(toByteStringHeaderObject(requestHeaders), function setRequestHeader(val2, key) {
        request.setRequestHeader(key, val2);
      });
    }
    if (!utils$1.isUndefined(_config.withCredentials)) {
      request.withCredentials = !!_config.withCredentials;
    }
    if (responseType && responseType !== "json") {
      request.responseType = _config.responseType;
    }
    if (onDownloadProgress) {
      [downloadThrottled, flushDownload] = progressEventReducer(onDownloadProgress, true);
      request.addEventListener("progress", downloadThrottled);
    }
    if (onUploadProgress && request.upload) {
      [uploadThrottled, flushUpload] = progressEventReducer(onUploadProgress);
      request.upload.addEventListener("progress", uploadThrottled);
      request.upload.addEventListener("loadend", flushUpload);
    }
    if (_config.cancelToken || _config.signal) {
      onCanceled = (cancel) => {
        if (!request) {
          return;
        }
        reject(!cancel || cancel.type ? new CanceledError$1(null, config2, request) : cancel);
        request.abort();
        done();
        request = null;
      };
      _config.cancelToken && _config.cancelToken.subscribe(onCanceled);
      if (_config.signal) {
        _config.signal.aborted ? onCanceled() : _config.signal.addEventListener("abort", onCanceled);
      }
    }
    const protocol = parseProtocol(_config.url);
    if (protocol && !platform.protocols.includes(protocol)) {
      reject(
        new AxiosError$1(
          "Unsupported protocol " + protocol + ":",
          AxiosError$1.ERR_BAD_REQUEST,
          config2
        )
      );
      return;
    }
    request.send(requestData || null);
  });
};
const composeSignals = (signals, timeout) => {
  signals = signals ? signals.filter(Boolean) : [];
  if (!timeout && !signals.length) {
    return;
  }
  const controller = new AbortController();
  let aborted = false;
  const onabort = function(reason) {
    if (!aborted) {
      aborted = true;
      unsubscribe();
      const err = reason instanceof Error ? reason : this.reason;
      controller.abort(
        err instanceof AxiosError$1 ? err : new CanceledError$1(err instanceof Error ? err.message : err)
      );
    }
  };
  let timer = timeout && setTimeout(() => {
    timer = null;
    onabort(new AxiosError$1(`timeout of ${timeout}ms exceeded`, AxiosError$1.ETIMEDOUT));
  }, timeout);
  const unsubscribe = () => {
    if (!signals) {
      return;
    }
    timer && clearTimeout(timer);
    timer = null;
    signals.forEach((signal2) => {
      signal2.unsubscribe ? signal2.unsubscribe(onabort) : signal2.removeEventListener("abort", onabort);
    });
    signals = null;
  };
  signals.forEach((signal2) => signal2.addEventListener("abort", onabort));
  const { signal } = controller;
  signal.unsubscribe = () => utils$1.asap(unsubscribe);
  return signal;
};
const streamChunk = function* (chunk, chunkSize) {
  let len = chunk.byteLength;
  if (len < chunkSize) {
    yield chunk;
    return;
  }
  let pos = 0;
  let end2;
  while (pos < len) {
    end2 = pos + chunkSize;
    yield chunk.slice(pos, end2);
    pos = end2;
  }
};
const readBytes = async function* (iterable, chunkSize) {
  for await (const chunk of readStream(iterable)) {
    yield* streamChunk(chunk, chunkSize);
  }
};
const readStream = async function* (stream) {
  if (stream[Symbol.asyncIterator]) {
    yield* stream;
    return;
  }
  const reader = stream.getReader();
  try {
    for (; ; ) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      yield value;
    }
  } finally {
    await reader.cancel();
  }
};
const trackStream = (stream, chunkSize, onProgress, onFinish) => {
  const iterator2 = readBytes(stream, chunkSize);
  let bytes = 0;
  let done;
  let _onFinish = (e) => {
    if (!done) {
      done = true;
      onFinish && onFinish(e);
    }
  };
  return new ReadableStream(
    {
      async pull(controller) {
        try {
          const { done: done2, value } = await iterator2.next();
          if (done2) {
            _onFinish();
            controller.close();
            return;
          }
          let len = value.byteLength;
          if (onProgress) {
            let loadedBytes = bytes += len;
            onProgress(loadedBytes);
          }
          controller.enqueue(new Uint8Array(value));
        } catch (err) {
          _onFinish(err);
          throw err;
        }
      },
      cancel(reason) {
        _onFinish(reason);
        return iterator2.return();
      }
    },
    {
      highWaterMark: 2
    }
  );
};
const isHexDigit = (charCode) => charCode >= 48 && charCode <= 57 || charCode >= 65 && charCode <= 70 || charCode >= 97 && charCode <= 102;
const isPercentEncodedByte = (str, i, len) => i + 2 < len && isHexDigit(str.charCodeAt(i + 1)) && isHexDigit(str.charCodeAt(i + 2));
function estimateDataURLDecodedBytes(url) {
  if (!url || typeof url !== "string") return 0;
  if (!url.startsWith("data:")) return 0;
  const comma = url.indexOf(",");
  if (comma < 0) return 0;
  const meta = url.slice(5, comma);
  const body = url.slice(comma + 1);
  const isBase64 = /;base64/i.test(meta);
  if (isBase64) {
    let effectiveLen = body.length;
    const len = body.length;
    for (let i = 0; i < len; i++) {
      if (body.charCodeAt(i) === 37 && i + 2 < len) {
        const a = body.charCodeAt(i + 1);
        const b = body.charCodeAt(i + 2);
        const isHex = isHexDigit(a) && isHexDigit(b);
        if (isHex) {
          effectiveLen -= 2;
          i += 2;
        }
      }
    }
    let pad = 0;
    let idx = len - 1;
    const tailIsPct3D = (j) => j >= 2 && body.charCodeAt(j - 2) === 37 && // '%'
    body.charCodeAt(j - 1) === 51 && // '3'
    (body.charCodeAt(j) === 68 || body.charCodeAt(j) === 100);
    if (idx >= 0) {
      if (body.charCodeAt(idx) === 61) {
        pad++;
        idx--;
      } else if (tailIsPct3D(idx)) {
        pad++;
        idx -= 3;
      }
    }
    if (pad === 1 && idx >= 0) {
      if (body.charCodeAt(idx) === 61) {
        pad++;
      } else if (tailIsPct3D(idx)) {
        pad++;
      }
    }
    const groups = Math.floor(effectiveLen / 4);
    const bytes2 = groups * 3 - (pad || 0);
    return bytes2 > 0 ? bytes2 : 0;
  }
  let bytes = 0;
  for (let i = 0, len = body.length; i < len; i++) {
    const c = body.charCodeAt(i);
    if (c === 37 && isPercentEncodedByte(body, i, len)) {
      bytes += 1;
      i += 2;
    } else if (c < 128) {
      bytes += 1;
    } else if (c < 2048) {
      bytes += 2;
    } else if (c >= 55296 && c <= 56319 && i + 1 < len) {
      const next2 = body.charCodeAt(i + 1);
      if (next2 >= 56320 && next2 <= 57343) {
        bytes += 4;
        i++;
      } else {
        bytes += 3;
      }
    } else {
      bytes += 3;
    }
  }
  return bytes;
}
const VERSION$1 = "1.18.0";
const DEFAULT_CHUNK_SIZE = 64 * 1024;
const { isFunction } = utils$1;
const encodeUTF8 = (str) => encodeURIComponent(str).replace(
  /%([0-9A-F]{2})/gi,
  (_, hex) => String.fromCharCode(parseInt(hex, 16))
);
const decodeURIComponentSafe = (value) => {
  if (!utils$1.isString(value)) {
    return value;
  }
  try {
    return decodeURIComponent(value);
  } catch (error) {
    return value;
  }
};
const test = (fn, ...args) => {
  try {
    return !!fn(...args);
  } catch (e) {
    return false;
  }
};
const maybeWithAuthCredentials = (url) => {
  const protocolIndex = url.indexOf("://");
  let urlToCheck = url;
  if (protocolIndex !== -1) {
    urlToCheck = urlToCheck.slice(protocolIndex + 3);
  }
  return urlToCheck.includes("@") || urlToCheck.includes(":");
};
const factory = (env) => {
  const globalObject = utils$1.global !== void 0 && utils$1.global !== null ? utils$1.global : globalThis;
  const { ReadableStream: ReadableStream2, TextEncoder } = globalObject;
  env = utils$1.merge.call(
    {
      skipUndefined: true
    },
    {
      Request: globalObject.Request,
      Response: globalObject.Response
    },
    env
  );
  const { fetch: envFetch, Request, Response } = env;
  const isFetchSupported = envFetch ? isFunction(envFetch) : typeof fetch === "function";
  const isRequestSupported = isFunction(Request);
  const isResponseSupported = isFunction(Response);
  if (!isFetchSupported) {
    return false;
  }
  const isReadableStreamSupported = isFetchSupported && isFunction(ReadableStream2);
  const encodeText = isFetchSupported && (typeof TextEncoder === "function" ? /* @__PURE__ */ ((encoder) => (str) => encoder.encode(str))(new TextEncoder()) : async (str) => new Uint8Array(await new Request(str).arrayBuffer()));
  const supportsRequestStream = isRequestSupported && isReadableStreamSupported && test(() => {
    let duplexAccessed = false;
    const request = new Request(platform.origin, {
      body: new ReadableStream2(),
      method: "POST",
      get duplex() {
        duplexAccessed = true;
        return "half";
      }
    });
    const hasContentType = request.headers.has("Content-Type");
    if (request.body != null) {
      request.body.cancel();
    }
    return duplexAccessed && !hasContentType;
  });
  const supportsResponseStream = isResponseSupported && isReadableStreamSupported && test(() => utils$1.isReadableStream(new Response("").body));
  const resolvers = {
    stream: supportsResponseStream && ((res) => res.body)
  };
  isFetchSupported && (() => {
    ["text", "arrayBuffer", "blob", "formData", "stream"].forEach((type) => {
      !resolvers[type] && (resolvers[type] = (res, config2) => {
        let method = res && res[type];
        if (method) {
          return method.call(res);
        }
        throw new AxiosError$1(
          `Response type '${type}' is not supported`,
          AxiosError$1.ERR_NOT_SUPPORT,
          config2
        );
      });
    });
  })();
  const getBodyLength = async (body) => {
    if (body == null) {
      return 0;
    }
    if (utils$1.isBlob(body)) {
      return body.size;
    }
    if (utils$1.isSpecCompliantForm(body)) {
      const _request = new Request(platform.origin, {
        method: "POST",
        body
      });
      return (await _request.arrayBuffer()).byteLength;
    }
    if (utils$1.isArrayBufferView(body) || utils$1.isArrayBuffer(body)) {
      return body.byteLength;
    }
    if (utils$1.isURLSearchParams(body)) {
      body = body + "";
    }
    if (utils$1.isString(body)) {
      return (await encodeText(body)).byteLength;
    }
  };
  const resolveBodyLength = async (headers, body) => {
    const length = utils$1.toFiniteNumber(headers.getContentLength());
    return length == null ? getBodyLength(body) : length;
  };
  return async (config2) => {
    let {
      url,
      method,
      data: data2,
      signal,
      cancelToken,
      timeout,
      onDownloadProgress,
      onUploadProgress,
      responseType,
      headers,
      withCredentials = "same-origin",
      fetchOptions,
      maxContentLength,
      maxBodyLength
    } = resolveConfig(config2);
    const hasMaxContentLength = utils$1.isNumber(maxContentLength) && maxContentLength > -1;
    const hasMaxBodyLength = utils$1.isNumber(maxBodyLength) && maxBodyLength > -1;
    const own2 = (key) => utils$1.hasOwnProp(config2, key) ? config2[key] : void 0;
    let _fetch = envFetch || fetch;
    responseType = responseType ? (responseType + "").toLowerCase() : "text";
    let composedSignal = composeSignals(
      [signal, cancelToken && cancelToken.toAbortSignal()],
      timeout
    );
    let request = null;
    const unsubscribe = composedSignal && composedSignal.unsubscribe && (() => {
      composedSignal.unsubscribe();
    });
    let requestContentLength;
    let pendingBodyError = null;
    const maxBodyLengthError = () => new AxiosError$1(
      "Request body larger than maxBodyLength limit",
      AxiosError$1.ERR_BAD_REQUEST,
      config2,
      request
    );
    try {
      let auth = void 0;
      const configAuth = own2("auth");
      if (configAuth) {
        const username = utils$1.getSafeProp(configAuth, "username") || "";
        const password = utils$1.getSafeProp(configAuth, "password") || "";
        auth = {
          username,
          password
        };
      }
      if (maybeWithAuthCredentials(url)) {
        const parsedURL = new URL(url, platform.origin);
        if (!auth && (parsedURL.username || parsedURL.password)) {
          const urlUsername = decodeURIComponentSafe(parsedURL.username);
          const urlPassword = decodeURIComponentSafe(parsedURL.password);
          auth = {
            username: urlUsername,
            password: urlPassword
          };
        }
        if (parsedURL.username || parsedURL.password) {
          parsedURL.username = "";
          parsedURL.password = "";
          url = parsedURL.href;
        }
      }
      if (auth) {
        headers.delete("authorization");
        headers.set(
          "Authorization",
          "Basic " + btoa(encodeUTF8((auth.username || "") + ":" + (auth.password || "")))
        );
      }
      if (hasMaxContentLength && typeof url === "string" && url.startsWith("data:")) {
        const estimated = estimateDataURLDecodedBytes(url);
        if (estimated > maxContentLength) {
          throw new AxiosError$1(
            "maxContentLength size of " + maxContentLength + " exceeded",
            AxiosError$1.ERR_BAD_RESPONSE,
            config2,
            request
          );
        }
      }
      if (hasMaxBodyLength && method !== "get" && method !== "head") {
        const outboundLength = await getBodyLength(data2);
        if (typeof outboundLength === "number" && isFinite(outboundLength)) {
          requestContentLength = outboundLength;
          if (outboundLength > maxBodyLength) {
            throw maxBodyLengthError();
          }
        }
      }
      const mustEnforceStreamBody = hasMaxBodyLength && (utils$1.isReadableStream(data2) || utils$1.isStream(data2));
      const trackRequestStream = (stream, onProgress, flush) => trackStream(
        stream,
        DEFAULT_CHUNK_SIZE,
        (loadedBytes) => {
          if (hasMaxBodyLength && loadedBytes > maxBodyLength) {
            throw pendingBodyError = maxBodyLengthError();
          }
          onProgress && onProgress(loadedBytes);
        },
        flush
      );
      if (supportsRequestStream && method !== "get" && method !== "head" && (onUploadProgress || mustEnforceStreamBody)) {
        requestContentLength = requestContentLength == null ? await resolveBodyLength(headers, data2) : requestContentLength;
        if (requestContentLength !== 0 || mustEnforceStreamBody) {
          let _request = new Request(url, {
            method: "POST",
            body: data2,
            duplex: "half"
          });
          let contentTypeHeader;
          if (utils$1.isFormData(data2) && (contentTypeHeader = _request.headers.get("content-type"))) {
            headers.setContentType(contentTypeHeader);
          }
          if (_request.body) {
            const [onProgress, flush] = onUploadProgress && progressEventDecorator(
              requestContentLength,
              progressEventReducer(asyncDecorator(onUploadProgress))
            ) || [];
            data2 = trackRequestStream(_request.body, onProgress, flush);
          }
        }
      } else if (mustEnforceStreamBody && !isRequestSupported && isReadableStreamSupported && method !== "get" && method !== "head") {
        data2 = trackRequestStream(data2);
      } else if (mustEnforceStreamBody && isRequestSupported && !supportsRequestStream && method !== "get" && method !== "head") {
        throw new AxiosError$1(
          "Stream request bodies are not supported by the current fetch implementation",
          AxiosError$1.ERR_NOT_SUPPORT,
          config2,
          request
        );
      }
      if (!utils$1.isString(withCredentials)) {
        withCredentials = withCredentials ? "include" : "omit";
      }
      const isCredentialsSupported = isRequestSupported && "credentials" in Request.prototype;
      if (utils$1.isFormData(data2)) {
        const contentType = headers.getContentType();
        if (contentType && /^multipart\/form-data/i.test(contentType) && !/boundary=/i.test(contentType)) {
          headers.delete("content-type");
        }
      }
      headers.set("User-Agent", "axios/" + VERSION$1, false);
      const resolvedOptions = {
        ...fetchOptions,
        signal: composedSignal,
        method: method.toUpperCase(),
        headers: toByteStringHeaderObject(headers.normalize()),
        body: data2,
        duplex: "half",
        credentials: isCredentialsSupported ? withCredentials : void 0
      };
      request = isRequestSupported && new Request(url, resolvedOptions);
      let response = await (isRequestSupported ? _fetch(request, fetchOptions) : _fetch(url, resolvedOptions));
      const responseHeaders = AxiosHeaders$1.from(response.headers);
      if (hasMaxContentLength) {
        const declaredLength = utils$1.toFiniteNumber(responseHeaders.getContentLength());
        if (declaredLength != null && declaredLength > maxContentLength) {
          throw new AxiosError$1(
            "maxContentLength size of " + maxContentLength + " exceeded",
            AxiosError$1.ERR_BAD_RESPONSE,
            config2,
            request
          );
        }
      }
      const isStreamResponse = supportsResponseStream && (responseType === "stream" || responseType === "response");
      if (supportsResponseStream && response.body && (onDownloadProgress || hasMaxContentLength || isStreamResponse && unsubscribe)) {
        const options2 = {};
        ["status", "statusText", "headers"].forEach((prop2) => {
          options2[prop2] = response[prop2];
        });
        const responseContentLength = utils$1.toFiniteNumber(responseHeaders.getContentLength());
        const [onProgress, flush] = onDownloadProgress && progressEventDecorator(
          responseContentLength,
          progressEventReducer(asyncDecorator(onDownloadProgress), true)
        ) || [];
        let bytesRead = 0;
        const onChunkProgress = (loadedBytes) => {
          if (hasMaxContentLength) {
            bytesRead = loadedBytes;
            if (bytesRead > maxContentLength) {
              throw new AxiosError$1(
                "maxContentLength size of " + maxContentLength + " exceeded",
                AxiosError$1.ERR_BAD_RESPONSE,
                config2,
                request
              );
            }
          }
          onProgress && onProgress(loadedBytes);
        };
        response = new Response(
          trackStream(response.body, DEFAULT_CHUNK_SIZE, onChunkProgress, () => {
            flush && flush();
            unsubscribe && unsubscribe();
          }),
          options2
        );
      }
      responseType = responseType || "text";
      let responseData = await resolvers[utils$1.findKey(resolvers, responseType) || "text"](
        response,
        config2
      );
      if (hasMaxContentLength && !supportsResponseStream && !isStreamResponse) {
        let materializedSize;
        if (responseData != null) {
          if (typeof responseData.byteLength === "number") {
            materializedSize = responseData.byteLength;
          } else if (typeof responseData.size === "number") {
            materializedSize = responseData.size;
          } else if (typeof responseData === "string") {
            materializedSize = typeof TextEncoder === "function" ? new TextEncoder().encode(responseData).byteLength : responseData.length;
          }
        }
        if (typeof materializedSize === "number" && materializedSize > maxContentLength) {
          throw new AxiosError$1(
            "maxContentLength size of " + maxContentLength + " exceeded",
            AxiosError$1.ERR_BAD_RESPONSE,
            config2,
            request
          );
        }
      }
      !isStreamResponse && unsubscribe && unsubscribe();
      return await new Promise((resolve, reject) => {
        settle(resolve, reject, {
          data: responseData,
          headers: AxiosHeaders$1.from(response.headers),
          status: response.status,
          statusText: response.statusText,
          config: config2,
          request
        });
      });
    } catch (err) {
      unsubscribe && unsubscribe();
      if (composedSignal && composedSignal.aborted && composedSignal.reason instanceof AxiosError$1) {
        const canceledError = composedSignal.reason;
        canceledError.config = config2;
        request && (canceledError.request = request);
        err !== canceledError && (canceledError.cause = err);
        throw canceledError;
      }
      if (pendingBodyError) {
        request && !pendingBodyError.request && (pendingBodyError.request = request);
        throw pendingBodyError;
      }
      if (err instanceof AxiosError$1) {
        request && !err.request && (err.request = request);
        throw err;
      }
      if (err && err.name === "TypeError" && /Load failed|fetch/i.test(err.message)) {
        throw Object.assign(
          new AxiosError$1(
            "Network Error",
            AxiosError$1.ERR_NETWORK,
            config2,
            request,
            err && err.response
          ),
          {
            cause: err.cause || err
          }
        );
      }
      throw AxiosError$1.from(err, err && err.code, config2, request, err && err.response);
    }
  };
};
const seedCache = /* @__PURE__ */ new Map();
const getFetch = (config2) => {
  let env = config2 && config2.env || {};
  const { fetch: fetch2, Request, Response } = env;
  const seeds = [Request, Response, fetch2];
  let len = seeds.length, i = len, seed, target, map2 = seedCache;
  while (i--) {
    seed = seeds[i];
    target = map2.get(seed);
    target === void 0 && map2.set(seed, target = i ? /* @__PURE__ */ new Map() : factory(env));
    map2 = target;
  }
  return target;
};
getFetch();
const knownAdapters = {
  http: httpAdapter,
  xhr: xhrAdapter,
  fetch: {
    get: getFetch
  }
};
utils$1.forEach(knownAdapters, (fn, value) => {
  if (fn) {
    try {
      Object.defineProperty(fn, "name", { __proto__: null, value });
    } catch (e) {
    }
    Object.defineProperty(fn, "adapterName", { __proto__: null, value });
  }
});
const renderReason = (reason) => `- ${reason}`;
const isResolvedHandle = (adapter2) => utils$1.isFunction(adapter2) || adapter2 === null || adapter2 === false;
function getAdapter$1(adapters2, config2) {
  adapters2 = utils$1.isArray(adapters2) ? adapters2 : [adapters2];
  const { length } = adapters2;
  let nameOrAdapter;
  let adapter2;
  const rejectedReasons = {};
  for (let i = 0; i < length; i++) {
    nameOrAdapter = adapters2[i];
    let id;
    adapter2 = nameOrAdapter;
    if (!isResolvedHandle(nameOrAdapter)) {
      adapter2 = knownAdapters[(id = String(nameOrAdapter)).toLowerCase()];
      if (adapter2 === void 0) {
        throw new AxiosError$1(`Unknown adapter '${id}'`);
      }
    }
    if (adapter2 && (utils$1.isFunction(adapter2) || (adapter2 = adapter2.get(config2)))) {
      break;
    }
    rejectedReasons[id || "#" + i] = adapter2;
  }
  if (!adapter2) {
    const reasons = Object.entries(rejectedReasons).map(
      ([id, state]) => `adapter ${id} ` + (state === false ? "is not supported by the environment" : "is not available in the build")
    );
    let s = length ? reasons.length > 1 ? "since :\n" + reasons.map(renderReason).join("\n") : " " + renderReason(reasons[0]) : "as no adapter specified";
    throw new AxiosError$1(
      `There is no suitable adapter to dispatch the request ` + s,
      "ERR_NOT_SUPPORT"
    );
  }
  return adapter2;
}
const adapters = {
  /**
   * Resolve an adapter from a list of adapter names or functions.
   * @type {Function}
   */
  getAdapter: getAdapter$1,
  /**
   * Exposes all known adapters
   * @type {Object<string, Function|Object>}
   */
  adapters: knownAdapters
};
function throwIfCancellationRequested(config2) {
  if (config2.cancelToken) {
    config2.cancelToken.throwIfRequested();
  }
  if (config2.signal && config2.signal.aborted) {
    throw new CanceledError$1(null, config2);
  }
}
function dispatchRequest(config2) {
  throwIfCancellationRequested(config2);
  config2.headers = AxiosHeaders$1.from(config2.headers);
  config2.data = transformData.call(config2, config2.transformRequest);
  if (["post", "put", "patch"].indexOf(config2.method) !== -1) {
    config2.headers.setContentType("application/x-www-form-urlencoded", false);
  }
  const adapter2 = adapters.getAdapter(config2.adapter || defaults.adapter, config2);
  return adapter2(config2).then(
    function onAdapterResolution(response) {
      throwIfCancellationRequested(config2);
      config2.response = response;
      try {
        response.data = transformData.call(config2, config2.transformResponse, response);
      } finally {
        delete config2.response;
      }
      response.headers = AxiosHeaders$1.from(response.headers);
      return response;
    },
    function onAdapterRejection(reason) {
      if (!isCancel$1(reason)) {
        throwIfCancellationRequested(config2);
        if (reason && reason.response) {
          config2.response = reason.response;
          try {
            reason.response.data = transformData.call(
              config2,
              config2.transformResponse,
              reason.response
            );
          } finally {
            delete config2.response;
          }
          reason.response.headers = AxiosHeaders$1.from(reason.response.headers);
        }
      }
      return Promise.reject(reason);
    }
  );
}
const validators$1 = {};
["object", "boolean", "number", "function", "string", "symbol"].forEach((type, i) => {
  validators$1[type] = function validator2(thing) {
    return typeof thing === type || "a" + (i < 1 ? "n " : " ") + type;
  };
});
const deprecatedWarnings = {};
validators$1.transitional = function transitional(validator2, version, message) {
  function formatMessage(opt, desc) {
    return "[Axios v" + VERSION$1 + "] Transitional option '" + opt + "'" + desc + (message ? ". " + message : "");
  }
  return (value, opt, opts) => {
    if (validator2 === false) {
      throw new AxiosError$1(
        formatMessage(opt, " has been removed" + (version ? " in " + version : "")),
        AxiosError$1.ERR_DEPRECATED
      );
    }
    if (version && !deprecatedWarnings[opt]) {
      deprecatedWarnings[opt] = true;
      console.warn(
        formatMessage(
          opt,
          " has been deprecated since v" + version + " and will be removed in the near future"
        )
      );
    }
    return validator2 ? validator2(value, opt, opts) : true;
  };
};
validators$1.spelling = function spelling(correctSpelling) {
  return (value, opt) => {
    console.warn(`${opt} is likely a misspelling of ${correctSpelling}`);
    return true;
  };
};
function assertOptions(options2, schema2, allowUnknown) {
  if (typeof options2 !== "object") {
    throw new AxiosError$1("options must be an object", AxiosError$1.ERR_BAD_OPTION_VALUE);
  }
  const keys = Object.keys(options2);
  let i = keys.length;
  while (i-- > 0) {
    const opt = keys[i];
    const validator2 = Object.prototype.hasOwnProperty.call(schema2, opt) ? schema2[opt] : void 0;
    if (validator2) {
      const value = options2[opt];
      const result = value === void 0 || validator2(value, opt, options2);
      if (result !== true) {
        throw new AxiosError$1(
          "option " + opt + " must be " + result,
          AxiosError$1.ERR_BAD_OPTION_VALUE
        );
      }
      continue;
    }
    if (allowUnknown !== true) {
      throw new AxiosError$1("Unknown option " + opt, AxiosError$1.ERR_BAD_OPTION);
    }
  }
}
const validator = {
  assertOptions,
  validators: validators$1
};
const validators = validator.validators;
let Axios$1 = class Axios {
  constructor(instanceConfig) {
    this.defaults = instanceConfig || {};
    this.interceptors = {
      request: new InterceptorManager(),
      response: new InterceptorManager()
    };
  }
  /**
   * Dispatch a request
   *
   * @param {String|Object} configOrUrl The config specific for this request (merged with this.defaults)
   * @param {?Object} config
   *
   * @returns {Promise} The Promise to be fulfilled
   */
  async request(configOrUrl, config2) {
    try {
      return await this._request(configOrUrl, config2);
    } catch (err) {
      if (err instanceof Error) {
        let dummy = {};
        Error.captureStackTrace ? Error.captureStackTrace(dummy) : dummy = new Error();
        const stack = (() => {
          if (!dummy.stack) {
            return "";
          }
          const firstNewlineIndex = dummy.stack.indexOf("\n");
          return firstNewlineIndex === -1 ? "" : dummy.stack.slice(firstNewlineIndex + 1);
        })();
        try {
          if (!err.stack) {
            err.stack = stack;
          } else if (stack) {
            const firstNewlineIndex = stack.indexOf("\n");
            const secondNewlineIndex = firstNewlineIndex === -1 ? -1 : stack.indexOf("\n", firstNewlineIndex + 1);
            const stackWithoutTwoTopLines = secondNewlineIndex === -1 ? "" : stack.slice(secondNewlineIndex + 1);
            if (!String(err.stack).endsWith(stackWithoutTwoTopLines)) {
              err.stack += "\n" + stack;
            }
          }
        } catch (e) {
        }
      }
      throw err;
    }
  }
  _request(configOrUrl, config2) {
    if (typeof configOrUrl === "string") {
      config2 = config2 || {};
      config2.url = configOrUrl;
    } else {
      config2 = configOrUrl || {};
    }
    config2 = mergeConfig$1(this.defaults, config2);
    const { transitional: transitional2, paramsSerializer, headers } = config2;
    if (transitional2 !== void 0) {
      validator.assertOptions(
        transitional2,
        {
          silentJSONParsing: validators.transitional(validators.boolean),
          forcedJSONParsing: validators.transitional(validators.boolean),
          clarifyTimeoutError: validators.transitional(validators.boolean),
          legacyInterceptorReqResOrdering: validators.transitional(validators.boolean),
          advertiseZstdAcceptEncoding: validators.transitional(validators.boolean),
          validateStatusUndefinedResolves: validators.transitional(validators.boolean)
        },
        false
      );
    }
    if (paramsSerializer != null) {
      if (utils$1.isFunction(paramsSerializer)) {
        config2.paramsSerializer = {
          serialize: paramsSerializer
        };
      } else {
        validator.assertOptions(
          paramsSerializer,
          {
            encode: validators.function,
            serialize: validators.function
          },
          true
        );
      }
    }
    if (config2.allowAbsoluteUrls !== void 0) ;
    else if (this.defaults.allowAbsoluteUrls !== void 0) {
      config2.allowAbsoluteUrls = this.defaults.allowAbsoluteUrls;
    } else {
      config2.allowAbsoluteUrls = true;
    }
    validator.assertOptions(
      config2,
      {
        baseUrl: validators.spelling("baseURL"),
        withXsrfToken: validators.spelling("withXSRFToken")
      },
      true
    );
    config2.method = (config2.method || this.defaults.method || "get").toLowerCase();
    let contextHeaders = headers && utils$1.merge(headers.common, headers[config2.method]);
    headers && utils$1.forEach(["delete", "get", "head", "post", "put", "patch", "query", "common"], (method) => {
      delete headers[method];
    });
    config2.headers = AxiosHeaders$1.concat(contextHeaders, headers);
    const requestInterceptorChain = [];
    let synchronousRequestInterceptors = true;
    this.interceptors.request.forEach(function unshiftRequestInterceptors(interceptor) {
      if (typeof interceptor.runWhen === "function" && interceptor.runWhen(config2) === false) {
        return;
      }
      synchronousRequestInterceptors = synchronousRequestInterceptors && interceptor.synchronous;
      const transitional3 = config2.transitional || transitionalDefaults;
      const legacyInterceptorReqResOrdering = transitional3 && transitional3.legacyInterceptorReqResOrdering;
      if (legacyInterceptorReqResOrdering) {
        requestInterceptorChain.unshift(interceptor.fulfilled, interceptor.rejected);
      } else {
        requestInterceptorChain.push(interceptor.fulfilled, interceptor.rejected);
      }
    });
    const responseInterceptorChain = [];
    this.interceptors.response.forEach(function pushResponseInterceptors(interceptor) {
      responseInterceptorChain.push(interceptor.fulfilled, interceptor.rejected);
    });
    let promise;
    let i = 0;
    let len;
    if (!synchronousRequestInterceptors) {
      const chain = [dispatchRequest.bind(this), void 0];
      chain.unshift(...requestInterceptorChain);
      chain.push(...responseInterceptorChain);
      len = chain.length;
      promise = Promise.resolve(config2);
      while (i < len) {
        promise = promise.then(chain[i++], chain[i++]);
      }
      return promise;
    }
    len = requestInterceptorChain.length;
    let newConfig = config2;
    while (i < len) {
      const onFulfilled = requestInterceptorChain[i++];
      const onRejected = requestInterceptorChain[i++];
      try {
        newConfig = onFulfilled(newConfig);
      } catch (error) {
        onRejected.call(this, error);
        break;
      }
    }
    try {
      promise = dispatchRequest.call(this, newConfig);
    } catch (error) {
      return Promise.reject(error);
    }
    i = 0;
    len = responseInterceptorChain.length;
    while (i < len) {
      promise = promise.then(responseInterceptorChain[i++], responseInterceptorChain[i++]);
    }
    return promise;
  }
  getUri(config2) {
    config2 = mergeConfig$1(this.defaults, config2);
    const fullPath = buildFullPath(config2.baseURL, config2.url, config2.allowAbsoluteUrls, config2);
    return buildURL(fullPath, config2.params, config2.paramsSerializer);
  }
};
utils$1.forEach(["delete", "get", "head", "options"], function forEachMethodNoData(method) {
  Axios$1.prototype[method] = function(url, config2) {
    return this.request(
      mergeConfig$1(config2 || {}, {
        method,
        url,
        data: config2 && utils$1.hasOwnProp(config2, "data") ? config2.data : void 0
      })
    );
  };
});
utils$1.forEach(["post", "put", "patch", "query"], function forEachMethodWithData(method) {
  function generateHTTPMethod(isForm) {
    return function httpMethod(url, data2, config2) {
      return this.request(
        mergeConfig$1(config2 || {}, {
          method,
          headers: isForm ? {
            "Content-Type": "multipart/form-data"
          } : {},
          url,
          data: data2
        })
      );
    };
  }
  Axios$1.prototype[method] = generateHTTPMethod();
  if (method !== "query") {
    Axios$1.prototype[method + "Form"] = generateHTTPMethod(true);
  }
});
let CancelToken$1 = class CancelToken {
  constructor(executor) {
    if (typeof executor !== "function") {
      throw new TypeError("executor must be a function.");
    }
    let resolvePromise;
    this.promise = new Promise(function promiseExecutor(resolve) {
      resolvePromise = resolve;
    });
    const token = this;
    this.promise.then((cancel) => {
      if (!token._listeners) return;
      let i = token._listeners.length;
      while (i-- > 0) {
        token._listeners[i](cancel);
      }
      token._listeners = null;
    });
    this.promise.then = (onfulfilled) => {
      let _resolve;
      const promise = new Promise((resolve) => {
        token.subscribe(resolve);
        _resolve = resolve;
      }).then(onfulfilled);
      promise.cancel = function reject() {
        token.unsubscribe(_resolve);
      };
      return promise;
    };
    executor(function cancel(message, config2, request) {
      if (token.reason) {
        return;
      }
      token.reason = new CanceledError$1(message, config2, request);
      resolvePromise(token.reason);
    });
  }
  /**
   * Throws a `CanceledError` if cancellation has been requested.
   */
  throwIfRequested() {
    if (this.reason) {
      throw this.reason;
    }
  }
  /**
   * Subscribe to the cancel signal
   */
  subscribe(listener) {
    if (this.reason) {
      listener(this.reason);
      return;
    }
    if (this._listeners) {
      this._listeners.push(listener);
    } else {
      this._listeners = [listener];
    }
  }
  /**
   * Unsubscribe from the cancel signal
   */
  unsubscribe(listener) {
    if (!this._listeners) {
      return;
    }
    const index2 = this._listeners.indexOf(listener);
    if (index2 !== -1) {
      this._listeners.splice(index2, 1);
    }
  }
  toAbortSignal() {
    const controller = new AbortController();
    const abort = (err) => {
      controller.abort(err);
    };
    this.subscribe(abort);
    controller.signal.unsubscribe = () => this.unsubscribe(abort);
    return controller.signal;
  }
  /**
   * Returns an object that contains a new `CancelToken` and a function that, when called,
   * cancels the `CancelToken`.
   */
  static source() {
    let cancel;
    const token = new CancelToken(function executor(c) {
      cancel = c;
    });
    return {
      token,
      cancel
    };
  }
};
function spread$1(callback) {
  return function wrap2(arr) {
    return callback.apply(null, arr);
  };
}
function isAxiosError$1(payload) {
  return utils$1.isObject(payload) && payload.isAxiosError === true;
}
const HttpStatusCode$1 = {
  Continue: 100,
  SwitchingProtocols: 101,
  Processing: 102,
  EarlyHints: 103,
  Ok: 200,
  Created: 201,
  Accepted: 202,
  NonAuthoritativeInformation: 203,
  NoContent: 204,
  ResetContent: 205,
  PartialContent: 206,
  MultiStatus: 207,
  AlreadyReported: 208,
  ImUsed: 226,
  MultipleChoices: 300,
  MovedPermanently: 301,
  Found: 302,
  SeeOther: 303,
  NotModified: 304,
  UseProxy: 305,
  Unused: 306,
  TemporaryRedirect: 307,
  PermanentRedirect: 308,
  BadRequest: 400,
  Unauthorized: 401,
  PaymentRequired: 402,
  Forbidden: 403,
  NotFound: 404,
  MethodNotAllowed: 405,
  NotAcceptable: 406,
  ProxyAuthenticationRequired: 407,
  RequestTimeout: 408,
  Conflict: 409,
  Gone: 410,
  LengthRequired: 411,
  PreconditionFailed: 412,
  PayloadTooLarge: 413,
  UriTooLong: 414,
  UnsupportedMediaType: 415,
  RangeNotSatisfiable: 416,
  ExpectationFailed: 417,
  ImATeapot: 418,
  MisdirectedRequest: 421,
  UnprocessableEntity: 422,
  Locked: 423,
  FailedDependency: 424,
  TooEarly: 425,
  UpgradeRequired: 426,
  PreconditionRequired: 428,
  TooManyRequests: 429,
  RequestHeaderFieldsTooLarge: 431,
  UnavailableForLegalReasons: 451,
  InternalServerError: 500,
  NotImplemented: 501,
  BadGateway: 502,
  ServiceUnavailable: 503,
  GatewayTimeout: 504,
  HttpVersionNotSupported: 505,
  VariantAlsoNegotiates: 506,
  InsufficientStorage: 507,
  LoopDetected: 508,
  NotExtended: 510,
  NetworkAuthenticationRequired: 511,
  WebServerIsDown: 521,
  ConnectionTimedOut: 522,
  OriginIsUnreachable: 523,
  TimeoutOccurred: 524,
  SslHandshakeFailed: 525,
  InvalidSslCertificate: 526
};
Object.entries(HttpStatusCode$1).forEach(([key, value]) => {
  HttpStatusCode$1[value] = key;
});
function createInstance(defaultConfig) {
  const context = new Axios$1(defaultConfig);
  const instance = bind(Axios$1.prototype.request, context);
  utils$1.extend(instance, Axios$1.prototype, context, { allOwnKeys: true });
  utils$1.extend(instance, context, null, { allOwnKeys: true });
  instance.create = function create2(instanceConfig) {
    return createInstance(mergeConfig$1(defaultConfig, instanceConfig));
  };
  return instance;
}
const axios = createInstance(defaults);
axios.Axios = Axios$1;
axios.CanceledError = CanceledError$1;
axios.CancelToken = CancelToken$1;
axios.isCancel = isCancel$1;
axios.VERSION = VERSION$1;
axios.toFormData = toFormData$1;
axios.AxiosError = AxiosError$1;
axios.Cancel = axios.CanceledError;
axios.all = function all(promises) {
  return Promise.all(promises);
};
axios.spread = spread$1;
axios.isAxiosError = isAxiosError$1;
axios.mergeConfig = mergeConfig$1;
axios.AxiosHeaders = AxiosHeaders$1;
axios.formToJSON = (thing) => formDataToJSON(utils$1.isHTMLForm(thing) ? new FormData(thing) : thing);
axios.getAdapter = adapters.getAdapter;
axios.HttpStatusCode = HttpStatusCode$1;
axios.default = axios;
const {
  Axios: Axios2,
  AxiosError: AxiosError2,
  CanceledError: CanceledError2,
  isCancel,
  CancelToken: CancelToken2,
  VERSION,
  all: all2,
  Cancel,
  isAxiosError,
  spread,
  toFormData,
  AxiosHeaders: AxiosHeaders2,
  HttpStatusCode,
  formToJSON,
  getAdapter,
  mergeConfig,
  create
} = axios;
const index$2 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  Axios: Axios2,
  AxiosError: AxiosError2,
  AxiosHeaders: AxiosHeaders2,
  Cancel,
  CancelToken: CancelToken2,
  CanceledError: CanceledError2,
  HttpStatusCode,
  VERSION,
  all: all2,
  create,
  default: axios,
  formToJSON,
  getAdapter,
  isAxiosError,
  isCancel,
  mergeConfig,
  spread,
  toFormData
}, Symbol.toStringTag, { value: "Module" }));
var ElementType;
(function(ElementType2) {
  ElementType2["Root"] = "root";
  ElementType2["Text"] = "text";
  ElementType2["Directive"] = "directive";
  ElementType2["Comment"] = "comment";
  ElementType2["Script"] = "script";
  ElementType2["Style"] = "style";
  ElementType2["Tag"] = "tag";
  ElementType2["CDATA"] = "cdata";
  ElementType2["Doctype"] = "doctype";
})(ElementType || (ElementType = {}));
function isTag$3(elem) {
  return elem.type === ElementType.Tag || elem.type === ElementType.Script || elem.type === ElementType.Style;
}
const Root = ElementType.Root;
const Text$2 = ElementType.Text;
const Directive = ElementType.Directive;
const Comment$2 = ElementType.Comment;
const Script = ElementType.Script;
const Style = ElementType.Style;
const Tag = ElementType.Tag;
const CDATA$2 = ElementType.CDATA;
const Doctype = ElementType.Doctype;
let Node$1 = class Node {
  constructor() {
    this.parent = null;
    this.prev = null;
    this.next = null;
    this.startIndex = null;
    this.endIndex = null;
  }
  // Read-write aliases for properties
  /**
   * Same as {@link parent}.
   * [DOM spec](https://dom.spec.whatwg.org)-compatible alias.
   */
  get parentNode() {
    return this.parent;
  }
  set parentNode(parent2) {
    this.parent = parent2;
  }
  /**
   * Same as {@link prev}.
   * [DOM spec](https://dom.spec.whatwg.org)-compatible alias.
   */
  get previousSibling() {
    return this.prev;
  }
  set previousSibling(prev2) {
    this.prev = prev2;
  }
  /**
   * Same as {@link next}.
   * [DOM spec](https://dom.spec.whatwg.org)-compatible alias.
   */
  get nextSibling() {
    return this.next;
  }
  set nextSibling(next2) {
    this.next = next2;
  }
  /**
   * Clone this node, and optionally its children.
   *
   * @param recursive Clone child nodes as well.
   * @returns A clone of the node.
   */
  cloneNode(recursive = false) {
    return cloneNode$1(this, recursive);
  }
};
let DataNode$1 = class DataNode extends Node$1 {
  /**
   * @param data The content of the data node
   */
  constructor(data2) {
    super();
    this.data = data2;
  }
  /**
   * Same as {@link data}.
   * [DOM spec](https://dom.spec.whatwg.org)-compatible alias.
   */
  get nodeValue() {
    return this.data;
  }
  set nodeValue(data2) {
    this.data = data2;
  }
};
let Text$1 = class Text extends DataNode$1 {
  constructor() {
    super(...arguments);
    this.type = ElementType.Text;
  }
  get nodeType() {
    return 3;
  }
};
let Comment$1 = class Comment extends DataNode$1 {
  constructor() {
    super(...arguments);
    this.type = ElementType.Comment;
  }
  get nodeType() {
    return 8;
  }
};
let ProcessingInstruction$1 = class ProcessingInstruction extends DataNode$1 {
  constructor(name, data2) {
    super(data2);
    this.name = name;
    this.type = ElementType.Directive;
  }
  get nodeType() {
    return 1;
  }
};
let NodeWithChildren$1 = class NodeWithChildren extends Node$1 {
  /**
   * @param children Children of the node. Only certain node types can have children.
   */
  constructor(children2) {
    super();
    this.children = children2;
  }
  // Aliases
  /** First child of the node. */
  get firstChild() {
    var _a2;
    return (_a2 = this.children[0]) !== null && _a2 !== void 0 ? _a2 : null;
  }
  /** Last child of the node. */
  get lastChild() {
    return this.children.length > 0 ? this.children[this.children.length - 1] : null;
  }
  /**
   * Same as {@link children}.
   * [DOM spec](https://dom.spec.whatwg.org)-compatible alias.
   */
  get childNodes() {
    return this.children;
  }
  set childNodes(children2) {
    this.children = children2;
  }
};
let CDATA$1 = class CDATA extends NodeWithChildren$1 {
  constructor() {
    super(...arguments);
    this.type = ElementType.CDATA;
  }
  get nodeType() {
    return 4;
  }
};
let Document$1 = class Document extends NodeWithChildren$1 {
  constructor() {
    super(...arguments);
    this.type = ElementType.Root;
  }
  get nodeType() {
    return 9;
  }
};
let Element$1 = class Element extends NodeWithChildren$1 {
  /**
   * @param name Name of the tag, eg. `div`, `span`.
   * @param attribs Object mapping attribute names to attribute values.
   * @param children Children of the node.
   */
  constructor(name, attribs, children2 = [], type = name === "script" ? ElementType.Script : name === "style" ? ElementType.Style : ElementType.Tag) {
    super(children2);
    this.name = name;
    this.attribs = attribs;
    this.type = type;
  }
  get nodeType() {
    return 1;
  }
  // DOM Level 1 aliases
  /**
   * Same as {@link name}.
   * [DOM spec](https://dom.spec.whatwg.org)-compatible alias.
   */
  get tagName() {
    return this.name;
  }
  set tagName(name) {
    this.name = name;
  }
  get attributes() {
    return Object.keys(this.attribs).map((name) => {
      var _a2, _b;
      return {
        name,
        value: this.attribs[name],
        namespace: (_a2 = this["x-attribsNamespace"]) === null || _a2 === void 0 ? void 0 : _a2[name],
        prefix: (_b = this["x-attribsPrefix"]) === null || _b === void 0 ? void 0 : _b[name]
      };
    });
  }
};
function isTag$2(node) {
  return isTag$3(node);
}
function isCDATA$2(node) {
  return node.type === ElementType.CDATA;
}
function isText$2(node) {
  return node.type === ElementType.Text;
}
function isComment$2(node) {
  return node.type === ElementType.Comment;
}
function isDirective$1(node) {
  return node.type === ElementType.Directive;
}
function isDocument$2(node) {
  return node.type === ElementType.Root;
}
function hasChildren$1(node) {
  return Object.prototype.hasOwnProperty.call(node, "children");
}
function cloneNode$1(node, recursive = false) {
  let result;
  if (isText$2(node)) {
    result = new Text$1(node.data);
  } else if (isComment$2(node)) {
    result = new Comment$1(node.data);
  } else if (isTag$2(node)) {
    const children2 = recursive ? cloneChildren$1(node.children) : [];
    const clone2 = new Element$1(node.name, { ...node.attribs }, children2);
    children2.forEach((child) => child.parent = clone2);
    if (node.namespace != null) {
      clone2.namespace = node.namespace;
    }
    if (node["x-attribsNamespace"]) {
      clone2["x-attribsNamespace"] = { ...node["x-attribsNamespace"] };
    }
    if (node["x-attribsPrefix"]) {
      clone2["x-attribsPrefix"] = { ...node["x-attribsPrefix"] };
    }
    result = clone2;
  } else if (isCDATA$2(node)) {
    const children2 = recursive ? cloneChildren$1(node.children) : [];
    const clone2 = new CDATA$1(children2);
    children2.forEach((child) => child.parent = clone2);
    result = clone2;
  } else if (isDocument$2(node)) {
    const children2 = recursive ? cloneChildren$1(node.children) : [];
    const clone2 = new Document$1(children2);
    children2.forEach((child) => child.parent = clone2);
    if (node["x-mode"]) {
      clone2["x-mode"] = node["x-mode"];
    }
    result = clone2;
  } else if (isDirective$1(node)) {
    const instruction = new ProcessingInstruction$1(node.name, node.data);
    if (node["x-name"] != null) {
      instruction["x-name"] = node["x-name"];
      instruction["x-publicId"] = node["x-publicId"];
      instruction["x-systemId"] = node["x-systemId"];
    }
    result = instruction;
  } else {
    throw new Error(`Not implemented yet: ${node.type}`);
  }
  result.startIndex = node.startIndex;
  result.endIndex = node.endIndex;
  if (node.sourceCodeLocation != null) {
    result.sourceCodeLocation = node.sourceCodeLocation;
  }
  return result;
}
function cloneChildren$1(childs) {
  const children2 = childs.map((child) => cloneNode$1(child, true));
  for (let i = 1; i < children2.length; i++) {
    children2[i].prev = children2[i - 1];
    children2[i - 1].next = children2[i];
  }
  return children2;
}
const defaultOpts$2 = {
  withStartIndices: false,
  withEndIndices: false,
  xmlMode: false
};
class DomHandler {
  /**
   * @param callback Called once parsing has completed.
   * @param options Settings for the handler.
   * @param elementCB Callback whenever a tag is closed.
   */
  constructor(callback, options2, elementCB) {
    this.dom = [];
    this.root = new Document$1(this.dom);
    this.done = false;
    this.tagStack = [this.root];
    this.lastNode = null;
    this.parser = null;
    if (typeof options2 === "function") {
      elementCB = options2;
      options2 = defaultOpts$2;
    }
    if (typeof callback === "object") {
      options2 = callback;
      callback = void 0;
    }
    this.callback = callback !== null && callback !== void 0 ? callback : null;
    this.options = options2 !== null && options2 !== void 0 ? options2 : defaultOpts$2;
    this.elementCB = elementCB !== null && elementCB !== void 0 ? elementCB : null;
  }
  onparserinit(parser) {
    this.parser = parser;
  }
  // Resets the handler back to starting state
  onreset() {
    this.dom = [];
    this.root = new Document$1(this.dom);
    this.done = false;
    this.tagStack = [this.root];
    this.lastNode = null;
    this.parser = null;
  }
  // Signals the handler that parsing is done
  onend() {
    if (this.done)
      return;
    this.done = true;
    this.parser = null;
    this.handleCallback(null);
  }
  onerror(error) {
    this.handleCallback(error);
  }
  onclosetag() {
    this.lastNode = null;
    const elem = this.tagStack.pop();
    if (this.options.withEndIndices) {
      elem.endIndex = this.parser.endIndex;
    }
    if (this.elementCB)
      this.elementCB(elem);
  }
  onopentag(name, attribs) {
    const type = this.options.xmlMode ? ElementType.Tag : void 0;
    const element = new Element$1(name, attribs, void 0, type);
    this.addNode(element);
    this.tagStack.push(element);
  }
  ontext(data2) {
    const { lastNode } = this;
    if (lastNode && lastNode.type === ElementType.Text) {
      lastNode.data += data2;
      if (this.options.withEndIndices) {
        lastNode.endIndex = this.parser.endIndex;
      }
    } else {
      const node = new Text$1(data2);
      this.addNode(node);
      this.lastNode = node;
    }
  }
  oncomment(data2) {
    if (this.lastNode && this.lastNode.type === ElementType.Comment) {
      this.lastNode.data += data2;
      return;
    }
    const node = new Comment$1(data2);
    this.addNode(node);
    this.lastNode = node;
  }
  oncommentend() {
    this.lastNode = null;
  }
  oncdatastart() {
    const text2 = new Text$1("");
    const node = new CDATA$1([text2]);
    this.addNode(node);
    text2.parent = node;
    this.lastNode = text2;
  }
  oncdataend() {
    this.lastNode = null;
  }
  onprocessinginstruction(name, data2) {
    const node = new ProcessingInstruction$1(name, data2);
    this.addNode(node);
  }
  handleCallback(error) {
    if (typeof this.callback === "function") {
      this.callback(error, this.dom);
    } else if (error) {
      throw error;
    }
  }
  addNode(node) {
    const parent2 = this.tagStack[this.tagStack.length - 1];
    const previousSibling = parent2.children[parent2.children.length - 1];
    if (this.options.withStartIndices) {
      node.startIndex = this.parser.startIndex;
    }
    if (this.options.withEndIndices) {
      node.endIndex = this.parser.endIndex;
    }
    parent2.children.push(node);
    if (previousSibling) {
      node.prev = previousSibling;
      previousSibling.next = node;
    }
    node.parent = parent2;
    this.lastNode = null;
  }
}
const htmlDecodeTree$1 = new Uint16Array(
  // prettier-ignore
  'ᵁ<Õıʊҝջאٵ۞ޢߖࠏ੊ઑඡ๭༉༦჊ረዡᐕᒝᓃᓟᔥ\0\0\0\0\0\0ᕫᛍᦍᰒᷝ὾⁠↰⊍⏀⏻⑂⠤⤒ⴈ⹈⿎〖㊺㘹㞬㣾㨨㩱㫠㬮ࠀEMabcfglmnoprstu\\bfms¦³¹ÈÏlig耻Æ䃆P耻&䀦cute耻Á䃁reve;䄂Āiyx}rc耻Â䃂;䐐r;쀀𝔄rave耻À䃀pha;䎑acr;䄀d;橓Āgp¡on;䄄f;쀀𝔸plyFunction;恡ing耻Å䃅Ācs¾Ãr;쀀𝒜ign;扔ilde耻Ã䃃ml耻Ä䃄ЀaceforsuåûþėĜĢħĪĀcrêòkslash;或Ŷöø;櫧ed;挆y;䐑ƀcrtąċĔause;戵noullis;愬a;䎒r;쀀𝔅pf;쀀𝔹eve;䋘còēmpeq;扎܀HOacdefhilorsuōőŖƀƞƢƵƷƺǜȕɳɸɾcy;䐧PY耻©䂩ƀcpyŝŢźute;䄆Ā;iŧŨ拒talDifferentialD;慅leys;愭ȀaeioƉƎƔƘron;䄌dil耻Ç䃇rc;䄈nint;戰ot;䄊ĀdnƧƭilla;䂸terDot;䂷òſi;䎧rcleȀDMPTǇǋǑǖot;抙inus;抖lus;投imes;抗oĀcsǢǸkwiseContourIntegral;戲eCurlyĀDQȃȏoubleQuote;思uote;怙ȀlnpuȞȨɇɕonĀ;eȥȦ户;橴ƀgitȯȶȺruent;扡nt;戯ourIntegral;戮ĀfrɌɎ;愂oduct;成nterClockwiseContourIntegral;戳oss;樯cr;쀀𝒞pĀ;Cʄʅ拓ap;才րDJSZacefiosʠʬʰʴʸˋ˗ˡ˦̳ҍĀ;oŹʥtrahd;椑cy;䐂cy;䐅cy;䐏ƀgrsʿ˄ˇger;怡r;憡hv;櫤Āayː˕ron;䄎;䐔lĀ;t˝˞戇a;䎔r;쀀𝔇Āaf˫̧Ācm˰̢riticalȀADGT̖̜̀̆cute;䂴oŴ̋̍;䋙bleAcute;䋝rave;䁠ilde;䋜ond;拄ferentialD;慆Ѱ̽\0\0\0͔͂\0Ѕf;쀀𝔻ƀ;DE͈͉͍䂨ot;惜qual;扐blèCDLRUVͣͲ΂ϏϢϸontourIntegraìȹoɴ͹\0\0ͻ»͉nArrow;懓Āeo·ΤftƀARTΐΖΡrrow;懐ightArrow;懔eåˊngĀLRΫτeftĀARγιrrow;柸ightArrow;柺ightArrow;柹ightĀATϘϞrrow;懒ee;抨pɁϩ\0\0ϯrrow;懑ownArrow;懕erticalBar;戥ǹABLRTaВЪаўѿͼrrowƀ;BUНОТ憓ar;椓pArrow;懵reve;䌑eft˒к\0ц\0ѐightVector;楐eeVector;楞ectorĀ;Bљњ憽ar;楖ightǔѧ\0ѱeeVector;楟ectorĀ;BѺѻ懁ar;楗eeĀ;A҆҇护rrow;憧ĀctҒҗr;쀀𝒟rok;䄐ࠀNTacdfglmopqstuxҽӀӄӋӞӢӧӮӵԡԯԶՒ՝ՠեG;䅊H耻Ð䃐cute耻É䃉ƀaiyӒӗӜron;䄚rc耻Ê䃊;䐭ot;䄖r;쀀𝔈rave耻È䃈ement;戈ĀapӺӾcr;䄒tyɓԆ\0\0ԒmallSquare;旻erySmallSquare;斫ĀgpԦԪon;䄘f;쀀𝔼silon;䎕uĀaiԼՉlĀ;TՂՃ橵ilde;扂librium;懌Āci՗՚r;愰m;橳a;䎗ml耻Ë䃋Āipժկsts;戃onentialE;慇ʀcfiosօֈ֍ֲ׌y;䐤r;쀀𝔉lledɓ֗\0\0֣mallSquare;旼erySmallSquare;斪Ͱֺ\0ֿ\0\0ׄf;쀀𝔽All;戀riertrf;愱cò׋؀JTabcdfgorstר׬ׯ׺؀ؒؖ؛؝أ٬ٲcy;䐃耻>䀾mmaĀ;d׷׸䎓;䏜reve;䄞ƀeiy؇،ؐdil;䄢rc;䄜;䐓ot;䄠r;쀀𝔊;拙pf;쀀𝔾eater̀EFGLSTصلَٖٛ٦qualĀ;Lؾؿ扥ess;招ullEqual;执reater;檢ess;扷lantEqual;橾ilde;扳cr;쀀𝒢;扫ЀAacfiosuڅڋږڛڞڪھۊRDcy;䐪Āctڐڔek;䋇;䁞irc;䄤r;愌lbertSpace;愋ǰگ\0ڲf;愍izontalLine;攀Āctۃۅòکrok;䄦mpńېۘownHumðįqual;扏܀EJOacdfgmnostuۺ۾܃܇܎ܚܞܡܨ݄ݸދޏޕcy;䐕lig;䄲cy;䐁cute耻Í䃍Āiyܓܘrc耻Î䃎;䐘ot;䄰r;愑rave耻Ì䃌ƀ;apܠܯܿĀcgܴܷr;䄪inaryI;慈lieóϝǴ݉\0ݢĀ;eݍݎ戬Āgrݓݘral;戫section;拂isibleĀCTݬݲomma;恣imes;恢ƀgptݿރވon;䄮f;쀀𝕀a;䎙cr;愐ilde;䄨ǫޚ\0ޞcy;䐆l耻Ï䃏ʀcfosuެ޷޼߂ߐĀiyޱ޵rc;䄴;䐙r;쀀𝔍pf;쀀𝕁ǣ߇\0ߌr;쀀𝒥rcy;䐈kcy;䐄΀HJacfosߤߨ߽߬߱ࠂࠈcy;䐥cy;䐌ppa;䎚Āey߶߻dil;䄶;䐚r;쀀𝔎pf;쀀𝕂cr;쀀𝒦րJTaceflmostࠥࠩࠬࡐࡣ঳সে্਷ੇcy;䐉耻<䀼ʀcmnpr࠷࠼ࡁࡄࡍute;䄹bda;䎛g;柪lacetrf;愒r;憞ƀaeyࡗ࡜ࡡron;䄽dil;䄻;䐛Āfsࡨ॰tԀACDFRTUVarࡾࢩࢱࣦ࣠ࣼयज़ΐ४Ānrࢃ࢏gleBracket;柨rowƀ;BR࢙࢚࢞憐ar;懤ightArrow;懆eiling;挈oǵࢷ\0ࣃbleBracket;柦nǔࣈ\0࣒eeVector;楡ectorĀ;Bࣛࣜ懃ar;楙loor;挊ightĀAV࣯ࣵrrow;憔ector;楎Āerँगeƀ;AVउऊऐ抣rrow;憤ector;楚iangleƀ;BEतथऩ抲ar;槏qual;抴pƀDTVषूौownVector;楑eeVector;楠ectorĀ;Bॖॗ憿ar;楘ectorĀ;B॥०憼ar;楒ightáΜs̀EFGLSTॾঋকঝঢভqualGreater;拚ullEqual;扦reater;扶ess;檡lantEqual;橽ilde;扲r;쀀𝔏Ā;eঽা拘ftarrow;懚idot;䄿ƀnpw৔ਖਛgȀLRlr৞৷ਂਐeftĀAR০৬rrow;柵ightArrow;柷ightArrow;柶eftĀarγਊightáοightáϊf;쀀𝕃erĀLRਢਬeftArrow;憙ightArrow;憘ƀchtਾੀੂòࡌ;憰rok;䅁;扪Ѐacefiosuਗ਼੝੠੷੼અઋ઎p;椅y;䐜Ādl੥੯iumSpace;恟lintrf;愳r;쀀𝔐nusPlus;戓pf;쀀𝕄cò੶;䎜ҀJacefostuણધભીଔଙඑ඗ඞcy;䐊cute;䅃ƀaey઴હાron;䅇dil;䅅;䐝ƀgswે૰଎ativeƀMTV૓૟૨ediumSpace;怋hiĀcn૦૘ë૙eryThiî૙tedĀGL૸ଆreaterGreateòٳessLesóੈLine;䀊r;쀀𝔑ȀBnptଢନଷ଺reak;恠BreakingSpace;䂠f;愕ڀ;CDEGHLNPRSTV୕ୖ୪୼஡௫ఄ౞಄ದ೘ൡඅ櫬Āou୛୤ngruent;扢pCap;扭oubleVerticalBar;戦ƀlqxஃஊ஛ement;戉ualĀ;Tஒஓ扠ilde;쀀≂̸ists;戄reater΀;EFGLSTஶஷ஽௉௓௘௥扯qual;扱ullEqual;쀀≧̸reater;쀀≫̸ess;批lantEqual;쀀⩾̸ilde;扵umpń௲௽ownHump;쀀≎̸qual;쀀≏̸eĀfsఊధtTriangleƀ;BEచఛడ拪ar;쀀⧏̸qual;括s̀;EGLSTవశ఼ౄోౘ扮qual;扰reater;扸ess;쀀≪̸lantEqual;쀀⩽̸ilde;扴estedĀGL౨౹reaterGreater;쀀⪢̸essLess;쀀⪡̸recedesƀ;ESಒಓಛ技qual;쀀⪯̸lantEqual;拠ĀeiಫಹverseElement;戌ghtTriangleƀ;BEೋೌ೒拫ar;쀀⧐̸qual;拭ĀquೝഌuareSuĀbp೨೹setĀ;E೰ೳ쀀⊏̸qual;拢ersetĀ;Eഃആ쀀⊐̸qual;拣ƀbcpഓതൎsetĀ;Eഛഞ쀀⊂⃒qual;抈ceedsȀ;ESTലള഻െ抁qual;쀀⪰̸lantEqual;拡ilde;쀀≿̸ersetĀ;E൘൛쀀⊃⃒qual;抉ildeȀ;EFT൮൯൵ൿ扁qual;扄ullEqual;扇ilde;扉erticalBar;戤cr;쀀𝒩ilde耻Ñ䃑;䎝܀Eacdfgmoprstuvලෂ෉෕ෛ෠෧෼ขภยา฿ไlig;䅒cute耻Ó䃓Āiy෎ීrc耻Ô䃔;䐞blac;䅐r;쀀𝔒rave耻Ò䃒ƀaei෮ෲ෶cr;䅌ga;䎩cron;䎟pf;쀀𝕆enCurlyĀDQฎบoubleQuote;怜uote;怘;橔Āclวฬr;쀀𝒪ash耻Ø䃘iŬื฼de耻Õ䃕es;樷ml耻Ö䃖erĀBP๋๠Āar๐๓r;怾acĀek๚๜;揞et;掴arenthesis;揜Ҁacfhilors๿ງຊຏຒດຝະ໼rtialD;戂y;䐟r;쀀𝔓i;䎦;䎠usMinus;䂱Āipຢອncareplanåڝf;愙Ȁ;eio຺ູ໠໤檻cedesȀ;EST່້໏໚扺qual;檯lantEqual;扼ilde;找me;怳Ādp໩໮uct;戏ortionĀ;aȥ໹l;戝Āci༁༆r;쀀𝒫;䎨ȀUfos༑༖༛༟OT耻"䀢r;쀀𝔔pf;愚cr;쀀𝒬؀BEacefhiorsu༾གྷཇའཱིྦྷྪྭ႖ႩႴႾarr;椐G耻®䂮ƀcnrཎནབute;䅔g;柫rĀ;tཛྷཝ憠l;椖ƀaeyཧཬཱron;䅘dil;䅖;䐠Ā;vླྀཹ愜erseĀEUྂྙĀlq྇ྎement;戋uilibrium;懋pEquilibrium;楯r»ཹo;䎡ghtЀACDFTUVa࿁࿫࿳ဢဨၛႇϘĀnr࿆࿒gleBracket;柩rowƀ;BL࿜࿝࿡憒ar;懥eftArrow;懄eiling;按oǵ࿹\0စbleBracket;柧nǔည\0နeeVector;楝ectorĀ;Bဝသ懂ar;楕loor;挋Āerိ၃eƀ;AVဵံြ抢rrow;憦ector;楛iangleƀ;BEၐၑၕ抳ar;槐qual;抵pƀDTVၣၮၸownVector;楏eeVector;楜ectorĀ;Bႂႃ憾ar;楔ectorĀ;B႑႒懀ar;楓Āpuႛ႞f;愝ndImplies;楰ightarrow;懛ĀchႹႼr;愛;憱leDelayed;槴ڀHOacfhimoqstuფჱჷჽᄙᄞᅑᅖᅡᅧᆵᆻᆿĀCcჩხHcy;䐩y;䐨FTcy;䐬cute;䅚ʀ;aeiyᄈᄉᄎᄓᄗ檼ron;䅠dil;䅞rc;䅜;䐡r;쀀𝔖ortȀDLRUᄪᄴᄾᅉownArrow»ОeftArrow»࢚ightArrow»࿝pArrow;憑gma;䎣allCircle;战pf;쀀𝕊ɲᅭ\0\0ᅰt;戚areȀ;ISUᅻᅼᆉᆯ斡ntersection;抓uĀbpᆏᆞsetĀ;Eᆗᆘ抏qual;抑ersetĀ;Eᆨᆩ抐qual;抒nion;抔cr;쀀𝒮ar;拆ȀbcmpᇈᇛሉላĀ;sᇍᇎ拐etĀ;Eᇍᇕqual;抆ĀchᇠህeedsȀ;ESTᇭᇮᇴᇿ扻qual;檰lantEqual;扽ilde;承Tháྌ;我ƀ;esሒሓሣ拑rsetĀ;Eሜም抃qual;抇et»ሓրHRSacfhiorsሾቄ቉ቕ቞ቱቶኟዂወዑORN耻Þ䃞ADE;愢ĀHc቎ቒcy;䐋y;䐦Ābuቚቜ;䀉;䎤ƀaeyብቪቯron;䅤dil;䅢;䐢r;쀀𝔗Āeiቻ኉ǲኀ\0ኇefore;戴a;䎘Ācn኎ኘkSpace;쀀  Space;怉ldeȀ;EFTካኬኲኼ戼qual;扃ullEqual;扅ilde;扈pf;쀀𝕋ipleDot;惛Āctዖዛr;쀀𝒯rok;䅦ૡዷጎጚጦ\0ጬጱ\0\0\0\0\0ጸጽ፷ᎅ\0᏿ᐄᐊᐐĀcrዻጁute耻Ú䃚rĀ;oጇገ憟cir;楉rǣጓ\0጖y;䐎ve;䅬Āiyጞጣrc耻Û䃛;䐣blac;䅰r;쀀𝔘rave耻Ù䃙acr;䅪Ādiፁ፩erĀBPፈ፝Āarፍፐr;䁟acĀekፗፙ;揟et;掵arenthesis;揝onĀ;P፰፱拃lus;抎Āgp፻፿on;䅲f;쀀𝕌ЀADETadps᎕ᎮᎸᏄϨᏒᏗᏳrrowƀ;BDᅐᎠᎤar;椒ownArrow;懅ownArrow;憕quilibrium;楮eeĀ;AᏋᏌ报rrow;憥ownáϳerĀLRᏞᏨeftArrow;憖ightArrow;憗iĀ;lᏹᏺ䏒on;䎥ing;䅮cr;쀀𝒰ilde;䅨ml耻Ü䃜ҀDbcdefosvᐧᐬᐰᐳᐾᒅᒊᒐᒖash;披ar;櫫y;䐒ashĀ;lᐻᐼ抩;櫦Āerᑃᑅ;拁ƀbtyᑌᑐᑺar;怖Ā;iᑏᑕcalȀBLSTᑡᑥᑪᑴar;戣ine;䁼eparator;杘ilde;所ThinSpace;怊r;쀀𝔙pf;쀀𝕍cr;쀀𝒱dash;抪ʀcefosᒧᒬᒱᒶᒼirc;䅴dge;拀r;쀀𝔚pf;쀀𝕎cr;쀀𝒲Ȁfiosᓋᓐᓒᓘr;쀀𝔛;䎞pf;쀀𝕏cr;쀀𝒳ҀAIUacfosuᓱᓵᓹᓽᔄᔏᔔᔚᔠcy;䐯cy;䐇cy;䐮cute耻Ý䃝Āiyᔉᔍrc;䅶;䐫r;쀀𝔜pf;쀀𝕐cr;쀀𝒴ml;䅸ЀHacdefosᔵᔹᔿᕋᕏᕝᕠᕤcy;䐖cute;䅹Āayᕄᕉron;䅽;䐗ot;䅻ǲᕔ\0ᕛoWidtè૙a;䎖r;愨pf;愤cr;쀀𝒵௡ᖃᖊᖐ\0ᖰᖶᖿ\0\0\0\0ᗆᗛᗫᙟ᙭\0ᚕ᚛ᚲᚹ\0ᚾcute耻á䃡reve;䄃̀;Ediuyᖜᖝᖡᖣᖨᖭ戾;쀀∾̳;房rc耻â䃢te肻´̆;䐰lig耻æ䃦Ā;r²ᖺ;쀀𝔞rave耻à䃠ĀepᗊᗖĀfpᗏᗔsym;愵èᗓha;䎱ĀapᗟcĀclᗤᗧr;䄁g;樿ɤᗰ\0\0ᘊʀ;adsvᗺᗻᗿᘁᘇ戧nd;橕;橜lope;橘;橚΀;elmrszᘘᘙᘛᘞᘿᙏᙙ戠;榤e»ᘙsdĀ;aᘥᘦ戡ѡᘰᘲᘴᘶᘸᘺᘼᘾ;榨;榩;榪;榫;榬;榭;榮;榯tĀ;vᙅᙆ戟bĀ;dᙌᙍ抾;榝Āptᙔᙗh;戢»¹arr;捼Āgpᙣᙧon;䄅f;쀀𝕒΀;Eaeiop዁ᙻᙽᚂᚄᚇᚊ;橰cir;橯;扊d;手s;䀧roxĀ;e዁ᚒñᚃing耻å䃥ƀctyᚡᚦᚨr;쀀𝒶;䀪mpĀ;e዁ᚯñʈilde耻ã䃣ml耻ä䃤Āciᛂᛈoninôɲnt;樑ࠀNabcdefiklnoprsu᛭ᛱᜰ᜼ᝃᝈ᝸᝽០៦ᠹᡐᜍ᤽᥈ᥰot;櫭Ācrᛶ᜞kȀcepsᜀᜅᜍᜓong;扌psilon;䏶rime;怵imĀ;e᜚᜛戽q;拍Ŷᜢᜦee;抽edĀ;gᜬᜭ挅e»ᜭrkĀ;t፜᜷brk;掶Āoyᜁᝁ;䐱quo;怞ʀcmprtᝓ᝛ᝡᝤᝨausĀ;eĊĉptyv;榰séᜌnoõēƀahwᝯ᝱ᝳ;䎲;愶een;扬r;쀀𝔟g΀costuvwឍឝឳេ៕៛៞ƀaiuបពរðݠrc;旯p»፱ƀdptឤឨឭot;樀lus;樁imes;樂ɱឹ\0\0ើcup;樆ar;昅riangleĀdu៍្own;施p;斳plus;樄eåᑄåᒭarow;植ƀako៭ᠦᠵĀcn៲ᠣkƀlst៺֫᠂ozenge;槫riangleȀ;dlr᠒᠓᠘᠝斴own;斾eft;旂ight;斸k;搣Ʊᠫ\0ᠳƲᠯ\0ᠱ;斒;斑4;斓ck;斈ĀeoᠾᡍĀ;qᡃᡆ쀀=⃥uiv;쀀≡⃥t;挐Ȁptwxᡙᡞᡧᡬf;쀀𝕓Ā;tᏋᡣom»Ꮜtie;拈؀DHUVbdhmptuvᢅᢖᢪᢻᣗᣛᣬ᣿ᤅᤊᤐᤡȀLRlrᢎᢐᢒᢔ;敗;敔;敖;敓ʀ;DUduᢡᢢᢤᢦᢨ敐;敦;敩;敤;敧ȀLRlrᢳᢵᢷᢹ;敝;敚;敜;教΀;HLRhlrᣊᣋᣍᣏᣑᣓᣕ救;敬;散;敠;敫;敢;敟ox;槉ȀLRlrᣤᣦᣨᣪ;敕;敒;攐;攌ʀ;DUduڽ᣷᣹᣻᣽;敥;敨;攬;攴inus;抟lus;択imes;抠ȀLRlrᤙᤛᤝ᤟;敛;敘;攘;攔΀;HLRhlrᤰᤱᤳᤵᤷ᤻᤹攂;敪;敡;敞;攼;攤;攜Āevģ᥂bar耻¦䂦Ȁceioᥑᥖᥚᥠr;쀀𝒷mi;恏mĀ;e᜚᜜lƀ;bhᥨᥩᥫ䁜;槅sub;柈Ŭᥴ᥾lĀ;e᥹᥺怢t»᥺pƀ;Eeįᦅᦇ;檮Ā;qۜۛೡᦧ\0᧨ᨑᨕᨲ\0ᨷᩐ\0\0᪴\0\0᫁\0\0ᬡᬮ᭍᭒\0᯽\0ᰌƀcpr᦭ᦲ᧝ute;䄇̀;abcdsᦿᧀᧄ᧊᧕᧙戩nd;橄rcup;橉Āau᧏᧒p;橋p;橇ot;橀;쀀∩︀Āeo᧢᧥t;恁îړȀaeiu᧰᧻ᨁᨅǰ᧵\0᧸s;橍on;䄍dil耻ç䃧rc;䄉psĀ;sᨌᨍ橌m;橐ot;䄋ƀdmnᨛᨠᨦil肻¸ƭptyv;榲t脀¢;eᨭᨮ䂢räƲr;쀀𝔠ƀceiᨽᩀᩍy;䑇ckĀ;mᩇᩈ朓ark»ᩈ;䏇r΀;Ecefms᩟᩠ᩢᩫ᪤᪪᪮旋;槃ƀ;elᩩᩪᩭ䋆q;扗eɡᩴ\0\0᪈rrowĀlr᩼᪁eft;憺ight;憻ʀRSacd᪒᪔᪖᪚᪟»ཇ;擈st;抛irc;抚ash;抝nint;樐id;櫯cir;槂ubsĀ;u᪻᪼晣it»᪼ˬ᫇᫔᫺\0ᬊonĀ;eᫍᫎ䀺Ā;qÇÆɭ᫙\0\0᫢aĀ;t᫞᫟䀬;䁀ƀ;fl᫨᫩᫫戁îᅠeĀmx᫱᫶ent»᫩eóɍǧ᫾\0ᬇĀ;dኻᬂot;橭nôɆƀfryᬐᬔᬗ;쀀𝕔oäɔ脀©;sŕᬝr;愗Āaoᬥᬩrr;憵ss;朗Ācuᬲᬷr;쀀𝒸Ābpᬼ᭄Ā;eᭁᭂ櫏;櫑Ā;eᭉᭊ櫐;櫒dot;拯΀delprvw᭠᭬᭷ᮂᮬᯔ᯹arrĀlr᭨᭪;椸;椵ɰ᭲\0\0᭵r;拞c;拟arrĀ;p᭿ᮀ憶;椽̀;bcdosᮏᮐᮖᮡᮥᮨ截rcap;橈Āauᮛᮞp;橆p;橊ot;抍r;橅;쀀∪︀Ȁalrv᮵ᮿᯞᯣrrĀ;mᮼᮽ憷;椼yƀevwᯇᯔᯘqɰᯎ\0\0ᯒreã᭳uã᭵ee;拎edge;拏en耻¤䂤earrowĀlrᯮ᯳eft»ᮀight»ᮽeäᯝĀciᰁᰇoninôǷnt;戱lcty;挭ঀAHabcdefhijlorstuwz᰸᰻᰿ᱝᱩᱵᲊᲞᲬᲷ᳻᳿ᴍᵻᶑᶫᶻ᷆᷍rò΁ar;楥Ȁglrs᱈ᱍ᱒᱔ger;怠eth;愸òᄳhĀ;vᱚᱛ怐»ऊūᱡᱧarow;椏aã̕Āayᱮᱳron;䄏;䐴ƀ;ao̲ᱼᲄĀgrʿᲁr;懊tseq;橷ƀglmᲑᲔᲘ耻°䂰ta;䎴ptyv;榱ĀirᲣᲨsht;楿;쀀𝔡arĀlrᲳᲵ»ࣜ»သʀaegsv᳂͸᳖᳜᳠mƀ;oș᳊᳔ndĀ;ș᳑uit;晦amma;䏝in;拲ƀ;io᳧᳨᳸䃷de脀÷;o᳧ᳰntimes;拇nø᳷cy;䑒cɯᴆ\0\0ᴊrn;挞op;挍ʀlptuwᴘᴝᴢᵉᵕlar;䀤f;쀀𝕕ʀ;emps̋ᴭᴷᴽᵂqĀ;d͒ᴳot;扑inus;戸lus;戔quare;抡blebarwedgåúnƀadhᄮᵝᵧownarrowóᲃarpoonĀlrᵲᵶefôᲴighôᲶŢᵿᶅkaro÷གɯᶊ\0\0ᶎrn;挟op;挌ƀcotᶘᶣᶦĀryᶝᶡ;쀀𝒹;䑕l;槶rok;䄑Ādrᶰᶴot;拱iĀ;fᶺ᠖斿Āah᷀᷃ròЩaòྦangle;榦Āci᷒ᷕy;䑟grarr;柿ऀDacdefglmnopqrstuxḁḉḙḸոḼṉṡṾấắẽỡἪἷὄ὎὚ĀDoḆᴴoôᲉĀcsḎḔute耻é䃩ter;橮ȀaioyḢḧḱḶron;䄛rĀ;cḭḮ扖耻ê䃪lon;払;䑍ot;䄗ĀDrṁṅot;扒;쀀𝔢ƀ;rsṐṑṗ檚ave耻è䃨Ā;dṜṝ檖ot;檘Ȁ;ilsṪṫṲṴ檙nters;揧;愓Ā;dṹṺ檕ot;檗ƀapsẅẉẗcr;䄓tyƀ;svẒẓẕ戅et»ẓpĀ1;ẝẤĳạả;怄;怅怃ĀgsẪẬ;䅋p;怂ĀgpẴẸon;䄙f;쀀𝕖ƀalsỄỎỒrĀ;sỊị拕l;槣us;橱iƀ;lvỚớở䎵on»ớ;䏵ȀcsuvỪỳἋἣĀioữḱrc»Ḯɩỹ\0\0ỻíՈantĀglἂἆtr»ṝess»Ṻƀaeiἒ἖Ἒls;䀽st;扟vĀ;DȵἠD;橸parsl;槥ĀDaἯἳot;打rr;楱ƀcdiἾὁỸr;愯oô͒ĀahὉὋ;䎷耻ð䃰Āmrὓὗl耻ë䃫o;悬ƀcipὡὤὧl;䀡sôծĀeoὬὴctatioîՙnentialåչৡᾒ\0ᾞ\0ᾡᾧ\0\0ῆῌ\0ΐ\0ῦῪ \0 ⁚llingdotseñṄy;䑄male;晀ƀilrᾭᾳ῁lig;耀ﬃɩᾹ\0\0᾽g;耀ﬀig;耀ﬄ;쀀𝔣lig;耀ﬁlig;쀀fjƀaltῙ῜ῡt;晭ig;耀ﬂns;斱of;䆒ǰ΅\0ῳf;쀀𝕗ĀakֿῷĀ;vῼ´拔;櫙artint;樍Āao‌⁕Ācs‑⁒α‚‰‸⁅⁈\0⁐β•‥‧‪‬\0‮耻½䂽;慓耻¼䂼;慕;慙;慛Ƴ‴\0‶;慔;慖ʴ‾⁁\0\0⁃耻¾䂾;慗;慜5;慘ƶ⁌\0⁎;慚;慝8;慞l;恄wn;挢cr;쀀𝒻ࢀEabcdefgijlnorstv₂₉₟₥₰₴⃰⃵⃺⃿℃ℒℸ̗ℾ⅒↞Ā;lٍ₇;檌ƀcmpₐₕ₝ute;䇵maĀ;dₜ᳚䎳;檆reve;䄟Āiy₪₮rc;䄝;䐳ot;䄡Ȁ;lqsؾق₽⃉ƀ;qsؾٌ⃄lanô٥Ȁ;cdl٥⃒⃥⃕c;檩otĀ;o⃜⃝檀Ā;l⃢⃣檂;檄Ā;e⃪⃭쀀⋛︀s;檔r;쀀𝔤Ā;gٳ؛mel;愷cy;䑓Ȁ;Eajٚℌℎℐ;檒;檥;檤ȀEaesℛℝ℩ℴ;扩pĀ;p℣ℤ檊rox»ℤĀ;q℮ℯ檈Ā;q℮ℛim;拧pf;쀀𝕘Āci⅃ⅆr;愊mƀ;el٫ⅎ⅐;檎;檐茀>;cdlqr׮ⅠⅪⅮⅳⅹĀciⅥⅧ;檧r;橺ot;拗Par;榕uest;橼ʀadelsↄⅪ←ٖ↛ǰ↉\0↎proø₞r;楸qĀlqؿ↖lesó₈ií٫Āen↣↭rtneqq;쀀≩︀Å↪ԀAabcefkosy⇄⇇⇱⇵⇺∘∝∯≨≽ròΠȀilmr⇐⇔⇗⇛rsðᒄf»․ilôکĀdr⇠⇤cy;䑊ƀ;cwࣴ⇫⇯ir;楈;憭ar;意irc;䄥ƀalr∁∎∓rtsĀ;u∉∊晥it»∊lip;怦con;抹r;쀀𝔥sĀew∣∩arow;椥arow;椦ʀamopr∺∾≃≞≣rr;懿tht;戻kĀlr≉≓eftarrow;憩ightarrow;憪f;쀀𝕙bar;怕ƀclt≯≴≸r;쀀𝒽asè⇴rok;䄧Ābp⊂⊇ull;恃hen»ᱛૡ⊣\0⊪\0⊸⋅⋎\0⋕⋳\0\0⋸⌢⍧⍢⍿\0⎆⎪⎴cute耻í䃭ƀ;iyݱ⊰⊵rc耻î䃮;䐸Ācx⊼⊿y;䐵cl耻¡䂡ĀfrΟ⋉;쀀𝔦rave耻ì䃬Ȁ;inoܾ⋝⋩⋮Āin⋢⋦nt;樌t;戭fin;槜ta;愩lig;䄳ƀaop⋾⌚⌝ƀcgt⌅⌈⌗r;䄫ƀelpܟ⌏⌓inåގarôܠh;䄱f;抷ed;䆵ʀ;cfotӴ⌬⌱⌽⍁are;愅inĀ;t⌸⌹戞ie;槝doô⌙ʀ;celpݗ⍌⍐⍛⍡al;抺Āgr⍕⍙eróᕣã⍍arhk;樗rod;樼Ȁcgpt⍯⍲⍶⍻y;䑑on;䄯f;쀀𝕚a;䎹uest耻¿䂿Āci⎊⎏r;쀀𝒾nʀ;EdsvӴ⎛⎝⎡ӳ;拹ot;拵Ā;v⎦⎧拴;拳Ā;iݷ⎮lde;䄩ǫ⎸\0⎼cy;䑖l耻ï䃯̀cfmosu⏌⏗⏜⏡⏧⏵Āiy⏑⏕rc;䄵;䐹r;쀀𝔧ath;䈷pf;쀀𝕛ǣ⏬\0⏱r;쀀𝒿rcy;䑘kcy;䑔Ѐacfghjos␋␖␢␧␭␱␵␻ppaĀ;v␓␔䎺;䏰Āey␛␠dil;䄷;䐺r;쀀𝔨reen;䄸cy;䑅cy;䑜pf;쀀𝕜cr;쀀𝓀஀ABEHabcdefghjlmnoprstuv⑰⒁⒆⒍⒑┎┽╚▀♎♞♥♹♽⚚⚲⛘❝❨➋⟀⠁⠒ƀart⑷⑺⑼rò৆òΕail;椛arr;椎Ā;gঔ⒋;檋ar;楢ॣ⒥\0⒪\0⒱\0\0\0\0\0⒵Ⓔ\0ⓆⓈⓍ\0⓹ute;䄺mptyv;榴raîࡌbda;䎻gƀ;dlࢎⓁⓃ;榑åࢎ;檅uo耻«䂫rЀ;bfhlpst࢙ⓞⓦⓩ⓫⓮⓱⓵Ā;f࢝ⓣs;椟s;椝ë≒p;憫l;椹im;楳l;憢ƀ;ae⓿─┄檫il;椙Ā;s┉┊檭;쀀⪭︀ƀabr┕┙┝rr;椌rk;杲Āak┢┬cĀek┨┪;䁻;䁛Āes┱┳;榋lĀdu┹┻;榏;榍Ȁaeuy╆╋╖╘ron;䄾Ādi═╔il;䄼ìࢰâ┩;䐻Ȁcqrs╣╦╭╽a;椶uoĀ;rนᝆĀdu╲╷har;楧shar;楋h;憲ʀ;fgqs▋▌উ◳◿扤tʀahlrt▘▤▷◂◨rrowĀ;t࢙□aé⓶arpoonĀdu▯▴own»њp»०eftarrows;懇ightƀahs◍◖◞rrowĀ;sࣴࢧarpoonó྘quigarro÷⇰hreetimes;拋ƀ;qs▋ও◺lanôবʀ;cdgsব☊☍☝☨c;檨otĀ;o☔☕橿Ā;r☚☛檁;檃Ā;e☢☥쀀⋚︀s;檓ʀadegs☳☹☽♉♋pproøⓆot;拖qĀgq♃♅ôউgtò⒌ôছiíলƀilr♕࣡♚sht;楼;쀀𝔩Ā;Eজ♣;檑š♩♶rĀdu▲♮Ā;l॥♳;楪lk;斄cy;䑙ʀ;achtੈ⚈⚋⚑⚖rò◁orneòᴈard;楫ri;旺Āio⚟⚤dot;䅀ustĀ;a⚬⚭掰che»⚭ȀEaes⚻⚽⛉⛔;扨pĀ;p⛃⛄檉rox»⛄Ā;q⛎⛏檇Ā;q⛎⚻im;拦Ѐabnoptwz⛩⛴⛷✚✯❁❇❐Ānr⛮⛱g;柬r;懽rëࣁgƀlmr⛿✍✔eftĀar০✇ightá৲apsto;柼ightá৽parrowĀlr✥✩efô⓭ight;憬ƀafl✶✹✽r;榅;쀀𝕝us;樭imes;樴š❋❏st;戗áፎƀ;ef❗❘᠀旊nge»❘arĀ;l❤❥䀨t;榓ʀachmt❳❶❼➅➇ròࢨorneòᶌarĀ;d྘➃;業;怎ri;抿̀achiqt➘➝ੀ➢➮➻quo;怹r;쀀𝓁mƀ;egল➪➬;檍;檏Ābu┪➳oĀ;rฟ➹;怚rok;䅂萀<;cdhilqrࠫ⟒☹⟜⟠⟥⟪⟰Āci⟗⟙;檦r;橹reå◲mes;拉arr;楶uest;橻ĀPi⟵⟹ar;榖ƀ;ef⠀भ᠛旃rĀdu⠇⠍shar;楊har;楦Āen⠗⠡rtneqq;쀀≨︀Å⠞܀Dacdefhilnopsu⡀⡅⢂⢎⢓⢠⢥⢨⣚⣢⣤ઃ⣳⤂Dot;戺Ȁclpr⡎⡒⡣⡽r耻¯䂯Āet⡗⡙;時Ā;e⡞⡟朠se»⡟Ā;sျ⡨toȀ;dluျ⡳⡷⡻owîҌefôएðᏑker;斮Āoy⢇⢌mma;権;䐼ash;怔asuredangle»ᘦr;쀀𝔪o;愧ƀcdn⢯⢴⣉ro耻µ䂵Ȁ;acdᑤ⢽⣀⣄sôᚧir;櫰ot肻·Ƶusƀ;bd⣒ᤃ⣓戒Ā;uᴼ⣘;横ţ⣞⣡p;櫛ò−ðઁĀdp⣩⣮els;抧f;쀀𝕞Āct⣸⣽r;쀀𝓂pos»ᖝƀ;lm⤉⤊⤍䎼timap;抸ఀGLRVabcdefghijlmoprstuvw⥂⥓⥾⦉⦘⧚⧩⨕⨚⩘⩝⪃⪕⪤⪨⬄⬇⭄⭿⮮ⰴⱧⱼ⳩Āgt⥇⥋;쀀⋙̸Ā;v⥐௏쀀≫⃒ƀelt⥚⥲⥶ftĀar⥡⥧rrow;懍ightarrow;懎;쀀⋘̸Ā;v⥻ే쀀≪⃒ightarrow;懏ĀDd⦎⦓ash;抯ash;抮ʀbcnpt⦣⦧⦬⦱⧌la»˞ute;䅄g;쀀∠⃒ʀ;Eiop඄⦼⧀⧅⧈;쀀⩰̸d;쀀≋̸s;䅉roø඄urĀ;a⧓⧔普lĀ;s⧓ସǳ⧟\0⧣p肻 ଷmpĀ;e௹ఀʀaeouy⧴⧾⨃⨐⨓ǰ⧹\0⧻;橃on;䅈dil;䅆ngĀ;dൾ⨊ot;쀀⩭̸p;橂;䐽ash;怓΀;Aadqsxஒ⨩⨭⨻⩁⩅⩐rr;懗rĀhr⨳⨶k;椤Ā;oᏲᏰot;쀀≐̸uiöୣĀei⩊⩎ar;椨í஘istĀ;s஠டr;쀀𝔫ȀEest௅⩦⩹⩼ƀ;qs஼⩭௡ƀ;qs஼௅⩴lanô௢ií௪Ā;rஶ⪁»ஷƀAap⪊⪍⪑rò⥱rr;憮ar;櫲ƀ;svྍ⪜ྌĀ;d⪡⪢拼;拺cy;䑚΀AEadest⪷⪺⪾⫂⫅⫶⫹rò⥦;쀀≦̸rr;憚r;急Ȁ;fqs఻⫎⫣⫯tĀar⫔⫙rro÷⫁ightarro÷⪐ƀ;qs఻⪺⫪lanôౕĀ;sౕ⫴»శiíౝĀ;rవ⫾iĀ;eచథiäඐĀpt⬌⬑f;쀀𝕟膀¬;in⬙⬚⬶䂬nȀ;Edvஉ⬤⬨⬮;쀀⋹̸ot;쀀⋵̸ǡஉ⬳⬵;拷;拶iĀ;vಸ⬼ǡಸ⭁⭃;拾;拽ƀaor⭋⭣⭩rȀ;ast୻⭕⭚⭟lleì୻l;쀀⫽⃥;쀀∂̸lint;樔ƀ;ceಒ⭰⭳uåಥĀ;cಘ⭸Ā;eಒ⭽ñಘȀAait⮈⮋⮝⮧rò⦈rrƀ;cw⮔⮕⮙憛;쀀⤳̸;쀀↝̸ghtarrow»⮕riĀ;eೋೖ΀chimpqu⮽⯍⯙⬄୸⯤⯯Ȁ;cerല⯆ഷ⯉uå൅;쀀𝓃ortɭ⬅\0\0⯖ará⭖mĀ;e൮⯟Ā;q൴൳suĀbp⯫⯭å೸åഋƀbcp⯶ⰑⰙȀ;Ees⯿ⰀഢⰄ抄;쀀⫅̸etĀ;eഛⰋqĀ;qണⰀcĀ;eലⰗñസȀ;EesⰢⰣൟⰧ抅;쀀⫆̸etĀ;e൘ⰮqĀ;qൠⰣȀgilrⰽⰿⱅⱇìௗlde耻ñ䃱çృiangleĀlrⱒⱜeftĀ;eచⱚñదightĀ;eೋⱥñ೗Ā;mⱬⱭ䎽ƀ;esⱴⱵⱹ䀣ro;愖p;怇ҀDHadgilrsⲏⲔⲙⲞⲣⲰⲶⳓⳣash;抭arr;椄p;쀀≍⃒ash;抬ĀetⲨⲬ;쀀≥⃒;쀀>⃒nfin;槞ƀAetⲽⳁⳅrr;椂;쀀≤⃒Ā;rⳊⳍ쀀<⃒ie;쀀⊴⃒ĀAtⳘⳜrr;椃rie;쀀⊵⃒im;쀀∼⃒ƀAan⳰⳴ⴂrr;懖rĀhr⳺⳽k;椣Ā;oᏧᏥear;椧ቓ᪕\0\0\0\0\0\0\0\0\0\0\0\0\0ⴭ\0ⴸⵈⵠⵥ⵲ⶄᬇ\0\0ⶍⶫ\0ⷈⷎ\0ⷜ⸙⸫⸾⹃Ācsⴱ᪗ute耻ó䃳ĀiyⴼⵅrĀ;c᪞ⵂ耻ô䃴;䐾ʀabios᪠ⵒⵗǈⵚlac;䅑v;樸old;榼lig;䅓Ācr⵩⵭ir;榿;쀀𝔬ͯ⵹\0\0⵼\0ⶂn;䋛ave耻ò䃲;槁Ābmⶈ෴ar;榵Ȁacitⶕ⶘ⶥⶨrò᪀Āir⶝ⶠr;榾oss;榻nå๒;槀ƀaeiⶱⶵⶹcr;䅍ga;䏉ƀcdnⷀⷅǍron;䎿;榶pf;쀀𝕠ƀaelⷔ⷗ǒr;榷rp;榹΀;adiosvⷪⷫⷮ⸈⸍⸐⸖戨rò᪆Ȁ;efmⷷⷸ⸂⸅橝rĀ;oⷾⷿ愴f»ⷿ耻ª䂪耻º䂺gof;抶r;橖lope;橗;橛ƀclo⸟⸡⸧ò⸁ash耻ø䃸l;折iŬⸯ⸴de耻õ䃵esĀ;aǛ⸺s;樶ml耻ö䃶bar;挽ૡ⹞\0⹽\0⺀⺝\0⺢⺹\0\0⻋ຜ\0⼓\0\0⼫⾼\0⿈rȀ;astЃ⹧⹲຅脀¶;l⹭⹮䂶leìЃɩ⹸\0\0⹻m;櫳;櫽y;䐿rʀcimpt⺋⺏⺓ᡥ⺗nt;䀥od;䀮il;怰enk;怱r;쀀𝔭ƀimo⺨⺰⺴Ā;v⺭⺮䏆;䏕maô੶ne;明ƀ;tv⺿⻀⻈䏀chfork»´;䏖Āau⻏⻟nĀck⻕⻝kĀ;h⇴⻛;愎ö⇴sҀ;abcdemst⻳⻴ᤈ⻹⻽⼄⼆⼊⼎䀫cir;樣ir;樢Āouᵀ⼂;樥;橲n肻±ຝim;樦wo;樧ƀipu⼙⼠⼥ntint;樕f;쀀𝕡nd耻£䂣Ԁ;Eaceinosu່⼿⽁⽄⽇⾁⾉⾒⽾⾶;檳p;檷uå໙Ā;c໎⽌̀;acens່⽙⽟⽦⽨⽾pproø⽃urlyeñ໙ñ໎ƀaes⽯⽶⽺pprox;檹qq;檵im;拨iíໟmeĀ;s⾈ຮ怲ƀEas⽸⾐⽺ð⽵ƀdfp໬⾙⾯ƀals⾠⾥⾪lar;挮ine;挒urf;挓Ā;t໻⾴ï໻rel;抰Āci⿀⿅r;쀀𝓅;䏈ncsp;怈̀fiopsu⿚⋢⿟⿥⿫⿱r;쀀𝔮pf;쀀𝕢rime;恗cr;쀀𝓆ƀaeo⿸〉〓tĀei⿾々rnionóڰnt;樖stĀ;e【】䀿ñἙô༔઀ABHabcdefhilmnoprstux぀けさすムㄎㄫㅇㅢㅲㆎ㈆㈕㈤㈩㉘㉮㉲㊐㊰㊷ƀartぇおがròႳòϝail;検aròᱥar;楤΀cdenqrtとふへみわゔヌĀeuねぱ;쀀∽̱te;䅕iãᅮmptyv;榳gȀ;del࿑らるろ;榒;榥å࿑uo耻»䂻rր;abcfhlpstw࿜ガクシスゼゾダッデナp;極Ā;f࿠ゴs;椠;椳s;椞ë≝ð✮l;楅im;楴l;憣;憝Āaiパフil;椚oĀ;nホボ戶aló༞ƀabrョリヮrò៥rk;杳ĀakンヽcĀekヹ・;䁽;䁝Āes㄂㄄;榌lĀduㄊㄌ;榎;榐Ȁaeuyㄗㄜㄧㄩron;䅙Ādiㄡㄥil;䅗ì࿲âヺ;䑀Ȁclqsㄴㄷㄽㅄa;椷dhar;楩uoĀ;rȎȍh;憳ƀacgㅎㅟངlȀ;ipsླྀㅘㅛႜnåႻarôྩt;断ƀilrㅩဣㅮsht;楽;쀀𝔯ĀaoㅷㆆrĀduㅽㅿ»ѻĀ;l႑ㆄ;楬Ā;vㆋㆌ䏁;䏱ƀgns㆕ㇹㇼht̀ahlrstㆤㆰ㇂㇘㇤㇮rrowĀ;t࿜ㆭaéトarpoonĀduㆻㆿowîㅾp»႒eftĀah㇊㇐rrowó࿪arpoonóՑightarrows;應quigarro÷ニhreetimes;拌g;䋚ingdotseñἲƀahm㈍㈐㈓rò࿪aòՑ;怏oustĀ;a㈞㈟掱che»㈟mid;櫮Ȁabpt㈲㈽㉀㉒Ānr㈷㈺g;柭r;懾rëဃƀafl㉇㉊㉎r;榆;쀀𝕣us;樮imes;樵Āap㉝㉧rĀ;g㉣㉤䀩t;榔olint;樒arò㇣Ȁachq㉻㊀Ⴜ㊅quo;怺r;쀀𝓇Ābu・㊊oĀ;rȔȓƀhir㊗㊛㊠reåㇸmes;拊iȀ;efl㊪ၙᠡ㊫方tri;槎luhar;楨;愞ൡ㋕㋛㋟㌬㌸㍱\0㍺㎤\0\0㏬㏰\0㐨㑈㑚㒭㒱㓊㓱\0㘖\0\0㘳cute;䅛quï➺Ԁ;Eaceinpsyᇭ㋳㋵㋿㌂㌋㌏㌟㌦㌩;檴ǰ㋺\0㋼;檸on;䅡uåᇾĀ;dᇳ㌇il;䅟rc;䅝ƀEas㌖㌘㌛;檶p;檺im;择olint;樓iíሄ;䑁otƀ;be㌴ᵇ㌵担;橦΀Aacmstx㍆㍊㍗㍛㍞㍣㍭rr;懘rĀhr㍐㍒ë∨Ā;oਸ਼਴t耻§䂧i;䀻war;椩mĀin㍩ðnuóñt;朶rĀ;o㍶⁕쀀𝔰Ȁacoy㎂㎆㎑㎠rp;景Āhy㎋㎏cy;䑉;䑈rtɭ㎙\0\0㎜iäᑤaraì⹯耻­䂭Āgm㎨㎴maƀ;fv㎱㎲㎲䏃;䏂Ѐ;deglnprካ㏅㏉㏎㏖㏞㏡㏦ot;橪Ā;q኱ኰĀ;E㏓㏔檞;檠Ā;E㏛㏜檝;檟e;扆lus;樤arr;楲aròᄽȀaeit㏸㐈㐏㐗Āls㏽㐄lsetmé㍪hp;樳parsl;槤Ādlᑣ㐔e;挣Ā;e㐜㐝檪Ā;s㐢㐣檬;쀀⪬︀ƀflp㐮㐳㑂tcy;䑌Ā;b㐸㐹䀯Ā;a㐾㐿槄r;挿f;쀀𝕤aĀdr㑍ЂesĀ;u㑔㑕晠it»㑕ƀcsu㑠㑹㒟Āau㑥㑯pĀ;sᆈ㑫;쀀⊓︀pĀ;sᆴ㑵;쀀⊔︀uĀbp㑿㒏ƀ;esᆗᆜ㒆etĀ;eᆗ㒍ñᆝƀ;esᆨᆭ㒖etĀ;eᆨ㒝ñᆮƀ;afᅻ㒦ְrť㒫ֱ»ᅼaròᅈȀcemt㒹㒾㓂㓅r;쀀𝓈tmîñiì㐕aræᆾĀar㓎㓕rĀ;f㓔ឿ昆Āan㓚㓭ightĀep㓣㓪psiloîỠhé⺯s»⡒ʀbcmnp㓻㕞ሉ㖋㖎Ҁ;Edemnprs㔎㔏㔑㔕㔞㔣㔬㔱㔶抂;櫅ot;檽Ā;dᇚ㔚ot;櫃ult;櫁ĀEe㔨㔪;櫋;把lus;檿arr;楹ƀeiu㔽㕒㕕tƀ;en㔎㕅㕋qĀ;qᇚ㔏eqĀ;q㔫㔨m;櫇Ābp㕚㕜;櫕;櫓c̀;acensᇭ㕬㕲㕹㕻㌦pproø㋺urlyeñᇾñᇳƀaes㖂㖈㌛pproø㌚qñ㌗g;晪ڀ123;Edehlmnps㖩㖬㖯ሜ㖲㖴㗀㗉㗕㗚㗟㗨㗭耻¹䂹耻²䂲耻³䂳;櫆Āos㖹㖼t;檾ub;櫘Ā;dሢ㗅ot;櫄sĀou㗏㗒l;柉b;櫗arr;楻ult;櫂ĀEe㗤㗦;櫌;抋lus;櫀ƀeiu㗴㘉㘌tƀ;enሜ㗼㘂qĀ;qሢ㖲eqĀ;q㗧㗤m;櫈Ābp㘑㘓;櫔;櫖ƀAan㘜㘠㘭rr;懙rĀhr㘦㘨ë∮Ā;oਫ਩war;椪lig耻ß䃟௡㙑㙝㙠ዎ㙳㙹\0㙾㛂\0\0\0\0\0㛛㜃\0㜉㝬\0\0\0㞇ɲ㙖\0\0㙛get;挖;䏄rë๟ƀaey㙦㙫㙰ron;䅥dil;䅣;䑂lrec;挕r;쀀𝔱Ȁeiko㚆㚝㚵㚼ǲ㚋\0㚑eĀ4fኄኁaƀ;sv㚘㚙㚛䎸ym;䏑Ācn㚢㚲kĀas㚨㚮pproø዁im»ኬsðኞĀas㚺㚮ð዁rn耻þ䃾Ǭ̟㛆⋧es膀×;bd㛏㛐㛘䃗Ā;aᤏ㛕r;樱;樰ƀeps㛡㛣㜀á⩍Ȁ;bcf҆㛬㛰㛴ot;挶ir;櫱Ā;o㛹㛼쀀𝕥rk;櫚á㍢rime;怴ƀaip㜏㜒㝤dåቈ΀adempst㜡㝍㝀㝑㝗㝜㝟ngleʀ;dlqr㜰㜱㜶㝀㝂斵own»ᶻeftĀ;e⠀㜾ñम;扜ightĀ;e㊪㝋ñၚot;旬inus;樺lus;樹b;槍ime;樻ezium;揢ƀcht㝲㝽㞁Āry㝷㝻;쀀𝓉;䑆cy;䑛rok;䅧Āio㞋㞎xô᝷headĀlr㞗㞠eftarro÷ࡏightarrow»ཝऀAHabcdfghlmoprstuw㟐㟓㟗㟤㟰㟼㠎㠜㠣㠴㡑㡝㡫㢩㣌㣒㣪㣶ròϭar;楣Ācr㟜㟢ute耻ú䃺òᅐrǣ㟪\0㟭y;䑞ve;䅭Āiy㟵㟺rc耻û䃻;䑃ƀabh㠃㠆㠋ròᎭlac;䅱aòᏃĀir㠓㠘sht;楾;쀀𝔲rave耻ù䃹š㠧㠱rĀlr㠬㠮»ॗ»ႃlk;斀Āct㠹㡍ɯ㠿\0\0㡊rnĀ;e㡅㡆挜r»㡆op;挏ri;旸Āal㡖㡚cr;䅫肻¨͉Āgp㡢㡦on;䅳f;쀀𝕦̀adhlsuᅋ㡸㡽፲㢑㢠ownáᎳarpoonĀlr㢈㢌efô㠭ighô㠯iƀ;hl㢙㢚㢜䏅»ᏺon»㢚parrows;懈ƀcit㢰㣄㣈ɯ㢶\0\0㣁rnĀ;e㢼㢽挝r»㢽op;挎ng;䅯ri;旹cr;쀀𝓊ƀdir㣙㣝㣢ot;拰lde;䅩iĀ;f㜰㣨»᠓Āam㣯㣲rò㢨l耻ü䃼angle;榧ހABDacdeflnoprsz㤜㤟㤩㤭㦵㦸㦽㧟㧤㧨㧳㧹㧽㨁㨠ròϷarĀ;v㤦㤧櫨;櫩asèϡĀnr㤲㤷grt;榜΀eknprst㓣㥆㥋㥒㥝㥤㦖appá␕othinçẖƀhir㓫⻈㥙opô⾵Ā;hᎷ㥢ïㆍĀiu㥩㥭gmá㎳Ābp㥲㦄setneqĀ;q㥽㦀쀀⊊︀;쀀⫋︀setneqĀ;q㦏㦒쀀⊋︀;쀀⫌︀Āhr㦛㦟etá㚜iangleĀlr㦪㦯eft»थight»ၑy;䐲ash»ံƀelr㧄㧒㧗ƀ;beⷪ㧋㧏ar;抻q;扚lip;拮Ābt㧜ᑨaòᑩr;쀀𝔳tré㦮suĀbp㧯㧱»ജ»൙pf;쀀𝕧roð໻tré㦴Ācu㨆㨋r;쀀𝓋Ābp㨐㨘nĀEe㦀㨖»㥾nĀEe㦒㨞»㦐igzag;榚΀cefoprs㨶㨻㩖㩛㩔㩡㩪irc;䅵Ādi㩀㩑Ābg㩅㩉ar;機eĀ;qᗺ㩏;扙erp;愘r;쀀𝔴pf;쀀𝕨Ā;eᑹ㩦atèᑹcr;쀀𝓌ૣណ㪇\0㪋\0㪐㪛\0\0㪝㪨㪫㪯\0\0㫃㫎\0㫘ៜ៟tré៑r;쀀𝔵ĀAa㪔㪗ròσrò৶;䎾ĀAa㪡㪤ròθrò৫að✓is;拻ƀdptឤ㪵㪾Āfl㪺ឩ;쀀𝕩imåឲĀAa㫇㫊ròώròਁĀcq㫒ីr;쀀𝓍Āpt៖㫜ré។Ѐacefiosu㫰㫽㬈㬌㬑㬕㬛㬡cĀuy㫶㫻te耻ý䃽;䑏Āiy㬂㬆rc;䅷;䑋n耻¥䂥r;쀀𝔶cy;䑗pf;쀀𝕪cr;쀀𝓎Ācm㬦㬩y;䑎l耻ÿ䃿Ԁacdefhiosw㭂㭈㭔㭘㭤㭩㭭㭴㭺㮀cute;䅺Āay㭍㭒ron;䅾;䐷ot;䅼Āet㭝㭡træᕟa;䎶r;쀀𝔷cy;䐶grarr;懝pf;쀀𝕫cr;쀀𝓏Ājn㮅㮇;怍j;怌'.split("").map((c) => c.charCodeAt(0))
);
const xmlDecodeTree = new Uint16Array(
  // prettier-ignore
  "Ȁaglq	\x1Bɭ\0\0p;䀦os;䀧t;䀾t;䀼uot;䀢".split("").map((c) => c.charCodeAt(0))
);
var _a;
const decodeMap$1 = /* @__PURE__ */ new Map([
  [0, 65533],
  // C1 Unicode control character reference replacements
  [128, 8364],
  [130, 8218],
  [131, 402],
  [132, 8222],
  [133, 8230],
  [134, 8224],
  [135, 8225],
  [136, 710],
  [137, 8240],
  [138, 352],
  [139, 8249],
  [140, 338],
  [142, 381],
  [145, 8216],
  [146, 8217],
  [147, 8220],
  [148, 8221],
  [149, 8226],
  [150, 8211],
  [151, 8212],
  [152, 732],
  [153, 8482],
  [154, 353],
  [155, 8250],
  [156, 339],
  [158, 382],
  [159, 376]
]);
const fromCodePoint = (
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition, node/no-unsupported-features/es-builtins
  (_a = String.fromCodePoint) !== null && _a !== void 0 ? _a : function(codePoint) {
    let output = "";
    if (codePoint > 65535) {
      codePoint -= 65536;
      output += String.fromCharCode(codePoint >>> 10 & 1023 | 55296);
      codePoint = 56320 | codePoint & 1023;
    }
    output += String.fromCharCode(codePoint);
    return output;
  }
);
function replaceCodePoint$1(codePoint) {
  var _a2;
  if (codePoint >= 55296 && codePoint <= 57343 || codePoint > 1114111) {
    return 65533;
  }
  return (_a2 = decodeMap$1.get(codePoint)) !== null && _a2 !== void 0 ? _a2 : codePoint;
}
var CharCodes$2;
(function(CharCodes2) {
  CharCodes2[CharCodes2["NUM"] = 35] = "NUM";
  CharCodes2[CharCodes2["SEMI"] = 59] = "SEMI";
  CharCodes2[CharCodes2["EQUALS"] = 61] = "EQUALS";
  CharCodes2[CharCodes2["ZERO"] = 48] = "ZERO";
  CharCodes2[CharCodes2["NINE"] = 57] = "NINE";
  CharCodes2[CharCodes2["LOWER_A"] = 97] = "LOWER_A";
  CharCodes2[CharCodes2["LOWER_F"] = 102] = "LOWER_F";
  CharCodes2[CharCodes2["LOWER_X"] = 120] = "LOWER_X";
  CharCodes2[CharCodes2["LOWER_Z"] = 122] = "LOWER_Z";
  CharCodes2[CharCodes2["UPPER_A"] = 65] = "UPPER_A";
  CharCodes2[CharCodes2["UPPER_F"] = 70] = "UPPER_F";
  CharCodes2[CharCodes2["UPPER_Z"] = 90] = "UPPER_Z";
})(CharCodes$2 || (CharCodes$2 = {}));
const TO_LOWER_BIT$1 = 32;
var BinTrieFlags$1;
(function(BinTrieFlags2) {
  BinTrieFlags2[BinTrieFlags2["VALUE_LENGTH"] = 49152] = "VALUE_LENGTH";
  BinTrieFlags2[BinTrieFlags2["BRANCH_LENGTH"] = 16256] = "BRANCH_LENGTH";
  BinTrieFlags2[BinTrieFlags2["JUMP_TABLE"] = 127] = "JUMP_TABLE";
})(BinTrieFlags$1 || (BinTrieFlags$1 = {}));
function isNumber$1(code) {
  return code >= CharCodes$2.ZERO && code <= CharCodes$2.NINE;
}
function isHexadecimalCharacter$1(code) {
  return code >= CharCodes$2.UPPER_A && code <= CharCodes$2.UPPER_F || code >= CharCodes$2.LOWER_A && code <= CharCodes$2.LOWER_F;
}
function isAsciiAlphaNumeric$2(code) {
  return code >= CharCodes$2.UPPER_A && code <= CharCodes$2.UPPER_Z || code >= CharCodes$2.LOWER_A && code <= CharCodes$2.LOWER_Z || isNumber$1(code);
}
function isEntityInAttributeInvalidEnd$1(code) {
  return code === CharCodes$2.EQUALS || isAsciiAlphaNumeric$2(code);
}
var EntityDecoderState$1;
(function(EntityDecoderState2) {
  EntityDecoderState2[EntityDecoderState2["EntityStart"] = 0] = "EntityStart";
  EntityDecoderState2[EntityDecoderState2["NumericStart"] = 1] = "NumericStart";
  EntityDecoderState2[EntityDecoderState2["NumericDecimal"] = 2] = "NumericDecimal";
  EntityDecoderState2[EntityDecoderState2["NumericHex"] = 3] = "NumericHex";
  EntityDecoderState2[EntityDecoderState2["NamedEntity"] = 4] = "NamedEntity";
})(EntityDecoderState$1 || (EntityDecoderState$1 = {}));
var DecodingMode$1;
(function(DecodingMode2) {
  DecodingMode2[DecodingMode2["Legacy"] = 0] = "Legacy";
  DecodingMode2[DecodingMode2["Strict"] = 1] = "Strict";
  DecodingMode2[DecodingMode2["Attribute"] = 2] = "Attribute";
})(DecodingMode$1 || (DecodingMode$1 = {}));
let EntityDecoder$1 = class EntityDecoder {
  constructor(decodeTree, emitCodePoint, errors) {
    this.decodeTree = decodeTree;
    this.emitCodePoint = emitCodePoint;
    this.errors = errors;
    this.state = EntityDecoderState$1.EntityStart;
    this.consumed = 1;
    this.result = 0;
    this.treeIndex = 0;
    this.excess = 1;
    this.decodeMode = DecodingMode$1.Strict;
  }
  /** Resets the instance to make it reusable. */
  startEntity(decodeMode) {
    this.decodeMode = decodeMode;
    this.state = EntityDecoderState$1.EntityStart;
    this.result = 0;
    this.treeIndex = 0;
    this.excess = 1;
    this.consumed = 1;
  }
  /**
   * Write an entity to the decoder. This can be called multiple times with partial entities.
   * If the entity is incomplete, the decoder will return -1.
   *
   * Mirrors the implementation of `getDecoder`, but with the ability to stop decoding if the
   * entity is incomplete, and resume when the next string is written.
   *
   * @param string The string containing the entity (or a continuation of the entity).
   * @param offset The offset at which the entity begins. Should be 0 if this is not the first call.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  write(str, offset) {
    switch (this.state) {
      case EntityDecoderState$1.EntityStart: {
        if (str.charCodeAt(offset) === CharCodes$2.NUM) {
          this.state = EntityDecoderState$1.NumericStart;
          this.consumed += 1;
          return this.stateNumericStart(str, offset + 1);
        }
        this.state = EntityDecoderState$1.NamedEntity;
        return this.stateNamedEntity(str, offset);
      }
      case EntityDecoderState$1.NumericStart: {
        return this.stateNumericStart(str, offset);
      }
      case EntityDecoderState$1.NumericDecimal: {
        return this.stateNumericDecimal(str, offset);
      }
      case EntityDecoderState$1.NumericHex: {
        return this.stateNumericHex(str, offset);
      }
      case EntityDecoderState$1.NamedEntity: {
        return this.stateNamedEntity(str, offset);
      }
    }
  }
  /**
   * Switches between the numeric decimal and hexadecimal states.
   *
   * Equivalent to the `Numeric character reference state` in the HTML spec.
   *
   * @param str The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  stateNumericStart(str, offset) {
    if (offset >= str.length) {
      return -1;
    }
    if ((str.charCodeAt(offset) | TO_LOWER_BIT$1) === CharCodes$2.LOWER_X) {
      this.state = EntityDecoderState$1.NumericHex;
      this.consumed += 1;
      return this.stateNumericHex(str, offset + 1);
    }
    this.state = EntityDecoderState$1.NumericDecimal;
    return this.stateNumericDecimal(str, offset);
  }
  addToNumericResult(str, start, end2, base) {
    if (start !== end2) {
      const digitCount = end2 - start;
      this.result = this.result * Math.pow(base, digitCount) + parseInt(str.substr(start, digitCount), base);
      this.consumed += digitCount;
    }
  }
  /**
   * Parses a hexadecimal numeric entity.
   *
   * Equivalent to the `Hexademical character reference state` in the HTML spec.
   *
   * @param str The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  stateNumericHex(str, offset) {
    const startIdx = offset;
    while (offset < str.length) {
      const char = str.charCodeAt(offset);
      if (isNumber$1(char) || isHexadecimalCharacter$1(char)) {
        offset += 1;
      } else {
        this.addToNumericResult(str, startIdx, offset, 16);
        return this.emitNumericEntity(char, 3);
      }
    }
    this.addToNumericResult(str, startIdx, offset, 16);
    return -1;
  }
  /**
   * Parses a decimal numeric entity.
   *
   * Equivalent to the `Decimal character reference state` in the HTML spec.
   *
   * @param str The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  stateNumericDecimal(str, offset) {
    const startIdx = offset;
    while (offset < str.length) {
      const char = str.charCodeAt(offset);
      if (isNumber$1(char)) {
        offset += 1;
      } else {
        this.addToNumericResult(str, startIdx, offset, 10);
        return this.emitNumericEntity(char, 2);
      }
    }
    this.addToNumericResult(str, startIdx, offset, 10);
    return -1;
  }
  /**
   * Validate and emit a numeric entity.
   *
   * Implements the logic from the `Hexademical character reference start
   * state` and `Numeric character reference end state` in the HTML spec.
   *
   * @param lastCp The last code point of the entity. Used to see if the
   *               entity was terminated with a semicolon.
   * @param expectedLength The minimum number of characters that should be
   *                       consumed. Used to validate that at least one digit
   *                       was consumed.
   * @returns The number of characters that were consumed.
   */
  emitNumericEntity(lastCp, expectedLength) {
    var _a2;
    if (this.consumed <= expectedLength) {
      (_a2 = this.errors) === null || _a2 === void 0 ? void 0 : _a2.absenceOfDigitsInNumericCharacterReference(this.consumed);
      return 0;
    }
    if (lastCp === CharCodes$2.SEMI) {
      this.consumed += 1;
    } else if (this.decodeMode === DecodingMode$1.Strict) {
      return 0;
    }
    this.emitCodePoint(replaceCodePoint$1(this.result), this.consumed);
    if (this.errors) {
      if (lastCp !== CharCodes$2.SEMI) {
        this.errors.missingSemicolonAfterCharacterReference();
      }
      this.errors.validateNumericCharacterReference(this.result);
    }
    return this.consumed;
  }
  /**
   * Parses a named entity.
   *
   * Equivalent to the `Named character reference state` in the HTML spec.
   *
   * @param str The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  stateNamedEntity(str, offset) {
    const { decodeTree } = this;
    let current = decodeTree[this.treeIndex];
    let valueLength = (current & BinTrieFlags$1.VALUE_LENGTH) >> 14;
    for (; offset < str.length; offset++, this.excess++) {
      const char = str.charCodeAt(offset);
      this.treeIndex = determineBranch$1(decodeTree, current, this.treeIndex + Math.max(1, valueLength), char);
      if (this.treeIndex < 0) {
        return this.result === 0 || // If we are parsing an attribute
        this.decodeMode === DecodingMode$1.Attribute && // We shouldn't have consumed any characters after the entity,
        (valueLength === 0 || // And there should be no invalid characters.
        isEntityInAttributeInvalidEnd$1(char)) ? 0 : this.emitNotTerminatedNamedEntity();
      }
      current = decodeTree[this.treeIndex];
      valueLength = (current & BinTrieFlags$1.VALUE_LENGTH) >> 14;
      if (valueLength !== 0) {
        if (char === CharCodes$2.SEMI) {
          return this.emitNamedEntityData(this.treeIndex, valueLength, this.consumed + this.excess);
        }
        if (this.decodeMode !== DecodingMode$1.Strict) {
          this.result = this.treeIndex;
          this.consumed += this.excess;
          this.excess = 0;
        }
      }
    }
    return -1;
  }
  /**
   * Emit a named entity that was not terminated with a semicolon.
   *
   * @returns The number of characters consumed.
   */
  emitNotTerminatedNamedEntity() {
    var _a2;
    const { result, decodeTree } = this;
    const valueLength = (decodeTree[result] & BinTrieFlags$1.VALUE_LENGTH) >> 14;
    this.emitNamedEntityData(result, valueLength, this.consumed);
    (_a2 = this.errors) === null || _a2 === void 0 ? void 0 : _a2.missingSemicolonAfterCharacterReference();
    return this.consumed;
  }
  /**
   * Emit a named entity.
   *
   * @param result The index of the entity in the decode tree.
   * @param valueLength The number of bytes in the entity.
   * @param consumed The number of characters consumed.
   *
   * @returns The number of characters consumed.
   */
  emitNamedEntityData(result, valueLength, consumed) {
    const { decodeTree } = this;
    this.emitCodePoint(valueLength === 1 ? decodeTree[result] & ~BinTrieFlags$1.VALUE_LENGTH : decodeTree[result + 1], consumed);
    if (valueLength === 3) {
      this.emitCodePoint(decodeTree[result + 2], consumed);
    }
    return consumed;
  }
  /**
   * Signal to the parser that the end of the input was reached.
   *
   * Remaining data will be emitted and relevant errors will be produced.
   *
   * @returns The number of characters consumed.
   */
  end() {
    var _a2;
    switch (this.state) {
      case EntityDecoderState$1.NamedEntity: {
        return this.result !== 0 && (this.decodeMode !== DecodingMode$1.Attribute || this.result === this.treeIndex) ? this.emitNotTerminatedNamedEntity() : 0;
      }
      // Otherwise, emit a numeric entity if we have one.
      case EntityDecoderState$1.NumericDecimal: {
        return this.emitNumericEntity(0, 2);
      }
      case EntityDecoderState$1.NumericHex: {
        return this.emitNumericEntity(0, 3);
      }
      case EntityDecoderState$1.NumericStart: {
        (_a2 = this.errors) === null || _a2 === void 0 ? void 0 : _a2.absenceOfDigitsInNumericCharacterReference(this.consumed);
        return 0;
      }
      case EntityDecoderState$1.EntityStart: {
        return 0;
      }
    }
  }
};
function getDecoder(decodeTree) {
  let ret = "";
  const decoder = new EntityDecoder$1(decodeTree, (str) => ret += fromCodePoint(str));
  return function decodeWithTrie(str, decodeMode) {
    let lastIndex = 0;
    let offset = 0;
    while ((offset = str.indexOf("&", offset)) >= 0) {
      ret += str.slice(lastIndex, offset);
      decoder.startEntity(decodeMode);
      const len = decoder.write(
        str,
        // Skip the "&"
        offset + 1
      );
      if (len < 0) {
        lastIndex = offset + decoder.end();
        break;
      }
      lastIndex = offset + len;
      offset = len === 0 ? lastIndex + 1 : lastIndex;
    }
    const result = ret + str.slice(lastIndex);
    ret = "";
    return result;
  };
}
function determineBranch$1(decodeTree, current, nodeIdx, char) {
  const branchCount = (current & BinTrieFlags$1.BRANCH_LENGTH) >> 7;
  const jumpOffset = current & BinTrieFlags$1.JUMP_TABLE;
  if (branchCount === 0) {
    return jumpOffset !== 0 && char === jumpOffset ? nodeIdx : -1;
  }
  if (jumpOffset) {
    const value = char - jumpOffset;
    return value < 0 || value >= branchCount ? -1 : decodeTree[nodeIdx + value] - 1;
  }
  let lo = nodeIdx;
  let hi = lo + branchCount - 1;
  while (lo <= hi) {
    const mid = lo + hi >>> 1;
    const midVal = decodeTree[mid];
    if (midVal < char) {
      lo = mid + 1;
    } else if (midVal > char) {
      hi = mid - 1;
    } else {
      return decodeTree[mid + branchCount];
    }
  }
  return -1;
}
getDecoder(htmlDecodeTree$1);
getDecoder(xmlDecodeTree);
const xmlReplacer = /["&'<>$\x80-\uFFFF]/g;
const xmlCodeMap = /* @__PURE__ */ new Map([
  [34, "&quot;"],
  [38, "&amp;"],
  [39, "&apos;"],
  [60, "&lt;"],
  [62, "&gt;"]
]);
const getCodePoint = (
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  String.prototype.codePointAt != null ? (str, index2) => str.codePointAt(index2) : (
    // http://mathiasbynens.be/notes/javascript-encoding#surrogate-formulae
    (c, index2) => (c.charCodeAt(index2) & 64512) === 55296 ? (c.charCodeAt(index2) - 55296) * 1024 + c.charCodeAt(index2 + 1) - 56320 + 65536 : c.charCodeAt(index2)
  )
);
function encodeXML(str) {
  let ret = "";
  let lastIdx = 0;
  let match;
  while ((match = xmlReplacer.exec(str)) !== null) {
    const i = match.index;
    const char = str.charCodeAt(i);
    const next2 = xmlCodeMap.get(char);
    if (next2 !== void 0) {
      ret += str.substring(lastIdx, i) + next2;
      lastIdx = i + 1;
    } else {
      ret += `${str.substring(lastIdx, i)}&#x${getCodePoint(str, i).toString(16)};`;
      lastIdx = xmlReplacer.lastIndex += Number((char & 64512) === 55296);
    }
  }
  return ret + str.substr(lastIdx);
}
function getEscaper$1(regex, map2) {
  return function escape(data2) {
    let match;
    let lastIdx = 0;
    let result = "";
    while (match = regex.exec(data2)) {
      if (lastIdx !== match.index) {
        result += data2.substring(lastIdx, match.index);
      }
      result += map2.get(match[0].charCodeAt(0));
      lastIdx = match.index + 1;
    }
    return result + data2.substring(lastIdx);
  };
}
const escapeAttribute$1 = getEscaper$1(/["&\u00A0]/g, /* @__PURE__ */ new Map([
  [34, "&quot;"],
  [38, "&amp;"],
  [160, "&nbsp;"]
]));
const escapeText$1 = getEscaper$1(/[&<>\u00A0]/g, /* @__PURE__ */ new Map([
  [38, "&amp;"],
  [60, "&lt;"],
  [62, "&gt;"],
  [160, "&nbsp;"]
]));
const elementNames$1 = new Map([
  "altGlyph",
  "altGlyphDef",
  "altGlyphItem",
  "animateColor",
  "animateMotion",
  "animateTransform",
  "clipPath",
  "feBlend",
  "feColorMatrix",
  "feComponentTransfer",
  "feComposite",
  "feConvolveMatrix",
  "feDiffuseLighting",
  "feDisplacementMap",
  "feDistantLight",
  "feDropShadow",
  "feFlood",
  "feFuncA",
  "feFuncB",
  "feFuncG",
  "feFuncR",
  "feGaussianBlur",
  "feImage",
  "feMerge",
  "feMergeNode",
  "feMorphology",
  "feOffset",
  "fePointLight",
  "feSpecularLighting",
  "feSpotLight",
  "feTile",
  "feTurbulence",
  "foreignObject",
  "glyphRef",
  "linearGradient",
  "radialGradient",
  "textPath"
].map((val2) => [val2.toLowerCase(), val2]));
const attributeNames$1 = new Map([
  "definitionURL",
  "attributeName",
  "attributeType",
  "baseFrequency",
  "baseProfile",
  "calcMode",
  "clipPathUnits",
  "diffuseConstant",
  "edgeMode",
  "filterUnits",
  "glyphRef",
  "gradientTransform",
  "gradientUnits",
  "kernelMatrix",
  "kernelUnitLength",
  "keyPoints",
  "keySplines",
  "keyTimes",
  "lengthAdjust",
  "limitingConeAngle",
  "markerHeight",
  "markerUnits",
  "markerWidth",
  "maskContentUnits",
  "maskUnits",
  "numOctaves",
  "pathLength",
  "patternContentUnits",
  "patternTransform",
  "patternUnits",
  "pointsAtX",
  "pointsAtY",
  "pointsAtZ",
  "preserveAlpha",
  "preserveAspectRatio",
  "primitiveUnits",
  "refX",
  "refY",
  "repeatCount",
  "repeatDur",
  "requiredExtensions",
  "requiredFeatures",
  "specularConstant",
  "specularExponent",
  "spreadMethod",
  "startOffset",
  "stdDeviation",
  "stitchTiles",
  "surfaceScale",
  "systemLanguage",
  "tableValues",
  "targetX",
  "targetY",
  "textLength",
  "viewBox",
  "viewTarget",
  "xChannelSelector",
  "yChannelSelector",
  "zoomAndPan"
].map((val2) => [val2.toLowerCase(), val2]));
const unencodedElements$1 = /* @__PURE__ */ new Set([
  "style",
  "script",
  "xmp",
  "iframe",
  "noembed",
  "noframes",
  "plaintext",
  "noscript"
]);
function replaceQuotes$1(value) {
  return value.replace(/"/g, "&quot;");
}
function formatAttributes$1(attributes2, opts) {
  var _a2;
  if (!attributes2)
    return;
  const encode2 = ((_a2 = opts.encodeEntities) !== null && _a2 !== void 0 ? _a2 : opts.decodeEntities) === false ? replaceQuotes$1 : opts.xmlMode || opts.encodeEntities !== "utf8" ? encodeXML : escapeAttribute$1;
  return Object.keys(attributes2).map((key) => {
    var _a3, _b;
    const value = (_a3 = attributes2[key]) !== null && _a3 !== void 0 ? _a3 : "";
    if (opts.xmlMode === "foreign") {
      key = (_b = attributeNames$1.get(key)) !== null && _b !== void 0 ? _b : key;
    }
    if (!opts.emptyAttrs && !opts.xmlMode && value === "") {
      return key;
    }
    return `${key}="${encode2(value)}"`;
  }).join(" ");
}
const singleTag$1 = /* @__PURE__ */ new Set([
  "area",
  "base",
  "basefont",
  "br",
  "col",
  "command",
  "embed",
  "frame",
  "hr",
  "img",
  "input",
  "isindex",
  "keygen",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr"
]);
function render$2(node, options2 = {}) {
  const nodes = "length" in node ? node : [node];
  let output = "";
  for (let i = 0; i < nodes.length; i++) {
    output += renderNode$1(nodes[i], options2);
  }
  return output;
}
function renderNode$1(node, options2) {
  switch (node.type) {
    case Root:
      return render$2(node.children, options2);
    // @ts-expect-error We don't use `Doctype` yet
    case Doctype:
    case Directive:
      return renderDirective$1(node);
    case Comment$2:
      return renderComment$1(node);
    case CDATA$2:
      return renderCdata$1(node);
    case Script:
    case Style:
    case Tag:
      return renderTag$1(node, options2);
    case Text$2:
      return renderText$1(node, options2);
  }
}
const foreignModeIntegrationPoints$1 = /* @__PURE__ */ new Set([
  "mi",
  "mo",
  "mn",
  "ms",
  "mtext",
  "annotation-xml",
  "foreignObject",
  "desc",
  "title"
]);
const foreignElements$1 = /* @__PURE__ */ new Set(["svg", "math"]);
function renderTag$1(elem, opts) {
  var _a2;
  if (opts.xmlMode === "foreign") {
    elem.name = (_a2 = elementNames$1.get(elem.name)) !== null && _a2 !== void 0 ? _a2 : elem.name;
    if (elem.parent && foreignModeIntegrationPoints$1.has(elem.parent.name)) {
      opts = { ...opts, xmlMode: false };
    }
  }
  if (!opts.xmlMode && foreignElements$1.has(elem.name)) {
    opts = { ...opts, xmlMode: "foreign" };
  }
  let tag = `<${elem.name}`;
  const attribs = formatAttributes$1(elem.attribs, opts);
  if (attribs) {
    tag += ` ${attribs}`;
  }
  if (elem.children.length === 0 && (opts.xmlMode ? (
    // In XML mode or foreign mode, and user hasn't explicitly turned off self-closing tags
    opts.selfClosingTags !== false
  ) : (
    // User explicitly asked for self-closing tags, even in HTML mode
    opts.selfClosingTags && singleTag$1.has(elem.name)
  ))) {
    if (!opts.xmlMode)
      tag += " ";
    tag += "/>";
  } else {
    tag += ">";
    if (elem.children.length > 0) {
      tag += render$2(elem.children, opts);
    }
    if (opts.xmlMode || !singleTag$1.has(elem.name)) {
      tag += `</${elem.name}>`;
    }
  }
  return tag;
}
function renderDirective$1(elem) {
  return `<${elem.data}>`;
}
function renderText$1(elem, opts) {
  var _a2;
  let data2 = elem.data || "";
  if (((_a2 = opts.encodeEntities) !== null && _a2 !== void 0 ? _a2 : opts.decodeEntities) !== false && !(!opts.xmlMode && elem.parent && unencodedElements$1.has(elem.parent.name))) {
    data2 = opts.xmlMode || opts.encodeEntities !== "utf8" ? encodeXML(data2) : escapeText$1(data2);
  }
  return data2;
}
function renderCdata$1(elem) {
  return `<![CDATA[${elem.children[0].data}]]>`;
}
function renderComment$1(elem) {
  return `<!--${elem.data}-->`;
}
function textContent$1(node) {
  if (Array.isArray(node))
    return node.map(textContent$1).join("");
  if (hasChildren$1(node) && !isComment$2(node)) {
    return textContent$1(node.children);
  }
  if (isText$2(node))
    return node.data;
  return "";
}
function innerText$1(node) {
  if (Array.isArray(node))
    return node.map(innerText$1).join("");
  if (hasChildren$1(node) && (node.type === ElementType.Tag || isCDATA$2(node))) {
    return innerText$1(node.children);
  }
  if (isText$2(node))
    return node.data;
  return "";
}
function getChildren$1(elem) {
  return hasChildren$1(elem) ? elem.children : [];
}
function getParent$1(elem) {
  return elem.parent || null;
}
function getSiblings$1(elem) {
  const parent2 = getParent$1(elem);
  if (parent2 != null)
    return getChildren$1(parent2);
  const siblings2 = [elem];
  let { prev: prev2, next: next2 } = elem;
  while (prev2 != null) {
    siblings2.unshift(prev2);
    ({ prev: prev2 } = prev2);
  }
  while (next2 != null) {
    siblings2.push(next2);
    ({ next: next2 } = next2);
  }
  return siblings2;
}
function nextElementSibling$1(elem) {
  let { next: next2 } = elem;
  while (next2 !== null && !isTag$2(next2))
    ({ next: next2 } = next2);
  return next2;
}
function prevElementSibling$1(elem) {
  let { prev: prev2 } = elem;
  while (prev2 !== null && !isTag$2(prev2))
    ({ prev: prev2 } = prev2);
  return prev2;
}
function removeElement$1(elem) {
  if (elem.prev)
    elem.prev.next = elem.next;
  if (elem.next)
    elem.next.prev = elem.prev;
  if (elem.parent) {
    const childs = elem.parent.children;
    const childsIndex = childs.lastIndexOf(elem);
    if (childsIndex >= 0) {
      childs.splice(childsIndex, 1);
    }
  }
  elem.next = null;
  elem.prev = null;
  elem.parent = null;
}
var DocumentPosition$1;
(function(DocumentPosition2) {
  DocumentPosition2[DocumentPosition2["DISCONNECTED"] = 1] = "DISCONNECTED";
  DocumentPosition2[DocumentPosition2["PRECEDING"] = 2] = "PRECEDING";
  DocumentPosition2[DocumentPosition2["FOLLOWING"] = 4] = "FOLLOWING";
  DocumentPosition2[DocumentPosition2["CONTAINS"] = 8] = "CONTAINS";
  DocumentPosition2[DocumentPosition2["CONTAINED_BY"] = 16] = "CONTAINED_BY";
})(DocumentPosition$1 || (DocumentPosition$1 = {}));
function compareDocumentPosition$1(nodeA, nodeB) {
  const aParents = [];
  const bParents = [];
  if (nodeA === nodeB) {
    return 0;
  }
  let current = hasChildren$1(nodeA) ? nodeA : nodeA.parent;
  while (current) {
    aParents.unshift(current);
    current = current.parent;
  }
  current = hasChildren$1(nodeB) ? nodeB : nodeB.parent;
  while (current) {
    bParents.unshift(current);
    current = current.parent;
  }
  const maxIdx = Math.min(aParents.length, bParents.length);
  let idx = 0;
  while (idx < maxIdx && aParents[idx] === bParents[idx]) {
    idx++;
  }
  if (idx === 0) {
    return DocumentPosition$1.DISCONNECTED;
  }
  const sharedParent = aParents[idx - 1];
  const siblings2 = sharedParent.children;
  const aSibling = aParents[idx];
  const bSibling = bParents[idx];
  if (siblings2.indexOf(aSibling) > siblings2.indexOf(bSibling)) {
    if (sharedParent === nodeB) {
      return DocumentPosition$1.FOLLOWING | DocumentPosition$1.CONTAINED_BY;
    }
    return DocumentPosition$1.FOLLOWING;
  }
  if (sharedParent === nodeA) {
    return DocumentPosition$1.PRECEDING | DocumentPosition$1.CONTAINS;
  }
  return DocumentPosition$1.PRECEDING;
}
function uniqueSort$1(nodes) {
  nodes = nodes.filter((node, i, arr) => !arr.includes(node, i + 1));
  nodes.sort((a, b) => {
    const relative = compareDocumentPosition$1(a, b);
    if (relative & DocumentPosition$1.PRECEDING) {
      return -1;
    } else if (relative & DocumentPosition$1.FOLLOWING) {
      return 1;
    }
    return 0;
  });
  return nodes;
}
const defaultOpts$1 = {
  _useHtmlParser2: false
};
function flattenOptions(options2, baseOptions) {
  if (!options2) {
    return baseOptions !== null && baseOptions !== void 0 ? baseOptions : defaultOpts$1;
  }
  const opts = {
    _useHtmlParser2: !!options2.xmlMode,
    ...baseOptions,
    ...options2
  };
  if (options2.xml) {
    opts._useHtmlParser2 = true;
    opts.xmlMode = true;
    if (options2.xml !== true) {
      Object.assign(opts, options2.xml);
    }
  } else if (options2.xmlMode) {
    opts._useHtmlParser2 = true;
  }
  return opts;
}
function render$1(that, dom, options2) {
  if (!that)
    return "";
  return that(dom !== null && dom !== void 0 ? dom : that._root.children, null, void 0, options2).toString();
}
function isOptions(dom, options2) {
  return typeof dom === "object" && dom != null && !("length" in dom) && !("type" in dom);
}
function html$1(dom, options2) {
  const toRender = isOptions(dom) ? (options2 = dom, void 0) : dom;
  const opts = {
    ...this === null || this === void 0 ? void 0 : this._options,
    ...flattenOptions(options2)
  };
  return render$1(this, toRender, opts);
}
function xml(dom) {
  const options2 = { ...this._options, xmlMode: true };
  return render$1(this, dom, options2);
}
function text$1(elements) {
  const elems = elements !== null && elements !== void 0 ? elements : this ? this.root() : [];
  let ret = "";
  for (let i = 0; i < elems.length; i++) {
    ret += textContent$1(elems[i]);
  }
  return ret;
}
function parseHTML(data2, context, keepScripts = typeof context === "boolean" ? context : false) {
  if (!data2 || typeof data2 !== "string") {
    return null;
  }
  if (typeof context === "boolean") {
    keepScripts = context;
  }
  const parsed = this.load(data2, this._options, false);
  if (!keepScripts) {
    parsed("script").remove();
  }
  return [...parsed.root()[0].children];
}
function root() {
  return this(this._root);
}
function contains(container, contained) {
  if (contained === container) {
    return false;
  }
  let next2 = contained;
  while (next2 && next2 !== next2.parent) {
    next2 = next2.parent;
    if (next2 === container) {
      return true;
    }
  }
  return false;
}
function extract$1(map2) {
  return this.root().extract(map2);
}
function merge(arr1, arr2) {
  if (!isArrayLike(arr1) || !isArrayLike(arr2)) {
    return;
  }
  let newLength = arr1.length;
  const len = +arr2.length;
  for (let i = 0; i < len; i++) {
    arr1[newLength++] = arr2[i];
  }
  arr1.length = newLength;
  return arr1;
}
function isArrayLike(item) {
  if (Array.isArray(item)) {
    return true;
  }
  if (typeof item !== "object" || item === null || !("length" in item) || typeof item.length !== "number" || item.length < 0) {
    return false;
  }
  for (let i = 0; i < item.length; i++) {
    if (!(i in item)) {
      return false;
    }
  }
  return true;
}
const staticMethods = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  contains,
  extract: extract$1,
  html: html$1,
  merge,
  parseHTML,
  root,
  text: text$1,
  xml
}, Symbol.toStringTag, { value: "Module" }));
function isCheerio(maybeCheerio) {
  return maybeCheerio.cheerio != null;
}
function camelCase(str) {
  return str.replace(/[._-](\w|$)/g, (_, x) => x.toUpperCase());
}
function cssCase(str) {
  return str.replace(/[A-Z]/g, "-$&").toLowerCase();
}
function domEach(array, fn) {
  const len = array.length;
  for (let i = 0; i < len; i++)
    fn(array[i], i);
  return array;
}
var CharacterCodes;
(function(CharacterCodes2) {
  CharacterCodes2[CharacterCodes2["LowerA"] = 97] = "LowerA";
  CharacterCodes2[CharacterCodes2["LowerZ"] = 122] = "LowerZ";
  CharacterCodes2[CharacterCodes2["UpperA"] = 65] = "UpperA";
  CharacterCodes2[CharacterCodes2["UpperZ"] = 90] = "UpperZ";
  CharacterCodes2[CharacterCodes2["Exclamation"] = 33] = "Exclamation";
})(CharacterCodes || (CharacterCodes = {}));
function isHtml(str) {
  const tagStart = str.indexOf("<");
  if (tagStart < 0 || tagStart > str.length - 3)
    return false;
  const tagChar = str.charCodeAt(tagStart + 1);
  return (tagChar >= CharacterCodes.LowerA && tagChar <= CharacterCodes.LowerZ || tagChar >= CharacterCodes.UpperA && tagChar <= CharacterCodes.UpperZ || tagChar === CharacterCodes.Exclamation) && str.includes(">", tagStart + 2);
}
const hasOwn = Object.prototype.hasOwnProperty;
const rspace = /\s+/;
const dataAttrPrefix = "data-";
const rboolean = /^(?:autofocus|autoplay|async|checked|controls|defer|disabled|hidden|loop|multiple|open|readonly|required|scoped|selected)$/i;
const rbrace = /^{[^]*}$|^\[[^]*]$/;
function getAttr(elem, name, xmlMode) {
  var _a2;
  if (!elem || !isTag$2(elem))
    return void 0;
  (_a2 = elem.attribs) !== null && _a2 !== void 0 ? _a2 : elem.attribs = {};
  if (!name) {
    return elem.attribs;
  }
  if (hasOwn.call(elem.attribs, name)) {
    return !xmlMode && rboolean.test(name) ? name : elem.attribs[name];
  }
  if (elem.name === "option" && name === "value") {
    return text$1(elem.children);
  }
  if (elem.name === "input" && (elem.attribs["type"] === "radio" || elem.attribs["type"] === "checkbox") && name === "value") {
    return "on";
  }
  return void 0;
}
function setAttr(el, name, value) {
  if (value === null) {
    removeAttribute(el, name);
  } else {
    el.attribs[name] = `${value}`;
  }
}
function attr(name, value) {
  if (typeof name === "object" || value !== void 0) {
    if (typeof value === "function") {
      if (typeof name !== "string") {
        {
          throw new Error("Bad combination of arguments.");
        }
      }
      return domEach(this, (el, i) => {
        if (isTag$2(el))
          setAttr(el, name, value.call(el, i, el.attribs[name]));
      });
    }
    return domEach(this, (el) => {
      if (!isTag$2(el))
        return;
      if (typeof name === "object") {
        for (const objName of Object.keys(name)) {
          const objValue = name[objName];
          setAttr(el, objName, objValue);
        }
      } else {
        setAttr(el, name, value);
      }
    });
  }
  return arguments.length > 1 ? this : getAttr(this[0], name, this.options.xmlMode);
}
function getProp(el, name, xmlMode) {
  return name in el ? (
    // @ts-expect-error TS doesn't like us accessing the value directly here.
    el[name]
  ) : !xmlMode && rboolean.test(name) ? getAttr(el, name, false) !== void 0 : getAttr(el, name, xmlMode);
}
function setProp(el, name, value, xmlMode) {
  if (name in el) {
    el[name] = value;
  } else {
    setAttr(el, name, !xmlMode && rboolean.test(name) ? value ? "" : null : `${value}`);
  }
}
function prop(name, value) {
  var _a2;
  if (typeof name === "string" && value === void 0) {
    const el = this[0];
    if (!el || !isTag$2(el))
      return void 0;
    switch (name) {
      case "style": {
        const property = this.css();
        const keys = Object.keys(property);
        for (let i = 0; i < keys.length; i++) {
          property[i] = keys[i];
        }
        property.length = keys.length;
        return property;
      }
      case "tagName":
      case "nodeName": {
        return el.name.toUpperCase();
      }
      case "href":
      case "src": {
        const prop2 = (_a2 = el.attribs) === null || _a2 === void 0 ? void 0 : _a2[name];
        if (typeof URL !== "undefined" && (name === "href" && (el.tagName === "a" || el.tagName === "link") || name === "src" && (el.tagName === "img" || el.tagName === "iframe" || el.tagName === "audio" || el.tagName === "video" || el.tagName === "source")) && prop2 !== void 0 && this.options.baseURI) {
          return new URL(prop2, this.options.baseURI).href;
        }
        return prop2;
      }
      case "innerText": {
        return innerText$1(el);
      }
      case "textContent": {
        return textContent$1(el);
      }
      case "outerHTML": {
        return this.clone().wrap("<container />").parent().html();
      }
      case "innerHTML": {
        return this.html();
      }
      default: {
        return getProp(el, name, this.options.xmlMode);
      }
    }
  }
  if (typeof name === "object" || value !== void 0) {
    if (typeof value === "function") {
      if (typeof name === "object") {
        throw new TypeError("Bad combination of arguments.");
      }
      return domEach(this, (el, i) => {
        if (isTag$2(el)) {
          setProp(el, name, value.call(el, i, getProp(el, name, this.options.xmlMode)), this.options.xmlMode);
        }
      });
    }
    return domEach(this, (el) => {
      if (!isTag$2(el))
        return;
      if (typeof name === "object") {
        for (const key of Object.keys(name)) {
          const val2 = name[key];
          setProp(el, key, val2, this.options.xmlMode);
        }
      } else {
        setProp(el, name, value, this.options.xmlMode);
      }
    });
  }
  return void 0;
}
function setData(elem, name, value) {
  var _a2;
  (_a2 = elem.data) !== null && _a2 !== void 0 ? _a2 : elem.data = {};
  if (typeof name === "object")
    Object.assign(elem.data, name);
  else if (typeof name === "string" && value !== void 0) {
    elem.data[name] = value;
  }
}
function readAllData(el) {
  for (const domName of Object.keys(el.attribs)) {
    if (!domName.startsWith(dataAttrPrefix)) {
      continue;
    }
    const jsName = camelCase(domName.slice(dataAttrPrefix.length));
    if (!hasOwn.call(el.data, jsName)) {
      el.data[jsName] = parseDataValue(el.attribs[domName]);
    }
  }
  return el.data;
}
function readData(el, name) {
  const domName = dataAttrPrefix + cssCase(name);
  const data2 = el.data;
  if (hasOwn.call(data2, name)) {
    return data2[name];
  }
  if (hasOwn.call(el.attribs, domName)) {
    return data2[name] = parseDataValue(el.attribs[domName]);
  }
  return void 0;
}
function parseDataValue(value) {
  if (value === "null")
    return null;
  if (value === "true")
    return true;
  if (value === "false")
    return false;
  const num = Number(value);
  if (value === String(num))
    return num;
  if (rbrace.test(value)) {
    try {
      return JSON.parse(value);
    } catch {
    }
  }
  return value;
}
function data(name, value) {
  var _a2;
  const elem = this[0];
  if (!elem || !isTag$2(elem))
    return;
  const dataEl = elem;
  (_a2 = dataEl.data) !== null && _a2 !== void 0 ? _a2 : dataEl.data = {};
  if (name == null) {
    return readAllData(dataEl);
  }
  if (typeof name === "object" || value !== void 0) {
    domEach(this, (el) => {
      if (isTag$2(el)) {
        if (typeof name === "object")
          setData(el, name);
        else
          setData(el, name, value);
      }
    });
    return this;
  }
  return readData(dataEl, name);
}
function val(value) {
  const querying = arguments.length === 0;
  const element = this[0];
  if (!element || !isTag$2(element))
    return querying ? void 0 : this;
  switch (element.name) {
    case "textarea": {
      return this.text(value);
    }
    case "select": {
      const option = this.find("option:selected");
      if (!querying) {
        if (this.attr("multiple") == null && typeof value === "object") {
          return this;
        }
        this.find("option").removeAttr("selected");
        const values = typeof value === "object" ? value : [value];
        for (const val2 of values) {
          this.find(`option[value="${val2}"]`).attr("selected", "");
        }
        return this;
      }
      return this.attr("multiple") ? option.toArray().map((el) => text$1(el.children)) : option.attr("value");
    }
    case "input":
    case "option": {
      return querying ? this.attr("value") : this.attr("value", value);
    }
  }
  return void 0;
}
function removeAttribute(elem, name) {
  if (!elem.attribs || !hasOwn.call(elem.attribs, name))
    return;
  delete elem.attribs[name];
}
function splitNames(names) {
  return names ? names.trim().split(rspace) : [];
}
function removeAttr(name) {
  const attrNames = splitNames(name);
  for (const attrName of attrNames) {
    domEach(this, (elem) => {
      if (isTag$2(elem))
        removeAttribute(elem, attrName);
    });
  }
  return this;
}
function hasClass(className) {
  return this.toArray().some((elem) => {
    const clazz = isTag$2(elem) && elem.attribs["class"];
    let idx = -1;
    if (clazz && className.length > 0) {
      while ((idx = clazz.indexOf(className, idx + 1)) > -1) {
        const end2 = idx + className.length;
        if ((idx === 0 || rspace.test(clazz[idx - 1])) && (end2 === clazz.length || rspace.test(clazz[end2]))) {
          return true;
        }
      }
    }
    return false;
  });
}
function addClass(value) {
  if (typeof value === "function") {
    return domEach(this, (el, i) => {
      if (isTag$2(el)) {
        const className = el.attribs["class"] || "";
        addClass.call([el], value.call(el, i, className));
      }
    });
  }
  if (!value || typeof value !== "string")
    return this;
  const classNames = value.split(rspace);
  const numElements = this.length;
  for (let i = 0; i < numElements; i++) {
    const el = this[i];
    if (!isTag$2(el))
      continue;
    const className = getAttr(el, "class", false);
    if (className) {
      let setClass = ` ${className} `;
      for (const cn of classNames) {
        const appendClass = `${cn} `;
        if (!setClass.includes(` ${appendClass}`))
          setClass += appendClass;
      }
      setAttr(el, "class", setClass.trim());
    } else {
      setAttr(el, "class", classNames.join(" ").trim());
    }
  }
  return this;
}
function removeClass(name) {
  if (typeof name === "function") {
    return domEach(this, (el, i) => {
      if (isTag$2(el)) {
        removeClass.call([el], name.call(el, i, el.attribs["class"] || ""));
      }
    });
  }
  const classes = splitNames(name);
  const numClasses = classes.length;
  const removeAll = arguments.length === 0;
  return domEach(this, (el) => {
    if (!isTag$2(el))
      return;
    if (removeAll) {
      el.attribs["class"] = "";
    } else {
      const elClasses = splitNames(el.attribs["class"]);
      let changed = false;
      for (let j = 0; j < numClasses; j++) {
        const index2 = elClasses.indexOf(classes[j]);
        if (index2 >= 0) {
          elClasses.splice(index2, 1);
          changed = true;
          j--;
        }
      }
      if (changed) {
        el.attribs["class"] = elClasses.join(" ");
      }
    }
  });
}
function toggleClass(value, stateVal) {
  if (typeof value === "function") {
    return domEach(this, (el, i) => {
      if (isTag$2(el)) {
        toggleClass.call([el], value.call(el, i, el.attribs["class"] || "", stateVal), stateVal);
      }
    });
  }
  if (!value || typeof value !== "string")
    return this;
  const classNames = value.split(rspace);
  const numClasses = classNames.length;
  const state = typeof stateVal === "boolean" ? stateVal ? 1 : -1 : 0;
  const numElements = this.length;
  for (let i = 0; i < numElements; i++) {
    const el = this[i];
    if (!isTag$2(el))
      continue;
    const elementClasses = splitNames(el.attribs["class"]);
    for (let j = 0; j < numClasses; j++) {
      const index2 = elementClasses.indexOf(classNames[j]);
      if (state >= 0 && index2 < 0) {
        elementClasses.push(classNames[j]);
      } else if (state <= 0 && index2 >= 0) {
        elementClasses.splice(index2, 1);
      }
    }
    el.attribs["class"] = elementClasses.join(" ");
  }
  return this;
}
const Attributes = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  addClass,
  attr,
  data,
  hasClass,
  prop,
  removeAttr,
  removeClass,
  toggleClass,
  val
}, Symbol.toStringTag, { value: "Module" }));
var SelectorType;
(function(SelectorType2) {
  SelectorType2["Attribute"] = "attribute";
  SelectorType2["Pseudo"] = "pseudo";
  SelectorType2["PseudoElement"] = "pseudo-element";
  SelectorType2["Tag"] = "tag";
  SelectorType2["Universal"] = "universal";
  SelectorType2["Adjacent"] = "adjacent";
  SelectorType2["Child"] = "child";
  SelectorType2["Descendant"] = "descendant";
  SelectorType2["Parent"] = "parent";
  SelectorType2["Sibling"] = "sibling";
  SelectorType2["ColumnCombinator"] = "column-combinator";
})(SelectorType || (SelectorType = {}));
var AttributeAction;
(function(AttributeAction2) {
  AttributeAction2["Any"] = "any";
  AttributeAction2["Element"] = "element";
  AttributeAction2["End"] = "end";
  AttributeAction2["Equals"] = "equals";
  AttributeAction2["Exists"] = "exists";
  AttributeAction2["Hyphen"] = "hyphen";
  AttributeAction2["Not"] = "not";
  AttributeAction2["Start"] = "start";
})(AttributeAction || (AttributeAction = {}));
const reName = /^[^\\#]?(?:\\(?:[\da-f]{1,6}\s?|.)|[\w\-\u00b0-\uFFFF])+/;
const reEscape = /\\([\da-f]{1,6}\s?|(\s)|.)/gi;
const actionTypes = /* @__PURE__ */ new Map([
  [126, AttributeAction.Element],
  [94, AttributeAction.Start],
  [36, AttributeAction.End],
  [42, AttributeAction.Any],
  [33, AttributeAction.Not],
  [124, AttributeAction.Hyphen]
]);
const unpackPseudos = /* @__PURE__ */ new Set([
  "has",
  "not",
  "matches",
  "is",
  "where",
  "host",
  "host-context"
]);
function isTraversal$1(selector) {
  switch (selector.type) {
    case SelectorType.Adjacent:
    case SelectorType.Child:
    case SelectorType.Descendant:
    case SelectorType.Parent:
    case SelectorType.Sibling:
    case SelectorType.ColumnCombinator:
      return true;
    default:
      return false;
  }
}
const stripQuotesFromPseudos = /* @__PURE__ */ new Set(["contains", "icontains"]);
function funescape(_, escaped, escapedWhitespace) {
  const high = parseInt(escaped, 16) - 65536;
  return high !== high || escapedWhitespace ? escaped : high < 0 ? (
    // BMP codepoint
    String.fromCharCode(high + 65536)
  ) : (
    // Supplemental Plane codepoint (surrogate pair)
    String.fromCharCode(high >> 10 | 55296, high & 1023 | 56320)
  );
}
function unescapeCSS(str) {
  return str.replace(reEscape, funescape);
}
function isQuote(c) {
  return c === 39 || c === 34;
}
function isWhitespace$2(c) {
  return c === 32 || c === 9 || c === 10 || c === 12 || c === 13;
}
function parse$4(selector) {
  const subselects2 = [];
  const endIndex = parseSelector(subselects2, `${selector}`, 0);
  if (endIndex < selector.length) {
    throw new Error(`Unmatched selector: ${selector.slice(endIndex)}`);
  }
  return subselects2;
}
function parseSelector(subselects2, selector, selectorIndex) {
  let tokens = [];
  function getName2(offset) {
    const match = selector.slice(selectorIndex + offset).match(reName);
    if (!match) {
      throw new Error(`Expected name, found ${selector.slice(selectorIndex)}`);
    }
    const [name] = match;
    selectorIndex += offset + name.length;
    return unescapeCSS(name);
  }
  function stripWhitespace(offset) {
    selectorIndex += offset;
    while (selectorIndex < selector.length && isWhitespace$2(selector.charCodeAt(selectorIndex))) {
      selectorIndex++;
    }
  }
  function readValueWithParenthesis() {
    selectorIndex += 1;
    const start = selectorIndex;
    let counter = 1;
    for (; counter > 0 && selectorIndex < selector.length; selectorIndex++) {
      if (selector.charCodeAt(selectorIndex) === 40 && !isEscaped(selectorIndex)) {
        counter++;
      } else if (selector.charCodeAt(selectorIndex) === 41 && !isEscaped(selectorIndex)) {
        counter--;
      }
    }
    if (counter) {
      throw new Error("Parenthesis not matched");
    }
    return unescapeCSS(selector.slice(start, selectorIndex - 1));
  }
  function isEscaped(pos) {
    let slashCount = 0;
    while (selector.charCodeAt(--pos) === 92)
      slashCount++;
    return (slashCount & 1) === 1;
  }
  function ensureNotTraversal() {
    if (tokens.length > 0 && isTraversal$1(tokens[tokens.length - 1])) {
      throw new Error("Did not expect successive traversals.");
    }
  }
  function addTraversal(type) {
    if (tokens.length > 0 && tokens[tokens.length - 1].type === SelectorType.Descendant) {
      tokens[tokens.length - 1].type = type;
      return;
    }
    ensureNotTraversal();
    tokens.push({ type });
  }
  function addSpecialAttribute(name, action) {
    tokens.push({
      type: SelectorType.Attribute,
      name,
      action,
      value: getName2(1),
      namespace: null,
      ignoreCase: "quirks"
    });
  }
  function finalizeSubselector() {
    if (tokens.length && tokens[tokens.length - 1].type === SelectorType.Descendant) {
      tokens.pop();
    }
    if (tokens.length === 0) {
      throw new Error("Empty sub-selector");
    }
    subselects2.push(tokens);
  }
  stripWhitespace(0);
  if (selector.length === selectorIndex) {
    return selectorIndex;
  }
  loop: while (selectorIndex < selector.length) {
    const firstChar = selector.charCodeAt(selectorIndex);
    switch (firstChar) {
      // Whitespace
      case 32:
      case 9:
      case 10:
      case 12:
      case 13: {
        if (tokens.length === 0 || tokens[0].type !== SelectorType.Descendant) {
          ensureNotTraversal();
          tokens.push({ type: SelectorType.Descendant });
        }
        stripWhitespace(1);
        break;
      }
      // Traversals
      case 62: {
        addTraversal(SelectorType.Child);
        stripWhitespace(1);
        break;
      }
      case 60: {
        addTraversal(SelectorType.Parent);
        stripWhitespace(1);
        break;
      }
      case 126: {
        addTraversal(SelectorType.Sibling);
        stripWhitespace(1);
        break;
      }
      case 43: {
        addTraversal(SelectorType.Adjacent);
        stripWhitespace(1);
        break;
      }
      // Special attribute selectors: .class, #id
      case 46: {
        addSpecialAttribute("class", AttributeAction.Element);
        break;
      }
      case 35: {
        addSpecialAttribute("id", AttributeAction.Equals);
        break;
      }
      case 91: {
        stripWhitespace(1);
        let name;
        let namespace = null;
        if (selector.charCodeAt(selectorIndex) === 124) {
          name = getName2(1);
        } else if (selector.startsWith("*|", selectorIndex)) {
          namespace = "*";
          name = getName2(2);
        } else {
          name = getName2(0);
          if (selector.charCodeAt(selectorIndex) === 124 && selector.charCodeAt(selectorIndex + 1) !== 61) {
            namespace = name;
            name = getName2(1);
          }
        }
        stripWhitespace(0);
        let action = AttributeAction.Exists;
        const possibleAction = actionTypes.get(selector.charCodeAt(selectorIndex));
        if (possibleAction) {
          action = possibleAction;
          if (selector.charCodeAt(selectorIndex + 1) !== 61) {
            throw new Error("Expected `=`");
          }
          stripWhitespace(2);
        } else if (selector.charCodeAt(selectorIndex) === 61) {
          action = AttributeAction.Equals;
          stripWhitespace(1);
        }
        let value = "";
        let ignoreCase = null;
        if (action !== "exists") {
          if (isQuote(selector.charCodeAt(selectorIndex))) {
            const quote = selector.charCodeAt(selectorIndex);
            let sectionEnd = selectorIndex + 1;
            while (sectionEnd < selector.length && (selector.charCodeAt(sectionEnd) !== quote || isEscaped(sectionEnd))) {
              sectionEnd += 1;
            }
            if (selector.charCodeAt(sectionEnd) !== quote) {
              throw new Error("Attribute value didn't end");
            }
            value = unescapeCSS(selector.slice(selectorIndex + 1, sectionEnd));
            selectorIndex = sectionEnd + 1;
          } else {
            const valueStart = selectorIndex;
            while (selectorIndex < selector.length && (!isWhitespace$2(selector.charCodeAt(selectorIndex)) && selector.charCodeAt(selectorIndex) !== 93 || isEscaped(selectorIndex))) {
              selectorIndex += 1;
            }
            value = unescapeCSS(selector.slice(valueStart, selectorIndex));
          }
          stripWhitespace(0);
          const forceIgnore = selector.charCodeAt(selectorIndex) | 32;
          if (forceIgnore === 115) {
            ignoreCase = false;
            stripWhitespace(1);
          } else if (forceIgnore === 105) {
            ignoreCase = true;
            stripWhitespace(1);
          }
        }
        if (selector.charCodeAt(selectorIndex) !== 93) {
          throw new Error("Attribute selector didn't terminate");
        }
        selectorIndex += 1;
        const attributeSelector = {
          type: SelectorType.Attribute,
          name,
          action,
          value,
          namespace,
          ignoreCase
        };
        tokens.push(attributeSelector);
        break;
      }
      case 58: {
        if (selector.charCodeAt(selectorIndex + 1) === 58) {
          tokens.push({
            type: SelectorType.PseudoElement,
            name: getName2(2).toLowerCase(),
            data: selector.charCodeAt(selectorIndex) === 40 ? readValueWithParenthesis() : null
          });
          continue;
        }
        const name = getName2(1).toLowerCase();
        let data2 = null;
        if (selector.charCodeAt(selectorIndex) === 40) {
          if (unpackPseudos.has(name)) {
            if (isQuote(selector.charCodeAt(selectorIndex + 1))) {
              throw new Error(`Pseudo-selector ${name} cannot be quoted`);
            }
            data2 = [];
            selectorIndex = parseSelector(data2, selector, selectorIndex + 1);
            if (selector.charCodeAt(selectorIndex) !== 41) {
              throw new Error(`Missing closing parenthesis in :${name} (${selector})`);
            }
            selectorIndex += 1;
          } else {
            data2 = readValueWithParenthesis();
            if (stripQuotesFromPseudos.has(name)) {
              const quot = data2.charCodeAt(0);
              if (quot === data2.charCodeAt(data2.length - 1) && isQuote(quot)) {
                data2 = data2.slice(1, -1);
              }
            }
            data2 = unescapeCSS(data2);
          }
        }
        tokens.push({ type: SelectorType.Pseudo, name, data: data2 });
        break;
      }
      case 44: {
        finalizeSubselector();
        tokens = [];
        stripWhitespace(1);
        break;
      }
      default: {
        if (selector.startsWith("/*", selectorIndex)) {
          const endIndex = selector.indexOf("*/", selectorIndex + 2);
          if (endIndex < 0) {
            throw new Error("Comment was not terminated");
          }
          selectorIndex = endIndex + 2;
          if (tokens.length === 0) {
            stripWhitespace(0);
          }
          break;
        }
        let namespace = null;
        let name;
        if (firstChar === 42) {
          selectorIndex += 1;
          name = "*";
        } else if (firstChar === 124) {
          name = "";
          if (selector.charCodeAt(selectorIndex + 1) === 124) {
            addTraversal(SelectorType.ColumnCombinator);
            stripWhitespace(2);
            break;
          }
        } else if (reName.test(selector.slice(selectorIndex))) {
          name = getName2(0);
        } else {
          break loop;
        }
        if (selector.charCodeAt(selectorIndex) === 124 && selector.charCodeAt(selectorIndex + 1) !== 124) {
          namespace = name;
          if (selector.charCodeAt(selectorIndex + 1) === 42) {
            name = "*";
            selectorIndex += 2;
          } else {
            name = getName2(1);
          }
        }
        tokens.push(name === "*" ? { type: SelectorType.Universal, namespace } : { type: SelectorType.Tag, name, namespace });
      }
    }
  }
  finalizeSubselector();
  return selectorIndex;
}
function isTag$1(node) {
  return isTag$3(node);
}
function isCDATA$1(node) {
  return node.type === ElementType.CDATA;
}
function isText$1(node) {
  return node.type === ElementType.Text;
}
function isComment$1(node) {
  return node.type === ElementType.Comment;
}
function isDocument$1(node) {
  return node.type === ElementType.Root;
}
function hasChildren(node) {
  return Object.prototype.hasOwnProperty.call(node, "children");
}
const elementNames = new Map([
  "altGlyph",
  "altGlyphDef",
  "altGlyphItem",
  "animateColor",
  "animateMotion",
  "animateTransform",
  "clipPath",
  "feBlend",
  "feColorMatrix",
  "feComponentTransfer",
  "feComposite",
  "feConvolveMatrix",
  "feDiffuseLighting",
  "feDisplacementMap",
  "feDistantLight",
  "feDropShadow",
  "feFlood",
  "feFuncA",
  "feFuncB",
  "feFuncG",
  "feFuncR",
  "feGaussianBlur",
  "feImage",
  "feMerge",
  "feMergeNode",
  "feMorphology",
  "feOffset",
  "fePointLight",
  "feSpecularLighting",
  "feSpotLight",
  "feTile",
  "feTurbulence",
  "foreignObject",
  "glyphRef",
  "linearGradient",
  "radialGradient",
  "textPath"
].map((val2) => [val2.toLowerCase(), val2]));
const attributeNames = new Map([
  "definitionURL",
  "attributeName",
  "attributeType",
  "baseFrequency",
  "baseProfile",
  "calcMode",
  "clipPathUnits",
  "diffuseConstant",
  "edgeMode",
  "filterUnits",
  "glyphRef",
  "gradientTransform",
  "gradientUnits",
  "kernelMatrix",
  "kernelUnitLength",
  "keyPoints",
  "keySplines",
  "keyTimes",
  "lengthAdjust",
  "limitingConeAngle",
  "markerHeight",
  "markerUnits",
  "markerWidth",
  "maskContentUnits",
  "maskUnits",
  "numOctaves",
  "pathLength",
  "patternContentUnits",
  "patternTransform",
  "patternUnits",
  "pointsAtX",
  "pointsAtY",
  "pointsAtZ",
  "preserveAlpha",
  "preserveAspectRatio",
  "primitiveUnits",
  "refX",
  "refY",
  "repeatCount",
  "repeatDur",
  "requiredExtensions",
  "requiredFeatures",
  "specularConstant",
  "specularExponent",
  "spreadMethod",
  "startOffset",
  "stdDeviation",
  "stitchTiles",
  "surfaceScale",
  "systemLanguage",
  "tableValues",
  "targetX",
  "targetY",
  "textLength",
  "viewBox",
  "viewTarget",
  "xChannelSelector",
  "yChannelSelector",
  "zoomAndPan"
].map((val2) => [val2.toLowerCase(), val2]));
const unencodedElements = /* @__PURE__ */ new Set([
  "style",
  "script",
  "xmp",
  "iframe",
  "noembed",
  "noframes",
  "plaintext",
  "noscript"
]);
function replaceQuotes(value) {
  return value.replace(/"/g, "&quot;");
}
function formatAttributes(attributes2, opts) {
  var _a2;
  if (!attributes2)
    return;
  const encode2 = ((_a2 = opts.encodeEntities) !== null && _a2 !== void 0 ? _a2 : opts.decodeEntities) === false ? replaceQuotes : opts.xmlMode || opts.encodeEntities !== "utf8" ? encodeXML : escapeAttribute$1;
  return Object.keys(attributes2).map((key) => {
    var _a3, _b;
    const value = (_a3 = attributes2[key]) !== null && _a3 !== void 0 ? _a3 : "";
    if (opts.xmlMode === "foreign") {
      key = (_b = attributeNames.get(key)) !== null && _b !== void 0 ? _b : key;
    }
    if (!opts.emptyAttrs && !opts.xmlMode && value === "") {
      return key;
    }
    return `${key}="${encode2(value)}"`;
  }).join(" ");
}
const singleTag = /* @__PURE__ */ new Set([
  "area",
  "base",
  "basefont",
  "br",
  "col",
  "command",
  "embed",
  "frame",
  "hr",
  "img",
  "input",
  "isindex",
  "keygen",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr"
]);
function render(node, options2 = {}) {
  const nodes = "length" in node ? node : [node];
  let output = "";
  for (let i = 0; i < nodes.length; i++) {
    output += renderNode(nodes[i], options2);
  }
  return output;
}
function renderNode(node, options2) {
  switch (node.type) {
    case Root:
      return render(node.children, options2);
    // @ts-expect-error We don't use `Doctype` yet
    case Doctype:
    case Directive:
      return renderDirective(node);
    case Comment$2:
      return renderComment(node);
    case CDATA$2:
      return renderCdata(node);
    case Script:
    case Style:
    case Tag:
      return renderTag(node, options2);
    case Text$2:
      return renderText(node, options2);
  }
}
const foreignModeIntegrationPoints = /* @__PURE__ */ new Set([
  "mi",
  "mo",
  "mn",
  "ms",
  "mtext",
  "annotation-xml",
  "foreignObject",
  "desc",
  "title"
]);
const foreignElements = /* @__PURE__ */ new Set(["svg", "math"]);
function renderTag(elem, opts) {
  var _a2;
  if (opts.xmlMode === "foreign") {
    elem.name = (_a2 = elementNames.get(elem.name)) !== null && _a2 !== void 0 ? _a2 : elem.name;
    if (elem.parent && foreignModeIntegrationPoints.has(elem.parent.name)) {
      opts = { ...opts, xmlMode: false };
    }
  }
  if (!opts.xmlMode && foreignElements.has(elem.name)) {
    opts = { ...opts, xmlMode: "foreign" };
  }
  let tag = `<${elem.name}`;
  const attribs = formatAttributes(elem.attribs, opts);
  if (attribs) {
    tag += ` ${attribs}`;
  }
  if (elem.children.length === 0 && (opts.xmlMode ? (
    // In XML mode or foreign mode, and user hasn't explicitly turned off self-closing tags
    opts.selfClosingTags !== false
  ) : (
    // User explicitly asked for self-closing tags, even in HTML mode
    opts.selfClosingTags && singleTag.has(elem.name)
  ))) {
    if (!opts.xmlMode)
      tag += " ";
    tag += "/>";
  } else {
    tag += ">";
    if (elem.children.length > 0) {
      tag += render(elem.children, opts);
    }
    if (opts.xmlMode || !singleTag.has(elem.name)) {
      tag += `</${elem.name}>`;
    }
  }
  return tag;
}
function renderDirective(elem) {
  return `<${elem.data}>`;
}
function renderText(elem, opts) {
  var _a2;
  let data2 = elem.data || "";
  if (((_a2 = opts.encodeEntities) !== null && _a2 !== void 0 ? _a2 : opts.decodeEntities) !== false && !(!opts.xmlMode && elem.parent && unencodedElements.has(elem.parent.name))) {
    data2 = opts.xmlMode || opts.encodeEntities !== "utf8" ? encodeXML(data2) : escapeText$1(data2);
  }
  return data2;
}
function renderCdata(elem) {
  return `<![CDATA[${elem.children[0].data}]]>`;
}
function renderComment(elem) {
  return `<!--${elem.data}-->`;
}
function getOuterHTML(node, options2) {
  return render(node, options2);
}
function getInnerHTML(node, options2) {
  return hasChildren(node) ? node.children.map((node2) => getOuterHTML(node2, options2)).join("") : "";
}
function getText(node) {
  if (Array.isArray(node))
    return node.map(getText).join("");
  if (isTag$1(node))
    return node.name === "br" ? "\n" : getText(node.children);
  if (isCDATA$1(node))
    return getText(node.children);
  if (isText$1(node))
    return node.data;
  return "";
}
function textContent(node) {
  if (Array.isArray(node))
    return node.map(textContent).join("");
  if (hasChildren(node) && !isComment$1(node)) {
    return textContent(node.children);
  }
  if (isText$1(node))
    return node.data;
  return "";
}
function innerText(node) {
  if (Array.isArray(node))
    return node.map(innerText).join("");
  if (hasChildren(node) && (node.type === ElementType.Tag || isCDATA$1(node))) {
    return innerText(node.children);
  }
  if (isText$1(node))
    return node.data;
  return "";
}
function getChildren(elem) {
  return hasChildren(elem) ? elem.children : [];
}
function getParent(elem) {
  return elem.parent || null;
}
function getSiblings(elem) {
  const parent2 = getParent(elem);
  if (parent2 != null)
    return getChildren(parent2);
  const siblings2 = [elem];
  let { prev: prev2, next: next2 } = elem;
  while (prev2 != null) {
    siblings2.unshift(prev2);
    ({ prev: prev2 } = prev2);
  }
  while (next2 != null) {
    siblings2.push(next2);
    ({ next: next2 } = next2);
  }
  return siblings2;
}
function getAttributeValue(elem, name) {
  var _a2;
  return (_a2 = elem.attribs) === null || _a2 === void 0 ? void 0 : _a2[name];
}
function hasAttrib(elem, name) {
  return elem.attribs != null && Object.prototype.hasOwnProperty.call(elem.attribs, name) && elem.attribs[name] != null;
}
function getName(elem) {
  return elem.name;
}
function nextElementSibling(elem) {
  let { next: next2 } = elem;
  while (next2 !== null && !isTag$1(next2))
    ({ next: next2 } = next2);
  return next2;
}
function prevElementSibling(elem) {
  let { prev: prev2 } = elem;
  while (prev2 !== null && !isTag$1(prev2))
    ({ prev: prev2 } = prev2);
  return prev2;
}
function removeElement(elem) {
  if (elem.prev)
    elem.prev.next = elem.next;
  if (elem.next)
    elem.next.prev = elem.prev;
  if (elem.parent) {
    const childs = elem.parent.children;
    const childsIndex = childs.lastIndexOf(elem);
    if (childsIndex >= 0) {
      childs.splice(childsIndex, 1);
    }
  }
  elem.next = null;
  elem.prev = null;
  elem.parent = null;
}
function replaceElement(elem, replacement) {
  const prev2 = replacement.prev = elem.prev;
  if (prev2) {
    prev2.next = replacement;
  }
  const next2 = replacement.next = elem.next;
  if (next2) {
    next2.prev = replacement;
  }
  const parent2 = replacement.parent = elem.parent;
  if (parent2) {
    const childs = parent2.children;
    childs[childs.lastIndexOf(elem)] = replacement;
    elem.parent = null;
  }
}
function appendChild(parent2, child) {
  removeElement(child);
  child.next = null;
  child.parent = parent2;
  if (parent2.children.push(child) > 1) {
    const sibling = parent2.children[parent2.children.length - 2];
    sibling.next = child;
    child.prev = sibling;
  } else {
    child.prev = null;
  }
}
function append$1(elem, next2) {
  removeElement(next2);
  const { parent: parent2 } = elem;
  const currNext = elem.next;
  next2.next = currNext;
  next2.prev = elem;
  elem.next = next2;
  next2.parent = parent2;
  if (currNext) {
    currNext.prev = next2;
    if (parent2) {
      const childs = parent2.children;
      childs.splice(childs.lastIndexOf(currNext), 0, next2);
    }
  } else if (parent2) {
    parent2.children.push(next2);
  }
}
function prependChild(parent2, child) {
  removeElement(child);
  child.parent = parent2;
  child.prev = null;
  if (parent2.children.unshift(child) !== 1) {
    const sibling = parent2.children[1];
    sibling.prev = child;
    child.next = sibling;
  } else {
    child.next = null;
  }
}
function prepend$1(elem, prev2) {
  removeElement(prev2);
  const { parent: parent2 } = elem;
  if (parent2) {
    const childs = parent2.children;
    childs.splice(childs.indexOf(elem), 0, prev2);
  }
  if (elem.prev) {
    elem.prev.next = prev2;
  }
  prev2.parent = parent2;
  prev2.prev = elem.prev;
  prev2.next = elem;
  elem.prev = prev2;
}
function filter$2(test2, node, recurse = true, limit = Infinity) {
  return find$2(test2, Array.isArray(node) ? node : [node], recurse, limit);
}
function find$2(test2, nodes, recurse, limit) {
  const result = [];
  const nodeStack = [Array.isArray(nodes) ? nodes : [nodes]];
  const indexStack = [0];
  for (; ; ) {
    if (indexStack[0] >= nodeStack[0].length) {
      if (indexStack.length === 1) {
        return result;
      }
      nodeStack.shift();
      indexStack.shift();
      continue;
    }
    const elem = nodeStack[0][indexStack[0]++];
    if (test2(elem)) {
      result.push(elem);
      if (--limit <= 0)
        return result;
    }
    if (recurse && hasChildren(elem) && elem.children.length > 0) {
      indexStack.unshift(0);
      nodeStack.unshift(elem.children);
    }
  }
}
function findOneChild(test2, nodes) {
  return nodes.find(test2);
}
function findOne(test2, nodes, recurse = true) {
  const searchedNodes = Array.isArray(nodes) ? nodes : [nodes];
  for (let i = 0; i < searchedNodes.length; i++) {
    const node = searchedNodes[i];
    if (isTag$1(node) && test2(node)) {
      return node;
    }
    if (recurse && hasChildren(node) && node.children.length > 0) {
      const found = findOne(test2, node.children, true);
      if (found)
        return found;
    }
  }
  return null;
}
function existsOne(test2, nodes) {
  return (Array.isArray(nodes) ? nodes : [nodes]).some((node) => isTag$1(node) && test2(node) || hasChildren(node) && existsOne(test2, node.children));
}
function findAll(test2, nodes) {
  const result = [];
  const nodeStack = [Array.isArray(nodes) ? nodes : [nodes]];
  const indexStack = [0];
  for (; ; ) {
    if (indexStack[0] >= nodeStack[0].length) {
      if (nodeStack.length === 1) {
        return result;
      }
      nodeStack.shift();
      indexStack.shift();
      continue;
    }
    const elem = nodeStack[0][indexStack[0]++];
    if (isTag$1(elem) && test2(elem))
      result.push(elem);
    if (hasChildren(elem) && elem.children.length > 0) {
      indexStack.unshift(0);
      nodeStack.unshift(elem.children);
    }
  }
}
const Checks = {
  tag_name(name) {
    if (typeof name === "function") {
      return (elem) => isTag$1(elem) && name(elem.name);
    } else if (name === "*") {
      return isTag$1;
    }
    return (elem) => isTag$1(elem) && elem.name === name;
  },
  tag_type(type) {
    if (typeof type === "function") {
      return (elem) => type(elem.type);
    }
    return (elem) => elem.type === type;
  },
  tag_contains(data2) {
    if (typeof data2 === "function") {
      return (elem) => isText$1(elem) && data2(elem.data);
    }
    return (elem) => isText$1(elem) && elem.data === data2;
  }
};
function getAttribCheck(attrib, value) {
  if (typeof value === "function") {
    return (elem) => isTag$1(elem) && value(elem.attribs[attrib]);
  }
  return (elem) => isTag$1(elem) && elem.attribs[attrib] === value;
}
function combineFuncs(a, b) {
  return (elem) => a(elem) || b(elem);
}
function compileTest(options2) {
  const funcs = Object.keys(options2).map((key) => {
    const value = options2[key];
    return Object.prototype.hasOwnProperty.call(Checks, key) ? Checks[key](value) : getAttribCheck(key, value);
  });
  return funcs.length === 0 ? null : funcs.reduce(combineFuncs);
}
function testElement(options2, node) {
  const test2 = compileTest(options2);
  return test2 ? test2(node) : true;
}
function getElements(options2, nodes, recurse, limit = Infinity) {
  const test2 = compileTest(options2);
  return test2 ? filter$2(test2, nodes, recurse, limit) : [];
}
function getElementById(id, nodes, recurse = true) {
  if (!Array.isArray(nodes))
    nodes = [nodes];
  return findOne(getAttribCheck("id", id), nodes, recurse);
}
function getElementsByTagName(tagName, nodes, recurse = true, limit = Infinity) {
  return filter$2(Checks["tag_name"](tagName), nodes, recurse, limit);
}
function getElementsByClassName(className, nodes, recurse = true, limit = Infinity) {
  return filter$2(getAttribCheck("class", className), nodes, recurse, limit);
}
function getElementsByTagType(type, nodes, recurse = true, limit = Infinity) {
  return filter$2(Checks["tag_type"](type), nodes, recurse, limit);
}
function removeSubsets(nodes) {
  let idx = nodes.length;
  while (--idx >= 0) {
    const node = nodes[idx];
    if (idx > 0 && nodes.lastIndexOf(node, idx - 1) >= 0) {
      nodes.splice(idx, 1);
      continue;
    }
    for (let ancestor = node.parent; ancestor; ancestor = ancestor.parent) {
      if (nodes.includes(ancestor)) {
        nodes.splice(idx, 1);
        break;
      }
    }
  }
  return nodes;
}
var DocumentPosition;
(function(DocumentPosition2) {
  DocumentPosition2[DocumentPosition2["DISCONNECTED"] = 1] = "DISCONNECTED";
  DocumentPosition2[DocumentPosition2["PRECEDING"] = 2] = "PRECEDING";
  DocumentPosition2[DocumentPosition2["FOLLOWING"] = 4] = "FOLLOWING";
  DocumentPosition2[DocumentPosition2["CONTAINS"] = 8] = "CONTAINS";
  DocumentPosition2[DocumentPosition2["CONTAINED_BY"] = 16] = "CONTAINED_BY";
})(DocumentPosition || (DocumentPosition = {}));
function compareDocumentPosition(nodeA, nodeB) {
  const aParents = [];
  const bParents = [];
  if (nodeA === nodeB) {
    return 0;
  }
  let current = hasChildren(nodeA) ? nodeA : nodeA.parent;
  while (current) {
    aParents.unshift(current);
    current = current.parent;
  }
  current = hasChildren(nodeB) ? nodeB : nodeB.parent;
  while (current) {
    bParents.unshift(current);
    current = current.parent;
  }
  const maxIdx = Math.min(aParents.length, bParents.length);
  let idx = 0;
  while (idx < maxIdx && aParents[idx] === bParents[idx]) {
    idx++;
  }
  if (idx === 0) {
    return DocumentPosition.DISCONNECTED;
  }
  const sharedParent = aParents[idx - 1];
  const siblings2 = sharedParent.children;
  const aSibling = aParents[idx];
  const bSibling = bParents[idx];
  if (siblings2.indexOf(aSibling) > siblings2.indexOf(bSibling)) {
    if (sharedParent === nodeB) {
      return DocumentPosition.FOLLOWING | DocumentPosition.CONTAINED_BY;
    }
    return DocumentPosition.FOLLOWING;
  }
  if (sharedParent === nodeA) {
    return DocumentPosition.PRECEDING | DocumentPosition.CONTAINS;
  }
  return DocumentPosition.PRECEDING;
}
function uniqueSort(nodes) {
  nodes = nodes.filter((node, i, arr) => !arr.includes(node, i + 1));
  nodes.sort((a, b) => {
    const relative = compareDocumentPosition(a, b);
    if (relative & DocumentPosition.PRECEDING) {
      return -1;
    } else if (relative & DocumentPosition.FOLLOWING) {
      return 1;
    }
    return 0;
  });
  return nodes;
}
function getFeed(doc) {
  const feedRoot = getOneElement(isValidFeed, doc);
  return !feedRoot ? null : feedRoot.name === "feed" ? getAtomFeed(feedRoot) : getRssFeed(feedRoot);
}
function getAtomFeed(feedRoot) {
  var _a2;
  const childs = feedRoot.children;
  const feed = {
    type: "atom",
    items: getElementsByTagName("entry", childs).map((item) => {
      var _a3;
      const { children: children2 } = item;
      const entry = { media: getMediaElements(children2) };
      addConditionally(entry, "id", "id", children2);
      addConditionally(entry, "title", "title", children2);
      const href2 = (_a3 = getOneElement("link", children2)) === null || _a3 === void 0 ? void 0 : _a3.attribs["href"];
      if (href2) {
        entry.link = href2;
      }
      const description = fetch$1("summary", children2) || fetch$1("content", children2);
      if (description) {
        entry.description = description;
      }
      const pubDate = fetch$1("updated", children2);
      if (pubDate) {
        entry.pubDate = new Date(pubDate);
      }
      return entry;
    })
  };
  addConditionally(feed, "id", "id", childs);
  addConditionally(feed, "title", "title", childs);
  const href = (_a2 = getOneElement("link", childs)) === null || _a2 === void 0 ? void 0 : _a2.attribs["href"];
  if (href) {
    feed.link = href;
  }
  addConditionally(feed, "description", "subtitle", childs);
  const updated = fetch$1("updated", childs);
  if (updated) {
    feed.updated = new Date(updated);
  }
  addConditionally(feed, "author", "email", childs, true);
  return feed;
}
function getRssFeed(feedRoot) {
  var _a2, _b;
  const childs = (_b = (_a2 = getOneElement("channel", feedRoot.children)) === null || _a2 === void 0 ? void 0 : _a2.children) !== null && _b !== void 0 ? _b : [];
  const feed = {
    type: feedRoot.name.substr(0, 3),
    id: "",
    items: getElementsByTagName("item", feedRoot.children).map((item) => {
      const { children: children2 } = item;
      const entry = { media: getMediaElements(children2) };
      addConditionally(entry, "id", "guid", children2);
      addConditionally(entry, "title", "title", children2);
      addConditionally(entry, "link", "link", children2);
      addConditionally(entry, "description", "description", children2);
      const pubDate = fetch$1("pubDate", children2) || fetch$1("dc:date", children2);
      if (pubDate)
        entry.pubDate = new Date(pubDate);
      return entry;
    })
  };
  addConditionally(feed, "title", "title", childs);
  addConditionally(feed, "link", "link", childs);
  addConditionally(feed, "description", "description", childs);
  const updated = fetch$1("lastBuildDate", childs);
  if (updated) {
    feed.updated = new Date(updated);
  }
  addConditionally(feed, "author", "managingEditor", childs, true);
  return feed;
}
const MEDIA_KEYS_STRING = ["url", "type", "lang"];
const MEDIA_KEYS_INT = [
  "fileSize",
  "bitrate",
  "framerate",
  "samplingrate",
  "channels",
  "duration",
  "height",
  "width"
];
function getMediaElements(where) {
  return getElementsByTagName("media:content", where).map((elem) => {
    const { attribs } = elem;
    const media = {
      medium: attribs["medium"],
      isDefault: !!attribs["isDefault"]
    };
    for (const attrib of MEDIA_KEYS_STRING) {
      if (attribs[attrib]) {
        media[attrib] = attribs[attrib];
      }
    }
    for (const attrib of MEDIA_KEYS_INT) {
      if (attribs[attrib]) {
        media[attrib] = parseInt(attribs[attrib], 10);
      }
    }
    if (attribs["expression"]) {
      media.expression = attribs["expression"];
    }
    return media;
  });
}
function getOneElement(tagName, node) {
  return getElementsByTagName(tagName, node, true, 1)[0];
}
function fetch$1(tagName, where, recurse = false) {
  return textContent(getElementsByTagName(tagName, where, recurse, 1)).trim();
}
function addConditionally(obj, prop2, tagName, where, recurse = false) {
  const val2 = fetch$1(tagName, where, recurse);
  if (val2)
    obj[prop2] = val2;
}
function isValidFeed(value) {
  return value === "rss" || value === "feed" || value === "rdf:RDF";
}
const DomUtils = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  get DocumentPosition() {
    return DocumentPosition;
  },
  append: append$1,
  appendChild,
  compareDocumentPosition,
  existsOne,
  filter: filter$2,
  find: find$2,
  findAll,
  findOne,
  findOneChild,
  getAttributeValue,
  getChildren,
  getElementById,
  getElements,
  getElementsByClassName,
  getElementsByTagName,
  getElementsByTagType,
  getFeed,
  getInnerHTML,
  getName,
  getOuterHTML,
  getParent,
  getSiblings,
  getText,
  hasAttrib,
  hasChildren,
  innerText,
  isCDATA: isCDATA$1,
  isComment: isComment$1,
  isDocument: isDocument$1,
  isTag: isTag$1,
  isText: isText$1,
  nextElementSibling,
  prepend: prepend$1,
  prependChild,
  prevElementSibling,
  removeElement,
  removeSubsets,
  replaceElement,
  testElement,
  textContent,
  uniqueSort
}, Symbol.toStringTag, { value: "Module" }));
function getDefaultExportFromCjs(x) {
  return x && x.__esModule && Object.prototype.hasOwnProperty.call(x, "default") ? x["default"] : x;
}
var boolbase$1;
var hasRequiredBoolbase;
function requireBoolbase() {
  if (hasRequiredBoolbase) return boolbase$1;
  hasRequiredBoolbase = 1;
  boolbase$1 = {
    trueFunc: function trueFunc() {
      return true;
    },
    falseFunc: function falseFunc() {
      return false;
    }
  };
  return boolbase$1;
}
var boolbaseExports = requireBoolbase();
const boolbase = /* @__PURE__ */ getDefaultExportFromCjs(boolbaseExports);
const procedure = /* @__PURE__ */ new Map([
  [SelectorType.Universal, 50],
  [SelectorType.Tag, 30],
  [SelectorType.Attribute, 1],
  [SelectorType.Pseudo, 0]
]);
function isTraversal(token) {
  return !procedure.has(token.type);
}
const attributes$n = /* @__PURE__ */ new Map([
  [AttributeAction.Exists, 10],
  [AttributeAction.Equals, 8],
  [AttributeAction.Not, 7],
  [AttributeAction.Start, 6],
  [AttributeAction.End, 6],
  [AttributeAction.Any, 5]
]);
function sortByProcedure(arr) {
  const procs = arr.map(getProcedure);
  for (let i = 1; i < arr.length; i++) {
    const procNew = procs[i];
    if (procNew < 0)
      continue;
    for (let j = i - 1; j >= 0 && procNew < procs[j]; j--) {
      const token = arr[j + 1];
      arr[j + 1] = arr[j];
      arr[j] = token;
      procs[j + 1] = procs[j];
      procs[j] = procNew;
    }
  }
}
function getProcedure(token) {
  var _a2, _b;
  let proc = (_a2 = procedure.get(token.type)) !== null && _a2 !== void 0 ? _a2 : -1;
  if (token.type === SelectorType.Attribute) {
    proc = (_b = attributes$n.get(token.action)) !== null && _b !== void 0 ? _b : 4;
    if (token.action === AttributeAction.Equals && token.name === "id") {
      proc = 9;
    }
    if (token.ignoreCase) {
      proc >>= 1;
    }
  } else if (token.type === SelectorType.Pseudo) {
    if (!token.data) {
      proc = 3;
    } else if (token.name === "has" || token.name === "contains") {
      proc = 0;
    } else if (Array.isArray(token.data)) {
      proc = Math.min(...token.data.map((d) => Math.min(...d.map(getProcedure))));
      if (proc < 0) {
        proc = 0;
      }
    } else {
      proc = 2;
    }
  }
  return proc;
}
const reChars = /[-[\]{}()*+?.,\\^$|#\s]/g;
function escapeRegex(value) {
  return value.replace(reChars, "\\$&");
}
const caseInsensitiveAttributes = /* @__PURE__ */ new Set([
  "accept",
  "accept-charset",
  "align",
  "alink",
  "axis",
  "bgcolor",
  "charset",
  "checked",
  "clear",
  "codetype",
  "color",
  "compact",
  "declare",
  "defer",
  "dir",
  "direction",
  "disabled",
  "enctype",
  "face",
  "frame",
  "hreflang",
  "http-equiv",
  "lang",
  "language",
  "link",
  "media",
  "method",
  "multiple",
  "nohref",
  "noresize",
  "noshade",
  "nowrap",
  "readonly",
  "rel",
  "rev",
  "rules",
  "scope",
  "scrolling",
  "selected",
  "shape",
  "target",
  "text",
  "type",
  "valign",
  "valuetype",
  "vlink"
]);
function shouldIgnoreCase(selector, options2) {
  return typeof selector.ignoreCase === "boolean" ? selector.ignoreCase : selector.ignoreCase === "quirks" ? !!options2.quirksMode : !options2.xmlMode && caseInsensitiveAttributes.has(selector.name);
}
const attributeRules = {
  equals(next2, data2, options2) {
    const { adapter: adapter2 } = options2;
    const { name } = data2;
    let { value } = data2;
    if (shouldIgnoreCase(data2, options2)) {
      value = value.toLowerCase();
      return (elem) => {
        const attr2 = adapter2.getAttributeValue(elem, name);
        return attr2 != null && attr2.length === value.length && attr2.toLowerCase() === value && next2(elem);
      };
    }
    return (elem) => adapter2.getAttributeValue(elem, name) === value && next2(elem);
  },
  hyphen(next2, data2, options2) {
    const { adapter: adapter2 } = options2;
    const { name } = data2;
    let { value } = data2;
    const len = value.length;
    if (shouldIgnoreCase(data2, options2)) {
      value = value.toLowerCase();
      return function hyphenIC(elem) {
        const attr2 = adapter2.getAttributeValue(elem, name);
        return attr2 != null && (attr2.length === len || attr2.charAt(len) === "-") && attr2.substr(0, len).toLowerCase() === value && next2(elem);
      };
    }
    return function hyphen(elem) {
      const attr2 = adapter2.getAttributeValue(elem, name);
      return attr2 != null && (attr2.length === len || attr2.charAt(len) === "-") && attr2.substr(0, len) === value && next2(elem);
    };
  },
  element(next2, data2, options2) {
    const { adapter: adapter2 } = options2;
    const { name, value } = data2;
    if (/\s/.test(value)) {
      return boolbase.falseFunc;
    }
    const regex = new RegExp(`(?:^|\\s)${escapeRegex(value)}(?:$|\\s)`, shouldIgnoreCase(data2, options2) ? "i" : "");
    return function element(elem) {
      const attr2 = adapter2.getAttributeValue(elem, name);
      return attr2 != null && attr2.length >= value.length && regex.test(attr2) && next2(elem);
    };
  },
  exists(next2, { name }, { adapter: adapter2 }) {
    return (elem) => adapter2.hasAttrib(elem, name) && next2(elem);
  },
  start(next2, data2, options2) {
    const { adapter: adapter2 } = options2;
    const { name } = data2;
    let { value } = data2;
    const len = value.length;
    if (len === 0) {
      return boolbase.falseFunc;
    }
    if (shouldIgnoreCase(data2, options2)) {
      value = value.toLowerCase();
      return (elem) => {
        const attr2 = adapter2.getAttributeValue(elem, name);
        return attr2 != null && attr2.length >= len && attr2.substr(0, len).toLowerCase() === value && next2(elem);
      };
    }
    return (elem) => {
      var _a2;
      return !!((_a2 = adapter2.getAttributeValue(elem, name)) === null || _a2 === void 0 ? void 0 : _a2.startsWith(value)) && next2(elem);
    };
  },
  end(next2, data2, options2) {
    const { adapter: adapter2 } = options2;
    const { name } = data2;
    let { value } = data2;
    const len = -value.length;
    if (len === 0) {
      return boolbase.falseFunc;
    }
    if (shouldIgnoreCase(data2, options2)) {
      value = value.toLowerCase();
      return (elem) => {
        var _a2;
        return ((_a2 = adapter2.getAttributeValue(elem, name)) === null || _a2 === void 0 ? void 0 : _a2.substr(len).toLowerCase()) === value && next2(elem);
      };
    }
    return (elem) => {
      var _a2;
      return !!((_a2 = adapter2.getAttributeValue(elem, name)) === null || _a2 === void 0 ? void 0 : _a2.endsWith(value)) && next2(elem);
    };
  },
  any(next2, data2, options2) {
    const { adapter: adapter2 } = options2;
    const { name, value } = data2;
    if (value === "") {
      return boolbase.falseFunc;
    }
    if (shouldIgnoreCase(data2, options2)) {
      const regex = new RegExp(escapeRegex(value), "i");
      return function anyIC(elem) {
        const attr2 = adapter2.getAttributeValue(elem, name);
        return attr2 != null && attr2.length >= value.length && regex.test(attr2) && next2(elem);
      };
    }
    return (elem) => {
      var _a2;
      return !!((_a2 = adapter2.getAttributeValue(elem, name)) === null || _a2 === void 0 ? void 0 : _a2.includes(value)) && next2(elem);
    };
  },
  not(next2, data2, options2) {
    const { adapter: adapter2 } = options2;
    const { name } = data2;
    let { value } = data2;
    if (value === "") {
      return (elem) => !!adapter2.getAttributeValue(elem, name) && next2(elem);
    } else if (shouldIgnoreCase(data2, options2)) {
      value = value.toLowerCase();
      return (elem) => {
        const attr2 = adapter2.getAttributeValue(elem, name);
        return (attr2 == null || attr2.length !== value.length || attr2.toLowerCase() !== value) && next2(elem);
      };
    }
    return (elem) => adapter2.getAttributeValue(elem, name) !== value && next2(elem);
  }
};
const whitespace = /* @__PURE__ */ new Set([9, 10, 12, 13, 32]);
const ZERO = "0".charCodeAt(0);
const NINE = "9".charCodeAt(0);
function parse$3(formula) {
  formula = formula.trim().toLowerCase();
  if (formula === "even") {
    return [2, 0];
  } else if (formula === "odd") {
    return [2, 1];
  }
  let idx = 0;
  let a = 0;
  let sign = readSign();
  let number = readNumber();
  if (idx < formula.length && formula.charAt(idx) === "n") {
    idx++;
    a = sign * (number !== null && number !== void 0 ? number : 1);
    skipWhitespace();
    if (idx < formula.length) {
      sign = readSign();
      skipWhitespace();
      number = readNumber();
    } else {
      sign = number = 0;
    }
  }
  if (number === null || idx < formula.length) {
    throw new Error(`n-th rule couldn't be parsed ('${formula}')`);
  }
  return [a, sign * number];
  function readSign() {
    if (formula.charAt(idx) === "-") {
      idx++;
      return -1;
    }
    if (formula.charAt(idx) === "+") {
      idx++;
    }
    return 1;
  }
  function readNumber() {
    const start = idx;
    let value = 0;
    while (idx < formula.length && formula.charCodeAt(idx) >= ZERO && formula.charCodeAt(idx) <= NINE) {
      value = value * 10 + (formula.charCodeAt(idx) - ZERO);
      idx++;
    }
    return idx === start ? null : value;
  }
  function skipWhitespace() {
    while (idx < formula.length && whitespace.has(formula.charCodeAt(idx))) {
      idx++;
    }
  }
}
function compile(parsed) {
  const a = parsed[0];
  const b = parsed[1] - 1;
  if (b < 0 && a <= 0)
    return boolbase.falseFunc;
  if (a === -1)
    return (index2) => index2 <= b;
  if (a === 0)
    return (index2) => index2 === b;
  if (a === 1)
    return b < 0 ? boolbase.trueFunc : (index2) => index2 >= b;
  const absA = Math.abs(a);
  const bMod = (b % absA + absA) % absA;
  return a > 1 ? (index2) => index2 >= b && index2 % absA === bMod : (index2) => index2 <= b && index2 % absA === bMod;
}
function nthCheck(formula) {
  return compile(parse$3(formula));
}
function getChildFunc(next2, adapter2) {
  return (elem) => {
    const parent2 = adapter2.getParent(elem);
    return parent2 != null && adapter2.isTag(parent2) && next2(elem);
  };
}
const filters = {
  contains(next2, text2, { adapter: adapter2 }) {
    return function contains2(elem) {
      return next2(elem) && adapter2.getText(elem).includes(text2);
    };
  },
  icontains(next2, text2, { adapter: adapter2 }) {
    const itext = text2.toLowerCase();
    return function icontains(elem) {
      return next2(elem) && adapter2.getText(elem).toLowerCase().includes(itext);
    };
  },
  // Location specific methods
  "nth-child"(next2, rule, { adapter: adapter2, equals }) {
    const func = nthCheck(rule);
    if (func === boolbase.falseFunc)
      return boolbase.falseFunc;
    if (func === boolbase.trueFunc)
      return getChildFunc(next2, adapter2);
    return function nthChild(elem) {
      const siblings2 = adapter2.getSiblings(elem);
      let pos = 0;
      for (let i = 0; i < siblings2.length; i++) {
        if (equals(elem, siblings2[i]))
          break;
        if (adapter2.isTag(siblings2[i])) {
          pos++;
        }
      }
      return func(pos) && next2(elem);
    };
  },
  "nth-last-child"(next2, rule, { adapter: adapter2, equals }) {
    const func = nthCheck(rule);
    if (func === boolbase.falseFunc)
      return boolbase.falseFunc;
    if (func === boolbase.trueFunc)
      return getChildFunc(next2, adapter2);
    return function nthLastChild(elem) {
      const siblings2 = adapter2.getSiblings(elem);
      let pos = 0;
      for (let i = siblings2.length - 1; i >= 0; i--) {
        if (equals(elem, siblings2[i]))
          break;
        if (adapter2.isTag(siblings2[i])) {
          pos++;
        }
      }
      return func(pos) && next2(elem);
    };
  },
  "nth-of-type"(next2, rule, { adapter: adapter2, equals }) {
    const func = nthCheck(rule);
    if (func === boolbase.falseFunc)
      return boolbase.falseFunc;
    if (func === boolbase.trueFunc)
      return getChildFunc(next2, adapter2);
    return function nthOfType(elem) {
      const siblings2 = adapter2.getSiblings(elem);
      let pos = 0;
      for (let i = 0; i < siblings2.length; i++) {
        const currentSibling = siblings2[i];
        if (equals(elem, currentSibling))
          break;
        if (adapter2.isTag(currentSibling) && adapter2.getName(currentSibling) === adapter2.getName(elem)) {
          pos++;
        }
      }
      return func(pos) && next2(elem);
    };
  },
  "nth-last-of-type"(next2, rule, { adapter: adapter2, equals }) {
    const func = nthCheck(rule);
    if (func === boolbase.falseFunc)
      return boolbase.falseFunc;
    if (func === boolbase.trueFunc)
      return getChildFunc(next2, adapter2);
    return function nthLastOfType(elem) {
      const siblings2 = adapter2.getSiblings(elem);
      let pos = 0;
      for (let i = siblings2.length - 1; i >= 0; i--) {
        const currentSibling = siblings2[i];
        if (equals(elem, currentSibling))
          break;
        if (adapter2.isTag(currentSibling) && adapter2.getName(currentSibling) === adapter2.getName(elem)) {
          pos++;
        }
      }
      return func(pos) && next2(elem);
    };
  },
  // TODO determine the actual root element
  root(next2, _rule, { adapter: adapter2 }) {
    return (elem) => {
      const parent2 = adapter2.getParent(elem);
      return (parent2 == null || !adapter2.isTag(parent2)) && next2(elem);
    };
  },
  scope(next2, rule, options2, context) {
    const { equals } = options2;
    if (!context || context.length === 0) {
      return filters["root"](next2, rule, options2);
    }
    if (context.length === 1) {
      return (elem) => equals(context[0], elem) && next2(elem);
    }
    return (elem) => context.includes(elem) && next2(elem);
  },
  hover: dynamicStatePseudo("isHovered"),
  visited: dynamicStatePseudo("isVisited"),
  active: dynamicStatePseudo("isActive")
};
function dynamicStatePseudo(name) {
  return function dynamicPseudo(next2, _rule, { adapter: adapter2 }) {
    const func = adapter2[name];
    if (typeof func !== "function") {
      return boolbase.falseFunc;
    }
    return function active(elem) {
      return func(elem) && next2(elem);
    };
  };
}
const pseudos = {
  empty(elem, { adapter: adapter2 }) {
    return !adapter2.getChildren(elem).some((elem2) => (
      // FIXME: `getText` call is potentially expensive.
      adapter2.isTag(elem2) || adapter2.getText(elem2) !== ""
    ));
  },
  "first-child"(elem, { adapter: adapter2, equals }) {
    if (adapter2.prevElementSibling) {
      return adapter2.prevElementSibling(elem) == null;
    }
    const firstChild = adapter2.getSiblings(elem).find((elem2) => adapter2.isTag(elem2));
    return firstChild != null && equals(elem, firstChild);
  },
  "last-child"(elem, { adapter: adapter2, equals }) {
    const siblings2 = adapter2.getSiblings(elem);
    for (let i = siblings2.length - 1; i >= 0; i--) {
      if (equals(elem, siblings2[i]))
        return true;
      if (adapter2.isTag(siblings2[i]))
        break;
    }
    return false;
  },
  "first-of-type"(elem, { adapter: adapter2, equals }) {
    const siblings2 = adapter2.getSiblings(elem);
    const elemName = adapter2.getName(elem);
    for (let i = 0; i < siblings2.length; i++) {
      const currentSibling = siblings2[i];
      if (equals(elem, currentSibling))
        return true;
      if (adapter2.isTag(currentSibling) && adapter2.getName(currentSibling) === elemName) {
        break;
      }
    }
    return false;
  },
  "last-of-type"(elem, { adapter: adapter2, equals }) {
    const siblings2 = adapter2.getSiblings(elem);
    const elemName = adapter2.getName(elem);
    for (let i = siblings2.length - 1; i >= 0; i--) {
      const currentSibling = siblings2[i];
      if (equals(elem, currentSibling))
        return true;
      if (adapter2.isTag(currentSibling) && adapter2.getName(currentSibling) === elemName) {
        break;
      }
    }
    return false;
  },
  "only-of-type"(elem, { adapter: adapter2, equals }) {
    const elemName = adapter2.getName(elem);
    return adapter2.getSiblings(elem).every((sibling) => equals(elem, sibling) || !adapter2.isTag(sibling) || adapter2.getName(sibling) !== elemName);
  },
  "only-child"(elem, { adapter: adapter2, equals }) {
    return adapter2.getSiblings(elem).every((sibling) => equals(elem, sibling) || !adapter2.isTag(sibling));
  }
};
function verifyPseudoArgs(func, name, subselect, argIndex) {
  if (subselect === null) {
    if (func.length > argIndex) {
      throw new Error(`Pseudo-class :${name} requires an argument`);
    }
  } else if (func.length === argIndex) {
    throw new Error(`Pseudo-class :${name} doesn't have any arguments`);
  }
}
const aliases = {
  // Links
  "any-link": ":is(a, area, link)[href]",
  link: ":any-link:not(:visited)",
  // Forms
  // https://html.spec.whatwg.org/multipage/scripting.html#disabled-elements
  disabled: `:is(
        :is(button, input, select, textarea, optgroup, option)[disabled],
        optgroup[disabled] > option,
        fieldset[disabled]:not(fieldset[disabled] legend:first-of-type *)
    )`,
  enabled: ":not(:disabled)",
  checked: ":is(:is(input[type=radio], input[type=checkbox])[checked], option:selected)",
  required: ":is(input, select, textarea)[required]",
  optional: ":is(input, select, textarea):not([required])",
  // JQuery extensions
  // https://html.spec.whatwg.org/multipage/form-elements.html#concept-option-selectedness
  selected: "option:is([selected], select:not([multiple]):not(:has(> option[selected])) > :first-of-type)",
  checkbox: "[type=checkbox]",
  file: "[type=file]",
  password: "[type=password]",
  radio: "[type=radio]",
  reset: "[type=reset]",
  image: "[type=image]",
  submit: "[type=submit]",
  parent: ":not(:empty)",
  header: ":is(h1, h2, h3, h4, h5, h6)",
  button: ":is(button, input[type=button])",
  input: ":is(input, textarea, select, button)",
  text: "input:is(:not([type!='']), [type=text])"
};
const PLACEHOLDER_ELEMENT = {};
function ensureIsTag(next2, adapter2) {
  if (next2 === boolbase.falseFunc)
    return boolbase.falseFunc;
  return (elem) => adapter2.isTag(elem) && next2(elem);
}
function getNextSiblings(elem, adapter2) {
  const siblings2 = adapter2.getSiblings(elem);
  if (siblings2.length <= 1)
    return [];
  const elemIndex = siblings2.indexOf(elem);
  if (elemIndex < 0 || elemIndex === siblings2.length - 1)
    return [];
  return siblings2.slice(elemIndex + 1).filter(adapter2.isTag);
}
function copyOptions(options2) {
  return {
    xmlMode: !!options2.xmlMode,
    lowerCaseAttributeNames: !!options2.lowerCaseAttributeNames,
    lowerCaseTags: !!options2.lowerCaseTags,
    quirksMode: !!options2.quirksMode,
    cacheResults: !!options2.cacheResults,
    pseudos: options2.pseudos,
    adapter: options2.adapter,
    equals: options2.equals
  };
}
const is$2 = (next2, token, options2, context, compileToken2) => {
  const func = compileToken2(token, copyOptions(options2), context);
  return func === boolbase.trueFunc ? next2 : func === boolbase.falseFunc ? boolbase.falseFunc : (elem) => func(elem) && next2(elem);
};
const subselects = {
  is: is$2,
  /**
   * `:matches` and `:where` are aliases for `:is`.
   */
  matches: is$2,
  where: is$2,
  not(next2, token, options2, context, compileToken2) {
    const func = compileToken2(token, copyOptions(options2), context);
    return func === boolbase.falseFunc ? next2 : func === boolbase.trueFunc ? boolbase.falseFunc : (elem) => !func(elem) && next2(elem);
  },
  has(next2, subselect, options2, _context, compileToken2) {
    const { adapter: adapter2 } = options2;
    const opts = copyOptions(options2);
    opts.relativeSelector = true;
    const context = subselect.some((s) => s.some(isTraversal)) ? (
      // Used as a placeholder. Will be replaced with the actual element.
      [PLACEHOLDER_ELEMENT]
    ) : void 0;
    const compiled = compileToken2(subselect, opts, context);
    if (compiled === boolbase.falseFunc)
      return boolbase.falseFunc;
    const hasElement = ensureIsTag(compiled, adapter2);
    if (context && compiled !== boolbase.trueFunc) {
      const { shouldTestNextSiblings = false } = compiled;
      return (elem) => {
        if (!next2(elem))
          return false;
        context[0] = elem;
        const childs = adapter2.getChildren(elem);
        const nextElements = shouldTestNextSiblings ? [...childs, ...getNextSiblings(elem, adapter2)] : childs;
        return adapter2.existsOne(hasElement, nextElements);
      };
    }
    return (elem) => next2(elem) && adapter2.existsOne(hasElement, adapter2.getChildren(elem));
  }
};
function compilePseudoSelector(next2, selector, options2, context, compileToken2) {
  var _a2;
  const { name, data: data2 } = selector;
  if (Array.isArray(data2)) {
    if (!(name in subselects)) {
      throw new Error(`Unknown pseudo-class :${name}(${data2})`);
    }
    return subselects[name](next2, data2, options2, context, compileToken2);
  }
  const userPseudo = (_a2 = options2.pseudos) === null || _a2 === void 0 ? void 0 : _a2[name];
  const stringPseudo = typeof userPseudo === "string" ? userPseudo : aliases[name];
  if (typeof stringPseudo === "string") {
    if (data2 != null) {
      throw new Error(`Pseudo ${name} doesn't have any arguments`);
    }
    const alias = parse$4(stringPseudo);
    return subselects["is"](next2, alias, options2, context, compileToken2);
  }
  if (typeof userPseudo === "function") {
    verifyPseudoArgs(userPseudo, name, data2, 1);
    return (elem) => userPseudo(elem, data2) && next2(elem);
  }
  if (name in filters) {
    return filters[name](next2, data2, options2, context);
  }
  if (name in pseudos) {
    const pseudo = pseudos[name];
    verifyPseudoArgs(pseudo, name, data2, 2);
    return (elem) => pseudo(elem, options2, data2) && next2(elem);
  }
  throw new Error(`Unknown pseudo-class :${name}`);
}
function getElementParent(node, adapter2) {
  const parent2 = adapter2.getParent(node);
  if (parent2 && adapter2.isTag(parent2)) {
    return parent2;
  }
  return null;
}
function compileGeneralSelector(next2, selector, options2, context, compileToken2) {
  const { adapter: adapter2, equals } = options2;
  switch (selector.type) {
    case SelectorType.PseudoElement: {
      throw new Error("Pseudo-elements are not supported by css-select");
    }
    case SelectorType.ColumnCombinator: {
      throw new Error("Column combinators are not yet supported by css-select");
    }
    case SelectorType.Attribute: {
      if (selector.namespace != null) {
        throw new Error("Namespaced attributes are not yet supported by css-select");
      }
      if (!options2.xmlMode || options2.lowerCaseAttributeNames) {
        selector.name = selector.name.toLowerCase();
      }
      return attributeRules[selector.action](next2, selector, options2);
    }
    case SelectorType.Pseudo: {
      return compilePseudoSelector(next2, selector, options2, context, compileToken2);
    }
    // Tags
    case SelectorType.Tag: {
      if (selector.namespace != null) {
        throw new Error("Namespaced tag names are not yet supported by css-select");
      }
      let { name } = selector;
      if (!options2.xmlMode || options2.lowerCaseTags) {
        name = name.toLowerCase();
      }
      return function tag(elem) {
        return adapter2.getName(elem) === name && next2(elem);
      };
    }
    // Traversal
    case SelectorType.Descendant: {
      if (options2.cacheResults === false || typeof WeakSet === "undefined") {
        return function descendant(elem) {
          let current = elem;
          while (current = getElementParent(current, adapter2)) {
            if (next2(current)) {
              return true;
            }
          }
          return false;
        };
      }
      const isFalseCache = /* @__PURE__ */ new WeakSet();
      return function cachedDescendant(elem) {
        let current = elem;
        while (current = getElementParent(current, adapter2)) {
          if (!isFalseCache.has(current)) {
            if (adapter2.isTag(current) && next2(current)) {
              return true;
            }
            isFalseCache.add(current);
          }
        }
        return false;
      };
    }
    case "_flexibleDescendant": {
      return function flexibleDescendant(elem) {
        let current = elem;
        do {
          if (next2(current))
            return true;
        } while (current = getElementParent(current, adapter2));
        return false;
      };
    }
    case SelectorType.Parent: {
      return function parent2(elem) {
        return adapter2.getChildren(elem).some((elem2) => adapter2.isTag(elem2) && next2(elem2));
      };
    }
    case SelectorType.Child: {
      return function child(elem) {
        const parent2 = adapter2.getParent(elem);
        return parent2 != null && adapter2.isTag(parent2) && next2(parent2);
      };
    }
    case SelectorType.Sibling: {
      return function sibling(elem) {
        const siblings2 = adapter2.getSiblings(elem);
        for (let i = 0; i < siblings2.length; i++) {
          const currentSibling = siblings2[i];
          if (equals(elem, currentSibling))
            break;
          if (adapter2.isTag(currentSibling) && next2(currentSibling)) {
            return true;
          }
        }
        return false;
      };
    }
    case SelectorType.Adjacent: {
      if (adapter2.prevElementSibling) {
        return function adjacent(elem) {
          const previous = adapter2.prevElementSibling(elem);
          return previous != null && next2(previous);
        };
      }
      return function adjacent(elem) {
        const siblings2 = adapter2.getSiblings(elem);
        let lastElement;
        for (let i = 0; i < siblings2.length; i++) {
          const currentSibling = siblings2[i];
          if (equals(elem, currentSibling))
            break;
          if (adapter2.isTag(currentSibling)) {
            lastElement = currentSibling;
          }
        }
        return !!lastElement && next2(lastElement);
      };
    }
    case SelectorType.Universal: {
      if (selector.namespace != null && selector.namespace !== "*") {
        throw new Error("Namespaced universal selectors are not yet supported by css-select");
      }
      return next2;
    }
  }
}
function includesScopePseudo(t) {
  return t.type === SelectorType.Pseudo && (t.name === "scope" || Array.isArray(t.data) && t.data.some((data2) => data2.some(includesScopePseudo)));
}
const DESCENDANT_TOKEN = { type: SelectorType.Descendant };
const FLEXIBLE_DESCENDANT_TOKEN = {
  type: "_flexibleDescendant"
};
const SCOPE_TOKEN = {
  type: SelectorType.Pseudo,
  name: "scope",
  data: null
};
function absolutize(token, { adapter: adapter2 }, context) {
  const hasContext = !!(context === null || context === void 0 ? void 0 : context.every((e) => {
    const parent2 = adapter2.isTag(e) && adapter2.getParent(e);
    return e === PLACEHOLDER_ELEMENT || parent2 && adapter2.isTag(parent2);
  }));
  for (const t of token) {
    if (t.length > 0 && isTraversal(t[0]) && t[0].type !== SelectorType.Descendant) ;
    else if (hasContext && !t.some(includesScopePseudo)) {
      t.unshift(DESCENDANT_TOKEN);
    } else {
      continue;
    }
    t.unshift(SCOPE_TOKEN);
  }
}
function compileToken(token, options2, context) {
  var _a2;
  token.forEach(sortByProcedure);
  context = (_a2 = options2.context) !== null && _a2 !== void 0 ? _a2 : context;
  const isArrayContext = Array.isArray(context);
  const finalContext = context && (Array.isArray(context) ? context : [context]);
  if (options2.relativeSelector !== false) {
    absolutize(token, options2, finalContext);
  } else if (token.some((t) => t.length > 0 && isTraversal(t[0]))) {
    throw new Error("Relative selectors are not allowed when the `relativeSelector` option is disabled");
  }
  let shouldTestNextSiblings = false;
  const query = token.map((rules) => {
    if (rules.length >= 2) {
      const [first2, second] = rules;
      if (first2.type !== SelectorType.Pseudo || first2.name !== "scope") ;
      else if (isArrayContext && second.type === SelectorType.Descendant) {
        rules[1] = FLEXIBLE_DESCENDANT_TOKEN;
      } else if (second.type === SelectorType.Adjacent || second.type === SelectorType.Sibling) {
        shouldTestNextSiblings = true;
      }
    }
    return compileRules(rules, options2, finalContext);
  }).reduce(reduceRules, boolbase.falseFunc);
  query.shouldTestNextSiblings = shouldTestNextSiblings;
  return query;
}
function compileRules(rules, options2, context) {
  var _a2;
  return rules.reduce((previous, rule) => previous === boolbase.falseFunc ? boolbase.falseFunc : compileGeneralSelector(previous, rule, options2, context, compileToken), (_a2 = options2.rootFunc) !== null && _a2 !== void 0 ? _a2 : boolbase.trueFunc);
}
function reduceRules(a, b) {
  if (b === boolbase.falseFunc || a === boolbase.trueFunc) {
    return a;
  }
  if (a === boolbase.falseFunc || b === boolbase.trueFunc) {
    return b;
  }
  return function combine(elem) {
    return a(elem) || b(elem);
  };
}
const defaultEquals = (a, b) => a === b;
const defaultOptions = {
  adapter: DomUtils,
  equals: defaultEquals
};
function convertOptionFormats(options2) {
  var _a2, _b, _c, _d;
  const opts = options2 !== null && options2 !== void 0 ? options2 : defaultOptions;
  (_a2 = opts.adapter) !== null && _a2 !== void 0 ? _a2 : opts.adapter = DomUtils;
  (_b = opts.equals) !== null && _b !== void 0 ? _b : opts.equals = (_d = (_c = opts.adapter) === null || _c === void 0 ? void 0 : _c.equals) !== null && _d !== void 0 ? _d : defaultEquals;
  return opts;
}
function wrapCompile(func) {
  return function addAdapter(selector, options2, context) {
    const opts = convertOptionFormats(options2);
    return func(selector, opts, context);
  };
}
const _compileToken = wrapCompile(compileToken);
function prepareContext(elems, adapter2, shouldTestNextSiblings = false) {
  if (shouldTestNextSiblings) {
    elems = appendNextSiblings(elems, adapter2);
  }
  return Array.isArray(elems) ? adapter2.removeSubsets(elems) : adapter2.getChildren(elems);
}
function appendNextSiblings(elem, adapter2) {
  const elems = Array.isArray(elem) ? elem.slice(0) : [elem];
  const elemsLength = elems.length;
  for (let i = 0; i < elemsLength; i++) {
    const nextSiblings = getNextSiblings(elems[i], adapter2);
    elems.push(...nextSiblings);
  }
  return elems;
}
const filterNames = /* @__PURE__ */ new Set([
  "first",
  "last",
  "eq",
  "gt",
  "nth",
  "lt",
  "even",
  "odd"
]);
function isFilter(s) {
  if (s.type !== "pseudo")
    return false;
  if (filterNames.has(s.name))
    return true;
  if (s.name === "not" && Array.isArray(s.data)) {
    return s.data.some((s2) => s2.some(isFilter));
  }
  return false;
}
function getLimit(filter3, data2, partLimit) {
  const num = data2 != null ? parseInt(data2, 10) : NaN;
  switch (filter3) {
    case "first":
      return 1;
    case "nth":
    case "eq":
      return isFinite(num) ? num >= 0 ? num + 1 : Infinity : 0;
    case "lt":
      return isFinite(num) ? num >= 0 ? Math.min(num, partLimit) : Infinity : 0;
    case "gt":
      return isFinite(num) ? Infinity : 0;
    case "odd":
      return 2 * partLimit;
    case "even":
      return 2 * partLimit - 1;
    case "last":
    case "not":
      return Infinity;
  }
}
function getDocumentRoot(node) {
  while (node.parent)
    node = node.parent;
  return node;
}
function groupSelectors(selectors) {
  const filteredSelectors = [];
  const plainSelectors = [];
  for (const selector of selectors) {
    if (selector.some(isFilter)) {
      filteredSelectors.push(selector);
    } else {
      plainSelectors.push(selector);
    }
  }
  return [plainSelectors, filteredSelectors];
}
const UNIVERSAL_SELECTOR = {
  type: SelectorType.Universal,
  namespace: null
};
const SCOPE_PSEUDO = {
  type: SelectorType.Pseudo,
  name: "scope",
  data: null
};
function is$1(element, selector, options2 = {}) {
  return some([element], selector, options2);
}
function some(elements, selector, options2 = {}) {
  if (typeof selector === "function")
    return elements.some(selector);
  const [plain, filtered] = groupSelectors(parse$4(selector));
  return plain.length > 0 && elements.some(_compileToken(plain, options2)) || filtered.some((sel) => filterBySelector(sel, elements, options2).length > 0);
}
function filterByPosition(filter3, elems, data2, options2) {
  const num = typeof data2 === "string" ? parseInt(data2, 10) : NaN;
  switch (filter3) {
    case "first":
    case "lt":
      return elems;
    case "last":
      return elems.length > 0 ? [elems[elems.length - 1]] : elems;
    case "nth":
    case "eq":
      return isFinite(num) && Math.abs(num) < elems.length ? [num < 0 ? elems[elems.length + num] : elems[num]] : [];
    case "gt":
      return isFinite(num) ? elems.slice(num + 1) : [];
    case "even":
      return elems.filter((_, i) => i % 2 === 0);
    case "odd":
      return elems.filter((_, i) => i % 2 === 1);
    case "not": {
      const filtered = new Set(filterParsed(data2, elems, options2));
      return elems.filter((e) => !filtered.has(e));
    }
  }
}
function filter$1(selector, elements, options2 = {}) {
  return filterParsed(parse$4(selector), elements, options2);
}
function filterParsed(selector, elements, options2) {
  if (elements.length === 0)
    return [];
  const [plainSelectors, filteredSelectors] = groupSelectors(selector);
  let found;
  if (plainSelectors.length) {
    const filtered = filterElements(elements, plainSelectors, options2);
    if (filteredSelectors.length === 0) {
      return filtered;
    }
    if (filtered.length) {
      found = new Set(filtered);
    }
  }
  for (let i = 0; i < filteredSelectors.length && (found === null || found === void 0 ? void 0 : found.size) !== elements.length; i++) {
    const filteredSelector = filteredSelectors[i];
    const missing = found ? elements.filter((e) => isTag$1(e) && !found.has(e)) : elements;
    if (missing.length === 0)
      break;
    const filtered = filterBySelector(filteredSelector, elements, options2);
    if (filtered.length) {
      if (!found) {
        if (i === filteredSelectors.length - 1) {
          return filtered;
        }
        found = new Set(filtered);
      } else {
        filtered.forEach((el) => found.add(el));
      }
    }
  }
  return typeof found !== "undefined" ? found.size === elements.length ? elements : (
    // Filter elements to preserve order
    elements.filter((el) => found.has(el))
  ) : [];
}
function filterBySelector(selector, elements, options2) {
  var _a2;
  if (selector.some(isTraversal$1)) {
    const root2 = (_a2 = options2.root) !== null && _a2 !== void 0 ? _a2 : getDocumentRoot(elements[0]);
    const opts = { ...options2, context: elements, relativeSelector: false };
    selector.push(SCOPE_PSEUDO);
    return findFilterElements(root2, selector, opts, true, elements.length);
  }
  return findFilterElements(elements, selector, options2, false, elements.length);
}
function select(selector, root2, options2 = {}, limit = Infinity) {
  if (typeof selector === "function") {
    return find$1(root2, selector);
  }
  const [plain, filtered] = groupSelectors(parse$4(selector));
  const results = filtered.map((sel) => findFilterElements(root2, sel, options2, true, limit));
  if (plain.length) {
    results.push(findElements(root2, plain, options2, limit));
  }
  if (results.length === 0) {
    return [];
  }
  if (results.length === 1) {
    return results[0];
  }
  return uniqueSort(results.reduce((a, b) => [...a, ...b]));
}
function findFilterElements(root2, selector, options2, queryForSelector, totalLimit) {
  const filterIndex = selector.findIndex(isFilter);
  const sub = selector.slice(0, filterIndex);
  const filter3 = selector[filterIndex];
  const partLimit = selector.length - 1 === filterIndex ? totalLimit : Infinity;
  const limit = getLimit(filter3.name, filter3.data, partLimit);
  if (limit === 0)
    return [];
  const elemsNoLimit = sub.length === 0 && !Array.isArray(root2) ? getChildren(root2).filter(isTag$1) : sub.length === 0 ? (Array.isArray(root2) ? root2 : [root2]).filter(isTag$1) : queryForSelector || sub.some(isTraversal$1) ? findElements(root2, [sub], options2, limit) : filterElements(root2, [sub], options2);
  const elems = elemsNoLimit.slice(0, limit);
  let result = filterByPosition(filter3.name, elems, filter3.data, options2);
  if (result.length === 0 || selector.length === filterIndex + 1) {
    return result;
  }
  const remainingSelector = selector.slice(filterIndex + 1);
  const remainingHasTraversal = remainingSelector.some(isTraversal$1);
  if (remainingHasTraversal) {
    if (isTraversal$1(remainingSelector[0])) {
      const { type } = remainingSelector[0];
      if (type === SelectorType.Sibling || type === SelectorType.Adjacent) {
        result = prepareContext(result, DomUtils, true);
      }
      remainingSelector.unshift(UNIVERSAL_SELECTOR);
    }
    options2 = {
      ...options2,
      // Avoid absolutizing the selector
      relativeSelector: false,
      /*
       * Add a custom root func, to make sure traversals don't match elements
       * that aren't a part of the considered tree.
       */
      rootFunc: (el) => result.includes(el)
    };
  } else if (options2.rootFunc && options2.rootFunc !== boolbaseExports.trueFunc) {
    options2 = { ...options2, rootFunc: boolbaseExports.trueFunc };
  }
  return remainingSelector.some(isFilter) ? findFilterElements(result, remainingSelector, options2, false, totalLimit) : remainingHasTraversal ? (
    // Query existing elements to resolve traversal.
    findElements(result, [remainingSelector], options2, totalLimit)
  ) : (
    // If we don't have any more traversals, simply filter elements.
    filterElements(result, [remainingSelector], options2)
  );
}
function findElements(root2, sel, options2, limit) {
  const query = _compileToken(sel, options2, root2);
  return find$1(root2, query, limit);
}
function find$1(root2, query, limit = Infinity) {
  const elems = prepareContext(root2, DomUtils, query.shouldTestNextSiblings);
  return find$2((node) => isTag$1(node) && query(node), elems, true, limit);
}
function filterElements(elements, sel, options2) {
  const els = (Array.isArray(elements) ? elements : [elements]).filter(isTag$1);
  if (els.length === 0)
    return els;
  const query = _compileToken(sel, options2);
  return query === boolbaseExports.trueFunc ? els : els.filter(query);
}
const reSiblingSelector = /^\s*[+~]/;
function find(selectorOrHaystack) {
  if (!selectorOrHaystack) {
    return this._make([]);
  }
  if (typeof selectorOrHaystack !== "string") {
    const haystack = isCheerio(selectorOrHaystack) ? selectorOrHaystack.toArray() : [selectorOrHaystack];
    const context = this.toArray();
    return this._make(haystack.filter((elem) => context.some((node) => contains(node, elem))));
  }
  return this._findBySelector(selectorOrHaystack, Number.POSITIVE_INFINITY);
}
function _findBySelector(selector, limit) {
  var _a2;
  const context = this.toArray();
  const elems = reSiblingSelector.test(selector) ? context : this.children().toArray();
  const options2 = {
    context,
    root: (_a2 = this._root) === null || _a2 === void 0 ? void 0 : _a2[0],
    // Pass options that are recognized by `cheerio-select`
    xmlMode: this.options.xmlMode,
    lowerCaseTags: this.options.lowerCaseTags,
    lowerCaseAttributeNames: this.options.lowerCaseAttributeNames,
    pseudos: this.options.pseudos,
    quirksMode: this.options.quirksMode
  };
  return this._make(select(selector, elems, options2, limit));
}
function _getMatcher(matchMap) {
  return function(fn, ...postFns) {
    return function(selector) {
      var _a2;
      let matched = matchMap(fn, this);
      if (selector) {
        matched = filterArray(matched, selector, this.options.xmlMode, (_a2 = this._root) === null || _a2 === void 0 ? void 0 : _a2[0]);
      }
      return this._make(
        // Post processing is only necessary if there is more than one element.
        this.length > 1 && matched.length > 1 ? postFns.reduce((elems, fn2) => fn2(elems), matched) : matched
      );
    };
  };
}
const _matcher = _getMatcher((fn, elems) => {
  let ret = [];
  for (let i = 0; i < elems.length; i++) {
    const value = fn(elems[i]);
    if (value.length > 0)
      ret = ret.concat(value);
  }
  return ret;
});
const _singleMatcher = _getMatcher((fn, elems) => {
  const ret = [];
  for (let i = 0; i < elems.length; i++) {
    const value = fn(elems[i]);
    if (value !== null) {
      ret.push(value);
    }
  }
  return ret;
});
function _matchUntil(nextElem, ...postFns) {
  let matches = null;
  const innerMatcher = _getMatcher((nextElem2, elems) => {
    const matched = [];
    domEach(elems, (elem) => {
      for (let next2; next2 = nextElem2(elem); elem = next2) {
        if (matches === null || matches === void 0 ? void 0 : matches(next2, matched.length))
          break;
        matched.push(next2);
      }
    });
    return matched;
  })(nextElem, ...postFns);
  return function(selector, filterSelector) {
    matches = typeof selector === "string" ? (elem) => is$1(elem, selector, this.options) : selector ? getFilterFn(selector) : null;
    const ret = innerMatcher.call(this, filterSelector);
    matches = null;
    return ret;
  };
}
function _removeDuplicates(elems) {
  return elems.length > 1 ? Array.from(new Set(elems)) : elems;
}
const parent = _singleMatcher(({ parent: parent2 }) => parent2 && !isDocument$2(parent2) ? parent2 : null, _removeDuplicates);
const parents = _matcher((elem) => {
  const matched = [];
  while (elem.parent && !isDocument$2(elem.parent)) {
    matched.push(elem.parent);
    elem = elem.parent;
  }
  return matched;
}, uniqueSort$1, (elems) => elems.reverse());
const parentsUntil = _matchUntil(({ parent: parent2 }) => parent2 && !isDocument$2(parent2) ? parent2 : null, uniqueSort$1, (elems) => elems.reverse());
function closest(selector) {
  var _a2;
  const set = [];
  if (!selector) {
    return this._make(set);
  }
  const selectOpts = {
    xmlMode: this.options.xmlMode,
    root: (_a2 = this._root) === null || _a2 === void 0 ? void 0 : _a2[0]
  };
  const selectFn = typeof selector === "string" ? (elem) => is$1(elem, selector, selectOpts) : getFilterFn(selector);
  domEach(this, (elem) => {
    if (elem && !isDocument$2(elem) && !isTag$2(elem)) {
      elem = elem.parent;
    }
    while (elem && isTag$2(elem)) {
      if (selectFn(elem, 0)) {
        if (!set.includes(elem)) {
          set.push(elem);
        }
        break;
      }
      elem = elem.parent;
    }
  });
  return this._make(set);
}
const next = _singleMatcher((elem) => nextElementSibling$1(elem));
const nextAll = _matcher((elem) => {
  const matched = [];
  while (elem.next) {
    elem = elem.next;
    if (isTag$2(elem))
      matched.push(elem);
  }
  return matched;
}, _removeDuplicates);
const nextUntil = _matchUntil((el) => nextElementSibling$1(el), _removeDuplicates);
const prev = _singleMatcher((elem) => prevElementSibling$1(elem));
const prevAll = _matcher((elem) => {
  const matched = [];
  while (elem.prev) {
    elem = elem.prev;
    if (isTag$2(elem))
      matched.push(elem);
  }
  return matched;
}, _removeDuplicates);
const prevUntil = _matchUntil((el) => prevElementSibling$1(el), _removeDuplicates);
const siblings = _matcher((elem) => getSiblings$1(elem).filter((el) => isTag$2(el) && el !== elem), uniqueSort$1);
const children = _matcher((elem) => getChildren$1(elem).filter(isTag$2), _removeDuplicates);
function contents() {
  const elems = this.toArray().reduce((newElems, elem) => hasChildren$1(elem) ? newElems.concat(elem.children) : newElems, []);
  return this._make(elems);
}
function each(fn) {
  let i = 0;
  const len = this.length;
  while (i < len && fn.call(this[i], i, this[i]) !== false)
    ++i;
  return this;
}
function map(fn) {
  let elems = [];
  for (let i = 0; i < this.length; i++) {
    const el = this[i];
    const val2 = fn.call(el, i, el);
    if (val2 != null) {
      elems = elems.concat(val2);
    }
  }
  return this._make(elems);
}
function getFilterFn(match) {
  if (typeof match === "function") {
    return (el, i) => match.call(el, i, el);
  }
  if (isCheerio(match)) {
    return (el) => Array.prototype.includes.call(match, el);
  }
  return function(el) {
    return match === el;
  };
}
function filter2(match) {
  var _a2;
  return this._make(filterArray(this.toArray(), match, this.options.xmlMode, (_a2 = this._root) === null || _a2 === void 0 ? void 0 : _a2[0]));
}
function filterArray(nodes, match, xmlMode, root2) {
  return typeof match === "string" ? filter$1(match, nodes, { xmlMode, root: root2 }) : nodes.filter(getFilterFn(match));
}
function is(selector) {
  const nodes = this.toArray();
  return typeof selector === "string" ? some(nodes.filter(isTag$2), selector, this.options) : selector ? nodes.some(getFilterFn(selector)) : false;
}
function not(match) {
  let nodes = this.toArray();
  if (typeof match === "string") {
    const matches = new Set(filter$1(match, nodes, this.options));
    nodes = nodes.filter((el) => !matches.has(el));
  } else {
    const filterFn = getFilterFn(match);
    nodes = nodes.filter((el, i) => !filterFn(el, i));
  }
  return this._make(nodes);
}
function has(selectorOrHaystack) {
  return this.filter(typeof selectorOrHaystack === "string" ? (
    // Using the `:has` selector here short-circuits searches.
    `:has(${selectorOrHaystack})`
  ) : (_, el) => this._make(el).find(selectorOrHaystack).length > 0);
}
function first() {
  return this.length > 1 ? this._make(this[0]) : this;
}
function last() {
  return this.length > 0 ? this._make(this[this.length - 1]) : this;
}
function eq(i) {
  var _a2;
  i = +i;
  if (i === 0 && this.length <= 1)
    return this;
  if (i < 0)
    i = this.length + i;
  return this._make((_a2 = this[i]) !== null && _a2 !== void 0 ? _a2 : []);
}
function get(i) {
  if (i == null) {
    return this.toArray();
  }
  return this[i < 0 ? this.length + i : i];
}
function toArray() {
  return Array.prototype.slice.call(this);
}
function index$1(selectorOrNeedle) {
  let $haystack;
  let needle;
  if (selectorOrNeedle == null) {
    $haystack = this.parent().children();
    needle = this[0];
  } else if (typeof selectorOrNeedle === "string") {
    $haystack = this._make(selectorOrNeedle);
    needle = this[0];
  } else {
    $haystack = this;
    needle = isCheerio(selectorOrNeedle) ? selectorOrNeedle[0] : selectorOrNeedle;
  }
  return Array.prototype.indexOf.call($haystack, needle);
}
function slice(start, end2) {
  return this._make(Array.prototype.slice.call(this, start, end2));
}
function end() {
  var _a2;
  return (_a2 = this.prevObject) !== null && _a2 !== void 0 ? _a2 : this._make([]);
}
function add(other, context) {
  const selection = this._make(other, context);
  const contents2 = uniqueSort$1([...this.get(), ...selection.get()]);
  return this._make(contents2);
}
function addBack(selector) {
  return this.prevObject ? this.add(selector ? this.prevObject.filter(selector) : this.prevObject) : this;
}
const Traversing = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  _findBySelector,
  add,
  addBack,
  children,
  closest,
  contents,
  each,
  end,
  eq,
  filter: filter2,
  filterArray,
  find,
  first,
  get,
  has,
  index: index$1,
  is,
  last,
  map,
  next,
  nextAll,
  nextUntil,
  not,
  parent,
  parents,
  parentsUntil,
  prev,
  prevAll,
  prevUntil,
  siblings,
  slice,
  toArray
}, Symbol.toStringTag, { value: "Module" }));
function getParse(parser) {
  return function parse2(content, options2, isDocument2, context) {
    if (typeof Buffer !== "undefined" && Buffer.isBuffer(content)) {
      content = content.toString();
    }
    if (typeof content === "string") {
      return parser(content, options2, isDocument2, context);
    }
    const doc = content;
    if (!Array.isArray(doc) && isDocument$2(doc)) {
      return doc;
    }
    const root2 = new Document$1([]);
    update(doc, root2);
    return root2;
  };
}
function update(newChilds, parent2) {
  const arr = Array.isArray(newChilds) ? newChilds : [newChilds];
  if (parent2) {
    parent2.children = arr;
  } else {
    parent2 = null;
  }
  for (let i = 0; i < arr.length; i++) {
    const node = arr[i];
    if (node.parent && node.parent.children !== arr) {
      removeElement$1(node);
    }
    if (parent2) {
      node.prev = arr[i - 1] || null;
      node.next = arr[i + 1] || null;
    } else {
      node.prev = node.next = null;
    }
    node.parent = parent2;
  }
  return parent2;
}
function _makeDomArray(elem, clone2) {
  if (elem == null) {
    return [];
  }
  if (typeof elem === "string") {
    return this._parse(elem, this.options, false, null).children.slice(0);
  }
  if ("length" in elem) {
    if (elem.length === 1) {
      return this._makeDomArray(elem[0], clone2);
    }
    const result = [];
    for (let i = 0; i < elem.length; i++) {
      const el = elem[i];
      if (typeof el === "object") {
        if (el == null) {
          continue;
        }
        if (!("length" in el)) {
          result.push(clone2 ? cloneNode$1(el, true) : el);
          continue;
        }
      }
      result.push(...this._makeDomArray(el, clone2));
    }
    return result;
  }
  return [clone2 ? cloneNode$1(elem, true) : elem];
}
function _insert(concatenator) {
  return function(...elems) {
    const lastIdx = this.length - 1;
    return domEach(this, (el, i) => {
      if (!hasChildren$1(el))
        return;
      const domSrc = typeof elems[0] === "function" ? elems[0].call(el, i, this._render(el.children)) : elems;
      const dom = this._makeDomArray(domSrc, i < lastIdx);
      concatenator(dom, el.children, el);
    });
  };
}
function uniqueSplice(array, spliceIdx, spliceCount, newElems, parent2) {
  var _a2, _b;
  const spliceArgs = [
    spliceIdx,
    spliceCount,
    ...newElems
  ];
  const prev2 = spliceIdx === 0 ? null : array[spliceIdx - 1];
  const next2 = spliceIdx + spliceCount >= array.length ? null : array[spliceIdx + spliceCount];
  for (let idx = 0; idx < newElems.length; ++idx) {
    const node = newElems[idx];
    const oldParent = node.parent;
    if (oldParent) {
      const oldSiblings = oldParent.children;
      const prevIdx = oldSiblings.indexOf(node);
      if (prevIdx > -1) {
        oldParent.children.splice(prevIdx, 1);
        if (parent2 === oldParent && spliceIdx > prevIdx) {
          spliceArgs[0]--;
        }
      }
    }
    node.parent = parent2;
    if (node.prev) {
      node.prev.next = (_a2 = node.next) !== null && _a2 !== void 0 ? _a2 : null;
    }
    if (node.next) {
      node.next.prev = (_b = node.prev) !== null && _b !== void 0 ? _b : null;
    }
    node.prev = idx === 0 ? prev2 : newElems[idx - 1];
    node.next = idx === newElems.length - 1 ? next2 : newElems[idx + 1];
  }
  if (prev2) {
    prev2.next = newElems[0];
  }
  if (next2) {
    next2.prev = newElems[newElems.length - 1];
  }
  return array.splice(...spliceArgs);
}
function appendTo(target) {
  const appendTarget = isCheerio(target) ? target : this._make(target);
  appendTarget.append(this);
  return this;
}
function prependTo(target) {
  const prependTarget = isCheerio(target) ? target : this._make(target);
  prependTarget.prepend(this);
  return this;
}
const append2 = _insert((dom, children2, parent2) => {
  uniqueSplice(children2, children2.length, 0, dom, parent2);
});
const prepend = _insert((dom, children2, parent2) => {
  uniqueSplice(children2, 0, 0, dom, parent2);
});
function _wrap(insert) {
  return function(wrapper) {
    const lastIdx = this.length - 1;
    const lastParent = this.parents().last();
    for (let i = 0; i < this.length; i++) {
      const el = this[i];
      const wrap2 = typeof wrapper === "function" ? wrapper.call(el, i, el) : typeof wrapper === "string" && !isHtml(wrapper) ? lastParent.find(wrapper).clone() : wrapper;
      const [wrapperDom] = this._makeDomArray(wrap2, i < lastIdx);
      if (!wrapperDom || !hasChildren$1(wrapperDom))
        continue;
      let elInsertLocation = wrapperDom;
      let j = 0;
      while (j < elInsertLocation.children.length) {
        const child = elInsertLocation.children[j];
        if (isTag$2(child)) {
          elInsertLocation = child;
          j = 0;
        } else {
          j++;
        }
      }
      insert(el, elInsertLocation, [wrapperDom]);
    }
    return this;
  };
}
const wrap = _wrap((el, elInsertLocation, wrapperDom) => {
  const { parent: parent2 } = el;
  if (!parent2)
    return;
  const siblings2 = parent2.children;
  const index2 = siblings2.indexOf(el);
  update([el], elInsertLocation);
  uniqueSplice(siblings2, index2, 0, wrapperDom, parent2);
});
const wrapInner = _wrap((el, elInsertLocation, wrapperDom) => {
  if (!hasChildren$1(el))
    return;
  update(el.children, elInsertLocation);
  update(wrapperDom, el);
});
function unwrap(selector) {
  this.parent(selector).not("body").each((_, el) => {
    this._make(el).replaceWith(el.children);
  });
  return this;
}
function wrapAll(wrapper) {
  const el = this[0];
  if (el) {
    const wrap2 = this._make(typeof wrapper === "function" ? wrapper.call(el, 0, el) : wrapper).insertBefore(el);
    let elInsertLocation;
    for (let i = 0; i < wrap2.length; i++) {
      if (wrap2[i].type === "tag")
        elInsertLocation = wrap2[i];
    }
    let j = 0;
    while (elInsertLocation && j < elInsertLocation.children.length) {
      const child = elInsertLocation.children[j];
      if (child.type === "tag") {
        elInsertLocation = child;
        j = 0;
      } else {
        j++;
      }
    }
    if (elInsertLocation)
      this._make(elInsertLocation).append(this);
  }
  return this;
}
function after(...elems) {
  const lastIdx = this.length - 1;
  return domEach(this, (el, i) => {
    if (!hasChildren$1(el) || !el.parent) {
      return;
    }
    const siblings2 = el.parent.children;
    const index2 = siblings2.indexOf(el);
    if (index2 < 0)
      return;
    const domSrc = typeof elems[0] === "function" ? elems[0].call(el, i, this._render(el.children)) : elems;
    const dom = this._makeDomArray(domSrc, i < lastIdx);
    uniqueSplice(siblings2, index2 + 1, 0, dom, el.parent);
  });
}
function insertAfter(target) {
  if (typeof target === "string") {
    target = this._make(target);
  }
  this.remove();
  const clones = [];
  for (const el of this._makeDomArray(target)) {
    const clonedSelf = this.clone().toArray();
    const { parent: parent2 } = el;
    if (!parent2) {
      continue;
    }
    const siblings2 = parent2.children;
    const index2 = siblings2.indexOf(el);
    if (index2 < 0)
      continue;
    uniqueSplice(siblings2, index2 + 1, 0, clonedSelf, parent2);
    clones.push(...clonedSelf);
  }
  return this._make(clones);
}
function before(...elems) {
  const lastIdx = this.length - 1;
  return domEach(this, (el, i) => {
    if (!hasChildren$1(el) || !el.parent) {
      return;
    }
    const siblings2 = el.parent.children;
    const index2 = siblings2.indexOf(el);
    if (index2 < 0)
      return;
    const domSrc = typeof elems[0] === "function" ? elems[0].call(el, i, this._render(el.children)) : elems;
    const dom = this._makeDomArray(domSrc, i < lastIdx);
    uniqueSplice(siblings2, index2, 0, dom, el.parent);
  });
}
function insertBefore(target) {
  const targetArr = this._make(target);
  this.remove();
  const clones = [];
  domEach(targetArr, (el) => {
    const clonedSelf = this.clone().toArray();
    const { parent: parent2 } = el;
    if (!parent2) {
      return;
    }
    const siblings2 = parent2.children;
    const index2 = siblings2.indexOf(el);
    if (index2 < 0)
      return;
    uniqueSplice(siblings2, index2, 0, clonedSelf, parent2);
    clones.push(...clonedSelf);
  });
  return this._make(clones);
}
function remove(selector) {
  const elems = selector ? this.filter(selector) : this;
  domEach(elems, (el) => {
    removeElement$1(el);
    el.prev = el.next = el.parent = null;
  });
  return this;
}
function replaceWith(content) {
  return domEach(this, (el, i) => {
    const { parent: parent2 } = el;
    if (!parent2) {
      return;
    }
    const siblings2 = parent2.children;
    const cont = typeof content === "function" ? content.call(el, i, el) : content;
    const dom = this._makeDomArray(cont);
    update(dom, null);
    const index2 = siblings2.indexOf(el);
    uniqueSplice(siblings2, index2, 1, dom, parent2);
    if (!dom.includes(el)) {
      el.parent = el.prev = el.next = null;
    }
  });
}
function empty() {
  return domEach(this, (el) => {
    if (!hasChildren$1(el))
      return;
    for (const child of el.children) {
      child.next = child.prev = child.parent = null;
    }
    el.children.length = 0;
  });
}
function html(str) {
  if (str === void 0) {
    const el = this[0];
    if (!el || !hasChildren$1(el))
      return null;
    return this._render(el.children);
  }
  return domEach(this, (el) => {
    if (!hasChildren$1(el))
      return;
    for (const child of el.children) {
      child.next = child.prev = child.parent = null;
    }
    const content = isCheerio(str) ? str.toArray() : this._parse(`${str}`, this.options, false, el).children;
    update(content, el);
  });
}
function toString2() {
  return this._render(this);
}
function text(str) {
  if (str === void 0) {
    return text$1(this);
  }
  if (typeof str === "function") {
    return domEach(this, (el, i) => this._make(el).text(str.call(el, i, text$1([el]))));
  }
  return domEach(this, (el) => {
    if (!hasChildren$1(el))
      return;
    for (const child of el.children) {
      child.next = child.prev = child.parent = null;
    }
    const textNode = new Text$1(`${str}`);
    update(textNode, el);
  });
}
function clone() {
  const clone2 = Array.prototype.map.call(this.get(), (el) => cloneNode$1(el, true));
  const root2 = new Document$1(clone2);
  for (const node of clone2) {
    node.parent = root2;
  }
  return this._make(clone2);
}
const Manipulation = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  _makeDomArray,
  after,
  append: append2,
  appendTo,
  before,
  clone,
  empty,
  html,
  insertAfter,
  insertBefore,
  prepend,
  prependTo,
  remove,
  replaceWith,
  text,
  toString: toString2,
  unwrap,
  wrap,
  wrapAll,
  wrapInner
}, Symbol.toStringTag, { value: "Module" }));
function css(prop2, val2) {
  if (prop2 != null && val2 != null || // When `prop` is a "plain" object
  typeof prop2 === "object" && !Array.isArray(prop2)) {
    return domEach(this, (el, i) => {
      if (isTag$2(el)) {
        setCss(el, prop2, val2, i);
      }
    });
  }
  if (this.length === 0) {
    return void 0;
  }
  return getCss(this[0], prop2);
}
function setCss(el, prop2, value, idx) {
  if (typeof prop2 === "string") {
    const styles = getCss(el);
    const val2 = typeof value === "function" ? value.call(el, idx, styles[prop2]) : value;
    if (val2 === "") {
      delete styles[prop2];
    } else if (val2 != null) {
      styles[prop2] = val2;
    }
    el.attribs["style"] = stringify(styles);
  } else if (typeof prop2 === "object") {
    const keys = Object.keys(prop2);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      setCss(el, k, prop2[k], i);
    }
  }
}
function getCss(el, prop2) {
  if (!el || !isTag$2(el))
    return;
  const styles = parse$2(el.attribs["style"]);
  if (typeof prop2 === "string") {
    return styles[prop2];
  }
  if (Array.isArray(prop2)) {
    const newStyles = {};
    for (const item of prop2) {
      if (styles[item] != null) {
        newStyles[item] = styles[item];
      }
    }
    return newStyles;
  }
  return styles;
}
function stringify(obj) {
  return Object.keys(obj).reduce((str, prop2) => `${str}${str ? " " : ""}${prop2}: ${obj[prop2]};`, "");
}
function parse$2(styles) {
  styles = (styles || "").trim();
  if (!styles)
    return {};
  const obj = {};
  let key;
  for (const str of styles.split(";")) {
    const n = str.indexOf(":");
    if (n < 1 || n === str.length - 1) {
      const trimmed = str.trimEnd();
      if (trimmed.length > 0 && key !== void 0) {
        obj[key] += `;${trimmed}`;
      }
    } else {
      key = str.slice(0, n).trim();
      obj[key] = str.slice(n + 1).trim();
    }
  }
  return obj;
}
const Css = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  css
}, Symbol.toStringTag, { value: "Module" }));
const submittableSelector = "input,select,textarea,keygen";
const r20 = /%20/g;
const rCRLF = /\r?\n/g;
function serialize() {
  const arr = this.serializeArray();
  const retArr = arr.map((data2) => `${encodeURIComponent(data2.name)}=${encodeURIComponent(data2.value)}`);
  return retArr.join("&").replace(r20, "+");
}
function serializeArray() {
  return this.map((_, elem) => {
    const $elem = this._make(elem);
    if (isTag$2(elem) && elem.name === "form") {
      return $elem.find(submittableSelector).toArray();
    }
    return $elem.filter(submittableSelector).toArray();
  }).filter(
    // Verify elements have a name (`attr.name`) and are not disabled (`:enabled`)
    '[name!=""]:enabled:not(:submit, :button, :image, :reset, :file):matches([checked], :not(:checkbox, :radio))'
  ).map((_, elem) => {
    var _a2;
    const $elem = this._make(elem);
    const name = $elem.attr("name");
    const value = (_a2 = $elem.val()) !== null && _a2 !== void 0 ? _a2 : "";
    if (Array.isArray(value)) {
      return value.map((val2) => (
        /*
         * We trim replace any line endings (e.g. `\r` or `\r\n` with `\r\n`) to guarantee consistency across platforms
         * These can occur inside of `<textarea>'s`
         */
        { name, value: val2.replace(rCRLF, "\r\n") }
      ));
    }
    return { name, value: value.replace(rCRLF, "\r\n") };
  }).toArray();
}
const Forms = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  serialize,
  serializeArray
}, Symbol.toStringTag, { value: "Module" }));
function getExtractDescr(descr) {
  var _a2;
  if (typeof descr === "string") {
    return { selector: descr, value: "textContent" };
  }
  return {
    selector: descr.selector,
    value: (_a2 = descr.value) !== null && _a2 !== void 0 ? _a2 : "textContent"
  };
}
function extract(map2) {
  const ret = {};
  for (const key in map2) {
    const descr = map2[key];
    const isArray2 = Array.isArray(descr);
    const { selector, value } = getExtractDescr(isArray2 ? descr[0] : descr);
    const fn = typeof value === "function" ? value : typeof value === "string" ? (el) => this._make(el).prop(value) : (el) => this._make(el).extract(value);
    if (isArray2) {
      ret[key] = this._findBySelector(selector, Number.POSITIVE_INFINITY).map((_, el) => fn(el, key, ret)).get();
    } else {
      const $2 = this._findBySelector(selector, 1);
      ret[key] = $2.length > 0 ? fn($2[0], key, ret) : void 0;
    }
  }
  return ret;
}
const Extract = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  extract
}, Symbol.toStringTag, { value: "Module" }));
class Cheerio {
  /**
   * Instance of cheerio. Methods are specified in the modules. Usage of this
   * constructor is not recommended. Please use `$.load` instead.
   *
   * @private
   * @param elements - The new selection.
   * @param root - Sets the root node.
   * @param options - Options for the instance.
   */
  constructor(elements, root2, options2) {
    this.length = 0;
    this.options = options2;
    this._root = root2;
    if (elements) {
      for (let idx = 0; idx < elements.length; idx++) {
        this[idx] = elements[idx];
      }
      this.length = elements.length;
    }
  }
}
Cheerio.prototype.cheerio = "[cheerio object]";
Cheerio.prototype.splice = Array.prototype.splice;
Cheerio.prototype[Symbol.iterator] = Array.prototype[Symbol.iterator];
Object.assign(Cheerio.prototype, Attributes, Traversing, Manipulation, Css, Forms, Extract);
function getLoad(parse2, render2) {
  return function load2(content, options2, isDocument2 = true) {
    if (content == null) {
      throw new Error("cheerio.load() expects a string");
    }
    const internalOpts = flattenOptions(options2);
    const initialRoot = parse2(content, internalOpts, isDocument2, null);
    class LoadedCheerio extends Cheerio {
      _make(selector, context) {
        const cheerio = initialize(selector, context);
        cheerio.prevObject = this;
        return cheerio;
      }
      _parse(content2, options3, isDocument3, context) {
        return parse2(content2, options3, isDocument3, context);
      }
      _render(dom) {
        return render2(dom, this.options);
      }
    }
    function initialize(selector, context, root2 = initialRoot, opts) {
      if (selector && isCheerio(selector))
        return selector;
      const options3 = flattenOptions(opts, internalOpts);
      const r = typeof root2 === "string" ? [parse2(root2, options3, false, null)] : "length" in root2 ? root2 : [root2];
      const rootInstance = isCheerio(r) ? r : new LoadedCheerio(r, null, options3);
      rootInstance._root = rootInstance;
      if (!selector) {
        return new LoadedCheerio(void 0, rootInstance, options3);
      }
      const elements = typeof selector === "string" && isHtml(selector) ? (
        // $(<html>)
        parse2(selector, options3, false, null).children
      ) : isNode(selector) ? (
        // $(dom)
        [selector]
      ) : Array.isArray(selector) ? (
        // $([dom])
        selector
      ) : void 0;
      const instance = new LoadedCheerio(elements, rootInstance, options3);
      if (elements) {
        return instance;
      }
      if (typeof selector !== "string") {
        throw new TypeError("Unexpected type of selector");
      }
      let search = selector;
      const searchContext = context ? (
        // If we don't have a context, maybe we have a root, from loading
        typeof context === "string" ? isHtml(context) ? (
          // $('li', '<ul>...</ul>')
          new LoadedCheerio([parse2(context, options3, false, null)], rootInstance, options3)
        ) : (
          // $('li', 'ul')
          (search = `${context} ${search}`, rootInstance)
        ) : isCheerio(context) ? (
          // $('li', $)
          context
        ) : (
          // $('li', node), $('li', [nodes])
          new LoadedCheerio(Array.isArray(context) ? context : [context], rootInstance, options3)
        )
      ) : rootInstance;
      if (!searchContext)
        return instance;
      return searchContext.find(search);
    }
    Object.assign(initialize, staticMethods, {
      load: load2,
      // `_root` and `_options` are used in static methods.
      _root: initialRoot,
      _options: internalOpts,
      // Add `fn` for plugins
      fn: LoadedCheerio.prototype,
      // Add the prototype here to maintain `instanceof` behavior.
      prototype: LoadedCheerio.prototype
    });
    return initialize;
  };
}
function isNode(obj) {
  return !!obj.name || obj.type === "root" || obj.type === "text" || obj.type === "comment";
}
const UNDEFINED_CODE_POINTS = /* @__PURE__ */ new Set([
  65534,
  65535,
  131070,
  131071,
  196606,
  196607,
  262142,
  262143,
  327678,
  327679,
  393214,
  393215,
  458750,
  458751,
  524286,
  524287,
  589822,
  589823,
  655358,
  655359,
  720894,
  720895,
  786430,
  786431,
  851966,
  851967,
  917502,
  917503,
  983038,
  983039,
  1048574,
  1048575,
  1114110,
  1114111
]);
const REPLACEMENT_CHARACTER = "�";
var CODE_POINTS;
(function(CODE_POINTS2) {
  CODE_POINTS2[CODE_POINTS2["EOF"] = -1] = "EOF";
  CODE_POINTS2[CODE_POINTS2["NULL"] = 0] = "NULL";
  CODE_POINTS2[CODE_POINTS2["TABULATION"] = 9] = "TABULATION";
  CODE_POINTS2[CODE_POINTS2["CARRIAGE_RETURN"] = 13] = "CARRIAGE_RETURN";
  CODE_POINTS2[CODE_POINTS2["LINE_FEED"] = 10] = "LINE_FEED";
  CODE_POINTS2[CODE_POINTS2["FORM_FEED"] = 12] = "FORM_FEED";
  CODE_POINTS2[CODE_POINTS2["SPACE"] = 32] = "SPACE";
  CODE_POINTS2[CODE_POINTS2["EXCLAMATION_MARK"] = 33] = "EXCLAMATION_MARK";
  CODE_POINTS2[CODE_POINTS2["QUOTATION_MARK"] = 34] = "QUOTATION_MARK";
  CODE_POINTS2[CODE_POINTS2["AMPERSAND"] = 38] = "AMPERSAND";
  CODE_POINTS2[CODE_POINTS2["APOSTROPHE"] = 39] = "APOSTROPHE";
  CODE_POINTS2[CODE_POINTS2["HYPHEN_MINUS"] = 45] = "HYPHEN_MINUS";
  CODE_POINTS2[CODE_POINTS2["SOLIDUS"] = 47] = "SOLIDUS";
  CODE_POINTS2[CODE_POINTS2["DIGIT_0"] = 48] = "DIGIT_0";
  CODE_POINTS2[CODE_POINTS2["DIGIT_9"] = 57] = "DIGIT_9";
  CODE_POINTS2[CODE_POINTS2["SEMICOLON"] = 59] = "SEMICOLON";
  CODE_POINTS2[CODE_POINTS2["LESS_THAN_SIGN"] = 60] = "LESS_THAN_SIGN";
  CODE_POINTS2[CODE_POINTS2["EQUALS_SIGN"] = 61] = "EQUALS_SIGN";
  CODE_POINTS2[CODE_POINTS2["GREATER_THAN_SIGN"] = 62] = "GREATER_THAN_SIGN";
  CODE_POINTS2[CODE_POINTS2["QUESTION_MARK"] = 63] = "QUESTION_MARK";
  CODE_POINTS2[CODE_POINTS2["LATIN_CAPITAL_A"] = 65] = "LATIN_CAPITAL_A";
  CODE_POINTS2[CODE_POINTS2["LATIN_CAPITAL_Z"] = 90] = "LATIN_CAPITAL_Z";
  CODE_POINTS2[CODE_POINTS2["RIGHT_SQUARE_BRACKET"] = 93] = "RIGHT_SQUARE_BRACKET";
  CODE_POINTS2[CODE_POINTS2["GRAVE_ACCENT"] = 96] = "GRAVE_ACCENT";
  CODE_POINTS2[CODE_POINTS2["LATIN_SMALL_A"] = 97] = "LATIN_SMALL_A";
  CODE_POINTS2[CODE_POINTS2["LATIN_SMALL_Z"] = 122] = "LATIN_SMALL_Z";
})(CODE_POINTS || (CODE_POINTS = {}));
const SEQUENCES = {
  DASH_DASH: "--",
  CDATA_START: "[CDATA[",
  DOCTYPE: "doctype",
  SCRIPT: "script",
  PUBLIC: "public",
  SYSTEM: "system"
};
function isSurrogate(cp) {
  return cp >= 55296 && cp <= 57343;
}
function isSurrogatePair(cp) {
  return cp >= 56320 && cp <= 57343;
}
function getSurrogatePairCodePoint(cp1, cp2) {
  return (cp1 - 55296) * 1024 + 9216 + cp2;
}
function isControlCodePoint(cp) {
  return cp !== 32 && cp !== 10 && cp !== 13 && cp !== 9 && cp !== 12 && cp >= 1 && cp <= 31 || cp >= 127 && cp <= 159;
}
function isUndefinedCodePoint(cp) {
  return cp >= 64976 && cp <= 65007 || UNDEFINED_CODE_POINTS.has(cp);
}
var ERR;
(function(ERR2) {
  ERR2["controlCharacterInInputStream"] = "control-character-in-input-stream";
  ERR2["noncharacterInInputStream"] = "noncharacter-in-input-stream";
  ERR2["surrogateInInputStream"] = "surrogate-in-input-stream";
  ERR2["nonVoidHtmlElementStartTagWithTrailingSolidus"] = "non-void-html-element-start-tag-with-trailing-solidus";
  ERR2["endTagWithAttributes"] = "end-tag-with-attributes";
  ERR2["endTagWithTrailingSolidus"] = "end-tag-with-trailing-solidus";
  ERR2["unexpectedSolidusInTag"] = "unexpected-solidus-in-tag";
  ERR2["unexpectedNullCharacter"] = "unexpected-null-character";
  ERR2["unexpectedQuestionMarkInsteadOfTagName"] = "unexpected-question-mark-instead-of-tag-name";
  ERR2["invalidFirstCharacterOfTagName"] = "invalid-first-character-of-tag-name";
  ERR2["unexpectedEqualsSignBeforeAttributeName"] = "unexpected-equals-sign-before-attribute-name";
  ERR2["missingEndTagName"] = "missing-end-tag-name";
  ERR2["unexpectedCharacterInAttributeName"] = "unexpected-character-in-attribute-name";
  ERR2["unknownNamedCharacterReference"] = "unknown-named-character-reference";
  ERR2["missingSemicolonAfterCharacterReference"] = "missing-semicolon-after-character-reference";
  ERR2["unexpectedCharacterAfterDoctypeSystemIdentifier"] = "unexpected-character-after-doctype-system-identifier";
  ERR2["unexpectedCharacterInUnquotedAttributeValue"] = "unexpected-character-in-unquoted-attribute-value";
  ERR2["eofBeforeTagName"] = "eof-before-tag-name";
  ERR2["eofInTag"] = "eof-in-tag";
  ERR2["missingAttributeValue"] = "missing-attribute-value";
  ERR2["missingWhitespaceBetweenAttributes"] = "missing-whitespace-between-attributes";
  ERR2["missingWhitespaceAfterDoctypePublicKeyword"] = "missing-whitespace-after-doctype-public-keyword";
  ERR2["missingWhitespaceBetweenDoctypePublicAndSystemIdentifiers"] = "missing-whitespace-between-doctype-public-and-system-identifiers";
  ERR2["missingWhitespaceAfterDoctypeSystemKeyword"] = "missing-whitespace-after-doctype-system-keyword";
  ERR2["missingQuoteBeforeDoctypePublicIdentifier"] = "missing-quote-before-doctype-public-identifier";
  ERR2["missingQuoteBeforeDoctypeSystemIdentifier"] = "missing-quote-before-doctype-system-identifier";
  ERR2["missingDoctypePublicIdentifier"] = "missing-doctype-public-identifier";
  ERR2["missingDoctypeSystemIdentifier"] = "missing-doctype-system-identifier";
  ERR2["abruptDoctypePublicIdentifier"] = "abrupt-doctype-public-identifier";
  ERR2["abruptDoctypeSystemIdentifier"] = "abrupt-doctype-system-identifier";
  ERR2["cdataInHtmlContent"] = "cdata-in-html-content";
  ERR2["incorrectlyOpenedComment"] = "incorrectly-opened-comment";
  ERR2["eofInScriptHtmlCommentLikeText"] = "eof-in-script-html-comment-like-text";
  ERR2["eofInDoctype"] = "eof-in-doctype";
  ERR2["nestedComment"] = "nested-comment";
  ERR2["abruptClosingOfEmptyComment"] = "abrupt-closing-of-empty-comment";
  ERR2["eofInComment"] = "eof-in-comment";
  ERR2["incorrectlyClosedComment"] = "incorrectly-closed-comment";
  ERR2["eofInCdata"] = "eof-in-cdata";
  ERR2["absenceOfDigitsInNumericCharacterReference"] = "absence-of-digits-in-numeric-character-reference";
  ERR2["nullCharacterReference"] = "null-character-reference";
  ERR2["surrogateCharacterReference"] = "surrogate-character-reference";
  ERR2["characterReferenceOutsideUnicodeRange"] = "character-reference-outside-unicode-range";
  ERR2["controlCharacterReference"] = "control-character-reference";
  ERR2["noncharacterCharacterReference"] = "noncharacter-character-reference";
  ERR2["missingWhitespaceBeforeDoctypeName"] = "missing-whitespace-before-doctype-name";
  ERR2["missingDoctypeName"] = "missing-doctype-name";
  ERR2["invalidCharacterSequenceAfterDoctypeName"] = "invalid-character-sequence-after-doctype-name";
  ERR2["duplicateAttribute"] = "duplicate-attribute";
  ERR2["nonConformingDoctype"] = "non-conforming-doctype";
  ERR2["missingDoctype"] = "missing-doctype";
  ERR2["misplacedDoctype"] = "misplaced-doctype";
  ERR2["endTagWithoutMatchingOpenElement"] = "end-tag-without-matching-open-element";
  ERR2["closingOfElementWithOpenChildElements"] = "closing-of-element-with-open-child-elements";
  ERR2["disallowedContentInNoscriptInHead"] = "disallowed-content-in-noscript-in-head";
  ERR2["openElementsLeftAfterEof"] = "open-elements-left-after-eof";
  ERR2["abandonedHeadElementChild"] = "abandoned-head-element-child";
  ERR2["misplacedStartTagForHeadElement"] = "misplaced-start-tag-for-head-element";
  ERR2["nestedNoscriptInHead"] = "nested-noscript-in-head";
  ERR2["eofInElementThatCanContainOnlyText"] = "eof-in-element-that-can-contain-only-text";
})(ERR || (ERR = {}));
const DEFAULT_BUFFER_WATERLINE = 1 << 16;
class Preprocessor {
  constructor(handler) {
    this.handler = handler;
    this.html = "";
    this.pos = -1;
    this.lastGapPos = -2;
    this.gapStack = [];
    this.skipNextNewLine = false;
    this.lastChunkWritten = false;
    this.endOfChunkHit = false;
    this.bufferWaterline = DEFAULT_BUFFER_WATERLINE;
    this.isEol = false;
    this.lineStartPos = 0;
    this.droppedBufferSize = 0;
    this.line = 1;
    this.lastErrOffset = -1;
  }
  /** The column on the current line. If we just saw a gap (eg. a surrogate pair), return the index before. */
  get col() {
    return this.pos - this.lineStartPos + Number(this.lastGapPos !== this.pos);
  }
  get offset() {
    return this.droppedBufferSize + this.pos;
  }
  getError(code, cpOffset) {
    const { line, col, offset } = this;
    const startCol = col + cpOffset;
    const startOffset = offset + cpOffset;
    return {
      code,
      startLine: line,
      endLine: line,
      startCol,
      endCol: startCol,
      startOffset,
      endOffset: startOffset
    };
  }
  _err(code) {
    if (this.handler.onParseError && this.lastErrOffset !== this.offset) {
      this.lastErrOffset = this.offset;
      this.handler.onParseError(this.getError(code, 0));
    }
  }
  _addGap() {
    this.gapStack.push(this.lastGapPos);
    this.lastGapPos = this.pos;
  }
  _processSurrogate(cp) {
    if (this.pos !== this.html.length - 1) {
      const nextCp = this.html.charCodeAt(this.pos + 1);
      if (isSurrogatePair(nextCp)) {
        this.pos++;
        this._addGap();
        return getSurrogatePairCodePoint(cp, nextCp);
      }
    } else if (!this.lastChunkWritten) {
      this.endOfChunkHit = true;
      return CODE_POINTS.EOF;
    }
    this._err(ERR.surrogateInInputStream);
    return cp;
  }
  willDropParsedChunk() {
    return this.pos > this.bufferWaterline;
  }
  dropParsedChunk() {
    if (this.willDropParsedChunk()) {
      this.html = this.html.substring(this.pos);
      this.lineStartPos -= this.pos;
      this.droppedBufferSize += this.pos;
      this.pos = 0;
      this.lastGapPos = -2;
      this.gapStack.length = 0;
    }
  }
  write(chunk, isLastChunk) {
    if (this.html.length > 0) {
      this.html += chunk;
    } else {
      this.html = chunk;
    }
    this.endOfChunkHit = false;
    this.lastChunkWritten = isLastChunk;
  }
  insertHtmlAtCurrentPos(chunk) {
    this.html = this.html.substring(0, this.pos + 1) + chunk + this.html.substring(this.pos + 1);
    this.endOfChunkHit = false;
  }
  startsWith(pattern, caseSensitive) {
    if (this.pos + pattern.length > this.html.length) {
      this.endOfChunkHit = !this.lastChunkWritten;
      return false;
    }
    if (caseSensitive) {
      return this.html.startsWith(pattern, this.pos);
    }
    for (let i = 0; i < pattern.length; i++) {
      const cp = this.html.charCodeAt(this.pos + i) | 32;
      if (cp !== pattern.charCodeAt(i)) {
        return false;
      }
    }
    return true;
  }
  peek(offset) {
    const pos = this.pos + offset;
    if (pos >= this.html.length) {
      this.endOfChunkHit = !this.lastChunkWritten;
      return CODE_POINTS.EOF;
    }
    const code = this.html.charCodeAt(pos);
    return code === CODE_POINTS.CARRIAGE_RETURN ? CODE_POINTS.LINE_FEED : code;
  }
  advance() {
    this.pos++;
    if (this.isEol) {
      this.isEol = false;
      this.line++;
      this.lineStartPos = this.pos;
    }
    if (this.pos >= this.html.length) {
      this.endOfChunkHit = !this.lastChunkWritten;
      return CODE_POINTS.EOF;
    }
    let cp = this.html.charCodeAt(this.pos);
    if (cp === CODE_POINTS.CARRIAGE_RETURN) {
      this.isEol = true;
      this.skipNextNewLine = true;
      return CODE_POINTS.LINE_FEED;
    }
    if (cp === CODE_POINTS.LINE_FEED) {
      this.isEol = true;
      if (this.skipNextNewLine) {
        this.line--;
        this.skipNextNewLine = false;
        this._addGap();
        return this.advance();
      }
    }
    this.skipNextNewLine = false;
    if (isSurrogate(cp)) {
      cp = this._processSurrogate(cp);
    }
    const isCommonValidRange = this.handler.onParseError === null || cp > 31 && cp < 127 || cp === CODE_POINTS.LINE_FEED || cp === CODE_POINTS.CARRIAGE_RETURN || cp > 159 && cp < 64976;
    if (!isCommonValidRange) {
      this._checkForProblematicCharacters(cp);
    }
    return cp;
  }
  _checkForProblematicCharacters(cp) {
    if (isControlCodePoint(cp)) {
      this._err(ERR.controlCharacterInInputStream);
    } else if (isUndefinedCodePoint(cp)) {
      this._err(ERR.noncharacterInInputStream);
    }
  }
  retreat(count) {
    this.pos -= count;
    while (this.pos < this.lastGapPos) {
      this.lastGapPos = this.gapStack.pop();
      this.pos--;
    }
    this.isEol = false;
  }
}
var TokenType;
(function(TokenType2) {
  TokenType2[TokenType2["CHARACTER"] = 0] = "CHARACTER";
  TokenType2[TokenType2["NULL_CHARACTER"] = 1] = "NULL_CHARACTER";
  TokenType2[TokenType2["WHITESPACE_CHARACTER"] = 2] = "WHITESPACE_CHARACTER";
  TokenType2[TokenType2["START_TAG"] = 3] = "START_TAG";
  TokenType2[TokenType2["END_TAG"] = 4] = "END_TAG";
  TokenType2[TokenType2["COMMENT"] = 5] = "COMMENT";
  TokenType2[TokenType2["DOCTYPE"] = 6] = "DOCTYPE";
  TokenType2[TokenType2["EOF"] = 7] = "EOF";
  TokenType2[TokenType2["HIBERNATION"] = 8] = "HIBERNATION";
})(TokenType || (TokenType = {}));
function getTokenAttr(token, attrName) {
  for (let i = token.attrs.length - 1; i >= 0; i--) {
    if (token.attrs[i].name === attrName) {
      return token.attrs[i].value;
    }
  }
  return null;
}
const htmlDecodeTree = /* @__PURE__ */ new Uint16Array(
  // prettier-ignore
  /* @__PURE__ */ 'ᵁ<Õıʊҝջאٵ۞ޢߖࠏ੊ઑඡ๭༉༦჊ረዡᐕᒝᓃᓟᔥ\0\0\0\0\0\0ᕫᛍᦍᰒᷝ὾⁠↰⊍⏀⏻⑂⠤⤒ⴈ⹈⿎〖㊺㘹㞬㣾㨨㩱㫠㬮ࠀEMabcfglmnoprstu\\bfms¦³¹ÈÏlig耻Æ䃆P耻&䀦cute耻Á䃁reve;䄂Āiyx}rc耻Â䃂;䐐r;쀀𝔄rave耻À䃀pha;䎑acr;䄀d;橓Āgp¡on;䄄f;쀀𝔸plyFunction;恡ing耻Å䃅Ācs¾Ãr;쀀𝒜ign;扔ilde耻Ã䃃ml耻Ä䃄ЀaceforsuåûþėĜĢħĪĀcrêòkslash;或Ŷöø;櫧ed;挆y;䐑ƀcrtąċĔause;戵noullis;愬a;䎒r;쀀𝔅pf;쀀𝔹eve;䋘còēmpeq;扎܀HOacdefhilorsuōőŖƀƞƢƵƷƺǜȕɳɸɾcy;䐧PY耻©䂩ƀcpyŝŢźute;䄆Ā;iŧŨ拒talDifferentialD;慅leys;愭ȀaeioƉƎƔƘron;䄌dil耻Ç䃇rc;䄈nint;戰ot;䄊ĀdnƧƭilla;䂸terDot;䂷òſi;䎧rcleȀDMPTǇǋǑǖot;抙inus;抖lus;投imes;抗oĀcsǢǸkwiseContourIntegral;戲eCurlyĀDQȃȏoubleQuote;思uote;怙ȀlnpuȞȨɇɕonĀ;eȥȦ户;橴ƀgitȯȶȺruent;扡nt;戯ourIntegral;戮ĀfrɌɎ;愂oduct;成nterClockwiseContourIntegral;戳oss;樯cr;쀀𝒞pĀ;Cʄʅ拓ap;才րDJSZacefiosʠʬʰʴʸˋ˗ˡ˦̳ҍĀ;oŹʥtrahd;椑cy;䐂cy;䐅cy;䐏ƀgrsʿ˄ˇger;怡r;憡hv;櫤Āayː˕ron;䄎;䐔lĀ;t˝˞戇a;䎔r;쀀𝔇Āaf˫̧Ācm˰̢riticalȀADGT̖̜̀̆cute;䂴oŴ̋̍;䋙bleAcute;䋝rave;䁠ilde;䋜ond;拄ferentialD;慆Ѱ̽\0\0\0͔͂\0Ѕf;쀀𝔻ƀ;DE͈͉͍䂨ot;惜qual;扐blèCDLRUVͣͲ΂ϏϢϸontourIntegraìȹoɴ͹\0\0ͻ»͉nArrow;懓Āeo·ΤftƀARTΐΖΡrrow;懐ightArrow;懔eåˊngĀLRΫτeftĀARγιrrow;柸ightArrow;柺ightArrow;柹ightĀATϘϞrrow;懒ee;抨pɁϩ\0\0ϯrrow;懑ownArrow;懕erticalBar;戥ǹABLRTaВЪаўѿͼrrowƀ;BUНОТ憓ar;椓pArrow;懵reve;䌑eft˒к\0ц\0ѐightVector;楐eeVector;楞ectorĀ;Bљњ憽ar;楖ightǔѧ\0ѱeeVector;楟ectorĀ;BѺѻ懁ar;楗eeĀ;A҆҇护rrow;憧ĀctҒҗr;쀀𝒟rok;䄐ࠀNTacdfglmopqstuxҽӀӄӋӞӢӧӮӵԡԯԶՒ՝ՠեG;䅊H耻Ð䃐cute耻É䃉ƀaiyӒӗӜron;䄚rc耻Ê䃊;䐭ot;䄖r;쀀𝔈rave耻È䃈ement;戈ĀapӺӾcr;䄒tyɓԆ\0\0ԒmallSquare;旻erySmallSquare;斫ĀgpԦԪon;䄘f;쀀𝔼silon;䎕uĀaiԼՉlĀ;TՂՃ橵ilde;扂librium;懌Āci՗՚r;愰m;橳a;䎗ml耻Ë䃋Āipժկsts;戃onentialE;慇ʀcfiosօֈ֍ֲ׌y;䐤r;쀀𝔉lledɓ֗\0\0֣mallSquare;旼erySmallSquare;斪Ͱֺ\0ֿ\0\0ׄf;쀀𝔽All;戀riertrf;愱cò׋؀JTabcdfgorstר׬ׯ׺؀ؒؖ؛؝أ٬ٲcy;䐃耻>䀾mmaĀ;d׷׸䎓;䏜reve;䄞ƀeiy؇،ؐdil;䄢rc;䄜;䐓ot;䄠r;쀀𝔊;拙pf;쀀𝔾eater̀EFGLSTصلَٖٛ٦qualĀ;Lؾؿ扥ess;招ullEqual;执reater;檢ess;扷lantEqual;橾ilde;扳cr;쀀𝒢;扫ЀAacfiosuڅڋږڛڞڪھۊRDcy;䐪Āctڐڔek;䋇;䁞irc;䄤r;愌lbertSpace;愋ǰگ\0ڲf;愍izontalLine;攀Āctۃۅòکrok;䄦mpńېۘownHumðįqual;扏܀EJOacdfgmnostuۺ۾܃܇܎ܚܞܡܨ݄ݸދޏޕcy;䐕lig;䄲cy;䐁cute耻Í䃍Āiyܓܘrc耻Î䃎;䐘ot;䄰r;愑rave耻Ì䃌ƀ;apܠܯܿĀcgܴܷr;䄪inaryI;慈lieóϝǴ݉\0ݢĀ;eݍݎ戬Āgrݓݘral;戫section;拂isibleĀCTݬݲomma;恣imes;恢ƀgptݿރވon;䄮f;쀀𝕀a;䎙cr;愐ilde;䄨ǫޚ\0ޞcy;䐆l耻Ï䃏ʀcfosuެ޷޼߂ߐĀiyޱ޵rc;䄴;䐙r;쀀𝔍pf;쀀𝕁ǣ߇\0ߌr;쀀𝒥rcy;䐈kcy;䐄΀HJacfosߤߨ߽߬߱ࠂࠈcy;䐥cy;䐌ppa;䎚Āey߶߻dil;䄶;䐚r;쀀𝔎pf;쀀𝕂cr;쀀𝒦րJTaceflmostࠥࠩࠬࡐࡣ঳সে্਷ੇcy;䐉耻<䀼ʀcmnpr࠷࠼ࡁࡄࡍute;䄹bda;䎛g;柪lacetrf;愒r;憞ƀaeyࡗ࡜ࡡron;䄽dil;䄻;䐛Āfsࡨ॰tԀACDFRTUVarࡾࢩࢱࣦ࣠ࣼयज़ΐ४Ānrࢃ࢏gleBracket;柨rowƀ;BR࢙࢚࢞憐ar;懤ightArrow;懆eiling;挈oǵࢷ\0ࣃbleBracket;柦nǔࣈ\0࣒eeVector;楡ectorĀ;Bࣛࣜ懃ar;楙loor;挊ightĀAV࣯ࣵrrow;憔ector;楎Āerँगeƀ;AVउऊऐ抣rrow;憤ector;楚iangleƀ;BEतथऩ抲ar;槏qual;抴pƀDTVषूौownVector;楑eeVector;楠ectorĀ;Bॖॗ憿ar;楘ectorĀ;B॥०憼ar;楒ightáΜs̀EFGLSTॾঋকঝঢভqualGreater;拚ullEqual;扦reater;扶ess;檡lantEqual;橽ilde;扲r;쀀𝔏Ā;eঽা拘ftarrow;懚idot;䄿ƀnpw৔ਖਛgȀLRlr৞৷ਂਐeftĀAR০৬rrow;柵ightArrow;柷ightArrow;柶eftĀarγਊightáοightáϊf;쀀𝕃erĀLRਢਬeftArrow;憙ightArrow;憘ƀchtਾੀੂòࡌ;憰rok;䅁;扪Ѐacefiosuਗ਼੝੠੷੼અઋ઎p;椅y;䐜Ādl੥੯iumSpace;恟lintrf;愳r;쀀𝔐nusPlus;戓pf;쀀𝕄cò੶;䎜ҀJacefostuણધભીଔଙඑ඗ඞcy;䐊cute;䅃ƀaey઴હાron;䅇dil;䅅;䐝ƀgswે૰଎ativeƀMTV૓૟૨ediumSpace;怋hiĀcn૦૘ë૙eryThiî૙tedĀGL૸ଆreaterGreateòٳessLesóੈLine;䀊r;쀀𝔑ȀBnptଢନଷ଺reak;恠BreakingSpace;䂠f;愕ڀ;CDEGHLNPRSTV୕ୖ୪୼஡௫ఄ౞಄ದ೘ൡඅ櫬Āou୛୤ngruent;扢pCap;扭oubleVerticalBar;戦ƀlqxஃஊ஛ement;戉ualĀ;Tஒஓ扠ilde;쀀≂̸ists;戄reater΀;EFGLSTஶஷ஽௉௓௘௥扯qual;扱ullEqual;쀀≧̸reater;쀀≫̸ess;批lantEqual;쀀⩾̸ilde;扵umpń௲௽ownHump;쀀≎̸qual;쀀≏̸eĀfsఊధtTriangleƀ;BEచఛడ拪ar;쀀⧏̸qual;括s̀;EGLSTవశ఼ౄోౘ扮qual;扰reater;扸ess;쀀≪̸lantEqual;쀀⩽̸ilde;扴estedĀGL౨౹reaterGreater;쀀⪢̸essLess;쀀⪡̸recedesƀ;ESಒಓಛ技qual;쀀⪯̸lantEqual;拠ĀeiಫಹverseElement;戌ghtTriangleƀ;BEೋೌ೒拫ar;쀀⧐̸qual;拭ĀquೝഌuareSuĀbp೨೹setĀ;E೰ೳ쀀⊏̸qual;拢ersetĀ;Eഃആ쀀⊐̸qual;拣ƀbcpഓതൎsetĀ;Eഛഞ쀀⊂⃒qual;抈ceedsȀ;ESTലള഻െ抁qual;쀀⪰̸lantEqual;拡ilde;쀀≿̸ersetĀ;E൘൛쀀⊃⃒qual;抉ildeȀ;EFT൮൯൵ൿ扁qual;扄ullEqual;扇ilde;扉erticalBar;戤cr;쀀𝒩ilde耻Ñ䃑;䎝܀Eacdfgmoprstuvලෂ෉෕ෛ෠෧෼ขภยา฿ไlig;䅒cute耻Ó䃓Āiy෎ීrc耻Ô䃔;䐞blac;䅐r;쀀𝔒rave耻Ò䃒ƀaei෮ෲ෶cr;䅌ga;䎩cron;䎟pf;쀀𝕆enCurlyĀDQฎบoubleQuote;怜uote;怘;橔Āclวฬr;쀀𝒪ash耻Ø䃘iŬื฼de耻Õ䃕es;樷ml耻Ö䃖erĀBP๋๠Āar๐๓r;怾acĀek๚๜;揞et;掴arenthesis;揜Ҁacfhilors๿ງຊຏຒດຝະ໼rtialD;戂y;䐟r;쀀𝔓i;䎦;䎠usMinus;䂱Āipຢອncareplanåڝf;愙Ȁ;eio຺ູ໠໤檻cedesȀ;EST່້໏໚扺qual;檯lantEqual;扼ilde;找me;怳Ādp໩໮uct;戏ortionĀ;aȥ໹l;戝Āci༁༆r;쀀𝒫;䎨ȀUfos༑༖༛༟OT耻"䀢r;쀀𝔔pf;愚cr;쀀𝒬؀BEacefhiorsu༾གྷཇའཱིྦྷྪྭ႖ႩႴႾarr;椐G耻®䂮ƀcnrཎནབute;䅔g;柫rĀ;tཛྷཝ憠l;椖ƀaeyཧཬཱron;䅘dil;䅖;䐠Ā;vླྀཹ愜erseĀEUྂྙĀlq྇ྎement;戋uilibrium;懋pEquilibrium;楯r»ཹo;䎡ghtЀACDFTUVa࿁࿫࿳ဢဨၛႇϘĀnr࿆࿒gleBracket;柩rowƀ;BL࿜࿝࿡憒ar;懥eftArrow;懄eiling;按oǵ࿹\0စbleBracket;柧nǔည\0နeeVector;楝ectorĀ;Bဝသ懂ar;楕loor;挋Āerိ၃eƀ;AVဵံြ抢rrow;憦ector;楛iangleƀ;BEၐၑၕ抳ar;槐qual;抵pƀDTVၣၮၸownVector;楏eeVector;楜ectorĀ;Bႂႃ憾ar;楔ectorĀ;B႑႒懀ar;楓Āpuႛ႞f;愝ndImplies;楰ightarrow;懛ĀchႹႼr;愛;憱leDelayed;槴ڀHOacfhimoqstuფჱჷჽᄙᄞᅑᅖᅡᅧᆵᆻᆿĀCcჩხHcy;䐩y;䐨FTcy;䐬cute;䅚ʀ;aeiyᄈᄉᄎᄓᄗ檼ron;䅠dil;䅞rc;䅜;䐡r;쀀𝔖ortȀDLRUᄪᄴᄾᅉownArrow»ОeftArrow»࢚ightArrow»࿝pArrow;憑gma;䎣allCircle;战pf;쀀𝕊ɲᅭ\0\0ᅰt;戚areȀ;ISUᅻᅼᆉᆯ斡ntersection;抓uĀbpᆏᆞsetĀ;Eᆗᆘ抏qual;抑ersetĀ;Eᆨᆩ抐qual;抒nion;抔cr;쀀𝒮ar;拆ȀbcmpᇈᇛሉላĀ;sᇍᇎ拐etĀ;Eᇍᇕqual;抆ĀchᇠህeedsȀ;ESTᇭᇮᇴᇿ扻qual;檰lantEqual;扽ilde;承Tháྌ;我ƀ;esሒሓሣ拑rsetĀ;Eሜም抃qual;抇et»ሓրHRSacfhiorsሾቄ቉ቕ቞ቱቶኟዂወዑORN耻Þ䃞ADE;愢ĀHc቎ቒcy;䐋y;䐦Ābuቚቜ;䀉;䎤ƀaeyብቪቯron;䅤dil;䅢;䐢r;쀀𝔗Āeiቻ኉ǲኀ\0ኇefore;戴a;䎘Ācn኎ኘkSpace;쀀  Space;怉ldeȀ;EFTካኬኲኼ戼qual;扃ullEqual;扅ilde;扈pf;쀀𝕋ipleDot;惛Āctዖዛr;쀀𝒯rok;䅦ૡዷጎጚጦ\0ጬጱ\0\0\0\0\0ጸጽ፷ᎅ\0᏿ᐄᐊᐐĀcrዻጁute耻Ú䃚rĀ;oጇገ憟cir;楉rǣጓ\0጖y;䐎ve;䅬Āiyጞጣrc耻Û䃛;䐣blac;䅰r;쀀𝔘rave耻Ù䃙acr;䅪Ādiፁ፩erĀBPፈ፝Āarፍፐr;䁟acĀekፗፙ;揟et;掵arenthesis;揝onĀ;P፰፱拃lus;抎Āgp፻፿on;䅲f;쀀𝕌ЀADETadps᎕ᎮᎸᏄϨᏒᏗᏳrrowƀ;BDᅐᎠᎤar;椒ownArrow;懅ownArrow;憕quilibrium;楮eeĀ;AᏋᏌ报rrow;憥ownáϳerĀLRᏞᏨeftArrow;憖ightArrow;憗iĀ;lᏹᏺ䏒on;䎥ing;䅮cr;쀀𝒰ilde;䅨ml耻Ü䃜ҀDbcdefosvᐧᐬᐰᐳᐾᒅᒊᒐᒖash;披ar;櫫y;䐒ashĀ;lᐻᐼ抩;櫦Āerᑃᑅ;拁ƀbtyᑌᑐᑺar;怖Ā;iᑏᑕcalȀBLSTᑡᑥᑪᑴar;戣ine;䁼eparator;杘ilde;所ThinSpace;怊r;쀀𝔙pf;쀀𝕍cr;쀀𝒱dash;抪ʀcefosᒧᒬᒱᒶᒼirc;䅴dge;拀r;쀀𝔚pf;쀀𝕎cr;쀀𝒲Ȁfiosᓋᓐᓒᓘr;쀀𝔛;䎞pf;쀀𝕏cr;쀀𝒳ҀAIUacfosuᓱᓵᓹᓽᔄᔏᔔᔚᔠcy;䐯cy;䐇cy;䐮cute耻Ý䃝Āiyᔉᔍrc;䅶;䐫r;쀀𝔜pf;쀀𝕐cr;쀀𝒴ml;䅸ЀHacdefosᔵᔹᔿᕋᕏᕝᕠᕤcy;䐖cute;䅹Āayᕄᕉron;䅽;䐗ot;䅻ǲᕔ\0ᕛoWidtè૙a;䎖r;愨pf;愤cr;쀀𝒵௡ᖃᖊᖐ\0ᖰᖶᖿ\0\0\0\0ᗆᗛᗫᙟ᙭\0ᚕ᚛ᚲᚹ\0ᚾcute耻á䃡reve;䄃̀;Ediuyᖜᖝᖡᖣᖨᖭ戾;쀀∾̳;房rc耻â䃢te肻´̆;䐰lig耻æ䃦Ā;r²ᖺ;쀀𝔞rave耻à䃠ĀepᗊᗖĀfpᗏᗔsym;愵èᗓha;䎱ĀapᗟcĀclᗤᗧr;䄁g;樿ɤᗰ\0\0ᘊʀ;adsvᗺᗻᗿᘁᘇ戧nd;橕;橜lope;橘;橚΀;elmrszᘘᘙᘛᘞᘿᙏᙙ戠;榤e»ᘙsdĀ;aᘥᘦ戡ѡᘰᘲᘴᘶᘸᘺᘼᘾ;榨;榩;榪;榫;榬;榭;榮;榯tĀ;vᙅᙆ戟bĀ;dᙌᙍ抾;榝Āptᙔᙗh;戢»¹arr;捼Āgpᙣᙧon;䄅f;쀀𝕒΀;Eaeiop዁ᙻᙽᚂᚄᚇᚊ;橰cir;橯;扊d;手s;䀧roxĀ;e዁ᚒñᚃing耻å䃥ƀctyᚡᚦᚨr;쀀𝒶;䀪mpĀ;e዁ᚯñʈilde耻ã䃣ml耻ä䃤Āciᛂᛈoninôɲnt;樑ࠀNabcdefiklnoprsu᛭ᛱᜰ᜼ᝃᝈ᝸᝽០៦ᠹᡐᜍ᤽᥈ᥰot;櫭Ācrᛶ᜞kȀcepsᜀᜅᜍᜓong;扌psilon;䏶rime;怵imĀ;e᜚᜛戽q;拍Ŷᜢᜦee;抽edĀ;gᜬᜭ挅e»ᜭrkĀ;t፜᜷brk;掶Āoyᜁᝁ;䐱quo;怞ʀcmprtᝓ᝛ᝡᝤᝨausĀ;eĊĉptyv;榰séᜌnoõēƀahwᝯ᝱ᝳ;䎲;愶een;扬r;쀀𝔟g΀costuvwឍឝឳេ៕៛៞ƀaiuបពរðݠrc;旯p»፱ƀdptឤឨឭot;樀lus;樁imes;樂ɱឹ\0\0ើcup;樆ar;昅riangleĀdu៍្own;施p;斳plus;樄eåᑄåᒭarow;植ƀako៭ᠦᠵĀcn៲ᠣkƀlst៺֫᠂ozenge;槫riangleȀ;dlr᠒᠓᠘᠝斴own;斾eft;旂ight;斸k;搣Ʊᠫ\0ᠳƲᠯ\0ᠱ;斒;斑4;斓ck;斈ĀeoᠾᡍĀ;qᡃᡆ쀀=⃥uiv;쀀≡⃥t;挐Ȁptwxᡙᡞᡧᡬf;쀀𝕓Ā;tᏋᡣom»Ꮜtie;拈؀DHUVbdhmptuvᢅᢖᢪᢻᣗᣛᣬ᣿ᤅᤊᤐᤡȀLRlrᢎᢐᢒᢔ;敗;敔;敖;敓ʀ;DUduᢡᢢᢤᢦᢨ敐;敦;敩;敤;敧ȀLRlrᢳᢵᢷᢹ;敝;敚;敜;教΀;HLRhlrᣊᣋᣍᣏᣑᣓᣕ救;敬;散;敠;敫;敢;敟ox;槉ȀLRlrᣤᣦᣨᣪ;敕;敒;攐;攌ʀ;DUduڽ᣷᣹᣻᣽;敥;敨;攬;攴inus;抟lus;択imes;抠ȀLRlrᤙᤛᤝ᤟;敛;敘;攘;攔΀;HLRhlrᤰᤱᤳᤵᤷ᤻᤹攂;敪;敡;敞;攼;攤;攜Āevģ᥂bar耻¦䂦Ȁceioᥑᥖᥚᥠr;쀀𝒷mi;恏mĀ;e᜚᜜lƀ;bhᥨᥩᥫ䁜;槅sub;柈Ŭᥴ᥾lĀ;e᥹᥺怢t»᥺pƀ;Eeįᦅᦇ;檮Ā;qۜۛೡᦧ\0᧨ᨑᨕᨲ\0ᨷᩐ\0\0᪴\0\0᫁\0\0ᬡᬮ᭍᭒\0᯽\0ᰌƀcpr᦭ᦲ᧝ute;䄇̀;abcdsᦿᧀᧄ᧊᧕᧙戩nd;橄rcup;橉Āau᧏᧒p;橋p;橇ot;橀;쀀∩︀Āeo᧢᧥t;恁îړȀaeiu᧰᧻ᨁᨅǰ᧵\0᧸s;橍on;䄍dil耻ç䃧rc;䄉psĀ;sᨌᨍ橌m;橐ot;䄋ƀdmnᨛᨠᨦil肻¸ƭptyv;榲t脀¢;eᨭᨮ䂢räƲr;쀀𝔠ƀceiᨽᩀᩍy;䑇ckĀ;mᩇᩈ朓ark»ᩈ;䏇r΀;Ecefms᩟᩠ᩢᩫ᪤᪪᪮旋;槃ƀ;elᩩᩪᩭ䋆q;扗eɡᩴ\0\0᪈rrowĀlr᩼᪁eft;憺ight;憻ʀRSacd᪒᪔᪖᪚᪟»ཇ;擈st;抛irc;抚ash;抝nint;樐id;櫯cir;槂ubsĀ;u᪻᪼晣it»᪼ˬ᫇᫔᫺\0ᬊonĀ;eᫍᫎ䀺Ā;qÇÆɭ᫙\0\0᫢aĀ;t᫞᫟䀬;䁀ƀ;fl᫨᫩᫫戁îᅠeĀmx᫱᫶ent»᫩eóɍǧ᫾\0ᬇĀ;dኻᬂot;橭nôɆƀfryᬐᬔᬗ;쀀𝕔oäɔ脀©;sŕᬝr;愗Āaoᬥᬩrr;憵ss;朗Ācuᬲᬷr;쀀𝒸Ābpᬼ᭄Ā;eᭁᭂ櫏;櫑Ā;eᭉᭊ櫐;櫒dot;拯΀delprvw᭠᭬᭷ᮂᮬᯔ᯹arrĀlr᭨᭪;椸;椵ɰ᭲\0\0᭵r;拞c;拟arrĀ;p᭿ᮀ憶;椽̀;bcdosᮏᮐᮖᮡᮥᮨ截rcap;橈Āauᮛᮞp;橆p;橊ot;抍r;橅;쀀∪︀Ȁalrv᮵ᮿᯞᯣrrĀ;mᮼᮽ憷;椼yƀevwᯇᯔᯘqɰᯎ\0\0ᯒreã᭳uã᭵ee;拎edge;拏en耻¤䂤earrowĀlrᯮ᯳eft»ᮀight»ᮽeäᯝĀciᰁᰇoninôǷnt;戱lcty;挭ঀAHabcdefhijlorstuwz᰸᰻᰿ᱝᱩᱵᲊᲞᲬᲷ᳻᳿ᴍᵻᶑᶫᶻ᷆᷍rò΁ar;楥Ȁglrs᱈ᱍ᱒᱔ger;怠eth;愸òᄳhĀ;vᱚᱛ怐»ऊūᱡᱧarow;椏aã̕Āayᱮᱳron;䄏;䐴ƀ;ao̲ᱼᲄĀgrʿᲁr;懊tseq;橷ƀglmᲑᲔᲘ耻°䂰ta;䎴ptyv;榱ĀirᲣᲨsht;楿;쀀𝔡arĀlrᲳᲵ»ࣜ»သʀaegsv᳂͸᳖᳜᳠mƀ;oș᳊᳔ndĀ;ș᳑uit;晦amma;䏝in;拲ƀ;io᳧᳨᳸䃷de脀÷;o᳧ᳰntimes;拇nø᳷cy;䑒cɯᴆ\0\0ᴊrn;挞op;挍ʀlptuwᴘᴝᴢᵉᵕlar;䀤f;쀀𝕕ʀ;emps̋ᴭᴷᴽᵂqĀ;d͒ᴳot;扑inus;戸lus;戔quare;抡blebarwedgåúnƀadhᄮᵝᵧownarrowóᲃarpoonĀlrᵲᵶefôᲴighôᲶŢᵿᶅkaro÷གɯᶊ\0\0ᶎrn;挟op;挌ƀcotᶘᶣᶦĀryᶝᶡ;쀀𝒹;䑕l;槶rok;䄑Ādrᶰᶴot;拱iĀ;fᶺ᠖斿Āah᷀᷃ròЩaòྦangle;榦Āci᷒ᷕy;䑟grarr;柿ऀDacdefglmnopqrstuxḁḉḙḸոḼṉṡṾấắẽỡἪἷὄ὎὚ĀDoḆᴴoôᲉĀcsḎḔute耻é䃩ter;橮ȀaioyḢḧḱḶron;䄛rĀ;cḭḮ扖耻ê䃪lon;払;䑍ot;䄗ĀDrṁṅot;扒;쀀𝔢ƀ;rsṐṑṗ檚ave耻è䃨Ā;dṜṝ檖ot;檘Ȁ;ilsṪṫṲṴ檙nters;揧;愓Ā;dṹṺ檕ot;檗ƀapsẅẉẗcr;䄓tyƀ;svẒẓẕ戅et»ẓpĀ1;ẝẤĳạả;怄;怅怃ĀgsẪẬ;䅋p;怂ĀgpẴẸon;䄙f;쀀𝕖ƀalsỄỎỒrĀ;sỊị拕l;槣us;橱iƀ;lvỚớở䎵on»ớ;䏵ȀcsuvỪỳἋἣĀioữḱrc»Ḯɩỹ\0\0ỻíՈantĀglἂἆtr»ṝess»Ṻƀaeiἒ἖Ἒls;䀽st;扟vĀ;DȵἠD;橸parsl;槥ĀDaἯἳot;打rr;楱ƀcdiἾὁỸr;愯oô͒ĀahὉὋ;䎷耻ð䃰Āmrὓὗl耻ë䃫o;悬ƀcipὡὤὧl;䀡sôծĀeoὬὴctatioîՙnentialåչৡᾒ\0ᾞ\0ᾡᾧ\0\0ῆῌ\0ΐ\0ῦῪ \0 ⁚llingdotseñṄy;䑄male;晀ƀilrᾭᾳ῁lig;耀ﬃɩᾹ\0\0᾽g;耀ﬀig;耀ﬄ;쀀𝔣lig;耀ﬁlig;쀀fjƀaltῙ῜ῡt;晭ig;耀ﬂns;斱of;䆒ǰ΅\0ῳf;쀀𝕗ĀakֿῷĀ;vῼ´拔;櫙artint;樍Āao‌⁕Ācs‑⁒α‚‰‸⁅⁈\0⁐β•‥‧‪‬\0‮耻½䂽;慓耻¼䂼;慕;慙;慛Ƴ‴\0‶;慔;慖ʴ‾⁁\0\0⁃耻¾䂾;慗;慜5;慘ƶ⁌\0⁎;慚;慝8;慞l;恄wn;挢cr;쀀𝒻ࢀEabcdefgijlnorstv₂₉₟₥₰₴⃰⃵⃺⃿℃ℒℸ̗ℾ⅒↞Ā;lٍ₇;檌ƀcmpₐₕ₝ute;䇵maĀ;dₜ᳚䎳;檆reve;䄟Āiy₪₮rc;䄝;䐳ot;䄡Ȁ;lqsؾق₽⃉ƀ;qsؾٌ⃄lanô٥Ȁ;cdl٥⃒⃥⃕c;檩otĀ;o⃜⃝檀Ā;l⃢⃣檂;檄Ā;e⃪⃭쀀⋛︀s;檔r;쀀𝔤Ā;gٳ؛mel;愷cy;䑓Ȁ;Eajٚℌℎℐ;檒;檥;檤ȀEaesℛℝ℩ℴ;扩pĀ;p℣ℤ檊rox»ℤĀ;q℮ℯ檈Ā;q℮ℛim;拧pf;쀀𝕘Āci⅃ⅆr;愊mƀ;el٫ⅎ⅐;檎;檐茀>;cdlqr׮ⅠⅪⅮⅳⅹĀciⅥⅧ;檧r;橺ot;拗Par;榕uest;橼ʀadelsↄⅪ←ٖ↛ǰ↉\0↎proø₞r;楸qĀlqؿ↖lesó₈ií٫Āen↣↭rtneqq;쀀≩︀Å↪ԀAabcefkosy⇄⇇⇱⇵⇺∘∝∯≨≽ròΠȀilmr⇐⇔⇗⇛rsðᒄf»․ilôکĀdr⇠⇤cy;䑊ƀ;cwࣴ⇫⇯ir;楈;憭ar;意irc;䄥ƀalr∁∎∓rtsĀ;u∉∊晥it»∊lip;怦con;抹r;쀀𝔥sĀew∣∩arow;椥arow;椦ʀamopr∺∾≃≞≣rr;懿tht;戻kĀlr≉≓eftarrow;憩ightarrow;憪f;쀀𝕙bar;怕ƀclt≯≴≸r;쀀𝒽asè⇴rok;䄧Ābp⊂⊇ull;恃hen»ᱛૡ⊣\0⊪\0⊸⋅⋎\0⋕⋳\0\0⋸⌢⍧⍢⍿\0⎆⎪⎴cute耻í䃭ƀ;iyݱ⊰⊵rc耻î䃮;䐸Ācx⊼⊿y;䐵cl耻¡䂡ĀfrΟ⋉;쀀𝔦rave耻ì䃬Ȁ;inoܾ⋝⋩⋮Āin⋢⋦nt;樌t;戭fin;槜ta;愩lig;䄳ƀaop⋾⌚⌝ƀcgt⌅⌈⌗r;䄫ƀelpܟ⌏⌓inåގarôܠh;䄱f;抷ed;䆵ʀ;cfotӴ⌬⌱⌽⍁are;愅inĀ;t⌸⌹戞ie;槝doô⌙ʀ;celpݗ⍌⍐⍛⍡al;抺Āgr⍕⍙eróᕣã⍍arhk;樗rod;樼Ȁcgpt⍯⍲⍶⍻y;䑑on;䄯f;쀀𝕚a;䎹uest耻¿䂿Āci⎊⎏r;쀀𝒾nʀ;EdsvӴ⎛⎝⎡ӳ;拹ot;拵Ā;v⎦⎧拴;拳Ā;iݷ⎮lde;䄩ǫ⎸\0⎼cy;䑖l耻ï䃯̀cfmosu⏌⏗⏜⏡⏧⏵Āiy⏑⏕rc;䄵;䐹r;쀀𝔧ath;䈷pf;쀀𝕛ǣ⏬\0⏱r;쀀𝒿rcy;䑘kcy;䑔Ѐacfghjos␋␖␢␧␭␱␵␻ppaĀ;v␓␔䎺;䏰Āey␛␠dil;䄷;䐺r;쀀𝔨reen;䄸cy;䑅cy;䑜pf;쀀𝕜cr;쀀𝓀஀ABEHabcdefghjlmnoprstuv⑰⒁⒆⒍⒑┎┽╚▀♎♞♥♹♽⚚⚲⛘❝❨➋⟀⠁⠒ƀart⑷⑺⑼rò৆òΕail;椛arr;椎Ā;gঔ⒋;檋ar;楢ॣ⒥\0⒪\0⒱\0\0\0\0\0⒵Ⓔ\0ⓆⓈⓍ\0⓹ute;䄺mptyv;榴raîࡌbda;䎻gƀ;dlࢎⓁⓃ;榑åࢎ;檅uo耻«䂫rЀ;bfhlpst࢙ⓞⓦⓩ⓫⓮⓱⓵Ā;f࢝ⓣs;椟s;椝ë≒p;憫l;椹im;楳l;憢ƀ;ae⓿─┄檫il;椙Ā;s┉┊檭;쀀⪭︀ƀabr┕┙┝rr;椌rk;杲Āak┢┬cĀek┨┪;䁻;䁛Āes┱┳;榋lĀdu┹┻;榏;榍Ȁaeuy╆╋╖╘ron;䄾Ādi═╔il;䄼ìࢰâ┩;䐻Ȁcqrs╣╦╭╽a;椶uoĀ;rนᝆĀdu╲╷har;楧shar;楋h;憲ʀ;fgqs▋▌উ◳◿扤tʀahlrt▘▤▷◂◨rrowĀ;t࢙□aé⓶arpoonĀdu▯▴own»њp»०eftarrows;懇ightƀahs◍◖◞rrowĀ;sࣴࢧarpoonó྘quigarro÷⇰hreetimes;拋ƀ;qs▋ও◺lanôবʀ;cdgsব☊☍☝☨c;檨otĀ;o☔☕橿Ā;r☚☛檁;檃Ā;e☢☥쀀⋚︀s;檓ʀadegs☳☹☽♉♋pproøⓆot;拖qĀgq♃♅ôউgtò⒌ôছiíলƀilr♕࣡♚sht;楼;쀀𝔩Ā;Eজ♣;檑š♩♶rĀdu▲♮Ā;l॥♳;楪lk;斄cy;䑙ʀ;achtੈ⚈⚋⚑⚖rò◁orneòᴈard;楫ri;旺Āio⚟⚤dot;䅀ustĀ;a⚬⚭掰che»⚭ȀEaes⚻⚽⛉⛔;扨pĀ;p⛃⛄檉rox»⛄Ā;q⛎⛏檇Ā;q⛎⚻im;拦Ѐabnoptwz⛩⛴⛷✚✯❁❇❐Ānr⛮⛱g;柬r;懽rëࣁgƀlmr⛿✍✔eftĀar০✇ightá৲apsto;柼ightá৽parrowĀlr✥✩efô⓭ight;憬ƀafl✶✹✽r;榅;쀀𝕝us;樭imes;樴š❋❏st;戗áፎƀ;ef❗❘᠀旊nge»❘arĀ;l❤❥䀨t;榓ʀachmt❳❶❼➅➇ròࢨorneòᶌarĀ;d྘➃;業;怎ri;抿̀achiqt➘➝ੀ➢➮➻quo;怹r;쀀𝓁mƀ;egল➪➬;檍;檏Ābu┪➳oĀ;rฟ➹;怚rok;䅂萀<;cdhilqrࠫ⟒☹⟜⟠⟥⟪⟰Āci⟗⟙;檦r;橹reå◲mes;拉arr;楶uest;橻ĀPi⟵⟹ar;榖ƀ;ef⠀भ᠛旃rĀdu⠇⠍shar;楊har;楦Āen⠗⠡rtneqq;쀀≨︀Å⠞܀Dacdefhilnopsu⡀⡅⢂⢎⢓⢠⢥⢨⣚⣢⣤ઃ⣳⤂Dot;戺Ȁclpr⡎⡒⡣⡽r耻¯䂯Āet⡗⡙;時Ā;e⡞⡟朠se»⡟Ā;sျ⡨toȀ;dluျ⡳⡷⡻owîҌefôएðᏑker;斮Āoy⢇⢌mma;権;䐼ash;怔asuredangle»ᘦr;쀀𝔪o;愧ƀcdn⢯⢴⣉ro耻µ䂵Ȁ;acdᑤ⢽⣀⣄sôᚧir;櫰ot肻·Ƶusƀ;bd⣒ᤃ⣓戒Ā;uᴼ⣘;横ţ⣞⣡p;櫛ò−ðઁĀdp⣩⣮els;抧f;쀀𝕞Āct⣸⣽r;쀀𝓂pos»ᖝƀ;lm⤉⤊⤍䎼timap;抸ఀGLRVabcdefghijlmoprstuvw⥂⥓⥾⦉⦘⧚⧩⨕⨚⩘⩝⪃⪕⪤⪨⬄⬇⭄⭿⮮ⰴⱧⱼ⳩Āgt⥇⥋;쀀⋙̸Ā;v⥐௏쀀≫⃒ƀelt⥚⥲⥶ftĀar⥡⥧rrow;懍ightarrow;懎;쀀⋘̸Ā;v⥻ే쀀≪⃒ightarrow;懏ĀDd⦎⦓ash;抯ash;抮ʀbcnpt⦣⦧⦬⦱⧌la»˞ute;䅄g;쀀∠⃒ʀ;Eiop඄⦼⧀⧅⧈;쀀⩰̸d;쀀≋̸s;䅉roø඄urĀ;a⧓⧔普lĀ;s⧓ସǳ⧟\0⧣p肻 ଷmpĀ;e௹ఀʀaeouy⧴⧾⨃⨐⨓ǰ⧹\0⧻;橃on;䅈dil;䅆ngĀ;dൾ⨊ot;쀀⩭̸p;橂;䐽ash;怓΀;Aadqsxஒ⨩⨭⨻⩁⩅⩐rr;懗rĀhr⨳⨶k;椤Ā;oᏲᏰot;쀀≐̸uiöୣĀei⩊⩎ar;椨í஘istĀ;s஠டr;쀀𝔫ȀEest௅⩦⩹⩼ƀ;qs஼⩭௡ƀ;qs஼௅⩴lanô௢ií௪Ā;rஶ⪁»ஷƀAap⪊⪍⪑rò⥱rr;憮ar;櫲ƀ;svྍ⪜ྌĀ;d⪡⪢拼;拺cy;䑚΀AEadest⪷⪺⪾⫂⫅⫶⫹rò⥦;쀀≦̸rr;憚r;急Ȁ;fqs఻⫎⫣⫯tĀar⫔⫙rro÷⫁ightarro÷⪐ƀ;qs఻⪺⫪lanôౕĀ;sౕ⫴»శiíౝĀ;rవ⫾iĀ;eచథiäඐĀpt⬌⬑f;쀀𝕟膀¬;in⬙⬚⬶䂬nȀ;Edvஉ⬤⬨⬮;쀀⋹̸ot;쀀⋵̸ǡஉ⬳⬵;拷;拶iĀ;vಸ⬼ǡಸ⭁⭃;拾;拽ƀaor⭋⭣⭩rȀ;ast୻⭕⭚⭟lleì୻l;쀀⫽⃥;쀀∂̸lint;樔ƀ;ceಒ⭰⭳uåಥĀ;cಘ⭸Ā;eಒ⭽ñಘȀAait⮈⮋⮝⮧rò⦈rrƀ;cw⮔⮕⮙憛;쀀⤳̸;쀀↝̸ghtarrow»⮕riĀ;eೋೖ΀chimpqu⮽⯍⯙⬄୸⯤⯯Ȁ;cerല⯆ഷ⯉uå൅;쀀𝓃ortɭ⬅\0\0⯖ará⭖mĀ;e൮⯟Ā;q൴൳suĀbp⯫⯭å೸åഋƀbcp⯶ⰑⰙȀ;Ees⯿ⰀഢⰄ抄;쀀⫅̸etĀ;eഛⰋqĀ;qണⰀcĀ;eലⰗñസȀ;EesⰢⰣൟⰧ抅;쀀⫆̸etĀ;e൘ⰮqĀ;qൠⰣȀgilrⰽⰿⱅⱇìௗlde耻ñ䃱çృiangleĀlrⱒⱜeftĀ;eచⱚñదightĀ;eೋⱥñ೗Ā;mⱬⱭ䎽ƀ;esⱴⱵⱹ䀣ro;愖p;怇ҀDHadgilrsⲏⲔⲙⲞⲣⲰⲶⳓⳣash;抭arr;椄p;쀀≍⃒ash;抬ĀetⲨⲬ;쀀≥⃒;쀀>⃒nfin;槞ƀAetⲽⳁⳅrr;椂;쀀≤⃒Ā;rⳊⳍ쀀<⃒ie;쀀⊴⃒ĀAtⳘⳜrr;椃rie;쀀⊵⃒im;쀀∼⃒ƀAan⳰⳴ⴂrr;懖rĀhr⳺⳽k;椣Ā;oᏧᏥear;椧ቓ᪕\0\0\0\0\0\0\0\0\0\0\0\0\0ⴭ\0ⴸⵈⵠⵥ⵲ⶄᬇ\0\0ⶍⶫ\0ⷈⷎ\0ⷜ⸙⸫⸾⹃Ācsⴱ᪗ute耻ó䃳ĀiyⴼⵅrĀ;c᪞ⵂ耻ô䃴;䐾ʀabios᪠ⵒⵗǈⵚlac;䅑v;樸old;榼lig;䅓Ācr⵩⵭ir;榿;쀀𝔬ͯ⵹\0\0⵼\0ⶂn;䋛ave耻ò䃲;槁Ābmⶈ෴ar;榵Ȁacitⶕ⶘ⶥⶨrò᪀Āir⶝ⶠr;榾oss;榻nå๒;槀ƀaeiⶱⶵⶹcr;䅍ga;䏉ƀcdnⷀⷅǍron;䎿;榶pf;쀀𝕠ƀaelⷔ⷗ǒr;榷rp;榹΀;adiosvⷪⷫⷮ⸈⸍⸐⸖戨rò᪆Ȁ;efmⷷⷸ⸂⸅橝rĀ;oⷾⷿ愴f»ⷿ耻ª䂪耻º䂺gof;抶r;橖lope;橗;橛ƀclo⸟⸡⸧ò⸁ash耻ø䃸l;折iŬⸯ⸴de耻õ䃵esĀ;aǛ⸺s;樶ml耻ö䃶bar;挽ૡ⹞\0⹽\0⺀⺝\0⺢⺹\0\0⻋ຜ\0⼓\0\0⼫⾼\0⿈rȀ;astЃ⹧⹲຅脀¶;l⹭⹮䂶leìЃɩ⹸\0\0⹻m;櫳;櫽y;䐿rʀcimpt⺋⺏⺓ᡥ⺗nt;䀥od;䀮il;怰enk;怱r;쀀𝔭ƀimo⺨⺰⺴Ā;v⺭⺮䏆;䏕maô੶ne;明ƀ;tv⺿⻀⻈䏀chfork»´;䏖Āau⻏⻟nĀck⻕⻝kĀ;h⇴⻛;愎ö⇴sҀ;abcdemst⻳⻴ᤈ⻹⻽⼄⼆⼊⼎䀫cir;樣ir;樢Āouᵀ⼂;樥;橲n肻±ຝim;樦wo;樧ƀipu⼙⼠⼥ntint;樕f;쀀𝕡nd耻£䂣Ԁ;Eaceinosu່⼿⽁⽄⽇⾁⾉⾒⽾⾶;檳p;檷uå໙Ā;c໎⽌̀;acens່⽙⽟⽦⽨⽾pproø⽃urlyeñ໙ñ໎ƀaes⽯⽶⽺pprox;檹qq;檵im;拨iíໟmeĀ;s⾈ຮ怲ƀEas⽸⾐⽺ð⽵ƀdfp໬⾙⾯ƀals⾠⾥⾪lar;挮ine;挒urf;挓Ā;t໻⾴ï໻rel;抰Āci⿀⿅r;쀀𝓅;䏈ncsp;怈̀fiopsu⿚⋢⿟⿥⿫⿱r;쀀𝔮pf;쀀𝕢rime;恗cr;쀀𝓆ƀaeo⿸〉〓tĀei⿾々rnionóڰnt;樖stĀ;e【】䀿ñἙô༔઀ABHabcdefhilmnoprstux぀けさすムㄎㄫㅇㅢㅲㆎ㈆㈕㈤㈩㉘㉮㉲㊐㊰㊷ƀartぇおがròႳòϝail;検aròᱥar;楤΀cdenqrtとふへみわゔヌĀeuねぱ;쀀∽̱te;䅕iãᅮmptyv;榳gȀ;del࿑らるろ;榒;榥å࿑uo耻»䂻rր;abcfhlpstw࿜ガクシスゼゾダッデナp;極Ā;f࿠ゴs;椠;椳s;椞ë≝ð✮l;楅im;楴l;憣;憝Āaiパフil;椚oĀ;nホボ戶aló༞ƀabrョリヮrò៥rk;杳ĀakンヽcĀekヹ・;䁽;䁝Āes㄂㄄;榌lĀduㄊㄌ;榎;榐Ȁaeuyㄗㄜㄧㄩron;䅙Ādiㄡㄥil;䅗ì࿲âヺ;䑀Ȁclqsㄴㄷㄽㅄa;椷dhar;楩uoĀ;rȎȍh;憳ƀacgㅎㅟངlȀ;ipsླྀㅘㅛႜnåႻarôྩt;断ƀilrㅩဣㅮsht;楽;쀀𝔯ĀaoㅷㆆrĀduㅽㅿ»ѻĀ;l႑ㆄ;楬Ā;vㆋㆌ䏁;䏱ƀgns㆕ㇹㇼht̀ahlrstㆤㆰ㇂㇘㇤㇮rrowĀ;t࿜ㆭaéトarpoonĀduㆻㆿowîㅾp»႒eftĀah㇊㇐rrowó࿪arpoonóՑightarrows;應quigarro÷ニhreetimes;拌g;䋚ingdotseñἲƀahm㈍㈐㈓rò࿪aòՑ;怏oustĀ;a㈞㈟掱che»㈟mid;櫮Ȁabpt㈲㈽㉀㉒Ānr㈷㈺g;柭r;懾rëဃƀafl㉇㉊㉎r;榆;쀀𝕣us;樮imes;樵Āap㉝㉧rĀ;g㉣㉤䀩t;榔olint;樒arò㇣Ȁachq㉻㊀Ⴜ㊅quo;怺r;쀀𝓇Ābu・㊊oĀ;rȔȓƀhir㊗㊛㊠reåㇸmes;拊iȀ;efl㊪ၙᠡ㊫方tri;槎luhar;楨;愞ൡ㋕㋛㋟㌬㌸㍱\0㍺㎤\0\0㏬㏰\0㐨㑈㑚㒭㒱㓊㓱\0㘖\0\0㘳cute;䅛quï➺Ԁ;Eaceinpsyᇭ㋳㋵㋿㌂㌋㌏㌟㌦㌩;檴ǰ㋺\0㋼;檸on;䅡uåᇾĀ;dᇳ㌇il;䅟rc;䅝ƀEas㌖㌘㌛;檶p;檺im;择olint;樓iíሄ;䑁otƀ;be㌴ᵇ㌵担;橦΀Aacmstx㍆㍊㍗㍛㍞㍣㍭rr;懘rĀhr㍐㍒ë∨Ā;oਸ਼਴t耻§䂧i;䀻war;椩mĀin㍩ðnuóñt;朶rĀ;o㍶⁕쀀𝔰Ȁacoy㎂㎆㎑㎠rp;景Āhy㎋㎏cy;䑉;䑈rtɭ㎙\0\0㎜iäᑤaraì⹯耻­䂭Āgm㎨㎴maƀ;fv㎱㎲㎲䏃;䏂Ѐ;deglnprካ㏅㏉㏎㏖㏞㏡㏦ot;橪Ā;q኱ኰĀ;E㏓㏔檞;檠Ā;E㏛㏜檝;檟e;扆lus;樤arr;楲aròᄽȀaeit㏸㐈㐏㐗Āls㏽㐄lsetmé㍪hp;樳parsl;槤Ādlᑣ㐔e;挣Ā;e㐜㐝檪Ā;s㐢㐣檬;쀀⪬︀ƀflp㐮㐳㑂tcy;䑌Ā;b㐸㐹䀯Ā;a㐾㐿槄r;挿f;쀀𝕤aĀdr㑍ЂesĀ;u㑔㑕晠it»㑕ƀcsu㑠㑹㒟Āau㑥㑯pĀ;sᆈ㑫;쀀⊓︀pĀ;sᆴ㑵;쀀⊔︀uĀbp㑿㒏ƀ;esᆗᆜ㒆etĀ;eᆗ㒍ñᆝƀ;esᆨᆭ㒖etĀ;eᆨ㒝ñᆮƀ;afᅻ㒦ְrť㒫ֱ»ᅼaròᅈȀcemt㒹㒾㓂㓅r;쀀𝓈tmîñiì㐕aræᆾĀar㓎㓕rĀ;f㓔ឿ昆Āan㓚㓭ightĀep㓣㓪psiloîỠhé⺯s»⡒ʀbcmnp㓻㕞ሉ㖋㖎Ҁ;Edemnprs㔎㔏㔑㔕㔞㔣㔬㔱㔶抂;櫅ot;檽Ā;dᇚ㔚ot;櫃ult;櫁ĀEe㔨㔪;櫋;把lus;檿arr;楹ƀeiu㔽㕒㕕tƀ;en㔎㕅㕋qĀ;qᇚ㔏eqĀ;q㔫㔨m;櫇Ābp㕚㕜;櫕;櫓c̀;acensᇭ㕬㕲㕹㕻㌦pproø㋺urlyeñᇾñᇳƀaes㖂㖈㌛pproø㌚qñ㌗g;晪ڀ123;Edehlmnps㖩㖬㖯ሜ㖲㖴㗀㗉㗕㗚㗟㗨㗭耻¹䂹耻²䂲耻³䂳;櫆Āos㖹㖼t;檾ub;櫘Ā;dሢ㗅ot;櫄sĀou㗏㗒l;柉b;櫗arr;楻ult;櫂ĀEe㗤㗦;櫌;抋lus;櫀ƀeiu㗴㘉㘌tƀ;enሜ㗼㘂qĀ;qሢ㖲eqĀ;q㗧㗤m;櫈Ābp㘑㘓;櫔;櫖ƀAan㘜㘠㘭rr;懙rĀhr㘦㘨ë∮Ā;oਫ਩war;椪lig耻ß䃟௡㙑㙝㙠ዎ㙳㙹\0㙾㛂\0\0\0\0\0㛛㜃\0㜉㝬\0\0\0㞇ɲ㙖\0\0㙛get;挖;䏄rë๟ƀaey㙦㙫㙰ron;䅥dil;䅣;䑂lrec;挕r;쀀𝔱Ȁeiko㚆㚝㚵㚼ǲ㚋\0㚑eĀ4fኄኁaƀ;sv㚘㚙㚛䎸ym;䏑Ācn㚢㚲kĀas㚨㚮pproø዁im»ኬsðኞĀas㚺㚮ð዁rn耻þ䃾Ǭ̟㛆⋧es膀×;bd㛏㛐㛘䃗Ā;aᤏ㛕r;樱;樰ƀeps㛡㛣㜀á⩍Ȁ;bcf҆㛬㛰㛴ot;挶ir;櫱Ā;o㛹㛼쀀𝕥rk;櫚á㍢rime;怴ƀaip㜏㜒㝤dåቈ΀adempst㜡㝍㝀㝑㝗㝜㝟ngleʀ;dlqr㜰㜱㜶㝀㝂斵own»ᶻeftĀ;e⠀㜾ñम;扜ightĀ;e㊪㝋ñၚot;旬inus;樺lus;樹b;槍ime;樻ezium;揢ƀcht㝲㝽㞁Āry㝷㝻;쀀𝓉;䑆cy;䑛rok;䅧Āio㞋㞎xô᝷headĀlr㞗㞠eftarro÷ࡏightarrow»ཝऀAHabcdfghlmoprstuw㟐㟓㟗㟤㟰㟼㠎㠜㠣㠴㡑㡝㡫㢩㣌㣒㣪㣶ròϭar;楣Ācr㟜㟢ute耻ú䃺òᅐrǣ㟪\0㟭y;䑞ve;䅭Āiy㟵㟺rc耻û䃻;䑃ƀabh㠃㠆㠋ròᎭlac;䅱aòᏃĀir㠓㠘sht;楾;쀀𝔲rave耻ù䃹š㠧㠱rĀlr㠬㠮»ॗ»ႃlk;斀Āct㠹㡍ɯ㠿\0\0㡊rnĀ;e㡅㡆挜r»㡆op;挏ri;旸Āal㡖㡚cr;䅫肻¨͉Āgp㡢㡦on;䅳f;쀀𝕦̀adhlsuᅋ㡸㡽፲㢑㢠ownáᎳarpoonĀlr㢈㢌efô㠭ighô㠯iƀ;hl㢙㢚㢜䏅»ᏺon»㢚parrows;懈ƀcit㢰㣄㣈ɯ㢶\0\0㣁rnĀ;e㢼㢽挝r»㢽op;挎ng;䅯ri;旹cr;쀀𝓊ƀdir㣙㣝㣢ot;拰lde;䅩iĀ;f㜰㣨»᠓Āam㣯㣲rò㢨l耻ü䃼angle;榧ހABDacdeflnoprsz㤜㤟㤩㤭㦵㦸㦽㧟㧤㧨㧳㧹㧽㨁㨠ròϷarĀ;v㤦㤧櫨;櫩asèϡĀnr㤲㤷grt;榜΀eknprst㓣㥆㥋㥒㥝㥤㦖appá␕othinçẖƀhir㓫⻈㥙opô⾵Ā;hᎷ㥢ïㆍĀiu㥩㥭gmá㎳Ābp㥲㦄setneqĀ;q㥽㦀쀀⊊︀;쀀⫋︀setneqĀ;q㦏㦒쀀⊋︀;쀀⫌︀Āhr㦛㦟etá㚜iangleĀlr㦪㦯eft»थight»ၑy;䐲ash»ံƀelr㧄㧒㧗ƀ;beⷪ㧋㧏ar;抻q;扚lip;拮Ābt㧜ᑨaòᑩr;쀀𝔳tré㦮suĀbp㧯㧱»ജ»൙pf;쀀𝕧roð໻tré㦴Ācu㨆㨋r;쀀𝓋Ābp㨐㨘nĀEe㦀㨖»㥾nĀEe㦒㨞»㦐igzag;榚΀cefoprs㨶㨻㩖㩛㩔㩡㩪irc;䅵Ādi㩀㩑Ābg㩅㩉ar;機eĀ;qᗺ㩏;扙erp;愘r;쀀𝔴pf;쀀𝕨Ā;eᑹ㩦atèᑹcr;쀀𝓌ૣណ㪇\0㪋\0㪐㪛\0\0㪝㪨㪫㪯\0\0㫃㫎\0㫘ៜ៟tré៑r;쀀𝔵ĀAa㪔㪗ròσrò৶;䎾ĀAa㪡㪤ròθrò৫að✓is;拻ƀdptឤ㪵㪾Āfl㪺ឩ;쀀𝕩imåឲĀAa㫇㫊ròώròਁĀcq㫒ីr;쀀𝓍Āpt៖㫜ré។Ѐacefiosu㫰㫽㬈㬌㬑㬕㬛㬡cĀuy㫶㫻te耻ý䃽;䑏Āiy㬂㬆rc;䅷;䑋n耻¥䂥r;쀀𝔶cy;䑗pf;쀀𝕪cr;쀀𝓎Ācm㬦㬩y;䑎l耻ÿ䃿Ԁacdefhiosw㭂㭈㭔㭘㭤㭩㭭㭴㭺㮀cute;䅺Āay㭍㭒ron;䅾;䐷ot;䅼Āet㭝㭡træᕟa;䎶r;쀀𝔷cy;䐶grarr;懝pf;쀀𝕫cr;쀀𝓏Ājn㮅㮇;怍j;怌'.split("").map((c) => c.charCodeAt(0))
);
const decodeMap = /* @__PURE__ */ new Map([
  [0, 65533],
  // C1 Unicode control character reference replacements
  [128, 8364],
  [130, 8218],
  [131, 402],
  [132, 8222],
  [133, 8230],
  [134, 8224],
  [135, 8225],
  [136, 710],
  [137, 8240],
  [138, 352],
  [139, 8249],
  [140, 338],
  [142, 381],
  [145, 8216],
  [146, 8217],
  [147, 8220],
  [148, 8221],
  [149, 8226],
  [150, 8211],
  [151, 8212],
  [152, 732],
  [153, 8482],
  [154, 353],
  [155, 8250],
  [156, 339],
  [158, 382],
  [159, 376]
]);
function replaceCodePoint(codePoint) {
  var _a2;
  if (codePoint >= 55296 && codePoint <= 57343 || codePoint > 1114111) {
    return 65533;
  }
  return (_a2 = decodeMap.get(codePoint)) !== null && _a2 !== void 0 ? _a2 : codePoint;
}
var CharCodes$1;
(function(CharCodes2) {
  CharCodes2[CharCodes2["NUM"] = 35] = "NUM";
  CharCodes2[CharCodes2["SEMI"] = 59] = "SEMI";
  CharCodes2[CharCodes2["EQUALS"] = 61] = "EQUALS";
  CharCodes2[CharCodes2["ZERO"] = 48] = "ZERO";
  CharCodes2[CharCodes2["NINE"] = 57] = "NINE";
  CharCodes2[CharCodes2["LOWER_A"] = 97] = "LOWER_A";
  CharCodes2[CharCodes2["LOWER_F"] = 102] = "LOWER_F";
  CharCodes2[CharCodes2["LOWER_X"] = 120] = "LOWER_X";
  CharCodes2[CharCodes2["LOWER_Z"] = 122] = "LOWER_Z";
  CharCodes2[CharCodes2["UPPER_A"] = 65] = "UPPER_A";
  CharCodes2[CharCodes2["UPPER_F"] = 70] = "UPPER_F";
  CharCodes2[CharCodes2["UPPER_Z"] = 90] = "UPPER_Z";
})(CharCodes$1 || (CharCodes$1 = {}));
const TO_LOWER_BIT = 32;
var BinTrieFlags;
(function(BinTrieFlags2) {
  BinTrieFlags2[BinTrieFlags2["VALUE_LENGTH"] = 49152] = "VALUE_LENGTH";
  BinTrieFlags2[BinTrieFlags2["BRANCH_LENGTH"] = 16256] = "BRANCH_LENGTH";
  BinTrieFlags2[BinTrieFlags2["JUMP_TABLE"] = 127] = "JUMP_TABLE";
})(BinTrieFlags || (BinTrieFlags = {}));
function isNumber(code) {
  return code >= CharCodes$1.ZERO && code <= CharCodes$1.NINE;
}
function isHexadecimalCharacter(code) {
  return code >= CharCodes$1.UPPER_A && code <= CharCodes$1.UPPER_F || code >= CharCodes$1.LOWER_A && code <= CharCodes$1.LOWER_F;
}
function isAsciiAlphaNumeric$1(code) {
  return code >= CharCodes$1.UPPER_A && code <= CharCodes$1.UPPER_Z || code >= CharCodes$1.LOWER_A && code <= CharCodes$1.LOWER_Z || isNumber(code);
}
function isEntityInAttributeInvalidEnd(code) {
  return code === CharCodes$1.EQUALS || isAsciiAlphaNumeric$1(code);
}
var EntityDecoderState;
(function(EntityDecoderState2) {
  EntityDecoderState2[EntityDecoderState2["EntityStart"] = 0] = "EntityStart";
  EntityDecoderState2[EntityDecoderState2["NumericStart"] = 1] = "NumericStart";
  EntityDecoderState2[EntityDecoderState2["NumericDecimal"] = 2] = "NumericDecimal";
  EntityDecoderState2[EntityDecoderState2["NumericHex"] = 3] = "NumericHex";
  EntityDecoderState2[EntityDecoderState2["NamedEntity"] = 4] = "NamedEntity";
})(EntityDecoderState || (EntityDecoderState = {}));
var DecodingMode;
(function(DecodingMode2) {
  DecodingMode2[DecodingMode2["Legacy"] = 0] = "Legacy";
  DecodingMode2[DecodingMode2["Strict"] = 1] = "Strict";
  DecodingMode2[DecodingMode2["Attribute"] = 2] = "Attribute";
})(DecodingMode || (DecodingMode = {}));
class EntityDecoder2 {
  constructor(decodeTree, emitCodePoint, errors) {
    this.decodeTree = decodeTree;
    this.emitCodePoint = emitCodePoint;
    this.errors = errors;
    this.state = EntityDecoderState.EntityStart;
    this.consumed = 1;
    this.result = 0;
    this.treeIndex = 0;
    this.excess = 1;
    this.decodeMode = DecodingMode.Strict;
  }
  /** Resets the instance to make it reusable. */
  startEntity(decodeMode) {
    this.decodeMode = decodeMode;
    this.state = EntityDecoderState.EntityStart;
    this.result = 0;
    this.treeIndex = 0;
    this.excess = 1;
    this.consumed = 1;
  }
  /**
   * Write an entity to the decoder. This can be called multiple times with partial entities.
   * If the entity is incomplete, the decoder will return -1.
   *
   * Mirrors the implementation of `getDecoder`, but with the ability to stop decoding if the
   * entity is incomplete, and resume when the next string is written.
   *
   * @param input The string containing the entity (or a continuation of the entity).
   * @param offset The offset at which the entity begins. Should be 0 if this is not the first call.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  write(input, offset) {
    switch (this.state) {
      case EntityDecoderState.EntityStart: {
        if (input.charCodeAt(offset) === CharCodes$1.NUM) {
          this.state = EntityDecoderState.NumericStart;
          this.consumed += 1;
          return this.stateNumericStart(input, offset + 1);
        }
        this.state = EntityDecoderState.NamedEntity;
        return this.stateNamedEntity(input, offset);
      }
      case EntityDecoderState.NumericStart: {
        return this.stateNumericStart(input, offset);
      }
      case EntityDecoderState.NumericDecimal: {
        return this.stateNumericDecimal(input, offset);
      }
      case EntityDecoderState.NumericHex: {
        return this.stateNumericHex(input, offset);
      }
      case EntityDecoderState.NamedEntity: {
        return this.stateNamedEntity(input, offset);
      }
    }
  }
  /**
   * Switches between the numeric decimal and hexadecimal states.
   *
   * Equivalent to the `Numeric character reference state` in the HTML spec.
   *
   * @param input The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  stateNumericStart(input, offset) {
    if (offset >= input.length) {
      return -1;
    }
    if ((input.charCodeAt(offset) | TO_LOWER_BIT) === CharCodes$1.LOWER_X) {
      this.state = EntityDecoderState.NumericHex;
      this.consumed += 1;
      return this.stateNumericHex(input, offset + 1);
    }
    this.state = EntityDecoderState.NumericDecimal;
    return this.stateNumericDecimal(input, offset);
  }
  addToNumericResult(input, start, end2, base) {
    if (start !== end2) {
      const digitCount = end2 - start;
      this.result = this.result * Math.pow(base, digitCount) + Number.parseInt(input.substr(start, digitCount), base);
      this.consumed += digitCount;
    }
  }
  /**
   * Parses a hexadecimal numeric entity.
   *
   * Equivalent to the `Hexademical character reference state` in the HTML spec.
   *
   * @param input The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  stateNumericHex(input, offset) {
    const startIndex = offset;
    while (offset < input.length) {
      const char = input.charCodeAt(offset);
      if (isNumber(char) || isHexadecimalCharacter(char)) {
        offset += 1;
      } else {
        this.addToNumericResult(input, startIndex, offset, 16);
        return this.emitNumericEntity(char, 3);
      }
    }
    this.addToNumericResult(input, startIndex, offset, 16);
    return -1;
  }
  /**
   * Parses a decimal numeric entity.
   *
   * Equivalent to the `Decimal character reference state` in the HTML spec.
   *
   * @param input The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  stateNumericDecimal(input, offset) {
    const startIndex = offset;
    while (offset < input.length) {
      const char = input.charCodeAt(offset);
      if (isNumber(char)) {
        offset += 1;
      } else {
        this.addToNumericResult(input, startIndex, offset, 10);
        return this.emitNumericEntity(char, 2);
      }
    }
    this.addToNumericResult(input, startIndex, offset, 10);
    return -1;
  }
  /**
   * Validate and emit a numeric entity.
   *
   * Implements the logic from the `Hexademical character reference start
   * state` and `Numeric character reference end state` in the HTML spec.
   *
   * @param lastCp The last code point of the entity. Used to see if the
   *               entity was terminated with a semicolon.
   * @param expectedLength The minimum number of characters that should be
   *                       consumed. Used to validate that at least one digit
   *                       was consumed.
   * @returns The number of characters that were consumed.
   */
  emitNumericEntity(lastCp, expectedLength) {
    var _a2;
    if (this.consumed <= expectedLength) {
      (_a2 = this.errors) === null || _a2 === void 0 ? void 0 : _a2.absenceOfDigitsInNumericCharacterReference(this.consumed);
      return 0;
    }
    if (lastCp === CharCodes$1.SEMI) {
      this.consumed += 1;
    } else if (this.decodeMode === DecodingMode.Strict) {
      return 0;
    }
    this.emitCodePoint(replaceCodePoint(this.result), this.consumed);
    if (this.errors) {
      if (lastCp !== CharCodes$1.SEMI) {
        this.errors.missingSemicolonAfterCharacterReference();
      }
      this.errors.validateNumericCharacterReference(this.result);
    }
    return this.consumed;
  }
  /**
   * Parses a named entity.
   *
   * Equivalent to the `Named character reference state` in the HTML spec.
   *
   * @param input The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  stateNamedEntity(input, offset) {
    const { decodeTree } = this;
    let current = decodeTree[this.treeIndex];
    let valueLength = (current & BinTrieFlags.VALUE_LENGTH) >> 14;
    for (; offset < input.length; offset++, this.excess++) {
      const char = input.charCodeAt(offset);
      this.treeIndex = determineBranch(decodeTree, current, this.treeIndex + Math.max(1, valueLength), char);
      if (this.treeIndex < 0) {
        return this.result === 0 || // If we are parsing an attribute
        this.decodeMode === DecodingMode.Attribute && // We shouldn't have consumed any characters after the entity,
        (valueLength === 0 || // And there should be no invalid characters.
        isEntityInAttributeInvalidEnd(char)) ? 0 : this.emitNotTerminatedNamedEntity();
      }
      current = decodeTree[this.treeIndex];
      valueLength = (current & BinTrieFlags.VALUE_LENGTH) >> 14;
      if (valueLength !== 0) {
        if (char === CharCodes$1.SEMI) {
          return this.emitNamedEntityData(this.treeIndex, valueLength, this.consumed + this.excess);
        }
        if (this.decodeMode !== DecodingMode.Strict) {
          this.result = this.treeIndex;
          this.consumed += this.excess;
          this.excess = 0;
        }
      }
    }
    return -1;
  }
  /**
   * Emit a named entity that was not terminated with a semicolon.
   *
   * @returns The number of characters consumed.
   */
  emitNotTerminatedNamedEntity() {
    var _a2;
    const { result, decodeTree } = this;
    const valueLength = (decodeTree[result] & BinTrieFlags.VALUE_LENGTH) >> 14;
    this.emitNamedEntityData(result, valueLength, this.consumed);
    (_a2 = this.errors) === null || _a2 === void 0 ? void 0 : _a2.missingSemicolonAfterCharacterReference();
    return this.consumed;
  }
  /**
   * Emit a named entity.
   *
   * @param result The index of the entity in the decode tree.
   * @param valueLength The number of bytes in the entity.
   * @param consumed The number of characters consumed.
   *
   * @returns The number of characters consumed.
   */
  emitNamedEntityData(result, valueLength, consumed) {
    const { decodeTree } = this;
    this.emitCodePoint(valueLength === 1 ? decodeTree[result] & ~BinTrieFlags.VALUE_LENGTH : decodeTree[result + 1], consumed);
    if (valueLength === 3) {
      this.emitCodePoint(decodeTree[result + 2], consumed);
    }
    return consumed;
  }
  /**
   * Signal to the parser that the end of the input was reached.
   *
   * Remaining data will be emitted and relevant errors will be produced.
   *
   * @returns The number of characters consumed.
   */
  end() {
    var _a2;
    switch (this.state) {
      case EntityDecoderState.NamedEntity: {
        return this.result !== 0 && (this.decodeMode !== DecodingMode.Attribute || this.result === this.treeIndex) ? this.emitNotTerminatedNamedEntity() : 0;
      }
      // Otherwise, emit a numeric entity if we have one.
      case EntityDecoderState.NumericDecimal: {
        return this.emitNumericEntity(0, 2);
      }
      case EntityDecoderState.NumericHex: {
        return this.emitNumericEntity(0, 3);
      }
      case EntityDecoderState.NumericStart: {
        (_a2 = this.errors) === null || _a2 === void 0 ? void 0 : _a2.absenceOfDigitsInNumericCharacterReference(this.consumed);
        return 0;
      }
      case EntityDecoderState.EntityStart: {
        return 0;
      }
    }
  }
}
function determineBranch(decodeTree, current, nodeIndex, char) {
  const branchCount = (current & BinTrieFlags.BRANCH_LENGTH) >> 7;
  const jumpOffset = current & BinTrieFlags.JUMP_TABLE;
  if (branchCount === 0) {
    return jumpOffset !== 0 && char === jumpOffset ? nodeIndex : -1;
  }
  if (jumpOffset) {
    const value = char - jumpOffset;
    return value < 0 || value >= branchCount ? -1 : decodeTree[nodeIndex + value] - 1;
  }
  let lo = nodeIndex;
  let hi = lo + branchCount - 1;
  while (lo <= hi) {
    const mid = lo + hi >>> 1;
    const midValue = decodeTree[mid];
    if (midValue < char) {
      lo = mid + 1;
    } else if (midValue > char) {
      hi = mid - 1;
    } else {
      return decodeTree[mid + branchCount];
    }
  }
  return -1;
}
var NS;
(function(NS2) {
  NS2["HTML"] = "http://www.w3.org/1999/xhtml";
  NS2["MATHML"] = "http://www.w3.org/1998/Math/MathML";
  NS2["SVG"] = "http://www.w3.org/2000/svg";
  NS2["XLINK"] = "http://www.w3.org/1999/xlink";
  NS2["XML"] = "http://www.w3.org/XML/1998/namespace";
  NS2["XMLNS"] = "http://www.w3.org/2000/xmlns/";
})(NS || (NS = {}));
var ATTRS;
(function(ATTRS2) {
  ATTRS2["TYPE"] = "type";
  ATTRS2["ACTION"] = "action";
  ATTRS2["ENCODING"] = "encoding";
  ATTRS2["PROMPT"] = "prompt";
  ATTRS2["NAME"] = "name";
  ATTRS2["COLOR"] = "color";
  ATTRS2["FACE"] = "face";
  ATTRS2["SIZE"] = "size";
})(ATTRS || (ATTRS = {}));
var DOCUMENT_MODE;
(function(DOCUMENT_MODE2) {
  DOCUMENT_MODE2["NO_QUIRKS"] = "no-quirks";
  DOCUMENT_MODE2["QUIRKS"] = "quirks";
  DOCUMENT_MODE2["LIMITED_QUIRKS"] = "limited-quirks";
})(DOCUMENT_MODE || (DOCUMENT_MODE = {}));
var TAG_NAMES;
(function(TAG_NAMES2) {
  TAG_NAMES2["A"] = "a";
  TAG_NAMES2["ADDRESS"] = "address";
  TAG_NAMES2["ANNOTATION_XML"] = "annotation-xml";
  TAG_NAMES2["APPLET"] = "applet";
  TAG_NAMES2["AREA"] = "area";
  TAG_NAMES2["ARTICLE"] = "article";
  TAG_NAMES2["ASIDE"] = "aside";
  TAG_NAMES2["B"] = "b";
  TAG_NAMES2["BASE"] = "base";
  TAG_NAMES2["BASEFONT"] = "basefont";
  TAG_NAMES2["BGSOUND"] = "bgsound";
  TAG_NAMES2["BIG"] = "big";
  TAG_NAMES2["BLOCKQUOTE"] = "blockquote";
  TAG_NAMES2["BODY"] = "body";
  TAG_NAMES2["BR"] = "br";
  TAG_NAMES2["BUTTON"] = "button";
  TAG_NAMES2["CAPTION"] = "caption";
  TAG_NAMES2["CENTER"] = "center";
  TAG_NAMES2["CODE"] = "code";
  TAG_NAMES2["COL"] = "col";
  TAG_NAMES2["COLGROUP"] = "colgroup";
  TAG_NAMES2["DD"] = "dd";
  TAG_NAMES2["DESC"] = "desc";
  TAG_NAMES2["DETAILS"] = "details";
  TAG_NAMES2["DIALOG"] = "dialog";
  TAG_NAMES2["DIR"] = "dir";
  TAG_NAMES2["DIV"] = "div";
  TAG_NAMES2["DL"] = "dl";
  TAG_NAMES2["DT"] = "dt";
  TAG_NAMES2["EM"] = "em";
  TAG_NAMES2["EMBED"] = "embed";
  TAG_NAMES2["FIELDSET"] = "fieldset";
  TAG_NAMES2["FIGCAPTION"] = "figcaption";
  TAG_NAMES2["FIGURE"] = "figure";
  TAG_NAMES2["FONT"] = "font";
  TAG_NAMES2["FOOTER"] = "footer";
  TAG_NAMES2["FOREIGN_OBJECT"] = "foreignObject";
  TAG_NAMES2["FORM"] = "form";
  TAG_NAMES2["FRAME"] = "frame";
  TAG_NAMES2["FRAMESET"] = "frameset";
  TAG_NAMES2["H1"] = "h1";
  TAG_NAMES2["H2"] = "h2";
  TAG_NAMES2["H3"] = "h3";
  TAG_NAMES2["H4"] = "h4";
  TAG_NAMES2["H5"] = "h5";
  TAG_NAMES2["H6"] = "h6";
  TAG_NAMES2["HEAD"] = "head";
  TAG_NAMES2["HEADER"] = "header";
  TAG_NAMES2["HGROUP"] = "hgroup";
  TAG_NAMES2["HR"] = "hr";
  TAG_NAMES2["HTML"] = "html";
  TAG_NAMES2["I"] = "i";
  TAG_NAMES2["IMG"] = "img";
  TAG_NAMES2["IMAGE"] = "image";
  TAG_NAMES2["INPUT"] = "input";
  TAG_NAMES2["IFRAME"] = "iframe";
  TAG_NAMES2["KEYGEN"] = "keygen";
  TAG_NAMES2["LABEL"] = "label";
  TAG_NAMES2["LI"] = "li";
  TAG_NAMES2["LINK"] = "link";
  TAG_NAMES2["LISTING"] = "listing";
  TAG_NAMES2["MAIN"] = "main";
  TAG_NAMES2["MALIGNMARK"] = "malignmark";
  TAG_NAMES2["MARQUEE"] = "marquee";
  TAG_NAMES2["MATH"] = "math";
  TAG_NAMES2["MENU"] = "menu";
  TAG_NAMES2["META"] = "meta";
  TAG_NAMES2["MGLYPH"] = "mglyph";
  TAG_NAMES2["MI"] = "mi";
  TAG_NAMES2["MO"] = "mo";
  TAG_NAMES2["MN"] = "mn";
  TAG_NAMES2["MS"] = "ms";
  TAG_NAMES2["MTEXT"] = "mtext";
  TAG_NAMES2["NAV"] = "nav";
  TAG_NAMES2["NOBR"] = "nobr";
  TAG_NAMES2["NOFRAMES"] = "noframes";
  TAG_NAMES2["NOEMBED"] = "noembed";
  TAG_NAMES2["NOSCRIPT"] = "noscript";
  TAG_NAMES2["OBJECT"] = "object";
  TAG_NAMES2["OL"] = "ol";
  TAG_NAMES2["OPTGROUP"] = "optgroup";
  TAG_NAMES2["OPTION"] = "option";
  TAG_NAMES2["P"] = "p";
  TAG_NAMES2["PARAM"] = "param";
  TAG_NAMES2["PLAINTEXT"] = "plaintext";
  TAG_NAMES2["PRE"] = "pre";
  TAG_NAMES2["RB"] = "rb";
  TAG_NAMES2["RP"] = "rp";
  TAG_NAMES2["RT"] = "rt";
  TAG_NAMES2["RTC"] = "rtc";
  TAG_NAMES2["RUBY"] = "ruby";
  TAG_NAMES2["S"] = "s";
  TAG_NAMES2["SCRIPT"] = "script";
  TAG_NAMES2["SEARCH"] = "search";
  TAG_NAMES2["SECTION"] = "section";
  TAG_NAMES2["SELECT"] = "select";
  TAG_NAMES2["SOURCE"] = "source";
  TAG_NAMES2["SMALL"] = "small";
  TAG_NAMES2["SPAN"] = "span";
  TAG_NAMES2["STRIKE"] = "strike";
  TAG_NAMES2["STRONG"] = "strong";
  TAG_NAMES2["STYLE"] = "style";
  TAG_NAMES2["SUB"] = "sub";
  TAG_NAMES2["SUMMARY"] = "summary";
  TAG_NAMES2["SUP"] = "sup";
  TAG_NAMES2["TABLE"] = "table";
  TAG_NAMES2["TBODY"] = "tbody";
  TAG_NAMES2["TEMPLATE"] = "template";
  TAG_NAMES2["TEXTAREA"] = "textarea";
  TAG_NAMES2["TFOOT"] = "tfoot";
  TAG_NAMES2["TD"] = "td";
  TAG_NAMES2["TH"] = "th";
  TAG_NAMES2["THEAD"] = "thead";
  TAG_NAMES2["TITLE"] = "title";
  TAG_NAMES2["TR"] = "tr";
  TAG_NAMES2["TRACK"] = "track";
  TAG_NAMES2["TT"] = "tt";
  TAG_NAMES2["U"] = "u";
  TAG_NAMES2["UL"] = "ul";
  TAG_NAMES2["SVG"] = "svg";
  TAG_NAMES2["VAR"] = "var";
  TAG_NAMES2["WBR"] = "wbr";
  TAG_NAMES2["XMP"] = "xmp";
})(TAG_NAMES || (TAG_NAMES = {}));
var TAG_ID;
(function(TAG_ID2) {
  TAG_ID2[TAG_ID2["UNKNOWN"] = 0] = "UNKNOWN";
  TAG_ID2[TAG_ID2["A"] = 1] = "A";
  TAG_ID2[TAG_ID2["ADDRESS"] = 2] = "ADDRESS";
  TAG_ID2[TAG_ID2["ANNOTATION_XML"] = 3] = "ANNOTATION_XML";
  TAG_ID2[TAG_ID2["APPLET"] = 4] = "APPLET";
  TAG_ID2[TAG_ID2["AREA"] = 5] = "AREA";
  TAG_ID2[TAG_ID2["ARTICLE"] = 6] = "ARTICLE";
  TAG_ID2[TAG_ID2["ASIDE"] = 7] = "ASIDE";
  TAG_ID2[TAG_ID2["B"] = 8] = "B";
  TAG_ID2[TAG_ID2["BASE"] = 9] = "BASE";
  TAG_ID2[TAG_ID2["BASEFONT"] = 10] = "BASEFONT";
  TAG_ID2[TAG_ID2["BGSOUND"] = 11] = "BGSOUND";
  TAG_ID2[TAG_ID2["BIG"] = 12] = "BIG";
  TAG_ID2[TAG_ID2["BLOCKQUOTE"] = 13] = "BLOCKQUOTE";
  TAG_ID2[TAG_ID2["BODY"] = 14] = "BODY";
  TAG_ID2[TAG_ID2["BR"] = 15] = "BR";
  TAG_ID2[TAG_ID2["BUTTON"] = 16] = "BUTTON";
  TAG_ID2[TAG_ID2["CAPTION"] = 17] = "CAPTION";
  TAG_ID2[TAG_ID2["CENTER"] = 18] = "CENTER";
  TAG_ID2[TAG_ID2["CODE"] = 19] = "CODE";
  TAG_ID2[TAG_ID2["COL"] = 20] = "COL";
  TAG_ID2[TAG_ID2["COLGROUP"] = 21] = "COLGROUP";
  TAG_ID2[TAG_ID2["DD"] = 22] = "DD";
  TAG_ID2[TAG_ID2["DESC"] = 23] = "DESC";
  TAG_ID2[TAG_ID2["DETAILS"] = 24] = "DETAILS";
  TAG_ID2[TAG_ID2["DIALOG"] = 25] = "DIALOG";
  TAG_ID2[TAG_ID2["DIR"] = 26] = "DIR";
  TAG_ID2[TAG_ID2["DIV"] = 27] = "DIV";
  TAG_ID2[TAG_ID2["DL"] = 28] = "DL";
  TAG_ID2[TAG_ID2["DT"] = 29] = "DT";
  TAG_ID2[TAG_ID2["EM"] = 30] = "EM";
  TAG_ID2[TAG_ID2["EMBED"] = 31] = "EMBED";
  TAG_ID2[TAG_ID2["FIELDSET"] = 32] = "FIELDSET";
  TAG_ID2[TAG_ID2["FIGCAPTION"] = 33] = "FIGCAPTION";
  TAG_ID2[TAG_ID2["FIGURE"] = 34] = "FIGURE";
  TAG_ID2[TAG_ID2["FONT"] = 35] = "FONT";
  TAG_ID2[TAG_ID2["FOOTER"] = 36] = "FOOTER";
  TAG_ID2[TAG_ID2["FOREIGN_OBJECT"] = 37] = "FOREIGN_OBJECT";
  TAG_ID2[TAG_ID2["FORM"] = 38] = "FORM";
  TAG_ID2[TAG_ID2["FRAME"] = 39] = "FRAME";
  TAG_ID2[TAG_ID2["FRAMESET"] = 40] = "FRAMESET";
  TAG_ID2[TAG_ID2["H1"] = 41] = "H1";
  TAG_ID2[TAG_ID2["H2"] = 42] = "H2";
  TAG_ID2[TAG_ID2["H3"] = 43] = "H3";
  TAG_ID2[TAG_ID2["H4"] = 44] = "H4";
  TAG_ID2[TAG_ID2["H5"] = 45] = "H5";
  TAG_ID2[TAG_ID2["H6"] = 46] = "H6";
  TAG_ID2[TAG_ID2["HEAD"] = 47] = "HEAD";
  TAG_ID2[TAG_ID2["HEADER"] = 48] = "HEADER";
  TAG_ID2[TAG_ID2["HGROUP"] = 49] = "HGROUP";
  TAG_ID2[TAG_ID2["HR"] = 50] = "HR";
  TAG_ID2[TAG_ID2["HTML"] = 51] = "HTML";
  TAG_ID2[TAG_ID2["I"] = 52] = "I";
  TAG_ID2[TAG_ID2["IMG"] = 53] = "IMG";
  TAG_ID2[TAG_ID2["IMAGE"] = 54] = "IMAGE";
  TAG_ID2[TAG_ID2["INPUT"] = 55] = "INPUT";
  TAG_ID2[TAG_ID2["IFRAME"] = 56] = "IFRAME";
  TAG_ID2[TAG_ID2["KEYGEN"] = 57] = "KEYGEN";
  TAG_ID2[TAG_ID2["LABEL"] = 58] = "LABEL";
  TAG_ID2[TAG_ID2["LI"] = 59] = "LI";
  TAG_ID2[TAG_ID2["LINK"] = 60] = "LINK";
  TAG_ID2[TAG_ID2["LISTING"] = 61] = "LISTING";
  TAG_ID2[TAG_ID2["MAIN"] = 62] = "MAIN";
  TAG_ID2[TAG_ID2["MALIGNMARK"] = 63] = "MALIGNMARK";
  TAG_ID2[TAG_ID2["MARQUEE"] = 64] = "MARQUEE";
  TAG_ID2[TAG_ID2["MATH"] = 65] = "MATH";
  TAG_ID2[TAG_ID2["MENU"] = 66] = "MENU";
  TAG_ID2[TAG_ID2["META"] = 67] = "META";
  TAG_ID2[TAG_ID2["MGLYPH"] = 68] = "MGLYPH";
  TAG_ID2[TAG_ID2["MI"] = 69] = "MI";
  TAG_ID2[TAG_ID2["MO"] = 70] = "MO";
  TAG_ID2[TAG_ID2["MN"] = 71] = "MN";
  TAG_ID2[TAG_ID2["MS"] = 72] = "MS";
  TAG_ID2[TAG_ID2["MTEXT"] = 73] = "MTEXT";
  TAG_ID2[TAG_ID2["NAV"] = 74] = "NAV";
  TAG_ID2[TAG_ID2["NOBR"] = 75] = "NOBR";
  TAG_ID2[TAG_ID2["NOFRAMES"] = 76] = "NOFRAMES";
  TAG_ID2[TAG_ID2["NOEMBED"] = 77] = "NOEMBED";
  TAG_ID2[TAG_ID2["NOSCRIPT"] = 78] = "NOSCRIPT";
  TAG_ID2[TAG_ID2["OBJECT"] = 79] = "OBJECT";
  TAG_ID2[TAG_ID2["OL"] = 80] = "OL";
  TAG_ID2[TAG_ID2["OPTGROUP"] = 81] = "OPTGROUP";
  TAG_ID2[TAG_ID2["OPTION"] = 82] = "OPTION";
  TAG_ID2[TAG_ID2["P"] = 83] = "P";
  TAG_ID2[TAG_ID2["PARAM"] = 84] = "PARAM";
  TAG_ID2[TAG_ID2["PLAINTEXT"] = 85] = "PLAINTEXT";
  TAG_ID2[TAG_ID2["PRE"] = 86] = "PRE";
  TAG_ID2[TAG_ID2["RB"] = 87] = "RB";
  TAG_ID2[TAG_ID2["RP"] = 88] = "RP";
  TAG_ID2[TAG_ID2["RT"] = 89] = "RT";
  TAG_ID2[TAG_ID2["RTC"] = 90] = "RTC";
  TAG_ID2[TAG_ID2["RUBY"] = 91] = "RUBY";
  TAG_ID2[TAG_ID2["S"] = 92] = "S";
  TAG_ID2[TAG_ID2["SCRIPT"] = 93] = "SCRIPT";
  TAG_ID2[TAG_ID2["SEARCH"] = 94] = "SEARCH";
  TAG_ID2[TAG_ID2["SECTION"] = 95] = "SECTION";
  TAG_ID2[TAG_ID2["SELECT"] = 96] = "SELECT";
  TAG_ID2[TAG_ID2["SOURCE"] = 97] = "SOURCE";
  TAG_ID2[TAG_ID2["SMALL"] = 98] = "SMALL";
  TAG_ID2[TAG_ID2["SPAN"] = 99] = "SPAN";
  TAG_ID2[TAG_ID2["STRIKE"] = 100] = "STRIKE";
  TAG_ID2[TAG_ID2["STRONG"] = 101] = "STRONG";
  TAG_ID2[TAG_ID2["STYLE"] = 102] = "STYLE";
  TAG_ID2[TAG_ID2["SUB"] = 103] = "SUB";
  TAG_ID2[TAG_ID2["SUMMARY"] = 104] = "SUMMARY";
  TAG_ID2[TAG_ID2["SUP"] = 105] = "SUP";
  TAG_ID2[TAG_ID2["TABLE"] = 106] = "TABLE";
  TAG_ID2[TAG_ID2["TBODY"] = 107] = "TBODY";
  TAG_ID2[TAG_ID2["TEMPLATE"] = 108] = "TEMPLATE";
  TAG_ID2[TAG_ID2["TEXTAREA"] = 109] = "TEXTAREA";
  TAG_ID2[TAG_ID2["TFOOT"] = 110] = "TFOOT";
  TAG_ID2[TAG_ID2["TD"] = 111] = "TD";
  TAG_ID2[TAG_ID2["TH"] = 112] = "TH";
  TAG_ID2[TAG_ID2["THEAD"] = 113] = "THEAD";
  TAG_ID2[TAG_ID2["TITLE"] = 114] = "TITLE";
  TAG_ID2[TAG_ID2["TR"] = 115] = "TR";
  TAG_ID2[TAG_ID2["TRACK"] = 116] = "TRACK";
  TAG_ID2[TAG_ID2["TT"] = 117] = "TT";
  TAG_ID2[TAG_ID2["U"] = 118] = "U";
  TAG_ID2[TAG_ID2["UL"] = 119] = "UL";
  TAG_ID2[TAG_ID2["SVG"] = 120] = "SVG";
  TAG_ID2[TAG_ID2["VAR"] = 121] = "VAR";
  TAG_ID2[TAG_ID2["WBR"] = 122] = "WBR";
  TAG_ID2[TAG_ID2["XMP"] = 123] = "XMP";
})(TAG_ID || (TAG_ID = {}));
const TAG_NAME_TO_ID = /* @__PURE__ */ new Map([
  [TAG_NAMES.A, TAG_ID.A],
  [TAG_NAMES.ADDRESS, TAG_ID.ADDRESS],
  [TAG_NAMES.ANNOTATION_XML, TAG_ID.ANNOTATION_XML],
  [TAG_NAMES.APPLET, TAG_ID.APPLET],
  [TAG_NAMES.AREA, TAG_ID.AREA],
  [TAG_NAMES.ARTICLE, TAG_ID.ARTICLE],
  [TAG_NAMES.ASIDE, TAG_ID.ASIDE],
  [TAG_NAMES.B, TAG_ID.B],
  [TAG_NAMES.BASE, TAG_ID.BASE],
  [TAG_NAMES.BASEFONT, TAG_ID.BASEFONT],
  [TAG_NAMES.BGSOUND, TAG_ID.BGSOUND],
  [TAG_NAMES.BIG, TAG_ID.BIG],
  [TAG_NAMES.BLOCKQUOTE, TAG_ID.BLOCKQUOTE],
  [TAG_NAMES.BODY, TAG_ID.BODY],
  [TAG_NAMES.BR, TAG_ID.BR],
  [TAG_NAMES.BUTTON, TAG_ID.BUTTON],
  [TAG_NAMES.CAPTION, TAG_ID.CAPTION],
  [TAG_NAMES.CENTER, TAG_ID.CENTER],
  [TAG_NAMES.CODE, TAG_ID.CODE],
  [TAG_NAMES.COL, TAG_ID.COL],
  [TAG_NAMES.COLGROUP, TAG_ID.COLGROUP],
  [TAG_NAMES.DD, TAG_ID.DD],
  [TAG_NAMES.DESC, TAG_ID.DESC],
  [TAG_NAMES.DETAILS, TAG_ID.DETAILS],
  [TAG_NAMES.DIALOG, TAG_ID.DIALOG],
  [TAG_NAMES.DIR, TAG_ID.DIR],
  [TAG_NAMES.DIV, TAG_ID.DIV],
  [TAG_NAMES.DL, TAG_ID.DL],
  [TAG_NAMES.DT, TAG_ID.DT],
  [TAG_NAMES.EM, TAG_ID.EM],
  [TAG_NAMES.EMBED, TAG_ID.EMBED],
  [TAG_NAMES.FIELDSET, TAG_ID.FIELDSET],
  [TAG_NAMES.FIGCAPTION, TAG_ID.FIGCAPTION],
  [TAG_NAMES.FIGURE, TAG_ID.FIGURE],
  [TAG_NAMES.FONT, TAG_ID.FONT],
  [TAG_NAMES.FOOTER, TAG_ID.FOOTER],
  [TAG_NAMES.FOREIGN_OBJECT, TAG_ID.FOREIGN_OBJECT],
  [TAG_NAMES.FORM, TAG_ID.FORM],
  [TAG_NAMES.FRAME, TAG_ID.FRAME],
  [TAG_NAMES.FRAMESET, TAG_ID.FRAMESET],
  [TAG_NAMES.H1, TAG_ID.H1],
  [TAG_NAMES.H2, TAG_ID.H2],
  [TAG_NAMES.H3, TAG_ID.H3],
  [TAG_NAMES.H4, TAG_ID.H4],
  [TAG_NAMES.H5, TAG_ID.H5],
  [TAG_NAMES.H6, TAG_ID.H6],
  [TAG_NAMES.HEAD, TAG_ID.HEAD],
  [TAG_NAMES.HEADER, TAG_ID.HEADER],
  [TAG_NAMES.HGROUP, TAG_ID.HGROUP],
  [TAG_NAMES.HR, TAG_ID.HR],
  [TAG_NAMES.HTML, TAG_ID.HTML],
  [TAG_NAMES.I, TAG_ID.I],
  [TAG_NAMES.IMG, TAG_ID.IMG],
  [TAG_NAMES.IMAGE, TAG_ID.IMAGE],
  [TAG_NAMES.INPUT, TAG_ID.INPUT],
  [TAG_NAMES.IFRAME, TAG_ID.IFRAME],
  [TAG_NAMES.KEYGEN, TAG_ID.KEYGEN],
  [TAG_NAMES.LABEL, TAG_ID.LABEL],
  [TAG_NAMES.LI, TAG_ID.LI],
  [TAG_NAMES.LINK, TAG_ID.LINK],
  [TAG_NAMES.LISTING, TAG_ID.LISTING],
  [TAG_NAMES.MAIN, TAG_ID.MAIN],
  [TAG_NAMES.MALIGNMARK, TAG_ID.MALIGNMARK],
  [TAG_NAMES.MARQUEE, TAG_ID.MARQUEE],
  [TAG_NAMES.MATH, TAG_ID.MATH],
  [TAG_NAMES.MENU, TAG_ID.MENU],
  [TAG_NAMES.META, TAG_ID.META],
  [TAG_NAMES.MGLYPH, TAG_ID.MGLYPH],
  [TAG_NAMES.MI, TAG_ID.MI],
  [TAG_NAMES.MO, TAG_ID.MO],
  [TAG_NAMES.MN, TAG_ID.MN],
  [TAG_NAMES.MS, TAG_ID.MS],
  [TAG_NAMES.MTEXT, TAG_ID.MTEXT],
  [TAG_NAMES.NAV, TAG_ID.NAV],
  [TAG_NAMES.NOBR, TAG_ID.NOBR],
  [TAG_NAMES.NOFRAMES, TAG_ID.NOFRAMES],
  [TAG_NAMES.NOEMBED, TAG_ID.NOEMBED],
  [TAG_NAMES.NOSCRIPT, TAG_ID.NOSCRIPT],
  [TAG_NAMES.OBJECT, TAG_ID.OBJECT],
  [TAG_NAMES.OL, TAG_ID.OL],
  [TAG_NAMES.OPTGROUP, TAG_ID.OPTGROUP],
  [TAG_NAMES.OPTION, TAG_ID.OPTION],
  [TAG_NAMES.P, TAG_ID.P],
  [TAG_NAMES.PARAM, TAG_ID.PARAM],
  [TAG_NAMES.PLAINTEXT, TAG_ID.PLAINTEXT],
  [TAG_NAMES.PRE, TAG_ID.PRE],
  [TAG_NAMES.RB, TAG_ID.RB],
  [TAG_NAMES.RP, TAG_ID.RP],
  [TAG_NAMES.RT, TAG_ID.RT],
  [TAG_NAMES.RTC, TAG_ID.RTC],
  [TAG_NAMES.RUBY, TAG_ID.RUBY],
  [TAG_NAMES.S, TAG_ID.S],
  [TAG_NAMES.SCRIPT, TAG_ID.SCRIPT],
  [TAG_NAMES.SEARCH, TAG_ID.SEARCH],
  [TAG_NAMES.SECTION, TAG_ID.SECTION],
  [TAG_NAMES.SELECT, TAG_ID.SELECT],
  [TAG_NAMES.SOURCE, TAG_ID.SOURCE],
  [TAG_NAMES.SMALL, TAG_ID.SMALL],
  [TAG_NAMES.SPAN, TAG_ID.SPAN],
  [TAG_NAMES.STRIKE, TAG_ID.STRIKE],
  [TAG_NAMES.STRONG, TAG_ID.STRONG],
  [TAG_NAMES.STYLE, TAG_ID.STYLE],
  [TAG_NAMES.SUB, TAG_ID.SUB],
  [TAG_NAMES.SUMMARY, TAG_ID.SUMMARY],
  [TAG_NAMES.SUP, TAG_ID.SUP],
  [TAG_NAMES.TABLE, TAG_ID.TABLE],
  [TAG_NAMES.TBODY, TAG_ID.TBODY],
  [TAG_NAMES.TEMPLATE, TAG_ID.TEMPLATE],
  [TAG_NAMES.TEXTAREA, TAG_ID.TEXTAREA],
  [TAG_NAMES.TFOOT, TAG_ID.TFOOT],
  [TAG_NAMES.TD, TAG_ID.TD],
  [TAG_NAMES.TH, TAG_ID.TH],
  [TAG_NAMES.THEAD, TAG_ID.THEAD],
  [TAG_NAMES.TITLE, TAG_ID.TITLE],
  [TAG_NAMES.TR, TAG_ID.TR],
  [TAG_NAMES.TRACK, TAG_ID.TRACK],
  [TAG_NAMES.TT, TAG_ID.TT],
  [TAG_NAMES.U, TAG_ID.U],
  [TAG_NAMES.UL, TAG_ID.UL],
  [TAG_NAMES.SVG, TAG_ID.SVG],
  [TAG_NAMES.VAR, TAG_ID.VAR],
  [TAG_NAMES.WBR, TAG_ID.WBR],
  [TAG_NAMES.XMP, TAG_ID.XMP]
]);
function getTagID(tagName) {
  var _a2;
  return (_a2 = TAG_NAME_TO_ID.get(tagName)) !== null && _a2 !== void 0 ? _a2 : TAG_ID.UNKNOWN;
}
const $ = TAG_ID;
const SPECIAL_ELEMENTS = {
  [NS.HTML]: /* @__PURE__ */ new Set([
    $.ADDRESS,
    $.APPLET,
    $.AREA,
    $.ARTICLE,
    $.ASIDE,
    $.BASE,
    $.BASEFONT,
    $.BGSOUND,
    $.BLOCKQUOTE,
    $.BODY,
    $.BR,
    $.BUTTON,
    $.CAPTION,
    $.CENTER,
    $.COL,
    $.COLGROUP,
    $.DD,
    $.DETAILS,
    $.DIR,
    $.DIV,
    $.DL,
    $.DT,
    $.EMBED,
    $.FIELDSET,
    $.FIGCAPTION,
    $.FIGURE,
    $.FOOTER,
    $.FORM,
    $.FRAME,
    $.FRAMESET,
    $.H1,
    $.H2,
    $.H3,
    $.H4,
    $.H5,
    $.H6,
    $.HEAD,
    $.HEADER,
    $.HGROUP,
    $.HR,
    $.HTML,
    $.IFRAME,
    $.IMG,
    $.INPUT,
    $.LI,
    $.LINK,
    $.LISTING,
    $.MAIN,
    $.MARQUEE,
    $.MENU,
    $.META,
    $.NAV,
    $.NOEMBED,
    $.NOFRAMES,
    $.NOSCRIPT,
    $.OBJECT,
    $.OL,
    $.P,
    $.PARAM,
    $.PLAINTEXT,
    $.PRE,
    $.SCRIPT,
    $.SECTION,
    $.SELECT,
    $.SOURCE,
    $.STYLE,
    $.SUMMARY,
    $.TABLE,
    $.TBODY,
    $.TD,
    $.TEMPLATE,
    $.TEXTAREA,
    $.TFOOT,
    $.TH,
    $.THEAD,
    $.TITLE,
    $.TR,
    $.TRACK,
    $.UL,
    $.WBR,
    $.XMP
  ]),
  [NS.MATHML]: /* @__PURE__ */ new Set([$.MI, $.MO, $.MN, $.MS, $.MTEXT, $.ANNOTATION_XML]),
  [NS.SVG]: /* @__PURE__ */ new Set([$.TITLE, $.FOREIGN_OBJECT, $.DESC]),
  [NS.XLINK]: /* @__PURE__ */ new Set(),
  [NS.XML]: /* @__PURE__ */ new Set(),
  [NS.XMLNS]: /* @__PURE__ */ new Set()
};
const NUMBERED_HEADERS = /* @__PURE__ */ new Set([$.H1, $.H2, $.H3, $.H4, $.H5, $.H6]);
const UNESCAPED_TEXT = /* @__PURE__ */ new Set([
  TAG_NAMES.STYLE,
  TAG_NAMES.SCRIPT,
  TAG_NAMES.XMP,
  TAG_NAMES.IFRAME,
  TAG_NAMES.NOEMBED,
  TAG_NAMES.NOFRAMES,
  TAG_NAMES.PLAINTEXT
]);
function hasUnescapedText(tn, scriptingEnabled) {
  return UNESCAPED_TEXT.has(tn) || scriptingEnabled && tn === TAG_NAMES.NOSCRIPT;
}
var State$1;
(function(State2) {
  State2[State2["DATA"] = 0] = "DATA";
  State2[State2["RCDATA"] = 1] = "RCDATA";
  State2[State2["RAWTEXT"] = 2] = "RAWTEXT";
  State2[State2["SCRIPT_DATA"] = 3] = "SCRIPT_DATA";
  State2[State2["PLAINTEXT"] = 4] = "PLAINTEXT";
  State2[State2["TAG_OPEN"] = 5] = "TAG_OPEN";
  State2[State2["END_TAG_OPEN"] = 6] = "END_TAG_OPEN";
  State2[State2["TAG_NAME"] = 7] = "TAG_NAME";
  State2[State2["RCDATA_LESS_THAN_SIGN"] = 8] = "RCDATA_LESS_THAN_SIGN";
  State2[State2["RCDATA_END_TAG_OPEN"] = 9] = "RCDATA_END_TAG_OPEN";
  State2[State2["RCDATA_END_TAG_NAME"] = 10] = "RCDATA_END_TAG_NAME";
  State2[State2["RAWTEXT_LESS_THAN_SIGN"] = 11] = "RAWTEXT_LESS_THAN_SIGN";
  State2[State2["RAWTEXT_END_TAG_OPEN"] = 12] = "RAWTEXT_END_TAG_OPEN";
  State2[State2["RAWTEXT_END_TAG_NAME"] = 13] = "RAWTEXT_END_TAG_NAME";
  State2[State2["SCRIPT_DATA_LESS_THAN_SIGN"] = 14] = "SCRIPT_DATA_LESS_THAN_SIGN";
  State2[State2["SCRIPT_DATA_END_TAG_OPEN"] = 15] = "SCRIPT_DATA_END_TAG_OPEN";
  State2[State2["SCRIPT_DATA_END_TAG_NAME"] = 16] = "SCRIPT_DATA_END_TAG_NAME";
  State2[State2["SCRIPT_DATA_ESCAPE_START"] = 17] = "SCRIPT_DATA_ESCAPE_START";
  State2[State2["SCRIPT_DATA_ESCAPE_START_DASH"] = 18] = "SCRIPT_DATA_ESCAPE_START_DASH";
  State2[State2["SCRIPT_DATA_ESCAPED"] = 19] = "SCRIPT_DATA_ESCAPED";
  State2[State2["SCRIPT_DATA_ESCAPED_DASH"] = 20] = "SCRIPT_DATA_ESCAPED_DASH";
  State2[State2["SCRIPT_DATA_ESCAPED_DASH_DASH"] = 21] = "SCRIPT_DATA_ESCAPED_DASH_DASH";
  State2[State2["SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN"] = 22] = "SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN";
  State2[State2["SCRIPT_DATA_ESCAPED_END_TAG_OPEN"] = 23] = "SCRIPT_DATA_ESCAPED_END_TAG_OPEN";
  State2[State2["SCRIPT_DATA_ESCAPED_END_TAG_NAME"] = 24] = "SCRIPT_DATA_ESCAPED_END_TAG_NAME";
  State2[State2["SCRIPT_DATA_DOUBLE_ESCAPE_START"] = 25] = "SCRIPT_DATA_DOUBLE_ESCAPE_START";
  State2[State2["SCRIPT_DATA_DOUBLE_ESCAPED"] = 26] = "SCRIPT_DATA_DOUBLE_ESCAPED";
  State2[State2["SCRIPT_DATA_DOUBLE_ESCAPED_DASH"] = 27] = "SCRIPT_DATA_DOUBLE_ESCAPED_DASH";
  State2[State2["SCRIPT_DATA_DOUBLE_ESCAPED_DASH_DASH"] = 28] = "SCRIPT_DATA_DOUBLE_ESCAPED_DASH_DASH";
  State2[State2["SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN"] = 29] = "SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN";
  State2[State2["SCRIPT_DATA_DOUBLE_ESCAPE_END"] = 30] = "SCRIPT_DATA_DOUBLE_ESCAPE_END";
  State2[State2["BEFORE_ATTRIBUTE_NAME"] = 31] = "BEFORE_ATTRIBUTE_NAME";
  State2[State2["ATTRIBUTE_NAME"] = 32] = "ATTRIBUTE_NAME";
  State2[State2["AFTER_ATTRIBUTE_NAME"] = 33] = "AFTER_ATTRIBUTE_NAME";
  State2[State2["BEFORE_ATTRIBUTE_VALUE"] = 34] = "BEFORE_ATTRIBUTE_VALUE";
  State2[State2["ATTRIBUTE_VALUE_DOUBLE_QUOTED"] = 35] = "ATTRIBUTE_VALUE_DOUBLE_QUOTED";
  State2[State2["ATTRIBUTE_VALUE_SINGLE_QUOTED"] = 36] = "ATTRIBUTE_VALUE_SINGLE_QUOTED";
  State2[State2["ATTRIBUTE_VALUE_UNQUOTED"] = 37] = "ATTRIBUTE_VALUE_UNQUOTED";
  State2[State2["AFTER_ATTRIBUTE_VALUE_QUOTED"] = 38] = "AFTER_ATTRIBUTE_VALUE_QUOTED";
  State2[State2["SELF_CLOSING_START_TAG"] = 39] = "SELF_CLOSING_START_TAG";
  State2[State2["BOGUS_COMMENT"] = 40] = "BOGUS_COMMENT";
  State2[State2["MARKUP_DECLARATION_OPEN"] = 41] = "MARKUP_DECLARATION_OPEN";
  State2[State2["COMMENT_START"] = 42] = "COMMENT_START";
  State2[State2["COMMENT_START_DASH"] = 43] = "COMMENT_START_DASH";
  State2[State2["COMMENT"] = 44] = "COMMENT";
  State2[State2["COMMENT_LESS_THAN_SIGN"] = 45] = "COMMENT_LESS_THAN_SIGN";
  State2[State2["COMMENT_LESS_THAN_SIGN_BANG"] = 46] = "COMMENT_LESS_THAN_SIGN_BANG";
  State2[State2["COMMENT_LESS_THAN_SIGN_BANG_DASH"] = 47] = "COMMENT_LESS_THAN_SIGN_BANG_DASH";
  State2[State2["COMMENT_LESS_THAN_SIGN_BANG_DASH_DASH"] = 48] = "COMMENT_LESS_THAN_SIGN_BANG_DASH_DASH";
  State2[State2["COMMENT_END_DASH"] = 49] = "COMMENT_END_DASH";
  State2[State2["COMMENT_END"] = 50] = "COMMENT_END";
  State2[State2["COMMENT_END_BANG"] = 51] = "COMMENT_END_BANG";
  State2[State2["DOCTYPE"] = 52] = "DOCTYPE";
  State2[State2["BEFORE_DOCTYPE_NAME"] = 53] = "BEFORE_DOCTYPE_NAME";
  State2[State2["DOCTYPE_NAME"] = 54] = "DOCTYPE_NAME";
  State2[State2["AFTER_DOCTYPE_NAME"] = 55] = "AFTER_DOCTYPE_NAME";
  State2[State2["AFTER_DOCTYPE_PUBLIC_KEYWORD"] = 56] = "AFTER_DOCTYPE_PUBLIC_KEYWORD";
  State2[State2["BEFORE_DOCTYPE_PUBLIC_IDENTIFIER"] = 57] = "BEFORE_DOCTYPE_PUBLIC_IDENTIFIER";
  State2[State2["DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED"] = 58] = "DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED";
  State2[State2["DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED"] = 59] = "DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED";
  State2[State2["AFTER_DOCTYPE_PUBLIC_IDENTIFIER"] = 60] = "AFTER_DOCTYPE_PUBLIC_IDENTIFIER";
  State2[State2["BETWEEN_DOCTYPE_PUBLIC_AND_SYSTEM_IDENTIFIERS"] = 61] = "BETWEEN_DOCTYPE_PUBLIC_AND_SYSTEM_IDENTIFIERS";
  State2[State2["AFTER_DOCTYPE_SYSTEM_KEYWORD"] = 62] = "AFTER_DOCTYPE_SYSTEM_KEYWORD";
  State2[State2["BEFORE_DOCTYPE_SYSTEM_IDENTIFIER"] = 63] = "BEFORE_DOCTYPE_SYSTEM_IDENTIFIER";
  State2[State2["DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED"] = 64] = "DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED";
  State2[State2["DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED"] = 65] = "DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED";
  State2[State2["AFTER_DOCTYPE_SYSTEM_IDENTIFIER"] = 66] = "AFTER_DOCTYPE_SYSTEM_IDENTIFIER";
  State2[State2["BOGUS_DOCTYPE"] = 67] = "BOGUS_DOCTYPE";
  State2[State2["CDATA_SECTION"] = 68] = "CDATA_SECTION";
  State2[State2["CDATA_SECTION_BRACKET"] = 69] = "CDATA_SECTION_BRACKET";
  State2[State2["CDATA_SECTION_END"] = 70] = "CDATA_SECTION_END";
  State2[State2["CHARACTER_REFERENCE"] = 71] = "CHARACTER_REFERENCE";
  State2[State2["AMBIGUOUS_AMPERSAND"] = 72] = "AMBIGUOUS_AMPERSAND";
})(State$1 || (State$1 = {}));
const TokenizerMode = {
  DATA: State$1.DATA,
  RCDATA: State$1.RCDATA,
  RAWTEXT: State$1.RAWTEXT,
  SCRIPT_DATA: State$1.SCRIPT_DATA,
  PLAINTEXT: State$1.PLAINTEXT,
  CDATA_SECTION: State$1.CDATA_SECTION
};
function isAsciiDigit(cp) {
  return cp >= CODE_POINTS.DIGIT_0 && cp <= CODE_POINTS.DIGIT_9;
}
function isAsciiUpper(cp) {
  return cp >= CODE_POINTS.LATIN_CAPITAL_A && cp <= CODE_POINTS.LATIN_CAPITAL_Z;
}
function isAsciiLower(cp) {
  return cp >= CODE_POINTS.LATIN_SMALL_A && cp <= CODE_POINTS.LATIN_SMALL_Z;
}
function isAsciiLetter(cp) {
  return isAsciiLower(cp) || isAsciiUpper(cp);
}
function isAsciiAlphaNumeric(cp) {
  return isAsciiLetter(cp) || isAsciiDigit(cp);
}
function toAsciiLower(cp) {
  return cp + 32;
}
function isWhitespace$1(cp) {
  return cp === CODE_POINTS.SPACE || cp === CODE_POINTS.LINE_FEED || cp === CODE_POINTS.TABULATION || cp === CODE_POINTS.FORM_FEED;
}
function isScriptDataDoubleEscapeSequenceEnd(cp) {
  return isWhitespace$1(cp) || cp === CODE_POINTS.SOLIDUS || cp === CODE_POINTS.GREATER_THAN_SIGN;
}
function getErrorForNumericCharacterReference(code) {
  if (code === CODE_POINTS.NULL) {
    return ERR.nullCharacterReference;
  } else if (code > 1114111) {
    return ERR.characterReferenceOutsideUnicodeRange;
  } else if (isSurrogate(code)) {
    return ERR.surrogateCharacterReference;
  } else if (isUndefinedCodePoint(code)) {
    return ERR.noncharacterCharacterReference;
  } else if (isControlCodePoint(code) || code === CODE_POINTS.CARRIAGE_RETURN) {
    return ERR.controlCharacterReference;
  }
  return null;
}
let Tokenizer$1 = class Tokenizer {
  constructor(options2, handler) {
    this.options = options2;
    this.handler = handler;
    this.paused = false;
    this.inLoop = false;
    this.inForeignNode = false;
    this.lastStartTagName = "";
    this.active = false;
    this.state = State$1.DATA;
    this.returnState = State$1.DATA;
    this.entityStartPos = 0;
    this.consumedAfterSnapshot = -1;
    this.currentCharacterToken = null;
    this.currentToken = null;
    this.currentAttr = { name: "", value: "" };
    this.preprocessor = new Preprocessor(handler);
    this.currentLocation = this.getCurrentLocation(-1);
    this.entityDecoder = new EntityDecoder2(htmlDecodeTree, (cp, consumed) => {
      this.preprocessor.pos = this.entityStartPos + consumed - 1;
      this._flushCodePointConsumedAsCharacterReference(cp);
    }, handler.onParseError ? {
      missingSemicolonAfterCharacterReference: () => {
        this._err(ERR.missingSemicolonAfterCharacterReference, 1);
      },
      absenceOfDigitsInNumericCharacterReference: (consumed) => {
        this._err(ERR.absenceOfDigitsInNumericCharacterReference, this.entityStartPos - this.preprocessor.pos + consumed);
      },
      validateNumericCharacterReference: (code) => {
        const error = getErrorForNumericCharacterReference(code);
        if (error)
          this._err(error, 1);
      }
    } : void 0);
  }
  //Errors
  _err(code, cpOffset = 0) {
    var _a2, _b;
    (_b = (_a2 = this.handler).onParseError) === null || _b === void 0 ? void 0 : _b.call(_a2, this.preprocessor.getError(code, cpOffset));
  }
  // NOTE: `offset` may never run across line boundaries.
  getCurrentLocation(offset) {
    if (!this.options.sourceCodeLocationInfo) {
      return null;
    }
    return {
      startLine: this.preprocessor.line,
      startCol: this.preprocessor.col - offset,
      startOffset: this.preprocessor.offset - offset,
      endLine: -1,
      endCol: -1,
      endOffset: -1
    };
  }
  _runParsingLoop() {
    if (this.inLoop)
      return;
    this.inLoop = true;
    while (this.active && !this.paused) {
      this.consumedAfterSnapshot = 0;
      const cp = this._consume();
      if (!this._ensureHibernation()) {
        this._callState(cp);
      }
    }
    this.inLoop = false;
  }
  //API
  pause() {
    this.paused = true;
  }
  resume(writeCallback) {
    if (!this.paused) {
      throw new Error("Parser was already resumed");
    }
    this.paused = false;
    if (this.inLoop)
      return;
    this._runParsingLoop();
    if (!this.paused) {
      writeCallback === null || writeCallback === void 0 ? void 0 : writeCallback();
    }
  }
  write(chunk, isLastChunk, writeCallback) {
    this.active = true;
    this.preprocessor.write(chunk, isLastChunk);
    this._runParsingLoop();
    if (!this.paused) {
      writeCallback === null || writeCallback === void 0 ? void 0 : writeCallback();
    }
  }
  insertHtmlAtCurrentPos(chunk) {
    this.active = true;
    this.preprocessor.insertHtmlAtCurrentPos(chunk);
    this._runParsingLoop();
  }
  //Hibernation
  _ensureHibernation() {
    if (this.preprocessor.endOfChunkHit) {
      this.preprocessor.retreat(this.consumedAfterSnapshot);
      this.consumedAfterSnapshot = 0;
      this.active = false;
      return true;
    }
    return false;
  }
  //Consumption
  _consume() {
    this.consumedAfterSnapshot++;
    return this.preprocessor.advance();
  }
  _advanceBy(count) {
    this.consumedAfterSnapshot += count;
    for (let i = 0; i < count; i++) {
      this.preprocessor.advance();
    }
  }
  _consumeSequenceIfMatch(pattern, caseSensitive) {
    if (this.preprocessor.startsWith(pattern, caseSensitive)) {
      this._advanceBy(pattern.length - 1);
      return true;
    }
    return false;
  }
  //Token creation
  _createStartTagToken() {
    this.currentToken = {
      type: TokenType.START_TAG,
      tagName: "",
      tagID: TAG_ID.UNKNOWN,
      selfClosing: false,
      ackSelfClosing: false,
      attrs: [],
      location: this.getCurrentLocation(1)
    };
  }
  _createEndTagToken() {
    this.currentToken = {
      type: TokenType.END_TAG,
      tagName: "",
      tagID: TAG_ID.UNKNOWN,
      selfClosing: false,
      ackSelfClosing: false,
      attrs: [],
      location: this.getCurrentLocation(2)
    };
  }
  _createCommentToken(offset) {
    this.currentToken = {
      type: TokenType.COMMENT,
      data: "",
      location: this.getCurrentLocation(offset)
    };
  }
  _createDoctypeToken(initialName) {
    this.currentToken = {
      type: TokenType.DOCTYPE,
      name: initialName,
      forceQuirks: false,
      publicId: null,
      systemId: null,
      location: this.currentLocation
    };
  }
  _createCharacterToken(type, chars) {
    this.currentCharacterToken = {
      type,
      chars,
      location: this.currentLocation
    };
  }
  //Tag attributes
  _createAttr(attrNameFirstCh) {
    this.currentAttr = {
      name: attrNameFirstCh,
      value: ""
    };
    this.currentLocation = this.getCurrentLocation(0);
  }
  _leaveAttrName() {
    var _a2;
    var _b;
    const token = this.currentToken;
    if (getTokenAttr(token, this.currentAttr.name) === null) {
      token.attrs.push(this.currentAttr);
      if (token.location && this.currentLocation) {
        const attrLocations = (_a2 = (_b = token.location).attrs) !== null && _a2 !== void 0 ? _a2 : _b.attrs = /* @__PURE__ */ Object.create(null);
        attrLocations[this.currentAttr.name] = this.currentLocation;
        this._leaveAttrValue();
      }
    } else {
      this._err(ERR.duplicateAttribute);
    }
  }
  _leaveAttrValue() {
    if (this.currentLocation) {
      this.currentLocation.endLine = this.preprocessor.line;
      this.currentLocation.endCol = this.preprocessor.col;
      this.currentLocation.endOffset = this.preprocessor.offset;
    }
  }
  //Token emission
  prepareToken(ct) {
    this._emitCurrentCharacterToken(ct.location);
    this.currentToken = null;
    if (ct.location) {
      ct.location.endLine = this.preprocessor.line;
      ct.location.endCol = this.preprocessor.col + 1;
      ct.location.endOffset = this.preprocessor.offset + 1;
    }
    this.currentLocation = this.getCurrentLocation(-1);
  }
  emitCurrentTagToken() {
    const ct = this.currentToken;
    this.prepareToken(ct);
    ct.tagID = getTagID(ct.tagName);
    if (ct.type === TokenType.START_TAG) {
      this.lastStartTagName = ct.tagName;
      this.handler.onStartTag(ct);
    } else {
      if (ct.attrs.length > 0) {
        this._err(ERR.endTagWithAttributes);
      }
      if (ct.selfClosing) {
        this._err(ERR.endTagWithTrailingSolidus);
      }
      this.handler.onEndTag(ct);
    }
    this.preprocessor.dropParsedChunk();
  }
  emitCurrentComment(ct) {
    this.prepareToken(ct);
    this.handler.onComment(ct);
    this.preprocessor.dropParsedChunk();
  }
  emitCurrentDoctype(ct) {
    this.prepareToken(ct);
    this.handler.onDoctype(ct);
    this.preprocessor.dropParsedChunk();
  }
  _emitCurrentCharacterToken(nextLocation) {
    if (this.currentCharacterToken) {
      if (nextLocation && this.currentCharacterToken.location) {
        this.currentCharacterToken.location.endLine = nextLocation.startLine;
        this.currentCharacterToken.location.endCol = nextLocation.startCol;
        this.currentCharacterToken.location.endOffset = nextLocation.startOffset;
      }
      switch (this.currentCharacterToken.type) {
        case TokenType.CHARACTER: {
          this.handler.onCharacter(this.currentCharacterToken);
          break;
        }
        case TokenType.NULL_CHARACTER: {
          this.handler.onNullCharacter(this.currentCharacterToken);
          break;
        }
        case TokenType.WHITESPACE_CHARACTER: {
          this.handler.onWhitespaceCharacter(this.currentCharacterToken);
          break;
        }
      }
      this.currentCharacterToken = null;
    }
  }
  _emitEOFToken() {
    const location = this.getCurrentLocation(0);
    if (location) {
      location.endLine = location.startLine;
      location.endCol = location.startCol;
      location.endOffset = location.startOffset;
    }
    this._emitCurrentCharacterToken(location);
    this.handler.onEof({ type: TokenType.EOF, location });
    this.active = false;
  }
  //Characters emission
  //OPTIMIZATION: The specification uses only one type of character token (one token per character).
  //This causes a huge memory overhead and a lot of unnecessary parser loops. parse5 uses 3 groups of characters.
  //If we have a sequence of characters that belong to the same group, the parser can process it
  //as a single solid character token.
  //So, there are 3 types of character tokens in parse5:
  //1)TokenType.NULL_CHARACTER - \u0000-character sequences (e.g. '\u0000\u0000\u0000')
  //2)TokenType.WHITESPACE_CHARACTER - any whitespace/new-line character sequences (e.g. '\n  \r\t   \f')
  //3)TokenType.CHARACTER - any character sequence which don't belong to groups 1 and 2 (e.g. 'abcdef1234@@#$%^')
  _appendCharToCurrentCharacterToken(type, ch) {
    if (this.currentCharacterToken) {
      if (this.currentCharacterToken.type === type) {
        this.currentCharacterToken.chars += ch;
        return;
      } else {
        this.currentLocation = this.getCurrentLocation(0);
        this._emitCurrentCharacterToken(this.currentLocation);
        this.preprocessor.dropParsedChunk();
      }
    }
    this._createCharacterToken(type, ch);
  }
  _emitCodePoint(cp) {
    const type = isWhitespace$1(cp) ? TokenType.WHITESPACE_CHARACTER : cp === CODE_POINTS.NULL ? TokenType.NULL_CHARACTER : TokenType.CHARACTER;
    this._appendCharToCurrentCharacterToken(type, String.fromCodePoint(cp));
  }
  //NOTE: used when we emit characters explicitly.
  //This is always for non-whitespace and non-null characters, which allows us to avoid additional checks.
  _emitChars(ch) {
    this._appendCharToCurrentCharacterToken(TokenType.CHARACTER, ch);
  }
  // Character reference helpers
  _startCharacterReference() {
    this.returnState = this.state;
    this.state = State$1.CHARACTER_REFERENCE;
    this.entityStartPos = this.preprocessor.pos;
    this.entityDecoder.startEntity(this._isCharacterReferenceInAttribute() ? DecodingMode.Attribute : DecodingMode.Legacy);
  }
  _isCharacterReferenceInAttribute() {
    return this.returnState === State$1.ATTRIBUTE_VALUE_DOUBLE_QUOTED || this.returnState === State$1.ATTRIBUTE_VALUE_SINGLE_QUOTED || this.returnState === State$1.ATTRIBUTE_VALUE_UNQUOTED;
  }
  _flushCodePointConsumedAsCharacterReference(cp) {
    if (this._isCharacterReferenceInAttribute()) {
      this.currentAttr.value += String.fromCodePoint(cp);
    } else {
      this._emitCodePoint(cp);
    }
  }
  // Calling states this way turns out to be much faster than any other approach.
  _callState(cp) {
    switch (this.state) {
      case State$1.DATA: {
        this._stateData(cp);
        break;
      }
      case State$1.RCDATA: {
        this._stateRcdata(cp);
        break;
      }
      case State$1.RAWTEXT: {
        this._stateRawtext(cp);
        break;
      }
      case State$1.SCRIPT_DATA: {
        this._stateScriptData(cp);
        break;
      }
      case State$1.PLAINTEXT: {
        this._statePlaintext(cp);
        break;
      }
      case State$1.TAG_OPEN: {
        this._stateTagOpen(cp);
        break;
      }
      case State$1.END_TAG_OPEN: {
        this._stateEndTagOpen(cp);
        break;
      }
      case State$1.TAG_NAME: {
        this._stateTagName(cp);
        break;
      }
      case State$1.RCDATA_LESS_THAN_SIGN: {
        this._stateRcdataLessThanSign(cp);
        break;
      }
      case State$1.RCDATA_END_TAG_OPEN: {
        this._stateRcdataEndTagOpen(cp);
        break;
      }
      case State$1.RCDATA_END_TAG_NAME: {
        this._stateRcdataEndTagName(cp);
        break;
      }
      case State$1.RAWTEXT_LESS_THAN_SIGN: {
        this._stateRawtextLessThanSign(cp);
        break;
      }
      case State$1.RAWTEXT_END_TAG_OPEN: {
        this._stateRawtextEndTagOpen(cp);
        break;
      }
      case State$1.RAWTEXT_END_TAG_NAME: {
        this._stateRawtextEndTagName(cp);
        break;
      }
      case State$1.SCRIPT_DATA_LESS_THAN_SIGN: {
        this._stateScriptDataLessThanSign(cp);
        break;
      }
      case State$1.SCRIPT_DATA_END_TAG_OPEN: {
        this._stateScriptDataEndTagOpen(cp);
        break;
      }
      case State$1.SCRIPT_DATA_END_TAG_NAME: {
        this._stateScriptDataEndTagName(cp);
        break;
      }
      case State$1.SCRIPT_DATA_ESCAPE_START: {
        this._stateScriptDataEscapeStart(cp);
        break;
      }
      case State$1.SCRIPT_DATA_ESCAPE_START_DASH: {
        this._stateScriptDataEscapeStartDash(cp);
        break;
      }
      case State$1.SCRIPT_DATA_ESCAPED: {
        this._stateScriptDataEscaped(cp);
        break;
      }
      case State$1.SCRIPT_DATA_ESCAPED_DASH: {
        this._stateScriptDataEscapedDash(cp);
        break;
      }
      case State$1.SCRIPT_DATA_ESCAPED_DASH_DASH: {
        this._stateScriptDataEscapedDashDash(cp);
        break;
      }
      case State$1.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN: {
        this._stateScriptDataEscapedLessThanSign(cp);
        break;
      }
      case State$1.SCRIPT_DATA_ESCAPED_END_TAG_OPEN: {
        this._stateScriptDataEscapedEndTagOpen(cp);
        break;
      }
      case State$1.SCRIPT_DATA_ESCAPED_END_TAG_NAME: {
        this._stateScriptDataEscapedEndTagName(cp);
        break;
      }
      case State$1.SCRIPT_DATA_DOUBLE_ESCAPE_START: {
        this._stateScriptDataDoubleEscapeStart(cp);
        break;
      }
      case State$1.SCRIPT_DATA_DOUBLE_ESCAPED: {
        this._stateScriptDataDoubleEscaped(cp);
        break;
      }
      case State$1.SCRIPT_DATA_DOUBLE_ESCAPED_DASH: {
        this._stateScriptDataDoubleEscapedDash(cp);
        break;
      }
      case State$1.SCRIPT_DATA_DOUBLE_ESCAPED_DASH_DASH: {
        this._stateScriptDataDoubleEscapedDashDash(cp);
        break;
      }
      case State$1.SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN: {
        this._stateScriptDataDoubleEscapedLessThanSign(cp);
        break;
      }
      case State$1.SCRIPT_DATA_DOUBLE_ESCAPE_END: {
        this._stateScriptDataDoubleEscapeEnd(cp);
        break;
      }
      case State$1.BEFORE_ATTRIBUTE_NAME: {
        this._stateBeforeAttributeName(cp);
        break;
      }
      case State$1.ATTRIBUTE_NAME: {
        this._stateAttributeName(cp);
        break;
      }
      case State$1.AFTER_ATTRIBUTE_NAME: {
        this._stateAfterAttributeName(cp);
        break;
      }
      case State$1.BEFORE_ATTRIBUTE_VALUE: {
        this._stateBeforeAttributeValue(cp);
        break;
      }
      case State$1.ATTRIBUTE_VALUE_DOUBLE_QUOTED: {
        this._stateAttributeValueDoubleQuoted(cp);
        break;
      }
      case State$1.ATTRIBUTE_VALUE_SINGLE_QUOTED: {
        this._stateAttributeValueSingleQuoted(cp);
        break;
      }
      case State$1.ATTRIBUTE_VALUE_UNQUOTED: {
        this._stateAttributeValueUnquoted(cp);
        break;
      }
      case State$1.AFTER_ATTRIBUTE_VALUE_QUOTED: {
        this._stateAfterAttributeValueQuoted(cp);
        break;
      }
      case State$1.SELF_CLOSING_START_TAG: {
        this._stateSelfClosingStartTag(cp);
        break;
      }
      case State$1.BOGUS_COMMENT: {
        this._stateBogusComment(cp);
        break;
      }
      case State$1.MARKUP_DECLARATION_OPEN: {
        this._stateMarkupDeclarationOpen(cp);
        break;
      }
      case State$1.COMMENT_START: {
        this._stateCommentStart(cp);
        break;
      }
      case State$1.COMMENT_START_DASH: {
        this._stateCommentStartDash(cp);
        break;
      }
      case State$1.COMMENT: {
        this._stateComment(cp);
        break;
      }
      case State$1.COMMENT_LESS_THAN_SIGN: {
        this._stateCommentLessThanSign(cp);
        break;
      }
      case State$1.COMMENT_LESS_THAN_SIGN_BANG: {
        this._stateCommentLessThanSignBang(cp);
        break;
      }
      case State$1.COMMENT_LESS_THAN_SIGN_BANG_DASH: {
        this._stateCommentLessThanSignBangDash(cp);
        break;
      }
      case State$1.COMMENT_LESS_THAN_SIGN_BANG_DASH_DASH: {
        this._stateCommentLessThanSignBangDashDash(cp);
        break;
      }
      case State$1.COMMENT_END_DASH: {
        this._stateCommentEndDash(cp);
        break;
      }
      case State$1.COMMENT_END: {
        this._stateCommentEnd(cp);
        break;
      }
      case State$1.COMMENT_END_BANG: {
        this._stateCommentEndBang(cp);
        break;
      }
      case State$1.DOCTYPE: {
        this._stateDoctype(cp);
        break;
      }
      case State$1.BEFORE_DOCTYPE_NAME: {
        this._stateBeforeDoctypeName(cp);
        break;
      }
      case State$1.DOCTYPE_NAME: {
        this._stateDoctypeName(cp);
        break;
      }
      case State$1.AFTER_DOCTYPE_NAME: {
        this._stateAfterDoctypeName(cp);
        break;
      }
      case State$1.AFTER_DOCTYPE_PUBLIC_KEYWORD: {
        this._stateAfterDoctypePublicKeyword(cp);
        break;
      }
      case State$1.BEFORE_DOCTYPE_PUBLIC_IDENTIFIER: {
        this._stateBeforeDoctypePublicIdentifier(cp);
        break;
      }
      case State$1.DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED: {
        this._stateDoctypePublicIdentifierDoubleQuoted(cp);
        break;
      }
      case State$1.DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED: {
        this._stateDoctypePublicIdentifierSingleQuoted(cp);
        break;
      }
      case State$1.AFTER_DOCTYPE_PUBLIC_IDENTIFIER: {
        this._stateAfterDoctypePublicIdentifier(cp);
        break;
      }
      case State$1.BETWEEN_DOCTYPE_PUBLIC_AND_SYSTEM_IDENTIFIERS: {
        this._stateBetweenDoctypePublicAndSystemIdentifiers(cp);
        break;
      }
      case State$1.AFTER_DOCTYPE_SYSTEM_KEYWORD: {
        this._stateAfterDoctypeSystemKeyword(cp);
        break;
      }
      case State$1.BEFORE_DOCTYPE_SYSTEM_IDENTIFIER: {
        this._stateBeforeDoctypeSystemIdentifier(cp);
        break;
      }
      case State$1.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED: {
        this._stateDoctypeSystemIdentifierDoubleQuoted(cp);
        break;
      }
      case State$1.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED: {
        this._stateDoctypeSystemIdentifierSingleQuoted(cp);
        break;
      }
      case State$1.AFTER_DOCTYPE_SYSTEM_IDENTIFIER: {
        this._stateAfterDoctypeSystemIdentifier(cp);
        break;
      }
      case State$1.BOGUS_DOCTYPE: {
        this._stateBogusDoctype(cp);
        break;
      }
      case State$1.CDATA_SECTION: {
        this._stateCdataSection(cp);
        break;
      }
      case State$1.CDATA_SECTION_BRACKET: {
        this._stateCdataSectionBracket(cp);
        break;
      }
      case State$1.CDATA_SECTION_END: {
        this._stateCdataSectionEnd(cp);
        break;
      }
      case State$1.CHARACTER_REFERENCE: {
        this._stateCharacterReference();
        break;
      }
      case State$1.AMBIGUOUS_AMPERSAND: {
        this._stateAmbiguousAmpersand(cp);
        break;
      }
      default: {
        throw new Error("Unknown state");
      }
    }
  }
  // State machine
  // Data state
  //------------------------------------------------------------------
  _stateData(cp) {
    switch (cp) {
      case CODE_POINTS.LESS_THAN_SIGN: {
        this.state = State$1.TAG_OPEN;
        break;
      }
      case CODE_POINTS.AMPERSAND: {
        this._startCharacterReference();
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        this._emitCodePoint(cp);
        break;
      }
      case CODE_POINTS.EOF: {
        this._emitEOFToken();
        break;
      }
      default: {
        this._emitCodePoint(cp);
      }
    }
  }
  //  RCDATA state
  //------------------------------------------------------------------
  _stateRcdata(cp) {
    switch (cp) {
      case CODE_POINTS.AMPERSAND: {
        this._startCharacterReference();
        break;
      }
      case CODE_POINTS.LESS_THAN_SIGN: {
        this.state = State$1.RCDATA_LESS_THAN_SIGN;
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        this._emitChars(REPLACEMENT_CHARACTER);
        break;
      }
      case CODE_POINTS.EOF: {
        this._emitEOFToken();
        break;
      }
      default: {
        this._emitCodePoint(cp);
      }
    }
  }
  // RAWTEXT state
  //------------------------------------------------------------------
  _stateRawtext(cp) {
    switch (cp) {
      case CODE_POINTS.LESS_THAN_SIGN: {
        this.state = State$1.RAWTEXT_LESS_THAN_SIGN;
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        this._emitChars(REPLACEMENT_CHARACTER);
        break;
      }
      case CODE_POINTS.EOF: {
        this._emitEOFToken();
        break;
      }
      default: {
        this._emitCodePoint(cp);
      }
    }
  }
  // Script data state
  //------------------------------------------------------------------
  _stateScriptData(cp) {
    switch (cp) {
      case CODE_POINTS.LESS_THAN_SIGN: {
        this.state = State$1.SCRIPT_DATA_LESS_THAN_SIGN;
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        this._emitChars(REPLACEMENT_CHARACTER);
        break;
      }
      case CODE_POINTS.EOF: {
        this._emitEOFToken();
        break;
      }
      default: {
        this._emitCodePoint(cp);
      }
    }
  }
  // PLAINTEXT state
  //------------------------------------------------------------------
  _statePlaintext(cp) {
    switch (cp) {
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        this._emitChars(REPLACEMENT_CHARACTER);
        break;
      }
      case CODE_POINTS.EOF: {
        this._emitEOFToken();
        break;
      }
      default: {
        this._emitCodePoint(cp);
      }
    }
  }
  // Tag open state
  //------------------------------------------------------------------
  _stateTagOpen(cp) {
    if (isAsciiLetter(cp)) {
      this._createStartTagToken();
      this.state = State$1.TAG_NAME;
      this._stateTagName(cp);
    } else
      switch (cp) {
        case CODE_POINTS.EXCLAMATION_MARK: {
          this.state = State$1.MARKUP_DECLARATION_OPEN;
          break;
        }
        case CODE_POINTS.SOLIDUS: {
          this.state = State$1.END_TAG_OPEN;
          break;
        }
        case CODE_POINTS.QUESTION_MARK: {
          this._err(ERR.unexpectedQuestionMarkInsteadOfTagName);
          this._createCommentToken(1);
          this.state = State$1.BOGUS_COMMENT;
          this._stateBogusComment(cp);
          break;
        }
        case CODE_POINTS.EOF: {
          this._err(ERR.eofBeforeTagName);
          this._emitChars("<");
          this._emitEOFToken();
          break;
        }
        default: {
          this._err(ERR.invalidFirstCharacterOfTagName);
          this._emitChars("<");
          this.state = State$1.DATA;
          this._stateData(cp);
        }
      }
  }
  // End tag open state
  //------------------------------------------------------------------
  _stateEndTagOpen(cp) {
    if (isAsciiLetter(cp)) {
      this._createEndTagToken();
      this.state = State$1.TAG_NAME;
      this._stateTagName(cp);
    } else
      switch (cp) {
        case CODE_POINTS.GREATER_THAN_SIGN: {
          this._err(ERR.missingEndTagName);
          this.state = State$1.DATA;
          break;
        }
        case CODE_POINTS.EOF: {
          this._err(ERR.eofBeforeTagName);
          this._emitChars("</");
          this._emitEOFToken();
          break;
        }
        default: {
          this._err(ERR.invalidFirstCharacterOfTagName);
          this._createCommentToken(2);
          this.state = State$1.BOGUS_COMMENT;
          this._stateBogusComment(cp);
        }
      }
  }
  // Tag name state
  //------------------------------------------------------------------
  _stateTagName(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        this.state = State$1.BEFORE_ATTRIBUTE_NAME;
        break;
      }
      case CODE_POINTS.SOLIDUS: {
        this.state = State$1.SELF_CLOSING_START_TAG;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this.state = State$1.DATA;
        this.emitCurrentTagToken();
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        token.tagName += REPLACEMENT_CHARACTER;
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInTag);
        this._emitEOFToken();
        break;
      }
      default: {
        token.tagName += String.fromCodePoint(isAsciiUpper(cp) ? toAsciiLower(cp) : cp);
      }
    }
  }
  // RCDATA less-than sign state
  //------------------------------------------------------------------
  _stateRcdataLessThanSign(cp) {
    if (cp === CODE_POINTS.SOLIDUS) {
      this.state = State$1.RCDATA_END_TAG_OPEN;
    } else {
      this._emitChars("<");
      this.state = State$1.RCDATA;
      this._stateRcdata(cp);
    }
  }
  // RCDATA end tag open state
  //------------------------------------------------------------------
  _stateRcdataEndTagOpen(cp) {
    if (isAsciiLetter(cp)) {
      this.state = State$1.RCDATA_END_TAG_NAME;
      this._stateRcdataEndTagName(cp);
    } else {
      this._emitChars("</");
      this.state = State$1.RCDATA;
      this._stateRcdata(cp);
    }
  }
  handleSpecialEndTag(_cp) {
    if (!this.preprocessor.startsWith(this.lastStartTagName, false)) {
      return !this._ensureHibernation();
    }
    this._createEndTagToken();
    const token = this.currentToken;
    token.tagName = this.lastStartTagName;
    const cp = this.preprocessor.peek(this.lastStartTagName.length);
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        this._advanceBy(this.lastStartTagName.length);
        this.state = State$1.BEFORE_ATTRIBUTE_NAME;
        return false;
      }
      case CODE_POINTS.SOLIDUS: {
        this._advanceBy(this.lastStartTagName.length);
        this.state = State$1.SELF_CLOSING_START_TAG;
        return false;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this._advanceBy(this.lastStartTagName.length);
        this.emitCurrentTagToken();
        this.state = State$1.DATA;
        return false;
      }
      default: {
        return !this._ensureHibernation();
      }
    }
  }
  // RCDATA end tag name state
  //------------------------------------------------------------------
  _stateRcdataEndTagName(cp) {
    if (this.handleSpecialEndTag(cp)) {
      this._emitChars("</");
      this.state = State$1.RCDATA;
      this._stateRcdata(cp);
    }
  }
  // RAWTEXT less-than sign state
  //------------------------------------------------------------------
  _stateRawtextLessThanSign(cp) {
    if (cp === CODE_POINTS.SOLIDUS) {
      this.state = State$1.RAWTEXT_END_TAG_OPEN;
    } else {
      this._emitChars("<");
      this.state = State$1.RAWTEXT;
      this._stateRawtext(cp);
    }
  }
  // RAWTEXT end tag open state
  //------------------------------------------------------------------
  _stateRawtextEndTagOpen(cp) {
    if (isAsciiLetter(cp)) {
      this.state = State$1.RAWTEXT_END_TAG_NAME;
      this._stateRawtextEndTagName(cp);
    } else {
      this._emitChars("</");
      this.state = State$1.RAWTEXT;
      this._stateRawtext(cp);
    }
  }
  // RAWTEXT end tag name state
  //------------------------------------------------------------------
  _stateRawtextEndTagName(cp) {
    if (this.handleSpecialEndTag(cp)) {
      this._emitChars("</");
      this.state = State$1.RAWTEXT;
      this._stateRawtext(cp);
    }
  }
  // Script data less-than sign state
  //------------------------------------------------------------------
  _stateScriptDataLessThanSign(cp) {
    switch (cp) {
      case CODE_POINTS.SOLIDUS: {
        this.state = State$1.SCRIPT_DATA_END_TAG_OPEN;
        break;
      }
      case CODE_POINTS.EXCLAMATION_MARK: {
        this.state = State$1.SCRIPT_DATA_ESCAPE_START;
        this._emitChars("<!");
        break;
      }
      default: {
        this._emitChars("<");
        this.state = State$1.SCRIPT_DATA;
        this._stateScriptData(cp);
      }
    }
  }
  // Script data end tag open state
  //------------------------------------------------------------------
  _stateScriptDataEndTagOpen(cp) {
    if (isAsciiLetter(cp)) {
      this.state = State$1.SCRIPT_DATA_END_TAG_NAME;
      this._stateScriptDataEndTagName(cp);
    } else {
      this._emitChars("</");
      this.state = State$1.SCRIPT_DATA;
      this._stateScriptData(cp);
    }
  }
  // Script data end tag name state
  //------------------------------------------------------------------
  _stateScriptDataEndTagName(cp) {
    if (this.handleSpecialEndTag(cp)) {
      this._emitChars("</");
      this.state = State$1.SCRIPT_DATA;
      this._stateScriptData(cp);
    }
  }
  // Script data escape start state
  //------------------------------------------------------------------
  _stateScriptDataEscapeStart(cp) {
    if (cp === CODE_POINTS.HYPHEN_MINUS) {
      this.state = State$1.SCRIPT_DATA_ESCAPE_START_DASH;
      this._emitChars("-");
    } else {
      this.state = State$1.SCRIPT_DATA;
      this._stateScriptData(cp);
    }
  }
  // Script data escape start dash state
  //------------------------------------------------------------------
  _stateScriptDataEscapeStartDash(cp) {
    if (cp === CODE_POINTS.HYPHEN_MINUS) {
      this.state = State$1.SCRIPT_DATA_ESCAPED_DASH_DASH;
      this._emitChars("-");
    } else {
      this.state = State$1.SCRIPT_DATA;
      this._stateScriptData(cp);
    }
  }
  // Script data escaped state
  //------------------------------------------------------------------
  _stateScriptDataEscaped(cp) {
    switch (cp) {
      case CODE_POINTS.HYPHEN_MINUS: {
        this.state = State$1.SCRIPT_DATA_ESCAPED_DASH;
        this._emitChars("-");
        break;
      }
      case CODE_POINTS.LESS_THAN_SIGN: {
        this.state = State$1.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN;
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        this._emitChars(REPLACEMENT_CHARACTER);
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInScriptHtmlCommentLikeText);
        this._emitEOFToken();
        break;
      }
      default: {
        this._emitCodePoint(cp);
      }
    }
  }
  // Script data escaped dash state
  //------------------------------------------------------------------
  _stateScriptDataEscapedDash(cp) {
    switch (cp) {
      case CODE_POINTS.HYPHEN_MINUS: {
        this.state = State$1.SCRIPT_DATA_ESCAPED_DASH_DASH;
        this._emitChars("-");
        break;
      }
      case CODE_POINTS.LESS_THAN_SIGN: {
        this.state = State$1.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN;
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        this.state = State$1.SCRIPT_DATA_ESCAPED;
        this._emitChars(REPLACEMENT_CHARACTER);
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInScriptHtmlCommentLikeText);
        this._emitEOFToken();
        break;
      }
      default: {
        this.state = State$1.SCRIPT_DATA_ESCAPED;
        this._emitCodePoint(cp);
      }
    }
  }
  // Script data escaped dash dash state
  //------------------------------------------------------------------
  _stateScriptDataEscapedDashDash(cp) {
    switch (cp) {
      case CODE_POINTS.HYPHEN_MINUS: {
        this._emitChars("-");
        break;
      }
      case CODE_POINTS.LESS_THAN_SIGN: {
        this.state = State$1.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this.state = State$1.SCRIPT_DATA;
        this._emitChars(">");
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        this.state = State$1.SCRIPT_DATA_ESCAPED;
        this._emitChars(REPLACEMENT_CHARACTER);
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInScriptHtmlCommentLikeText);
        this._emitEOFToken();
        break;
      }
      default: {
        this.state = State$1.SCRIPT_DATA_ESCAPED;
        this._emitCodePoint(cp);
      }
    }
  }
  // Script data escaped less-than sign state
  //------------------------------------------------------------------
  _stateScriptDataEscapedLessThanSign(cp) {
    if (cp === CODE_POINTS.SOLIDUS) {
      this.state = State$1.SCRIPT_DATA_ESCAPED_END_TAG_OPEN;
    } else if (isAsciiLetter(cp)) {
      this._emitChars("<");
      this.state = State$1.SCRIPT_DATA_DOUBLE_ESCAPE_START;
      this._stateScriptDataDoubleEscapeStart(cp);
    } else {
      this._emitChars("<");
      this.state = State$1.SCRIPT_DATA_ESCAPED;
      this._stateScriptDataEscaped(cp);
    }
  }
  // Script data escaped end tag open state
  //------------------------------------------------------------------
  _stateScriptDataEscapedEndTagOpen(cp) {
    if (isAsciiLetter(cp)) {
      this.state = State$1.SCRIPT_DATA_ESCAPED_END_TAG_NAME;
      this._stateScriptDataEscapedEndTagName(cp);
    } else {
      this._emitChars("</");
      this.state = State$1.SCRIPT_DATA_ESCAPED;
      this._stateScriptDataEscaped(cp);
    }
  }
  // Script data escaped end tag name state
  //------------------------------------------------------------------
  _stateScriptDataEscapedEndTagName(cp) {
    if (this.handleSpecialEndTag(cp)) {
      this._emitChars("</");
      this.state = State$1.SCRIPT_DATA_ESCAPED;
      this._stateScriptDataEscaped(cp);
    }
  }
  // Script data double escape start state
  //------------------------------------------------------------------
  _stateScriptDataDoubleEscapeStart(cp) {
    if (this.preprocessor.startsWith(SEQUENCES.SCRIPT, false) && isScriptDataDoubleEscapeSequenceEnd(this.preprocessor.peek(SEQUENCES.SCRIPT.length))) {
      this._emitCodePoint(cp);
      for (let i = 0; i < SEQUENCES.SCRIPT.length; i++) {
        this._emitCodePoint(this._consume());
      }
      this.state = State$1.SCRIPT_DATA_DOUBLE_ESCAPED;
    } else if (!this._ensureHibernation()) {
      this.state = State$1.SCRIPT_DATA_ESCAPED;
      this._stateScriptDataEscaped(cp);
    }
  }
  // Script data double escaped state
  //------------------------------------------------------------------
  _stateScriptDataDoubleEscaped(cp) {
    switch (cp) {
      case CODE_POINTS.HYPHEN_MINUS: {
        this.state = State$1.SCRIPT_DATA_DOUBLE_ESCAPED_DASH;
        this._emitChars("-");
        break;
      }
      case CODE_POINTS.LESS_THAN_SIGN: {
        this.state = State$1.SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN;
        this._emitChars("<");
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        this._emitChars(REPLACEMENT_CHARACTER);
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInScriptHtmlCommentLikeText);
        this._emitEOFToken();
        break;
      }
      default: {
        this._emitCodePoint(cp);
      }
    }
  }
  // Script data double escaped dash state
  //------------------------------------------------------------------
  _stateScriptDataDoubleEscapedDash(cp) {
    switch (cp) {
      case CODE_POINTS.HYPHEN_MINUS: {
        this.state = State$1.SCRIPT_DATA_DOUBLE_ESCAPED_DASH_DASH;
        this._emitChars("-");
        break;
      }
      case CODE_POINTS.LESS_THAN_SIGN: {
        this.state = State$1.SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN;
        this._emitChars("<");
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        this.state = State$1.SCRIPT_DATA_DOUBLE_ESCAPED;
        this._emitChars(REPLACEMENT_CHARACTER);
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInScriptHtmlCommentLikeText);
        this._emitEOFToken();
        break;
      }
      default: {
        this.state = State$1.SCRIPT_DATA_DOUBLE_ESCAPED;
        this._emitCodePoint(cp);
      }
    }
  }
  // Script data double escaped dash dash state
  //------------------------------------------------------------------
  _stateScriptDataDoubleEscapedDashDash(cp) {
    switch (cp) {
      case CODE_POINTS.HYPHEN_MINUS: {
        this._emitChars("-");
        break;
      }
      case CODE_POINTS.LESS_THAN_SIGN: {
        this.state = State$1.SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN;
        this._emitChars("<");
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this.state = State$1.SCRIPT_DATA;
        this._emitChars(">");
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        this.state = State$1.SCRIPT_DATA_DOUBLE_ESCAPED;
        this._emitChars(REPLACEMENT_CHARACTER);
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInScriptHtmlCommentLikeText);
        this._emitEOFToken();
        break;
      }
      default: {
        this.state = State$1.SCRIPT_DATA_DOUBLE_ESCAPED;
        this._emitCodePoint(cp);
      }
    }
  }
  // Script data double escaped less-than sign state
  //------------------------------------------------------------------
  _stateScriptDataDoubleEscapedLessThanSign(cp) {
    if (cp === CODE_POINTS.SOLIDUS) {
      this.state = State$1.SCRIPT_DATA_DOUBLE_ESCAPE_END;
      this._emitChars("/");
    } else {
      this.state = State$1.SCRIPT_DATA_DOUBLE_ESCAPED;
      this._stateScriptDataDoubleEscaped(cp);
    }
  }
  // Script data double escape end state
  //------------------------------------------------------------------
  _stateScriptDataDoubleEscapeEnd(cp) {
    if (this.preprocessor.startsWith(SEQUENCES.SCRIPT, false) && isScriptDataDoubleEscapeSequenceEnd(this.preprocessor.peek(SEQUENCES.SCRIPT.length))) {
      this._emitCodePoint(cp);
      for (let i = 0; i < SEQUENCES.SCRIPT.length; i++) {
        this._emitCodePoint(this._consume());
      }
      this.state = State$1.SCRIPT_DATA_ESCAPED;
    } else if (!this._ensureHibernation()) {
      this.state = State$1.SCRIPT_DATA_DOUBLE_ESCAPED;
      this._stateScriptDataDoubleEscaped(cp);
    }
  }
  // Before attribute name state
  //------------------------------------------------------------------
  _stateBeforeAttributeName(cp) {
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        break;
      }
      case CODE_POINTS.SOLIDUS:
      case CODE_POINTS.GREATER_THAN_SIGN:
      case CODE_POINTS.EOF: {
        this.state = State$1.AFTER_ATTRIBUTE_NAME;
        this._stateAfterAttributeName(cp);
        break;
      }
      case CODE_POINTS.EQUALS_SIGN: {
        this._err(ERR.unexpectedEqualsSignBeforeAttributeName);
        this._createAttr("=");
        this.state = State$1.ATTRIBUTE_NAME;
        break;
      }
      default: {
        this._createAttr("");
        this.state = State$1.ATTRIBUTE_NAME;
        this._stateAttributeName(cp);
      }
    }
  }
  // Attribute name state
  //------------------------------------------------------------------
  _stateAttributeName(cp) {
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED:
      case CODE_POINTS.SOLIDUS:
      case CODE_POINTS.GREATER_THAN_SIGN:
      case CODE_POINTS.EOF: {
        this._leaveAttrName();
        this.state = State$1.AFTER_ATTRIBUTE_NAME;
        this._stateAfterAttributeName(cp);
        break;
      }
      case CODE_POINTS.EQUALS_SIGN: {
        this._leaveAttrName();
        this.state = State$1.BEFORE_ATTRIBUTE_VALUE;
        break;
      }
      case CODE_POINTS.QUOTATION_MARK:
      case CODE_POINTS.APOSTROPHE:
      case CODE_POINTS.LESS_THAN_SIGN: {
        this._err(ERR.unexpectedCharacterInAttributeName);
        this.currentAttr.name += String.fromCodePoint(cp);
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        this.currentAttr.name += REPLACEMENT_CHARACTER;
        break;
      }
      default: {
        this.currentAttr.name += String.fromCodePoint(isAsciiUpper(cp) ? toAsciiLower(cp) : cp);
      }
    }
  }
  // After attribute name state
  //------------------------------------------------------------------
  _stateAfterAttributeName(cp) {
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        break;
      }
      case CODE_POINTS.SOLIDUS: {
        this.state = State$1.SELF_CLOSING_START_TAG;
        break;
      }
      case CODE_POINTS.EQUALS_SIGN: {
        this.state = State$1.BEFORE_ATTRIBUTE_VALUE;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this.state = State$1.DATA;
        this.emitCurrentTagToken();
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInTag);
        this._emitEOFToken();
        break;
      }
      default: {
        this._createAttr("");
        this.state = State$1.ATTRIBUTE_NAME;
        this._stateAttributeName(cp);
      }
    }
  }
  // Before attribute value state
  //------------------------------------------------------------------
  _stateBeforeAttributeValue(cp) {
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        break;
      }
      case CODE_POINTS.QUOTATION_MARK: {
        this.state = State$1.ATTRIBUTE_VALUE_DOUBLE_QUOTED;
        break;
      }
      case CODE_POINTS.APOSTROPHE: {
        this.state = State$1.ATTRIBUTE_VALUE_SINGLE_QUOTED;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this._err(ERR.missingAttributeValue);
        this.state = State$1.DATA;
        this.emitCurrentTagToken();
        break;
      }
      default: {
        this.state = State$1.ATTRIBUTE_VALUE_UNQUOTED;
        this._stateAttributeValueUnquoted(cp);
      }
    }
  }
  // Attribute value (double-quoted) state
  //------------------------------------------------------------------
  _stateAttributeValueDoubleQuoted(cp) {
    switch (cp) {
      case CODE_POINTS.QUOTATION_MARK: {
        this.state = State$1.AFTER_ATTRIBUTE_VALUE_QUOTED;
        break;
      }
      case CODE_POINTS.AMPERSAND: {
        this._startCharacterReference();
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        this.currentAttr.value += REPLACEMENT_CHARACTER;
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInTag);
        this._emitEOFToken();
        break;
      }
      default: {
        this.currentAttr.value += String.fromCodePoint(cp);
      }
    }
  }
  // Attribute value (single-quoted) state
  //------------------------------------------------------------------
  _stateAttributeValueSingleQuoted(cp) {
    switch (cp) {
      case CODE_POINTS.APOSTROPHE: {
        this.state = State$1.AFTER_ATTRIBUTE_VALUE_QUOTED;
        break;
      }
      case CODE_POINTS.AMPERSAND: {
        this._startCharacterReference();
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        this.currentAttr.value += REPLACEMENT_CHARACTER;
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInTag);
        this._emitEOFToken();
        break;
      }
      default: {
        this.currentAttr.value += String.fromCodePoint(cp);
      }
    }
  }
  // Attribute value (unquoted) state
  //------------------------------------------------------------------
  _stateAttributeValueUnquoted(cp) {
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        this._leaveAttrValue();
        this.state = State$1.BEFORE_ATTRIBUTE_NAME;
        break;
      }
      case CODE_POINTS.AMPERSAND: {
        this._startCharacterReference();
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this._leaveAttrValue();
        this.state = State$1.DATA;
        this.emitCurrentTagToken();
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        this.currentAttr.value += REPLACEMENT_CHARACTER;
        break;
      }
      case CODE_POINTS.QUOTATION_MARK:
      case CODE_POINTS.APOSTROPHE:
      case CODE_POINTS.LESS_THAN_SIGN:
      case CODE_POINTS.EQUALS_SIGN:
      case CODE_POINTS.GRAVE_ACCENT: {
        this._err(ERR.unexpectedCharacterInUnquotedAttributeValue);
        this.currentAttr.value += String.fromCodePoint(cp);
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInTag);
        this._emitEOFToken();
        break;
      }
      default: {
        this.currentAttr.value += String.fromCodePoint(cp);
      }
    }
  }
  // After attribute value (quoted) state
  //------------------------------------------------------------------
  _stateAfterAttributeValueQuoted(cp) {
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        this._leaveAttrValue();
        this.state = State$1.BEFORE_ATTRIBUTE_NAME;
        break;
      }
      case CODE_POINTS.SOLIDUS: {
        this._leaveAttrValue();
        this.state = State$1.SELF_CLOSING_START_TAG;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this._leaveAttrValue();
        this.state = State$1.DATA;
        this.emitCurrentTagToken();
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInTag);
        this._emitEOFToken();
        break;
      }
      default: {
        this._err(ERR.missingWhitespaceBetweenAttributes);
        this.state = State$1.BEFORE_ATTRIBUTE_NAME;
        this._stateBeforeAttributeName(cp);
      }
    }
  }
  // Self-closing start tag state
  //------------------------------------------------------------------
  _stateSelfClosingStartTag(cp) {
    switch (cp) {
      case CODE_POINTS.GREATER_THAN_SIGN: {
        const token = this.currentToken;
        token.selfClosing = true;
        this.state = State$1.DATA;
        this.emitCurrentTagToken();
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInTag);
        this._emitEOFToken();
        break;
      }
      default: {
        this._err(ERR.unexpectedSolidusInTag);
        this.state = State$1.BEFORE_ATTRIBUTE_NAME;
        this._stateBeforeAttributeName(cp);
      }
    }
  }
  // Bogus comment state
  //------------------------------------------------------------------
  _stateBogusComment(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this.state = State$1.DATA;
        this.emitCurrentComment(token);
        break;
      }
      case CODE_POINTS.EOF: {
        this.emitCurrentComment(token);
        this._emitEOFToken();
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        token.data += REPLACEMENT_CHARACTER;
        break;
      }
      default: {
        token.data += String.fromCodePoint(cp);
      }
    }
  }
  // Markup declaration open state
  //------------------------------------------------------------------
  _stateMarkupDeclarationOpen(cp) {
    if (this._consumeSequenceIfMatch(SEQUENCES.DASH_DASH, true)) {
      this._createCommentToken(SEQUENCES.DASH_DASH.length + 1);
      this.state = State$1.COMMENT_START;
    } else if (this._consumeSequenceIfMatch(SEQUENCES.DOCTYPE, false)) {
      this.currentLocation = this.getCurrentLocation(SEQUENCES.DOCTYPE.length + 1);
      this.state = State$1.DOCTYPE;
    } else if (this._consumeSequenceIfMatch(SEQUENCES.CDATA_START, true)) {
      if (this.inForeignNode) {
        this.state = State$1.CDATA_SECTION;
      } else {
        this._err(ERR.cdataInHtmlContent);
        this._createCommentToken(SEQUENCES.CDATA_START.length + 1);
        this.currentToken.data = "[CDATA[";
        this.state = State$1.BOGUS_COMMENT;
      }
    } else if (!this._ensureHibernation()) {
      this._err(ERR.incorrectlyOpenedComment);
      this._createCommentToken(2);
      this.state = State$1.BOGUS_COMMENT;
      this._stateBogusComment(cp);
    }
  }
  // Comment start state
  //------------------------------------------------------------------
  _stateCommentStart(cp) {
    switch (cp) {
      case CODE_POINTS.HYPHEN_MINUS: {
        this.state = State$1.COMMENT_START_DASH;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this._err(ERR.abruptClosingOfEmptyComment);
        this.state = State$1.DATA;
        const token = this.currentToken;
        this.emitCurrentComment(token);
        break;
      }
      default: {
        this.state = State$1.COMMENT;
        this._stateComment(cp);
      }
    }
  }
  // Comment start dash state
  //------------------------------------------------------------------
  _stateCommentStartDash(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.HYPHEN_MINUS: {
        this.state = State$1.COMMENT_END;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this._err(ERR.abruptClosingOfEmptyComment);
        this.state = State$1.DATA;
        this.emitCurrentComment(token);
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInComment);
        this.emitCurrentComment(token);
        this._emitEOFToken();
        break;
      }
      default: {
        token.data += "-";
        this.state = State$1.COMMENT;
        this._stateComment(cp);
      }
    }
  }
  // Comment state
  //------------------------------------------------------------------
  _stateComment(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.HYPHEN_MINUS: {
        this.state = State$1.COMMENT_END_DASH;
        break;
      }
      case CODE_POINTS.LESS_THAN_SIGN: {
        token.data += "<";
        this.state = State$1.COMMENT_LESS_THAN_SIGN;
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        token.data += REPLACEMENT_CHARACTER;
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInComment);
        this.emitCurrentComment(token);
        this._emitEOFToken();
        break;
      }
      default: {
        token.data += String.fromCodePoint(cp);
      }
    }
  }
  // Comment less-than sign state
  //------------------------------------------------------------------
  _stateCommentLessThanSign(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.EXCLAMATION_MARK: {
        token.data += "!";
        this.state = State$1.COMMENT_LESS_THAN_SIGN_BANG;
        break;
      }
      case CODE_POINTS.LESS_THAN_SIGN: {
        token.data += "<";
        break;
      }
      default: {
        this.state = State$1.COMMENT;
        this._stateComment(cp);
      }
    }
  }
  // Comment less-than sign bang state
  //------------------------------------------------------------------
  _stateCommentLessThanSignBang(cp) {
    if (cp === CODE_POINTS.HYPHEN_MINUS) {
      this.state = State$1.COMMENT_LESS_THAN_SIGN_BANG_DASH;
    } else {
      this.state = State$1.COMMENT;
      this._stateComment(cp);
    }
  }
  // Comment less-than sign bang dash state
  //------------------------------------------------------------------
  _stateCommentLessThanSignBangDash(cp) {
    if (cp === CODE_POINTS.HYPHEN_MINUS) {
      this.state = State$1.COMMENT_LESS_THAN_SIGN_BANG_DASH_DASH;
    } else {
      this.state = State$1.COMMENT_END_DASH;
      this._stateCommentEndDash(cp);
    }
  }
  // Comment less-than sign bang dash dash state
  //------------------------------------------------------------------
  _stateCommentLessThanSignBangDashDash(cp) {
    if (cp !== CODE_POINTS.GREATER_THAN_SIGN && cp !== CODE_POINTS.EOF) {
      this._err(ERR.nestedComment);
    }
    this.state = State$1.COMMENT_END;
    this._stateCommentEnd(cp);
  }
  // Comment end dash state
  //------------------------------------------------------------------
  _stateCommentEndDash(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.HYPHEN_MINUS: {
        this.state = State$1.COMMENT_END;
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInComment);
        this.emitCurrentComment(token);
        this._emitEOFToken();
        break;
      }
      default: {
        token.data += "-";
        this.state = State$1.COMMENT;
        this._stateComment(cp);
      }
    }
  }
  // Comment end state
  //------------------------------------------------------------------
  _stateCommentEnd(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this.state = State$1.DATA;
        this.emitCurrentComment(token);
        break;
      }
      case CODE_POINTS.EXCLAMATION_MARK: {
        this.state = State$1.COMMENT_END_BANG;
        break;
      }
      case CODE_POINTS.HYPHEN_MINUS: {
        token.data += "-";
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInComment);
        this.emitCurrentComment(token);
        this._emitEOFToken();
        break;
      }
      default: {
        token.data += "--";
        this.state = State$1.COMMENT;
        this._stateComment(cp);
      }
    }
  }
  // Comment end bang state
  //------------------------------------------------------------------
  _stateCommentEndBang(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.HYPHEN_MINUS: {
        token.data += "--!";
        this.state = State$1.COMMENT_END_DASH;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this._err(ERR.incorrectlyClosedComment);
        this.state = State$1.DATA;
        this.emitCurrentComment(token);
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInComment);
        this.emitCurrentComment(token);
        this._emitEOFToken();
        break;
      }
      default: {
        token.data += "--!";
        this.state = State$1.COMMENT;
        this._stateComment(cp);
      }
    }
  }
  // DOCTYPE state
  //------------------------------------------------------------------
  _stateDoctype(cp) {
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        this.state = State$1.BEFORE_DOCTYPE_NAME;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this.state = State$1.BEFORE_DOCTYPE_NAME;
        this._stateBeforeDoctypeName(cp);
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInDoctype);
        this._createDoctypeToken(null);
        const token = this.currentToken;
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this._emitEOFToken();
        break;
      }
      default: {
        this._err(ERR.missingWhitespaceBeforeDoctypeName);
        this.state = State$1.BEFORE_DOCTYPE_NAME;
        this._stateBeforeDoctypeName(cp);
      }
    }
  }
  // Before DOCTYPE name state
  //------------------------------------------------------------------
  _stateBeforeDoctypeName(cp) {
    if (isAsciiUpper(cp)) {
      this._createDoctypeToken(String.fromCharCode(toAsciiLower(cp)));
      this.state = State$1.DOCTYPE_NAME;
    } else
      switch (cp) {
        case CODE_POINTS.SPACE:
        case CODE_POINTS.LINE_FEED:
        case CODE_POINTS.TABULATION:
        case CODE_POINTS.FORM_FEED: {
          break;
        }
        case CODE_POINTS.NULL: {
          this._err(ERR.unexpectedNullCharacter);
          this._createDoctypeToken(REPLACEMENT_CHARACTER);
          this.state = State$1.DOCTYPE_NAME;
          break;
        }
        case CODE_POINTS.GREATER_THAN_SIGN: {
          this._err(ERR.missingDoctypeName);
          this._createDoctypeToken(null);
          const token = this.currentToken;
          token.forceQuirks = true;
          this.emitCurrentDoctype(token);
          this.state = State$1.DATA;
          break;
        }
        case CODE_POINTS.EOF: {
          this._err(ERR.eofInDoctype);
          this._createDoctypeToken(null);
          const token = this.currentToken;
          token.forceQuirks = true;
          this.emitCurrentDoctype(token);
          this._emitEOFToken();
          break;
        }
        default: {
          this._createDoctypeToken(String.fromCodePoint(cp));
          this.state = State$1.DOCTYPE_NAME;
        }
      }
  }
  // DOCTYPE name state
  //------------------------------------------------------------------
  _stateDoctypeName(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        this.state = State$1.AFTER_DOCTYPE_NAME;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this.state = State$1.DATA;
        this.emitCurrentDoctype(token);
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        token.name += REPLACEMENT_CHARACTER;
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInDoctype);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this._emitEOFToken();
        break;
      }
      default: {
        token.name += String.fromCodePoint(isAsciiUpper(cp) ? toAsciiLower(cp) : cp);
      }
    }
  }
  // After DOCTYPE name state
  //------------------------------------------------------------------
  _stateAfterDoctypeName(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this.state = State$1.DATA;
        this.emitCurrentDoctype(token);
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInDoctype);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this._emitEOFToken();
        break;
      }
      default: {
        if (this._consumeSequenceIfMatch(SEQUENCES.PUBLIC, false)) {
          this.state = State$1.AFTER_DOCTYPE_PUBLIC_KEYWORD;
        } else if (this._consumeSequenceIfMatch(SEQUENCES.SYSTEM, false)) {
          this.state = State$1.AFTER_DOCTYPE_SYSTEM_KEYWORD;
        } else if (!this._ensureHibernation()) {
          this._err(ERR.invalidCharacterSequenceAfterDoctypeName);
          token.forceQuirks = true;
          this.state = State$1.BOGUS_DOCTYPE;
          this._stateBogusDoctype(cp);
        }
      }
    }
  }
  // After DOCTYPE public keyword state
  //------------------------------------------------------------------
  _stateAfterDoctypePublicKeyword(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        this.state = State$1.BEFORE_DOCTYPE_PUBLIC_IDENTIFIER;
        break;
      }
      case CODE_POINTS.QUOTATION_MARK: {
        this._err(ERR.missingWhitespaceAfterDoctypePublicKeyword);
        token.publicId = "";
        this.state = State$1.DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED;
        break;
      }
      case CODE_POINTS.APOSTROPHE: {
        this._err(ERR.missingWhitespaceAfterDoctypePublicKeyword);
        token.publicId = "";
        this.state = State$1.DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this._err(ERR.missingDoctypePublicIdentifier);
        token.forceQuirks = true;
        this.state = State$1.DATA;
        this.emitCurrentDoctype(token);
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInDoctype);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this._emitEOFToken();
        break;
      }
      default: {
        this._err(ERR.missingQuoteBeforeDoctypePublicIdentifier);
        token.forceQuirks = true;
        this.state = State$1.BOGUS_DOCTYPE;
        this._stateBogusDoctype(cp);
      }
    }
  }
  // Before DOCTYPE public identifier state
  //------------------------------------------------------------------
  _stateBeforeDoctypePublicIdentifier(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        break;
      }
      case CODE_POINTS.QUOTATION_MARK: {
        token.publicId = "";
        this.state = State$1.DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED;
        break;
      }
      case CODE_POINTS.APOSTROPHE: {
        token.publicId = "";
        this.state = State$1.DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this._err(ERR.missingDoctypePublicIdentifier);
        token.forceQuirks = true;
        this.state = State$1.DATA;
        this.emitCurrentDoctype(token);
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInDoctype);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this._emitEOFToken();
        break;
      }
      default: {
        this._err(ERR.missingQuoteBeforeDoctypePublicIdentifier);
        token.forceQuirks = true;
        this.state = State$1.BOGUS_DOCTYPE;
        this._stateBogusDoctype(cp);
      }
    }
  }
  // DOCTYPE public identifier (double-quoted) state
  //------------------------------------------------------------------
  _stateDoctypePublicIdentifierDoubleQuoted(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.QUOTATION_MARK: {
        this.state = State$1.AFTER_DOCTYPE_PUBLIC_IDENTIFIER;
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        token.publicId += REPLACEMENT_CHARACTER;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this._err(ERR.abruptDoctypePublicIdentifier);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this.state = State$1.DATA;
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInDoctype);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this._emitEOFToken();
        break;
      }
      default: {
        token.publicId += String.fromCodePoint(cp);
      }
    }
  }
  // DOCTYPE public identifier (single-quoted) state
  //------------------------------------------------------------------
  _stateDoctypePublicIdentifierSingleQuoted(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.APOSTROPHE: {
        this.state = State$1.AFTER_DOCTYPE_PUBLIC_IDENTIFIER;
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        token.publicId += REPLACEMENT_CHARACTER;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this._err(ERR.abruptDoctypePublicIdentifier);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this.state = State$1.DATA;
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInDoctype);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this._emitEOFToken();
        break;
      }
      default: {
        token.publicId += String.fromCodePoint(cp);
      }
    }
  }
  // After DOCTYPE public identifier state
  //------------------------------------------------------------------
  _stateAfterDoctypePublicIdentifier(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        this.state = State$1.BETWEEN_DOCTYPE_PUBLIC_AND_SYSTEM_IDENTIFIERS;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this.state = State$1.DATA;
        this.emitCurrentDoctype(token);
        break;
      }
      case CODE_POINTS.QUOTATION_MARK: {
        this._err(ERR.missingWhitespaceBetweenDoctypePublicAndSystemIdentifiers);
        token.systemId = "";
        this.state = State$1.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED;
        break;
      }
      case CODE_POINTS.APOSTROPHE: {
        this._err(ERR.missingWhitespaceBetweenDoctypePublicAndSystemIdentifiers);
        token.systemId = "";
        this.state = State$1.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED;
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInDoctype);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this._emitEOFToken();
        break;
      }
      default: {
        this._err(ERR.missingQuoteBeforeDoctypeSystemIdentifier);
        token.forceQuirks = true;
        this.state = State$1.BOGUS_DOCTYPE;
        this._stateBogusDoctype(cp);
      }
    }
  }
  // Between DOCTYPE public and system identifiers state
  //------------------------------------------------------------------
  _stateBetweenDoctypePublicAndSystemIdentifiers(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this.emitCurrentDoctype(token);
        this.state = State$1.DATA;
        break;
      }
      case CODE_POINTS.QUOTATION_MARK: {
        token.systemId = "";
        this.state = State$1.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED;
        break;
      }
      case CODE_POINTS.APOSTROPHE: {
        token.systemId = "";
        this.state = State$1.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED;
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInDoctype);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this._emitEOFToken();
        break;
      }
      default: {
        this._err(ERR.missingQuoteBeforeDoctypeSystemIdentifier);
        token.forceQuirks = true;
        this.state = State$1.BOGUS_DOCTYPE;
        this._stateBogusDoctype(cp);
      }
    }
  }
  // After DOCTYPE system keyword state
  //------------------------------------------------------------------
  _stateAfterDoctypeSystemKeyword(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        this.state = State$1.BEFORE_DOCTYPE_SYSTEM_IDENTIFIER;
        break;
      }
      case CODE_POINTS.QUOTATION_MARK: {
        this._err(ERR.missingWhitespaceAfterDoctypeSystemKeyword);
        token.systemId = "";
        this.state = State$1.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED;
        break;
      }
      case CODE_POINTS.APOSTROPHE: {
        this._err(ERR.missingWhitespaceAfterDoctypeSystemKeyword);
        token.systemId = "";
        this.state = State$1.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this._err(ERR.missingDoctypeSystemIdentifier);
        token.forceQuirks = true;
        this.state = State$1.DATA;
        this.emitCurrentDoctype(token);
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInDoctype);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this._emitEOFToken();
        break;
      }
      default: {
        this._err(ERR.missingQuoteBeforeDoctypeSystemIdentifier);
        token.forceQuirks = true;
        this.state = State$1.BOGUS_DOCTYPE;
        this._stateBogusDoctype(cp);
      }
    }
  }
  // Before DOCTYPE system identifier state
  //------------------------------------------------------------------
  _stateBeforeDoctypeSystemIdentifier(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        break;
      }
      case CODE_POINTS.QUOTATION_MARK: {
        token.systemId = "";
        this.state = State$1.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED;
        break;
      }
      case CODE_POINTS.APOSTROPHE: {
        token.systemId = "";
        this.state = State$1.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this._err(ERR.missingDoctypeSystemIdentifier);
        token.forceQuirks = true;
        this.state = State$1.DATA;
        this.emitCurrentDoctype(token);
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInDoctype);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this._emitEOFToken();
        break;
      }
      default: {
        this._err(ERR.missingQuoteBeforeDoctypeSystemIdentifier);
        token.forceQuirks = true;
        this.state = State$1.BOGUS_DOCTYPE;
        this._stateBogusDoctype(cp);
      }
    }
  }
  // DOCTYPE system identifier (double-quoted) state
  //------------------------------------------------------------------
  _stateDoctypeSystemIdentifierDoubleQuoted(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.QUOTATION_MARK: {
        this.state = State$1.AFTER_DOCTYPE_SYSTEM_IDENTIFIER;
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        token.systemId += REPLACEMENT_CHARACTER;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this._err(ERR.abruptDoctypeSystemIdentifier);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this.state = State$1.DATA;
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInDoctype);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this._emitEOFToken();
        break;
      }
      default: {
        token.systemId += String.fromCodePoint(cp);
      }
    }
  }
  // DOCTYPE system identifier (single-quoted) state
  //------------------------------------------------------------------
  _stateDoctypeSystemIdentifierSingleQuoted(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.APOSTROPHE: {
        this.state = State$1.AFTER_DOCTYPE_SYSTEM_IDENTIFIER;
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        token.systemId += REPLACEMENT_CHARACTER;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this._err(ERR.abruptDoctypeSystemIdentifier);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this.state = State$1.DATA;
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInDoctype);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this._emitEOFToken();
        break;
      }
      default: {
        token.systemId += String.fromCodePoint(cp);
      }
    }
  }
  // After DOCTYPE system identifier state
  //------------------------------------------------------------------
  _stateAfterDoctypeSystemIdentifier(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this.emitCurrentDoctype(token);
        this.state = State$1.DATA;
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInDoctype);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this._emitEOFToken();
        break;
      }
      default: {
        this._err(ERR.unexpectedCharacterAfterDoctypeSystemIdentifier);
        this.state = State$1.BOGUS_DOCTYPE;
        this._stateBogusDoctype(cp);
      }
    }
  }
  // Bogus DOCTYPE state
  //------------------------------------------------------------------
  _stateBogusDoctype(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this.emitCurrentDoctype(token);
        this.state = State$1.DATA;
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        break;
      }
      case CODE_POINTS.EOF: {
        this.emitCurrentDoctype(token);
        this._emitEOFToken();
        break;
      }
    }
  }
  // CDATA section state
  //------------------------------------------------------------------
  _stateCdataSection(cp) {
    switch (cp) {
      case CODE_POINTS.RIGHT_SQUARE_BRACKET: {
        this.state = State$1.CDATA_SECTION_BRACKET;
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInCdata);
        this._emitEOFToken();
        break;
      }
      default: {
        this._emitCodePoint(cp);
      }
    }
  }
  // CDATA section bracket state
  //------------------------------------------------------------------
  _stateCdataSectionBracket(cp) {
    if (cp === CODE_POINTS.RIGHT_SQUARE_BRACKET) {
      this.state = State$1.CDATA_SECTION_END;
    } else {
      this._emitChars("]");
      this.state = State$1.CDATA_SECTION;
      this._stateCdataSection(cp);
    }
  }
  // CDATA section end state
  //------------------------------------------------------------------
  _stateCdataSectionEnd(cp) {
    switch (cp) {
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this.state = State$1.DATA;
        break;
      }
      case CODE_POINTS.RIGHT_SQUARE_BRACKET: {
        this._emitChars("]");
        break;
      }
      default: {
        this._emitChars("]]");
        this.state = State$1.CDATA_SECTION;
        this._stateCdataSection(cp);
      }
    }
  }
  // Character reference state
  //------------------------------------------------------------------
  _stateCharacterReference() {
    let length = this.entityDecoder.write(this.preprocessor.html, this.preprocessor.pos);
    if (length < 0) {
      if (this.preprocessor.lastChunkWritten) {
        length = this.entityDecoder.end();
      } else {
        this.active = false;
        this.preprocessor.pos = this.preprocessor.html.length - 1;
        this.consumedAfterSnapshot = 0;
        this.preprocessor.endOfChunkHit = true;
        return;
      }
    }
    if (length === 0) {
      this.preprocessor.pos = this.entityStartPos;
      this._flushCodePointConsumedAsCharacterReference(CODE_POINTS.AMPERSAND);
      this.state = !this._isCharacterReferenceInAttribute() && isAsciiAlphaNumeric(this.preprocessor.peek(1)) ? State$1.AMBIGUOUS_AMPERSAND : this.returnState;
    } else {
      this.state = this.returnState;
    }
  }
  // Ambiguos ampersand state
  //------------------------------------------------------------------
  _stateAmbiguousAmpersand(cp) {
    if (isAsciiAlphaNumeric(cp)) {
      this._flushCodePointConsumedAsCharacterReference(cp);
    } else {
      if (cp === CODE_POINTS.SEMICOLON) {
        this._err(ERR.unknownNamedCharacterReference);
      }
      this.state = this.returnState;
      this._callState(cp);
    }
  }
};
const IMPLICIT_END_TAG_REQUIRED = /* @__PURE__ */ new Set([TAG_ID.DD, TAG_ID.DT, TAG_ID.LI, TAG_ID.OPTGROUP, TAG_ID.OPTION, TAG_ID.P, TAG_ID.RB, TAG_ID.RP, TAG_ID.RT, TAG_ID.RTC]);
const IMPLICIT_END_TAG_REQUIRED_THOROUGHLY = /* @__PURE__ */ new Set([
  ...IMPLICIT_END_TAG_REQUIRED,
  TAG_ID.CAPTION,
  TAG_ID.COLGROUP,
  TAG_ID.TBODY,
  TAG_ID.TD,
  TAG_ID.TFOOT,
  TAG_ID.TH,
  TAG_ID.THEAD,
  TAG_ID.TR
]);
const SCOPING_ELEMENTS_HTML = /* @__PURE__ */ new Set([
  TAG_ID.APPLET,
  TAG_ID.CAPTION,
  TAG_ID.HTML,
  TAG_ID.MARQUEE,
  TAG_ID.OBJECT,
  TAG_ID.TABLE,
  TAG_ID.TD,
  TAG_ID.TEMPLATE,
  TAG_ID.TH
]);
const SCOPING_ELEMENTS_HTML_LIST = /* @__PURE__ */ new Set([...SCOPING_ELEMENTS_HTML, TAG_ID.OL, TAG_ID.UL]);
const SCOPING_ELEMENTS_HTML_BUTTON = /* @__PURE__ */ new Set([...SCOPING_ELEMENTS_HTML, TAG_ID.BUTTON]);
const SCOPING_ELEMENTS_MATHML = /* @__PURE__ */ new Set([TAG_ID.ANNOTATION_XML, TAG_ID.MI, TAG_ID.MN, TAG_ID.MO, TAG_ID.MS, TAG_ID.MTEXT]);
const SCOPING_ELEMENTS_SVG = /* @__PURE__ */ new Set([TAG_ID.DESC, TAG_ID.FOREIGN_OBJECT, TAG_ID.TITLE]);
const TABLE_ROW_CONTEXT = /* @__PURE__ */ new Set([TAG_ID.TR, TAG_ID.TEMPLATE, TAG_ID.HTML]);
const TABLE_BODY_CONTEXT = /* @__PURE__ */ new Set([TAG_ID.TBODY, TAG_ID.TFOOT, TAG_ID.THEAD, TAG_ID.TEMPLATE, TAG_ID.HTML]);
const TABLE_CONTEXT = /* @__PURE__ */ new Set([TAG_ID.TABLE, TAG_ID.TEMPLATE, TAG_ID.HTML]);
const TABLE_CELLS = /* @__PURE__ */ new Set([TAG_ID.TD, TAG_ID.TH]);
class OpenElementStack {
  get currentTmplContentOrNode() {
    return this._isInTemplate() ? this.treeAdapter.getTemplateContent(this.current) : this.current;
  }
  constructor(document2, treeAdapter, handler) {
    this.treeAdapter = treeAdapter;
    this.handler = handler;
    this.items = [];
    this.tagIDs = [];
    this.stackTop = -1;
    this.tmplCount = 0;
    this.currentTagId = TAG_ID.UNKNOWN;
    this.current = document2;
  }
  //Index of element
  _indexOf(element) {
    return this.items.lastIndexOf(element, this.stackTop);
  }
  //Update current element
  _isInTemplate() {
    return this.currentTagId === TAG_ID.TEMPLATE && this.treeAdapter.getNamespaceURI(this.current) === NS.HTML;
  }
  _updateCurrentElement() {
    this.current = this.items[this.stackTop];
    this.currentTagId = this.tagIDs[this.stackTop];
  }
  //Mutations
  push(element, tagID) {
    this.stackTop++;
    this.items[this.stackTop] = element;
    this.current = element;
    this.tagIDs[this.stackTop] = tagID;
    this.currentTagId = tagID;
    if (this._isInTemplate()) {
      this.tmplCount++;
    }
    this.handler.onItemPush(element, tagID, true);
  }
  pop() {
    const popped = this.current;
    if (this.tmplCount > 0 && this._isInTemplate()) {
      this.tmplCount--;
    }
    this.stackTop--;
    this._updateCurrentElement();
    this.handler.onItemPop(popped, true);
  }
  replace(oldElement, newElement) {
    const idx = this._indexOf(oldElement);
    this.items[idx] = newElement;
    if (idx === this.stackTop) {
      this.current = newElement;
    }
  }
  insertAfter(referenceElement, newElement, newElementID) {
    const insertionIdx = this._indexOf(referenceElement) + 1;
    this.items.splice(insertionIdx, 0, newElement);
    this.tagIDs.splice(insertionIdx, 0, newElementID);
    this.stackTop++;
    if (insertionIdx === this.stackTop) {
      this._updateCurrentElement();
    }
    if (this.current && this.currentTagId !== void 0) {
      this.handler.onItemPush(this.current, this.currentTagId, insertionIdx === this.stackTop);
    }
  }
  popUntilTagNamePopped(tagName) {
    let targetIdx = this.stackTop + 1;
    do {
      targetIdx = this.tagIDs.lastIndexOf(tagName, targetIdx - 1);
    } while (targetIdx > 0 && this.treeAdapter.getNamespaceURI(this.items[targetIdx]) !== NS.HTML);
    this.shortenToLength(Math.max(targetIdx, 0));
  }
  shortenToLength(idx) {
    while (this.stackTop >= idx) {
      const popped = this.current;
      if (this.tmplCount > 0 && this._isInTemplate()) {
        this.tmplCount -= 1;
      }
      this.stackTop--;
      this._updateCurrentElement();
      this.handler.onItemPop(popped, this.stackTop < idx);
    }
  }
  popUntilElementPopped(element) {
    const idx = this._indexOf(element);
    this.shortenToLength(Math.max(idx, 0));
  }
  popUntilPopped(tagNames, targetNS) {
    const idx = this._indexOfTagNames(tagNames, targetNS);
    this.shortenToLength(Math.max(idx, 0));
  }
  popUntilNumberedHeaderPopped() {
    this.popUntilPopped(NUMBERED_HEADERS, NS.HTML);
  }
  popUntilTableCellPopped() {
    this.popUntilPopped(TABLE_CELLS, NS.HTML);
  }
  popAllUpToHtmlElement() {
    this.tmplCount = 0;
    this.shortenToLength(1);
  }
  _indexOfTagNames(tagNames, namespace) {
    for (let i = this.stackTop; i >= 0; i--) {
      if (tagNames.has(this.tagIDs[i]) && this.treeAdapter.getNamespaceURI(this.items[i]) === namespace) {
        return i;
      }
    }
    return -1;
  }
  clearBackTo(tagNames, targetNS) {
    const idx = this._indexOfTagNames(tagNames, targetNS);
    this.shortenToLength(idx + 1);
  }
  clearBackToTableContext() {
    this.clearBackTo(TABLE_CONTEXT, NS.HTML);
  }
  clearBackToTableBodyContext() {
    this.clearBackTo(TABLE_BODY_CONTEXT, NS.HTML);
  }
  clearBackToTableRowContext() {
    this.clearBackTo(TABLE_ROW_CONTEXT, NS.HTML);
  }
  remove(element) {
    const idx = this._indexOf(element);
    if (idx >= 0) {
      if (idx === this.stackTop) {
        this.pop();
      } else {
        this.items.splice(idx, 1);
        this.tagIDs.splice(idx, 1);
        this.stackTop--;
        this._updateCurrentElement();
        this.handler.onItemPop(element, false);
      }
    }
  }
  //Search
  tryPeekProperlyNestedBodyElement() {
    return this.stackTop >= 1 && this.tagIDs[1] === TAG_ID.BODY ? this.items[1] : null;
  }
  contains(element) {
    return this._indexOf(element) > -1;
  }
  getCommonAncestor(element) {
    const elementIdx = this._indexOf(element) - 1;
    return elementIdx >= 0 ? this.items[elementIdx] : null;
  }
  isRootHtmlElementCurrent() {
    return this.stackTop === 0 && this.tagIDs[0] === TAG_ID.HTML;
  }
  //Element in scope
  hasInDynamicScope(tagName, htmlScope) {
    for (let i = this.stackTop; i >= 0; i--) {
      const tn = this.tagIDs[i];
      switch (this.treeAdapter.getNamespaceURI(this.items[i])) {
        case NS.HTML: {
          if (tn === tagName)
            return true;
          if (htmlScope.has(tn))
            return false;
          break;
        }
        case NS.SVG: {
          if (SCOPING_ELEMENTS_SVG.has(tn))
            return false;
          break;
        }
        case NS.MATHML: {
          if (SCOPING_ELEMENTS_MATHML.has(tn))
            return false;
          break;
        }
      }
    }
    return true;
  }
  hasInScope(tagName) {
    return this.hasInDynamicScope(tagName, SCOPING_ELEMENTS_HTML);
  }
  hasInListItemScope(tagName) {
    return this.hasInDynamicScope(tagName, SCOPING_ELEMENTS_HTML_LIST);
  }
  hasInButtonScope(tagName) {
    return this.hasInDynamicScope(tagName, SCOPING_ELEMENTS_HTML_BUTTON);
  }
  hasNumberedHeaderInScope() {
    for (let i = this.stackTop; i >= 0; i--) {
      const tn = this.tagIDs[i];
      switch (this.treeAdapter.getNamespaceURI(this.items[i])) {
        case NS.HTML: {
          if (NUMBERED_HEADERS.has(tn))
            return true;
          if (SCOPING_ELEMENTS_HTML.has(tn))
            return false;
          break;
        }
        case NS.SVG: {
          if (SCOPING_ELEMENTS_SVG.has(tn))
            return false;
          break;
        }
        case NS.MATHML: {
          if (SCOPING_ELEMENTS_MATHML.has(tn))
            return false;
          break;
        }
      }
    }
    return true;
  }
  hasInTableScope(tagName) {
    for (let i = this.stackTop; i >= 0; i--) {
      if (this.treeAdapter.getNamespaceURI(this.items[i]) !== NS.HTML) {
        continue;
      }
      switch (this.tagIDs[i]) {
        case tagName: {
          return true;
        }
        case TAG_ID.TABLE:
        case TAG_ID.HTML: {
          return false;
        }
      }
    }
    return true;
  }
  hasTableBodyContextInTableScope() {
    for (let i = this.stackTop; i >= 0; i--) {
      if (this.treeAdapter.getNamespaceURI(this.items[i]) !== NS.HTML) {
        continue;
      }
      switch (this.tagIDs[i]) {
        case TAG_ID.TBODY:
        case TAG_ID.THEAD:
        case TAG_ID.TFOOT: {
          return true;
        }
        case TAG_ID.TABLE:
        case TAG_ID.HTML: {
          return false;
        }
      }
    }
    return true;
  }
  hasInSelectScope(tagName) {
    for (let i = this.stackTop; i >= 0; i--) {
      if (this.treeAdapter.getNamespaceURI(this.items[i]) !== NS.HTML) {
        continue;
      }
      switch (this.tagIDs[i]) {
        case tagName: {
          return true;
        }
        case TAG_ID.OPTION:
        case TAG_ID.OPTGROUP: {
          break;
        }
        default: {
          return false;
        }
      }
    }
    return true;
  }
  //Implied end tags
  generateImpliedEndTags() {
    while (this.currentTagId !== void 0 && IMPLICIT_END_TAG_REQUIRED.has(this.currentTagId)) {
      this.pop();
    }
  }
  generateImpliedEndTagsThoroughly() {
    while (this.currentTagId !== void 0 && IMPLICIT_END_TAG_REQUIRED_THOROUGHLY.has(this.currentTagId)) {
      this.pop();
    }
  }
  generateImpliedEndTagsWithExclusion(exclusionId) {
    while (this.currentTagId !== void 0 && this.currentTagId !== exclusionId && IMPLICIT_END_TAG_REQUIRED_THOROUGHLY.has(this.currentTagId)) {
      this.pop();
    }
  }
}
const NOAH_ARK_CAPACITY = 3;
var EntryType;
(function(EntryType2) {
  EntryType2[EntryType2["Marker"] = 0] = "Marker";
  EntryType2[EntryType2["Element"] = 1] = "Element";
})(EntryType || (EntryType = {}));
const MARKER = { type: EntryType.Marker };
class FormattingElementList {
  constructor(treeAdapter) {
    this.treeAdapter = treeAdapter;
    this.entries = [];
    this.bookmark = null;
  }
  //Noah Ark's condition
  //OPTIMIZATION: at first we try to find possible candidates for exclusion using
  //lightweight heuristics without thorough attributes check.
  _getNoahArkConditionCandidates(newElement, neAttrs) {
    const candidates = [];
    const neAttrsLength = neAttrs.length;
    const neTagName = this.treeAdapter.getTagName(newElement);
    const neNamespaceURI = this.treeAdapter.getNamespaceURI(newElement);
    for (let i = 0; i < this.entries.length; i++) {
      const entry = this.entries[i];
      if (entry.type === EntryType.Marker) {
        break;
      }
      const { element } = entry;
      if (this.treeAdapter.getTagName(element) === neTagName && this.treeAdapter.getNamespaceURI(element) === neNamespaceURI) {
        const elementAttrs = this.treeAdapter.getAttrList(element);
        if (elementAttrs.length === neAttrsLength) {
          candidates.push({ idx: i, attrs: elementAttrs });
        }
      }
    }
    return candidates;
  }
  _ensureNoahArkCondition(newElement) {
    if (this.entries.length < NOAH_ARK_CAPACITY)
      return;
    const neAttrs = this.treeAdapter.getAttrList(newElement);
    const candidates = this._getNoahArkConditionCandidates(newElement, neAttrs);
    if (candidates.length < NOAH_ARK_CAPACITY)
      return;
    const neAttrsMap = new Map(neAttrs.map((neAttr) => [neAttr.name, neAttr.value]));
    let validCandidates = 0;
    for (let i = 0; i < candidates.length; i++) {
      const candidate = candidates[i];
      if (candidate.attrs.every((cAttr) => neAttrsMap.get(cAttr.name) === cAttr.value)) {
        validCandidates += 1;
        if (validCandidates >= NOAH_ARK_CAPACITY) {
          this.entries.splice(candidate.idx, 1);
        }
      }
    }
  }
  //Mutations
  insertMarker() {
    this.entries.unshift(MARKER);
  }
  pushElement(element, token) {
    this._ensureNoahArkCondition(element);
    this.entries.unshift({
      type: EntryType.Element,
      element,
      token
    });
  }
  insertElementAfterBookmark(element, token) {
    const bookmarkIdx = this.entries.indexOf(this.bookmark);
    this.entries.splice(bookmarkIdx, 0, {
      type: EntryType.Element,
      element,
      token
    });
  }
  removeEntry(entry) {
    const entryIndex = this.entries.indexOf(entry);
    if (entryIndex !== -1) {
      this.entries.splice(entryIndex, 1);
    }
  }
  /**
   * Clears the list of formatting elements up to the last marker.
   *
   * @see https://html.spec.whatwg.org/multipage/parsing.html#clear-the-list-of-active-formatting-elements-up-to-the-last-marker
   */
  clearToLastMarker() {
    const markerIdx = this.entries.indexOf(MARKER);
    if (markerIdx === -1) {
      this.entries.length = 0;
    } else {
      this.entries.splice(0, markerIdx + 1);
    }
  }
  //Search
  getElementEntryInScopeWithTagName(tagName) {
    const entry = this.entries.find((entry2) => entry2.type === EntryType.Marker || this.treeAdapter.getTagName(entry2.element) === tagName);
    return entry && entry.type === EntryType.Element ? entry : null;
  }
  getElementEntry(element) {
    return this.entries.find((entry) => entry.type === EntryType.Element && entry.element === element);
  }
}
const defaultTreeAdapter = {
  //Node construction
  createDocument() {
    return {
      nodeName: "#document",
      mode: DOCUMENT_MODE.NO_QUIRKS,
      childNodes: []
    };
  },
  createDocumentFragment() {
    return {
      nodeName: "#document-fragment",
      childNodes: []
    };
  },
  createElement(tagName, namespaceURI, attrs) {
    return {
      nodeName: tagName,
      tagName,
      attrs,
      namespaceURI,
      childNodes: [],
      parentNode: null
    };
  },
  createCommentNode(data2) {
    return {
      nodeName: "#comment",
      data: data2,
      parentNode: null
    };
  },
  createTextNode(value) {
    return {
      nodeName: "#text",
      value,
      parentNode: null
    };
  },
  //Tree mutation
  appendChild(parentNode, newNode) {
    parentNode.childNodes.push(newNode);
    newNode.parentNode = parentNode;
  },
  insertBefore(parentNode, newNode, referenceNode) {
    const insertionIdx = parentNode.childNodes.indexOf(referenceNode);
    parentNode.childNodes.splice(insertionIdx, 0, newNode);
    newNode.parentNode = parentNode;
  },
  setTemplateContent(templateElement, contentElement) {
    templateElement.content = contentElement;
  },
  getTemplateContent(templateElement) {
    return templateElement.content;
  },
  setDocumentType(document2, name, publicId, systemId) {
    const doctypeNode = document2.childNodes.find((node) => node.nodeName === "#documentType");
    if (doctypeNode) {
      doctypeNode.name = name;
      doctypeNode.publicId = publicId;
      doctypeNode.systemId = systemId;
    } else {
      const node = {
        nodeName: "#documentType",
        name,
        publicId,
        systemId,
        parentNode: null
      };
      defaultTreeAdapter.appendChild(document2, node);
    }
  },
  setDocumentMode(document2, mode) {
    document2.mode = mode;
  },
  getDocumentMode(document2) {
    return document2.mode;
  },
  detachNode(node) {
    if (node.parentNode) {
      const idx = node.parentNode.childNodes.indexOf(node);
      node.parentNode.childNodes.splice(idx, 1);
      node.parentNode = null;
    }
  },
  insertText(parentNode, text2) {
    if (parentNode.childNodes.length > 0) {
      const prevNode = parentNode.childNodes[parentNode.childNodes.length - 1];
      if (defaultTreeAdapter.isTextNode(prevNode)) {
        prevNode.value += text2;
        return;
      }
    }
    defaultTreeAdapter.appendChild(parentNode, defaultTreeAdapter.createTextNode(text2));
  },
  insertTextBefore(parentNode, text2, referenceNode) {
    const prevNode = parentNode.childNodes[parentNode.childNodes.indexOf(referenceNode) - 1];
    if (prevNode && defaultTreeAdapter.isTextNode(prevNode)) {
      prevNode.value += text2;
    } else {
      defaultTreeAdapter.insertBefore(parentNode, defaultTreeAdapter.createTextNode(text2), referenceNode);
    }
  },
  adoptAttributes(recipient, attrs) {
    const recipientAttrsMap = new Set(recipient.attrs.map((attr2) => attr2.name));
    for (let j = 0; j < attrs.length; j++) {
      if (!recipientAttrsMap.has(attrs[j].name)) {
        recipient.attrs.push(attrs[j]);
      }
    }
  },
  //Tree traversing
  getFirstChild(node) {
    return node.childNodes[0];
  },
  getChildNodes(node) {
    return node.childNodes;
  },
  getParentNode(node) {
    return node.parentNode;
  },
  getAttrList(element) {
    return element.attrs;
  },
  //Node data
  getTagName(element) {
    return element.tagName;
  },
  getNamespaceURI(element) {
    return element.namespaceURI;
  },
  getTextNodeContent(textNode) {
    return textNode.value;
  },
  getCommentNodeContent(commentNode) {
    return commentNode.data;
  },
  getDocumentTypeNodeName(doctypeNode) {
    return doctypeNode.name;
  },
  getDocumentTypeNodePublicId(doctypeNode) {
    return doctypeNode.publicId;
  },
  getDocumentTypeNodeSystemId(doctypeNode) {
    return doctypeNode.systemId;
  },
  //Node types
  isTextNode(node) {
    return node.nodeName === "#text";
  },
  isCommentNode(node) {
    return node.nodeName === "#comment";
  },
  isDocumentTypeNode(node) {
    return node.nodeName === "#documentType";
  },
  isElementNode(node) {
    return Object.prototype.hasOwnProperty.call(node, "tagName");
  },
  // Source code location
  setNodeSourceCodeLocation(node, location) {
    node.sourceCodeLocation = location;
  },
  getNodeSourceCodeLocation(node) {
    return node.sourceCodeLocation;
  },
  updateNodeSourceCodeLocation(node, endLocation) {
    node.sourceCodeLocation = { ...node.sourceCodeLocation, ...endLocation };
  }
};
const VALID_DOCTYPE_NAME = "html";
const VALID_SYSTEM_ID = "about:legacy-compat";
const QUIRKS_MODE_SYSTEM_ID = "http://www.ibm.com/data/dtd/v11/ibmxhtml1-transitional.dtd";
const QUIRKS_MODE_PUBLIC_ID_PREFIXES = [
  "+//silmaril//dtd html pro v0r11 19970101//",
  "-//as//dtd html 3.0 aswedit + extensions//",
  "-//advasoft ltd//dtd html 3.0 aswedit + extensions//",
  "-//ietf//dtd html 2.0 level 1//",
  "-//ietf//dtd html 2.0 level 2//",
  "-//ietf//dtd html 2.0 strict level 1//",
  "-//ietf//dtd html 2.0 strict level 2//",
  "-//ietf//dtd html 2.0 strict//",
  "-//ietf//dtd html 2.0//",
  "-//ietf//dtd html 2.1e//",
  "-//ietf//dtd html 3.0//",
  "-//ietf//dtd html 3.2 final//",
  "-//ietf//dtd html 3.2//",
  "-//ietf//dtd html 3//",
  "-//ietf//dtd html level 0//",
  "-//ietf//dtd html level 1//",
  "-//ietf//dtd html level 2//",
  "-//ietf//dtd html level 3//",
  "-//ietf//dtd html strict level 0//",
  "-//ietf//dtd html strict level 1//",
  "-//ietf//dtd html strict level 2//",
  "-//ietf//dtd html strict level 3//",
  "-//ietf//dtd html strict//",
  "-//ietf//dtd html//",
  "-//metrius//dtd metrius presentational//",
  "-//microsoft//dtd internet explorer 2.0 html strict//",
  "-//microsoft//dtd internet explorer 2.0 html//",
  "-//microsoft//dtd internet explorer 2.0 tables//",
  "-//microsoft//dtd internet explorer 3.0 html strict//",
  "-//microsoft//dtd internet explorer 3.0 html//",
  "-//microsoft//dtd internet explorer 3.0 tables//",
  "-//netscape comm. corp.//dtd html//",
  "-//netscape comm. corp.//dtd strict html//",
  "-//o'reilly and associates//dtd html 2.0//",
  "-//o'reilly and associates//dtd html extended 1.0//",
  "-//o'reilly and associates//dtd html extended relaxed 1.0//",
  "-//sq//dtd html 2.0 hotmetal + extensions//",
  "-//softquad software//dtd hotmetal pro 6.0::19990601::extensions to html 4.0//",
  "-//softquad//dtd hotmetal pro 4.0::19971010::extensions to html 4.0//",
  "-//spyglass//dtd html 2.0 extended//",
  "-//sun microsystems corp.//dtd hotjava html//",
  "-//sun microsystems corp.//dtd hotjava strict html//",
  "-//w3c//dtd html 3 1995-03-24//",
  "-//w3c//dtd html 3.2 draft//",
  "-//w3c//dtd html 3.2 final//",
  "-//w3c//dtd html 3.2//",
  "-//w3c//dtd html 3.2s draft//",
  "-//w3c//dtd html 4.0 frameset//",
  "-//w3c//dtd html 4.0 transitional//",
  "-//w3c//dtd html experimental 19960712//",
  "-//w3c//dtd html experimental 970421//",
  "-//w3c//dtd w3 html//",
  "-//w3o//dtd w3 html 3.0//",
  "-//webtechs//dtd mozilla html 2.0//",
  "-//webtechs//dtd mozilla html//"
];
const QUIRKS_MODE_NO_SYSTEM_ID_PUBLIC_ID_PREFIXES = [
  ...QUIRKS_MODE_PUBLIC_ID_PREFIXES,
  "-//w3c//dtd html 4.01 frameset//",
  "-//w3c//dtd html 4.01 transitional//"
];
const QUIRKS_MODE_PUBLIC_IDS = /* @__PURE__ */ new Set([
  "-//w3o//dtd w3 html strict 3.0//en//",
  "-/w3c/dtd html 4.0 transitional/en",
  "html"
]);
const LIMITED_QUIRKS_PUBLIC_ID_PREFIXES = ["-//w3c//dtd xhtml 1.0 frameset//", "-//w3c//dtd xhtml 1.0 transitional//"];
const LIMITED_QUIRKS_WITH_SYSTEM_ID_PUBLIC_ID_PREFIXES = [
  ...LIMITED_QUIRKS_PUBLIC_ID_PREFIXES,
  "-//w3c//dtd html 4.01 frameset//",
  "-//w3c//dtd html 4.01 transitional//"
];
function hasPrefix(publicId, prefixes) {
  return prefixes.some((prefix) => publicId.startsWith(prefix));
}
function isConforming(token) {
  return token.name === VALID_DOCTYPE_NAME && token.publicId === null && (token.systemId === null || token.systemId === VALID_SYSTEM_ID);
}
function getDocumentMode(token) {
  if (token.name !== VALID_DOCTYPE_NAME) {
    return DOCUMENT_MODE.QUIRKS;
  }
  const { systemId } = token;
  if (systemId && systemId.toLowerCase() === QUIRKS_MODE_SYSTEM_ID) {
    return DOCUMENT_MODE.QUIRKS;
  }
  let { publicId } = token;
  if (publicId !== null) {
    publicId = publicId.toLowerCase();
    if (QUIRKS_MODE_PUBLIC_IDS.has(publicId)) {
      return DOCUMENT_MODE.QUIRKS;
    }
    let prefixes = systemId === null ? QUIRKS_MODE_NO_SYSTEM_ID_PUBLIC_ID_PREFIXES : QUIRKS_MODE_PUBLIC_ID_PREFIXES;
    if (hasPrefix(publicId, prefixes)) {
      return DOCUMENT_MODE.QUIRKS;
    }
    prefixes = systemId === null ? LIMITED_QUIRKS_PUBLIC_ID_PREFIXES : LIMITED_QUIRKS_WITH_SYSTEM_ID_PUBLIC_ID_PREFIXES;
    if (hasPrefix(publicId, prefixes)) {
      return DOCUMENT_MODE.LIMITED_QUIRKS;
    }
  }
  return DOCUMENT_MODE.NO_QUIRKS;
}
const MIME_TYPES = {
  TEXT_HTML: "text/html",
  APPLICATION_XML: "application/xhtml+xml"
};
const DEFINITION_URL_ATTR = "definitionurl";
const ADJUSTED_DEFINITION_URL_ATTR = "definitionURL";
const SVG_ATTRS_ADJUSTMENT_MAP = new Map([
  "attributeName",
  "attributeType",
  "baseFrequency",
  "baseProfile",
  "calcMode",
  "clipPathUnits",
  "diffuseConstant",
  "edgeMode",
  "filterUnits",
  "glyphRef",
  "gradientTransform",
  "gradientUnits",
  "kernelMatrix",
  "kernelUnitLength",
  "keyPoints",
  "keySplines",
  "keyTimes",
  "lengthAdjust",
  "limitingConeAngle",
  "markerHeight",
  "markerUnits",
  "markerWidth",
  "maskContentUnits",
  "maskUnits",
  "numOctaves",
  "pathLength",
  "patternContentUnits",
  "patternTransform",
  "patternUnits",
  "pointsAtX",
  "pointsAtY",
  "pointsAtZ",
  "preserveAlpha",
  "preserveAspectRatio",
  "primitiveUnits",
  "refX",
  "refY",
  "repeatCount",
  "repeatDur",
  "requiredExtensions",
  "requiredFeatures",
  "specularConstant",
  "specularExponent",
  "spreadMethod",
  "startOffset",
  "stdDeviation",
  "stitchTiles",
  "surfaceScale",
  "systemLanguage",
  "tableValues",
  "targetX",
  "targetY",
  "textLength",
  "viewBox",
  "viewTarget",
  "xChannelSelector",
  "yChannelSelector",
  "zoomAndPan"
].map((attr2) => [attr2.toLowerCase(), attr2]));
const XML_ATTRS_ADJUSTMENT_MAP = /* @__PURE__ */ new Map([
  ["xlink:actuate", { prefix: "xlink", name: "actuate", namespace: NS.XLINK }],
  ["xlink:arcrole", { prefix: "xlink", name: "arcrole", namespace: NS.XLINK }],
  ["xlink:href", { prefix: "xlink", name: "href", namespace: NS.XLINK }],
  ["xlink:role", { prefix: "xlink", name: "role", namespace: NS.XLINK }],
  ["xlink:show", { prefix: "xlink", name: "show", namespace: NS.XLINK }],
  ["xlink:title", { prefix: "xlink", name: "title", namespace: NS.XLINK }],
  ["xlink:type", { prefix: "xlink", name: "type", namespace: NS.XLINK }],
  ["xml:lang", { prefix: "xml", name: "lang", namespace: NS.XML }],
  ["xml:space", { prefix: "xml", name: "space", namespace: NS.XML }],
  ["xmlns", { prefix: "", name: "xmlns", namespace: NS.XMLNS }],
  ["xmlns:xlink", { prefix: "xmlns", name: "xlink", namespace: NS.XMLNS }]
]);
const SVG_TAG_NAMES_ADJUSTMENT_MAP = new Map([
  "altGlyph",
  "altGlyphDef",
  "altGlyphItem",
  "animateColor",
  "animateMotion",
  "animateTransform",
  "clipPath",
  "feBlend",
  "feColorMatrix",
  "feComponentTransfer",
  "feComposite",
  "feConvolveMatrix",
  "feDiffuseLighting",
  "feDisplacementMap",
  "feDistantLight",
  "feFlood",
  "feFuncA",
  "feFuncB",
  "feFuncG",
  "feFuncR",
  "feGaussianBlur",
  "feImage",
  "feMerge",
  "feMergeNode",
  "feMorphology",
  "feOffset",
  "fePointLight",
  "feSpecularLighting",
  "feSpotLight",
  "feTile",
  "feTurbulence",
  "foreignObject",
  "glyphRef",
  "linearGradient",
  "radialGradient",
  "textPath"
].map((tn) => [tn.toLowerCase(), tn]));
const EXITS_FOREIGN_CONTENT = /* @__PURE__ */ new Set([
  TAG_ID.B,
  TAG_ID.BIG,
  TAG_ID.BLOCKQUOTE,
  TAG_ID.BODY,
  TAG_ID.BR,
  TAG_ID.CENTER,
  TAG_ID.CODE,
  TAG_ID.DD,
  TAG_ID.DIV,
  TAG_ID.DL,
  TAG_ID.DT,
  TAG_ID.EM,
  TAG_ID.EMBED,
  TAG_ID.H1,
  TAG_ID.H2,
  TAG_ID.H3,
  TAG_ID.H4,
  TAG_ID.H5,
  TAG_ID.H6,
  TAG_ID.HEAD,
  TAG_ID.HR,
  TAG_ID.I,
  TAG_ID.IMG,
  TAG_ID.LI,
  TAG_ID.LISTING,
  TAG_ID.MENU,
  TAG_ID.META,
  TAG_ID.NOBR,
  TAG_ID.OL,
  TAG_ID.P,
  TAG_ID.PRE,
  TAG_ID.RUBY,
  TAG_ID.S,
  TAG_ID.SMALL,
  TAG_ID.SPAN,
  TAG_ID.STRONG,
  TAG_ID.STRIKE,
  TAG_ID.SUB,
  TAG_ID.SUP,
  TAG_ID.TABLE,
  TAG_ID.TT,
  TAG_ID.U,
  TAG_ID.UL,
  TAG_ID.VAR
]);
function causesExit(startTagToken) {
  const tn = startTagToken.tagID;
  const isFontWithAttrs = tn === TAG_ID.FONT && startTagToken.attrs.some(({ name }) => name === ATTRS.COLOR || name === ATTRS.SIZE || name === ATTRS.FACE);
  return isFontWithAttrs || EXITS_FOREIGN_CONTENT.has(tn);
}
function adjustTokenMathMLAttrs(token) {
  for (let i = 0; i < token.attrs.length; i++) {
    if (token.attrs[i].name === DEFINITION_URL_ATTR) {
      token.attrs[i].name = ADJUSTED_DEFINITION_URL_ATTR;
      break;
    }
  }
}
function adjustTokenSVGAttrs(token) {
  for (let i = 0; i < token.attrs.length; i++) {
    const adjustedAttrName = SVG_ATTRS_ADJUSTMENT_MAP.get(token.attrs[i].name);
    if (adjustedAttrName != null) {
      token.attrs[i].name = adjustedAttrName;
    }
  }
}
function adjustTokenXMLAttrs(token) {
  for (let i = 0; i < token.attrs.length; i++) {
    const adjustedAttrEntry = XML_ATTRS_ADJUSTMENT_MAP.get(token.attrs[i].name);
    if (adjustedAttrEntry) {
      token.attrs[i].prefix = adjustedAttrEntry.prefix;
      token.attrs[i].name = adjustedAttrEntry.name;
      token.attrs[i].namespace = adjustedAttrEntry.namespace;
    }
  }
}
function adjustTokenSVGTagName(token) {
  const adjustedTagName = SVG_TAG_NAMES_ADJUSTMENT_MAP.get(token.tagName);
  if (adjustedTagName != null) {
    token.tagName = adjustedTagName;
    token.tagID = getTagID(token.tagName);
  }
}
function isMathMLTextIntegrationPoint(tn, ns) {
  return ns === NS.MATHML && (tn === TAG_ID.MI || tn === TAG_ID.MO || tn === TAG_ID.MN || tn === TAG_ID.MS || tn === TAG_ID.MTEXT);
}
function isHtmlIntegrationPoint(tn, ns, attrs) {
  if (ns === NS.MATHML && tn === TAG_ID.ANNOTATION_XML) {
    for (let i = 0; i < attrs.length; i++) {
      if (attrs[i].name === ATTRS.ENCODING) {
        const value = attrs[i].value.toLowerCase();
        return value === MIME_TYPES.TEXT_HTML || value === MIME_TYPES.APPLICATION_XML;
      }
    }
  }
  return ns === NS.SVG && (tn === TAG_ID.FOREIGN_OBJECT || tn === TAG_ID.DESC || tn === TAG_ID.TITLE);
}
function isIntegrationPoint(tn, ns, attrs, foreignNS) {
  return (!foreignNS || foreignNS === NS.HTML) && isHtmlIntegrationPoint(tn, ns, attrs) || (!foreignNS || foreignNS === NS.MATHML) && isMathMLTextIntegrationPoint(tn, ns);
}
const HIDDEN_INPUT_TYPE = "hidden";
const AA_OUTER_LOOP_ITER = 8;
const AA_INNER_LOOP_ITER = 3;
var InsertionMode;
(function(InsertionMode2) {
  InsertionMode2[InsertionMode2["INITIAL"] = 0] = "INITIAL";
  InsertionMode2[InsertionMode2["BEFORE_HTML"] = 1] = "BEFORE_HTML";
  InsertionMode2[InsertionMode2["BEFORE_HEAD"] = 2] = "BEFORE_HEAD";
  InsertionMode2[InsertionMode2["IN_HEAD"] = 3] = "IN_HEAD";
  InsertionMode2[InsertionMode2["IN_HEAD_NO_SCRIPT"] = 4] = "IN_HEAD_NO_SCRIPT";
  InsertionMode2[InsertionMode2["AFTER_HEAD"] = 5] = "AFTER_HEAD";
  InsertionMode2[InsertionMode2["IN_BODY"] = 6] = "IN_BODY";
  InsertionMode2[InsertionMode2["TEXT"] = 7] = "TEXT";
  InsertionMode2[InsertionMode2["IN_TABLE"] = 8] = "IN_TABLE";
  InsertionMode2[InsertionMode2["IN_TABLE_TEXT"] = 9] = "IN_TABLE_TEXT";
  InsertionMode2[InsertionMode2["IN_CAPTION"] = 10] = "IN_CAPTION";
  InsertionMode2[InsertionMode2["IN_COLUMN_GROUP"] = 11] = "IN_COLUMN_GROUP";
  InsertionMode2[InsertionMode2["IN_TABLE_BODY"] = 12] = "IN_TABLE_BODY";
  InsertionMode2[InsertionMode2["IN_ROW"] = 13] = "IN_ROW";
  InsertionMode2[InsertionMode2["IN_CELL"] = 14] = "IN_CELL";
  InsertionMode2[InsertionMode2["IN_SELECT"] = 15] = "IN_SELECT";
  InsertionMode2[InsertionMode2["IN_SELECT_IN_TABLE"] = 16] = "IN_SELECT_IN_TABLE";
  InsertionMode2[InsertionMode2["IN_TEMPLATE"] = 17] = "IN_TEMPLATE";
  InsertionMode2[InsertionMode2["AFTER_BODY"] = 18] = "AFTER_BODY";
  InsertionMode2[InsertionMode2["IN_FRAMESET"] = 19] = "IN_FRAMESET";
  InsertionMode2[InsertionMode2["AFTER_FRAMESET"] = 20] = "AFTER_FRAMESET";
  InsertionMode2[InsertionMode2["AFTER_AFTER_BODY"] = 21] = "AFTER_AFTER_BODY";
  InsertionMode2[InsertionMode2["AFTER_AFTER_FRAMESET"] = 22] = "AFTER_AFTER_FRAMESET";
})(InsertionMode || (InsertionMode = {}));
const BASE_LOC = {
  startLine: -1,
  startCol: -1,
  startOffset: -1,
  endLine: -1,
  endCol: -1,
  endOffset: -1
};
const TABLE_STRUCTURE_TAGS = /* @__PURE__ */ new Set([TAG_ID.TABLE, TAG_ID.TBODY, TAG_ID.TFOOT, TAG_ID.THEAD, TAG_ID.TR]);
const defaultParserOptions = {
  scriptingEnabled: true,
  sourceCodeLocationInfo: false,
  treeAdapter: defaultTreeAdapter,
  onParseError: null
};
let Parser$1 = class Parser {
  constructor(options2, document2, fragmentContext = null, scriptHandler = null) {
    this.fragmentContext = fragmentContext;
    this.scriptHandler = scriptHandler;
    this.currentToken = null;
    this.stopped = false;
    this.insertionMode = InsertionMode.INITIAL;
    this.originalInsertionMode = InsertionMode.INITIAL;
    this.headElement = null;
    this.formElement = null;
    this.currentNotInHTML = false;
    this.tmplInsertionModeStack = [];
    this.pendingCharacterTokens = [];
    this.hasNonWhitespacePendingCharacterToken = false;
    this.framesetOk = true;
    this.skipNextNewLine = false;
    this.fosterParentingEnabled = false;
    this.options = {
      ...defaultParserOptions,
      ...options2
    };
    this.treeAdapter = this.options.treeAdapter;
    this.onParseError = this.options.onParseError;
    if (this.onParseError) {
      this.options.sourceCodeLocationInfo = true;
    }
    this.document = document2 !== null && document2 !== void 0 ? document2 : this.treeAdapter.createDocument();
    this.tokenizer = new Tokenizer$1(this.options, this);
    this.activeFormattingElements = new FormattingElementList(this.treeAdapter);
    this.fragmentContextID = fragmentContext ? getTagID(this.treeAdapter.getTagName(fragmentContext)) : TAG_ID.UNKNOWN;
    this._setContextModes(fragmentContext !== null && fragmentContext !== void 0 ? fragmentContext : this.document, this.fragmentContextID);
    this.openElements = new OpenElementStack(this.document, this.treeAdapter, this);
  }
  // API
  static parse(html2, options2) {
    const parser = new this(options2);
    parser.tokenizer.write(html2, true);
    return parser.document;
  }
  static getFragmentParser(fragmentContext, options2) {
    const opts = {
      ...defaultParserOptions,
      ...options2
    };
    fragmentContext !== null && fragmentContext !== void 0 ? fragmentContext : fragmentContext = opts.treeAdapter.createElement(TAG_NAMES.TEMPLATE, NS.HTML, []);
    const documentMock = opts.treeAdapter.createElement("documentmock", NS.HTML, []);
    const parser = new this(opts, documentMock, fragmentContext);
    if (parser.fragmentContextID === TAG_ID.TEMPLATE) {
      parser.tmplInsertionModeStack.unshift(InsertionMode.IN_TEMPLATE);
    }
    parser._initTokenizerForFragmentParsing();
    parser._insertFakeRootElement();
    parser._resetInsertionMode();
    parser._findFormInFragmentContext();
    return parser;
  }
  getFragment() {
    const rootElement = this.treeAdapter.getFirstChild(this.document);
    const fragment = this.treeAdapter.createDocumentFragment();
    this._adoptNodes(rootElement, fragment);
    return fragment;
  }
  //Errors
  /** @internal */
  _err(token, code, beforeToken) {
    var _a2;
    if (!this.onParseError)
      return;
    const loc = (_a2 = token.location) !== null && _a2 !== void 0 ? _a2 : BASE_LOC;
    const err = {
      code,
      startLine: loc.startLine,
      startCol: loc.startCol,
      startOffset: loc.startOffset,
      endLine: beforeToken ? loc.startLine : loc.endLine,
      endCol: beforeToken ? loc.startCol : loc.endCol,
      endOffset: beforeToken ? loc.startOffset : loc.endOffset
    };
    this.onParseError(err);
  }
  //Stack events
  /** @internal */
  onItemPush(node, tid, isTop) {
    var _a2, _b;
    (_b = (_a2 = this.treeAdapter).onItemPush) === null || _b === void 0 ? void 0 : _b.call(_a2, node);
    if (isTop && this.openElements.stackTop > 0)
      this._setContextModes(node, tid);
  }
  /** @internal */
  onItemPop(node, isTop) {
    var _a2, _b;
    if (this.options.sourceCodeLocationInfo) {
      this._setEndLocation(node, this.currentToken);
    }
    (_b = (_a2 = this.treeAdapter).onItemPop) === null || _b === void 0 ? void 0 : _b.call(_a2, node, this.openElements.current);
    if (isTop) {
      let current;
      let currentTagId;
      if (this.openElements.stackTop === 0 && this.fragmentContext) {
        current = this.fragmentContext;
        currentTagId = this.fragmentContextID;
      } else {
        ({ current, currentTagId } = this.openElements);
      }
      this._setContextModes(current, currentTagId);
    }
  }
  _setContextModes(current, tid) {
    const isHTML = current === this.document || current && this.treeAdapter.getNamespaceURI(current) === NS.HTML;
    this.currentNotInHTML = !isHTML;
    this.tokenizer.inForeignNode = !isHTML && current !== void 0 && tid !== void 0 && !this._isIntegrationPoint(tid, current);
  }
  /** @protected */
  _switchToTextParsing(currentToken, nextTokenizerState) {
    this._insertElement(currentToken, NS.HTML);
    this.tokenizer.state = nextTokenizerState;
    this.originalInsertionMode = this.insertionMode;
    this.insertionMode = InsertionMode.TEXT;
  }
  switchToPlaintextParsing() {
    this.insertionMode = InsertionMode.TEXT;
    this.originalInsertionMode = InsertionMode.IN_BODY;
    this.tokenizer.state = TokenizerMode.PLAINTEXT;
  }
  //Fragment parsing
  /** @protected */
  _getAdjustedCurrentElement() {
    return this.openElements.stackTop === 0 && this.fragmentContext ? this.fragmentContext : this.openElements.current;
  }
  /** @protected */
  _findFormInFragmentContext() {
    let node = this.fragmentContext;
    while (node) {
      if (this.treeAdapter.getTagName(node) === TAG_NAMES.FORM) {
        this.formElement = node;
        break;
      }
      node = this.treeAdapter.getParentNode(node);
    }
  }
  _initTokenizerForFragmentParsing() {
    if (!this.fragmentContext || this.treeAdapter.getNamespaceURI(this.fragmentContext) !== NS.HTML) {
      return;
    }
    switch (this.fragmentContextID) {
      case TAG_ID.TITLE:
      case TAG_ID.TEXTAREA: {
        this.tokenizer.state = TokenizerMode.RCDATA;
        break;
      }
      case TAG_ID.STYLE:
      case TAG_ID.XMP:
      case TAG_ID.IFRAME:
      case TAG_ID.NOEMBED:
      case TAG_ID.NOFRAMES:
      case TAG_ID.NOSCRIPT: {
        this.tokenizer.state = TokenizerMode.RAWTEXT;
        break;
      }
      case TAG_ID.SCRIPT: {
        this.tokenizer.state = TokenizerMode.SCRIPT_DATA;
        break;
      }
      case TAG_ID.PLAINTEXT: {
        this.tokenizer.state = TokenizerMode.PLAINTEXT;
        break;
      }
    }
  }
  //Tree mutation
  /** @protected */
  _setDocumentType(token) {
    const name = token.name || "";
    const publicId = token.publicId || "";
    const systemId = token.systemId || "";
    this.treeAdapter.setDocumentType(this.document, name, publicId, systemId);
    if (token.location) {
      const documentChildren = this.treeAdapter.getChildNodes(this.document);
      const docTypeNode = documentChildren.find((node) => this.treeAdapter.isDocumentTypeNode(node));
      if (docTypeNode) {
        this.treeAdapter.setNodeSourceCodeLocation(docTypeNode, token.location);
      }
    }
  }
  /** @protected */
  _attachElementToTree(element, location) {
    if (this.options.sourceCodeLocationInfo) {
      const loc = location && {
        ...location,
        startTag: location
      };
      this.treeAdapter.setNodeSourceCodeLocation(element, loc);
    }
    if (this._shouldFosterParentOnInsertion()) {
      this._fosterParentElement(element);
    } else {
      const parent2 = this.openElements.currentTmplContentOrNode;
      this.treeAdapter.appendChild(parent2 !== null && parent2 !== void 0 ? parent2 : this.document, element);
    }
  }
  /**
   * For self-closing tags. Add an element to the tree, but skip adding it
   * to the stack.
   */
  /** @protected */
  _appendElement(token, namespaceURI) {
    const element = this.treeAdapter.createElement(token.tagName, namespaceURI, token.attrs);
    this._attachElementToTree(element, token.location);
  }
  /** @protected */
  _insertElement(token, namespaceURI) {
    const element = this.treeAdapter.createElement(token.tagName, namespaceURI, token.attrs);
    this._attachElementToTree(element, token.location);
    this.openElements.push(element, token.tagID);
  }
  /** @protected */
  _insertFakeElement(tagName, tagID) {
    const element = this.treeAdapter.createElement(tagName, NS.HTML, []);
    this._attachElementToTree(element, null);
    this.openElements.push(element, tagID);
  }
  /** @protected */
  _insertTemplate(token) {
    const tmpl = this.treeAdapter.createElement(token.tagName, NS.HTML, token.attrs);
    const content = this.treeAdapter.createDocumentFragment();
    this.treeAdapter.setTemplateContent(tmpl, content);
    this._attachElementToTree(tmpl, token.location);
    this.openElements.push(tmpl, token.tagID);
    if (this.options.sourceCodeLocationInfo)
      this.treeAdapter.setNodeSourceCodeLocation(content, null);
  }
  /** @protected */
  _insertFakeRootElement() {
    const element = this.treeAdapter.createElement(TAG_NAMES.HTML, NS.HTML, []);
    if (this.options.sourceCodeLocationInfo)
      this.treeAdapter.setNodeSourceCodeLocation(element, null);
    this.treeAdapter.appendChild(this.openElements.current, element);
    this.openElements.push(element, TAG_ID.HTML);
  }
  /** @protected */
  _appendCommentNode(token, parent2) {
    const commentNode = this.treeAdapter.createCommentNode(token.data);
    this.treeAdapter.appendChild(parent2, commentNode);
    if (this.options.sourceCodeLocationInfo) {
      this.treeAdapter.setNodeSourceCodeLocation(commentNode, token.location);
    }
  }
  /** @protected */
  _insertCharacters(token) {
    let parent2;
    let beforeElement;
    if (this._shouldFosterParentOnInsertion()) {
      ({ parent: parent2, beforeElement } = this._findFosterParentingLocation());
      if (beforeElement) {
        this.treeAdapter.insertTextBefore(parent2, token.chars, beforeElement);
      } else {
        this.treeAdapter.insertText(parent2, token.chars);
      }
    } else {
      parent2 = this.openElements.currentTmplContentOrNode;
      this.treeAdapter.insertText(parent2, token.chars);
    }
    if (!token.location)
      return;
    const siblings2 = this.treeAdapter.getChildNodes(parent2);
    const textNodeIdx = beforeElement ? siblings2.lastIndexOf(beforeElement) : siblings2.length;
    const textNode = siblings2[textNodeIdx - 1];
    const tnLoc = this.treeAdapter.getNodeSourceCodeLocation(textNode);
    if (tnLoc) {
      const { endLine, endCol, endOffset } = token.location;
      this.treeAdapter.updateNodeSourceCodeLocation(textNode, { endLine, endCol, endOffset });
    } else if (this.options.sourceCodeLocationInfo) {
      this.treeAdapter.setNodeSourceCodeLocation(textNode, token.location);
    }
  }
  /** @protected */
  _adoptNodes(donor, recipient) {
    for (let child = this.treeAdapter.getFirstChild(donor); child; child = this.treeAdapter.getFirstChild(donor)) {
      this.treeAdapter.detachNode(child);
      this.treeAdapter.appendChild(recipient, child);
    }
  }
  /** @protected */
  _setEndLocation(element, closingToken) {
    if (this.treeAdapter.getNodeSourceCodeLocation(element) && closingToken.location) {
      const ctLoc = closingToken.location;
      const tn = this.treeAdapter.getTagName(element);
      const endLoc = (
        // NOTE: For cases like <p> <p> </p> - First 'p' closes without a closing
        // tag and for cases like <td> <p> </td> - 'p' closes without a closing tag.
        closingToken.type === TokenType.END_TAG && tn === closingToken.tagName ? {
          endTag: { ...ctLoc },
          endLine: ctLoc.endLine,
          endCol: ctLoc.endCol,
          endOffset: ctLoc.endOffset
        } : {
          endLine: ctLoc.startLine,
          endCol: ctLoc.startCol,
          endOffset: ctLoc.startOffset
        }
      );
      this.treeAdapter.updateNodeSourceCodeLocation(element, endLoc);
    }
  }
  //Token processing
  shouldProcessStartTagTokenInForeignContent(token) {
    if (!this.currentNotInHTML)
      return false;
    let current;
    let currentTagId;
    if (this.openElements.stackTop === 0 && this.fragmentContext) {
      current = this.fragmentContext;
      currentTagId = this.fragmentContextID;
    } else {
      ({ current, currentTagId } = this.openElements);
    }
    if (token.tagID === TAG_ID.SVG && this.treeAdapter.getTagName(current) === TAG_NAMES.ANNOTATION_XML && this.treeAdapter.getNamespaceURI(current) === NS.MATHML) {
      return false;
    }
    return (
      // Check that `current` is not an integration point for HTML or MathML elements.
      this.tokenizer.inForeignNode || // If it _is_ an integration point, then we might have to check that it is not an HTML
      // integration point.
      (token.tagID === TAG_ID.MGLYPH || token.tagID === TAG_ID.MALIGNMARK) && currentTagId !== void 0 && !this._isIntegrationPoint(currentTagId, current, NS.HTML)
    );
  }
  /** @protected */
  _processToken(token) {
    switch (token.type) {
      case TokenType.CHARACTER: {
        this.onCharacter(token);
        break;
      }
      case TokenType.NULL_CHARACTER: {
        this.onNullCharacter(token);
        break;
      }
      case TokenType.COMMENT: {
        this.onComment(token);
        break;
      }
      case TokenType.DOCTYPE: {
        this.onDoctype(token);
        break;
      }
      case TokenType.START_TAG: {
        this._processStartTag(token);
        break;
      }
      case TokenType.END_TAG: {
        this.onEndTag(token);
        break;
      }
      case TokenType.EOF: {
        this.onEof(token);
        break;
      }
      case TokenType.WHITESPACE_CHARACTER: {
        this.onWhitespaceCharacter(token);
        break;
      }
    }
  }
  //Integration points
  /** @protected */
  _isIntegrationPoint(tid, element, foreignNS) {
    const ns = this.treeAdapter.getNamespaceURI(element);
    const attrs = this.treeAdapter.getAttrList(element);
    return isIntegrationPoint(tid, ns, attrs, foreignNS);
  }
  //Active formatting elements reconstruction
  /** @protected */
  _reconstructActiveFormattingElements() {
    const listLength = this.activeFormattingElements.entries.length;
    if (listLength) {
      const endIndex = this.activeFormattingElements.entries.findIndex((entry) => entry.type === EntryType.Marker || this.openElements.contains(entry.element));
      const unopenIdx = endIndex === -1 ? listLength - 1 : endIndex - 1;
      for (let i = unopenIdx; i >= 0; i--) {
        const entry = this.activeFormattingElements.entries[i];
        this._insertElement(entry.token, this.treeAdapter.getNamespaceURI(entry.element));
        entry.element = this.openElements.current;
      }
    }
  }
  //Close elements
  /** @protected */
  _closeTableCell() {
    this.openElements.generateImpliedEndTags();
    this.openElements.popUntilTableCellPopped();
    this.activeFormattingElements.clearToLastMarker();
    this.insertionMode = InsertionMode.IN_ROW;
  }
  /** @protected */
  _closePElement() {
    this.openElements.generateImpliedEndTagsWithExclusion(TAG_ID.P);
    this.openElements.popUntilTagNamePopped(TAG_ID.P);
  }
  //Insertion modes
  /** @protected */
  _resetInsertionMode() {
    for (let i = this.openElements.stackTop; i >= 0; i--) {
      switch (i === 0 && this.fragmentContext ? this.fragmentContextID : this.openElements.tagIDs[i]) {
        case TAG_ID.TR: {
          this.insertionMode = InsertionMode.IN_ROW;
          return;
        }
        case TAG_ID.TBODY:
        case TAG_ID.THEAD:
        case TAG_ID.TFOOT: {
          this.insertionMode = InsertionMode.IN_TABLE_BODY;
          return;
        }
        case TAG_ID.CAPTION: {
          this.insertionMode = InsertionMode.IN_CAPTION;
          return;
        }
        case TAG_ID.COLGROUP: {
          this.insertionMode = InsertionMode.IN_COLUMN_GROUP;
          return;
        }
        case TAG_ID.TABLE: {
          this.insertionMode = InsertionMode.IN_TABLE;
          return;
        }
        case TAG_ID.BODY: {
          this.insertionMode = InsertionMode.IN_BODY;
          return;
        }
        case TAG_ID.FRAMESET: {
          this.insertionMode = InsertionMode.IN_FRAMESET;
          return;
        }
        case TAG_ID.SELECT: {
          this._resetInsertionModeForSelect(i);
          return;
        }
        case TAG_ID.TEMPLATE: {
          this.insertionMode = this.tmplInsertionModeStack[0];
          return;
        }
        case TAG_ID.HTML: {
          this.insertionMode = this.headElement ? InsertionMode.AFTER_HEAD : InsertionMode.BEFORE_HEAD;
          return;
        }
        case TAG_ID.TD:
        case TAG_ID.TH: {
          if (i > 0) {
            this.insertionMode = InsertionMode.IN_CELL;
            return;
          }
          break;
        }
        case TAG_ID.HEAD: {
          if (i > 0) {
            this.insertionMode = InsertionMode.IN_HEAD;
            return;
          }
          break;
        }
      }
    }
    this.insertionMode = InsertionMode.IN_BODY;
  }
  /** @protected */
  _resetInsertionModeForSelect(selectIdx) {
    if (selectIdx > 0) {
      for (let i = selectIdx - 1; i > 0; i--) {
        const tn = this.openElements.tagIDs[i];
        if (tn === TAG_ID.TEMPLATE) {
          break;
        } else if (tn === TAG_ID.TABLE) {
          this.insertionMode = InsertionMode.IN_SELECT_IN_TABLE;
          return;
        }
      }
    }
    this.insertionMode = InsertionMode.IN_SELECT;
  }
  //Foster parenting
  /** @protected */
  _isElementCausesFosterParenting(tn) {
    return TABLE_STRUCTURE_TAGS.has(tn);
  }
  /** @protected */
  _shouldFosterParentOnInsertion() {
    return this.fosterParentingEnabled && this.openElements.currentTagId !== void 0 && this._isElementCausesFosterParenting(this.openElements.currentTagId);
  }
  /** @protected */
  _findFosterParentingLocation() {
    for (let i = this.openElements.stackTop; i >= 0; i--) {
      const openElement = this.openElements.items[i];
      switch (this.openElements.tagIDs[i]) {
        case TAG_ID.TEMPLATE: {
          if (this.treeAdapter.getNamespaceURI(openElement) === NS.HTML) {
            return { parent: this.treeAdapter.getTemplateContent(openElement), beforeElement: null };
          }
          break;
        }
        case TAG_ID.TABLE: {
          const parent2 = this.treeAdapter.getParentNode(openElement);
          if (parent2) {
            return { parent: parent2, beforeElement: openElement };
          }
          return { parent: this.openElements.items[i - 1], beforeElement: null };
        }
      }
    }
    return { parent: this.openElements.items[0], beforeElement: null };
  }
  /** @protected */
  _fosterParentElement(element) {
    const location = this._findFosterParentingLocation();
    if (location.beforeElement) {
      this.treeAdapter.insertBefore(location.parent, element, location.beforeElement);
    } else {
      this.treeAdapter.appendChild(location.parent, element);
    }
  }
  //Special elements
  /** @protected */
  _isSpecialElement(element, id) {
    const ns = this.treeAdapter.getNamespaceURI(element);
    return SPECIAL_ELEMENTS[ns].has(id);
  }
  /** @internal */
  onCharacter(token) {
    this.skipNextNewLine = false;
    if (this.tokenizer.inForeignNode) {
      characterInForeignContent(this, token);
      return;
    }
    switch (this.insertionMode) {
      case InsertionMode.INITIAL: {
        tokenInInitialMode(this, token);
        break;
      }
      case InsertionMode.BEFORE_HTML: {
        tokenBeforeHtml(this, token);
        break;
      }
      case InsertionMode.BEFORE_HEAD: {
        tokenBeforeHead(this, token);
        break;
      }
      case InsertionMode.IN_HEAD: {
        tokenInHead(this, token);
        break;
      }
      case InsertionMode.IN_HEAD_NO_SCRIPT: {
        tokenInHeadNoScript(this, token);
        break;
      }
      case InsertionMode.AFTER_HEAD: {
        tokenAfterHead(this, token);
        break;
      }
      case InsertionMode.IN_BODY:
      case InsertionMode.IN_CAPTION:
      case InsertionMode.IN_CELL:
      case InsertionMode.IN_TEMPLATE: {
        characterInBody(this, token);
        break;
      }
      case InsertionMode.TEXT:
      case InsertionMode.IN_SELECT:
      case InsertionMode.IN_SELECT_IN_TABLE: {
        this._insertCharacters(token);
        break;
      }
      case InsertionMode.IN_TABLE:
      case InsertionMode.IN_TABLE_BODY:
      case InsertionMode.IN_ROW: {
        characterInTable(this, token);
        break;
      }
      case InsertionMode.IN_TABLE_TEXT: {
        characterInTableText(this, token);
        break;
      }
      case InsertionMode.IN_COLUMN_GROUP: {
        tokenInColumnGroup(this, token);
        break;
      }
      case InsertionMode.AFTER_BODY: {
        tokenAfterBody(this, token);
        break;
      }
      case InsertionMode.AFTER_AFTER_BODY: {
        tokenAfterAfterBody(this, token);
        break;
      }
    }
  }
  /** @internal */
  onNullCharacter(token) {
    this.skipNextNewLine = false;
    if (this.tokenizer.inForeignNode) {
      nullCharacterInForeignContent(this, token);
      return;
    }
    switch (this.insertionMode) {
      case InsertionMode.INITIAL: {
        tokenInInitialMode(this, token);
        break;
      }
      case InsertionMode.BEFORE_HTML: {
        tokenBeforeHtml(this, token);
        break;
      }
      case InsertionMode.BEFORE_HEAD: {
        tokenBeforeHead(this, token);
        break;
      }
      case InsertionMode.IN_HEAD: {
        tokenInHead(this, token);
        break;
      }
      case InsertionMode.IN_HEAD_NO_SCRIPT: {
        tokenInHeadNoScript(this, token);
        break;
      }
      case InsertionMode.AFTER_HEAD: {
        tokenAfterHead(this, token);
        break;
      }
      case InsertionMode.TEXT: {
        this._insertCharacters(token);
        break;
      }
      case InsertionMode.IN_TABLE:
      case InsertionMode.IN_TABLE_BODY:
      case InsertionMode.IN_ROW: {
        characterInTable(this, token);
        break;
      }
      case InsertionMode.IN_COLUMN_GROUP: {
        tokenInColumnGroup(this, token);
        break;
      }
      case InsertionMode.AFTER_BODY: {
        tokenAfterBody(this, token);
        break;
      }
      case InsertionMode.AFTER_AFTER_BODY: {
        tokenAfterAfterBody(this, token);
        break;
      }
    }
  }
  /** @internal */
  onComment(token) {
    this.skipNextNewLine = false;
    if (this.currentNotInHTML) {
      appendComment(this, token);
      return;
    }
    switch (this.insertionMode) {
      case InsertionMode.INITIAL:
      case InsertionMode.BEFORE_HTML:
      case InsertionMode.BEFORE_HEAD:
      case InsertionMode.IN_HEAD:
      case InsertionMode.IN_HEAD_NO_SCRIPT:
      case InsertionMode.AFTER_HEAD:
      case InsertionMode.IN_BODY:
      case InsertionMode.IN_TABLE:
      case InsertionMode.IN_CAPTION:
      case InsertionMode.IN_COLUMN_GROUP:
      case InsertionMode.IN_TABLE_BODY:
      case InsertionMode.IN_ROW:
      case InsertionMode.IN_CELL:
      case InsertionMode.IN_SELECT:
      case InsertionMode.IN_SELECT_IN_TABLE:
      case InsertionMode.IN_TEMPLATE:
      case InsertionMode.IN_FRAMESET:
      case InsertionMode.AFTER_FRAMESET: {
        appendComment(this, token);
        break;
      }
      case InsertionMode.IN_TABLE_TEXT: {
        tokenInTableText(this, token);
        break;
      }
      case InsertionMode.AFTER_BODY: {
        appendCommentToRootHtmlElement(this, token);
        break;
      }
      case InsertionMode.AFTER_AFTER_BODY:
      case InsertionMode.AFTER_AFTER_FRAMESET: {
        appendCommentToDocument(this, token);
        break;
      }
    }
  }
  /** @internal */
  onDoctype(token) {
    this.skipNextNewLine = false;
    switch (this.insertionMode) {
      case InsertionMode.INITIAL: {
        doctypeInInitialMode(this, token);
        break;
      }
      case InsertionMode.BEFORE_HEAD:
      case InsertionMode.IN_HEAD:
      case InsertionMode.IN_HEAD_NO_SCRIPT:
      case InsertionMode.AFTER_HEAD: {
        this._err(token, ERR.misplacedDoctype);
        break;
      }
      case InsertionMode.IN_TABLE_TEXT: {
        tokenInTableText(this, token);
        break;
      }
    }
  }
  /** @internal */
  onStartTag(token) {
    this.skipNextNewLine = false;
    this.currentToken = token;
    this._processStartTag(token);
    if (token.selfClosing && !token.ackSelfClosing) {
      this._err(token, ERR.nonVoidHtmlElementStartTagWithTrailingSolidus);
    }
  }
  /**
   * Processes a given start tag.
   *
   * `onStartTag` checks if a self-closing tag was recognized. When a token
   * is moved inbetween multiple insertion modes, this check for self-closing
   * could lead to false positives. To avoid this, `_processStartTag` is used
   * for nested calls.
   *
   * @param token The token to process.
   * @protected
   */
  _processStartTag(token) {
    if (this.shouldProcessStartTagTokenInForeignContent(token)) {
      startTagInForeignContent(this, token);
    } else {
      this._startTagOutsideForeignContent(token);
    }
  }
  /** @protected */
  _startTagOutsideForeignContent(token) {
    switch (this.insertionMode) {
      case InsertionMode.INITIAL: {
        tokenInInitialMode(this, token);
        break;
      }
      case InsertionMode.BEFORE_HTML: {
        startTagBeforeHtml(this, token);
        break;
      }
      case InsertionMode.BEFORE_HEAD: {
        startTagBeforeHead(this, token);
        break;
      }
      case InsertionMode.IN_HEAD: {
        startTagInHead(this, token);
        break;
      }
      case InsertionMode.IN_HEAD_NO_SCRIPT: {
        startTagInHeadNoScript(this, token);
        break;
      }
      case InsertionMode.AFTER_HEAD: {
        startTagAfterHead(this, token);
        break;
      }
      case InsertionMode.IN_BODY: {
        startTagInBody(this, token);
        break;
      }
      case InsertionMode.IN_TABLE: {
        startTagInTable(this, token);
        break;
      }
      case InsertionMode.IN_TABLE_TEXT: {
        tokenInTableText(this, token);
        break;
      }
      case InsertionMode.IN_CAPTION: {
        startTagInCaption(this, token);
        break;
      }
      case InsertionMode.IN_COLUMN_GROUP: {
        startTagInColumnGroup(this, token);
        break;
      }
      case InsertionMode.IN_TABLE_BODY: {
        startTagInTableBody(this, token);
        break;
      }
      case InsertionMode.IN_ROW: {
        startTagInRow(this, token);
        break;
      }
      case InsertionMode.IN_CELL: {
        startTagInCell(this, token);
        break;
      }
      case InsertionMode.IN_SELECT: {
        startTagInSelect(this, token);
        break;
      }
      case InsertionMode.IN_SELECT_IN_TABLE: {
        startTagInSelectInTable(this, token);
        break;
      }
      case InsertionMode.IN_TEMPLATE: {
        startTagInTemplate(this, token);
        break;
      }
      case InsertionMode.AFTER_BODY: {
        startTagAfterBody(this, token);
        break;
      }
      case InsertionMode.IN_FRAMESET: {
        startTagInFrameset(this, token);
        break;
      }
      case InsertionMode.AFTER_FRAMESET: {
        startTagAfterFrameset(this, token);
        break;
      }
      case InsertionMode.AFTER_AFTER_BODY: {
        startTagAfterAfterBody(this, token);
        break;
      }
      case InsertionMode.AFTER_AFTER_FRAMESET: {
        startTagAfterAfterFrameset(this, token);
        break;
      }
    }
  }
  /** @internal */
  onEndTag(token) {
    this.skipNextNewLine = false;
    this.currentToken = token;
    if (this.currentNotInHTML) {
      endTagInForeignContent(this, token);
    } else {
      this._endTagOutsideForeignContent(token);
    }
  }
  /** @protected */
  _endTagOutsideForeignContent(token) {
    switch (this.insertionMode) {
      case InsertionMode.INITIAL: {
        tokenInInitialMode(this, token);
        break;
      }
      case InsertionMode.BEFORE_HTML: {
        endTagBeforeHtml(this, token);
        break;
      }
      case InsertionMode.BEFORE_HEAD: {
        endTagBeforeHead(this, token);
        break;
      }
      case InsertionMode.IN_HEAD: {
        endTagInHead(this, token);
        break;
      }
      case InsertionMode.IN_HEAD_NO_SCRIPT: {
        endTagInHeadNoScript(this, token);
        break;
      }
      case InsertionMode.AFTER_HEAD: {
        endTagAfterHead(this, token);
        break;
      }
      case InsertionMode.IN_BODY: {
        endTagInBody(this, token);
        break;
      }
      case InsertionMode.TEXT: {
        endTagInText(this, token);
        break;
      }
      case InsertionMode.IN_TABLE: {
        endTagInTable(this, token);
        break;
      }
      case InsertionMode.IN_TABLE_TEXT: {
        tokenInTableText(this, token);
        break;
      }
      case InsertionMode.IN_CAPTION: {
        endTagInCaption(this, token);
        break;
      }
      case InsertionMode.IN_COLUMN_GROUP: {
        endTagInColumnGroup(this, token);
        break;
      }
      case InsertionMode.IN_TABLE_BODY: {
        endTagInTableBody(this, token);
        break;
      }
      case InsertionMode.IN_ROW: {
        endTagInRow(this, token);
        break;
      }
      case InsertionMode.IN_CELL: {
        endTagInCell(this, token);
        break;
      }
      case InsertionMode.IN_SELECT: {
        endTagInSelect(this, token);
        break;
      }
      case InsertionMode.IN_SELECT_IN_TABLE: {
        endTagInSelectInTable(this, token);
        break;
      }
      case InsertionMode.IN_TEMPLATE: {
        endTagInTemplate(this, token);
        break;
      }
      case InsertionMode.AFTER_BODY: {
        endTagAfterBody(this, token);
        break;
      }
      case InsertionMode.IN_FRAMESET: {
        endTagInFrameset(this, token);
        break;
      }
      case InsertionMode.AFTER_FRAMESET: {
        endTagAfterFrameset(this, token);
        break;
      }
      case InsertionMode.AFTER_AFTER_BODY: {
        tokenAfterAfterBody(this, token);
        break;
      }
    }
  }
  /** @internal */
  onEof(token) {
    switch (this.insertionMode) {
      case InsertionMode.INITIAL: {
        tokenInInitialMode(this, token);
        break;
      }
      case InsertionMode.BEFORE_HTML: {
        tokenBeforeHtml(this, token);
        break;
      }
      case InsertionMode.BEFORE_HEAD: {
        tokenBeforeHead(this, token);
        break;
      }
      case InsertionMode.IN_HEAD: {
        tokenInHead(this, token);
        break;
      }
      case InsertionMode.IN_HEAD_NO_SCRIPT: {
        tokenInHeadNoScript(this, token);
        break;
      }
      case InsertionMode.AFTER_HEAD: {
        tokenAfterHead(this, token);
        break;
      }
      case InsertionMode.IN_BODY:
      case InsertionMode.IN_TABLE:
      case InsertionMode.IN_CAPTION:
      case InsertionMode.IN_COLUMN_GROUP:
      case InsertionMode.IN_TABLE_BODY:
      case InsertionMode.IN_ROW:
      case InsertionMode.IN_CELL:
      case InsertionMode.IN_SELECT:
      case InsertionMode.IN_SELECT_IN_TABLE: {
        eofInBody(this, token);
        break;
      }
      case InsertionMode.TEXT: {
        eofInText(this, token);
        break;
      }
      case InsertionMode.IN_TABLE_TEXT: {
        tokenInTableText(this, token);
        break;
      }
      case InsertionMode.IN_TEMPLATE: {
        eofInTemplate(this, token);
        break;
      }
      case InsertionMode.AFTER_BODY:
      case InsertionMode.IN_FRAMESET:
      case InsertionMode.AFTER_FRAMESET:
      case InsertionMode.AFTER_AFTER_BODY:
      case InsertionMode.AFTER_AFTER_FRAMESET: {
        stopParsing(this, token);
        break;
      }
    }
  }
  /** @internal */
  onWhitespaceCharacter(token) {
    if (this.skipNextNewLine) {
      this.skipNextNewLine = false;
      if (token.chars.charCodeAt(0) === CODE_POINTS.LINE_FEED) {
        if (token.chars.length === 1) {
          return;
        }
        token.chars = token.chars.substr(1);
      }
    }
    if (this.tokenizer.inForeignNode) {
      this._insertCharacters(token);
      return;
    }
    switch (this.insertionMode) {
      case InsertionMode.IN_HEAD:
      case InsertionMode.IN_HEAD_NO_SCRIPT:
      case InsertionMode.AFTER_HEAD:
      case InsertionMode.TEXT:
      case InsertionMode.IN_COLUMN_GROUP:
      case InsertionMode.IN_SELECT:
      case InsertionMode.IN_SELECT_IN_TABLE:
      case InsertionMode.IN_FRAMESET:
      case InsertionMode.AFTER_FRAMESET: {
        this._insertCharacters(token);
        break;
      }
      case InsertionMode.IN_BODY:
      case InsertionMode.IN_CAPTION:
      case InsertionMode.IN_CELL:
      case InsertionMode.IN_TEMPLATE:
      case InsertionMode.AFTER_BODY:
      case InsertionMode.AFTER_AFTER_BODY:
      case InsertionMode.AFTER_AFTER_FRAMESET: {
        whitespaceCharacterInBody(this, token);
        break;
      }
      case InsertionMode.IN_TABLE:
      case InsertionMode.IN_TABLE_BODY:
      case InsertionMode.IN_ROW: {
        characterInTable(this, token);
        break;
      }
      case InsertionMode.IN_TABLE_TEXT: {
        whitespaceCharacterInTableText(this, token);
        break;
      }
    }
  }
};
function aaObtainFormattingElementEntry(p, token) {
  let formattingElementEntry = p.activeFormattingElements.getElementEntryInScopeWithTagName(token.tagName);
  if (formattingElementEntry) {
    if (!p.openElements.contains(formattingElementEntry.element)) {
      p.activeFormattingElements.removeEntry(formattingElementEntry);
      formattingElementEntry = null;
    } else if (!p.openElements.hasInScope(token.tagID)) {
      formattingElementEntry = null;
    }
  } else {
    genericEndTagInBody(p, token);
  }
  return formattingElementEntry;
}
function aaObtainFurthestBlock(p, formattingElementEntry) {
  let furthestBlock = null;
  let idx = p.openElements.stackTop;
  for (; idx >= 0; idx--) {
    const element = p.openElements.items[idx];
    if (element === formattingElementEntry.element) {
      break;
    }
    if (p._isSpecialElement(element, p.openElements.tagIDs[idx])) {
      furthestBlock = element;
    }
  }
  if (!furthestBlock) {
    p.openElements.shortenToLength(Math.max(idx, 0));
    p.activeFormattingElements.removeEntry(formattingElementEntry);
  }
  return furthestBlock;
}
function aaInnerLoop(p, furthestBlock, formattingElement) {
  let lastElement = furthestBlock;
  let nextElement = p.openElements.getCommonAncestor(furthestBlock);
  for (let i = 0, element = nextElement; element !== formattingElement; i++, element = nextElement) {
    nextElement = p.openElements.getCommonAncestor(element);
    const elementEntry = p.activeFormattingElements.getElementEntry(element);
    const counterOverflow = elementEntry && i >= AA_INNER_LOOP_ITER;
    const shouldRemoveFromOpenElements = !elementEntry || counterOverflow;
    if (shouldRemoveFromOpenElements) {
      if (counterOverflow) {
        p.activeFormattingElements.removeEntry(elementEntry);
      }
      p.openElements.remove(element);
    } else {
      element = aaRecreateElementFromEntry(p, elementEntry);
      if (lastElement === furthestBlock) {
        p.activeFormattingElements.bookmark = elementEntry;
      }
      p.treeAdapter.detachNode(lastElement);
      p.treeAdapter.appendChild(element, lastElement);
      lastElement = element;
    }
  }
  return lastElement;
}
function aaRecreateElementFromEntry(p, elementEntry) {
  const ns = p.treeAdapter.getNamespaceURI(elementEntry.element);
  const newElement = p.treeAdapter.createElement(elementEntry.token.tagName, ns, elementEntry.token.attrs);
  p.openElements.replace(elementEntry.element, newElement);
  elementEntry.element = newElement;
  return newElement;
}
function aaInsertLastNodeInCommonAncestor(p, commonAncestor, lastElement) {
  const tn = p.treeAdapter.getTagName(commonAncestor);
  const tid = getTagID(tn);
  if (p._isElementCausesFosterParenting(tid)) {
    p._fosterParentElement(lastElement);
  } else {
    const ns = p.treeAdapter.getNamespaceURI(commonAncestor);
    if (tid === TAG_ID.TEMPLATE && ns === NS.HTML) {
      commonAncestor = p.treeAdapter.getTemplateContent(commonAncestor);
    }
    p.treeAdapter.appendChild(commonAncestor, lastElement);
  }
}
function aaReplaceFormattingElement(p, furthestBlock, formattingElementEntry) {
  const ns = p.treeAdapter.getNamespaceURI(formattingElementEntry.element);
  const { token } = formattingElementEntry;
  const newElement = p.treeAdapter.createElement(token.tagName, ns, token.attrs);
  p._adoptNodes(furthestBlock, newElement);
  p.treeAdapter.appendChild(furthestBlock, newElement);
  p.activeFormattingElements.insertElementAfterBookmark(newElement, token);
  p.activeFormattingElements.removeEntry(formattingElementEntry);
  p.openElements.remove(formattingElementEntry.element);
  p.openElements.insertAfter(furthestBlock, newElement, token.tagID);
}
function callAdoptionAgency(p, token) {
  for (let i = 0; i < AA_OUTER_LOOP_ITER; i++) {
    const formattingElementEntry = aaObtainFormattingElementEntry(p, token);
    if (!formattingElementEntry) {
      break;
    }
    const furthestBlock = aaObtainFurthestBlock(p, formattingElementEntry);
    if (!furthestBlock) {
      break;
    }
    p.activeFormattingElements.bookmark = formattingElementEntry;
    const lastElement = aaInnerLoop(p, furthestBlock, formattingElementEntry.element);
    const commonAncestor = p.openElements.getCommonAncestor(formattingElementEntry.element);
    p.treeAdapter.detachNode(lastElement);
    if (commonAncestor)
      aaInsertLastNodeInCommonAncestor(p, commonAncestor, lastElement);
    aaReplaceFormattingElement(p, furthestBlock, formattingElementEntry);
  }
}
function appendComment(p, token) {
  p._appendCommentNode(token, p.openElements.currentTmplContentOrNode);
}
function appendCommentToRootHtmlElement(p, token) {
  p._appendCommentNode(token, p.openElements.items[0]);
}
function appendCommentToDocument(p, token) {
  p._appendCommentNode(token, p.document);
}
function stopParsing(p, token) {
  p.stopped = true;
  if (token.location) {
    const target = p.fragmentContext ? 0 : 2;
    for (let i = p.openElements.stackTop; i >= target; i--) {
      p._setEndLocation(p.openElements.items[i], token);
    }
    if (!p.fragmentContext && p.openElements.stackTop >= 0) {
      const htmlElement = p.openElements.items[0];
      const htmlLocation = p.treeAdapter.getNodeSourceCodeLocation(htmlElement);
      if (htmlLocation && !htmlLocation.endTag) {
        p._setEndLocation(htmlElement, token);
        if (p.openElements.stackTop >= 1) {
          const bodyElement = p.openElements.items[1];
          const bodyLocation = p.treeAdapter.getNodeSourceCodeLocation(bodyElement);
          if (bodyLocation && !bodyLocation.endTag) {
            p._setEndLocation(bodyElement, token);
          }
        }
      }
    }
  }
}
function doctypeInInitialMode(p, token) {
  p._setDocumentType(token);
  const mode = token.forceQuirks ? DOCUMENT_MODE.QUIRKS : getDocumentMode(token);
  if (!isConforming(token)) {
    p._err(token, ERR.nonConformingDoctype);
  }
  p.treeAdapter.setDocumentMode(p.document, mode);
  p.insertionMode = InsertionMode.BEFORE_HTML;
}
function tokenInInitialMode(p, token) {
  p._err(token, ERR.missingDoctype, true);
  p.treeAdapter.setDocumentMode(p.document, DOCUMENT_MODE.QUIRKS);
  p.insertionMode = InsertionMode.BEFORE_HTML;
  p._processToken(token);
}
function startTagBeforeHtml(p, token) {
  if (token.tagID === TAG_ID.HTML) {
    p._insertElement(token, NS.HTML);
    p.insertionMode = InsertionMode.BEFORE_HEAD;
  } else {
    tokenBeforeHtml(p, token);
  }
}
function endTagBeforeHtml(p, token) {
  const tn = token.tagID;
  if (tn === TAG_ID.HTML || tn === TAG_ID.HEAD || tn === TAG_ID.BODY || tn === TAG_ID.BR) {
    tokenBeforeHtml(p, token);
  }
}
function tokenBeforeHtml(p, token) {
  p._insertFakeRootElement();
  p.insertionMode = InsertionMode.BEFORE_HEAD;
  p._processToken(token);
}
function startTagBeforeHead(p, token) {
  switch (token.tagID) {
    case TAG_ID.HTML: {
      startTagInBody(p, token);
      break;
    }
    case TAG_ID.HEAD: {
      p._insertElement(token, NS.HTML);
      p.headElement = p.openElements.current;
      p.insertionMode = InsertionMode.IN_HEAD;
      break;
    }
    default: {
      tokenBeforeHead(p, token);
    }
  }
}
function endTagBeforeHead(p, token) {
  const tn = token.tagID;
  if (tn === TAG_ID.HEAD || tn === TAG_ID.BODY || tn === TAG_ID.HTML || tn === TAG_ID.BR) {
    tokenBeforeHead(p, token);
  } else {
    p._err(token, ERR.endTagWithoutMatchingOpenElement);
  }
}
function tokenBeforeHead(p, token) {
  p._insertFakeElement(TAG_NAMES.HEAD, TAG_ID.HEAD);
  p.headElement = p.openElements.current;
  p.insertionMode = InsertionMode.IN_HEAD;
  p._processToken(token);
}
function startTagInHead(p, token) {
  switch (token.tagID) {
    case TAG_ID.HTML: {
      startTagInBody(p, token);
      break;
    }
    case TAG_ID.BASE:
    case TAG_ID.BASEFONT:
    case TAG_ID.BGSOUND:
    case TAG_ID.LINK:
    case TAG_ID.META: {
      p._appendElement(token, NS.HTML);
      token.ackSelfClosing = true;
      break;
    }
    case TAG_ID.TITLE: {
      p._switchToTextParsing(token, TokenizerMode.RCDATA);
      break;
    }
    case TAG_ID.NOSCRIPT: {
      if (p.options.scriptingEnabled) {
        p._switchToTextParsing(token, TokenizerMode.RAWTEXT);
      } else {
        p._insertElement(token, NS.HTML);
        p.insertionMode = InsertionMode.IN_HEAD_NO_SCRIPT;
      }
      break;
    }
    case TAG_ID.NOFRAMES:
    case TAG_ID.STYLE: {
      p._switchToTextParsing(token, TokenizerMode.RAWTEXT);
      break;
    }
    case TAG_ID.SCRIPT: {
      p._switchToTextParsing(token, TokenizerMode.SCRIPT_DATA);
      break;
    }
    case TAG_ID.TEMPLATE: {
      p._insertTemplate(token);
      p.activeFormattingElements.insertMarker();
      p.framesetOk = false;
      p.insertionMode = InsertionMode.IN_TEMPLATE;
      p.tmplInsertionModeStack.unshift(InsertionMode.IN_TEMPLATE);
      break;
    }
    case TAG_ID.HEAD: {
      p._err(token, ERR.misplacedStartTagForHeadElement);
      break;
    }
    default: {
      tokenInHead(p, token);
    }
  }
}
function endTagInHead(p, token) {
  switch (token.tagID) {
    case TAG_ID.HEAD: {
      p.openElements.pop();
      p.insertionMode = InsertionMode.AFTER_HEAD;
      break;
    }
    case TAG_ID.BODY:
    case TAG_ID.BR:
    case TAG_ID.HTML: {
      tokenInHead(p, token);
      break;
    }
    case TAG_ID.TEMPLATE: {
      templateEndTagInHead(p, token);
      break;
    }
    default: {
      p._err(token, ERR.endTagWithoutMatchingOpenElement);
    }
  }
}
function templateEndTagInHead(p, token) {
  if (p.openElements.tmplCount > 0) {
    p.openElements.generateImpliedEndTagsThoroughly();
    if (p.openElements.currentTagId !== TAG_ID.TEMPLATE) {
      p._err(token, ERR.closingOfElementWithOpenChildElements);
    }
    p.openElements.popUntilTagNamePopped(TAG_ID.TEMPLATE);
    p.activeFormattingElements.clearToLastMarker();
    p.tmplInsertionModeStack.shift();
    p._resetInsertionMode();
  } else {
    p._err(token, ERR.endTagWithoutMatchingOpenElement);
  }
}
function tokenInHead(p, token) {
  p.openElements.pop();
  p.insertionMode = InsertionMode.AFTER_HEAD;
  p._processToken(token);
}
function startTagInHeadNoScript(p, token) {
  switch (token.tagID) {
    case TAG_ID.HTML: {
      startTagInBody(p, token);
      break;
    }
    case TAG_ID.BASEFONT:
    case TAG_ID.BGSOUND:
    case TAG_ID.HEAD:
    case TAG_ID.LINK:
    case TAG_ID.META:
    case TAG_ID.NOFRAMES:
    case TAG_ID.STYLE: {
      startTagInHead(p, token);
      break;
    }
    case TAG_ID.NOSCRIPT: {
      p._err(token, ERR.nestedNoscriptInHead);
      break;
    }
    default: {
      tokenInHeadNoScript(p, token);
    }
  }
}
function endTagInHeadNoScript(p, token) {
  switch (token.tagID) {
    case TAG_ID.NOSCRIPT: {
      p.openElements.pop();
      p.insertionMode = InsertionMode.IN_HEAD;
      break;
    }
    case TAG_ID.BR: {
      tokenInHeadNoScript(p, token);
      break;
    }
    default: {
      p._err(token, ERR.endTagWithoutMatchingOpenElement);
    }
  }
}
function tokenInHeadNoScript(p, token) {
  const errCode = token.type === TokenType.EOF ? ERR.openElementsLeftAfterEof : ERR.disallowedContentInNoscriptInHead;
  p._err(token, errCode);
  p.openElements.pop();
  p.insertionMode = InsertionMode.IN_HEAD;
  p._processToken(token);
}
function startTagAfterHead(p, token) {
  switch (token.tagID) {
    case TAG_ID.HTML: {
      startTagInBody(p, token);
      break;
    }
    case TAG_ID.BODY: {
      p._insertElement(token, NS.HTML);
      p.framesetOk = false;
      p.insertionMode = InsertionMode.IN_BODY;
      break;
    }
    case TAG_ID.FRAMESET: {
      p._insertElement(token, NS.HTML);
      p.insertionMode = InsertionMode.IN_FRAMESET;
      break;
    }
    case TAG_ID.BASE:
    case TAG_ID.BASEFONT:
    case TAG_ID.BGSOUND:
    case TAG_ID.LINK:
    case TAG_ID.META:
    case TAG_ID.NOFRAMES:
    case TAG_ID.SCRIPT:
    case TAG_ID.STYLE:
    case TAG_ID.TEMPLATE:
    case TAG_ID.TITLE: {
      p._err(token, ERR.abandonedHeadElementChild);
      p.openElements.push(p.headElement, TAG_ID.HEAD);
      startTagInHead(p, token);
      p.openElements.remove(p.headElement);
      break;
    }
    case TAG_ID.HEAD: {
      p._err(token, ERR.misplacedStartTagForHeadElement);
      break;
    }
    default: {
      tokenAfterHead(p, token);
    }
  }
}
function endTagAfterHead(p, token) {
  switch (token.tagID) {
    case TAG_ID.BODY:
    case TAG_ID.HTML:
    case TAG_ID.BR: {
      tokenAfterHead(p, token);
      break;
    }
    case TAG_ID.TEMPLATE: {
      templateEndTagInHead(p, token);
      break;
    }
    default: {
      p._err(token, ERR.endTagWithoutMatchingOpenElement);
    }
  }
}
function tokenAfterHead(p, token) {
  p._insertFakeElement(TAG_NAMES.BODY, TAG_ID.BODY);
  p.insertionMode = InsertionMode.IN_BODY;
  modeInBody(p, token);
}
function modeInBody(p, token) {
  switch (token.type) {
    case TokenType.CHARACTER: {
      characterInBody(p, token);
      break;
    }
    case TokenType.WHITESPACE_CHARACTER: {
      whitespaceCharacterInBody(p, token);
      break;
    }
    case TokenType.COMMENT: {
      appendComment(p, token);
      break;
    }
    case TokenType.START_TAG: {
      startTagInBody(p, token);
      break;
    }
    case TokenType.END_TAG: {
      endTagInBody(p, token);
      break;
    }
    case TokenType.EOF: {
      eofInBody(p, token);
      break;
    }
  }
}
function whitespaceCharacterInBody(p, token) {
  p._reconstructActiveFormattingElements();
  p._insertCharacters(token);
}
function characterInBody(p, token) {
  p._reconstructActiveFormattingElements();
  p._insertCharacters(token);
  p.framesetOk = false;
}
function htmlStartTagInBody(p, token) {
  if (p.openElements.tmplCount === 0) {
    p.treeAdapter.adoptAttributes(p.openElements.items[0], token.attrs);
  }
}
function bodyStartTagInBody(p, token) {
  const bodyElement = p.openElements.tryPeekProperlyNestedBodyElement();
  if (bodyElement && p.openElements.tmplCount === 0) {
    p.framesetOk = false;
    p.treeAdapter.adoptAttributes(bodyElement, token.attrs);
  }
}
function framesetStartTagInBody(p, token) {
  const bodyElement = p.openElements.tryPeekProperlyNestedBodyElement();
  if (p.framesetOk && bodyElement) {
    p.treeAdapter.detachNode(bodyElement);
    p.openElements.popAllUpToHtmlElement();
    p._insertElement(token, NS.HTML);
    p.insertionMode = InsertionMode.IN_FRAMESET;
  }
}
function addressStartTagInBody(p, token) {
  if (p.openElements.hasInButtonScope(TAG_ID.P)) {
    p._closePElement();
  }
  p._insertElement(token, NS.HTML);
}
function numberedHeaderStartTagInBody(p, token) {
  if (p.openElements.hasInButtonScope(TAG_ID.P)) {
    p._closePElement();
  }
  if (p.openElements.currentTagId !== void 0 && NUMBERED_HEADERS.has(p.openElements.currentTagId)) {
    p.openElements.pop();
  }
  p._insertElement(token, NS.HTML);
}
function preStartTagInBody(p, token) {
  if (p.openElements.hasInButtonScope(TAG_ID.P)) {
    p._closePElement();
  }
  p._insertElement(token, NS.HTML);
  p.skipNextNewLine = true;
  p.framesetOk = false;
}
function formStartTagInBody(p, token) {
  const inTemplate = p.openElements.tmplCount > 0;
  if (!p.formElement || inTemplate) {
    if (p.openElements.hasInButtonScope(TAG_ID.P)) {
      p._closePElement();
    }
    p._insertElement(token, NS.HTML);
    if (!inTemplate) {
      p.formElement = p.openElements.current;
    }
  }
}
function listItemStartTagInBody(p, token) {
  p.framesetOk = false;
  const tn = token.tagID;
  for (let i = p.openElements.stackTop; i >= 0; i--) {
    const elementId = p.openElements.tagIDs[i];
    if (tn === TAG_ID.LI && elementId === TAG_ID.LI || (tn === TAG_ID.DD || tn === TAG_ID.DT) && (elementId === TAG_ID.DD || elementId === TAG_ID.DT)) {
      p.openElements.generateImpliedEndTagsWithExclusion(elementId);
      p.openElements.popUntilTagNamePopped(elementId);
      break;
    }
    if (elementId !== TAG_ID.ADDRESS && elementId !== TAG_ID.DIV && elementId !== TAG_ID.P && p._isSpecialElement(p.openElements.items[i], elementId)) {
      break;
    }
  }
  if (p.openElements.hasInButtonScope(TAG_ID.P)) {
    p._closePElement();
  }
  p._insertElement(token, NS.HTML);
}
function plaintextStartTagInBody(p, token) {
  if (p.openElements.hasInButtonScope(TAG_ID.P)) {
    p._closePElement();
  }
  p._insertElement(token, NS.HTML);
  p.tokenizer.state = TokenizerMode.PLAINTEXT;
}
function buttonStartTagInBody(p, token) {
  if (p.openElements.hasInScope(TAG_ID.BUTTON)) {
    p.openElements.generateImpliedEndTags();
    p.openElements.popUntilTagNamePopped(TAG_ID.BUTTON);
  }
  p._reconstructActiveFormattingElements();
  p._insertElement(token, NS.HTML);
  p.framesetOk = false;
}
function aStartTagInBody(p, token) {
  const activeElementEntry = p.activeFormattingElements.getElementEntryInScopeWithTagName(TAG_NAMES.A);
  if (activeElementEntry) {
    callAdoptionAgency(p, token);
    p.openElements.remove(activeElementEntry.element);
    p.activeFormattingElements.removeEntry(activeElementEntry);
  }
  p._reconstructActiveFormattingElements();
  p._insertElement(token, NS.HTML);
  p.activeFormattingElements.pushElement(p.openElements.current, token);
}
function bStartTagInBody(p, token) {
  p._reconstructActiveFormattingElements();
  p._insertElement(token, NS.HTML);
  p.activeFormattingElements.pushElement(p.openElements.current, token);
}
function nobrStartTagInBody(p, token) {
  p._reconstructActiveFormattingElements();
  if (p.openElements.hasInScope(TAG_ID.NOBR)) {
    callAdoptionAgency(p, token);
    p._reconstructActiveFormattingElements();
  }
  p._insertElement(token, NS.HTML);
  p.activeFormattingElements.pushElement(p.openElements.current, token);
}
function appletStartTagInBody(p, token) {
  p._reconstructActiveFormattingElements();
  p._insertElement(token, NS.HTML);
  p.activeFormattingElements.insertMarker();
  p.framesetOk = false;
}
function tableStartTagInBody(p, token) {
  if (p.treeAdapter.getDocumentMode(p.document) !== DOCUMENT_MODE.QUIRKS && p.openElements.hasInButtonScope(TAG_ID.P)) {
    p._closePElement();
  }
  p._insertElement(token, NS.HTML);
  p.framesetOk = false;
  p.insertionMode = InsertionMode.IN_TABLE;
}
function areaStartTagInBody(p, token) {
  p._reconstructActiveFormattingElements();
  p._appendElement(token, NS.HTML);
  p.framesetOk = false;
  token.ackSelfClosing = true;
}
function isHiddenInput(token) {
  const inputType = getTokenAttr(token, ATTRS.TYPE);
  return inputType != null && inputType.toLowerCase() === HIDDEN_INPUT_TYPE;
}
function inputStartTagInBody(p, token) {
  p._reconstructActiveFormattingElements();
  p._appendElement(token, NS.HTML);
  if (!isHiddenInput(token)) {
    p.framesetOk = false;
  }
  token.ackSelfClosing = true;
}
function paramStartTagInBody(p, token) {
  p._appendElement(token, NS.HTML);
  token.ackSelfClosing = true;
}
function hrStartTagInBody(p, token) {
  if (p.openElements.hasInButtonScope(TAG_ID.P)) {
    p._closePElement();
  }
  p._appendElement(token, NS.HTML);
  p.framesetOk = false;
  token.ackSelfClosing = true;
}
function imageStartTagInBody(p, token) {
  token.tagName = TAG_NAMES.IMG;
  token.tagID = TAG_ID.IMG;
  areaStartTagInBody(p, token);
}
function textareaStartTagInBody(p, token) {
  p._insertElement(token, NS.HTML);
  p.skipNextNewLine = true;
  p.tokenizer.state = TokenizerMode.RCDATA;
  p.originalInsertionMode = p.insertionMode;
  p.framesetOk = false;
  p.insertionMode = InsertionMode.TEXT;
}
function xmpStartTagInBody(p, token) {
  if (p.openElements.hasInButtonScope(TAG_ID.P)) {
    p._closePElement();
  }
  p._reconstructActiveFormattingElements();
  p.framesetOk = false;
  p._switchToTextParsing(token, TokenizerMode.RAWTEXT);
}
function iframeStartTagInBody(p, token) {
  p.framesetOk = false;
  p._switchToTextParsing(token, TokenizerMode.RAWTEXT);
}
function rawTextStartTagInBody(p, token) {
  p._switchToTextParsing(token, TokenizerMode.RAWTEXT);
}
function selectStartTagInBody(p, token) {
  p._reconstructActiveFormattingElements();
  p._insertElement(token, NS.HTML);
  p.framesetOk = false;
  p.insertionMode = p.insertionMode === InsertionMode.IN_TABLE || p.insertionMode === InsertionMode.IN_CAPTION || p.insertionMode === InsertionMode.IN_TABLE_BODY || p.insertionMode === InsertionMode.IN_ROW || p.insertionMode === InsertionMode.IN_CELL ? InsertionMode.IN_SELECT_IN_TABLE : InsertionMode.IN_SELECT;
}
function optgroupStartTagInBody(p, token) {
  if (p.openElements.currentTagId === TAG_ID.OPTION) {
    p.openElements.pop();
  }
  p._reconstructActiveFormattingElements();
  p._insertElement(token, NS.HTML);
}
function rbStartTagInBody(p, token) {
  if (p.openElements.hasInScope(TAG_ID.RUBY)) {
    p.openElements.generateImpliedEndTags();
  }
  p._insertElement(token, NS.HTML);
}
function rtStartTagInBody(p, token) {
  if (p.openElements.hasInScope(TAG_ID.RUBY)) {
    p.openElements.generateImpliedEndTagsWithExclusion(TAG_ID.RTC);
  }
  p._insertElement(token, NS.HTML);
}
function mathStartTagInBody(p, token) {
  p._reconstructActiveFormattingElements();
  adjustTokenMathMLAttrs(token);
  adjustTokenXMLAttrs(token);
  if (token.selfClosing) {
    p._appendElement(token, NS.MATHML);
  } else {
    p._insertElement(token, NS.MATHML);
  }
  token.ackSelfClosing = true;
}
function svgStartTagInBody(p, token) {
  p._reconstructActiveFormattingElements();
  adjustTokenSVGAttrs(token);
  adjustTokenXMLAttrs(token);
  if (token.selfClosing) {
    p._appendElement(token, NS.SVG);
  } else {
    p._insertElement(token, NS.SVG);
  }
  token.ackSelfClosing = true;
}
function genericStartTagInBody(p, token) {
  p._reconstructActiveFormattingElements();
  p._insertElement(token, NS.HTML);
}
function startTagInBody(p, token) {
  switch (token.tagID) {
    case TAG_ID.I:
    case TAG_ID.S:
    case TAG_ID.B:
    case TAG_ID.U:
    case TAG_ID.EM:
    case TAG_ID.TT:
    case TAG_ID.BIG:
    case TAG_ID.CODE:
    case TAG_ID.FONT:
    case TAG_ID.SMALL:
    case TAG_ID.STRIKE:
    case TAG_ID.STRONG: {
      bStartTagInBody(p, token);
      break;
    }
    case TAG_ID.A: {
      aStartTagInBody(p, token);
      break;
    }
    case TAG_ID.H1:
    case TAG_ID.H2:
    case TAG_ID.H3:
    case TAG_ID.H4:
    case TAG_ID.H5:
    case TAG_ID.H6: {
      numberedHeaderStartTagInBody(p, token);
      break;
    }
    case TAG_ID.P:
    case TAG_ID.DL:
    case TAG_ID.OL:
    case TAG_ID.UL:
    case TAG_ID.DIV:
    case TAG_ID.DIR:
    case TAG_ID.NAV:
    case TAG_ID.MAIN:
    case TAG_ID.MENU:
    case TAG_ID.ASIDE:
    case TAG_ID.CENTER:
    case TAG_ID.FIGURE:
    case TAG_ID.FOOTER:
    case TAG_ID.HEADER:
    case TAG_ID.HGROUP:
    case TAG_ID.DIALOG:
    case TAG_ID.DETAILS:
    case TAG_ID.ADDRESS:
    case TAG_ID.ARTICLE:
    case TAG_ID.SEARCH:
    case TAG_ID.SECTION:
    case TAG_ID.SUMMARY:
    case TAG_ID.FIELDSET:
    case TAG_ID.BLOCKQUOTE:
    case TAG_ID.FIGCAPTION: {
      addressStartTagInBody(p, token);
      break;
    }
    case TAG_ID.LI:
    case TAG_ID.DD:
    case TAG_ID.DT: {
      listItemStartTagInBody(p, token);
      break;
    }
    case TAG_ID.BR:
    case TAG_ID.IMG:
    case TAG_ID.WBR:
    case TAG_ID.AREA:
    case TAG_ID.EMBED:
    case TAG_ID.KEYGEN: {
      areaStartTagInBody(p, token);
      break;
    }
    case TAG_ID.HR: {
      hrStartTagInBody(p, token);
      break;
    }
    case TAG_ID.RB:
    case TAG_ID.RTC: {
      rbStartTagInBody(p, token);
      break;
    }
    case TAG_ID.RT:
    case TAG_ID.RP: {
      rtStartTagInBody(p, token);
      break;
    }
    case TAG_ID.PRE:
    case TAG_ID.LISTING: {
      preStartTagInBody(p, token);
      break;
    }
    case TAG_ID.XMP: {
      xmpStartTagInBody(p, token);
      break;
    }
    case TAG_ID.SVG: {
      svgStartTagInBody(p, token);
      break;
    }
    case TAG_ID.HTML: {
      htmlStartTagInBody(p, token);
      break;
    }
    case TAG_ID.BASE:
    case TAG_ID.LINK:
    case TAG_ID.META:
    case TAG_ID.STYLE:
    case TAG_ID.TITLE:
    case TAG_ID.SCRIPT:
    case TAG_ID.BGSOUND:
    case TAG_ID.BASEFONT:
    case TAG_ID.TEMPLATE: {
      startTagInHead(p, token);
      break;
    }
    case TAG_ID.BODY: {
      bodyStartTagInBody(p, token);
      break;
    }
    case TAG_ID.FORM: {
      formStartTagInBody(p, token);
      break;
    }
    case TAG_ID.NOBR: {
      nobrStartTagInBody(p, token);
      break;
    }
    case TAG_ID.MATH: {
      mathStartTagInBody(p, token);
      break;
    }
    case TAG_ID.TABLE: {
      tableStartTagInBody(p, token);
      break;
    }
    case TAG_ID.INPUT: {
      inputStartTagInBody(p, token);
      break;
    }
    case TAG_ID.PARAM:
    case TAG_ID.TRACK:
    case TAG_ID.SOURCE: {
      paramStartTagInBody(p, token);
      break;
    }
    case TAG_ID.IMAGE: {
      imageStartTagInBody(p, token);
      break;
    }
    case TAG_ID.BUTTON: {
      buttonStartTagInBody(p, token);
      break;
    }
    case TAG_ID.APPLET:
    case TAG_ID.OBJECT:
    case TAG_ID.MARQUEE: {
      appletStartTagInBody(p, token);
      break;
    }
    case TAG_ID.IFRAME: {
      iframeStartTagInBody(p, token);
      break;
    }
    case TAG_ID.SELECT: {
      selectStartTagInBody(p, token);
      break;
    }
    case TAG_ID.OPTION:
    case TAG_ID.OPTGROUP: {
      optgroupStartTagInBody(p, token);
      break;
    }
    case TAG_ID.NOEMBED:
    case TAG_ID.NOFRAMES: {
      rawTextStartTagInBody(p, token);
      break;
    }
    case TAG_ID.FRAMESET: {
      framesetStartTagInBody(p, token);
      break;
    }
    case TAG_ID.TEXTAREA: {
      textareaStartTagInBody(p, token);
      break;
    }
    case TAG_ID.NOSCRIPT: {
      if (p.options.scriptingEnabled) {
        rawTextStartTagInBody(p, token);
      } else {
        genericStartTagInBody(p, token);
      }
      break;
    }
    case TAG_ID.PLAINTEXT: {
      plaintextStartTagInBody(p, token);
      break;
    }
    case TAG_ID.COL:
    case TAG_ID.TH:
    case TAG_ID.TD:
    case TAG_ID.TR:
    case TAG_ID.HEAD:
    case TAG_ID.FRAME:
    case TAG_ID.TBODY:
    case TAG_ID.TFOOT:
    case TAG_ID.THEAD:
    case TAG_ID.CAPTION:
    case TAG_ID.COLGROUP: {
      break;
    }
    default: {
      genericStartTagInBody(p, token);
    }
  }
}
function bodyEndTagInBody(p, token) {
  if (p.openElements.hasInScope(TAG_ID.BODY)) {
    p.insertionMode = InsertionMode.AFTER_BODY;
    if (p.options.sourceCodeLocationInfo) {
      const bodyElement = p.openElements.tryPeekProperlyNestedBodyElement();
      if (bodyElement) {
        p._setEndLocation(bodyElement, token);
      }
    }
  }
}
function htmlEndTagInBody(p, token) {
  if (p.openElements.hasInScope(TAG_ID.BODY)) {
    p.insertionMode = InsertionMode.AFTER_BODY;
    endTagAfterBody(p, token);
  }
}
function addressEndTagInBody(p, token) {
  const tn = token.tagID;
  if (p.openElements.hasInScope(tn)) {
    p.openElements.generateImpliedEndTags();
    p.openElements.popUntilTagNamePopped(tn);
  }
}
function formEndTagInBody(p) {
  const inTemplate = p.openElements.tmplCount > 0;
  const { formElement } = p;
  if (!inTemplate) {
    p.formElement = null;
  }
  if ((formElement || inTemplate) && p.openElements.hasInScope(TAG_ID.FORM)) {
    p.openElements.generateImpliedEndTags();
    if (inTemplate) {
      p.openElements.popUntilTagNamePopped(TAG_ID.FORM);
    } else if (formElement) {
      p.openElements.remove(formElement);
    }
  }
}
function pEndTagInBody(p) {
  if (!p.openElements.hasInButtonScope(TAG_ID.P)) {
    p._insertFakeElement(TAG_NAMES.P, TAG_ID.P);
  }
  p._closePElement();
}
function liEndTagInBody(p) {
  if (p.openElements.hasInListItemScope(TAG_ID.LI)) {
    p.openElements.generateImpliedEndTagsWithExclusion(TAG_ID.LI);
    p.openElements.popUntilTagNamePopped(TAG_ID.LI);
  }
}
function ddEndTagInBody(p, token) {
  const tn = token.tagID;
  if (p.openElements.hasInScope(tn)) {
    p.openElements.generateImpliedEndTagsWithExclusion(tn);
    p.openElements.popUntilTagNamePopped(tn);
  }
}
function numberedHeaderEndTagInBody(p) {
  if (p.openElements.hasNumberedHeaderInScope()) {
    p.openElements.generateImpliedEndTags();
    p.openElements.popUntilNumberedHeaderPopped();
  }
}
function appletEndTagInBody(p, token) {
  const tn = token.tagID;
  if (p.openElements.hasInScope(tn)) {
    p.openElements.generateImpliedEndTags();
    p.openElements.popUntilTagNamePopped(tn);
    p.activeFormattingElements.clearToLastMarker();
  }
}
function brEndTagInBody(p) {
  p._reconstructActiveFormattingElements();
  p._insertFakeElement(TAG_NAMES.BR, TAG_ID.BR);
  p.openElements.pop();
  p.framesetOk = false;
}
function genericEndTagInBody(p, token) {
  const tn = token.tagName;
  const tid = token.tagID;
  for (let i = p.openElements.stackTop; i > 0; i--) {
    const element = p.openElements.items[i];
    const elementId = p.openElements.tagIDs[i];
    if (tid === elementId && (tid !== TAG_ID.UNKNOWN || p.treeAdapter.getTagName(element) === tn)) {
      p.openElements.generateImpliedEndTagsWithExclusion(tid);
      if (p.openElements.stackTop >= i)
        p.openElements.shortenToLength(i);
      break;
    }
    if (p._isSpecialElement(element, elementId)) {
      break;
    }
  }
}
function endTagInBody(p, token) {
  switch (token.tagID) {
    case TAG_ID.A:
    case TAG_ID.B:
    case TAG_ID.I:
    case TAG_ID.S:
    case TAG_ID.U:
    case TAG_ID.EM:
    case TAG_ID.TT:
    case TAG_ID.BIG:
    case TAG_ID.CODE:
    case TAG_ID.FONT:
    case TAG_ID.NOBR:
    case TAG_ID.SMALL:
    case TAG_ID.STRIKE:
    case TAG_ID.STRONG: {
      callAdoptionAgency(p, token);
      break;
    }
    case TAG_ID.P: {
      pEndTagInBody(p);
      break;
    }
    case TAG_ID.DL:
    case TAG_ID.UL:
    case TAG_ID.OL:
    case TAG_ID.DIR:
    case TAG_ID.DIV:
    case TAG_ID.NAV:
    case TAG_ID.PRE:
    case TAG_ID.MAIN:
    case TAG_ID.MENU:
    case TAG_ID.ASIDE:
    case TAG_ID.BUTTON:
    case TAG_ID.CENTER:
    case TAG_ID.FIGURE:
    case TAG_ID.FOOTER:
    case TAG_ID.HEADER:
    case TAG_ID.HGROUP:
    case TAG_ID.DIALOG:
    case TAG_ID.ADDRESS:
    case TAG_ID.ARTICLE:
    case TAG_ID.DETAILS:
    case TAG_ID.SEARCH:
    case TAG_ID.SECTION:
    case TAG_ID.SUMMARY:
    case TAG_ID.LISTING:
    case TAG_ID.FIELDSET:
    case TAG_ID.BLOCKQUOTE:
    case TAG_ID.FIGCAPTION: {
      addressEndTagInBody(p, token);
      break;
    }
    case TAG_ID.LI: {
      liEndTagInBody(p);
      break;
    }
    case TAG_ID.DD:
    case TAG_ID.DT: {
      ddEndTagInBody(p, token);
      break;
    }
    case TAG_ID.H1:
    case TAG_ID.H2:
    case TAG_ID.H3:
    case TAG_ID.H4:
    case TAG_ID.H5:
    case TAG_ID.H6: {
      numberedHeaderEndTagInBody(p);
      break;
    }
    case TAG_ID.BR: {
      brEndTagInBody(p);
      break;
    }
    case TAG_ID.BODY: {
      bodyEndTagInBody(p, token);
      break;
    }
    case TAG_ID.HTML: {
      htmlEndTagInBody(p, token);
      break;
    }
    case TAG_ID.FORM: {
      formEndTagInBody(p);
      break;
    }
    case TAG_ID.APPLET:
    case TAG_ID.OBJECT:
    case TAG_ID.MARQUEE: {
      appletEndTagInBody(p, token);
      break;
    }
    case TAG_ID.TEMPLATE: {
      templateEndTagInHead(p, token);
      break;
    }
    default: {
      genericEndTagInBody(p, token);
    }
  }
}
function eofInBody(p, token) {
  if (p.tmplInsertionModeStack.length > 0) {
    eofInTemplate(p, token);
  } else {
    stopParsing(p, token);
  }
}
function endTagInText(p, token) {
  var _a2;
  if (token.tagID === TAG_ID.SCRIPT) {
    (_a2 = p.scriptHandler) === null || _a2 === void 0 ? void 0 : _a2.call(p, p.openElements.current);
  }
  p.openElements.pop();
  p.insertionMode = p.originalInsertionMode;
}
function eofInText(p, token) {
  p._err(token, ERR.eofInElementThatCanContainOnlyText);
  p.openElements.pop();
  p.insertionMode = p.originalInsertionMode;
  p.onEof(token);
}
function characterInTable(p, token) {
  if (p.openElements.currentTagId !== void 0 && TABLE_STRUCTURE_TAGS.has(p.openElements.currentTagId)) {
    p.pendingCharacterTokens.length = 0;
    p.hasNonWhitespacePendingCharacterToken = false;
    p.originalInsertionMode = p.insertionMode;
    p.insertionMode = InsertionMode.IN_TABLE_TEXT;
    switch (token.type) {
      case TokenType.CHARACTER: {
        characterInTableText(p, token);
        break;
      }
      case TokenType.WHITESPACE_CHARACTER: {
        whitespaceCharacterInTableText(p, token);
        break;
      }
    }
  } else {
    tokenInTable(p, token);
  }
}
function captionStartTagInTable(p, token) {
  p.openElements.clearBackToTableContext();
  p.activeFormattingElements.insertMarker();
  p._insertElement(token, NS.HTML);
  p.insertionMode = InsertionMode.IN_CAPTION;
}
function colgroupStartTagInTable(p, token) {
  p.openElements.clearBackToTableContext();
  p._insertElement(token, NS.HTML);
  p.insertionMode = InsertionMode.IN_COLUMN_GROUP;
}
function colStartTagInTable(p, token) {
  p.openElements.clearBackToTableContext();
  p._insertFakeElement(TAG_NAMES.COLGROUP, TAG_ID.COLGROUP);
  p.insertionMode = InsertionMode.IN_COLUMN_GROUP;
  startTagInColumnGroup(p, token);
}
function tbodyStartTagInTable(p, token) {
  p.openElements.clearBackToTableContext();
  p._insertElement(token, NS.HTML);
  p.insertionMode = InsertionMode.IN_TABLE_BODY;
}
function tdStartTagInTable(p, token) {
  p.openElements.clearBackToTableContext();
  p._insertFakeElement(TAG_NAMES.TBODY, TAG_ID.TBODY);
  p.insertionMode = InsertionMode.IN_TABLE_BODY;
  startTagInTableBody(p, token);
}
function tableStartTagInTable(p, token) {
  if (p.openElements.hasInTableScope(TAG_ID.TABLE)) {
    p.openElements.popUntilTagNamePopped(TAG_ID.TABLE);
    p._resetInsertionMode();
    p._processStartTag(token);
  }
}
function inputStartTagInTable(p, token) {
  if (isHiddenInput(token)) {
    p._appendElement(token, NS.HTML);
  } else {
    tokenInTable(p, token);
  }
  token.ackSelfClosing = true;
}
function formStartTagInTable(p, token) {
  if (!p.formElement && p.openElements.tmplCount === 0) {
    p._insertElement(token, NS.HTML);
    p.formElement = p.openElements.current;
    p.openElements.pop();
  }
}
function startTagInTable(p, token) {
  switch (token.tagID) {
    case TAG_ID.TD:
    case TAG_ID.TH:
    case TAG_ID.TR: {
      tdStartTagInTable(p, token);
      break;
    }
    case TAG_ID.STYLE:
    case TAG_ID.SCRIPT:
    case TAG_ID.TEMPLATE: {
      startTagInHead(p, token);
      break;
    }
    case TAG_ID.COL: {
      colStartTagInTable(p, token);
      break;
    }
    case TAG_ID.FORM: {
      formStartTagInTable(p, token);
      break;
    }
    case TAG_ID.TABLE: {
      tableStartTagInTable(p, token);
      break;
    }
    case TAG_ID.TBODY:
    case TAG_ID.TFOOT:
    case TAG_ID.THEAD: {
      tbodyStartTagInTable(p, token);
      break;
    }
    case TAG_ID.INPUT: {
      inputStartTagInTable(p, token);
      break;
    }
    case TAG_ID.CAPTION: {
      captionStartTagInTable(p, token);
      break;
    }
    case TAG_ID.COLGROUP: {
      colgroupStartTagInTable(p, token);
      break;
    }
    default: {
      tokenInTable(p, token);
    }
  }
}
function endTagInTable(p, token) {
  switch (token.tagID) {
    case TAG_ID.TABLE: {
      if (p.openElements.hasInTableScope(TAG_ID.TABLE)) {
        p.openElements.popUntilTagNamePopped(TAG_ID.TABLE);
        p._resetInsertionMode();
      }
      break;
    }
    case TAG_ID.TEMPLATE: {
      templateEndTagInHead(p, token);
      break;
    }
    case TAG_ID.BODY:
    case TAG_ID.CAPTION:
    case TAG_ID.COL:
    case TAG_ID.COLGROUP:
    case TAG_ID.HTML:
    case TAG_ID.TBODY:
    case TAG_ID.TD:
    case TAG_ID.TFOOT:
    case TAG_ID.TH:
    case TAG_ID.THEAD:
    case TAG_ID.TR: {
      break;
    }
    default: {
      tokenInTable(p, token);
    }
  }
}
function tokenInTable(p, token) {
  const savedFosterParentingState = p.fosterParentingEnabled;
  p.fosterParentingEnabled = true;
  modeInBody(p, token);
  p.fosterParentingEnabled = savedFosterParentingState;
}
function whitespaceCharacterInTableText(p, token) {
  p.pendingCharacterTokens.push(token);
}
function characterInTableText(p, token) {
  p.pendingCharacterTokens.push(token);
  p.hasNonWhitespacePendingCharacterToken = true;
}
function tokenInTableText(p, token) {
  let i = 0;
  if (p.hasNonWhitespacePendingCharacterToken) {
    for (; i < p.pendingCharacterTokens.length; i++) {
      tokenInTable(p, p.pendingCharacterTokens[i]);
    }
  } else {
    for (; i < p.pendingCharacterTokens.length; i++) {
      p._insertCharacters(p.pendingCharacterTokens[i]);
    }
  }
  p.insertionMode = p.originalInsertionMode;
  p._processToken(token);
}
const TABLE_VOID_ELEMENTS = /* @__PURE__ */ new Set([TAG_ID.CAPTION, TAG_ID.COL, TAG_ID.COLGROUP, TAG_ID.TBODY, TAG_ID.TD, TAG_ID.TFOOT, TAG_ID.TH, TAG_ID.THEAD, TAG_ID.TR]);
function startTagInCaption(p, token) {
  const tn = token.tagID;
  if (TABLE_VOID_ELEMENTS.has(tn)) {
    if (p.openElements.hasInTableScope(TAG_ID.CAPTION)) {
      p.openElements.generateImpliedEndTags();
      p.openElements.popUntilTagNamePopped(TAG_ID.CAPTION);
      p.activeFormattingElements.clearToLastMarker();
      p.insertionMode = InsertionMode.IN_TABLE;
      startTagInTable(p, token);
    }
  } else {
    startTagInBody(p, token);
  }
}
function endTagInCaption(p, token) {
  const tn = token.tagID;
  switch (tn) {
    case TAG_ID.CAPTION:
    case TAG_ID.TABLE: {
      if (p.openElements.hasInTableScope(TAG_ID.CAPTION)) {
        p.openElements.generateImpliedEndTags();
        p.openElements.popUntilTagNamePopped(TAG_ID.CAPTION);
        p.activeFormattingElements.clearToLastMarker();
        p.insertionMode = InsertionMode.IN_TABLE;
        if (tn === TAG_ID.TABLE) {
          endTagInTable(p, token);
        }
      }
      break;
    }
    case TAG_ID.BODY:
    case TAG_ID.COL:
    case TAG_ID.COLGROUP:
    case TAG_ID.HTML:
    case TAG_ID.TBODY:
    case TAG_ID.TD:
    case TAG_ID.TFOOT:
    case TAG_ID.TH:
    case TAG_ID.THEAD:
    case TAG_ID.TR: {
      break;
    }
    default: {
      endTagInBody(p, token);
    }
  }
}
function startTagInColumnGroup(p, token) {
  switch (token.tagID) {
    case TAG_ID.HTML: {
      startTagInBody(p, token);
      break;
    }
    case TAG_ID.COL: {
      p._appendElement(token, NS.HTML);
      token.ackSelfClosing = true;
      break;
    }
    case TAG_ID.TEMPLATE: {
      startTagInHead(p, token);
      break;
    }
    default: {
      tokenInColumnGroup(p, token);
    }
  }
}
function endTagInColumnGroup(p, token) {
  switch (token.tagID) {
    case TAG_ID.COLGROUP: {
      if (p.openElements.currentTagId === TAG_ID.COLGROUP) {
        p.openElements.pop();
        p.insertionMode = InsertionMode.IN_TABLE;
      }
      break;
    }
    case TAG_ID.TEMPLATE: {
      templateEndTagInHead(p, token);
      break;
    }
    case TAG_ID.COL: {
      break;
    }
    default: {
      tokenInColumnGroup(p, token);
    }
  }
}
function tokenInColumnGroup(p, token) {
  if (p.openElements.currentTagId === TAG_ID.COLGROUP) {
    p.openElements.pop();
    p.insertionMode = InsertionMode.IN_TABLE;
    p._processToken(token);
  }
}
function startTagInTableBody(p, token) {
  switch (token.tagID) {
    case TAG_ID.TR: {
      p.openElements.clearBackToTableBodyContext();
      p._insertElement(token, NS.HTML);
      p.insertionMode = InsertionMode.IN_ROW;
      break;
    }
    case TAG_ID.TH:
    case TAG_ID.TD: {
      p.openElements.clearBackToTableBodyContext();
      p._insertFakeElement(TAG_NAMES.TR, TAG_ID.TR);
      p.insertionMode = InsertionMode.IN_ROW;
      startTagInRow(p, token);
      break;
    }
    case TAG_ID.CAPTION:
    case TAG_ID.COL:
    case TAG_ID.COLGROUP:
    case TAG_ID.TBODY:
    case TAG_ID.TFOOT:
    case TAG_ID.THEAD: {
      if (p.openElements.hasTableBodyContextInTableScope()) {
        p.openElements.clearBackToTableBodyContext();
        p.openElements.pop();
        p.insertionMode = InsertionMode.IN_TABLE;
        startTagInTable(p, token);
      }
      break;
    }
    default: {
      startTagInTable(p, token);
    }
  }
}
function endTagInTableBody(p, token) {
  const tn = token.tagID;
  switch (token.tagID) {
    case TAG_ID.TBODY:
    case TAG_ID.TFOOT:
    case TAG_ID.THEAD: {
      if (p.openElements.hasInTableScope(tn)) {
        p.openElements.clearBackToTableBodyContext();
        p.openElements.pop();
        p.insertionMode = InsertionMode.IN_TABLE;
      }
      break;
    }
    case TAG_ID.TABLE: {
      if (p.openElements.hasTableBodyContextInTableScope()) {
        p.openElements.clearBackToTableBodyContext();
        p.openElements.pop();
        p.insertionMode = InsertionMode.IN_TABLE;
        endTagInTable(p, token);
      }
      break;
    }
    case TAG_ID.BODY:
    case TAG_ID.CAPTION:
    case TAG_ID.COL:
    case TAG_ID.COLGROUP:
    case TAG_ID.HTML:
    case TAG_ID.TD:
    case TAG_ID.TH:
    case TAG_ID.TR: {
      break;
    }
    default: {
      endTagInTable(p, token);
    }
  }
}
function startTagInRow(p, token) {
  switch (token.tagID) {
    case TAG_ID.TH:
    case TAG_ID.TD: {
      p.openElements.clearBackToTableRowContext();
      p._insertElement(token, NS.HTML);
      p.insertionMode = InsertionMode.IN_CELL;
      p.activeFormattingElements.insertMarker();
      break;
    }
    case TAG_ID.CAPTION:
    case TAG_ID.COL:
    case TAG_ID.COLGROUP:
    case TAG_ID.TBODY:
    case TAG_ID.TFOOT:
    case TAG_ID.THEAD:
    case TAG_ID.TR: {
      if (p.openElements.hasInTableScope(TAG_ID.TR)) {
        p.openElements.clearBackToTableRowContext();
        p.openElements.pop();
        p.insertionMode = InsertionMode.IN_TABLE_BODY;
        startTagInTableBody(p, token);
      }
      break;
    }
    default: {
      startTagInTable(p, token);
    }
  }
}
function endTagInRow(p, token) {
  switch (token.tagID) {
    case TAG_ID.TR: {
      if (p.openElements.hasInTableScope(TAG_ID.TR)) {
        p.openElements.clearBackToTableRowContext();
        p.openElements.pop();
        p.insertionMode = InsertionMode.IN_TABLE_BODY;
      }
      break;
    }
    case TAG_ID.TABLE: {
      if (p.openElements.hasInTableScope(TAG_ID.TR)) {
        p.openElements.clearBackToTableRowContext();
        p.openElements.pop();
        p.insertionMode = InsertionMode.IN_TABLE_BODY;
        endTagInTableBody(p, token);
      }
      break;
    }
    case TAG_ID.TBODY:
    case TAG_ID.TFOOT:
    case TAG_ID.THEAD: {
      if (p.openElements.hasInTableScope(token.tagID) || p.openElements.hasInTableScope(TAG_ID.TR)) {
        p.openElements.clearBackToTableRowContext();
        p.openElements.pop();
        p.insertionMode = InsertionMode.IN_TABLE_BODY;
        endTagInTableBody(p, token);
      }
      break;
    }
    case TAG_ID.BODY:
    case TAG_ID.CAPTION:
    case TAG_ID.COL:
    case TAG_ID.COLGROUP:
    case TAG_ID.HTML:
    case TAG_ID.TD:
    case TAG_ID.TH: {
      break;
    }
    default: {
      endTagInTable(p, token);
    }
  }
}
function startTagInCell(p, token) {
  const tn = token.tagID;
  if (TABLE_VOID_ELEMENTS.has(tn)) {
    if (p.openElements.hasInTableScope(TAG_ID.TD) || p.openElements.hasInTableScope(TAG_ID.TH)) {
      p._closeTableCell();
      startTagInRow(p, token);
    }
  } else {
    startTagInBody(p, token);
  }
}
function endTagInCell(p, token) {
  const tn = token.tagID;
  switch (tn) {
    case TAG_ID.TD:
    case TAG_ID.TH: {
      if (p.openElements.hasInTableScope(tn)) {
        p.openElements.generateImpliedEndTags();
        p.openElements.popUntilTagNamePopped(tn);
        p.activeFormattingElements.clearToLastMarker();
        p.insertionMode = InsertionMode.IN_ROW;
      }
      break;
    }
    case TAG_ID.TABLE:
    case TAG_ID.TBODY:
    case TAG_ID.TFOOT:
    case TAG_ID.THEAD:
    case TAG_ID.TR: {
      if (p.openElements.hasInTableScope(tn)) {
        p._closeTableCell();
        endTagInRow(p, token);
      }
      break;
    }
    case TAG_ID.BODY:
    case TAG_ID.CAPTION:
    case TAG_ID.COL:
    case TAG_ID.COLGROUP:
    case TAG_ID.HTML: {
      break;
    }
    default: {
      endTagInBody(p, token);
    }
  }
}
function startTagInSelect(p, token) {
  switch (token.tagID) {
    case TAG_ID.HTML: {
      startTagInBody(p, token);
      break;
    }
    case TAG_ID.OPTION: {
      if (p.openElements.currentTagId === TAG_ID.OPTION) {
        p.openElements.pop();
      }
      p._insertElement(token, NS.HTML);
      break;
    }
    case TAG_ID.OPTGROUP: {
      if (p.openElements.currentTagId === TAG_ID.OPTION) {
        p.openElements.pop();
      }
      if (p.openElements.currentTagId === TAG_ID.OPTGROUP) {
        p.openElements.pop();
      }
      p._insertElement(token, NS.HTML);
      break;
    }
    case TAG_ID.HR: {
      if (p.openElements.currentTagId === TAG_ID.OPTION) {
        p.openElements.pop();
      }
      if (p.openElements.currentTagId === TAG_ID.OPTGROUP) {
        p.openElements.pop();
      }
      p._appendElement(token, NS.HTML);
      token.ackSelfClosing = true;
      break;
    }
    case TAG_ID.INPUT:
    case TAG_ID.KEYGEN:
    case TAG_ID.TEXTAREA:
    case TAG_ID.SELECT: {
      if (p.openElements.hasInSelectScope(TAG_ID.SELECT)) {
        p.openElements.popUntilTagNamePopped(TAG_ID.SELECT);
        p._resetInsertionMode();
        if (token.tagID !== TAG_ID.SELECT) {
          p._processStartTag(token);
        }
      }
      break;
    }
    case TAG_ID.SCRIPT:
    case TAG_ID.TEMPLATE: {
      startTagInHead(p, token);
      break;
    }
  }
}
function endTagInSelect(p, token) {
  switch (token.tagID) {
    case TAG_ID.OPTGROUP: {
      if (p.openElements.stackTop > 0 && p.openElements.currentTagId === TAG_ID.OPTION && p.openElements.tagIDs[p.openElements.stackTop - 1] === TAG_ID.OPTGROUP) {
        p.openElements.pop();
      }
      if (p.openElements.currentTagId === TAG_ID.OPTGROUP) {
        p.openElements.pop();
      }
      break;
    }
    case TAG_ID.OPTION: {
      if (p.openElements.currentTagId === TAG_ID.OPTION) {
        p.openElements.pop();
      }
      break;
    }
    case TAG_ID.SELECT: {
      if (p.openElements.hasInSelectScope(TAG_ID.SELECT)) {
        p.openElements.popUntilTagNamePopped(TAG_ID.SELECT);
        p._resetInsertionMode();
      }
      break;
    }
    case TAG_ID.TEMPLATE: {
      templateEndTagInHead(p, token);
      break;
    }
  }
}
function startTagInSelectInTable(p, token) {
  const tn = token.tagID;
  if (tn === TAG_ID.CAPTION || tn === TAG_ID.TABLE || tn === TAG_ID.TBODY || tn === TAG_ID.TFOOT || tn === TAG_ID.THEAD || tn === TAG_ID.TR || tn === TAG_ID.TD || tn === TAG_ID.TH) {
    p.openElements.popUntilTagNamePopped(TAG_ID.SELECT);
    p._resetInsertionMode();
    p._processStartTag(token);
  } else {
    startTagInSelect(p, token);
  }
}
function endTagInSelectInTable(p, token) {
  const tn = token.tagID;
  if (tn === TAG_ID.CAPTION || tn === TAG_ID.TABLE || tn === TAG_ID.TBODY || tn === TAG_ID.TFOOT || tn === TAG_ID.THEAD || tn === TAG_ID.TR || tn === TAG_ID.TD || tn === TAG_ID.TH) {
    if (p.openElements.hasInTableScope(tn)) {
      p.openElements.popUntilTagNamePopped(TAG_ID.SELECT);
      p._resetInsertionMode();
      p.onEndTag(token);
    }
  } else {
    endTagInSelect(p, token);
  }
}
function startTagInTemplate(p, token) {
  switch (token.tagID) {
    // First, handle tags that can start without a mode change
    case TAG_ID.BASE:
    case TAG_ID.BASEFONT:
    case TAG_ID.BGSOUND:
    case TAG_ID.LINK:
    case TAG_ID.META:
    case TAG_ID.NOFRAMES:
    case TAG_ID.SCRIPT:
    case TAG_ID.STYLE:
    case TAG_ID.TEMPLATE:
    case TAG_ID.TITLE: {
      startTagInHead(p, token);
      break;
    }
    // Re-process the token in the appropriate mode
    case TAG_ID.CAPTION:
    case TAG_ID.COLGROUP:
    case TAG_ID.TBODY:
    case TAG_ID.TFOOT:
    case TAG_ID.THEAD: {
      p.tmplInsertionModeStack[0] = InsertionMode.IN_TABLE;
      p.insertionMode = InsertionMode.IN_TABLE;
      startTagInTable(p, token);
      break;
    }
    case TAG_ID.COL: {
      p.tmplInsertionModeStack[0] = InsertionMode.IN_COLUMN_GROUP;
      p.insertionMode = InsertionMode.IN_COLUMN_GROUP;
      startTagInColumnGroup(p, token);
      break;
    }
    case TAG_ID.TR: {
      p.tmplInsertionModeStack[0] = InsertionMode.IN_TABLE_BODY;
      p.insertionMode = InsertionMode.IN_TABLE_BODY;
      startTagInTableBody(p, token);
      break;
    }
    case TAG_ID.TD:
    case TAG_ID.TH: {
      p.tmplInsertionModeStack[0] = InsertionMode.IN_ROW;
      p.insertionMode = InsertionMode.IN_ROW;
      startTagInRow(p, token);
      break;
    }
    default: {
      p.tmplInsertionModeStack[0] = InsertionMode.IN_BODY;
      p.insertionMode = InsertionMode.IN_BODY;
      startTagInBody(p, token);
    }
  }
}
function endTagInTemplate(p, token) {
  if (token.tagID === TAG_ID.TEMPLATE) {
    templateEndTagInHead(p, token);
  }
}
function eofInTemplate(p, token) {
  if (p.openElements.tmplCount > 0) {
    p.openElements.popUntilTagNamePopped(TAG_ID.TEMPLATE);
    p.activeFormattingElements.clearToLastMarker();
    p.tmplInsertionModeStack.shift();
    p._resetInsertionMode();
    p.onEof(token);
  } else {
    stopParsing(p, token);
  }
}
function startTagAfterBody(p, token) {
  if (token.tagID === TAG_ID.HTML) {
    startTagInBody(p, token);
  } else {
    tokenAfterBody(p, token);
  }
}
function endTagAfterBody(p, token) {
  var _a2;
  if (token.tagID === TAG_ID.HTML) {
    if (!p.fragmentContext) {
      p.insertionMode = InsertionMode.AFTER_AFTER_BODY;
    }
    if (p.options.sourceCodeLocationInfo && p.openElements.tagIDs[0] === TAG_ID.HTML) {
      p._setEndLocation(p.openElements.items[0], token);
      const bodyElement = p.openElements.items[1];
      if (bodyElement && !((_a2 = p.treeAdapter.getNodeSourceCodeLocation(bodyElement)) === null || _a2 === void 0 ? void 0 : _a2.endTag)) {
        p._setEndLocation(bodyElement, token);
      }
    }
  } else {
    tokenAfterBody(p, token);
  }
}
function tokenAfterBody(p, token) {
  p.insertionMode = InsertionMode.IN_BODY;
  modeInBody(p, token);
}
function startTagInFrameset(p, token) {
  switch (token.tagID) {
    case TAG_ID.HTML: {
      startTagInBody(p, token);
      break;
    }
    case TAG_ID.FRAMESET: {
      p._insertElement(token, NS.HTML);
      break;
    }
    case TAG_ID.FRAME: {
      p._appendElement(token, NS.HTML);
      token.ackSelfClosing = true;
      break;
    }
    case TAG_ID.NOFRAMES: {
      startTagInHead(p, token);
      break;
    }
  }
}
function endTagInFrameset(p, token) {
  if (token.tagID === TAG_ID.FRAMESET && !p.openElements.isRootHtmlElementCurrent()) {
    p.openElements.pop();
    if (!p.fragmentContext && p.openElements.currentTagId !== TAG_ID.FRAMESET) {
      p.insertionMode = InsertionMode.AFTER_FRAMESET;
    }
  }
}
function startTagAfterFrameset(p, token) {
  switch (token.tagID) {
    case TAG_ID.HTML: {
      startTagInBody(p, token);
      break;
    }
    case TAG_ID.NOFRAMES: {
      startTagInHead(p, token);
      break;
    }
  }
}
function endTagAfterFrameset(p, token) {
  if (token.tagID === TAG_ID.HTML) {
    p.insertionMode = InsertionMode.AFTER_AFTER_FRAMESET;
  }
}
function startTagAfterAfterBody(p, token) {
  if (token.tagID === TAG_ID.HTML) {
    startTagInBody(p, token);
  } else {
    tokenAfterAfterBody(p, token);
  }
}
function tokenAfterAfterBody(p, token) {
  p.insertionMode = InsertionMode.IN_BODY;
  modeInBody(p, token);
}
function startTagAfterAfterFrameset(p, token) {
  switch (token.tagID) {
    case TAG_ID.HTML: {
      startTagInBody(p, token);
      break;
    }
    case TAG_ID.NOFRAMES: {
      startTagInHead(p, token);
      break;
    }
  }
}
function nullCharacterInForeignContent(p, token) {
  token.chars = REPLACEMENT_CHARACTER;
  p._insertCharacters(token);
}
function characterInForeignContent(p, token) {
  p._insertCharacters(token);
  p.framesetOk = false;
}
function popUntilHtmlOrIntegrationPoint(p) {
  while (p.treeAdapter.getNamespaceURI(p.openElements.current) !== NS.HTML && p.openElements.currentTagId !== void 0 && !p._isIntegrationPoint(p.openElements.currentTagId, p.openElements.current)) {
    p.openElements.pop();
  }
}
function startTagInForeignContent(p, token) {
  if (causesExit(token)) {
    popUntilHtmlOrIntegrationPoint(p);
    p._startTagOutsideForeignContent(token);
  } else {
    const current = p._getAdjustedCurrentElement();
    const currentNs = p.treeAdapter.getNamespaceURI(current);
    if (currentNs === NS.MATHML) {
      adjustTokenMathMLAttrs(token);
    } else if (currentNs === NS.SVG) {
      adjustTokenSVGTagName(token);
      adjustTokenSVGAttrs(token);
    }
    adjustTokenXMLAttrs(token);
    if (token.selfClosing) {
      p._appendElement(token, currentNs);
    } else {
      p._insertElement(token, currentNs);
    }
    token.ackSelfClosing = true;
  }
}
function endTagInForeignContent(p, token) {
  if (token.tagID === TAG_ID.P || token.tagID === TAG_ID.BR) {
    popUntilHtmlOrIntegrationPoint(p);
    p._endTagOutsideForeignContent(token);
    return;
  }
  for (let i = p.openElements.stackTop; i > 0; i--) {
    const element = p.openElements.items[i];
    if (p.treeAdapter.getNamespaceURI(element) === NS.HTML) {
      p._endTagOutsideForeignContent(token);
      break;
    }
    const tagName = p.treeAdapter.getTagName(element);
    if (tagName.toLowerCase() === token.tagName) {
      token.tagName = tagName;
      p.openElements.shortenToLength(i);
      break;
    }
  }
}
function getEscaper(regex, map2) {
  return function escape(data2) {
    let match;
    let lastIndex = 0;
    let result = "";
    while (match = regex.exec(data2)) {
      if (lastIndex !== match.index) {
        result += data2.substring(lastIndex, match.index);
      }
      result += map2.get(match[0].charCodeAt(0));
      lastIndex = match.index + 1;
    }
    return result + data2.substring(lastIndex);
  };
}
const escapeAttribute = /* @__PURE__ */ getEscaper(/["&\u00A0]/g, /* @__PURE__ */ new Map([
  [34, "&quot;"],
  [38, "&amp;"],
  [160, "&nbsp;"]
]));
const escapeText = /* @__PURE__ */ getEscaper(/[&<>\u00A0]/g, /* @__PURE__ */ new Map([
  [38, "&amp;"],
  [60, "&lt;"],
  [62, "&gt;"],
  [160, "&nbsp;"]
]));
const VOID_ELEMENTS = /* @__PURE__ */ new Set([
  TAG_NAMES.AREA,
  TAG_NAMES.BASE,
  TAG_NAMES.BASEFONT,
  TAG_NAMES.BGSOUND,
  TAG_NAMES.BR,
  TAG_NAMES.COL,
  TAG_NAMES.EMBED,
  TAG_NAMES.FRAME,
  TAG_NAMES.HR,
  TAG_NAMES.IMG,
  TAG_NAMES.INPUT,
  TAG_NAMES.KEYGEN,
  TAG_NAMES.LINK,
  TAG_NAMES.META,
  TAG_NAMES.PARAM,
  TAG_NAMES.SOURCE,
  TAG_NAMES.TRACK,
  TAG_NAMES.WBR
]);
function isVoidElement(node, options2) {
  return options2.treeAdapter.isElementNode(node) && options2.treeAdapter.getNamespaceURI(node) === NS.HTML && VOID_ELEMENTS.has(options2.treeAdapter.getTagName(node));
}
const defaultOpts = { treeAdapter: defaultTreeAdapter, scriptingEnabled: true };
function serializeOuter(node, options2) {
  const opts = { ...defaultOpts, ...options2 };
  return serializeNode(node, opts);
}
function serializeChildNodes(parentNode, options2) {
  let html2 = "";
  const container = options2.treeAdapter.isElementNode(parentNode) && options2.treeAdapter.getTagName(parentNode) === TAG_NAMES.TEMPLATE && options2.treeAdapter.getNamespaceURI(parentNode) === NS.HTML ? options2.treeAdapter.getTemplateContent(parentNode) : parentNode;
  const childNodes = options2.treeAdapter.getChildNodes(container);
  if (childNodes) {
    for (const currentNode of childNodes) {
      html2 += serializeNode(currentNode, options2);
    }
  }
  return html2;
}
function serializeNode(node, options2) {
  if (options2.treeAdapter.isElementNode(node)) {
    return serializeElement(node, options2);
  }
  if (options2.treeAdapter.isTextNode(node)) {
    return serializeTextNode(node, options2);
  }
  if (options2.treeAdapter.isCommentNode(node)) {
    return serializeCommentNode(node, options2);
  }
  if (options2.treeAdapter.isDocumentTypeNode(node)) {
    return serializeDocumentTypeNode(node, options2);
  }
  return "";
}
function serializeElement(node, options2) {
  const tn = options2.treeAdapter.getTagName(node);
  return `<${tn}${serializeAttributes(node, options2)}>${isVoidElement(node, options2) ? "" : `${serializeChildNodes(node, options2)}</${tn}>`}`;
}
function serializeAttributes(node, { treeAdapter }) {
  let html2 = "";
  for (const attr2 of treeAdapter.getAttrList(node)) {
    html2 += " ";
    if (attr2.namespace) {
      switch (attr2.namespace) {
        case NS.XML: {
          html2 += `xml:${attr2.name}`;
          break;
        }
        case NS.XMLNS: {
          if (attr2.name !== "xmlns") {
            html2 += "xmlns:";
          }
          html2 += attr2.name;
          break;
        }
        case NS.XLINK: {
          html2 += `xlink:${attr2.name}`;
          break;
        }
        default: {
          html2 += `${attr2.prefix}:${attr2.name}`;
        }
      }
    } else {
      html2 += attr2.name;
    }
    html2 += `="${escapeAttribute(attr2.value)}"`;
  }
  return html2;
}
function serializeTextNode(node, options2) {
  const { treeAdapter } = options2;
  const content = treeAdapter.getTextNodeContent(node);
  const parent2 = treeAdapter.getParentNode(node);
  const parentTn = parent2 && treeAdapter.isElementNode(parent2) && treeAdapter.getTagName(parent2);
  return parentTn && treeAdapter.getNamespaceURI(parent2) === NS.HTML && hasUnescapedText(parentTn, options2.scriptingEnabled) ? content : escapeText(content);
}
function serializeCommentNode(node, { treeAdapter }) {
  return `<!--${treeAdapter.getCommentNodeContent(node)}-->`;
}
function serializeDocumentTypeNode(node, { treeAdapter }) {
  return `<!DOCTYPE ${treeAdapter.getDocumentTypeNodeName(node)}>`;
}
function parse$1(html2, options2) {
  return Parser$1.parse(html2, options2);
}
function parseFragment(fragmentContext, html2, options2) {
  if (typeof fragmentContext === "string") {
    options2 = html2;
    html2 = fragmentContext;
    fragmentContext = null;
  }
  const parser = Parser$1.getFragmentParser(fragmentContext, options2);
  parser.tokenizer.write(html2, true);
  return parser.getFragment();
}
class Node2 {
  constructor() {
    this.parent = null;
    this.prev = null;
    this.next = null;
    this.startIndex = null;
    this.endIndex = null;
  }
  // Read-write aliases for properties
  /**
   * Same as {@link parent}.
   * [DOM spec](https://dom.spec.whatwg.org)-compatible alias.
   */
  get parentNode() {
    return this.parent;
  }
  set parentNode(parent2) {
    this.parent = parent2;
  }
  /**
   * Same as {@link prev}.
   * [DOM spec](https://dom.spec.whatwg.org)-compatible alias.
   */
  get previousSibling() {
    return this.prev;
  }
  set previousSibling(prev2) {
    this.prev = prev2;
  }
  /**
   * Same as {@link next}.
   * [DOM spec](https://dom.spec.whatwg.org)-compatible alias.
   */
  get nextSibling() {
    return this.next;
  }
  set nextSibling(next2) {
    this.next = next2;
  }
  /**
   * Clone this node, and optionally its children.
   *
   * @param recursive Clone child nodes as well.
   * @returns A clone of the node.
   */
  cloneNode(recursive = false) {
    return cloneNode(this, recursive);
  }
}
class DataNode2 extends Node2 {
  /**
   * @param data The content of the data node
   */
  constructor(data2) {
    super();
    this.data = data2;
  }
  /**
   * Same as {@link data}.
   * [DOM spec](https://dom.spec.whatwg.org)-compatible alias.
   */
  get nodeValue() {
    return this.data;
  }
  set nodeValue(data2) {
    this.data = data2;
  }
}
class Text2 extends DataNode2 {
  constructor() {
    super(...arguments);
    this.type = ElementType.Text;
  }
  get nodeType() {
    return 3;
  }
}
class Comment2 extends DataNode2 {
  constructor() {
    super(...arguments);
    this.type = ElementType.Comment;
  }
  get nodeType() {
    return 8;
  }
}
class ProcessingInstruction2 extends DataNode2 {
  constructor(name, data2) {
    super(data2);
    this.name = name;
    this.type = ElementType.Directive;
  }
  get nodeType() {
    return 1;
  }
}
class NodeWithChildren2 extends Node2 {
  /**
   * @param children Children of the node. Only certain node types can have children.
   */
  constructor(children2) {
    super();
    this.children = children2;
  }
  // Aliases
  /** First child of the node. */
  get firstChild() {
    var _a2;
    return (_a2 = this.children[0]) !== null && _a2 !== void 0 ? _a2 : null;
  }
  /** Last child of the node. */
  get lastChild() {
    return this.children.length > 0 ? this.children[this.children.length - 1] : null;
  }
  /**
   * Same as {@link children}.
   * [DOM spec](https://dom.spec.whatwg.org)-compatible alias.
   */
  get childNodes() {
    return this.children;
  }
  set childNodes(children2) {
    this.children = children2;
  }
}
class CDATA2 extends NodeWithChildren2 {
  constructor() {
    super(...arguments);
    this.type = ElementType.CDATA;
  }
  get nodeType() {
    return 4;
  }
}
class Document2 extends NodeWithChildren2 {
  constructor() {
    super(...arguments);
    this.type = ElementType.Root;
  }
  get nodeType() {
    return 9;
  }
}
class Element2 extends NodeWithChildren2 {
  /**
   * @param name Name of the tag, eg. `div`, `span`.
   * @param attribs Object mapping attribute names to attribute values.
   * @param children Children of the node.
   */
  constructor(name, attribs, children2 = [], type = name === "script" ? ElementType.Script : name === "style" ? ElementType.Style : ElementType.Tag) {
    super(children2);
    this.name = name;
    this.attribs = attribs;
    this.type = type;
  }
  get nodeType() {
    return 1;
  }
  // DOM Level 1 aliases
  /**
   * Same as {@link name}.
   * [DOM spec](https://dom.spec.whatwg.org)-compatible alias.
   */
  get tagName() {
    return this.name;
  }
  set tagName(name) {
    this.name = name;
  }
  get attributes() {
    return Object.keys(this.attribs).map((name) => {
      var _a2, _b;
      return {
        name,
        value: this.attribs[name],
        namespace: (_a2 = this["x-attribsNamespace"]) === null || _a2 === void 0 ? void 0 : _a2[name],
        prefix: (_b = this["x-attribsPrefix"]) === null || _b === void 0 ? void 0 : _b[name]
      };
    });
  }
}
function isTag(node) {
  return isTag$3(node);
}
function isCDATA(node) {
  return node.type === ElementType.CDATA;
}
function isText(node) {
  return node.type === ElementType.Text;
}
function isComment(node) {
  return node.type === ElementType.Comment;
}
function isDirective(node) {
  return node.type === ElementType.Directive;
}
function isDocument(node) {
  return node.type === ElementType.Root;
}
function cloneNode(node, recursive = false) {
  let result;
  if (isText(node)) {
    result = new Text2(node.data);
  } else if (isComment(node)) {
    result = new Comment2(node.data);
  } else if (isTag(node)) {
    const children2 = recursive ? cloneChildren(node.children) : [];
    const clone2 = new Element2(node.name, { ...node.attribs }, children2);
    children2.forEach((child) => child.parent = clone2);
    if (node.namespace != null) {
      clone2.namespace = node.namespace;
    }
    if (node["x-attribsNamespace"]) {
      clone2["x-attribsNamespace"] = { ...node["x-attribsNamespace"] };
    }
    if (node["x-attribsPrefix"]) {
      clone2["x-attribsPrefix"] = { ...node["x-attribsPrefix"] };
    }
    result = clone2;
  } else if (isCDATA(node)) {
    const children2 = recursive ? cloneChildren(node.children) : [];
    const clone2 = new CDATA2(children2);
    children2.forEach((child) => child.parent = clone2);
    result = clone2;
  } else if (isDocument(node)) {
    const children2 = recursive ? cloneChildren(node.children) : [];
    const clone2 = new Document2(children2);
    children2.forEach((child) => child.parent = clone2);
    if (node["x-mode"]) {
      clone2["x-mode"] = node["x-mode"];
    }
    result = clone2;
  } else if (isDirective(node)) {
    const instruction = new ProcessingInstruction2(node.name, node.data);
    if (node["x-name"] != null) {
      instruction["x-name"] = node["x-name"];
      instruction["x-publicId"] = node["x-publicId"];
      instruction["x-systemId"] = node["x-systemId"];
    }
    result = instruction;
  } else {
    throw new Error(`Not implemented yet: ${node.type}`);
  }
  result.startIndex = node.startIndex;
  result.endIndex = node.endIndex;
  if (node.sourceCodeLocation != null) {
    result.sourceCodeLocation = node.sourceCodeLocation;
  }
  return result;
}
function cloneChildren(childs) {
  const children2 = childs.map((child) => cloneNode(child, true));
  for (let i = 1; i < children2.length; i++) {
    children2[i].prev = children2[i - 1];
    children2[i - 1].next = children2[i];
  }
  return children2;
}
function enquoteDoctypeId(id) {
  const quote = id.includes('"') ? "'" : '"';
  return quote + id + quote;
}
function serializeDoctypeContent(name, publicId, systemId) {
  let str = "!DOCTYPE ";
  if (name) {
    str += name;
  }
  if (publicId) {
    str += ` PUBLIC ${enquoteDoctypeId(publicId)}`;
  } else if (systemId) {
    str += " SYSTEM";
  }
  if (systemId) {
    str += ` ${enquoteDoctypeId(systemId)}`;
  }
  return str;
}
const adapter = {
  // Re-exports from domhandler
  isCommentNode: isComment,
  isElementNode: isTag,
  isTextNode: isText,
  //Node construction
  createDocument() {
    const node = new Document2([]);
    node["x-mode"] = DOCUMENT_MODE.NO_QUIRKS;
    return node;
  },
  createDocumentFragment() {
    return new Document2([]);
  },
  createElement(tagName, namespaceURI, attrs) {
    const attribs = /* @__PURE__ */ Object.create(null);
    const attribsNamespace = /* @__PURE__ */ Object.create(null);
    const attribsPrefix = /* @__PURE__ */ Object.create(null);
    for (let i = 0; i < attrs.length; i++) {
      const attrName = attrs[i].name;
      attribs[attrName] = attrs[i].value;
      attribsNamespace[attrName] = attrs[i].namespace;
      attribsPrefix[attrName] = attrs[i].prefix;
    }
    const node = new Element2(tagName, attribs, []);
    node.namespace = namespaceURI;
    node["x-attribsNamespace"] = attribsNamespace;
    node["x-attribsPrefix"] = attribsPrefix;
    return node;
  },
  createCommentNode(data2) {
    return new Comment2(data2);
  },
  createTextNode(value) {
    return new Text2(value);
  },
  //Tree mutation
  appendChild(parentNode, newNode) {
    const prev2 = parentNode.children[parentNode.children.length - 1];
    if (prev2) {
      prev2.next = newNode;
      newNode.prev = prev2;
    }
    parentNode.children.push(newNode);
    newNode.parent = parentNode;
  },
  insertBefore(parentNode, newNode, referenceNode) {
    const insertionIdx = parentNode.children.indexOf(referenceNode);
    const { prev: prev2 } = referenceNode;
    if (prev2) {
      prev2.next = newNode;
      newNode.prev = prev2;
    }
    referenceNode.prev = newNode;
    newNode.next = referenceNode;
    parentNode.children.splice(insertionIdx, 0, newNode);
    newNode.parent = parentNode;
  },
  setTemplateContent(templateElement, contentElement) {
    adapter.appendChild(templateElement, contentElement);
  },
  getTemplateContent(templateElement) {
    return templateElement.children[0];
  },
  setDocumentType(document2, name, publicId, systemId) {
    const data2 = serializeDoctypeContent(name, publicId, systemId);
    let doctypeNode = document2.children.find((node) => isDirective(node) && node.name === "!doctype");
    if (doctypeNode) {
      doctypeNode.data = data2 !== null && data2 !== void 0 ? data2 : null;
    } else {
      doctypeNode = new ProcessingInstruction2("!doctype", data2);
      adapter.appendChild(document2, doctypeNode);
    }
    doctypeNode["x-name"] = name;
    doctypeNode["x-publicId"] = publicId;
    doctypeNode["x-systemId"] = systemId;
  },
  setDocumentMode(document2, mode) {
    document2["x-mode"] = mode;
  },
  getDocumentMode(document2) {
    return document2["x-mode"];
  },
  detachNode(node) {
    if (node.parent) {
      const idx = node.parent.children.indexOf(node);
      const { prev: prev2, next: next2 } = node;
      node.prev = null;
      node.next = null;
      if (prev2) {
        prev2.next = next2;
      }
      if (next2) {
        next2.prev = prev2;
      }
      node.parent.children.splice(idx, 1);
      node.parent = null;
    }
  },
  insertText(parentNode, text2) {
    const lastChild = parentNode.children[parentNode.children.length - 1];
    if (lastChild && isText(lastChild)) {
      lastChild.data += text2;
    } else {
      adapter.appendChild(parentNode, adapter.createTextNode(text2));
    }
  },
  insertTextBefore(parentNode, text2, referenceNode) {
    const prevNode = parentNode.children[parentNode.children.indexOf(referenceNode) - 1];
    if (prevNode && isText(prevNode)) {
      prevNode.data += text2;
    } else {
      adapter.insertBefore(parentNode, adapter.createTextNode(text2), referenceNode);
    }
  },
  adoptAttributes(recipient, attrs) {
    for (let i = 0; i < attrs.length; i++) {
      const attrName = attrs[i].name;
      if (recipient.attribs[attrName] === void 0) {
        recipient.attribs[attrName] = attrs[i].value;
        recipient["x-attribsNamespace"][attrName] = attrs[i].namespace;
        recipient["x-attribsPrefix"][attrName] = attrs[i].prefix;
      }
    }
  },
  //Tree traversing
  getFirstChild(node) {
    return node.children[0];
  },
  getChildNodes(node) {
    return node.children;
  },
  getParentNode(node) {
    return node.parent;
  },
  getAttrList(element) {
    return element.attributes;
  },
  //Node data
  getTagName(element) {
    return element.name;
  },
  getNamespaceURI(element) {
    return element.namespace;
  },
  getTextNodeContent(textNode) {
    return textNode.data;
  },
  getCommentNodeContent(commentNode) {
    return commentNode.data;
  },
  getDocumentTypeNodeName(doctypeNode) {
    var _a2;
    return (_a2 = doctypeNode["x-name"]) !== null && _a2 !== void 0 ? _a2 : "";
  },
  getDocumentTypeNodePublicId(doctypeNode) {
    var _a2;
    return (_a2 = doctypeNode["x-publicId"]) !== null && _a2 !== void 0 ? _a2 : "";
  },
  getDocumentTypeNodeSystemId(doctypeNode) {
    var _a2;
    return (_a2 = doctypeNode["x-systemId"]) !== null && _a2 !== void 0 ? _a2 : "";
  },
  //Node types
  isDocumentTypeNode(node) {
    return isDirective(node) && node.name === "!doctype";
  },
  // Source code location
  setNodeSourceCodeLocation(node, location) {
    if (location) {
      node.startIndex = location.startOffset;
      node.endIndex = location.endOffset;
    }
    node.sourceCodeLocation = location;
  },
  getNodeSourceCodeLocation(node) {
    return node.sourceCodeLocation;
  },
  updateNodeSourceCodeLocation(node, endLocation) {
    if (endLocation.endOffset != null)
      node.endIndex = endLocation.endOffset;
    node.sourceCodeLocation = {
      ...node.sourceCodeLocation,
      ...endLocation
    };
  }
};
function parseWithParse5(content, options2, isDocument2, context) {
  var _a2;
  (_a2 = options2.treeAdapter) !== null && _a2 !== void 0 ? _a2 : options2.treeAdapter = adapter;
  if (options2.scriptingEnabled !== false) {
    options2.scriptingEnabled = true;
  }
  return isDocument2 ? parse$1(content, options2) : parseFragment(context, content, options2);
}
const renderOpts = { treeAdapter: adapter };
function renderWithParse5(dom) {
  const nodes = "length" in dom ? dom : [dom];
  for (let index2 = 0; index2 < nodes.length; index2 += 1) {
    const node = nodes[index2];
    if (isDocument$2(node)) {
      Array.prototype.splice.call(nodes, index2, 1, ...node.children);
    }
  }
  let result = "";
  for (let index2 = 0; index2 < nodes.length; index2 += 1) {
    const node = nodes[index2];
    result += serializeOuter(node, renderOpts);
  }
  return result;
}
var CharCodes;
(function(CharCodes2) {
  CharCodes2[CharCodes2["Tab"] = 9] = "Tab";
  CharCodes2[CharCodes2["NewLine"] = 10] = "NewLine";
  CharCodes2[CharCodes2["FormFeed"] = 12] = "FormFeed";
  CharCodes2[CharCodes2["CarriageReturn"] = 13] = "CarriageReturn";
  CharCodes2[CharCodes2["Space"] = 32] = "Space";
  CharCodes2[CharCodes2["ExclamationMark"] = 33] = "ExclamationMark";
  CharCodes2[CharCodes2["Number"] = 35] = "Number";
  CharCodes2[CharCodes2["Amp"] = 38] = "Amp";
  CharCodes2[CharCodes2["SingleQuote"] = 39] = "SingleQuote";
  CharCodes2[CharCodes2["DoubleQuote"] = 34] = "DoubleQuote";
  CharCodes2[CharCodes2["Dash"] = 45] = "Dash";
  CharCodes2[CharCodes2["Slash"] = 47] = "Slash";
  CharCodes2[CharCodes2["Zero"] = 48] = "Zero";
  CharCodes2[CharCodes2["Nine"] = 57] = "Nine";
  CharCodes2[CharCodes2["Semi"] = 59] = "Semi";
  CharCodes2[CharCodes2["Lt"] = 60] = "Lt";
  CharCodes2[CharCodes2["Eq"] = 61] = "Eq";
  CharCodes2[CharCodes2["Gt"] = 62] = "Gt";
  CharCodes2[CharCodes2["Questionmark"] = 63] = "Questionmark";
  CharCodes2[CharCodes2["UpperA"] = 65] = "UpperA";
  CharCodes2[CharCodes2["LowerA"] = 97] = "LowerA";
  CharCodes2[CharCodes2["UpperF"] = 70] = "UpperF";
  CharCodes2[CharCodes2["LowerF"] = 102] = "LowerF";
  CharCodes2[CharCodes2["UpperZ"] = 90] = "UpperZ";
  CharCodes2[CharCodes2["LowerZ"] = 122] = "LowerZ";
  CharCodes2[CharCodes2["LowerX"] = 120] = "LowerX";
  CharCodes2[CharCodes2["OpeningSquareBracket"] = 91] = "OpeningSquareBracket";
})(CharCodes || (CharCodes = {}));
var State;
(function(State2) {
  State2[State2["Text"] = 1] = "Text";
  State2[State2["BeforeTagName"] = 2] = "BeforeTagName";
  State2[State2["InTagName"] = 3] = "InTagName";
  State2[State2["InSelfClosingTag"] = 4] = "InSelfClosingTag";
  State2[State2["BeforeClosingTagName"] = 5] = "BeforeClosingTagName";
  State2[State2["InClosingTagName"] = 6] = "InClosingTagName";
  State2[State2["AfterClosingTagName"] = 7] = "AfterClosingTagName";
  State2[State2["BeforeAttributeName"] = 8] = "BeforeAttributeName";
  State2[State2["InAttributeName"] = 9] = "InAttributeName";
  State2[State2["AfterAttributeName"] = 10] = "AfterAttributeName";
  State2[State2["BeforeAttributeValue"] = 11] = "BeforeAttributeValue";
  State2[State2["InAttributeValueDq"] = 12] = "InAttributeValueDq";
  State2[State2["InAttributeValueSq"] = 13] = "InAttributeValueSq";
  State2[State2["InAttributeValueNq"] = 14] = "InAttributeValueNq";
  State2[State2["BeforeDeclaration"] = 15] = "BeforeDeclaration";
  State2[State2["InDeclaration"] = 16] = "InDeclaration";
  State2[State2["InProcessingInstruction"] = 17] = "InProcessingInstruction";
  State2[State2["BeforeComment"] = 18] = "BeforeComment";
  State2[State2["CDATASequence"] = 19] = "CDATASequence";
  State2[State2["InSpecialComment"] = 20] = "InSpecialComment";
  State2[State2["InCommentLike"] = 21] = "InCommentLike";
  State2[State2["BeforeSpecialS"] = 22] = "BeforeSpecialS";
  State2[State2["BeforeSpecialT"] = 23] = "BeforeSpecialT";
  State2[State2["SpecialStartSequence"] = 24] = "SpecialStartSequence";
  State2[State2["InSpecialTag"] = 25] = "InSpecialTag";
  State2[State2["InEntity"] = 26] = "InEntity";
})(State || (State = {}));
function isWhitespace(c) {
  return c === CharCodes.Space || c === CharCodes.NewLine || c === CharCodes.Tab || c === CharCodes.FormFeed || c === CharCodes.CarriageReturn;
}
function isEndOfTagSection(c) {
  return c === CharCodes.Slash || c === CharCodes.Gt || isWhitespace(c);
}
function isASCIIAlpha(c) {
  return c >= CharCodes.LowerA && c <= CharCodes.LowerZ || c >= CharCodes.UpperA && c <= CharCodes.UpperZ;
}
var QuoteType;
(function(QuoteType2) {
  QuoteType2[QuoteType2["NoValue"] = 0] = "NoValue";
  QuoteType2[QuoteType2["Unquoted"] = 1] = "Unquoted";
  QuoteType2[QuoteType2["Single"] = 2] = "Single";
  QuoteType2[QuoteType2["Double"] = 3] = "Double";
})(QuoteType || (QuoteType = {}));
const Sequences = {
  Cdata: new Uint8Array([67, 68, 65, 84, 65, 91]),
  // CDATA[
  CdataEnd: new Uint8Array([93, 93, 62]),
  // ]]>
  CommentEnd: new Uint8Array([45, 45, 62]),
  // `-->`
  ScriptEnd: new Uint8Array([60, 47, 115, 99, 114, 105, 112, 116]),
  // `<\/script`
  StyleEnd: new Uint8Array([60, 47, 115, 116, 121, 108, 101]),
  // `</style`
  TitleEnd: new Uint8Array([60, 47, 116, 105, 116, 108, 101]),
  // `</title`
  TextareaEnd: new Uint8Array([
    60,
    47,
    116,
    101,
    120,
    116,
    97,
    114,
    101,
    97
  ])
  // `</textarea`
};
class Tokenizer2 {
  constructor({ xmlMode = false, decodeEntities = true }, cbs) {
    this.cbs = cbs;
    this.state = State.Text;
    this.buffer = "";
    this.sectionStart = 0;
    this.index = 0;
    this.entityStart = 0;
    this.baseState = State.Text;
    this.isSpecial = false;
    this.running = true;
    this.offset = 0;
    this.currentSequence = void 0;
    this.sequenceIndex = 0;
    this.xmlMode = xmlMode;
    this.decodeEntities = decodeEntities;
    this.entityDecoder = new EntityDecoder$1(xmlMode ? xmlDecodeTree : htmlDecodeTree$1, (cp, consumed) => this.emitCodePoint(cp, consumed));
  }
  reset() {
    this.state = State.Text;
    this.buffer = "";
    this.sectionStart = 0;
    this.index = 0;
    this.baseState = State.Text;
    this.currentSequence = void 0;
    this.running = true;
    this.offset = 0;
  }
  write(chunk) {
    this.offset += this.buffer.length;
    this.buffer = chunk;
    this.parse();
  }
  end() {
    if (this.running)
      this.finish();
  }
  pause() {
    this.running = false;
  }
  resume() {
    this.running = true;
    if (this.index < this.buffer.length + this.offset) {
      this.parse();
    }
  }
  stateText(c) {
    if (c === CharCodes.Lt || !this.decodeEntities && this.fastForwardTo(CharCodes.Lt)) {
      if (this.index > this.sectionStart) {
        this.cbs.ontext(this.sectionStart, this.index);
      }
      this.state = State.BeforeTagName;
      this.sectionStart = this.index;
    } else if (this.decodeEntities && c === CharCodes.Amp) {
      this.startEntity();
    }
  }
  stateSpecialStartSequence(c) {
    const isEnd = this.sequenceIndex === this.currentSequence.length;
    const isMatch = isEnd ? (
      // If we are at the end of the sequence, make sure the tag name has ended
      isEndOfTagSection(c)
    ) : (
      // Otherwise, do a case-insensitive comparison
      (c | 32) === this.currentSequence[this.sequenceIndex]
    );
    if (!isMatch) {
      this.isSpecial = false;
    } else if (!isEnd) {
      this.sequenceIndex++;
      return;
    }
    this.sequenceIndex = 0;
    this.state = State.InTagName;
    this.stateInTagName(c);
  }
  /** Look for an end tag. For <title> tags, also decode entities. */
  stateInSpecialTag(c) {
    if (this.sequenceIndex === this.currentSequence.length) {
      if (c === CharCodes.Gt || isWhitespace(c)) {
        const endOfText = this.index - this.currentSequence.length;
        if (this.sectionStart < endOfText) {
          const actualIndex = this.index;
          this.index = endOfText;
          this.cbs.ontext(this.sectionStart, endOfText);
          this.index = actualIndex;
        }
        this.isSpecial = false;
        this.sectionStart = endOfText + 2;
        this.stateInClosingTagName(c);
        return;
      }
      this.sequenceIndex = 0;
    }
    if ((c | 32) === this.currentSequence[this.sequenceIndex]) {
      this.sequenceIndex += 1;
    } else if (this.sequenceIndex === 0) {
      if (this.currentSequence === Sequences.TitleEnd) {
        if (this.decodeEntities && c === CharCodes.Amp) {
          this.startEntity();
        }
      } else if (this.fastForwardTo(CharCodes.Lt)) {
        this.sequenceIndex = 1;
      }
    } else {
      this.sequenceIndex = Number(c === CharCodes.Lt);
    }
  }
  stateCDATASequence(c) {
    if (c === Sequences.Cdata[this.sequenceIndex]) {
      if (++this.sequenceIndex === Sequences.Cdata.length) {
        this.state = State.InCommentLike;
        this.currentSequence = Sequences.CdataEnd;
        this.sequenceIndex = 0;
        this.sectionStart = this.index + 1;
      }
    } else {
      this.sequenceIndex = 0;
      this.state = State.InDeclaration;
      this.stateInDeclaration(c);
    }
  }
  /**
   * When we wait for one specific character, we can speed things up
   * by skipping through the buffer until we find it.
   *
   * @returns Whether the character was found.
   */
  fastForwardTo(c) {
    while (++this.index < this.buffer.length + this.offset) {
      if (this.buffer.charCodeAt(this.index - this.offset) === c) {
        return true;
      }
    }
    this.index = this.buffer.length + this.offset - 1;
    return false;
  }
  /**
   * Comments and CDATA end with `-->` and `]]>`.
   *
   * Their common qualities are:
   * - Their end sequences have a distinct character they start with.
   * - That character is then repeated, so we have to check multiple repeats.
   * - All characters but the start character of the sequence can be skipped.
   */
  stateInCommentLike(c) {
    if (c === this.currentSequence[this.sequenceIndex]) {
      if (++this.sequenceIndex === this.currentSequence.length) {
        if (this.currentSequence === Sequences.CdataEnd) {
          this.cbs.oncdata(this.sectionStart, this.index, 2);
        } else {
          this.cbs.oncomment(this.sectionStart, this.index, 2);
        }
        this.sequenceIndex = 0;
        this.sectionStart = this.index + 1;
        this.state = State.Text;
      }
    } else if (this.sequenceIndex === 0) {
      if (this.fastForwardTo(this.currentSequence[0])) {
        this.sequenceIndex = 1;
      }
    } else if (c !== this.currentSequence[this.sequenceIndex - 1]) {
      this.sequenceIndex = 0;
    }
  }
  /**
   * HTML only allows ASCII alpha characters (a-z and A-Z) at the beginning of a tag name.
   *
   * XML allows a lot more characters here (@see https://www.w3.org/TR/REC-xml/#NT-NameStartChar).
   * We allow anything that wouldn't end the tag.
   */
  isTagStartChar(c) {
    return this.xmlMode ? !isEndOfTagSection(c) : isASCIIAlpha(c);
  }
  startSpecial(sequence, offset) {
    this.isSpecial = true;
    this.currentSequence = sequence;
    this.sequenceIndex = offset;
    this.state = State.SpecialStartSequence;
  }
  stateBeforeTagName(c) {
    if (c === CharCodes.ExclamationMark) {
      this.state = State.BeforeDeclaration;
      this.sectionStart = this.index + 1;
    } else if (c === CharCodes.Questionmark) {
      this.state = State.InProcessingInstruction;
      this.sectionStart = this.index + 1;
    } else if (this.isTagStartChar(c)) {
      const lower = c | 32;
      this.sectionStart = this.index;
      if (this.xmlMode) {
        this.state = State.InTagName;
      } else if (lower === Sequences.ScriptEnd[2]) {
        this.state = State.BeforeSpecialS;
      } else if (lower === Sequences.TitleEnd[2]) {
        this.state = State.BeforeSpecialT;
      } else {
        this.state = State.InTagName;
      }
    } else if (c === CharCodes.Slash) {
      this.state = State.BeforeClosingTagName;
    } else {
      this.state = State.Text;
      this.stateText(c);
    }
  }
  stateInTagName(c) {
    if (isEndOfTagSection(c)) {
      this.cbs.onopentagname(this.sectionStart, this.index);
      this.sectionStart = -1;
      this.state = State.BeforeAttributeName;
      this.stateBeforeAttributeName(c);
    }
  }
  stateBeforeClosingTagName(c) {
    if (isWhitespace(c)) ;
    else if (c === CharCodes.Gt) {
      this.state = State.Text;
    } else {
      this.state = this.isTagStartChar(c) ? State.InClosingTagName : State.InSpecialComment;
      this.sectionStart = this.index;
    }
  }
  stateInClosingTagName(c) {
    if (c === CharCodes.Gt || isWhitespace(c)) {
      this.cbs.onclosetag(this.sectionStart, this.index);
      this.sectionStart = -1;
      this.state = State.AfterClosingTagName;
      this.stateAfterClosingTagName(c);
    }
  }
  stateAfterClosingTagName(c) {
    if (c === CharCodes.Gt || this.fastForwardTo(CharCodes.Gt)) {
      this.state = State.Text;
      this.sectionStart = this.index + 1;
    }
  }
  stateBeforeAttributeName(c) {
    if (c === CharCodes.Gt) {
      this.cbs.onopentagend(this.index);
      if (this.isSpecial) {
        this.state = State.InSpecialTag;
        this.sequenceIndex = 0;
      } else {
        this.state = State.Text;
      }
      this.sectionStart = this.index + 1;
    } else if (c === CharCodes.Slash) {
      this.state = State.InSelfClosingTag;
    } else if (!isWhitespace(c)) {
      this.state = State.InAttributeName;
      this.sectionStart = this.index;
    }
  }
  stateInSelfClosingTag(c) {
    if (c === CharCodes.Gt) {
      this.cbs.onselfclosingtag(this.index);
      this.state = State.Text;
      this.sectionStart = this.index + 1;
      this.isSpecial = false;
    } else if (!isWhitespace(c)) {
      this.state = State.BeforeAttributeName;
      this.stateBeforeAttributeName(c);
    }
  }
  stateInAttributeName(c) {
    if (c === CharCodes.Eq || isEndOfTagSection(c)) {
      this.cbs.onattribname(this.sectionStart, this.index);
      this.sectionStart = this.index;
      this.state = State.AfterAttributeName;
      this.stateAfterAttributeName(c);
    }
  }
  stateAfterAttributeName(c) {
    if (c === CharCodes.Eq) {
      this.state = State.BeforeAttributeValue;
    } else if (c === CharCodes.Slash || c === CharCodes.Gt) {
      this.cbs.onattribend(QuoteType.NoValue, this.sectionStart);
      this.sectionStart = -1;
      this.state = State.BeforeAttributeName;
      this.stateBeforeAttributeName(c);
    } else if (!isWhitespace(c)) {
      this.cbs.onattribend(QuoteType.NoValue, this.sectionStart);
      this.state = State.InAttributeName;
      this.sectionStart = this.index;
    }
  }
  stateBeforeAttributeValue(c) {
    if (c === CharCodes.DoubleQuote) {
      this.state = State.InAttributeValueDq;
      this.sectionStart = this.index + 1;
    } else if (c === CharCodes.SingleQuote) {
      this.state = State.InAttributeValueSq;
      this.sectionStart = this.index + 1;
    } else if (!isWhitespace(c)) {
      this.sectionStart = this.index;
      this.state = State.InAttributeValueNq;
      this.stateInAttributeValueNoQuotes(c);
    }
  }
  handleInAttributeValue(c, quote) {
    if (c === quote || !this.decodeEntities && this.fastForwardTo(quote)) {
      this.cbs.onattribdata(this.sectionStart, this.index);
      this.sectionStart = -1;
      this.cbs.onattribend(quote === CharCodes.DoubleQuote ? QuoteType.Double : QuoteType.Single, this.index + 1);
      this.state = State.BeforeAttributeName;
    } else if (this.decodeEntities && c === CharCodes.Amp) {
      this.startEntity();
    }
  }
  stateInAttributeValueDoubleQuotes(c) {
    this.handleInAttributeValue(c, CharCodes.DoubleQuote);
  }
  stateInAttributeValueSingleQuotes(c) {
    this.handleInAttributeValue(c, CharCodes.SingleQuote);
  }
  stateInAttributeValueNoQuotes(c) {
    if (isWhitespace(c) || c === CharCodes.Gt) {
      this.cbs.onattribdata(this.sectionStart, this.index);
      this.sectionStart = -1;
      this.cbs.onattribend(QuoteType.Unquoted, this.index);
      this.state = State.BeforeAttributeName;
      this.stateBeforeAttributeName(c);
    } else if (this.decodeEntities && c === CharCodes.Amp) {
      this.startEntity();
    }
  }
  stateBeforeDeclaration(c) {
    if (c === CharCodes.OpeningSquareBracket) {
      this.state = State.CDATASequence;
      this.sequenceIndex = 0;
    } else {
      this.state = c === CharCodes.Dash ? State.BeforeComment : State.InDeclaration;
    }
  }
  stateInDeclaration(c) {
    if (c === CharCodes.Gt || this.fastForwardTo(CharCodes.Gt)) {
      this.cbs.ondeclaration(this.sectionStart, this.index);
      this.state = State.Text;
      this.sectionStart = this.index + 1;
    }
  }
  stateInProcessingInstruction(c) {
    if (c === CharCodes.Gt || this.fastForwardTo(CharCodes.Gt)) {
      this.cbs.onprocessinginstruction(this.sectionStart, this.index);
      this.state = State.Text;
      this.sectionStart = this.index + 1;
    }
  }
  stateBeforeComment(c) {
    if (c === CharCodes.Dash) {
      this.state = State.InCommentLike;
      this.currentSequence = Sequences.CommentEnd;
      this.sequenceIndex = 2;
      this.sectionStart = this.index + 1;
    } else {
      this.state = State.InDeclaration;
    }
  }
  stateInSpecialComment(c) {
    if (c === CharCodes.Gt || this.fastForwardTo(CharCodes.Gt)) {
      this.cbs.oncomment(this.sectionStart, this.index, 0);
      this.state = State.Text;
      this.sectionStart = this.index + 1;
    }
  }
  stateBeforeSpecialS(c) {
    const lower = c | 32;
    if (lower === Sequences.ScriptEnd[3]) {
      this.startSpecial(Sequences.ScriptEnd, 4);
    } else if (lower === Sequences.StyleEnd[3]) {
      this.startSpecial(Sequences.StyleEnd, 4);
    } else {
      this.state = State.InTagName;
      this.stateInTagName(c);
    }
  }
  stateBeforeSpecialT(c) {
    const lower = c | 32;
    if (lower === Sequences.TitleEnd[3]) {
      this.startSpecial(Sequences.TitleEnd, 4);
    } else if (lower === Sequences.TextareaEnd[3]) {
      this.startSpecial(Sequences.TextareaEnd, 4);
    } else {
      this.state = State.InTagName;
      this.stateInTagName(c);
    }
  }
  startEntity() {
    this.baseState = this.state;
    this.state = State.InEntity;
    this.entityStart = this.index;
    this.entityDecoder.startEntity(this.xmlMode ? DecodingMode$1.Strict : this.baseState === State.Text || this.baseState === State.InSpecialTag ? DecodingMode$1.Legacy : DecodingMode$1.Attribute);
  }
  stateInEntity() {
    const length = this.entityDecoder.write(this.buffer, this.index - this.offset);
    if (length >= 0) {
      this.state = this.baseState;
      if (length === 0) {
        this.index = this.entityStart;
      }
    } else {
      this.index = this.offset + this.buffer.length - 1;
    }
  }
  /**
   * Remove data that has already been consumed from the buffer.
   */
  cleanup() {
    if (this.running && this.sectionStart !== this.index) {
      if (this.state === State.Text || this.state === State.InSpecialTag && this.sequenceIndex === 0) {
        this.cbs.ontext(this.sectionStart, this.index);
        this.sectionStart = this.index;
      } else if (this.state === State.InAttributeValueDq || this.state === State.InAttributeValueSq || this.state === State.InAttributeValueNq) {
        this.cbs.onattribdata(this.sectionStart, this.index);
        this.sectionStart = this.index;
      }
    }
  }
  shouldContinue() {
    return this.index < this.buffer.length + this.offset && this.running;
  }
  /**
   * Iterates through the buffer, calling the function corresponding to the current state.
   *
   * States that are more likely to be hit are higher up, as a performance improvement.
   */
  parse() {
    while (this.shouldContinue()) {
      const c = this.buffer.charCodeAt(this.index - this.offset);
      switch (this.state) {
        case State.Text: {
          this.stateText(c);
          break;
        }
        case State.SpecialStartSequence: {
          this.stateSpecialStartSequence(c);
          break;
        }
        case State.InSpecialTag: {
          this.stateInSpecialTag(c);
          break;
        }
        case State.CDATASequence: {
          this.stateCDATASequence(c);
          break;
        }
        case State.InAttributeValueDq: {
          this.stateInAttributeValueDoubleQuotes(c);
          break;
        }
        case State.InAttributeName: {
          this.stateInAttributeName(c);
          break;
        }
        case State.InCommentLike: {
          this.stateInCommentLike(c);
          break;
        }
        case State.InSpecialComment: {
          this.stateInSpecialComment(c);
          break;
        }
        case State.BeforeAttributeName: {
          this.stateBeforeAttributeName(c);
          break;
        }
        case State.InTagName: {
          this.stateInTagName(c);
          break;
        }
        case State.InClosingTagName: {
          this.stateInClosingTagName(c);
          break;
        }
        case State.BeforeTagName: {
          this.stateBeforeTagName(c);
          break;
        }
        case State.AfterAttributeName: {
          this.stateAfterAttributeName(c);
          break;
        }
        case State.InAttributeValueSq: {
          this.stateInAttributeValueSingleQuotes(c);
          break;
        }
        case State.BeforeAttributeValue: {
          this.stateBeforeAttributeValue(c);
          break;
        }
        case State.BeforeClosingTagName: {
          this.stateBeforeClosingTagName(c);
          break;
        }
        case State.AfterClosingTagName: {
          this.stateAfterClosingTagName(c);
          break;
        }
        case State.BeforeSpecialS: {
          this.stateBeforeSpecialS(c);
          break;
        }
        case State.BeforeSpecialT: {
          this.stateBeforeSpecialT(c);
          break;
        }
        case State.InAttributeValueNq: {
          this.stateInAttributeValueNoQuotes(c);
          break;
        }
        case State.InSelfClosingTag: {
          this.stateInSelfClosingTag(c);
          break;
        }
        case State.InDeclaration: {
          this.stateInDeclaration(c);
          break;
        }
        case State.BeforeDeclaration: {
          this.stateBeforeDeclaration(c);
          break;
        }
        case State.BeforeComment: {
          this.stateBeforeComment(c);
          break;
        }
        case State.InProcessingInstruction: {
          this.stateInProcessingInstruction(c);
          break;
        }
        case State.InEntity: {
          this.stateInEntity();
          break;
        }
      }
      this.index++;
    }
    this.cleanup();
  }
  finish() {
    if (this.state === State.InEntity) {
      this.entityDecoder.end();
      this.state = this.baseState;
    }
    this.handleTrailingData();
    this.cbs.onend();
  }
  /** Handle any trailing data. */
  handleTrailingData() {
    const endIndex = this.buffer.length + this.offset;
    if (this.sectionStart >= endIndex) {
      return;
    }
    if (this.state === State.InCommentLike) {
      if (this.currentSequence === Sequences.CdataEnd) {
        this.cbs.oncdata(this.sectionStart, endIndex, 0);
      } else {
        this.cbs.oncomment(this.sectionStart, endIndex, 0);
      }
    } else if (this.state === State.InTagName || this.state === State.BeforeAttributeName || this.state === State.BeforeAttributeValue || this.state === State.AfterAttributeName || this.state === State.InAttributeName || this.state === State.InAttributeValueSq || this.state === State.InAttributeValueDq || this.state === State.InAttributeValueNq || this.state === State.InClosingTagName) ;
    else {
      this.cbs.ontext(this.sectionStart, endIndex);
    }
  }
  emitCodePoint(cp, consumed) {
    if (this.baseState !== State.Text && this.baseState !== State.InSpecialTag) {
      if (this.sectionStart < this.entityStart) {
        this.cbs.onattribdata(this.sectionStart, this.entityStart);
      }
      this.sectionStart = this.entityStart + consumed;
      this.index = this.sectionStart - 1;
      this.cbs.onattribentity(cp);
    } else {
      if (this.sectionStart < this.entityStart) {
        this.cbs.ontext(this.sectionStart, this.entityStart);
      }
      this.sectionStart = this.entityStart + consumed;
      this.index = this.sectionStart - 1;
      this.cbs.ontextentity(cp, this.sectionStart);
    }
  }
}
const formTags = /* @__PURE__ */ new Set([
  "input",
  "option",
  "optgroup",
  "select",
  "button",
  "datalist",
  "textarea"
]);
const pTag = /* @__PURE__ */ new Set(["p"]);
const tableSectionTags = /* @__PURE__ */ new Set(["thead", "tbody"]);
const ddtTags = /* @__PURE__ */ new Set(["dd", "dt"]);
const rtpTags = /* @__PURE__ */ new Set(["rt", "rp"]);
const openImpliesClose = /* @__PURE__ */ new Map([
  ["tr", /* @__PURE__ */ new Set(["tr", "th", "td"])],
  ["th", /* @__PURE__ */ new Set(["th"])],
  ["td", /* @__PURE__ */ new Set(["thead", "th", "td"])],
  ["body", /* @__PURE__ */ new Set(["head", "link", "script"])],
  ["li", /* @__PURE__ */ new Set(["li"])],
  ["p", pTag],
  ["h1", pTag],
  ["h2", pTag],
  ["h3", pTag],
  ["h4", pTag],
  ["h5", pTag],
  ["h6", pTag],
  ["select", formTags],
  ["input", formTags],
  ["output", formTags],
  ["button", formTags],
  ["datalist", formTags],
  ["textarea", formTags],
  ["option", /* @__PURE__ */ new Set(["option"])],
  ["optgroup", /* @__PURE__ */ new Set(["optgroup", "option"])],
  ["dd", ddtTags],
  ["dt", ddtTags],
  ["address", pTag],
  ["article", pTag],
  ["aside", pTag],
  ["blockquote", pTag],
  ["details", pTag],
  ["div", pTag],
  ["dl", pTag],
  ["fieldset", pTag],
  ["figcaption", pTag],
  ["figure", pTag],
  ["footer", pTag],
  ["form", pTag],
  ["header", pTag],
  ["hr", pTag],
  ["main", pTag],
  ["nav", pTag],
  ["ol", pTag],
  ["pre", pTag],
  ["section", pTag],
  ["table", pTag],
  ["ul", pTag],
  ["rt", rtpTags],
  ["rp", rtpTags],
  ["tbody", tableSectionTags],
  ["tfoot", tableSectionTags]
]);
const voidElements = /* @__PURE__ */ new Set([
  "area",
  "base",
  "basefont",
  "br",
  "col",
  "command",
  "embed",
  "frame",
  "hr",
  "img",
  "input",
  "isindex",
  "keygen",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr"
]);
const foreignContextElements = /* @__PURE__ */ new Set(["math", "svg"]);
const htmlIntegrationElements = /* @__PURE__ */ new Set([
  "mi",
  "mo",
  "mn",
  "ms",
  "mtext",
  "annotation-xml",
  "foreignobject",
  "desc",
  "title"
]);
const reNameEnd = /\s|\//;
class Parser2 {
  constructor(cbs, options2 = {}) {
    var _a2, _b, _c, _d, _e, _f;
    this.options = options2;
    this.startIndex = 0;
    this.endIndex = 0;
    this.openTagStart = 0;
    this.tagname = "";
    this.attribname = "";
    this.attribvalue = "";
    this.attribs = null;
    this.stack = [];
    this.buffers = [];
    this.bufferOffset = 0;
    this.writeIndex = 0;
    this.ended = false;
    this.cbs = cbs !== null && cbs !== void 0 ? cbs : {};
    this.htmlMode = !this.options.xmlMode;
    this.lowerCaseTagNames = (_a2 = options2.lowerCaseTags) !== null && _a2 !== void 0 ? _a2 : this.htmlMode;
    this.lowerCaseAttributeNames = (_b = options2.lowerCaseAttributeNames) !== null && _b !== void 0 ? _b : this.htmlMode;
    this.recognizeSelfClosing = (_c = options2.recognizeSelfClosing) !== null && _c !== void 0 ? _c : !this.htmlMode;
    this.tokenizer = new ((_d = options2.Tokenizer) !== null && _d !== void 0 ? _d : Tokenizer2)(this.options, this);
    this.foreignContext = [!this.htmlMode];
    (_f = (_e = this.cbs).onparserinit) === null || _f === void 0 ? void 0 : _f.call(_e, this);
  }
  // Tokenizer event handlers
  /** @internal */
  ontext(start, endIndex) {
    var _a2, _b;
    const data2 = this.getSlice(start, endIndex);
    this.endIndex = endIndex - 1;
    (_b = (_a2 = this.cbs).ontext) === null || _b === void 0 ? void 0 : _b.call(_a2, data2);
    this.startIndex = endIndex;
  }
  /** @internal */
  ontextentity(cp, endIndex) {
    var _a2, _b;
    this.endIndex = endIndex - 1;
    (_b = (_a2 = this.cbs).ontext) === null || _b === void 0 ? void 0 : _b.call(_a2, fromCodePoint(cp));
    this.startIndex = endIndex;
  }
  /**
   * Checks if the current tag is a void element. Override this if you want
   * to specify your own additional void elements.
   */
  isVoidElement(name) {
    return this.htmlMode && voidElements.has(name);
  }
  /** @internal */
  onopentagname(start, endIndex) {
    this.endIndex = endIndex;
    let name = this.getSlice(start, endIndex);
    if (this.lowerCaseTagNames) {
      name = name.toLowerCase();
    }
    this.emitOpenTag(name);
  }
  emitOpenTag(name) {
    var _a2, _b, _c, _d;
    this.openTagStart = this.startIndex;
    this.tagname = name;
    const impliesClose = this.htmlMode && openImpliesClose.get(name);
    if (impliesClose) {
      while (this.stack.length > 0 && impliesClose.has(this.stack[0])) {
        const element = this.stack.shift();
        (_b = (_a2 = this.cbs).onclosetag) === null || _b === void 0 ? void 0 : _b.call(_a2, element, true);
      }
    }
    if (!this.isVoidElement(name)) {
      this.stack.unshift(name);
      if (this.htmlMode) {
        if (foreignContextElements.has(name)) {
          this.foreignContext.unshift(true);
        } else if (htmlIntegrationElements.has(name)) {
          this.foreignContext.unshift(false);
        }
      }
    }
    (_d = (_c = this.cbs).onopentagname) === null || _d === void 0 ? void 0 : _d.call(_c, name);
    if (this.cbs.onopentag)
      this.attribs = {};
  }
  endOpenTag(isImplied) {
    var _a2, _b;
    this.startIndex = this.openTagStart;
    if (this.attribs) {
      (_b = (_a2 = this.cbs).onopentag) === null || _b === void 0 ? void 0 : _b.call(_a2, this.tagname, this.attribs, isImplied);
      this.attribs = null;
    }
    if (this.cbs.onclosetag && this.isVoidElement(this.tagname)) {
      this.cbs.onclosetag(this.tagname, true);
    }
    this.tagname = "";
  }
  /** @internal */
  onopentagend(endIndex) {
    this.endIndex = endIndex;
    this.endOpenTag(false);
    this.startIndex = endIndex + 1;
  }
  /** @internal */
  onclosetag(start, endIndex) {
    var _a2, _b, _c, _d, _e, _f, _g, _h;
    this.endIndex = endIndex;
    let name = this.getSlice(start, endIndex);
    if (this.lowerCaseTagNames) {
      name = name.toLowerCase();
    }
    if (this.htmlMode && (foreignContextElements.has(name) || htmlIntegrationElements.has(name))) {
      this.foreignContext.shift();
    }
    if (!this.isVoidElement(name)) {
      const pos = this.stack.indexOf(name);
      if (pos !== -1) {
        for (let index2 = 0; index2 <= pos; index2++) {
          const element = this.stack.shift();
          (_b = (_a2 = this.cbs).onclosetag) === null || _b === void 0 ? void 0 : _b.call(_a2, element, index2 !== pos);
        }
      } else if (this.htmlMode && name === "p") {
        this.emitOpenTag("p");
        this.closeCurrentTag(true);
      }
    } else if (this.htmlMode && name === "br") {
      (_d = (_c = this.cbs).onopentagname) === null || _d === void 0 ? void 0 : _d.call(_c, "br");
      (_f = (_e = this.cbs).onopentag) === null || _f === void 0 ? void 0 : _f.call(_e, "br", {}, true);
      (_h = (_g = this.cbs).onclosetag) === null || _h === void 0 ? void 0 : _h.call(_g, "br", false);
    }
    this.startIndex = endIndex + 1;
  }
  /** @internal */
  onselfclosingtag(endIndex) {
    this.endIndex = endIndex;
    if (this.recognizeSelfClosing || this.foreignContext[0]) {
      this.closeCurrentTag(false);
      this.startIndex = endIndex + 1;
    } else {
      this.onopentagend(endIndex);
    }
  }
  closeCurrentTag(isOpenImplied) {
    var _a2, _b;
    const name = this.tagname;
    this.endOpenTag(isOpenImplied);
    if (this.stack[0] === name) {
      (_b = (_a2 = this.cbs).onclosetag) === null || _b === void 0 ? void 0 : _b.call(_a2, name, !isOpenImplied);
      this.stack.shift();
    }
  }
  /** @internal */
  onattribname(start, endIndex) {
    this.startIndex = start;
    const name = this.getSlice(start, endIndex);
    this.attribname = this.lowerCaseAttributeNames ? name.toLowerCase() : name;
  }
  /** @internal */
  onattribdata(start, endIndex) {
    this.attribvalue += this.getSlice(start, endIndex);
  }
  /** @internal */
  onattribentity(cp) {
    this.attribvalue += fromCodePoint(cp);
  }
  /** @internal */
  onattribend(quote, endIndex) {
    var _a2, _b;
    this.endIndex = endIndex;
    (_b = (_a2 = this.cbs).onattribute) === null || _b === void 0 ? void 0 : _b.call(_a2, this.attribname, this.attribvalue, quote === QuoteType.Double ? '"' : quote === QuoteType.Single ? "'" : quote === QuoteType.NoValue ? void 0 : null);
    if (this.attribs && !Object.prototype.hasOwnProperty.call(this.attribs, this.attribname)) {
      this.attribs[this.attribname] = this.attribvalue;
    }
    this.attribvalue = "";
  }
  getInstructionName(value) {
    const index2 = value.search(reNameEnd);
    let name = index2 < 0 ? value : value.substr(0, index2);
    if (this.lowerCaseTagNames) {
      name = name.toLowerCase();
    }
    return name;
  }
  /** @internal */
  ondeclaration(start, endIndex) {
    this.endIndex = endIndex;
    const value = this.getSlice(start, endIndex);
    if (this.cbs.onprocessinginstruction) {
      const name = this.getInstructionName(value);
      this.cbs.onprocessinginstruction(`!${name}`, `!${value}`);
    }
    this.startIndex = endIndex + 1;
  }
  /** @internal */
  onprocessinginstruction(start, endIndex) {
    this.endIndex = endIndex;
    const value = this.getSlice(start, endIndex);
    if (this.cbs.onprocessinginstruction) {
      const name = this.getInstructionName(value);
      this.cbs.onprocessinginstruction(`?${name}`, `?${value}`);
    }
    this.startIndex = endIndex + 1;
  }
  /** @internal */
  oncomment(start, endIndex, offset) {
    var _a2, _b, _c, _d;
    this.endIndex = endIndex;
    (_b = (_a2 = this.cbs).oncomment) === null || _b === void 0 ? void 0 : _b.call(_a2, this.getSlice(start, endIndex - offset));
    (_d = (_c = this.cbs).oncommentend) === null || _d === void 0 ? void 0 : _d.call(_c);
    this.startIndex = endIndex + 1;
  }
  /** @internal */
  oncdata(start, endIndex, offset) {
    var _a2, _b, _c, _d, _e, _f, _g, _h, _j, _k;
    this.endIndex = endIndex;
    const value = this.getSlice(start, endIndex - offset);
    if (!this.htmlMode || this.options.recognizeCDATA) {
      (_b = (_a2 = this.cbs).oncdatastart) === null || _b === void 0 ? void 0 : _b.call(_a2);
      (_d = (_c = this.cbs).ontext) === null || _d === void 0 ? void 0 : _d.call(_c, value);
      (_f = (_e = this.cbs).oncdataend) === null || _f === void 0 ? void 0 : _f.call(_e);
    } else {
      (_h = (_g = this.cbs).oncomment) === null || _h === void 0 ? void 0 : _h.call(_g, `[CDATA[${value}]]`);
      (_k = (_j = this.cbs).oncommentend) === null || _k === void 0 ? void 0 : _k.call(_j);
    }
    this.startIndex = endIndex + 1;
  }
  /** @internal */
  onend() {
    var _a2, _b;
    if (this.cbs.onclosetag) {
      this.endIndex = this.startIndex;
      for (let index2 = 0; index2 < this.stack.length; index2++) {
        this.cbs.onclosetag(this.stack[index2], true);
      }
    }
    (_b = (_a2 = this.cbs).onend) === null || _b === void 0 ? void 0 : _b.call(_a2);
  }
  /**
   * Resets the parser to a blank state, ready to parse a new HTML document
   */
  reset() {
    var _a2, _b, _c, _d;
    (_b = (_a2 = this.cbs).onreset) === null || _b === void 0 ? void 0 : _b.call(_a2);
    this.tokenizer.reset();
    this.tagname = "";
    this.attribname = "";
    this.attribs = null;
    this.stack.length = 0;
    this.startIndex = 0;
    this.endIndex = 0;
    (_d = (_c = this.cbs).onparserinit) === null || _d === void 0 ? void 0 : _d.call(_c, this);
    this.buffers.length = 0;
    this.foreignContext.length = 0;
    this.foreignContext.unshift(!this.htmlMode);
    this.bufferOffset = 0;
    this.writeIndex = 0;
    this.ended = false;
  }
  /**
   * Resets the parser, then parses a complete document and
   * pushes it to the handler.
   *
   * @param data Document to parse.
   */
  parseComplete(data2) {
    this.reset();
    this.end(data2);
  }
  getSlice(start, end2) {
    while (start - this.bufferOffset >= this.buffers[0].length) {
      this.shiftBuffer();
    }
    let slice2 = this.buffers[0].slice(start - this.bufferOffset, end2 - this.bufferOffset);
    while (end2 - this.bufferOffset > this.buffers[0].length) {
      this.shiftBuffer();
      slice2 += this.buffers[0].slice(0, end2 - this.bufferOffset);
    }
    return slice2;
  }
  shiftBuffer() {
    this.bufferOffset += this.buffers[0].length;
    this.writeIndex--;
    this.buffers.shift();
  }
  /**
   * Parses a chunk of data and calls the corresponding callbacks.
   *
   * @param chunk Chunk to parse.
   */
  write(chunk) {
    var _a2, _b;
    if (this.ended) {
      (_b = (_a2 = this.cbs).onerror) === null || _b === void 0 ? void 0 : _b.call(_a2, new Error(".write() after done!"));
      return;
    }
    this.buffers.push(chunk);
    if (this.tokenizer.running) {
      this.tokenizer.write(chunk);
      this.writeIndex++;
    }
  }
  /**
   * Parses the end of the buffer and clears the stack, calls onend.
   *
   * @param chunk Optional final chunk to parse.
   */
  end(chunk) {
    var _a2, _b;
    if (this.ended) {
      (_b = (_a2 = this.cbs).onerror) === null || _b === void 0 ? void 0 : _b.call(_a2, new Error(".end() after done!"));
      return;
    }
    if (chunk)
      this.write(chunk);
    this.ended = true;
    this.tokenizer.end();
  }
  /**
   * Pauses parsing. The parser won't emit events until `resume` is called.
   */
  pause() {
    this.tokenizer.pause();
  }
  /**
   * Resumes parsing after `pause` was called.
   */
  resume() {
    this.tokenizer.resume();
    while (this.tokenizer.running && this.writeIndex < this.buffers.length) {
      this.tokenizer.write(this.buffers[this.writeIndex++]);
    }
    if (this.ended)
      this.tokenizer.end();
  }
  /**
   * Alias of `write`, for backwards compatibility.
   *
   * @param chunk Chunk to parse.
   * @deprecated
   */
  parseChunk(chunk) {
    this.write(chunk);
  }
  /**
   * Alias of `end`, for backwards compatibility.
   *
   * @param chunk Optional final chunk to parse.
   * @deprecated
   */
  done(chunk) {
    this.end(chunk);
  }
}
function parseDocument(data2, options2) {
  const handler = new DomHandler(void 0, options2);
  new Parser2(handler, options2).end(data2);
  return handler.root;
}
const parse = getParse((content, options2, isDocument2, context) => options2._useHtmlParser2 ? parseDocument(content, options2) : parseWithParse5(content, options2, isDocument2, context));
const load = getLoad(parse, (dom, options2) => options2._useHtmlParser2 ? render$2(dom, options2) : renderWithParse5(dom));
function extractTitles(html2, selector) {
  const $2 = load(html2);
  const titles = [];
  $2(selector).each((_, element) => {
    const $element = $2(element);
    const title = $element.text().trim();
    const url = $element.attr("href") || "";
    if (title && url) {
      titles.push({ title, url });
    }
  });
  return titles;
}
function extractContent(html2, contentSelector, authorSelector, dateSelector) {
  const $2 = load(html2);
  const title = $2("h1").first().text().trim() || $2("title").text().trim();
  const body = $2(contentSelector).text().trim();
  const author = authorSelector ? $2(authorSelector).text().trim() : void 0;
  const date = dateSelector ? $2(dateSelector).text().trim() : void 0;
  const images = [];
  $2(contentSelector).find("img").each((_, element) => {
    const src = $2(element).attr("src");
    if (src) {
      images.push(src);
    }
  });
  return { title, body, author, date, images };
}
function filterDuplicates(titles) {
  const seen = /* @__PURE__ */ new Set();
  return titles.filter((title) => {
    const key = title.url;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}
const websiteTemplates = {
  "sina-finance": {
    name: "新浪财经",
    urlPattern: "https://finance.sina.com.cn/roll/",
    titleSelector: ".news-item h2 a",
    contentSelector: ".article-content",
    authorSelector: ".article-author",
    dateSelector: ".article-time"
  },
  "sohu-tech": {
    name: "搜狐科技",
    urlPattern: "https://it.sohu.com/",
    titleSelector: ".news-list li a",
    contentSelector: ".article-body",
    authorSelector: ".author-name",
    dateSelector: ".publish-time"
  },
  "netease-news": {
    name: "网易新闻",
    urlPattern: "https://news.163.com/",
    titleSelector: ".news_title a",
    contentSelector: ".post_body",
    authorSelector: ".post_author",
    dateSelector: ".post_time"
  },
  "tencent-tech": {
    name: "腾讯科技",
    urlPattern: "https://new.qq.com/ch/tech/",
    titleSelector: ".list-item .title a",
    contentSelector: ".content-article",
    authorSelector: ".author",
    dateSelector: ".time"
  }
};
function getTemplate(templateId) {
  return websiteTemplates[templateId];
}
const CollectErrors = {
  NETWORK_ERROR: {
    code: "COLLECT_001",
    message: "网络连接失败，请检查URL是否正确",
    retry: true,
    maxRetries: 3
  },
  SELECTOR_ERROR: {
    code: "COLLECT_002",
    message: "CSS选择器无效，请检查选择器配置",
    retry: false
  },
  CONTENT_ERROR: {
    code: "COLLECT_003",
    message: "内容质量不符合要求",
    retry: false,
    warning: true
  },
  PERMISSION_ERROR: {
    code: "COLLECT_004",
    message: "目标网站禁止抓取",
    retry: false
  }
};
function identifyErrorType(error) {
  if (error.code === "ECONNREFUSED" || error.code === "ETIMEDOUT") {
    return CollectErrors.NETWORK_ERROR;
  }
  if (error.message?.includes("selector")) {
    return CollectErrors.SELECTOR_ERROR;
  }
  if (error.message?.includes("permission") || error.message?.includes("403")) {
    return CollectErrors.PERMISSION_ERROR;
  }
  return CollectErrors.CONTENT_ERROR;
}
const scraper = ({ strapi: strapi2 }) => ({
  async fetchTitles(sourceId) {
    const source = await strapi2.documents("plugin::zhao-studio.collect-source").findOne({ documentId: sourceId });
    if (!source) {
      throw new Error("采集源不存在");
    }
    try {
      const response = await axios.get(source.url, {
        timeout: 1e4,
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        }
      });
      const selector = source.type === "template" && source.template ? getTemplate(source.template)?.titleSelector || source.titleSelector : source.titleSelector;
      const titles = extractTitles(response.data, selector);
      const filteredTitles = filterDuplicates(titles);
      return filteredTitles;
    } catch (error) {
      const errorType = identifyErrorType(error);
      throw new Error(errorType.message);
    }
  },
  async fetchContent(url, sourceId) {
    const source = await strapi2.documents("plugin::zhao-studio.collect-source").findOne({ documentId: sourceId });
    if (!source) {
      throw new Error("采集源不存在");
    }
    try {
      const response = await axios.get(url, {
        timeout: 1e4,
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        }
      });
      const template = source.type === "template" && source.template ? getTemplate(source.template) : null;
      const contentSelector = template?.contentSelector || source.contentSelector;
      const authorSelector = template?.authorSelector || source.authorSelector;
      const dateSelector = template?.dateSelector || source.dateSelector;
      const content = extractContent(response.data, contentSelector, authorSelector, dateSelector);
      return content;
    } catch (error) {
      const errorType = identifyErrorType(error);
      throw new Error(errorType.message);
    }
  }
});
const quality = ({ strapi: strapi2 }) => ({
  calculateQuality(content) {
    const details = {
      length: 0,
      images: 0,
      author: 0,
      date: 0,
      title: 0
    };
    if (content.body && content.body.length >= 500) {
      details.length = 30;
    } else if (content.body && content.body.length >= 300) {
      details.length = 20;
    } else if (content.body && content.body.length >= 100) {
      details.length = 10;
    }
    if (content.images && content.images.length >= 3) {
      details.images = 20;
    } else if (content.images && content.images.length >= 1) {
      details.images = 10;
    }
    if (content.author && content.author.trim().length > 0) {
      details.author = 10;
    }
    if (content.date && content.date.trim().length > 0) {
      details.date = 10;
    }
    if (content.title && content.title.length >= 10) {
      details.title = 10;
    } else if (content.title && content.title.length >= 5) {
      details.title = 5;
    }
    const total = details.length + details.images + details.author + details.date + details.title;
    return { total, details };
  },
  isQualityAcceptable(score) {
    return score.total >= 40;
  },
  getQualityLevel(score) {
    if (score.total >= 70) {
      return "high";
    } else if (score.total >= 50) {
      return "medium";
    } else {
      return "low";
    }
  }
});
const aiProviders = {
  qwen: {
    name: "qwen",
    displayName: "阿里云通义千问",
    endpoint: "https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation",
    apiKeyHeader: "Authorization",
    models: ["qwen-turbo", "qwen-plus", "qwen-max"],
    defaultModel: "qwen-turbo",
    maxTokens: 2e3,
    temperature: 0.7
  },
  wenxin: {
    name: "wenxin",
    displayName: "百度文心一言",
    endpoint: "https://aip.baidubce.com/rpc/2.0/ai_custom/v1/wenxinworkshop/chat/completions",
    apiKeyHeader: "Authorization",
    models: ["ERNIE-Bot", "ERNIE-Bot-turbo"],
    defaultModel: "ERNIE-Bot-turbo",
    maxTokens: 2e3,
    temperature: 0.7
  },
  hunyuan: {
    name: "hunyuan",
    displayName: "腾讯混元",
    endpoint: "https://hunyuan.tencentcloudapi.com/",
    apiKeyHeader: "Authorization",
    models: ["hunyuan-lite", "hunyuan-standard"],
    defaultModel: "hunyuan-lite",
    maxTokens: 2e3,
    temperature: 0.7
  },
  spark: {
    name: "spark",
    displayName: "讯飞星火",
    endpoint: "https://spark-api-open.xf-yun.com/v1.1/chat",
    apiKeyHeader: "Authorization",
    models: ["spark-v1.5", "spark-v2.0"],
    defaultModel: "spark-v1.5",
    maxTokens: 2e3,
    temperature: 0.7
  },
  custom: {
    name: "custom",
    displayName: "自定义接口",
    endpoint: "",
    apiKeyHeader: "Authorization",
    models: [],
    defaultModel: "",
    maxTokens: 2e3,
    temperature: 0.7
  }
};
function getProvider$1(providerId) {
  return aiProviders[providerId];
}
const AIErrors = {
  API_ERROR: {
    code: "AI_001",
    message: "AI服务调用失败，请检查API配置",
    fallback: "人工编辑"
  },
  TOKEN_ERROR: {
    code: "AI_002",
    message: "内容长度超过限制，请减少内容长度",
    fallback: "分段处理"
  },
  RESPONSE_ERROR: {
    code: "AI_003",
    message: "AI响应格式不正确",
    fallback: "人工编辑"
  },
  CONFIG_ERROR: {
    code: "AI_004",
    message: "AI功能未启用或配置无效",
    fallback: "人工编辑"
  }
};
function identifyAIErrorType(error) {
  if (error.message?.includes("API") || error.message?.includes("401") || error.message?.includes("403")) {
    return AIErrors.API_ERROR;
  }
  if (error.message?.includes("token") || error.message?.includes("length")) {
    return AIErrors.TOKEN_ERROR;
  }
  if (error.message?.includes("response") || error.message?.includes("format")) {
    return AIErrors.RESPONSE_ERROR;
  }
  return AIErrors.CONFIG_ERROR;
}
const aiAssist = ({ strapi: strapi2 }) => ({
  async callAI(params) {
    const config2 = strapi2.config.get("plugin.zhao-studio.ai");
    if (!config2?.enabled) {
      throw new Error("AI功能未启用");
    }
    const provider = getProvider$1(config2.provider);
    if (!provider) {
      throw new Error("未知的AI服务提供商");
    }
    try {
      switch (config2.provider) {
        case "qwen":
          return await this.callQwen(params, config2, provider);
        case "wenxin":
          return await this.callWenxin(params, config2, provider);
        case "hunyuan":
          return await this.callHunyuan(params, config2, provider);
        case "spark":
          return await this.callSpark(params, config2, provider);
        case "custom":
          return await this.callCustom(params, config2);
        default:
          throw new Error("未知的AI服务提供商");
      }
    } catch (error) {
      const errorType = identifyAIErrorType(error);
      throw new Error(errorType.message);
    }
  },
  async callQwen(params, config2, provider) {
    const response = await axios.post(
      provider.endpoint,
      {
        model: config2.model || provider.defaultModel,
        input: { prompt: params.prompt },
        parameters: {
          max_tokens: config2.maxTokens || provider.maxTokens,
          temperature: config2.temperature || provider.temperature
        }
      },
      {
        headers: {
          "Authorization": `Bearer ${config2.apiKey}`,
          "Content-Type": "application/json"
        },
        timeout: 3e4
      }
    );
    return response.data.output?.text || "";
  },
  async callWenxin(params, config2, provider) {
    const response = await axios.post(
      `${provider.endpoint}?access_token=${config2.apiKey}`,
      {
        model: config2.model || provider.defaultModel,
        messages: [{ role: "user", content: params.prompt }],
        max_tokens: config2.maxTokens || provider.maxTokens,
        temperature: config2.temperature || provider.temperature
      },
      {
        headers: { "Content-Type": "application/json" },
        timeout: 3e4
      }
    );
    return response.data.result || "";
  },
  async callHunyuan(params, config2, provider) {
    const response = await axios.post(
      provider.endpoint,
      {
        Query: params.prompt,
        Model: config2.model || provider.defaultModel
      },
      {
        headers: {
          "Authorization": config2.apiKey,
          "Content-Type": "application/json"
        },
        timeout: 3e4
      }
    );
    return response.data.Response?.Answer || "";
  },
  async callSpark(params, config2, provider) {
    const response = await axios.post(
      provider.endpoint,
      {
        header: { app_id: config2.apiKey },
        parameter: { chat: { domain: config2.model || provider.defaultModel } },
        payload: { message: { text: [{ role: "user", content: params.prompt }] } }
      },
      {
        headers: { "Content-Type": "application/json" },
        timeout: 3e4
      }
    );
    return response.data.payload?.choices?.text?.[0]?.content || "";
  },
  async callCustom(params, config2) {
    const response = await axios.post(
      config2.endpoint,
      {
        prompt: params.prompt,
        max_tokens: config2.maxTokens || 2e3,
        temperature: config2.temperature || 0.7
      },
      {
        headers: {
          "Authorization": `Bearer ${config2.apiKey}`,
          "Content-Type": "application/json"
        },
        timeout: 3e4
      }
    );
    return response.data.text || response.data.content || "";
  },
  async generateSummary(articleId, options2) {
    const article = await strapi2.documents("plugin::zhao-studio.article-draft").findOne({ documentId: articleId });
    if (!article) {
      throw new Error("文章不存在");
    }
    const summary = await this.callAI({
      prompt: `请为以下文章生成${options2?.length || 150}字的摘要：

${article.content}`,
      type: "summary"
    });
    await strapi2.documents("plugin::zhao-studio.article-draft").update({
      documentId: articleId,
      data: { aiSummary: summary, aiProcessed: true }
    });
    return summary;
  },
  async optimizeTitle(articleId, style) {
    const article = await strapi2.documents("plugin::zhao-studio.article-draft").findOne({ documentId: articleId });
    if (!article) {
      throw new Error("文章不存在");
    }
    const styleMap = {
      formal: "正式",
      casual: "轻松",
      shocking: "震惊"
    };
    const optimizedTitle = await this.callAI({
      prompt: `请将以下标题优化为${styleMap[style]}风格，保持原意但增加吸引力：

原标题：${article.title}`,
      type: "title_optimize"
    });
    await strapi2.documents("plugin::zhao-studio.article-draft").update({
      documentId: articleId,
      data: { aiOptimizedTitle: optimizedTitle, aiProcessed: true }
    });
    return optimizedTitle;
  },
  async rewriteContent(articleId, tone) {
    const article = await strapi2.documents("plugin::zhao-studio.article-draft").findOne({ documentId: articleId });
    if (!article) {
      throw new Error("文章不存在");
    }
    const toneMap = {
      formal: "正式",
      casual: "轻松",
      humorous: "幽默"
    };
    const rewrittenContent = await this.callAI({
      prompt: `请将以下文章改写为${toneMap[tone]}语气，保持内容不变：

${article.content}`,
      type: "rewrite"
    });
    return rewrittenContent;
  },
  async convertLanguage(articleId, target) {
    const article = await strapi2.documents("plugin::zhao-studio.article-draft").findOne({ documentId: articleId });
    if (!article) {
      throw new Error("文章不存在");
    }
    const targetMap = {
      simplified: "简体中文",
      traditional: "繁体中文"
    };
    const convertedContent = await this.callAI({
      prompt: `请将以下文章转换为${targetMap[target]}：

${article.content}`,
      type: "convert"
    });
    return convertedContent;
  },
  async chat(messages) {
    const config2 = strapi2.config.get("plugin.zhao-studio.ai");
    if (!config2?.enabled) {
      throw new Error("AI功能未启用");
    }
    const systemMessages = messages.filter((m) => m.role === "system");
    const conversationMessages = messages.filter((m) => m.role !== "system");
    const systemPrompt = systemMessages.map((m) => m.content).join("\n");
    const conversationPrompt = conversationMessages.map((m) => `${m.role === "user" ? "用户" : "助手"}：${m.content}`).join("\n\n");
    const fullPrompt = systemPrompt ? `${systemPrompt}

${conversationPrompt}

助手：` : `${conversationPrompt}

助手：`;
    const content = await this.callAI({
      prompt: fullPrompt,
      type: "chat"
    });
    return {
      content: content || "（无回复）",
      role: "assistant"
    };
  }
});
function dbQuery(strapi2, sql, params) {
  const conn = strapi2.db.connection;
  return conn.query(sql, params);
}
const CONTENT_UID$2 = {
  article: "plugin::zhao-studio.article-draft",
  video: "plugin::zhao-studio.publish-video",
  gallery: "plugin::zhao-studio.publish-gallery"
};
function detectContentType$1(doc) {
  if (!doc) return null;
  if (doc.video?.documentId || doc.video) return "video";
  if (doc.gallery?.documentId || doc.gallery) return "gallery";
  if (doc.article?.documentId || doc.article) return "article";
  return null;
}
function contentLnkCol(type) {
  if (type === "article") return "article_draft_id";
  return `publish_${type}_id`;
}
async function insertScheduleLnk(strapi2, contentType, scheduleNumId, contentNumId) {
  const lnkTable = `zhao_publish_schedules_${contentType}_lnk`;
  try {
    await dbQuery(
      strapi2,
      `INSERT INTO ${lnkTable} (publish_schedule_id, ${contentLnkCol(contentType)}) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [scheduleNumId, contentNumId]
    );
  } catch (e) {
    strapi2.log.warn(`[zhao-studio] schedule lnk insert (${lnkTable}) failed:`, e.message);
  }
}
async function insertRecordLnks(strapi2, contentType, recordNumId, contentNumId, accountNumId) {
  try {
    const clnkTable = `zhao_publish_records_${contentType}_lnk`;
    await dbQuery(
      strapi2,
      `INSERT INTO ${clnkTable} (publish_record_id, ${contentLnkCol(contentType)}) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [recordNumId, contentNumId]
    );
    await dbQuery(
      strapi2,
      `INSERT INTO zhao_publish_records_account_lnk (publish_record_id, publish_account_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [recordNumId, accountNumId]
    );
  } catch (e) {
    strapi2.log.warn("[zhao-studio] record lnk insert failed:", e.message);
  }
}
async function inferContentTypeFromLnk(strapi2, recordNumId) {
  try {
    const tables = [
      { ct: "video", table: "zhao_publish_records_video_lnk" },
      { ct: "gallery", table: "zhao_publish_records_gallery_lnk" },
      { ct: "article", table: "zhao_publish_records_article_lnk" }
    ];
    for (const { ct, table } of tables) {
      const rows = await dbQuery(
        strapi2,
        `SELECT 1 FROM ${table} WHERE publish_record_id = $1 LIMIT 1`,
        [recordNumId]
      );
      if (rows.length > 0) return ct;
    }
  } catch {
  }
  return null;
}
async function inferContentTypeFromScheduleLnk(strapi2, scheduleNumId) {
  try {
    const tables = [
      { ct: "video", table: "zhao_publish_schedules_video_lnk" },
      { ct: "gallery", table: "zhao_publish_schedules_gallery_lnk" },
      { ct: "article", table: "zhao_publish_schedules_article_lnk" }
    ];
    for (const { ct, table } of tables) {
      const rows = await dbQuery(
        strapi2,
        `SELECT 1 FROM ${table} WHERE publish_schedule_id = $1 LIMIT 1`,
        [scheduleNumId]
      );
      if (rows.length > 0) return ct;
    }
  } catch {
  }
  return null;
}
async function resolveContentFromLnk(strapi2, contentType, recordNumId) {
  try {
    const lnkTable = `zhao_publish_records_${contentType}_lnk`;
    const col = contentLnkCol(contentType);
    const contentTableMap = {
      video: "zhao_publish_videos",
      gallery: "zhao_publish_galleries",
      article: "zhao_article_drafts"
    };
    const contentTable = contentTableMap[contentType];
    const rows = await dbQuery(
      strapi2,
      `SELECT c.id, c.document_id FROM ${lnkTable} lnk JOIN ${contentTable} c ON c.id = lnk.${col} WHERE lnk.publish_record_id = $1 LIMIT 1`,
      [recordNumId]
    );
    if (rows.length > 0) {
      return { contentNumId: rows[0].id, contentDocumentId: rows[0].document_id };
    }
  } catch {
  }
  return null;
}
async function createPublishRecord(strapi2, contentType, contentDocumentId, contentNumId, accountDocumentId, accountNumId, extraData = {}) {
  const recordData = {
    account: { connect: [{ documentId: accountDocumentId }] },
    status: "queued",
    ...extraData
  };
  recordData[contentType] = { connect: [{ documentId: contentDocumentId }] };
  const record = await strapi2.documents("plugin::zhao-studio.publish-record").create({ data: recordData });
  await insertRecordLnks(strapi2, contentType, record.id, contentNumId, accountNumId);
  return record;
}
const publish = ({ strapi: strapi2 }) => ({
  async publishContent({ type, contentId, accountIds, scheduledAt }) {
    const content = await strapi2.documents(CONTENT_UID$2[type]).findOne({ documentId: contentId });
    if (!content) throw new Error(`${type} 内容不存在: ${contentId}`);
    if (type !== "article" && content.status && content.status !== "ready") {
      throw new Error(`${type === "video" ? "视频" : "图集"}状态为「${content.status}」，仅 ready 状态可发布`);
    }
    const accounts = await strapi2.documents("plugin::zhao-studio.publish-account").findMany({
      filters: { documentId: { $in: accountIds }, isActive: true }
    });
    if (accounts.length === 0) throw new Error("未找到有效的发布账号");
    if (scheduledAt) {
      const scheduleData = {
        name: `${content.title || contentId} @ ${scheduledAt.toISOString()}`,
        accountIds: accounts.map((a) => a.documentId || a.id),
        scheduledAt,
        status: "scheduled"
      };
      scheduleData[type] = { connect: [{ documentId: contentId }] };
      const schedule = await strapi2.documents("plugin::zhao-studio.publish-schedule").create({ data: scheduleData });
      await insertScheduleLnk(strapi2, type, schedule.id, content.id);
      return [{ trigger: "scheduled", scheduleId: schedule.documentId, accountCount: accounts.length, contentType: type }];
    }
    const results = [];
    const publishQueue2 = strapi2.plugin("zhao-studio").service("publish-queue");
    for (const account of accounts) {
      const accDocId = account.documentId;
      const record = await createPublishRecord(
        strapi2,
        type,
        contentId,
        content.id,
        accDocId,
        account.id
      );
      try {
        await publishQueue2.enqueuePublish({
          contentType: type,
          accountId: accDocId,
          publishRecordId: record.documentId,
          triggerSource: "manual"
        });
        results.push({
          accountId: accDocId,
          accountName: account.name,
          platform: account.platform?.type,
          success: true,
          queued: true,
          recordId: record.documentId,
          contentType: type
        });
      } catch (err) {
        strapi2.log.warn(`[zhao-studio] queue unavailable (${err?.message || err}), sync fallback for content=${type} account=${accDocId}`);
        try {
          const channelAdapter2 = strapi2.plugin("zhao-studio").service("channel-adapter");
          const syncResult = await channelAdapter2.publish(content, account, type);
          await strapi2.documents("plugin::zhao-studio.publish-record").update({
            documentId: record.documentId,
            data: { status: "success", externalId: syncResult?.externalId || syncResult?.publishId, url: syncResult?.url || null }
          });
          results.push({
            accountId: accDocId,
            accountName: account.name,
            platform: account.platform?.type,
            success: true,
            sync: true,
            recordId: record.documentId,
            contentType: type
          });
        } catch (syncErr) {
          await strapi2.documents("plugin::zhao-studio.publish-record").update({
            documentId: record.documentId,
            data: { status: "failed", error: syncErr.message }
          });
          results.push({
            accountId: accDocId,
            accountName: account.name,
            platform: account.platform?.type,
            success: false,
            error: syncErr.message,
            recordId: record.documentId,
            contentType: type
          });
        }
      }
    }
    return results;
  },
  async publishArticle(articleId, accountIds, opts) {
    const article = await strapi2.documents("plugin::zhao-studio.article-draft").findOne({ documentId: articleId });
    if (!article) throw new Error("文章不存在");
    if (article.status !== "ready") throw new Error("文章未准备好发布，请先完成编辑");
    const accounts = await strapi2.documents("plugin::zhao-studio.publish-account").findMany({
      filters: {
        documentId: { $in: accountIds },
        isActive: true
      }
    });
    if (accounts.length === 0) throw new Error("未找到有效的发布账号");
    if (opts?.scheduledAt) {
      const schedule = await strapi2.documents("plugin::zhao-studio.publish-schedule").create({
        data: {
          name: `定时发布 ${article.title || article.documentId} @ ${opts.scheduledAt.toISOString()}`,
          article: { connect: [{ documentId: article.documentId }] },
          accountIds: accounts.map((a) => a.documentId || a.id),
          scheduledAt: opts.scheduledAt,
          status: "scheduled"
        }
      });
      return [{ trigger: "scheduled", scheduleId: schedule.documentId, accountCount: accounts.length }];
    }
    const publishQueue2 = strapi2.plugin("zhao-studio").service("publish-queue");
    const results = [];
    for (const account of accounts) {
      const accDocId = account.documentId || account.id;
      const record = await strapi2.documents("plugin::zhao-studio.publish-record").create({ data: { article: { connect: [{ documentId: articleId }] }, account: { connect: [{ documentId: accDocId }] }, status: "queued" } });
      try {
        await publishQueue2.enqueuePublish({
          articleId,
          accountId: accDocId,
          publishRecordId: record.documentId,
          triggerSource: "manual",
          contentType: "article"
        });
        results.push({
          accountId: accDocId,
          accountName: account.name,
          platform: account.platform?.type,
          success: true,
          queued: true,
          recordId: record.documentId,
          contentType: "article"
        });
      } catch (err) {
        strapi2.log.warn(`[zhao-studio] queue unavailable (${err?.message || err}), sync fallback for account=${accDocId}`);
        try {
          const channelAdapter2 = strapi2.plugin("zhao-studio").service("channel-adapter");
          const adapted = await channelAdapter2.adaptContent(article, account.platform?.type || "custom");
          const syncResult = await channelAdapter2.publish(adapted, account, "article");
          await strapi2.documents("plugin::zhao-studio.publish-record").update({
            documentId: record.documentId,
            data: {
              status: syncResult.success ? "success" : "failed",
              externalId: syncResult.externalId || syncResult.publishId,
              error: syncResult.error,
              finishedAt: /* @__PURE__ */ new Date()
            }
          });
          results.push({
            accountId: accDocId,
            accountName: account.name,
            platform: account.platform?.type,
            success: syncResult.success,
            externalId: syncResult.externalId || syncResult.publishId,
            error: syncResult.error,
            recordId: record.documentId
          });
        } catch (syncErr) {
          await strapi2.documents("plugin::zhao-studio.publish-record").update({
            documentId: record.documentId,
            data: { status: "failed", error: syncErr.message, finishedAt: /* @__PURE__ */ new Date() }
          });
          results.push({
            accountId: accDocId,
            accountName: account.name,
            platform: account.platform?.type,
            success: false,
            error: syncErr.message,
            recordId: record.documentId
          });
        }
      }
    }
    return results;
  },
  async listPlatforms(query = {}) {
    const page = parseInt(query.pagination?.page) || 1;
    const pageSize = parseInt(query.pagination?.pageSize) || 10;
    const mergedFilters = query.filters ? { ...query.filters } : { isActive: true };
    const findQuery = {
      filters: mergedFilters,
      pagination: { page, pageSize },
      populate: query.populate || null,
      sort: query.sort || "createdAt:desc"
    };
    Object.keys(findQuery).forEach((k) => findQuery[k] == null && delete findQuery[k]);
    const platforms = await strapi2.documents("plugin::zhao-studio.publish-platform").findMany(findQuery);
    const total = await strapi2.documents("plugin::zhao-studio.publish-platform").count({ filters: mergedFilters });
    return {
      records: platforms,
      pagination: { page, pageSize, total, pageCount: Math.ceil(total / pageSize) }
    };
  },
  async createPlatform(data2) {
    const platform2 = await strapi2.documents("plugin::zhao-studio.publish-platform").create({ data: data2 });
    return platform2;
  },
  async updatePlatform(platformId, data2) {
    const platform2 = await strapi2.documents("plugin::zhao-studio.publish-platform").update({
      documentId: platformId,
      data: data2
    });
    return platform2;
  },
  async deletePlatform(platformId) {
    await strapi2.documents("plugin::zhao-studio.publish-platform").delete({ documentId: platformId });
  },
  async listAccounts(query = {}) {
    const page = parseInt(query.pagination?.page) || 1;
    const pageSize = parseInt(query.pagination?.pageSize) || 10;
    const mergedFilters = {};
    if (query.platformId) {
      mergedFilters.platform = { documentId: query.platformId };
    }
    if (query.filters) {
      Object.assign(mergedFilters, query.filters);
    }
    if (mergedFilters.isActive === void 0) {
      mergedFilters.isActive = true;
    }
    const populate = query.populate || { platform: true };
    const findQuery = {
      filters: mergedFilters,
      pagination: { page, pageSize },
      populate,
      sort: query.sort || "createdAt:desc"
    };
    const accounts = await strapi2.documents("plugin::zhao-studio.publish-account").findMany(findQuery);
    const total = await strapi2.documents("plugin::zhao-studio.publish-account").count({ filters: mergedFilters });
    return {
      records: accounts,
      pagination: { page, pageSize, total, pageCount: Math.ceil(total / pageSize) }
    };
  },
  async createAccount(data2) {
    const account = await strapi2.documents("plugin::zhao-studio.publish-account").create({ data: data2 });
    return account;
  },
  async updateAccount(accountId, data2) {
    const account = await strapi2.documents("plugin::zhao-studio.publish-account").update({
      documentId: accountId,
      data: data2
    });
    return account;
  },
  async deleteAccount(accountId) {
    await strapi2.documents("plugin::zhao-studio.publish-account").delete({ documentId: accountId });
  },
  async listRecords(query = {}) {
    const page = parseInt(query.pagination?.page) || 1;
    const pageSize = parseInt(query.pagination?.pageSize) || 10;
    const mergedFilters = {};
    if (query.articleId) {
      mergedFilters.article = { documentId: query.articleId };
    }
    if (query.accountId) {
      mergedFilters.account = { documentId: query.accountId };
    }
    if (query.filters) {
      Object.assign(mergedFilters, query.filters);
    }
    let platformId;
    if (query.platformId) {
      platformId = query.platformId;
    } else if (mergedFilters.account?.platform?.documentId) {
      platformId = mergedFilters.account.platform.documentId;
      delete mergedFilters.account.platform;
      if (Object.keys(mergedFilters.account).length === 0) {
        delete mergedFilters.account;
      }
    }
    if (platformId) {
      const accounts = await strapi2.documents("plugin::zhao-studio.publish-account").findMany({ filters: { platform: { documentId: platformId } } });
      const accountDocIds = accounts.map((a) => a.documentId);
      if (accountDocIds.length === 0) {
        return { records: [], pagination: { page, pageSize, total: 0, pageCount: 0 } };
      }
      const existingAccountFilter = mergedFilters.account?.documentId;
      if (existingAccountFilter?.$in) {
        const intersected = accountDocIds.filter((id) => existingAccountFilter.$in.includes(id));
        mergedFilters.account = { documentId: { $in: intersected } };
      } else if (existingAccountFilter) {
        if (!accountDocIds.includes(existingAccountFilter)) {
          return { records: [], pagination: { page, pageSize, total: 0, pageCount: 0 } };
        }
        mergedFilters.account = { documentId: existingAccountFilter };
      } else {
        mergedFilters.account = { documentId: { $in: accountDocIds } };
      }
    }
    const populate = query.populate || {
      account: { populate: { platform: true } },
      video: true,
      gallery: true,
      article: true
    };
    const findQuery = {
      filters: mergedFilters,
      pagination: { page, pageSize },
      populate,
      sort: query.sort || "publishedAt:desc"
    };
    const records = await strapi2.documents("plugin::zhao-studio.publish-record").findMany(findQuery);
    const contentType = query.contentType || query["filters[contentType]"];
    let filteredRecords = records;
    if (contentType === "video") filteredRecords = records.filter((r) => !!r.video);
    else if (contentType === "gallery") filteredRecords = records.filter((r) => !!r.gallery);
    else if (contentType === "article") filteredRecords = records.filter((r) => !!r.article);
    const total = await strapi2.documents("plugin::zhao-studio.publish-record").count({ filters: mergedFilters });
    return {
      records: filteredRecords,
      pagination: { page, pageSize, total, pageCount: Math.ceil(total / pageSize) }
    };
  },
  async getRecordDetail(recordId) {
    return strapi2.documents("plugin::zhao-studio.publish-record").findOne({
      documentId: recordId,
      populate: {
        account: { populate: { platform: true } },
        video: true,
        gallery: true,
        article: true
      }
    });
  },
  async retryPublish(recordId) {
    const record = await strapi2.documents("plugin::zhao-studio.publish-record").findOne({ documentId: recordId });
    if (!record) throw new Error("发布记录不存在");
    const RETRYABLE = /* @__PURE__ */ new Set(["failed", "rejected", "partial_success"]);
    if (!RETRYABLE.has(record.status)) {
      throw new Error(`当前状态 ${record.status} 不可重试，仅 failed/rejected/partial_success 可重试`);
    }
    let contentType = record.video?.documentId || record.video ? "video" : record.gallery?.documentId || record.gallery ? "gallery" : record.article?.documentId || record.article ? "article" : null;
    if (!contentType) {
      contentType = await inferContentTypeFromLnk(strapi2, record.id);
    }
    if (!contentType) {
      throw new Error(`publish-record ${record.documentId} 无法推断 contentType（populate 和 lnk 表都无关联）`);
    }
    let contentId = String(record[contentType]?.documentId || record[contentType] || "");
    if (!contentId) {
      const lnkRef = await resolveContentFromLnk(strapi2, contentType, record.id);
      contentId = lnkRef?.contentDocumentId || "";
    }
    const accountId = String(record.account?.documentId || record.account);
    try {
      const publishQueue2 = strapi2.plugin("zhao-studio").service("publish-queue");
      await strapi2.documents("plugin::zhao-studio.publish-record").update({
        documentId: recordId,
        data: { status: "queued", error: null, retryCount: (record.retryCount || 0) + 1 }
      });
      await publishQueue2.enqueuePublish({
        articleId: contentType === "article" ? contentId : void 0,
        accountId,
        publishRecordId: recordId,
        triggerSource: "retry",
        contentType
      });
      return { success: true, queued: true, recordId, contentType };
    } catch {
      const content = await strapi2.documents(CONTENT_UID$2[contentType]).findOne({ documentId: contentId });
      const account = await strapi2.documents("plugin::zhao-studio.publish-account").findOne({ documentId: accountId });
      if (!content || !account) throw new Error("内容或账号不存在");
      const channelAdapter2 = strapi2.plugin("zhao-studio").service("channel-adapter");
      const adaptedContent = await channelAdapter2.adaptContent(content, account.platform?.type || "custom");
      const result = await channelAdapter2.publish(adaptedContent, account, contentType);
      await strapi2.documents("plugin::zhao-studio.publish-record").update({
        documentId: recordId,
        data: {
          status: result.success ? "success" : "failed",
          externalId: result.externalId,
          error: result.error,
          retryCount: (record.retryCount || 0) + 1,
          finishedAt: /* @__PURE__ */ new Date()
        }
      });
      return result;
    }
  },
  // ============ 定时发布 ============
  async createSchedule(data2) {
    const { contentType, contentId } = (() => {
      if (data2.articleId) return { contentType: "article", contentId: data2.articleId };
      if (data2.videoId) return { contentType: "video", contentId: data2.videoId };
      if (data2.galleryId) return { contentType: "gallery", contentId: data2.galleryId };
      throw new Error("必须提供 articleId / videoId / galleryId 之一");
    })();
    return this.publishContent({ type: contentType, contentId, accountIds: data2.accountIds, scheduledAt: new Date(data2.scheduledAt) });
  },
  async listSchedules(query = {}) {
    const page = parseInt(query.pagination?.page || query["pagination[page]"]) || 1;
    const pageSize = parseInt(query.pagination?.pageSize || query["pagination[pageSize]"]) || 10;
    const filters2 = {};
    if (query.status || query["filters[status]"]) {
      filters2.status = query.status || query["filters[status]"];
    }
    const list = await strapi2.documents("plugin::zhao-studio.publish-schedule").findMany({
      filters: filters2,
      sort: "scheduledAt:desc",
      populate: ["video", "gallery", "article"],
      pagination: { page, pageSize }
    });
    const total = await strapi2.documents("plugin::zhao-studio.publish-schedule").count({ filters: filters2 });
    return {
      list,
      pagination: { page, pageSize, total, pageCount: Math.ceil(total / pageSize) }
    };
  },
  async findOneSchedule(id, populate) {
    const defaultPopulate = ["video", "gallery", "article"];
    return strapi2.documents("plugin::zhao-studio.publish-schedule").findOne({
      documentId: id,
      populate: populate || defaultPopulate
    });
  },
  async cancelSchedule(id) {
    const schedule = await strapi2.documents("plugin::zhao-studio.publish-schedule").findOne({ documentId: id });
    if (!schedule) throw new Error("定时任务不存在");
    if (schedule.status !== "scheduled") {
      throw new Error(`只能取消 scheduled 状态的任务（当前状态: ${schedule.status}）`);
    }
    return strapi2.documents("plugin::zhao-studio.publish-schedule").update({
      documentId: id,
      data: { status: "cancelled" }
    });
  },
  async getDouyinSchema(recordId) {
    const record = await strapi2.documents("plugin::zhao-studio.publish-record").findOne({ documentId: recordId });
    if (!record) throw new Error("发布记录不存在");
    let schema2 = null;
    const err = record.error;
    if (err && typeof err === "string") {
      try {
        const parsed = JSON.parse(err);
        if (parsed.platform === "douyin" && parsed.schema) schema2 = parsed.schema;
      } catch {
      }
    }
    if (!schema2) {
      throw new Error("该发布记录不是 douyin h5_share 模式或已过期");
    }
    return { recordId, schema: schema2 };
  },
  async previewPublish(articleId, accountIds) {
    const article = await strapi2.documents("plugin::zhao-studio.article-draft").findOne({ documentId: articleId });
    if (!article) throw new Error("文章不存在");
    const accounts = await strapi2.documents("plugin::zhao-studio.publish-account").findMany({
      filters: { documentId: { $in: accountIds }, isActive: true }
    });
    if (accounts.length === 0) throw new Error("未找到有效账号");
    const channelAdapter2 = strapi2.plugin("zhao-studio").service("channel-adapter");
    const results = [];
    for (const account of accounts) {
      const platformType = account.platform?.type || "custom";
      try {
        const adapted = await channelAdapter2.adaptContent(article, platformType);
        results.push({
          accountId: account.documentId,
          accountName: account.name,
          platform: platformType,
          adaptedTitle: adapted.title,
          adaptedContentPreview: String(adapted.content || "").substring(0, 500),
          contentLength: String(adapted.content || "").length
        });
      } catch (err) {
        results.push({
          accountId: account.documentId,
          accountName: account.name,
          platform: platformType,
          error: err.message
        });
      }
    }
    return { articleId, articleTitle: article.title, results };
  }
});
const platformAdapters = {
  toutiao: {
    type: "toutiao",
    displayName: "头条",
    maxTitleLength: 30,
    maxContentLength: 2e4,
    supportsImage: true,
    supportsVideo: true,
    requiresCover: false,
    endpointTemplate: "https://open.toutiao.com/api/v1/article/create"
  },
  xiaohongshu: {
    type: "xiaohongshu",
    displayName: "小红书",
    maxTitleLength: 20,
    maxContentLength: 1e3,
    supportsImage: true,
    supportsVideo: false,
    requiresCover: true,
    endpointTemplate: "https://api.xiaohongshu.com/v1/note/create"
  },
  wechat: {
    type: "wechat",
    displayName: "公众号",
    maxTitleLength: 64,
    maxContentLength: 2e4,
    supportsImage: true,
    supportsVideo: true,
    requiresCover: true
    // 微信图文协议（draft/add、freepublish/submit）由 zhao-sso 执行，此处不再配置 endpoint
  },
  internal: {
    type: "internal",
    displayName: "内部渠道",
    maxTitleLength: 100,
    maxContentLength: 5e4,
    supportsImage: true,
    supportsVideo: true,
    requiresCover: false
  },
  custom: {
    type: "custom",
    displayName: "自定义渠道",
    maxTitleLength: 100,
    maxContentLength: 5e4,
    supportsImage: true,
    supportsVideo: true,
    requiresCover: false
  }
};
function getPlatformAdapter(type) {
  return platformAdapters[type];
}
function detectContentType(content) {
  if (!content) throw new Error("content 不能为空");
  if (content.videoUrl) return "video";
  if (Array.isArray(content.images) && content.images.length > 0) return "gallery";
  if (content.content || content.aiSummary || content.sourceTitle || content.article) return "article";
  throw new Error("无法识别 content 类型：缺少 videoUrl / images / article 字段");
}
const PLATFORM_CAPS = {
  toutiao: { article: true, video: false, gallery: false },
  // RPA 框架 input 是图文设计
  xiaohongshu: { article: true, video: false, gallery: false },
  // 同上
  douyin: { article: true, video: false, gallery: false },
  // OAuth server API 只有 article；video/gallery 走 h5_share 手动扫码
  bilibili: { article: true, video: true, gallery: false },
  // 本次补 RPA driver：专栏 + 视频投稿
  wechat: { article: true, video: false, gallery: false },
  // freepublish 只支持 article
  internal: { article: true, video: true, gallery: true },
  // 直接更新 status
  custom: { article: true, video: true, gallery: true }
  // 自定义接口透传
};
function validateContentForPlatform(content, contentType, platformType) {
  const errors = [];
  const caps = PLATFORM_CAPS[platformType] || {};
  if (!caps[contentType]) {
    errors.push(`平台 ${platformType} 暂不支持 ${contentType} 类型`);
    return { valid: false, errors };
  }
  if (contentType === "video") {
    if (!content.videoUrl) errors.push("video 类型必须提供 videoUrl");
    if (!content.title) errors.push("video 类型必须提供 title");
  }
  if (contentType === "gallery") {
    if (!Array.isArray(content.images) || content.images.length === 0) {
      errors.push("gallery 类型必须提供非空 images[]");
    }
    if (platformType === "xiaohongshu" && Array.isArray(content.images) && content.images.length < 3) {
      errors.push("小红书图集至少需要 3 张图片");
    }
    if (!content.title) errors.push("gallery 类型必须提供 title");
  }
  if (contentType === "article") {
    if (!content.title) errors.push("article 类型必须提供 title");
  }
  return { valid: errors.length === 0, errors };
}
const PublishErrors = {
  ARTICLE_NOT_READY: {
    code: "PUB_001",
    message: "文章未准备好发布，请先完成编辑"
  },
  ACCOUNT_NOT_FOUND: {
    code: "PUB_002",
    message: "发布账号不存在或已禁用"
  },
  PLATFORM_NOT_SUPPORTED: {
    code: "PUB_003",
    message: "该平台类型暂不支持发布"
  },
  API_ERROR: {
    code: "PUB_004",
    message: "外部平台API调用失败"
  },
  AUTH_ERROR: {
    code: "PUB_005",
    message: "API密钥无效或已过期"
  },
  CONTENT_TOO_LONG: {
    code: "PUB_006",
    message: "内容长度超过平台限制"
  },
  IMAGE_ERROR: {
    code: "PUB_007",
    message: "图片上传失败"
  },
  NETWORK_ERROR: {
    code: "PUB_008",
    message: "网络连接失败，请稍后重试"
  },
  OAUTH_TOKEN_EXPIRED: {
    code: "PUB_009",
    message: "账号授权已失效，请重新授权"
  },
  OAUTH_REFRESH_FAILED: {
    code: "PUB_010",
    message: "OAuth token 续期失败"
  },
  PLATFORM_RATE_LIMITED: {
    code: "PUB_011",
    message: "平台限流，请稍后再试"
  },
  PLATFORM_REJECTED: {
    code: "PUB_012",
    message: "平台审核拒绝"
  }
};
function identifyPublishError(error, platform2) {
  if (error.message?.includes("not ready") || error.message?.includes("未准备好")) {
    return PublishErrors.ARTICLE_NOT_READY;
  }
  if (error.message?.includes("account") || error.message?.includes("账号")) {
    return PublishErrors.ACCOUNT_NOT_FOUND;
  }
  if (error.message?.includes("platform") || error.message?.includes("平台")) {
    return { ...PublishErrors.PLATFORM_NOT_SUPPORTED, platform: platform2 };
  }
  if (error.message?.includes("401") || error.message?.includes("403") || error.message?.includes("auth")) {
    return { ...PublishErrors.AUTH_ERROR, platform: platform2 };
  }
  if (error.message?.includes("length") || error.message?.includes("长度")) {
    return { ...PublishErrors.CONTENT_TOO_LONG, platform: platform2 };
  }
  if (error.message?.includes("image") || error.message?.includes("图片")) {
    return { ...PublishErrors.IMAGE_ERROR, platform: platform2 };
  }
  if (error.message?.includes("network") || error.message?.includes("网络") || error.message?.includes("timeout")) {
    return PublishErrors.NETWORK_ERROR;
  }
  if (error.message?.includes("oauth") || error.message?.includes("token") || error.message?.includes("授权")) {
    return { ...PublishErrors.OAUTH_TOKEN_EXPIRED, platform: platform2 };
  }
  if (error.message?.includes("refresh")) {
    return { ...PublishErrors.OAUTH_REFRESH_FAILED, platform: platform2 };
  }
  if (error.message?.includes("429") || error.message?.includes("rate") || error.message?.includes("限流")) {
    return { ...PublishErrors.PLATFORM_RATE_LIMITED, platform: platform2 };
  }
  if (error.message?.includes("审核") || error.message?.includes("review") || error.message?.includes("audit")) {
    return { ...PublishErrors.PLATFORM_REJECTED, platform: platform2 };
  }
  return { ...PublishErrors.API_ERROR, platform: platform2 };
}
const CONTENT_UID$1 = {
  article: "plugin::zhao-studio.article-draft",
  video: "plugin::zhao-studio.publish-video",
  gallery: "plugin::zhao-studio.publish-gallery"
};
const channelAdapter = ({ strapi: strapi2 }) => ({
  async publish(content, account, contentType) {
    const resolvedType = contentType || detectContentType(content);
    const platformType = account.platform?.type || "custom";
    const validation = validateContentForPlatform(content, resolvedType, platformType);
    if (!validation.valid) {
      throw new Error(validation.errors.join("; "));
    }
    let accessToken;
    const oauthPlatforms = ["wechat", "douyin"];
    if (oauthPlatforms.includes(platformType)) {
      try {
        const oauthManager2 = strapi2.plugin("zhao-studio").service("oauth-manager");
        accessToken = await oauthManager2.ensureValidToken(account.documentId || account.id);
      } catch (err) {
        throw new Error(`平台 ${platformType} 需要 OAuth 授权，请在账号管理页完成授权后重试（${err.message}）`);
      }
    }
    try {
      switch (platformType) {
        case "toutiao":
          return await this.publishToToutiao(content, account, resolvedType, accessToken);
        case "xiaohongshu":
          return await this.publishToXiaohongshu(content, account, resolvedType, accessToken);
        case "wechat":
          return await this.publishToWechat(content, account, resolvedType, accessToken);
        case "douyin":
          return await this.publishToDouyin(content, account, resolvedType, accessToken);
        case "internal":
          return await this.publishToInternal(content, account, resolvedType);
        case "custom":
          return await this.publishToCustom(content, account, resolvedType, accessToken);
        case "bilibili":
          return await this.publishToBilibili(content, account, resolvedType);
        default:
          throw new Error(`暂不支持的平台类型: ${platformType}`);
      }
    } catch (error) {
      const publishError = identifyPublishError(error, platformType);
      throw new Error(publishError.message);
    }
  },
  async publishToToutiao(content, account, contentType, _accessToken) {
    if (contentType !== "article") {
      throw new Error(`头条 RPA 暂只支持 article 类型，当前 contentType=${contentType}`);
    }
    const rpaClient2 = strapi2.plugin("zhao-studio").service("rpa-client");
    const res = await rpaClient2.publishViaRPA({
      platform: "toutiao",
      accountId: account.documentId || account.id || account._id,
      title: content.title || "",
      content: content.content || content.aiSummary || "",
      coverImage: account.config?.coverImage || void 0,
      images: Array.isArray(account.config?.images) ? account.config.images : void 0
    });
    if (!res.success) {
      throw new Error(res.error || "头条 RPA 发布失败");
    }
    return { success: true, ...res, contentType };
  },
  async publishToXiaohongshu(content, account, contentType, _accessToken) {
    if (contentType !== "article") {
      throw new Error(`小红书 RPA 暂只支持 article 类型，当前 contentType=${contentType}`);
    }
    const rpaClient2 = strapi2.plugin("zhao-studio").service("rpa-client");
    const res = await rpaClient2.publishViaRPA({
      platform: "xiaohongshu",
      accountId: account.documentId || account.id || account._id,
      title: content.title || "",
      content: content.content || content.aiSummary || "",
      coverImage: account.config?.coverImage || void 0,
      images: Array.isArray(account.config?.images) ? account.config.images : void 0
    });
    if (!res.success) {
      throw new Error(res.error || "小红书 RPA 发布失败");
    }
    return { success: true, ...res, contentType };
  },
  async publishToBilibili(content, account, contentType, _accessToken) {
    if (contentType === "gallery") {
      throw new Error(`bilibili RPA 暂不支持 gallery 类型，当前 contentType=${contentType}`);
    }
    const rpaClient2 = strapi2.plugin("zhao-studio").service("rpa-client");
    const res = await rpaClient2.publishViaRPA({
      platform: "bilibili",
      accountId: account.documentId || account.id || account._id,
      title: content.title || "",
      content: content.content || content.aiSummary || "",
      coverImage: account.config?.coverImage || content.coverImage || void 0,
      images: Array.isArray(account.config?.images) ? account.config.images : void 0,
      videoUrl: contentType === "video" ? content.videoUrl : void 0
    });
    if (!res.success) {
      throw new Error(res.error || "bilibili RPA 发布失败");
    }
    return { success: true, ...res, contentType };
  },
  async publishToWechat(content, account, contentType, _accessToken) {
    if (contentType !== "article") {
      throw new Error(`公众号 freepublish 暂只支持 article 类型，当前 contentType=${contentType}`);
    }
    const ssoArticle = strapi2.plugin("zhao-sso")?.service("sso-wx-article");
    const ssoWx = strapi2.plugin("zhao-sso")?.service("sso-wechat");
    if (!ssoArticle?.create || !ssoWx?.getAccessToken) {
      throw new Error("公众号协议执行器不可用：请确认已启用 zhao-sso 插件");
    }
    const draft2 = await ssoArticle.create({
      title: content.title,
      author: content.author || content.sourceAuthor || "",
      digest: content.aiSummary || String(content.content || "").substring(0, 100),
      content: content.content || "",
      thumb_media_id: account.config?.mediaId || "",
      content_source_url: content.sourceUrl || ""
    });
    const draftMediaId = draft2.draft_id;
    if (!draftMediaId) {
      return { success: true, createdDraft: true, draftId: draftMediaId, error: "草稿已建立但无法自动发布（需人工确认 media_id）", contentType };
    }
    const wxToken = await ssoWx.getAccessToken("official_account");
    if (!wxToken) {
      return { success: true, createdDraft: true, draftId: draftMediaId, error: "草稿已建立但 access_token 不可用，无法自动发布", contentType };
    }
    let submitRes;
    try {
      const resp = await axios.post(
        `https://api.weixin.qq.com/cgi-bin/freepublish/submit?access_token=${wxToken}`,
        { media_id: draftMediaId },
        { headers: { "Content-Type": "application/json" }, timeout: 15e3 }
      );
      submitRes = resp.data;
    } catch (err) {
      return { success: true, createdDraft: true, draftId: draftMediaId, error: `草稿已建立但提交发布失败: ${err.message}`, contentType };
    }
    if (submitRes.errcode !== 0) {
      return { success: true, createdDraft: true, draftId: draftMediaId, error: `freepublish/submit 失败 errcode=${submitRes.errcode} errmsg=${submitRes.errmsg}`, contentType };
    }
    const publishId = submitRes.publish_id;
    return {
      success: true,
      externalId: publishId,
      publishId,
      contentType
    };
  },
  async publishToInternal(content, account, contentType) {
    const channelCode = account.config?.channelCode;
    const uid = CONTENT_UID$1[contentType];
    if (!uid) {
      throw new Error(`未知 contentType=${contentType}，无法映射 UID`);
    }
    await strapi2.documents(uid).update({
      documentId: content.documentId,
      data: {
        status: "published",
        publishedAt: /* @__PURE__ */ new Date()
      }
    });
    let accessUrl;
    switch (contentType) {
      case "article":
        accessUrl = `/api/zhao-studio/articles/${content.documentId}`;
        break;
      case "video":
        accessUrl = content.videoUrl || `/api/zhao-studio/videos/${content.documentId}`;
        break;
      case "gallery":
        accessUrl = `/api/zhao-studio/galleries/${content.documentId}`;
        break;
      default:
        accessUrl = "";
    }
    return {
      success: true,
      externalId: content.documentId,
      accessUrl,
      channelCode,
      contentType
    };
  },
  async publishToCustom(content, account, contentType, _accessToken) {
    if (contentType === "video") {
      const uid = CONTENT_UID$1.video;
      await strapi2.documents(uid).update({
        documentId: content.documentId,
        data: { status: "published", publishedAt: /* @__PURE__ */ new Date() }
      });
      return {
        success: true,
        externalId: content.documentId,
        accessUrl: content.videoUrl,
        contentType,
        custom: true
      };
    }
    if (contentType === "gallery") {
      const uid = CONTENT_UID$1.gallery;
      await strapi2.documents(uid).update({
        documentId: content.documentId,
        data: { status: "published", publishedAt: /* @__PURE__ */ new Date() }
      });
      return {
        success: true,
        externalId: content.documentId,
        accessUrl: `/api/zhao-studio/galleries/${content.documentId}`,
        contentType,
        custom: true
      };
    }
    const endpoint = account.config?.endpoint;
    if (!endpoint) {
      throw new Error("自定义渠道未配置endpoint");
    }
    const response = await axios.post(
      endpoint,
      {
        title: content.title,
        content: content.content,
        sourceUrl: content.sourceUrl,
        author: content.author,
        publishedAt: /* @__PURE__ */ new Date()
      },
      {
        headers: {
          "Authorization": `Bearer ${account.config?.apiKey}`,
          "Content-Type": "application/json"
        },
        timeout: 3e4
      }
    );
    return {
      success: response.data.success || response.data.code === 0,
      externalId: response.data.id || response.data.externalId,
      error: response.data.message || response.data.error,
      contentType
    };
  },
  generateDouyinShareSchema({
    clientKey,
    ticket,
    videoPath,
    title,
    customCoverImageUrl
  }) {
    const nonceStr = Math.random().toString(36).slice(2) + Date.now().toString(36);
    const timestamp = Math.floor(Date.now() / 1e3).toString();
    const kv = {
      ticket,
      timestamp,
      nonce_str: nonceStr
    };
    const sortedKeys = Object.keys(kv).sort();
    const queryStr = sortedKeys.map((k) => `${k}=${kv[k]}`).join("&");
    const signature = crypto__namespace.createHash("md5").update(queryStr).digest("hex");
    const params = new URLSearchParams({
      share_type: "h5",
      client_key: clientKey,
      nonce_str: nonceStr,
      timestamp,
      signature,
      title
    });
    if (videoPath) params.set("video_path", videoPath);
    if (customCoverImageUrl) params.set("custom_cover_image_url", customCoverImageUrl);
    return `snssdk1128://openplatform/share?${params.toString()}`;
  },
  async getDouyinTicket(clientKey, clientSecret) {
    const tokenResp = await axios.post(
      "https://open.douyin.com/oauth/client_token/",
      { client_key: clientKey, client_secret: clientSecret, grant_type: "client_credential" },
      { headers: { "Content-Type": "application/json" }, timeout: 1e4 }
    );
    const clientToken = tokenResp.data?.data?.access_token;
    if (!clientToken) throw new Error(`douyin client_token 获取失败: ${JSON.stringify(tokenResp.data)}`);
    const ticketResp = await axios.get("https://open.douyin.com/open/getticket/", {
      headers: { "access-token": clientToken },
      timeout: 1e4
    });
    const ticket = ticketResp.data?.data?.ticket;
    if (!ticket) throw new Error(`douyin open_ticket 获取失败: ${JSON.stringify(ticketResp.data)}`);
    return ticket;
  },
  async publishToDouyin(content, account, contentType, _accessToken) {
    if (contentType !== "article") {
      throw new Error(`douyin H5 分享 schema 暂只支持 article 类型，当前 contentType=${contentType}`);
    }
    const cfg = strapi2.plugin("zhao-studio").config()?.publish?.platforms?.douyin || {};
    const clientKey = cfg.clientKey || process.env.DOUYIN_CLIENT_KEY;
    const clientSecret = cfg.clientSecret || process.env.DOUYIN_CLIENT_SECRET;
    if (!clientKey || !clientSecret) {
      throw new Error("未配置抖音 clientKey/clientSecret，无法生成分享 schema");
    }
    const ticket = await this.getDouyinTicket(clientKey, clientSecret);
    const videoPath = content.videoPath || content.videoUrl || content.coverImage;
    const schema2 = this.generateDouyinShareSchema({
      clientKey,
      ticket,
      videoPath,
      title: content.title || "",
      customCoverImageUrl: content.coverImage
    });
    return {
      success: true,
      publish_mode: "h5_share",
      schema: schema2,
      contentType
    };
  },
  async adaptContent(content, platformType) {
    const adapter2 = getPlatformAdapter(platformType);
    if (!adapter2) {
      return content;
    }
    let adaptedTitle = content.title;
    if (adaptedTitle && adaptedTitle.length > adapter2.maxTitleLength) {
      adaptedTitle = adaptedTitle.substring(0, adapter2.maxTitleLength);
    }
    let adaptedContent = content.content;
    if (adaptedContent && adaptedContent.length > adapter2.maxContentLength) {
      adaptedContent = adaptedContent.substring(0, adapter2.maxContentLength);
    }
    return {
      ...content,
      title: adaptedTitle,
      content: adaptedContent
    };
  },
  async checkExternalStatus(record) {
    const account = await strapi2.documents("plugin::zhao-studio.publish-account").findOne({ documentId: record.account?.documentId || record.account, populate: { platform: true } });
    if (!account) return { deleted: false };
    const platformType = account.platform?.type;
    if (!platformType || platformType === "internal" || platformType === "custom") {
      return { deleted: false };
    }
    if (platformType === "wechat" && record.externalId) {
      try {
        const ssoWx = strapi2.plugin("zhao-sso")?.service("sso-wechat");
        if (!ssoWx?.getAccessToken) {
          strapi2.log.warn("[zhao-studio] checkExternalStatus wechat: zhao-sso 不可用，跳过");
          return { deleted: false };
        }
        const wxToken = await ssoWx.getAccessToken("official_account");
        if (!wxToken) return { deleted: false };
        const resp = await axios.get(
          `https://api.weixin.qq.com/cgi-bin/freepublish/getarticle`,
          { params: { access_token: wxToken, article_id: record.externalId }, timeout: 15e3 }
        );
        const data2 = resp.data;
        if (data2.errcode === 40007) {
          return { deleted: true, status: "wechat_article_deleted" };
        }
        if (data2.errcode && data2.errcode !== 0) {
          strapi2.log.warn(`[zhao-studio] checkExternalStatus wechat: errcode=${data2.errcode} errmsg=${data2.errmsg}`);
          return { deleted: false };
        }
        return { deleted: false, status: "published" };
      } catch (err) {
        strapi2.log.warn(`[zhao-studio] checkExternalStatus wechat: ${err.message}`);
        return { deleted: false };
      }
    }
    return { deleted: false };
  }
});
const internalApi = ({ strapi: strapi2 }) => ({
  async listArticles(filters2) {
    const { channel, category, tag, page = 1, pageSize = 20 } = filters2;
    const baseFilters = { status: "published" };
    if (category) {
      baseFilters.category = category;
    }
    if (channel) {
      const channelRecords = await strapi2.documents("plugin::zhao-studio.publish-record").findMany({
        filters: {
          status: "success"
        }
      });
      const accountIds = [];
      for (const record of channelRecords) {
        const account = await strapi2.documents("plugin::zhao-studio.publish-account").findOne({ documentId: record.account?.documentId || record.account });
        if (account && account.config?.channelCode === channel) {
          accountIds.push(record.article?.documentId || record.article);
        }
      }
      if (accountIds.length > 0) {
        baseFilters.documentId = { $in: accountIds };
      } else {
        return [];
      }
    }
    if (tag) {
      try {
        const tagIndices = await strapi2.plugin("zhao-tag").service("tag-index").searchByTag(tag, "article-draft");
        const taggedArticleIds = tagIndices.map((index2) => index2.targetId);
        if (taggedArticleIds.length > 0) {
          if (baseFilters.documentId) {
            baseFilters.documentId = {
              $in: baseFilters.documentId.$in.filter((id) => taggedArticleIds.includes(id))
            };
          } else {
            baseFilters.documentId = { $in: taggedArticleIds };
          }
        } else {
          return [];
        }
      } catch (error) {
      }
    }
    const articles = await strapi2.documents("plugin::zhao-studio.article-draft").findMany({
      filters: baseFilters,
      page,
      pageSize,
      sort: "publishedAt:desc"
    });
    return articles;
  },
  async getArticle(articleId) {
    const article = await strapi2.documents("plugin::zhao-studio.article-draft").findOne({ documentId: articleId });
    if (!article || article.status !== "published") {
      throw new Error("文章不存在或未发布");
    }
    const records = await strapi2.documents("plugin::zhao-studio.publish-record").findMany({
      filters: {
        article: articleId,
        status: "success"
      }
    });
    const publishAccounts = [];
    for (const record of records) {
      const account = await strapi2.documents("plugin::zhao-studio.publish-account").findOne({ documentId: record.account?.documentId || record.account });
      if (account) {
        publishAccounts.push({
          platform: account.platform?.type,
          accountName: account.name,
          externalId: record.externalId
        });
      }
    }
    return {
      ...article,
      publishAccounts
    };
  },
  async searchArticles(query, filters2) {
    const { page = 1, pageSize = 20 } = filters2;
    const articles = await strapi2.documents("plugin::zhao-studio.article-draft").findMany({
      filters: {
        status: "published",
        $or: [
          { title: { $contains: query } },
          { content: { $contains: query } }
        ]
      },
      page,
      pageSize,
      sort: "publishedAt:desc"
    });
    return articles;
  },
  async getCategories() {
    const articles = await strapi2.documents("plugin::zhao-studio.article-draft").findMany({
      filters: { status: "published" }
    });
    const categories = articles.map((article) => article.category).filter((category) => category && category.trim() !== "");
    return [...new Set(categories)];
  },
  async getChannels() {
    const accounts = await strapi2.documents("plugin::zhao-studio.publish-account").findMany({
      filters: {
        isActive: true,
        platform: { type: "internal" }
      }
    });
    const channels = accounts.map((account) => account.config?.channelCode).filter((channel) => channel && channel.trim() !== "");
    return [...new Set(channels)];
  }
});
const statusSync = ({ strapi: strapi2 }) => ({
  async syncPublishStatus(articleId) {
    const records = await strapi2.documents("plugin::zhao-studio.publish-record").findMany({
      filters: { article: articleId }
    });
    if (records.length === 0) {
      return;
    }
    const channelAdapter2 = strapi2.plugin("zhao-studio").service("channel-adapter");
    let successCount = 0;
    let failedCount = 0;
    for (const record of records) {
      if (record.status === "success") {
        const externalStatus = await channelAdapter2.checkExternalStatus(record);
        if (externalStatus.deleted) {
          await strapi2.documents("plugin::zhao-studio.publish-record").update({
            documentId: record.documentId,
            data: {
              status: "failed",
              error: "外部平台文章已删除"
            }
          });
          failedCount++;
        } else {
          successCount++;
        }
      } else if (record.status === "failed") {
        failedCount++;
      } else ;
    }
    const article = await strapi2.documents("plugin::zhao-studio.article-draft").findOne({ documentId: articleId });
    if (article) {
      let newStatus = article.status;
      if (successCount > 0 && failedCount === 0) {
        newStatus = "published";
      } else if (successCount > 0 && failedCount > 0) {
        newStatus = "published";
      } else if (failedCount === records.length) {
        newStatus = "ready";
      }
      await strapi2.documents("plugin::zhao-studio.article-draft").update({
        documentId: articleId,
        data: { status: newStatus }
      });
    }
  },
  async syncAllPendingRecords() {
    const pendingRecords = await strapi2.documents("plugin::zhao-studio.publish-record").findMany({
      filters: { status: "pending" }
    });
    let synced = 0;
    let failed = 0;
    for (const record of pendingRecords) {
      try {
        const publishService = strapi2.plugin("zhao-studio").service("publish");
        await publishService.retryPublish(record.documentId);
        synced++;
      } catch (error) {
        failed++;
      }
    }
    return { synced, failed };
  },
  async cleanupOldRecords(days) {
    const cutoffDate = /* @__PURE__ */ new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    const oldRecords = await strapi2.documents("plugin::zhao-studio.publish-record").findMany({
      filters: {
        status: "failed",
        publishedAt: { $lt: cutoffDate }
      }
    });
    let deleted = 0;
    for (const record of oldRecords) {
      await strapi2.documents("plugin::zhao-studio.publish-record").delete({ documentId: record.documentId });
      deleted++;
    }
    return { deleted };
  }
});
function parseUserAgent(userAgent) {
  const result = {
    browser: "Unknown",
    browserVersion: "",
    os: "Unknown",
    osVersion: "",
    deviceType: "desktop",
    platform: ""
  };
  if (!userAgent) {
    return result;
  }
  if (userAgent.includes("Edg/") || userAgent.includes("Edge/")) {
    result.browser = "Edge";
    const match = userAgent.match(/Edg(?:e)?\/(\d+\.\d+)/);
    if (match) result.browserVersion = match[1];
  } else if (userAgent.includes("Chrome")) {
    result.browser = "Chrome";
    const match = userAgent.match(/Chrome\/(\d+\.\d+)/);
    if (match) result.browserVersion = match[1];
  } else if (userAgent.includes("Safari")) {
    result.browser = "Safari";
    const match = userAgent.match(/Version\/(\d+\.\d+)/);
    if (match) result.browserVersion = match[1];
  } else if (userAgent.includes("Firefox")) {
    result.browser = "Firefox";
    const match = userAgent.match(/Firefox\/(\d+\.\d+)/);
    if (match) result.browserVersion = match[1];
  } else if (userAgent.includes("MSIE") || userAgent.includes("Trident")) {
    result.browser = "IE";
    const match = userAgent.match(/(?:MSIE|rv:)(\d+\.\d+)/);
    if (match) result.browserVersion = match[1];
  }
  if (userAgent.includes("Android")) {
    result.os = "Android";
    const match = userAgent.match(/Android (\d+\.\d+)/);
    if (match) result.osVersion = match[1];
  } else if (userAgent.includes("iPhone") || userAgent.includes("iPad")) {
    result.os = "iOS";
    const match = userAgent.match(/OS (\d+[._]\d+)/);
    if (match) result.osVersion = match[1].replace("_", ".");
  } else if (userAgent.includes("Windows")) {
    result.os = "Windows";
    if (userAgent.includes("Windows NT 10")) result.osVersion = "10";
    else if (userAgent.includes("Windows NT 6.3")) result.osVersion = "8.1";
    else if (userAgent.includes("Windows NT 6.2")) result.osVersion = "8";
    else if (userAgent.includes("Windows NT 6.1")) result.osVersion = "7";
  } else if (userAgent.includes("Mac OS X")) {
    result.os = "MacOS";
    const match = userAgent.match(/Mac OS X (\d+[._]\d+)/);
    if (match) result.osVersion = match[1].replace("_", ".");
  } else if (userAgent.includes("Linux")) {
    result.os = "Linux";
  }
  if (userAgent.includes("Tablet") || userAgent.includes("iPad")) {
    result.deviceType = "tablet";
  } else if (userAgent.includes("Mobile") || userAgent.includes("iPhone") || userAgent.includes("Android")) {
    result.deviceType = "mobile";
  } else {
    result.deviceType = "desktop";
  }
  if (userAgent.includes("iPhone")) {
    result.platform = "iPhone";
  } else if (userAgent.includes("iPad")) {
    result.platform = "iPad";
  } else if (userAgent.includes("Android")) {
    result.platform = "Linux armv8l";
  } else if (userAgent.includes("Windows")) {
    result.platform = "Win32";
  } else if (userAgent.includes("Mac")) {
    result.platform = "MacIntel";
  } else if (userAgent.includes("Linux")) {
    result.platform = "Linux x86_64";
  }
  return result;
}
const IP_API_URL = "http://ip-api.com/json/";
async function parseIpLocation(ip) {
  const result = {
    country: "",
    city: ""
  };
  if (!ip || ip === "127.0.0.1" || ip.startsWith("192.168.") || ip.startsWith("10.") || ip.startsWith("172.")) {
    return result;
  }
  try {
    const response = await axios.get(`${IP_API_URL}${ip}`, {
      timeout: 5e3
    });
    if (response.data && response.data.status === "success") {
      result.country = response.data.country || "";
      result.city = response.data.city || "";
    }
  } catch (error) {
  }
  return result;
}
function extractReferrerDomain(referrer) {
  if (!referrer) {
    return "";
  }
  try {
    const url = new URL(referrer);
    return url.hostname || "";
  } catch {
    return "";
  }
}
const resolveVariantId = async (strapi2, documentId) => {
  if (!documentId) return null;
  try {
    const vs = await strapi2.documents("plugin::zhao-studio.ab-variant").findMany({
      filters: { documentId },
      limit: 1
    });
    return vs?.[0]?.id ?? null;
  } catch {
    return null;
  }
};
const analytics = ({ strapi: strapi2 }) => ({
  async trackPageView(data2) {
    const uaInfo = parseUserAgent(data2.userAgent);
    const ipInfo = await parseIpLocation(data2.ip);
    const referrerDomain = extractReferrerDomain(data2.referrer);
    let promoChannelCode = "";
    try {
      const tags = await strapi2.documents("plugin::zhao-track.source-tag").findMany({
        filters: { tagId: data2.sessionId },
        populate: { promoCampaign: { populate: { channel: true } } },
        limit: 1
      });
      if (tags && tags.length > 0 && tags[0].promoCampaign?.channel) {
        promoChannelCode = tags[0].promoCampaign.channel.code || "";
      }
    } catch {
    }
    const log = await strapi2.documents("plugin::zhao-studio.browser-log").create({
      data: {
        eventType: "page-view",
        article: data2.articleId,
        sessionId: data2.sessionId,
        userId: data2.userId,
        isRegistered: !!data2.userId,
        userAgent: data2.userAgent,
        platform: uaInfo.platform,
        browser: uaInfo.browser,
        browserVersion: uaInfo.browserVersion,
        os: uaInfo.os,
        osVersion: uaInfo.osVersion,
        deviceType: uaInfo.deviceType,
        screenWidth: data2.screen?.width,
        screenHeight: data2.screen?.height,
        language: data2.language,
        ip: data2.ip,
        country: ipInfo.country,
        city: ipInfo.city,
        referrer: data2.referrer,
        referrerDomain,
        promoChannelCode,
        abVariant: await resolveVariantId(strapi2, data2.abVariant),
        timestamp: /* @__PURE__ */ new Date()
      }
    });
    return log;
  },
  // 邀请链接打开埋点（SSO 登录页带 invite_code 时上报）：
  // 与 page-view 分口径（eventType='invite-view'），用于统计每码打开数并
  // 与 sso_invite_usages（注册转化）拼接「打开 → 注册」漏斗；appCode 区分来源应用
  async trackInviteView(data2) {
    const uaInfo = parseUserAgent(data2.userAgent);
    const ipInfo = await parseIpLocation(data2.ip);
    const referrerDomain = extractReferrerDomain(data2.referrer);
    const log = await strapi2.documents("plugin::zhao-studio.browser-log").create({
      data: {
        eventType: "invite-view",
        sessionId: data2.sessionId,
        userAgent: data2.userAgent,
        platform: uaInfo.platform,
        browser: uaInfo.browser,
        browserVersion: uaInfo.browserVersion,
        os: uaInfo.os,
        osVersion: uaInfo.osVersion,
        deviceType: uaInfo.deviceType,
        screenWidth: data2.screen?.width,
        screenHeight: data2.screen?.height,
        language: data2.language,
        ip: data2.ip,
        country: ipInfo.country,
        city: ipInfo.city,
        referrer: data2.referrer,
        referrerDomain,
        inviteCode: data2.inviteCode || "",
        appCode: data2.appCode || "",
        timestamp: /* @__PURE__ */ new Date()
      }
    });
    return log;
  },
  async trackAdClick(data2) {
    const adSlot2 = await strapi2.documents("plugin::zhao-studio.ad-slot").findOne({ documentId: data2.adSlotId });
    if (!adSlot2 || !adSlot2.isActive) {
      throw new Error("广告位不存在或已禁用");
    }
    const uaInfo = parseUserAgent(data2.userAgent);
    const ipInfo = await parseIpLocation(data2.ip);
    let promoChannelCode = "";
    try {
      const tags = await strapi2.documents("plugin::zhao-track.source-tag").findMany({
        filters: { tagId: data2.sessionId },
        populate: { promoCampaign: { populate: { channel: true } } },
        limit: 1
      });
      if (tags && tags.length > 0 && tags[0].promoCampaign?.channel) {
        promoChannelCode = tags[0].promoCampaign.channel.code || "";
      }
    } catch {
    }
    const log = await strapi2.documents("plugin::zhao-studio.browser-log").create({
      data: {
        eventType: "ad-click",
        article: data2.articleId,
        adSlot: adSlot2.id,
        sessionId: data2.sessionId,
        userId: data2.userId,
        isRegistered: !!data2.userId,
        userAgent: data2.userAgent,
        platform: uaInfo.platform,
        browser: uaInfo.browser,
        browserVersion: uaInfo.browserVersion,
        os: uaInfo.os,
        osVersion: uaInfo.osVersion,
        deviceType: uaInfo.deviceType,
        ip: data2.ip,
        country: ipInfo.country,
        city: ipInfo.city,
        promoChannelCode,
        abVariant: await resolveVariantId(strapi2, data2.abVariant),
        timestamp: /* @__PURE__ */ new Date()
      }
    });
    return log;
  },
  async trackReadBehavior(data2) {
    const log = await strapi2.documents("plugin::zhao-studio.browser-log").create({
      data: {
        eventType: "read-duration",
        article: data2.articleId,
        sessionId: data2.sessionId,
        readDuration: data2.readDuration,
        scrollDepth: data2.scrollDepth,
        timestamp: /* @__PURE__ */ new Date()
      }
    });
    return log;
  },
  async trackUserRegister(data2) {
    const logs = await strapi2.documents("plugin::zhao-studio.browser-log").findMany({
      filters: { sessionId: data2.sessionId }
    });
    for (const log of logs) {
      await strapi2.documents("plugin::zhao-studio.browser-log").update({
        documentId: log.documentId,
        data: {
          userId: data2.userId,
          isRegistered: true,
          registeredAt: data2.registeredAt
        }
      });
    }
    const registerLog = await strapi2.documents("plugin::zhao-studio.browser-log").create({
      data: {
        eventType: "user-register",
        sessionId: data2.sessionId,
        userId: data2.userId,
        isRegistered: true,
        registeredAt: data2.registeredAt,
        timestamp: /* @__PURE__ */ new Date()
      }
    });
    return registerLog;
  },
  // 广告位租户隔离辅助
  _adSlotInScope(record, siteDocumentId) {
    if (!siteDocumentId) return true;
    if (!record) return false;
    const s = record.site;
    const docId = typeof s === "object" ? s?.documentId : void 0;
    return docId === siteDocumentId;
  },
  async listAdSlots(opts = {}) {
    const filters2 = {};
    if (!opts.isAdmin && opts.siteDocumentId) {
      filters2.site = { documentId: { $eq: opts.siteDocumentId } };
    }
    const adSlots = await strapi2.documents("plugin::zhao-studio.ad-slot").findMany({ filters: filters2, populate: { site: true } });
    return adSlots;
  },
  async createAdSlot(data2, opts = {}) {
    const payload = { ...data2 };
    if (!opts.isAdmin && opts.siteDocumentId && !payload.site) payload.site = opts.siteDocumentId;
    const adSlot2 = await strapi2.documents("plugin::zhao-studio.ad-slot").create({ data: payload });
    return adSlot2;
  },
  async findAdSlot(id) {
    return await strapi2.documents("plugin::zhao-studio.ad-slot").findOne({ documentId: id, populate: { site: true } });
  },
  async updateAdSlot(id, data2, opts = {}) {
    if (!opts.isAdmin) {
      const existing = await this.findAdSlot(id);
      if (!this._adSlotInScope(existing, opts.siteDocumentId)) return null;
      const payload = { ...data2 };
      delete payload.site;
      return await strapi2.documents("plugin::zhao-studio.ad-slot").update({ documentId: id, data: payload });
    }
    return await strapi2.documents("plugin::zhao-studio.ad-slot").update({ documentId: id, data: data2 });
  },
  async deleteAdSlot(id, opts = {}) {
    if (!opts.isAdmin) {
      const existing = await this.findAdSlot(id);
      if (!this._adSlotInScope(existing, opts.siteDocumentId)) return false;
    }
    await strapi2.documents("plugin::zhao-studio.ad-slot").delete({ documentId: id });
    return true;
  },
  async getOverview(params) {
    const summaries = await strapi2.documents("plugin::zhao-studio.stat-summary").findMany({
      filters: {
        date: { $gte: params.startDate, $lte: params.endDate },
        summaryType: "global-daily"
      }
    });
    const totalPv = summaries.reduce((sum, s) => sum + (s.pv || 0), 0);
    const totalUv = summaries.reduce((sum, s) => sum + (s.uv || 0), 0);
    const totalClicks = summaries.reduce((sum, s) => sum + (s.clickCount || 0), 0);
    const avgReadDuration = summaries.length > 0 ? summaries.reduce((sum, s) => sum + (s.avgReadDuration || 0), 0) / summaries.length : 0;
    return {
      pv: totalPv,
      uv: totalUv,
      clickCount: totalClicks,
      clickRate: totalPv > 0 ? totalClicks / totalPv * 100 : 0,
      avgReadDuration
    };
  },
  async getArticleStats(params) {
    const filters2 = {
      date: { $gte: params.startDate, $lte: params.endDate },
      summaryType: "article-daily"
    };
    if (params.articleId) {
      filters2.article = params.articleId;
    }
    const summaries = await strapi2.documents("plugin::zhao-studio.stat-summary").findMany({ filters: filters2 });
    return summaries;
  },
  async getAdSlotStats(params) {
    const filters2 = {
      date: { $gte: params.startDate, $lte: params.endDate },
      summaryType: "ad-slot-daily"
    };
    if (params.adSlotId) {
      filters2.adSlot = params.adSlotId;
    }
    const summaries = await strapi2.documents("plugin::zhao-studio.stat-summary").findMany({ filters: filters2 });
    return summaries;
  },
  async getDeviceStats(params) {
    const summaries = await strapi2.documents("plugin::zhao-studio.stat-summary").findMany({
      filters: {
        date: { $gte: params.startDate, $lte: params.endDate },
        summaryType: "device-daily"
      }
    });
    return summaries;
  },
  async getRegionStats(params) {
    const summaries = await strapi2.documents("plugin::zhao-studio.stat-summary").findMany({
      filters: {
        date: { $gte: params.startDate, $lte: params.endDate },
        summaryType: "region-daily"
      }
    });
    return summaries;
  },
  async getUserStats(params) {
    const registerLogs = await strapi2.documents("plugin::zhao-studio.browser-log").findMany({
      filters: {
        eventType: "user-register",
        timestamp: { $gte: params.startDate, $lte: params.endDate }
      }
    });
    const allLogs = await strapi2.documents("plugin::zhao-studio.browser-log").findMany({
      filters: {
        eventType: "page-view",
        timestamp: { $gte: params.startDate, $lte: params.endDate }
      }
    });
    const registeredCount = allLogs.filter((log) => log.isRegistered).length;
    const totalCount = allLogs.length;
    return {
      registerCount: registerLogs.length,
      registeredRatio: totalCount > 0 ? registeredCount / totalCount * 100 : 0
    };
  },
  async cleanupOldLogs(days) {
    const cutoffDate = /* @__PURE__ */ new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    const oldLogs = await strapi2.documents("plugin::zhao-studio.browser-log").findMany({
      filters: {
        timestamp: { $lt: cutoffDate }
      }
    });
    let deleted = 0;
    for (const log of oldLogs) {
      await strapi2.documents("plugin::zhao-studio.browser-log").delete({
        documentId: log.documentId
      });
      deleted++;
    }
    return { deleted };
  }
});
const aggregation = ({ strapi: strapi2 }) => ({
  async aggregateArticleDaily(date) {
    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);
    const pageViews = await strapi2.documents("plugin::zhao-studio.browser-log").findMany({
      filters: {
        eventType: "page-view",
        timestamp: { $gte: startDate, $lte: endDate }
      }
    });
    const articleGroups = {};
    for (const log of pageViews) {
      const articleId = log.article?.documentId || log.article;
      if (articleId) {
        if (!articleGroups[articleId]) {
          articleGroups[articleId] = [];
        }
        articleGroups[articleId].push(log);
      }
    }
    const readLogs = await strapi2.documents("plugin::zhao-studio.browser-log").findMany({
      filters: {
        eventType: "read-duration",
        timestamp: { $gte: startDate, $lte: endDate }
      }
    });
    for (const [articleId, logs] of Object.entries(articleGroups)) {
      const pv = logs.length;
      const uv = new Set(logs.map((l) => l.sessionId)).size;
      const articleReadLogs = readLogs.filter(
        (l) => (l.article?.documentId || l.article) === articleId
      );
      const avgReadDuration = articleReadLogs.length > 0 ? articleReadLogs.reduce((sum, l) => sum + (l.readDuration || 0), 0) / articleReadLogs.length : 0;
      const avgScrollDepth = articleReadLogs.length > 0 ? articleReadLogs.reduce((sum, l) => sum + (l.scrollDepth || 0), 0) / articleReadLogs.length : 0;
      await strapi2.documents("plugin::zhao-studio.stat-summary").create({
        data: {
          date: startDate,
          article: articleId,
          summaryType: "article-daily",
          pv,
          uv,
          avgReadDuration,
          avgScrollDepth
        }
      });
    }
  },
  async aggregateAdSlotDaily(date) {
    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);
    const adClicks = await strapi2.documents("plugin::zhao-studio.browser-log").findMany({
      filters: {
        eventType: "ad-click",
        timestamp: { $gte: startDate, $lte: endDate }
      }
    });
    const adSlotGroups = {};
    for (const log of adClicks) {
      const adSlotId = log.adSlot?.documentId || log.adSlot;
      if (adSlotId) {
        if (!adSlotGroups[adSlotId]) {
          adSlotGroups[adSlotId] = [];
        }
        adSlotGroups[adSlotId].push(log);
      }
    }
    const pageViews = await strapi2.documents("plugin::zhao-studio.browser-log").findMany({
      filters: {
        eventType: "page-view",
        timestamp: { $gte: startDate, $lte: endDate }
      }
    });
    const totalPv = pageViews.length;
    for (const [adSlotId, logs] of Object.entries(adSlotGroups)) {
      const clickCount = logs.length;
      const clickRate = totalPv > 0 ? clickCount / totalPv * 100 : 0;
      await strapi2.documents("plugin::zhao-studio.stat-summary").create({
        data: {
          date: startDate,
          adSlot: adSlotId,
          summaryType: "ad-slot-daily",
          clickCount,
          clickRate
        }
      });
    }
  },
  async aggregateGlobalDaily(date) {
    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);
    const pageViews = await strapi2.documents("plugin::zhao-studio.browser-log").findMany({
      filters: {
        eventType: "page-view",
        timestamp: { $gte: startDate, $lte: endDate }
      }
    });
    const pv = pageViews.length;
    const uv = new Set(pageViews.map((l) => l.sessionId)).size;
    const adClicks = await strapi2.documents("plugin::zhao-studio.browser-log").findMany({
      filters: {
        eventType: "ad-click",
        timestamp: { $gte: startDate, $lte: endDate }
      }
    });
    const clickCount = adClicks.length;
    const clickRate = pv > 0 ? clickCount / pv * 100 : 0;
    const readLogs = await strapi2.documents("plugin::zhao-studio.browser-log").findMany({
      filters: {
        eventType: "read-duration",
        timestamp: { $gte: startDate, $lte: endDate }
      }
    });
    const avgReadDuration = readLogs.length > 0 ? readLogs.reduce((sum, l) => sum + (l.readDuration || 0), 0) / readLogs.length : 0;
    const avgScrollDepth = readLogs.length > 0 ? readLogs.reduce((sum, l) => sum + (l.scrollDepth || 0), 0) / readLogs.length : 0;
    await strapi2.documents("plugin::zhao-studio.stat-summary").create({
      data: {
        date: startDate,
        summaryType: "global-daily",
        pv,
        uv,
        clickCount,
        clickRate,
        avgReadDuration,
        avgScrollDepth
      }
    });
  },
  async aggregateDeviceDaily(date) {
    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);
    const pageViews = await strapi2.documents("plugin::zhao-studio.browser-log").findMany({
      filters: {
        eventType: "page-view",
        timestamp: { $gte: startDate, $lte: endDate }
      }
    });
    const deviceStats = {
      desktop: 0,
      mobile: 0,
      tablet: 0
    };
    for (const log of pageViews) {
      const deviceType = log.deviceType || "desktop";
      deviceStats[deviceType] = (deviceStats[deviceType] || 0) + 1;
    }
    await strapi2.documents("plugin::zhao-studio.stat-summary").create({
      data: {
        date: startDate,
        summaryType: "device-daily",
        deviceStats
      }
    });
  },
  async aggregateRegionDaily(date) {
    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);
    const pageViews = await strapi2.documents("plugin::zhao-studio.browser-log").findMany({
      filters: {
        eventType: "page-view",
        timestamp: { $gte: startDate, $lte: endDate }
      }
    });
    const regionStats = {};
    for (const log of pageViews) {
      const country = log.country || "Unknown";
      const city = log.city || "Unknown";
      const key = `${country}/${city}`;
      regionStats[key] = (regionStats[key] || 0) + 1;
    }
    await strapi2.documents("plugin::zhao-studio.stat-summary").create({
      data: {
        date: startDate,
        summaryType: "region-daily",
        regionStats
      }
    });
  },
  async runDailyAggregation() {
    const yesterday = /* @__PURE__ */ new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);
    try {
      await this.aggregateArticleDaily(yesterday);
      await this.aggregateAdSlotDaily(yesterday);
      await this.aggregateGlobalDaily(yesterday);
      await this.aggregateDeviceDaily(yesterday);
      await this.aggregateRegionDaily(yesterday);
      return { success: true, date: yesterday };
    } catch (error) {
      return { success: false, error: error.message, date: yesterday };
    }
  }
});
const UID = "plugin::zhao-studio.sync-event";
const DRAFT_UID = "plugin::zhao-studio.article-draft";
const syncEvent$1 = ({ strapi: strapi2 }) => ({
  // ===== 查询 =====
  async list(siteId, query = {}) {
    const { eventStatus, sourceContentType, page = 1, pageSize = 20 } = query;
    const filters2 = { site: siteId };
    if (eventStatus) filters2.eventStatus = eventStatus;
    if (sourceContentType) filters2.sourceContentType = sourceContentType;
    return strapi2.db.query(UID).findMany({
      where: filters2,
      limit: Number(pageSize),
      offset: (Number(page) - 1) * Number(pageSize),
      orderBy: { createdAt: "DESC" },
      populate: ["targetDraftId"]
    });
  },
  async findOne(siteId, documentId) {
    return strapi2.db.query(UID).findOne({
      where: { site: siteId, documentId },
      populate: ["targetDraftId"]
    });
  },
  // ===== 处理 =====
  async resolve(siteId, documentId, body) {
    const event = await strapi2.db.query(UID).findOne({
      where: { site: siteId, documentId }
    });
    if (!event) throw new Error("Sync event not found");
    const { action, draftId, resolvedBy } = body;
    const now = /* @__PURE__ */ new Date();
    let updateData;
    if (action === "create") {
      const payload = event.eventPayload || {};
      const draft2 = await strapi2.db.query(DRAFT_UID).create({
        data: {
          site: siteId,
          title: payload.title || event.sourceTitle || "Untitled",
          content: payload.content || "",
          sourceType: "website",
          sourceContentType: event.sourceContentType,
          sourceDocumentId: event.sourceDocumentId
        }
      });
      updateData = {
        eventStatus: "resolved",
        resolvedAt: now,
        resolvedBy: resolvedBy || "system",
        targetDraftId: draft2.documentId
      };
    } else if (action === "update") {
      if (!draftId) throw new Error("draftId is required for update action");
      const payload = event.eventPayload || {};
      const existingDraft = await strapi2.db.query(DRAFT_UID).findOne({
        where: { site: siteId, documentId: draftId }
      });
      if (!existingDraft) throw new Error("Draft not found");
      await strapi2.db.query(DRAFT_UID).update({
        where: { id: existingDraft.id },
        data: {
          title: payload.title || event.sourceTitle || existingDraft.title,
          content: payload.content || existingDraft.content
        }
      });
      updateData = {
        eventStatus: "resolved",
        resolvedAt: now,
        resolvedBy: resolvedBy || "system",
        targetDraftId: draftId
      };
    } else if (action === "ignore") {
      updateData = {
        eventStatus: "ignored",
        resolvedAt: now,
        resolvedBy: resolvedBy || "system"
      };
    } else {
      throw new Error(`Unknown action: ${action}`);
    }
    const updated = await strapi2.db.query(UID).update({
      where: { id: event.id },
      data: updateData
    });
    return { ...updated, ...updateData };
  },
  // ===== Webhook 创建 =====
  async createFromWebhook(payload) {
    const { siteId, sourceContentType, sourceDocumentId, sourceUrl, sourceTitle, content } = payload;
    if (!siteId) throw new Error("siteId is required");
    return strapi2.db.query(UID).create({
      data: {
        site: siteId,
        sourceType: "website",
        sourceContentType,
        sourceDocumentId,
        sourceUrl,
        sourceTitle,
        eventStatus: "pending",
        eventPayload: {
          sourceContentType,
          sourceDocumentId,
          sourceUrl,
          sourceTitle,
          content
        }
      }
    });
  }
});
const CHANNEL_UID$1 = "plugin::zhao-studio.promo-channel";
const CONFIG_UID = "plugin::zhao-studio.channel-platform-config";
const promoChannel$1 = ({ strapi: strapi2 }) => {
  const throwErr = (code, message) => {
    const err = new Error(message);
    err.code = code;
    throw err;
  };
  return {
    async listChannels(opts) {
      const filters2 = {};
      if (opts.scene) filters2.scene = opts.scene;
      return strapi2.documents(CHANNEL_UID$1).findMany({
        filters: filters2,
        start: (opts.page - 1) * opts.pageSize,
        limit: opts.pageSize,
        populate: { platformConfigs: true, campaigns: true }
      });
    },
    async getChannel(id) {
      const channels = await strapi2.documents(CHANNEL_UID$1).findMany({
        filters: { documentId: id },
        populate: { platformConfigs: { populate: { platform: true } }, campaigns: true, coupons: true }
      });
      if (!channels || channels.length === 0) {
        throwErr("STUDIO_PROMO_CHANNEL_NOT_FOUND", "推广渠道不存在");
      }
      return channels[0];
    },
    async createChannel(data2) {
      const existing = await strapi2.documents(CHANNEL_UID$1).findMany({
        filters: { code: data2.code }
      });
      if (existing && existing.length > 0) {
        throwErr("STUDIO_PROMO_CHANNEL_CODE_DUPLICATE", "渠道 code 重复");
      }
      return strapi2.documents(CHANNEL_UID$1).create({ data: data2 });
    },
    async updateChannel(id, data2) {
      return strapi2.documents(CHANNEL_UID$1).update({ documentId: id, data: data2 });
    },
    async deleteChannel(id) {
      return strapi2.documents(CHANNEL_UID$1).delete({ documentId: id });
    },
    async addPlatformConfig(channelId, data2) {
      const existing = await strapi2.documents(CONFIG_UID).findMany({
        filters: { channel: channelId, platform: data2.platform }
      });
      if (existing && existing.length > 0) {
        throwErr("STUDIO_PROMO_PLATFORM_CONFIG_DUPLICATE", "渠道+平台配置重复");
      }
      return strapi2.documents(CONFIG_UID).create({
        data: { channel: channelId, ...data2 }
      });
    },
    async updatePlatformConfig(configId, data2) {
      return strapi2.documents(CONFIG_UID).update({ documentId: configId, data: data2 });
    },
    async removePlatformConfig(configId) {
      return strapi2.documents(CONFIG_UID).delete({ documentId: configId });
    }
  };
};
const CAMPAIGN_UID$1 = "plugin::zhao-studio.promo-campaign";
const promoCampaign$1 = ({ strapi: strapi2 }) => {
  const throwErr = (code, message) => {
    const err = new Error(message);
    err.code = code;
    throw err;
  };
  return {
    async listCampaigns(opts) {
      const filters2 = {};
      if (opts.channelId) filters2.channel = opts.channelId;
      if (opts.status !== void 0) filters2.status = opts.status;
      return strapi2.documents(CAMPAIGN_UID$1).findMany({
        filters: filters2,
        start: (opts.page - 1) * opts.pageSize,
        limit: opts.pageSize,
        populate: { channel: true, experiments: true }
      });
    },
    async getCampaign(id) {
      const campaigns = await strapi2.documents(CAMPAIGN_UID$1).findMany({
        filters: { documentId: id },
        populate: { channel: true, experiments: { populate: { variants: true } } }
      });
      if (!campaigns || campaigns.length === 0) {
        throwErr("STUDIO_PROMO_CAMPAIGN_NOT_FOUND", "营销活动不存在");
      }
      return campaigns[0];
    },
    async createCampaign(data2) {
      if (!data2.channel) {
        throwErr("STUDIO_PROMO_CAMPAIGN_CHANNEL_REQUIRED", "活动必须关联渠道");
      }
      const existing = await strapi2.documents(CAMPAIGN_UID$1).findMany({
        filters: { code: data2.code }
      });
      if (existing && existing.length > 0) {
        throwErr("STUDIO_PROMO_CAMPAIGN_CODE_DUPLICATE", "活动 code 重复");
      }
      return strapi2.documents(CAMPAIGN_UID$1).create({ data: data2 });
    },
    async updateCampaign(id, data2) {
      return strapi2.documents(CAMPAIGN_UID$1).update({ documentId: id, data: data2 });
    },
    async deleteCampaign(id) {
      return strapi2.documents(CAMPAIGN_UID$1).delete({ documentId: id });
    }
  };
};
const EXPERIMENT_UID = "plugin::zhao-studio.ab-experiment";
const CAMPAIGN_UID = "plugin::zhao-studio.promo-campaign";
const CLICK_EVENT_UID$1 = "plugin::zhao-track.click-event";
const ORDER_UID$1 = "plugin::zhao-track.order";
const abTest = ({ strapi: strapi2 }) => {
  const throwErr = (code, message) => {
    const err = new Error(message);
    err.code = code;
    throw err;
  };
  const pickByWeight = (variants) => {
    const totalWeight = variants.reduce((sum, v) => sum + (v.weight || 0), 0);
    if (totalWeight <= 0) return variants[0];
    let random = Math.random() * totalWeight;
    for (const v of variants) {
      random -= v.weight || 0;
      if (random <= 0) return v;
    }
    return variants[variants.length - 1];
  };
  const getExperiment = async (id) => {
    const experiments = await strapi2.documents(EXPERIMENT_UID).findMany({
      filters: { documentId: id },
      populate: { variants: true, channel: true, campaign: true }
    });
    if (!experiments || experiments.length === 0) {
      throwErr("STUDIO_PROMO_EXPERIMENT_NOT_FOUND", "A/B 实验不存在");
    }
    return experiments[0];
  };
  const resolveCampaignId = async (idOrCode) => {
    const byId = await strapi2.documents(CAMPAIGN_UID).findMany({
      filters: { documentId: idOrCode },
      limit: 1
    });
    if (byId && byId.length > 0) return byId[0].documentId;
    const byCode = await strapi2.documents(CAMPAIGN_UID).findMany({
      filters: { code: idOrCode },
      limit: 1
    });
    if (byCode && byCode.length > 0) return byCode[0].documentId;
    return null;
  };
  return {
    listExperiments: async (opts) => {
      const filters2 = {};
      if (opts.channelId) filters2.channel = { documentId: opts.channelId };
      if (opts.campaignId) filters2.campaign = { documentId: opts.campaignId };
      if (opts.status) filters2.status = opts.status;
      return strapi2.documents(EXPERIMENT_UID).findMany({
        filters: filters2,
        start: (opts.page - 1) * opts.pageSize,
        limit: opts.pageSize,
        populate: { variants: true, channel: true, campaign: true }
      });
    },
    getExperiment,
    createExperiment: async (data2) => {
      if (!data2.channel && !data2.campaign) {
        throwErr("STUDIO_PROMO_EXPERIMENT_NOT_FOUND", "实验必须关联渠道或活动");
      }
      return strapi2.documents(EXPERIMENT_UID).create({ data: data2 });
    },
    startExperiment: async (id) => {
      const exp = await getExperiment(id);
      if (exp.status !== "draft" && exp.status !== "paused") {
        throwErr("STUDIO_PROMO_EXPERIMENT_NOT_RUNNING", "实验当前状态不可启动");
      }
      return strapi2.documents(EXPERIMENT_UID).update({
        documentId: id,
        data: { status: "running", startAt: exp.startAt || (/* @__PURE__ */ new Date()).toISOString() }
      });
    },
    stopExperiment: async (id) => {
      return strapi2.documents(EXPERIMENT_UID).update({
        documentId: id,
        data: { status: "paused" }
      });
    },
    pickVariant: async (opts) => {
      const filters2 = { status: "running" };
      if (opts.campaignId) {
        const campaignId = await resolveCampaignId(opts.campaignId);
        if (!campaignId) return null;
        filters2.campaign = { documentId: campaignId };
      }
      if (opts.channelId) filters2.channel = { documentId: opts.channelId };
      const experiments = await strapi2.documents(EXPERIMENT_UID).findMany({
        filters: filters2,
        populate: { variants: true },
        limit: 1
      });
      if (!experiments || experiments.length === 0) return null;
      const exp = experiments[0];
      if (!exp.variants || exp.variants.length === 0) {
        throwErr("STUDIO_PROMO_EXPERIMENT_NO_VARIANTS", "实验无变体");
      }
      return pickByWeight(exp.variants);
    },
    getExperimentReport: async (experimentId, opts) => {
      const exp = await getExperiment(experimentId);
      const variantIds = (exp.variants || []).map((v) => v.documentId);
      const clicksByVariant = {};
      const ordersByVariant = {};
      for (const vid of variantIds) {
        const clicks = await strapi2.documents(CLICK_EVENT_UID$1).findMany({
          filters: {
            abVariant: { documentId: vid },
            clickedAt: { $gte: opts.startDate, $lte: opts.endDate }
          }
        });
        clicksByVariant[vid] = clicks ? clicks.length : 0;
        const orders = await strapi2.documents(ORDER_UID$1).findMany({
          filters: {
            matchedClick: { abVariant: { documentId: vid } },
            transactedAt: { $gte: opts.startDate, $lte: opts.endDate }
          }
        });
        ordersByVariant[vid] = orders ? orders.length : 0;
      }
      return {
        experiment: { documentId: exp.documentId, name: exp.name, status: exp.status },
        variants: (exp.variants || []).map((v) => ({
          documentId: v.documentId,
          name: v.name,
          weight: v.weight,
          clicks: clicksByVariant[v.documentId] || 0,
          orders: ordersByVariant[v.documentId] || 0,
          conversionRate: clicksByVariant[v.documentId] > 0 ? Number(((ordersByVariant[v.documentId] || 0) / clicksByVariant[v.documentId] * 100).toFixed(2)) : 0
        }))
      };
    }
  };
};
const CHANNEL_UID = "plugin::zhao-studio.promo-channel";
const BROWSER_LOG_UID = "plugin::zhao-studio.browser-log";
const CLICK_EVENT_UID = "plugin::zhao-track.click-event";
const ORDER_UID = "plugin::zhao-track.order";
const channelReport = ({ strapi: strapi2 }) => {
  const throwErr = (code, message) => {
    const err = new Error(message);
    err.code = code;
    throw err;
  };
  const cache = /* @__PURE__ */ new Map();
  const CACHE_TTL_MS = 5 * 60 * 1e3;
  const CACHE_MAX = 1e4;
  const getCache = (key) => {
    const entry = cache.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expireAt) {
      cache.delete(key);
      return null;
    }
    return entry.data;
  };
  const setCache = (key, data2) => {
    if (cache.size >= CACHE_MAX) {
      const firstKey = cache.keys().next().value;
      if (firstKey) cache.delete(firstKey);
    }
    cache.set(key, { data: data2, expireAt: Date.now() + CACHE_TTL_MS });
  };
  return {
    async getChannelReport(opts) {
      const cacheKey = `channel-report:${opts.channelCode}:${opts.startDate}:${opts.endDate}:${opts.groupBy || ""}`;
      const cached = getCache(cacheKey);
      if (cached) return cached;
      const channels = await strapi2.documents(CHANNEL_UID).findMany({
        filters: { code: opts.channelCode },
        populate: { campaigns: { populate: { experiments: { populate: { variants: true } } } } }
      });
      if (!channels || channels.length === 0) {
        throwErr("STUDIO_PROMO_CHANNEL_NOT_FOUND", "推广渠道不存在");
      }
      const channel = channels[0];
      if (opts.groupBy === "variant") {
        const campaignIds2 = (channel.campaigns || []).map((c) => c.documentId);
        const variants = [];
        for (const c of channel.campaigns || []) {
          for (const e of c.experiments || []) {
            for (const v of e.variants || []) {
              variants.push({ ...v, campaignCode: c.code, campaignName: c.name });
            }
          }
        }
        const byVariant = await Promise.all(
          variants.map(async (v) => {
            const impLogs = await strapi2.documents(BROWSER_LOG_UID).findMany({
              filters: {
                abVariant: { documentId: v.documentId },
                promoChannelCode: opts.channelCode,
                eventType: "page-view",
                timestamp: { $gte: opts.startDate, $lte: opts.endDate }
              }
            });
            const impressions2 = impLogs ? impLogs.length : 0;
            let clicks = 0;
            let orders2 = 0;
            let matchedCommission2 = 0;
            if (campaignIds2.length > 0) {
              const clk = await strapi2.documents(CLICK_EVENT_UID).findMany({
                filters: {
                  abVariant: { documentId: v.documentId },
                  promoCampaign: { documentId: { $in: campaignIds2 } },
                  clickedAt: { $gte: opts.startDate, $lte: opts.endDate }
                }
              });
              clicks = clk ? clk.length : 0;
              const ords = await strapi2.documents(ORDER_UID).findMany({
                filters: {
                  matchedClick: { abVariant: { documentId: v.documentId } },
                  transactedAt: { $gte: opts.startDate, $lte: opts.endDate }
                }
              });
              orders2 = ords ? ords.length : 0;
              for (const o of ords || []) {
                const comm = Number(o.commission) || 0;
                if (o.attributionQuality && o.attributionQuality !== "unmatched") {
                  matchedCommission2 += comm;
                }
              }
            }
            const ctr = impressions2 > 0 ? Number((clicks / impressions2 * 100).toFixed(2)) : 0;
            return {
              variantId: v.documentId,
              variantName: v.name,
              campaignCode: v.campaignCode,
              campaignName: v.campaignName,
              weight: v.weight,
              impressions: impressions2,
              clicks,
              ctr,
              orders: orders2,
              matchedCommission: Number(matchedCommission2.toFixed(2))
            };
          })
        );
        const variantReport = {
          channel: { code: channel.code, name: channel.name, scene: channel.scene },
          groupBy: "variant",
          byVariant
        };
        setCache(cacheKey, variantReport);
        return variantReport;
      }
      const browserLogs = await strapi2.documents(BROWSER_LOG_UID).findMany({
        filters: {
          promoChannelCode: opts.channelCode,
          timestamp: { $gte: opts.startDate, $lte: opts.endDate }
        }
      });
      const impressions = (browserLogs || []).filter((l) => l.eventType === "page-view").length;
      const adClicks = (browserLogs || []).filter((l) => l.eventType === "ad-click").length;
      const campaignIds = (channel.campaigns || []).map((c) => c.documentId);
      let couponClicks = 0;
      let orders = 0;
      let paidOrders = 0;
      let totalCommission = 0;
      let matchedCommission = 0;
      if (campaignIds.length > 0) {
        const clicks = await strapi2.documents(CLICK_EVENT_UID).findMany({
          filters: {
            promoCampaign: { documentId: { $in: campaignIds } },
            clickedAt: { $gte: opts.startDate, $lte: opts.endDate }
          }
        });
        couponClicks = clicks ? clicks.length : 0;
        const orderList = await strapi2.documents(ORDER_UID).findMany({
          filters: {
            promoCampaign: { documentId: { $in: campaignIds } },
            transactedAt: { $gte: opts.startDate, $lte: opts.endDate }
          }
        });
        orders = orderList ? orderList.length : 0;
        for (const o of orderList || []) {
          const comm = Number(o.commission) || 0;
          totalCommission += comm;
          if (o.attributionQuality && o.attributionQuality !== "unmatched") {
            matchedCommission += comm;
          }
          if (o.commissionStatus === "paid") {
            paidOrders++;
          }
        }
      }
      const channelCost = Number(channel.actualCost) || 0;
      const campaignCost = (channel.campaigns || []).reduce((sum, c) => sum + (Number(c.actualCost) || 0), 0);
      const actualCost = channelCost + campaignCost;
      const roi = actualCost > 0 ? Number(((matchedCommission - actualCost) / actualCost * 100).toFixed(2)) : 0;
      const report = {
        channel: { code: channel.code, name: channel.name, scene: channel.scene },
        funnel: { impressions, adClicks, couponClicks, orders, paidOrders },
        revenue: { totalCommission: Number(totalCommission.toFixed(2)), matchedCommission: Number(matchedCommission.toFixed(2)) },
        cost: { budget: Number(channel.budget) || 0, actualCost },
        roi,
        byCampaign: (channel.campaigns || []).map((c) => ({
          campaign: c.name,
          code: c.code
        }))
      };
      setCache(cacheKey, report);
      return report;
    },
    _resetCache() {
      cache.clear();
    }
  };
};
const ad = ({ strapi: strapi2 }) => {
  const withSiteFilter = (filters2, siteDocumentId) => {
    if (!siteDocumentId) return filters2;
    return { ...filters2 || {}, site: { documentId: { $eq: siteDocumentId } } };
  };
  const belongsToSite = (record, siteDocumentId) => {
    if (!siteDocumentId) return true;
    if (!record) return false;
    const recSite = record.site;
    const docId = typeof recSite === "object" ? recSite?.documentId : void 0;
    return docId === siteDocumentId;
  };
  return {
    // Public: Get active ad zone by position with its active contents
    async getZoneByPosition(position, siteDomain, siteDocumentId) {
      const filters2 = { position, isActive: true };
      if (siteDocumentId) {
        filters2.site = { documentId: { $eq: siteDocumentId } };
      } else if (siteDomain) {
        const siteConfig = await strapi2.db.query("plugin::zhao-common.site-config").findOne({
          where: { domain: siteDomain }
        });
        if (siteConfig) filters2.site = { documentId: { $eq: siteConfig.documentId } };
      }
      const zones = await strapi2.documents("plugin::zhao-studio.ad-zone").findMany({
        filters: filters2,
        populate: { adContents: true, site: true },
        limit: 1
      });
      if (!zones || zones.length === 0) return { zone: null, contents: [] };
      const zone = zones[0];
      const now = /* @__PURE__ */ new Date();
      let contents2 = (zone.adContents || []).filter((c) => {
        if (!c.isActive) return false;
        if (c.startAt && new Date(c.startAt) > now) return false;
        if (c.endAt && new Date(c.endAt) < now) return false;
        return true;
      });
      contents2.sort((a, b) => {
        if (b.priority !== a.priority) return b.priority - a.priority;
        return a.sortOrder - b.sortOrder;
      });
      if (zone.displayMode === "single") {
        contents2 = contents2.slice(0, 1);
      } else if (zone.displayMode === "rotation" && contents2.length > 0) {
        const idx = Math.floor(Math.random() * contents2.length);
        contents2 = [contents2[idx]];
      }
      return { zone, contents: contents2 };
    },
    // Public: Get all active zones for a site (with filtered contents)
    async getAllZones(siteDomain, siteDocumentId) {
      const filters2 = { isActive: true };
      if (siteDocumentId) {
        filters2.site = { documentId: { $eq: siteDocumentId } };
      } else if (siteDomain) {
        const siteConfig = await strapi2.db.query("plugin::zhao-common.site-config").findOne({
          where: { domain: siteDomain }
        });
        if (siteConfig) filters2.site = { documentId: { $eq: siteConfig.documentId } };
      }
      const zones = await strapi2.documents("plugin::zhao-studio.ad-zone").findMany({
        filters: filters2,
        populate: { adContents: true },
        sort: { sortOrder: "asc" }
      });
      if (!zones || zones.length === 0) return [];
      const now = /* @__PURE__ */ new Date();
      return zones.map((zone) => {
        let contents2 = (zone.adContents || []).filter((c) => {
          if (!c.isActive) return false;
          if (c.startAt && new Date(c.startAt) > now) return false;
          if (c.endAt && new Date(c.endAt) < now) return false;
          return true;
        });
        contents2.sort((a, b) => {
          if (b.priority !== a.priority) return b.priority - a.priority;
          return a.sortOrder - b.sortOrder;
        });
        if (zone.displayMode === "single") {
          contents2 = contents2.slice(0, 1);
        } else if (zone.displayMode === "rotation" && contents2.length > 0) {
          const idx = Math.floor(Math.random() * contents2.length);
          contents2 = [contents2[idx]];
        }
        return { ...zone, adContents: contents2 };
      });
    },
    // Admin CRUD for zones
    async listZones(query = {}, opts = {}) {
      const defaults2 = { page: 1, pageSize: 20 };
      const pagination = { ...defaults2, ...query.pagination || {} };
      const filters2 = opts.isAdmin ? query.filters || {} : withSiteFilter(query.filters || {}, opts.siteDocumentId);
      const findManyOpts = {
        filters: filters2,
        populate: query.populate || { adContents: true, site: true },
        sort: query.sort || { sortOrder: "asc" },
        pagination
      };
      const findManyRes = await strapi2.documents("plugin::zhao-studio.ad-zone").findMany(findManyOpts);
      const records = Array.isArray(findManyRes) ? findManyRes : findManyRes?.records || [];
      const total = await strapi2.documents("plugin::zhao-studio.ad-zone").count({ filters: findManyOpts.filters });
      const page = Number(pagination.page);
      const pageSize = Number(pagination.pageSize);
      return {
        records,
        meta: { pagination: { page, pageSize, total, pageCount: Math.ceil(total / pageSize) } }
      };
    },
    async createZone(data2, opts = {}) {
      const payload = { ...data2 };
      if (!opts.isAdmin && opts.siteDocumentId && !payload.site) {
        payload.site = opts.siteDocumentId;
      }
      return await strapi2.documents("plugin::zhao-studio.ad-zone").create({ data: payload });
    },
    async findOneZone(documentId, opts = {}) {
      const zone = await strapi2.documents("plugin::zhao-studio.ad-zone").findOne({
        documentId,
        populate: { adContents: true, site: true }
      });
      if (!opts.isAdmin && !belongsToSite(zone, opts.siteDocumentId)) return null;
      return zone;
    },
    async updateZone(documentId, data2, opts = {}) {
      if (!opts.isAdmin) {
        const existing = await strapi2.documents("plugin::zhao-studio.ad-zone").findOne({ documentId, populate: { site: true } });
        if (!belongsToSite(existing, opts.siteDocumentId)) return null;
        const payload = { ...data2 };
        delete payload.site;
        return await strapi2.documents("plugin::zhao-studio.ad-zone").update({ documentId, data: payload });
      }
      return await strapi2.documents("plugin::zhao-studio.ad-zone").update({ documentId, data: data2 });
    },
    async deleteZone(documentId, opts = {}) {
      if (!opts.isAdmin) {
        const existing = await strapi2.documents("plugin::zhao-studio.ad-zone").findOne({ documentId, populate: { site: true } });
        if (!belongsToSite(existing, opts.siteDocumentId)) return false;
      }
      await strapi2.documents("plugin::zhao-studio.ad-zone").delete({ documentId });
      return true;
    },
    // Admin CRUD for contents
    async listContents(query = {}, opts = {}) {
      const defaults2 = { page: 1, pageSize: 20 };
      const pagination = { ...defaults2, ...query.pagination || {} };
      const filters2 = opts.isAdmin ? query.filters || {} : withSiteFilter(query.filters || {}, opts.siteDocumentId);
      const findManyOpts = {
        filters: filters2,
        populate: query.populate || { adZone: true, site: true },
        sort: query.sort || { priority: "desc", sortOrder: "asc" },
        pagination
      };
      const findManyRes = await strapi2.documents("plugin::zhao-studio.ad-content").findMany(findManyOpts);
      const records = Array.isArray(findManyRes) ? findManyRes : findManyRes?.records || [];
      const total = await strapi2.documents("plugin::zhao-studio.ad-content").count({ filters: findManyOpts.filters });
      const page = Number(pagination.page);
      const pageSize = Number(pagination.pageSize);
      return {
        records,
        meta: { pagination: { page, pageSize, total, pageCount: Math.ceil(total / pageSize) } }
      };
    },
    async createContent(data2, opts = {}) {
      const payload = { ...data2 };
      if (!opts.isAdmin && opts.siteDocumentId && !payload.site) {
        payload.site = opts.siteDocumentId;
      }
      return await strapi2.documents("plugin::zhao-studio.ad-content").create({ data: payload });
    },
    async findOneContent(documentId, opts = {}) {
      const content = await strapi2.documents("plugin::zhao-studio.ad-content").findOne({
        documentId,
        populate: { adZone: true, site: true }
      });
      if (!opts.isAdmin && !belongsToSite(content, opts.siteDocumentId)) return null;
      return content;
    },
    async updateContent(documentId, data2, opts = {}) {
      if (!opts.isAdmin) {
        const existing = await strapi2.documents("plugin::zhao-studio.ad-content").findOne({ documentId, populate: { site: true } });
        if (!belongsToSite(existing, opts.siteDocumentId)) return null;
        const payload = { ...data2 };
        delete payload.site;
        return await strapi2.documents("plugin::zhao-studio.ad-content").update({ documentId, data: payload });
      }
      return await strapi2.documents("plugin::zhao-studio.ad-content").update({ documentId, data: data2 });
    },
    async deleteContent(documentId, opts = {}) {
      if (!opts.isAdmin) {
        const existing = await strapi2.documents("plugin::zhao-studio.ad-content").findOne({ documentId, populate: { site: true } });
        if (!belongsToSite(existing, opts.siteDocumentId)) return false;
      }
      await strapi2.documents("plugin::zhao-studio.ad-content").delete({ documentId });
      return true;
    }
  };
};
const POSTER_ELEMENT_FIELDS = [
  "elementType",
  "elementKey",
  "elementName",
  "sortOrder",
  "isVariable",
  "variableName",
  "defaultValue",
  "content",
  "x",
  "y",
  "width",
  "height",
  "zIndex",
  "rotation",
  "opacity",
  "fontSize",
  "fontColor",
  "fontWeight",
  "fontFamily",
  "textAlign",
  "lineHeight",
  "letterSpacing",
  "borderRadius",
  "borderWidth",
  "borderColor",
  "elementBgColor",
  "imageFit",
  "qrContentMode",
  "qrBaseUrl",
  "qrInviteParam",
  "qrInviteSeparator",
  "qrFallbackMode",
  "qrErrorLevel",
  "qrSize",
  "qrColor",
  "qrBgColor",
  "shapeType"
];
const poster = ({ strapi: strapi2 }) => ({
  // Public: Get template by code with elements
  async getTemplate(code) {
    const templates = await strapi2.documents("plugin::zhao-studio.poster-template").findMany({
      filters: { code, isActive: true },
      populate: { elements: true, site: true },
      limit: 1
    });
    if (!templates || templates.length === 0) return null;
    const template = templates[0];
    if (template.elements && Array.isArray(template.elements)) {
      template.elements.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
    }
    return template;
  },
  // Public: Resolve template variables and return elements config
  async resolveTemplate(code, variables) {
    const template = await this.getTemplate(code);
    if (!template) return null;
    const resolvedElements = (template.elements || []).map((element) => {
      const resolved = { ...element };
      if (element.isVariable && element.variableName) {
        if (element.variableName === "invite_code" && !variables.invite_code) {
          resolved.resolvedContent = element.defaultValue || "";
        } else {
          resolved.resolvedContent = variables[element.variableName] || element.defaultValue || "";
        }
      } else {
        resolved.resolvedContent = element.content || "";
      }
      if (element.elementType === "qrcode" && element.qrContentMode === "url_with_invite") {
        const baseUrl = variables.qr_code || element.qrBaseUrl || "";
        const inviteCode = variables.invite_code;
        if (inviteCode) {
          const separator = element.qrInviteSeparator || "?";
          const param = element.qrInviteParam || "inviteCode";
          resolved.resolvedContent = `${baseUrl}${separator}${param}=${inviteCode}`;
        } else {
          const fallback = element.qrFallbackMode || "base_url_only";
          if (fallback === "base_url_only") {
            resolved.resolvedContent = baseUrl;
          } else if (fallback === "default_value") {
            resolved.resolvedContent = element.defaultValue || baseUrl;
          } else if (fallback === "hide_element") {
            resolved.hidden = true;
          }
        }
      }
      return resolved;
    }).filter((e) => !e.hidden);
    return {
      template: {
        canvasWidth: template.canvasWidth,
        canvasHeight: template.canvasHeight,
        backgroundColor: template.backgroundColor,
        backgroundImage: template.backgroundImage,
        backgroundMode: template.backgroundMode
      },
      elements: resolvedElements
    };
  },
  // Admin CRUD for templates
  async listTemplates(filters2 = {}) {
    return await strapi2.documents("plugin::zhao-studio.poster-template").findMany({
      filters: filters2,
      populate: { elements: true, site: true },
      sort: { createdAt: "desc" }
    });
  },
  async createTemplate(data2) {
    return await strapi2.documents("plugin::zhao-studio.poster-template").create({ data: data2 });
  },
  async findOneTemplate(documentId) {
    const template = await strapi2.documents("plugin::zhao-studio.poster-template").findOne({
      documentId,
      populate: { elements: true, site: true }
    });
    if (template && template.elements && Array.isArray(template.elements)) {
      template.elements.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
    }
    return template;
  },
  async updateTemplate(documentId, data2) {
    return await strapi2.documents("plugin::zhao-studio.poster-template").update({ documentId, data: data2 });
  },
  async deleteTemplate(documentId) {
    return await strapi2.documents("plugin::zhao-studio.poster-template").delete({ documentId });
  },
  async cloneTemplate(documentId) {
    const original = await this.findOneTemplate(documentId);
    if (!original) throw new Error("Template not found");
    const { id, documentId: _, createdAt, updatedAt, elements, ...templateData } = original;
    const cloned = await this.createTemplate({
      ...templateData,
      name: `${original.name} (副本)`,
      code: `${original.code}_copy_${Date.now()}`,
      isDefault: false
    });
    if (elements && elements.length > 0) {
      for (const element of elements) {
        const { id: eid, documentId: edid, createdAt: eca, updatedAt: eua, posterTemplate: ept, ...elementData } = element;
        await strapi2.documents("plugin::zhao-studio.poster-element").create({
          data: { ...elementData, posterTemplate: cloned.documentId }
        });
      }
    }
    return this.findOneTemplate(cloned.documentId);
  },
  // Batch save elements for a template
  // 入参是 documentId：关系过滤/清理必须用数值 id（v5 的 documentId 不能直接用于 relation where），
  // 且后台回传的完整记录含 id/documentId/时间戳，必须按 schema 白名单过滤后再写入。
  async batchSaveElements(templateDocumentId, elements) {
    const template = await strapi2.documents("plugin::zhao-studio.poster-template").findOne({
      documentId: templateDocumentId,
      fields: ["id"]
    });
    if (template?.id) {
      const existing = await strapi2.db.query("plugin::zhao-studio.poster-element").findMany({
        where: { posterTemplate: template.id }
      });
      for (const el of existing || []) {
        await strapi2.db.query("plugin::zhao-studio.poster-element").delete({ where: { id: el.id } });
      }
    }
    const created = [];
    for (const element of elements) {
      const data2 = { posterTemplate: templateDocumentId };
      for (const key of POSTER_ELEMENT_FIELDS) {
        if (element[key] !== void 0) data2[key] = element[key];
      }
      const el = await strapi2.documents("plugin::zhao-studio.poster-element").create({ data: data2 });
      created.push(el);
    }
    return created;
  },
  // Admin CRUD for elements
  async listElements(filters2 = {}) {
    return await strapi2.documents("plugin::zhao-studio.poster-element").findMany({
      filters: filters2,
      populate: { posterTemplate: true },
      sort: { sortOrder: "asc" }
    });
  },
  async createElement(data2) {
    return await strapi2.documents("plugin::zhao-studio.poster-element").create({ data: data2 });
  },
  async updateElement(documentId, data2) {
    return await strapi2.documents("plugin::zhao-studio.poster-element").update({ documentId, data: data2 });
  },
  async deleteElement(documentId) {
    return await strapi2.documents("plugin::zhao-studio.poster-element").delete({ documentId });
  },
  // Seed default templates (called from bootstrap or manual trigger)
  async seedDefaultTemplate() {
    strapi2.log.info("[zhao-studio] Starting default poster template seed...");
    const sites = await strapi2.documents("plugin::zhao-common.site-config").findMany({ limit: 1 });
    if (!sites || sites.length === 0) {
      strapi2.log.warn("[zhao-studio] No site found, skipping default poster template seed");
      return { success: false, reason: "no_site" };
    }
    const siteId = sites[0].documentId;
    strapi2.log.info(`[zhao-studio] Using site documentId: ${siteId}`);
    const gradientColor = "#gradient:667eea,764ba2";
    const templates = [
      {
        name: "企业品牌海报",
        code: "brand_share",
        isDefault: true,
        requiredVariables: ["title", "values", "main_image", "qr_code"],
        optionalVariables: ["logo", "invite_code"],
        elements: [
          { elementKey: "gradient_bar", elementType: "shape", elementName: "顶部渐变条", isVariable: false, shapeType: "rect", x: 0, y: 0, width: 600, height: 6, elementBgColor: gradientColor, zIndex: 1, sortOrder: 1 },
          { elementKey: "logo", elementType: "image", elementName: "Logo", isVariable: true, variableName: "logo", defaultValue: "", x: 510, y: 40, width: 60, height: 60, imageFit: "contain", zIndex: 10, sortOrder: 2 },
          { elementKey: "title", elementType: "text", elementName: "标题", isVariable: true, variableName: "title", defaultValue: "", x: 30, y: 120, width: 540, height: 50, fontSize: 36, fontColor: "#333333", fontWeight: "bold", textAlign: "center", zIndex: 10, sortOrder: 3 },
          { elementKey: "values", elementType: "text", elementName: "价值描述", isVariable: true, variableName: "values", defaultValue: "", x: 30, y: 185, width: 540, height: 80, fontSize: 26, fontColor: "#666666", textAlign: "center", lineHeight: 1.6, zIndex: 10, sortOrder: 4 },
          { elementKey: "main_image", elementType: "image", elementName: "主图", isVariable: true, variableName: "main_image", defaultValue: "", x: 30, y: 290, width: 540, height: 300, imageFit: "cover", borderRadius: 12, zIndex: 5, sortOrder: 5 },
          { elementKey: "qr_code", elementType: "qrcode", elementName: "分享二维码", isVariable: false, qrContentMode: "url_with_invite", qrBaseUrl: "https://v.joho.cn/share", qrInviteParam: "inviteCode", qrFallbackMode: "base_url_only", x: 200, y: 640, width: 200, height: 200, qrSize: 200, qrColor: "#000000", qrBgColor: "#FFFFFF", zIndex: 10, sortOrder: 6 },
          { elementKey: "footer_text", elementType: "text", elementName: "底部提示", isVariable: false, content: "扫码立即体验", x: 30, y: 870, width: 540, height: 30, fontSize: 24, fontColor: "#999999", textAlign: "center", zIndex: 10, sortOrder: 7 }
        ]
      },
      {
        name: "课程推荐海报",
        code: "course_share",
        isDefault: false,
        requiredVariables: ["user_name", "course_image", "qr_code"],
        optionalVariables: ["user_avatar", "recommend_reason", "invite_code"],
        elements: [
          { elementKey: "gradient_bar", elementType: "shape", elementName: "顶部渐变条", isVariable: false, shapeType: "rect", x: 0, y: 0, width: 600, height: 6, elementBgColor: gradientColor, zIndex: 1, sortOrder: 1 },
          { elementKey: "user_avatar", elementType: "image", elementName: "用户头像", isVariable: true, variableName: "user_avatar", defaultValue: "", x: 30, y: 40, width: 50, height: 50, imageFit: "cover", borderRadius: 25, zIndex: 10, sortOrder: 2 },
          { elementKey: "user_name", elementType: "text", elementName: "用户名", isVariable: true, variableName: "user_name", defaultValue: "", x: 90, y: 55, width: 300, height: 30, fontSize: 24, fontColor: "#333333", fontWeight: "bold", textAlign: "left", zIndex: 10, sortOrder: 3 },
          { elementKey: "course_image", elementType: "image", elementName: "课程封面", isVariable: true, variableName: "course_image", defaultValue: "", x: 30, y: 120, width: 540, height: 280, imageFit: "cover", borderRadius: 12, zIndex: 5, sortOrder: 4 },
          { elementKey: "recommend_reason", elementType: "text", elementName: "推荐理由", isVariable: true, variableName: "recommend_reason", defaultValue: "", x: 30, y: 430, width: 540, height: 100, fontSize: 26, fontColor: "#555555", textAlign: "left", lineHeight: 1.6, zIndex: 10, sortOrder: 5 },
          { elementKey: "qr_code", elementType: "qrcode", elementName: "分享二维码", isVariable: false, qrContentMode: "url_with_invite", qrBaseUrl: "https://v.joho.cn/share", qrInviteParam: "inviteCode", qrFallbackMode: "base_url_only", x: 200, y: 580, width: 200, height: 200, qrSize: 200, qrColor: "#000000", qrBgColor: "#FFFFFF", zIndex: 10, sortOrder: 6 },
          { elementKey: "footer_text", elementType: "text", elementName: "底部提示", isVariable: false, content: "扫码一起学习", x: 30, y: 810, width: 540, height: 30, fontSize: 24, fontColor: "#999999", textAlign: "center", zIndex: 10, sortOrder: 7 }
        ]
      },
      {
        name: "活动分享海报",
        code: "activity_share",
        isDefault: false,
        requiredVariables: ["title", "qr_code"],
        optionalVariables: ["activity_time", "activity_venue", "invite_code"],
        elements: [
          { elementKey: "gradient_bar", elementType: "shape", elementName: "顶部渐变条", isVariable: false, shapeType: "rect", x: 0, y: 0, width: 600, height: 6, elementBgColor: gradientColor, zIndex: 1, sortOrder: 1 },
          { elementKey: "title", elementType: "text", elementName: "活动标题", isVariable: true, variableName: "title", defaultValue: "精品线下活动", x: 30, y: 150, width: 540, height: 60, fontSize: 36, fontColor: "#333333", fontWeight: "bold", textAlign: "left", lineHeight: 1.4, zIndex: 10, sortOrder: 3 },
          { elementKey: "activity_time", elementType: "text", elementName: "活动时间", isVariable: true, variableName: "activity_time", defaultValue: "活动时间 · 待定", x: 30, y: 240, width: 540, height: 40, fontSize: 26, fontColor: "#666666", textAlign: "left", zIndex: 10, sortOrder: 4 },
          { elementKey: "activity_venue", elementType: "text", elementName: "活动场所", isVariable: true, variableName: "activity_venue", defaultValue: "活动场所 · 待定", x: 30, y: 295, width: 540, height: 40, fontSize: 26, fontColor: "#666666", textAlign: "left", zIndex: 10, sortOrder: 5 },
          { elementKey: "main_info_badge", elementType: "text", elementName: "扫码报名标签", isVariable: false, content: "扫码报名", x: 225, y: 390, width: 150, height: 44, fontSize: 24, fontColor: "#FFFFFF", fontWeight: "bold", textAlign: "center", elementBgColor: "#667eea", borderRadius: 8, zIndex: 10, sortOrder: 6 },
          { elementKey: "qr_code", elementType: "qrcode", elementName: "分享二维码", isVariable: false, qrContentMode: "url_with_invite", qrBaseUrl: "https://v.joho.cn/share", qrInviteParam: "inviteCode", qrInviteSeparator: "?", qrFallbackMode: "base_url_only", x: 200, y: 480, width: 200, height: 200, qrSize: 200, qrColor: "#000000", qrBgColor: "#FFFFFF", zIndex: 10, sortOrder: 7 },
          { elementKey: "footer_text", elementType: "text", elementName: "底部提示", isVariable: false, content: "名额有限 · 扫码报名参加", x: 30, y: 720, width: 540, height: 30, fontSize: 24, fontColor: "#999999", textAlign: "center", zIndex: 10, sortOrder: 8 }
        ]
      },
      {
        name: "积分兑换海报",
        code: "product_share",
        isDefault: false,
        requiredVariables: ["user_name", "product_image", "product_name", "product_price", "qr_code"],
        optionalVariables: ["user_avatar", "recommend_reason", "invite_code"],
        elements: [
          { elementKey: "gradient_bar", elementType: "shape", elementName: "顶部渐变条", isVariable: false, shapeType: "rect", x: 0, y: 0, width: 600, height: 6, elementBgColor: gradientColor, zIndex: 1, sortOrder: 1 },
          { elementKey: "user_avatar", elementType: "image", elementName: "用户头像", isVariable: true, variableName: "user_avatar", defaultValue: "", x: 30, y: 40, width: 50, height: 50, imageFit: "cover", borderRadius: 25, zIndex: 10, sortOrder: 2 },
          { elementKey: "user_name", elementType: "text", elementName: "用户名", isVariable: true, variableName: "user_name", defaultValue: "", x: 90, y: 55, width: 300, height: 30, fontSize: 24, fontColor: "#333333", fontWeight: "bold", textAlign: "left", zIndex: 10, sortOrder: 3 },
          { elementKey: "exchange_badge", elementType: "text", elementName: "兑换标签", isVariable: false, content: "积分兑换", x: 30, y: 130, width: 110, height: 32, fontSize: 14, fontColor: "#FFFFFF", fontWeight: "bold", textAlign: "center", elementBgColor: "#FF6B00", borderRadius: 4, zIndex: 20, sortOrder: 4 },
          { elementKey: "product_image", elementType: "image", elementName: "产品图", isVariable: true, variableName: "product_image", defaultValue: "", x: 30, y: 120, width: 540, height: 260, imageFit: "cover", borderRadius: 12, zIndex: 5, sortOrder: 5 },
          { elementKey: "product_name", elementType: "text", elementName: "产品名称", isVariable: true, variableName: "product_name", defaultValue: "", x: 30, y: 410, width: 540, height: 40, fontSize: 32, fontColor: "#333333", fontWeight: "bold", textAlign: "left", zIndex: 10, sortOrder: 6 },
          { elementKey: "product_price", elementType: "text", elementName: "产品价格", isVariable: true, variableName: "product_price", defaultValue: "", x: 30, y: 465, width: 300, height: 35, fontSize: 28, fontColor: "#FF4444", fontWeight: "bold", textAlign: "left", zIndex: 10, sortOrder: 7 },
          { elementKey: "recommend_reason", elementType: "text", elementName: "推荐理由", isVariable: true, variableName: "recommend_reason", defaultValue: "", x: 30, y: 520, width: 540, height: 70, fontSize: 24, fontColor: "#555555", textAlign: "left", lineHeight: 1.6, zIndex: 10, sortOrder: 8 },
          { elementKey: "qr_code", elementType: "qrcode", elementName: "分享二维码", isVariable: false, qrContentMode: "url_with_invite", qrBaseUrl: "https://v.joho.cn/share", qrInviteParam: "inviteCode", qrFallbackMode: "base_url_only", x: 210, y: 620, width: 180, height: 180, qrSize: 180, qrColor: "#000000", qrBgColor: "#FFFFFF", zIndex: 10, sortOrder: 9 },
          { elementKey: "footer_text", elementType: "text", elementName: "底部提示", isVariable: false, content: "扫码积分兑换好物", x: 30, y: 830, width: 540, height: 30, fontSize: 24, fontColor: "#999999", textAlign: "center", zIndex: 10, sortOrder: 10 }
        ]
      }
    ];
    for (const tpl of templates) {
      const existing = await strapi2.documents("plugin::zhao-studio.poster-template").findMany({
        filters: { code: tpl.code },
        limit: 1
      });
      if (existing && existing.length > 0) {
        strapi2.log.info(`[zhao-studio] Poster template "${tpl.code}" already exists, skipping`);
        continue;
      }
      const template = await this.createTemplate({
        name: tpl.name,
        code: tpl.code,
        site: siteId,
        canvasWidth: 600,
        canvasHeight: 1e3,
        backgroundColor: "#FFFFFF",
        isDefault: tpl.isDefault,
        isActive: true,
        requiredVariables: tpl.requiredVariables,
        optionalVariables: tpl.optionalVariables
      });
      strapi2.log.info(`[zhao-studio] Template created: ${tpl.code} (documentId: ${template.documentId})`);
      for (const el of tpl.elements) {
        await this.createElement({ ...el, posterTemplate: template.documentId });
      }
      strapi2.log.info(`[zhao-studio] Poster template "${tpl.code}" seeded successfully`);
    }
    strapi2.log.info("[zhao-studio] Default poster templates seed completed");
    return { success: true, templates: templates.length };
  }
});
const REDIS_NONCE_PREFIX = "zhao:studio:oauth:nonce:";
const NONCE_TTL_SECONDS = 300;
function createRedis() {
  const Redis2 = require("ioredis");
  const redis = new Redis2(getRedisOptions());
  redis.on("error", () => {
  });
  return redis;
}
function encodeState(accountId, nonce) {
  return `${accountId}:${nonce}`;
}
function decodeState(state) {
  if (!state || typeof state !== "string") return null;
  const idx = state.indexOf(":");
  if (idx < 0) return null;
  return { accountId: state.slice(0, idx), nonce: state.slice(idx + 1) };
}
function generateNonce() {
  return (Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10) + Date.now().toString(36)).slice(0, 32);
}
async function issueNonce(strapi2, nonce) {
  const redis = createRedis();
  try {
    await redis.connect();
    await redis.set(`${REDIS_NONCE_PREFIX}${nonce}`, "1", "EX", NONCE_TTL_SECONDS);
  } catch {
    strapi2?.log?.warn?.("[zhao-studio] OAuth nonce 登记跳过（Redis 不可用）");
  } finally {
    redis.disconnect();
  }
}
async function consumeNonce(strapi2, nonce) {
  const redis = createRedis();
  try {
    await redis.connect();
    const key = `${REDIS_NONCE_PREFIX}${nonce}`;
    const exists = await redis.exists(key);
    if (!exists) return false;
    await redis.del(key);
    return true;
  } catch {
    strapi2?.log?.warn?.("[zhao-studio] OAuth nonce 校验跳过（Redis 不可用）");
    return true;
  } finally {
    redis.disconnect();
  }
}
function computeExpiresAt(expiresInSeconds) {
  return new Date(Date.now() + (expiresInSeconds - 60) * 1e3);
}
async function getAccountConfig(strapi2, accountId) {
  const account = await strapi2.documents("plugin::zhao-studio.publish-account").findOne({ documentId: accountId });
  return account?.config || {};
}
const wechatProvider = ({ strapi: strapi2 }) => ({
  platformType: "wechat",
  displayName: "微信公众号",
  async buildAuthorizeUrl(state, accountId) {
    const acctCfg = await getAccountConfig(strapi2, accountId);
    const ssoCfg = strapi2.plugin("zhao-sso").service("sso-oauth-config").findByProviderAndAppType("wechat", "official_account");
    const appId = acctCfg.appId || ssoCfg?.appId || "";
    if (!appId) throw new Error("wechat 未配置 appId（account.config.appId 或 zhao-sso）");
    const redirectUri = acctCfg.redirectUri || ssoCfg?.redirectUris && ssoCfg.redirectUris[0] || process.env.WECHAT_REDIRECT_URI || "";
    const scope = ssoCfg?.scope || "snsapi_userinfo";
    const params = new URLSearchParams({
      appid: appId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope,
      state
    });
    return `https://open.weixin.qq.com/connect/oauth2/authorize?${params.toString()}#wechat_redirect`;
  },
  async exchangeToken(code, accountId) {
    const acctCfg = await getAccountConfig(strapi2, accountId);
    const ssoCfg = strapi2.plugin("zhao-sso").service("sso-oauth-config").findByProviderAndAppType("wechat", "official_account");
    const appId = acctCfg.appId || ssoCfg?.appId || "";
    const appSecret = acctCfg.appSecret || ssoCfg?.appSecret || "";
    if (!appId || !appSecret) throw new Error("wechat 未配置 appId/appSecret");
    const url = "https://api.weixin.qq.com/sns/oauth2/access_token";
    const params = { appid: appId, secret: appSecret, code, grant_type: "authorization_code" };
    const res = await axios.get(url, { params, timeout: 15e3 });
    const data2 = res.data;
    if (data2.errcode) {
      throw new Error(`wechat exchangeToken 失败: errcode=${data2.errcode} errmsg=${data2.errmsg}`);
    }
    return {
      accessToken: data2.access_token,
      refreshToken: data2.refresh_token,
      expiresAt: computeExpiresAt(data2.expires_in),
      openId: data2.openid,
      scope: data2.scope,
      rawResponse: data2
    };
  },
  async refreshToken(refreshToken, accountId) {
    const acctCfg = await getAccountConfig(strapi2, accountId);
    const ssoCfg = strapi2.plugin("zhao-sso").service("sso-oauth-config").findByProviderAndAppType("wechat", "official_account");
    const appId = acctCfg.appId || ssoCfg?.appId || "";
    if (!appId) throw new Error("wechat 未配置 appId");
    const url = "https://api.weixin.qq.com/sns/oauth2/refresh_token";
    const params = { appid: appId, grant_type: "refresh_token", refresh_token: refreshToken };
    const res = await axios.get(url, { params, timeout: 15e3 });
    const data2 = res.data;
    if (data2.errcode) {
      throw new Error(`wechat refreshToken 失败: errcode=${data2.errcode} errmsg=${data2.errmsg}`);
    }
    return {
      accessToken: data2.access_token,
      refreshToken: data2.refresh_token,
      expiresAt: computeExpiresAt(data2.expires_in),
      rawResponse: data2
    };
  }
});
function globalDouyinCfg(strapi2) {
  return strapi2.plugin("zhao-studio").config()?.publish?.platforms?.douyin || {};
}
const douyinProvider = ({ strapi: strapi2 }) => ({
  platformType: "douyin",
  displayName: "抖音开放平台",
  async buildAuthorizeUrl(state, accountId) {
    const acctCfg = await getAccountConfig(strapi2, accountId);
    const gCfg = globalDouyinCfg(strapi2);
    const clientKey = acctCfg.clientKey || gCfg.clientKey || process.env.DOUYIN_CLIENT_KEY;
    const redirectUri = acctCfg.redirectUri || gCfg.redirectUri || process.env.DOUYIN_REDIRECT_URI || "";
    if (!clientKey) throw new Error("douyin 未配置 clientKey");
    const params = new URLSearchParams({
      response_type: "code",
      client_key: clientKey,
      redirect_uri: redirectUri,
      scope: "user_info,aweme.create",
      state
    });
    return `https://open.douyin.com/platform/oauth/authorize?${params.toString()}`;
  },
  async exchangeToken(code, accountId) {
    const acctCfg = await getAccountConfig(strapi2, accountId);
    const gCfg = globalDouyinCfg(strapi2);
    const clientKey = acctCfg.clientKey || gCfg.clientKey || process.env.DOUYIN_CLIENT_KEY;
    const clientSecret = acctCfg.clientSecret || gCfg.clientSecret || process.env.DOUYIN_CLIENT_SECRET;
    if (!clientKey || !clientSecret) throw new Error("douyin 未配置 clientKey/clientSecret");
    const res = await axios.post(
      "https://open.douyin.com/oauth/access_token/",
      { client_key: clientKey, client_secret: clientSecret, code, grant_type: "authorization_code" },
      { headers: { "Content-Type": "application/json" }, timeout: 15e3 }
    );
    const data2 = res.data?.data || res.data;
    if (res.data?.message !== "success") {
      throw new Error(`douyin exchangeToken 失败: ${res.data?.message || JSON.stringify(res.data)}`);
    }
    return {
      accessToken: data2.access_token,
      refreshToken: data2.refresh_token,
      expiresAt: computeExpiresAt(data2.expires_in),
      openId: data2.open_id,
      scope: data2.scope,
      rawResponse: data2
    };
  },
  async refreshToken(refreshToken, accountId) {
    const acctCfg = await getAccountConfig(strapi2, accountId);
    const gCfg = globalDouyinCfg(strapi2);
    const clientKey = acctCfg.clientKey || gCfg.clientKey || process.env.DOUYIN_CLIENT_KEY;
    const clientSecret = acctCfg.clientSecret || gCfg.clientSecret || process.env.DOUYIN_CLIENT_SECRET;
    if (!clientKey || !clientSecret) throw new Error("douyin 未配置 clientKey/clientSecret");
    const res = await axios.post(
      "https://open.douyin.com/oauth/refresh_token/",
      { client_key: clientKey, client_secret: clientSecret, refresh_token: refreshToken, grant_type: "refresh_token" },
      { headers: { "Content-Type": "application/json" }, timeout: 15e3 }
    );
    const data2 = res.data?.data || res.data;
    if (res.data?.message !== "success") {
      throw new Error(`douyin refreshToken 失败: ${res.data?.message || JSON.stringify(res.data)}`);
    }
    return {
      accessToken: data2.access_token,
      refreshToken: data2.refresh_token,
      expiresAt: computeExpiresAt(data2.expires_in),
      rawResponse: data2
    };
  }
});
function globalXhsCfg(strapi2) {
  return strapi2.plugin("zhao-studio").config()?.publish?.platforms?.xiaohongshu || {};
}
const xiaohongshuProvider = ({ strapi: strapi2 }) => ({
  platformType: "xiaohongshu",
  displayName: "小红书开放平台",
  async buildAuthorizeUrl(state, accountId) {
    const acctCfg = await getAccountConfig(strapi2, accountId);
    const gCfg = globalXhsCfg(strapi2);
    const clientId = acctCfg.clientId || gCfg.clientId || process.env.XHS_CLIENT_ID;
    const redirectUri = acctCfg.redirectUri || gCfg.redirectUri || process.env.XHS_REDIRECT_URI || "";
    if (!clientId) throw new Error("xiaohongshu 未配置 clientId");
    const params = new URLSearchParams({
      response_type: "code",
      client_id: clientId,
      redirect_uri: redirectUri,
      scope: "user_info,note.create",
      state
    });
    return `https://open.xiaohongshu.com/oauth/authorize?${params.toString()}`;
  },
  async exchangeToken(code, accountId) {
    const acctCfg = await getAccountConfig(strapi2, accountId);
    const gCfg = globalXhsCfg(strapi2);
    const clientId = acctCfg.clientId || gCfg.clientId || process.env.XHS_CLIENT_ID;
    const clientSecret = acctCfg.clientSecret || gCfg.clientSecret || process.env.XHS_CLIENT_SECRET;
    if (!clientId || !clientSecret) throw new Error("xiaohongshu 未配置 clientId/clientSecret");
    const res = await axios.post(
      "https://open.xiaohongshu.com/oauth/access_token",
      { client_id: clientId, client_secret: clientSecret, code, grant_type: "authorization_code" },
      { headers: { "Content-Type": "application/json" }, timeout: 15e3 }
    );
    const data2 = res.data;
    if (data2.code && data2.code !== 0) {
      throw new Error(`xiaohongshu exchangeToken 失败: code=${data2.code} msg=${data2.msg}`);
    }
    return {
      accessToken: data2.access_token,
      refreshToken: data2.refresh_token,
      expiresAt: computeExpiresAt(data2.expires_in),
      openId: data2.open_id || data2.user_id,
      scope: data2.scope || "",
      rawResponse: data2
    };
  },
  async refreshToken(refreshToken, accountId) {
    const acctCfg = await getAccountConfig(strapi2, accountId);
    const gCfg = globalXhsCfg(strapi2);
    const clientId = acctCfg.clientId || gCfg.clientId || process.env.XHS_CLIENT_ID;
    const clientSecret = acctCfg.clientSecret || gCfg.clientSecret || process.env.XHS_CLIENT_SECRET;
    if (!clientId || !clientSecret) throw new Error("xiaohongshu 未配置 clientId/clientSecret");
    const res = await axios.post(
      "https://open.xiaohongshu.com/oauth/refresh_token",
      { client_id: clientId, client_secret: clientSecret, refresh_token: refreshToken, grant_type: "refresh_token" },
      { headers: { "Content-Type": "application/json" }, timeout: 15e3 }
    );
    const data2 = res.data;
    if (data2.code && data2.code !== 0) {
      throw new Error(`xiaohongshu refreshToken 失败: code=${data2.code} msg=${data2.msg}`);
    }
    return {
      accessToken: data2.access_token,
      refreshToken: data2.refresh_token,
      expiresAt: computeExpiresAt(data2.expires_in),
      rawResponse: data2
    };
  }
});
function getProvider(strapi2, platformType) {
  const providers = {
    wechat: wechatProvider({ strapi: strapi2 }),
    douyin: douyinProvider({ strapi: strapi2 }),
    xiaohongshu: xiaohongshuProvider({ strapi: strapi2 })
  };
  return providers[platformType] || null;
}
const ACCOUNT_UID = "plugin::zhao-studio.publish-account";
const oauthManager = ({ strapi: strapi2 }) => ({
  async getAuthorizeUrl(accountId) {
    const account = await strapi2.documents(ACCOUNT_UID).findOne({ documentId: accountId, populate: { platform: true } });
    if (!account) throw new Error("账号不存在");
    const platformType = account.platform?.type;
    if (!platformType) throw new Error("账号未关联平台");
    const skipOAuth = ["internal", "custom"].includes(platformType);
    if (skipOAuth) throw new Error(`平台 ${platformType} 不需要 OAuth 授权`);
    const provider = getProvider(strapi2, platformType);
    if (!provider) throw new Error(`暂不支持的 OAuth 平台: ${platformType}`);
    const nonce = generateNonce();
    const state = encodeState(accountId, nonce);
    await issueNonce(strapi2, nonce);
    return provider.buildAuthorizeUrl(state, accountId);
  },
  async handleCallback(platformType, code, state) {
    const parsed = decodeState(state);
    if (!parsed) throw new Error("state 参数格式无效");
    const nonceOk = await consumeNonce(strapi2, parsed.nonce);
    if (!nonceOk) throw new Error("OAuth state 校验失败（nonce 已使用）");
    const account = await strapi2.documents(ACCOUNT_UID).findOne({ documentId: parsed.accountId, populate: { platform: true } });
    if (!account) throw new Error("账号不存在");
    if (account.platform?.type !== platformType) throw new Error("平台类型不匹配");
    const provider = getProvider(strapi2, platformType);
    if (!provider) throw new Error(`暂不支持的 OAuth 平台: ${platformType}`);
    const tokenResult = await provider.exchangeToken(code, parsed.accountId);
    await strapi2.documents(ACCOUNT_UID).update({
      documentId: parsed.accountId,
      data: {
        oauthAccessToken: tokenResult.accessToken,
        oauthRefreshToken: tokenResult.refreshToken,
        oauthExpiresAt: tokenResult.expiresAt,
        oauthOpenId: tokenResult.openId,
        oauthScope: tokenResult.scope,
        oauthState: "authorized",
        lastRefreshAt: /* @__PURE__ */ new Date()
      }
    });
    strapi2.log.info(`[zhao-studio] OAuth 授权成功 account=${parsed.accountId} platform=${platformType} openId=${tokenResult.openId}`);
    return { accountId: parsed.accountId, oauthState: "authorized" };
  },
  async ensureValidToken(accountId) {
    const account = await strapi2.documents(ACCOUNT_UID).findOne({ documentId: accountId, populate: { platform: true } });
    if (!account) throw new Error("账号不存在");
    const platformType = account.platform?.type;
    if (platformType === "wechat") {
      return "wechat-official-account-token-via-appid-secret";
    }
    const skipOAuth = ["internal", "custom"].includes(platformType);
    if (skipOAuth) {
      const apiKey = account.config?.apiKey;
      if (!apiKey) throw new Error(`${platformType} 平台未配置 apiKey`);
      return apiKey;
    }
    if (account.oauthState !== "authorized") {
      throw new Error("账号未完成 OAuth 授权（oauthState=" + account.oauthState + "）");
    }
    const expiresAt = account.oauthExpiresAt ? new Date(account.oauthExpiresAt).getTime() : 0;
    if (expiresAt > Date.now() + 5 * 60 * 1e3) {
      return account.oauthAccessToken;
    }
    strapi2.log.info(`[zhao-studio] OAuth token 即将过期，自动续期 account=${accountId}`);
    const provider = getProvider(strapi2, platformType);
    if (!provider) throw new Error(`暂不支持的 OAuth 平台: ${platformType}`);
    const refreshResult = await provider.refreshToken(account.oauthRefreshToken, accountId);
    await strapi2.documents(ACCOUNT_UID).update({
      documentId: accountId,
      data: {
        oauthAccessToken: refreshResult.accessToken,
        oauthRefreshToken: refreshResult.refreshToken || account.oauthRefreshToken,
        oauthExpiresAt: refreshResult.expiresAt,
        oauthState: "authorized",
        lastRefreshAt: /* @__PURE__ */ new Date()
      }
    });
    return refreshResult.accessToken;
  },
  async batchRefreshExpiringTokens() {
    const now = /* @__PURE__ */ new Date();
    const soon = new Date(now.getTime() + 10 * 60 * 1e3);
    const accounts = await strapi2.documents(ACCOUNT_UID).findMany({
      filters: {
        oauthExpiresAt: { $lt: soon },
        oauthState: "authorized",
        isActive: true
      },
      populate: { platform: true }
    });
    let refreshed = 0;
    let failed = 0;
    for (const account of accounts) {
      try {
        await this.ensureValidToken(account.documentId);
        refreshed++;
      } catch (err) {
        strapi2.log.error(`[zhao-studio] OAuth 批量续期失败 account=${account.documentId}: ${err.message}`);
        await strapi2.documents(ACCOUNT_UID).update({
          documentId: account.documentId,
          data: { oauthState: "expired" }
        });
        failed++;
      }
    }
    strapi2.log.info(`[zhao-studio] OAuth 批量续期完成 refreshed=${refreshed} failed=${failed}`);
    return { refreshed, failed };
  },
  async revokeAuthorization(accountId) {
    await strapi2.documents(ACCOUNT_UID).update({
      documentId: accountId,
      data: {
        oauthAccessToken: null,
        oauthRefreshToken: null,
        oauthExpiresAt: null,
        oauthOpenId: null,
        oauthScope: null,
        oauthState: "revoked"
      }
    });
    strapi2.log.info(`[zhao-studio] OAuth 授权已吊销 account=${accountId}`);
  },
  async getStatus(accountId) {
    const account = await strapi2.documents(ACCOUNT_UID).findOne({ documentId: accountId, populate: { platform: true } });
    if (!account) throw new Error("账号不存在");
    return {
      accountId: account.documentId,
      accountName: account.name,
      platformType: account.platform?.type,
      oauthState: account.oauthState,
      oauthExpiresAt: account.oauthExpiresAt,
      oauthOpenId: account.oauthOpenId,
      lastRefreshAt: account.lastRefreshAt
    };
  }
});
let worker$1 = null;
const scheduler = ({ strapi: strapi2 }) => ({
  async registerSchedulers() {
    const queue2 = getSchedulerQueue();
    const redis = getRedis();
    if (!queue2 || !redis) return;
    try {
      const existing = await queue2.getRepeatableJobs();
      for (const j of existing) {
        if (j.id === "scan-and-trigger") {
          await queue2.removeRepeatableByKey(j.key);
        }
      }
    } catch {
    }
    await queue2.add("scan-and-trigger", { type: "scan" }, {
      jobId: "scan-and-trigger",
      repeat: { pattern: "* * * * *" },
      attempts: 3,
      backoff: { type: "exponential", delay: 2e3 },
      removeOnComplete: 20,
      removeOnFail: 10
    });
    if (!worker$1) {
      worker$1 = new bullmq.Worker("studio-scheduler", async () => {
        await this.scanAndTriggerSchedules();
        await this.refreshExpiringTokens();
        return { ok: true };
      }, { connection: redis, concurrency: 1 });
      registerWorker(worker$1);
      strapi2.log.info("[zhao-studio] BullMQ scheduler worker registered (cron=* * * * *)");
    }
  },
  async closeWorker() {
    if (worker$1) {
      try {
        await worker$1.close();
      } catch {
      }
      worker$1 = null;
    }
  },
  async scanAndTriggerSchedules() {
    const now = /* @__PURE__ */ new Date();
    const pending = await strapi2.documents("plugin::zhao-studio.publish-schedule").findMany({
      filters: {
        status: "scheduled",
        scheduledAt: { $lte: now }
      },
      populate: ["video", "gallery", "article"]
    });
    for (const schedule of pending) {
      try {
        let contentType = detectContentType$1(schedule);
        if (!contentType) {
          contentType = await inferContentTypeFromScheduleLnk(strapi2, schedule.id);
        }
        if (!contentType) {
          strapi2.log.error(`[zhao-studio] schedule ${schedule.documentId} 未关联任何内容（populate 和 lnk 表都无），跳过`);
          continue;
        }
        let contentDocumentId;
        const contentRel = schedule[contentType];
        if (contentRel) {
          contentDocumentId = typeof contentRel === "string" ? contentRel : contentRel?.documentId;
        }
        if (!contentDocumentId) {
          const lnkCol = contentType === "article" ? "article_draft_id" : `publish_${contentType}_id`;
          const lnkTable = `zhao_publish_schedules_${contentType}_lnk`;
          const contentTable = contentType === "article" ? "zhao_article_drafts" : `zhao_publish_${contentType}s`;
          const rows = await dbQuery(
            strapi2,
            `SELECT c.document_id FROM ${lnkTable} lnk JOIN ${contentTable} c ON c.id = lnk.${lnkCol} WHERE lnk.publish_schedule_id = $1 LIMIT 1`,
            [schedule.id]
          ).catch(() => []);
          contentDocumentId = rows[0]?.document_id;
        }
        if (!contentDocumentId) {
          strapi2.log.error(`[zhao-studio] schedule ${schedule.documentId} ${contentType} documentId 缺失（populate 和 lnk 表都查不到）`);
          continue;
        }
        const content = await strapi2.documents(CONTENT_UID$2[contentType]).findOne({ documentId: contentDocumentId });
        if (!content) {
          strapi2.log.error(`[zhao-studio] schedule ${schedule.documentId} ${contentType} ${contentDocumentId} 不存在`);
          continue;
        }
        const accountIds = Array.isArray(schedule.accountIds) ? schedule.accountIds : [];
        const accounts = await strapi2.documents("plugin::zhao-studio.publish-account").findMany({
          filters: { documentId: { $in: accountIds }, isActive: true }
        });
        const accountMap = new Map(accounts.map((a) => [a.documentId, a]));
        for (const accId of accountIds) {
          try {
            const account = accountMap.get(accId);
            if (!account) {
              strapi2.log.warn(`[zhao-studio] schedule ${schedule.documentId} account ${accId} 不存在，跳过`);
              continue;
            }
            const record = await createPublishRecord(
              strapi2,
              contentType,
              content.documentId,
              content.id,
              account.documentId,
              account.id,
              { scheduledAt: schedule.scheduledAt }
            );
            const publishQueue2 = strapi2.plugin("zhao-studio").service("publish-queue");
            await publishQueue2.enqueuePublish({
              contentType,
              articleId: contentType === "article" ? content.documentId : void 0,
              accountId: account.documentId,
              publishRecordId: record.documentId,
              triggerSource: "schedule"
            });
          } catch (err) {
            strapi2.log.warn(`[zhao-studio] schedule ${schedule.documentId} account ${accId} enqueue failed: ${err.message}`);
          }
        }
        await strapi2.documents("plugin::zhao-studio.publish-schedule").update({
          documentId: schedule.documentId,
          data: { status: "triggered", triggeredAt: /* @__PURE__ */ new Date() }
        });
        strapi2.log.info(`[zhao-studio] schedule ${schedule.documentId} triggered (${contentType}, ${accountIds.length} accounts)`);
      } catch (err) {
        strapi2.log.error(`[zhao-studio] schedule trigger failed schedule=${schedule.documentId}: ${err.message}`);
      }
    }
    const expired = await strapi2.documents("plugin::zhao-studio.publish-schedule").findMany({
      filters: {
        status: "scheduled",
        scheduledAt: { $lt: new Date(now.getTime() - 24 * 60 * 60 * 1e3) }
      }
    });
    for (const s of expired) {
      await strapi2.documents("plugin::zhao-studio.publish-schedule").update({
        documentId: s.documentId,
        data: { status: "expired" }
      });
    }
  },
  async refreshExpiringTokens() {
    const soon = new Date(Date.now() + 10 * 60 * 1e3);
    const accounts = await strapi2.documents("plugin::zhao-studio.publish-account").findMany({
      filters: {
        oauthExpiresAt: { $lt: soon.toISOString() },
        oauthState: "authorized"
      }
    });
    const oauthManager2 = strapi2.plugin("zhao-studio").service("oauth-manager");
    for (const acc of accounts) {
      try {
        await oauthManager2.ensureValidToken(acc.documentId);
      } catch (err) {
        strapi2.log.warn(`[zhao-studio] auto refresh token failed account=${acc.documentId}: ${err.message}`);
        await strapi2.documents("plugin::zhao-studio.publish-account").update({
          documentId: acc.documentId,
          data: { oauthState: "expired" }
        });
      }
    }
  }
});
const CONTENT_UID = {
  article: "plugin::zhao-studio.article-draft",
  video: "plugin::zhao-studio.publish-video",
  gallery: "plugin::zhao-studio.publish-gallery"
};
const STAGES = {
  VALIDATE: "validateContent",
  ENSURE_TOKEN: "ensureOAuthToken",
  ADAPT: "adaptContent",
  PUBLISH: "publish",
  CHECK_STATUS: "checkStatus",
  FINALIZE: "finalize"
};
const STAGE_TO_STATUS = {
  [STAGES.VALIDATE]: "validating",
  [STAGES.ENSURE_TOKEN]: "validating",
  [STAGES.ADAPT]: "validating",
  [STAGES.PUBLISH]: "publishing",
  [STAGES.CHECK_STATUS]: "checking_status",
  [STAGES.FINALIZE]: "success"
};
let worker = null;
function inferContentTypeFromRecord(record) {
  if (record?.video?.documentId || record?.video) return "video";
  if (record?.gallery?.documentId || record?.gallery) return "gallery";
  if (record?.article?.documentId || record?.article) return "article";
  throw new Error("publish-record 未关联任何内容（article / video / gallery），无法推断 contentType");
}
function buildIdempotentFilter(contentType, contentDocumentId, accountDocumentId) {
  const relField = contentType;
  return {
    [relField]: { documentId: contentDocumentId },
    account: { documentId: accountDocumentId },
    status: { $in: ["pending", "queued", "validating", "uploading_media", "publishing", "checking_status"] },
    createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1e3).toISOString() }
  };
}
const publishQueue = ({ strapi: strapi2 }) => ({
  async enqueuePublish(data2) {
    let queue$1 = getPublishQueue();
    if (!queue$1) {
      strapi2.log.warn("[zhao-studio] getPublishQueue() is null, retrying initStudioQueues()");
      const { initStudioQueues: initStudioQueues2 } = await Promise.resolve().then(() => queue);
      const { publish: publish2 } = await initStudioQueues2();
      queue$1 = publish2 || getPublishQueue();
      if (!queue$1) {
        throw new Error("发布队列不可用，请检查 Redis 连接");
      }
      if (typeof worker === "undefined" || !worker) {
        this.registerProcessors();
      }
    }
    const record = await strapi2.documents("plugin::zhao-studio.publish-record").findOne({ documentId: data2.publishRecordId, populate: ["video", "gallery", "article", "account"] });
    if (!record) {
      throw new Error(`publish-record 不存在: ${data2.publishRecordId}`);
    }
    let contentType = data2.contentType || null;
    if (!contentType) {
      try {
        contentType = inferContentTypeFromRecord(record);
      } catch {
        contentType = await inferContentTypeFromLnk(strapi2, record.id);
      }
    }
    if (!contentType) {
      throw new Error(`publish-record ${data2.publishRecordId} 无法推断 contentType（populate 和 lnk 表都无关联）`);
    }
    let contentId = String(
      record[contentType]?.documentId || record[contentType] || (contentType === "article" ? data2.articleId : void 0) || ""
    );
    if (!contentId) {
      const lnkRef = await resolveContentFromLnk(strapi2, contentType, record.id);
      contentId = lnkRef?.contentDocumentId || "";
    }
    if (!contentId) {
      throw new Error(`publish-record ${data2.publishRecordId} 未关联 ${contentType} 内容（populate 和 lnk 表都查不到）`);
    }
    const inFlight = await strapi2.documents("plugin::zhao-studio.publish-record").findMany({
      filters: {
        $and: [
          buildIdempotentFilter(contentType, contentId, data2.accountId),
          { documentId: { $ne: data2.publishRecordId } }
        ]
      },
      limit: 1,
      sort: { createdAt: "desc" }
    });
    if (inFlight.length > 0) {
      const existing = inFlight[0];
      const ageMin = (Date.now() - new Date(existing.createdAt).getTime()) / 6e4;
      if (ageMin > 30) {
        strapi2.log.warn(`[zhao-studio] 发现超时僵尸 record=${existing.documentId} (${ageMin.toFixed(0)}min), 标记 failed 放行`);
        await strapi2.documents("plugin::zhao-studio.publish-record").update({
          documentId: existing.documentId,
          data: { status: "failed", error: "超时自动清理（超过30分钟未完成）" }
        }).catch(() => {
        });
      } else {
        throw new Error(`该${contentType}在24小时内已在此账号上有进行中的发布任务 (record=${existing.documentId})`);
      }
    }
    const jobData = { ...data2, contentType };
    const job = await queue$1.add("publish-job", jobData, {
      jobId: data2.publishRecordId,
      attempts: 3,
      backoff: { type: "exponential", delay: 3e3 },
      removeOnComplete: 100,
      removeOnFail: 50
    });
    strapi2.log.info(`[zhao-studio] enqueuePublish OK queue=studio-publish jobId=${job.id} record=${data2.publishRecordId}`);
    await strapi2.documents("plugin::zhao-studio.publish-record").update({
      documentId: data2.publishRecordId,
      data: { jobId: String(job.id), status: "queued", queueStage: STAGES.VALIDATE }
    }).catch(() => {
    });
    return String(job.id);
  },
  registerProcessors() {
    if (worker) return;
    const redis = getRedis();
    if (!redis) return;
    const processor = async (job) => {
      const data2 = job.data;
      strapi2.log.info(`[zhao-studio] Worker processing job name=${job.name} id=${job.id} record=${data2.publishRecordId} contentType=${data2.contentType} attempt=${job.attemptsMade}/${job.opts?.attempts ?? 3}`);
      const currentRecord = await strapi2.documents("plugin::zhao-studio.publish-record").findOne({
        documentId: data2.publishRecordId
      }).catch(() => null);
      const newRetryCount = (currentRecord?.retryCount || 0) + 1;
      await strapi2.documents("plugin::zhao-studio.publish-record").update({
        documentId: data2.publishRecordId,
        data: { retryCount: newRetryCount }
      }).catch(() => {
      });
      const stages = [
        STAGES.VALIDATE,
        STAGES.ENSURE_TOKEN,
        STAGES.ADAPT,
        STAGES.PUBLISH,
        STAGES.CHECK_STATUS,
        STAGES.FINALIZE
      ];
      let result = {};
      let errorMsg = null;
      let lastErr = null;
      for (const stage of stages) {
        try {
          strapi2.log.info(`[zhao-studio] → stage=${stage} updating queueStage...`);
          await strapi2.documents("plugin::zhao-studio.publish-record").update({
            documentId: data2.publishRecordId,
            data: { queueStage: stage, status: STAGE_TO_STATUS[stage] }
          }).catch(() => {
          });
          strapi2.log.info(`[zhao-studio] → stage=${stage} calling runStage...`);
          result = await this.runStage(stage, data2, result);
          strapi2.log.info(`[zhao-studio] ✓ stage=${stage} ok`);
        } catch (err) {
          errorMsg = err.message || String(err);
          lastErr = err;
          const platformType = result.account?.platform?.type || "custom";
          const classified = identifyPublishError(err, platformType);
          console.error(`[WORKER-RAW] stage ${stage} failed:`, err);
          strapi2.log.error(`[zhao-studio] publish stage ${stage} failed [${classified.code}] attempt=${job.attemptsMade}: ${errorMsg}`);
          await strapi2.documents("plugin::zhao-studio.publish-record").update({
            documentId: data2.publishRecordId,
            data: {
              status: classified.code === "PUB_012" ? "rejected" : "failed",
              errorCode: classified.code,
              error: errorMsg,
              finishedAt: /* @__PURE__ */ new Date()
            }
          }).catch(() => {
          });
          if (classified.code === "PUB_009") {
            try {
              const oauthManager2 = strapi2.plugin("zhao-studio").service("oauth-manager");
              await oauthManager2.revoke(data2.accountId);
            } catch {
            }
          }
          if (classified.code !== "PUB_012" && newRetryCount < (job.opts?.attempts ?? 3)) {
            strapi2.log.warn(`[zhao-studio] job will auto-retry (attempt ${newRetryCount}/${job.opts?.attempts ?? 3})`);
            throw err;
          }
          strapi2.log.error(`[zhao-studio] job FAILED permanently after ${newRetryCount} attempts`);
          break;
        }
      }
      if (!lastErr) {
        await strapi2.documents("plugin::zhao-studio.publish-record").update({
          documentId: data2.publishRecordId,
          data: {
            status: result.publish_mode === "h5_share" ? "queued" : "success",
            externalId: result.externalId || result.publishId,
            url: result.url || result.accessUrl,
            finishedAt: /* @__PURE__ */ new Date(),
            error: result.publish_mode === "h5_share" ? JSON.stringify({ platform: "douyin", phase: "h5_share", schema: result.schema }) : void 0
          }
        }).catch(() => {
        });
      }
      return result;
    };
    worker = new bullmq.Worker("studio-publish", processor, { connection: redis, concurrency: 5 });
    registerWorker(worker);
    strapi2.log.info("[zhao-studio] BullMQ publish worker registered (concurrency=5)");
  },
  async closeWorker() {
    if (worker) {
      try {
        await worker.close();
      } catch {
      }
      worker = null;
    }
  },
  async runStage(stage, data2, prev2) {
    const { accountId, publishRecordId } = data2;
    strapi2.log.info(`[zhao-studio] runStage ENTER stage=${stage} record=${publishRecordId} account=${accountId} contentType=${data2.contentType}`);
    const record = await strapi2.documents("plugin::zhao-studio.publish-record").findOne({ documentId: publishRecordId, populate: ["video", "gallery", "article", "account"] });
    if (!record) throw new Error(`publish-record 不存在: ${publishRecordId}`);
    let contentType = data2.contentType || null;
    if (!contentType) {
      try {
        contentType = inferContentTypeFromRecord(record);
      } catch {
        contentType = await inferContentTypeFromLnk(strapi2, record.id);
      }
    }
    if (!contentType) throw new Error(`publish-record ${publishRecordId} 无法推断 contentType（populate 和 lnk 表都无关联）`);
    let contentId = String(record[contentType]?.documentId || record[contentType] || "");
    if (!contentId) {
      const lnkRef = await resolveContentFromLnk(strapi2, contentType, record.id);
      contentId = lnkRef?.contentDocumentId || "";
    }
    if (!contentId) throw new Error(`publish-record ${publishRecordId} 未关联 ${contentType} 内容（populate 和 lnk 表都查不到）`);
    const content = await strapi2.documents(CONTENT_UID[contentType]).findOne({ documentId: contentId });
    const account = await strapi2.documents("plugin::zhao-studio.publish-account").findOne({ documentId: accountId, populate: { platform: true } });
    if (!content || !account) throw new Error(`内容或账号不存在 content=${contentId} contentType=${contentType} account=${accountId}`);
    const platformType = account.platform?.type || "custom";
    const channelAdapter2 = strapi2.plugin("zhao-studio").service("channel-adapter");
    if (stage === STAGES.VALIDATE) {
      await strapi2.documents("plugin::zhao-studio.publish-record").update({
        documentId: publishRecordId,
        data: { startedAt: /* @__PURE__ */ new Date() }
      }).catch(() => {
      });
    }
    switch (stage) {
      case STAGES.VALIDATE:
        return { ...prev2, contentType, content, account, platformType };
      case STAGES.ENSURE_TOKEN: {
        const oauthPlatforms = ["wechat", "douyin"];
        if (oauthPlatforms.includes(platformType)) {
          const oauthManager2 = strapi2.plugin("zhao-studio").service("oauth-manager");
          const token = await oauthManager2.ensureValidToken(accountId);
          return { ...prev2, accessToken: token };
        }
        return { ...prev2 };
      }
      case STAGES.ADAPT: {
        const adapted = await channelAdapter2.adaptContent(content, platformType);
        return { ...prev2, adaptedContent: adapted };
      }
      case STAGES.PUBLISH: {
        const publishResult = await channelAdapter2.publish(prev2.adaptedContent, account, contentType);
        return { ...prev2, ...publishResult };
      }
      // RPA 平台（toutiao/xhs/bilibili）publish 成功即 final → pass-through
      // OAuth server API 平台（wechat）需轮询 freepublish/get 确认 → 走下面逻辑
      case STAGES.CHECK_STATUS: {
        if (platformType === "wechat" && prev2.publishId) {
          const ssoWx = strapi2.plugin("zhao-sso")?.service("sso-wechat");
          if (ssoWx?.getAccessToken) {
            const wxToken = await ssoWx.getAccessToken("official_account");
            const { default: axios2 } = await Promise.resolve().then(() => index$2);
            const MAX_POLL = 10;
            const POLL_MS = 5e3;
            for (let i = 0; i < MAX_POLL; i++) {
              await new Promise((r) => setTimeout(r, POLL_MS));
              try {
                const resp = await axios2.post(
                  `https://api.weixin.qq.com/cgi-bin/freepublish/get?access_token=${wxToken}`,
                  { publish_id: prev2.publishId },
                  { headers: { "Content-Type": "application/json" }, timeout: 15e3 }
                );
                const finalData = resp.data;
                if (finalData.publish_status === 0) {
                  const articleUrl = finalData.article_detail?.item?.[0]?.article_url;
                  const articleId = finalData.article_id;
                  return { ...prev2, externalId: articleId, url: articleUrl };
                } else if (finalData.publish_status === 2) {
                  throw new Error(`平台审核拒绝 (freepublish_status=2): ${JSON.stringify(finalData)}`);
                }
              } catch (err) {
                if (err.message.includes("审核拒绝")) throw err;
                continue;
              }
            }
            strapi2.log.warn(`[zhao-studio] wechat freepublish poll timeout for publishId=${prev2.publishId}`);
            return { ...prev2, externalId: prev2.publishId, error: "发布已提交但轮询超时" };
          }
        }
        return { ...prev2 };
      }
      case STAGES.FINALIZE: {
        const { externalId, url, error } = prev2;
        await strapi2.documents("plugin::zhao-studio.publish-record").update({
          documentId: publishRecordId,
          data: { externalId, url, error: error || null }
        }).catch((e) => {
          strapi2.log.warn(`[zhao-studio] FINALIZE 回写 publish-record 失败: ${e?.message}`);
        });
        return prev2;
      }
      default:
        throw new Error(`未知 stage: ${stage}`);
    }
  }
});
async function step(name, fn) {
  try {
    return await fn();
  } catch (err) {
    throw new Error(`[RPA step:${name}] ${err?.message || err}`);
  }
}
async function dumpDebug(page, platform2, label) {
  try {
    const dir = path__namespace.join(os__namespace.tmpdir(), "zhao-rpa-debug");
    fs__namespace.mkdirSync(dir, { recursive: true });
    const stamp = (/* @__PURE__ */ new Date()).toISOString().replace(/[:.]/g, "-");
    const base = path__namespace.join(dir, `${platform2}-${label}-${stamp}`);
    await page.screenshot({ path: `${base}.png`, fullPage: true });
    const html2 = await page.content();
    fs__namespace.writeFileSync(`${base}.html`, html2, "utf-8");
    return `${base}.png`;
  } catch {
    return void 0;
  }
}
async function toUploadPayload(src) {
  const resp = await axios.get(src, { responseType: "arraybuffer", timeout: 3e4 });
  const rawType = resp.headers["content-type"];
  const mimeType = (typeof rawType === "string" ? rawType.split(";")[0] : "") || "image/jpeg";
  const ext = mimeType.split("/")[1] || "jpg";
  const name = `rpa-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  return { name, mimeType, buffer: Buffer.from(resp.data) };
}
function isLocalPath(src) {
  return !/^https?:\/\//i.test(src);
}
const SELECTORS$1 = {
  /** 发布页顶部「上传图文 / 上传视频」切换 */
  imageTextTab: 'div.creator-tab:has-text("上传图文"), span:has-text("上传图文"), div:has-text("上传图文")',
  /** 图片文件输入框 */
  fileInput: 'input[type="file"]',
  /** 标题输入（占位符含「标题」） */
  titleInput: 'input[placeholder*="标题"], input.d-text, .title-input input',
  /** 正文富文本编辑器（Quill） */
  contentEditor: 'div.ql-editor, div[contenteditable="true"], #post-textarea',
  /** 「发布」按钮 */
  publishButton: 'button:has-text("发布"), div.publishBtn button, button.d-button.primary',
  /** 发布成功标志：成功页或成功提示 */
  successIndicator: "text=发布成功, text=笔记发布成功, text=发布完成"
};
async function uploadImages(page, images) {
  if (!images?.length) return;
  await step("uploadImages", async () => {
    const input = page.locator(SELECTORS$1.fileInput).first();
    await input.waitFor({ state: "attached", timeout: 2e4 });
    const payloads = [];
    for (const src of images) {
      payloads.push(isLocalPath(src) ? src : await toUploadPayload(src));
    }
    await input.setInputFiles(payloads);
    await page.waitForTimeout(4e3);
  });
}
const driver$1 = {
  platform: "xiaohongshu",
  async publish(page, input, _workDir) {
    await step("selectImageTextTab", async () => {
      const tab = page.locator(SELECTORS$1.imageTextTab).first();
      await tab.waitFor({ state: "visible", timeout: 3e4 });
      await tab.click();
    });
    await uploadImages(page, input.images ?? (input.coverImage ? [input.coverImage] : void 0));
    await step("fillTitle", async () => {
      const title = page.locator(SELECTORS$1.titleInput).first();
      await title.waitFor({ state: "visible", timeout: 2e4 });
      await title.fill((input.title || "").slice(0, 20));
    });
    await step("fillContent", async () => {
      const editor = page.locator(SELECTORS$1.contentEditor).first();
      await editor.waitFor({ state: "visible", timeout: 2e4 });
      await editor.click();
      await editor.fill(input.content || "");
    });
    await step("clickPublish", async () => {
      const btn = page.locator(SELECTORS$1.publishButton).last();
      await btn.waitFor({ state: "visible", timeout: 2e4 });
      await btn.click();
    });
    await step("awaitSuccess", async () => {
      try {
        await page.waitForURL(/publish\/success|note-manager/, { timeout: 3e4 });
      } catch {
        await page.locator(SELECTORS$1.successIndicator).first().waitFor({ state: "visible", timeout: 15e3 });
      }
    });
    const url = page.url();
    return {
      success: true,
      externalId: url.split("/").filter(Boolean).pop(),
      url
    };
  }
};
const SELECTORS = {
  /** 标题输入 */
  titleInput: 'textarea[placeholder*="标题"], input[placeholder*="标题"], .article-title textarea',
  /** 正文编辑器（ProseMirror 富文本） */
  contentEditor: 'div.ProseMirror, div[contenteditable="true"], .ql-editor',
  /** 「预览并发布 / 发布」按钮 */
  publishButton: 'button:has-text("预览并发布"), button:has-text("发布"), .publish-btn button',
  /** 二次确认弹层中的「确认发布」 */
  confirmPublish: 'button:has-text("确认发布"), button:has-text("确定")',
  /** 发布成功标志 */
  successIndicator: "text=发布成功, text=已发布, text=发表成功"
};
const driver = {
  platform: "toutiao",
  async publish(page, input, _workDir) {
    await step("fillTitle", async () => {
      const title = page.locator(SELECTORS.titleInput).first();
      await title.waitFor({ state: "visible", timeout: 3e4 });
      await title.fill(input.title || "");
    });
    await step("fillContent", async () => {
      const editor = page.locator(SELECTORS.contentEditor).first();
      await editor.waitFor({ state: "visible", timeout: 2e4 });
      await editor.click();
      await editor.fill(input.content || "");
    });
    await step("clickPublish", async () => {
      const btn = page.locator(SELECTORS.publishButton).first();
      await btn.waitFor({ state: "visible", timeout: 2e4 });
      await btn.click();
    });
    await step("confirmPublish", async () => {
      const confirm = page.locator(SELECTORS.confirmPublish).first();
      try {
        await confirm.waitFor({ state: "visible", timeout: 5e3 });
        await confirm.click();
      } catch {
      }
    });
    await step("awaitSuccess", async () => {
      try {
        await page.waitForURL(/graphic\/publish-success|content-manage|profile_v4/, { timeout: 3e4 });
      } catch {
        await page.locator(SELECTORS.successIndicator).first().waitFor({ state: "visible", timeout: 15e3 });
      }
    });
    const url = page.url();
    return {
      success: true,
      externalId: url.split("/").filter(Boolean).pop(),
      url
    };
  }
};
const bilibili = {
  platform: "bilibili",
  async publish(page, input, workDir) {
    {
      throw new Error("bilibili RPA 驱动尚未在真实浏览器验证（选择器 TODO），暂不可用");
    }
  },
  async publishVideo(_page, _input, _workDir) {
    throw new Error("bilibili RPA publishVideo 选择器待实测");
  },
  async publishArticle(_page, _input, _workDir) {
    throw new Error("bilibili RPA publishArticle 选择器待实测");
  }
};
const DRIVERS = { xiaohongshu: driver$1, toutiao: driver, bilibili };
function getRpaDriver(platform2) {
  const driver2 = DRIVERS[platform2];
  if (!driver2) {
    throw new Error(`平台 ${platform2} 没有 RPA 驱动实现`);
  }
  return driver2;
}
const LOGIN_SESSIONS = /* @__PURE__ */ new Map();
const LOGIN_SESSION_TTL_MS = 5 * 60 * 1e3;
const RPA_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
const RPA_VIEWPORT = { width: 1280, height: 800 };
const STEALTH_JS = `
() => {
  // 1. navigator.webdriver → undefined（W3C 标准自动化检测标记）
  Object.defineProperty(navigator, 'webdriver', { get: () => undefined, configurable: true });

  // 2. 伪造 chrome 对象（部分站点检测 window.chrome.runtime）
  if (!window.chrome) {
    Object.defineProperty(window, 'chrome', {
      value: { runtime: {}, loadTimes: () => ({ commitLoadTime: Date.now() / 1000 }) },
      configurable: true,
    });
  } else if (!window.chrome.runtime) {
    window.chrome.runtime = {};
  }

  // 3. 伪造 plugins 数组（headless 默认 plugins.length=0）
  if (navigator.plugins.length === 0) {
    const fakePlugins = [
      { name: 'Chrome PDF Plugin', filename: 'internal-pdf-viewer', description: 'Portable Document Format' },
      { name: 'Chrome PDF Viewer', filename: 'mhjfbmdgcfjbbpaeojofohoefgiehjai', description: '' },
      { name: 'Native Client', filename: 'internal-nacl-plugin', description: '' },
    ];
    Object.defineProperty(navigator, 'plugins', {
      get: () => fakePlugins,
      configurable: true,
    });
  }

  // 4. 伪造 permissions.query（headless notifications 默认 denied）
  const origQuery = navigator.permissions?.query?.bind(navigator.permissions);
  if (origQuery && !(navigator as any).__pwStealthPatched) {
    navigator.permissions.query = (descriptor: any) =>
      origQuery(descriptor).then((result: any) => {
        if (descriptor.name === 'notifications' && result.state === 'denied') {
          return { ...result, state: 'granted' };
        }
        return result;
      });
    (navigator as any).__pwStealthPatched = true;
  }

  // 5. 伪造 languages（部分站点检测 navigator.languages 只有 en-US）
  if (navigator.languages.length < 2) {
    Object.defineProperty(navigator, 'languages', {
      get: () => ['zh-CN', 'zh', 'en-US', 'en'],
      configurable: true,
    });
  }
}
`;
const RPA_PLATFORMS = {
  xiaohongshu: {
    platform: "xiaohongshu",
    publishUrl: "https://creator.xiaohongshu.com/publish/publish",
    loginUrl: "https://creator.xiaohongshu.com/login",
    cookieDomain: ".xiaohongshu.com",
    // 登录页默认短信登录 tab，扫码入口是右上角 base64 图标（无文字）
    qrTabSelector: ".login-box-container img"
  },
  toutiao: {
    platform: "toutiao",
    publishUrl: "https://mp.toutiao.com/profile_v4/graphic/publish",
    loginUrl: "https://mp.toutiao.com/login",
    cookieDomain: ".toutiao.com"
  },
  bilibili: {
    platform: "bilibili",
    publishUrl: "https://member.bilibili.com/platform/upload/video/frame.html",
    loginUrl: "https://passport.bilibili.com/login",
    cookieDomain: ".bilibili.com"
  }
};
const rpaClient = ({ strapi: strapi2 }) => ({
  // ============ 运行时依赖检查 ============
  async ensurePlaywrightRuntime() {
    try {
      const _pw = await import("playwright");
    } catch {
      throw new Error("RPA runtime 未安装。服务器需执行: npm i playwright && npx playwright install chromium");
    }
  },
  // ============ Cookie 管理 ============
  async getCookies(accountId) {
    const acc = await strapi2.documents("plugin::zhao-studio.publish-account").findOne({ documentId: accountId });
    if (!acc?.rpaCookies) return [];
    try {
      return JSON.parse(acc.rpaCookies);
    } catch {
      return [];
    }
  },
  async saveCookies(accountId, cookies2) {
    await strapi2.documents("plugin::zhao-studio.publish-account").update({
      documentId: accountId,
      data: {
        rpaCookies: JSON.stringify(cookies2),
        rpaCookiesAt: /* @__PURE__ */ new Date()
      }
    });
  },
  isCookiesFresh(cookies2, maxAgeMs = 3 * 24 * 60 * 60 * 1e3) {
    if (cookies2.length === 0) return false;
    const now = Date.now();
    const valid = cookies2.filter((c) => !c.expires || c.expires * 1e3 > now);
    if (valid.length === 0) return false;
    const minExpires = valid.reduce((min, c) => c.expires ? Math.min(min, c.expires * 1e3) : min, Infinity);
    if (minExpires === Infinity) return true;
    return now < minExpires - maxAgeMs;
  },
  async clearCookies(accountId) {
    await this.saveCookies(accountId, []);
  },
  async getCookiesStatus(accountId) {
    const acc = await strapi2.documents("plugin::zhao-studio.publish-account").findOne({
      documentId: accountId,
      populate: ["platform"]
    });
    if (!acc) throw new Error("账号不存在");
    const cookies2 = await this.getCookies(accountId);
    return {
      platformType: acc.platform?.type || null,
      hasCookies: cookies2.length > 0,
      cookieCount: cookies2.length,
      fresh: this.isCookiesFresh(cookies2),
      cookiesAt: acc.rpaCookiesAt || null
    };
  },
  /** 解析账号对应的 RPA 平台，非 xiaohongshu/toutiao 直接报错 */
  async resolveAccountPlatform(accountId) {
    const acc = await strapi2.documents("plugin::zhao-studio.publish-account").findOne({
      documentId: accountId,
      populate: ["platform"]
    });
    if (!acc) throw new Error("账号不存在");
    const type = acc.platform?.type;
    if (type !== "xiaohongshu" && type !== "toutiao" && type !== "bilibili") {
      throw new Error(`账号平台 ${type || "未知"} 不支持 RPA（仅 xiaohongshu / toutiao / bilibili）`);
    }
    return type;
  },
  // ============ 浏览器生命周期 ============
  /** zhao-common 共享 browser-manager 服务（方案A：全进程唯一 Browser 单例，四道闸门） */
  getSharedBrowserSvc() {
    return strapi2.plugin?.("zhao-common")?.service?.("browser-manager") ?? null;
  },
  /**
   * 获取一个可用 Context：优先走 zhao-common 共享 Browser 单例（内存守门/并发闸统一管理），
   * 仅当 zhao-common 服务整体不可用时才本地 launch 兜底。共享服务返回 null（内存守门降级/
   * 启动失败）时直接抛错——绝不能绕过内存守门再起独立浏览器，否则 OOM 防线失效。
   * opts.cookies: 平台登录态（domain 过滤后由调用方传入，共享模式 addCookies 注入）
   */
  async acquireContext(opts) {
    const shared = this.getSharedBrowserSvc();
    if (shared && typeof shared.openContext === "function") {
      const handle = await shared.openContext({
        ...opts?.cookies?.length ? { cookies: opts.cookies } : {},
        userAgent: RPA_UA,
        locale: "zh-CN",
        viewport: RPA_VIEWPORT,
        initScripts: [STEALTH_JS]
      });
      if (!handle) {
        throw new Error(
          "共享浏览器不可用（内存守门降级或启动失败），请稍后重试或检查服务器可用内存（zhao-common browser-manager）"
        );
      }
      return { ctx: handle.context, release: handle.close };
    }
    strapi2.log.warn("[zhao-studio] zhao-common browser-manager 不可用，RPA 本地 launch 兜底（建议启用 zhao-common 共享浏览器）");
    const browser = await this.launchBrowser(true);
    const ctx = await browser.newContext({ viewport: RPA_VIEWPORT, userAgent: RPA_UA, locale: "zh-CN" });
    if (opts?.cookies?.length) {
      await ctx.addCookies(opts.cookies);
    }
    await ctx.addInitScript(STEALTH_JS);
    return {
      ctx,
      release: async () => {
        await ctx.close().catch(() => {
        });
        await browser.close().catch(() => {
        });
      }
    };
  },
  async launchBrowser(headless = true) {
    await this.ensurePlaywrightRuntime();
    const { chromium } = await import("playwright");
    const browser = await chromium.launch({
      headless,
      args: [
        "--no-sandbox",
        "--disable-blink-features=AutomationControlled",
        "--disable-dev-shm-usage",
        "--disable-gpu",
        "--single-process"
      ]
    });
    return browser;
  },
  async captureCookies(ctx, platform2) {
    const platformCfg = RPA_PLATFORMS[platform2];
    const all3 = await ctx.cookies();
    return all3.filter((c) => c.domain.includes(platformCfg.cookieDomain.replace(/^\./, "")));
  },
  // ============ 扫码登录会话 ============
  /** 关闭指定账号的登录会话（存在才关）：关 Context 并归还槽位/关闭兜底 Browser */
  async closeLoginSession(accountId) {
    const s = LOGIN_SESSIONS.get(accountId);
    if (!s) return;
    LOGIN_SESSIONS.delete(accountId);
    await s.release?.().catch(() => {
    });
  },
  /** 清理过期会话 */
  async _sweepLoginSessions() {
    const now = Date.now();
    for (const [accountId, s] of LOGIN_SESSIONS) {
      if (now - s.createdAt > LOGIN_SESSION_TTL_MS) {
        await this.closeLoginSession(accountId);
      }
    }
  },
  /**
   * 开启扫码登录：取 Context（共享 Browser 单例优先）→ 打开平台登录页 → 截图二维码返回（dataURL）。
   * 操作者扫码后调用 finishLoginSession 抓取并保存 cookie。
   * headless 参数仅为兼容旧签名保留：共享模式下 Browser 由 zhao-common 统一管理（Linux 恒 headless）。
   * ⚠️ 需真实浏览器环境（服务器装 playwright + chromium），当前无验证环境、选择器未实测。
   */
  async openLoginSession(accountId, headless = true) {
    await this._sweepLoginSessions();
    const platform2 = await this.resolveAccountPlatform(accountId);
    await this.closeLoginSession(accountId);
    const platformCfg = RPA_PLATFORMS[platform2];
    const { ctx, release } = await this.acquireContext();
    const page = await ctx.newPage();
    await page.goto(platformCfg.loginUrl, { waitUntil: "domcontentloaded", timeout: 6e4 });
    await page.waitForTimeout(1500);
    try {
      const tab = platformCfg.qrTabSelector ? page.locator(platformCfg.qrTabSelector).first() : page.getByText(/扫码|二维码/).first();
      await tab.click({ timeout: 4e3 });
      await page.waitForTimeout(2e3);
    } catch {
    }
    const buffer = await page.screenshot({ type: "png" });
    LOGIN_SESSIONS.set(accountId, { ctx, page, release, platform: platform2, createdAt: Date.now() });
    return {
      platform: platform2,
      loginUrl: platformCfg.loginUrl,
      qrImage: `data:image/png;base64,${buffer.toString("base64")}`,
      expiresInSec: Math.floor(LOGIN_SESSION_TTL_MS / 1e3),
      hint: "请用手机 App 扫码登录，完成后调用 finishLogin"
    };
  },
  /** 扫码完成后：抓取会话 cookie 持久化 */
  async finishLoginSession(accountId) {
    await this._sweepLoginSessions();
    const s = LOGIN_SESSIONS.get(accountId);
    if (!s) throw new Error("登录会话不存在或已过期，请重新获取二维码");
    const cookies2 = await this.captureCookies(s.ctx, s.platform);
    if (cookies2.length === 0) {
      throw new Error("未检测到登录态 cookie，请确认已在手机端完成扫码");
    }
    await this.saveCookies(accountId, cookies2);
    await this.closeLoginSession(accountId);
    return { platform: s.platform, cookieCount: cookies2.length };
  },
  // ============ 发布（驱动分发） ============
  async publishViaRPA(params) {
    const { platform: platform2, accountId, title, content, coverImage, images, videoUrl } = params;
    const platformCfg = RPA_PLATFORMS[platform2];
    const driver2 = getRpaDriver(platform2);
    const cookies2 = await this.getCookies(accountId);
    if (!this.isCookiesFresh(cookies2)) {
      return {
        success: false,
        error: `RPA cookie 过期或未配置。请调用 POST /v1/admin/rpa/login/${accountId} 获取二维码完成扫码登录`
      };
    }
    const platformCfgCookies = cookies2.filter(
      (c) => c.domain && platformCfg.cookieDomain.includes(c.domain.replace(/^\./, ""))
    );
    const { ctx, release } = await this.acquireContext({ cookies: platformCfgCookies });
    const page = await ctx.newPage();
    try {
      await page.goto(platformCfg.publishUrl, { waitUntil: "domcontentloaded", timeout: 3e4 });
      return await driver2.publish(page, { title, content, coverImage, images, videoUrl }, os__namespace.tmpdir());
    } catch (err) {
      const shot = await dumpDebug(page, platform2, "publish-fail");
      return {
        success: false,
        error: `RPA 发布失败: ${err.message}${shot ? `（现场已留存: ${shot}）` : ""}`
      };
    } finally {
      try {
        const freshCookies = await this.captureCookies(ctx, platform2);
        if (freshCookies.length > 0) {
          await this.saveCookies(accountId, freshCookies);
        }
      } catch {
      }
      await release().catch(() => {
      });
    }
  }
});
const services = {
  collect,
  scraper,
  quality,
  "ai-assist": aiAssist,
  publish,
  "channel-adapter": channelAdapter,
  "internal-api": internalApi,
  "status-sync": statusSync,
  analytics,
  aggregation,
  "sync-event": syncEvent$1,
  "promo-channel": promoChannel$1,
  "promo-campaign": promoCampaign$1,
  "ab-test": abTest,
  "channel-report": channelReport,
  ad,
  "poster": poster,
  "oauth-manager": oauthManager,
  scheduler,
  "publish-queue": publishQueue,
  "rpa-client": rpaClient
};
const policies = {};
const middlewares = {};
const kind$m = "collectionType";
const collectionName$m = "zhao_article_drafts";
const info$m = { "singularName": "article-draft", "pluralName": "article-drafts", "displayName": "草稿文章", "description": "采集并加工后的草稿文章" };
const options$m = { "draftAndPublish": true };
const pluginOptions$m = { "content-manager": { "visible": true }, "content-type-builder": { "visible": true } };
const attributes$m = { "title": { "type": "string", "required": true, "maxLength": 200 }, "content": { "type": "richtext", "required": true }, "sourceUrl": { "type": "string" }, "sourceTitle": { "type": "string" }, "sourcePublishedAt": { "type": "datetime" }, "sourceAuthor": { "type": "string" }, "category": { "type": "string" }, "status": { "type": "enumeration", "enum": ["draft", "processing", "ready", "published"], "default": "draft" }, "aiProcessed": { "type": "boolean", "default": false }, "aiSummary": { "type": "text" }, "aiOptimizedTitle": { "type": "string" }, "publishRecords": { "type": "relation", "relation": "oneToMany", "target": "plugin::zhao-studio.publish-record", "mappedBy": "article" }, "publishSchedules": { "type": "relation", "relation": "oneToMany", "target": "plugin::zhao-studio.publish-schedule", "mappedBy": "article" }, "browserLogs": { "type": "relation", "relation": "oneToMany", "target": "plugin::zhao-studio.browser-log", "mappedBy": "article" }, "statSummaries": { "type": "relation", "relation": "oneToMany", "target": "plugin::zhao-studio.stat-summary", "mappedBy": "article" }, "websiteArticles": { "type": "relation", "relation": "oneToMany", "target": "plugin::zhao-website.article", "mappedBy": "sourceArticleDraft" }, "syncEvents": { "type": "relation", "relation": "oneToMany", "target": "plugin::zhao-studio.sync-event", "mappedBy": "targetDraftId" }, "scope": { "type": "enumeration", "enum": ["current", "global", "tenant"], "default": "current" }, "scopeTenantId": { "type": "string" }, "publishedAt": { "type": "datetime" }, "createdAt": { "type": "datetime" }, "updatedAt": { "type": "datetime" } };
const schema$m = {
  kind: kind$m,
  collectionName: collectionName$m,
  info: info$m,
  options: options$m,
  pluginOptions: pluginOptions$m,
  attributes: attributes$m
};
const articleDraft = { schema: schema$m };
const kind$l = "collectionType";
const collectionName$l = "zhao_collect_sources";
const info$l = { "singularName": "collect-source", "pluralName": "collect-sources", "displayName": "采集源", "description": "内容采集源配置" };
const options$l = { "draftAndPublish": false };
const pluginOptions$l = { "content-manager": { "visible": true }, "content-type-builder": { "visible": true } };
const attributes$l = { "name": { "type": "string", "required": true, "maxLength": 100 }, "url": { "type": "string", "required": true }, "type": { "type": "enumeration", "enum": ["template", "custom"], "default": "template" }, "template": { "type": "string" }, "titleSelector": { "type": "string" }, "contentSelector": { "type": "string" }, "authorSelector": { "type": "string" }, "dateSelector": { "type": "string" }, "isActive": { "type": "boolean", "default": true }, "tasks": { "type": "relation", "relation": "oneToMany", "target": "plugin::zhao-studio.collect-task", "mappedBy": "source" }, "lastCollectedAt": { "type": "datetime" }, "createdAt": { "type": "datetime" }, "updatedAt": { "type": "datetime" } };
const schema$l = {
  kind: kind$l,
  collectionName: collectionName$l,
  info: info$l,
  options: options$l,
  pluginOptions: pluginOptions$l,
  attributes: attributes$l
};
const collectSource = { schema: schema$l };
const kind$k = "collectionType";
const collectionName$k = "zhao_collect_tasks";
const info$k = { "singularName": "collect-task", "pluralName": "collect-tasks", "displayName": "采集任务", "description": "内容采集任务临时状态" };
const options$k = { "draftAndPublish": false };
const pluginOptions$k = { "content-manager": { "visible": true }, "content-type-builder": { "visible": true } };
const attributes$k = { "source": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-studio.collect-source", "inversedBy": "tasks" }, "titles": { "type": "json" }, "selectedTitles": { "type": "json" }, "status": { "type": "enumeration", "enum": ["pending", "fetching_titles", "waiting_selection", "fetching_content", "completed", "failed"], "default": "pending" }, "error": { "type": "text" }, "retryCount": { "type": "integer", "default": 0 }, "createdAt": { "type": "datetime" }, "updatedAt": { "type": "datetime" } };
const schema$k = {
  kind: kind$k,
  collectionName: collectionName$k,
  info: info$k,
  options: options$k,
  pluginOptions: pluginOptions$k,
  attributes: attributes$k
};
const collectTask = { schema: schema$k };
const kind$j = "collectionType";
const collectionName$j = "zhao_publish_platforms";
const info$j = { "singularName": "publish-platform", "pluralName": "publish-platforms", "displayName": "发布平台", "description": "发布平台类型配置" };
const options$j = { "draftAndPublish": false };
const pluginOptions$j = { "content-manager": { "visible": true }, "content-type-builder": { "visible": true } };
const attributes$j = { "name": { "type": "string", "required": true, "maxLength": 100 }, "type": { "type": "enumeration", "enum": ["toutiao", "xiaohongshu", "wechat", "douyin", "bilibili", "taobao", "pdd", "douyin-ecom", "jd", "custom", "internal"], "required": true }, "category": { "type": "enumeration", "enum": ["content", "social", "ecommerce", "custom"], "required": true, "default": "content" }, "description": { "type": "text" }, "isActive": { "type": "boolean", "default": true }, "accounts": { "type": "relation", "relation": "oneToMany", "target": "plugin::zhao-studio.publish-account", "mappedBy": "platform" }, "createdAt": { "type": "datetime" }, "updatedAt": { "type": "datetime" } };
const schema$j = {
  kind: kind$j,
  collectionName: collectionName$j,
  info: info$j,
  options: options$j,
  pluginOptions: pluginOptions$j,
  attributes: attributes$j
};
const publishPlatform = { schema: schema$j };
const kind$i = "collectionType";
const collectionName$i = "zhao_publish_accounts";
const info$i = { "singularName": "publish-account", "pluralName": "publish-accounts", "displayName": "发布账号", "description": "发布账号配置（一个平台可有多个账号）" };
const options$i = { "draftAndPublish": false };
const pluginOptions$i = { "content-manager": { "visible": true }, "content-type-builder": { "visible": true } };
const attributes$i = { "name": { "type": "string", "required": true, "maxLength": 100 }, "platform": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-studio.publish-platform", "inversedBy": "accounts" }, "config": { "type": "json" }, "isActive": { "type": "boolean", "default": true }, "publishRecords": { "type": "relation", "relation": "oneToMany", "target": "plugin::zhao-studio.publish-record", "mappedBy": "account" }, "lastPublishedAt": { "type": "datetime" }, "oauthAccessToken": { "type": "string", "maxLength": 1e3 }, "oauthRefreshToken": { "type": "string", "maxLength": 1e3 }, "oauthExpiresAt": { "type": "datetime" }, "oauthOpenId": { "type": "string", "maxLength": 200 }, "oauthScope": { "type": "string", "maxLength": 500 }, "oauthState": { "type": "enumeration", "enum": ["unauthorized", "authorized", "expired", "revoked"], "default": "unauthorized", "required": true }, "lastRefreshAt": { "type": "datetime" }, "rpaCookies": { "type": "text", "description": "RPA 平台 (xiaohongshu/toutiao) 的 cookie JSON 数组" }, "rpaCookiesAt": { "type": "datetime", "description": "RPA cookie 最后刷新时间，用于判断是否过期" }, "createdAt": { "type": "datetime" }, "updatedAt": { "type": "datetime" } };
const schema$i = {
  kind: kind$i,
  collectionName: collectionName$i,
  info: info$i,
  options: options$i,
  pluginOptions: pluginOptions$i,
  attributes: attributes$i
};
const publishAccount = { schema: schema$i };
const kind$h = "collectionType";
const collectionName$h = "zhao_publish_records";
const info$h = { "singularName": "publish-record", "pluralName": "publish-records", "displayName": "发布记录", "description": "文章发布到账号的记录" };
const options$h = { "draftAndPublish": false };
const pluginOptions$h = { "content-manager": { "visible": true }, "content-type-builder": { "visible": true } };
const attributes$h = { "article": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-studio.article-draft", "inversedBy": "publishRecords" }, "video": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-studio.publish-video", "inversedBy": "publishRecords" }, "gallery": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-studio.publish-gallery", "inversedBy": "publishRecords" }, "account": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-studio.publish-account", "inversedBy": "publishRecords" }, "externalId": { "type": "string" }, "status": { "type": "enumeration", "enum": ["pending", "queued", "validating", "uploading_media", "publishing", "checking_status", "success", "partial_success", "failed", "rejected"], "default": "pending" }, "scheduledAt": { "type": "datetime" }, "startedAt": { "type": "datetime" }, "finishedAt": { "type": "datetime" }, "jobId": { "type": "string" }, "queueStage": { "type": "string" }, "error": { "type": "text" }, "errorCode": { "type": "string" }, "retryCount": { "type": "integer", "default": 0 }, "publishedAt": { "type": "datetime" }, "createdAt": { "type": "datetime" }, "updatedAt": { "type": "datetime" }, "abVariant": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-studio.ab-variant" } };
const schema$h = {
  kind: kind$h,
  collectionName: collectionName$h,
  info: info$h,
  options: options$h,
  pluginOptions: pluginOptions$h,
  attributes: attributes$h
};
const publishRecord = { schema: schema$h };
const kind$g = "collectionType";
const collectionName$g = "zhao_publish_schedules";
const info$g = { "singularName": "publish-schedule", "pluralName": "publish-schedules", "displayName": "定时发布任务", "description": "预约发布，到点自动触发" };
const options$g = { "draftAndPublish": false };
const pluginOptions$g = { "content-manager": { "visible": true }, "content-type-builder": { "visible": true } };
const attributes$g = { "name": { "type": "string" }, "article": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-studio.article-draft", "inversedBy": "publishSchedules" }, "video": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-studio.publish-video", "inversedBy": "publishSchedules" }, "gallery": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-studio.publish-gallery", "inversedBy": "publishSchedules" }, "accountIds": { "type": "json" }, "scheduledAt": { "type": "datetime", "required": true }, "triggeredAt": { "type": "datetime" }, "status": { "type": "enumeration", "enum": ["scheduled", "triggered", "cancelled", "expired"], "default": "scheduled" }, "publishRecords": { "type": "relation", "relation": "oneToMany", "target": "plugin::zhao-studio.publish-record" }, "createdBy": { "type": "relation", "relation": "manyToOne", "target": "admin::user" } };
const schema$g = {
  kind: kind$g,
  collectionName: collectionName$g,
  info: info$g,
  options: options$g,
  pluginOptions: pluginOptions$g,
  attributes: attributes$g
};
const publishSchedule = { schema: schema$g };
const kind$f = "collectionType";
const collectionName$f = "zhao_publish_videos";
const info$f = { "singularName": "publish-video", "pluralName": "publish-videos", "displayName": "短视频", "description": "待发布到各平台的短视频素材" };
const options$f = { "draftAndPublish": true };
const pluginOptions$f = { "content-manager": { "visible": true }, "content-type-builder": { "visible": true } };
const attributes$f = { "title": { "type": "string", "required": true, "maxLength": 200 }, "videoUrl": { "type": "string", "required": true }, "coverImage": { "type": "string" }, "description": { "type": "text" }, "duration": { "type": "integer" }, "size": { "type": "integer" }, "tags": { "type": "json" }, "status": { "type": "enumeration", "enum": ["draft", "processing", "ready", "published"], "default": "draft" }, "publishRecords": { "type": "relation", "relation": "oneToMany", "target": "plugin::zhao-studio.publish-record", "mappedBy": "video" }, "publishSchedules": { "type": "relation", "relation": "oneToMany", "target": "plugin::zhao-studio.publish-schedule", "mappedBy": "video" }, "scope": { "type": "enumeration", "enum": ["current", "global", "tenant"], "default": "current" }, "scopeTenantId": { "type": "string" }, "publishedAt": { "type": "datetime" }, "createdAt": { "type": "datetime" }, "updatedAt": { "type": "datetime" } };
const schema$f = {
  kind: kind$f,
  collectionName: collectionName$f,
  info: info$f,
  options: options$f,
  pluginOptions: pluginOptions$f,
  attributes: attributes$f
};
const publishVideo = { schema: schema$f };
const kind$e = "collectionType";
const collectionName$e = "zhao_publish_galleries";
const info$e = { "singularName": "publish-gallery", "pluralName": "publish-galleries", "displayName": "图集", "description": "待发布到各平台的多图素材" };
const options$e = { "draftAndPublish": true };
const pluginOptions$e = { "content-manager": { "visible": true }, "content-type-builder": { "visible": true } };
const attributes$e = { "title": { "type": "string", "required": true, "maxLength": 200 }, "images": { "type": "json", "required": true }, "description": { "type": "text" }, "coverImage": { "type": "string" }, "tags": { "type": "json" }, "status": { "type": "enumeration", "enum": ["draft", "processing", "ready", "published"], "default": "draft" }, "publishRecords": { "type": "relation", "relation": "oneToMany", "target": "plugin::zhao-studio.publish-record", "mappedBy": "gallery" }, "publishSchedules": { "type": "relation", "relation": "oneToMany", "target": "plugin::zhao-studio.publish-schedule", "mappedBy": "gallery" }, "scope": { "type": "enumeration", "enum": ["current", "global", "tenant"], "default": "current" }, "scopeTenantId": { "type": "string" }, "publishedAt": { "type": "datetime" }, "createdAt": { "type": "datetime" }, "updatedAt": { "type": "datetime" } };
const schema$e = {
  kind: kind$e,
  collectionName: collectionName$e,
  info: info$e,
  options: options$e,
  pluginOptions: pluginOptions$e,
  attributes: attributes$e
};
const publishGallery = { schema: schema$e };
const kind$d = "collectionType";
const collectionName$d = "zhao_knowledge_point_indices";
const info$d = { "singularName": "knowledge-point-index", "pluralName": "knowledge-point-indices", "displayName": "知识点索引", "description": "文章与知识点的关联索引" };
const options$d = { "draftAndPublish": false };
const pluginOptions$d = { "content-manager": { "visible": true }, "content-type-builder": { "visible": true } };
const attributes$d = { "targetType": { "type": "string", "required": true }, "targetId": { "type": "string", "required": true }, "knowledgePoint": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-tag.knowledge-point" }, "createdAt": { "type": "datetime" }, "updatedAt": { "type": "datetime" } };
const schema$d = {
  kind: kind$d,
  collectionName: collectionName$d,
  info: info$d,
  options: options$d,
  pluginOptions: pluginOptions$d,
  attributes: attributes$d
};
const knowledgePointIndex = { schema: schema$d };
const kind$c = "collectionType";
const collectionName$c = "zhao_ad_slots";
const info$c = { "singularName": "ad-slot", "pluralName": "ad-slots", "displayName": "广告位", "description": "广告位配置管理" };
const options$c = { "draftAndPublish": false };
const pluginOptions$c = { "content-manager": { "visible": true }, "content-type-builder": { "visible": true } };
const attributes$c = { "name": { "type": "string", "required": true }, "code": { "type": "string", "required": true, "unique": true }, "site": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-common.site-config" }, "position": { "type": "enumeration", "enum": ["article-content", "sidebar", "footer", "header", "list-page", "home-page"], "default": "article-content" }, "type": { "type": "enumeration", "enum": ["product-link", "banner", "popup", "native"], "default": "product-link" }, "targetUrl": { "type": "string" }, "productId": { "type": "string" }, "imageUrl": { "type": "string" }, "isActive": { "type": "boolean", "default": true }, "browserLogs": { "type": "relation", "relation": "oneToMany", "target": "plugin::zhao-studio.browser-log", "mappedBy": "adSlot" }, "statSummaries": { "type": "relation", "relation": "oneToMany", "target": "plugin::zhao-studio.stat-summary", "mappedBy": "adSlot" }, "createdAt": { "type": "datetime" }, "updatedAt": { "type": "datetime" } };
const schema$c = {
  kind: kind$c,
  collectionName: collectionName$c,
  info: info$c,
  options: options$c,
  pluginOptions: pluginOptions$c,
  attributes: attributes$c
};
const adSlot = { schema: schema$c };
const kind$b = "collectionType";
const collectionName$b = "zhao_browser_logs";
const info$b = { "singularName": "browser-log", "pluralName": "browser-logs", "displayName": "浏览器日志", "description": "用户浏览器信息和行为日志" };
const options$b = { "draftAndPublish": false };
const pluginOptions$b = { "content-manager": { "visible": true }, "content-type-builder": { "visible": true } };
const attributes$b = { "eventType": { "type": "enumeration", "enum": ["page-view", "ad-click", "scroll", "read-duration", "user-register", "invite-view"], "required": true }, "article": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-studio.article-draft" }, "adSlot": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-studio.ad-slot" }, "user": { "type": "relation", "relation": "manyToOne", "target": "admin::user" }, "userId": { "type": "string" }, "sessionId": { "type": "string", "required": true }, "isRegistered": { "type": "boolean", "default": false }, "registeredAt": { "type": "datetime" }, "userAgent": { "type": "string" }, "platform": { "type": "string" }, "browser": { "type": "string" }, "browserVersion": { "type": "string" }, "os": { "type": "string" }, "osVersion": { "type": "string" }, "deviceType": { "type": "enumeration", "enum": ["desktop", "mobile", "tablet"], "default": "desktop" }, "screenWidth": { "type": "integer" }, "screenHeight": { "type": "integer" }, "language": { "type": "string" }, "ip": { "type": "string" }, "country": { "type": "string" }, "city": { "type": "string" }, "referrer": { "type": "string" }, "referrerDomain": { "type": "string" }, "abVariant": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-studio.ab-variant" }, "readDuration": { "type": "integer", "default": 0 }, "scrollDepth": { "type": "integer", "default": 0 }, "timestamp": { "type": "datetime", "required": true }, "createdAt": { "type": "datetime" }, "promoChannelCode": { "type": "string" }, "inviteCode": { "type": "string" }, "appCode": { "type": "string" } };
const schema$b = {
  kind: kind$b,
  collectionName: collectionName$b,
  info: info$b,
  options: options$b,
  pluginOptions: pluginOptions$b,
  attributes: attributes$b
};
const browserLog = { schema: schema$b };
const kind$a = "collectionType";
const collectionName$a = "zhao_stat_summaries";
const info$a = { "singularName": "stat-summary", "pluralName": "stat-summaries", "displayName": "统计汇总", "description": "按日期聚合的统计数据" };
const options$a = { "draftAndPublish": false };
const pluginOptions$a = { "content-manager": { "visible": true }, "content-type-builder": { "visible": true } };
const attributes$a = { "date": { "type": "date", "required": true }, "article": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-studio.article-draft" }, "adSlot": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-studio.ad-slot" }, "summaryType": { "type": "enumeration", "enum": ["article-daily", "ad-slot-daily", "global-daily", "device-daily", "region-daily"], "required": true }, "pv": { "type": "integer", "default": 0 }, "uv": { "type": "integer", "default": 0 }, "clickCount": { "type": "integer", "default": 0 }, "clickRate": { "type": "float", "default": 0 }, "avgReadDuration": { "type": "float", "default": 0 }, "avgScrollDepth": { "type": "float", "default": 0 }, "deviceStats": { "type": "json" }, "regionStats": { "type": "json" }, "referrerStats": { "type": "json" }, "createdAt": { "type": "datetime" } };
const schema$a = {
  kind: kind$a,
  collectionName: collectionName$a,
  info: info$a,
  options: options$a,
  pluginOptions: pluginOptions$a,
  attributes: attributes$a
};
const statSummary = { schema: schema$a };
const kind$9 = "collectionType";
const collectionName$9 = "zhao_studio_sync_events";
const info$9 = { "singularName": "sync-event", "pluralName": "sync-events", "displayName": "同步事件" };
const options$9 = { "draftAndPublish": false };
const pluginOptions$9 = { "content-manager": { "visible": true }, "content-type-builder": { "visible": false } };
const attributes$9 = { "site": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-common.site-config", "required": true, "inversedBy": "studio_sync_events" }, "sourceType": { "type": "enumeration", "enum": ["website"], "required": true }, "sourceContentType": { "type": "string", "required": true }, "sourceDocumentId": { "type": "string" }, "sourceUrl": { "type": "string" }, "sourceTitle": { "type": "string" }, "targetDraftId": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-studio.article-draft", "inversedBy": "syncEvents" }, "eventStatus": { "type": "enumeration", "enum": ["pending", "resolved", "ignored"], "default": "pending" }, "eventPayload": { "type": "json" }, "resolvedAt": { "type": "datetime" }, "resolvedBy": { "type": "string" } };
const schema$9 = {
  kind: kind$9,
  collectionName: collectionName$9,
  info: info$9,
  options: options$9,
  pluginOptions: pluginOptions$9,
  attributes: attributes$9
};
const syncEvent = {
  schema: schema$9
};
const kind$8 = "collectionType";
const collectionName$8 = "zhao_promo_channels";
const info$8 = { "singularName": "promo-channel", "pluralName": "promo-channels", "displayName": "推广渠道", "description": "推广渠道管理" };
const options$8 = { "draftAndPublish": false };
const pluginOptions$8 = { "content-manager": { "visible": true }, "content-type-builder": { "visible": false } };
const attributes$8 = { "name": { "type": "string", "required": true, "maxLength": 100 }, "code": { "type": "string", "required": true, "unique": true }, "description": { "type": "text" }, "scene": { "type": "enumeration", "enum": ["wechat_group", "short_video", "live_stream", "poster", "article", "other"], "default": "other" }, "status": { "type": "boolean", "default": true }, "budget": { "type": "decimal" }, "actualCost": { "type": "decimal" }, "sortOrder": { "type": "integer", "default": 0 }, "platformConfigs": { "type": "relation", "relation": "oneToMany", "target": "plugin::zhao-studio.channel-platform-config", "mappedBy": "channel" }, "campaigns": { "type": "relation", "relation": "oneToMany", "target": "plugin::zhao-studio.promo-campaign", "mappedBy": "channel" }, "experiments": { "type": "relation", "relation": "oneToMany", "target": "plugin::zhao-studio.ab-experiment", "mappedBy": "channel" }, "coupons": { "type": "relation", "relation": "manyToMany", "target": "plugin::zhao-deal.coupon", "mappedBy": "promoChannels" } };
const schema$8 = {
  kind: kind$8,
  collectionName: collectionName$8,
  info: info$8,
  options: options$8,
  pluginOptions: pluginOptions$8,
  attributes: attributes$8
};
const promoChannel = { schema: schema$8 };
const kind$7 = "collectionType";
const collectionName$7 = "zhao_channel_platform_configs";
const info$7 = { "singularName": "channel-platform-config", "pluralName": "channel-platform-configs", "displayName": "渠道平台配置", "description": "渠道在各推广平台的推广位配置" };
const options$7 = { "draftAndPublish": false };
const pluginOptions$7 = { "content-manager": { "visible": true }, "content-type-builder": { "visible": false } };
const attributes$7 = { "channel": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-studio.promo-channel", "inversedBy": "platformConfigs" }, "platform": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-studio.publish-platform" }, "promoPid": { "type": "string" }, "promoLink": { "type": "text" }, "isActive": { "type": "boolean", "default": true } };
const schema$7 = {
  kind: kind$7,
  collectionName: collectionName$7,
  info: info$7,
  options: options$7,
  pluginOptions: pluginOptions$7,
  attributes: attributes$7
};
const channelPlatformConfig = { schema: schema$7 };
const kind$6 = "collectionType";
const collectionName$6 = "zhao_promo_campaigns";
const info$6 = { "singularName": "promo-campaign", "pluralName": "promo-campaigns", "displayName": "营销活动", "description": "有时间范围的营销活动" };
const options$6 = { "draftAndPublish": false };
const pluginOptions$6 = { "content-manager": { "visible": true }, "content-type-builder": { "visible": false } };
const attributes$6 = { "name": { "type": "string", "required": true, "maxLength": 100 }, "code": { "type": "string", "required": true, "unique": true }, "channel": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-studio.promo-channel", "inversedBy": "campaigns" }, "description": { "type": "text" }, "startAt": { "type": "datetime", "required": true }, "endAt": { "type": "datetime", "required": true }, "status": { "type": "boolean", "default": true }, "budget": { "type": "decimal" }, "actualCost": { "type": "decimal" }, "experiments": { "type": "relation", "relation": "oneToMany", "target": "plugin::zhao-studio.ab-experiment", "mappedBy": "campaign" } };
const schema$6 = {
  kind: kind$6,
  collectionName: collectionName$6,
  info: info$6,
  options: options$6,
  pluginOptions: pluginOptions$6,
  attributes: attributes$6
};
const promoCampaign = { schema: schema$6 };
const kind$5 = "collectionType";
const collectionName$5 = "zhao_ab_experiments";
const info$5 = { "singularName": "ab-experiment", "pluralName": "ab-experiments", "displayName": "AB实验", "description": "A/B 测试实验管理" };
const options$5 = { "draftAndPublish": false };
const pluginOptions$5 = { "content-manager": { "visible": true }, "content-type-builder": { "visible": false } };
const attributes$5 = { "name": { "type": "string", "required": true, "maxLength": 200 }, "channel": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-studio.promo-channel", "inversedBy": "experiments" }, "campaign": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-studio.promo-campaign", "inversedBy": "experiments" }, "description": { "type": "text" }, "status": { "type": "enumeration", "enum": ["draft", "running", "paused", "completed"], "default": "draft" }, "startAt": { "type": "datetime" }, "endAt": { "type": "datetime" }, "variants": { "type": "relation", "relation": "oneToMany", "target": "plugin::zhao-studio.ab-variant", "mappedBy": "experiment" } };
const schema$5 = {
  kind: kind$5,
  collectionName: collectionName$5,
  info: info$5,
  options: options$5,
  pluginOptions: pluginOptions$5,
  attributes: attributes$5
};
const abExperiment = { schema: schema$5 };
const kind$4 = "collectionType";
const collectionName$4 = "zhao_ab_variants";
const info$4 = { "singularName": "ab-variant", "pluralName": "ab-variants", "displayName": "AB变体", "description": "A/B 测试变体" };
const options$4 = { "draftAndPublish": false };
const pluginOptions$4 = { "content-manager": { "visible": true }, "content-type-builder": { "visible": false } };
const attributes$4 = { "experiment": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-studio.ab-experiment", "inversedBy": "variants" }, "name": { "type": "string", "required": true, "maxLength": 100 }, "weight": { "type": "integer", "required": true, "default": 1 }, "article": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-studio.article-draft" }, "coupon": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-deal.coupon" }, "description": { "type": "text" }, "shareTitle": { "type": "string" }, "shareDesc": { "type": "text" }, "shareImage": { "type": "string" }, "shareLink": { "type": "string" } };
const schema$4 = {
  kind: kind$4,
  collectionName: collectionName$4,
  info: info$4,
  options: options$4,
  pluginOptions: pluginOptions$4,
  attributes: attributes$4
};
const abVariant = { schema: schema$4 };
const kind$3 = "collectionType";
const collectionName$3 = "zhao_studio_ad_zones";
const info$3 = { "singularName": "ad-zone", "pluralName": "ad-zones", "displayName": "广告区域", "description": "广告展示位置定义" };
const options$3 = { "draftAndPublish": false };
const pluginOptions$3 = { "content-manager": { "visible": true }, "content-type-builder": { "visible": true } };
const attributes$3 = { "name": { "type": "string", "required": true }, "code": { "type": "string", "required": true, "unique": true }, "site": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-common.site-config", "required": true }, "position": { "type": "enumeration", "enum": ["home-banner", "home-notice", "home-sidebar", "list-top", "article-top", "article-bottom", "article-inline", "footer", "popup", "float", "custom"], "default": "home-banner" }, "displayMode": { "type": "enumeration", "enum": ["single", "rotation", "slideshow", "stack"], "default": "single" }, "suggestedWidth": { "type": "integer" }, "suggestedHeight": { "type": "integer" }, "adSlotCode": { "type": "string" }, "description": { "type": "text" }, "isActive": { "type": "boolean", "default": true }, "sortOrder": { "type": "integer", "default": 0 }, "adContents": { "type": "relation", "relation": "oneToMany", "target": "plugin::zhao-studio.ad-content", "mappedBy": "adZone" }, "createdAt": { "type": "datetime" }, "updatedAt": { "type": "datetime" } };
const schema$3 = {
  kind: kind$3,
  collectionName: collectionName$3,
  info: info$3,
  options: options$3,
  pluginOptions: pluginOptions$3,
  attributes: attributes$3
};
const adZone = { schema: schema$3 };
const kind$2 = "collectionType";
const collectionName$2 = "zhao_studio_ad_contents";
const info$2 = { "singularName": "ad-content", "pluralName": "ad-contents", "displayName": "广告内容", "description": "广告素材与展示方式配置" };
const options$2 = { "draftAndPublish": false };
const pluginOptions$2 = { "content-manager": { "visible": true }, "content-type-builder": { "visible": true } };
const attributes$2 = { "name": { "type": "string", "required": true }, "adZone": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-studio.ad-zone", "inversedBy": "adContents", "required": true }, "site": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-common.site-config", "required": true }, "contentType": { "type": "enumeration", "enum": ["single-image", "multi-image", "slideshow", "video", "html"], "default": "single-image", "required": true }, "isActive": { "type": "boolean", "default": true }, "sortOrder": { "type": "integer", "default": 0 }, "priority": { "type": "integer", "default": 0 }, "startAt": { "type": "datetime" }, "endAt": { "type": "datetime" }, "frequencyLimit": { "type": "integer", "default": 0 }, "frequencyPeriod": { "type": "enumeration", "enum": ["session", "daily", "weekly"], "default": "session" }, "title": { "type": "string" }, "titleColor": { "type": "string", "default": "#333333" }, "titleFontSize": { "type": "integer", "default": 16 }, "titleFontWeight": { "type": "enumeration", "enum": ["normal", "bold"], "default": "normal" }, "titleAlign": { "type": "enumeration", "enum": ["left", "center", "right"], "default": "left" }, "titleOverflow": { "type": "enumeration", "enum": ["clip", "ellipsis", "wrap", "scale"], "default": "ellipsis" }, "titleMaxLines": { "type": "integer", "default": 2 }, "titleLineHeight": { "type": "decimal", "default": 1.4 }, "subtitle": { "type": "string" }, "subtitleColor": { "type": "string", "default": "#666666" }, "subtitleFontSize": { "type": "integer", "default": 14 }, "subtitleOverflow": { "type": "enumeration", "enum": ["clip", "ellipsis", "wrap", "scale"], "default": "ellipsis" }, "subtitleMaxLines": { "type": "integer", "default": 1 }, "ctaText": { "type": "string" }, "ctaTextColor": { "type": "string", "default": "#FFFFFF" }, "ctaBgColor": { "type": "string", "default": "#FF4444" }, "ctaFontSize": { "type": "integer", "default": 14 }, "ctaBorderRadius": { "type": "integer", "default": 4 }, "ctaPosition": { "type": "enumeration", "enum": ["top", "bottom", "overlay", "inline"], "default": "bottom" }, "badgeText": { "type": "string" }, "badgeBgColor": { "type": "string", "default": "#FF4444" }, "badgeTextColor": { "type": "string", "default": "#FFFFFF" }, "badgePosition": { "type": "enumeration", "enum": ["top-left", "top-right", "bottom-left", "bottom-right"], "default": "top-right" }, "images": { "type": "json", "default": [] }, "videoUrl": { "type": "string" }, "videoPoster": { "type": "string" }, "videoAutoplay": { "type": "boolean", "default": false }, "videoMuted": { "type": "boolean", "default": true }, "videoLoop": { "type": "boolean", "default": false }, "videoControls": { "type": "boolean", "default": false }, "htmlContent": { "type": "text" }, "linkType": { "type": "enumeration", "enum": ["none", "internal", "external"], "default": "none" }, "linkUrl": { "type": "string" }, "linkTarget": { "type": "enumeration", "enum": ["_self", "_blank"], "default": "_self" }, "displayStyle": { "type": "enumeration", "enum": ["banner", "card", "modal", "inline", "float", "fullscreen"], "default": "banner" }, "width": { "type": "integer" }, "height": { "type": "integer" }, "borderRadius": { "type": "integer", "default": 0 }, "backgroundColor": { "type": "string", "default": "#FFFFFF" }, "slideshowAutoplay": { "type": "boolean", "default": true }, "slideshowInterval": { "type": "integer", "default": 3e3 }, "slideshowEffect": { "type": "enumeration", "enum": ["fade", "slide", "none"], "default": "slide" }, "slideshowLoop": { "type": "boolean", "default": true }, "slideshowShowDots": { "type": "boolean", "default": true }, "slideshowShowArrows": { "type": "boolean", "default": false }, "slideshowPauseOnHover": { "type": "boolean", "default": true }, "closeDelay": { "type": "integer", "default": 0 }, "showCountdown": { "type": "boolean", "default": false }, "createdAt": { "type": "datetime" }, "updatedAt": { "type": "datetime" } };
const schema$2 = {
  kind: kind$2,
  collectionName: collectionName$2,
  info: info$2,
  options: options$2,
  pluginOptions: pluginOptions$2,
  attributes: attributes$2
};
const adContent = { schema: schema$2 };
const kind$1 = "collectionType";
const collectionName$1 = "zhao_studio_poster_templates";
const info$1 = { "singularName": "poster-template", "pluralName": "poster-templates", "displayName": "海报模板", "description": "自定义海报模板设计" };
const options$1 = { "draftAndPublish": false };
const pluginOptions$1 = { "content-manager": { "visible": true }, "content-type-builder": { "visible": true } };
const attributes$1 = { "name": { "type": "string", "required": true }, "code": { "type": "string", "required": true, "unique": true }, "site": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-common.site-config", "required": true }, "canvasWidth": { "type": "integer", "default": 600 }, "canvasHeight": { "type": "integer", "default": 1e3 }, "backgroundColor": { "type": "string", "default": "#FFFFFF" }, "backgroundImage": { "type": "string" }, "backgroundMode": { "type": "enumeration", "enum": ["cover", "contain", "stretch", "tile"], "default": "cover" }, "requiredVariables": { "type": "json", "default": ["title", "description", "image_url", "qr_code"] }, "optionalVariables": { "type": "json", "default": ["market_price", "sale_price", "invite_code"] }, "isActive": { "type": "boolean", "default": true }, "isDefault": { "type": "boolean", "default": false }, "elements": { "type": "relation", "relation": "oneToMany", "target": "plugin::zhao-studio.poster-element", "mappedBy": "posterTemplate" }, "thumbnail": { "type": "string" }, "description": { "type": "text" } };
const schema$1 = {
  kind: kind$1,
  collectionName: collectionName$1,
  info: info$1,
  options: options$1,
  pluginOptions: pluginOptions$1,
  attributes: attributes$1
};
const posterTemplate = { schema: schema$1 };
const kind = "collectionType";
const collectionName = "zhao_studio_poster_elements";
const info = { "singularName": "poster-element", "pluralName": "poster-elements", "displayName": "海报元素", "description": "海报模板中的元素定义" };
const options = { "draftAndPublish": false };
const pluginOptions = { "content-manager": { "visible": false }, "content-type-builder": { "visible": false } };
const attributes = { "posterTemplate": { "type": "relation", "relation": "manyToOne", "target": "plugin::zhao-studio.poster-template", "inversedBy": "elements", "required": true }, "elementType": { "type": "enumeration", "enum": ["text", "image", "qrcode", "shape", "background"], "required": true, "default": "text" }, "elementKey": { "type": "string", "required": true }, "elementName": { "type": "string" }, "sortOrder": { "type": "integer", "default": 0 }, "isVariable": { "type": "boolean", "default": false }, "variableName": { "type": "string" }, "defaultValue": { "type": "text" }, "content": { "type": "text" }, "x": { "type": "integer", "default": 0 }, "y": { "type": "integer", "default": 0 }, "width": { "type": "integer", "default": 100 }, "height": { "type": "integer", "default": 100 }, "zIndex": { "type": "integer", "default": 0 }, "rotation": { "type": "integer", "default": 0 }, "opacity": { "type": "decimal", "default": 1 }, "fontSize": { "type": "integer", "default": 14 }, "fontColor": { "type": "string", "default": "#333333" }, "fontWeight": { "type": "enumeration", "enum": ["normal", "bold"], "default": "normal" }, "fontFamily": { "type": "string", "default": "sans-serif" }, "textAlign": { "type": "enumeration", "enum": ["left", "center", "right"], "default": "left" }, "lineHeight": { "type": "decimal", "default": 1.5 }, "letterSpacing": { "type": "integer", "default": 0 }, "borderRadius": { "type": "integer", "default": 0 }, "borderWidth": { "type": "integer", "default": 0 }, "borderColor": { "type": "string", "default": "#000000" }, "elementBgColor": { "type": "string" }, "imageFit": { "type": "enumeration", "enum": ["cover", "contain", "stretch", "tile"], "default": "cover" }, "qrContentMode": { "type": "enumeration", "enum": ["direct", "url_with_invite"], "default": "direct" }, "qrBaseUrl": { "type": "string" }, "qrInviteParam": { "type": "string", "default": "inviteCode" }, "qrInviteSeparator": { "type": "string", "default": "?" }, "qrFallbackMode": { "type": "enumeration", "enum": ["base_url_only", "default_value", "hide_element"], "default": "base_url_only" }, "qrErrorLevel": { "type": "enumeration", "enum": ["L", "M", "Q", "H"], "default": "M" }, "qrSize": { "type": "integer", "default": 120 }, "qrColor": { "type": "string", "default": "#000000" }, "qrBgColor": { "type": "string", "default": "#FFFFFF" }, "shapeType": { "type": "enumeration", "enum": ["rect", "circle", "line"], "default": "rect" } };
const schema = {
  kind,
  collectionName,
  info,
  options,
  pluginOptions,
  attributes
};
const posterElement = { schema };
const contentTypes = {
  "article-draft": articleDraft,
  "collect-source": collectSource,
  "collect-task": collectTask,
  "publish-platform": publishPlatform,
  "publish-account": publishAccount,
  "publish-record": publishRecord,
  "publish-schedule": publishSchedule,
  "publish-video": publishVideo,
  "publish-gallery": publishGallery,
  "knowledge-point-index": knowledgePointIndex,
  "ad-slot": adSlot,
  "browser-log": browserLog,
  "stat-summary": statSummary,
  "sync-event": syncEvent,
  "promo-channel": promoChannel,
  "channel-platform-config": channelPlatformConfig,
  "promo-campaign": promoCampaign,
  "ab-experiment": abExperiment,
  "ab-variant": abVariant,
  "ad-zone": adZone,
  "ad-content": adContent,
  "poster-template": posterTemplate,
  "poster-element": posterElement
};
const index = {
  register,
  bootstrap,
  destroy,
  config,
  controllers,
  routes,
  services,
  policies,
  middlewares,
  contentTypes
};
exports.default = index;
