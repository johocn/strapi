import { ref } from "vue";
import {
  DEFAULT_LOCALE,
  localeFromBrowserLanguage,
  localeFromCountry,
  localeFromTimeZone,
  profileFor,
} from "@/content/geo";
import { LOCALES } from "@/content/types";
import type { Locale } from "@/content/types";

/** cookie 名称：语言（用户显式选择）与国籍（nginx 注入） */
export const LANG_COOKIE = "cc_lang";
export const COUNTRY_COOKIE = "cc_country";
export const CONSENT_COOKIE = "cc_consent";

const countryRef = ref<string>("");
const localeRef = ref<Locale>(DEFAULT_LOCALE);
const detectedRef = ref(false);

export function readCookie(name: string): string {
  if (typeof document === "undefined") return "";
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : "";
}

export function writeCookie(name: string, value: string, days = 365): void {
  if (typeof document === "undefined") return;
  const maxAge = days * 24 * 60 * 60;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; samesite=lax`;
}

export function hasConsent(): boolean {
  return readCookie(CONSENT_COOKIE) === "1";
}

/** 只有当已同意 cookie 时才写非必要 cookie */
export function writeIfConsented(name: string, value: string): void {
  if (name === CONSENT_COOKIE || hasConsent()) writeCookie(name, value);
}

/**
 * geo 判定链：
 * 1) 用户显式选择的语言 cookie（优先级最高）
 * 2) nginx 注入的国家 cookie / window.__CC_COUNTRY__
 * 3) navigator.language
 * 4) 时区
 * 5) 默认 en
 */
export function detectCountry(): string {
  const fromCookie = readCookie(COUNTRY_COOKIE);
  if (fromCookie) return fromCookie.toUpperCase();
  const injected = typeof window !== "undefined" ? (window as any).__CC_COUNTRY__ : "";
  return String(injected || "").toUpperCase();
}

export function detectLocale(): Locale {
  const explicit = readCookie(LANG_COOKIE) as Locale;
  if (explicit && LOCALES.includes(explicit)) {
    detectedRef.value = false;
    return explicit;
  }
  const country = detectCountry();
  if (country) {
    detectedRef.value = true;
    return localeFromCountry(country);
  }
  if (typeof navigator !== "undefined") {
    const fromLang = localeFromBrowserLanguage(navigator.language || (navigator as any).userLanguage);
    if (fromLang !== DEFAULT_LOCALE) {
      detectedRef.value = true;
      return fromLang;
    }
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const fromTz = localeFromTimeZone(tz);
      if (fromTz) {
        detectedRef.value = true;
        return fromTz;
      }
    } catch {
      // 忽略时区探测失败
    }
  }
  return DEFAULT_LOCALE;
}

/** 初始化全局 geo 状态（在 App 挂载时调用一次） */
export function initGeo(): void {
  countryRef.value = detectCountry();
  localeRef.value = detectLocale();
}

export function setLocale(locale: Locale): void {
  localeRef.value = locale;
  writeCookie(LANG_COOKIE, locale);
  if (typeof document !== "undefined") document.documentElement.lang = locale;
}

export function setCountry(country: string): void {
  countryRef.value = String(country || "").toUpperCase();
  writeIfConsented(COUNTRY_COOKIE, countryRef.value);
}

export function useGeo() {
  return {
    country: countryRef,
    locale: localeRef,
    autoDetected: detectedRef,
    profile: () => profileFor(countryRef.value),
    setLocale,
    setCountry,
  };
}
