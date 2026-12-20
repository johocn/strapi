"use strict";

const crypto = require("crypto");
const jwt = require("jsonwebtoken");

const UP_USERS = "up_users";

module.exports = ({ strapi }) => {
  const db = () => strapi.db.connection;

  /**
   * h.joho.cn 与 shao 是两套独立 Strapi：各自 Postgres、各自 JWT 密钥。
   * 桥接插件不能复用 shao 的 zhao-sso 密钥（默认开发密钥）去验 joho 的 token，
   * 否则恒验签失败。这里用插件专属配置 ssoJwtSecret（由 config/plugins.* 注入，
   * 取自 SSO_BRIDGE_JWT_SECRET，即 joho 的 SSO_JWT_SECRET）。
   * 兜底顺序保证「同机同密钥」部署也能工作；全部未配置时返回 null，由调用方拒绝兑换。
   * 不在代码里保留任何默认密钥，凭据只走环境变量。
   */
  function getSsoSecret() {
    let cfg = null;
    try {
      cfg = strapi.config.get("plugin::zhao-sso-bridge");
    } catch {}
    const fromPlugin = cfg?.ssoJwtSecret || cfg?.jwt?.secret;
    if (fromPlugin) return fromPlugin;
    const fromEnv = process.env.SSO_BRIDGE_JWT_SECRET || process.env.SSO_JWT_SECRET;
    if (fromEnv) return fromEnv;
    try {
      return strapi.plugin("zhao-sso").service("sso-jwt").getSecret() || null;
    } catch {}
    return null;
  }

  /**
   * 用 SSO payload.sub(uuid) 作为跨机稳定标识，在本站幂等建立/复用 up_users。
   * 不复用 joho 侧的数字 ssoId：两套库 id 不互通，强行对齐会串到别人的账号。
   * 注意：shao 生产 up_users 没有 nickname/sso_id/invite_code/avatar 列（与开发库不同），
   * 这里只写两端都存在的列，避免 insert 报 column does not exist。
   */
  async function findOrCreateUser(sub, hint, roles) {
    const conn = db();
    const username = "sso_" + sub.replace(/[^a-zA-Z0-9]/g, "").slice(0, 20);
    const email = `${username}@sso.local`;

    let user = await conn(UP_USERS).where({ username }).first();
    if (!user) user = await conn(UP_USERS).where({ email }).first();
    if (user) return user;

    try {
      await conn(UP_USERS).insert({
        document_id: crypto.randomBytes(12).toString("hex"),
        username,
        email,
        provider: "local",
        password: null,
        confirmed: true,
        blocked: false,
        zhao_roles: JSON.stringify(Array.isArray(roles) ? roles : []),
        created_at: new Date(),
        updated_at: new Date(),
        published_at: new Date(),
      });
    } catch (e) {
      strapi.log.warn(`[zhao-sso-bridge] 首次插入未成功，重查用户: ${e.message}`);
    }
    user = await conn(UP_USERS).where({ username }).first();
    if (!user) throw new Error("USER_CREATE_FAILED");
    strapi.log.info(`[zhao-sso-bridge] 新建本地用户 ${username} id=${user.id} hint=${String(hint || "")}`);
    return user;
  }

  /**
   * 校验 h.joho.cn 签发的 SSO access token，再签发本站本地 JWT，
   * 使后续业务接口在 shao 本机闭环（不再 401 → 不再循环跳 SSO）。
   */
  async function exchange(token) {
    const secret = getSsoSecret();
    if (!secret) {
      strapi.log.warn("[zhao-sso-bridge] 未配置 SSO_BRIDGE_JWT_SECRET / SSO_JWT_SECRET，拒绝兑换");
      throw new Error("SSO_SECRET_NOT_CONFIGURED");
    }
    let payload;
    try {
      payload = jwt.verify(token, secret, { algorithms: ["HS256"] });
    } catch (e) {
      throw new Error(`SSO_TOKEN_VERIFY_FAILED: ${e.message}`);
    }
    if (!payload || !payload.sub) throw new Error("SSO_PAYLOAD_INVALID");
    if (payload.type && payload.type !== "access") throw new Error("SSO_TOKEN_NOT_ACCESS");

    const sub = String(payload.sub);
    const roles = Array.isArray(payload.roles) ? payload.roles : [];
    const user = await findOrCreateUser(sub, payload.username || payload.nickname || payload.name, roles);

    const jwtService = strapi.plugin("zhao-auth").service("jwt");
    const localToken = await jwtService.sign({
      id: user.id,
      username: user.username,
      ssoSub: sub,
      roles,
    });

    strapi.log.info(`[zhao-sso-bridge] 兑换成功 ssoSub=${sub} userId=${user.id}`);
    return { token: localToken, userId: user.id, username: user.username };
  }

  return { exchange, findOrCreateUser, getSsoSecret };
};
