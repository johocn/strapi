# 07 · 插件分册（四）数据域

> 覆盖：`zhao-studio`（内容采集/发布/RPA/AB）、`zhao-wealth`（理财数据）、`zhao-search`（检索索引）。
> 共性：**重后台、重异步、重外部数据**。三者都涉及长任务、外部抓取或全量索引，运行期资源占用高。

---

## zhao-studio

### 定位

内容工业化生产与分发平台：从多来源采集文章 → 加工（AI 改写/海报/视频）→ 多平台账号发布（含 RPA）→ 数据回收（统计、AB 实验、广告位）。

### 关键 Content-Type（23）

| 分组 | 表 |
| --- | --- |
| 采集 | `collect-source`、`collect-task`、`knowledge-point-index`、`article-draft`、`sync-event` |
| 发布 | `publish-platform`、`publish-account`、`publish-record`、`publish-schedule`、`publish-gallery`、`publish-video`、`channel-platform-config` |
| 运营 | `promo-campaign`、`promo-channel`、`ad-zone`、`ad-slot`、`ad-content`、`poster-template`、`poster-element` |
| 分析 | `stat-summary`、`ab-experiment`、`ab-variant`、`browser-log` |

### 能力域

| 域 | 说明 |
| --- | --- |
| 采集 | 来源配置（RSS/站点/API）、任务调度、正文抽取（`cheerio`）、去重、入库为 `article-draft` |
| 发布 | 平台/账号/内容三件套；定时发布（`publish-schedule`）；失败重试；`publish-record` 留痕 |
| RPA | Playwright 驱动（复用 `zhao-common` 的 `browser-manager`），`browser-log` 记录步骤与截图 |
| OAuth | `/v1/admin/oauth/*` 与 `/v1/oauth/callback/:platformType` 完成平台授权 |
| 海报/视频 | `poster-template` + `poster-element` 模板化生成；`publish-video` 管理视频产物 |
| AB 实验 | `ab-experiment` + `ab-variant`，被 `zhao-track` 调用于分流 |
| 统计 | `stat-summary` 汇总阅读/互动/涨粉；`/v1/admin/stats/*` |

### 主要路由族

| 分组 | 端点 |
| --- | --- |
| 公开 | `/v1/articles`、`/v1/articles/:id`、`/v1/articles/search`、`/v1/categories`、`/v1/channels`、`POST /v1/analytics/{page-view,invite-view,ad-click,read-behavior,user-register}`、`POST /v1/webhooks/sync-event` |
| 管理 | `/v1/admin/sources|tasks|platforms|accounts|publish|records|schedules|ai|ad-slots|stats/*|articles|knowledge-indices|browser-logs|stat-summaries|sync-events|channels|oauth/*` |

### 基础设施

- **BullMQ + ioredis**：采集/发布/统计任务队列，独立 `queue-setup` 初始化。
- **Playwright**：`PLAYWRIGHT_CHROME_PATH` 指向本机 Chrome，避免下载内核。
- **echarts**：Admin 侧统计图表。

### 风险点

- RPA 任务与 web 请求共享内存，2G 服务器上必须限制并发（配额/队列并发数）。
- 平台授权 token 过期会导致批量发布失败，需有告警与失败重试。

---

## zhao-wealth

### 定位

理财产品数据与评分平台：从多家银行/基金披露站点采集净值与收益，计算年化、年度收益、风险指标与综合评分，输出榜单/对比/推荐，并提供咨询与持仓管理。

### 关键 Content-Type（17）

| 分组 | 表 |
| --- | --- |
| 产品 | `wealth-product`、`company`、`collect-config` |
| 数据 | `wealth-nav`（净值）、`money-income`（万份收益）、`wealth-annual-snapshot`、`wealth-yearly-return`、`wealth-risk-metric`、`wealth-score-snapshot` |
| 展示 | `recommend-config`、`disclosure` |
| 服务 | `consultation`、`consult-config`、`consult-contact`、`customer-holding`、`customer-product`、`portfolio-plan` |

### 数据模型要点

`wealth-product` 是主表：`productCode`、`productName`/`productNameCw`、`saleCode`、`productType`、`registerCode`、`navSourceUrl`、`riskLevel`、`termType`、`issueDate`/`maturityDate`、`company`、`recommendWeight`/`recommendTags`/`recommendEnabled`/`recommendReason`、`status`、`benchmark`、`operationMode`。

派生数据：

- `wealth-nav`：`navDate`、`unitNav`、`accNav`、`dataSource`、`annualYield`（按日累积，是后续计算的基础）。
- `wealth-yearly-return`：`year`、`annualReturn`、`baseDays`。
- `wealth-risk-metric`：`snapshotDate`、`period`、`metricName`（波动率/最大回撤/夏普等）、`metricValue`。
- `wealth-score-snapshot`：`compositeScore`、`starRating`、`returnScore`/`volatilityScore`/`drawdownScore`/`peerRankScore`、`weightProfile`。

