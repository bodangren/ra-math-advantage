import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { internalMutation, internalQuery, type QueryCtx } from "./_generated/server";
import { activeProfile, assignedStudent, getAuthorizedTeacher } from "./roster";
import { workbookEnrollmentStart } from "./workbookReview";
import { resolveLatestPublishedLessonVersion } from "../lib/progress/published-curriculum";
import {
  applyPrerequisites,
  assessClasswork,
  businessSkills,
  skillProgress,
} from "../lib/learning-evidence/skill-progress";
import { buildSkillReview } from "../lib/practice/skill-review";

type Skill = (typeof businessSkills)[number];
type ProfileId = Id<"profiles">;
const reviewKey = (id: string) => "bm2-review-" + id;

// Use the published independent activity. Never infer an activity from its display title.
async function classwork(ctx: QueryCtx, studentId: ProfileId, skill: Skill, enrolledAt: number) {
  const lesson = await ctx.db
    .query("lessons")
    .withIndex("by_slug", (q) => q.eq("slug", skill.metadata.lessonSlug))
    .unique();
  if (
    !lesson ||
    lesson.unitNumber !== Number(skill.metadata.module) ||
    lesson.orderIndex !== Number(skill.metadata.lesson)
  )
    return;
  const versions = await ctx.db
    .query("lesson_versions")
    .withIndex("by_lesson", (q) => q.eq("lessonId", lesson._id))
    .order("desc")
    .take(20);
  const version = resolveLatestPublishedLessonVersion(versions);
  if (!version) return;
  const phases = await ctx.db
    .query("phase_versions")
    .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", version._id))
    .take(12);
  const guided = phases.find((p) => p.phaseNumber === 3);
  const independent = phases.find((p) => p.phaseNumber === 4);
  if (!guided || !independent) return;
  const progress = await ctx.db
    .query("student_progress")
    .withIndex("by_user_and_phase", (q) => q.eq("userId", studentId).eq("phaseId", guided._id))
    .unique();
  if (progress?.status !== "completed" || !progress.completedAt) return;
  const sections = await ctx.db
    .query("phase_sections")
    .withIndex("by_phase_version", (q) => q.eq("phaseVersionId", independent._id))
    .take(20);
  const activityId = sections.find((s) => s.sectionType === "activity")?.content.activityId as
    | Id<"activities">
    | undefined;
  if (!activityId) return;
  const activity = await ctx.db.get(activityId);
  const event = skill.metadata.lessonSlug === "unit-1-lesson-1";
  const notebook = skill.metadata.lessonSlug === "unit-1-lesson-2";
  const component = event
    ? "accounting-equation-event"
    : notebook
      ? "notebook-organizer"
      : "spreadsheet-evaluator";
  if (activity?.componentKey !== component) return;
  const submissions = await ctx.db
    .query("activity_submissions")
    .withIndex("by_user_and_activity", (q) =>
      q.eq("userId", studentId).eq("activityId", activityId),
    )
    .order("desc")
    .take(12);
  const row = submissions.find(
    (s) =>
      s.submissionData.status !== "draft" &&
      s.submittedAt >= enrolledAt &&
      s.submittedAt >= progress.completedAt!,
  );
  if (
    !row ||
    row.submissionData.mode !== (event || notebook ? "independent_practice" : "assessment")
  )
    return;
  const grade = {
    status: row.submissionData.status,
    gradedAt: row.gradedAt,
    gradedBy: row.gradedBy,
    score: row.score,
    maxScore: row.maxScore,
  };
  if (event || notebook) {
    const explained = row.submissionData.parts.some(
      (p) => p.partId === "explanation" && p.isCorrect === true,
    );
    return { row, result: assessClasswork(skill, { ...grade, explained }) };
  }
  if (!activity.props.teacherReview || !row.attemptOrdinal) return;
  const attempt = await ctx.db
    .query("spreadsheet_submission_attempts")
    .withIndex("by_student_activity_attempt", (q) =>
      q
        .eq("studentId", studentId)
        .eq("activityId", activityId)
        .eq("attemptNumber", row.attemptOrdinal!),
    )
    .unique();
  const workbook = attempt?.workbook;
  if (!workbook || workbook.submissionId !== row._id || attempt.submittedAt !== row.submittedAt)
    return;
  return {
    row,
    result: assessClasswork(skill, {
      ...grade,
      rubric: workbook.rubric,
      finalCriteria: workbook.decision ? workbook.finalCriteria : undefined,
    }),
  };
}

