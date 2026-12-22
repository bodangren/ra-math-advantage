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
  it("fixes the triangle scale wherever Example 2 grades an absolute length", () => {
    const { guided, independent } = lesson92Examples[1];
    expect(publicLesson11Practice(guided).prompt).toContain("adjacent leg is $15$ units");
    expect(publicLesson11Practice(independent).prompt).toContain("hypotenuse is $9$ units");

    const correctGuided = {
      opposite: 8,
      adjacent: 15,
      hypotenuse: 17,
      sine: "8/17",
      cosine: "15/17",
      cosecant: "17/8",
      secant: "17/15",
      cotangent: "15/8",
    };
    expect(grade(2, "guided", correctGuided).score).toBe(8);
    expect(
      grade(2, "guided", { ...correctGuided, opposite: 16, adjacent: 30, hypotenuse: 34 }).score,
    ).toBe(5);

    const correctIndependent = {
      adjacent: "√65",
      cosine: "√65/9",
      tangent: "4/√65",
      cosecant: "9/4",
      secant: "9/√65",
      cotangent: "√65/4",
    };
    expect(grade(2, "independent", correctIndependent).score).toBe(6);
    expect(grade(2, "independent", { ...correctIndependent, adjacent: "2√65" }).score).toBe(5);
  });

  it("uses separate observations for the two tree shadows", () => {
    const task = publicLesson11Practice(lesson92Examples[6].independent);
    expect(task.prompt).toContain("two different times");
    const height = 46 / 3;
    const result = grade(7, "independent", {
      "part-a-equation": "cos(13°) = (46/3)/d",
      "part-a-distance": (height / Math.cos((13 * Math.PI) / 180)).toFixed(1),
      "part-b-equation": "tan(58°) = (46/3)/s",
      "part-b-shadow": (height / Math.tan((58 * Math.PI) / 180)).toFixed(1),
    });
    expect(result.score).toBe(4);
  });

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
