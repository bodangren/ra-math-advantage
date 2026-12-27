import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson46Examples } from "@/curriculum/im3/lesson-4-6-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson46Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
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
  const activityId = `lesson-4-6-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.4.6.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers: {
        ...(lesson46Examples[number - 1][mode].graph?.expectedPoints
          ? { plot: lesson46Examples[number - 1][mode].graph?.expectedPoints }
          : {}),
        ...answers,
      },
    }),
  );
}

describe("Lesson 4.6 server grading", () => {
  it.each(["guided", "independent"] as const)(
    "recognizes a correct empty solution set in %s work",
    (mode) => {
      const id = mode + "-set";
      const answers = responses(3, mode);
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
        const result = grade(3, mode, { ...answers, [id]: value });
        const correct = !["{∅}", "0", "undefined", "no solution or 0"].includes(value);
        expect(result.submissionData.answers[id]).toBe(value);
        expect(result.score, value).toBe(Number(result.maxScore) - Number(!correct));
      }
      const other = grade(1, mode, { ...responses(1, mode), [id]: "no solution" });
      expect(other.score).toBe(Number(other.maxScore) - 1);
    },
  );

  it("does not turn a mixed number into an improper fraction by deleting a space", () => {
    const answers = responses(5, "independent");
    const submit = (value: string) =>
      grade(5, "independent", { ...answers, "exact-solution": value });
    const correct = submit("-11 / 2");
    expect(correct).toMatchObject({ score: 6, maxScore: 6 });
    for (const value of ["-1 1/2", "－１ １／２", "-5. 5", "-5 .5"]) {
      const result = submit(value);
      expect(result.score).toBe(5);
      expect(result.submissionData.answers["exact-solution"]).toBe(value);
    }
    expect(grade(5, "independent", { ...answers, "solved-equation": "v = -1 1/2" }).score).toBe(5);
  });

  it.each(["guided", "independent"] as const)("grades each required %s response", (mode) => {
    for (const example of lesson46Examples) {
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

  it("rejects an extraneous candidate and a graph point with the wrong ordinate", () => {
    const extraneous = grade(3, "independent", {
      ...responses(3, "independent"),
      "independent-set": "{121/4}",
    });
    expect(
      extraneous.submissionData.parts.find(({ partId }) => partId === "independent-set")?.isCorrect,
    ).toBe(false);
    const crossing = grade(6, "guided", {
      ...responses(6, "guided"),
      plot: [{ x: 1.23, y: 0 }],
    });
    expect(crossing.submissionData.parts.find(({ partId }) => partId === "plot")?.isCorrect).toBe(
      false,
    );
  });
});
