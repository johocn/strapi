// 合同核心纯逻辑单测（移植自 contract-sign 的渲染/哈希/编号规则）
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import core from '../server/utils/contract-core.js'

const here = dirname(fileURLToPath(import.meta.url))
const read = p => readFileSync(resolve(here, p), 'utf8')

const BASE = {
  title: '2026 年度服务合作协议',
  partyBType: 'person',
  partyBName: '张三',
  partyBIdNo: '',
  startDate: '2026-01-01',
  endDate: '2026-12-31',
  feePlan: 'standard',
}

test('默认模板保留 contract-sign 的全部 11 个占位符', () => {
  const keys = ['partyA', 'partyB', 'partyBType', 'partyBIdLine', 'partyBIdText', 'title', 'start', 'end', 'feeLabel', 'feeDesc', 'feeAmount']
  for (const k of keys) assert.ok(core.DEFAULT_TEMPLATE_BODY.includes(`{{${k}}}`), `缺少占位符 ${k}`)
})

test('renderTemplate 替换占位符且不残留未替换项', () => {
  const values = core.buildTemplateValues(BASE, { feePlans: core.DEFAULT_FEE_PLANS, partyAName: '甲公司' })
  assert.equal(values.partyA, '甲公司')
  assert.equal(values.partyBType, '个人')
  assert.equal(values.partyBIdText, '乙方未提供证件信息。')
  const text = core.renderTemplate(core.DEFAULT_TEMPLATE_BODY, values)
  assert.ok(text.includes('甲方（服务提供方）：甲公司'))
  assert.ok(text.includes('乙方（客户，个人）：张三'))
  assert.ok(text.includes('《2026 年度服务合作协议》'))
  assert.ok(!/\{\{/.test(text), '存在未替换占位符')
})

test('公司类型与证件号渲染', () => {
  const values = core.buildTemplateValues({ ...BASE, partyBType: 'company', partyBIdNo: '91310000XXXX' })
  assert.equal(values.partyBType, '公司')
  assert.ok(values.partyBIdLine.includes('91310000XXXX'))
  assert.ok(values.partyBIdText.includes('91310000XXXX'))
})

test('费用档位：对象/数组/空值兼容，未知档位回落首档', () => {
  const asObject = { standard: { key: 'standard', label: '标准版', amountCent: 100, desc: 'A' } }
  assert.equal(core.normalizeFeePlans(asObject)[0].amountCent, 100)
  assert.equal(core.normalizeFeePlans([]).length, 2, '空值回退默认两档')
  assert.equal(core.findFeePlan(core.DEFAULT_FEE_PLANS, 'premium').amountCent, 1980000)
  assert.equal(core.findFeePlan(core.DEFAULT_FEE_PLANS, 'unknown').key, 'standard')
  assert.ok(core.yuan(980000).includes('9,800.00'))
})

test('编号 / 令牌格式与唯一性', () => {
  const code = core.genCode(new Date(2026, 10, 12))
  assert.match(code, /^CS-20261112-[0-9A-F]{4}$/)
  assert.match(core.genToken(), /^[0-9a-f]{32}$/)
  assert.notEqual(core.genToken(), core.genToken())
})

test('存证哈希 = SHA256(全文 + | + 签名 base64)，与旧系统算法一致', () => {
  const sig = 'iVBORw0KGgoAAAANSUhEUg=='
  assert.equal(core.normalizeSignature('data:image/png;base64,' + sig), sig)
  const content = '合同正文'
  assert.equal(core.contractHash(content, sig), core.sha256(content + '|' + sig))
  assert.notEqual(core.contractHash(content + '改', sig), core.contractHash(content, sig))
})

test('路由使用 /v1 相对前缀，插件名由 Strapi 自动补齐', () => {
  const routes = read('../server/routes/content-api.js')
  assert.ok(routes.includes('const V1 = "/v1"'))
  assert.ok(!routes.includes('"/zhao-contract/v1"'), 'route path 不应重复插件名前缀')
})

test('合同入参校验与状态机', () => {
  assert.equal(core.validateContractInput(BASE, core.DEFAULT_FEE_PLANS).ok, true)
  assert.match(core.validateContractInput({ ...BASE, title: '' }, core.DEFAULT_FEE_PLANS).error, /title/)
  assert.match(core.validateContractInput({ ...BASE, feePlan: 'gold' }, core.DEFAULT_FEE_PLANS).error, /费用档位/)
  assert.match(core.validateContractInput({ ...BASE, partyBType: 'alien' }, core.DEFAULT_FEE_PLANS).error, /partyBType/)
  assert.equal(core.canSign('pending'), true)
  assert.equal(core.canSign('signed'), false)
  assert.equal(core.statusText('pending'), '待签署')
  assert.equal(core.statusText('void'), '已作废')
})
