import type { Doc, Id } from "./_generated/dataModel";
import { numericAnswer, practiceSubmissionEnvelopeSchema } from "@math-platform/practice-core";
import {
  checkpointReview,
  earlierPracticeExplanation,
  earlierValuePrompt,
  lessonPractice,
  practiceAnswerCorrect,
  practiceQuestion,
} from "../lib/lesson-practice";
import tasks from "../curriculum/lesson-practice.json";
import instructions from "../curriculum/lesson-instructions.json";
import { internalQuery, internalMutation, type QueryCtx } from "./_generated/server";
import { v, ConvexError, type Infer } from "convex/values";
import { activeProfile } from "./auth";
import { checkpointPaper } from "./schema";
import { lessons as module1 } from "./seed/seed_module_1_lessons";
import { lessonsData as module2 } from "./seed/seed_module_2_lessons";
import { lessonsData as module3 } from "./seed/seed_module_3_lessons";
import { LESSONS as module4 } from "./seed/seed_module_4_lessons";
import { lessons as module5 } from "./seed/seed_module_5_lessons";
import { lessons as module6 } from "./seed/seed_module_6_lessons";
import { lessonsData as module7 } from "./seed/seed_module_7_lessons";
import { lessonsData as module8 } from "./seed/seed_module_8_lessons";
import { LESSONS as module9 } from "./seed/seed_module_9_lessons";
import { lessonsData as module10 } from "./seed/seed_module_10_lessons";
import { lessonsData as module11 } from "./seed/seed_module_11_lessons";
import { lessonsData as module12 } from "./seed/seed_module_12_lessons";
import { lessonsData as module13 } from "./seed/seed_module_13_lessons";
import { lessons as module14, getPhaseData } from "./seed/seed_module_14_lessons";
import previousMath from "./seed/previous-math-text.json";
import previousText from "./seed/previous-lesson-text.json";
import inventory from "./seed/standards_inventory.json";

import { module1LessonStandards } from "./seed/seed_im1_module_1_standards";
import { module2LessonStandards } from "./seed/seed_im1_module_2_standards";
import { module3LessonStandards } from "./seed/seed_im1_module_3_standards";
import { module4LessonStandards } from "./seed/seed_im1_module_4_standards";
import { module5LessonStandards } from "./seed/seed_im1_module_5_standards";
import { module6LessonStandards } from "./seed/seed_im1_module_6_standards";
import { module7LessonStandards } from "./seed/seed_im1_module_7_standards";
import { module8LessonStandards } from "./seed/seed_im1_module_8_standards";
import { module9LessonStandards } from "./seed/seed_im1_module_9_standards";
import { module10LessonStandards } from "./seed/seed_im1_module_10_standards";
import { module11LessonStandards } from "./seed/seed_im1_module_11_standards";
import { module12LessonStandards } from "./seed/seed_im1_module_12_standards";
import { module13LessonStandards } from "./seed/seed_im1_module_13_standards";
import { module14LessonStandards } from "./seed/seed_im1_module_14_standards";

const firstEdition = [
  ...module1LessonStandards,
  ...module2LessonStandards,
  ...module3LessonStandards,
  ...module4LessonStandards,
  ...module5LessonStandards,
  ...module6LessonStandards,
  ...module7LessonStandards,
  ...module8LessonStandards,
  ...module9LessonStandards,
  ...module10LessonStandards,
  ...module11LessonStandards,
  ...module12LessonStandards,
  ...module13LessonStandards,
  ...module14LessonStandards,
];

const commonCore = new Set(
  inventory.filter((row) => row.framework === "CCSS-M").map((row) => row.code),
);

export async function publishedLesson(ctx: QueryCtx, slug: string) {
  if (!/^module-[1-9]\d*-lesson-[1-9]\d*$/.test(slug)) return null;

  const lessons = await ctx.db
    .query("lessons")
    .withIndex("by_slug", (q) => q.eq("slug", slug))
    .take(2);
  if (lessons.length !== 1) return null;
  const versions = await ctx.db
    .query("lesson_versions")
    .withIndex("by_lesson_and_version", (q) => q.eq("lessonId", lessons[0]._id))
    .order("desc")
    .take(65);
  const [published, previous] = versions.filter((row) => row.status === "published");
  if (
    versions.length > 64 ||
    !published?.title?.trim() ||
    !Number.isSafeInteger(published.version) ||
    published.version < 1 ||
    previous?.version === published.version
  )
    return null;

  return { lesson: lessons[0], published };
}

