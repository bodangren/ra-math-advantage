import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson74Examples } from "@/curriculum/lesson-7-4-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { parseRationalFunction } from "@/lib/activities/rational-function";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson74Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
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
  const activityId = `lesson-7-4-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.7.4.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers: {
        ...(lesson74Examples[number - 1][mode].graph?.expectedPoints
          ? { plot: lesson74Examples[number - 1][mode].graph?.expectedPoints }
          : {}),
        ...answers,
      },
    }),
  );
}

describe("Lesson 7.4 server grading", () => {
  it.each(["x=2/3", "12/18", "x = 12/18"])(
    "accepts the algebraic zero %s outside the physical domain",
    (zero) => {
      const result = grade(2, "independent", {
        ...responses(2, "independent"),
        "independent-7-zero": zero,
        "independent-7-physical-domain": "x ∈ ℤ, x > 0",
      });
      expect(result.score).toBe(result.maxScore);
    },
  );
  it.each(["none", "2/0", "x=3/2", "0.667"])(
    "rejects an incorrect algebraic zero %s and a continuous domain",
    (zero) => {
      const result = grade(2, "independent", {
        ...responses(2, "independent"),
        "independent-7-zero": zero,
        "independent-7-physical-domain": "x>0",
      });
      expect(result).toMatchObject({ score: 13, maxScore: 15 });
    },
  );
  it.each(["guided", "independent"] as const)("grades each complete %s activity", (mode) => {
    for (const example of lesson74Examples) {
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

  it("checks the slant line independently of the entered rational function", () => {
    const actual = grade(4, "independent", {
      ...responses(4, "independent"),
      "independent-14-slant-asymptote": "y=11+2x",
    });
    expect(actual.score).toBe(actual.maxScore);
    const wrong = grade(4, "independent", {
      ...responses(4, "independent"),
      "independent-14-slant-asymptote": "y=11-2x",
    });
    expect(
      wrong.submissionData.parts.find((part) => part.partId === "independent-14-slant-asymptote")
        ?.isCorrect,
    ).toBe(false);
  });

  it("requires both original holes", () => {
    const actual = grade(5, "independent", {
      ...responses(5, "independent"),
      "independent-22-restrictions": "-3",
      "independent-22-hole-1-y": "-5",
    });
    expect(
      actual.submissionData.parts.filter(({ isCorrect }) => !isCorrect).map(({ partId }) => partId),
    ).toEqual(["independent-22-restrictions", "independent-22-hole-1-y"]);
  });

  it("uses points that belong to the source functions", () => {
    for (const example of lesson74Examples) {
      for (const practice of [example.guided, example.independent]) {
        const graph = practice.graph;
        const functionField = graph?.rationalFunctions?.[0];
        const answer = practice.fields.find(({ id }) => id === functionField?.fieldId)?.answer;
        if (!graph?.expectedPoints || typeof answer !== "string") continue;
        const rule = parseRationalFunction(answer, functionField?.variable);
        expect(rule).toBeDefined();
        for (const { x, y } of graph.expectedPoints) expect(rule?.evaluate(x)).toBeCloseTo(y, 8);
      }
    }
  });
});
