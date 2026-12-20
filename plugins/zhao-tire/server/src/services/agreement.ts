import type { Core } from "@strapi/strapi";
import { createError } from "../utils/errors";

const CONFIG_UID = "plugin::zhao-tire.tire-config";
const VERSION_PATTERN = /^\d{4}\.\d{2}\.\d{2}-\d+$/;

const getConfig = async (strapi: Core.Strapi): Promise<any> =>
  (await strapi.documents(CONFIG_UID as any).findFirst({})) || {};

const readHistory = (config: any): any[] =>
  Array.isArray(config?.agreementHistory) ? config.agreementHistory : [];

/**
 * 条款版本历史（只增不改）
 * 版本号格式 YYYY.MM.DD-N，由运营手工维护。
 */
export default ({ strapi }: { strapi: Core.Strapi }) => ({
  async history() {
    const config = await getConfig(strapi);
    return {
      agreementVersion: config.agreementVersion || null,
      agreementHistory: readHistory(config),
    };
  },

  async resolveText(version: string) {
    const config = await getConfig(strapi);
    const target = String(version || "").trim();
    if (!target) return config.agreementText || "";
    const entry = readHistory(config).find(
      (item) => String(item?.version || "").trim() === target
    );
    return entry?.content || config.agreementText || "";
  },

  /** 追加版本；同版本已存在则拒绝（只增不改） */
  async append(payload: any = {}, operatorName?: string) {
    const version = String(payload.version || "").trim();
    const content = String(payload.content || "").trim();
    if (!VERSION_PATTERN.test(version)) {
      throw createError(
        "VALIDATION_FAILED",
        400,
        "版本号格式应为 YYYY.MM.DD-N，例如 2026.11.05-1"
      );
    }
    if (!content) {
      throw createError("VALIDATION_FAILED", 400, "条款正文不能为空");
    }

    const config = await getConfig(strapi);
    const history = readHistory(config);
    if (history.some((item) => String(item?.version || "").trim() === version)) {
      throw createError("STATE_INVALID", 400, "该条款版本已存在，历史记录只增不改", {
        version,
      });
    }

    const entry = {
      version,
      effectiveAt: payload.effectiveAt || new Date().toISOString(),
      content,
      note: String(payload.note || "").trim() || null,
      operatorName: operatorName || null,
      createdAt: new Date().toISOString(),
    };
    const nextHistory = [...history, entry];
    const currentVersion =
      payload.setCurrent === false ? config.agreementVersion : version;

    if (config?.documentId) {
      await strapi.documents(CONFIG_UID as any).update({
        documentId: config.documentId,
        data: { agreementHistory: nextHistory, agreementVersion: currentVersion },
      } as any);
    } else {
      await strapi.documents(CONFIG_UID as any).create({
        data: { agreementHistory: nextHistory, agreementVersion: currentVersion },
      } as any);
    }

    return { version, entry, agreementVersion: currentVersion, count: nextHistory.length };
  },

  /**
   * 幂等补录：当前配置已有版本号与正文、但历史里还没有该版本时写入一条。
   * 仅用于迁移初始化，不覆盖任何已有历史。
   */
  async syncCurrent() {
    const config = await getConfig(strapi);
    const version = String(config?.agreementVersion || "").trim();
    const content = String(config?.agreementText || "").trim();
    if (!version || !content) return { appended: false };
    const history = readHistory(config);
    if (history.some((item) => String(item?.version || "").trim() === version)) {
      return { appended: false };
    }
    const entry = {
      version,
      effectiveAt: config.updatedAt || new Date().toISOString(),
      content,
      note: "迁移初始化",
      operatorName: "system",
      createdAt: new Date().toISOString(),
    };
    await strapi.documents(CONFIG_UID as any).update({
      documentId: config.documentId,
      data: { agreementHistory: [...history, entry] },
    } as any);
    return { appended: true, version };
  },
});
