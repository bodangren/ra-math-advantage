import { internalQuery, type QueryCtx } from "./_generated/server";
import { v } from "convex/values";
import nodes from "../curriculum/skill-graph/nodes.json";
import type { Id } from "./_generated/dataModel";
import { activeProfile, dashboardSource } from "./dashboardIntroduction";
import { transferState } from "./transferPractice";
import { publishedVersion } from "./course";
import { sameActivityJson } from "./activities";
import { dashboardChecks } from "../lib/practice/dashboard-checks";
import { PRECALCULUS_PILOT_NODE_ID } from "../lib/learning-evidence/precalc-pilot";
import projection from "../curriculum/skill-graph/projection/practice-v1-activity-map.json";

async function published(ctx: QueryCtx, topic: string) {
  const [unit, order] = topic.split(".").map(Number);
  const [lesson, duplicate] = await ctx.db
    .query("lessons")
    .withIndex("by_unit_and_order", (q) => q.eq("unitNumber", unit).eq("orderIndex", order))
    .take(2);
  return !!lesson && !duplicate && !!(await publishedVersion(ctx, lesson._id));
}

// Match the teacher's recent practice window. A later Guided success never replaces Independent work.
async function recentIndependentMisses(ctx: QueryCtx, userId: Id<"profiles">, now: number) {
  const recent = await ctx.db
    .query("activity_submissions")
    .withIndex("by_user", (q) => q.eq("userId", userId))
    .order("desc")
    .take(100);
  const misses = await Promise.all(
    dashboardChecks.map(async ([nodeId, maxScore, topic]) => {
      // The selected Topic 1.1 interval activity has its own receipt and delivery checks.
      if (nodeId === PRECALCULUS_PILOT_NODE_ID) return null;
      const id = nodeId + ".independent_practice";
      const attempts = recent.filter((row) => row.stableActivityId === id);
      // As in the teacher view, do not infer a result from a tie or an invalid time.
      if (attempts.some((row) => !Number.isSafeInteger(row.submittedAt) || row.submittedAt <= 0))
        return null;
      const latest = Math.max(...attempts.map((row) => row.submittedAt));
      const [s, tied] = attempts.filter((row) => row.submittedAt === latest);
      if (
        !s ||
        tied ||
        s.userId !== userId ||
        s.maxScore !== maxScore ||
        s.score === undefined ||
        !Number.isSafeInteger(s.score) ||
        s.score < 0 ||
        s.score >= maxScore ||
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
      const [row, other] = projection.activities.filter((a) => a.stableActivityId === id);
      const parts: unknown = data?.parts;
      const answers = data?.answers;
      if (
        !row ||
        other ||
        row.nodeId !== nodeId ||
        row.mode !== "independent_practice" ||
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
      const source = dashboardSource(nodeId + ".worked_example");
      const [activity, duplicate] = await ctx.db
        .query("activities")
        .withIndex("by_stable_activity_id", (q) => q.eq("stableActivityId", id))
        .take(2);
      if (
        !source ||
        !activity ||
        duplicate ||
        activity._id !== s.activityId ||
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
      return {
        target: source.topic,
        topic,
        result: {
          nodeId,
          attempt: s.attemptOrdinal,
          score: s.score,
          maxScore,
          feedback: s.feedback,
          ...(s.alternate ? { alternate: true } : {}),
        },
      };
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

export const getDashboardData = internalQuery({
  args: { userId: v.id("profiles") },
  returns: v.any(),
  handler: async (ctx, { userId }) => {
    if (!(await activeProfile(ctx, userId, "student"))) throw new Error("Forbidden");
    const now = new Date();
    const [independentMisses, dueCards, enrollments, earlierCheckRows] = await Promise.all([
      recentIndependentMisses(ctx, userId, now.getTime()),
      ctx.db
        .query("srs_cards")
        .withIndex("by_student_and_due", (q) =>
          q.eq("studentId", userId).lte("dueDate", now.toISOString()),
        )
        .take(100),
      ctx.db
        .query("class_enrollments")
        .withIndex("by_student", (q) => q.eq("studentId", userId))
        .take(100),
      Promise.all(
        dashboardChecks.map(async ([, , topic, , check]) => {
          if (!check) return null;
          const state = await transferState(ctx, userId, check.row);
          return state?.skill.topic === topic && (await published(ctx, topic)) ? check.row : null;
        }),
      ),
    ]);
    const assignments = [];
    for (const enrollment of enrollments.filter((e) => e.status === "active")) {
      const classroom = await ctx.db.get(enrollment.classId);
      if (!classroom || classroom.archived) continue;
      const rows = await ctx.db
        .query("class_lessons")
        .withIndex("by_class_and_lesson", (q) => q.eq("classId", enrollment.classId))
        .take(100);
      for (const row of rows) {
        const lesson = await ctx.db.get(row.lessonId);
        if (lesson)
          assignments.push({
            id: row._id,
            className: classroom.name,
            title: lesson.title,
            topic: `${lesson.unitNumber}.${lesson.orderIndex}`,
          });
      }
    }
    return {
      assignments,
      independentMisses,
      earlierCheckRows: earlierCheckRows.filter((row) => row !== null),
      dueReviews: dueCards.map((card) => ({
        id: card._id,
        title: nodes.nodes.find((n) => n.id === card.objectiveId)?.title ?? card.objectiveId,
        nodeId: card.objectiveId,
        mode: card.problemFamilyId.endsWith(".independent_practice")
          ? "independent_practice"
          : "guided_practice",
        dueDate: card.dueDate,
      })),
    };
  },
});
