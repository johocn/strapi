# 06 · 插件分册（三）增长域

> 覆盖：`zhao-deal`（优惠券/商品聚合）、`zhao-track`（埋点归因）、`zhao-logistics`（报价与物流）、`zhao-tour`（文旅内容）、`zhao-geo`（国家/语言档案）。
> 这条线服务的是「拉新—转化—履约」链路：内容/券站引流 → 埋点归因 → 报价/物流/意向单。

---

## zhao-deal

### 定位

多平台优惠券与商品聚合：从淘宝/京东/拼多多/抖音采集候选数据 → 人工/批量审核 → 入正式库 → 对外按分类/合集/推荐位输出。**无 `/v1` 前缀**。

### 关键 Content-Type

| UID | 说明 | 关键字段 |
| --- | --- | --- |
| `platform` | 平台管理 | `code`(enum: taobao/jd/pdd/douyin…)、`promoSite`、`couponRule`、`apiEndpoint`、`appKey`/`appSecret`、`signRule`、`syncEnabled`、`syncMode`、`syncCron`、`fetchConfig` |
| `category` | 平台分类 | `name`、`code`、`platform`、`sort`、`icon` |
| `coupon` | 优惠券 | `couponId`、`platform`、`category`、`promoLink`、`amountDesc`、`useRule`/`useCondition`/`useScope`、起止时间、`receiveCount`/`usedCount`、`originalPrice`、`isRecommended`/`isHot`/`isNew`、`promoChannels`、`collection`、`product` |
| `coupon-candidate` | 券候选 | 同券字段 + `fetchedAt`、`status`、`rejectReason`、`importedCoupon` |
| `coupon-collection` | 券合集 | `name`、`code`、`coverImage`、`coupons`、起止时间、`status` |
| `product` | 商品 | `productId`、`platform`、`title`、`mainImage`、`detailUrl`、价格三件套（原价/券额/最终价）、`sales30d`、`reviewCount`/`reviewScore`、`brand`、`category`、`coupon` |
| `product-candidate` | 商品候选 | 同上 + `status`/`rejectReason`/`importedProduct` |

### 采集适配器（Adapter 模式）

```
services/adapters/
├─ taobao.ts / jd.ts / pdd.ts / douyin.ts
├─ mock.ts                 # 本地联调
└─ adapter-registry.ts     # 按 platform.code 选适配器
```

配套服务：`sync`（单平台同步）、`sync-scheduler`（按 `syncCron` 调度）、`query`（对外查询组装）、`candidate`（候选审核/批量操作）、`pre-filter`（去重、失效过滤、价格异常剔除）。

### 主要路由族

| 分组 | 端点（注意无 `/v1`） |
| --- | --- |
| 公开 | `GET /coupons`、`/coupons/:couponId`、`/products`、`/products/:productId`、`/categories`、`/platforms`、`/collections`、`/collections/:code` |
| 管理 | `POST /admin/sync/trigger`、`/admin/coupon-candidates/:documentId/approve|reject`、`/admin/product-candidates/:documentId/approve`、`/admin/coupon-candidates/batch-approve|batch-reject` |

### 与埋点的关系

`coupon.clickEvents` 指向 `plugin::zhao-track.click-event`，券详情页曝光/点击由 zhao-track 统一承接，归因结果为券/商品带来转化。

---

## zhao-track

### 定位

埋点与归因：点击事件采集、来源识别与标记、转化归因、订单同步、限流防刷。依赖 zhao-studio（AB 实验分流）、zhao-deal（落地内容）、zhao-common（配置）。

### 关键 Content-Type

| UID | 说明 |
| --- | --- |
| `click-event` | 点击/曝光事件（目标、来源、UA、会话、用户） |
| `source-tag` | 来源标记（渠道/活动/物料 → 标识） |
| `order` | 归因订单（订单号、金额、归因来源、状态） |

### 核心服务

| 服务 | 职责 |
| --- | --- |
| `click-orchestrator` | 事件入口编排：参数校验 → 来源解析 → 限流 → 去重 → 落库 |
| `source-resolver` | 从 UTM/邀请码/referrer/自定义标记解析来源 |
| `attribution` | 归因计算（首次/末次/线性等策略），生成归因报表 |
| `order-sync` / `order-sync-scheduler` | 从商城/外部拉订单并与点击事件匹配 |
| `rate-limiter` | 基于 Redis 的频控，防刷量 |

### 主要路由族

公开 `POST /v1/zhao-track/click`、`POST /v1/zhao-track/source/identify`；
用户 `/v1/zhao-track/clicks`、`/v1/zhao-track/orders`、`/v1/zhao-track/source-tags`、`/v1/zhao-track/attribution/report`；
管理 `POST /v1/admin/zhao-track/sync/trigger`、`POST /v1/admin/zhao-track/attribution/run`。

### 关键规则

- 事件必须先落原始表（`click-event`），归因结果可重算，**不可覆盖原始数据**。
- 限流与去重都在 `click-orchestrator` 内完成，业务侧不要直接写 `click-event`。

