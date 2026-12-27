import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson53Examples } from "@/curriculum/im3/lesson-5-3-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson53Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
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
  const activityId = `lesson-5-3-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.5.3.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers: {
        ...(lesson53Examples[number - 1][mode].graph?.expectedPoints
          ? { plot: lesson53Examples[number - 1][mode].graph?.expectedPoints }
          : {}),
        ...answers,
      },
    }),
  );
}

describe("Lesson 5.3 server grading", () => {
  it.each(["guided", "independent"] as const)("grades each required %s response", (mode) => {
    for (const example of lesson53Examples) {
      const answers = responses(example.number, mode);
      const correct = grade(example.number, mode, answers);
      expect(correct.maxScore).toBe(
        example[mode].fields.length + Number(Boolean(example[mode].graph?.expectedPoints)),
      );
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

  it.each([
    [
      "guided",
      "(f(-5)-f(-2))/(-5-(-2))",
      "(f(-2)-f(-5))/(-2+5)",
      "(f(-2)-f(-5))/(-3)",
      "(f(-5)-f(-2))/3",
    ],
    [
      "independent",
      "(g(-7)-g(-4))/(-3)",
      "(g(-4)-g(-7))/(-4+7)",
      "(g(-4)-g(-7))/(-7-(-4))",
      "(g(-7)-g(-4))/3",
    ],
  ] as const)(
    "requires consistent order in both %s secant differences",
    (mode, reverse, forward, wrongRun, wrongRise) => {
      const id = mode + "-secant-setup";
      for (const answer of [reverse, forward, wrongRun, wrongRise]) {
        const result = grade(2, mode, { ...responses(2, mode), [id]: answer });
        const correct = answer === reverse || answer === forward;
        expect(result.submissionData.parts.find((p) => p.partId === id)?.isCorrect, answer).toBe(
          correct,
        );
        expect(result.score).toBe(correct ? 16 : 15);
      }
    },
  );

  it.each([
    ["guided", "A(t)=5000*e^(0.025*t)", "5000e^((0.025)(7))", "5000(1.025)^t", "5000e^(0.025+7)"],
    [
      "independent",
      "A=6500*e^(0.0325*t)",
      "6500*e^(0.0325*18)",
      "6500e^(0.0325x)",
      "6500e^0.0325*18",
    ],
  ] as const)(
    "accepts equivalent %s continuous models and checks substitution separately",
    (mode, model, substitution, wrongModel, wrongSubstitution) => {
      const valid = { ...responses(3, mode), model, substitution };
      const correct = grade(3, mode, valid);
      expect(correct.score).toBe(correct.maxScore);
      const invalid = grade(3, mode, {
        ...valid,
        model: wrongModel,
        substitution: wrongSubstitution,
      });
      expect(invalid.submissionData.parts.filter((p) => !p.isCorrect).map((p) => p.partId)).toEqual(
        ["model", "substitution"],
      );
    },
  );

  it.each([
    ["guided", "5000e^(0.025(7))"],
    ["guided", "A(7)=5000e^(7(0.025))"],
    ["independent", "6500e^(0.0325(18))"],
    ["independent", "6500exp(18(0.0325))"],
  ] as const)("accepts implicit multiplication in the %s substitution %s", (mode, substitution) => {
    const result = grade(3, mode, { ...responses(3, mode), substitution });
    expect(result.score).toBe(result.maxScore);
  });

  it("accepts the evaluated exponent and keeps annual compounding out of continuous growth", () => {
    const valid = {
      ...responses(3, "guided"),
      model: "5000e^(0.025*t)",
      substitution: "5000e^(0.175)",
    };
    const correct = grade(3, "guided", valid);
    expect(correct.score).toBe(correct.maxScore);
    const wrong = grade(3, "guided", { ...valid, model: "A=5000(1+0.025)^t" });
    expect(wrong.score).toBe(5);
  });

  it("requires correctly rounded natural-exponential evaluations and a plotted crossing", () => {
    const result = grade(2, "independent", {
      ...responses(2, "independent"),
      "independent-y-neg7": 1.9999,
      "independent-secant": -0.233,
    });
    const parts = new Map(
      result.submissionData.parts.map(({ partId, isCorrect }) => [partId, isCorrect]),
    );
    expect(parts.get("independent-y-neg7")).toBe(false);
    expect(parts.get("independent-secant")).toBe(true);
    expect(parts.get("plot")).toBe(true);
    const crossing = grade(4, "independent", {
      ...responses(4, "independent"),
      "target-rule": "-5.5",
      "exponential-rule": "(2/3)*exp(x+1)-6",
    });
    expect(crossing.score).toBe(crossing.maxScore);
  });
});
