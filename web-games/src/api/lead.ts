import { trackClick } from "./track";

/** 线索提交：复用 zhao-website 公开接口 POST /api/zhao-website/v1/leads/submit */

const BASE = (import.meta.env.VITE_STRAPI_BASE as string) || "";
const SITE_ID = (import.meta.env.VITE_SITE_ID as string) || "";

export interface LeadPayload {
  email: string;
  interests: string[];
  travelTime?: string;
  note?: string;
  locale?: string;
  country?: string;
}

export interface LeadResult {
  ok: boolean;
  offline?: boolean;
  message?: string;
}

function apiBase(): string {
  if (!BASE) return "";
  return BASE.replace(/\/api\/?$/, "") + "/api";
}

export async function submitLead(payload: LeadPayload): Promise<LeadResult> {
  const api = apiBase();

  // 本地开发或未配置后端：仅记录，不阻塞演示流程
  if (!api || typeof fetch === "undefined") {
    console.error("[lead] no api base configured, running in offline mode", payload);
    return { ok: true, offline: true };
  }

  const body = {
    type: "travel-plan",
    contactEmail: payload.email,
    email: payload.email,
    name: payload.email.split("@")[0],
    interests: payload.interests,
    travelTime: payload.travelTime || "",
    message: payload.note || "",
    locale: payload.locale || "en",
    country: payload.country || "",
    site: SITE_ID || undefined,
    source: "cc-games-site",
    website: "", // honeypot：非空即被判定为垃圾
  };

  try {
    const res = await fetch(`${api}/zhao-website/v1/leads/submit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(SITE_ID ? { "x-site-id": SITE_ID } : {}),
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) return { ok: false, message: `HTTP ${res.status}` };
    const data = await res.json().catch(() => ({}));
    await trackClick({ section: "subscribe", action: "submit", locale: payload.locale, country: payload.country });
    return { ok: data?.success !== false };
  } catch (err) {
    console.error("[lead] submit failed", err);
    return { ok: false, message: String(err) };
  }
}
