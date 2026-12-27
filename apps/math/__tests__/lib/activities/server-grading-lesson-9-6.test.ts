import { readFileSync } from "node:fs";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { describe, expect, it } from "vitest";
import { lesson96Examples } from "@/curriculum/im3/lesson-9-6-revised";
import {
  gradeLesson11Practice,
  LESSON11_COMPONENT,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

describe("Lesson 9-6 equations from worksheet graphs", () => {
  it.each([
    ["guided", "cos(2x)-3", "cos(x)-3"],
    ["independent", "y=3*sin(x+2*pi)-2", "y=3*sin(x)-3"],
  ] as const)("grades the %s model from the source image", (mode, correct, incorrect) => {
    const practice = lesson96Examples[4][mode];
    const model = practice.trigonometricModel;
    if (!model) throw new Error("Missing the model field.");
    const { fieldId } = model;
    const activityId = `lesson-9-6-example-5-${mode}`;
    const answers = Object.fromEntries(practice.fields.map(({ id, answer }) => [id, answer]));

    function score(value: string) {
      return gradeServerOwnedSubmission(
        {
          id: activityId,
          stableActivityId: `math.im3.lesson.9.6.example-5.${mode}`,
          componentKey: LESSON11_COMPONENT,
          props: {},
        },
        buildPracticeSubmissionEnvelope({
          activityId,
          mode: mode === "guided" ? "guided_practice" : "independent_practice",
          answers: { ...answers, [fieldId]: value },
        }),
      ).score;
    }

    expect(score(correct)).toBe(practice.fields.length);
    expect(score(incorrect)).toBe(practice.fields.length - 1);
    const publicProps = publicLesson11Practice(practice);
    expect(publicProps.prompt).toContain("/im3-lesson-9-6-worksheet-");
    expect(publicProps).not.toHaveProperty("graph");
    expect(JSON.stringify(publicProps)).not.toContain('"answer"');
  });
});

it("accepts signed degree shifts and equivalent interval notation", () => {
  const practice = lesson96Examples[1].independent;
  const parts = gradeLesson11Practice(
    practice,
    {
      "i2-amplitude": "2°",
      "i2-period": "360°",
      "i2-shift": "−60°",
      "i2-midline": "y=0",
      "i2-domain": "(-∞, +∞)",
      "i2-range": "-2 <= y <= 2",
      plot: practice.graph?.expectedPoints,
    },
    true,
  );
  expect(parts.filter((p) => !p.isCorrect).map((p) => p.partId)).toEqual(["i2-amplitude"]);
  expect(practice.prompt).toContain("negative");
});

it("keeps the tangent midline, amplitude and angle units separate", () => {
  const practice = lesson96Examples[2].guided;
  const parts = gradeLesson11Practice(
    practice,
    {
      "g3-amplitude": "Undefined",
      "g3-phase": "0°",
      "g3-period": "180°",
      "g3-shift": "-1°",
      "g3-midline": "y=-1",
      "g3-domain": "x != 90 + 180n",
      "g3-range": "ℝ",
      "g3-left-pole": "-90°",
      "g3-right-pole": "90°",
      plot: practice.graph?.expectedPoints,
    },
    true,
  );
  expect(parts.filter((p) => !p.isCorrect).map((p) => p.partId)).toEqual(["g3-shift"]);
});

it("gives periods in degrees for the degree examples and checks both time models", () => {
  const notes = readFileSync("curriculum/im3/modules/module-9-lesson-6", "utf8");
  const second = notes.slice(notes.indexOf("## Example 2"), notes.indexOf("## Example 3"));
  expect(second).toContain("360°");
  expect(second).not.toContain("2π");
  expect(notes).toContain("30 and 90 minutes");
  expect(notes).toContain("16.3 m");
});

it.each([
  ["guided", "g5-shift", -3],
  ["independent", "i5-shift", -2],
] as const)("accepts a %s graph midline equation", (mode, id, shift) => {
  const practice = lesson96Examples[4][mode];
  const correct = (value: string) =>
    gradeLesson11Practice(practice, { [id]: value }, true).find((p) => p.partId === id)?.isCorrect;
  expect(correct("y=" + shift)).toBe(true);
  expect(correct("y=" + -shift)).toBe(false);
});
