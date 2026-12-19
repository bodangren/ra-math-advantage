import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson71Examples } from "@/curriculum/lesson-7-1-revised";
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
});
