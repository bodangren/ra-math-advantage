import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson76Examples } from "@/curriculum/im3/lesson-7-6-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson76Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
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
  const activityId = `lesson-7-6-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.7.6.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers: {
        ...(lesson76Examples[number - 1][mode].graph?.expectedPoints
          ? { plot: lesson76Examples[number - 1][mode].graph?.expectedPoints }
          : {}),
        ...answers,
      },
    }),
  );
}

describe("Lesson 7.6 server grading", () => {
  it("recognizes a correct empty solution set after rejecting the only candidate", () => {
    const mode = "independent";
    const id = "independent-9-result";
    const answers = responses(2, mode);
    for (const value of [
      "no solution",
      "No solutions.",
      "  NO   SOLUTION  ",
      "∅",
      "{}",
      "empty set",
      "{∅}",
      "0",
      "undefined",
      "no solution or 0",
    ]) {
      const result = grade(2, mode, { ...answers, [id]: value });
      const correct = !["{∅}", "0", "undefined", "no solution or 0"].includes(value);
      expect(result.submissionData.answers[id]).toBe(value);
      expect(result.score, value).toBe(Number(result.maxScore) - Number(!correct));
    }
    const other = grade(1, mode, { ...responses(1, mode), "independent-4-result": "no solution" });
    expect(other.score).toBe(Number(other.maxScore) - 1);
  });

  it.each(["guided", "independent"] as const)("grades each complete %s activity", (mode) => {
    for (const example of lesson76Examples) {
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

  it("does not award an excluded solution or include an endpoint in a strict inequality", () => {
    for (const [example, mode, part, value] of [
      [2, "guided", "guided-45-result", "{-4,3}"],
      [2, "independent", "independent-9-result", "{-1}"],
      [6, "guided", "guided-21-solution", "(-infinity,-2)U(2,14]"],
      [6, "independent", "independent-24-solution", "(-infinity,-5]U(-2,1)U(2,infinity)"],
      [7, "independent", "independent-26-minimum", "418"],
    ] as const) {
      const result = grade(example, mode, { ...responses(example, mode), [part]: value });
      expect(result.submissionData.parts.find(({ partId }) => partId === part)?.isCorrect).toBe(
        false,
      );
    }
  });
  it("accepts common equivalent rate and mixture equations", () => {
    const mixture = grade(3, "guided", {
      ...responses(3, "guided"),
      "guided-13-equation": "(0.75x+1.2)/(x+8)=0.5",
    });
    const mower = grade(5, "independent", {
      ...responses(5, "independent"),
      "independent-18-rate-equation": "4/13+1/p=1/2",
    });
    expect(mixture.score).toBe(mixture.maxScore);
    expect(mower.score).toBe(mower.maxScore);
  });

  it("accepts restrictions written with the problem variable and refuses a different one", () => {
    for (const [example, mode, part, right, wrong] of [
      [1, "guided", "guided-3-restrictions", "x ≠ 7, x != 6", "x=7,x=6"],
      [1, "independent", "independent-4-restrictions", "y != -4, y ≠ -3", "x ≠ -4, x ≠ -3"],
      [2, "guided", "guided-45-restrictions", "x != -1, x ≠ 3", "x ≠ -1"],
      [2, "independent", "independent-9-restrictions", "x ≠ -1", "x=-1"],
      [6, "guided", "guided-21-excluded", "x ≠ 2, x != -2", "x ≠ 2, x ≠ 14"],
      [6, "independent", "independent-24-excluded", "x != -2, x ≠ 1", "x ≠ -5, x ≠ 2"],
      [7, "guided", "guided-25-excluded", "N ≠ 0", "x ≠ 0"],
      [7, "independent", "independent-26-excluded", "n != 0", "n=0"],
    ] as const) {
      for (const value of [right, wrong]) {
        const result = grade(example, mode, { ...responses(example, mode), [part]: value });
        expect(
          result.submissionData.parts.find((p) => p.partId === part)?.isCorrect,
          part + " " + value,
        ).toBe(value === right);
      }
    }
  });

  it("keeps equivalent steps in rational applications and rejects incorrect endpoints", () => {
    for (const [example, mode, part, right, wrong] of [
      [2, "independent", "independent-9-cleared-equation", "2x-8=4x-6", "2x-8=2x-3"],
      [3, "independent", "independent-mixture-feasible", "0 ≤ x", "0 ≥ x"],
      [
        4,
        "independent",
        "independent-14-part-c-equation",
        "2500/(525-150)-2500/(525+150)",
        "2500/(525+150)-2500/(525-150)",
      ],
      [5, "guided", "guided-15-paola-rate", "14/576", "14/288"],
      [5, "independent", "independent-18-42-rate", "8/26", "8/13"],
      [5, "independent", "independent-18-36-rate", "10/52", "10/26"],
      [
        7,
        "guided",
        "guided-25-algebraic-solution",
        "(-infinity,0)U[200/3,infinity)",
        "(-infinity,0)U(200/3,infinity)",
      ],
      [7, "independent", "independent-26-inequality", "12+3345/n<20", "12+3345/n≤20"],
      [
        7,
        "independent",
        "independent-26-algebraic-solution",
        "(-infinity,0)U(418.125,infinity)",
        "(-infinity,0)U[418.125,infinity)",
      ],
    ] as const) {
      for (const value of [right, wrong]) {
        const result = grade(example, mode, { ...responses(example, mode), [part]: value });
        expect(
          result.submissionData.parts.find((p) => p.partId === part)?.isCorrect,
          part + " " + value,
        ).toBe(value === right);
      }
    }
    expect(lesson76Examples[6].independent.prompt).toContain("Let $n$");
  });
});
