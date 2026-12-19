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

function checksFor(stable: string | undefined): readonly Check[] | undefined {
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

// A later error can follow from the first incorrect step. Offer one check.
// Never infer a failure from an absent grade or write mastery from a review.
export function quadraticReview(
  stableActivityId: string | undefined,
  data: Doc<"activity_submissions">["submissionData"],
  score: number | undefined,
  maxScore: number | undefined,
) {
  const checks = checksFor(stableActivityId);
  if (
    !checks ||
    data.status !== "graded" ||
    data.mode !== "independent_practice" ||
    score === undefined ||
    maxScore === undefined ||
    maxScore !== checks.length ||
    data.parts.length !== maxScore ||
    score !== data.parts.filter((p) => p.isCorrect).length ||
    data.parts.some(
      (p) =>
        typeof p.isCorrect !== "boolean" ||
        (p.score !== undefined && p.score !== Number(p.isCorrect)) ||
        (p.maxScore !== undefined && p.maxScore !== 1) ||
        !(typeof p.rawAnswer === "string"
          ? p.rawAnswer.trim()
          : typeof p.rawAnswer === "number" && Number.isFinite(p.rawAnswer)),
    )
  )
    return;
  const { parts } = data;
  const grades = new Map(parts.map(({ partId, isCorrect }) => [partId, isCorrect]));
  if (grades.size !== parts.length) return;
  if (checks.some(([part]) => !grades.has(part))) return;
  return checks.find(([part]) => grades.get(part) === false)?.[1];
}
