import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson15Examples } from "@/curriculum/lesson-1-5-revised";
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
