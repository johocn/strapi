type Method = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";

const apiRoute = (method: Method, path: string, handler: string, permission: string) => ({
  method,
  path: `/v1${path}`,
  handler,
  config: {
    auth: false,
    policies: [
      "plugin::zhao-auth.is-authenticated",
      { name: "plugin::zhao-auth.has-permission", config: { action: permission } },
    ],
  },
});

export default () => ({
  type: "content-api" as const,
  routes: [
    apiRoute("POST", "/upload", "api-controller.upload", "oss.upload"),
    apiRoute("GET", "/media/list", "api-controller.mediaList", "oss.read"),
    apiRoute("GET", "/media/folders", "api-controller.getFolders", "oss.read"),
    apiRoute("POST", "/media/folders", "api-controller.createFolder", "oss.upload"),
    apiRoute("GET", "/sync/status/:fileId", "api-controller.getSyncStatus", "oss.read"),
    apiRoute("GET", "/media/:fileId/references", "api-controller.getReferences", "oss.read"),
    apiRoute("DELETE", "/media/:fileId", "api-controller.deleteMedia", "oss.delete"),
    apiRoute("POST", "/media/:fileId/rename", "api-controller.renameMedia", "oss.upload"),
    apiRoute("POST", "/media/:fileId/move", "api-controller.moveMedia", "oss.upload"),
    // 媒体鉴权播放：签发需登录；流式交付由签名+过期时间校验（<video> 无法带 Authorization 头）
    {
      method: "POST",
      path: "/v1/media/stream-token",
      handler: "api-controller.issueStreamToken",
      config: {
        auth: false,
        policies: ["plugin::zhao-auth.is-authenticated"],
      },
    },
    {
      method: "GET",
      path: "/v1/media/stream",
      handler: "api-controller.streamMedia",
      config: { auth: false, policies: [] },
    },
    // 分享图公开读：路径即 share/ 前缀下的相对路径，微信抓图要求绝对 https、匿名可访问且长期有效
    {
      method: "GET",
      path: "/v1/share/:key(.*)",
      handler: "api-controller.shareMedia",
      config: { auth: false, policies: [] },
    },
    // 说明：Strapi 路由 method 仅支持 GET/POST/PUT/PATCH/DELETE/ALL，
    // HEAD 请求由 Koa 自动匹配到 GET 路由（返回 200 无 body），无需单独注册
  ],
});