---

## zhao-logistics

### 定位

物流与报价中台：动态报价表单/规则/公式、报价计算与提交、轨迹查询与订阅（多 provider）、转化漏斗、意向订单、客户档案、评价、推荐。适合「搬家/货运/服务类」获客场景。

### 关键 Content-Type（16）

| 分组 | 表 |
| --- | --- |
| 报价 | `quote-field-rule`、`quote-price-rule`、`quote-price-formula`、`quote-request` |
| 物流 | `tracking-provider`、`tracking-shipment`、`tracking-node`、`subscription` |
| 获客转化 | `landing-page`、`intent-order`、`lead` 类（由 website 承担）、`customer-profile`、`conversion-event`、`conversion-funnel`、`referral`、`review`、`contact-matrix` |

### 报价引擎

```mermaid
flowchart LR
  F[quote-field-rule<br/>动态表单字段] --> C[quote-engine.calculate]
  R[quote-price-rule<br/>规则条件] --> C
  M[quote-price-formula<br/>表达式] --> C
  C --> Q[quote-request<br/>报价单]
  Q --> I[intent-order<br/>意向订单]
```

- `quote-engine` 服务负责：加载字段 → 校验输入 → 匹配价格规则 → 用 `expr-eval` 计算公式 → 输出明细价与总价。
- 支持多方案对比（`/admin/quote-engine/calculate-multi`）、保存报价、转意向单。

### 轨迹聚合

`tracking-aggregator` 统一多 provider：

| Provider | 说明 |
| --- | --- |
| `afterShip` | 国际物流 |
| `kuaidi100` | 国内快递 |
| `track17` | 国际/多承运商 |
| `custom` | 自建/内部系统 |

轨迹节点写入 `tracking-node`，订阅关系存 `subscription`；`tracking-shipment` 是运单主表。

### 主要路由族

| 分组 | 端点 |
| --- | --- |
| 公开 | `GET /v1/quote/fields`、`POST /v1/quote/calculate`、`POST /v1/quote/submit`、`GET /v1/tracking/:trackingNo`、`POST /v1/tracking/batch|subscribe`、`GET /v1/contact-matrix/:lang`、`GET /v1/reviews`、`POST /v1/reviews/submit`、`GET /v1/landing-pages/:slug`、`GET /v1/intent-orders/:orderNo`、`POST /v1/funnel/track`、`POST /v1/referral/apply`、`GET /v1/referral/validate/:code`、`GET /v1/customer-profile` |
| 管理 | CT 生成的 CRUD + `quote-engine/calculate(-multi)`、`save-quote`、`tracking-aggregator`、评价动作、`intent-order convert`、`customer-profile merge`、`funnels/stats`、`referrals/stats`、`dynamic-form` |

### 定时任务

`config/cron.ts` 汇总 zhao-logistics 的 cron：轨迹批量刷新、订阅推送、漏斗统计汇总（具体周期见插件 `cron.ts`）。

---

## zhao-tour

### 定位

文旅内容域（**JS 插件**）：活动信息、站点档案、场地、文化导览、景点、酒店、行程，以及聚合接口 `bundle` 一次性返回页面所需全部数据。

### Content-Type

| UID | 说明 |
| --- | --- |
| `event-info` | 活动/节庆信息 |
| `site-profile` | 站点档案（地址/交通/开放时间等） |
| `venue` | 场地 |
| `culture-guide` | 文化导览（含多语言内容） |
| `attraction` | 景点 |
| `hotel` | 酒店 |
| `itinerary` | 行程路线 |

### 路由

公开：`GET /v1/zhao-tour/event-info`、`site-profile`、`venues`、`venues/:slug`、`culture-guides`、`culture-guides/:slug`、`attractions`、`attractions/:slug`、`hotels`、`itineraries`、`bundle`（policy: `has-channel-scope`）。
管理：`/v1/admin/zhao-tour/:resource` 统一 CRUD（按资源名分发）。

> 该插件为 JS 实现，无 TS 编译产物；修改后无需 `build`，但要重启 Strapi。

---

## zhao-geo

### 定位

地域差异化（**JS 插件**）：国家档案（签证/语言/合规提示等）+ 语言/地区映射，供多语言站点与 GEO 内容使用。

### Content-Type 与路由

- `country-profile`：`countryCode`、`countryName`、`language`、`visaNotes` 等。
- `geo-locale-map`：locale ↔ 国家/地区映射（决定站点默认语言与内容版本）。

| 端点 | 说明 |
| --- | --- |
| `GET /v1/zhao-geo/locale-map` | 语言映射表 |
| `GET /v1/zhao-geo/country-profile/:code` | 国家档案 |
| `GET /v1/zhao-geo/resolve` | 按请求上下文解析国家/语言（供前端首屏） |

---

## 相关内容

- 内容域 → [05-plugins-content.md](./05-plugins-content.md)
- 数据域 → [07-plugins-data.md](./07-plugins-data.md)
- 增长域路由全量 → [09-api-reference.md](./09-api-reference.md)
