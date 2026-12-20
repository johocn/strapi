"use strict";

// 插件 content-api 路由用插件内相对前缀；Strapi 自动补 /api/<plugin-name>，
// 故前端调用形如 /api/zhao-contract/v1/admin/contracts
const V1 = "/v1";

const publicRoute = (method, path, handler) => ({
  method,
  path: `${V1}${path}`,
  handler,
  config: { auth: false },
});

const adminRoute = (method, path, handler) => ({
  method,
  path: `${V1}/admin${path}`,
  handler,
  config: {
    auth: false,
    policies: [
      "plugin::zhao-auth.is-authenticated",
      "plugin::zhao-auth.has-channel-scope",
    ],
  },
});

const userRoute = (method, path, handler) => ({
  method,
  path: `${V1}${path}`,
  handler,
  config: {
    auth: false,
    policies: [
      "plugin::zhao-auth.is-authenticated",
      "plugin::zhao-auth.has-channel-scope",
    ],
  },
});

module.exports = () => ({
  type: "content-api",
  routes: [
    // 合同样本（运营后台）
    adminRoute("GET", "/templates", "contract.listTemplates"),
    adminRoute("GET", "/templates/:documentId", "contract.getTemplate"),
    adminRoute("POST", "/templates", "contract.createTemplate"),
    adminRoute("PUT", "/templates/:documentId", "contract.updateTemplate"),
    adminRoute("DELETE", "/templates/:documentId", "contract.deleteTemplate"),

    // 合同管理（运营后台）
    adminRoute("GET", "/contracts", "contract.listContracts"),
    adminRoute("POST", "/contracts", "contract.createContract"),
    adminRoute("GET", "/contracts/:documentId", "contract.getContract"),
    adminRoute("POST", "/contracts/:documentId/void", "contract.voidContract"),

    // 合同存储档案（运营后台）
    adminRoute("GET", "/archive", "contract.archive"),
    adminRoute("GET", "/events/:code", "contract.events"),

    // 我的合同（C 端登录用户）
    userRoute("GET", "/my/contracts", "contract.myContracts"),
    userRoute("GET", "/my/contracts/:code", "contract.myContractDetail"),
    userRoute("POST", "/my/contracts/sign", "contract.selfSign"),

    // 公开：可用样本、签署链接、验真
    publicRoute("GET", "/templates/public", "contract.publicTemplates"),
    publicRoute("GET", "/sign/:token", "contract.signView"),
    publicRoute("POST", "/sign/:token", "contract.signSubmit"),
    publicRoute("GET", "/verify/:code", "contract.verify"),
  ],
});
