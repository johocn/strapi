"use strict";

const svc = () => strapi.plugin("zhao-sso-bridge").service("bridge");

module.exports = {
  async health(ctx) {
    ctx.body = { ok: true, plugin: "zhao-sso-bridge" };
  },

  async exchange(ctx) {
    const token = ctx.request?.body?.token;
    if (!token || typeof token !== "string") {
      ctx.status = 400;
      ctx.body = { error: "TOKEN_REQUIRED" };
      return;
    }
    try {
      const out = await svc().exchange(token);
      ctx.body = {
        token: out.token,
        userId: out.userId,
        username: out.username,
      };
    } catch (e) {
      ctx.status = 401;
      ctx.body = { error: "SSO_TOKEN_INVALID", message: String(e?.message || e) };
      strapi.log.warn(`[zhao-sso-bridge] exchange 失败: ${e?.message || e}`);
    }
  },
};
