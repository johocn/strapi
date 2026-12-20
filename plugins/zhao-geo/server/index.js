"use strict";

const contentTypes = require("./content-types");
const controllers = require("./controllers");
const services = require("./services");
const routes = require("./routes");

module.exports = {
  register() {},

  async bootstrap({ strapi }) {
    try {
      await strapi.plugin("zhao-geo").service("geo").seed();
      strapi.log.info("[zhao-geo] 国家映射与档案种子数据已就绪");
    } catch (e) {
      strapi.log.warn(`[zhao-geo] 种子数据写入失败（首次启动属正常）: ${e.message}`);
    }
  },

  destroy() {},

  config: {
    defaultLocale: "en",
    supportedLocales: ["en", "ja", "ko", "ru"],
  },

  contentTypes,
  controllers,
  services,
  routes,
};
