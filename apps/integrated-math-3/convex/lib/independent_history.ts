import credit from "../../curriculum/skill-graph/im3-independent-practice-credit.json";
import titles from "../../curriculum/skill-graph/prerelease-skill-titles.json";
import {
  gradeLesson11Practice,
  LESSON11_COMPONENT,
} from "../../lib/activities/lesson-1-1-practice";
import {
  runRealT6Loop,
  type StudentMisconceptionLoopState,
} from "@math-platform/knowledge-space-practice";
import { stepExercise } from "../../lib/activities/step-exercise";
import {
  buildPracticeSubmissionEnvelope,
  type PracticeSubmissionEnvelope,
  practiceSubmissionEnvelopeSchema,
} from "@math-platform/practice-core/contract";
import type { LessonPracticeReceipt } from "../../lib/activities/submission";
import type { Doc, Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import {
  answered,
  independentSteps,
  currentLessonPractice,
  lessonReview,
  validIndependentScore,
} from "./lesson_review";

// Read a page of submitted work. A practice score never changes standard mastery.
// The standards are the reviewed skill links from the shared graph at 9d4950d.
const assignments: Readonly<Record<string, string>> = credit.assigned;
const standards: Readonly<Record<string, { code: string; scope: string; plus?: boolean }[]>> =
  credit.standards;
const skillTitles: Readonly<Record<string, string>> = titles;

async function assignedExercise(ctx: QueryCtx, activity: Doc<"activities">) {
  const id = activity._id;
  const items = await ctx.db
    .query("practice_items")
    .withIndex("by_activityId", (q) => q.eq("activityId", id))
    .take(2);
  const stable = activity.stableActivityId;
  const match =
    stable && /^math\.im3\.lesson\.(\d+\.\d+)\.example-([1-9]\d*)\.independent$/.exec(stable);
  const item = items[0];
  if (
    !match ||
    activity.componentKey !== LESSON11_COMPONENT ||
    activity.learningEvidenceMode !== undefined ||
    activity.srsEligible !== false ||
    items.length !== 1 ||
    item.practiceItemId !== stable ||
    item.variantKey !== stable ||
    (item.legacyProblemFamilyId ?? stable) !== stable
  )
    return;
  const skillId = assignments[match[1] + "-" + match[2]];
  if (
    !skillId ||
    !skillTitles[skillId] ||
    !standards[skillId] ||
    (activity.masteryNodeId ?? skillId) !== skillId
  )
    return;
  const practice = currentLessonPractice(activity);
  if (!practice) return;
  const [variants, linkedItems] = await Promise.all([
    ctx.db
      .query("practice_variants")
      .withIndex("by_variantKey", (q) => q.eq("variantKey", stable))
      .take(2),
    ctx.db
      .query("practice_items")
      .withIndex("by_variantKey", (q) => q.eq("variantKey", stable))
      .take(2),
  ]);
  const variant = variants[0];
  if (
    linkedItems.length !== 1 ||
    linkedItems[0]._id !== item._id ||
    variants.length !== 1 ||
    variant.componentKey !== LESSON11_COMPONENT ||
    (variant.legacyProblemFamilyId ?? stable) !== stable ||
    variant.objectiveIds.length !== 1 ||
    variant.objectiveIds[0] !== skillId
  )
    return;
  return {
    practice,
    stable,
    lesson: match[1],
    example: Number(match[2]),
    skill: skillTitles[skillId],
    standards: standards[skillId],
  };
}

async function matchingActivities(ctx: QueryCtx, stable: string) {
  return ctx.db
    .query("activities")
    .withIndex("by_stable_activity_id", (q) => q.eq("stableActivityId", stable))
    .take(2);
}

export async function independentHistory(
  ctx: QueryCtx,
  studentId: Id<"profiles">,
  cursor: string | null,
) {
  const submissions = await ctx.db
    .query("activity_submissions")
    .withIndex("by_user", (q) => q.eq("userId", studentId))
    .order("desc")
    .paginate({ numItems: 40, cursor });
  const rows = submissions.page.filter(validIndependentScore);
  const ids = [...new Set(rows.map((row) => row.activityId))];
  const bindings = new Map(
    await Promise.all(
      ids.map(async (id) => {
        const activity = await ctx.db.get(id);
        if (!activity?.stableActivityId) return [id, null] as const;
        const matches = await matchingActivities(ctx, activity.stableActivityId);
        if (matches.length !== 1 || matches[0]._id !== id) return [id, null] as const;
        const exercise = await assignedExercise(ctx, activity);
        if (!exercise) return [id, null] as const;
        const { practice, ...detail } = exercise;
        return [
          id,
          {
            ...detail,
            // Use the current rubric for field names only. Keep all historical scores.
            expected: new Set(gradeLesson11Practice(practice, {}, true).map((p) => p.partId)),
          },
        ] as const;
      }),
    ),
  );
  const history = rows.flatMap((row) => {
    const binding = bindings.get(row.activityId);
    if (!binding) return [];
    const { stable, expected, ...detail } = binding;
    if (
      expected.size !== row.maxScore ||
      !row.submissionData.parts.every((p) => expected.has(p.partId))
    )
      return [];
    const review = lessonReview(stable, row.submissionData, row.score, row.maxScore, "teacher");
    return [
      {
        ...detail,
        at: row.gradedAt!,
        attempt: row.attemptOrdinal!,
        score: row.score!,
        maxScore: row.maxScore!,
        ...review,
      },
    ];
  });
  // A complete first page already identifies every exercise with a miss.
  // On a partial page, look up every group regardless of the visible rows.
  const misses =
    cursor === null && submissions.isDone
      ? new Set(
          history
            .filter((item) => item.attempt === 1 && item.score < item.maxScore)
            .map((item) => `math.im3.lesson.${item.lesson}.example-${item.example}.independent`),
        )
      : undefined;
  return {
    history,
    ...(await independentProgress(ctx, studentId, misses, "teacher")),
    nextCursor: submissions.isDone ? null : submissions.continueCursor,
  };
}

// One new question per number. Never expose its solution before submission.
export function gradeStepCheck(
  lesson: string,
  number: number,
  answer: string,
  submittedAt: string,
) {
  const exercise = stepExercise(lesson, number);
  if (!exercise || !answer.trim() || answer.length > 100) return;
  const isCorrect = exercise.accepts(answer);
  return buildPracticeSubmissionEnvelope({
    activityId: `math.im3.lesson.${lesson}.step.v1.${number}`,
    mode: "independent_practice",
    status: "graded",
    submittedAt,
    answers: { step: answer },
    parts: [
      {
        partId: "step",
        rawAnswer: answer,
        isCorrect,
        score: Number(isCorrect),
        maxScore: 1,
        hintsUsed: 0,
        revealStepsSeen: 0,
      },
    ],
  });
}

type ProgressStep = Omit<
  NonNullable<LessonPracticeReceipt["stepProgress"]>[number],
  "nextCheck"
> & {
  nextCheck?: { submissionId: Id<"activity_submissions">; number: number; prompt: string };
};

// A fixed exercise has one independent attempt. Corrections, history pagination
// and the current strand filter must not change the count of new exercises.
export async function independentProgress(
  ctx: QueryCtx,
  studentId: Id<"profiles">,
  focus?: string | ReadonlySet<string>,
  viewer: "student" | "teacher" = "student",
): Promise<{ stepProgress?: ProgressStep[] }> {
  const stepProgress: ProgressStep[] = [];
  for (const { lesson, title, exercises } of independentSteps) {
    const stable = (n: number) => `math.im3.lesson.${lesson}.example-${n}.independent`;
    const numbers = Object.keys(exercises).map(Number);
    if (
      focus !== undefined &&
      !numbers.some((n) => (typeof focus === "string" ? stable(n) === focus : focus.has(stable(n))))
    )
      continue;
    const evidence = await Promise.all(
      numbers.map(async (example) => {
        const [activity, duplicate] = await matchingActivities(ctx, stable(example));
        if (duplicate) return null;
        if (!activity) return;
        const [row, second] = await ctx.db
          .query("activity_submissions")
          .withIndex("by_user_activity_attempt_ordinal", (q) =>
            q.eq("userId", studentId).eq("activityId", activity._id),
          )
          .take(2);
        if (!row) return { example, activity };
        if (
          second?.attemptOrdinal === 1 ||
          row.attemptOrdinal !== 1 ||
          row.gradedBy !== undefined ||
          row.gradedAt !== row.submittedAt
        )
          return null;
        if (row.submissionData.parts.some((p) => p.hintsUsed !== 0 || p.revealStepsSeen !== 0))
          return;
        if (!validIndependentScore(row)) return null;
        const exercise = await assignedExercise(ctx, activity);
        if (!exercise) return null;
        const { parts, requires = [] } = exercises[example];
        const parsed = practiceSubmissionEnvelopeSchema.safeParse(row.submissionData);
        if (!parsed.success) return null;
        const data = parsed.data;
        const grades = new Map(data.parts.map((p) => [p.partId, p]));
        if (
          data.parts.some(
            (p) =>
              !answered(p.partId, p.rawAnswer, exercise.practice) || p.misconceptionTags?.length,
          )
        )
          return null;
        // Verify new evidence against the source question. Never change a saved grade.
        const rubric = gradeLesson11Practice(exercise.practice, data.answers, true);
        if (
          rubric.length !== grades.size ||
          rubric.some((p) => grades.get(p.partId)?.isCorrect !== p.isCorrect) ||
          parts.some((part) => !grades.has(part))
        )
          return null;
        if (requires.some((id) => !grades.get(id)?.isCorrect)) return;
        return {
          example,
          at: row.submittedAt,
          submissionId: row._id,
          stepChecks: row.stepChecks ?? [],
          submission: {
            ...data,
            parts: data.parts
              .filter((p) => parts.includes(p.partId))
              .map((p) => (p.isCorrect ? p : { ...p, misconceptionTags: [title] })),
          },
        };
      }),
    );
    if (evidence.includes(null)) continue;
    const attempts = evidence
      .flatMap((item) => (item?.submission ? [item] : []))
      .sort((a, b) => a.at - b.at);
    if (attempts.some((item, i) => i > 0 && item.at === attempts[i - 1].at)) continue;
    let state: StudentMisconceptionLoopState = { active: [], cleanStreaks: {} };
    function record(submission: PracticeSubmissionEnvelope) {
      const result = runRealT6Loop({
        submission,
        state,
        resolutionThreshold: 3,
        affectedSkillsByMisconception: new Map([[title, [title]]]),
        verifiedSkillIdsByPart: new Map(submission.parts.map((p) => [p.partId, [title]])),
      });
      state = result.updatedState;
      return result.detected.length > 0;
    }
    let missed: (typeof attempts)[number] | undefined;
    for (const attempt of attempts) {
      if (record(attempt.submission)) missed = attempt;
    }
    if (!missed) continue;
    let lastCheck: ProgressStep["lastCheck"];
    // Extra questions belong to the first attempt with the latest missed step.
    // Recheck the sequence against the same generator before counting it.
    let valid = true;
    let lastTime = attempts[attempts.length - 1].at;
    for (const [i, saved] of missed.stepChecks.entries()) {
      const time = Date.parse(saved.submittedAt);
      if (
        !(time > lastTime && time <= Date.now()) ||
        new Date(time).toISOString() !== saved.submittedAt
      ) {
        valid = false;
        break;
      }
      lastTime = time;
      const number = i + 1;
      const exercise = stepExercise(lesson, number);
      const answer = saved.answers.step;
      const grade =
        typeof answer === "string" && gradeStepCheck(lesson, number, answer, saved.submittedAt);
      const part = saved.parts[0];
      if (
        !state.active.includes(title) ||
        !exercise ||
        !grade ||
        saved.activityId !== grade.activityId ||
        saved.attemptNumber !== 1 ||
        saved.status !== "graded" ||
        saved.mode !== "independent_practice" ||
        saved.parts.length !== 1 ||
        part.partId !== "step" ||
        part.rawAnswer !== answer ||
        part.hintsUsed !== 0 ||
        part.revealStepsSeen !== 0 ||
        part.misconceptionTags?.length ||
        part.isCorrect !== grade.parts[0].isCorrect ||
        part.score !== grade.parts[0].score ||
        part.maxScore !== 1
      ) {
        valid = false;
        break;
      }
      if (!part.isCorrect) grade.parts[0].misconceptionTags = [title];
      record(grade);
      lastCheck = {
        number,
        prompt: exercise.prompt,
        answer,
        correct: part.isCorrect === true,
        explain: exercise.explain,
      };
    }
    if (!valid) continue;
    const correct = state.active.includes(title) ? state.cleanStreaks[title] : 3;
    let nextExample: number | undefined;
    if (correct < 3) {
      for (const item of evidence) {
        if (item?.activity && (await assignedExercise(ctx, item.activity))) {
          nextExample = item.example;
          break;
        }
      }
    }
    const number = missed.stepChecks.length + 1;
    const question =
      viewer === "student" && correct < 3 && !nextExample && stepExercise(lesson, number);
    stepProgress.push({
      lesson,
      title,
      example: missed.example,
      correct,
      ...(question && {
        nextCheck: { submissionId: missed.submissionId, number, prompt: question.prompt },
      }),
      ...(lastCheck && { lastCheck }),
      ...(nextExample && { nextExample }),
    });
  }
  return stepProgress.length ? { stepProgress } : {};
}
