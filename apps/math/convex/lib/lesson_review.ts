import { convexToJson, type Value } from "convex/values";
import exercises from "../../curriculum/im3/exercise-checks.json";
import extraProblems from "../../curriculum/im3/independent-extra-practice.json";
import written from "../../curriculum/im3/independent-written-review.json";
import credit from "../../curriculum/im3/skill-graph/im3-independent-practice-credit.json";
import {
  FREE_PLOT_LIMIT,
  gradeLesson11Practice,
  publicLesson11Practice,
  type Lesson11Practice,
} from "../../lib/activities/lesson-1-1-practice";
import type { StepCheck } from "../../lib/activities/step-check";
import { earlyChecks } from "../../lib/activities/early-checks";
import { middleChecks } from "../../lib/activities/middle-checks";
import { laterChecks } from "../../lib/activities/later-checks";
import { dataAndTrigChecks } from "../../lib/activities/data-trig-checks";
import { functionSteps } from "../../lib/activities/function-review";
import { graphSteps } from "../../lib/activities/graph-review";
import { polynomialSteps } from "../../lib/activities/polynomial-review";
import { rationalSteps } from "../../lib/activities/rational-review";
import { independentExtensions } from "../../curriculum/im3/independent-extensions";
import { independentPracticeFor } from "../../lib/courses/independent";
import { authoredPractice } from "../../lib/activities/server-grading";
import type { QueryCtx } from "../_generated/server";
import type { Doc } from "../_generated/dataModel";

import { reviewSharedStep } from "../../lib/activities/shared-step";
import type { ReviewedStep, LessonPracticeReceipt } from "../../lib/activities/submission";

type Check = readonly [string, NonNullable<LessonPracticeReceipt["review"]>];

const formulaInputs: readonly Check[] = [
  ["discriminant", "discriminant"],
  ["negated-b", "negate"],
  ["radical-factor", "radical"],
  ["radicand", "radical"],
  ["denominator", "denominator"],
];

// Order the operations by mathematical dependency. The stored parts may arrive in any order.
const steps: Readonly<Record<string, Readonly<Record<string, Check[1]>>>> = {
  ...polynomialSteps,
  ...functionSteps,
  ...graphSteps,
  ...rationalSteps,
};

const paperChecks: Record<string, Record<string, StepCheck>> = {
  ...earlyChecks,
  ...middleChecks,
  ...laterChecks,
  ...dataAndTrigChecks,
};

function quadraticChecks(stable: string): readonly Check[] | undefined {
  switch (stable) {
    case "math.im3.lesson.1.5.example-4.independent":
      return [
        ["half", "half"],
        ["constant", "constant"],
        ["binomial", "binomial"],
      ];
    case "math.im3.lesson.1.5.example-5.independent":
      return [
        ["normalized", "move"],
        ["add", "constant"],
        ["square-form", "balance"],
        ["root-positive", "realBranches"],
        ["root-negative", "realBranches"],
        ["check", "substitute"],
      ];
    case "math.im3.lesson.1.5.example-7.independent":
      return [
        ["normalized", "divide"],
        ["square-term", "constant"],
        ["squared-form", "balance"],
        ["root-one", "realBranches"],
        ["root-two", "realBranches"],
        ["check-one", "substitute"],
        ["check-two", "substitute"],
      ];
    case "math.im3.lesson.1.5.example-10.independent":
      return [
        ["square-term", "constant"],
        ["vertex-form", "vertexForm"],
        ["axis", "axis"],
        ["vertex", "vertex"],
        ["extremum", "extremum"],
        ["extremum-value", "extremumValue"],
      ];
    case "math.im3.lesson.1.5.example-8.independent":
      return [
        ["normalized", "divide"],
        ["square-term", "constant"],
        ["squared-form", "balance"],
        ["real-part", "shift"],
        ["radicand", "imaginary"],
        ["positive-branch", "branches"],
        ["negative-branch", "branches"],
      ];
    case "math.im3.lesson.1.6.example-2.independent":
      return [
        ...formulaInputs,
        ["center", "quotient"],
        ["root-1", "rootCoefficients"],
        ["root-2", "rootCoefficients"],
      ];
    case "math.im3.lesson.1.6.example-3.independent":
      return [
        ...formulaInputs,
        ["real-part", "quotient"],
        ["positive-imaginary-root", "rootCoefficients"],
        ["negative-imaginary-root", "rootCoefficients"],
      ];
    case "math.im3.lesson.1.6.example-4.independent":
      return ["square", "nonsquare", "zero", "negative"].flatMap((kind): Check[] => [
        [kind + "-d", "discriminant"],
        [kind + "-count", "realCount"],
        [kind + "-type", "rootType"],
      ]);
  }
}

