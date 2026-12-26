import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { internalMutation, internalQuery, type QueryCtx } from "./_generated/server";
import { activeProfile, assignedStudent, getAuthorizedTeacher } from "./roster";
import { workbookEnrollmentStart } from "./workbookReview";
import { studentGradingGuide } from "../lib/activities/student-grading-guide";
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

async function requiredActivity(ctx: QueryCtx, phaseId: Id<"phase_versions">) {
  const sections = await ctx.db
    .query("phase_sections")
    .withIndex("by_phase_version", (q) => q.eq("phaseVersionId", phaseId))
    .take(20);
  const required = sections.filter(
    (s) => s.sectionType === "activity" && s.content.required === true,
  );
  return required.length === 1
    ? (required[0].content.activityId as Id<"activities"> | undefined)
    : undefined;
}

async function publishedSkill(ctx: QueryCtx, skill: Skill) {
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
  const [guideId, activityId] = await Promise.all([
    requiredActivity(ctx, guided._id),
    requiredActivity(ctx, independent._id),
  ]);
  if (!guideId || !activityId || guideId === activityId || !(await ctx.db.get(guideId))) return;
  const activity = await ctx.db.get(activityId);
  const event = skill.metadata.lessonSlug === "unit-1-lesson-1";
  const notebook = skill.metadata.lessonSlug === "unit-1-lesson-2";
  const component = event
    ? "accounting-equation-event"
    : notebook
      ? "notebook-organizer"
      : "spreadsheet-evaluator";
  if (activity?.componentKey !== component) return;
  return { version: version._id, guided, guideId, activityId, activity, event, notebook };
}

type Lesson = NonNullable<Awaited<ReturnType<typeof publishedSkill>>>;

async function instructionTime(
  ctx: QueryCtx,
  studentId: ProfileId,
  nodeId: string,
  lesson: Lesson,
  now: number,
  enrolledAt: number,
  teacherId?: ProfileId,
) {
  const records = ctx.db
    .query("learning_evidence")
    .withIndex("by_student_node_activity_origin_attempt", (q) =>
      q
        .eq("studentId", studentId)
        .eq("nodeId", nodeId)
        .eq("activityId", lesson.guideId)
        .eq("origin", "teacher_led"),
    );
  for await (const row of records) {
    const ref = row.instruction;
    if (
      row.mode !== "teaching" ||
      !ref ||
      ref.lessonVersionId !== lesson.version ||
      (teacherId && ref.teacherId !== teacherId) ||
      row.occurredAt < enrolledAt ||
      row.occurredAt > now
    )
      continue;
    const teacher = await getAuthorizedTeacher(ctx, ref.teacherId);
    const assigned =
      teacher && (await assignedStudent(ctx, teacher, studentId, { asOf: row.occurredAt }));
    if (assigned?.classId === ref.classId) return row.occurredAt;
  }
}

// The assigned teacher records attendance. This action never creates a grade or practice credit.
export const recordSkillInstruction = internalMutation({
  args: {
    teacherId: v.id("profiles"),
    nodeId: v.string(),
    studentIds: v.array(v.id("profiles")),
    version: v.id("lesson_versions"),
  },
  returns: v.union(v.null(), v.object({ recorded: v.number() })),
  handler: async (ctx, { teacherId, nodeId, studentIds, version }) => {
    if (
      !studentIds.length ||
      studentIds.length > 100 ||
      new Set(studentIds).size !== studentIds.length
    )
      return null;
    const teacher = await getAuthorizedTeacher(ctx, teacherId);
    const skill = businessSkills.find((s) => s.id === nodeId);
    if (!teacher || !skill) return null;
    const lesson = await publishedSkill(ctx, skill);
    if (!lesson || lesson.version !== version) return null;
    const now = Date.now();
    const roster = await Promise.all(
      studentIds.map((id) => assignedStudent(ctx, teacher, id, { asOf: now })),
    );
    if (roster.some((s) => !s)) return null;
    let recorded = 0;
    for (const student of roster) {
      if (
        !student ||
        (await instructionTime(
          ctx,
          student._id,
          nodeId,
          lesson,
          now,
          student.enrolledAt,
          teacherId,
        )) !== undefined
      )
        continue;
      await ctx.db.insert("learning_evidence", {
        studentId: student._id,
        nodeId,
        activityId: lesson.guideId,
        instruction: { classId: student.classId, teacherId, lessonVersionId: version },
        origin: "teacher_led",
        mode: "teaching",
        attemptOrdinal: 1,
        contractVersion: "learning-evidence.v1",
        occurredAt: now,
        createdAt: now,
        idempotencyKey: "instruction:" + student.classId + ":" + version + ":" + student.enrolledAt,
      });
      recorded++;
    }
    return { recorded };
  },
});

