import { internalQuery, type QueryCtx } from "../_generated/server";
import { v } from "convex/values";
import nodes from "../../curriculum/precalc/skill-graph/nodes.json";
import type { Doc, Id } from "../_generated/dataModel";
import { activeProfile, dashboardSource } from "./dashboardIntroduction";
import { recentTransferPractice, transferState } from "./transferPractice";
import { learnerLessons, publishedVersion, recentPrecalcSubmissions } from "./course";
import { sameActivityJson } from "./activities";
import { canUpdatePracticeReview, safePracticeVariant } from "./learningEvidence";
import { dashboardChecks } from "../../lib/precalc/practice/dashboard-checks";
import { PRECALCULUS_PILOT_NODE_ID } from "../../lib/precalc/learning-evidence/precalc-pilot";
import projection from "../../curriculum/precalc/skill-graph/projection/practice-v1-activity-map.json";

async function published(ctx: QueryCtx, topic: string) {
  const [unit, order] = topic.split(".").map(Number);
  const [lesson, duplicate] = await ctx.db
    .query("lessons")
    .withIndex("by_course_unit_order", (q) =>
      q.eq("courseKey", "precalc").eq("unitNumber", unit).eq("orderIndex", order),
    )
    .take(2);
  return !!lesson && !duplicate && !!(await publishedVersion(ctx, lesson._id));
}

// Match the teacher's recent practice window. A later Guided success never replaces Independent work.
async function recentIndependentMisses(
  ctx: QueryCtx,
  userId: Id<"profiles">,
  now: number,
  recent: Doc<"activity_submissions">[],
  lessonTopic?: string,
) {
  const misses = await Promise.all(
    dashboardChecks.map(async ([nodeId, maxScore, topic]) => {
      // The selected Topic 1.1 interval activity has its own receipt and delivery checks.
      if (
        nodeId === PRECALCULUS_PILOT_NODE_ID ||
        (lessonTopic && !nodeId.startsWith(`math.precalc.skill.${lessonTopic}.`))
      )
        return null;
      const id = nodeId + ".independent_practice";
      const attempts = recent.filter((row) => row.stableActivityId === id);
      // As in the teacher view, do not infer a result from a tie or an invalid time.
      if (attempts.some((row) => !Number.isSafeInteger(row.submittedAt) || row.submittedAt <= 0))
        return null;
      if (!attempts.length) return null;
      const [row, other] = projection.activities.filter((a) => a.stableActivityId === id);
      if (!row || other || row.nodeId !== nodeId || row.mode !== "independent_practice")
        return null;
      const latestScore = (items: typeof attempts) => {
        const latest = Math.max(...items.map((row) => row.submittedAt));
        const [s, tied] = items.filter((row) => row.submittedAt === latest);
        if (
          !s ||
          tied ||
          s.userId !== userId ||
          s.maxScore !== maxScore ||
          s.score === undefined ||
          !Number.isSafeInteger(s.score) ||
          s.score < 0 ||
          s.score > maxScore ||
          s.submittedAt > now ||
          s.gradedAt !== s.submittedAt ||
          s.gradedBy !== undefined ||
          !s.attemptOrdinal ||
          !Number.isSafeInteger(s.attemptOrdinal) ||
          s.attemptOrdinal < 1 ||
          typeof s.feedback !== "string" ||
          !s.feedback.trim() ||
          s.masteryContractVersion !== "learning-evidence.v1"
        )
          return null;
        const data = s.submissionData;
        const parts: unknown = data?.parts;
        const answers = data?.answers;
        if (
          data?.activityId !== id ||
          data.mode !== row.mode ||
          data.contractVersion !== "practice.v1" ||
          data.status !== "graded" ||
          data.attemptNumber !== s.attemptOrdinal ||
          typeof data.submittedAt !== "string" ||
          Date.parse(data.submittedAt) !== s.submittedAt ||
          !answers ||
          typeof answers !== "object" ||
          Array.isArray(answers) ||
          Object.keys(answers).length !== maxScore ||
          !Array.isArray(parts) ||
          parts.length !== maxScore ||
          row.gradingConfig.partIds?.length !== maxScore ||
          !row.gradingConfig.partIds.every(
            (partId, i) =>
              parts[i]?.partId === partId &&
              Object.hasOwn(answers, partId) &&
              parts[i].rawAnswer != null &&
              sameActivityJson(parts[i].rawAnswer, answers[partId]) &&
              typeof parts[i].isCorrect === "boolean" &&
              parts[i].score === Number(parts[i].isCorrect) &&
              parts[i].maxScore === 1,
          ) ||
          parts.filter((p) => p.isCorrect).length !== s.score
        )
          return null;
        return {
          activityId: s.activityId,
          result: {
            nodeId,
            attempt: s.attemptOrdinal,
            score: s.score,
            maxScore,
            feedback: s.feedback,
            ...(s.alternate ? { alternate: true } : {}),
          },
        };
      };
      const latest = latestScore(attempts);
      if (!latest) return null;
      // A full Form B score leaves the regular miss on the dashboard. The lesson
      // still uses the latest attempt to choose which form to open.
      const miss =
        !lessonTopic && latest.result.alternate && latest.result.score === maxScore
          ? latestScore(attempts.filter((item) => !item.alternate))
          : latest;
      if (!miss || miss.result.score === maxScore || miss.activityId !== latest.activityId)
        return null;
      const source = dashboardSource(nodeId + ".worked_example");
      const [activity, duplicate] = await ctx.db
        .query("activities")
        .withIndex("by_stable_activity_id", (q) => q.eq("stableActivityId", id))
        .take(2);
      if (
        !source ||
        !activity ||
        duplicate ||
        activity._id !== miss.activityId ||
        activity.componentKey !== row.rendererKey ||
        activity.approval?.status === "rejected" ||
        activity.approval?.status === "needs_changes" ||
        !sameActivityJson(activity.props, row.props) ||
        !sameActivityJson(activity.gradingConfig, {
          generatorKey: source.generatorKey,
          variantSeed: 2,
        })
      )
        return null;
      return { target: source.topic, topic, result: miss.result };
    }),
  );
  // A topic can have several missed skills. Read each lesson once.
  const candidates = misses.filter((m) => m !== null);
  const topics = [...new Set(candidates.flatMap((m) => [m.target, m.topic]))];
  const visible = await Promise.all(
    topics.map(async (topic) => ((await published(ctx, topic)) ? topic : null)),
  );
  return candidates
    .filter((m) => visible.includes(m.target) && visible.includes(m.topic))
    .map((m) => m.result);
}

