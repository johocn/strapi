# 05 · 插件分册（二）内容域

> 覆盖：`zhao-course`（课程）、`zhao-quiz`（题库考试）、`zhao-point`（积分与活动）、`zhao-tag`（标签/知识点）、`zhao-website`（官网内容与 GEO/SEO）。
> 这些插件共同构成「学习—考试—积分—活动—内容分发」的用户成长闭环。

```mermaid
flowchart LR
  course[zhao-course] --> point[zhao-point]
  quiz[zhao-quiz] --> point
  tag[zhao-tag] --> course
  course --> tag
  channel[zhao-channel] --> course & quiz & point
  website[zhao-website] --> tag
  website --> point
```

---

## zhao-course

### 定位

课程学习体系：课程/分类/课时、报名与审核、学习进度、答题与积分、开通码、临时授权（活动引流）、推荐、渠道可见性。与 Vendure 会员档案、zhao-point 积分、zhao-tag 标签、zhao-sso SOP 联动。

### 关键 Content-Type

| UID | 说明 | 关键字段 |
| --- | --- | --- |
| `course` | 课程 | `title`、`slug`、`cover`/`thumbnail`、`difficulty`/`level`/`language`、`status`/`auditStatus`、`category`、`tags`、`lessons`、`quizzes`、`exams`、`isFree`/`price`/`originalPrice`/`discountPrice`、`pointsPrice`、`enrollMode`、各类日期、`channelScope`/`channelIds`/`visibleToRoles`/`allowCrossChannel`、`pointChannel`、`enforceSequence`/`sequenceTag`、`allowRetakeQuiz`/`quizRetryCount`、`deletedAt` |
| `course-category` | 分类 | `name`、`sort`、`channelScope`/`channelIds`、`deletedAt` |
| `course-lesson` | 课时 | `title`、`type`、`content`(richtext)、`video_url`/`audio_url`、`duration`、`isFreePreview`/`previewDuration`、`sequenceNumber`、`completionThreshold`、`isRequired`、`enablePoints`/`points`/`pointsType`、`enforceSequence`/`sequenceTag`、`deletedAt` |
| `course-enrollment` | 报名 | `user`、`course`、`status`、`enrollType`、`pointsSpent`、`voucherUrl`/`voucherNote`、`accessCode`、`reviewer`/`reviewedAt`/`reviewNote` |
| `course-progress` | 课程进度 | `completedLessons`/`totalLessons`/`progress`、`isCompleted`、`pointsEarned`/`isPointsClaimed`、`lessonPointsSummary` |
| `lesson-progress` | 课时进度 | `progress`、`playPosition`、`duration`、`isCompleted`、`isAnswered`/`isCorrect`、`pointsEarned`/`calculatedPoints`、`quizPointsDetail` |
| `user-course-auth` | 用户课程授权 | `activityDocumentId`、`lessonDocumentId`、`authType`、`source`、`expiresAt`/`isExpired`、`channel` |
| `course-access-code` | 开通码 | `code`、`totalQuota`/`usedCount`、`expireAt`、`status`、`batchNote`、`usedBy`/`usedAt` |

### 核心服务

| 服务 | 职责 |
| --- | --- |
| `gate` | 访问门禁：判断用户能否看某课程/课时（免费、已报名、已授权、活动临时授权、渠道可见性） |
| `eco-hook` | 与生态（积分/标签/SOP/渠道）的钩子聚合，避免课程主流程耦合 |
| `points-calculator` | 课时/课程积分计算（按完成率、答题正确率、配置规则） |
| `vendure-profile` | 读取/同步 Vendure 会员档案（联动商城权益） |
| `recommend` | 课程推荐（基于标签、学习历史） |

### 生命周期与定时任务

- `lifecycles/course.ts`、`lifecycles/course-lesson.ts`：发布/下架时同步索引与校验字段。
- `cron.ts`：学习提醒（`lastReminderAt`）、未完成课程催学。

### 主要路由族

| 分组 | 端点 |
| --- | --- |
| 公开 | `/v1/courses*`、`/v1/course-categories*`、`/v1/course-lessons*`、`/v1/lessons*`（policy: `has-channel-scope`） |
| 用户 | `/v1/my/courses`、`/v1/my/course-progresses`、`/v1/my/lesson-progresses`、`/v1/my/lesson-progress`、`/v1/my/lesson-answer/:documentId`、`/v1/my/claim-lesson-points/:documentId`、`/v1/my/claim-course-points/:documentId`、`/v1/my/course-auth/:courseDocumentId`、`/v1/my/course-suggestions`、`/v1/enrollments*` |
| 管理 | `/v1/admin/courses*`（`publish`/`unpublish`/`channel-config-invalid`）、`/v1/admin/course-categories*`、`/v1/admin/course-lessons*`、`/v1/admin/lessons*`、`/v1/admin/user-courses*`、`/v1/admin/course-progresses*`、`/v1/admin/lesson-progresses*`、`/v1/admin/enrollments*`（`approve`/`reject`/`revoke`）、`/v1/admin/access-codes*` |