// Count one operation per new exercise. A missed setup can also cause a later error.
export const independentSteps: readonly {
  lesson: string;
  title: string;
  exercises: Readonly<Record<number, { parts: readonly string[]; requires?: readonly string[] }>>;
}[] = [
  {
    lesson: "1.4",
    title: "Write a quadratic equation in zero form",
    exercises: {
      1: { parts: ["zero-form"] },
      2: { parts: ["zero-form"] },
      4: { parts: ["zero-form"] },
      5: { parts: ["zero-form"] },
      6: { parts: ["zero-form"] },
    },
  },
  {
    lesson: "1.5",
    title: "Complete the square",
    exercises: {
      4: { parts: ["constant"], requires: ["half"] },
      5: { parts: ["add"], requires: ["normalized"] },
      7: { parts: ["square-term"], requires: ["normalized"] },
      8: { parts: ["square-term"], requires: ["normalized"] },
      10: { parts: ["square-term"] },
    },
  },
  {
    lesson: "1.6",
    title: "Find the discriminant",
    exercises: {
      2: { parts: ["discriminant"] },
      3: { parts: ["discriminant"] },
      4: { parts: ["square-d", "nonsquare-d", "zero-d", "negative-d"] },
    },
  },
  {
    lesson: "2.4",
    title: "Find the value excluded by the divisor",
    exercises: {
      2: { parts: ["restriction"] },
      3: { parts: ["restriction"] },
      4: { parts: ["excluded"] },
      5: { parts: ["excluded"] },
    },
  },
  {
    lesson: "4.1",
    title: "Find both outputs in a composition of ordered pairs",
    exercises: {
      4: {
        parts: ["fg", "gf"].flatMap((order) =>
          [1, 2, 3, 4].flatMap((i) => [
            `independent-pairs-${order}-first-${i}`,
            `independent-pairs-${order}-second-${i}`,
          ]),
        ),
      },
    },
  },
  {
    lesson: "4.4",
    title: "Find the center of a translated cube root graph",
    exercises: {
      5: { parts: ["center-x", "center-y"], requires: ["curve"] },
    },
  },
  {
    lesson: "4.6",
    title: "Check a candidate after squaring",
    exercises: {
      3: {
        parts: [
          "independent-original-left",
          "independent-original-right",
          "independent-extraneous",
          "independent-set",
        ],
        requires: ["independent-candidate"],
      },
    },
  },
  {
    lesson: "5.1",
    title: "Find the horizontal asymptote",
    exercises: {
      1: { parts: ["asymptote"] },
      2: { parts: ["f-asymptote", "g-asymptote"] },
      3: { parts: ["asymptote"], requires: ["k"] },
      6: { parts: ["asymptote"] },
      7: { parts: ["asymptote"] },
    },
  },
  {
    lesson: "7.3",
    title: "Find the shifts of a reciprocal graph",
    // Example 5 supplies both asymptotes in the graph description.
    exercises: {
      4: { parts: ["independent-48-h", "independent-48-k"], requires: ["independent-48-rule"] },
    },
  },
  {
    lesson: "7.4",
    title: "Find the vertical asymptote",
    exercises: {
      1: { parts: ["independent-4-vertical-asymptote"], requires: ["independent-4-function"] },
      2: { parts: ["independent-7-vertical-asymptote"], requires: ["independent-7-function"] },
      3: { parts: ["independent-10-vertical-asymptote"], requires: ["independent-10-function"] },
      4: { parts: ["independent-14-vertical-asymptote"], requires: ["independent-14-function"] },
    },
  },
  {
    lesson: "7.6",
    title: "Check a candidate in the original rational equation",
    exercises: {
      1: {
        parts: ["independent-4-check-left", "independent-4-check-right", "independent-4-result"],
        requires: ["independent-4-restrictions", "independent-4-candidates"],
      },
      2: {
        parts: ["independent-9-check", "independent-9-result"],
        requires: ["independent-9-restrictions", "independent-9-candidate"],
      },
    },
  },
  {
    lesson: "8.3",
    title: "Find the arithmetic mean",
    // Examples 2 and 3 show the calculator result before submission.
    exercises: { 1: { parts: ["independent-2-mean"] } },
  },
  {
    lesson: "9.2",
    title: "Find the distance from the origin",
    exercises: {
      3: { parts: ["radius"] },
      4: { parts: ["radius"] },
    },
  },
  {
    lesson: "9.6",
    title: "Find the amplitude",
    exercises: {
      1: { parts: ["i1-amplitude"] },
      2: { parts: ["i2-amplitude"] },
      3: { parts: ["i3-amplitude"] },
      5: { parts: ["i5-amplitude"] },
    },
  },
];

