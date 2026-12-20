"use strict";

/** 管理端接口：通用 CRUD，走 zhao-auth 鉴权（由路由 policy 控制） */

function svc() {
  return strapi.plugin("zhao-tour").service("tour");
}

function keyOf(ctx) {
  const key = ctx.params.resource;
  try {
    svc().uidOf(key);
  } catch (e) {
    return ctx.badRequest(e.message);
  }
  return key;
}

module.exports = {
  async list(ctx) {
    const key = keyOf(ctx);
    if (!key) return;
    ctx.body = { data: await svc().adminFind(key, ctx.query) };
  },

  async detail(ctx) {
    const key = keyOf(ctx);
    if (!key) return;
    ctx.body = { data: await svc().adminFindOne(key, ctx.params.documentId) };
  },

  async create(ctx) {
    const key = keyOf(ctx);
    if (!key) return;
    ctx.body = { data: await svc().adminCreate(key, ctx.request.body?.data || ctx.request.body) };
  },

  async update(ctx) {
    const key = keyOf(ctx);
    if (!key) return;
    ctx.body = {
      data: await svc().adminUpdate(key, ctx.params.documentId, ctx.request.body?.data || ctx.request.body),
    };
  },

  async remove(ctx) {
    const key = keyOf(ctx);
    if (!key) return;
    ctx.body = { data: await svc().adminDelete(key, ctx.params.documentId) };
  },
};
