// 构建期内容取数：从 Strapi zhao-tour 公开 bundle 接口拉取真实内容，
// 映射为前端 RawSiteContent（按 locale 分键），写入 src/content/_remote/index.ts。
// 未配置 VITE_STRAPI_BASE 或某语种拉取失败时，对应 locale 回退内置种子（由 loadContent 处理）。
// 设计要点：Strapi 的 body 为 blocks 富文本，需转为字符串；schema 字段名与前端字段名有差异（见 mapXxx）。

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_FILE = path.resolve(__dirname, "../src/content/_remote/index.ts");
const LOCALES = ["en", "ja", "ko", "ru"];

// ---------------- 基础转换 helpers ----------------
const str = (v) => (v == null ? "" : String(v));
const num = (v) => (v == null || Number.isNaN(Number(v)) ? 0 : Number(v));
const arrStr = (v) => (Array.isArray(v) ? v.map(String) : []);
const txt = (locale, v) => (v == null ? { en: "" } : { [locale]: String(v) });
const txtList = (locale, v) => (Array.isArray(v) ? { [locale]: v.map(String) } : { en: [] });

function absolutize(url, origin) {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (url.startsWith("/")) return origin + url;
  return url;
}
const mediaUrl = (m, origin) => {
  if (!m) return "";
  if (typeof m === "string") return absolutize(m, origin);
  if (m.url) return absolutize(m.url, origin);
  return "";
};
const mediaUrls = (arr, origin) => (Array.isArray(arr) ? arr.map((m) => mediaUrl(m, origin)).filter(Boolean) : []);

function blockToText(b) {
  if (!b) return "";
  if (typeof b === "string") return b;
  if (Array.isArray(b)) return b.map(blockToText).join("\n\n");
  if (b.type === "root" && Array.isArray(b.children)) return b.children.map(blockToText).join("\n\n");
  if (Array.isArray(b.children)) return b.children.map(blockToText).join("");
  if (b.text) return b.text;
  return "";
}
const metroToString = (ml) => {
  if (!ml) return "";
  if (typeof ml === "string") return ml;
  if (Array.isArray(ml)) return ml.map((o) => (typeof o === "string" ? o : Object.values(o).filter(Boolean).join(" "))).join("; ");
  return String(ml);
};
const bookingLinks = (v) =>
  Array.isArray(v) ? v.map((l) => ({ label: str(l && l.label), url: str(l && l.url) })) : [];

// ---------------- 各类型映射 ----------------
const EVENT_TOPICS = ["climate", "food", "payment", "transport", "etiquette", "safety", "network"];
const ITIN_THEMES = ["games", "snow", "culture", "family"];
const ITIN_TYPES = ["match", "sight", "food", "rest"];
const PRICE_LEVELS = ["budget", "mid", "luxury"];

const DEFAULT_EVENT = {
  editionName: { en: "" }, hostCity: { en: "" }, motto: { en: "" }, summary: { en: "" }, body: { en: "" },
  cover: "", startDate: "", endDate: "", countdownTarget: "", nations: 0, athletes: 0, sports: 0,
  officialSiteUrl: "", ticketNotes: { en: "" }, spectatorNotes: { en: "" }, disclaimer: { en: "" },
};

function mapEventInfo(locale, d, origin) {
  if (!d) return DEFAULT_EVENT;
  return {
    editionName: txt(locale, d.editionName),
    hostCity: txt(locale, d.hostCity),
    motto: txt(locale, d.motto),
    summary: txt(locale, d.summary),
    body: txt(locale, blockToText(d.body)),
    cover: mediaUrl(d.coverImage, origin),
    startDate: str(d.startDate),
    endDate: str(d.endDate),
    countdownTarget: str(d.countdownTarget),
    nations: num(d.participatingNations),
    athletes: num(d.athletesCount),
    sports: num(d.sportsCount),
    officialSiteUrl: str(d.officialSiteUrl),
    ticketNotes: txt(locale, d.ticketNotes),
    spectatorNotes: txt(locale, d.spectatorNotes),
    disclaimer: txt(locale, d.disclaimer),
  };
}

function mapVenue(locale, d, origin) {
  return {
    slug: str(d.slug),
    title: txt(locale, d.title),
    summary: txt(locale, d.summary),
    body: txt(locale, blockToText(d.body)),
    cover: mediaUrl(d.coverImage, origin),
    gallery: mediaUrls(d.gallery, origin),
    capacity: num(d.capacity),
    district: txt(locale, d.district),
    addressLocal: str(d.addressLocal),
    addressEn: txt(locale, d.addressEn),
    lat: num(d.lat),
    lng: num(d.lng),
    sports: txtList(locale, d.sportsHosted),
    metro: txt(locale, metroToString(d.metroLines)),
    shuttle: txt(locale, d.shuttleInfo),
    minutesFromCenter: num(d.transportMinutesFromCenter),
    accessible: !!d.accessible,
    accessibilityNotes: txt(locale, d.accessibilityNotes),
    nearbyAttractions: arrStr(d.nearbyAttractionSlugs),
    nearbyHotels: arrStr(d.nearbyHotelSlugs),
    stayAreaLabel: txt(locale, d.stayAreaLabel),
    stayIntro: txt(locale, d.stayIntro),
  };
}

