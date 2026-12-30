import { im3Variant } from "./im3_practice";
import { independentExtensions } from "../../curriculum/im3/independent-extensions";
import exerciseChecks from "../../curriculum/im3/exercise-checks.json";
import previousAnswers from "../../curriculum/im3/previous-answers.json";
import credit from "../../curriculum/im3/skill-graph/im3-independent-practice-credit.json";
import { im3ExerciseSkill } from "../../lib/mastery/lesson-evidence";
import { currentSkillId } from "../../lib/mastery/graph";
import {
  gradeLesson11Practice,
  type Lesson11Practice,
  LESSON11_COMPONENT,
} from "../../lib/activities/lesson-1-1-practice";
import {
  runRealT6Loop,
  type StudentMisconceptionLoopState,
} from "@math-platform/knowledge-space-practice";
import { reviewChecks } from "../../lib/activities/lesson-review";
import { numericAnswer } from "@math-platform/practice-core";
import { nextStepNumber, squareConstant, stepExercise } from "../../lib/activities/step-exercise";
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
// Use the original assignment to validate the stored activity and its variant.
const assignments: Readonly<Record<string, string>> = credit.assigned;
const previousKeys: Record<string, Record<string, string | string[]>> = previousAnswers;
const standards: Readonly<Record<string, { code: string; scope: string; plus?: boolean }[]>> =
  credit.standards;
const independentId = /^math\.im3\.lesson\.(\d+\.\d+)\.example-([1-9]\d*)\.independent$/;

async function assignedExercise(ctx: QueryCtx, activity: Doc<"activities">) {
  const id = activity._id;
  const items = await ctx.db
    .query("practice_items")
    .withIndex("by_activityId", (q) => q.eq("activityId", id))
    .take(2);
  const stable = activity.stableActivityId;
  const match = stable && independentId.exec(stable);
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
  const key = match[1] + "-" + match[2];
  const skillId = assignments[key];
  if (!skillId || !standards[skillId] || (activity.masteryNodeId ?? skillId) !== skillId) return;
  const practice = currentLessonPractice(activity);
  if (!practice) return;
  const [variant, linkedItems] = await Promise.all([
    im3Variant(ctx, stable, activity._id),
    ctx.db
      .query("practice_items")
      .withIndex("by_variantKey", (q) => q.eq("variantKey", stable))
      .take(2),
  ]);
  if (
    linkedItems.length !== 1 ||
    linkedItems[0]._id !== item._id ||
    !variant ||
    variant.componentKey !== LESSON11_COMPONENT ||
    (variant.legacyProblemFamilyId ?? stable) !== stable ||
    variant.objectiveIds.length !== 1 ||
    variant.objectiveIds[0] !== skillId
  )
    return;
  const skill = im3ExerciseSkill(key);
  const changedSkill = skill?.id !== currentSkillId(skillId);
  return {
    practice,
    stable,
    lesson: match[1],
    example: Number(match[2]),
    skill: skill?.title ?? "Independent practice",
    standards: skill ? (standards[changedSkill ? skill.id : skillId] ?? []) : [],
    // Include the current title so the offline report can distinguish earlier skill links.
    ...(changedSkill && { changedSkill }),
  };
}

async function matchingActivities(ctx: QueryCtx, stable: string) {
  return ctx.db
    .query("activities")
    .withIndex("by_stable_activity_id", (q) => q.eq("stableActivityId", stable))
    .take(2);
}

async function uniqueActivity(ctx: QueryCtx, activity: Doc<"activities">) {
  if (!activity.stableActivityId) return false;
  const matches = await matchingActivities(ctx, activity.stableActivityId);
  return matches.length === 1 && matches[0]._id === activity._id;
}

export async function currentAssignedExercise(ctx: QueryCtx, activity: Doc<"activities">) {
  if (!(await uniqueActivity(ctx, activity))) return;
  return assignedExercise(ctx, activity);
}

// Keep a miss visible after unrelated work. A later attempt replaces only
// that activity's result. Never send a response, solution or submission ID.
export async function recentIndependentReview(
  ctx: QueryCtx,
  rows: Doc<"activity_submissions">[],
  isReady: (
    lesson: string,
    example: number,
    activity: Doc<"activities">,
  ) => Promise<boolean | undefined>,
) {
  const seen = new Set<Id<"activities">>();
  for (const row of rows) {
    if (seen.has(row.activityId)) continue;
    seen.add(row.activityId);
    if (row.score === row.maxScore || !validIndependentScore(row)) continue;
    const activity = await ctx.db.get(row.activityId);
    if (!activity) continue;
    const source = await currentAssignedExercise(ctx, activity);
    if (!source) continue;
    const feedback = lessonReview(source.stable, row.submissionData, row.score, row.maxScore);
    const reviewStep = feedback?.review
      ? reviewChecks[feedback.review].title
      : feedback?.writtenReview?.step;
    if (reviewStep) {
      const { skill, lesson, example } = source;
      if (await isReady(lesson, example, activity))
        return { skill, lesson, example, reviewStep, ready: true };
    }
  }
}

