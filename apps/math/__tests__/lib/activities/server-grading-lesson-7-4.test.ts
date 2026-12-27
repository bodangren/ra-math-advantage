import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson74Examples } from "@/curriculum/im3/lesson-7-4-revised";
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
  it.each(["guided", "independent"] as const)(
    "requires the %s rational rule to give an output",
    (mode) => {
      for (const example of lesson74Examples) {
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

  it.each([
    ["guided", "guided-11-slant-asymptote", "x-10"],
    ["independent", "independent-14-slant-asymptote", "2x+11"],
  ] as const)("checks the equation of the %s slant line", (mode, id, rule) => {
    const answers = responses(4, mode);
    for (const value of [rule, "y = " + rule, "g(x) = " + rule]) {
      const correct = grade(4, mode, { ...answers, [id]: value });
      expect(correct.score, value).toBe(correct.maxScore);
    }
    for (const value of [
      rule + "=0",
      "g(t)=" + rule,
      "g(x)=" + rule + "=0",
      "x=" + rule,
      "x(x)=" + rule,
    ]) {
      const wrong = grade(4, mode, { ...answers, [id]: value });
      expect
        .soft(
          wrong.submissionData.parts.filter((p) => !p.isCorrect).map((p) => p.partId),
          value,
        )
        .toEqual([id]);
    }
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

  it.each([
    [4, "guided", "guided-11-restrictions", "x ≠ -2", "x != -2", "y != -2"],
    [4, "independent", "independent-14-restrictions", "x ≠ 2", "x != 2", "x ≠ -2"],
    [5, "guided", "guided-17-restriction", "x ≠ 4", "x != 4", "x ≠ 6"],
    [
      5,
      "independent",
      "independent-22-restrictions",
      "x ≠ -3, x ≠ -5",
      "x != -5, -3",
      "x ≠ -5, y ≠ -3",
    ],
  ] as const)(
    "grades both exclusion symbols and keeps the original domain for %s %s",
    (n, mode, id, unicode, ascii, wrong) => {
      for (const [value, correct] of [
        [unicode, true],
        [ascii, true],
        [wrong, false],
      ] as const) {
        const result = grade(n, mode, { ...responses(n, mode), [id]: value });
        expect(result.submissionData.parts.find((p) => p.partId === id)?.isCorrect, value).toBe(
          correct,
        );
      }
    },
  );

  it.each([
    ["guided", "guided-2", "0", "1/2", "0.5"],
    ["independent", "independent-4", "-4", "3/2", "1.5"],
  ] as const)(
    "accepts equivalent zeros and domains for %s rational graphs",
    (mode, prefix, zero, fraction, decimal) => {
      for (const domain of [
        "x != " + decimal,
        "(-∞," + fraction + ")∪(" + fraction + ",∞)",
        "(-∞," + decimal + ")∪(" + decimal + ",∞)",
      ]) {
        const result = grade(1, mode, {
          ...responses(1, mode),
          [prefix + "-zero"]: "x = " + zero,
          [prefix + "-domain"]: domain,
        });
        expect(result.score, domain).toBe(result.maxScore);
      }
      const wrong = grade(1, mode, {
        ...responses(1, mode),
        [prefix + "-zero"]: fraction,
        [prefix + "-domain"]: "x ≠ " + zero,
      });
      expect(wrong.submissionData.parts.filter((p) => !p.isCorrect).map((p) => p.partId)).toEqual([
        prefix + "-zero",
        prefix + "-domain",
      ]);
    },
  );

  it("accepts a symbolic integer domain for internet billing and keeps the algebraic domain separate", () => {
    const result = grade(2, "guided", {
      ...responses(2, "guided"),
      "guided-5-algebraic-domain": "(-∞,0)∪(0,∞)",
      "guided-5-physical-domain": "x ∈ ℤ, x ≥ 1",
    });
    expect(result.score).toBe(result.maxScore);
    const invalid = grade(2, "guided", {
      ...responses(2, "guided"),
      "guided-5-algebraic-domain": "x > 0",
      "guided-5-physical-domain": "x ≠ 0",
    });
    expect(invalid.submissionData.parts.filter((p) => !p.isCorrect).map((p) => p.partId)).toEqual([
      "guided-5-algebraic-domain",
      "guided-5-physical-domain",
    ]);
  });

  it("asks for every scored table point on both branches", () => {
    for (const n of [1, 3, 4]) {
      for (const mode of ["guided", "independent"] as const) {
        const activity = lesson74Examples[n - 1][mode];
        const points = activity.graph!.expectedPoints!;
        expect(activity.prompt).toContain("Plot all " + points.length + " table points");
        expect(activity.graph!.instruction).toContain(
          "Plot all " + points.length + " table points",
        );
        expect(activity.table!.rows).toHaveLength(points.length);
        const missing = grade(n, mode, { ...responses(n, mode), plot: points.slice(0, -1) });
        expect(
          missing.submissionData.parts.filter((p) => !p.isCorrect).map((p) => p.partId),
        ).toEqual(["plot"]);
      }
    }
  });
  it.each([
    [2, "guided", "guided-5-x-intercept", "x = −2"],
    [3, "guided", "guided-9-zero", "x = −1"],
    [3, "independent", "independent-10-zero", "x = 3"],
  ] as const)("accepts x notation for graph zeros in example %s %s", (n, mode, id, answer) => {
    const result = grade(n, mode, { ...responses(n, mode), [id]: answer });
    expect(result.score).toBe(result.maxScore);
  });
});
