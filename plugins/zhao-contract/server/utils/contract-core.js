"use strict";

// 合同核心纯逻辑（不依赖 Strapi，可用 node:test 直接验证）
// 移植自 d:/zhao/contract-sign/server/templates.cjs，改造成可配置的合同样本驱动。
const crypto = require("node:crypto");

const DEFAULT_PARTY_A = process.env.PARTY_A_NAME || "【请配置甲方公司名称】";

const DEFAULT_FEE_PLANS = [
  { key: "standard", label: "标准版", amountCent: 980000, desc: "基础服务套餐，含标准交付与基础支持" },
  { key: "premium", label: "尊享版", amountCent: 1980000, desc: "全面尊享套餐，含优先交付与专属支持" },
];

const DEFAULT_TEMPLATE_BODY = `
服务合作协议

甲方（服务提供方）：{{partyA}}
乙方（客户，{{partyBType}}）：{{partyB}}{{partyBIdLine}}

鉴于甲乙双方就《{{title}}》展开合作，经友好协商，达成如下协议：

第一条 合作内容
1.1 甲方根据本协议约定，向乙方提供《{{title}}》相关服务。
1.2 服务期限自 {{start}} 起至 {{end}} 止。

第二条 费用与支付
2.1 本协议采用「{{feeLabel}}」（{{feeDesc}}），服务费用合计 {{feeAmount}}（大写以实际开具票据为准）。
2.2 乙方应于协议签署后按双方确认的方式支付上述费用。

第三条 双方权利与义务
3.1 甲方应按约定标准与期限提供服务。
3.2 乙方应如实提供合作所需资料，并按时支付费用。
3.3 乙方类型为{{partyBType}}，{{partyBIdText}}

第四条 保密与合规
4.1 双方对在合作中获知的对方商业信息负有保密义务。
4.2 本协议内容应遵守国家相关法律法规。

第五条 协议生效
5.1 本协议自双方签署之日起生效。
5.2 本协议一式两份，甲乙双方各执一份，具有同等效力。

（以下为签署区，由系统生成存证）
`.trim();

function normalizeFeePlans(input) {
  const raw = Array.isArray(input)
    ? input
    : input && typeof input === "object"
      ? Object.values(input)
      : [];
  const plans = raw
    .filter(p => p && p.key)
    .map(p => ({
      key: String(p.key),
      label: String(p.label || p.key),
      amountCent: Number(p.amountCent || 0),
      desc: String(p.desc || ""),
    }));
  return plans.length ? plans : DEFAULT_FEE_PLANS;
}

function findFeePlan(plans, key) {
  const list = normalizeFeePlans(plans);
  return list.find(p => p.key === key) || list[0];
}

function yuan(cent) {
  return "¥" + (Number(cent || 0) / 100).toLocaleString("zh-CN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function renderTemplate(body, values) {
  let text = String(body || DEFAULT_TEMPLATE_BODY);
  for (const [key, value] of Object.entries(values || {})) {
    text = text.split(`{{${key}}}`).join(String(value ?? ""));
  }
  return text;
}

function buildTemplateValues(contract, options = {}) {
  const plans = normalizeFeePlans(options.feePlans);
  const plan = findFeePlan(plans, contract.feePlan || contract.fee_plan);
  const partyBType = (contract.partyBType || contract.party_b_type) === "company" ? "公司" : "个人";
  const idNo = contract.partyBIdNo || contract.party_b_id_no || "";
  return {
    partyA: options.partyAName || DEFAULT_PARTY_A,
    partyB: contract.partyBName || contract.party_b_name || "",
    partyBType,
    partyBIdLine: idNo ? `\n乙方证件号/统一社会信用代码：${idNo}` : "",
    partyBIdText: idNo ? `乙方证件信息为 ${idNo}。` : "乙方未提供证件信息。",
    title: contract.title || "",
    start: contract.startDate || contract.start_date || "",
    end: contract.endDate || contract.end_date || "",
    feeLabel: plan.label,
    feeDesc: plan.desc,
    feeAmount: yuan(plan.amountCent),
  };
}

function sha256(text) {
  return crypto.createHash("sha256").update(String(text), "utf8").digest("hex");
}

/** 全文快照 + '|' + 签名 PNG base64 → 存证哈希（与 contract-sign 算法一致） */
function contractHash(content, signatureBase64) {
  return sha256(`${content}|${signatureBase64}`);
}

function normalizeSignature(signatureImage) {
  return String(signatureImage || "").replace(/^data:image\/(png|jpeg);base64,/i, "");
}

function genCode(now = new Date()) {
  const d = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("");
  return `CS-${d}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
}

function genToken() {
  return crypto.randomBytes(16).toString("hex");
}

function validateContractInput(payload = {}, feePlans) {
  const required = ["title", "partyBName", "startDate", "endDate", "feePlan"];
  for (const key of required) {
    if (!payload[key] || !String(payload[key]).trim()) return { ok: false, error: `缺少必填字段：${key}` };
  }
  if (!["person", "company"].includes(payload.partyBType || "person")) {
    return { ok: false, error: "partyBType 只能是 person 或 company" };
  }
  const plans = normalizeFeePlans(feePlans);
  if (!plans.some(p => p.key === payload.feePlan)) {
    return { ok: false, error: `无效的费用档位：${payload.feePlan}` };
  }
  return { ok: true };
}

function canSign(status) {
  return status === "pending";
}

const STATUS_TEXT = { pending: "待签署", signed: "已签署", void: "已作废" };
function statusText(status) {
  return STATUS_TEXT[status] || status || "未知";
}

module.exports = {
  DEFAULT_PARTY_A,
  DEFAULT_FEE_PLANS,
  DEFAULT_TEMPLATE_BODY,
  normalizeFeePlans,
  findFeePlan,
  yuan,
  renderTemplate,
  buildTemplateValues,
  sha256,
  contractHash,
  normalizeSignature,
  genCode,
  genToken,
  validateContractInput,
  canSign,
  statusText,
};
