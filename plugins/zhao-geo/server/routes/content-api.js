"use strict";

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
    publicRoute("GET", "/zhao-geo/locale-map", "content-api.localeMap"),
    publicRoute("GET", "/zhao-geo/country-profile/:code", "content-api.countryProfile"),
    publicRoute("GET", "/zhao-geo/resolve", "content-api.resolve"),
  ],
});
