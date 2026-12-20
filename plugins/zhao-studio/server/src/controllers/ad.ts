import type { Core } from '@strapi/strapi';

export default ({ strapi }: { strapi: Core.Strapi }) => {
  const tenantOpts = (ctx: any) => ({
    siteDocumentId: ctx.state?.siteDocumentId,
    isAdmin: (() => {
      const roles = ctx.state?.user?.zhaoRoles;
      return Array.isArray(roles) ? roles.includes('admin') : ctx.state?.user?.role?.type === 'admin';
    })(),
  });
  return {
  // Public: Get ad zone by position
  async getZoneByPosition(ctx: any) {
    try {
      const { position } = ctx.params;
      const { site } = ctx.query;

      // 优先使用 site-resolver 中间件识别的 siteDocumentId（基于 host 域名）
      // 兼容：显式传 ?site=domain 时仍按 domain 查 site-config
      const adService = strapi.plugin('zhao-studio').service('ad');
      const result = await adService.getZoneByPosition(
        position,
        site,
        ctx.state?.siteDocumentId
      );

      ctx.body = { data: result };
    } catch (err: any) {
      console.error('[AD_DIAG]', err?.name, err?.message, err?.stack);
      ctx.status = 500;
      ctx.body = { error: { code: 'AD_500', message: 'Internal error: ' + (err?.message || err) } };
    }
  },

  // Public: Get all active zones
  async getAllZones(ctx: any) {
    try {
      const { site } = ctx.query;

      const adService = strapi.plugin('zhao-studio').service('ad');
      const zones = await adService.getAllZones(site, ctx.state?.siteDocumentId);

      ctx.body = { data: zones };
    } catch (err: any) {
      ctx.status = 500;
      ctx.body = { error: { code: 'AD_500', message: 'Internal error' } };
    }
  },

  // Admin: Zone CRUD
  async listZones(ctx: any) {
    try {
      const adService = strapi.plugin('zhao-studio').service('ad');
      const result = await adService.listZones(ctx.query, tenantOpts(ctx));
      ctx.body = { data: result.records, meta: result.meta };
    } catch (err: any) {
      ctx.status = 500;
      ctx.body = { error: { code: 'AD_500', message: err.message } };
    }
  },

  async createZone(ctx: any) {
    try {
      const { data } = ctx.request.body;
      const adService = strapi.plugin('zhao-studio').service('ad');
      const zone = await adService.createZone(data, tenantOpts(ctx));
      ctx.body = { data: zone };
    } catch (err: any) {
      ctx.status = 400;
      ctx.body = { error: { code: 'AD_400', message: err.message } };
    }
  },

  async findOneZone(ctx: any) {
    try {
      const { id } = ctx.params;
      const adService = strapi.plugin('zhao-studio').service('ad');
      const zone = await adService.findOneZone(id, tenantOpts(ctx));
      if (!zone) {
        ctx.status = 404;
        ctx.body = { error: { code: 'AD_001', message: 'Zone not found' } };
        return;
      }
      ctx.body = { data: zone };
    } catch (err: any) {
      ctx.status = 500;
      ctx.body = { error: { code: 'AD_500', message: err.message } };
    }
  },

  async updateZone(ctx: any) {
    try {
      const { id } = ctx.params;
      const { data } = ctx.request.body;
      const adService = strapi.plugin('zhao-studio').service('ad');
      const zone = await adService.updateZone(id, data, tenantOpts(ctx));
      ctx.body = { data: zone };
    } catch (err: any) {
      ctx.status = 400;
      ctx.body = { error: { code: 'AD_400', message: err.message } };
    }
  },

  async deleteZone(ctx: any) {
    try {
      const { id } = ctx.params;
      const adService = strapi.plugin('zhao-studio').service('ad');
      const ok = await adService.deleteZone(id, tenantOpts(ctx));
      if (!ok) { ctx.status = 404; ctx.body = { error: { code: 'AD_001', message: 'Zone not found' } }; return; }
      ctx.body = { data: { success: true } };
    } catch (err: any) {
      ctx.status = 500;
      ctx.body = { error: { code: 'AD_500', message: err.message } };
    }
  },

  // Admin: Content CRUD
  async listContents(ctx: any) {
    try {
      const adService = strapi.plugin('zhao-studio').service('ad');
      const result = await adService.listContents(ctx.query, tenantOpts(ctx));
      ctx.body = { data: result.records, meta: result.meta };
    } catch (err: any) {
      ctx.status = 500;
      ctx.body = { error: { code: 'AD_500', message: err.message } };
    }
  },

  async createContent(ctx: any) {
    try {
      const { data } = ctx.request.body;
      const adService = strapi.plugin('zhao-studio').service('ad');
      const content = await adService.createContent(data, tenantOpts(ctx));
      ctx.body = { data: content };
    } catch (err: any) {
      ctx.status = 400;
      ctx.body = { error: { code: 'AD_400', message: err.message } };
    }
  },

  async findOneContent(ctx: any) {
    try {
      const { id } = ctx.params;
      const adService = strapi.plugin('zhao-studio').service('ad');
      const content = await adService.findOneContent(id, tenantOpts(ctx));
      if (!content) {
        ctx.status = 404;
        ctx.body = { error: { code: 'AD_002', message: 'Content not found' } };
        return;
      }
      ctx.body = { data: content };
    } catch (err: any) {
      ctx.status = 500;
      ctx.body = { error: { code: 'AD_500', message: err.message } };
    }
  },

  async updateContent(ctx: any) {
    try {
      const { id } = ctx.params;
      const { data } = ctx.request.body;
      const adService = strapi.plugin('zhao-studio').service('ad');
      const content = await adService.updateContent(id, data, tenantOpts(ctx));
      ctx.body = { data: content };
    } catch (err: any) {
      ctx.status = 400;
      ctx.body = { error: { code: 'AD_400', message: err.message } };
    }
  },

  async deleteContent(ctx: any) {
    try {
      const { id } = ctx.params;
      const adService = strapi.plugin('zhao-studio').service('ad');
      const ok = await adService.deleteContent(id, tenantOpts(ctx));
      if (!ok) { ctx.status = 404; ctx.body = { error: { code: 'AD_002', message: 'Content not found' } }; return; }
      ctx.body = { data: { success: true } };
    } catch (err: any) {
      ctx.status = 500;
      ctx.body = { error: { code: 'AD_500', message: err.message } };
    }
  },
  };
};