// Match each unedited first-edition section to its current or earlier seed text.
// Leave saved sections, assignment IDs and scores unchanged.
const correctedLessons = [
  ...module1,
  ...module2,
  ...module3,
  ...module4.map((lesson) => ({
    ...lesson,
    phases: lesson.phases.map((phase, i) => ({ ...phase, phaseNumber: i + 1 })),
  })),
  ...module5.map(({ phaseData, ...lesson }) => ({ ...lesson, phases: phaseData })),
  ...module6,
  ...module7,
  ...module8,
  ...module9,
  ...module10,
  ...module11,
  ...module12,
  ...module13,
  ...module14.map((lesson) => ({ ...lesson, phases: getPhaseData(lesson.slug) })),
];
async function lessonNotes(ctx: QueryCtx, published: Doc<"lesson_versions">, slug?: string) {
  const previous: Record<string, string> | undefined = slug
    ? previousText[slug as keyof typeof previousText]
    : undefined;
  const math: Record<string, string> | undefined = slug
    ? previousMath[slug as keyof typeof previousMath]
    : undefined;
  const directions: Record<string, string> | undefined = slug
    ? instructions[slug as keyof typeof instructions]
    : undefined;
  const source =
    published.version === 1 &&
    (previous || math || directions) &&
    correctedLessons.find(
      (l) =>
        l.slug === slug && l.title === published.title && l.description === published.description,
    );
  const phases = await ctx.db
    .query("phase_versions")
    .withIndex("by_lesson_version_and_phase", (q) => q.eq("lessonVersionId", published._id))
    .take(33);
  if (phases.length > 32) return null;
  const notes = [];
  let previousPhase = 0;
  for (const phase of phases) {
    if (!Number.isSafeInteger(phase.phaseNumber) || phase.phaseNumber <= previousPhase) return null;
    previousPhase = phase.phaseNumber;
    const rows = await ctx.db
      .query("phase_sections")
      .withIndex("by_phase_version_and_sequence", (q) => q.eq("phaseVersionId", phase._id))
      .take(33);
    if (rows.length > 32) return null;
    const sections: string[] = [];
    let previousSection = 0;
    for (const row of rows) {
      if (!Number.isSafeInteger(row.sequenceOrder) || row.sequenceOrder <= previousSection)
        return null;
      previousSection = row.sequenceOrder;
      if (row.sectionType !== "text") continue;
      let markdown: unknown = row.content?.markdown;
      if (
        source &&
        rows.length === 1 &&
        row.sequenceOrder === 1 &&
        typeof markdown === "string" &&
        Object.keys(row.content).length === 1 &&
        phase.metadata === undefined
      ) {
        const expected = source.phases.find(
          (p) =>
            p.phaseNumber === phase.phaseNumber &&
            p.title === phase.title &&
            p.phaseType === phase.phaseType &&
            p.estimatedMinutes === phase.estimatedMinutes,
        );
        const corrected = expected?.sections[0];
        if (
          corrected?.sectionType === "text" &&
          expected?.sections.length === 1 &&
          (markdown === corrected.content.markdown ||
            markdown === previous?.[phase.phaseNumber] ||
            markdown === math?.[phase.phaseNumber])
        )
          markdown = directions?.[phase.phaseNumber] ?? corrected.content.markdown;
      }
      if (typeof markdown !== "string") continue;
      // The source worksheets include editorial notes after the exercise text.
      const lessonText = markdown
        .split(/^## Review Notes[ \t]*$/m, 1)[0]
        .replace(/^> Review Note:[^\n]*\n?/gm, "")
        .trim();
      if (lessonText) sections.push(lessonText);
    }
    if (sections.length)
      notes.push({ phaseNumber: phase.phaseNumber, title: phase.title ?? "", sections });
  }
  if (!notes.length) return null;

  return notes;
}
async function lessonStandards(ctx: QueryCtx, published: Doc<"lesson_versions">, slug: string) {
  const links = await ctx.db
    .query("lesson_standards")
    .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", published._id))
    .take(33);
  if (links.length > 32) return null;
  // A saved link can predate a correction. Never infer a missing link or promote support.
  const allowed =
    published.version === 1 ? firstEdition.filter((link) => link.lessonSlug === slug) : undefined;
  const standards = [];
  const codes = new Set<string>();
  for (const link of links) {
    const standard = await ctx.db.get(link.standardId);
    if (standard?.isActive !== true || !commonCore.has(standard.code)) continue;
    if (codes.has(standard.code)) return null;
    codes.add(standard.code);
    const current = allowed?.find((item) => item.standardCode === standard.code);
    if (allowed && !current) continue;
    standards.push({
      code: standard.code,
      description: standard.description,
      isPrimary: link.isPrimary && current?.isPrimary !== false,
    });
  }
  standards.sort(
    (a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.code.localeCompare(b.code),
  );
  return standards;
}

const questionStage = v.union(v.literal("checkpoint"), v.literal("step"), v.literal("retry"));
const stateValidator = v.object({
  attemptNumber: v.number(),
  position: v.number(),
  original: v.string(),
  correctionAnswer: v.optional(v.string()),
  prompt: v.string(),
  feedback: v.string(),
  correct: v.optional(v.boolean()),
  stage: v.union(questionStage, v.literal("solved"), v.literal("return")),
  source: v.optional(v.string()),
  className: v.optional(v.string()),
});
const resultPart = v.object({
  stage: questionStage,
  answer: v.string(),
  correct: v.boolean(),
  usedHint: v.boolean(),
  worked: v.boolean(),
  specific: v.optional(v.literal(true)),
  earlierPrompt: v.optional(v.string()),
  answeredAt: v.optional(v.string()),
});
type State = Infer<typeof stateValidator>;
type Part = Infer<typeof resultPart>;
type Item = NonNullable<ReturnType<typeof lessonPractice>>;

export async function membership(
  ctx: QueryCtx,
  student: Doc<"profiles">,
  room: Doc<"classes">,
  assignedAt = 0,
) {
  if (student.role !== "student") return null;
  const rows = await ctx.db
    .query("class_enrollments")
    .withIndex("by_class_and_student", (q) =>
      q.eq("classId", room._id).eq("studentId", student._id),
    )
    .take(2);
  if (
    rows.length !== 1 ||
    rows[0].status !== "active" ||
    !Number.isFinite(rows[0].enrolledAt) ||
    !Number.isFinite(assignedAt)
  )
    return null;
  return Math.max(assignedAt, rows[0].enrolledAt);
}

// One activity per published edition and assignment. Personal practice never shares a class activity.
export async function findActivity(
  ctx: QueryCtx,
  versionId: Id<"lesson_versions">,
  assignment?: string,
) {
  const stableActivityId = "im1.lesson-check." + versionId + "." + (assignment ?? "personal");
  const rows = await ctx.db
    .query("activities")
    .withIndex("by_stable_activity_id", (q) => q.eq("stableActivityId", stableActivityId))
    .take(2);
  const activity = rows[0];
  if (
    rows.length > 1 ||
    (activity &&
      (activity.componentKey !== "im1-lesson-check" ||
        activity.masteryNodeId !== undefined ||
        activity.srsEligible ||
        activity.approval?.status === "approved"))
  )
    return null;
  return { stableActivityId, activity };
}

async function practiceScope(
  ctx: QueryCtx,
  student: Doc<"profiles">,
  lesson: Doc<"lessons">,
  published: Doc<"lesson_versions">,
  assignment?: string,
) {
  let start = 0;
  let className: string | undefined;
  let enrollment: { classId: Id<"classes">; enrolledAt: number } | undefined;
  if (assignment !== undefined) {
    const id = ctx.db.normalizeId("class_lessons", assignment);
    const target = id && (await ctx.db.get(id));
    if (!target || target._id !== assignment || target.lessonId !== lesson._id) return null;
    const room = await ctx.db.get(target.classId);
    if (!room || room.archived) return null;
    const teacher = await activeProfile(ctx, room.teacherId);
    if (!teacher || teacher.role === "student" || teacher.organizationId !== student.organizationId)
      return null;
    const enrolledAt = await membership(ctx, student, room);
    if (enrolledAt === null || !Number.isFinite(target.assignedAt)) return null;
    start = Math.max(enrolledAt, target.assignedAt);
    if (start > Date.now()) return null;
    className = room.name;
    enrollment = { classId: target.classId, enrolledAt };
  }
  const saved = await savedPractice(ctx, student._id, published._id, start, assignment);
  return saved && { ...saved, className, enrollment };
}

async function savedPractice(
  ctx: QueryCtx,
  studentId: Id<"profiles">,
  versionId: Id<"lesson_versions">,
  start: number,
  assignment?: string,
) {
  const match = await findActivity(ctx, versionId, assignment);
  if (!match) return null;
  const { activity } = match;
  const row = activity
    ? await ctx.db
        .query("activity_submissions")
        .withIndex("by_user_and_activity", (q) =>
          q.eq("userId", studentId).eq("activityId", activity._id),
        )
        .order("desc")
        .first()
    : null;
  return { ...match, row: row && row.submittedAt >= start ? row : null };
}

function initialState(item: Item): State {
  return {
    attemptNumber: 0,
    position: 0,
    stage: "checkpoint",
    original: "",
    feedback: "",
    prompt: item.checkpoint.prompt,
  };
}

// Recompute each answer and the amount of help from the actual sequence.
function advance(
  item: Item,
  state: State,
  answer: string,
  previous?: Part,
  saved?: { step: unknown; originalFormat: boolean; correct?: boolean },
): Part | null {
  const stage = state.stage;
  const value = numericAnswer(answer);
  if (stage === "solved" || stage === "return" || value === undefined || answer.length > 128)
    return null;
  const task = practiceQuestion(item, stage, state.prompt);
  const correct = practiceAnswerCorrect(task, answer, value, saved?.originalFormat, saved?.correct);
  const usedHint = stage !== "checkpoint" && previous?.stage === stage;
  const worked = usedHint && !correct;
  state.position++;
  state.correct = correct;
  delete state.correctionAnswer;
  if (stage === "checkpoint") {
    state.original = answer;
    state.stage = correct ? "solved" : "step";
    if (correct) state.feedback = task.explanation;
    else {
      // Keep a question the student has already answered.
      const general =
        saved?.step === item.review.step.prompt ||
        earlierValuePrompt(saved?.step, item.review.step.prompt);
      const followUp = general
        ? item.review
        : checkpointReview(
            item.review,
            answer,
            saved?.step === item.review.specific.prompt ||
              earlierPracticeExplanation(saved?.step, item.review.specific.prompt)
              ? value
              : undefined,
          );
      state.feedback = followUp.title;
      state.prompt = followUp.step.prompt;
      state.source = followUp.source;
      if (followUp.step === item.review.specific)
        return { stage, answer, correct, usedHint, worked, specific: true };
    }
  } else if (!correct && !usedHint) {
    state.feedback = task.hint;
    state.correctionAnswer = answer;
  } else {
    delete state.source;
    state.feedback = (worked ? "Worked step. " : "") + task.explanation;
    state.stage = stage === "step" ? "retry" : "return";
    state.prompt = stage === "step" ? item.review.retry.prompt : item.checkpoint.prompt;
  }
  return { stage, answer, correct, usedHint, worked };
}

export function verifiedAttempt(item: Item, row: Doc<"activity_submissions">) {
  const parsed = practiceSubmissionEnvelopeSchema.safeParse(row.submissionData);
  if (
    !parsed.success ||
    row.score !== undefined ||
    row.maxScore !== undefined ||
    !Number.isSafeInteger(row.submittedAt) ||
    row.submittedAt < 0 ||
    row.submittedAt > 8640000000000000
  )
    return null;
  const data = parsed.data;
  if (
    data.activityId !== String(row.activityId) ||
    data.mode !== "guided_practice" ||
    data.status !== "submitted" ||
    data.attemptNumber !== row.attemptOrdinal ||
    data.submittedAt !== new Date(row.submittedAt).toISOString() ||
    data.parts.length < 1 ||
    data.parts.length > 5
  )
    return null;
  const state = initialState(item);
  state.attemptNumber = data.attemptNumber;
  const parts: Part[] = [];
  let lastTime = row.submittedAt;
  const savedStep = data.parts.length > 1 ? data.artifact?.step1 : undefined;
  for (const part of data.parts) {
    const prompt = data.artifact?.[part.partId];
    const explanation = prompt !== state.prompt && earlierPracticeExplanation(prompt, state.prompt);
    const originalFormat = !!explanation || earlierValuePrompt(prompt, state.prompt);
    if (
      typeof part.rawAnswer !== "string" ||
      part.partId !== state.stage + state.position ||
      part.rawAnswer !== data.answers[part.partId] ||
      (prompt !== state.prompt && !originalFormat)
    )
      return null;
    const result = advance(item, state, part.rawAnswer, parts.at(-1), {
      step: savedStep,
      originalFormat,
      correct: part.isCorrect,
    });
    if (
      !result ||
      result.correct !== part.isCorrect ||
      part.hintsUsed !== Number(result.usedHint) ||
      part.revealStepsSeen !== Number(result.worked)
    )
      return null;
    if (originalFormat && typeof prompt === "string") {
      result.earlierPrompt = prompt;
      if (explanation) {
        if (state.stage === "solved") state.prompt = prompt;
        if (result.correct || result.worked)
          state.feedback = (result.worked ? "Worked step. " : "") + explanation;
        else if (result.stage !== "checkpoint")
          state.feedback =
            (state.prompt === tasks["module-13-lesson-3"].review.retry.prompt
              ? "The starting point has changed. "
              : "The upper bound has changed. ") + state.feedback;
      } else
        state.feedback = "The earlier question checked only the numerical value. " + state.feedback;
    }
    // A missing or invalid time does not change a verified answer.
    if (result.stage !== "checkpoint" && part.answeredAt) {
      const time = Date.parse(part.answeredAt);
      if (
        time >= lastTime &&
        time <= row.updatedAt &&
        new Date(time).toISOString() === part.answeredAt
      ) {
        result.answeredAt = part.answeredAt;
        lastTime = time;
      }
    }
    parts.push(result);
  }
  return { state, data, parts };
}

type Scope = NonNullable<Awaited<ReturnType<typeof practiceScope>>>;
function resume(item: Item, scope: Scope) {
  const state = scope.row && verifiedAttempt(item, scope.row)?.state;
  const result = state || initialState(item);
  if (scope.className !== undefined) result.className = scope.className;
  return result;
}

export async function assignmentCheckpoint(
  ctx: QueryCtx,
  studentId: Id<"profiles">,
  task: { versionId: Id<"lesson_versions">; item: Item },
  assignment: Doc<"class_lessons">,
  enrolledAt: number,
  asOf: number,
) {
  const start = Math.max(assignment.assignedAt, enrolledAt);
  if (!Number.isFinite(start) || start > asOf) return null;
  const saved = await savedPractice(ctx, studentId, task.versionId, start, assignment._id);
  if (!saved) return null;
  return checkpointStatus(task.item, saved.row, asOf);
}

function checkpointStatus(item: Item, row: Scope["row"], asOf: number) {
  const attempt = row && row.submittedAt <= asOf && verifiedAttempt(item, row);
  if (!attempt) return "not_started" as const;
  return attempt.state.stage === "solved" ? ("solved" as const) : ("in_progress" as const);
}

export async function assignedLessons(ctx: QueryCtx, classId: Id<"classes">) {
  const rows = await ctx.db
    .query("class_lessons")
    .withIndex("by_class_and_lesson", (q) => q.eq("classId", classId))
    .take(200);
  return new Map(rows.map((row) => [row.lessonId, row]));
}

async function nextLesson(
  ctx: QueryCtx,
  studentId: Id<"profiles">,
  slug: string,
  asOf: number,
  enrollment?: Scope["enrollment"],
) {
  const order = Object.keys(tasks);
  const index = order.indexOf(slug);
  if (index < 0 || index === order.length - 1) return;
  const assigned = enrollment ? await assignedLessons(ctx, enrollment.classId) : undefined;
  let candidates = order.slice(index + 1);
  if (assigned) {
    if (assigned.size <= 1) return;
    // A class may have only two assignments several modules apart.
    const lessons = await Promise.all(Array.from(assigned.keys(), (id) => ctx.db.get(id)));
    const slugs = new Set(lessons.map((lesson) => lesson?.slug));
    candidates = candidates.filter((candidate) => slugs.has(candidate));
  }
  for (const next of candidates) {
    const record = await publishedLesson(ctx, next);
    if (!record) continue;
    const { lesson, published } = record;
    const target = assigned?.get(lesson._id);
    const item = lessonPractice(next, { title: published.title!, version: published.version });
    if (enrollment) {
      if (!target || !Number.isFinite(target.assignedAt) || !item) continue;
      const checkpoint = await assignmentCheckpoint(
        ctx,
        studentId,
        { versionId: published._id, item },
        target,
        enrollment.enrolledAt,
        asOf,
      );
      if (!checkpoint || checkpoint === "solved") continue;
    } else if (item) {
      const saved = await savedPractice(ctx, studentId, published._id, 0);
      if (saved && checkpointStatus(item, saved.row, asOf) === "solved") continue;
    }
    if (
      !(await lessonNotes(ctx, published, next)) ||
      !(await lessonStandards(ctx, published, next))
    )
      continue;
    return target ? { slug: next, assignment: target._id } : { slug: next };
  }
}

export const submitLessonPractice = internalMutation({
  args: {
    userId: v.id("profiles"),
    slug: v.string(),
    assignment: v.optional(v.string()),
    stage: questionStage,
    prompt: v.string(),
    answer: v.string(),
    position: v.number(),
    attemptNumber: v.number(),
  },
  returns: stateValidator,
  handler: async (ctx, args): Promise<State> => {
    const { userId, slug, assignment, stage, prompt, answer, attemptNumber, position } = args;
    if (
      answer.length > 128 ||
      numericAnswer(answer) === undefined ||
      !Number.isSafeInteger(attemptNumber) ||
      attemptNumber < 0 ||
      !Number.isInteger(position) ||
      position < 0 ||
      position > 5
    )
      throw new ConvexError("invalid");
    const student = await activeProfile(ctx, userId);
    const record = await publishedLesson(ctx, slug);
    if (!student || student.role !== "student" || !record) throw new ConvexError("unavailable");
    const { lesson, published } = record;
    const item = lessonPractice(slug, { title: published.title!, version: published.version });
    if (!item || !(await lessonNotes(ctx, published))) throw new ConvexError("unavailable");
    const scope = await practiceScope(ctx, student, lesson, published, assignment);
    if (!scope) throw new ConvexError("unavailable");
    const prior = scope.row && verifiedAttempt(item, scope.row);
    const state = prior?.state ?? initialState(item);
    if (scope.className !== undefined) state.className = scope.className;
    const checkpoint = stage === "checkpoint";
    // An exact replay returns the saved state without consuming a second try.
    if (state.attemptNumber !== attemptNumber || state.position !== position) {
      const seen = checkpoint ? 0 : position;
      const part = prior?.parts[seen];
      if (
        part &&
        state.attemptNumber === attemptNumber + Number(checkpoint) &&
        part.stage === stage &&
        part.answer === answer &&
        prior?.data.artifact?.[stage + seen] === prompt
      )
        return state;
      throw new ConvexError("stale");
    }
    if (checkpoint) {
      Object.assign(state, initialState(item), { attemptNumber: attemptNumber + 1 });
      delete state.source;
    }
    if (state.stage !== stage || state.prompt !== prompt) throw new ConvexError("stale");
    const partId = stage + state.position;
    const result = advance(item, state, answer, prior?.parts.at(-1));
    if (!result) throw new ConvexError("invalid");
    const now = Date.now();
    const activityId =
      scope.activity?._id ??
      (await ctx.db.insert("activities", {
        componentKey: "im1-lesson-check",
        displayName: item.title,
        stableActivityId: scope.stableActivityId,
        props: {},
        srsEligible: false,
        createdAt: now,
        updatedAt: now,
      }));
    const previous = checkpoint ? undefined : prior?.data;
    const submissionData = {
      contractVersion: "practice.v1",
      mode: "guided_practice",
      status: "submitted",
      activityId,
      attemptNumber: state.attemptNumber,
      submittedAt: previous?.submittedAt ?? new Date(now).toISOString(),
      answers: { ...previous?.answers, [partId]: answer },
      artifact: { ...previous?.artifact, [partId]: prompt },
      parts: [
        ...(previous?.parts ?? []),
        {
          partId,
          rawAnswer: answer,
          ...(checkpoint ? {} : { answeredAt: new Date(now).toISOString() }),
          isCorrect: result.correct,
          hintsUsed: Number(result.usedHint),
          revealStepsSeen: Number(result.worked),
        },
      ],
    };
    if (checkpoint) {
      await ctx.db.insert("activity_submissions", {
        userId,
        activityId,
        attemptOrdinal: state.attemptNumber,
        submissionData,
        submittedAt: now,
        createdAt: now,
        updatedAt: now,
      });
    } else {
      if (!scope.row || !prior) throw new ConvexError("stale");
      await ctx.db.patch(scope.row._id, { submissionData, updatedAt: now });
    }
    return state;
  },
});
export const getPublishedLesson = internalQuery({
  args: {
    userId: v.id("profiles"),
    slug: v.string(),
    assignment: v.optional(v.string()),
    asOf: v.optional(v.number()),
  },
  returns: v.union(
    v.null(),
    v.object({
      title: v.string(),
      version: v.number(),
      staff: v.boolean(),
      practice: v.optional(stateValidator),
      next: v.optional(
        v.object({ slug: v.string(), assignment: v.optional(v.id("class_lessons")) }),
      ),
      phases: v.array(
        v.object({ phaseNumber: v.number(), title: v.string(), sections: v.array(v.string()) }),
      ),
      standards: v.array(
        v.object({ code: v.string(), description: v.string(), isPrimary: v.boolean() }),
      ),
    }),
  ),
  handler: async (ctx, { userId, slug, assignment, asOf }) => {
    const profile = await activeProfile(ctx, userId);
    if (!profile) return null;
    const record = await publishedLesson(ctx, slug);
    if (!record) return null;
    const { lesson, published } = record;
    const phases = await lessonNotes(ctx, published, slug);
    const standards = await lessonStandards(ctx, published, slug);
    if (!phases || !standards) return null;
    const staff = profile.role !== "student";
    const item = lessonPractice(slug, { title: published.title!, version: published.version });
    if (assignment !== undefined && (!item || staff)) return null;
    const scope =
      !staff && item ? await practiceScope(ctx, profile, lesson, published, assignment) : null;
    if (assignment !== undefined && !scope) return null;
    const practice = item && scope ? resume(item, scope) : undefined;
    const next =
      !staff && asOf !== undefined
        ? await nextLesson(ctx, profile._id, slug, asOf, scope?.enrollment)
        : undefined;
    return {
      title: published.title!,
      version: published.version,
      staff,
      phases,
      standards,
      ...(practice ? { practice } : {}),
      ...(next ? { next } : {}),
    };
  },
});

export const getDashboardData = internalQuery({
  args: { userId: v.id("profiles") },
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  handler: async (_ctx, _args) => {
    return [];
  },
});

async function classCheckpoint(ctx: QueryCtx, teacherId: Id<"profiles">, assignment: string) {
  const teacher = await activeProfile(ctx, teacherId);
  if (!teacher || teacher.role === "student") return null;
  const id = ctx.db.normalizeId("class_lessons", assignment);
  const target = id && (await ctx.db.get(id));
  if (!target || target._id !== assignment) return null;
  const room = await ctx.db.get(target.classId);
  if (!room || room.archived || room.teacherId !== teacherId) return null;
  const lesson = await ctx.db.get(target.lessonId);
  const record = lesson && (await publishedLesson(ctx, lesson.slug));
  if (!lesson || !record || record.lesson._id !== target.lessonId) return null;
  const { published } = record;
  const item = lessonPractice(lesson.slug, {
    title: published.title!,
    version: published.version,
  });
  if (!item || !(await lessonNotes(ctx, published))) return null;
  const standards = await lessonStandards(ctx, published, lesson.slug);
  if (!standards) return null;
  const match = await findActivity(ctx, published._id, assignment);
  if (!match) return null;
  return { teacher, room, target, lesson, item, standards, activity: match.activity };
}

async function classAttempt(
  ctx: QueryCtx,
  scope: NonNullable<Awaited<ReturnType<typeof classCheckpoint>>>,
  row: Doc<"activity_submissions">,
) {
  if (row.activityId !== scope.activity?._id) return null;
  const student = await activeProfile(ctx, row.userId);
  if (!student || student.organizationId !== scope.teacher.organizationId) return null;
  const since = await membership(ctx, student, scope.room, scope.target.assignedAt);
  if (since === null || row.submittedAt < since) return null;
  const attempt = verifiedAttempt(scope.item, row);
  if (!attempt) return null;
  return {
    submissionId: row._id,
    student: student.displayName?.trim() || student.username,
    username: student.username,
    attemptNumber: attempt.state.attemptNumber,
    submittedAt: row.submittedAt,
    parts: attempt.parts,
    ...(row.paper && { paper: row.paper }),
  };
}

export const reviewCheckpointPaper = internalMutation({
  args: {
    teacherId: v.id("profiles"),
    classId: v.id("classes"),
    submissionId: v.id("activity_submissions"),
    expectedAt: v.union(v.number(), v.null()),
    outcome: checkpointPaper.fields.outcome,
  },
  returns: v.boolean(),
  handler: async (ctx, { teacherId, classId, submissionId, expectedAt, outcome }) => {
    const row = await ctx.db.get(submissionId);
    const now = Date.now();
    if (!row || row.submittedAt > now) return false;
    // The final segment identifies the assignment. Verify the full activity ID below.
    const activity = await ctx.db.get(row.activityId);
    const assignment = activity?.stableActivityId?.split(".").at(-1);
    if (!assignment || assignment === "personal") return false;
    const scope = await classCheckpoint(ctx, teacherId, assignment);
    if (!scope || scope.room._id !== classId || !(await classAttempt(ctx, scope, row)))
      return false;
    if (row.paper?.outcome === outcome) return true;
    if ((row.paper?.reviewedAt ?? null) !== expectedAt) return false;
    // Keep revisions distinct even if the teacher corrects an observation in the same millisecond.
    const reviewedAt = Math.max(now, (expectedAt ?? 0) + 1);
    await ctx.db.patch(submissionId, { paper: { outcome, reviewedAt } });
    return true;
  },
});

export const getClassAnswers = internalQuery({
  args: { teacherId: v.id("profiles"), assignment: v.string(), cursor: v.optional(v.string()) },
  returns: v.union(
    v.null(),
    v.object({
      classId: v.id("classes"),
      className: v.string(),
      slug: v.string(),
      title: v.string(),
      nextCursor: v.union(v.string(), v.null()),
      standards: v.array(v.object({ code: v.string(), isPrimary: v.boolean() })),
      submissions: v.array(
        v.object({
          submissionId: v.id("activity_submissions"),
          paper: v.optional(checkpointPaper),
          student: v.string(),
          username: v.string(),
          attemptNumber: v.number(),
          submittedAt: v.number(),
          parts: v.array(resultPart),
        }),
      ),
    }),
  ),
  handler: async (ctx, { teacherId, assignment, cursor }) => {
    const scope = await classCheckpoint(ctx, teacherId, assignment);
    if (!scope) return null;
    const { activity, room, lesson, item, standards } = scope;
    const page =
      activity &&
      (await ctx.db
        .query("activity_submissions")
        .withIndex("by_activity", (q) => q.eq("activityId", activity._id))
        .order("desc")
        .paginate({ numItems: 20, cursor: cursor ?? null }));
    const submissions = [];
    for (const row of page?.page ?? []) {
      const attempt = await classAttempt(ctx, scope, row);
      if (attempt) submissions.push(attempt);
    }
    return {
      classId: room._id,
      className: room.name,
      slug: lesson.slug,
      title: item.title,
      standards: standards.map(({ code, isPrimary }) => ({ code, isPrimary })),
      submissions,
      nextCursor: page && !page.isDone ? page.continueCursor : null,
    };
  },
});
