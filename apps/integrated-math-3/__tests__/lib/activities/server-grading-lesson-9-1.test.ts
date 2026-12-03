import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { describe, expect, it } from "vitest";
import { lesson91Examples } from "@/curriculum/lesson-9-1-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function grade(number: number, mode: Mode, answers: Record<string, unknown>) {
  const id = `lesson-9-1-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id,
      stableActivityId: `math.im3.lesson.9.1.example-${number}.${mode}`,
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

describe("Lesson 9.1 angle measure", () => {
  it.each(["guided", "independent"] as const)("grades each %s example", (mode) => {
    for (const example of lesson91Examples) {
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
    }
  });

  it("accepts different valid coterminal rotations but rejects the original angle", () => {
    const base = { "positive-coterminal-degrees": "785°", "negative-coterminal-degrees": "-655" };
    expect(grade(3, "guided", base).score).toBe(2);
    expect(grade(3, "guided", { ...base, "positive-coterminal-degrees": "65" }).score).toBe(1);
    expect(grade(3, "guided", { ...base, "positive-coterminal-degrees": "425.01" }).score).toBe(1);
  });

  it("accepts equivalent exact radian forms but not a decimal approximation", () => {
    expect(grade(4, "guided", { radians: "(7/9)pi" }).score).toBe(1);
    expect(grade(4, "guided", { radians: "140π/180" }).score).toBe(1);
    expect(grade(4, "guided", { radians: "2.44346" }).score).toBe(0);
    expect(grade(4, "guided", { radians: "(7/9pi" }).score).toBe(0);
  });
});
