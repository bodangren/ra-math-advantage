import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson15Examples } from "@/curriculum/im3/lesson-1-5-revised";
import { LESSON11_COMPONENT } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

function grade(example: number, mode: "guided" | "independent", answers: Record<string, unknown>) {
  const activity = {
    id: `lesson-1-5-${example}-${mode}`,
    stableActivityId: `math.im3.lesson.1.5.example-${example}.${mode}`,
    componentKey: LESSON11_COMPONENT,
    props: {},
  };
  return gradeServerOwnedSubmission(
    activity,
    buildPracticeSubmissionEnvelope({
      activityId: activity.id,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers,
    }),
  );
}

describe("Lesson 1.5 server grading", () => {
  it.each(["guided", "independent"] as const)("grades each required %s response", (mode) => {
    for (const example of lesson15Examples) {
      const fields = example[mode].fields;
      const answers = Object.fromEntries(
        fields.map(({ id, answer }) => [id, Array.isArray(answer) ? answer[0] : answer]),
      );
      const result = grade(example.number, mode, answers);
      expect(result.maxScore).toBe(fields.length);
      expect(result.score).toBe(fields.length);
      expect(
        grade(example.number, mode, { ...answers, [fields[0].id]: "not equivalent" }).score,
      ).toBe(fields.length - 1);
    }
  });

  it.each([
    [1, "guided", "square-form", ["49=(3+x)^2"], ["(3-x)^2=49", "x²+6x+9=49"]],
    [1, "independent", "square-form", ["36=(x-5)^2", "(5-x)^2=36"], ["(x+5)^2=36", "x²-10x+25=36"]],
    [1, "guided", "root-equation", ["x+3=7 or x+3=-7"], ["x+3=7", "x+3=7 or x+3=7"]],
    [
      1,
      "independent",
      "root-equation",
      ["x-5=6 or x-5=-6", "x-5=-6 or x-5=6"],
      ["x-5=-6", "x-5=6 or x+5=-6"],
    ],
    [2, "guided", "square-form", ["20=(4-x)^2"], ["(x+4)^2=20"]],
    [2, "independent", "square-form", ["(7+x)^2=30"], ["(7-x)^2=30"]],
    [2, "guided", "radical", ["x-4=±2*sqrt(5)", "x-4=-2√5 or x-4=2√5"], ["x-4=±√20", "x-4=2√5"]],
    [2, "independent", "radical", ["x+7=±√(30)", "x+7=√30 or x+7=-√30"], ["x+7=√30", "x+7=±√3"]],
    [2, "guided", "root-positive", ["2√(5)+4"], ["4-2√5"]],
    [2, "guided", "root-negative", ["-2*sqrt(5)+4"], ["2√5-4"]],
    [2, "independent", "root-positive", ["sqrt(30)-7", "-7+√(30)"], ["-7-√30"]],
    [2, "independent", "root-negative", ["-√30-7"], ["√30-7"]],
    [3, "guided", "square-form", ["-16=(-x-5)^2"], ["(x+5)^2=16"]],
    [3, "independent", "square-form", ["(6-x)^2=-25"], ["(x+6)^2=-25"]],
    [3, "guided", "radical", ["x+5=4i or x+5=-4i"], ["x+5=±4", "x+5=4i"]],
    [3, "independent", "radical", ["x-6=-5i or x-6=5i"], ["x-6=±5", "x-6=5i"]],
    [3, "guided", "root-positive", ["4i-5"], ["-4i-5"]],
    [3, "guided", "root-negative", ["-4i-5"], ["4i-5"]],
    [3, "independent", "root-positive", ["5i+6"], ["-5i+6"]],
    [3, "independent", "root-negative", ["-5i+6"], ["5i+6"]],
    [
      4,
      "guided",
      "binomial",
      ["(11/2+x)^2", "(5.5+x)²", "(x+(11/2))^2"],
      ["(x-5.5)^2", "x^2+11x+121/4"],
    ],
    [
      4,
      "independent",
      "binomial",
      ["(-9/2+x)^2", "(4.5-x)^2", "(x-(9/2))^2", "(x+(-9/2))^2"],
      ["(9/2+x)^2", "x-9/2"],
    ],
    [5, "guided", "normalized", ["7=x^2+6x", "6x+x²=7"], ["x^2+6x=-7", "x^2+6x-7=0"]],
    [5, "independent", "normalized", ["12=x^2-4x", "12=-4x+x²"], ["x^2+4x=12", "x^2-4x-12=0"]],
    [5, "guided", "square-form", ["16=(x+3)^2", "(3+x)^2=16"], ["(x+3)^2=7", "x^2+6x+9=16"]],
    [
      5,
      "independent",
      "square-form",
      ["16=(x-2)^2", "(-2+x)^2=16", "16=(2-x)²"],
      ["(x+2)^2=16", "x^2-4x+4=16"],
    ],
    [
      7,
      "guided",
      "normalized",
      ["x^2-7x/2+3/2=0", "0=x²-(7x)/2+1.5", "0=x^2-(7/2)*x+3/2", "x^2+(3-7x)/2=0"],
      ["6x^2-21x+9=0", "x^2+7x/2+3/2=0"],
    ],
    [
      7,
      "independent",
      "normalized",
      ["x^2+5x/3-2/3=0", "0=x²+(5x)/3-2/3", "x^2+(5/3)*x-2/3=0", "x^2+(5x-2)/3=0"],
      ["3x^2+5x-2=0", "x^2+5/(3x)-2/3=0"],
    ],
    [
      7,
      "guided",
      "squared-form",
      ["25/16=(-7/4+x)^2", "(7/4-x)^2=1.5625", "25/16=(x-1.75)^2"],
      ["(x+7/4)^2=25/16", "(x-7/4)^2=49/16"],
    ],
    [
      7,
      "independent",
      "squared-form",
      ["49/36=(5/6+x)^2", "(x+(5/6))^2=49/36"],
      ["(x-5/6)^2=49/36", "x^2+5x/3+25/36=49/36"],
    ],
    [8, "guided", "squared-form", ["(-x-2)^2=-2", "-2=(-2-x)²"], ["(2-x)^2=-2", "(x+2)^2=2"]],
    [
      8,
      "independent",
      "squared-form",
      ["(-x-3)^2=-10", "-10=(-3-x)²"],
      ["(-x+3)^2=-10", "(x+3)^2=10"],
    ],
    [
      10,
      "guided",
      "vertex-form",
      ["2(2+x)^2-7=y", "y=-7+2(x+2)^2", "-7+2(2+x)^2", "f(x)=2(x+2)^2-7"],
      ["y=2(x-2)^2-7", "y=2x^2+8x+1"],
    ],
    [
      10,
      "independent",
      "vertex-form",
      ["-2(-3+x)^2+7=y", "y=7-2(x-3)^2", "7-2(3-x)^2", "f(x)=-2(x-3)^2+7"],
      ["y=2(x-3)^2+7", "y=-2x^2+12x-11"],
    ],
    [10, "guided", "extremum", ["min"], ["max", "maximum"]],
    [10, "independent", "extremum", ["max"], ["min", "minimum"]],
    [10, "guided", "axis", ["-2=x"], ["2=x", "y=-2"]],
    [10, "independent", "axis", ["3=x"], ["-3=x", "y=3"]],
  ] as const)(
    "requires Example %i %s %s in the requested form",
    (number, mode, field, valid, invalid) => {
      const fields = lesson15Examples.find((example) => example.number === number)![mode].fields;
      const answers = Object.fromEntries(
        fields.map(({ id, answer }) => [id, Array.isArray(answer) ? answer[0] : answer]),
      );
      for (const value of valid) {
        expect(grade(number, mode, { ...answers, [field]: value }).score, value).toBe(
          fields.length,
        );
      }
      for (const value of invalid) {
        expect(grade(number, mode, { ...answers, [field]: value }).score, value).toBe(
          fields.length - 1,
        );
      }
    },
  );

  it("requires a valid nonreal pair and the normalized form for an independent quadratic", () => {
    const answers = {
      normalized: "x² + 6x + 19 = 0",
      "square-term": "9",
      "squared-form": "(x+3)^2=-10",
      "real-part": "-3",
      radicand: "10",
      "positive-branch": "1",
      "negative-branch": "-1",
    };
    expect(grade(8, "independent", answers).score).toBe(7);
    expect(grade(8, "independent", { ...answers, "negative-branch": 1 }).score).toBe(6);
  });

  it.each([
    ["guided", "2", "-2"],
    ["independent", "3", "-10"],
  ] as const)("recognizes the same completed square in %s work", (mode, shift, rhs) => {
    const fields = lesson15Examples.find((example) => example.number === 8)![mode].fields;
    const answers = Object.fromEntries(
      fields.map(({ id, answer }) => [id, Array.isArray(answer) ? answer[0] : answer]),
    );
    for (const form of [
      `(${shift}+x)^2=${rhs}`,
      `${rhs}=(x+${shift})^2`,
      `${rhs}=(${shift}+x)^2`,
    ]) {
      expect(grade(8, mode, { ...answers, "squared-form": form }).score).toBe(7);
    }
    expect(grade(8, mode, { ...answers, "squared-form": `(x-${shift})^2=${rhs}` }).score).toBe(6);
  });

  it("checks the independent firework model and its interpretation", () => {
    const answers = {
      "standard-form": "h(t) = -16t^2 + 112t + 6",
      "square-term": "12.25",
      "vertex-form": "h(t) = -16(t - 3.5)^2 + 202",
      axis: "7/2",
      "symmetric-time": "5",
      "peak-time": "3.5",
      "maximum-height": "202",
    };
    expect(grade(11, "independent", answers).score).toBe(7);
    expect(grade(11, "independent", { ...answers, "symmetric-time": "7" }).score).toBe(6);
  });
});

