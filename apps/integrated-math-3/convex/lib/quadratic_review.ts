import type { Doc } from "../_generated/dataModel";

// A later error can follow from the first incorrect step. Offer one check.
// Never infer a failure from an absent grade or write mastery from a review.
export function quadraticReview(
  stableActivityId: string | undefined,
  data: Doc<"activity_submissions">["submissionData"],
  score: number | undefined,
  maxScore: number | undefined,
) {
  if (
    stableActivityId !== "math.im3.lesson.1.5.example-8.independent" ||
    data.status !== "graded" ||
    data.mode !== "independent_practice" ||
    score === undefined ||
    maxScore === undefined ||
    maxScore <= 0
  )
    return;
  const { parts } = data;
  const grades = new Map(parts.map(({ partId, isCorrect }) => [partId, isCorrect]));
  if (grades.size !== parts.length) return;
  for (const [part, check] of [
    ["normalized", "divide"],
    ["square-term", "constant"],
    ["squared-form", "balance"],
    ["real-part", "shift"],
    ["radicand", "imaginary"],
    ["positive-branch", "branches"],
    ["negative-branch", "branches"],
  ] as const) {
    const grade = grades.get(part);
    if (grade !== true) return grade === false ? check : undefined;
  }
}
