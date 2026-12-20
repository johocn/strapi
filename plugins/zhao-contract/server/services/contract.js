"use strict";

const core = require("../utils/contract-core");

const UID = {
  template: "plugin::zhao-contract.contract-template",
  contract: "plugin::zhao-contract.contract",
  event: "plugin::zhao-contract.contract-event",
};

const siteOf = (state = {}) => String(state.siteDocumentId || state.siteId || "");
const userOf = (state = {}) => {
  const u = state.user || {};
  return String(u.documentId || u.id || "");
};
const actorOf = (state = {}, fallback = "admin") => {
  const u = state.user || {};
  return String(u.username || u.email || u.documentId || u.id || fallback);
};
const amountYuan = cent => (Number(cent || 0) / 100).toFixed(2);

// 「我的合同」访问范围：all=所有人可用；specified=仅 featureFlags.contractAllowedUserIds 中的用户可用。
// 用户标识与合同归属一致，取 state.user 的 local up_users.id（userOf 返回的字符串）。
const CONTRACT_ACCESS_DENIED = "CONTRACT_ACCESS_DENIED";

function summary(row) {
  if (!row) return null;
  const { signatureImage, content, ...rest } = row;
  return {
    ...rest,
    feeAmountYuan: amountYuan(row.feeAmountCent),
    statusText: core.statusText(row.status),
  };
}

