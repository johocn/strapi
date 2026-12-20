/** 埋点：复用 zhao-track 公开接口 POST /api/zhao-track/v1/zhao-track/click */

const BASE = (import.meta.env.VITE_STRAPI_BASE as string) || "";
const FINGERPRINT_KEY = "cc_visitor_id";

export interface TrackPayload {
  section: string;
  action: string;
  label?: string;
  locale?: string;
  country?: string;
}

/** 设备指纹：本地生成的稳定 id（不采集任何个人信息） */
export function visitorId(): string {
  if (typeof localStorage === "undefined") return "ssr";
  let id = localStorage.getItem(FINGERPRINT_KEY);
  if (!id) {
    id = `cc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(FINGERPRINT_KEY, id);
  }
  return id;
}

export function trackBase(): string {
  if (!BASE) return "";
  return BASE.replace(/\/api\/?$/, "") + "/api";
}

/**
 * 上报点击事件。
 * 未配置 Strapi 地址（本地开发）时静默跳过，绝不阻塞用户操作。
 */
export async function trackClick(payload: TrackPayload): Promise<void> {
  const api = trackBase();
  if (!api || typeof fetch === "undefined") return;
  const body = {
    deviceFingerprint: visitorId(),
    utm: {
      utmSource: "cc-games-site",
      utmMedium: "geo",
      utmCampaign: "changchun-games",
      utmContent: `${payload.locale || "en"}:${payload.section}:${payload.action}${payload.label ? `:${payload.label}` : ""}`,
      utmTerm: payload.country || "",
    },
    referer: typeof document !== "undefined" ? document.referrer : "",
    userAgent: typeof navigator !== "undefined" ? navigator.userAgent : "",
  };
  try {
    await fetch(`${api}/zhao-track/v1/zhao-track/click`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch (err) {
    console.error("[track] click failed", err);
  }
}

/** 来源识别（可选，用于生成 source-tag） */
export async function identifySource(locale?: string): Promise<void> {
  const api = trackBase();
  if (!api || typeof fetch === "undefined") return;
  try {
    await fetch(`${api}/zhao-track/v1/zhao-track/source/identify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        deviceFingerprint: visitorId(),
        fullUrl: typeof location !== "undefined" ? location.href : "",
        utm: { utmSource: "cc-games-site", utmMedium: "geo", utmCampaign: `locale-${locale || "en"}` },
      }),
    });
  } catch (err) {
    console.error("[track] identify failed", err);
  }
}
