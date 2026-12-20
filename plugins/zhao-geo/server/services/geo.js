"use strict";

const MAP_UID = "plugin::zhao-geo.geo-locale-map";
const PROFILE_UID = "plugin::zhao-geo.country-profile";

/** 默认国家→语言映射（bootstrap 幂等写入，运营可在后台改） */
const DEFAULT_MAP = [
  { countryCode: "JP", countryName: "Japan", locale: "ja", priority: 100 },
  { countryCode: "KR", countryName: "South Korea", locale: "ko", priority: 100 },
  { countryCode: "RU", countryName: "Russia", locale: "ru", priority: 100 },
  { countryCode: "BY", countryName: "Belarus", locale: "ru", priority: 90 },
  { countryCode: "KZ", countryName: "Kazakhstan", locale: "ru", priority: 90 },
  { countryCode: "MN", countryName: "Mongolia", locale: "ru", priority: 80 },
  { countryCode: "US", countryName: "United States", locale: "en", priority: 10 },
  { countryCode: "CA", countryName: "Canada", locale: "en", priority: 10 },
  { countryCode: "GB", countryName: "United Kingdom", locale: "en", priority: 10 },
  { countryCode: "AU", countryName: "Australia", locale: "en", priority: 10 },
  { countryCode: "NZ", countryName: "New Zealand", locale: "en", priority: 10 },
  { countryCode: "SG", countryName: "Singapore", locale: "en", priority: 10 },
  { countryCode: "MY", countryName: "Malaysia", locale: "en", priority: 10 },
  { countryCode: "DE", countryName: "Germany", locale: "en", priority: 10 },
  { countryCode: "FR", countryName: "France", locale: "en", priority: 10 },
  { countryCode: "ES", countryName: "Spain", locale: "en", priority: 10 },
  { countryCode: "IT", countryName: "Italy", locale: "en", priority: 10 },
  { countryCode: "NL", countryName: "Netherlands", locale: "en", priority: 10 },
];

/** 默认国家差异化档案（英文底稿，其他语种由后台补） */
const DEFAULT_PROFILES = [
  {
    countryCode: "JP",
    countryName: "Japan",
    language: "ja",
    visaNotes:
      "Japanese passport holders can check the latest visa-free transit and group visa policies before booking. Policies change often, so always confirm with the official announcement.",
    paymentNotes:
      "Alipay and WeChat Pay can be linked to some international cards, but cash and UnionPay remain the safest backup. IC cards work on Changchun metro and buses.",
    networkNotes:
      "Buy a roaming eSIM or a China data SIM before arrival. Public Wi-Fi usually requires a local phone number for verification.",
    climateNotes:
      "Changchun winters are far colder than most of Japan except Hokkaido. Bring a windproof down jacket, thermal layers and snow boots.",
    currencyNotes: "CNY only for cash. Exchange at airports, major banks or hotel counters.",
    emergencyNumbers: { police: "110", ambulance: "120", fire: "119" },
  },
  {
    countryCode: "KR",
    countryName: "South Korea",
    language: "ko",
    visaNotes:
      "Korean travellers should verify current visa-free or group visa arrangements for Jilin before departure, especially for border city itineraries.",
    paymentNotes:
      "UnionPay and Alipay are widely accepted. Korean card issuers generally work in large hotels and malls, less so in small eateries.",
    networkNotes: "eSIM is the easiest option. KakaoTalk and Instagram work over standard roaming data.",
    climateNotes:
      "Winter temperatures drop well below Seoul's. Layering plus a windproof outer shell is essential for evening matches.",
    currencyNotes: "Bring some CNY cash for taxis and street food; exchange rates are better in the city than at the airport.",
    emergencyNumbers: { police: "110", ambulance: "120", fire: "119" },
  },
  {
    countryCode: "RU",
    countryName: "Russia",
    language: "ru",
    visaNotes:
      "Russian travellers benefit from frequent group visa-free arrangements in Northeast China. Confirm the latest rules for your travel dates and border crossing point.",
    paymentNotes:
      "UnionPay is the most reliable card network. Carry cash for markets and small restaurants; some Russian cards may not work.",
    networkNotes: "Buy a local data SIM at the airport counter with your passport; registration is done for you.",
    climateNotes:
      "Visitors from Russia are used to cold, but Changchun's dry wind feels different — protect exposed skin and bring lip balm.",
    currencyNotes: "CNY cash is king outside big hotels. Exchange at banks with passport.",
    emergencyNumbers: { police: "110", ambulance: "120", fire: "119" },
  },
  {
    countryCode: "DEFAULT",
    countryName: "All other countries",
    language: "en",
    visaNotes:
      "China's visa-free transit policy covers many nationalities for 72/144 hours when transiting through designated cities. Always verify with official channels before booking flights.",
    paymentNotes:
      "Set up Alipay/WeChat Pay with an international card before you fly, and keep some cash as backup. UnionPay and major hotels accept Visa/Mastercard.",
    networkNotes: "Roaming eSIM or a local data SIM. Hotel and venue Wi-Fi may require a local phone number.",
    climateNotes: "Winter days are dry, sunny and cold; summer evenings are pleasant. Pack layers either way.",
    currencyNotes: "ATMs accept major international cards; keep small CNY notes for taxis and snacks.",
    emergencyNumbers: { police: "110", ambulance: "120", fire: "119" },
  },
];

