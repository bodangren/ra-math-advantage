import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson71Examples } from "@/curriculum/im3/lesson-7-1-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson71Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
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
  const activityId = `lesson-7-1-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.7.1.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers: {
        ...(lesson71Examples[number - 1][mode].graph?.expectedPoints
          ? { plot: lesson71Examples[number - 1][mode].graph?.expectedPoints }
          : {}),
        ...answers,
      },
    }),
  );
}

describe("Lesson 7.1 server grading", () => {
  it.each(["y≠0,4,8", "y != 8, 0, 4", "{4,0,8}"])(
    "accepts the same reduced factors and original exclusions written as %s",
    (restrictions) => {
      const result = grade(1, "independent", {
        ...responses(1, "independent"),
        "independent-6-numerator": "6+y",
        "independent-6-denominator": "5*y",
        "independent-6-restrictions": restrictions,
      });
      expect(result.score).toBe(result.maxScore);
    },
  );
  it.each(["x≠0,4,8", "y=0,4,8", "y≠0,4", "y≠0,4,8,12"])(
    "rejects changed restrictions %s",
    (restrictions) => {
      const result = grade(1, "independent", {
        ...responses(1, "independent"),
        "independent-6-restrictions": restrictions,
      });
      expect(result).toMatchObject({ score: 5, maxScore: 6 });
    },
  );
  it.each(["guided", "independent"] as const)("grades each complete %s activity", (mode) => {
    for (const example of lesson71Examples) {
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

  it("recognizes reordered factors and restrictions without accepting an expanded answer", () => {
    const initial = responses(1, "guided");
    const same = grade(1, "guided", {
      ...initial,
      "guided-4-factor-numerator": "(x+2)(x-8)(x-8)",
      "guided-4-restrictions": "{8,-8,-2}",
    });
    expect(same.score).toBe(same.maxScore);
    const expanded = grade(1, "guided", {
      ...initial,
      "guided-4-factor-numerator": "x^3-14x^2+32x+128",
      "guided-4-restrictions": "{8,-8}",
    });
    expect(expanded.score).toBe(lesson71Examples[0].guided.fields.length - 2);
    const monomials = grade(3, "guided", {
      ...responses(3, "guided"),
      "guided-11-restrictions": "f, a, c, b",
      "guided-13-restrictions": "f a b c",
    });
    expect(monomials.score).toBe(monomials.maxScore);
    const unsafe = grade(3, "guided", {
      ...responses(3, "guided"),
      "guided-11-restrictions": "a,b,c",
    });
    expect(unsafe.score).toBe(lesson71Examples[2].guided.fields.length - 1);
  });

  it("grades reordered reduced factors and preserves the variables", () => {
    const result = grade(3, "independent", {
      ...responses(3, "independent"),
      "independent-12-numerator": "7*z^2",
      "independent-12-denominator": "18*w^5",
      "independent-14-numerator": "15y³",
      "independent-14-denominator": "2*z*x",
    });
    expect(result.score).toBe(result.maxScore);
    const wrong = grade(2, "independent", {
      ...responses(2, "independent"),
      "independent-9-denominator": "t+6",
    });
    expect(wrong.score).toBe(6);
  });

  it("requires a positive physical radius in either order", () => {
    for (const [restriction, score] of [
      ["0<r", 6],
      ["r≠0", 5],
      ["r>=0", 5],
    ] as const) {
      const result = grade(4, "independent", {
        ...responses(4, "independent"),
        "independent-18-surface-factor": "18+r",
        "independent-18-ratio-numerator": "18+r",
        "independent-18-restriction": restriction,
      });
      expect(result.score).toBe(score);
    }
  });

  it("keeps both signs in the original divisor restrictions after cancellation", () => {
    for (const [denominator, divisor, score] of [
      ["a≠b, a≠−b", "x≠−y, x≠y", 9],
      ["b²−a²!=0", "x²−y²≠0", 9],
      ["a≠b", "x≠±y", 8],
      ["a≠±b", "x≠−y", 8],
    ] as const) {
      const result = grade(5, "independent", {
        ...responses(5, "independent"),
        "independent-23-reduced-numerator": "-a+b",
        "independent-23-reduced-denominator": "y+x",
        "independent-23-divisor-denominator-restriction": denominator,
        "independent-23-divisor-nonzero-restriction": divisor,
      });
      expect(result.score).toBe(score);
    }
  });

  it.each([
    [1, "guided", "guided-4-restrictions", "x", "-8,-2,8"],
    [2, "guided", "guided-7-restrictions", "x", "-4,7"],
    [2, "independent", "independent-9-restrictions", "x", "-8,-6,4,6"],
    [4, "guided", "guided-17-restrictions", "a", "-5/4,-2/3,4"],
    [5, "guided", "guided-20-dividend-denominator-restrictions", "x", "2"],
    [5, "guided", "guided-20-divisor-denominator-restrictions", "x", "-1,2"],
  ] as const)(
    "grades the original exclusions for example %i in %s field %s",
    (number, mode, field, axis, values) => {
      for (const [answer, correct] of [
        [axis + "≠" + values, true],
        [axis + "!=" + values.split(",").join(", " + axis + "!="), true],
        ["{" + values + "}", true],
        [axis + "=" + values, false],
        ["z≠" + values, false],
        [values.split(",").slice(1).join(","), false],
      ] as const) {
        const result = grade(number, mode, { ...responses(number, mode), [field]: answer });
        expect(result.submissionData.parts.find((p) => p.partId === field)?.isCorrect, answer).toBe(
          correct,
        );
      }
    },
  );
});
