import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { describe, expect, it } from "vitest";
import { lesson93Examples } from "@/curriculum/lesson-9-3-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function grade(number: number, mode: Mode, answers: Record<string, unknown>) {
  const id = `lesson-9-3-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id,
      stableActivityId: `math.im3.lesson.9.3.example-${number}.${mode}`,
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

describe("Lesson 9.3 circular and periodic functions", () => {
  it.each(["guided", "independent"] as const)("grades each %s example", (mode) => {
    for (const example of lesson93Examples) {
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

  it("accepts a translated cosine model and scores its plot independently", () => {
    const practice = lesson93Examples[3].independent;
    const answers = {
      ...Object.fromEntries(practice.fields.map(({ id, answer }) => [id, answer])),
      plot: practice.graph?.expectedPoints,
      model: "d(t)=22+12cos(pi*(t-2)/2)",
    };
    expect(grade(4, "independent", answers).score).toBe(practice.fields.length + 1);
    expect(grade(4, "independent", { ...answers, model: "d(t)=22+12cos(pi*t/2)" }).score).toBe(
      practice.fields.length,
    );
  });
});
