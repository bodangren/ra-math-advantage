import { convexToJson, type Value } from "convex/values";
import written from "../../curriculum/independent-written-review.json";
import credit from "../../curriculum/skill-graph/im3-independent-practice-credit.json";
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
import { AUTHORED_LESSON_EXAMPLES } from "../../lib/activities/server-grading";
import type { Doc } from "../_generated/dataModel";

import type { LessonPracticeReceipt } from "../../lib/activities/submission";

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

function scalar(raw: unknown) {
  return typeof raw === "string"
    ? raw.trim().length > 0
    : typeof raw === "number" && Number.isFinite(raw);
}

function answered(partId: string, raw: unknown, practice: Lesson11Practice) {
  if (partId === "offsets" || partId === "inputs" || partId === "table") {
    return Array.isArray(raw) && raw.length === (partId === "offsets" ? 2 : 5) && raw.every(scalar);
  }
  if (partId !== "plot") return scalar(raw);
  return (
    Array.isArray(raw) &&
    raw.length > 0 &&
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
  if (!match || !props) return;
  const [, lesson, number, mode] = match;
  const example = AUTHORED_LESSON_EXAMPLES[lesson]?.find((e) => e.number === Number(number));
  if (!example) return;
  const practice = mode === "guided" ? example.guided : example.independent;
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
) {
  return (
    data.contractVersion === "practice.v1" &&
    data.status === "graded" &&
    data.mode === "independent_practice" &&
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

function writtenStep([source, prompt, answer, wrongA, wrongB, hint, explanation]: StepCheck) {
  return { source, prompt, choices: [answer, wrongA, wrongB].sort(), answer, hint, explanation };
}

// One missed step can affect later answers. Keep later checks optional.
// Never infer a failure from an absent grade or write mastery from a review.
export function lessonReview(
  stableActivityId: string | undefined,
  data: Doc<"activity_submissions">["submissionData"],
  score: number | undefined,
  maxScore: number | undefined,
): Pick<LessonPracticeReceipt, "review" | "otherReviews" | "writtenReview"> | undefined {
  if (!stableActivityId) return;
  const match = /^math\.im3\.lesson\.(\d+\.\d+)\.example-([1-9]\d*)\.independent$/.exec(
    stableActivityId,
  );
  if (!match) return;
  const [, lesson, example] = match;
  const key = lesson + "-" + example;
  // A held skill can have a paper check. A withdrawn task cannot trigger review.
  if (Object.hasOwn(credit.withdrawn, key)) return;
  const assigned = Object.hasOwn(credit.assigned, key);
  if (!assigned && !Object.hasOwn(written, key)) return;
  const fields = steps[key];
  const checks = fields ? Object.entries(fields) : quadraticChecks(stableActivityId);
  const practice = AUTHORED_LESSON_EXAMPLES[lesson]?.find(
    (e) => e.number === Number(example),
  )?.independent;
  if (
    !practice ||
    score === maxScore ||
    !consistentLessonGrade(data, score, maxScore) ||
    data.parts.some((p) => !answered(p.partId, p.rawAnswer, practice))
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
  if (!Object.hasOwn(written, key)) return;
  const rubric = gradeLesson11Practice(practice, {}, true);
  if (rubric.length !== maxScore || rubric.some((p) => !grades.has(p.partId))) return;
  const [missed, ...later] = rubric.filter((p) => grades.get(p.partId) === false);
  if (!missed) return;
  const label = (id: string) => practice.fields.find((f) => f.id === id)?.label ?? extraLabels[id];
  const step = label(missed.partId);
  if (!step) return;
  const [question, explanation, problem, solution] = written[key as keyof typeof written];
  const task = { partId: missed.partId, step, question, explanation, problem, solution };
  const probe = assigned && paperChecks[key]?.[missed.partId];
  if (!probe) return { writtenReview: task };
  const check = writtenStep(probe);
  const prompts = new Set([check.prompt]);
  const otherChecks = later.flatMap(({ partId }) => {
    const next = paperChecks[key][partId];
    const step = label(partId);
    if (!step || !next || prompts.has(next[1])) return [];
    prompts.add(next[1]);
    return [{ partId, step, check: writtenStep(next) }];
  });
  return { writtenReview: { ...task, check, ...(otherChecks.length ? { otherChecks } : {}) } };
}
