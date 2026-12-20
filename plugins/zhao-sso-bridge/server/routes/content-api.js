"use strict";

module.exports = () => ({
  type: "content-api",
  routes: [
    {
      method: "GET",
      path: "/v1/health",
      handler: "bridge.health",
      config: { auth: false },
    },
    {
      method: "POST",
      path: "/v1/exchange",
      handler: "bridge.exchange",
      config: { auth: false },
    },
  ],
});
