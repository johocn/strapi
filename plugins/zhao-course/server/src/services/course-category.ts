import type { Core } from "@strapi/strapi";

const UID = "plugin::zhao-course.course-category";

async function getSiteChannelUsage(strapi: any, siteId?: string): Promise<string> {
  if (!siteId) return 'site_cross_user';
  try {
    const site = await strapi.db.query('plugin::zhao-common.site-config').findOne({
      where: { documentId: siteId },
      select: ['channelUsage'],
    });
    return site?.channelUsage || 'site_cross_user';
  } catch {
    return 'site_cross_user';
  }
}

async function validateCategoryChannelConfig(data: any, strapi: any, siteId?: string) {
  if (data.allowCrossChannel === true) {
    const channelUsage = await getSiteChannelUsage(strapi, siteId);
    if (channelUsage === 'site_only') {
      const err: any = new Error('当前租户未开启跨渠道功能，不允许设置 allowCrossChannel=true');
      err.code = 'COURSE_003';
      err.status = 400;
      throw err;
    }
  }
}

export default ({ strapi }: { strapi: Core.Strapi }) => ({
  /**
   * 查询分类列表（支持渠道过滤和分页）
   * @param query - 查询参数，支持 pagination, filters, sort, fields, populate
   * @param channelScope - 渠道范围，包含 isGuest 标识游客
   */
  async find(
    query: {
      pagination?: { page?: number; pageSize?: number };
      filters?: Record<string, any>;
      sort?: string | Record<string, "asc" | "desc"> | Array<string | Record<string, "asc" | "desc">>;
      fields?: string[];
      populate?: any;
    } = {},
    ctxState?: {
      channelScope?: { all: boolean; channelIds: number[]; isGuest?: boolean };
      mergedChannelIds: number[];
      siteChannelIds: number[];
      crossChannelEnabled: boolean;
    }
  ) {
    const channelScope = ctxState?.channelScope;
    const mergedChannelIds = ctxState?.mergedChannelIds || [];
    const siteChannelIds = ctxState?.siteChannelIds || [];
    const crossChannelEnabled = ctxState?.crossChannelEnabled ?? true;
    const page = Number(query.pagination?.page) || 1;
    const pageSize = Number(query.pagination?.pageSize) || 25;

    // 先获取所有数据
    const [list] = await Promise.all([
      strapi.documents(UID).findMany({
        ...query,
        sort: [{ sort: "asc" }],
        pagination: { page: 1, pageSize: 1000 },
      }),
    ]);

    // 内存中过滤：统一公式
    let filteredList = list;
    const isGuest = !channelScope || channelScope.isGuest === true
      || (!channelScope.all && !(channelScope.channelIds?.length));
    const isAdmin = !!channelScope?.all && !isGuest;
    // 站点硬边界：站点绑定了渠道时，内容必须归属当前站点渠道。
    // allowCrossChannel 只允许同一站点内跨渠道，不得把其它站点的内容带出来。
    // 站点未绑定渠道时保持原逻辑，避免影响尚未配置渠道的历史站点。
    const siteBound = siteChannelIds.length > 0;
    const hitSite = (ids: any[]) => ids.some((cid: any) =>
      siteChannelIds.some((sid: number) => String(sid) === String(cid)));
    if (!isAdmin) {
      // mergedChannelIds 计算：游客退化为 siteChannelIds
      const effectiveMergedIds = isGuest ? siteChannelIds : mergedChannelIds;
      filteredList = list.filter((category: any) => {
        if (category.channelScope === "all") return true;
        if (category.channelScope === null) return true;
        if (category.channelScope === "specific") {
          const categoryChannelIds = category.channelIds || [];
          if (siteBound && !hitSite(categoryChannelIds)) return false;
          if (crossChannelEnabled && category.allowCrossChannel === true) return true;
          return categoryChannelIds.some((cid: any) =>
            effectiveMergedIds.some((mid: number) => String(mid) === String(cid))
          );
        }
        return false;
      });
    }

    // 分页
    const start = (page - 1) * pageSize;
    const paginatedList = filteredList.slice(start, start + pageSize);

    return {
      list: paginatedList,
      pagination: { page, pageSize, total: filteredList.length, pageCount: Math.ceil(filteredList.length / pageSize) },
    };
  },

  async findOne(documentId: string, params: { fields?: string[]; populate?: any } = {}) {
    return strapi.documents(UID).findOne({ documentId, ...params });
  },

  async create(data: Record<string, any>, options?: { siteId?: string }) {
    await validateCategoryChannelConfig(data, strapi, options?.siteId);
    return strapi.documents(UID).create({ data });
  },

  async update(documentId: string, data: Record<string, any>, options?: { siteId?: string }) {
    await validateCategoryChannelConfig(data, strapi, options?.siteId);
    return strapi.documents(UID).update({ documentId, data });
  },

  async delete(documentId: string) {
    return strapi.documents(UID).delete({ documentId });
  },
});
