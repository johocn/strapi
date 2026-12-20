import type { Core } from '@strapi/strapi';

export default ({ strapi }: { strapi: Core.Strapi }) => {
  // 租户隔离辅助：admin 跨租户，其余按 siteDocumentId 过滤
  // 构造 documents.findMany filters 的 site 子过滤
  const withSiteFilter = (filters: any, siteDocumentId?: string): any => {
    if (!siteDocumentId) return filters;
    return { ...(filters || {}), site: { documentId: { $eq: siteDocumentId } } };
  };
  // 校验记录归属：非 admin 且记录 site 不匹配 -> null（由 controller 转 404）
  const belongsToSite = (record: any, siteDocumentId?: string): boolean => {
    if (!siteDocumentId) return true;
    if (!record) return false;
    const recSite = record.site;
    const docId = typeof recSite === 'object' ? recSite?.documentId : undefined;
    return docId === siteDocumentId;
  };
  return {
  // Public: Get active ad zone by position with its active contents
  async getZoneByPosition(position: string, siteDomain?: string, siteDocumentId?: string) {
    // 租户隔离：必须确定站点才能返回数据，无站点上下文时不兜底任意租户
    let resolvedSiteId = siteDocumentId;
    if (!resolvedSiteId && siteDomain) {
      const siteConfig = await strapi.db.query('plugin::zhao-common.site-config').findOne({
        where: { domain: siteDomain }
      });
      if (siteConfig) resolvedSiteId = siteConfig.documentId;
    }
    if (!resolvedSiteId) return { zone: null, contents: [] };

    // Find zone by position and site
    const filters: any = { position, isActive: true };
    // strapi.documents 对关系字段按被关联记录筛选时必须使用 documentId 子过滤
    filters.site = { documentId: { $eq: resolvedSiteId } };

    const zones = await strapi.documents('plugin::zhao-studio.ad-zone').findMany({
      filters,
      populate: { adContents: true, site: true },
      limit: 1,
    });

    if (!zones || zones.length === 0) return { zone: null, contents: [] };

    const zone = zones[0];

    // 内容层租户校验：只保留归属当前站点的广告内容
    const siteContentIds = new Set(
      (await strapi.documents('plugin::zhao-studio.ad-content').findMany({
        filters: { site: { documentId: { $eq: resolvedSiteId } } },
        fields: ['documentId'],
        limit: 500,
      })).map((c: any) => c.documentId)
    );

    // Filter active contents within date range
    const now = new Date();
    let contents = (zone.adContents || []).filter((c: any) => {
      if (!siteContentIds.has(c.documentId)) return false;
      if (!c.isActive) return false;
      if (c.startAt && new Date(c.startAt) > now) return false;
      if (c.endAt && new Date(c.endAt) < now) return false;
      return true;
    });

    // Sort by priority desc, sortOrder asc
    contents.sort((a: any, b: any) => {
      if (b.priority !== a.priority) return b.priority - a.priority;
      return a.sortOrder - b.sortOrder;
    });

    // Apply displayMode
    if (zone.displayMode === 'single') {
      contents = contents.slice(0, 1);
    } else if (zone.displayMode === 'rotation' && contents.length > 0) {
      const idx = Math.floor(Math.random() * contents.length);
      contents = [contents[idx]];
    }
    // slideshow and stack return all

    return { zone, contents };
  },

  // Public: Get all active zones for a site (with filtered contents)
  async getAllZones(siteDomain?: string, siteDocumentId?: string) {
    // 租户隔离：无站点上下文时返回空，不兜底任意租户
    let resolvedSiteId = siteDocumentId;
    if (!resolvedSiteId && siteDomain) {
      const siteConfig = await strapi.db.query('plugin::zhao-common.site-config').findOne({
        where: { domain: siteDomain }
      });
      if (siteConfig) resolvedSiteId = siteConfig.documentId;
    }
    if (!resolvedSiteId) return [];

    const filters: any = { isActive: true };
    filters.site = { documentId: { $eq: resolvedSiteId } };

    const zones = await strapi.documents('plugin::zhao-studio.ad-zone').findMany({
      filters,
      populate: { adContents: true },
      sort: { sortOrder: 'asc' },
    });

    if (!zones || zones.length === 0) return [];

    // 内容层租户校验
    const siteContentIds = new Set(
      (await strapi.documents('plugin::zhao-studio.ad-content').findMany({
        filters: { site: { documentId: { $eq: resolvedSiteId } } },
        fields: ['documentId'],
        limit: 500,
      })).map((c: any) => c.documentId)
    );

    // Filter active contents within date range for each zone
    const now = new Date();
    return zones.map((zone: any) => {
      let contents = (zone.adContents || []).filter((c: any) => {
        if (!siteContentIds.has(c.documentId)) return false;
        if (!c.isActive) return false;
        if (c.startAt && new Date(c.startAt) > now) return false;
        if (c.endAt && new Date(c.endAt) < now) return false;
        return true;
      });
      
      contents.sort((a: any, b: any) => {
        if (b.priority !== a.priority) return b.priority - a.priority;
        return a.sortOrder - b.sortOrder;
      });
      
      // Apply displayMode
      if (zone.displayMode === 'single') {
        contents = contents.slice(0, 1);
      } else if (zone.displayMode === 'rotation' && contents.length > 0) {
        const idx = Math.floor(Math.random() * contents.length);
        contents = [contents[idx]];
      }
      
      return { ...zone, adContents: contents };
    });
  },

  // Admin CRUD for zones
  async listZones(query: any = {}, opts: { siteDocumentId?: string; isAdmin?: boolean } = {}) {
    const defaults = { page: 1, pageSize: 20 };
    const pagination = { ...defaults, ...(query.pagination || {}) };
    const filters = opts.isAdmin ? (query.filters || {}) : withSiteFilter(query.filters || {}, opts.siteDocumentId);

    const findManyOpts: any = {
      filters,
      populate: query.populate || { adContents: true, site: true },
      sort: query.sort || { sortOrder: 'asc' },
      pagination,
    };

    // Strapi 5 documents.findMany 带 pagination 时返回 { records, meta }
    const findManyRes: any = await strapi.documents('plugin::zhao-studio.ad-zone').findMany(findManyOpts);
    const records = Array.isArray(findManyRes) ? findManyRes : (findManyRes?.records || []);

    const total = await strapi.documents('plugin::zhao-studio.ad-zone').count({ filters: findManyOpts.filters });

    const page = Number(pagination.page);
    const pageSize = Number(pagination.pageSize);
    return {
      records,
      meta: { pagination: { page, pageSize, total, pageCount: Math.ceil(total / pageSize) } },
    };
  },

  async createZone(data: any, opts: { siteDocumentId?: string; isAdmin?: boolean } = {}) {
    const payload: any = { ...data };
    if (!opts.isAdmin && opts.siteDocumentId && !payload.site) {
      payload.site = opts.siteDocumentId;
    }
    return await strapi.documents('plugin::zhao-studio.ad-zone').create({ data: payload });
  },

  async findOneZone(documentId: string, opts: { siteDocumentId?: string; isAdmin?: boolean } = {}) {
    const zone: any = await strapi.documents('plugin::zhao-studio.ad-zone').findOne({
      documentId,
      populate: { adContents: true, site: true },
    });
    if (!opts.isAdmin && !belongsToSite(zone, opts.siteDocumentId)) return null;
    return zone;
  },

  async updateZone(documentId: string, data: any, opts: { siteDocumentId?: string; isAdmin?: boolean } = {}) {
    if (!opts.isAdmin) {
      const existing: any = await strapi.documents('plugin::zhao-studio.ad-zone').findOne({ documentId, populate: { site: true } });
      if (!belongsToSite(existing, opts.siteDocumentId)) return null;
      const payload: any = { ...data };
      delete payload.site; // 非 admin 不可改租户归属
      return await strapi.documents('plugin::zhao-studio.ad-zone').update({ documentId, data: payload });
    }
    return await strapi.documents('plugin::zhao-studio.ad-zone').update({ documentId, data });
  },

  async deleteZone(documentId: string, opts: { siteDocumentId?: string; isAdmin?: boolean } = {}) {
    if (!opts.isAdmin) {
      const existing: any = await strapi.documents('plugin::zhao-studio.ad-zone').findOne({ documentId, populate: { site: true } });
      if (!belongsToSite(existing, opts.siteDocumentId)) return false;
    }
    await strapi.documents('plugin::zhao-studio.ad-zone').delete({ documentId });
    return true;
  },

  // Admin CRUD for contents
  async listContents(query: any = {}, opts: { siteDocumentId?: string; isAdmin?: boolean } = {}) {
    const defaults = { page: 1, pageSize: 20 };
    const pagination = { ...defaults, ...(query.pagination || {}) };
    const filters = opts.isAdmin ? (query.filters || {}) : withSiteFilter(query.filters || {}, opts.siteDocumentId);

    const findManyOpts: any = {
      filters,
      populate: query.populate || { adZone: true, site: true },
      sort: query.sort || { priority: 'desc', sortOrder: 'asc' },
      pagination,
    };

    // Strapi 5 documents.findMany 带 pagination 时返回 { records, meta }
    const findManyRes: any = await strapi.documents('plugin::zhao-studio.ad-content').findMany(findManyOpts);
    const records = Array.isArray(findManyRes) ? findManyRes : (findManyRes?.records || []);

    const total = await strapi.documents('plugin::zhao-studio.ad-content').count({ filters: findManyOpts.filters });

    const page = Number(pagination.page);
    const pageSize = Number(pagination.pageSize);
    return {
      records,
      meta: { pagination: { page, pageSize, total, pageCount: Math.ceil(total / pageSize) } },
    };
  },

  async createContent(data: any, opts: { siteDocumentId?: string; isAdmin?: boolean } = {}) {
    const payload: any = { ...data };
    if (!opts.isAdmin && opts.siteDocumentId && !payload.site) {
      payload.site = opts.siteDocumentId;
    }
    return await strapi.documents('plugin::zhao-studio.ad-content').create({ data: payload });
  },

  async findOneContent(documentId: string, opts: { siteDocumentId?: string; isAdmin?: boolean } = {}) {
    const content: any = await strapi.documents('plugin::zhao-studio.ad-content').findOne({
      documentId,
      populate: { adZone: true, site: true },
    });
    if (!opts.isAdmin && !belongsToSite(content, opts.siteDocumentId)) return null;
    return content;
  },

  async updateContent(documentId: string, data: any, opts: { siteDocumentId?: string; isAdmin?: boolean } = {}) {
    if (!opts.isAdmin) {
      const existing: any = await strapi.documents('plugin::zhao-studio.ad-content').findOne({ documentId, populate: { site: true } });
      if (!belongsToSite(existing, opts.siteDocumentId)) return null;
      const payload: any = { ...data };
      delete payload.site;
      return await strapi.documents('plugin::zhao-studio.ad-content').update({ documentId, data: payload });
    }
    return await strapi.documents('plugin::zhao-studio.ad-content').update({ documentId, data });
  },

  async deleteContent(documentId: string, opts: { siteDocumentId?: string; isAdmin?: boolean } = {}) {
    if (!opts.isAdmin) {
      const existing: any = await strapi.documents('plugin::zhao-studio.ad-content').findOne({ documentId, populate: { site: true } });
      if (!belongsToSite(existing, opts.siteDocumentId)) return false;
    }
    await strapi.documents('plugin::zhao-studio.ad-content').delete({ documentId });
    return true;
  },
  };
};
