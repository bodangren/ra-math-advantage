import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { expect, it } from "vitest";
import { lesson71Examples } from "@/curriculum/im3/lesson-7-1-revised";
import { lesson74Examples } from "@/curriculum/im3/lesson-7-4-revised";
import { rationalChecks, rationalSteps } from "@/lib/activities/rational-review";
import { LESSON11_COMPONENT, lesson11NumericInput } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

const tasks = {
  "7.1-1": lesson71Examples[0],
  "7.4-2": lesson74Examples[1],
  "7.4-5": lesson74Examples[4],
} as const;

it("covers all and only the authored scored parts of each Independent task", () => {
  expect(Object.keys(rationalSteps)).toEqual(Object.keys(tasks));
  for (const id of Object.keys(tasks) as Array<keyof typeof tasks>) {
    const task = tasks[id]!.independent;
    const answers: Record<string, unknown> = Object.fromEntries(
      task.fields.map((field) => [
        field.id,
        Array.isArray(field.answer) ? field.answer[0] : field.answer,
      ]),
    );
    if (task.graph?.expectedPoints) answers.plot = task.graph.expectedPoints;
    const [lesson, example] = id.split("-");
    const result = gradeServerOwnedSubmission(
      {
        id,
        stableActivityId: `math.im3.lesson.${lesson}.example-${example}.independent`,
        componentKey: LESSON11_COMPONENT,
        props: {},
      },
      buildPracticeSubmissionEnvelope({ activityId: id, mode: "independent_practice", answers }),
    );
    expect(result.maxScore).toBe(id === "7.4-2" ? 15 : 6);
    expect(result.score).toBe(result.maxScore);
    expect(Object.keys(rationalSteps[id]).sort()).toEqual(
      result.submissionData.parts.map((part) => part.partId).sort(),
    );
  }
});

it("checks the original denominator before cancellation and separates the remaining factors", () => {
  expect(Object.keys(rationalSteps["7.1-1"])).toEqual(
    [
      "factor-numerator",
      "factor-denominator",
      "restrictions",
      "cancel",
      "numerator",
      "denominator",
    ].map((s) => "independent-6-" + s),
  );
  expect(new Set(Object.values(rationalSteps["7.1-1"])).size).toBe(6);
});

it("distinguishes algebraic and physical domains, a zero, both asymptotes, substitution and a plot", () => {
  const steps = rationalSteps["7.4-2"];
  expect(Object.keys(steps).slice(0, 4)).toEqual([
    "independent-7-function",
    "independent-7-algebraic-domain",
    "independent-7-physical-domain",
    "independent-7-zero",
  ]);
  expect(steps["independent-7-table-2"]).toBe(steps["independent-7-at-6"]);
  expect(new Set(Object.values(steps)).size).toBe(11);
});

it("provides usable answer controls, a hint, teacher guidance and a fresh return for each check", () => {
  const linked = new Set(Object.values(rationalSteps).flatMap((row) => Object.values(row)));
  expect([...linked].sort()).toEqual(Object.keys(rationalChecks).sort());
  for (const check of Object.values(rationalChecks)) {
    expect(check.teacher.trim()).not.toBe("");
    expect(check.retry.feedback.trim()).not.toBe("");
    expect(check.retry.prompt).not.toBe(check.prompt);
    for (const task of [check, check.retry]) {
      expect(task.hint.trim()).not.toBe("");
      expect(new Set(task.fields.map(([label]) => label)).size).toBe(task.fields.length);
      for (const field of task.fields) {
        if (field.length === 2) expect(lesson11NumericInput(String(field[1]))).toBe(field[1]);
        else {
          expect(field[2].filter((choice) => choice === field[1])).toHaveLength(1);
          expect(new Set<string>(field[2]).size).toBeGreaterThan(1);
        }
      }
    }
  }
});

