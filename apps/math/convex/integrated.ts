import { ConvexError, v, type Infer } from "convex/values";
import { numericAnswer, practiceSubmissionEnvelopeSchema } from "@math-platform/practice-core";
import { activeParentLinks } from "./parent/links";
import { internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import {
  internalQuery,
  internalMutation,
  type QueryCtx,
  type MutationCtx,
} from "./_generated/server";
import { courseLessons, lessonByCourseAndSlug } from "./lib/courses";
import {
  findIndependentWork,
  independentScore,
  type IndependentScore,
} from "./lib/independent_work";
import type { getTeacherGradebookDataHandler } from "./teacher";
import { independentLesson, independentTarget } from "../lib/courses/independent";
import type { Lesson11PublicProps } from "../lib/activities/lesson-1-1-practice";
import { lessonPractice } from "../lib/courses/im1/lesson-practice";
import { matchesNumericAnswer } from "../lib/courses/im2/practice/question";
import { activeLessonAssignments } from "./teacher/content_authoring";
import {
  checkpoint,
  gradeCheckpoint,
  reviewFor,
  type IntegratedKey,
  type Stage,
} from "../lib/courses/checkpoints";

const request = v.object({
  courseKey: v.union(v.literal("im1"), v.literal("im2")),
  profileId: v.id("profiles"),
  lessonSlug: v.string(),
});
type Scope = Infer<typeof request>;
type StageResult = {
  stage: Stage | "solved";
  prompt: string;
  feedback: string;
  ordinal: number;
  lastAnswer?: string;
  source?: string;
};
type Current = { publicState: StageResult; initial: string; hint: boolean };

// IM2 7.2 accepted precise decimals before the prompt required a fraction.
const earlierQuestion =
  "A code consists of one letter from A, B and C followed by one digit from 0, 1, 2 and 3. Select a code at random. All codes are equally likely. What is the probability that the letter is A and the digit is even?";
function earlierProbabilityPrompt(course: IntegratedKey, slug: string, prompt: unknown) {
  return course === "im2" && slug === "module-7-lesson-2" && prompt === earlierQuestion;
}

function matchesCheckpointPrompt(course: IntegratedKey, slug: string, prompt: unknown) {
  const current = checkpoint(course, slug).prompt;
  return (
    prompt === current ||
    (current === earlierQuestion + " Enter a fraction." &&
      earlierProbabilityPrompt(course, slug, prompt))
  );
}

function savedState(
  course: IntegratedKey,
  slug: string,
  row: Doc<"activity_submissions"> | null,
): Current {
  const { prompt } = checkpoint(course, slug);
  if (!row)
    return {
      initial: "",
      hint: false,
      publicState: { stage: "checkpoint", ordinal: 0, prompt, feedback: "" },
    };
  const { artifact, answers } = row.submissionData;
  const stage = artifact?.next;
  const ordinal = row.attemptOrdinal;
  if (
    !ordinal ||
    typeof answers.response !== "string" ||
    typeof artifact?.initial !== "string" ||
    !["checkpoint", "step", "retry", "solved"].includes(stage)
  )
    throw new ConvexError("stale");
  const guide = reviewFor(course, slug, artifact.initial);
  const solvedEarlier =
    stage === "solved" &&
    artifact.stage === "checkpoint" &&
    earlierProbabilityPrompt(course, slug, artifact.prompt);
  return {
    initial: artifact.initial,
    hint: artifact.hint === true,
    publicState: {
      ordinal,
      stage,
      lastAnswer: answers.response,
      feedback: row.feedback ?? "",
      prompt:
        stage === "step"
          ? guide.step.prompt
          : stage === "retry"
            ? guide.retry.prompt
            : solvedEarlier
              ? earlierQuestion
              : prompt,
      ...(stage === "step" && { source: guide.source }),
    },
  };
}

export async function publishedCheckpoint(
  ctx: QueryCtx,
  courseKey: IntegratedKey,
  lesson: Doc<"lessons">,
) {
  if (lesson.courseKey !== courseKey) return null;
  const lessonSlug = lesson.slug;
  const versions = await ctx.db
    .query("lesson_versions")
    .withIndex("by_lesson", (q) => q.eq("lessonId", lesson._id))
    .take(32);
  const [version, conflict] = versions.filter((v) => v.status === "published" && !v.teacherId);
  if (
    !version ||
    conflict ||
    versions.length === 32 ||
    version.version !== (courseKey === "im1" ? 1 : 2)
  )
    return null;
  const phases = await ctx.db
    .query("phase_versions")
    .withIndex("by_lesson_version_and_phase", (q) => q.eq("lessonVersionId", version._id))
    .take(33);
  const phase = phases.at(-1);
  if (
    phases.length > 32 ||
    phase?.phaseType !== "assessment" ||
    phases.some((p, index) => p.phaseNumber !== index + 1)
  )
    return null;
  const [link, duplicate] = await ctx.db
    .query("phase_sections")
    .withIndex("by_phase_version", (q) => q.eq("phaseVersionId", phase._id))
    .take(2);
  if (
    duplicate ||
    link?.sectionType !== "activity" ||
    !("activityId" in link.content) ||
    link.content.componentKey !== "course-checkpoint"
  )
    return null;
  const activity = await ctx.db.get(link.content.activityId as Id<"activities">);
  if (
    !activity ||
    activity.componentKey !== "course-checkpoint" ||
    !("courseKey" in activity.props) ||
    activity.props.courseKey !== courseKey ||
    activity.props.lessonSlug !== lessonSlug ||
    !matchesCheckpointPrompt(courseKey, lessonSlug, activity.props.prompt) ||
    activity.stableActivityId !==
      `math.${courseKey}.lesson.${lesson.unitNumber}.${lesson.orderIndex}.checkpoint` ||
    activity.srsEligible !== false ||
    activity.masteryNodeId !== undefined
  )
    return null;
  return { version, phase, phases, activity };
}

async function load(ctx: QueryCtx, { courseKey, lessonSlug, profileId }: Scope, write = false) {
  const profile = await ctx.db.get(profileId);
  if (!profile || !["student", "teacher", "admin"].includes(profile.role)) return null;
  const student = profile.role === "student";
  const access: { courseKey: string; status: string }[] = await ctx.runQuery(
    internal.auth.listCourseAccess,
    { profileId },
  );
  const grant = access.find((entry) => entry.courseKey === courseKey);
  if (!grant || (write && (!student || grant.status !== "active"))) return null;
  const lesson = await lessonByCourseAndSlug(ctx, courseKey, lessonSlug);
  if (!lesson) return null;
  if (
    courseKey === "im2" &&
    student &&
    !(await activeLessonAssignments(ctx, profileId, lesson._id, courseKey)).has(lesson._id)
  )
    return { unassigned: true } as const;
  const published = await publishedCheckpoint(ctx, courseKey, lesson);
  if (!published) return null;
  const { version, phase, phases, activity } = published;
  const independent = await findIndependentWork(ctx, lesson, phases);
  const saved = student
    ? await ctx.db
        .query("activity_submissions")
        .withIndex("by_user_and_activity", (q) =>
          q.eq("userId", profileId).eq("activityId", activity._id),
        )
        .order("desc")
        .first()
    : null;
  return {
    lesson,
    version,
    phase,
    phases: phases.filter((p) => p._id !== phase._id && p._id !== independent?.phase._id),
    independent,
    activity,
    student,
    canSave: student && grant.status === "active",
    current: savedState(courseKey, lessonSlug, saved),
  };
}

/** Checks access to IM1 and IM2 Independent work. Returns its phase. Other activities return nothing. */
export async function openIndependentWork(
  ctx: QueryCtx,
  profileId: Id<"profiles">,
  activity: Doc<"activities">,
): Promise<Id<"phase_versions"> | undefined> {
  const target = independentTarget(activity.stableActivityId);
  if (!target) return;
  const data = await load(ctx, { ...target, profileId }, true);
  if (!data || "unassigned" in data || data.independent?.activity._id !== activity._id)
    throw new ConvexError("unavailable");
  return data.independent.phase._id;
}

// Send hints and worked solutions only after the student submits the work.
async function independentLessonWork(
  ctx: QueryCtx,
  { courseKey, lessonSlug, profileId }: Scope,
  activity: Doc<"activities">,
  student: boolean,
) {
  const lesson = independentLesson(courseKey, lessonSlug);
  const row = student
    ? await ctx.db
        .query("activity_submissions")
        .withIndex("by_user_activity_attempt_ordinal", (q) =>
          q.eq("userId", profileId).eq("activityId", activity._id),
        )
        .order("desc")
        .first()
    : null;
  const parts = row?.submissionData.status === "graded" ? row.submissionData.parts : [];
  return {
    activityId: activity._id,
    props: activity.props as Lesson11PublicProps,
    feedback: parts.flatMap(({ partId, isCorrect }) => {
      const question = lesson?.questions.find(({ id }) => id === partId);
      if (!question) return [];
      const { hint, explanation } = question;
      return [{ id: partId, correct: isCorrect === true, hint, explanation }];
    }),
  };
}

async function lessonStandards(ctx: QueryCtx, version: Doc<"lesson_versions">) {
  const links = await ctx.db
    .query("lesson_standards")
    .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", version._id))
    .take(32);
  const standards = [];
  for (const link of links) {
    const row = await ctx.db.get(link.standardId);
    if (row?.isActive)
      standards.push({ code: row.code, description: row.description, primary: link.isPrimary });
  }
  return standards;
}

export const getLesson = internalQuery({
  args: request.fields,
  handler: async (ctx, args) => {
    const data = await load(ctx, args);
    if (!data || "unassigned" in data) return data;
    const { lesson, version, current, canSave } = data;
    const phases = await Promise.all(
      data.phases.map(async (phase) => {
        const sections = await ctx.db
          .query("phase_sections")
          .withIndex("by_phase_version_and_sequence", (q) => q.eq("phaseVersionId", phase._id))
          .take(33);
        if (!sections.length || sections.length > 32) throw new ConvexError("unavailable");
        const progress = await readProgress(ctx, args.profileId, phase._id);
        return {
          phaseNumber: phase.phaseNumber,
          title: phase.title ?? "",
          complete: progress?.status === "completed",
          sections: sections.map((section) => {
            if (section.sectionType !== "text" || !("markdown" in section.content))
              throw new ConvexError("unavailable");
            return section.content.markdown;
          }),
        };
      }),
    );
    const standards = await lessonStandards(ctx, version);
    const independent = data.independent
      ? await independentLessonWork(ctx, args, data.independent.activity, data.student)
      : null;
    return {
      title: lesson.title,
      unit: lesson.unitNumber,
      number: lesson.orderIndex,
      phases,
      standards,
      canSave,
      state: current.publicState,
      independent,
    };
  },
});

function readProgress(ctx: QueryCtx, userId: Id<"profiles">, phaseId: Id<"phase_versions">) {
  return ctx.db
    .query("student_progress")
    .withIndex("by_user_and_phase", (q) => q.eq("userId", userId).eq("phaseId", phaseId))
    .unique();
}
export async function recordProgress(
  ctx: MutationCtx,
  userId: Id<"profiles">,
  phaseId: Id<"phase_versions">,
  completed: boolean,
) {
  const prior = await readProgress(ctx, userId, phaseId);
  if (prior?.status === "completed") return;
  const now = Date.now();
  const fields = completed
    ? { status: "completed" as const, completedAt: now, updatedAt: now }
    : { status: "in_progress" as const, startedAt: prior?.startedAt ?? now, updatedAt: now };
  if (prior) await ctx.db.patch(prior._id, fields);
  else await ctx.db.insert("student_progress", { userId, phaseId, ...fields, createdAt: now });
}
export const completeReading = internalMutation({
  args: { ...request.fields, phaseNumber: v.number() },
  handler: async (ctx, args) => {
    const data = await load(ctx, args, true);
    if (!data || "unassigned" in data) throw new ConvexError("unavailable");
    const phase = data.phases.find((p) => p.phaseNumber === args.phaseNumber);
    if (!phase) throw new ConvexError("unavailable");
    await recordProgress(ctx, args.profileId, phase._id, true);
    return null;
  },
});

function nextStage(stage: Stage, correct: boolean, hint: boolean) {
  if (stage === "checkpoint") return correct ? "solved" : "step";
  if (!correct && !hint) return stage;
  return stage === "step" ? "retry" : "checkpoint";
}

export const submit = internalMutation({
  args: { ...request.fields, ordinal: v.number(), answer: v.string() },
  handler: async (ctx, args) => {
    const data = await load(ctx, args, true);
    if (!data || "unassigned" in data) throw new ConvexError("unavailable");
    const {
      initial,
      hint,
      publicState: { ordinal, stage },
    } = data.current;
    const { courseKey, lessonSlug, answer, profileId } = args;
    if (stage === "solved" || args.ordinal !== ordinal) throw new ConvexError("stale");
    let result;
    try {
      result = gradeCheckpoint(courseKey, lessonSlug, stage, answer, initial);
    } catch (error) {
      throw new ConvexError(
        error instanceof Error && error.message === "Enter a fraction." ? "fraction" : "invalid",
      );
    }
    const { correct, prompt, explanation } = result;
    const first = stage === "checkpoint" ? answer : initial;
    const guide = reviewFor(courseKey, lessonSlug, first);
    const next = nextStage(stage, correct, hint);
    const showHint = next === stage;
    const feedback =
      stage === "checkpoint" && !correct
        ? guide.title
        : showHint
          ? (result.hint ?? "Check this step again.")
          : (correct ? "Correct. " : "Worked step. ") + explanation;
    const now = Date.now();
    const attemptOrdinal = ordinal + 1;
    const activityId = data.activity._id;
    const score = correct ? 1 : 0;
    const submissionData = practiceSubmissionEnvelopeSchema.parse({
      contractVersion: "practice.v1",
      activityId,
      mode: stage === "checkpoint" ? "assessment" : "guided_practice",
      status: "graded",
      attemptNumber: attemptOrdinal,
      submittedAt: new Date(now).toISOString(),
      answers: { response: answer },
      parts: [
        {
          partId: "response",
          rawAnswer: answer,
          isCorrect: correct,
          score,
          maxScore: 1,
          hintsUsed: hint ? 1 : 0,
        },
      ],
      artifact: { stage, prompt, initial: first, next, hint: showHint },
      studentFeedback: feedback,
    });
    const id = await ctx.db.insert("activity_submissions", {
      activityId,
      userId: profileId,
      submissionData,
      attemptOrdinal,
      score,
      maxScore: 1,
      feedback,
      submittedAt: now,
      gradedAt: now,
      createdAt: now,
      updatedAt: now,
    });
    await recordProgress(ctx, profileId, data.phase._id, next === "solved");
    const row = await ctx.db.get(id);
    if (!row) throw new ConvexError("unavailable");
    return savedState(courseKey, lessonSlug, row).publicState;
  },
});

// Read the checkpoint itself. A correct guided step never proves the final answer.
type Outcome = "none" | "open" | "first" | "recovered";
async function outcome(
  ctx: QueryCtx,
  userId: Id<"profiles">,
  activity: Doc<"activities">,
): Promise<Outcome> {
  const read = (direction: "asc" | "desc") =>
    ctx.db
      .query("activity_submissions")
      .withIndex("by_user_and_activity", (q) =>
        q.eq("userId", userId).eq("activityId", activity._id),
      )
      .order(direction)
      .first();
  const first = await read("asc");
  if (!first) return "none";
  function result(row: Doc<"activity_submissions"> | null) {
    if (
      !row ||
      row.userId !== userId ||
      row.activityId !== activity._id ||
      row.gradedAt === undefined ||
      row.maxScore !== 1 ||
      (row.score !== 0 && row.score !== 1)
    )
      return null;
    const { submissionData: data } = row;
    const part = data.parts[0];
    if (
      data.contractVersion !== "practice.v1" ||
      data.status !== "graded" ||
      data.mode !== "assessment" ||
      data.activityId !== activity._id ||
      !row.attemptOrdinal ||
      data.attemptNumber !== row.attemptOrdinal ||
      data.artifact?.stage !== "checkpoint" ||
      !("courseKey" in activity.props) ||
      (data.artifact.prompt !== activity.props.prompt &&
        !matchesCheckpointPrompt(
          activity.props.courseKey,
          activity.props.lessonSlug,
          data.artifact.prompt,
        )) ||
      data.parts.length !== 1 ||
      part.partId !== "response" ||
      part.score !== row.score ||
      part.maxScore !== 1 ||
      part.isCorrect !== (row.score === 1) ||
      data.artifact.next !== (row.score === 1 ? "solved" : "step")
    )
      return null;
    return row.score;
  }
  const initial = result(first);
  if (initial === null || first.attemptOrdinal !== 1) return "none";
  if (initial === 1) return "first";
  const latest = await read("desc");
  return result(latest) === 1 && (latest?.attemptOrdinal ?? 0) > 1 ? "recovered" : "open";
}
export type StudentCheckpoints = {
  canSave: boolean;
  lessons: { slug: string; number: string; title: string; status: Outcome }[];
};

export const studentCheckpoints = internalQuery({
  args: request.pick("courseKey", "profileId").fields,
  handler: async (ctx, { profileId, courseKey }): Promise<StudentCheckpoints | null> => {
    const student = await ctx.db.get(profileId);
    if (student?.role !== "student" || student.metadata?.isDeactivated) return null;
    const access: { courseKey: string; status: string }[] = await ctx.runQuery(
      internal.auth.listCourseAccess,
      { profileId },
    );
    const grant = access.find((row) => row.courseKey === courseKey);
    if (!grant || (grant.status !== "active" && grant.status !== "completed")) return null;
    const assigned =
      courseKey === "im2"
        ? await activeLessonAssignments(ctx, profileId, undefined, courseKey)
        : null;
    const lessons = await courseLessons(ctx, courseKey);
    const checkpoints = await Promise.all(
      lessons
        .filter((lesson) => !assigned || assigned.has(lesson._id))
        .map(async (lesson) => {
          const published = await publishedCheckpoint(ctx, courseKey, lesson);
          if (!published) return null;
          return {
            slug: lesson.slug,
            number: `${lesson.unitNumber}.${lesson.orderIndex}`,
            title: lesson.title,
            status: await outcome(ctx, profileId, published.activity),
          };
        }),
    );
    return {
      canSave: grant.status === "active",
      lessons: checkpoints.filter((item) => item !== null),
    };
  },
});

type FollowUp = { at: number; correct: boolean };
export type CheckpointAttempt = {
  at: number;
  result: string;
  step: FollowUp[];
  retry: FollowUp[];
};

// A checkpoint, its guided step and its retry form one report row. Do not send
// answers or identifiers to the offline report. Reject a partial sequence.
async function checkpointHistory(
  ctx: QueryCtx,
  userId: Id<"profiles">,
  activity: Doc<"activities">,
  course: IntegratedKey,
): Promise<CheckpointAttempt[] | null> {
  if (!("lessonSlug" in activity.props)) return null;
  const slug = activity.props.lessonSlug;
  const batchSize = 100;
  let batch: Doc<"activity_submissions">[] = [];
  const attempts: CheckpointAttempt[] = [];
  let stage: StageResult["stage"] = "checkpoint";
  let initial = "";
  let hint = false;
  let previous = 0;
  for (let index = 0; ; index++) {
    const offset = index % batchSize;
    if (offset === 0) {
      batch = await ctx.db
        .query("activity_submissions")
        .withIndex("by_user_activity_attempt_ordinal", (q) => {
          const range = q.eq("userId", userId).eq("activityId", activity._id);
          return index === 0 ? range : range.gt("attemptOrdinal", index);
        })
        .take(batchSize + 1);
      // Check the next ordinal before advancing. A duplicate at the boundary would be skipped.
      if (batch.length > batchSize && batch[batchSize].attemptOrdinal !== index + batchSize + 1)
        return null;
    }
    const row = batch[offset];
    if (!row) break;
    const { submittedAt: at, submissionData: data } = row;
    const part = data.parts[0];
    const answer = data.answers.response;
    if (
      stage === "solved" ||
      row.userId !== userId ||
      row.activityId !== activity._id ||
      row.attemptOrdinal !== index + 1 ||
      row.gradedAt === undefined ||
      !Number.isSafeInteger(at) ||
      at < previous ||
      at > 8640000000000000 ||
      data.submittedAt !== new Date(at).toISOString() ||
      data.contractVersion !== "practice.v1" ||
      data.status !== "graded" ||
      data.mode !== (stage === "checkpoint" ? "assessment" : "guided_practice") ||
      data.activityId !== activity._id ||
      data.attemptNumber !== row.attemptOrdinal ||
      data.parts.length !== 1 ||
      part.partId !== "response" ||
      part.hintsUsed !== Number(hint) ||
      typeof answer !== "string" ||
      part.rawAnswer !== answer ||
      data.artifact?.stage !== stage
    )
      return null;
    if (stage === "checkpoint") initial = answer;
    let graded;
    try {
      if (stage === "checkpoint" && earlierProbabilityPrompt(course, slug, data.artifact.prompt)) {
        if (answer.length > 128 || numericAnswer(answer) === undefined) return null;
        graded = { correct: matchesNumericAnswer(answer, 1 / 6), prompt: earlierQuestion };
      } else graded = gradeCheckpoint(course, slug, stage, answer, initial);
    } catch {
      return null;
    }
    const { correct, prompt } = graded;
    const next = nextStage(stage, correct, hint);
    if (
      row.maxScore !== 1 ||
      row.score !== Number(correct) ||
      part.maxScore !== 1 ||
      part.score !== row.score ||
      part.isCorrect !== correct ||
      data.artifact.prompt !== prompt ||
      data.artifact.initial !== initial ||
      data.artifact.next !== next ||
      data.artifact.hint !== (stage === next)
    )
      return null;
    if (stage === "checkpoint") {
      const result = correct ? "correct" : reviewFor(course, slug, initial).kind;
      attempts.push({ at, result, step: [], retry: [] });
    } else {
      attempts[attempts.length - 1][stage].push({ at, correct });
    }
    previous = at;
    hint = next === stage;
    stage = next;
  }
  return attempts;
}

type Gradebook = NonNullable<Awaited<ReturnType<typeof getTeacherGradebookDataHandler>>>;
export type CheckpointReport = Pick<
  Gradebook,
  "classes" | "reportStudentIds" | "reportVersionIds"
> & {
  lessons: { id: string; title: string; number: number; standards: string[]; practice?: string }[];
  rows: {
    studentId: string;
    displayName: string;
    username: string;
    results: Outcome[];
    independent?: IndependentScore[];
    history?: (CheckpointAttempt[] | null)[];
  }[];
};
export const teacherCheckpoints = internalQuery({
  args: {
    userId: v.id("profiles"),
    courseKey: request.fields.courseKey,
    unitNumber: v.number(),
    classId: v.optional(v.string()),
    q: v.optional(v.string()),
    reportStart: v.number(),
    now: v.number(),
    studentId: v.optional(v.id("profiles")),
  },
  handler: async (ctx, { studentId: selected, ...args }): Promise<CheckpointReport | null> => {
    // This query applies the teacher, school, course and active enrollment checks on each page.
    const roster: Gradebook | null = await ctx.runQuery(
      internal.teacher.getTeacherGradebookData,
      args,
    );
    if (!roster) return null;
    const { courseKey } = args;
    const lessons: CheckpointReport["lessons"] = [];
    const activities: Doc<"activities">[] = [];
    const independent: (Doc<"activities"> | undefined)[] = [];
    for (const row of roster.lessons) {
      const lesson = await ctx.db.get(row.lessonId as Id<"lessons">);
      if (!lesson || lesson.unitNumber !== args.unitNumber) return null;
      const published = await publishedCheckpoint(ctx, courseKey, lesson);
      if (!published) return null;
      activities.push(published.activity);
      independent.push((await findIndependentWork(ctx, lesson, published.phases))?.activity);
      const standards = (await lessonStandards(ctx, published.version)).map((s) => s.code);
      const item =
        courseKey === "im1"
          ? lessonPractice(lesson.slug, { title: lesson.title, version: published.version.version })
          : undefined;
      const practice =
        item && "mathematicalPractice" in item && typeof item.mathematicalPractice === "string"
          ? item.mathematicalPractice
          : undefined;
      lessons.push({
        id: lesson._id,
        title: lesson.title,
        number: lesson.orderIndex,
        standards,
        ...(practice && { practice }),
      });
    }
    const rows = await Promise.all(
      roster.rows.map(async ({ studentId, displayName, username }) => ({
        studentId,
        displayName,
        username,
        results: await Promise.all(
          activities.map((activity) => outcome(ctx, studentId as Id<"profiles">, activity)),
        ),
        independent: await Promise.all(
          independent.map((activity) =>
            activity ? independentScore(ctx, studentId as Id<"profiles">, activity) : null,
          ),
        ),
        ...(selected &&
          selected === studentId && {
            history: await Promise.all(
              activities.map((activity) => checkpointHistory(ctx, selected, activity, courseKey)),
            ),
          }),
      })),
    );
    return { ...roster, rows, lessons };
  },
});
export type CheckpointSummary = {
  courseKey: IntegratedKey;
  first: number;
  recovered: number;
  open: number;
};
export const parentCheckpoints = internalQuery({
  args: { parentProfileId: v.id("profiles"), studentId: v.id("profiles") },
  handler: async (ctx, { parentProfileId, studentId }): Promise<CheckpointSummary[]> => {
    const parent = await ctx.db.get(parentProfileId);
    const student = await ctx.db.get(studentId);
    const links = await activeParentLinks(ctx, parentProfileId, studentId);
    if (
      parent?.role !== "parent" ||
      student?.role !== "student" ||
      parent.metadata?.isDeactivated ||
      student.metadata?.isDeactivated ||
      parent.organizationId !== student.organizationId ||
      !links.some((row) => row.organizationId === student.organizationId)
    )
      throw new ConvexError("unavailable");
    const courses: { courseKey: string }[] = await ctx.runQuery(internal.auth.listCourseAccess, {
      profileId: studentId,
    });
    const summary: CheckpointSummary[] = [];
    for (const { courseKey } of courses) {
      if (courseKey !== "im1" && courseKey !== "im2") continue;
      const counts = { courseKey, first: 0, recovered: 0, open: 0 } as CheckpointSummary;
      for (const lesson of await courseLessons(ctx, courseKey)) {
        const published = await publishedCheckpoint(ctx, courseKey, lesson);
        if (!published) continue;
        const status = await outcome(ctx, studentId, published.activity);
        if (status !== "none") counts[status]++;
      }
      if (counts.first + counts.recovered + counts.open > 0) summary.push(counts);
    }
    return summary;
  },
});
