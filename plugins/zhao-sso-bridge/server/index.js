"use strict";

const controllers = require("./controllers");
const services = require("./services");
const routes = require("./routes");

module.exports = {
  register() {},
  bootstrap() {},
  destroy() {},
  config: { default: {} },
  controllers,
  services,
  routes,
};
