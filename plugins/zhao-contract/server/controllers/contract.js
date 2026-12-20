"use strict";

const svc = () => strapi.plugin("zhao-contract").service("contract");

const ERROR_STATUS = {
  TEMPLATE_NOT_FOUND: 404,
  CONTRACT_NOT_FOUND: 404,
  SIGN_TOKEN_NOT_FOUND: 404,
  CONTRACT_NOT_PENDING: 409,
  USER_NOT_FOUND: 401,
  CONTRACT_ACCESS_DENIED: 403,
};

async function run(ctx, fn) {
  // 管理端路由：拒绝游客与完全没有渠道范围的用户；scope 缺失时仍由 is-authenticated 兜底。
  // 渠道管理员有明确 channelIds，由 has-channel-scope + tenant-context-injector 限定到本租户，
  // 允许其管理本租户合同（不再要求 scope.all 超管）。
  if (ctx.path?.includes("/v1/admin/")) {
    const scope = ctx.state?.channelScope;
    if (scope?.isGuest || (scope && !scope.all && !(scope.channelIds || []).length)) {
      ctx.status = 403;
      ctx.body = { error: "ADMIN_ONLY" };
      return;
    }
  }
  try {
    await fn(ctx);
  } catch (e) {
    ctx.status = ERROR_STATUS[e.message] || 400;
    ctx.body = { error: e.message };
    strapi.log.warn(`[zhao-contract] ${ctx.method} ${ctx.path}: ${e.message}`);
  }
}

const body = ctx => ctx.request?.body || {};

module.exports = {
  // ===== 合同样本 =====
  listTemplates(ctx) {
    return run(ctx, async c => { c.body = await svc().listTemplates(c.query, c.state); });
  },
  getTemplate(ctx) {
    return run(ctx, async c => { c.body = { data: await svc().getTemplate(c.params.documentId) }; });
  },
  createTemplate(ctx) {
    return run(ctx, async c => { c.body = { data: await svc().createTemplate(body(c), c.state) }; });
  },
  updateTemplate(ctx) {
    return run(ctx, async c => { c.body = { data: await svc().updateTemplate(c.params.documentId, body(c)) }; });
  },
  deleteTemplate(ctx) {
    return run(ctx, async c => { c.body = { data: await svc().deleteTemplate(c.params.documentId) }; });
  },
  publicTemplates(ctx) {
    return run(ctx, async c => { c.body = await svc().publicTemplates(c.query, c.state); });
  },

  // ===== 合同管理 / 档案 =====
  listContracts(ctx) {
    return run(ctx, async c => { c.body = await svc().listContracts(c.query, c.state); });
  },
  createContract(ctx) {
    return run(ctx, async c => { c.body = { data: await svc().createContract(body(c), c.state) }; });
  },
  getContract(ctx) {
    return run(ctx, async c => { c.body = { data: await svc().getContract(c.params.documentId) }; });
  },
  voidContract(ctx) {
    return run(ctx, async c => { c.body = { data: await svc().voidContract(c.params.documentId, body(c), c.state) }; });
  },
  archive(ctx) {
    return run(ctx, async c => { c.body = await svc().archive(c.query, c.state); });
  },
  events(ctx) {
    return run(ctx, async c => { c.body = await svc().events(c.params.code); });
  },

  // ===== 我的合同（C 端） =====
  myContracts(ctx) {
    return run(ctx, async c => { c.body = await svc().myContracts(c.query, c.state); });
  },
  myContractDetail(ctx) {
    return run(ctx, async c => { c.body = { data: await svc().myContractDetail(c.params.code, c.state) }; });
  },
  selfSign(ctx) {
    return run(ctx, async c => { c.body = { data: await svc().selfSign(body(c), c.state) }; });
  },

  // ===== 公开签署 / 验真 =====
  signView(ctx) {
    return run(ctx, async c => { c.body = { data: await svc().signView(c.params.token) }; });
  },
  signSubmit(ctx) {
    return run(ctx, async c => { c.body = { data: await svc().signSubmit(c.params.token, body(c)) }; });
  },
  verify(ctx) {
    return run(ctx, async c => { c.body = { data: await svc().verify(c.params.code) }; });
  },
};
