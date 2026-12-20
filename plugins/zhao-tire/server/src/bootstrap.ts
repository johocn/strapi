import type { Core } from "@strapi/strapi";
import runExpiryReminder from "./cron/expiry-reminder";
import runOverdueScan from "./cron/overdue-scan";
import runIdempotentMigrations from "./migrations";
import seed from "./seed";

const ADMIN_ROLES = [
  { code: "tire-admin", name: "轮胎管理员" },
  { code: "tire-warehouse", name: "仓库操作员" },
  { code: "tire-cashier", name: "门店收银员" },
];

// 后台菜单与插件页面依赖 RBAC action；仓库操作员仅保留读取 + 出入库
const ALL_ACTIONS = [
  "order.read",
  "order.accept",
  "order.reject",
  "order.update",
  "order.inbound",
  "order.outbound",
  "order.payment",
  "order.export",
  "payment.read",
  "package.manage",
  "config.manage",
  "content.manage",
  "customer.read",
  "sms.manage",
  "order.overdue",
  "order.deduction",
  "order.disposal",
  "hold.manage",
  "agreement.manage",
  "station.read",
];

const ROLE_ACTIONS: Record<string, string[]> = {
  "tire-admin": ALL_ACTIONS,
  "tire-warehouse": [
    "order.read",
    "order.inbound",
    "order.outbound",
    "order.overdue",
    "station.read",
  ],
  // 门店收银：仅查看订单 + 收款登记/确认到账，不含出入库与退款
  "tire-cashier": [
    "order.read",
    "order.payment",
    "payment.read",
    "order.overdue",
    "station.read",
  ],
};

const CONFIG_UID = "plugin::zhao-tire.tire-config";

// 运营/仓库/收银都需要上传凭证图片，权限同步时不能把上传能力冲掉
const UPLOAD_ACTIONS = [
  "plugin::upload.read",
  "plugin::upload.assets.create",
  "plugin::upload.assets.update",
];

const bootstrap = async ({ strapi }: { strapi: Core.Strapi }) => {
  const logger = strapi.log;
  const s = strapi as any;

  logger.info("[zhao-tire] bootstrap");

  // 幂等创建原生 admin 角色，并同步插件权限（否则后台菜单对自定义角色不可见）
  try {
    for (const role of ADMIN_ROLES) {
      let existing = await s.db
        .query("admin::role")
        .findOne({ where: { code: role.code } });

      if (!existing) {
        existing = await s.admin.services.role.create(role);
        logger.info(`[zhao-tire] admin role created: ${role.code}`);
      }

      const actions = ROLE_ACTIONS[role.code] || [];
      // 保留该角色已有的非本插件权限（如上传、后台基础权限），避免同步时被整体覆盖
      const current = await s.db
        .query("admin::role")
        .findOne({ where: { code: role.code }, populate: ["permissions"] });
      const preserved = (current?.permissions || [])
        .filter((permission: any) => {
          const action = String(permission?.action || "");
          return (
            action &&
            !action.startsWith("plugin::zhao-tire.") &&
            !UPLOAD_ACTIONS.includes(action)
          );
        })
        .map((permission: any) => ({
          action: permission.action,
          subject: permission.subject ?? null,
          properties: permission.properties ?? {},
          conditions: permission.conditions ?? [],
        }));

      await s.admin.services.role.assignPermissions(existing.id, [
        ...preserved,
        ...UPLOAD_ACTIONS.map((action) => ({ action })),
        ...actions.map((uid) => ({ action: `plugin::zhao-tire.${uid}` })),
      ]);
      logger.info(
        `[zhao-tire] role permissions synced: ${role.code} (${actions.length})`
      );
    }
  } catch (err) {
    logger.error(`[zhao-tire] admin role init failed: ${err}`);
  }

  // 幂等创建 tire-config 默认记录
  try {
    const existing = await s.documents(CONFIG_UID).findFirst();
    if (!existing) {
      await s.documents(CONFIG_UID).create({ data: {} });
      logger.info("[zhao-tire] tire-config default record created");
    }
  } catch (err) {
    logger.error(`[zhao-tire] tire-config init failed: ${err}`);
  }

  // 幂等唯一索引：流水幂等键 / 流水号 / 邀请去重键 / 奖励券号
  // Strapi 自动建表不保证生成 unique 索引，这里显式补一次，保证并发幂等
  try {
    const indexes = [
      "CREATE UNIQUE INDEX IF NOT EXISTS zhao_tire_payments_idem_uk ON zhao_tire_payments (idempotency_key)",
      "CREATE UNIQUE INDEX IF NOT EXISTS zhao_tire_payments_no_uk ON zhao_tire_payments (payment_no)",
      "CREATE UNIQUE INDEX IF NOT EXISTS zhao_tire_share_dedupe_uk ON zhao_tire_share_records (dedupe_key)",
      "CREATE UNIQUE INDEX IF NOT EXISTS zhao_tire_reward_no_uk ON zhao_tire_referral_rewards (reward_no)",
    ];
    for (const sql of indexes) {
      await s.db.connection.raw(sql);
    }
    logger.info("[zhao-tire] unique indexes ensured");
  } catch (err) {
    logger.error(`[zhao-tire] unique index init failed: ${err}`);
  }

  // 幂等迁移：补列 / 索引 / 协议历史补录（不触碰订单真实数据）
  try {
    await runIdempotentMigrations({ strapi });
    logger.info("[zhao-tire] idempotent migrations finished");
  } catch (err) {
    logger.error(`[zhao-tire] idempotent migrations failed: ${err}`);
  }

  // 每日 09:00（Asia/Shanghai）扫描 7/3 天后到期的在存订单并生成提醒
  try {
    s.cron.add({
      "tire-expiry-reminder": {
        task: runExpiryReminder,
        options: { rule: "0 9 * * *", tz: "Asia/Shanghai" },
      },
      "tire-overdue-scan": {
        task: runOverdueScan,
        options: { rule: "30 9 * * *", tz: "Asia/Shanghai" },
      },
    });
    logger.info(
      "[zhao-tire] cron registered: tire-expiry-reminder, tire-overdue-scan"
    );
  } catch (err) {
    logger.error(`[zhao-tire] cron register failed: ${err}`);
  }

  // 幂等写入套餐 / 增值项 / FAQ / 评价 / 站点配置默认值
  await seed({ strapi });
};

export default bootstrap;
