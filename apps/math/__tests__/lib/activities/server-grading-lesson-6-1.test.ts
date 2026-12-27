import { createElement } from "react";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LessonMarkdownRenderer } from "@math-platform/lesson-renderer";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson61Examples } from "@/curriculum/im3/lesson-6-1-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson61Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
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
  const activityId = `lesson-6-1-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.6.1.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers: {
        ...(lesson61Examples[number - 1][mode].graph?.expectedPoints
          ? { plot: lesson61Examples[number - 1][mode].graph?.expectedPoints }
          : {}),
        ...answers,
      },
    }),
  );
}

describe("Lesson 6.1 server grading", () => {
  it.each([
    ["guided", "400 dollars", ["x", "y=400(1.0065)^x", "x", "y"]],
    ["independent", "1,000 dollars", ["x", "A=1000(1.04^x)", "x", "A"]],
  ] as const)("keeps money separate from the %s inverse equations", (mode, cost, math) => {
    const { prompt } = lesson61Examples[3][mode];
    const { container } = render(createElement(LessonMarkdownRenderer, { content: prompt }));
    expect([...container.querySelectorAll("annotation")].map((node) => node.textContent)).toEqual(
      math,
    );
    expect(container.textContent).toContain(cost);
    expect(container.textContent).not.toContain("$");
  });

  it.each(["guided", "independent"] as const)("grades each complete %s activity", (mode) => {
    for (const example of lesson61Examples) {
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

  it("requires the correct fractional base or an equivalent logarithmic rule, and five distinct points", () => {
    const mode = "guided";
    const input = responses(5, mode);
    const reference = lesson61Examples[4][mode].graph?.expectedPoints;
    expect(reference).toHaveLength(5);
    const good = grade(5, mode, { ...input, "guided-24-rule": "-log_9(x)" });
    expect(good.score).toBe(good.maxScore);
    const wrong = grade(5, mode, {
      ...input,
      "guided-24-rule": "log_9(x)",
      plot: reference?.slice(0, -1),
    });
    expect(
      wrong.submissionData.parts.find(({ partId }) => partId === "guided-24-rule")?.isCorrect,
    ).toBe(false);
    expect(wrong.submissionData.parts.find(({ partId }) => partId === "plot")?.isCorrect).toBe(
      false,
    );
  });

  it("retains both representations in the Independent comparison", () => {
    const practice = lesson61Examples[6].independent;
    expect(practice.graph?.expectedPoints).toHaveLength(8);
    expect(
      publicLesson11Practice(practice).graph?.logarithmicFunctions?.map(({ fieldId }) => fieldId),
    ).toEqual(["f-rule", "g-rule"]);
  });
});