it("keeps assistance on the graded field without accepting browser scores", () => {
  const activity = {
    id: "example8",
    stableActivityId: "math.im3.lesson.1.5.example-8.independent",
    componentKey: LESSON11_COMPONENT,
    props: {},
  };
  const answers = Object.fromEntries(
    lesson15Examples
      .find((e) => e.number === 8)!
      .independent.fields.map((f) => [
        f.id,
        f.id === "square-term" ? "8" : Array.isArray(f.answer) ? f.answer[0] : f.answer,
      ]),
  );
  const envelope = buildPracticeSubmissionEnvelope({
    activityId: activity.id,
    mode: "independent_practice",
    answers,
  });
  const graded = gradeServerOwnedSubmission(activity, {
    ...envelope,
    parts: [
      {
        partId: "square-term",
        rawAnswer: "9",
        score: 1,
        isCorrect: true,
        hintsUsed: 1,
        revealStepsSeen: 2,
      },
    ],
  });
  expect(graded.submissionData.parts.find((p) => p.partId === "square-term")).toMatchObject({
    score: 0,
    isCorrect: false,
    hintsUsed: 1,
    revealStepsSeen: 2,
  });
});

it("rejects hidden assistance in duplicate or unscored parts", () => {
  const activity = {
    id: "example8",
    stableActivityId: "math.im3.lesson.1.5.example-8.independent",
    componentKey: LESSON11_COMPONENT,
    props: {},
  };
  const data = buildPracticeSubmissionEnvelope({
    activityId: activity.id,
    mode: "independent_practice",
    answers: { "square-term": "9" },
  });
  for (const partId of ["extra", "square-term"]) {
    expect(() =>
      gradeServerOwnedSubmission(activity, {
        ...data,
        parts: [{ partId, rawAnswer: "9", hintsUsed: 1 }, ...data.parts],
      }),
    ).toThrow();
  }
});

it("records the absence of in-question hints only for Independent exercises", () => {
  for (const mode of ["guided", "independent"] as const) {
    const parts = grade(4, mode, {}).submissionData.parts;
    expect(parts.length).toBeGreaterThan(0);
    for (const part of parts) {
      if (mode === "independent") expect(part).toMatchObject({ hintsUsed: 0, revealStepsSeen: 0 });
      else {
        expect(part.hintsUsed).toBeUndefined();
        expect(part.revealStepsSeen).toBeUndefined();
      }
    }
  }
});
