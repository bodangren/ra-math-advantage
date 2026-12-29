import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson62Examples } from "@/curriculum/im3/lesson-6-2-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson62Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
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
  const activityId = `lesson-6-2-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.6.2.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers: {
        ...(lesson62Examples[number - 1][mode].graph?.expectedPoints
          ? { plot: lesson62Examples[number - 1][mode].graph?.expectedPoints }
          : {}),
        ...answers,
      },
    }),
  );
}

describe("Lesson 6.2 server grading", () => {
  it("credits all four steps of the published IM3 logarithm task in a different factor order", () => {
    const answers = {
      "independent-13-factorization": "30=5*3*2",
      "independent-13-expand": "log_4(30)=log_4(5)+log_4(3)+log_4(2)",
      "independent-13-substitute": "1.161+0.7925+0.5",
      "independent-13-approximation": "2.4535",
    };
    const result = grade(3, "independent", answers);
    expect(result).toMatchObject({ score: 4, maxScore: 4, submissionData: { answers } });
    expect(
      grade(3, "independent", { ...answers, "independent-13-substitute": "2.4535" }).score,
    ).toBe(3);
  });

  it.each(["guided", "independent"] as const)("grades each complete %s activity", (mode) => {
    for (const example of lesson62Examples) {
      const practice = example[mode];
      const result = grade(example.number, mode, responses(example.number, mode));
      expect(result.maxScore).toBe(
        practice.fields.length + Number(Boolean(practice.graph?.expectedPoints)),
      );
      expect(result.score, `Example ${example.number}`).toBe(result.maxScore);
      const wrong = grade(example.number, mode, {
        ...responses(example.number, mode),
        [practice.fields[0].id]: "314159",
      });
      expect(
        wrong.submissionData.parts.find(({ partId }) => partId === practice.fields[0].id)
          ?.isCorrect,
      ).toBe(false);
      expect(JSON.stringify(publicLesson11Practice(practice))).not.toContain('"expectedPoints"');
    }
  });

  it("checks the quadratic equation before factoring without requiring a term order", () => {
    for (const [mode, id, polynomial] of [
      ["guided", "guided-7-quadratic", "-2-x+x^2"],
      ["independent", "independent-12-quadratic", "-3-7x+6x^2"],
    ] as const) {
      const field = lesson62Examples[1][mode].fields.find((f) => f.id === id)!;
      expect(field.label).toContain("zero on one side");
      const result = (value: string) =>
        grade(2, mode, { ...responses(2, mode), [id]: value }).submissionData.parts.find(
          (p) => p.partId === id,
        )?.isCorrect;
      expect(result(polynomial + "=0")).toBe(true);
      expect(result("0=" + polynomial)).toBe(true);
      expect(result(polynomial)).toBe(false);
      expect(result(polynomial + "=1")).toBe(false);
      expect(result(polynomial.replace("+", "-") + "=0")).toBe(false);
    }
  });

  it("accepts candidate sets in either order and rejects the extraneous candidate", () => {
    const mode = "independent";
    const answers = {
      ...responses(2, mode),
      "independent-12-candidates": "{1.5,-1/3}",
      "independent-12-valid": "1.5",
    };
    const correct = grade(2, mode, answers);
    expect(correct.score).toBe(correct.maxScore);
    const incorrect = grade(2, mode, {
      ...answers,
      "independent-12-left-small": "7/3",
      "independent-12-valid": "-1/3",
    });
    const parts = incorrect.submissionData.parts;
    expect(parts.find(({ partId }) => partId === "independent-12-left-small")?.isCorrect).toBe(
      false,
    );
    expect(parts.find(({ partId }) => partId === "independent-12-valid")?.isCorrect).toBe(false);
  });

  it("checks both candidates and their arguments with a division sign", () => {
    const answers = {
      ...responses(2, "independent"),
      "independent-12-candidates": "−1÷3, 3÷2",
      "independent-12-left-small": "−7÷3",
      "independent-12-right-small": "-7 ÷ 3",
      "independent-12-left-large": "21÷2",
      "independent-12-right-large": "21÷2",
      "independent-12-valid": "3÷2",
    };
    const result = grade(2, "independent", answers);
    expect(result.score).toBe(result.maxScore);
    expect(result.submissionData.answers).toEqual(answers);
    const wrong = grade(2, "independent", {
      ...answers,
      "independent-12-candidates": "-3÷1, 3÷2",
      "independent-12-valid": "3÷0",
    });
    expect(wrong.submissionData.parts.filter((part) => !part.isCorrect)).toMatchObject([
      { partId: "independent-12-candidates" },
      { partId: "independent-12-valid" },
    ]);
  });

  it("retains four-decimal numerical precision using the given logarithm values", () => {
    const guided = grade(3, "guided", {
      ...responses(3, "guided"),
      "guided-14-approximation": "2.1610",
    });
    expect(guided.score).toBe(guided.maxScore);
    const independent = grade(5, "independent", {
      ...responses(5, "independent"),
      "independent-23-approximation": "6.3399",
    });
    expect(
      independent.submissionData.parts.find(
        ({ partId }) => partId === "independent-23-approximation",
      )?.isCorrect,
    ).toBe(false);
  });
});
