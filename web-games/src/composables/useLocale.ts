import { computed } from "vue";
import { useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import type { Locale } from "@/content/types";
import { LOCALES } from "@/content/types";

/** 当前页面语种（来自路由前缀）；404/网关页回退 en */
export function usePageLocale(): Locale {
  const route = useRoute();
  const lang = (route.meta?.lang as Locale) || "en";
  return LOCALES.includes(lang) ? lang : "en";
}

/** 当前语种 + 翻译函数 */
export function usePageI18n() {
  const locale = usePageLocale();
  const { t } = useI18n();
  const is = (l: Locale) => computed(() => locale === l);
  return { locale, t };
}