function mapAttraction(locale, d, origin) {
  return {
    slug: str(d.slug),
    title: txt(locale, d.title),
    summary: txt(locale, d.summary),
    body: txt(locale, blockToText(d.body)),
    cover: mediaUrl(d.coverImage, origin),
    gallery: mediaUrls(d.gallery, origin),
    seasonTags: arrStr(d.seasonTags),
    durationHours: num(d.durationHours),
    distanceKm: num(d.distanceFromCityKm),
    ticketPriceRange: txt(locale, d.ticketPriceRange),
    bestSeason: txt(locale, d.bestSeason),
    lat: num(d.lat),
    lng: num(d.lng),
    bookingLinks: bookingLinks(d.bookingLinks),
    isHighlight: !!d.isHighlight,
  };
}

function mapHotel(locale, d, origin) {
  return {
    slug: str(d.slug),
    title: txt(locale, d.title),
    summary: txt(locale, d.summary),
    body: txt(locale, blockToText(d.body)),
    cover: mediaUrl(d.coverImage, origin),
    starRating: num(d.starRating),
    priceLevel: PRICE_LEVELS.includes(d.priceLevel) ? d.priceLevel : "mid",
    priceRangeText: txt(locale, d.priceRangeText),
    district: txt(locale, d.district),
    transportMinutes: num(d.transportToVenueMinutes),
    foreignLanguageService: !!d.foreignLanguageService,
    amenities: arrStr(d.amenities),
    bookingLinks: bookingLinks(d.bookingLinks),
  };
}

function mapItinerary(locale, d, origin) {
  return {
    slug: str(d.slug),
    title: txt(locale, d.title),
    summary: txt(locale, d.summary),
    body: txt(locale, blockToText(d.body)),
    cover: mediaUrl(d.coverImage, origin),
    days: num(d.days),
    theme: ITIN_THEMES.includes(d.theme) ? d.theme : "games",
    dayPlans: (Array.isArray(d.dayPlans) ? d.dayPlans : []).map((p) => ({
      day: num(p.day),
      title: txt(locale, p.title),
      items: (Array.isArray(p.items) ? p.items : []).map((it) => ({
        time: str(it.time),
        title: txt(locale, it.title),
        desc: txt(locale, it.desc),
        type: ITIN_TYPES.includes(it.type) ? it.type : "sight",
      })),
    })),
    highlights: txtList(locale, d.highlights),
  };
}

function mapCultureGuide(locale, d, origin) {
  return {
    slug: str(d.slug),
    title: txt(locale, d.title),
    summary: txt(locale, d.summary),
    body: txt(locale, blockToText(d.body)),
    cover: mediaUrl(d.coverImage, origin),
    gallery: mediaUrls(d.gallery, origin),
    topic: EVENT_TOPICS.includes(d.topic) ? d.topic : "climate",
    tips: (Array.isArray(d.tips) ? d.tips : []).map((t) => ({
      title: txt(locale, t.title),
      text: txt(locale, t.text),
    })),
    phrases: (Array.isArray(d.phraseCards) ? d.phraseCards : []).map((p) => ({
      local: str(p.local),
      roman: str(p.roman),
      meaning: txt(locale, p.meaning),
    })),
  };
}

function mapBundle(locale, data, origin) {
  const d = data || {};
  return {
    eventInfo: mapEventInfo(locale, d.eventInfo, origin),
    venues: (d.venues || []).map((x) => mapVenue(locale, x, origin)),
    attractions: (d.attractions || []).map((x) => mapAttraction(locale, x, origin)),
    hotels: (d.hotels || []).map((x) => mapHotel(locale, x, origin)),
    itineraries: (d.itineraries || []).map((x) => mapItinerary(locale, x, origin)),
    cultureGuides: (d.cultureGuides || []).map((x) => mapCultureGuide(locale, x, origin)),
  };
}

// ---------------- 网络拉取 ----------------
async function fetchBundle(base, locale) {
  const url = `${base}/zhao-tour/v1/bundle?locale=${locale}&siteDomain=visit.joho.cn`;
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  return json.data || null;
}

function writeRemote(obj) {
  const body = `// AUTO-GENERATED by scripts/fetch-content.mjs — do not edit.\n// 按 locale 分键的 RawSiteContent；缺失时前端回退内置种子。\nexport const REMOTE_RAW: Record<string, any> = ${JSON.stringify(obj, null, 2)};\n`;
  fs.writeFileSync(OUT_FILE, body, "utf8");
}

