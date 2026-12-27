import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson73Examples } from "@/curriculum/im3/lesson-7-3-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson73Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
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
  const activityId = `lesson-7-3-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.7.3.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers: {
        ...(lesson73Examples[number - 1][mode].graph?.expectedPoints
          ? { plot: lesson73Examples[number - 1][mode].graph?.expectedPoints }
          : {}),
        ...answers,
      },
    }),
  );
}

describe("Lesson 7.3 server grading", () => {
  it.each(["guided", "independent"] as const)(
    "requires the %s rational rule to give an output",
    (mode) => {
      for (const example of lesson73Examples) {
        const rule = example[mode].graph?.rationalFunctions?.[0];
        if (!rule) continue;
        const { fieldId, variable = "x" } = rule;
        const answers = responses(example.number, mode);
        const expression = answers[fieldId];
        const result = (prefix: string) =>
          grade(example.number, mode, { ...answers, [fieldId]: prefix + expression });
        for (const prefix of ["f(" + variable + ") = ", "y = "]) {
          const valid = result(prefix);
          expect.soft(valid.score, fieldId).toBe(valid.maxScore);
        }
        for (const prefix of [variable + " = ", variable + "(" + variable + ") = "]) {
          const wrong = result(prefix);
          expect
            .soft(
              wrong.submissionData.parts.filter((p) => !p.isCorrect).map((p) => p.partId),
              fieldId + " " + prefix,
            )
            .toEqual([fieldId]);
        }
      }
    },
  );

  it.each(["guided", "independent"] as const)("grades each complete %s activity", (mode) => {
    for (const example of lesson73Examples) {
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
    ["guided", "14", "-1.0", "-10/2", "-6.0", "-5", "-6"],
    ["independent", "48", "2.0", "4/1", "-5.0", "4", "-5"],
  ] as const)(
    "accepts equivalent parameters and interval notation in %s example 4",
    (mode, id, a, h, k, x, y) => {
      const prefix = mode + "-" + id + "-";
      const answers = {
        ...responses(4, mode),
        [prefix + "a"]: a,
        [prefix + "h"]: h,
        [prefix + "k"]: k,
        [prefix + "domain"]: "(-∞," + x + ")∪(" + x + ",∞)",
        [prefix + "range"]: "(-∞," + y + ")∪(" + y + ",∞)",
      };
      const result = grade(4, mode, answers);
      expect(result.score).toBe(result.maxScore);
      const wrong = grade(4, mode, {
        ...answers,
        [prefix + "h"]: -Number(x),
        [prefix + "domain"]: answers[prefix + "range"],
      });
      expect(wrong.submissionData.parts.filter((p) => !p.isCorrect).map((p) => p.partId)).toEqual([
        prefix + "h",
        prefix + "domain",
      ]);
    },
  );

  it.each([
    ["guided", "guided-19-a", "18/2"],
    ["independent", "independent-22-a", "-5.0"],
  ] as const)("accepts an equivalent reciprocal coefficient in %s example 5", (mode, id, value) => {
    const result = grade(5, mode, { ...responses(5, mode), [id]: value });
    expect(result.score).toBe(result.maxScore);
    const invalid = grade(5, mode, { ...responses(5, mode), [id]: "5/0" });
    expect(invalid.submissionData.parts.filter((p) => !p.isCorrect).map((p) => p.partId)).toEqual([
      id,
    ]);
  });

  it("grades an equivalent rule while checking the entered asymptotes independently", () => {
    const answers = responses(2, "guided");
    const same = grade(2, "guided", {
      ...answers,
      "guided-7-function": "-2/(2-2x)",
      "guided-7-vertical-asymptote": "x=2/2",
    });
    expect(same.score).toBe(same.maxScore);
    const wrong = grade(2, "guided", {
      ...answers,
      "guided-7-function": "1/(x+1)",
      "guided-7-vertical-asymptote": "y=1",
    });
    expect(
      wrong.submissionData.parts.filter(({ isCorrect }) => !isCorrect).map(({ partId }) => partId),
    ).toEqual(["guided-7-function", "guided-7-vertical-asymptote"]);
  });

  it("accepts the cost function in its contextual variable", () => {
    const result = grade(3, "independent", {
      ...responses(3, "independent"),
      "independent-12-function": "(435n+5000)/n",
    });
    expect(result.score).toBe(result.maxScore);
  });

  it("keeps the flight interval open and computer counts discrete", () => {
    const flight = grade(3, "guided", {
      ...responses(3, "guided"),
      "guided-11-domain": "(2,∞)",
      "guided-11-range": "(0,∞)",
    });
    expect(flight.score).toBe(flight.maxScore);
    const invalid = grade(3, "guided", {
      ...responses(3, "guided"),
      "guided-11-domain": "[2,∞)",
      "guided-11-range": "[0,∞)",
    });
    expect(invalid.submissionData.parts.filter((p) => !p.isCorrect).map((p) => p.partId)).toEqual([
      "guided-11-domain",
      "guided-11-range",
    ]);
    for (const [domain, correct] of [
      ["n ∈ ℤ, n ≥ 1", true],
      ["n ∈ Z, n > 0", true],
      ["n > 0", false],
      ["n ∈ ℤ, n ≥ 0", false],
    ] as const) {
      const cost = grade(3, "independent", {
        ...responses(3, "independent"),
        "independent-12-domain": domain,
      });
      expect(
        cost.submissionData.parts.find((p) => p.partId === "independent-12-domain")?.isCorrect,
        domain,
      ).toBe(correct);
    }
  });
});
