import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson54Examples } from "@/curriculum/im3/lesson-5-4-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson54Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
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
  const activityId = `lesson-5-4-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.5.4.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers: {
        ...(lesson54Examples[number - 1][mode].graph?.expectedPoints
          ? { plot: lesson54Examples[number - 1][mode].graph?.expectedPoints }
          : {}),
        ...answers,
      },
    }),
  );
}

describe("Lesson 5.4 server grading", () => {
  it.each(["guided", "independent"] as const)("grades each required %s response", (mode) => {
    for (const example of lesson54Examples) {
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

  it("grades equivalent number sets in any order", () => {
    const mode = "independent";
    const answers = {
      ...responses(2, mode),
      "independent-domain": "{6,4,2,1,5,3}",
      "independent-range": "{32,-1/2,-8,512,2,-128}",
    };
    expect(grade(2, mode, answers).score).toBe(10);
    expect(
      grade(2, mode, { ...answers, "independent-range": "{32,-1/2,-8,512,2,128}" }).score,
    ).toBe(9);
  });
  it.each(["guided", "independent"] as const)(
    "requires every exact discrete point in %s",
    (mode) => {
      const practice = lesson54Examples[1][mode];
      const points = practice.graph!.expectedPoints!;
      expect(publicLesson11Practice(practice)).toMatchObject({
        plot: true,
        pointCount: 6,
        graph: { discretePoints: true },
      });
      expect(publicLesson11Practice(practice).graph).not.toHaveProperty("expectedPoints");
      for (const plot of [
        points.slice(0, -1),
        [...points.slice(0, -1), { x: 0, y: points[5].y }],
      ]) {
        const gradeResult = grade(2, mode, { ...responses(2, mode), plot });
        expect(
          gradeResult.submissionData.parts.find(({ partId }) => partId === "plot")?.isCorrect,
        ).toBe(false);
      }
      expect(grade(2, mode, { ...responses(2, mode), plot: [...points].reverse() }).score).toBe(10);
    },
  );
});

it.each([
  [7, "guided", "sum-model", "S_n=1000(1.01^n-1)/(1.01-1)", "1000(1.01^n-1)/(1-1.01)"],
  [7, "independent", "sum-model", "20(1.1^10-1)/(1.1-1)", "20(1.1^10-1)/(1-1.1)"],
  [8, "guided", "substitution", "1295=a_1(6^4-1)/(6-1)", "1295=a_1(1-6^4)/(6-1)"],
  [8, "independent", "substitution", "1640=a1*(3^8-1)/(3-1)", "1640=a1*(3^8-1)/(1-3)"],
  [9, "guided", "substitution-34", "S_7=4((-3)^7-1)/((-3)-1)", "4((-3)^7-1)/(1-(-3))"],
  [9, "independent", "substitution-35", "-3*((-2)^8-1)/((-2)-1)", "-3*((-2)^8-1)/(1-(-2))"],
] as const)(
  "accepts both consistent subtraction orders in Example %i %s",
  (number, mode, key, valid, invalid) => {
    const answers = responses(number, mode);
    const full = grade(number, mode, answers);
    expect(grade(number, mode, { ...answers, [key]: valid }).score).toBe(full.score);
    const miss = grade(number, mode, { ...answers, [key]: invalid });
    expect(miss.submissionData.parts.filter((p) => !p.isCorrect).map((p) => p.partId)).toEqual([
      key,
    ]);
  },
);

it("distinguishes exact series inputs from rounded measurements", () => {
  const guided = responses(7, "guided");
  const first = grade(7, "guided", { ...guided, ratio: 1.005 });
  expect(first).toMatchObject({ score: 11, maxScore: 12 });
  const answers = responses(7, "independent");
  for (const total of [318.74849202, 318.75]) {
    const valid = grade(7, "independent", { ...answers, total });
    expect(valid.score).toBe(7);
  }
  for (const error of [{ total: 318.74 }, { terms: 10.005 }, { ratio: 1.101 }]) {
    expect(grade(7, "independent", { ...answers, ...error }).score).toBe(6);
  }
});
