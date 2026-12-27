import { readFileSync } from "node:fs";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { describe, expect, it } from "vitest";
import { lesson83Examples } from "@/curriculum/im3/lesson-8-3-revised";
import {
  LESSON11_COMPONENT,
  lesson11NumericInput,
  rationalAsymptoteInput,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";
import {
  calculatePopulationStatistics,
  readPopulationList,
} from "@/lib/activities/population-statistics";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function grade(number: number, mode: Mode, answers: Record<string, unknown>) {
  const id = `lesson-8-3-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id,
      stableActivityId: `math.im3.lesson.8.3.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId: id,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers,
    }),
  );
}

describe("Lesson 8.3 population statistics", () => {
  it.each(["guided", "independent"] as const)(
    "grades every %s example and each entered list",
    (mode) => {
      for (const example of lesson83Examples) {
        const practice = example[mode];
        const answers: Record<string, unknown> = Object.fromEntries(
          practice.fields.map(({ id, answer }) => [id, answer]),
        );
        expect(grade(example.number, mode, answers).score).toBe(practice.fields.length);

        for (const { id } of practice.populationStatistics ?? []) {
          const values = readPopulationList(answers[id]);
          if (!values) throw new Error("Missing population list.");
          const reordered = values.toReversed().join("\n");
          expect(grade(example.number, mode, { ...answers, [id]: reordered }).score).toBe(
            practice.fields.length,
          );
          expect(
            grade(example.number, mode, { ...answers, [id]: values.slice(1).join(", ") }).score,
          ).toBe(practice.fields.length - 1);
        }
        expect(JSON.stringify(publicLesson11Practice(practice))).not.toContain('"answer"');
      }
    },
  );

  it.each([
    [1, "guided", "guided-1-mean", "$72 5/8", 0],
    [1, "guided", "guided-1-mean", "58 1/8", 1],
    [1, "independent", "independent-2-standard-deviation", "2 1/2", 0],
    [1, "independent", "independent-2-standard-deviation", "1 5/6", 1],
    [2, "independent", "independent-4-mean", "1 49", 1],
  ] as const)("grades worksheet %i %s %s as entered (%s)", (number, mode, id, value, misses) => {
    const { fields } = lesson83Examples[number - 1]![mode];
    const answers = Object.fromEntries(fields.map((field) => [field.id, field.answer]));
    expect(grade(number, mode, { ...answers, [id]: value }).score).toBe(fields.length - misses);
  });

  it("applies the sign to the whole mixed number and retains ordinary fractions", () => {
    expect(lesson11NumericInput("x = −2  1 / 2")).toBe(-2.5);
    expect(lesson11NumericInput("-0 1/2")).toBe(-0.5);
    expect(lesson11NumericInput("5 / 2")).toBe(2.5);
    expect(lesson11NumericInput("$1,234.50")).toBe(1234.5);
    expect(rationalAsymptoteInput("y = 1 5/6", "horizontal")).toBeCloseTo(11 / 6);
    expect(rationalAsymptoteInput("1 49", "vertical")).toBeNaN();
    for (const invalid of ["1 2/0", "1 3/2", "2 1/2/3", "1 . 49", "2 3 4/5"]) {
      expect(lesson11NumericInput(invalid)).toBeNaN();
    }
  });

  it("uses the population divisor and checks the list before calculating", () => {
    const values = readPopulationList("2, 2\n6, 6");
    if (!values) throw new Error("Missing population list.");
    expect(calculatePopulationStatistics(values)).toEqual({ size: 4, mean: 4, deviation: 2 });
    expect(readPopulationList("2, 2, #, 6")).toBeUndefined();
  });
});

describe("Lesson 8.3 population evidence", () => {
  it("uses population statistics for each teacher list and the matching student lists", () => {
    const notes = readFileSync("curriculum/im3/modules/module-8-lesson-3", "utf8");
    const lists = [...notes.matchAll(/Data set (\d): ([\d., ]+)\n\[(.+)\]/g)];
    expect(lists).toHaveLength(4);
    for (const [, number, text, key] of lists) {
      const values = readPopulationList(text)!;
      const { mean, deviation } = calculatePopulationStatistics(values);
      expect(key).toBe(
        `Mean ≈ ${mean.toFixed(1)}, Population standard deviation ≈ ${deviation.toFixed(1)}`,
      );
      if (number === "1" || number === "2") {
        const mode = number === "1" ? "guided" : "independent";
        const prefix = mode + (number === "1" ? "-3" : "-4");
        const submission = grade(2, mode, {
          [prefix + "-list"]: text,
          [prefix + "-mean"]: mean.toFixed(1),
          [prefix + "-standard-deviation"]: deviation.toFixed(1),
        });
        expect(submission).toMatchObject({ score: 3, maxScore: 3 });
      }
    }
  });

  it("distinguishes population and sample divisors before calculating spread", () => {
    expect(lesson83Examples[0].worked).toMatch(/sample variance.*N-1/i);
    expect(lesson83Examples[0].guided.prompt).toMatch(/select.*meaning/i);
    const result = grade(1, "independent", {
      "independent-2-mean": 9.8889,
      "independent-2-squared-deviation-sum": 54.8889,
      "independent-2-variance": 6.8611,
      "independent-2-standard-deviation": 2.5,
      "independent-2-within-one-sigma": 6,
      "independent-2-meaning": "It describes how spread out the book counts are around the mean.",
    });
    expect(result.submissionData.parts.filter((p) => !p.isCorrect).map((p) => p.partId)).toEqual([
      "independent-2-variance",
    ]);
  });
});
