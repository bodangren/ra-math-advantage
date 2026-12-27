import { expect, it } from "vitest";
import { toConvexActivityId } from "@math-platform/practice-core/contract";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

function grade(props: Record<string, unknown>, rawAnswer: unknown, other: unknown = rawAnswer) {
  const [partId, key] =
    props.variant === "find_intercepts"
      ? ["intercepts", "intercepts"]
      : props.variant === "graph_system"
        ? ["intersections", "intersections"]
        : ["placed_points", "placedPoints"];
  return gradeServerOwnedSubmission(
    { id: "graph", componentKey: "graphing-explorer", props },
    {
      contractVersion: "practice.v1",
      activityId: toConvexActivityId("graph"),
      mode: "guided_practice",
      attemptNumber: 1,
      status: "submitted",
      submittedAt: new Date().toISOString(),
      answers: { [key]: other },
      parts: [{ partId, rawAnswer, isCorrect: true, score: 1, maxScore: 1 }],
      artifact: { graphState: { equation: "y=0" } },
    },
  );
}
const parabola = { equation: "y=x^2-4" };
const points = [
  { x: -2, y: 0 },
  { x: 0, y: -4 },
  { x: 2, y: 0 },
];
it("grades from the stored equation, without a point key or client grade", () => {
  const result = grade(parabola, points);
  expect(result).toMatchObject({
    score: 1,
    maxScore: 1,
    submissionData: { status: "graded", parts: [{ isCorrect: true }] },
  });
  expect(result.masteryContractVersion).toBeUndefined();
  for (const wrong of [
    [],
    [{ x: 0, y: 0 }],
    points.slice(0, 1),
    [...points, points[1]],
    [...points, { x: 1, y: 0 }],
    [...points, { x: NaN, y: 0 }],
  ]) {
    expect(grade(parabola, wrong)).toMatchObject({
      score: 0,
      maxScore: 1,
      submissionData: { parts: [{ isCorrect: false }] },
    });
  }
  expect(grade(parabola, points, []).score).toBe(0);
  expect(
    grade(
      {
        ...parabola,
        points: [
          [-2, 0],
          [2, 0],
        ],
      },
      [points[2], points[0]],
    ).score,
  ).toBe(1);
  expect(
    grade(
      {
        ...parabola,
        points: [
          [-2, 0],
          [2, 0],
        ],
      },
      points,
    ).score,
  ).toBe(0);
});
const intercept = (x: number) => ({ type: "intercept", data: { x, y: 0 }, timestamp: 1 });
const none = [{ type: "no_intercepts", data: null, timestamp: 1 }];
it.each([
  ["x^2-4", [intercept(-2), intercept(2)], 1],
  ["x^2-4", [intercept(-2)], 0],
  ["x^2-4", [intercept(2), intercept(2)], 0],
  ["x^2-4", none, 0],
  ["f(x) = x² + 4", none, 1],
  ["x^2+4", [], 0],
  ["x^2+4", [...none, intercept(1)], 0],
  ["x^2 - 4x + 4", [intercept(2)], 1],
  ["y=2x-4", [intercept(2)], 1],
  ["x^2+4x+3", [intercept(-1), intercept(-3)], 1],
  ["x^2+4x+3", [intercept(-1), intercept(-4)], 0],
  ["x^2+4x+3+sin(x)", none, 0],
  ["0", none, 0],
] as const)("checks the full set of roots for %s", (equation, raw, score) => {
  expect(grade({ equation, variant: "find_intercepts" }, raw)).toMatchObject({
    score,
    maxScore: 1,
  });
});
it("checks all intersections with the given line", () => {
  const props = { variant: "graph_system", equation: "x^2", linearEquation: "y=2x" };
  expect(
    grade(props, [
      { x: 0, y: 0 },
      { x: 2, y: 4 },
    ]).score,
  ).toBe(1);
  expect(
    grade(props, [
      { x: 0, y: 0 },
      { x: 2, y: 0 },
    ]).score,
  ).toBe(0);
  expect(grade(props, [{ x: 0, y: 0 }]).score).toBe(0);
  expect(grade(props, "none").score).toBe(0);
  expect(grade({ ...props, linearEquation: "y=-1" }, "none").score).toBe(1);
});
it("does not accept supplied key points on an unsupported or inconsistent curve", () => {
  for (const equation of ["unknown(x)", "x^2+4"]) {
    expect(
      grade(
        {
          equation,
          points: [
            [-2, 0],
            [2, 0],
          ],
        },
        [points[0], points[2]],
      ).score,
    ).toBe(0);
  }
});

it.each(["explore", "rate_of_change"])(
  "keeps %s ungraded even for points on the curve",
  (variant) => {
    const result = grade({ ...parabola, variant }, points);
    expect(result.score).toBeUndefined();
    expect(result.submissionData.parts[0].score).toBeUndefined();
  },
);