function scalar(raw: unknown) {
  return typeof raw === "string"
    ? raw.trim().length > 0
    : typeof raw === "number" && Number.isFinite(raw);
}

// Lesson 2.1 accepts a count of zero with no marks. Older submissions could
// also include a positive count with no marks. Keep the recorded graph miss.
function unmarkedIntercepts(
  practice: Lesson11Practice | undefined,
  partId: string,
  correct?: boolean,
) {
  return (
    partId === "plot" &&
    correct === false &&
    practice?.graph?.freePlot &&
    !practice.graph.findIntersections &&
    practice.fields.some((field) => field.id === "count")
  );
}

export function answered(
  partId: string,
  raw: unknown,
  practice: Lesson11Practice,
  correct?: boolean,
) {
  if (partId === "offsets" || partId === "inputs" || partId === "table") {
    return Array.isArray(raw) && raw.length === (partId === "offsets" ? 2 : 5) && raw.every(scalar);
  }
  if (partId !== "plot") return scalar(raw);
  return (
    Array.isArray(raw) &&
    (raw.length > 0 || unmarkedIntercepts(practice, partId, correct)) &&
    (practice.graph?.freePlot
      ? raw.length <= FREE_PLOT_LIMIT
      : raw.length === (practice.quadraticTable ? 5 : practice.graph?.expectedPoints?.length)) &&
    raw.every(
      (point: unknown) =>
        typeof point === "object" &&
        point !== null &&
        "x" in point &&
        "y" in point &&
        Number.isFinite(point.x) &&
        Number.isFinite(point.y),
    )
  );
}

const extraLabels: Record<string, string> = {
  offsets: "Offsets from the axis",
  inputs: "Table inputs",
  table: "Table outputs",
  plot: "Plotted points",
  "model-family": "Model family",
};

// The stored public exercise is what the student sees. The stable ID alone
// cannot tell us if its prompt, labels, or graph still match the rubric.
export function currentLessonPractice({
  stableActivityId,
  props,
}: Pick<Doc<"activities">, "stableActivityId" | "props">) {
  const match = /^math\.im3\.lesson\.(\d+\.\d+)\.example-([1-9]\d*)\.(guided|independent)$/.exec(
    stableActivityId ?? "",
  );
  const practice = match
    ? authoredPractice(match[1], Number(match[2]), match[3] === "guided" ? "guided" : "independent")
    : independentPracticeFor(stableActivityId);
  if (!practice || !props) return;
  const expected = publicLesson11Practice(practice);
  if (
    JSON.stringify(convexToJson(props as Value)) === JSON.stringify(convexToJson(expected as Value))
  ) {
    return practice;
  }
}

// The server saves each graded answer both in answers and in its scored part.
// Do not infer a weakness or report a score from conflicting copies.
export function consistentLessonGrade(
  data: Doc<"activity_submissions">["submissionData"],
  score: number | undefined,
  maxScore: number | undefined,
  guided = false,
) {
  return (
    data.contractVersion === "practice.v1" &&
    data.status === "graded" &&
    data.mode === (guided ? "guided_practice" : "independent_practice") &&
    data.parts.length > 0 &&
    data.parts.length === maxScore &&
    new Set(data.parts.map((p) => p.partId)).size === maxScore &&
    score === data.parts.filter((p) => p.isCorrect).length &&
    data.parts.every(
      (p) =>
        typeof p.isCorrect === "boolean" &&
        !p.hintsUsed &&
        !p.revealStepsSeen &&
        p.score === Number(p.isCorrect) &&
        p.maxScore === 1 &&
        Object.hasOwn(data.answers, p.partId) &&
        JSON.stringify(p.rawAnswer) === JSON.stringify(data.answers[p.partId]),
    )
  );
}