async function loadUnit(
  ctx: QueryCtx,
  studentId: ProfileId,
  unit: number,
  now: number,
  enrolledAt: number,
) {
  const skills = businessSkills.filter((skill) => Number(skill.metadata.module) === unit);
  const records = await Promise.all(
    skills.map(async (skill) => {
      const source = await classwork(ctx, studentId, skill, enrolledAt);
      const reviews = await ctx.db
        .query("learning_evidence")
        .withIndex("by_student_node_origin_occurred_at", (q) =>
          q.eq("studentId", studentId).eq("nodeId", skill.id).eq("origin", "mastery_advantage"),
        )
        .order("desc")
        .take(100);
      const current = reviews.filter((r) => r.activityId === reviewKey(skill.id));
      const ordinal = (current[0]?.attemptOrdinal ?? 0) + 1;
      const history = current
        .filter((r) => r.occurredAt >= enrolledAt)
        .reverse()
        .map((r) => ({ at: r.occurredAt, correct: r.gradedEvidence?.isCorrect === true }));
      const progress = skillProgress(skill, source?.result ?? assessClasswork(skill), history, now);
      return { progress, ordinal, source, latest: current[0] };
    }),
  );
  const rows = applyPrerequisites(records.map((r) => r.progress));
  return records.map((r, i) => {
    const progress = rows[i];
    const available =
      !progress.gaps.length &&
      (progress.status === "introduced" || progress.status === "due") &&
      now > (r.source?.result.at ?? now) &&
      r.ordinal <= 1_000_000;
    return { ...r, progress, available };
  });
}

const progressValidator = v.object({
  nodeId: v.string(),
  title: v.string(),
  lessonSlug: v.string(),
  lesson: v.number(),
  status: v.union(
    v.literal("unseen"),
    v.literal("pending"),
    v.literal("unscored"),
    v.literal("revise"),
    v.literal("introduced"),
    v.literal("practicing"),
    v.literal("mastered"),
    v.literal("due"),
  ),
  gaps: v.array(v.string()),
  criteria: v.array(
    v.object({
      description: v.string(),
      points: v.number(),
      maxPoints: v.number(),
      missing: v.boolean(),
    }),
  ),
  dueAt: v.union(v.number(), v.null()),
  retention: v.union(v.number(), v.null()),
  history: v.array(v.object({ at: v.number(), correct: v.boolean() })),
  question: v.optional(
    v.object({ ordinal: v.number(), prompt: v.string(), choices: v.array(v.string()) }),
  ),
});
export const getSkillProgress = internalQuery({
  args: {
    studentId: v.id("profiles"),
    teacherId: v.optional(v.id("profiles")),
    unit: v.number(),
    now: v.number(),
    enabled: v.boolean(),
  },
  returns: v.union(
    v.null(),
    v.object({ enabled: v.boolean(), skills: v.array(progressValidator) }),
  ),
  handler: async (ctx, { studentId, teacherId, unit, enabled, now }) => {
    let start = 0;
    if (teacherId) {
      const teacher = await getAuthorizedTeacher(ctx, teacherId);
      const assigned = teacher && (await assignedStudent(ctx, teacher, studentId, { asOf: now }));
      if (!assigned) return null;
      start = assigned.enrolledAt;
    } else if ((await activeProfile(ctx, studentId))?.role !== "student") return null;
    const enrollment = teacherId
      ? start
      : await workbookEnrollmentStart(ctx, undefined, studentId, now);
    const allow = enabled && !teacherId && enrollment !== null;
    const records = await loadUnit(ctx, studentId, unit, now, enrollment ?? 0);
    return {
      enabled,
      skills: records.map(({ progress, ordinal, available }) => {
        if (!allow || !available) return progress;
        const { prompt, choices } = buildSkillReview(progress.nodeId, ordinal);
        return { ...progress, question: { prompt, choices, ordinal } };
      }),
    };
  },
});

