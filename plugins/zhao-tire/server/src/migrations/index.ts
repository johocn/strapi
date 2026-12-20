import type { Core } from "@strapi/strapi";

const CONFIG_UID = "plugin::zhao-tire.tire-config";

const ORDER_COLUMNS = [
  "ADD COLUMN IF NOT EXISTS agreement_version_order varchar(20)",
  "ADD COLUMN IF NOT EXISTS agreement_version_inbound varchar(20)",
  "ADD COLUMN IF NOT EXISTS free_days integer DEFAULT 180",
  "ADD COLUMN IF NOT EXISTS free_until date",
  "ADD COLUMN IF NOT EXISTS tire_sets integer DEFAULT 1",
  "ADD COLUMN IF NOT EXISTS overdue_days integer DEFAULT 0",
  "ADD COLUMN IF NOT EXISTS overdue_fee integer DEFAULT 0",
  "ADD COLUMN IF NOT EXISTS overdue_fee_payable integer DEFAULT 0",
  "ADD COLUMN IF NOT EXISTS overdue_fee_waived integer DEFAULT 0",
  "ADD COLUMN IF NOT EXISTS overdue_fee_paid integer DEFAULT 0",
  "ADD COLUMN IF NOT EXISTS overdue_settled_at timestamptz",
  "ADD COLUMN IF NOT EXISTS overdue_quote jsonb",
  "ADD COLUMN IF NOT EXISTS overdue_deductions jsonb",
  "ADD COLUMN IF NOT EXISTS overdue_at timestamptz",
  "ADD COLUMN IF NOT EXISTS notice_at timestamptz",
  "ADD COLUMN IF NOT EXISTS notice_deadline date",
  "ADD COLUMN IF NOT EXISTS notice_content text",
  "ADD COLUMN IF NOT EXISTS pending_disposal_at timestamptz",
  "ADD COLUMN IF NOT EXISTS disposed_at timestamptz",
  "ADD COLUMN IF NOT EXISTS disposal jsonb",
  "ADD COLUMN IF NOT EXISTS settlement jsonb",
];

const CONFIG_COLUMNS = [
  "ADD COLUMN IF NOT EXISTS agreement_version varchar(20)",
  "ADD COLUMN IF NOT EXISTS agreement_history jsonb",
  "ADD COLUMN IF NOT EXISTS sms_reminder_enabled boolean DEFAULT false",
  "ADD COLUMN IF NOT EXISTS overdue_auto_start_date date",
];

const PACKAGE_COLUMNS = ["ADD COLUMN IF NOT EXISTS free_days integer"];

const PAYMENT_COLUMNS = [
  "ADD COLUMN IF NOT EXISTS category varchar(20) DEFAULT 'package'",
];

const INDEXES = [
  "CREATE INDEX IF NOT EXISTS zhao_tire_station_messages_status_idx ON zhao_tire_station_messages (status)",
  "CREATE INDEX IF NOT EXISTS zhao_tire_hold_funds_status_idx ON zhao_tire_hold_funds (status)",
  "CREATE INDEX IF NOT EXISTS zhao_tire_orders_overdue_idx ON zhao_tire_orders (status, free_until)",
];

/**
 * 幂等迁移：
 * - Postgres 下用 ADD COLUMN IF NOT EXISTS 保证结构补丁可重复执行
 * - 其它数据库交由 Strapi 自动建表/补列
 * - 只补协议历史初始化，不修改订单真实数据
 */
const runIdempotentMigrations = async ({ strapi }: { strapi: Core.Strapi }) => {
  const s = strapi as any;
  const client = String(
    s.db?.connection?.client?.config?.client ||
      s.db?.connection?.config?.client ||
      ""
  );

  if (client.includes("postgres")) {
    const groups: Array<[string, string[]]> = [
      ["zhao_tire_orders", ORDER_COLUMNS],
      ["zhao_tire_config", CONFIG_COLUMNS],
      ["zhao_tire_packages", PACKAGE_COLUMNS],
      ["zhao_tire_payments", PAYMENT_COLUMNS],
    ];
    for (const [table, columns] of groups) {
      for (const suffix of columns) {
        try {
          await s.db.connection.raw(`ALTER TABLE ${table} ${suffix}`);
        } catch (error) {
          strapi.log.warn(`[zhao-tire] migration ${table} ${suffix} failed: ${error}`);
        }
      }
    }
    for (const sql of INDEXES) {
      try {
        await s.db.connection.raw(sql);
      } catch (error) {
        strapi.log.warn(`[zhao-tire] migration index failed: ${error}`);
      }
    }
  }

  // 协议历史补录（只增不改）
  try {
    const config = await s.documents(CONFIG_UID).findFirst();
    if (config) {
      const agreementService: any = strapi
        .plugin("zhao-tire")
        .service("agreement");
      await agreementService.syncCurrent();
    }
  } catch (error) {
    strapi.log.warn(`[zhao-tire] agreement history sync skipped: ${error}`);
  }
};

export default runIdempotentMigrations;