export type PracticeAttempt = Pick<
  Doc<"activity_submissions">,
  "userId" | "activityId" | "submissionData" | "score" | "maxScore" | "attemptOrdinal" | "gradedAt"
>;

export function validIndependentScore(row: PracticeAttempt) {
  return validReviewScore(row);
}

function validReviewScore(row: PracticeAttempt, practice?: Lesson11Practice, guided = false) {
  const { submissionData: data, score, maxScore, attemptOrdinal, gradedAt } = row;
  return (
    data.activityId === row.activityId &&
    attemptOrdinal !== undefined &&
    Number.isSafeInteger(attemptOrdinal) &&
    attemptOrdinal > 0 &&
    data.attemptNumber === attemptOrdinal &&
    gradedAt !== undefined &&
    Number.isFinite(gradedAt) &&
    gradedAt >= 0 &&
    gradedAt <= 8640000000000000 &&
    consistentLessonGrade(data, score, maxScore, guided) &&
    data.parts.every((p) =>
      typeof p.rawAnswer === "string"
        ? p.rawAnswer.trim().length > 0
        : Array.isArray(p.rawAnswer)
          ? p.rawAnswer.length > 0 || unmarkedIntercepts(practice, p.partId, p.isCorrect)
          : typeof p.rawAnswer === "number" && Number.isFinite(p.rawAnswer),
    )
  );
}

function answerText(value: unknown) {
  if (!Array.isArray(value)) return String(value);
  if (!value.length) return "No points marked";
  // answered() has checked each table entry or point.
  return value
    .map((entry) => (typeof entry === "object" ? `(${entry.x}, ${entry.y})` : String(entry)))
    .join(", ");
}

// A perfect correction reopens the first attempt's review. Use its identity
// for sharing too. Never attach a check to the corrected score.
export function stepSharing(
  row: PracticeAttempt & Pick<Doc<"activity_submissions">, "_id" | "sharedSteps">,
  review: ReturnType<typeof lessonReview>,
  practice: Lesson11Practice | undefined,
) {
  if (
    !(review?.review || review?.writtenReview?.check) ||
    !row.attemptOrdinal ||
    !validReviewScore(row, practice)
  )
    return;
  return {
    share: { submissionId: row._id, attempt: row.attemptOrdinal, steps: row.sharedSteps ?? [] },
  };
}

export function sharedLessonSteps(
  activity: Doc<"activities">,
  row: Doc<"activity_submissions">,
): ReviewedStep[] {
  const practice = currentLessonPractice(activity);
  if (
    !row.sharedSteps?.length ||
    row.activityId !== activity._id ||
    !practice ||
    !validReviewScore(row, practice)
  )
    return [];
  const review = lessonReview(
    activity.stableActivityId,
    row.submissionData,
    row.score,
    row.maxScore,
  );
  if (!review) return [];
  // Read earlier prompts only for saved shares. New answers must match the current check.
  const task = review.writtenReview;
  if (task) {
    for (const { step, prompt } of row.sharedSteps) {
      let old: StepCheck | undefined;
      if (
        (activity.stableActivityId === "math.im3.lesson.4.6.example-3.independent" ||
          activity.stableActivityId === "math.im3.lesson.4.6.example-1.independent") &&
        step === "independent-candidate"
      )
        old = middleChecks["4.6-4"][step];
      if (
        activity.stableActivityId === "math.im3.lesson.7.6.example-1.independent" &&
        step === "independent-4-candidates"
      )
        old = laterChecks["7.6-2"]["independent-9-candidate"];
      if (
        activity.stableActivityId === "math.im3.lesson.4.5.example-5.independent" &&
        /^product-[1-4]$/.test(step)
      )
        old = middleChecks["4.5-4"]["independent-combined"];
      if (
        activity.stableActivityId === "math.im3.lesson.4.1.example-4.independent" &&
        /^independent-pairs-gf-second-[1-4]$/.test(step)
      )
        old = middleChecks["4.1-4"]["independent-pairs-fg-second-1"];
      if (
        (activity.stableActivityId === "math.im3.lesson.8.3.example-2.independent" &&
          step === "independent-4-standard-deviation") ||
        (activity.stableActivityId === "math.im3.lesson.8.3.example-3.independent" &&
          /^independent-8-class[12]-standard-deviation$/.test(step))
      )
        old = dataAndTrigChecks["8.3-1"]["independent-2-standard-deviation"];
      if (!old || old[1] !== prompt) continue;
      const candidate =
        task.partId === step ? task : task.otherChecks?.find((c) => c.partId === step);
      if (candidate) candidate.check = writtenStep(old);
    }
  }
  const parts = row.submissionData.parts.map(({ partId, isCorrect }) => ({
    partId,
    isCorrect: isCorrect === true,
  }));
  return row.sharedSteps.flatMap((check) => reviewSharedStep({ ...review, parts }, check) ?? []);
}

