/**
 * 站点主视觉。
 * 当前为本地矢量占位图（离线可用）；正式素材在 Strapi 上传后走 zhao-oss → 阿里云 OSS/CDN，
 * 只需把这里的路径替换为 OSS 地址即可，页面无需改动。
 */
export const MEDIA = {
  heroHome: "/img/hero-home.svg",
  heroGames: "/img/hero-games.svg",
  heroVenues: "/img/hero-venues.svg",
  heroLiving: "/img/hero-living.svg",
  heroExplore: "/img/hero-explore.svg",
  heroStay: "/img/hero-stay.svg",
  heroItineraries: "/img/hero-itineraries.svg",
  heroPractical: "/img/hero-practical.svg",
  heroSubscribe: "/img/hero-subscribe.svg",
} as const;
