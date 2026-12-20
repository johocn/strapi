"use strict";

/** 管理端路由：需要登录用户（has-website-permission 校验登录态） */
const adminRoute = (method, path, handler) => ({
  method,
  path: `/v1/admin${path}`,
  handler,
  config: {
    policies: ["plugin::zhao-website.has-website-permission"],
  },
});

module.exports = () => ({
  type: "content-api",
  routes: [
    adminRoute("GET", "/zhao-tour/:resource", "admin-api.list"),
    adminRoute("GET", "/zhao-tour/:resource/:documentId", "admin-api.detail"),
    adminRoute("POST", "/zhao-tour/:resource", "admin-api.create"),
    adminRoute("PUT", "/zhao-tour/:resource/:documentId", "admin-api.update"),
    adminRoute("DELETE", "/zhao-tour/:resource/:documentId", "admin-api.remove"),
  ],
});
