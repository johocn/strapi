// server/src/controllers/analytics.ts

import type { Core } from '@strapi/strapi';

export default ({ strapi }: { strapi: Core.Strapi }) => ({
  async trackPageView(ctx: any) {
    const { data } = ctx.request.body;

    const analyticsService = strapi.plugin('zhao-studio').service('analytics');
    const log = await analyticsService.trackPageView(data);

    ctx.body = { data: log };
  },

  // 邀请链接打开埋点：ip 用服务端视角取（ctx.request.ip），避免客户端伪造
  async trackInviteView(ctx: any) {
    const { data } = ctx.request.body;

    const analyticsService = strapi.plugin('zhao-studio').service('analytics');
    const log = await analyticsService.trackInviteView({
      ...data,
      ip: ctx.request.ip,
    });

    ctx.body = { data: log };
  },

  async trackAdClick(ctx: any) {
    const { data } = ctx.request.body;

    const analyticsService = strapi.plugin('zhao-studio').service('analytics');
    const log = await analyticsService.trackAdClick(data);

    ctx.body = { data: log };
  },

  async trackReadBehavior(ctx: any) {
    const { data } = ctx.request.body;

    const analyticsService = strapi.plugin('zhao-studio').service('analytics');
    const log = await analyticsService.trackReadBehavior(data);

    ctx.body = { data: log };
  },

  async trackUserRegister(ctx: any) {
    const { data } = ctx.request.body;

    const analyticsService = strapi.plugin('zhao-studio').service('analytics');
    const log = await analyticsService.trackUserRegister(data);

    ctx.body = { data: log };
  },

  _tenantOpts(ctx: any) {
    const roles = ctx.state?.user?.zhaoRoles;
    const isAdmin = Array.isArray(roles) ? roles.includes('admin') : ctx.state?.user?.role?.type === 'admin';
    return { siteDocumentId: ctx.state?.siteDocumentId, isAdmin };
  },

  async listAdSlots(ctx: any) {
    const analyticsService = strapi.plugin('zhao-studio').service('analytics');
    const adSlots = await analyticsService.listAdSlots(this._tenantOpts(ctx));

    ctx.body = { data: adSlots };
  },

  async createAdSlot(ctx: any) {
    const { data } = ctx.request.body;

    const analyticsService = strapi.plugin('zhao-studio').service('analytics');
    const adSlot = await analyticsService.createAdSlot(data, this._tenantOpts(ctx));

    ctx.body = { data: adSlot };
  },

  async updateAdSlot(ctx: any) {
    const { id } = ctx.params;
    const { data } = ctx.request.body;

    const analyticsService = strapi.plugin('zhao-studio').service('analytics');
    const adSlot = await analyticsService.updateAdSlot(id, data, this._tenantOpts(ctx));
    if (!adSlot) { ctx.status = 404; ctx.body = { error: { code: 'AD_001', message: 'Ad slot not found' } }; return; }

    ctx.body = { data: adSlot };
  },

  async deleteAdSlot(ctx: any) {
    const { id } = ctx.params;

    const analyticsService = strapi.plugin('zhao-studio').service('analytics');
    const ok = await analyticsService.deleteAdSlot(id, this._tenantOpts(ctx));
    if (!ok) { ctx.status = 404; ctx.body = { error: { code: 'AD_001', message: 'Ad slot not found' } }; return; }

    ctx.body = { data: { success: true } };
  },

  async getOverview(ctx: any) {
    const { startDate, endDate } = ctx.query;

    const analyticsService = strapi.plugin('zhao-studio').service('analytics');
    const overview = await analyticsService.getOverview({
      startDate: new Date(startDate),
      endDate: new Date(endDate),
    });

    ctx.body = { data: overview };
  },

  async getArticleStats(ctx: any) {
    const { articleId, startDate, endDate } = ctx.query;

    const analyticsService = strapi.plugin('zhao-studio').service('analytics');
    const stats = await analyticsService.getArticleStats({
      articleId,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
    });

    ctx.body = { data: stats };
  },

  async getAdSlotStats(ctx: any) {
    const { adSlotId, startDate, endDate } = ctx.query;

    const analyticsService = strapi.plugin('zhao-studio').service('analytics');
    const stats = await analyticsService.getAdSlotStats({
      adSlotId,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
    });

    ctx.body = { data: stats };
  },

  async getDeviceStats(ctx: any) {
    const { startDate, endDate } = ctx.query;

    const analyticsService = strapi.plugin('zhao-studio').service('analytics');
    const stats = await analyticsService.getDeviceStats({
      startDate: new Date(startDate),
      endDate: new Date(endDate),
    });

    ctx.body = { data: stats };
  },

  async getRegionStats(ctx: any) {
    const { startDate, endDate } = ctx.query;

    const analyticsService = strapi.plugin('zhao-studio').service('analytics');
    const stats = await analyticsService.getRegionStats({
      startDate: new Date(startDate),
      endDate: new Date(endDate),
    });

    ctx.body = { data: stats };
  },

  async getUserStats(ctx: any) {
    const { startDate, endDate } = ctx.query;

    const analyticsService = strapi.plugin('zhao-studio').service('analytics');
    const stats = await analyticsService.getUserStats({
      startDate: new Date(startDate),
      endDate: new Date(endDate),
    });

    ctx.body = { data: stats };
  },

  async findOneAdSlot(ctx: any) {
    const analyticsService = strapi.plugin('zhao-studio').service('analytics');
    const slot = await analyticsService.findAdSlot(ctx.params.id);
    const opts = this._tenantOpts(ctx);
    const s = slot?.site;
    const docId = typeof s === 'object' ? s?.documentId : undefined;
    if (!opts.isAdmin && docId !== opts.siteDocumentId) {
      ctx.status = 404;
      ctx.body = { error: { code: 'AD_001', message: 'Ad slot not found' } };
      return;
    }
    ctx.body = { data: slot };
  },
});