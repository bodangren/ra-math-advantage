import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { describe, expect, it } from "vitest";
import { lesson83Examples } from "@/curriculum/lesson-8-3-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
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

  it("uses the population divisor and checks the list before calculating", () => {
    const values = readPopulationList("2, 2\n6, 6");
    if (!values) throw new Error("Missing population list.");
    expect(calculatePopulationStatistics(values)).toEqual({ size: 4, mean: 4, deviation: 2 });
    expect(readPopulationList("2, 2, #, 6")).toBeUndefined();
  });
});
