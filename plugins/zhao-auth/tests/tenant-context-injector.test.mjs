// JWT 租户上下文注入策略行为测试（node:test + --experimental-strip-types）
// 运行：node --experimental-strip-types --test tests/tenant-context-injector.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

// 插件 package.json 声明 "type": "commonjs"，Node 无法直接 --experimental-strip-types 加载 .ts。
// 做最小类型剥离后用 data: URL 以 ESM 载入，仍能对策略逻辑做真实行为测试（无需临时文件）。
const here = dirname(fileURLToPath(import.meta.url))
const src = readFileSync(resolve(here, '../server/src/policies/tenant-context-injector.ts'), 'utf8')
const js = src
  .replace(/export default tenantContextInjector;?/, '')
  .replace(/\(user as any\)/g, 'user')
  .replace(/: \{ strapi: any \}/g, '')
  .replace(/: any/g, '')
  .concat('\nexport { tenantContextInjector as default };\n')
const { default: tenantContextInjector } = await import(
  'data:text/javascript;base64,' + Buffer.from(js).toString('base64')
)

function mockStrapi(resolver) {
  const calls = []
  return {
    calls,
    db: {
      query: () => ({
        findOne: async where => {
          calls.push(where.where)
          return resolver ? resolver(where.where) : null
        }
      })
    },
    log: { warn: () => {} }
  }
}

test('切换租户时同步覆盖数字 siteId 与 siteDocumentId', async () => {
  const strapi = mockStrapi(w => (w.documentId === 'doc-7' ? { id: 7, documentId: 'doc-7' } : null))
  const ctx = { state: { siteId: 3, siteDocumentId: 'doc-3', user: { currentTenantId: 'doc-7' } } }

  assert.equal(await tenantContextInjector(ctx, {}, { strapi }), true)
  assert.equal(ctx.state.siteDocumentId, 'doc-7')
  assert.equal(ctx.state.siteId, 7)
})

test('数字型 currentTenantId 回退按 id 查询', async () => {
  const strapi = mockStrapi(w => (w.id === 9 ? { id: 9, documentId: 'doc-9' } : null))
  const ctx = { state: { user: { currentTenantId: 9 } } }

  await tenantContextInjector(ctx, {}, { strapi })

  assert.equal(ctx.state.siteId, 9)
  assert.equal(ctx.state.siteDocumentId, 'doc-9')
  assert.ok(strapi.calls.some(w => w.id === 9))
})

test('查不到站点时保持中间件结果，不清空数字 siteId', async () => {
  const strapi = mockStrapi(() => null)
  const ctx = { state: { siteId: 3, siteDocumentId: 'doc-3', user: { currentTenantId: 'doc-gone' } } }

  await tenantContextInjector(ctx, {}, { strapi })

  assert.equal(ctx.state.siteDocumentId, 'doc-gone')
  assert.equal(ctx.state.siteId, 3)
})

test('无 currentTenantId 时不改动站点上下文', async () => {
  const strapi = mockStrapi(() => ({ id: 7, documentId: 'doc-7' }))
  const ctx = { state: { siteId: 3, siteDocumentId: 'doc-3' } }

  await tenantContextInjector(ctx, {}, { strapi })

  assert.equal(ctx.state.siteId, 3)
  assert.equal(ctx.state.siteDocumentId, 'doc-3')
  assert.equal(strapi.calls.length, 0)
})
