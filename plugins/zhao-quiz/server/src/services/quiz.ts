import type { Core } from "@strapi/strapi";

const UID = "plugin::zhao-quiz.quiz";
const LESSON_UID = "plugin::zhao-course.course-lesson";

export default ({ strapi }: { strapi: Core.Strapi }) => {
  // 读取 zhao-common 功能开关
  const getFeatureFlagsMap = async () => {
    try {
      const flagService = strapi.plugin("zhao-common")?.service("feature-flag");
      if (!flagService?.findByKey) return {};
      const flag = await flagService.findByKey("channel_cross_points");
      return { channel_cross_points: !!(flag && (flag.flagValue === true || flag.enabled === true)) };
    } catch {
      return {};
    }
  };

  return {
  /**
   * 渠道范围文档预筛（jsonb 兼容）
   * Strapi 对 json 字段的 $contains 会生成 like 操作符（~~），jsonb 列不支持导致 SQL 错误（400）；
   * 改为直接查表：channel_scope='all' 或 channel_ids 包含任一渠道 → 返回 document_id 白名单
   */
  async _scopeDocIds(channelIds: number[]): Promise<string[]> {
    if (!Array.isArray(channelIds) || channelIds.length === 0) return [];
    const knex = (strapi.db as any).connection;
    const rows: any[] = await knex("zhao_quizzes")
      .where((qb: any) => {
        qb.where("channel_scope", "all");
        for (const id of channelIds) {
          // channel_ids 可能存数字或字符串 ID，两种形式都匹配
          qb.orWhereRaw("channel_ids @> ?::jsonb", [JSON.stringify([Number(id)])]);
          qb.orWhereRaw("channel_ids @> ?::jsonb", [JSON.stringify([String(id)])]);
        }
      })
      .whereNull("deleted_at")
      .select("document_id");
    return (rows || []).map((r: any) => r.document_id).filter(Boolean);
  },

  async find(query: any = {}, channelScope?: { all: boolean; channelIds: number[] }) {
    const mergedFilters: any = { ...(query.filters || {}) };

    if (channelScope && !channelScope.all && channelScope.channelIds.length > 0) {
      const docIds = await this._scopeDocIds(channelScope.channelIds);
      mergedFilters.documentId = { $in: docIds };
    }

    const page = Number(query.pagination?.page) || 1;
    const pageSize = Number(query.pagination?.pageSize) || 25;

    const [list, total] = await Promise.all([
      strapi.documents(UID).findMany({
        ...query,
        filters: mergedFilters,
        populate: { course: true, lesson: true, ...(query.populate || {}) },
        pagination: { page, pageSize },
      }),
      strapi.documents(UID).count({ filters: mergedFilters }),
    ]);

    return {
      list,
      pagination: {
        page,
        pageSize,
        total,
        pageCount: Math.ceil(total / pageSize),
      },
    };
  },

  async findOne(documentId: string) {
    return strapi.documents(UID).findOne({
      documentId,
      populate: {
        course: true,
        lesson: true,
        // 知识点混在 tags 中，需带上 tagGroup 以便前端按 slug === 'knowledge-points' 过滤
        tags: { populate: { tagGroup: true } },
      },
    });
  },

  async create(data: any) {
    return strapi.documents(UID).create({ data });
  },

  async update(documentId: string, data: any) {
    return strapi.documents(UID).update({ documentId, data });
  },

  async delete(documentId: string) {
    return strapi.documents(UID).delete({ documentId });
  },

  async findByType(type: string, query: any = {}) {
    return strapi.documents(UID).findMany({
      ...query,
      filters: { type, ...(query.filters || {}) },
      populate: { course: true, lesson: true },
    });
  },

  async findByDifficulty(difficulty: string, query: any = {}) {
    return strapi.documents(UID).findMany({
      ...query,
      filters: { difficulty, ...(query.filters || {}) },
    });
  },

  async findByCourse(courseDocumentId: string, query: any = {}) {
    return strapi.documents(UID).findMany({
      ...query,
      filters: { course: { documentId: courseDocumentId }, ...(query.filters || {}) },
      populate: { course: true, lesson: true },
    });
  },

  async findByLesson(lessonDocumentId: string, query: any = {}) {
    return strapi.documents(UID).findMany({
      ...query,
      filters: { lesson: { documentId: lessonDocumentId }, ...(query.filters || {}) },
      populate: { course: true, lesson: true },
    });
  },

  /**
   * 批量关联题库：设置或清除 course/lesson/tags(知识点)
   * input: { documentIds?, filters?, target: { course?, lesson?, knowledgePoints? } }
   * target 每个字段: { action: 'set'|'clear', value: string|string[] }；未提供的字段不处理
   * 知识点: set 时替换原有知识点(tagGroup.slug='knowledge-points')，保留其它普通标签
   */
  async batchAssociate(input: any = {}, channelScope?: { all: boolean; channelIds: number[] }) {
    const target = input.target || {};
    const courseTarget = target.course;
    const lessonTarget = target.lesson;
    const kpTarget = target.knowledgePoints;

    // 1. 确定目标题目集合
    let docIds: string[] = Array.isArray(input.documentIds) ? input.documentIds.filter(Boolean) : [];
    if (docIds.length === 0) {
      const filters: any = {};
      const f = input.filters || {};
      if (f.course) filters.course = { documentId: f.course };
      if (f.lesson) filters.lesson = { documentId: f.lesson };
      if (Array.isArray(f.knowledgePoints) && f.knowledgePoints.length > 0) {
        filters.$and = f.knowledgePoints.map((kp: string) => ({
          tags: { documentId: { $eq: kp } },
        }));
      }
      if (f.keyword) filters.title = { $contains: f.keyword };
      if (f.type) filters.type = { $eq: f.type };
      if (f.difficulty) filters.difficulty = { $eq: f.difficulty };

      if (channelScope && !channelScope.all && channelScope.channelIds.length > 0) {
        const docIds = await this._scopeDocIds(channelScope.channelIds);
        filters.documentId = { $in: docIds };
      }

      const questions = await strapi.documents(UID).findMany({
        filters,
        pagination: { page: 1, pageSize: 10000 },
      });
      docIds = (Array.isArray(questions) ? questions : []).map((q: any) => q.documentId);
    }

    if (docIds.length === 0) {
      return { total: 0, success: 0, errors: [], message: "没有匹配到任何题目" };
    }

    // 2. 逐题应用目标
    let success = 0;
    const errors: string[] = [];
    for (const documentId of docIds) {
      try {
        const patch: any = {};
        if (courseTarget) {
          if (courseTarget.action === "clear") patch.course = null;
          else if (courseTarget.value) patch.course = courseTarget.value;
        }
        if (lessonTarget) {
          if (lessonTarget.action === "clear") patch.lesson = null;
          else if (lessonTarget.value) patch.lesson = lessonTarget.value;
        }
        if (kpTarget) {
          const current = await strapi.documents(UID).findOne({
            documentId,
            populate: { tags: { populate: { tagGroup: true } } },
          });
          const normalTags = (current?.tags || []).filter(
            (t: any) => t?.tagGroup?.slug !== "knowledge-points",
          );
          if (kpTarget.action === "clear") {
            patch.tags = normalTags.map((t: any) => ({ documentId: t.documentId }));
          } else if (Array.isArray(kpTarget.value) && kpTarget.value.length > 0) {
            const newKp = kpTarget.value.map((d: string) => ({ documentId: d }));
            patch.tags = [...normalTags.map((t: any) => ({ documentId: t.documentId })), ...newKp];
          }
        }
        if (Object.keys(patch).length === 0) {
          success += 1;
          continue;
        }
        await strapi.documents(UID).update({ documentId, data: patch });
        success += 1;
      } catch (e: any) {
        errors.push(`${documentId}: ${e.message || "更新失败"}`);
      }
    }

    return { total: docIds.length, success, errors };
  },

  /**
   * C端开始答题：随机抽取题目 + 积分配置
   * 前置校验：课时内容必须完成才能答题
   */
  async startQuiz(userId: number, lessonDocumentId: string, count: number = 2) {
    // 校验课时是否已完成
    const lesson = await strapi.documents(LESSON_UID).findOne({
      documentId: lessonDocumentId,
      populate: { course: true },
    });

    if (!lesson) {
      const e: any = new Error("课时不存在");
      e.code = "QUIZ_016";
      e.status = 404;
      throw e;
    }

    if (userId) {
      const PROGRESS_UID = "plugin::zhao-course.lesson-progress";
      const progress = await strapi.db.query(PROGRESS_UID).findOne({
        where: { user: userId, lesson: lesson.id },
      });
      if (!progress || !progress.isCompleted) {
        const e: any = new Error("请先完成课时内容再答题");
        e.code = "QUIZ_017";
        e.status = 403;
        throw e;
      }
    }

    // 查询课时下已发布的题目
    const allQuestions = await strapi.documents(UID).findMany({
      filters: { lesson: { documentId: lessonDocumentId }, isPublished: true },
      populate: { course: true, lesson: true },
    });

    const questions = Array.isArray(allQuestions) ? allQuestions : [];

    // 随机抽取
    const shuffled = [...questions].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, count);

    // 隐藏答案和解析（判题时返回）
    const safeQuestions = selected.map((q: any) => ({
      documentId: q.documentId,
      title: q.title,
      type: q.type,
      options: q.options,
      points: q.points || 0,
    }));

    // 课时已在上方查询，直接使用
    const course = lesson?.course || null;

    // 计算积分配置
    const actualCount = selected.length || 1;
    let pointsConfig: any = { enabled: false, perQuestionPoints: 0, pointsType: "none", totalQuestions: actualCount };

    if (course?.enablePoints) {
      if (lesson?.enablePoints && lesson.pointsType === "quiz_points") {
        pointsConfig = { enabled: true, perQuestionPoints: 0, pointsType: "quiz_points", totalQuestions: actualCount };
      } else if (lesson?.enablePoints) {
        const perQ = Math.floor((lesson.points || 0) / actualCount);
        pointsConfig = { enabled: true, perQuestionPoints: perQ, pointsType: "lesson_points", totalQuestions: actualCount };
      } else {
        const perQ = Math.floor((course.points || 0) / actualCount);
        pointsConfig = { enabled: true, perQuestionPoints: perQ, pointsType: "course_points", totalQuestions: actualCount };
      }
    }

    return {
      questions: safeQuestions,
      pointsConfig,
      courseDocumentId: course?.documentId || null,
      channelConfig: course ? {
        channelScope: course.channelScope || "all",
        channelIds: Array.isArray(course.channelIds) ? course.channelIds : [],
        pointChannelId: course.pointChannel?.id ?? course.pointChannel ?? null,
        pointChannelName: course.pointChannel?.name || "",
        allowCrossChannel: course.allowCrossChannel !== false,
      } : null,
      featureFlags: await getFeatureFlagsMap(),
    };
  },

  /**
   * C端判题：验证答案是否正确
   */
  async checkAnswer(quizDocumentId: string, userAnswer: string, userId?: number) {
    const quiz = await strapi.documents(UID).findOne({
      documentId: quizDocumentId,
      populate: { lesson: true, course: true },
    });
    if (!quiz) {
      const e: any = new Error("题目不存在");
      e.code = "QUIZ_015";
      e.status = 404;
      throw e;
    }

    const correctAnswer = quiz.answer || "";
    // 支持多选题：排序后比较
    const normalize = (ans: string) => String(ans || "").split(",").map(s => s.trim()).filter(Boolean).sort().join(",");
    const isCorrect = normalize(userAnswer) === normalize(correctAnswer);

    // 落库本次作答（用户+题目唯一，保留最新结果）：积分结算只认服务端答题记录
    if (userId) {
      try {
        const RECORD_UID = "plugin::zhao-quiz.quiz-record";
        const existingRecord: any = await strapi.db.query(RECORD_UID).findOne({
          where: { user: userId, quiz: (quiz as any).id },
        });
        if (existingRecord) {
          await strapi.db.query(RECORD_UID).update({
            where: { id: existingRecord.id },
            data: { answer: { value: userAnswer }, isCorrect, submittedAt: new Date() },
          });
        } else {
          await strapi.db.query(RECORD_UID).create({
            data: {
              user: userId,
              quiz: (quiz as any).id,
              answer: { value: userAnswer },
              isCorrect,
              course: (quiz as any).course?.id ?? null,
              lesson: (quiz as any).lesson?.id ?? null,
              submittedAt: new Date(),
              scoringStatus: "auto_graded",
              mode: "practice",
              practiceType: "knowledge",
            },
          });
        }
      } catch (recordErr: any) {
        strapi.log.warn(`[zhao-quiz] 作答记录写入失败: ${recordErr.message}`);
      }
    }

    return {
      isCorrect,
      correctAnswer,
      explanation: quiz.explanation || "",
    };
  },

  /**
   * C端领取答题积分
   */
  async claimQuizPoints(userId: number, courseDocumentId: string, totalEarnedPoints: number, lessonDocumentId?: string, selectedChannelId?: number | string, siteDocumentId?: string) {
    const RECORD_UID = "plugin::zhao-point.point-record";

    // 检查是否已领取过该课时的答题积分（按课时维度去重）
    const dedupeSource = lessonDocumentId || courseDocumentId;
    const existing = await strapi.db.query(RECORD_UID).findOne({
      where: { user: userId, action: "quiz_pass", source: dedupeSource },
    });
    if (existing) {
      const e: any = new Error("该课时答题积分已领取");
      e.code = "QUIZ_013";
      e.status = 400;
      throw e;
    }

    // 积分结算以服务端答题记录为准，忽略前端上报的 totalEarnedPoints（防止伪造积分）
    let totalPoints = 0;
    try {
      if (lessonDocumentId) {
        const lessonQuizzes: any[] = await strapi.db.query(UID).findMany({
          where: { lesson: { documentId: lessonDocumentId } },
          select: ["id", "points"],
        });
        const quizIds = (lessonQuizzes || []).map(q => q.id);
        if (quizIds.length > 0) {
          const correctRecords: any[] = await strapi.db
            .query("plugin::zhao-quiz.quiz-record")
            .findMany({
              where: { user: userId, isCorrect: true, quiz: { id: { $in: quizIds } } },
              populate: ["quiz"],
            });
          const seenQuizIds = new Set<number>();
          for (const rec of correctRecords || []) {
            const qid = rec.quiz?.id;
            if (!qid || seenQuizIds.has(qid)) continue;
            seenQuizIds.add(qid);
            totalPoints += Number(rec.quiz?.points || 0);
          }
          // 上限：该课时题库总分，任何重试都无法突破
          const capPoints = (lessonQuizzes || []).reduce((sum, q) => sum + Number(q.points || 0), 0);
          if (totalPoints > capPoints) totalPoints = capPoints;
        }
      }
    } catch (calcErr: any) {
      strapi.log.warn(`[zhao-quiz] 答题积分结算失败: ${calcErr.message}`);
      totalPoints = 0;
    }

    if (totalPoints <= 0) {
      return { pointsEarned: 0 };
    }

    // 读取课程渠道配置（pointChannel + channelIds）
    const course = await strapi.documents("plugin::zhao-course.course").findOne({
      documentId: courseDocumentId,
      populate: { pointChannel: true },
    });
    const channelIds: any[] = Array.isArray(course?.channelIds) ? course.channelIds : [];
    const pointChannelId = course?.pointChannel?.id ?? course?.pointChannel ?? null;

    // 站点渠道（租户渠道兜底）：当前租户站点关联的渠道
    let siteChannelId: number | null = null;
    if (siteDocumentId) {
      try {
        const siteSvc = strapi.plugin("zhao-common")?.service("site-config");
        if (siteSvc?.getAvailableChannels) {
          const siteChannels = await siteSvc.getAvailableChannels(siteDocumentId);
          if (Array.isArray(siteChannels) && siteChannels.length > 0) {
            siteChannelId = siteChannels[0].id ?? null;
          }
        }
      } catch {
        // ignore
      }
    }

    // 用户当前渠道（作为最终兜底：租户/课程无渠道时使用）
    let userChannelId: number | null = null;
    try {
      const channelMemberService = strapi.plugin("zhao-channel")?.service("channel-member");
      if (channelMemberService?.getMyChannel) {
        const myCh = await channelMemberService.getMyChannel(userId);
        userChannelId = myCh?.channel?.id ?? null;
      }
    } catch {
      // ignore
    }

    // 渠道解析优先级：前端选择 → 课程 pointChannel → 站点渠道 → 用户当前渠道兜底
    const finalChannelRaw: number | string | null = selectedChannelId ?? pointChannelId ?? siteChannelId ?? userChannelId;

    // 必传校验：所有渠道来源都为空时报错
    if (!finalChannelRaw) {
      const e: any = new Error("没有可用积分渠道，无法领取积分");
      e.code = "QUIZ_020";
      e.status = 400;
      throw e;
    }

    // specific 模式：基于字符串/documentId 比对 finalChannelRaw ∈ channelIds
    if (course?.channelScope === "specific" && finalChannelRaw) {
      const inScope = channelIds.some((id: any) => String(id) === String(finalChannelRaw));
      if (!inScope) {
        const e: any = new Error("所选渠道不在课程所属渠道范围内");
        e.code = "QUIZ_018";
        e.status = 400;
        throw e;
      }
    }

    // documentId → numeric id 转换（参考 redemption.ts:322-335 范式）
    const resolveChannelNumericId = async (channelId: number | string): Promise<number | null> => {
      const ch = await strapi.db.query("plugin::zhao-channel.channel").findOne({
        where: {
          $or: [
            { id: !isNaN(Number(channelId)) ? Number(channelId) : -1 },
            { documentId: String(channelId) },
          ],
        },
        select: ['id'],
      });
      return ch?.id ?? null;
    };
    const finalChannelId = await resolveChannelNumericId(finalChannelRaw);
    if (!finalChannelId) {
      const e: any = new Error("所选渠道不存在");
      e.code = "QUIZ_021";
      e.status = 400;
      throw e;
    }

    // 使用 earnCustomPoints 发放用户自主领取的积分
    try {
      const pointService = strapi.plugin("zhao-point")?.service("point");
      if (pointService?.earnCustomPoints) {
        await pointService.earnCustomPoints({
          userId,
          action: "quiz_pass",
          points: totalPoints,
          source: dedupeSource,
          remark: `答题获得${totalPoints}积分`,
          channelId: finalChannelId,
          userChannelId: userChannelId ?? undefined,
        } as any);
      }
    } catch (e: any) {
      const err: any = new Error(e.message || "积分发放失败");
      err.code = "QUIZ_014";
      err.status = 400;
      throw err;
    }

    return { pointsEarned: totalPoints };
  },
};
}
