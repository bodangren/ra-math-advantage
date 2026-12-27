import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson51Examples } from "@/curriculum/im3/lesson-5-1-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson51Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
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
  const activityId = `lesson-5-1-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.5.1.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers: {
        ...(lesson51Examples[number - 1][mode].graph?.expectedPoints
          ? { plot: lesson51Examples[number - 1][mode].graph?.expectedPoints }
          : {}),
        ...answers,
      },
    }),
  );
}

describe("Lesson 5.1 server grading", () => {
  it.each([
    [1, "independent", "asymptote", "y=0.0"],
    [2, "independent", "f-asymptote", "y = 0/2"],
    [2, "independent", "g-asymptote", "y = −10/2"],
    [3, "independent", "asymptote", "y = 4/2"],
    [3, "guided", "asymptote", "y = -3.0"],
    [6, "independent", "asymptote", "y = -0"],
    [7, "independent", "asymptote", "y = 9.00"],
  ] as const)("grades example %i %s %s as %s", (number, mode, id, value) => {
    const result = grade(number, mode, { ...responses(number, mode), [id]: value });
    expect(result.score).toBe(result.maxScore);
    expect(result.submissionData.answers[id]).toBe(value);
  });

  it.each(["2", "x=2", "y==2", "y=x=2", "y=3", "y=4/0", "y=2 0", "y=$2", "y=2.000000001"])(
    "rejects %s as the horizontal asymptote in Example 3",
    (asymptote) => {
      const result = grade(3, "independent", { ...responses(3, "independent"), asymptote });
      expect(
        result.submissionData.parts.filter((part) => !part.isCorrect).map((p) => p.partId),
      ).toEqual(["asymptote"]);
    },
  );

  it.each(["guided", "independent"] as const)("grades each required %s response", (mode) => {
    for (const example of lesson51Examples) {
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

  it.each([
    [6, "guided", -2, "y-2", "1.56"],
    [6, "independent", 1, "y1", "0.67"],
    [6, "independent", 2, "y2", "0.44"],
    [7, "independent", -1, "y-1", "8.81"],
    [7, "independent", 0, "y0", "8.93"],
  ] as const)(
    "accepts the rounded table value in example %i %s at x = %i",
    (number, mode, x, fieldId, value) => {
      const practice = lesson51Examples[number - 1][mode];
      const plot = practice.graph!.expectedPoints!.map((pt) =>
        pt.x === x ? { x, y: Number(value) } : pt,
      );
      const answers = { ...responses(number, mode), [fieldId]: value };
      for (const response of [answers, { ...answers, plot: plot.reverse() }]) {
        const result = grade(number, mode, response);
        expect(result.score).toBe(result.maxScore);
      }
      const { acceptRoundedPlotFromTable, ...previous } = practice;
      expect(acceptRoundedPlotFromTable).toBe(true);
      expect(publicLesson11Practice(practice)).toStrictEqual(publicLesson11Practice(previous));
    },
  );

  it.each([
    ["different accepted value", "0.67", 1, 0.666],
    ["incorrect table value", "0.68", 1, 0.68],
    ["incorrect input", "0.67", 1.001, 0.67],
    ["missing table value", "", 1, 0.67],
    ["output from another row", "0.67", 1, 0.44],
  ] as const)("rejects a plot with a %s", (_reason, y1, x, y) => {
    const result = grade(6, "independent", {
      ...responses(6, "independent"),
      y1,
      y2: "0.44",
      plot: [
        { x: -2, y: 2.25 },
        { x: -1, y: 1.5 },
        { x: 0, y: 1 },
        { x, y },
        { x: 2, y: 4 / 9 },
      ],
    });
    expect(result.submissionData.parts.find((part) => part.partId === "plot")?.isCorrect).toBe(
      false,
    );
  });

  it("keeps the required four-place precision on the membership graph", () => {
    const plot = lesson51Examples[3].guided.graph!.expectedPoints!.map((pt) =>
      pt.x === 5 ? { x: 5, y: 99.53 } : pt,
    );
    const result = grade(4, "guided", { ...responses(4, "guided"), s5: "99.53", plot });
    expect(result.submissionData.parts.find((part) => part.partId === "plot")?.isCorrect).toBe(
      false,
    );
  });

  it("grades equivalent model notation and both piecewise endpoints", () => {
    const model = grade(4, "guided", {
      ...responses(4, "guided"),
      model: "S(t)=40(1+0.20)^t",
    });
    expect(model.submissionData.parts.find(({ partId }) => partId === "model")?.isCorrect).toBe(
      true,
    );
    const branches = responses(8, "independent");
    const reversed = grade(8, "independent", {
      ...branches,
      "exp-domain": "-1 > x",
      "line-domain": "-1 ≤ x",
    });
    expect(reversed.score).toBe(31);
    const swapped = grade(8, "independent", {
      ...branches,
      "exp-domain": "-1 ≥ x",
      "line-domain": "-1 < x",
    });
    expect(swapped.score).toBe(29);
    const result = grade(8, "independent", {
      ...branches,
      "exp-rule": "-(1/2)^x",
      "exp-domain": "x<=-1",
      "line-domain": "[-1,inf)",
    });
    const parts = new Map(
      result.submissionData.parts.map(({ partId, isCorrect }) => [partId, isCorrect]),
    );
    expect(parts.get("exp-rule")).toBe(false);
    expect(parts.get("exp-domain")).toBe(false);
    expect(parts.get("line-domain")).toBe(true);
    expect(parts.get("plot")).toBe(true);
  });
});