// ---------------- 自检（无需 Strapi） ----------------
function selftest() {
  const origin = "https://h.joho.cn";
  const sample = {
    eventInfo: {
      editionName: "Winter Universiade Changchun 2026", hostCity: "Changchun", motto: "Ice & Fire",
      summary: "A test summary", body: [{ type: "paragraph", children: [{ type: "text", text: "Hello" }] }],
      coverImage: { url: "/uploads/hero.png" }, startDate: "2026-03-01", endDate: "2026-03-12",
      countdownTarget: "2026-03-01T00:00:00Z", participatingNations: 50, athletesCount: 3000, sportsCount: 12,
      officialSiteUrl: "https://example.com", ticketNotes: "t", spectatorNotes: "s", disclaimer: "d",
    },
    venues: [{
      slug: "stadium", title: "Central Stadium", summary: "main", body: "venue body",
      coverImage: { url: "/uploads/v.png" }, gallery: [{ url: "/uploads/a.png" }], capacity: 42000,
      district: "Nanguan", addressLocal: "地址", addressEn: "1 Road", lat: 43.8, lng: 125.3,
      sportsHosted: ["Athletics", "Football"], metroLines: [{ line: "M1", station: "Sports", walk: "6min" }],
      shuttleInfo: "shuttle", transportMinutesFromCenter: 18, accessible: true, accessibilityNotes: "step-free",
      nearbyAttractionSlugs: ["jingyue-lake"], nearbyHotelSlugs: ["grand-ice-hotel"],
    }],
    attractions: [{ slug: "jingyue-lake", title: "Jingyue Lake", summary: "lake", body: "ab", coverImage: null,
      seasonTags: ["winter", "summer"], durationHours: 4, distanceFromCityKm: 18, ticketPriceRange: "free",
      bestSeason: "summer", lat: 43.5, lng: 125.4, bookingLinks: [{ label: "Book", url: "https://x" }], isHighlight: true }],
    hotels: [{ slug: "grand-ice-hotel", title: "Grand Ice", summary: "h", body: "hb", coverImage: null, starRating: 5,
      priceLevel: "luxury", priceRangeText: "$200", district: "Nanguan", transportToVenueMinutes: 10,
      foreignLanguageService: true, amenities: ["wifi", "pool"], bookingLinks: [] }],
    itineraries: [{ slug: "3day", title: "3-Day", summary: "s", body: "b", coverImage: null, days: 3, theme: "games",
      dayPlans: [{ day: 1, title: "Arrival", items: [{ time: "09:00", title: "Open", desc: "Ceremony", type: "match" }] }],
      highlights: ["compact", "fun"] }],
    cultureGuides: [{ slug: "payment", title: "Payment", summary: "p", body: "cb", coverImage: null, gallery: [],
      topic: "payment", tips: [{ title: "Cash", text: "carry some" }], phraseCards: [{ local: "谢谢", roman: "xiexie", meaning: "thanks" }] }],
  };
  const out = mapBundle("en", sample, origin);
  const ok =
    out.eventInfo.editionName.en === "Winter Universiade Changchun 2026" &&
    out.eventInfo.cover === "https://h.joho.cn/uploads/hero.png" &&
    typeof out.eventInfo.body.en === "string" && out.eventInfo.body.en.includes("Hello") &&
    out.venues[0].title.en === "Central Stadium" &&
    out.venues[0].sports.en.join(",") === "Athletics,Football" &&
    out.venues[0].metro.en.includes("M1") &&
    out.venues[0].nearbyAttractions[0] === "jingyue-lake" &&
    out.attractions[0].distanceKm === 18 &&
    out.hotels[0].priceLevel === "luxury" &&
    out.itineraries[0].dayPlans[0].items[0].type === "match" &&
    out.cultureGuides[0].phrases[0].meaning.en === "thanks";
  if (!ok) {
    console.error("[selftest] FAILED", JSON.stringify(out, null, 2));
    process.exit(1);
  }
  console.log("[selftest] OK — 映射正确（event/venue/attraction/hotel/itinerary/culture-guide）");
}

// ---------------- 入口 ----------------
async function main() {
  if (process.argv.includes("--selftest")) return selftest();

  const base = process.env.VITE_STRAPI_BASE || process.argv[2] || "";
  if (!base) {
    console.log("[fetch-content] 未设置 VITE_STRAPI_BASE，跳过远程取数（前端回退内置种子）");
    writeRemote({});
    return;
  }
  const origin = base.replace(/\/api\/?$/, "");
  const out = {};
  for (const loc of LOCALES) {
    try {
      const data = await fetchBundle(base, loc);
      if (data) {
        out[loc] = mapBundle(loc, data, origin);
        console.log(`[fetch-content] ${loc}: 取到内容`);
      } else {
        console.warn(`[fetch-content] ${loc}: 无数据，回退种子`);
      }
    } catch (e) {
      console.warn(`[fetch-content] ${loc}: 拉取失败 (${e.message})，回退种子`);
    }
  }
  writeRemote(out);
  const got = Object.keys(out).length;
  console.log(`[fetch-content] 完成，${got}/${LOCALES.length} 个语种使用远程内容`);
}

main().catch((e) => {
  console.error("[fetch-content] 异常：", e);
  process.exit(1);
});
