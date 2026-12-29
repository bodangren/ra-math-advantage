import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson64Examples } from "@/curriculum/im3/lesson-6-4-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson64Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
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
  const activityId = `lesson-6-4-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.6.4.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers: {
        ...(lesson64Examples[number - 1][mode].graph?.expectedPoints
          ? { plot: lesson64Examples[number - 1][mode].graph?.expectedPoints }
          : {}),
        ...answers,
      },
    }),
  );
}

describe("Lesson 6.4 server grading", () => {
  it.each(["guided", "independent"] as const)("grades each complete %s activity", (mode) => {
    for (const example of lesson64Examples) {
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
    [4, "guided", "guided-28-natural-log", "ln(e^x)=ln(6)", true],
    [4, "independent", "independent-30-natural-log", "ln(e^(3x))=ln(30)", true],
    [4, "independent", "independent-30-natural-log", "ln(e^(3x))=30", false],
    [4, "independent", "independent-30-natural-log", "ln(e^x)=ln(30)", false],
    [4, "independent", "independent-30-natural-log", "log(e^(3x))=log(30)", false],
    [4, "independent", "independent-30-isolate", "ln(e^(3x))=ln(30)", false],
    [5, "independent", "independent-37-candidates", "±sqrt(e^9/6)", true],
    [5, "independent", "independent-37-candidates", "sqrt(e^9/6)", false],
    [5, "independent", "independent-37-candidates", "±sqrt(e^9)/6", false],
  ] as const)("checks the log steps in %s %s %s with %s", (n, mode, id, input, correct) => {
    const result = grade(n, mode, { ...responses(n, mode), [id]: input });
    expect(result.submissionData.parts.find((p) => p.partId === id)).toMatchObject({
      rawAnswer: input,
      isCorrect: correct,
    });
  });

  it("requires the rejected candidate, time and principal cutoffs, and fitted estimates", () => {
    const context = responses(6, "guided");
    for (const [number, mode, part, answer] of [
      [5, "independent", "small-left", "positive"],
      [6, "guided", "guided-40-principal", "7117.70"],
      [7, "independent", "independent-43-mass", "624.39"],
    ] as const) {
      const result = grade(number, mode, {
        ...(number === 6 ? context : responses(number, mode)),
        [part]: answer,
      });
      expect(result.submissionData.parts.find(({ partId }) => partId === part)?.isCorrect).toBe(
        false,
      );
    }
    const phase = lesson64Examples[6].independent;
    expect(publicLesson11Practice(phase).familyRegression?.families).toEqual(["logarithmic"]);
    expect(publicLesson11Practice(phase).familyRegression).not.toHaveProperty("expectedFamily");
    expect(phase.graph?.expectedPoints).toHaveLength(10);
  });
});