### 关键规则

- **顺序学习**：`enforceSequence` + `sequenceTag`（按标签分组的序号）+ `completionThreshold` 共同决定课时解锁。
- **积分领取**：进度表中先记录 `calculatedPoints`，用户显式「领取」后才置 `isPointsClaimed` 并调用 zhao-point 入账（幂等）。
- **临时授权**：`user-course-auth` 支持活动/课时维度、带过期时间，是活动引流看课的核心。

---

## zhao-quiz

### 定位

题库与考试：题目、批次导入、试卷、考试、作答记录、错题本、人工阅卷、积分领取。

### 关键 Content-Type

| UID | 说明 |
| --- | --- |
| `quiz` | 题目（类型、选项、答案、解析、标签、难度） |
| `quiz-batch` | 题目批次（Excel 导入） |
| `quiz-exam` | 试卷/考试（组卷规则、分值、时限） |
| `quiz-exam-attempt` | 考试作答（开始/提交/判分） |
| `quiz-record` | 单题作答记录（含主观题待阅卷） |
| `wrong-quiz` | 错题本（含复习到期 `due`） |

### 能力点

- **导入/导出**：`xlsx` 依赖；`/v1/admin/quiz-batches/import`、`template/download`、`export`。
- **作答流程**：`/v1/my/quiz/start` → `/v1/my/quiz/check-answer` → `/v1/my/quiz-records/submit` → `/v1/my/quiz/claim-points`。
- **考试流程**：`/v1/my/quiz-exam-attempts/start` → `/:documentId/submit`，与课程 `exams` 关联。
- **阅卷**：`/v1/admin/quiz-records/pending-grading`、`/grade`。

### 主要路由族

公开 `/v1/quizzes`、`/v1/quizzes/:documentId`、`/v1/quiz-exams`；用户 `/v1/my/quiz-records*`、`/v1/my/quiz/*`、`/v1/my/quiz-exam-attempts/*`、`/v1/my/exam-attempts`、`/v1/my/quiz-exams/:documentId/questions|paper`、`/v1/my/wrong-quizzes`、`/v1/my/wrong-quizzes/due`；管理 `/v1/admin/quizzes*`（`batch-associate`）、`/v1/admin/quiz-exams*`、`/v1/admin/quiz-records*`、`/v1/admin/quiz-exam-attempts*`、`/v1/admin/quiz-batches*`。

### 依赖

`zhao-common`（i18n / feature flag / site-config）、`zhao-channel`（成员校验）、`zhao-point`（积分发放）。

---

## zhao-point

### 定位

积分与活动运营中枢（CT 最多的插件）：积分规则引擎、签到、兑换与核销、活动全生命周期（报名/签到/日历/费用/排期/系列/消息/分享/推荐奖励）、故事路线（tour-story）、问卷、统计看板。

### 关键 Content-Type（24）

| 分组 | 表 |
| --- | --- |
| 积分 | `point-config`、`point-type`、`point-rule`、`rule-template`、`point-record`、`point-product`、`point-redemption`、`sign-in-record`、`pickup-location` |
| 活动 | `activity`、`activity-series`、`activity-signup`、`activity-attendance`、`activity-checkin-ticket`、`activity-ledger`、`activity-message`、`activity-referral-reward`、`activity-share-visit`、`activity-stats`（统计由服务聚合） |
| 资源 | `venue`、`lecturer`、`resource-schedule`（服务层）、`tour-story` |
| 其它 | `channel-verification`、`product-survey-demand`、`product-survey-vote` |

> `activity` 是整个活动域的主表，报名/签到/核销/消息/账本都以它为中心展开；`activity-ledger` 记录积分与费用流水，`activity-series` 支持系列课程/系列活动。

### 核心服务

| 服务 | 职责 |
| --- | --- |
| `point` | 积分余额、加/减积分、记录、统计、任务、赚取动作 |
| `rule-engine` | 规则匹配与执行（`rule-template` + `point-rule`） |
| `redemption` | 兑换下单、库存扣减、核销码 |
| `verification` | 核销（扫码/手动/日志） |
| `sign-in` | 签到与连续签到奖励 |
| `calendar-service` | 活动日历聚合 |
| `fee-service` | 活动费用与阶梯价 |
| `resource-schedule` | 场地/讲师排期冲突检测 |
| `series-service` | 系列活动编排 |
| `activity-stats` | 活动看板/概览/排行 |
| `activity-ledger` | 活动账本（积分/费用流水） |
| `form` | 报名表单与问卷 |
| `signup-export` | 报名导出（Excel） |
| `seed-rules` | 默认规则种子 |

