"use strict";

const contentTypes = require("./content-types");
const controllers = require("./controllers");
const services = require("./services");
const routes = require("./routes");

module.exports = {
  register() {},

  async bootstrap({ strapi }) {
    strapi.log.info("[zhao-tour] 赛事旅游内容插件已加载");
  },

  destroy() {},

  config: {
    defaultLimit: 100,
  },

  contentTypes,
  controllers,
  services,
  routes,
};
