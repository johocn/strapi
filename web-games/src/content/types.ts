/** 站点支持语种（后台编辑另含 zh-CN，此处前端对外投放含 zh） */
export type Locale = "en" | "ja" | "ko" | "ru" | "zh" | "fr" | "es" | "de";

export const LOCALES: Locale[] = ["en", "ja", "ko", "ru", "zh", "fr", "es", "de"];

export const LOCALE_LABEL: Record<Locale, string> = {
  en: "English",
  ja: "日本語",
  ko: "한국어",
  ru: "Русский",
  zh: "中文",
  fr: "Français",
  es: "Español",
  de: "Deutsch",
};

export const LOCALE_HTML_LANG: Record<Locale, string> = {
  en: "en",
  ja: "ja",
  ko: "ko",
  ru: "ru",
  zh: "zh",
  fr: "fr",
  es: "es",
  de: "de",
};

/** 本地化文本：en 为源语言，其余语种缺失时回退英文 */
export type Txt = Partial<Record<Locale, string>> & { en: string };

export type TxtList = Partial<Record<Locale, string[]>> & { en: string[] };

/** 取本地化值，缺失回退英文 */
export function pick(value: Txt | undefined, locale: Locale): string {
  if (!value) return "";
  return value[locale] || value.en || "";
}

export function pickList(value: TxtList | undefined, locale: Locale): string[] {
  if (!value) return [];
  return value[locale] || value.en || [];
}

/** picsum 稳定随机图（构建期可控，后续替换为 OSS 实拍图） */
export function img(seed: string, w = 1200, h = 800): string {
  return `https://picsum.photos/seed/${seed}/${w}/${h}`;
}

export interface BookingLink {
  label: string;
  url: string;
}

export interface EventInfo {
  editionName: Txt;
  hostCity: Txt;
  motto: Txt;
  summary: Txt;
  body: Txt;
  cover: string;
  startDate: string;
  endDate: string;
  countdownTarget: string;
  nations: number;
  athletes: number;
  sports: number;
  officialSiteUrl: string;
  ticketNotes: Txt;
  spectatorNotes: Txt;
  disclaimer: Txt;
}

export interface Venue {
  slug: string;
  title: Txt;
  summary: Txt;
  body: Txt;
  cover: string;
  gallery: string[];
  capacity: number;
  district: Txt;
  addressLocal: string;
  addressEn: Txt;
  lat: number;
  lng: number;
  sports: TxtList;
  metro: Txt;
  shuttle: Txt;
  minutesFromCenter: number;
  accessible: boolean;
  accessibilityNotes: Txt;
  nearbyAttractions: string[];
  nearbyHotels: string[];
  /** 选址锚点：片区名与「住这片区」文案（可选，缺失时前端回退） */
  stayAreaLabel?: Txt;
  stayIntro?: Txt;
}

export interface Attraction {
  slug: string;
  title: Txt;
  summary: Txt;
  body: Txt;
  cover: string;
  gallery: string[];
  seasonTags: string[];
  durationHours: number;
  distanceKm: number;
  ticketPriceRange: Txt;
  bestSeason: Txt;
  lat: number;
  lng: number;
  bookingLinks: BookingLink[];
  isHighlight: boolean;
}

export interface Hotel {
  slug: string;
  title: Txt;
  summary: Txt;
  body: Txt;
  cover: string;
  starRating: number;
  priceLevel: "budget" | "mid" | "luxury";
  priceRangeText: Txt;
  district: Txt;
  transportMinutes: number;
  foreignLanguageService: boolean;
  amenities: string[];
  bookingLinks: BookingLink[];
}

export interface DayPlanItem {
  time: string;
  title: Txt;
  desc: Txt;
  type: "match" | "sight" | "food" | "rest";
}

export interface DayPlan {
  day: number;
  title: Txt;
  items: DayPlanItem[];
}

export interface Itinerary {
  slug: string;
  title: Txt;
  summary: Txt;
  body: Txt;
  cover: string;
  days: number;
  theme: "games" | "snow" | "culture" | "family";
  dayPlans: DayPlan[];
  highlights: TxtList;
}

export interface Tip {
  title: Txt;
  text: Txt;
}

export interface CultureGuide {
  slug: string;
  title: Txt;
  summary: Txt;
  body: Txt;
  cover: string;
  gallery: string[];
  topic: "climate" | "food" | "payment" | "transport" | "etiquette" | "safety" | "network";
  tips: Tip[];
  phrases: { local: string; roman: string; meaning: Txt }[];
}

export interface CountryProfile {
  countryCode: string;
  countryName: string;
  locale: Locale;
  visaNotes: Txt;
  paymentNotes: Txt;
  networkNotes: Txt;
  climateNotes: Txt;
  currencyNotes: Txt;
  emergency: { police: string; ambulance: string; fire: string };
}