// Compare the two recorded marks. A correction of the same problem gives
// no new mastery evidence. Never reconstruct missing marks from today's key.
export async function lessonComparison(
  ctx: QueryCtx,
  activity: Doc<"activities">,
  row: PracticeAttempt,
  audience: "student" | "teacher" = "student",
) {
  const guided = audience === "teacher" && activity.stableActivityId?.endsWith(".guided");
  const { attemptOrdinal: attempt, score: currentScore, maxScore, gradedAt } = row;
  if (
    attempt === undefined ||
    attempt < 2 ||
    currentScore === undefined ||
    maxScore === undefined ||
    gradedAt === undefined ||
    row.activityId !== activity._id ||
    (!guided && !activity.stableActivityId?.endsWith(".independent"))
  )
    return;
  const practice = currentLessonPractice(activity);
  if (!practice || !validReviewScore(row, practice, guided)) return;
  const [first, duplicate] = await ctx.db
    .query("activity_submissions")
    .withIndex("by_user_activity_attempt_ordinal", (q) =>
      q.eq("userId", row.userId).eq("activityId", row.activityId).eq("attemptOrdinal", 1),
    )
    .take(2);
  if (
    !first ||
    duplicate ||
    first.score === undefined ||
    first.maxScore !== maxScore ||
    first.gradedAt === undefined ||
    first.gradedAt > gradedAt ||
    !validReviewScore(first, practice, guided)
  )
    return;
  // Guided quadratic tables supply the inputs. Only independent work scores them.
  const rubric = gradeLesson11Practice(practice, {}, !guided);
  if (rubric.length !== maxScore) return;
  const byPart = (r: PracticeAttempt) => new Map(r.submissionData.parts.map((p) => [p.partId, p]));
  const before = byPart(first);
  const now = byPart(row);
  const parts: NonNullable<LessonPracticeReceipt["comparison"]>["parts"] = [];
  for (const { partId } of rubric) {
    const old = before.get(partId);
    const current = now.get(partId);
    if (
      !old ||
      !current ||
      !answered(partId, old.rawAnswer, practice, old.isCorrect) ||
      !answered(partId, current.rawAnswer, practice, current.isCorrect)
    )
      return;
    if (old.isCorrect && current.isCorrect) continue;
    const label = practice.fields.find((f) => f.id === partId)?.label ?? extraLabels[partId];
    if (!label) return;
    parts.push({
      partId,
      label,
      firstCorrect: old.isCorrect === true,
      currentCorrect: current.isCorrect === true,
      firstAnswer: answerText(old.rawAnswer),
      currentAnswer: answerText(current.rawAnswer),
    });
  }
  if (!parts.length) return;
  const comparison = { attempt, firstScore: first.score, currentScore, maxScore, parts };
  const review =
    !guided && currentScore === maxScore
      ? lessonReview(activity.stableActivityId, first.submissionData, first.score, maxScore)
      : undefined;
  if (!review) return { comparison, followUp: undefined };
  return {
    comparison,
    ...stepSharing(first, review, practice),
    followUp: {
      ...review,
      parts: first.submissionData.parts.map(({ partId, isCorrect }) => ({
        partId,
        isCorrect: isCorrect === true,
      })),
    },
  };
}

function writtenStep([source, prompt, answer, wrongA, wrongB, hint, explanation]: StepCheck) {
  return { source, prompt, choices: [answer, wrongA, wrongB].sort(), answer, hint, explanation };
}

