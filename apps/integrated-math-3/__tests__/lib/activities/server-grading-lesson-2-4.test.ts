import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson24Examples } from "@/curriculum/lesson-2-4-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson24Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
      id,
      Array.isArray(answer)
        ? answer[0]
        : typeof answer === "object"
          ? "polynomial" in answer
            ? answer.polynomial
            : answer.value
          : answer,
    ]),
  );
}

function grade(number: number, mode: Mode, answers: Record<string, unknown>) {
  const activityId = `lesson-2-4-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.2.4.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers,
    }),
  );
}

describe("Lesson 2.4 server grading", () => {
  it.each(["guided", "independent"] as const)("grades each required %s response", (mode) => {
    for (const example of lesson24Examples) {
      const answers = responses(example.number, mode);
      const correct = grade(example.number, mode, answers);
      expect(correct.maxScore).toBe(example[mode].fields.length);
      expect(correct.score, `Example ${example.number}`).toBe(correct.maxScore);
      const part = example[mode].fields[0].id;
      const wrong = grade(example.number, mode, { ...answers, [part]: "12345" });
      expect(wrong.submissionData.parts.find(({ partId }) => partId === part)?.isCorrect).toBe(
        false,
      );
      expect(JSON.stringify(publicLesson11Practice(example[mode]))).not.toMatch(
        /"(answer|polynomial)"\s*:/,
      );
    }
  });

  it.each(["guided", "independent"] as const)(
    "asks for both scored products in %s Example 2",
    (mode) => {
      const prompt = lesson24Examples[1][mode].prompt;
      expect(prompt).toContain("first product to subtract");
      expect(prompt).toContain("second product to subtract");
      const answers = responses(2, mode);
      for (const field of ["first-product", "second-product"]) {
        const result = grade(2, mode, { ...answers, [field]: "0" });
        expect([result.score, result.maxScore]).toEqual([7, 8]);
        expect(
          result.submissionData.parts.filter((p) => !p.isCorrect).map((p) => p.partId),
        ).toEqual([field]);
      }
    },
  );

  it("uses the original remainder for a nonmonic divisor", () => {
    const independent = responses(5, "independent");
    const correct = grade(5, "independent", {
      ...independent,
      "normalized-remainder": "19/81",
      remainder: "19/27",
      excluded: "1/3",
      quotient: "19/27+1/9p+4/3p^2",
    });
    expect(correct.score).toBe(correct.maxScore);
    const wrong = grade(5, "independent", { ...independent, remainder: "19/81" });
    expect(wrong.maxScore).toBe(19);
    expect(wrong.score).toBe(18);
    expect(wrong.submissionData.parts.find(({ partId }) => partId === "remainder")?.isCorrect).toBe(
      false,
    );
  });
});