async function duePracticeCards(ctx: QueryCtx, userId: Id<"profiles">, now: Date) {
  const limit = 100;
  const cutoff = now.toISOString();
  const due = await ctx.db
    .query("srs_cards")
    .withIndex("by_student_and_due", (q) => q.eq("studentId", userId).lte("dueDate", cutoff))
    .take(limit);
  if (due.length < limit) return due;

  // Earlier reviews in other courses can fill the entire list.
  const cards = await Promise.all(
    dashboardChecks.map(([nodeId]) =>
      ctx.db
        .query("srs_cards")
        .withIndex("by_student_and_objective", (q) =>
          q.eq("studentId", userId).eq("objectiveId", nodeId),
        )
        .take(limit),
    ),
  );
  return cards
    .flat()
    .filter((card) => card.dueDate <= cutoff)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a._creationTime - b._creationTime)
    .slice(0, limit);
}

export const getDashboardData = internalQuery({
  args: {
    userId: v.id("profiles"),
    includeSkillChecks: v.optional(v.boolean()),
    lessonTopic: v.optional(v.string()),
  },
  returns: v.any(),
  handler: async (ctx, { userId, includeSkillChecks, lessonTopic }) => {
    if (!(await activeProfile(ctx, userId, "student"))) throw new Error("Forbidden");
    const now = new Date();
    // A lesson only needs its correction forms and earlier checks.
    const [recent, checks] = await Promise.all([
      recentPrecalcSubmissions(ctx, userId),
      Promise.all(
        dashboardChecks.map(async ([nodeId, , topic, , check]) => {
          if (!check || (lessonTopic && !nodeId.startsWith(`math.precalc.skill.${lessonTopic}.`)))
            return null;
          const state = await transferState(ctx, userId, check.row);
          const activityId =
            state?.skill.topic === topic && (await published(ctx, topic)) ? state.item._id : null;
          return { row: check.row, activityId };
        }),
      ),
    ]);
    const earlierChecks = checks.filter((item) => item !== null);
    const earlierCheckRows = earlierChecks.flatMap(({ row, activityId }) =>
      activityId ? [row] : [],
    );
    const independentMisses = await recentIndependentMisses(
      ctx,
      userId,
      now.getTime(),
      recent,
      lessonTopic,
    );
    if (lessonTopic) return { independentMisses, earlierCheckRows };
    const [dueCards, { lessons, assignments, next }] = await Promise.all([
      duePracticeCards(ctx, userId, now),
      learnerLessons(ctx, userId, now.getTime()),
    ]);
    const practice = includeSkillChecks
      ? await recentTransferPractice(
          ctx,
          recent,
          now.getTime(),
          new Set(lessons.map((lesson) => lesson.topic)),
          earlierChecks,
        )
      : { transferMisses: [], transferSteps: [] };
    return {
      assignments,
      firstUnfinished: next ? { topic: next.topic, title: next.title } : null,
      independentMisses,
      ...practice,
      earlierCheckRows,
      dueReviews: dueCards.flatMap((card) => {
        const nodeId = card.objectiveId;
        if (
          !dashboardChecks.some(([id]) => id === nodeId) ||
          !(Date.parse(card.dueDate) <= now.getTime())
        )
          return [];
        const node = nodes.nodes.find((n) => n.id === nodeId);
        const variant = safePracticeVariant(card);
        const mode = (["guided_practice", "independent_practice"] as const).find(
          (mode) => variant === `${nodeId}.${mode}`,
        );
        // The earlier check may belong to a different topic from this skill.
        const topic = nodeId.split(".").slice(3, 5).join(".");
        if (!node || !mode || !lessons.some((l) => l.topic === topic)) return [];
        return [
          {
            id: card._id,
            title: node.title,
            nodeId,
            mode,
            dueDate: card.dueDate,
            topic,
            canUpdate: canUpdatePracticeReview(variant),
          },
        ];
      }),
    };
  },
});
