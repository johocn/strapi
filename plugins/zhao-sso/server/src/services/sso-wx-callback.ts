import crypto from "crypto";
import axios from "axios";
import type { Core } from "@strapi/strapi";
import { parseXml, buildXml } from "../utils/wechat-xml";

const EVENT_UID = "plugin::zhao-sso.sso-wx-event";
const BINDING_UID = "plugin::zhao-sso.sso-third-party-binding";

export default ({ strapi }: { strapi: Core.Strapi }) => {
  /**
   * 读取公众号服务器配置（注入 sso-oauth-config(wechat/official_account).extra_config）
   */
  async function getExtraConfig() {
    const configService = strapi.plugin("zhao-sso").service("sso-oauth-config");
    const config = await configService.findByProviderAndAppType("wechat", "official_account");
    return {
      serverToken: config?.extraConfig?.serverToken || "",
      welcomeReply: config?.extraConfig?.welcomeReply || "",
    };
  }

  /**
   * 微信回调验签：sha1(sort([token,timestamp,nonce]).join("")) === signature
   */
  async function verifySignature(params: { timestamp?: string | number; nonce?: string | number; signature?: string }): Promise<boolean> {
    const { timestamp, nonce, signature } = params;
    if (!timestamp || !nonce || !signature) return false;
    const { serverToken } = await getExtraConfig();
    if (!serverToken) return false;
    const sorted = [serverToken, String(timestamp), String(nonce)].sort().join("");
    const hash = crypto.createHash("sha1").update(sorted).digest("hex");
    return hash === signature;
  }

  /**
   * 组装被动文本回复 XML（text 事件命中关键字/fallback，subscribe 命中 welcome）
   * article 类型规则被动回复不支持图文，仅回提示文本
   */
  function buildTextReply(openid: string, toUser: string, content: string): string {
    return buildXml({
      ToUserName: openid,
      FromUserName: toUser,
      CreateTime: Math.floor(Date.now() / 1000),
      MsgType: "text",
      Content: content,
    });
  }

  function cdata(v?: string | number | null): string {
    if (v === undefined || v === null || v === "") return "";
    return typeof v === "number" ? String(v) : `<![CDATA[${String(v)}]]>`;
  }

  /** 规则是否可用（按类型校验必填字段） */
  function ruleUsable(rule: { reply_type?: string; text?: string; title?: string; media_id?: string; music_url?: string; articles?: unknown }): boolean {
    const t = rule.reply_type || "text";
    if (t === "text") return !!rule.text;
    if (t === "image" || t === "voice" || t === "video") return !!rule.media_id;
    if (t === "music") return !!(rule.title && rule.music_url);
    if (t === "news" || t === "article") return !!(Array.isArray(rule.articles) && rule.articles.length) || !!rule.title;
    if (t === "transfer") return true;
    return false;
  }

  /** 按回复类型组装被动回复 XML（text/image/voice/video/music/news/transfer） */
  function buildReplyXml(rule: any, openid: string, toUser: string): string {
    const type = rule.reply_type || "text";
    const head = () =>
      `<ToUserName>${cdata(openid)}</ToUserName><FromUserName>${cdata(toUser)}</FromUserName><CreateTime>${Math.floor(Date.now() / 1000)}</CreateTime>`;

    switch (type) {
      case "image":
        return `<xml>${head()}<MsgType><![CDATA[image]]></MsgType><Image><MediaId>${cdata(rule.media_id)}</MediaId></Image></xml>`;
      case "voice":
        return `<xml>${head()}<MsgType><![CDATA[voice]]></MsgType><Voice><MediaId>${cdata(rule.media_id)}</MediaId></Voice></xml>`;
      case "video":
        return (
          `<xml>${head()}<MsgType><![CDATA[video]]></MsgType><Video><MediaId>${cdata(rule.media_id)}</MediaId>` +
          (rule.title ? `<Title>${cdata(rule.title)}</Title>` : "") +
          (rule.desc ? `<Description>${cdata(rule.desc)}</Description>` : "") +
          `</Video></xml>`
        );
      case "music":
        return (
          `<xml>${head()}<MsgType><![CDATA[music]]></MsgType><Music>` +
          `<Title>${cdata(rule.title)}</Title><Description>${cdata(rule.desc)}</Description>` +
          `<MusicUrl>${cdata(rule.music_url)}</MusicUrl>` +
          (rule.hq_music_url ? `<HQMusicUrl>${cdata(rule.hq_music_url)}</HQMusicUrl>` : "") +
          (rule.thumb_media_id ? `<ThumbMediaId>${cdata(rule.thumb_media_id)}</ThumbMediaId>` : "") +
          `</Music></xml>`
        );
      case "news":
      case "article": {
        // 多图文（最多 8 条）；旧 article 无 articles 数组时降级为单条
        const articles: any[] = Array.isArray(rule.articles) && rule.articles.length
          ? rule.articles.slice(0, 8)
          : rule.title
            ? [{ title: rule.title, description: rule.desc, pic_url: rule.pic_url, url: rule.link_url }]
            : [];
        const items = articles
          .map((a: any) => {
            let s = "<item>";
            if (a.title) s += `<Title>${cdata(a.title)}</Title>`;
            if (a.description) s += `<Description>${cdata(a.description)}</Description>`;
            if (a.pic_url) s += `<PicUrl>${cdata(a.pic_url)}</PicUrl>`;
            if (a.url) s += `<Url>${cdata(a.url)}</Url>`;
            s += "</item>";
            return s;
          })
          .join("");
        return `<xml>${head()}<MsgType><![CDATA[news]]></MsgType><ArticleCount>${articles.length}</ArticleCount><Articles>${items}</Articles></xml>`;
      }
      case "transfer":
        return `<xml>${head()}<MsgType><![CDATA[transfer_customer_service]]></MsgType></xml>`;
      default:
        return buildTextReply(openid, toUser, rule.text || "");
    }
  }

  /** 读取 sso 绑定用户手机号（购物助手建档路径 A：免输入自动建档） */
  async function loadBoundPhone(openid: string): Promise<string | undefined> {
    try {
      const bindRow = await strapi.db.query(BINDING_UID).findOne({
        where: { provider: "wechat", provider_user_id: openid },
        populate: { user: true },
      });
      const mobile = String(bindRow?.user?.mobile || "").trim();
      return /^1\d{10}$/.test(mobile) ? mobile : undefined;
    } catch (e: any) {
      strapi.log.warn(`[zhao-sso:wx-callback] load bound phone failed: ${e.message}`);
      return undefined;
    }
  }

  /**
   * 转调 vendure 购物助手决策接口（POST {WX_ASSISTANT_URL}，生产为
   * http://127.0.0.1:3020/wechat-assistant/handle，根路径无 /shop-api 前缀）：
   * 关键字规则未命中的文本消息、以及用户主动发送的位置消息交给购物助手处理
   * （商品搜索/下单决策/定位解析），返回组装好的被动回复 XML；
   * 未配置 WX_ASSISTANT_URL / 超时 / 异常 / 不处理返回 null。
   * 受微信回调 5 秒窗口约束：超时 3.5s，转调失败不阻塞回调（返回 success 静默）。
   */
  async function askShoppingAssistant(
    input: { text?: string; latitude?: number; longitude?: number; scale?: number; label?: string },
    openid: string,
    toUser: string,
    msgId?: string,
    createTime?: string,
    boundPhone?: string,
  ): Promise<string | null> {
    const url = process.env.WX_ASSISTANT_URL;
    if (!url) return null;
    const secret = process.env.ZHAO_SEARCH_SHARED_SECRET;
    const isLocation = typeof input.latitude === "number" && typeof input.longitude === "number";
    try {
      const resp = await axios.post(
        url,
        {
          openid,
          // 位置消息：微信 Location_X=纬度、Location_Y=经度（GCJ-02），vendure 侧解析为收货地址
          msgType: isLocation ? "location" : "text",
          text: input.text || undefined,
          latitude: isLocation ? input.latitude : undefined,
          longitude: isLocation ? input.longitude : undefined,
          scale: isLocation ? input.scale : undefined,
          label: isLocation && input.label ? input.label : undefined,
          msgId: msgId || undefined,
          createTime: createTime ? Number(createTime) || undefined : undefined,
          // 公众号绑定的商城渠道（vendure channel token），决定搜索/下单渠道；未配置时 vendure 回退默认渠道
          channelToken: process.env.WX_ASSISTANT_CHANNEL_TOKEN || undefined,
          // sso 绑定用户手机号：vendure 侧顾客未绑定时自动建档（路径 A，免输入）
          boundPhone: boundPhone || undefined,
        },
        { timeout: 3500, headers: secret ? { "x-zhao-secret": secret } : {} },
      );
      const data = resp?.data || {};
      if (data.kind === "news" && Array.isArray(data.articles) && data.articles.length) {
        return buildReplyXml({ reply_type: "news", articles: data.articles.slice(0, 8) }, openid, toUser);
      }
      if (data.kind === "text" && typeof data.content === "string" && data.content) {
        return buildTextReply(openid, toUser, data.content);
      }
      return null;
    } catch (e: any) {
      strapi.log.warn(`[zhao-sso:wx-callback] shopping assistant call failed: ${e.message}`);
      return null;
    }
  }

  return {
    /** 读取服务器配置（供后台展示 / server-url） */
    async getServerConfig() {
      const { serverToken, welcomeReply } = await getExtraConfig();
      return {
        url: "/api/zhao-sso/v1/wechat/callback",
        token: serverToken,
        welcomeReply,
        encMode: "plain",
      };
    },

    verifySignature,

    /**
     * 管理员在公众号回复留言：校验 openid 归属 manualSop.adminNotifyUsers 名单后，
     * 调用 zhao-point 落库回复。返回 'ok' | 'unauthorized' | 'notfound'。
     */
    async handleAdminMessageReply(openid: string, messageId: number, reply: string): Promise<string> {
      try {
        const ssoPlug = strapi.plugin("zhao-sso");
        const sop = ssoPlug?.service("sso-sop");
        const admins = sop && typeof sop.adminNotifyUsers === "function" ? sop.adminNotifyUsers() : [];
        if (!admins || admins.length === 0) return "unauthorized";
        const binding = await strapi.db.query(BINDING_UID).findOne({
          where: { provider: "wechat", provider_user_id: openid },
          populate: { user: true },
        });
        const ssoUserId = binding?.user?.id ?? binding?.user;
        if (!ssoUserId || !admins.includes(Number(ssoUserId))) return "unauthorized";
        const zpSvc = strapi.plugin("zhao-point")?.service("activity");
        if (!zpSvc || typeof zpSvc.replyMessageByWechat !== "function") return "unauthorized";
        await zpSvc.replyMessageByWechat({ messageId, reply });
        return "ok";
      } catch (e: any) {
        strapi.log.warn(`[zhao-sso:wx-callback] handleAdminMessageReply failed: ${e.message}`);
        throw e;
      }
    },

    /**
     * 处理微信推送消息/事件（验签由 controller 层完成，此处只做业务分发与落库）
     * 返回被动回复内容（关注+配置了欢迎语返回文本 XML，否则返回微信认可的 success）
     */
    async handleXml(xml: string): Promise<string> {
      const msg = parseXml(xml);
      const openid = msg.FromUserName || "";
      const toUser = msg.ToUserName || "";
      const msgType = msg.MsgType || "";
      const eventName = msg.Event || "";

      // 事件归类
      let event = "other";
      let eventKey: string | null = null;
      let sceneKey: string | null = null;
      if (msgType === "event") {
        if (eventName === "subscribe") {
          event = "subscribe";
          if ((msg.EventKey || "").startsWith("qrscene_")) {
            sceneKey = msg.EventKey.slice("qrscene_".length) || null;
          }
        } else if (eventName === "unsubscribe") {
          event = "unsubscribe";
        } else if (eventName === "SCAN") {
          event = "SCAN";
          sceneKey = msg.EventKey || null;
        } else if (eventName === "CLICK") {
          event = "CLICK";
          eventKey = msg.EventKey || null;
        }
      } else if (msgType === "text") {
        event = "text";
      }
      eventKey = eventKey || msg.EventKey || null;

      // 写入事件日志
      const created = await strapi.db.query(EVENT_UID).create({
        data: {
          openid,
          event,
          event_key: eventKey,
          scene_key: sceneKey,
          payload: msg,
        },
      });

      // 回填绑定关系关注状态与 openid_bound
      const binding = await strapi.db.query(BINDING_UID).findOne({
        where: { provider: "wechat", provider_user_id: openid },
        select: ["id"],
      });
      if (binding) {
        // 标记该 openid 已绑定 SSO 用户
        await strapi.db.query(EVENT_UID).update({
          where: { id: created.id },
          data: { openid_bound: true },
        });
        if (event === "subscribe") {
          await strapi.db.query(BINDING_UID).update({
            where: { id: binding.id },
            data: { subscribe: 1, subscribe_at: new Date(), subscribe_check_at: new Date() },
          });
        } else if (event === "unsubscribe") {
          await strapi.db.query(BINDING_UID).update({
            where: { id: binding.id },
            data: { subscribe: 0, subscribe_check_at: new Date() },
          });
        }
      }

      // 被动回复：text 关键字/fallback 命中文案，subscribe 命中 welcome 规则（优先于 welcomeReply 兜底）
      const replySvc = strapi.plugin("zhao-sso").service("sso-wx-reply");

      if (event === "text") {
        const text = String(msg.Content || "").trim();
        // 管理员回复留言：公众号里回复 “回复 {留言编号} 内容”
        const replyMatch = text.match(/^回复\s*(\d{1,8})\s+([\s\S]+)$/);
        if (replyMatch) {
          try {
            const status = await this.handleAdminMessageReply(openid, Number(replyMatch[1]), replyMatch[2].trim());
            if (status === "ok") return buildTextReply(openid, toUser, "已提交回复");
            if (status === "unauthorized") return buildTextReply(openid, toUser, "无回复权限");
            return buildTextReply(openid, toUser, "留言不存在或已回复");
          } catch (e: any) {
            strapi.log.warn(`[zhao-sso:wx-callback] message reply parse failed: ${e.message}`);
            return "success";
          }
        }
        const rule = await replySvc.matchText(text);
        if (rule && ruleUsable(rule)) {
          return buildReplyXml(rule, openid, toUser);
        }
        // 关键字规则未命中 → 转调 vendure 购物助手（搜索/下单，返回被动回复 XML）
        // 附带 sso 绑定用户手机号：vendure 侧顾客未绑定时免输入自动建档（路径 A）
        const boundPhone = await loadBoundPhone(openid);
        const assistantXml = await askShoppingAssistant({ text }, openid, toUser, msg.MsgId, msg.CreateTime, boundPhone);
        if (assistantXml) return assistantXml;
        return "success";
      }

      // 用户主动发送位置（MsgType=location）：Location_X=纬度、Location_Y=经度（GCJ-02），
      // 交给购物助手复用为收货地址（无待处理的地址输入流程时仅缓存该位置）；
      // Scale 是地图缩放级别而非定位精度，Label 为位置名称
      if (msgType === "location") {
        const latitude = Number(String(msg.Location_X || "").trim());
        const longitude = Number(String(msg.Location_Y || "").trim());
        if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return "success";
        const scale = Number(String(msg.Scale || "").trim());
        const boundPhone = await loadBoundPhone(openid);
        const assistantXml = await askShoppingAssistant(
          {
            latitude,
            longitude,
            scale: Number.isFinite(scale) && scale > 0 ? scale : undefined,
            label: String(msg.Label || "").trim() || undefined,
          },
          openid,
          toUser,
          msg.MsgId,
          msg.CreateTime,
          boundPhone,
        );
        return assistantXml || "success";
      }

      if (event === "subscribe") {
        const welcomeRule = await replySvc.findWelcome();
        if (welcomeRule && ruleUsable(welcomeRule)) {
          return buildReplyXml(welcomeRule, openid, toUser);
        }
        const { welcomeReply } = await getExtraConfig();
        if (welcomeReply) {
          return buildTextReply(openid, toUser, welcomeReply);
        }
      }
      return "success";
    },
  };
};