### 主要路由族

| 分组 | 端点 |
| --- | --- |
| 公开 | `/v1/point/rules`、`/v1/point/pickup-locations*`、`/v1/point/exchange-rate`、`/v1/point/feature-flags`、`/v1/activities*`、`/v1/activities/categories`、`/v1/activities/calendar`、`/v1/promo/activity/:documentId`、`/v1/series*` |
| 用户 | `/v1/my/point/balance|records|statistics|redeem|redeem/records`、`/v1/my/point/verify/qrcode|scan|manual|log`、`/v1/my/point/eligible-actions`、`/v1/my/point/sign-in|sign-in/status|earn/share|earn/action|share/status|tasks`、`/v1/my/point/share/visit`、`/v1/my/activity/signup`、`/v1/my/activity/:documentId/{unlock-check,cancel,checkin,checkin-ticket,message,messages,learning}`、`/v1/my/activity/signup/:signupId/{questionnaire,contact,subscribe,unlock-status}`、`/v1/my/activities`、`/v1/my/invitation`、`/v1/my/tour/*`、`/v1/activities/:documentId/review(s)`、`/v1/my/product-survey/vote` |
| 管理 | `/v1/admin/point/*`、`/v1/admin/point-types*`、`/v1/admin/point-rules*`、`/v1/admin/rule-templates*`、`/v1/admin/point-records*`、`/v1/admin/point-redemptions*`、`/v1/admin/pickup-locations*`、`/v1/admin/products*`、`/v1/admin/verifications*`、`/v1/admin/sign-in-records`、`/v1/admin/dashboard`、`/v1/admin/adm/*`（activities、calendar、signups、scan-checkin、attendance、share/leaderboard、close/archive、reviews、overview、ledgers、messages、lessons/temp-auth）、`/v1/admin/adm/{lecturers,venues,schedules,series}*`、`/v1/admin/product-survey/board` |

### 关键规则

- **积分发放幂等**：以「业务事件 + 用户」为唯一键写 `point-record`，重复调用不重复入账。
- **核销**：`activity-checkin-ticket` 承载核销凭证，扫码/手动两条路径都必须落 `verification` 日志。
- **活动状态机**：报名 → 审核 → 签到 → 归档；`close`/`archive`/`unarchive` 改变可编辑性，`adm/activity-overview` 提供全链路视图。
- **渠道隔离**：活动与积分商品均受 `channelScope`/`channelIds` 控制，读取时需叠加用户渠道域。

### 与 zhao-course 的依赖方向（已核实）

| 方向 | 形式 | 位置 |
| --- | --- | --- |
| course → point | **service 调用** 发放积分 | `course-progress.ts:170`、`enrollment.ts:255`、`lesson-progress.ts:240` 调用 `service("point").earnPoints(...)` |
| point → course | **直接写表**（不是 service 调用） | `services/activity.ts` 中 `AUTH_UID = "plugin::zhao-course.user-course-auth"`，`grantTempLessonLesson()` 直接 create/update 课程授权记录 |
| point → course | **schema relation** | `activity.preUnlockLessons` / `learningPackageLessons` → `plugin::zhao-course.course-lesson` |
| point → course | **源码 import** | `controllers/activity.ts` import `zhao-course/server/src/utils/role-gate` 的 `resolveUserRoles` |

语义：活动「临时课时授权」由 zhao-point 负责**写入**，zhao-course 的 `user-course-auth.checkAuth()` 负责**读取**（按 user + course 查未过期记录）。注意 `checkAuth` 只校验课程级、不过滤 `lessonDocumentId`，因此一条 `temp_lesson` 授权在课程维度上会放行该课程的全部课时——若需严格按课时限制，需在课程侧补 `lessonDocumentId` 判断。该耦合是本仓库中唯一「跨插件直接写对方表」的强耦合点，新增授权类型时应改为通过 course 暴露的 service 写入。

---

## zhao-tag

### 定位

通用标签与知识点体系：标签、标签组、标签索引（多态关联到业务内容）、知识点（可被课程/题库/文章引用），以及「相关内容推荐」。

### 关键 Content-Type

| UID | 说明 |
| --- | --- |
| `tag` | 标签（名称、分组、颜色、排序） |
| `tag-group` | 标签组（业务域维度） |
| `tag-index` | 标签索引（`targetType` + `targetId` 多态关联） |
| `knowledge-point` | 知识点（供课程/题库/内容挂载） |

