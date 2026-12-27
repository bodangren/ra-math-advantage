import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson75Examples } from "@/curriculum/im3/lesson-7-5-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson75Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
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
  const activityId = `lesson-7-5-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.7.5.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers: {
        ...(lesson75Examples[number - 1][mode].graph?.expectedPoints
          ? { plot: lesson75Examples[number - 1][mode].graph?.expectedPoints }
          : {}),
        ...answers,
      },
    }),
  );
}

describe("Lesson 7.5 server grading", () => {
  it.each(["guided", "independent"] as const)("grades each complete %s activity", (mode) => {
    for (const example of lesson75Examples) {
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

  it("distinguishes direct and inverse dependency and retains the new input sign", () => {
    for (const [example, mode, part, value] of [
      [2, "guided", "guided-11-model", "y=kx/z"],
      [2, "independent", "independent-12-substitution", "y=-2(7)(1)"],
      [3, "independent", "independent-15-coefficient", "228"],
      [3, "independent", "independent-15-substitution", "f(6)=-228"],
      [4, "guided", "guided-19-result", "10"],
      [5, "guided", "guided-23-area-ratio", "3"],
      [5, "independent", "independent-69-model", "c=kP1P2/d"],
    ] as const) {
      const result = grade(example, mode, { ...responses(example, mode), [part]: value });
      expect(result.submissionData.parts.find(({ partId }) => partId === part)?.isCorrect).toBe(
        false,
      );
    }
  });

  it.each([
    [1, "guided", "guided-1-model", "x / y = k", "y/x=k"],
    [1, "independent", "independent-2-model", "k = x/y", "k=xy"],
    [2, "guided", "guided-11-model", "y/(xz)=k", "y/x*z=k"],
    [2, "independent", "independent-12-model", "k=y/(z*x)", "k=y/z*x"],
    [3, "guided", "guided-13-model", "k/g=f", "k*g=f"],
    [3, "independent", "independent-15-model", "k/f=g", "k=f/g"],
    [4, "guided", "guided-19-model", "k=ac/b", "k=ab/c"],
    [4, "independent", "independent-20-model", "k*y=x*z", "k*y=x/z"],
    [5, "guided", "guided-23-model", "RA/L=k", "RL/A=k"],
    [5, "independent", "independent-69-model", "k=c*d^2/(P1*P2)", "k=c*d^2/P1*P2"],
  ] as const)(
    "checks the same variation constant in %s %s",
    (example, mode, part, valid, invalid) => {
      const score = (value: string) =>
        grade(example, mode, { ...responses(example, mode), [part]: value });
      const correct = score(valid);
      expect(correct.score).toBe(correct.maxScore);
      expect(score(invalid).score).toBe(correct.submissionData.parts.length - 1);
    },
  );

  it("accepts signed substitutions with reordered variation factors", () => {
    for (const [example, mode, responsesToCheck] of [
      [2, "guided", { "guided-11-model": "y=z*k*x", "guided-11-substitution": "y=3(6)(5)" }],
      [
        2,
        "independent",
        { "independent-12-model": "y=x*k*z", "independent-12-substitution": "y=-2(7)(-1)" },
      ],
      [3, "guided", { "guided-13-substitution": "f(-6)=135" }],
      [
        3,
        "independent",
        { "independent-15-model": "fg=k", "independent-15-substitution": "f(-6)=-228" },
      ],
      [
        4,
        "independent",
        { "independent-20-model": "xz=ky", "independent-20-target-equation": "10z=-60" },
      ],
    ] as const) {
      const result = grade(example, mode, { ...responses(example, mode), ...responsesToCheck });
      expect(result.score, mode + example).toBe(result.maxScore);
    }
  });

  it("uses numeric area ratios and states the resistance precision", () => {
    expect(lesson75Examples[4].guided.prompt).toContain("eight decimal places");
    const result = grade(5, "guided", {
      ...responses(5, "guided"),
      "guided-23-area-ratio": "9.0",
      "guided-23-result": ((0.0107 * (2 / 3)) / 9).toFixed(8),
    });
    expect(result.score).toBe(result.maxScore);
    const wrong = grade(5, "guided", {
      ...responses(5, "guided"),
      "guided-23-result": "0.00079260",
    });
    expect(wrong.submissionData.parts.find((p) => p.partId === "guided-23-result")?.isCorrect).toBe(
      false,
    );
  });
});
