import type { Core } from "@strapi/strapi";

/**
 * 每日扫描：
 * - 免费期结束满 30 天 → overdue + 站内信
 * - 逾期满 60 天 → 站内信提示运营补凭证发催告
 * - 催告满 60 日 → pending_disposal
 */
const runOverdueScan = async ({ strapi }: { strapi: Core.Strapi }) => {
  try {
    const service: any = strapi.plugin("zhao-tire").service("overdue");
    const result = await service.scan();
    strapi.log.info(
      `[zhao-tire] overdue scan finished: overdue=${result.overdue}, reminders=${result.reminders}`
    );
  } catch (error) {
    strapi.log.error(`[zhao-tire] overdue scan failed: ${error}`);
  }
};

export default runOverdueScan;