export const recordSkillReview = internalMutation({
  args: {
    studentId: v.id("profiles"),
    nodeId: v.string(),
    ordinal: v.number(),
    choice: v.number(),
  },
  returns: v.union(v.null(), v.object({ correct: v.boolean(), explanation: v.string() })),
  handler: async (ctx, { studentId, nodeId, ordinal, choice }) => {
    const now = Date.now();
    const skill = businessSkills.find((n) => n.id === nodeId);
    if (
      !skill ||
      !Number.isInteger(choice) ||
      choice < 0 ||
      choice >= 4 ||
      !Number.isInteger(ordinal) ||
      ordinal < 1 ||
      ordinal > 1_000_000
    )
      return null;
    const start = await workbookEnrollmentStart(ctx, undefined, studentId, now);
    if (start === null) return null;
    const records = await loadUnit(ctx, studentId, Number(skill.metadata.module), now, start);
    const entry = records.find((r) => r.progress.nodeId === nodeId);
    if (!entry?.source) return null;
    const { latest, available, source } = entry;
    const check = buildSkillReview(nodeId, ordinal);
    const correct = check.correctIndex === choice;
    const outcome = { correct, explanation: check.explanation };
    if (latest?.attemptOrdinal === ordinal && latest.submissionId) {
      const saved = await ctx.db.get(latest.submissionId);
      return saved?.userId === studentId && saved.submissionData.answers.choice === choice
        ? {
            correct: latest.gradedEvidence?.isCorrect === true,
            explanation: saved.feedback ?? check.explanation,
          }
        : null;
    }
    if (!available || ordinal !== entry.ordinal) return null;
    const key = reviewKey(nodeId);
    // Keep retrieval separate from graded assignments, their limits and the course gradebook.
    let activityId = (
      await ctx.db
        .query("activities")
        .withIndex("by_stable_activity_id", (q) => q.eq("stableActivityId", key))
        .unique()
    )?._id;
    activityId ??= await ctx.db.insert("activities", {
      componentKey: "business-skill-review",
      stableActivityId: key,
      displayName: skill.title,
      props: {},
      createdAt: now,
      updatedAt: now,
    });
    const idempotencyKey = key + ":" + ordinal;
    const score = correct ? 1 : 0;
    const submissionId = await ctx.db.insert("activity_submissions", {
      userId: studentId,
      activityId,
      stableActivityId: key,
      masteryContractVersion: "learning-evidence.v1",
      attemptOrdinal: ordinal,
      idempotencyKey,
      score,
      maxScore: 1,
      feedback: check.explanation,
      submittedAt: now,
      gradedAt: now,
      createdAt: now,
      updatedAt: now,
      submissionData: {
        contractVersion: "practice.v1",
        activityId: key,
        mode: "independent_practice",
        status: "graded",
        attemptNumber: ordinal,
        submittedAt: new Date(now).toISOString(),
        answers: { choice },
        parts: [{ partId: "choice", rawAnswer: choice, isCorrect: correct, score, maxScore: 1 }],
      },
    });
    const common = {
      studentId,
      nodeId,
      contractVersion: "learning-evidence.v1" as const,
      createdAt: now,
      mode: "independent_practice" as const,
    };
    if (!latest || latest.occurredAt <= source.result.at) {
      await ctx.db.insert("learning_evidence", {
        ...common,
        submissionId: source.row._id,
        activityId: source.row.activityId,
        attemptOrdinal: source.row.attemptOrdinal ?? 1,
        origin: "teacher_led",
        occurredAt: source.result.at,
        idempotencyKey: "lesson:" + source.row._id + ":" + source.result.at,
      });
    }
    await ctx.db.insert("learning_evidence", {
      ...common,
      submissionId,
      activityId: key,
      attemptOrdinal: ordinal,
      origin: "mastery_advantage",
      occurredAt: now,
      gradedEvidence: { isCorrect: correct, score, maxScore: 1 },
      idempotencyKey,
    });
    return outcome;
  },
});