it("keeps both canceled roots excluded on the new simplification", () => {
  const retry = rationalChecks[rationalSteps["7.1-1"]["independent-6-cancel"]].retry;
  expect(retry.fields.map((f) => f[1])).toEqual([
    "(t + 5)(t − 2)",
    "(t − 2)(t − 7)",
    0,
    2,
    7,
    "4t(t − 7)(t − 2)",
    "t + 5",
    "5t",
  ]);
  for (const t of [0, 2, 7]) expect(20 * t ** 2 * (t ** 2 - 9 * t + 14)).toBe(0);
  for (const t of [-4, 1, 3, 10])
    expect(
      (4 * t * (t - 7) * (t ** 2 + 3 * t - 10)) / (20 * t ** 2 * (t ** 2 - 9 * t + 14)),
    ).toBeCloseTo((t + 5) / (5 * t));
});

it("checks the cost model at each plotted and requested input and excludes the fractional zero from production", () => {
  const retry = rationalChecks[rationalSteps["7.4-2"].plot].retry;
  expect(retry.prompt).toContain(
    "Use the algebraic graph for intercepts, asymptotes and end behavior.",
  );
  expect(retry.prompt).toContain("Sketch the four observations on paper.");
  expect(retry.fields.map(([label]) => label)).toContain("Limit as n → −∞");
  expect(retry.fields.map(([label]) => label)).toContain("Limit as n → +∞");
  expect(rationalChecks.rationalLeftLimit.fields[0][0]).toBe("Limit as x → −∞");
  expect(rationalChecks.rationalRightLimit.fields[0][0]).toBe("Limit as x → +∞");
  const cost = (n: number) => (24 * n - 9) / (3 * n);
  expect(cost(3 / 8)).toBe(0);
  expect(retry.fields.map((f) => f[1])).toEqual([
    "8 − 3/n",
    "All real numbers except 0",
    "Positive integers",
    3 / 8,
    "No",
    "None",
    "n = 0",
    "C = 8",
    8,
    8,
    ...[1, 2, 3, 6].map(cost),
    "Four separate points",
    cost(4),
  ]);
});

it("checks reduction, restrictions, hole inputs and heights separately in Example 5", () => {
  const steps = rationalSteps["7.4-5"];
  expect(steps["independent-22-hole-2-x"]).toBe(steps["independent-22-hole-1-x"]);
  expect(steps["independent-22-hole-2-y"]).toBe(steps["independent-22-hole-1-y"]);
  const checks = [...new Set(Object.values(steps))].map((name) => rationalChecks[name]);
  expect(new Set(checks.map((c) => c.retry)).size).toBe(1);
  expect(checks.map((c) => c.fields.map((f) => f[1]))).toEqual([
    ["x + 5", "x − 6"],
    [-9, 3],
    [-7, 5, 2],
    [-13, 8],
  ]);
});

it("keeps a denominator factor after partial cancellation and classifies each exclusion", () => {
  const retry = rationalChecks.rationalHoleInputs.retry;
  expect(retry.prompt).toContain("(t + 8)(t + 4)(t − 4)(t + 12)/[(t + 8)(t + 4)²(t − 4)]");
  const numerator = (t: number) => (t + 8) * (t + 4) * (t - 4) * (t + 12);
  const denominator = (t: number) => (t + 8) * (t + 4) ** 2 * (t - 4);
  const reduced = (t: number) => (t + 12) / (t + 4);
  for (const t of [-8, -4, 4]) {
    expect(Math.abs(denominator(t))).toBe(0);
    expect(Math.abs(numerator(t))).toBe(0);
  }
  for (const t of [-10, 0, 7]) expect(numerator(t) / denominator(t)).toBeCloseTo(reduced(t));
  expect(Number.isFinite(reduced(-4))).toBe(false);
  expect(retry.fields.map((f) => f[1])).toEqual([
    "(t + 12)/(t + 4)",
    -8,
    -4,
    4,
    "Hole",
    "Vertical asymptote",
    "Hole",
    reduced(-8),
    reduced(4),
  ]);
});
