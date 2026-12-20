"use strict";

function svc() {
  return strapi.plugin("zhao-geo").service("geo");
}

module.exports = {
  /** GET /zhao-geo/locale-map */
  async localeMap(ctx) {
    ctx.body = { data: await svc().localeMap(ctx.query) };
  },

  /** GET /zhao-geo/country-profile/:code */
  async countryProfile(ctx) {
    const profile = await svc().countryProfile(ctx.params.code, ctx.query);
    if (!profile) return ctx.notFound("Country profile not found");
    ctx.body = { data: profile };
  },

  /** GET /zhao-geo/resolve?country=JP —— 前端兜底用（nginx 未注入国家码时） */
  async resolve(ctx) {
    ctx.body = { data: await svc().resolve(ctx.query.country, ctx.query) };
  },
};