async function classwork(
  ctx: QueryCtx,
  studentId: ProfileId,
  skill: Skill,
  enrolledAt: number,
  lesson: Lesson,
  audience: "teacher" | "student",
) {
  const { guided, activity, activityId, event, notebook } = lesson;
  const progress = await ctx.db
    .query("student_progress")
    .withIndex("by_user_and_phase", (q) => q.eq("userId", studentId).eq("phaseId", guided._id))
    .unique();
  // The same published guided step stays complete after a transfer. Only new classwork counts.
  if (progress?.status !== "completed" || !progress.completedAt) return;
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
  const rubric =
    audience === "teacher"
      ? workbook.rubric
      : studentGradingGuide(workbook.rubric, attempt.spreadsheetData).map((rule, i) => ({
          ...rule,
          id: workbook.rubric[i].id,
        }));
  return {
    row,
    pendingAttemptId: workbook.decision ? undefined : attempt._id,
    result: assessClasswork(skill, {
      ...grade,
      rubric,
      finalCriteria: workbook.decision ? workbook.finalCriteria : undefined,
    }),
  };
}

function skillReviews(ctx: QueryCtx, studentId: ProfileId, nodeId: string) {
  return ctx.db
    .query("learning_evidence")
    .withIndex("by_student_node_activity_origin_attempt", (q) =>
      q
        .eq("studentId", studentId)
        .eq("nodeId", nodeId)
        .eq("activityId", reviewKey(nodeId))
        .eq("origin", "mastery_advantage"),
    )
    .order("desc");
}

/** Only the current classwork decision can require revision. Later practice changes retention. */
export function summarizeClassSkills(
  ctx: QueryCtx,
  unit: number,
  students: { _id: ProfileId; enrolledAt: number }[],
  now?: number,
) {
  const skills = businessSkills.filter((skill) => Number(skill.metadata.module) === unit);
  return Promise.all(
    skills.map(async (skill) => {
      const lesson = await publishedSkill(ctx, skill);
      const sources = await Promise.all(
        students.map(
          (student) =>
            lesson && classwork(ctx, student._id, skill, student.enrolledAt, lesson, "teacher"),
        ),
      );
      // Read one check per eligible student. Only a miss needs an instruction lookup.
      const missed = await Promise.all(
        sources.map(async (source, index) => {
          if (!lesson || now === undefined || source?.result.status !== "introduced") return;
          const { _id, enrolledAt } = students[index];
          const latest = await skillReviews(ctx, _id, skill.id).first();
          if (
            latest?.mode !== "independent_practice" ||
            latest.gradedEvidence?.isCorrect !== false ||
            latest.occurredAt <= source.result.at ||
            latest.occurredAt < enrolledAt ||
            latest.occurredAt > now
          )
            return;
          const taughtAt = await instructionTime(ctx, _id, skill.id, lesson, now, enrolledAt);
          if (taughtAt !== undefined && latest.occurredAt > taughtAt) return _id;
        }),
      );
      const revise: ProfileId[] = [];
      const unscored: ProfileId[] = [];
      const pending: {
        studentId: ProfileId;
        pendingAttemptId?: Id<"spreadsheet_submission_attempts">;
      }[] = [];
      sources.forEach((source, index) => {
        const studentId = students[index]._id;
        if (source?.result.status === "revise") revise.push(studentId);
        if (source?.result.status === "unscored") unscored.push(studentId);
        if (source?.result.status === "pending") {
          pending.push({ studentId, pendingAttemptId: source.pendingAttemptId });
        }
      });
      return {
        nodeId: skill.id,
        title: skill.title,
        lesson: Number(skill.metadata.lesson),
        teachingVersion: lesson?.version,
        missed: missed.filter((id) => id !== undefined),
        revise,
        unscored,
        pending,
      };
    }),
  );
}

async function savedCheck(
  ctx: QueryCtx,
  studentId: ProfileId,
  key: string,
  ordinal: number,
  submissionId: Id<"activity_submissions">,
) {
  const saved = await ctx.db.get(submissionId);
  if (
    saved?.userId === studentId &&
    saved.stableActivityId === key &&
    saved.attemptOrdinal === ordinal
  )
    return saved;
}

