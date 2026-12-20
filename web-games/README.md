# 长春大运会多语言 Geo 宣传站（web-games）

面向海外访客的长春大运会宣传站：4 语种（en / ja / ko / ru）+ 按访客国家自动适配语言与内容，
覆盖赛事、场馆、长春生活与文化、周边景点、推荐酒店、行程推荐六大板块。

## 一、技术构成

| 层 | 选型 | 说明 |
|---|---|---|
| 内容端 | `d:/zhao/strapi` 新增插件 `zhao-tour` / `zhao-geo` | 赛事旅游内容模型、国家档案与 geo 语言映射 |
| 前端 | Vue3 + TypeScript + Vite5 + vite-ssg + Tailwind 3 | 构建期预渲染 4 语种 × 22 页 = 88 个静态 HTML |
| 线索 | `POST /api/zhao-website/v1/leads/submit` | 复用 zhao-website lead（含 honeypot 反垃圾） |
| 埋点 | `POST /api/zhao-track/v1/zhao-track/click` | 复用 zhao-track，按国家/语种/板块上报 |
| 图床 | zhao-oss → 阿里云 OSS | 新增图片字段已在 `config/plugins.ts` 的 `referenceMap` 登记 |
| 部署 | nginx 静态站 + `/api/` 反代 | 见 `nginx/visit.joho.cn.conf` |

## 二、目录结构

```
src/
├── pages/            # 首页/赛事/场馆/文化/景点/酒店/行程/实用信息/订阅/隐私/404/geo 网关
├── components/       # Hero、倒计时、卡片、地图、订阅表单、语言切换、Cookie 横幅等
├── composables/      # useGeo（geo 判定链）、useSeo（canonical+hreflang）、useCountdown、useLocale
├── api/              # content（取数与降级）、lead（线索）、track（埋点）
├── content/          # 种子内容（games/venues/attractions/hotels/itineraries/culture/geo/media）
├── i18n/locales/     # en / ja / ko / ru UI 文案
└── styles/index.css  # Tailwind + 设计令牌（冰雪蓝、极光青、赛事橙）
```

## 三、本地开发

```bash
npm install
npm run dev          # http://localhost:5178 ，根路径会按浏览器语言跳转
npm run build        # 预渲染 88 页 + 生成 sitemap.xml / robots.txt / llms.txt
npm run preview      # 本地验证 dist
```

环境变量见 `.env.example`：

| 变量 | 说明 |
|---|---|
| `VITE_STRAPI_BASE` | Strapi 接口根地址，留空则使用内置种子内容（离线可构建） |
| `VITE_SITE_ID` | site-config 的 documentId，本地 dev（host 非站点域名）时用于定位站点 |
| `VITE_SITE_ORIGIN` | 生成 canonical / hreflang / sitemap 的绝对地址 |

## 四、Geo 策略

判定顺序（用户显式选择优先级最高）：

```
1) cookie cc_lang（用户手动切换后不再自动改写）
2) nginx 注入的 cookie cc_country / window.__CC_COUNTRY__
3) navigator.language
4) Intl 时区
5) 默认 en
```

- 语言路径为子目录：`/en/`、`/ja/`、`/ko/`、`/ru/`；`x-default` 指向 `/en/`。
- 仅根路径首访（无 `cc_lang` cookie）才做 302；爬虫 UA 与带 `?lang=` 的直链不跳转。
- 国家差异化内容由 `zhao-geo.country-profile` 注入（签证、支付、网络、气候、货币、紧急电话）。

## 五、内容运营

1. 在 Strapi 后台（h.joho.cn）进入 `Zhao Tour` 录入赛事/场馆/文化/景点/酒店/行程，逐语种填写并发布。
2. `Zhao Geo` 维护国家→语言映射与国家档案；`bootstrap` 会写入默认种子数据（幂等）。
3. 新域名需在 `plugin::zhao-common.site-config.domain` 登记一条记录（纯 host）。
4. 图片通过 Strapi 上传，走 zhao-oss 同步到阿里云 OSS；前端 `src/content/media.ts` 里的主视觉可替换为 OSS/CDN 地址。
5. 当前未配置 `VITE_STRAPI_BASE` 时使用 `src/content/` 的种子内容，接口就绪后 `src/api/content.ts` 会自动切换。

## 六、部署

```bash
npm run build
rsync -av --delete dist/ /www/sites/visit.joho.cn/index/
# 或打包后由运维同步
```

nginx 配置见 `nginx/visit.joho.cn.conf`（含 geoip2/Cloudflare 国家码、根路径 302、静态缓存、`/api/` 反代）。

> 铁律：Strapi 后端是 h.joho.cn；本站接口一律走自身域名的 `/api/` 反代，禁止直连 `api.yourbao.cn`。

## 七、验收要点

- [ ] 4 语种路由全部可达，canonical / hreflang 正确（`x-default` → `/en/`）。
- [ ] 模拟 JP / KR / RU / US 访问 `/`，分别落到 ja / ko / ru / en；手动切换后不再被改写。
- [ ] `sitemap.xml` 含 4 语种 alternates；`robots.txt`、`llms.txt` 可访问。
- [ ] 订阅表单可提交（Strapi lead 收到记录）；外链新窗口打开且带 `rel="nofollow sponsored"`。
- [ ] 埋点上报成功，看板能看到按国家/语种分组数据。