// A separate written check has no practice variant. Skip it when looking for a variant.
// A miss on the latest assigned exercise or an unverified result stops the search.
async function latestSuccessfulExercise(ctx: QueryCtx, rows: Doc<"activity_submissions">[]) {
  for (const row of rows) {
    if (!validIndependentScore(row)) return;
    const activity = await ctx.db.get(row.activityId);
    if (!activity || activity.componentKey !== LESSON11_COMPONENT) return;
    if (row.stableActivityId !== undefined && row.stableActivityId !== activity.stableActivityId)
      return;
    const match = independentId.exec(activity.stableActivityId ?? "");
    if (!match || !(await uniqueActivity(ctx, activity))) return;
    const key = match[1] + "-" + match[2];
    const separateCheck = Object.hasOwn(exerciseChecks, key);
    if (!separateCheck && row.score !== row.maxScore) return;
    const source = separateCheck ? undefined : await assignedExercise(ctx, activity);
    const practice = separateCheck ? currentLessonPractice(activity) : source?.practice;
    if (!practice) return;
    const rubric = gradeLesson11Practice(practice, {}, true);
    if (
      rubric.length !== row.maxScore ||
      rubric.some(({ partId }) => !row.submissionData.parts.some((p) => p.partId === partId))
    )
      return;
    if (source) return source;
  }
}

// A correction can lead to new work. It cannot make an attempted question new again.
export async function unusedIndependentExercises(
  ctx: QueryCtx,
  studentId: Id<"profiles">,
  rows: Doc<"activity_submissions">[],
) {
  const source = await latestSuccessfulExercise(ctx, rows);
  if (!source) return [];
  const key = source.lesson + "-" + source.example;
  const skill = im3ExerciseSkill(key);
  if (!skill) return [];
  const alternatives = Object.keys(assignments).filter(
    (k) => k !== key && im3ExerciseSkill(k)?.id === skill.id,
  );
  // There are at most five other fixed exercises for a skill. Check the full
  // attempt history by activity even when the first answer was months ago.
  const tasks = await Promise.all(
    alternatives.map(async (k) => {
      const [lesson, number] = k.split("-");
      const [target, duplicate] = await matchingActivities(
        ctx,
        `math.im3.lesson.${lesson}.example-${number}.independent`,
      );
      if (!target || duplicate) return;
      const previous = await ctx.db
        .query("activity_submissions")
        .withIndex("by_user_and_activity", (q) =>
          q.eq("userId", studentId).eq("activityId", target._id),
        )
        .first();
      if (previous || !(await assignedExercise(ctx, target))) return;
      return { skill: source.skill, lesson, example: Number(number), activity: target };
    }),
  );
  return tasks.filter((task) => task !== undefined);
}

