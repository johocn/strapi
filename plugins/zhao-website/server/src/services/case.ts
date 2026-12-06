import type { Core } from "@strapi/strapi";
import { generateUniqueSlug } from "./utils/slug";
import { applyStatusChange, STATUS, isValidStatus } from "./utils/status";
import { firstTruthValidate } from "./utils/first-truth-validate";
import { resolveSectionFilter, getSectionSlug } from "./utils/section-filter";

const UID = "plugin::zhao-website.case";

export default ({ strapi }: { strapi: Core.Strapi }) => ({
  async find(siteId: number, query: any = {}) {
    const { page = 1, pageSize = 20, tag, status, isFeatured, q, section } = query;
    const extra: any = {};
    if (status) extra.status = status;
    if (isFeatured !== undefined) extra.isFeatured = isFeatured === "true" || isFeatured === true;
    if (section) extra.section = await resolveSectionFilter(strapi, siteId, section);

    const filterService = strapi.plugin("zhao-website").service("content-filter");
    const where = await filterService.buildWhere(siteId, UID, extra);
    return strapi.db.query(UID).findMany({
      where,
      limit: Number(pageSize),
      offset: (Number(page) - 1) * Number(pageSize),
      orderBy: { publishedAt: "DESC" },
      populate: ["coverImage", "clientLogo", "tags", "mainEntity", "images", "mentionedEntities", "relatedProducts"],
    });
  },

  async findOne(siteId: number, slug: string) {
    const filterService = strapi.plugin("zhao-website").service("content-filter");
    const where = await filterService.buildWhere(siteId, UID, { slug });
    return strapi.db.query(UID).findOne({
      where,
      populate: ["coverImage", "clientLogo", "tags", "mainEntity", "images", "mentionedEntities", "relatedProducts"],
    });
  },

  async findFeatured(siteId: number, limit = 5) {
    const filterService = strapi.plugin("zhao-website").service("content-filter");
    const where = await filterService.buildWhere(siteId, UID, { isFeatured: true });
    return strapi.db.query(UID).findMany({
      where,
      limit,
      orderBy: { publishedAt: "DESC" },
      populate: ["coverImage", "clientLogo"],
    });
  },

  async search(siteId: number, keyword: string, page = 1, pageSize = 20) {
    if (!keyword || keyword.length < 2) {
      return { data: [], meta: { pagination: { page, pageSize, total: 0, pageCount: 0 } } };
    }
    const filterService = strapi.plugin("zhao-website").service("content-filter");
    const where = await filterService.buildWhere(siteId, UID, {
      $or: [
        { title: { $containsi: keyword } },
        { challenge: { $containsi: keyword } },
        { solution: { $containsi: keyword } },
        { results: { $containsi: keyword } },
      ],
    });
    const items = await strapi.db.query(UID).findMany({
      where,
      limit: Number(pageSize),
      offset: (Number(page) - 1) * Number(pageSize),
      orderBy: { publishedAt: "DESC" },
      populate: ["coverImage", "clientLogo"],
    });
    return {
      data: items,
      meta: { pagination: { page: Number(page), pageSize: Number(pageSize), total: items.length, pageCount: 1 } },
    };
  },

  // ===== 管理端 =====
  async findAdmin(siteId: number, query: any = {}) {
    const { page = 1, pageSize = 20, status, tagGroup } = query;
    const filters: any = { site: siteId, deletedAt: null };
    if (status) filters.status = status;

    // tagGroup 筛选：knex 查 join 表拿 case_id 列表
    if (tagGroup) {
      const knex = strapi.db.connection;
      const groupRow = await knex('zhao_tag_groups').where('slug', tagGroup).first()
        || await knex('zhao_tag_groups').where('document_id', tagGroup).first();
      if (groupRow?.id) {
        const tagRows = await knex('zhao_tags_tag_group_lnk').where('tag_group_id', groupRow.id).select('tag_id');
        const tagIds = tagRows.map((r: any) => r.tag_id);
        if (tagIds.length > 0) {
          const caseRows = await knex('zhao_website_cases_tags_lnk')
            .whereIn('tag_id', tagIds).select('case_id');
          const caseIds = [...new Set(caseRows.map((r: any) => r.case_id))];
          if (caseIds.length === 0) return [];
          filters.id = { $in: caseIds };
        } else {
          return [];
        }
      }
    }

    return strapi.db.query(UID).findMany({
      where: filters,
      limit: Number(pageSize),
      offset: (Number(page) - 1) * Number(pageSize),
      orderBy: { updatedAt: "DESC" },
      populate: { coverImage: true, clientLogo: true, tags: { populate: { tagGroup: true } } },
    });
  },

  async findOneAdmin(siteId: number, documentId: string) {
    return strapi.db.query(UID).findOne({
      where: { site: siteId, documentId, deletedAt: null },
      populate: {
        coverImage: true,
        clientLogo: true,
        tags: { populate: { tagGroup: true } },
        mainEntity: true,
        images: true,
        mentionedEntities: true,
        relatedProducts: true,
        structuredData: true,
        section: true,
      },
    });
  },

  async create(siteId: number, data: any) {
    const prefix = await getSectionSlug(strapi, siteId, data.section);
    const slug = data.slug || await generateUniqueSlug(strapi, UID, siteId, data.title || "untitled", undefined, prefix);
    // 真值校验（warning 级允许）
    const validation = await firstTruthValidate(siteId, data);
    if (validation.hasError) {
      const e: any = new Error("内容与第一真值冲突（error 级）");
      e.status = 409;
      e.code = "FIRST_TRUTH_CONFLICT";
      e.details = validation.conflicts;
      throw e;
    }
    return strapi.db.query(UID).create({
      data: { ...data, site: siteId, slug, status: data.status || STATUS.DRAFT },
    });
  },

  async update(siteId: number, documentId: string, data: any) {
    const existing = await this.findOneAdmin(siteId, documentId);
    if (!existing) {
      const e: any = new Error("Case not found");
      e.status = 404;
      throw e;
    }
    let updateData = { ...data };
    const prefix = await getSectionSlug(strapi, siteId, data.section ?? existing.section);
    if (data.slug && data.slug !== existing.slug) {
      updateData.slug = await generateUniqueSlug(strapi, UID, siteId, data.slug, documentId, prefix);
    }
    if (data.status && isValidStatus(data.status)) {
      updateData = applyStatusChange(updateData, data.status);
    }
    // 真值校验（仅当 status 变为 published 时强制）
    if (updateData.status === STATUS.PUBLISHED) {
      const validation = await firstTruthValidate(siteId, { ...existing, ...updateData });
      if (validation.hasError) {
        const e: any = new Error("内容与第一真值冲突（error 级），无法发布");
        e.status = 409;
        e.code = "FIRST_TRUTH_CONFLICT";
        e.details = validation.conflicts;
        throw e;
      }
    }
    return strapi.db.query(UID).update({
      where: { id: existing.id },
      data: updateData,
    });
  },

  async publish(siteId: number, documentId: string) {
    return this.update(siteId, documentId, { status: STATUS.PUBLISHED });
  },

  async unpublish(siteId: number, documentId: string) {
    return this.update(siteId, documentId, { status: STATUS.DRAFT });
  },

  async archive(siteId: number, documentId: string) {
    return this.update(siteId, documentId, { status: STATUS.ARCHIVED });
  },

  async softDelete(siteId: number, documentId: string) {
    const existing = await this.findOneAdmin(siteId, documentId);
    if (!existing) return null;
    return strapi.db.query(UID).update({
      where: { id: existing.id },
      data: { deletedAt: new Date().toISOString() },
    });
  },

  async incrementViewCount(siteId: number, documentId: string) {
    const existing = await this.findOneAdmin(siteId, documentId);
    if (!existing) return;
    await strapi.db.query(UID).update({
      where: { id: existing.id },
      data: { viewCount: (existing.viewCount || 0) + 1 },
    });
  },
});
