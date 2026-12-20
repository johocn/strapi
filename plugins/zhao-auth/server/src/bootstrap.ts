import type { Core } from "@strapi/strapi";
import bcrypt from "bcryptjs";

/** 历史内置默认口令，仅用于启动自检告警，禁止再作为任何账号的初始化口令。 */
const LEGACY_DEFAULT_PASSWORD = "Admin@12345";

/**
 * 启动自检：扫描 up_users，若仍存在可用历史默认口令登录的账号，打 error 级日志。
 */
async function detectLegacyDefaultPassword(strapi: Core.Strapi) {
  try {
    const knex = (strapi.db as any).connection;
    const users = await knex("up_users")
      .select("id", "username", "email", "password")
      .whereNotNull("password");

    const hits: string[] = [];
    for (const u of users) {
      if (!u.password) continue;
      try {
        if (bcrypt.compareSync(LEGACY_DEFAULT_PASSWORD, u.password)) {
          hits.push(`id=${u.id} username=${u.username} email=${u.email}`);
        }
      } catch {
        // 非 bcrypt 哈希无法比较，忽略
      }
    }

    if (hits.length) {
      strapi.log.error(
        `zhao-auth: [安全告警] 检测到 ${hits.length} 个账号仍在使用历史默认口令 ${LEGACY_DEFAULT_PASSWORD}，请立即修改: ${hits.join("; ")}`
      );
    }
  } catch (error: any) {
    strapi.log.warn(
      `zhao-auth: 默认口令自检失败: ${error?.message || String(error)}`
    );
  }
}

/**
 * 确保系统中存在至少一个 admin 角色用户。
 * 若已有任意用户的 zhao_roles 包含 "admin"，则跳过；否则创建。
 * 凭证仅从环境变量读取，未配置 INIT_ADMIN_PASSWORD 时跳过创建（不再回退到内置默认口令）。
 */
async function ensureAdminUser(strapi: Core.Strapi) {
  try {
    // 用 knex 查询，避免 Strapi Document Service 对 jsonb 的封装差异
    const knex = (strapi.db as any).connection;
    const existing = await knex("up_users")
      .whereRaw("zhao_roles @> ?::jsonb", [JSON.stringify(["admin"])])
      .select("id", "username", "email")
      .first();

    if (existing) {
      strapi.log.info(
        `zhao-auth: 已存在 admin 用户（id=${existing.id}, username=${existing.username}），跳过初始化`
      );
      return;
    }

    const username = process.env.INIT_ADMIN_USERNAME || "admin";
    const email = process.env.INIT_ADMIN_EMAIL || "admin@example.com";
    const password = process.env.INIT_ADMIN_PASSWORD;

    // 选择「跳过创建」而非「随机一次性口令」：一次性口令必然要明文出现在日志或
    // 进程环境中，泄露面更大，且重启后运维无法稳定复现；跳过创建把初始化权交回运维。
    if (!password) {
      strapi.log.warn(
        "zhao-auth: 未配置 INIT_ADMIN_PASSWORD，已跳过 admin 用户自动初始化（不再使用内置默认口令）。如需创建，请配置强口令后重启。"
      );
      return;
    }

    if (password.length < 16) {
      strapi.log.warn(
        "zhao-auth: INIT_ADMIN_PASSWORD 长度不足 16 位，已跳过 admin 用户自动初始化。请配置至少 16 位的强口令后重启。"
      );
      return;
    }

    // 检查用户名/邮箱是否被占用
    const dup = await knex("up_users")
      .where("username", username)
      .orWhere("email", email)
      .select("id", "username", "email")
      .first();

    if (dup) {
      strapi.log.warn(
        `zhao-auth: 用户名或邮箱已被占用（id=${dup.id}, username=${dup.username}），但该用户非 admin 角色。跳过 admin 初始化，请手动处理。`
      );
      return;
    }

    const hash = await bcrypt.hash(password, 10);
    const documentId = (typeof crypto !== "undefined" && (crypto as any).randomUUID)
      ? (crypto as any).randomUUID()
      : require("crypto").randomUUID();
    const now = new Date();

    await knex("up_users").insert({
      document_id: documentId,
      username,
      email,
      password: hash,
      provider: "local",
      confirmed: true,
      blocked: false,
      zhao_roles: JSON.stringify(["admin"]),
      created_at: now,
      updated_at: now,
      published_at: now,
    });

    strapi.log.info(
      `zhao-auth: ✅ 已创建第一个 admin 用户（username=${username}, email=${email}），口令来自 INIT_ADMIN_PASSWORD。`
    );
  } catch (error: any) {
    strapi.log.warn(
      `zhao-auth: admin 用户初始化失败: ${error?.message || String(error)}`
    );
  }
}

/**
 * zhao-auth 引导函数
 * 启动时自动初始化默认角色（如果不存在）
 */
const bootstrap = async ({ strapi }: { strapi: Core.Strapi }) => {
  strapi.log.info("zhao-auth: 插件已启动");

  // 延时初始化默认角色，等待内容类型注册完成
  setTimeout(async () => {
    try {
      const results = await strapi
        .plugin("zhao-auth")
        .service("permission")
        .initDefaultRoles();

      if (results && results.length) {
        strapi.log.info(
          `zhao-auth: 角色初始化完成 [${results.join(", ")}]`
        );
      }

      // 角色初始化完成后，确保存在 admin 用户
      await ensureAdminUser(strapi);

      // 启动自检：仍存在历史默认口令账号则打 error 日志
      await detectLegacyDefaultPassword(strapi);
    } catch (error: any) {
      strapi.log.warn(
        `zhao-auth: 角色初始化失败（可能是 content-type 尚未就绪，可通过 POST /api/zhao-auth/v1/admin/permissions/init 手动触发）: ${
          error?.message || String(error)
        }`
      );
    }
  }, 3000);
};

export default bootstrap;
