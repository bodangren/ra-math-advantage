import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson44Examples } from "@/curriculum/im3/lesson-4-4-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson44Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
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
  const activityId = `lesson-4-4-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.4.4.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers: {
        ...(lesson44Examples[number - 1][mode].graph?.expectedPoints
          ? { plot: lesson44Examples[number - 1][mode].graph?.expectedPoints }
          : {}),
        ...answers,
      },
    }),
  );
}

describe("Lesson 4.4 server grading", () => {
  it.each(["guided", "independent"] as const)("grades each required %s response", (mode) => {
    for (const example of lesson44Examples) {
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

  it("accepts the set-builder notation from the worked example and equivalent bounds", () => {
    const guided = grade(1, "guided", {
      "guided-radicand-condition": "0 ≤ 3x − 4",
      "guided-domain-endpoint": "x = 4/3",
      "guided-domain": "{x | x ≥ 4/3}",
      "guided-minimum-output": "y = 0",
      "guided-range": "{y | y ≥ 0}",
    });
    expect(guided.score).toBe(5);
    const independent = grade(1, "independent", {
      "independent-radicand-condition": "0 ≤ x − 2",
      "independent-domain-endpoint": "2",
      "independent-domain": "{x | x ≥ 2}",
      "independent-maximum-output": "y = 2",
      "independent-range": "{y | y ≤ 2}",
    });
    expect(independent.score).toBe(5);
  });

  it.each([
    ["x ≥ 8/6", "y ≥ 0/5"],
    ["12/9 ≤ x", "0/7 ≤ y"],
    ["{x | x ≥ 20/15}", "{y : 0/3 ≤ y}"],
    ["{x : −8/−6 ≤ x}", "[0/5,∞)"],
    ["[16/12,+∞)", "[0,inf)"],
  ])("accepts equivalent fractional bounds %s and %s", (domain, range) => {
    const result = grade(1, "guided", {
      ...responses(1, "guided"),
      "guided-domain": domain,
      "guided-range": range,
    });
    expect(result.score).toBe(result.maxScore);
  });

  it.each([
    "x ≥ 4/0",
    "x ≥ 8/6/1",
    "x ≥ 1 2/9",
    "x ≥ 4/3..1",
    "x ≥ 1.3333333333333333",
    "x ≥ 40000000000000001/30000000000000000",
    "x > 8/6",
    "x ≤ 8/6",
    "y ≥ 8/6",
    "{y | x ≥ 8/6}",
    "{x | x ≥ 8/6",
    "(8/6,+∞)",
    "[8/6,+∞]",
  ])("rejects inexact or invalid domain %s", (domain) => {
    const result = grade(1, "guided", { ...responses(1, "guided"), "guided-domain": domain });
    expect(result.score).toBe(4);
  });

  it.each(["0 ≤ t", "[0,inf)", "[0,+∞)"])("accepts the cyclist's domain %s", (domain) => {
    const result = grade(3, "independent", { ...responses(3, "independent"), domain });
    expect(result.score).toBe(12);
  });

  it.each(["0 < t", "0 ≥ t", "0 ≤ x", "t ≥ 0 0", "(0,inf)", "[0,inf]"])(
    "rejects an incorrect cyclist domain %s",
    (domain) => {
      const result = grade(3, "independent", { ...responses(3, "independent"), domain });
      expect(result.score).toBe(11);
    },
  );

  it("accepts fractional bounds on both sides of zero", () => {
    const guided = grade(2, "guided", {
      ...responses(2, "guided"),
      domain: "{x | x ≥ −2/2}",
      range: "(-∞,0/4]",
    });
    expect(guided.score).toBe(guided.maxScore);
  });

  it.each([
    ["[6/3, infinity)", "(-inf, 9/3]"],
    ["{x | 4/2 ≤ x}", "{y : y ≤ 6/2}"],
    ["2 ≤ x", "3 ≥ y"],
    ["{x | x ≥ 2}", "{y | y ≤ 3}"],
    ["[2,+∞)", "(-∞,3]"],
  ])("accepts domain %s and range %s for the transformed graph", (domain, range) => {
    const result = grade(2, "independent", { ...responses(2, "independent"), domain, range });
    expect(result.score).toBe(result.maxScore);
  });

  it("requires exact endpoints and the correct variable for the output", () => {
    const guided = grade(1, "guided", {
      ...responses(1, "guided"),
      "guided-domain-endpoint": "1.33",
      "guided-minimum-output": "x=0",
    });
    expect(guided.score).toBe(3);
    const independent = grade(1, "independent", {
      ...responses(1, "independent"),
      "independent-domain-endpoint": "1.999",
      "independent-maximum-output": "x=2",
    });
    expect(independent.score).toBe(3);
  });

  it("rejects open endpoints, swapped variables and incorrect directions", () => {
    const result = grade(1, "independent", {
      "independent-radicand-condition": "0 > x − 2",
      "independent-domain-endpoint": "y=2",
      "independent-domain": "(2,+∞)",
      "independent-maximum-output": "2.001",
      "independent-range": "{x | y ≤ 2}",
    });
    expect(result.score).toBe(0);
  });

  it("reads the same division sign in the two coordinates and the boundary value", () => {
    const answers = {
      ...responses(4, "independent"),
      "test-x": "-6÷2",
      "test-y": "y=0÷2",
      "test-value": "-2÷2",
      "test-satisfies": "true",
    };
    const result = grade(4, "independent", answers);
    expect(result.score).toBe(result.maxScore);
    expect(result.submissionData.parts.find((part) => part.partId === "test-x")?.rawAnswer).toBe(
      "-6÷2",
    );
    const invalid = grade(4, "independent", { ...answers, "test-x": "-6÷0" });
    expect(invalid.submissionData.parts.find((part) => part.partId === "test-x")?.isCorrect).toBe(
      false,
    );
  });

  it("accepts a coherent test point within the domain and distinguishes strict inequalities", () => {
    const data = { "test-x": -3, "test-y": 0, "test-value": 0, "test-satisfies": "true" };
    const inclusive = grade(4, "guided", { ...responses(4, "guided"), ...data });
    expect(inclusive.score).toBe(inclusive.maxScore);
    const strict = grade(4, "independent", {
      ...responses(4, "independent"),
      "test-x": -7,
      "test-y": -5,
      "test-value": -5,
      "test-satisfies": "true",
    });
    expect(strict.maxScore).toBe(9);
    expect(strict.score).toBe(8);
    expect(
      strict.submissionData.parts.find(({ partId }) => partId === "test-satisfies")?.isCorrect,
    ).toBe(false);
    const outOfDomain = grade(4, "independent", {
      ...responses(4, "independent"),
      "test-x": -8,
    });
    expect(
      outOfDomain.submissionData.parts.find(({ partId }) => partId === "test-x")?.isCorrect,
    ).toBe(false);
  });

  it("requires the actual transformed radical and its plot points", () => {
    const result = grade(5, "guided", {
      ...responses(5, "guided"),
      curve: "cbrt(x-2)+3",
      plot: [
        { x: 1, y: 2 },
        { x: 2, y: 3 },
        { x: 3, y: 4 },
      ],
    });
    expect(result.maxScore).toBe(9);
    expect(result.score).toBe(7);
  });
});
