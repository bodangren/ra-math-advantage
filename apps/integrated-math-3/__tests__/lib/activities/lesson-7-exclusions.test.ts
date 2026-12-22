import { describe, expect, it } from "vitest";
import {
  gradeLesson11Practice,
  publicLesson11Practice,
  type Lesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";

describe("Original denominator restrictions", () => {
  it.each(["X", "Y", "A", "W", "R", "N"] as const)(
    "checks the variable and every excluded value for %s",
    (axis) => {
      const v = axis.toLowerCase();
      const practice: Lesson11Practice = {
        prompt: "List the two excluded values.",
        fields: [
          {
            id: "excluded",
            label: "Excluded values",
            answer: "{-1/2,3}",
            answerFormat: `excluded${axis}`,
          },
        ],
      };
      const correct = (value: unknown) =>
        gradeLesson11Practice(practice, { excluded: value })[0].isCorrect;
      for (const value of [
        "3, -0.5",
        "{-1/2,3}",
        `${v} ≠ 3, ${v} != -1/2`,
        `${v} != -0.5, 3`,
        `${v} ∉ {3,-1/2}`,
      ]) {
        expect(correct(value), value).toBe(true);
      }
      for (const value of [
        "-1/2",
        "3,-0.5,0",
        "z≠3,-1/2",
        "x=3,-1/2",
        `${v}=3,${v}=-1/2`,
        `${v}≠3,z≠-1/2`,
        `${v}≠3,-1/0`,
        `${v} ∈ {3,-1/2}`,
        "3,,-1/2",
        " ".repeat(241) + "3,-1/2",
        ["3", "-1/2"],
      ]) {
        expect(correct(value), String(value)).toBe(false);
      }
      expect(publicLesson11Practice(practice).fields).toEqual([
        { id: "excluded", label: "Excluded values" },
      ]);
    },
  );
  it("distinguishes a solution set from exclusions", () => {
    const practice: Lesson11Practice = {
      prompt: "Find both zeros.",
      fields: [{ id: "zeros", label: "Zeros", answer: "{-2,3}", answerFormat: "numberSet" }],
    };
    expect(gradeLesson11Practice(practice, { zeros: "x=3, x=-2" })[0].isCorrect).toBe(true);
    expect(gradeLesson11Practice(practice, { zeros: "x≠3, x≠-2" })[0].isCorrect).toBe(false);
  });
});
