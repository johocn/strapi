// 「我的合同」指定用户访问模式单测：用 mock strapi 驱动真实 service 工厂。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const require = createRequire(import.meta.url)
const createService = require(resolve(here, '../server/services/contract.js'))

function makeStrapi({ featureFlags = {}, site = 'site-doc-1', user = { id: 42 } } = {}) {
  const rows = []
  const contractQuery = {
    findMany: async () => rows,
    count: async () => rows.length,
    findOne: async () => null,
    create: async ({ data }) => ({ id: 1, ...data }),
    update: async () => ({}),
  }
  return {
    featureFlags,
    user,
    strapi: {
      log: { warn() {} },
      db: { query: uid => (String(uid).includes('.contract') ? contractQuery : { create: async () => ({}) }) },
      plugin(name) {
        assert.equal(name, 'zhao-common')
        return {
          service(svc) {
            assert.equal(svc, 'site-config')
            return { getConfig: async () => ({ featureFlags }) }
          },
        }
      },
    },
  }
}

test('默认/缺失开关按 all 放行，任意用户可列出我的合同', async () => {
  const { strapi, user } = makeStrapi()
  const svc = createService({ strapi })
  const res = await svc.myContracts({}, { siteDocumentId: 'site-doc-1', siteId: 1, user })
  assert.equal(res.list.length, 0)
})

test('specified 模式：授权用户在名单内可访问', async () => {
  const { strapi, user } = makeStrapi({ featureFlags: { contractAccessMode: 'specified', contractAllowedUserIds: [42, 7] } })
  const svc = createService({ strapi })
  const res = await svc.myContracts({}, { siteDocumentId: 'site-doc-1', siteId: 1, user })
  assert.equal(res.list.length, 0)
})

test('specified 模式：未授权用户被拦截 CONTRACT_ACCESS_DENIED', async () => {
  const { strapi, user } = makeStrapi({ featureFlags: { contractAccessMode: 'specified', contractAllowedUserIds: [7, 8] } })
  const svc = createService({ strapi })
  await assert.rejects(
    () => svc.myContracts({}, { siteDocumentId: 'site-doc-1', siteId: 1, user }),
    /CONTRACT_ACCESS_DENIED/,
  )
})

test('specified 模式：合同详情同样拦截未授权用户', async () => {
  const { strapi, user } = makeStrapi({ featureFlags: { contractAccessMode: 'specified', contractAllowedUserIds: [7] } })
  const svc = createService({ strapi })
  await assert.rejects(
    () => svc.myContractDetail('CS-1', { siteDocumentId: 'site-doc-1', siteId: 1, user }),
    /CONTRACT_ACCESS_DENIED/,
  )
})

test('读取站点配置失败时按 all 放行（避免全站不可用）', async () => {
  const { strapi, user } = makeStrapi()
  strapi.plugin = () => ({ service: () => ({ getConfig: async () => { throw new Error('db down') } }) })
  const svc = createService({ strapi })
  const res = await svc.myContracts({}, { siteDocumentId: 'site-doc-1', siteId: 1, user })
  assert.equal(res.list.length, 0)
})