// Only the marked operation can suggest a written check. A lesson score cannot.
function writtenSkill(key: string, part: string, grades: ReadonlyMap<string, boolean | undefined>) {
  switch (key) {
    case "4.1-1":
    case "4.1-2":
      return "4a";
    case "4.1-3":
      return part === "independent-combined-function" ? "4a" : undefined;
    case "4.5-3":
      return "4j";
    case "4.5-4":
      return part === "independent-combined" ? "4j" : undefined;
    case "4.5-5":
      return /^(product|simplified)-[1-4]$/.test(part) ? "4j" : undefined;
    case "5.3-1":
      return /^independent-(3|5|9)-(exponents|answer)$/.test(part) ? "5e" : undefined;
    case "5.3-2":
      return /^independent-(rule|y-neg[2347]|asymptote)$/.test(part) ? "5e" : undefined;
    case "5.3-3":
      return "5e";
    case "5.3-4":
      return ["exponential-rule", "v129", "v128"].includes(part) ? "5e" : undefined;
    case "6.1-1":
    case "6.1-2":
      return "6a";
    case "6.1-3":
      return ["independent-17-base", "independent-17-argument"].includes(part) ? "6a" : undefined;
    case "7.5-1":
    case "7.5-2":
      return "7i";
    case "7.5-3":
    case "7.5-4":
      return "7j";
    case "8.1-1":
    case "8.1-2":
    case "8.1-3":
      return "8a";
    case "8.1-4":
    case "8.1-5":
      return /^independent-(11|16)-(sample|population)$/.test(part) ? "8a" : undefined;
    case "8.2-2":
      return /^independent-17-(ace-probability|trial-count|observed-aces|experimental-probability|compare)$/.test(
        part,
      )
        ? "8c"
        : undefined;
    case "8.2-3":
      return /^independent-15-(theoretical-probability|raffle-count|all-basketball-count|frequency|compare)$/.test(
        part,
      )
        ? "8c"
        : undefined;
    case "8.4-1":
    case "8.4-2":
      return "8f";
    case "9.1-1":
    case "9.1-2":
    case "9.1-3":
      return "9a";
    case "9.1-4":
    case "9.1-5":
      return "9b";
    case "9.1-6":
      return ["radius", "central-angle", "arc-length-exact"].includes(part) ? "9b" : undefined;
    case "9.2-5":
      return ["terminal-angle", "coterminal-angle-degrees"].includes(part) ? "9a" : undefined;
    case "9.2-6":
    case "9.3-5":
      return part === "coterminal-angle" ? "9a" : undefined;
    case "9.6-4":
      // A wrong tide model can also produce a wrong depth at nine hours.
      return part === "i4-at-9" &&
        ["i4-amplitude", "i4-midline", "i4-period", "i4-model"].every(
          (id) => grades.get(id) === true,
        )
        ? "9g"
        : undefined;
    case "9.3-3":
    case "9.3-4":
      return part === "period" ? "9g" : undefined;
  }
}

const independentId = /^math\.im3\.lesson\.(\d+\.\d+)\.example-([1-9]\d*)\.independent$/;

export function extraPractice(
  stableActivityId: string | undefined,
  row: PracticeAttempt,
  practice: Lesson11Practice | undefined,
) {
  if (
    !stableActivityId ||
    !practice ||
    row.attemptOrdinal !== 1 ||
    row.score !== row.maxScore ||
    !validReviewScore(row, practice)
  )
    return;
  const match = independentId.exec(stableActivityId);
  if (!match) return;
  const key = match[1] + "-" + match[2];
  if (!Object.hasOwn(credit.assigned, key)) return;
  const rubric = gradeLesson11Practice(practice, {}, true);
  if (
    rubric.length !== row.maxScore ||
    rubric.some(({ partId }) => !row.submissionData.parts.some((p) => p.partId === partId))
  )
    return;
  // Reuse the written return problem. Interactive reviews need a separate paper problem.
  const task =
    written[key as keyof typeof written]?.slice(2) ??
    extraProblems[key as keyof typeof extraProblems];
  if (task) return { problem: task[0], solution: task[1] };
}

