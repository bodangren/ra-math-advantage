import { readFileSync } from "node:fs";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { describe, expect, it } from "vitest";
import { lesson84Examples } from "@/curriculum/im3/lesson-8-4-revised";
import { LESSON11_COMPONENT } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

const example = lesson84Examples.find(({ number }) => number === 2)!;

// Use the displayed counts as the denominator and weights, independent of the answer keys.
function distribution(prompt: string) {
  const rows = Array.from(prompt.replaceAll(",", "").matchAll(/^\| (\d+) \| (\d+) \|/gm));
  const prizes = rows.map((row) => Number(row[1]));
  const counts = rows.map((row) => Number(row[2]));
  const total = counts.reduce((sum, count) => sum + count, 0);
  const probabilities = counts.map((count) => count / total);
  const mean = prizes.reduce((sum, prize, i) => sum + prize * counts[i], 0) / total;
  return { prizes, total, probabilities, mean };
}

describe("Lesson 8.4 Example 2 expected value", () => {
  it("distinguishes the mean payout, the chance of winning and a fair entry price in the teacher notes", () => {
    const notes = readFileSync("curriculum/im3/modules/module-8-lesson-4", "utf8")
      .split("## Example 2")[1]
      .split("## Example 3")[0];
    expect(notes).toMatch(/expected value.*mean/i);
    expect(notes).toContain("5(0.75) + 50(0.20) + 100(0.045) + 1000(0.005) = 23.25");
    expect(notes).toContain("P(X > 0) = 100/500 = 0.20");
    expect(notes).toContain("0(0.80) + 1(0.12) + 5(0.06) + 20(0.02) = 0.82");
    expect(notes).toMatch(/break-even.*0\.82/i);
    expect(notes).toContain("100 × 0.045 = 4.50");
    expect(notes).toContain("0.82 − 1.00 = −0.18");
    expect(notes).toMatch(/teacher check/i);
  });

  it("weights the winning wrappers by their displayed frequencies", () => {
    const { prizes, total, probabilities, mean } = distribution(example.worked);
    expect(total).toBe(4000);
    expect(example.workedChart).toMatchObject({ categories: prizes, heights: probabilities });
    expect(mean).toBe(39.3125);
    expect(example.worked).toContain("E(X)=39.3125");
  });

  it("keeps the interpretation questions separate from the scored fields", () => {
    expect(example.teacherCheck?.worked).toMatch(/mean/i);
    expect(example.teacherCheck?.guided).toMatch(/mean/i);
    expect(example.teacherCheck?.independent).toMatch(/equally likely/i);
    expect(example.teacherCheck?.independent).toMatch(/break-even/i);
  });

  it.each([
    ["guided", "guided-4", 200, 23.25],
    ["independent", "independent-fresh", 500, 0.82],
  ] as const)(
    "grades the %s distribution and the expected amount separately",
    (mode, prefix, size, expected) => {
      const practice = example[mode];
      const { prizes, total, probabilities, mean } = distribution(practice.prompt);
      expect(total).toBe(size);
      expect(mean).toBe(expected);
      expect(practice.prompt).toMatch(/expected prize amount per/i);
      const ids = prizes.map((prize) => prefix + "-p" + prize);
      const valueId = prefix + "-expected-value";
      expect(practice.chartBuilder).toMatchObject({ categories: prizes, resultFieldIds: ids });
      expect(practice.fields.map((field) => field.id)).toEqual([...ids, valueId]);

      function grade(value: number) {
        const id = "lesson-8-4-2-" + mode;
        return gradeServerOwnedSubmission(
          {
            id,
            stableActivityId: "math.im3.lesson.8.4.example-2." + mode,
            componentKey: LESSON11_COMPONENT,
            props: {},
          },
          buildPracticeSubmissionEnvelope({
            activityId: id,
            mode: mode === "guided" ? "guided_practice" : "independent_practice",
            answers: {
              ...Object.fromEntries(ids.map((id, i) => [id, probabilities[i]])),
              [valueId]: value,
            },
          }),
        );
      }

      expect(grade(mean)).toMatchObject({ score: 5, maxScore: 5 });
      const miss = grade(0.2);
      expect(miss).toMatchObject({ score: 4, maxScore: 5 });
      expect(
        miss.submissionData.parts.filter((part) => !part.isCorrect).map((part) => part.partId),
      ).toEqual([valueId]);
    },
  );
});