async function loadUnit(
  ctx: QueryCtx,
  studentId: ProfileId,
  unit: number,
  now: number,
  enrolledAt: number,
  teacherId?: ProfileId,
) {
  const skills = businessSkills.filter((skill) => Number(skill.metadata.module) === unit);
  const audience = teacherId ? "teacher" : "student";
  const records = await Promise.all(
    skills.map(async (skill) => {
      const lesson = await publishedSkill(ctx, skill);
      const source =
        lesson && (await classwork(ctx, studentId, skill, enrolledAt, lesson, audience));
      // Co-teachers see the same review schedule for the period they share with the student.
      const taughtAt =
        lesson && (await instructionTime(ctx, studentId, skill.id, lesson, now, enrolledAt));
      const result = source?.result ?? assessClasswork(skill);
      // Classwork can open practice. Only later reviews count toward mastery.
      if (result.status === "introduced") {
        if (taughtAt === undefined) result.status = "awaiting_instruction";
        else result.at = Math.max(taughtAt, result.at);
      }
      const current = await skillReviews(ctx, studentId, skill.id).take(100);
      const ordinal = (current[0]?.attemptOrdinal ?? 0) + 1;
      const history = current
        .filter(
          (r) =>
            r.occurredAt >= enrolledAt &&
            r.mode === "independent_practice" &&
            r.gradedEvidence?.isCorrect !== undefined,
        )
        .reverse()
        .map((r) => ({ at: r.occurredAt, correct: r.gradedEvidence?.isCorrect === true }));
      const progress = skillProgress(skill, result, history, now);
      if (taughtAt !== undefined) progress.taughtAt = taughtAt;
      if (teacherId && lesson) progress.teachingVersion = lesson.version;
      if (teacherId && progress.status === "pending" && source?.pendingAttemptId)
        progress.pendingAttemptId = source.pendingAttemptId;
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
    v.literal("awaiting_instruction"),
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
  teachingVersion: v.optional(v.string()),
  pendingAttemptId: v.optional(v.string()),
  taughtAt: v.optional(v.number()),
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
  remediation: v.optional(v.string()),
  missedCheck: v.optional(v.object({ prompt: v.string(), selectedAnswer: v.string() })),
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
    const records = await loadUnit(ctx, studentId, unit, now, enrollment ?? 0, teacherId);
    const skills = await Promise.all(
      records.map(async ({ progress, ordinal, available, latest }) => {
        if (!enabled) delete progress.teachingVersion;
        // Show the saved explanation only between the missed check and the next independent task.
        if (
          progress.status === "practicing" &&
          latest?.submissionId &&
          latest.mode === "independent_practice" &&
          latest.gradedEvidence?.isCorrect === false &&
          latest.occurredAt === progress.history.at(-1)?.at
        ) {
          const saved = await savedCheck(
            ctx,
            studentId,
            reviewKey(progress.nodeId),
            ordinal - 1,
            latest.submissionId,
          );
          if (saved?.feedback) {
            progress.remediation = saved.feedback;
            const { prompt, selectedAnswer } = saved.submissionData.artifact ?? {};
            if (typeof prompt === "string" && typeof selectedAnswer === "string")
              progress.missedCheck = { prompt, selectedAnswer };
          }
        }
        if (!allow || !available) return progress;
        const { prompt, choices } = buildSkillReview(progress.nodeId, ordinal);
        return { ...progress, question: { prompt, choices, ordinal } };
      }),
    );
    return { enabled, skills };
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
    const { latest, available } = entry;
    const key = reviewKey(nodeId);
    if (ordinal < entry.ordinal) {
      const receipt =
        latest?.attemptOrdinal === ordinal
          ? latest
          : await ctx.db
              .query("learning_evidence")
              .withIndex("by_student_node_activity_origin_attempt", (q) =>
                q
                  .eq("studentId", studentId)
                  .eq("nodeId", nodeId)
                  .eq("activityId", key)
                  .eq("origin", "mastery_advantage")
                  .eq("attemptOrdinal", ordinal),
              )
              .unique();
      if (
        !receipt?.submissionId ||
        receipt.occurredAt < start ||
        receipt.mode !== "independent_practice" ||
        receipt.gradedEvidence?.isCorrect === undefined
      )
        return null;
      const saved = await savedCheck(ctx, studentId, key, ordinal, receipt.submissionId);
      return saved?.submissionData.answers.choice === choice && saved.feedback
        ? { correct: receipt.gradedEvidence.isCorrect, explanation: saved.feedback }
        : null;
    }
    if (!available || ordinal !== entry.ordinal) return null;
    const check = buildSkillReview(nodeId, ordinal);
    const correct = check.correctIndex === choice;
    const outcome = { correct, explanation: check.explanation };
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
        // A choice index cannot recover the original text after a question changes.
        ...(!correct && {
          artifact: { prompt: check.prompt, selectedAnswer: check.choices[choice] },
        }),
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
