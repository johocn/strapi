"use strict";

const contentTypes = require("./content-types");
const controllers = require("./controllers");
const services = require("./services");
const routes = require("./routes");

module.exports = {
  register() {},

  async bootstrap({ strapi }) {
    try {
      await strapi.plugin("zhao-contract").service("contract").seed();
      strapi.log.info("[zhao-contract] 默认合同样本已就绪");
    } catch (e) {
      strapi.log.warn(`[zhao-contract] 默认合同样本初始化失败（首次启动属正常）: ${e.message}`);
    }
  },

  destroy() {},

  config: {
    default: {},
  },

  contentTypes,
  controllers,
  services,
  routes,
};
