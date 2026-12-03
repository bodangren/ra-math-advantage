import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { describe, expect, it } from "vitest";
import { lesson84Examples } from "@/curriculum/lesson-8-4-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import {
  areaBetweenNormalBounds,
  normalRegionFromInputs,
  standardNormalArea,
} from "@/lib/activities/statistical-display";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function grade(number: number, mode: Mode, answers: Record<string, unknown>) {
  const id = `lesson-8-4-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id,
      stableActivityId: `math.im3.lesson.8.4.example-${number}.${mode}`,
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

describe("Lesson 8.4 distributions", () => {
  it.each(["guided", "independent"] as const)("grades each %s example", (mode) => {
    for (const example of lesson84Examples) {
      const practice = example[mode];
      const answers = Object.fromEntries(
        practice.fields.map(({ id, answer }) => [id, Array.isArray(answer) ? answer[0] : answer]),
      );
      const result = grade(example.number, mode, answers);
      expect(result.score, `Example ${example.number}`).toBe(practice.fields.length);
      expect(
        grade(example.number, mode, { ...answers, [practice.fields[0].id]: "99999" }).score,
      ).toBe(practice.fields.length - 1);

      const publicProps = publicLesson11Practice(practice);
      expect(JSON.stringify(publicProps)).not.toContain('"answer"');
      if (practice.chartBuilder) {
        expect(publicProps.chartBuilder).not.toHaveProperty("heights");
        expect(practice.chartBuilder.resultFieldIds.every((id) => Object.hasOwn(answers, id))).toBe(
          true,
        );
      }
    }
  });

  it("uses the left-cumulative area and computes areas from entered score bounds", () => {
    expect(standardNormalArea(-1.18).toFixed(4)).toBe("0.1190");
    expect(standardNormalArea(2.76).toFixed(4)).toBe("0.9971");
    const middle = normalRegionFromInputs(70, 80, "Between the bounds", 100, 12.3);
    const tail = normalRegionFromInputs(115, NaN, "Right of the lower bound", 100, 12.3);
    if (!middle || !tail) throw new Error("Expected two valid regions.");
    expect(areaBetweenNormalBounds(middle).toFixed(5)).toBe("0.04461");
    expect(areaBetweenNormalBounds(tail).toFixed(5)).toBe("0.11132");
    expect(normalRegionFromInputs(80, 70, "Between the bounds", 100, 12.3)).toBeUndefined();
  });
});
