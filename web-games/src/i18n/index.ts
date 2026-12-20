import { createI18n } from "vue-i18n";
import en from "./locales/en";
import ja from "./locales/ja";
import ko from "./locales/ko";
import ru from "./locales/ru";
import zh from "./locales/zh";
import fr from "./locales/fr";
import es from "./locales/es";
import de from "./locales/de";
import { extraMessages } from "./extra";

/** 深度合并：extra 增量包优先，避免覆盖主包同层级下的其他键 */
function deepMerge(base: Record<string, any>, extra: Record<string, any>): Record<string, any> {
  const out: Record<string, any> = { ...base };
  for (const [key, value] of Object.entries(extra || {})) {
    const prev = out[key];
    if (prev && typeof prev === "object" && value && typeof value === "object" && !Array.isArray(value)) {
      out[key] = deepMerge(prev, value);
    } else {
      out[key] = value;
    }
  }
  return out;
}

export const messages = {
  en: deepMerge(en as unknown as Record<string, any>, extraMessages.en),
  ja: deepMerge(ja as unknown as Record<string, any>, extraMessages.ja),
  ko: deepMerge(ko as unknown as Record<string, any>, extraMessages.ko),
  ru: deepMerge(ru as unknown as Record<string, any>, extraMessages.ru),
  zh: deepMerge(zh as unknown as Record<string, any>, extraMessages.zh),
  fr: deepMerge(fr as unknown as Record<string, any>, extraMessages.fr),
  es: deepMerge(es as unknown as Record<string, any>, extraMessages.es),
  de: deepMerge(de as unknown as Record<string, any>, extraMessages.de),
};

export type MessageSchema = typeof en;

export const i18n = createI18n({
  legacy: false,
  locale: "en",
  fallbackLocale: "en",
  messages,
  missingWarn: false,
});

export default i18n;
