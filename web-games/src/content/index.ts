import { pick, pickList } from "./types";
import type {
  Attraction,
  CultureGuide,
  EventInfo,
  Hotel,
  Itinerary,
  Locale,
  Venue,
} from "./types";
import { eventInfo } from "./games";
import { venues } from "./venues";
import { attractions } from "./attractions";
import { hotels } from "./hotels";
import { itineraries } from "./itineraries";
import { cultureGuides } from "./culture";

/** 已解析（按 locale 完成本地化 + 英文回退）的内容视图 */

export interface VenueView extends Omit<Venue, "title" | "summary" | "body" | "district" | "addressEn" | "sports" | "metro" | "shuttle" | "accessibilityNotes" | "stayAreaLabel" | "stayIntro"> {
  title: string;
  summary: string;
  body: string;
  district: string;
  addressEn: string;
  sports: string[];
  metro: string;
  shuttle: string;
  accessibilityNotes: string;
  /** 片区名：缺失时回退场馆名 */
  stayAreaLabel: string;
  stayIntro: string;
}

export interface AttractionView extends Omit<Attraction, "title" | "summary" | "body" | "ticketPriceRange" | "bestSeason"> {
  title: string;
  summary: string;
  body: string;
  ticketPriceRange: string;
  bestSeason: string;
}

export interface HotelView extends Omit<Hotel, "title" | "summary" | "body" | "priceRangeText" | "district"> {
  title: string;
  summary: string;
  body: string;
  priceRangeText: string;
  district: string;
}

export interface ItineraryView extends Omit<Itinerary, "title" | "summary" | "body" | "highlights" | "dayPlans"> {
  title: string;
  summary: string;
  body: string;
  highlights: string[];
  dayPlans: { day: number; title: string; items: { time: string; title: string; desc: string; type: string }[] }[];
}

export interface CultureView extends Omit<CultureGuide, "title" | "summary" | "body" | "tips" | "phrases"> {
  title: string;
  summary: string;
  body: string;
  tips: { title: string; text: string }[];
  phrases: { local: string; roman: string; meaning: string }[];
}

export interface EventInfoView extends Omit<EventInfo, "editionName" | "hostCity" | "motto" | "summary" | "body" | "ticketNotes" | "spectatorNotes" | "disclaimer"> {
  editionName: string;
  hostCity: string;
  motto: string;
  summary: string;
  body: string;
  ticketNotes: string;
  spectatorNotes: string;
  disclaimer: string;
}

export interface SiteContent {
  locale: Locale;
  eventInfo: EventInfoView;
  venues: VenueView[];
  attractions: AttractionView[];
  hotels: HotelView[];
  itineraries: ItineraryView[];
  cultureGuides: CultureView[];
}

function venueView(v: Venue, locale: Locale): VenueView {
  return {
    ...v,
    title: pick(v.title, locale),
    summary: pick(v.summary, locale),
    body: pick(v.body, locale),
    district: pick(v.district, locale),
    addressEn: pick(v.addressEn, locale),
    sports: pickList(v.sports, locale),
    metro: pick(v.metro, locale),
    shuttle: pick(v.shuttle, locale),
    accessibilityNotes: pick(v.accessibilityNotes, locale),
    stayAreaLabel: pick(v.stayAreaLabel, locale) || pick(v.title, locale),
    stayIntro: pick(v.stayIntro, locale),
  };
}

function attractionView(a: Attraction, locale: Locale): AttractionView {
  return {
    ...a,
    title: pick(a.title, locale),
    summary: pick(a.summary, locale),
    body: pick(a.body, locale),
    ticketPriceRange: pick(a.ticketPriceRange, locale),
    bestSeason: pick(a.bestSeason, locale),
  };
}

function hotelView(h: Hotel, locale: Locale): HotelView {
  return {
    ...h,
    title: pick(h.title, locale),
    summary: pick(h.summary, locale),
    body: pick(h.body, locale),
    priceRangeText: pick(h.priceRangeText, locale),
    district: pick(h.district, locale),
  };
}

function itineraryView(i: Itinerary, locale: Locale): ItineraryView {
  return {
    ...i,
    title: pick(i.title, locale),
    summary: pick(i.summary, locale),
    body: pick(i.body, locale),
    highlights: pickList(i.highlights, locale),
    dayPlans: i.dayPlans.map((d) => ({
      day: d.day,
      title: pick(d.title, locale),
      items: d.items.map((it) => ({
        time: it.time,
        title: pick(it.title, locale),
        desc: pick(it.desc, locale),
        type: it.type,
      })),
    })),
  };
}

function cultureView(c: CultureGuide, locale: Locale): CultureView {
  return {
    ...c,
    title: pick(c.title, locale),
    summary: pick(c.summary, locale),
    body: pick(c.body, locale),
    tips: c.tips.map((t) => ({ title: pick(t.title, locale), text: pick(t.text, locale) })),
    phrases: c.phrases.map((p) => ({ local: p.local, roman: p.roman, meaning: pick(p.meaning, locale) })),
  };
}

/** 原始（按 locale 分键）内容；远程取数或内置种子都先归一为此结构，再本地化 */
export interface RawSiteContent {
  eventInfo: EventInfo;
  venues: Venue[];
  attractions: Attraction[];
  hotels: Hotel[];
  itineraries: Itinerary[];
  cultureGuides: CultureGuide[];
}

/** 内置种子原始内容（默认回退源） */
export const SEED_RAW: RawSiteContent = {
  eventInfo,
  venues,
  attractions,
  hotels,
  itineraries,
  cultureGuides,
};

/** 构建期/运行时统一入口：把原始内容按 locale 本地化后返回全站视图 */
export function resolveContent(locale: Locale, raw: RawSiteContent): SiteContent {
  return {
    locale,
    eventInfo: {
      ...raw.eventInfo,
      editionName: pick(raw.eventInfo.editionName, locale),
      hostCity: pick(raw.eventInfo.hostCity, locale),
      motto: pick(raw.eventInfo.motto, locale),
      summary: pick(raw.eventInfo.summary, locale),
      body: pick(raw.eventInfo.body, locale),
      ticketNotes: pick(raw.eventInfo.ticketNotes, locale),
      spectatorNotes: pick(raw.eventInfo.spectatorNotes, locale),
      disclaimer: pick(raw.eventInfo.disclaimer, locale),
    },
    venues: raw.venues.map((v) => venueView(v, locale)),
    attractions: raw.attractions.map((a) => attractionView(a, locale)),
    hotels: raw.hotels.map((h) => hotelView(h, locale)),
    itineraries: raw.itineraries.map((i) => itineraryView(i, locale)),
    cultureGuides: raw.cultureGuides.map((c) => cultureView(c, locale)),
  };
}

/** 默认回退到内置种子 */
export function getContent(locale: Locale): SiteContent {
  return resolveContent(locale, SEED_RAW);
}

export function findVenue(locale: Locale, slug: string): VenueView | undefined {
  return getContent(locale).venues.find((v) => v.slug === slug);
}

export function findAttraction(locale: Locale, slug: string): AttractionView | undefined {
  return getContent(locale).attractions.find((a) => a.slug === slug);
}

export function findItinerary(locale: Locale, slug: string): ItineraryView | undefined {
  return getContent(locale).itineraries.find((i) => i.slug === slug);
}

export function venueTitle(locale: Locale, slug: string): string {
  return findVenue(locale, slug)?.title || slug;
}

export function attractionTitle(locale: Locale, slug: string): string {
  return findAttraction(locale, slug)?.title || slug;
}

export { venues, attractions, hotels, itineraries, cultureGuides, eventInfo };
