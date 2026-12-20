"use strict";

/** 公开内容接口：无需鉴权，只允许读已发布内容 */

function svc() {
  return strapi.plugin("zhao-tour").service("tour");
}

function pickLocale(ctx) {
  return ctx.query.locale ? String(ctx.query.locale) : undefined;
}

module.exports = {
  /** GET /zhao-tour/event-info */
  async eventInfo(ctx) {
    ctx.body = { data: await svc().findEventInfo({ locale: pickLocale(ctx), siteDomain: ctx.query.siteDomain }) };
  },

  /** GET /zhao-tour/site-profile —— 站点转化配置（联系方式 / 商城地址 / 联盟参数） */
  async siteProfile(ctx) {
    ctx.body = { data: await svc().siteProfile() };
  },

  /** GET /zhao-tour/venues */
  async venues(ctx) {
    ctx.body = { data: await svc().find("venue", { ...ctx.query, locale: pickLocale(ctx) }) };
  },

  /** GET /zhao-tour/venues/:slug */
  async venueDetail(ctx) {
    const item = await svc().findOne("venue", ctx.params.slug, { ...ctx.query, locale: pickLocale(ctx) });
    if (!item) return ctx.notFound("Venue not found");
    ctx.body = { data: item };
  },

  /** GET /zhao-tour/culture-guides */
  async cultureGuides(ctx) {
    ctx.body = { data: await svc().find("cultureGuide", { ...ctx.query, locale: pickLocale(ctx) }) };
  },

  /** GET /zhao-tour/culture-guides/:slug */
  async cultureGuideDetail(ctx) {
    const item = await svc().findOne("cultureGuide", ctx.params.slug, { ...ctx.query, locale: pickLocale(ctx) });
    if (!item) return ctx.notFound("Culture guide not found");
    ctx.body = { data: item };
  },

  /** GET /zhao-tour/attractions */
  async attractions(ctx) {
    ctx.body = { data: await svc().find("attraction", { ...ctx.query, locale: pickLocale(ctx) }) };
  },

  /** GET /zhao-tour/attractions/:slug */
  async attractionDetail(ctx) {
    const item = await svc().findOne("attraction", ctx.params.slug, { ...ctx.query, locale: pickLocale(ctx) });
    if (!item) return ctx.notFound("Attraction not found");
    ctx.body = { data: item };
  },

  /** GET /zhao-tour/hotels */
  async hotels(ctx) {
    ctx.body = { data: await svc().find("hotel", { ...ctx.query, locale: pickLocale(ctx) }) };
  },

  /** GET /zhao-tour/itineraries */
  async itineraries(ctx) {
    ctx.body = { data: await svc().find("itinerary", { ...ctx.query, locale: pickLocale(ctx) }) };
  },

  /** GET /zhao-tour/bundle —— 构建期一次取全站内容 */
  async bundle(ctx) {
    ctx.body = { data: await svc().bundle({ ...ctx.query, locale: pickLocale(ctx) }) };
  },
};