// Some lesson exercises provide skill evidence without a registered practice variant.
// Show the saved attempts, but only a validated variant can supply standard links.
async function historyExercise(ctx: QueryCtx, activity: Doc<"activities">) {
  if (!(await uniqueActivity(ctx, activity))) return;
  const stable = activity.stableActivityId;
  const match = stable && independentId.exec(stable);
  if (!match) return;
  const key = match[1] + "-" + match[2];
  if (Object.hasOwn(assignments, key)) return assignedExercise(ctx, activity);
  if (
    !Object.hasOwn(exerciseChecks, key) ||
    activity.componentKey !== LESSON11_COMPONENT ||
    activity.srsEligible !== false ||
    activity.learningEvidenceMode !== undefined
  )
    return;
  const skill = im3ExerciseSkill(key);
  const practice = currentLessonPractice(activity);
  if (!skill || !practice) return;
  return {
    practice,
    stable,
    lesson: match[1],
    example: Number(match[2]),
    skill: skill.title,
    standards: [],
  };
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
        const exercise = activity && (await historyExercise(ctx, activity));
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
    // Written review shows each prompt once. Export every missed field in rubric order.
    const missed = new Set(
      row.submissionData.parts.filter((p) => !p.isCorrect).map((p) => p.partId),
    );
    return [
      {
        ...detail,
        at: row.gradedAt!,
        attempt: row.attemptOrdinal!,
        score: row.score!,
        maxScore: row.maxScore!,
        ...review,
        ...(review?.writtenReview?.check && {
          missedParts: [...expected].filter((part) => missed.has(part)),
        }),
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

// Only these operations reduce to the same input when their answers match.
// Opposite linear coefficients give the same square. Proportional linear
// denominators give the same excluded input or vertical asymptote.
function repeatedInput(lesson: string, practice: Lesson11Practice, part: string) {
  if (lesson !== "1.5" && lesson !== "2.4" && lesson !== "7.4") return;
  const answer = practice.fields.find((field) => field.id === part)?.answer;
  if (typeof answer === "number") return answer;
  if (typeof answer === "string" && answer.startsWith("x=")) return numericAnswer(answer.slice(2));
  if (answer && typeof answer === "object" && "value" in answer) return answer.value;
}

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
    const bindings = { ...exercises };
    for (const [key, { after }] of Object.entries(independentExtensions)) {
      const [source, number] = key.split("-");
      if (source === lesson && exercises[after]) bindings[Number(number)] = exercises[after];
    }
    const numbers = Object.keys(bindings).map(Number);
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
        // Score an optional attempt, but keep short checks available until the student tries it.
        if (!row) return exercises[example] ? { example, activity } : undefined;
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
        const { parts, requires = [] } = bindings[example];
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
        const { practice } = exercise;
        const current = gradeLesson11Practice(practice, data.answers, true);
        const agrees = (rubric: typeof current) => {
          if (rubric.length !== grades.size) return false;
          if (rubric.every((p) => grades.get(p.partId)?.isCorrect === p.isCorrect)) return true;
          // Only quadratic tables accepted full-width numbers before the keyboard fix.
          // Check the entire earlier rubric. Never give a saved miss new credit.
          return (
            !practice.quadraticTable &&
            rubric.every(({ partId, rawAnswer, isCorrect }) => {
              const fullWidth =
                typeof rawAnswer === "string" && /[０-９＋－．／，]/.test(rawAnswer);
              return grades.get(partId)?.isCorrect === (isCorrect && !fullWidth);
            })
          );
        };
        if (parts.some((part) => !grades.has(part))) return null;
        // Some questions gained alternatives or changed from text to choices.
        // Verify the entire attempt against one set of keys and one grading rule.
        const earlierAnswers = previousKeys[lesson + "-" + example];
        const earlier = earlierAnswers && {
          ...practice,
          fields: practice.fields.map((field) =>
            Object.hasOwn(earlierAnswers, field.id)
              ? {
                  ...field,
                  options: undefined,
                  answer: earlierAnswers[field.id],
                }
              : field,
          ),
        };
        const replays = (rule: Parameters<typeof gradeLesson11Practice>[3]) =>
          agrees(gradeLesson11Practice(practice, data.answers, true, rule)) ||
          (!!earlier && agrees(gradeLesson11Practice(earlier, data.answers, true, rule)));
        if (
          !agrees(current) &&
          !replays("divisionSign") &&
          !replays("equationSides") &&
          // A step form can be correct today and have a saved miss from the previous rubric.
          !replays("stepForms") &&
          // The previous rubric recognized full-width input but required the original text form.
          !replays("textForms") &&
          // A keyboard form can be correct today and have a saved miss under the earlier rubric.
          !replays("keyboard") &&
          !(lesson === "5.1" && replays("shiftText")) &&
          // Only the radius counts for this step. Preserve earlier ratio grades.
          !(lesson === "9.2" && replays("roundedRatio"))
        ) {
          // A former empty-set spelling miss gives no evidence either way.
          // Keep any other exercise in the lesson and leave the saved grade unchanged.
          if ((lesson === "4.6" && example === 3) || (lesson === "7.6" && example === 2)) {
            const fields = practice.fields.map((field) =>
              Array.isArray(field.answer) && field.answer.includes("empty set")
                ? {
                    ...field,
                    answer: field.answer.filter(
                      (value) =>
                        value !== "no solutions" && (lesson !== "4.6" || value !== "no solution"),
                    ),
                  }
                : field,
            );
            if (
              agrees(
                gradeLesson11Practice({ ...practice, fields }, data.answers, true, "textForms"),
              )
            )
              return;
          }
          // Keep recorded center misses and their checks. A mislabeled y-coordinate
          // that once passed cannot advance the count of correct centers.
          if (
            lesson === "4.4" &&
            agrees(gradeLesson11Practice(practice, data.answers, true, "centerY"))
          ) {
            if (parts.every((id) => grades.get(id)?.isCorrect)) return;
          } else if (
            // An earlier text check could join digits. Keep unrelated steps, but do not
            // advance on a field or prerequisite that depended on joining those digits.
            current.some(
              (p) => typeof p.rawAnswer === "string" && /[\d.]\s+[\d.]/.test(p.rawAnswer),
            ) &&
            agrees(gradeLesson11Practice(practice, data.answers, true, "joinedDigits"))
          ) {
            if (
              current.some(
                (p) =>
                  (parts.includes(p.partId) || requires.includes(p.partId)) &&
                  !p.isCorrect &&
                  grades.get(p.partId)?.isCorrect,
              )
            )
              return;
          } else {
            // Earlier Lesson 1.4 grades compared fraction strings. Require one complete
            // matching rubric, including the same zero-form verdict in both versions.
            if (lesson !== "1.4" || (example !== 1 && example !== 6)) return null;
            const original = practice.fields.map((field) =>
              field.answerFormat?.startsWith("exact")
                ? { ...field, answerFormat: undefined }
                : field,
            );
            if (
              !agrees(
                gradeLesson11Practice(
                  { ...practice, fields: original },
                  data.answers,
                  true,
                  "textForms",
                ),
              )
            )
              return null;
          }
        }
        if (requires.some((id) => !grades.get(id)?.isCorrect)) return;
        return {
          example,
          input: repeatedInput(lesson, practice, parts[0]),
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
    // An assignment can become available after extra practice has started.
    // Keep the order within each saved set and replay both kinds of work by time.
    const attempts = evidence.flatMap((item) => (item?.submission ? [item] : []));
    const events = attempts
      .flatMap((attempt) => [
        { at: attempt.at, attempt, saved: undefined },
        ...attempt.stepChecks.map((saved, i) => ({
          at: Date.parse(saved.submittedAt),
          attempt,
          saved,
          previous: i ? Date.parse(attempt.stepChecks[i - 1].submittedAt) : attempt.at,
        })),
      ])
      .sort((a, b) => a.at - b.at);
    if (
      events.some(
        ({ at }, i) =>
          !Number.isFinite(at) || at > Date.now() || (i > 0 && at === events[i - 1].at),
      )
    )
      continue;
    let state: StudentMisconceptionLoopState = { active: [], cleanStreaks: {} };
    const used = new Set<number>();
    // Keep every saved grade and every miss. A repeated success cannot
    // substitute for a new question, even when the surrounding task changes.
    function record(submission: PracticeSubmissionEnvelope, input?: number) {
      if (input !== undefined) {
        if (used.has(input) && submission.parts.every((part) => part.isCorrect)) return false;
        used.add(input);
      }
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
    let lastCheck: ProgressStep["lastCheck"];
    let valid = true;
    // Use each question only once in this lesson, even after a new assigned miss.
    let number = 1;
    let localNumber = 1;
    let skippedReview = false;
    let skippedExtension = false;
    for (const event of events) {
      const { at, attempt, saved } = event;
      if (!saved) {
        if (record(attempt.submission, attempt.input)) {
          missed = attempt;
          lastCheck = undefined;
          localNumber = 1;
        }
        continue;
      }
      if (
        attempt !== missed ||
        at <= event.previous ||
        new Date(at).toISOString() !== saved.submittedAt
      ) {
        valid = false;
        break;
      }
      // Older records restarted at question 1 on a new miss. Verify those
      // answers in sequence, but count only the first use of each question.
      const savedNumber = Number(saved.activityId.split(".").at(-1));
      const next = nextStepNumber(lesson, number);
      const previousNext = nextStepNumber(lesson, number, true);
      const exercise = stepExercise(lesson, savedNumber);
      const answer = saved.answers.step;
      const grade =
        typeof answer === "string" &&
        gradeStepCheck(lesson, savedNumber, answer, saved.submittedAt);
      const part = saved.parts[0];
      if (
        !state.active.includes(title) ||
        (savedNumber !== next &&
          (skippedExtension || savedNumber !== previousNext) &&
          (skippedReview || (savedNumber !== number && savedNumber !== localNumber))) ||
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
      localNumber = savedNumber + 1;
      if (savedNumber < number) continue;
      // Once a saved sequence skips a review question it cannot switch back
      // to the old consecutive questions or restart at a new assigned miss.
      if (savedNumber > number) skippedReview = true;
      if (savedNumber === next && previousNext !== next) skippedExtension = true;
      if (!part.isCorrect) grade.parts[0].misconceptionTags = [title];
      record(grade, lesson === "1.5" ? squareConstant(savedNumber) : undefined);
      lastCheck = {
        number: savedNumber,
        prompt: exercise.prompt,
        answer,
        correct: part.isCorrect === true,
        explain:
          !part.isCorrect && exercise.feedback ? exercise.feedback(answer) : exercise.explain,
      };
      number = savedNumber + 1;
    }
    if (!valid || !missed) continue;
    const correct = state.active.includes(title) ? state.cleanStreaks[title] : 3;
    let nextExample: number | undefined;
    if (correct < 3) {
      for (const item of evidence) {
        if (!item?.activity) continue;
        const task = await assignedExercise(ctx, item.activity);
        if (!task) continue;
        const input = repeatedInput(lesson, task.practice, bindings[item.example].parts[0]);
        if (input === undefined || !used.has(input)) {
          nextExample = item.example;
          break;
        }
      }
    }
    number = nextStepNumber(lesson, number);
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
