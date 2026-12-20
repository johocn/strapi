import { createError, sendError } from "../../utils/errors";

const ORDER_UID = "plugin::zhao-tire.tire-order";
const STATION_UID = "plugin::zhao-tire.tire-station-message";

const overdueService = (): any => strapi.plugin("zhao-tire").service("overdue");
const agreementService = (): any => strapi.plugin("zhao-tire").service("agreement");

const readBody = (ctx: any): any => {
  const body = ctx.request?.body;
  if (!body || typeof body !== "object") return {};
  return body.data && typeof body.data === "object" ? body.data : body;
};

const requireId = (value: unknown): number => {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw createError("VALIDATION_FAILED", 400, "订单 id 不合法");
  }
  return id;
};

const findOrderById = async (rawId: unknown): Promise<any> => {
  const id = requireId(rawId);
  const order = await strapi.db.query(ORDER_UID).findOne({ where: { id } });
  if (!order) throw createError("ORDER_NOT_FOUND", 404, "订单不存在");
  return order;
};

const actor = (ctx: any) => {
  const user = ctx.state?.user || {};
  return {
    id: Number(user.id) || undefined,
    name: String(user.username || user.email || user.id || "") || undefined,
    roleCodes: (user.roles || [])
      .map((role: any) => String(role?.code || ""))
      .filter(Boolean),
  };
};

const proofIds = (body: any): number[] =>
  Array.from(
    new Set<number>(
      (Array.isArray(body?.proofIds) ? body.proofIds : [])
        .map((id: unknown) => Number(id))
        .filter((id: number) => Number.isInteger(id) && id > 0)
    )
  );

export default {
  async quote(ctx: any) {
    try {
      const order = await findOrderById(ctx.params.id);
      const service = overdueService();
      ctx.body = {
        data: service.quote(order, ctx.query?.outboundDate),
      };
    } catch (error) {
      sendError(ctx, error);
    }
  },

  async settle(ctx: any) {
    try {
      const order = await findOrderById(ctx.params.id);
      ctx.body = await overdueService().settle(
        order.orderNo,
        readBody(ctx),
        actor(ctx)
      );
    } catch (error) {
      sendError(ctx, error);
    }
  },

  async deduct(ctx: any) {
    try {
      const order = await findOrderById(ctx.params.id);
      ctx.body = await overdueService().deduct(
        order.orderNo,
        readBody(ctx),
        actor(ctx)
      );
    } catch (error) {
      sendError(ctx, error);
    }
  },

  async markOverdue(ctx: any) {
    try {
      const order = await findOrderById(ctx.params.id);
      ctx.body = await overdueService().markOverdue(order.orderNo, actor(ctx));
    } catch (error) {
      sendError(ctx, error);
    }
  },

  async notice(ctx: any) {
    try {
      const order = await findOrderById(ctx.params.id);
      const body = readBody(ctx);
      ctx.body = await overdueService().sendNotice(
        order.orderNo,
        {
          proofIds: proofIds(body),
          content: body?.content,
        },
        actor(ctx)
      );
    } catch (error) {
      sendError(ctx, error);
    }
  },

  async pendingDisposal(ctx: any) {
    try {
      const order = await findOrderById(ctx.params.id);
      ctx.body = await overdueService().toPendingDisposal(
        order.orderNo,
        readBody(ctx),
        actor(ctx)
      );
    } catch (error) {
      sendError(ctx, error);
    }
  },

  async dispose(ctx: any) {
    try {
      const order = await findOrderById(ctx.params.id);
      const body = readBody(ctx);
      ctx.body = await overdueService().dispose(
        order.orderNo,
        {
          method: body?.method,
          amount: body?.amount,
          approver: body?.approver,
          remark: body?.remark,
          proofIds: proofIds(body),
        },
        actor(ctx)
      );
    } catch (error) {
      sendError(ctx, error);
    }
  },

  async holdFunds(ctx: any) {
    try {
      ctx.body = await overdueService().findHoldFunds(ctx.query || {});
    } catch (error) {
      sendError(ctx, error);
    }
  },

  async claimHold(ctx: any) {
    try {
      ctx.body = await overdueService().claimHoldFund(
        ctx.params.id,
        readBody(ctx),
        actor(ctx)
      );
    } catch (error) {
      sendError(ctx, error);
    }
  },

  async scan(ctx: any) {
    try {
      ctx.body = await overdueService().scan();
    } catch (error) {
      sendError(ctx, error);
    }
  },

  async stationMessages(ctx: any) {
    try {
      const query = ctx.query || {};
      const page = Math.max(1, Number(query.page) || 1);
      const pageSize = Math.min(100, Math.max(1, Number(query.pageSize) || 20));
      const where: any = {};
      if (query.status) where.status = String(query.status);
      if (query.type) where.type = String(query.type);
      if (query.orderNo) where.orderNo = String(query.orderNo);
      const [data, total] = await Promise.all([
        strapi.db.query(STATION_UID).findMany({
          where,
          orderBy: { id: "DESC" },
          limit: pageSize,
          offset: (page - 1) * pageSize,
        }),
        strapi.db.query(STATION_UID).count({ where }),
      ]);
      ctx.body = {
        data,
        pagination: {
          page,
          pageSize,
          total,
          pageCount: Math.ceil(total / pageSize),
        },
      };
    } catch (error) {
      sendError(ctx, error);
    }
  },

  async readStationMessage(ctx: any) {
    try {
      const id = Number(ctx.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        throw createError("VALIDATION_FAILED", 400, "消息 id 不合法");
      }
      const updated = await strapi.db.query(STATION_UID).update({
        where: { id },
        data: { status: "read", readAt: new Date().toISOString() },
      });
      if (!updated) throw createError("ORDER_NOT_FOUND", 404, "消息不存在");
      ctx.body = updated;
    } catch (error) {
      sendError(ctx, error);
    }
  },

  async agreementHistory(ctx: any) {
    try {
      ctx.body = await agreementService().history();
    } catch (error) {
      sendError(ctx, error);
    }
  },

  async appendAgreementVersion(ctx: any) {
    try {
      const user = ctx.state?.user;
      ctx.body = await agreementService().append(
        readBody(ctx),
        String(user?.username || user?.email || "")
      );
    } catch (error) {
      sendError(ctx, error);
    }
  },
};
