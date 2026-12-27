// @vitest-environment node
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core/contract";
import { expect, it } from "vitest";
import { laterChecks } from "@/lib/activities/later-checks";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { authoredPractice, gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

function check(lesson: string, n: number, after: number, values: readonly string[]) {
  const task = authoredPractice(lesson, n, "independent");
  if (!task) throw Error("Missing independent practice " + lesson + "-" + n);
  expect(authoredPractice(lesson, n, "guided")).toBeUndefined();
  const parent = authoredPractice(lesson, after, "independent")!;
  const props = publicLesson11Practice(task);
  expect(props.prompt).not.toBe(parent.prompt);
  expect(JSON.stringify(props)).not.toMatch(
    /"(answer|polynomial|hint|teacherCheck)":|#\d|worksheet/i,
  );
  expect(task.fields.map(({ id, answerFormat }) => [id, answerFormat])).toEqual(
    parent.fields.map(({ id, answerFormat }) => [id, answerFormat]),
  );
  const ids = task.fields.map(({ id }) => id);
  expect(ids).toEqual(Object.keys(laterChecks[lesson + "-" + after]));
  expect(values).toHaveLength(ids.length);
  const answers = Object.fromEntries(ids.map((id, i) => [id, values[i]]));
  const activityId = "lesson-" + lesson + "-" + n;
  const missed = (changes: Record<string, unknown>) => {
    const result = gradeServerOwnedSubmission(
      {
        id: activityId,
        stableActivityId: `math.im3.lesson.${lesson}.example-${n}.independent`,
        componentKey: LESSON11_COMPONENT,
        props,
      },
      buildPracticeSubmissionEnvelope({
        activityId,
        mode: "independent_practice",
        answers: { ...answers, ...changes },
      }),
    );
    expect(result.maxScore).toBe(ids.length);
    const wrong = result.submissionData.parts.filter((p) => !p.isCorrect);
    expect(result.score).toBe(ids.length - wrong.length);
    return wrong.map((p) => p.partId);
  };
  expect(missed({})).toEqual([]);
  for (const id of ids) expect(missed({ [id]: "999" })).toEqual([id]);
  return { props, missed };
}

it.each([
  [
    6,
    "10x^3y^2",
    "21y^4z",
    "y,z",
    [
      "(6x^2yz^2)(15wxy^2)",
      "40w^4xyz^2",
      "9x^2y^2",
      "4w^3",
      "z,y,x,w",
      "21y^4z",
      "10x^3y^2",
      "168x^3y^5z^2",
      "90x^3y^2z^3",
      "28y^3",
      "15z",
      "x,y,z",
    ],
  ],
  [
    7,
    "15x^3y^4",
    "14xz^2",
    "x,z",
    [
      "30wx^2y^2z^4",
      "(9w^2xz)(7w^2y^2z)",
      "10z^2x",
      "21w^3",
      "{w,x,y,z}",
      "14xz^2",
      "15x^3y^4",
      "126x^2y^6z^3",
      "120x^3y^4z^4",
      "21y^2",
      "20xz",
      "y x z",
    ],
  ],
] as const)(
  "checks reciprocal products and the nonzero divisor in 7.1-%i",
  (n, top, bottom, missing, values) => {
    const { props, missed } = check("7.1", n, 3, values);
    expect(props.prompt).toContain("\\div\\frac{" + top + "}{" + bottom + "}");
    expect(
      missed({
        "independent-14-reciprocal-numerator": top,
        "independent-14-reciprocal-denominator": bottom,
      }),
    ).toEqual(["independent-14-reciprocal-numerator", "independent-14-reciprocal-denominator"]);
    expect(
      missed({ "independent-12-restrictions": "w", "independent-14-restrictions": missing }),
    ).toEqual(["independent-12-restrictions", "independent-14-restrictions"]);
  },
);

it.each([
  [
    6,
    "10x^2y",
    [
      "6gh^2",
      "5h",
      "7g",
      "7g+5h",
      "g,h",
      "30x^2y^3z",
      "9by^2z",
      "-4bx",
      "-4bx+9by^2z",
      "(9y^2z-4x)b",
      "x,y,z",
    ],
  ],
  [
    7,
    "12x^3y",
    [
      "8gh^2",
      "3h",
      "5g",
      "3h+5g",
      "h,g",
      "60x^3y^2z",
      "25byz",
      "-9bx^2",
      "25byz-9bx^2",
      "b(25yz-9x^2)",
      "{z,x,y}",
    ],
  ],
] as const)("checks the signed numerator and allows b = 0 in 7.2-%i", (n, denominator, values) => {
  const { props, missed } = check("7.2", n, 1, values);
  expect(props.prompt).toContain(denominator);
  expect(
    missed({ "independent-25-second": values[7].slice(1), "independent-25-domain": "b,x,y,z" }),
  ).toEqual(["independent-25-second", "independent-25-domain"]);
  expect(missed({ "independent-25-factored-numerator": values[8] })).toEqual([
    "independent-25-factored-numerator",
  ]);
});

it("keeps both poles and both zeros out of the strict solution in 7.6-8", () => {
  const samples = [-7, -4, 0, 4, 8];
  const signs = samples.map((x) => (x / (x + 3) + 4 / (x - 2) < 3 / 2 ? "negative" : "positive"));
  const { props, missed } = check("7.6", 8, 6, [
    "x != 2, x ≠ -3",
    "{7,-6}",
    "42-x^2+x",
    ...signs,
    "(-∞,-6)∪(-3,2)∪(7,+∞)",
  ]);
  expect(props.prompt).toContain("2(x+3)(x-2)");
  for (const [i, x] of samples.entries()) {
    expect(props.fields?.[i + 3].label).toContain("x=" + x);
  }
  const part = "independent-24-solution";
  const correct = "(-infinity,-6)U(-3,2)U(7,infinity)";
  expect(missed({ [part]: correct })).toEqual([]);
  for (const endpoint of ["-6)", "(-3", "2)", "(7"]) {
    const closed = endpoint.replace("(", "[").replace(")", "]");
    expect(missed({ [part]: correct.replace(endpoint, closed) })).toEqual([part]);
  }
  expect(missed({ "independent-24-excluded": "-6,7", "independent-24-zeros": "-3,2" })).toEqual([
    "independent-24-excluded",
    "independent-24-zeros",
  ]);
});
