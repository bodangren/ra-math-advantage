import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson63Examples } from "@/curriculum/im3/lesson-6-3-revised";
import {
  gradeLesson11Practice,
  LESSON11_COMPONENT,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson63Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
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
  const activityId = `lesson-6-3-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.6.3.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers: {
        ...(lesson63Examples[number - 1][mode].graph?.expectedPoints
          ? { plot: lesson63Examples[number - 1][mode].graph?.expectedPoints }
          : {}),
        ...answers,
      },
    }),
  );
}

describe("Lesson 6.3 server grading", () => {
  it("accepts an equivalent fraction for x and preserves the earlier saved miss", () => {
    const answers = {
      ...responses(3, "independent"),
      "independent-12-isolate": "x=(log(120)+2log(5))/(4log(5))",
    };
    const saved = gradeLesson11Practice(
      lesson63Examples[2].independent,
      answers,
      true,
      "stepForms",
    );
    expect(saved.map(({ isCorrect }) => isCorrect)).toEqual([true, true, false, true]);
    expect(grade(3, "independent", answers)).toMatchObject({
      score: 4,
      maxScore: 4,
      submissionData: { answers },
    });
  });

  it.each([
    ["x=log(120)/(4log(5))+0.5", true],
    ["(log(120)+2log(5))/(4log(5))=x", true],
    ["log(120)/(4log(5))+0.5", true],
    ["x=(log(120)-2log(5))/(4log(5))", false],
    ["y=log(120)/(4log(5))+0.5", false],
    ["x=log(120)/(4log(5))+0.5*x", false],
    ["x=1.2437", false],
  ] as const)("checks the isolated variable in %s", (input, correct) => {
    const result = grade(3, "independent", {
      ...responses(3, "independent"),
      "independent-12-isolate": input,
    });
    expect(result.score).toBe(correct ? 4 : 3);
  });

  it.each(["guided", "independent"] as const)("grades each complete %s activity", (mode) => {
    for (const example of lesson63Examples) {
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

  it.each([
    [5, "guided", "guided-21-change-base", "log(22)/log(4) = log_4(22)"],
    [5, "guided", "guided-21-change-base", "log_10(22)/log_10(4) = log_4(22)"],
    [5, "independent", "independent-26-change-base", "log(.4)/log(5) = log_5(0.40)"],
    [5, "independent", "independent-26-common-logs", "log(.4) / log(5)"],
    [5, "independent", "independent-26-common-logs", "log(.4) ÷ log(5)"],
    [5, "independent", "independent-26-change-base", "log_5(.4)=log(.4)÷log(5)"],
    [5, "independent", "independent-26-common-logs", "log₁₀(.4) / log_10(5)"],
    [6, "guided", "guided-27-isolate", "log_4(x) = 2"],
    [6, "guided", "guided-27-common-logs", "log(x)/log(4) = 2"],
    [6, "independent", "independent-28-isolate", "log_9(x+2) = 1.3"],
    [6, "independent", "independent-28-common-logs", "log(x+2)/log(9) = 1.3"],
    [6, "independent", "independent-28-common-logs", "1.3=log(x+2)÷log(9)"],
    [6, "independent", "independent-28-common-logs", "1.3=log_10(x+2)/log_10(9)"],
  ] as const)("accepts an equivalent change of base step for %s %s %s", (n, mode, id, input) => {
    const result = grade(n, mode, { ...responses(n, mode), [id]: input });
    expect(result.score).toBe(result.maxScore);
  });

  it.each([
    [5, "independent-26-change-base", "log(0.4)/log(5)"],
    [5, "independent-26-change-base", "log_4(0.4)=log(0.4)/log(5)"],
    [5, "independent-26-common-logs", "log(5)/log(.4)"],
    [5, "independent-26-common-logs", "log(5)÷log(.4)"],
    [5, "independent-26-common-logs", "log_10(5)/log_10(.4)"],
    [5, "independent-26-common-logs", "log_2(.4)/log_2(5)"],
    [5, "independent-26-common-logs", "log_100(.4)/log_10(5)"],
    [5, "independent-26-common-logs", "ln(.4)/ln(5)"],
    [5, "independent-26-common-logs", "log(0. 4)/log(5)"],
    [6, "independent-28-isolate", "log_9(x)=1.3"],
    [6, "independent-28-common-logs", "log(9)/log(x+2)=1.3"],
    [6, "independent-28-common-logs", "log(x+2)/log(9)=13"],
    [6, "independent-28-common-logs", "log(x+2)/log(9)=1.30000000000000001"],
    [6, "independent-28-common-logs", "log(x+2)/log(9)=1.3=1.3"],
  ] as const)("requires the stated quotient and target in %s %s for %s", (n, id, input) => {
    const result = grade(n, "independent", { ...responses(n, "independent"), [id]: input });
    expect(result.submissionData.parts.filter((part) => !part.isCorrect)).toMatchObject([
      { partId: id },
    ]);
  });

  it("grades all three log intersections using their rounded coordinates", () => {
    for (const [number, mode] of [
      [2, "independent"],
      [6, "guided"],
      [6, "independent"],
    ] as const) {
      const example = lesson63Examples[number - 1];
      expect(example[mode].graph?.expectedPoints).toHaveLength(1);
      const result = grade(number, mode, { ...responses(number, mode), plot: [] });
      expect(result.submissionData.parts.find(({ partId }) => partId === "plot")?.isCorrect).toBe(
        false,
      );
    }
  });

  it.each([
    ["guided", "guided-15-divisor", "positive", true],
    ["guided", "guided-15-divisor", "negative", false],
    ["independent", "independent-32-log-inequality", "log(7^(2n))>log(52^(4n+3))", true],
    ["independent", "independent-32-log-inequality", "log(7^(2n))>=log(52^(4n+3))", false],
    ["independent", "independent-32-log-inequality", "log(7^(2n))<log(52^(4n+3))", false],
    ["independent", "independent-32-log-inequality", "log(7^(2n))>log(52^(4n))+3", false],
    ["independent", "independent-32-divisor-sign", "negative", true],
    ["independent", "independent-32-divisor-sign", "positive", false],
    ["independent", "independent-32-test", "1/49>1/52", true],
    ["independent", "independent-32-test", "7^-2>52^-1", true],
    ["independent", "independent-32-test", "1/49<1/52", false],
    ["independent", "independent-32-test", "true", false],
  ] as const)("checks the %s inequality step %s with %s", (mode, id, input, correct) => {
    const result = grade(4, mode, { ...responses(4, mode), [id]: input });
    expect(result.submissionData.parts.find((p) => p.partId === id)).toMatchObject({
      rawAnswer: input,
      isCorrect: correct,
    });
  });

  it("distinguishes the legal inequality directions after division", () => {
    const correct = grade(4, "independent", responses(4, "independent"));
    expect(correct.score).toBe(correct.maxScore);
    const wrong = grade(4, "independent", {
      ...responses(4, "independent"),
      "independent-32-solution": "n>-0.9950",
    });
    expect(
      wrong.submissionData.parts.find(({ partId }) => partId === "independent-32-solution")
        ?.isCorrect,
    ).toBe(false);
  });
});
