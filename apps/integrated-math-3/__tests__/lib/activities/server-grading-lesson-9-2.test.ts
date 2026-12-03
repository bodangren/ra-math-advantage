import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { describe, expect, it } from "vitest";
import { lesson92Examples } from "@/curriculum/lesson-9-2-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function grade(number: number, mode: Mode, answers: Record<string, unknown>) {
  const id = `lesson-9-2-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id,
      stableActivityId: `math.im3.lesson.9.2.example-${number}.${mode}`,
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

describe("Lesson 9.2 trigonometric ratios", () => {
  it.each(["guided", "independent"] as const)("grades each %s example", (mode) => {
    for (const example of lesson92Examples) {
      const practice = example[mode];
      const answers: Record<string, unknown> = Object.fromEntries(
        practice.fields.map(({ id, answer }) => [id, Array.isArray(answer) ? answer[0] : answer]),
      );
      if (practice.graph?.expectedPoints) answers.plot = practice.graph.expectedPoints;
      const expected =
        practice.fields.filter(({ reviewText }) => !reviewText).length +
        Number(Boolean(practice.graph?.expectedPoints));
      expect(grade(example.number, mode, answers).score).toBe(expected);
      const field = practice.fields.find(({ reviewText }) => !reviewText);
      if (!field) throw new Error("Missing a scored response.");
      expect(grade(example.number, mode, { ...answers, [field.id]: "99999" }).score).toBe(
        expected - 1,
      );

      const publicProps = publicLesson11Practice(practice);
      expect(JSON.stringify(publicProps)).not.toContain('"answer"');
    }
  });

  it("accepts equivalent exact radical ratios and rejects a rounded approximation", () => {
    const practice = lesson92Examples[0].independent;
    const answers = Object.fromEntries(
      practice.fields.map(({ id, answer }) => [id, Array.isArray(answer) ? answer[0] : answer]),
    );
    expect(grade(1, "independent", { ...answers, tangent: "5/(2*sqrt(24))" }).score).toBe(
      practice.fields.length,
    );
    expect(grade(1, "independent", { ...answers, tangent: "0.51031" }).score).toBe(
      practice.fields.length - 1,
    );
  });
});