// One missed step can affect later answers. Keep later checks optional.
// Never infer a failure from an absent grade or write mastery from a review.
export function lessonReview(
  stableActivityId: string | undefined,
  data: Doc<"activity_submissions">["submissionData"],
  score: number | undefined,
  maxScore: number | undefined,
  audience: "student" | "teacher" = "student",
):
  | (Pick<LessonPracticeReceipt, "review" | "otherReviews" | "writtenReview"> & {
      exerciseCheck?: string;
    })
  | undefined {
  if (!stableActivityId) return;
  const match = independentId.exec(stableActivityId);
  if (!match) return;
  const [, lesson, example] = match;
  const key = lesson + "-" + example;
  const assigned = Object.hasOwn(credit.assigned, key);
  const withdrawn = Object.hasOwn(credit.withdrawn, key);
  // A former assignment can keep its follow-up. Lesson evidence uses the current skill.
  const followUp = withdrawn ? exercises[key as keyof typeof credit.withdrawn] : undefined;
  if (!assigned && !withdrawn && !Object.hasOwn(written, key)) return;
  // Equivalent fields use the same earlier step. Only the new question supplies its score.
  const original = independentExtensions[key]?.after ?? example;
  const source = lesson + "-" + original;
  const fields = steps[source];
  const checks = fields
    ? Object.entries(fields)
    : quadraticChecks(`math.im3.lesson.${lesson}.example-${original}.independent`);
  const practice = authoredPractice(lesson, Number(example), "independent");
  if (
    !practice ||
    (score === maxScore && (assigned || audience !== "teacher")) ||
    !consistentLessonGrade(data, score, maxScore) ||
    data.parts.some((p) => !answered(p.partId, p.rawAnswer, practice, p.isCorrect))
  )
    return;
  const grades = new Map(data.parts.map(({ partId, isCorrect }) => [partId, isCorrect]));
  if (assigned && checks) {
    if (checks.length !== maxScore || checks.some(([part]) => !grades.has(part))) return;
    const [review, ...otherReviews] = new Set(
      checks.filter(([part]) => grades.get(part) === false).map(([, step]) => step),
    );
    if (!review) return;
    return otherReviews.length ? { review, otherReviews } : { review };
  }

  // A missed field identifies work to inspect. The paper task checks one component
  // of this assignment. The field does not establish a prerequisite failure.
  const rubric = gradeLesson11Practice(practice, {}, true);
  if (rubric.length !== maxScore || rubric.some((p) => !grades.has(p.partId))) return;
  // Even a full score on a partial task can leave a step untested. The separate
  // teacher question gives no credit and never restores a withdrawn assignment.
  const extra = audience === "teacher" && !assigned ? { exerciseCheck: key } : undefined;
  if (score === maxScore || (withdrawn && !paperChecks[source])) return extra;
  if (!followUp && !Object.hasOwn(written, source)) return;
  const errors = rubric.filter((p) => grades.get(p.partId) === false);
  if (source === "7.6-6") {
    // Keep exclusions first. The numerator determines the zeros, even when the worksheet asks for zeros first.
    const zeros = errors.findIndex((p) => p.partId === "independent-24-zeros");
    if (zeros >= 0 && errors[zeros + 1]?.partId === "independent-24-numerator") {
      [errors[zeros], errors[zeros + 1]] = [errors[zeros + 1], errors[zeros]];
    }
  }
  const [missed, ...later] = errors;
  if (!missed) return;
  const label = (id: string) => practice.fields.find((f) => f.id === id)?.label ?? extraLabels[id];
  const step = label(missed.partId);
  if (!step) return;
  const [question, explanation, originalProblem, originalSolution] = followUp
    ? [followUp.check, followUp.help, followUp.return.prompt, followUp.return.solution]
    : written[source as keyof typeof written];
  // Reuse the step check. Give each exercise its own return problem.
  const [problem, solution] = extraProblems[key as keyof typeof extraProblems] ?? [
    originalProblem,
    originalSolution,
  ];
  const task: NonNullable<LessonPracticeReceipt["writtenReview"]> = {
    partId: missed.partId,
    step,
    question,
    explanation,
    problem,
    solution,
  };
  if (audience === "teacher") {
    for (const { partId } of [missed, ...later]) {
      const code = writtenSkill(source, partId, grades);
      const marked = label(partId);
      if (code && marked) {
        task.teacherCheck = { code, step: marked };
        break;
      }
    }
  }
  const probe = paperChecks[source]?.[missed.partId];
  if (!probe) return { ...extra, writtenReview: task };
  const check = writtenStep(probe);
  const prompts = new Set([check.prompt]);
  const otherChecks = later.flatMap(({ partId }) => {
    const next = paperChecks[source][partId];
    const step = label(partId);
    if (!step || !next || prompts.has(next[1])) return [];
    prompts.add(next[1]);
    return [{ partId, step, check: writtenStep(next) }];
  });
  return {
    ...extra,
    writtenReview: { ...task, check, ...(otherChecks.length ? { otherChecks } : {}) },
  };
}
