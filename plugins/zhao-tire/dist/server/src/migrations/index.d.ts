import { Core } from '@strapi/strapi';
/**
 * 幂等迁移：
 * - Postgres 下用 ADD COLUMN IF NOT EXISTS 保证结构补丁可重复执行
 * - 其它数据库交由 Strapi 自动建表/补列
 * - 只补协议历史初始化，不修改订单真实数据
 */
declare const runIdempotentMigrations: ({ strapi }: {
    strapi: Core.Strapi;
}) => Promise<void>;
export default runIdempotentMigrations;
