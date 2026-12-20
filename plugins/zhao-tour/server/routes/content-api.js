"use strict";

/** 公开路由：与 zhao-website 一致，auth:false + 渠道范围策略（非阻断） */
const publicRoute = (method, path, handler) => ({
  method,
  path: `/v1${path}`,
  handler,
  config: {
    auth: false,
    policies: ["plugin::zhao-auth.has-channel-scope"],
  },
});

module.exports = () => ({
  type: "content-api",
  routes: [
    publicRoute("GET", "/zhao-tour/event-info", "content-api.eventInfo"),
    publicRoute("GET", "/zhao-tour/site-profile", "content-api.siteProfile"),
    publicRoute("GET", "/zhao-tour/venues", "content-api.venues"),
    publicRoute("GET", "/zhao-tour/venues/:slug", "content-api.venueDetail"),
    publicRoute("GET", "/zhao-tour/culture-guides", "content-api.cultureGuides"),
    publicRoute("GET", "/zhao-tour/culture-guides/:slug", "content-api.cultureGuideDetail"),
    publicRoute("GET", "/zhao-tour/attractions", "content-api.attractions"),
    publicRoute("GET", "/zhao-tour/attractions/:slug", "content-api.attractionDetail"),
    publicRoute("GET", "/zhao-tour/hotels", "content-api.hotels"),
    publicRoute("GET", "/zhao-tour/itineraries", "content-api.itineraries"),
    publicRoute("GET", "/zhao-tour/bundle", "content-api.bundle"),
  ],
});
