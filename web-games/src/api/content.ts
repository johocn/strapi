import { resolveContent, SEED_RAW } from "@/content";
import type { SiteContent } from "@/content";
import type { Locale } from "@/content/types";
import { REMOTE_RAW } from "@/content/_remote";

/**
 * 内容取数：构建期由 scripts/fetch-content.mjs 拉取 Strapi zhao-tour 的 bundle 接口，
 * 生成 src/content/_remote/index.ts（按 locale 分键的 RawSiteContent）。
 * 若某 locale 未取到（未配置后端 / 该语种无数据），自动回退内置种子内容，
 * 保证离线也能构建与预览。
 */
const remote = REMOTE_RAW as Partial<Record<Locale, any>>;

/** 页面统一入口：优先远程真实内容，缺失回退种子 */
export function loadContent(locale: Locale): SiteContent {
  const raw = (remote[locale] ?? SEED_RAW) as Parameters<typeof resolveContent>[1];
  return resolveContent(locale, raw);
}

export type { SiteContent } from "@/content";