module.exports = ({ strapi }) => ({
  defaults() {
    return { map: DEFAULT_MAP, profiles: DEFAULT_PROFILES };
  },

  /** 映射表列表 */
  async localeMap(query = {}) {
    return strapi.documents(MAP_UID).findMany({
      filters: { deletedAt: null, enabled: true },
      sort: [{ priority: "desc" }, { countryCode: "asc" }],
      limit: Number(query.limit || 500),
    });
  },

  /** 国家档案（按 countryCode，找不到回落 DEFAULT） */
  async countryProfile(code, query = {}) {
    const wanted = String(code || "").toUpperCase();
    const hit = await strapi.documents(PROFILE_UID).findMany({
      locale: query.locale || undefined,
      filters: { deletedAt: null, publishStatus: "published", countryCode: wanted },
      limit: 1,
    });
    if (Array.isArray(hit) && hit.length) return hit[0];
    const fallback = await strapi.documents(PROFILE_UID).findMany({
      filters: { deletedAt: null, publishStatus: "published", countryCode: "DEFAULT" },
      limit: 1,
    });
    return Array.isArray(fallback) && fallback.length ? fallback[0] : null;
  },

  /** 解析：国家码 → { locale, countryCode, profile } */
  async resolve(code, query = {}) {
    const wanted = String(code || "").toUpperCase();
    const map = await this.localeMap();
    const row = (map || []).find((r) => String(r.countryCode).toUpperCase() === wanted);
    const locale = row?.locale || "en";
    const profile = await this.countryProfile(wanted, query);
    return {
      countryCode: wanted || "UNKNOWN",
      locale,
      matched: Boolean(row),
      profile,
    };
  },

  // ==================== 种子数据（幂等） ====================
  async seed() {
    for (const item of DEFAULT_MAP) {
      const exists = await strapi
        .documents(MAP_UID)
        .findMany({ filters: { countryCode: item.countryCode }, limit: 1 });
      if (Array.isArray(exists) && exists.length) continue;
      await strapi.documents(MAP_UID).create({ data: { ...item, enabled: true } });
    }
    for (const item of DEFAULT_PROFILES) {
      const exists = await strapi
        .documents(PROFILE_UID)
        .findMany({ filters: { countryCode: item.countryCode }, limit: 1 });
      if (Array.isArray(exists) && exists.length) continue;
      await strapi.documents(PROFILE_UID).create({ data: { ...item, publishStatus: "published" } });
    }
  },
});
