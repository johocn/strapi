import type { RouteRecordRaw } from "vue-router";
import { LOCALES } from "@/content/types";
import type { Locale } from "@/content/types";
import { attractions, venues } from "@/content";

import HomePage from "@/pages/HomePage.vue";
import GamesPage from "@/pages/GamesPage.vue";
import VenuesPage from "@/pages/VenuesPage.vue";
import VenueDetailPage from "@/pages/VenueDetailPage.vue";
import LivingPage from "@/pages/LivingPage.vue";
import ExplorePage from "@/pages/ExplorePage.vue";
import AttractionDetailPage from "@/pages/AttractionDetailPage.vue";
import StayPage from "@/pages/StayPage.vue";
import ItinerariesPage from "@/pages/ItinerariesPage.vue";
import PracticalPage from "@/pages/PracticalPage.vue";
import SubscribePage from "@/pages/SubscribePage.vue";
import PrivacyPage from "@/pages/PrivacyPage.vue";
import NotFoundPage from "@/pages/NotFoundPage.vue";
import GeoGatewayPage from "@/pages/GeoGatewayPage.vue";
import PreviewPage from "@/pages/PreviewPage.vue";

/** 静态页面（语言前缀之后的部分） */
const staticPages: { path: string; name: string; component: any }[] = [
  { path: "", name: "home", component: HomePage },
  { path: "games", name: "games", component: GamesPage },
  { path: "venues", name: "venues", component: VenuesPage },
  { path: "living", name: "living", component: LivingPage },
  { path: "explore", name: "explore", component: ExplorePage },
  { path: "stay", name: "stay", component: StayPage },
  { path: "itineraries", name: "itineraries", component: ItinerariesPage },
  { path: "practical", name: "practical", component: PracticalPage },
  { path: "subscribe", name: "subscribe", component: SubscribePage },
  { path: "privacy", name: "privacy", component: PrivacyPage },
];

function withLocale(locale: Locale, path: string): string {
  return path ? `/${locale}/${path}` : `/${locale}`;
}

/**
 * 生成 4 语种 × 全部页面的具体路由（构建期展开，供 vite-ssg 预渲染）
 * 场馆与景点详情页按 slug 一并展开。
 */
function buildRoutes(): RouteRecordRaw[] {
  const routes: RouteRecordRaw[] = [];

  for (const locale of LOCALES) {
    for (const page of staticPages) {
      routes.push({
        path: withLocale(locale, page.path),
        name: `${page.name}-${locale}`,
        component: page.component,
        meta: { lang: locale, page: page.name },
      });
    }

    for (const venue of venues) {
      routes.push({
        path: withLocale(locale, `venues/${venue.slug}`),
        name: `venue-${venue.slug}-${locale}`,
        component: VenueDetailPage,
        meta: { lang: locale, page: "venue", slug: venue.slug },
      });
    }

    for (const attraction of attractions) {
      routes.push({
        path: withLocale(locale, `explore/${attraction.slug}`),
        name: `attraction-${attraction.slug}-${locale}`,
        component: AttractionDetailPage,
        meta: { lang: locale, page: "attraction", slug: attraction.slug },
      });
    }
  }

  return routes;
}

export const routes: RouteRecordRaw[] = [
  // 根路径：geo 网关（nginx 已按国家码 302，这里是静态托管的兜底）
  { path: "/", name: "geo-gateway", component: GeoGatewayPage, meta: { page: "gateway", bare: true } },
  // 预览页（测试用，题写内容；生产前可移除）
  { path: "/preview", name: "preview", component: PreviewPage, meta: { page: "preview" } },
  ...buildRoutes(),
  { path: "/:pathMatch(.*)*", name: "not-found", component: NotFoundPage, meta: { page: "404" } },
];

export default routes;
