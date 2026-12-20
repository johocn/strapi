/**
 * tenant-context-resolver 中间件单元测试
 * 覆盖：documentId 命中 / 数字 id 兼容 / 非法 siteId 标记拒绝 / 无 siteId 放行
 */
import tenantContextResolver from "../../server/src/middlewares/tenant-context-resolver";

function createMock(findOne: jest.Mock) {
  return {
    db: { query: jest.fn().mockReturnValue({ findOne }) },
    log: { warn: jest.fn(), error: jest.fn() },
  };
}

function createCtx(opts: { header?: string; query?: string; upstreamSiteId?: number } = {}) {
  const state: Record<string, unknown> = {};
  if (opts.upstreamSiteId !== undefined) state.siteId = opts.upstreamSiteId;
  return {
    state,
    query: opts.query !== undefined ? { siteId: opts.query } : {},
    request: { headers: opts.header !== undefined ? { "x-site-id": opts.header } : {} },
  };
}

const run = (strapi: any, ctx: any) => {
  const middleware = tenantContextResolver({}, { strapi } as any) as (c: any, n: any) => Promise<void>;
  return middleware(ctx, jest.fn().mockResolvedValue(undefined));
};

describe("tenant-context-resolver middleware", () => {
  it("1. documentId 命中 → 设置数字 siteId 与 siteDocumentId", async () => {
    const findOne = jest.fn().mockResolvedValue({ id: 7, documentId: "doc-7" });
    const strapi = createMock(findOne);
    const ctx = createCtx({ header: "doc-7" });

    await run(strapi, ctx);

    expect(ctx.state.siteId).toBe(7);
    expect(ctx.state.siteDocumentId).toBe("doc-7");
    expect(findOne).toHaveBeenCalledTimes(1);
  });

  it("2. 纯数字 siteId → 回退按数字 id 查询", async () => {
    const findOne = jest.fn()
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ id: 9, documentId: "doc-9" });
    const strapi = createMock(findOne);
    const ctx = createCtx({ query: "9" });

    await run(strapi, ctx);

    expect(findOne).toHaveBeenCalledTimes(2);
    expect(findOne).toHaveBeenLastCalledWith({ where: { id: 9 } });
    expect(ctx.state.siteId).toBe(9);
  });

  it("3. 非法 siteId → 标记 siteIdRejected，不回落域名解析", async () => {
    const findOne = jest.fn().mockResolvedValue(null);
    const strapi = createMock(findOne);
    const ctx = createCtx({ header: "not-exist" });

    await run(strapi, ctx);

    expect(ctx.state.siteIdRejected).toBe(true);
    expect(ctx.state.siteId).toBeUndefined();
    expect(strapi.log.warn).toHaveBeenCalled();
  });

  it("4. 无 siteId → 不设置任何状态，交给 site-resolver", async () => {
    const findOne = jest.fn();
    const strapi = createMock(findOne);
    const ctx = createCtx();

    await run(strapi, ctx);

    expect(findOne).not.toHaveBeenCalled();
    expect(ctx.state.siteId).toBeUndefined();
  });

  it("5. 上游已设置 siteId → 不覆盖", async () => {
    const findOne = jest.fn();
    const strapi = createMock(findOne);
    const ctx = createCtx({ header: "doc-7", upstreamSiteId: 42 });

    await run(strapi, ctx);

    expect(findOne).not.toHaveBeenCalled();
    expect(ctx.state.siteId).toBe(42);
  });
});