module.exports = ({ strapi }) => {
  const q = uid => strapi.db.query(uid);

  // 读取当前站点「我的合同」访问模式。siteDocumentId/siteId 由 zhao-common 中间件注入。
  // 读取失败时按默认 all 放行（避免配错开关导致全体不可用）。
  async function contractAccessMode(state) {
    const site = String(state?.siteDocumentId || state?.siteId || "");
    if (!site) return { mode: "all", allowed: [] };
    try {
      const cfg = await strapi.plugin("zhao-common").service("site-config").getConfig(site);
      const ff = cfg?.featureFlags || {};
      const mode = String(ff.contractAccessMode || "all");
      const allowed = Array.isArray(ff.contractAllowedUserIds)
        ? ff.contractAllowedUserIds.map(x => String(x))
        : [];
      return { mode, allowed };
    } catch (e) {
      strapi.log.warn(`[zhao-contract] 读取合同访问模式失败，按 all 放行: ${e.message}`);
      return { mode: "all", allowed: [] };
    }
  }

  async function assertContractAccess(state) {
    const { mode, allowed } = await contractAccessMode(state);
    if (mode !== "specified") return;
    const owner = userOf(state);
    if (!owner || !allowed.includes(owner)) throw new Error(CONTRACT_ACCESS_DENIED);
  }

  async function logEvent(code, action, actor, detail, siteId) {
    await q(UID.event).create({
      data: { contractCode: code, action, actor: String(actor || ""), detail: String(detail || ""), siteId: siteId || "" },
    });
  }

  async function seed() {
    const exists = await q(UID.template).findOne({ where: { templateKey: "service-agreement" } });
    if (exists) return;
    await q(UID.template).create({
      data: {
        templateKey: "service-agreement",
        name: "服务合作协议（标准）",
        title: "服务合作协议",
        body: core.DEFAULT_TEMPLATE_BODY,
        feePlans: core.DEFAULT_FEE_PLANS,
        partyAName: core.DEFAULT_PARTY_A,
        enabled: true,
        isDefault: true,
        remark: "由 contract-sign 移植的默认样本，可在「合同样本」中编辑",
      },
    });
  }

  // ---------- 合同样本 ----------
  async function listTemplates(query = {}, state = {}) {
    const where = {};
    if (query.siteId || siteOf(state)) where.siteId = query.siteId || siteOf(state);
    if (query.enabledOnly) where.enabled = true;
    const rows = await q(UID.template).findMany({ where, orderBy: { createdAt: "desc" }, limit: 200 });
    return { list: rows, pagination: { total: rows.length } };
  }

  async function getTemplate(documentId) {
    const row = await q(UID.template).findOne({ where: { documentId } });
    if (!row) throw new Error("TEMPLATE_NOT_FOUND");
    return row;
  }

  async function createTemplate(payload = {}, state = {}) {
    if (!payload.templateKey || !payload.name || !payload.body) throw new Error("TEMPLATE_FIELD_REQUIRED");
    const dup = await q(UID.template).findOne({ where: { templateKey: String(payload.templateKey) } });
    if (dup) throw new Error("TEMPLATE_KEY_DUPLICATED");
    return q(UID.template).create({
      data: {
        templateKey: String(payload.templateKey).trim(),
        name: String(payload.name).trim(),
        title: payload.title || payload.name,
        body: String(payload.body),
        feePlans: core.normalizeFeePlans(payload.feePlans),
        partyAName: payload.partyAName || core.DEFAULT_PARTY_A,
        enabled: payload.enabled !== false,
        isDefault: !!payload.isDefault,
        siteId: payload.siteId || siteOf(state),
        remark: payload.remark || "",
      },
    });
  }

  async function updateTemplate(documentId, payload = {}) {
    await getTemplate(documentId);
    const data = {};
    for (const key of ["name", "title", "body", "partyAName", "enabled", "isDefault", "siteId", "remark"]) {
      if (payload[key] !== undefined) data[key] = payload[key];
    }
    if (payload.feePlans !== undefined) data.feePlans = core.normalizeFeePlans(payload.feePlans);
    return q(UID.template).update({ where: { documentId }, data });
  }

  async function deleteTemplate(documentId) {
    const row = await getTemplate(documentId);
    const used = await q(UID.contract).findOne({ where: { templateKey: row.templateKey } });
    if (used) throw new Error("TEMPLATE_IN_USE");
    return q(UID.template).delete({ where: { documentId } });
  }

  async function publicTemplates(query = {}, state = {}) {
    const where = { enabled: true };
    if (query.siteId || siteOf(state)) where.siteId = query.siteId || siteOf(state);
    let rows = await q(UID.template).findMany({ where, orderBy: { createdAt: "desc" }, limit: 100 });
    if (!rows.length) {
      const any = await q(UID.template).findMany({ where: { enabled: true }, limit: 100 });
      rows = any;
    }
    return {
      list: rows.map(t => ({
        documentId: t.documentId,
        templateKey: t.templateKey,
        name: t.name,
        title: t.title,
        feePlans: core.normalizeFeePlans(t.feePlans),
        partyAName: t.partyAName || core.DEFAULT_PARTY_A,
        body: t.body,
      })),
    };
  }

  async function resolveTemplate(key) {
    let row = key ? await q(UID.template).findOne({ where: { templateKey: String(key), enabled: true } }) : null;
    if (!row) row = await q(UID.template).findOne({ where: { isDefault: true, enabled: true } });
    if (!row) row = await q(UID.template).findOne({ where: { enabled: true } });
    if (row) return row;
    // 数据库无样本时回退内置默认（bootstrap 未跑完也可签约）
    return {
      templateKey: "service-agreement",
      name: "服务合作协议（内置）",
      body: core.DEFAULT_TEMPLATE_BODY,
      feePlans: core.DEFAULT_FEE_PLANS,
      partyAName: core.DEFAULT_PARTY_A,
    };
  }

  // ---------- 合同 ----------
  function prepareContract(payload, template, state) {
    const plans = core.normalizeFeePlans(template.feePlans);
    const check = core.validateContractInput(payload, plans);
    if (!check.ok) throw new Error(check.error);
    const plan = core.findFeePlan(plans, payload.feePlan);
    const draft = {
      title: String(payload.title).trim(),
      partyBType: payload.partyBType || "person",
      partyBName: String(payload.partyBName).trim(),
      partyBIdNo: payload.partyBIdNo || "",
      startDate: String(payload.startDate),
      endDate: String(payload.endDate),
      feePlan: plan.key,
      feeLabel: plan.label,
      feeDesc: plan.desc,
      feeAmountCent: plan.amountCent,
    };
    const values = core.buildTemplateValues(draft, { feePlans: plans, partyAName: template.partyAName });
    return {
      ...draft,
      code: core.genCode(),
      signToken: core.genToken(),
      templateKey: template.templateKey,
      templateName: template.name,
      partyAName: template.partyAName || core.DEFAULT_PARTY_A,
      content: core.renderTemplate(template.body, values),
      status: "pending",
      siteId: payload.siteId || siteOf(state),
      ownerUserDocumentId: payload.ownerUserDocumentId || userOf(state),
    };
  }

  async function paginateContracts(query = {}, state = {}, extra = {}) {
    const page = Math.max(1, Number(query.page || 1));
    const pageSize = Math.min(100, Math.max(1, Number(query.pageSize || 20)));
    const where = { ...(extra.where || {}) };
    if (query.status) where.status = query.status;
    if (query.keyword) {
      const kw = String(query.keyword);
      where.$or = [
        { code: { $contains: kw } },
        { title: { $contains: kw } },
        { partyBName: { $contains: kw } },
      ];
    }
    if (!extra.skipSite && siteOf(state)) where.siteId = siteOf(state);
    const [rows, total] = await Promise.all([
      q(UID.contract).findMany({
        where,
        orderBy: { createdAt: "desc" },
        limit: pageSize,
        offset: (page - 1) * pageSize,
      }),
      q(UID.contract).count({ where }),
    ]);
    return { list: rows.map(summary), pagination: { page, pageSize, total } };
  }

  async function listContracts(query, state) {
    return paginateContracts(query, state);
  }

  async function archive(query, state) {
    return paginateContracts({ ...query, status: "signed" }, state);
  }

  async function createContract(payload, state) {
    const template = await resolveTemplate(payload.templateKey);
    const data = prepareContract(payload, template, state);
    const row = await q(UID.contract).create({ data });
    await logEvent(row.code, "create", actorOf(state), `code=${row.code}`, data.siteId);
    return { ...summary(row), signToken: row.signToken };
  }

  async function getContract(documentId) {
    const row = await q(UID.contract).findOne({ where: { documentId } });
    if (!row) throw new Error("CONTRACT_NOT_FOUND");
    const events = await eventsOf(row.code);
    return { ...summary(row), content: row.content, signatureImage: row.signatureImage, events };
  }

  async function eventsOf(code) {
    return q(UID.event).findMany({ where: { contractCode: code }, orderBy: { createdAt: "asc" }, limit: 100 });
  }

  async function events(code) {
    return { list: await eventsOf(String(code)) };
  }

  async function voidContract(documentId, payload, state) {
    const row = await q(UID.contract).findOne({ where: { documentId } });
    if (!row) throw new Error("CONTRACT_NOT_FOUND");
    if (row.status === "void") throw new Error("CONTRACT_NOT_PENDING");
    await q(UID.contract).update({
      where: { documentId },
      data: { status: "void", voidReason: String(payload?.reason || "运营作废") },
    });
    await logEvent(row.code, "void", actorOf(state), payload?.reason || "运营作废", row.siteId);
    return summary({ ...row, status: "void" });
  }

  async function myContracts(query, state) {
    const owner = userOf(state);
    if (!owner) throw new Error("USER_NOT_FOUND");
    await assertContractAccess(state);
    return paginateContracts(query, state, { where: { ownerUserDocumentId: owner }, skipSite: true });
  }

  async function myContractDetail(code, state) {
    const owner = userOf(state);
    if (!owner) throw new Error("USER_NOT_FOUND");
    await assertContractAccess(state);
    const row = await q(UID.contract).findOne({ where: { code: String(code), ownerUserDocumentId: owner } });
    if (!row) throw new Error("CONTRACT_NOT_FOUND");
    return { ...summary(row), content: row.content, signatureImage: row.signatureImage, events: await eventsOf(row.code) };
  }

  // ---------- 签署与验真 ----------
  async function signView(token) {
    const row = await q(UID.contract).findOne({ where: { signToken: String(token) } });
    if (!row) throw new Error("SIGN_TOKEN_NOT_FOUND");
    if (!core.canSign(row.status)) throw new Error("CONTRACT_NOT_PENDING");
    return {
      token,
      code: row.code,
      title: row.title,
      templateName: row.templateName,
      content: row.content,
      partyAName: row.partyAName,
      partyBName: row.partyBName,
      partyBType: row.partyBType,
      feeLabel: row.feeLabel,
      feeAmountYuan: amountYuan(row.feeAmountCent),
      signerName: row.partyBName,
    };
  }

  async function signByToken(token, payload = {}, actorLabel) {
    const row = await q(UID.contract).findOne({ where: { signToken: String(token) } });
    if (!row) throw new Error("SIGN_TOKEN_NOT_FOUND");
    if (!core.canSign(row.status)) throw new Error("CONTRACT_NOT_PENDING");
    if (payload.agreed !== true) throw new Error("AGREEMENT_REQUIRED");
    const base64 = core.normalizeSignature(payload.signatureImage);
    if (!base64 || base64.length > 2 * 1024 * 1024) throw new Error("SIGNATURE_INVALID");
    const signerName = String(payload.signerName || row.partyBName || "").trim();
    if (!signerName) throw new Error("SIGNER_NAME_REQUIRED");
    const content = row.content;
    const hash = core.contractHash(content, base64);
    const signedAt = new Date().toISOString();
    const signatureImage = `data:image/png;base64,${base64}`;
    await q(UID.contract).update({
      where: { id: row.id },
      data: { status: "signed", signerName, signatureImage, signedAt, content, contentHash: hash },
    });
    await logEvent(row.code, "sign", actorLabel || signerName, `hash=${hash.slice(0, 16)}`, row.siteId);
    return {
      code: row.code,
      title: row.title,
      status: "signed",
      statusText: core.statusText("signed"),
      signedAt,
      signerName,
      signatureImage,
      contentHash: hash,
      certificate: `CS-${row.code}`,
      feeLabel: row.feeLabel,
      feeAmountYuan: amountYuan(row.feeAmountCent),
    };
  }

  async function signSubmit(token, payload) {
    return signByToken(token, payload);
  }

  async function selfSign(payload, state) {
    const owner = userOf(state);
    if (!owner) throw new Error("USER_NOT_FOUND");
    await assertContractAccess(state);
    const template = await resolveTemplate(payload.templateKey);
    const data = prepareContract(payload, template, state);
    data.ownerUserDocumentId = owner;
    const row = await q(UID.contract).create({ data });
    await logEvent(row.code, "create", owner, `code=${row.code} (self)`, data.siteId);
    return signByToken(row.signToken, payload, owner);
  }

  async function verify(code) {
    const row = await q(UID.contract).findOne({ where: { code: String(code) } });
    if (!row) throw new Error("CONTRACT_NOT_FOUND");
    await logEvent(row.code, "verify", "public", `code=${row.code}`, row.siteId);
    return {
      code: row.code,
      certificate: `CS-${row.code}`,
      title: row.title,
      partyAName: row.partyAName,
      partyBName: row.partyBName,
      partyBType: row.partyBType,
      feeLabel: row.feeLabel,
      feeAmountYuan: amountYuan(row.feeAmountCent),
      status: row.status,
      statusText: core.statusText(row.status),
      signedAt: row.signedAt,
      signerName: row.signerName,
      signatureImage: row.signatureImage,
      content: row.content,
      contentHash: row.contentHash,
      events: await eventsOf(row.code),
    };
  }

  return {
    seed,
    listTemplates,
    getTemplate,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    publicTemplates,
    listContracts,
    archive,
    createContract,
    getContract,
    events,
    voidContract,
    myContracts,
    myContractDetail,
    signView,
    signSubmit,
    selfSign,
    verify,
  };
};