### 能力点

- **多态索引**：`tag-index` 使任意业务表都能挂标签，而无需在每张表加 manyToMany（zhao-course / zhao-website 均使用）。
- **推荐**：`related` 服务按共享标签/知识点计算相关内容，供课程推荐、文章推荐复用。
- **顺序学习**：`sequenceTag` 在课程/课时中引用标签，实现「按标签分组排序」。

### 路由与管理

主要通过 Admin CRUD 与内部服务调用；业务侧不对外暴露大量公开标签接口（由各业务插件在自己的响应中内联标签）。

---

## zhao-website

### 定位

官网/内容营销中台，兼具 **SEO + AEO（AI 引擎优化）+ GEO（地域化内容）**：文章、GEO 文章、案例、FAQ、教程、下载、合规、品牌信息与话术、知识图谱、第一真值策略、线索留资、访问与互动分析，并输出 sitemap/robots/llms.txt/feed/JSON-LD。

### 关键 Content-Type（24）

| 分组 | 表 |
| --- | --- |
| 内容 | `article`、`geo-article`、`article-category`、`author`、`case`、`faq`、`tutorial`、`download`、`compliance`、`product` |
| 品牌与知识 | `brand-info`、`brand-voice`、`knowledge-entity`、`knowledge-relation`、`first-truth-policy`、`ai-content-summary` |
| 运营 | `lead`、`interaction`、`visit-log`、`search-log`、`invite-trace` |
| 配置 | `seo-config`、`redirect-rule`、`knowledge-audit-log` |

### 核心能力（服务层）

| 能力 | 说明 |
| --- | --- |
| SEO | `sitemap.xml`、`robots.txt`、canonical、hreflang、结构化数据（schema-builder）、`seo-meta`、feed/atom |
| AEO/GEO | `llms.txt` / `llms-full.txt`、`knowledge-graph.json`、`ai-content-summary`（机器可读摘要）、`first-truth-policy`（同一事实的唯一真值）、地域化文章 |
| 线索 | `lead` 记录来源（UTM/来源页/邀请码/下载文件），支持分配与跟进记录 |
| 分析 | `visit-log`（设备/地区/停留/滚动深度）、`interaction`（点赞/收藏/分享）、`search-log` |
| 内容治理 | `knowledge-audit-log` 审计知识变更，`redirect-rule` 管理 301/302 |

### 主要路由族

| 分组 | 端点 |
| --- | --- |
| 公开内容 | `/v1/articles*`、`/v1/geo-articles*`、`/v1/products*`、`/v1/cases*`、`/v1/faqs*`、`/v1/tutorials*`、`/v1/compliance*`、`/v1/downloads*`、`/v1/brand-voices*` |
| 机器可读 | `/v1/sitemap.xml`、`/v1/robots.txt`、`/v1/llms.txt`、`/v1/llms-full.txt`、`/v1/manifest.json`、`/v1/site-info`、`/v1/seo-meta`、`/v1/knowledge-graph.json|:slug|facts.json`、`/v1/feed.xml`、`/v1/atom.xml` |
| 转化 | `POST /v1/leads/submit`、`POST /v1/interactions/track`、`GET /v1/interactions/stats`、`POST /v1/invite-flow/track` |
| 管理 | `/v1/admin/articles*`、`/v1/admin/seo-config`、`/v1/admin/brand-info`、`/v1/admin/article-categories*`、`/v1/admin/authors*`、`/v1/admin/products*`、`/v1/admin/cases*`、`/v1/admin/compliance*`、`/v1/admin/faqs*`、`/v1/admin/tutorials*`、`/v1/admin/downloads*` |

### 关键设计

- **第一真值策略**（`first-truth-policy`）：为每个可被 AI 引用的「声明」定义唯一 canonical 值、来源与冲突处理方式，避免多页面口径冲突。
- **知识图谱**：`knowledge-entity` + `knowledge-relation` 构成实体关系网，被文章/FAQ/产品/案例通过 `mainEntity` / `mentionedEntities` 引用，最终汇总为 `/v1/knowledge-graph.json`。
- **站点隔离**：几乎所有表都有 `site`(manyToOne)，并挂在 `site-config` 的反向关系上，实现「一个站点一套内容」。
- **渠道校验**：公开内容接口使用 `plugin::zhao-auth.has-channel-scope`；管理端使用自定义 `has-website-permission`。

---

## 相关内容

- 增长域（券/埋点/物流） → [06-plugins-growth.md](./06-plugins-growth.md)
- 数据域（采集/财富/搜索） → [07-plugins-data.md](./07-plugins-data.md)
- 内容域表结构 → [08-data-model.md](./08-data-model.md#内容域)
