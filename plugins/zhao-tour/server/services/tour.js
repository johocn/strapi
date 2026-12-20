"use strict";

/**
 * zhao-tour 通用内容服务
 * 约定：
 *  - 所有内容类型都有 publishStatus / deletedAt / order / siteDomain 字段
 *  - 公开接口只返回 publishStatus=published 且 deletedAt 为空的数据
 */

const CT = {
  eventInfo: "plugin::zhao-tour.event-info",
  venue: "plugin::zhao-tour.venue",
  cultureGuide: "plugin::zhao-tour.culture-guide",
  attraction: "plugin::zhao-tour.attraction",
  hotel: "plugin::zhao-tour.hotel",
  itinerary: "plugin::zhao-tour.itinerary",
};

/** 内容类型 key → Strapi uid */
function uidOf(key) {
  const uid = CT[key];
  if (!uid) {
    const err = new Error(`Unknown zhao-tour content key: ${key}`);
    err.status = 400;
    throw err;
  }
  return uid;
}

/** 构建查询条件：发布态 + 软删 + 站点域 + 额外过滤 */
function buildFilters(query = {}) {
  const filters = { publishStatus: "published", deletedAt: null };
  if (query.district) filters.district = query.district;
  if (query.priceLevel) filters.priceLevel = query.priceLevel;
  if (query.topic) filters.topic = query.topic;
  if (query.theme) filters.theme = query.theme;
  if (query.isHighlight !== undefined) filters.isHighlight = query.isHighlight === "true";
  if (query.siteDomain) filters.siteDomain = query.siteDomain;
  return filters;
}

module.exports = ({ strapi }) => ({
  keys() {
    return Object.keys(CT);
  },

  uidOf,

  /** 列表：支持 locale / limit / 业务过滤 */
  async find(key, query = {}) {
    const { locale, limit = 100 } = query;
    const rows = await strapi.documents(uidOf(key)).findMany({
      locale: locale || undefined,
      filters: buildFilters(query),
      sort: [{ order: "asc" }, { title: "asc" }],
      limit: Number(limit),
    });
    return rows || [];
  },

  /** 详情：按 slug（+ locale） */
  async findOne(key, slug, query = {}) {
    if (!slug) return null;
    const res = await strapi.documents(uidOf(key)).findMany({
      locale: query.locale || undefined,
      filters: { ...buildFilters(query), slug },
      limit: 1,
    });
    return Array.isArray(res) && res.length ? res[0] : null;
  },

  /** 赛事信息：取第一条已发布记录（一个站点通常只有一届赛事） */
  async findEventInfo(query = {}) {
    const rows = await this.find("eventInfo", { ...query, limit: 1 });
    return rows[0] || null;
  },

  /**
   * 打包接口：构建期一次性取全站内容，减少请求数
   * 返回 { eventInfo, venues, cultureGuides, attractions, hotels, itineraries, siteProfile }
   */
  async bundle(query = {}) {
    const [eventInfo, venues, cultureGuides, attractions, hotels, itineraries] = await Promise.all([
      this.findEventInfo(query),
      this.find("venue", query),
      this.find("cultureGuide", query),
      this.find("attraction", query),
      this.find("hotel", query),
      this.find("itinerary", query),
    ]);
    return {
      eventInfo,
      venues,
      cultureGuides,
      attractions,
      hotels,
      itineraries,
      siteProfile: await this.siteProfile(query),
    };
  },

  /** 站点转化配置（单例）：联系方式、商城地址、联盟参数 */
  async siteProfile() {
    const doc = await strapi.documents("plugin::zhao-tour.site-profile").findFirst();
    return doc || null;
  },

  // ==================== 管理端 ====================
  async adminFind(key, query = {}) {
    const page = Number(query.page || 1);
    const pageSize = Number(query.pageSize || 20);
    return strapi.documents(uidOf(key)).findMany({
      locale: query.locale || undefined,
      filters: { deletedAt: null },
      sort: [{ order: "asc" }, { title: "asc" }],
      limit: pageSize,
      offset: (page - 1) * pageSize,
    });
  },

  async adminFindOne(key, documentId) {
    return strapi.documents(uidOf(key)).findOne({ documentId });
  },

  async adminCreate(key, data) {
    return strapi.documents(uidOf(key)).create({ data });
  },

  async adminUpdate(key, documentId, data) {
    return strapi.documents(uidOf(key)).update({ documentId, data });
  },

  /** 软删除：写 deletedAt，不物理删 */
  async adminDelete(key, documentId) {
    return strapi
      .documents(uidOf(key))
      .update({ documentId, data: { deletedAt: new Date().toISOString() } });
  },
});
