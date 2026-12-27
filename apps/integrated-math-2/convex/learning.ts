import { numericAnswer } from "@math-platform/practice-core";
import { v, ConvexError, type Infer } from "convex/values";
import { internalMutation, internalQuery } from "./_generated/server";
import type { QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { activeAccount } from "./auth";
import { completedForLesson } from "./student";
import questions from "../curriculum/questions.json";
import reviews from "../curriculum/checkpoint-review.json";
import inventory from "./seed/standards_inventory.json";
import { exploreDirections, mixedExercises } from "../lib/student-directions";
import paper from "../curriculum/independent-paper.json";
import { independentText, originalSection } from "./seed/lesson_content";
import {
  questionSchema,
  gradeQuestion,
  matchesSavedGrade,
  matchesNumericAnswer,
  readFraction,
  requiresFraction,
  type Question,
} from "../lib/practice/question";

type Assignment = {
  assignmentId: Id<"class_lessons">;
  className: string;
  lessonId: Id<"lessons">;
  start: number;
};

async function lessonAssignment(
  ctx: Pick<QueryCtx, "db">,
  userId: Id<"profiles">,
  lessonId: Id<"lessons">,
  assignmentId?: string,
): Promise<Assignment | null> {
  const user = await activeAccount(ctx, userId);
  if (!user || user.role !== "student") return null;
  const enrollments = await ctx.db
    .query("class_enrollments")
    .withIndex("by_student_status", (q) => q.eq("studentId", userId).eq("status", "active"))
    .take(101);
  // Old lesson links are safe only when exactly one current assignment matches.
  if (assignmentId === undefined && enrollments.length > 100) return null;
  let selected: Assignment | null = null;
  for (const enrollment of enrollments) {
    if (enrollment.status !== "active") continue;
    const classroom = await ctx.db.get(enrollment.classId);
    if (!classroom || classroom.archived) continue;
    const teacher = await activeAccount(ctx, classroom.teacherId);
    if (!teacher || teacher.role === "student" || teacher.organizationId !== user.organizationId)
      continue;
    const assignment = await ctx.db
      .query("class_lessons")
      .withIndex("by_class_and_lesson", (q) =>
        q.eq("classId", classroom._id).eq("lessonId", lessonId),
      )
      .unique();
    if (!assignment || (assignmentId !== undefined && assignment._id !== assignmentId)) continue;
    const start = Math.max(enrollment.enrolledAt, assignment.assignedAt);
    if (
      selected ||
      !Number.isFinite(assignment.assignedAt) ||
      !Number.isFinite(enrollment.enrolledAt) ||
      start > Date.now()
    )
      return null;
    selected = { assignmentId: assignment._id, lessonId, className: classroom.name, start };
    if (assignmentId !== undefined) break;
  }
  return selected;
}

async function phaseProgress(
  ctx: Pick<QueryCtx, "db">,
  userId: Id<"profiles">,
  phaseId: Id<"phase_versions">,
  scope: Assignment,
) {
  const row = await ctx.db
    .query("student_progress")
    .withIndex("by_user_assignment_phase", (q) =>
      q.eq("userId", userId).eq("assignmentId", scope.assignmentId).eq("phaseId", phaseId),
    )
    .unique();
  const completed = completedForLesson(row, scope.lessonId, scope.start);
  return { row, completed };
}

export async function currentVersion(ctx: Pick<QueryCtx, "db">, lessonId: Id<"lessons">) {
  return ctx.db
    .query("lesson_versions")
    .withIndex("by_lesson_status_version", (q) =>
      q.eq("lessonId", lessonId).eq("status", "published"),
    )
    .order("desc")
    .first();
}
async function phaseContext(
  ctx: Pick<QueryCtx, "db">,
  userId: Id<"profiles">,
  phaseId: Id<"phase_versions">,
  assignmentId?: Id<"class_lessons">,
) {
  const phase = await ctx.db.get(phaseId);
  const version = phase ? await ctx.db.get(phase.lessonVersionId) : null;
  if (!phase || !version || version.status !== "published") throw new ConvexError("not_available");
  const scope = await lessonAssignment(ctx, userId, version.lessonId, assignmentId);
  if (!scope) throw new ConvexError("not_allowed");
  if ((await currentVersion(ctx, version.lessonId))?._id !== version._id)
    throw new ConvexError("not_available");
  const phases = await ctx.db
    .query("phase_versions")
    .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", version._id))
    .take(100);
  for (const earlier of phases.filter((p) => p.phaseNumber < phase.phaseNumber)) {
    const { completed } = await phaseProgress(ctx, userId, earlier._id, scope);
    if (!completed) throw new ConvexError("complete_previous_phase");
  }
  const sections = await ctx.db
    .query("phase_sections")
    .withIndex("by_phase_version", (q) => q.eq("phaseVersionId", phaseId))
    .take(100);
  return { phase, version, sections, scope };
}
const commonCoreStandards = new Map(
  inventory.filter((item) => item.framework === "CCSS-M").map((item) => [item.code, item]),
);
export const lessonStandardList = v.array(
  v.object({
    code: v.string(),
    isPrimary: v.boolean(),
    isPlus: v.optional(v.literal(true)),
    isExtension: v.optional(v.literal(true)),
  }),
);
export async function lessonStandards(
  ctx: Pick<QueryCtx, "db">,
  version: Id<"lesson_versions">,
  slug: string,
) {
  const links = await ctx.db
    .query("lesson_standards")
    .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", version))
    .take(101);
  if (links.length > 100) return [];
  const standards = await Promise.all(links.map((link) => ctx.db.get(link.standardId)));
  const codes = new Map<string, Infer<typeof lessonStandardList>[number]>();
  for (const [index, standard] of standards.entries()) {
    if (!standard?.isActive) continue;
    const { code } = standard;
    const definition = commonCoreStandards.get(code);
    if (!definition) continue;
    const isPlus = "isPlus" in definition && definition.isPlus;
    const isExtension =
      slug === "module-7-lesson-6" && (code === "S-MD.A.2" || code === "S-MD.B.5");
    // An inconsistent duplicate cannot turn a supporting link into a main link.
    const isPrimary =
      !isExtension && links[index].isPrimary && codes.get(code)?.isPrimary !== false;
    codes.set(code, {
      code,
      isPrimary,
      ...(isPlus && { isPlus: true }),
      ...(isExtension && { isExtension: true }),
    });
  }
  return [...codes.values()].sort(
    (a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.code.localeCompare(b.code),
  );
}

export function isCheckpointActivity(
  phase: Doc<"phase_versions">,
  sections: Doc<"phase_sections">[],
  activity: Doc<"activities">,
) {
  const section = sections[0];
  return (
    phase.phaseType === "assessment" &&
    sections.length === 1 &&
    section.phaseVersionId === phase._id &&
    section.sectionType === "activity" &&
    section.sequenceOrder === 1 &&
    section.content?.activityId === activity._id &&
    activity.componentKey === "im2-question" &&
    activity.masteryNodeId === undefined
  );
}

export function checkpoint(
  slug: string,
  phase: Doc<"phase_versions">,
  sections: Doc<"phase_sections">[],
  activity: Doc<"activities"> | null,
) {
  if (
    !Object.hasOwn(questions, slug) ||
    !activity ||
    !isCheckpointActivity(phase, sections, activity)
  )
    return;
  const key = slug as keyof typeof questions;
  const props = activity.props;
  // Both versions of 12.8 use the same review. Match the assigned points and solution together.
  const source =
    key === "module-12-lesson-8" && props?.prompt !== questions[key].prompt
      ? {
          prompt:
            "A quadratic model y = ax squared + bx + c passes through (0, 1), (1, 4), and (2, 9). Find a.",
          answer: 1,
          explanation:
            "The first point gives c = 1. The others give a + b = 3 and 4a + 2b = 8. Subtract twice the first equation to get 2a = 2, so a = 1.",
        }
      : questions[key];
  if (
    props?.kind !== "numeric" ||
    props.prompt !== source.prompt ||
    props.answer !== source.answer ||
    props.explanation !== source.explanation ||
    props.tolerance !== undefined ||
    props.hint !== undefined
  )
    return;
  return reviews[key];
}

function validAnswer(question: Question, answer: string) {
  return question.kind === "numeric"
    ? numericAnswer(answer) !== undefined
    : question.choices.some((choice) => choice.id === answer);
}
export function recordedCheckpoint(
  row: Doc<"activity_submissions">,
  lessonId: Id<"lessons">,
  activity: Doc<"activities"> | null,
) {
  const parsed = questionSchema.safeParse(activity?.props);
  if (
    activity?.componentKey !== "im2-question" ||
    activity._id !== row.activityId ||
    !parsed.success
  )
    return false;
  const data = row.submissionData;
  const part = Array.isArray(data?.parts) && data.parts.length === 1 ? data.parts[0] : null;
  return (
    row.lessonId === lessonId &&
    Number.isFinite(row.gradedAt) &&
    row.maxScore === 1 &&
    (row.score === 0 || row.score === 1) &&
    data?.contractVersion === "practice.v1" &&
    data.activityId === row.activityId &&
    data.mode === "assessment" &&
    data.status === "submitted" &&
    Number.isSafeInteger(data.attemptNumber) &&
    data.attemptNumber > 0 &&
    part?.partId === "response" &&
    part.maxScore === 1 &&
    part.score === row.score &&
    part.isCorrect === (row.score === 1) &&
    typeof part.rawAnswer === "string" &&
    part.rawAnswer === data.answers?.response &&
    (data.rawResponse === undefined || data.rawResponse === part.rawAnswer) &&
    validAnswer(parsed.data, part.rawAnswer) &&
    matchesSavedGrade(parsed.data, part.rawAnswer, row.score)
  );
}
const reviewState = v.object({
  title: v.string(),
  source: v.string(),
  submissionId: v.id("activity_submissions"),
  position: v.number(),
  stage: v.union(v.literal("step"), v.literal("retry"), v.literal("return")),
  prompt: v.string(),
  correctionAnswer: v.optional(v.string()),
  hint: v.optional(v.string()),
  feedback: v.optional(v.string()),
});
const reviewValidator = v.optional(reviewState);
type Guide = NonNullable<ReturnType<typeof checkpoint>> & {
  product?: (typeof reviews)["module-7-lesson-6"]["product"];
  outer?: (typeof reviews)["module-12-lesson-9"]["outer"];
  root?: (typeof reviews)["module-12-lesson-3"]["root"];
  equation?: (typeof reviews)["module-1-lesson-1"]["equation"];
};
type PracticeResult = {
  prompt: string;
  answers: string[];
  answerTimes: (number | null)[];
  outcome: "hint" | "correct" | "correct_after_hint" | "worked";
};
function reviewForAnswer(guide: Guide, answer: string, savedPrompt?: string) {
  // Keep a general step that the student answered before specific steps were available.
  if (savedPrompt === guide.step.prompt) return guide;
  const extra = guide.product ?? guide.outer ?? guide.root ?? guide.equation;
  const specific =
    savedPrompt !== undefined &&
    "earlierPrompt" in guide.specific &&
    guide.specific.earlierPrompt === savedPrompt
      ? {
          ...guide.specific,
          prompt: savedPrompt,
          teacher:
            "Both coordinates were −8 in this earlier question. Ask the student to show which move changed the height.",
        }
      : guide.specific;
  const checks = extra ? [specific, extra] : [specific];
  // Keep the previous tolerance only for a specific step the student already started.
  const step = checks.find((check) =>
    matchesNumericAnswer(answer, check.wrong, savedPrompt === check.prompt ? 1e-9 : undefined),
  );
  return step ? { ...step, step, retry: guide.retry } : guide;
}
function startReview(
  guide: ReturnType<typeof reviewForAnswer>,
  submissionId: Id<"activity_submissions">,
): Infer<typeof reviewState> {
  return {
    title: guide.title,
    source: guide.source,
    submissionId,
    position: 0,
    stage: "step",
    prompt: guide.step.prompt,
  };
}

// Replay at most two answers per question. A changed prompt or inconsistent grade
// cannot establish which step the student completed.
export function checkpointPractice(base: Guide, row: Doc<"activity_submissions">) {
  const attempts = row.checkpointPractice ?? [];
  if (row.score !== 0 || attempts.length > 4) return;
  const guide = reviewForAnswer(base, row.submissionData.answers.response, attempts[0]?.prompt);
  const results: PracticeResult[] = [];
  const review = startReview(guide, row._id);
  for (const { prompt, answer, correct, submittedAt } of attempts) {
    if (
      review.stage === "return" ||
      review.prompt !== prompt ||
      answer.length > 128 ||
      numericAnswer(answer) === undefined
    )
      return;
    const task = guide[review.stage];
    if (!matchesSavedGrade({ ...task, kind: "numeric" }, answer, correct ? 1 : 0)) return;
    review.position++;
    if (!correct && !review.hint) {
      results.push({
        prompt,
        answers: [answer],
        answerTimes: [submittedAt ?? null],
        outcome: "hint",
      });
      review.hint = task.hint;
      review.correctionAnswer = answer;
      continue;
    }
    if (review.hint) {
      const result = results[results.length - 1];
      result.answers.push(answer);
      result.answerTimes.push(submittedAt ?? null);
      result.outcome = correct ? "correct_after_hint" : "worked";
      delete review.hint;
      delete review.correctionAnswer;
    } else {
      results.push({
        prompt,
        answers: [answer],
        answerTimes: [submittedAt ?? null],
        outcome: "correct",
      });
    }
    review.feedback = (correct ? "" : "Worked step. ") + task.explanation;
    if (review.stage === "retry") {
      if (results[0].outcome === "worked")
        review.feedback += " Ask your teacher about the worked step from " + guide.source + ".";
      if (!correct) review.feedback += " Ask your teacher to check this new problem with you.";
    }
    review.stage = review.stage === "step" ? "retry" : "return";
    review.prompt = review.stage === "retry" ? guide.retry.prompt : "";
  }
  return { review, results, guide };
}
const checkpointHistoryLimit = 10;
async function latestCheckpoint(
  ctx: Pick<QueryCtx, "db">,
  userId: Id<"profiles">,
  activity: Doc<"activities">,
  phaseId: Id<"phase_versions">,
  scope: Assignment,
) {
  // The index orders each score separately. Ignore records that fail the saved answer check.
  const recent = (score: 0 | 1) =>
    ctx.db
      .query("activity_submissions")
      .withIndex("by_user_assignment_activity_phase_score_max", (q) =>
        q
          .eq("userId", userId)
          .eq("assignmentId", scope.assignmentId)
          .eq("activityId", activity._id)
          .eq("phaseId", phaseId)
          .eq("score", score)
          .eq("maxScore", 1),
      )
      .order("desc")
      .take(checkpointHistoryLimit);
  const [misses, successes] = await Promise.all([recent(0), recent(1)]);
  const verified = (row: Doc<"activity_submissions">) =>
    row.submittedAt >= scope.start && recordedCheckpoint(row, scope.lessonId, activity);
  const miss = misses.find(verified);
  const correct = successes.find(verified);
  if (!miss || !correct) {
    const found = miss ?? correct;
    if (!found) return null;
    // The other score may have a newer verified record just beyond the search limit.
    const other = miss ? successes : misses;
    if (
      other.length === checkpointHistoryLimit &&
      other[other.length - 1]._creationTime >= found._creationTime
    )
      return null;
    return found;
  }
  if (miss._creationTime !== correct._creationTime)
    return miss._creationTime > correct._creationTime ? miss : correct;
  const order = miss.submissionData.attemptNumber - correct.submissionData.attemptNumber;
  if (order === 0) return null;
  return order > 0 ? miss : correct;
}
const resultValidator = v.object({
  review: reviewValidator,
  score: v.number(),
  maxScore: v.number(),
  feedback: v.string(),
});
export const submitAnswer = internalMutation({
  args: {
    assignmentId: v.optional(v.id("class_lessons")),
    userId: v.id("profiles"),
    phaseId: v.id("phase_versions"),
    activityId: v.id("activities"),
    answer: v.string(),
    submissionKey: v.string(),
  },
  returns: resultValidator,
  handler: async (ctx, args): Promise<Infer<typeof resultValidator>> => {
    if (args.answer.length > 128 || !args.submissionKey || args.submissionKey.length > 80)
      throw new ConvexError("invalid_answer");
    const { sections, version, phase, scope } = await phaseContext(
      ctx,
      args.userId,
      args.phaseId,
      args.assignmentId,
    );
    if (
      !sections.some(
        (section) =>
          section.sectionType === "activity" && section.content?.activityId === args.activityId,
      )
    )
      throw new ConvexError("not_allowed");
    const activity = await ctx.db.get(args.activityId);
    const parsed = questionSchema.safeParse(activity?.props);
    if (activity?.componentKey !== "im2-question" || !parsed.success)
      throw new ConvexError("not_available");
    const { data: question } = parsed;
    if (!validAnswer(question, args.answer)) throw new ConvexError("invalid_answer");
    const { completed } = await phaseProgress(ctx, args.userId, args.phaseId, scope);
    const lesson = phase.phaseType === "assessment" ? await ctx.db.get(version.lessonId) : null;
    const guide = lesson && checkpoint(lesson.slug, phase, sections, activity);
    const existing = await ctx.db
      .query("activity_submissions")
      .withIndex("by_user_and_key", (q) =>
        q.eq("userId", args.userId).eq("submissionKey", args.submissionKey),
      )
      .unique();
    if (existing) {
      if (
        existing.assignmentId !== scope.assignmentId ||
        existing.submittedAt < scope.start ||
        existing.activityId !== args.activityId ||
        existing.phaseId !== args.phaseId ||
        existing.submissionData?.answers?.response !== args.answer ||
        (phase.phaseType === "assessment" &&
          !recordedCheckpoint(existing, version.lessonId, activity))
      )
        throw new ConvexError("replay_conflict");
      // Use the same verified attempt for replay, reload and checkpoint completion.
      if (
        isCheckpointActivity(phase, sections, activity) &&
        (await latestCheckpoint(ctx, args.userId, activity, args.phaseId, scope))?._id !==
          existing._id
      )
        throw new ConvexError("replay_conflict");
      const restore = guide && !completed && existing.score === 0;
      return {
        ...(restore ? { review: checkpointPractice(guide, existing)?.review } : {}),
        score: existing.score ?? 0,
        maxScore: existing.maxScore ?? 1,
        feedback: existing.feedback ?? "",
      };
    }
    if (completed) throw new ConvexError("phase_completed");
    if (
      question.kind === "numeric" &&
      requiresFraction(question.prompt) &&
      !readFraction(args.answer)
    )
      throw new ConvexError("invalid_answer");
    const result = gradeQuestion(question, args.answer);
    const now = Date.now();
    const history = ctx.db
      .query("activity_submissions")
      .withIndex("by_user_assignment_activity_phase", (q) =>
        q
          .eq("userId", args.userId)
          .eq("assignmentId", scope.assignmentId)
          .eq("activityId", args.activityId)
          .eq("phaseId", args.phaseId),
      )
      .order("desc");
    // Count each recent retry, even if an older record lost its attempt number.
    let attemptNumber = 1;
    for await (const prior of history) {
      if (!Number.isFinite(prior.submittedAt) || prior.submittedAt < scope.start) break;
      const number = prior.submissionData?.attemptNumber;
      if (
        Number.isSafeInteger(number) &&
        number > 0 &&
        Number.isSafeInteger(number + attemptNumber)
      ) {
        attemptNumber += number;
        break;
      }
      if (++attemptNumber > checkpointHistoryLimit) break;
    }
    const submissionData = {
      contractVersion: "practice.v1",
      activityId: args.activityId,
      mode: ["worked_example", "guided_practice", "assessment"].includes(phase.phaseType)
        ? phase.phaseType
        : "independent_practice",
      status: "submitted",
      attemptNumber,
      submittedAt: new Date(now).toISOString(),
      answers: { response: args.answer },
      parts: [
        {
          partId: "response",
          rawAnswer: args.answer,
          isCorrect: result.score === 1,
          score: result.score,
          maxScore: 1,
          feedback: result.feedback,
        },
      ],
    };
    const submissionId = await ctx.db.insert("activity_submissions", {
      assignmentId: scope.assignmentId,
      userId: args.userId,
      activityId: args.activityId,
      phaseId: args.phaseId,
      lessonId: version.lessonId,
      submissionKey: args.submissionKey,
      submissionData,
      ...result,
      submittedAt: now,
      gradedAt: now,
      createdAt: now,
      updatedAt: now,
    });
    return result.score === 0 && guide
      ? { ...result, review: startReview(reviewForAnswer(guide, args.answer), submissionId) }
      : result;
  },
});
export const submitReview = internalMutation({
  args: {
    assignmentId: v.optional(v.id("class_lessons")),
    userId: v.id("profiles"),
    phaseId: v.id("phase_versions"),
    submissionId: v.id("activity_submissions"),
    position: v.number(),
    prompt: v.string(),
    answer: v.string(),
  },
  returns: reviewState,
  handler: async (ctx, args) => {
    const { userId, phaseId, submissionId, position, prompt, answer } = args;
    if (answer.length > 128 || numericAnswer(answer) === undefined)
      throw new ConvexError("invalid_answer");
    const { phase, version, sections, scope } = await phaseContext(
      ctx,
      userId,
      phaseId,
      args.assignmentId,
    );
    const row = await ctx.db.get(submissionId);
    if (
      !row ||
      row.assignmentId !== scope.assignmentId ||
      row.userId !== userId ||
      row.phaseId !== phaseId ||
      row.lessonId !== version.lessonId ||
      row.score !== 0
    )
      throw new ConvexError("replay_conflict");
    const { completed } = await phaseProgress(ctx, userId, phaseId, scope);
    if (completed) throw new ConvexError("phase_completed");
    const lesson = await ctx.db.get(version.lessonId);
    const activity = await ctx.db.get(row.activityId);
    const guide = lesson && checkpoint(lesson.slug, phase, sections, activity);
    if (
      !guide ||
      !activity ||
      (await latestCheckpoint(ctx, userId, activity, phaseId, scope))?._id !== submissionId
    )
      throw new ConvexError("replay_conflict");
    const replay = checkpointPractice(guide, row);
    if (!replay || !Number.isInteger(position) || position < 0 || position > 3)
      throw new ConvexError("replay_conflict");
    const current = replay.review;
    // An exact retry after a lost response returns the current step without consuming another try.
    const saved = row.checkpointPractice?.[position];
    if (saved && saved.prompt === prompt && saved.answer === answer) return current;
    if (position !== current.position || current.stage === "return" || prompt !== current.prompt)
      throw new ConvexError("replay_conflict");
    if (requiresFraction(current.prompt) && !readFraction(answer))
      throw new ConvexError("invalid_answer");
    const correct =
      gradeQuestion({ ...replay.guide[current.stage], kind: "numeric" }, answer).score === 1;
    const checkpointPracticeAnswers = [
      ...(row.checkpointPractice ?? []),
      { prompt, answer, correct, submittedAt: Date.now() },
    ];
    const next = checkpointPractice(guide, {
      ...row,
      checkpointPractice: checkpointPracticeAnswers,
    });
    if (!next) throw new ConvexError("replay_conflict");
    await ctx.db.patch(submissionId, { checkpointPractice: checkpointPracticeAnswers });
    return next.review;
  },
});

export const completePhase = internalMutation({
  args: {
    assignmentId: v.optional(v.id("class_lessons")),
    userId: v.id("profiles"),
    phaseId: v.id("phase_versions"),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const { version, sections, phase, scope } = await phaseContext(
      ctx,
      args.userId,
      args.phaseId,
      args.assignmentId,
    );
    const { row: existing, completed } = await phaseProgress(ctx, args.userId, args.phaseId, scope);
    if (completed) return null;
    for (const section of sections) {
      if (section.sectionType !== "activity") continue;
      const activityId = section.content?.activityId as Id<"activities"> | undefined;
      if (!activityId) throw new ConvexError("not_available");
      const activity = phase.phaseType === "assessment" ? await ctx.db.get(activityId) : null;
      if (activity && isCheckpointActivity(phase, sections, activity)) {
        const latest = await latestCheckpoint(ctx, args.userId, activity, args.phaseId, scope);
        if (latest?.score !== 1) throw new ConvexError("complete_practice");
        continue;
      }
      const correct = await ctx.db
        .query("activity_submissions")
        .withIndex("by_user_assignment_activity_phase_score_max", (q) =>
          q
            .eq("userId", args.userId)
            .eq("assignmentId", scope.assignmentId)
            .eq("activityId", activityId)
            .eq("phaseId", args.phaseId)
            .eq("score", 1)
            .eq("maxScore", 1),
        )
        .order("desc")
        .take(phase.phaseType === "assessment" ? checkpointHistoryLimit : 1);
      if (!correct.some((row) => row.lessonId === scope.lessonId && row.submittedAt >= scope.start))
        throw new ConvexError("complete_practice");
      if (phase.phaseType === "assessment") {
        if (
          !correct.some(
            (row) =>
              row.submittedAt >= scope.start && recordedCheckpoint(row, version.lessonId, activity),
          )
        )
          throw new ConvexError("complete_practice");
      }
    }
    const now = Date.now();
    const data = {
      assignmentId: scope.assignmentId,
      userId: args.userId,
      phaseId: args.phaseId,
      lessonId: version.lessonId,
      status: "completed" as const,
      completedAt: now,
      updatedAt: now,
    };
    if (existing) await ctx.db.patch(existing._id, data);
    else
      await ctx.db.insert("student_progress", {
        ...data,
        createdAt: now,
        startedAt: now,
      });
    return null;
  },
});

function lessonText(
  lesson: Doc<"lessons">,
  version: Doc<"lesson_versions">,
  phase: Doc<"phase_versions">,
  sections: Doc<"phase_sections">[],
  markdown: string,
) {
  const original = originalSection(lesson, version, phase, sections);
  if (!original) return markdown;
  if (phase.phaseType === "explore") return exploreDirections(original.markdown);
  if (lesson.slug === "module-1-lesson-4" && original.title === "Example 1")
    return (
      "**Diagram for Problems 1 to 5**\n\n" +
      "Points X, T, W and V lie on a line in that order. Point U is above the line. " +
      "Triangle TUW has angles 2 at T, 3 at U and 1 at W. " +
      "Triangle WUV has angles 4 at W, 5 at U and 6 at V. Angle 7 is angle XTU.\n\n" +
      original.markdown
    );
  if (phase.phaseType === "independent_practice") {
    const task = paper[lesson.slug as keyof typeof paper];
    const exercises = mixedExercises(lesson.unitNumber, lesson.orderIndex, original.markdown);
    const diagrams =
      lesson.slug === "module-1-lesson-4"
        ? "**Problem 21.** Each square shares one side with the triangle. " +
          "Squares 1 and 3 meet at the 47° angle. Squares 2 and 3 meet at the 54° angle.\n\n" +
          "**Problems 22 to 27.** Call the left, top, right and bottom vertices A, B, C and D. " +
          "Point O lies between A and C on the horizontal line. " +
          "Triangle ABC has angles 5 at A, 4 at B and 6 at C. Its exterior angles are 2 at A, 1 at B and 7 at C. " +
          "Triangle AOD has angles 10 at A, 12 at O and 11 at D. Triangle COD has angles 9 at C, 13 at O and 14 at D. " +
          "Triangle ACD has exterior angles 3 at A and 8 at C.\n\n" +
          "**Problem 39.** Call the top left and top right vertices A and B. Call the bottom left and bottom right vertices C and D. " +
          "AB is 17 cm, AC is 12 cm and BC is 11 cm. CD is 8 cm and BD is 10 cm. " +
          "Triangle ABC has angles 1 at A, 2 at B and 3 at C. Triangle CBD has angles 4 at C, 5 at B and 6 at D.\n\n"
        : "";
    return independentText(task.prompt, diagrams + exercises);
  }
  return original.markdown;
}

const sectionValidator = v.union(
  v.object({ kind: v.literal("text"), markdown: v.string() }),
  v.object({
    kind: v.literal("question"),
    review: reviewValidator,
    saved: v.optional(v.object({ response: v.string(), correct: v.boolean() })),
    id: v.id("activities"),
    prompt: v.string(),
    answerType: v.union(v.literal("numeric"), v.literal("choice")),
    choices: v.array(v.object({ id: v.string(), text: v.string() })),
    hint: v.string(),
  }),
);
export const getLesson = internalQuery({
  args: { assignmentId: v.optional(v.string()), userId: v.id("profiles"), slug: v.string() },
  returns: v.union(
    v.null(),
    v.object({
      assignmentId: v.id("class_lessons"),
      className: v.string(),
      id: v.id("lessons"),
      title: v.string(),
      slug: v.string(),
      standards: v.optional(lessonStandardList),
      phases: v.array(
        v.object({
          id: v.id("phase_versions"),
          title: v.string(),
          number: v.number(),
          completed: v.boolean(),
          unlocked: v.boolean(),
          sections: v.array(sectionValidator),
        }),
      ),
    }),
  ),
  handler: async (ctx, args) => {
    const lesson = await ctx.db
      .query("lessons")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    if (!lesson) return null;
    const scope = await lessonAssignment(ctx, args.userId, lesson._id, args.assignmentId);
    if (!scope) return null;
    const version = await currentVersion(ctx, lesson._id);
    if (!version) return null;
    const phases = await ctx.db
      .query("phase_versions")
      .withIndex("by_lesson_version_and_phase", (q) => q.eq("lessonVersionId", version._id))
      .take(100);
    let unlocked = true;
    const result = [];
    for (const phase of phases) {
      const { completed } = await phaseProgress(ctx, args.userId, phase._id, scope);

      const sections = unlocked
        ? await ctx.db
            .query("phase_sections")
            .withIndex("by_phase_version_and_sequence", (q) => q.eq("phaseVersionId", phase._id))
            .take(100)
        : [];
      const content = [];
      for (const section of sections) {
        if (section.sectionType === "text" && typeof section.content?.markdown === "string")
          content.push({
            kind: "text" as const,
            markdown: lessonText(lesson, version, phase, sections, section.content.markdown),
          });
        else if (section.sectionType === "activity") {
          const activityId = section.content?.activityId as Id<"activities"> | undefined;
          const activity = activityId ? await ctx.db.get(activityId) : null;
          const parsed = questionSchema.safeParse(activity?.props);
          if (!activity || !parsed.success) throw new ConvexError("not_available");
          const guide = checkpoint(lesson.slug, phase, sections, activity);
          const latest =
            guide && (await latestCheckpoint(ctx, args.userId, activity, phase._id, scope));
          const review = !completed && guide && latest && checkpointPractice(guide, latest)?.review;
          content.push({
            kind: "question" as const,
            id: activity._id,
            prompt: parsed.data.prompt,
            ...(latest
              ? {
                  saved: {
                    response: latest.submissionData.answers.response,
                    correct: latest.score === 1,
                  },
                }
              : {}),
            ...(review ? { review } : {}),
            answerType: parsed.data.kind,
            choices: parsed.data.kind === "choice" ? parsed.data.choices : [],
            hint: parsed.data.hint ?? "",
          });
        }
      }
      result.push({
        id: phase._id,
        title: phase.title ?? `Phase ${phase.phaseNumber}`,
        number: phase.phaseNumber,
        completed,
        unlocked,
        sections: content,
      });
      unlocked = unlocked && completed;
    }
    return {
      assignmentId: scope.assignmentId,
      className: scope.className,
      id: lesson._id,
      title: version.title ?? lesson.title,
      slug: lesson.slug,
      standards: await lessonStandards(ctx, version._id, lesson.slug),
      phases: result,
    };
  },
});
