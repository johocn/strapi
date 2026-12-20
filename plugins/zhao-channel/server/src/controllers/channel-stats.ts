import type { Core } from "@strapi/strapi";

const wrap = (data: any, meta: any = {}) => ({ data, meta });
export default ({ strapi }: { strapi: Core.Strapi }) => ({
  async getDashboard(ctx: any) {
    try {
      const channelScope = ctx.state?.channelScope || { all: false, channelIds: [] };
      const result = await strapi.plugin("zhao-channel").service("channel-stats").getDashboard(channelScope);
      ctx.body = wrap(result);
    } catch (error: any) {
      ctx.status = (error as any).status || 400;
      ctx.body = { error: error.message };
    }
  },
});
