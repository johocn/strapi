import { useHead } from "@unhead/vue";
import { LOCALES } from "@/content/types";
import type { Locale } from "@/content/types";

const ORIGIN = (import.meta.env.VITE_SITE_ORIGIN as string) || "https://visit.joho.cn";

export interface SeoOptions {
  title: string;
  description: string;
  locale: Locale;
  /** 不含语言前缀的路径，例如 /venues/stadium */
  path: string;
  image?: string;
  type?: string;
}

function localisedPath(locale: Locale, path: string): string {
  const clean = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  return `/${locale}${clean}`;
}

/**
 * 设置标题、描述、canonical 与 hreflang。
 * 语言前缀为子目录，x-default 指向英文版；构建期预渲染时即写入 HTML。
 */
export function useSeo(options: SeoOptions): void {
  const { title, description, locale, path, image, type = "website" } = options;
  const url = `${ORIGIN}${localisedPath(locale, path)}`;

  const alternates = LOCALES.map((l) => ({
    rel: "alternate",
    hreflang: l,
    href: `${ORIGIN}${localisedPath(l, path)}`,
  }));

  useHead({
    title,
    htmlAttrs: { lang: locale },
    link: [
      { rel: "canonical", href: url },
      { rel: "alternate", hreflang: "x-default", href: `${ORIGIN}${localisedPath("en", path)}` },
      ...alternates,
    ],
    meta: [
      { name: "description", content: description },
      { property: "og:type", content: type },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { property: "og:locale", content: locale },
      ...LOCALES.filter((l) => l !== locale).map((l) => ({ property: "og:locale:alternate", content: l })),
      { name: "twitter:card", content: "summary_large_image" },
      ...(image ? [{ property: "og:image", content: image }] : []),
    ],
  });
}