### 采集与计算

```
collectors/            # 8 家银行/基金站点采集器
jobs/
├─ queue-setup.ts      # 队列初始化
├─ collect.ts          # 净值/收益采集
├─ calculate.ts        # 年化、年度收益
└─ risk-metric.ts      # 风险指标
```

定时（插件 `cron.ts`）：18:00 采集 → 20:00 年化/年度快照 → 20:30 风险指标。评分重算可手动触发（`/v1/admin/recalculate-scores`）。

### 主要路由族

| 分组 | 端点 |
| --- | --- |
| 公开 | `/v1/wealth/products*`、`/v1/wealth/nav`、`/v1/wealth/money-incomes`、`/v1/wealth/annual-snapshot`、`/v1/wealth/yearly-return`、`/v1/wealth/recommend`、`/v1/wealth/risk-metrics`、`/v1/wealth/disclosure`、`/v1/wealth/compare`、`/v1/wealth/compare/trend`、`/v1/wealth/scores/leaderboard`、`/v1/wealth/portfolio-plans*`、`/v1/wealth/consultations*`、`/v1/wealth/risk-disclosure`、`/v1/wealth/consult/config` |
| 管理 | `/v1/admin/companies*`、`/v1/admin/products*`、`/v1/admin/collect-configs*`、`/v1/admin/collect/trigger|status`、`/v1/admin/nav`、`/v1/admin/recalculate`、`/v1/admin/recommend-configs*`、`/v1/admin/stats*`、`/v1/admin/recalculate-risk-metric`、`/v1/admin/recalculate-scores`、`/v1/admin/risk-metrics/*`、`/v1/admin/monitor/products`、`/v1/admin/disclosures*`、`/v1/admin/consultations*`、`/v1/admin/consult-config`、`/v1/admin/consult-contacts*`、`/v1/admin/holdings*` |

### 关键规则

- 采集失败不能污染已有净值：按 `(product, navDate, dataSource)` 去重 upsert。
- 评分依赖权重档（`weightProfile`），改权重等于改历史口径，必须新建快照而非覆盖。
- `docs/wealth-score-model-guide/` 有评分模型的既有说明，改动前必读。

---

## zhao-search

### 定位

MeiliSearch 检索层：把主业务内容（文章、课程、商品、活动等）同步到索引，提供统一搜索与健康检查。**无自己的 Content-Type**。

### 结构

```
plugins/zhao-search/server/src/
├─ services/
│  ├─ meili.ts          # MeiliSearch 客户端封装（索引设置、批量写入、搜索）
│  └─ content-sync.ts   # 全量 / 增量同步
├─ bootstrap.ts         # 启动时触发全量同步
└─ routes/content-api.ts
```

### 行为

- **启动即全量**：bootstrap 触发全量索引（约 110 秒，内存峰值高）。这是部署脚本 `safe-restart.sh` 必须 `settle 90s` 的直接原因——若健康探测通过后立刻回起 vendure，会因索引内存峰值叠加而 OOM。
- **增量**：业务变更通过内部调用/定时任务触发增量同步。
- **鉴权**：`POST /v1/zhao-search/reindex`、`GET /v1/zhao-search/health` 均 `auth: false`，但要求 `ZHAO_SEARCH_SHARED_SECRET` 头/参数校验，避免被外部滥用。

### 环境变量

`MEILI_HOST`、`MEILI_ADMIN_KEY`（写权限）、`ZHAO_SEARCH_SHARED_SECRET`（内部调用共享密钥）。

### 运维建议

- MeiliSearch 不可用时不要让 Strapi 启动失败：同步应降级为「跳过 + 告警」。
- 重建索引时先 `reindex` 再验证 `/health` 中的文档数，避免半量索引。

---

## 数据域的共同运维要点

| 主题 | 说明 |
| --- | --- |
| 内存 | 三者都是内存大户；同一台 2G 机器上不要与 vendure 并行启动（见 [02](./02-runtime-and-deploy.md#6-部署链路铁律本地构建)） |
| 队列 | Redis 必须可用；队列积压会导致采集/发布延迟，需监控 pending 数 |
| 外部依赖 | 银行站点、内容平台、MeiliSearch 都可能变更/限流，需重试与熔断 |
| 数据可重算 | 派生数据（评分、年化、索引）都应可从原始表重建，禁止只存派生值 |

## 相关内容

- 部署与内存约束 → [02-runtime-and-deploy.md](./02-runtime-and-deploy.md)
- 数据表清单 → [08-data-model.md](./08-data-model.md)
- 既有理财评分文档 → `docs/wealth-score-model-guide/`
