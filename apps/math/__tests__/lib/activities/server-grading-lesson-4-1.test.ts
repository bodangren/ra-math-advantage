import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lessonReview } from "@/convex/lib/lesson_review";
import { lesson41Examples } from "@/curriculum/im3/lesson-4-1-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson41Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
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
  const activityId = `lesson-4-1-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.4.1.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers: {
        ...(lesson41Examples[number - 1][mode].graph?.expectedPoints
          ? { plot: lesson41Examples[number - 1][mode].graph?.expectedPoints }
          : {}),
        ...answers,
      },
    }),
  );
}

describe("Lesson 4.1 server grading", () => {
  it.each(["guided", "independent"] as const)("grades each required %s response", (mode) => {
    for (const example of lesson41Examples) {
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

  it("preserves original quotient restrictions and recognizes empty compositions", () => {
    const quotient = responses(2, "guided");
    const wrongDomain = grade(2, "guided", { ...quotient, "guided-excluded-input": 1 });
    expect(
      wrongDomain.submissionData.parts.find(({ partId }) => partId === "guided-excluded-input")
        ?.isCorrect,
    ).toBe(false);
    const empty = grade(4, "independent", {
      ...responses(4, "independent"),
      "independent-pairs-fg-pairs": "{}",
      "independent-pairs-fg-domain": "empty set",
    });
    expect(empty.score).toBe(empty.maxScore);
  });

  it.each([
    ["independent-fg-minimum", "x=7/8", "IM2 Lesson 12.2"],
    ["independent-gf-minimum", "6.500000001", "IM2 Lesson 12.2"],
    ["independent-fg-vertex-x", "-0.687500001", "IM2 Lesson 12.1"],
    ["independent-gf-vertex-x", "y=1/4", "IM2 Lesson 12.1"],
    ["independent-range-fg", "(0.875,∞)", "IM2 Lesson 12.1"],
    ["independent-range-gf", "x ≥ 6.5", "IM2 Lesson 12.1"],
  ])("checks the missed part %s for %s before a corrected composition", (partId, wrong, source) => {
    const stable = "math.im3.lesson.4.1.example-5.independent";
    const answers = {
      ...responses(5, "independent"),
      "independent-fg-vertex-x": "x = −11/16",
      "independent-fg-minimum": "y = 0.875",
      "independent-domain-fg": "(−∞, +∞)",
      "independent-range-fg": "[0.875, +∞)",
      "independent-gf-vertex-x": "x = 0.25",
      "independent-gf-minimum": "y = 13/2",
      "independent-domain-gf": "all reals",
      "independent-range-gf": "{y | 6.5 ≤ y}",
    };
    const first = grade(5, "independent", { ...answers, [partId]: wrong });
    expect(first.score).toBe(9);
    const check = lessonReview(stable, first.submissionData, first.score, first.maxScore);
    expect(check?.writtenReview).toMatchObject({ partId, check: { source } });
    expect(check?.writtenReview?.otherChecks).toBeUndefined();
    const fixed = grade(5, "independent", answers);
    expect(fixed.score).toBe(10);
    expect(lessonReview(stable, fixed.submissionData, fixed.score, fixed.maxScore)).toBeUndefined();
  });

  it("accepts full interval notation on both cubic compositions", () => {
    const result = grade(5, "guided", {
      ...responses(5, "guided"),
      "guided-range-gf": "(-infinity, infinity)",
      "guided-domain-fg": "(-inf, +inf)",
    });
    expect(result.score).toBe(result.maxScore);
  });
});
