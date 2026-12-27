import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson43Examples } from "@/curriculum/im3/lesson-4-3-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson43Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
      id,
      Array.isArray(answer)
        ? answer[0]
        : typeof answer === "object"
          ? "polynomial" in answer
            ? answer.polynomial
            : answer.value
          : answer,
    ]),
  );
}

function grade(number: number, mode: Mode, answers: Record<string, unknown>) {
  const activityId = `lesson-4-3-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.4.3.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers: {
        ...answers,
      },
    }),
  );
}

describe("Lesson 4.3 server grading", () => {
  it.each(["guided", "independent"] as const)("grades each required %s response", (mode) => {
    for (const example of lesson43Examples) {
      const answers = responses(example.number, mode);
      const correct = grade(example.number, mode, answers);
      expect(correct.maxScore).toBe(example[mode].fields.length);
      expect(correct.score, `Example ${example.number}`).toBe(correct.maxScore);
      const part = example[mode].fields[0].id;
      const wrong = grade(example.number, mode, { ...answers, [part]: "12345" });
      expect(wrong.submissionData.parts.find(({ partId }) => partId === part)?.isCorrect).toBe(
        false,
      );
      expect(JSON.stringify(publicLesson11Practice(example[mode]))).not.toMatch(
        /"(answer|polynomial)"\s*:/,
      );
    }
  });

  it("requires principal signs, absolute values, the requested form, and valid domains", () => {
    const checks = [
      [1, "independent-both-roots", "15a^8b^18"],
      [2, "independent-sixth-root", "3(x-4)"],
      [3, "independent-radical-form", "4^(2/7)"],
      [4, "radical-form", "1-(T/52425)^(1/8)"],
      [5, "exact-value", "1/64"],
      [6, "b-real-domain", "all real numbers"],
    ] as const;
    for (const [number, field, answer] of checks) {
      const result = grade(number, "independent", {
        ...responses(number, "independent"),
        [field]: answer,
      });
      expect(result.submissionData.parts.find(({ partId }) => partId === field)?.isCorrect).toBe(
        false,
      );
    }
    const alternate = grade(1, "guided", {
      ...responses(1, "guided"),
      "guided-both-roots": "+/-14x^2",
      "guided-imaginary-principal": "14x^2i",
    });
    expect(alternate.score).toBe(alternate.maxScore);
  });
});

it.each([
  [
    "guided",
    "guided-eighth-root",
    ["2abs(x-3)^3", "2abs((x−3)^3)", "2|x-3|³"],
    ["2(x-3)^3", "2abs(x+3)^3"],
  ],
  ["guided", "guided-fourth-root", ["abs(x^2y)", "abs(x²y)", "x^2abs(y)"], ["x^2y", "abs(xy)"]],
  [
    "independent",
    "independent-fourth-root",
    ["abs(x)^3", "|x|^3", "|x|³", "abs(x³)"],
    ["x^3", "-|x|^3", "|x|^2"],
  ],
] as const)("preserves equivalent principal roots in %s %s", (mode, id, valid, invalid) => {
  for (const value of [...valid, ...invalid]) {
    const result = grade(2, mode, { ...responses(2, mode), [id]: value });
    expect(
      result.submissionData.parts.filter((p) => !p.isCorrect).map((p) => p.partId),
      value,
    ).toEqual(valid.some((form) => form === value) ? [] : [id]);
  }
});

it.each([
  [
    "guided",
    "common-denominator-sum",
    ["6/15 + 5/15", "10/30+12/30"],
    ["1/3+2/5", "4/15+7/15", "11/15"],
  ],
  [
    "independent",
    "a-common-denominator-sum",
    ["9/36+16/36", "32/72 + 18/72", "90/360+160/360", "(9/36) + (16/36)", "-9/-36 + -16/-36"],
    [
      "4/9+1/4",
      "1/36+24/36",
      "1 6/36+9/36",
      "(16/36+9/36",
      "9/36)+16/36",
      "16/36+18/72",
      "0/0+0/0",
      "25/36",
      "16/36+9/36+0",
      "16/36+9/36x",
      "0".repeat(241) + "16/36+9/36",
      "160000000000000001/360000000000000000+90000000000000000/360000000000000000",
    ],
  ],
] as const)(
  "checks each original exponent over one denominator in %s",
  (mode, id, valid, invalid) => {
    for (const value of [...valid, ...invalid]) {
      const result = grade(6, mode, { ...responses(6, mode), [id]: value });
      expect
        .soft(
          result.submissionData.parts.filter((p) => !p.isCorrect).map((p) => p.partId),
          value,
        )
        .toEqual(valid.some((form) => form === value) ? [] : [id]);
    }
  },
);
