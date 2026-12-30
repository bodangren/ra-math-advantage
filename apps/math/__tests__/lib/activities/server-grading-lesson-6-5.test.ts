import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson65Examples } from "@/curriculum/im3/lesson-6-5-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson65Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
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
  const activityId = `lesson-6-5-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.6.5.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers: {
        ...(lesson65Examples[number - 1][mode].graph?.expectedPoints
          ? { plot: lesson65Examples[number - 1][mode].graph?.expectedPoints }
          : {}),
        ...answers,
      },
    }),
  );
}

describe("Lesson 6.5 server grading", () => {
  it.each([
    ["guided", "guided-4a", 0.05],
    ["guided", "guided-4b", 0.95],
    ["independent", "independent-5", 0.22],
  ] as const)(
    "uses separate rounded values for the age and bounds in %s %s",
    (mode, id, fraction) => {
      const { prompt } = publicLesson11Practice(lesson65Examples[2][mode]);
      expect(prompt).toContain("Use $k=0.00012$ per year to calculate the age");
      expect(prompt).toContain("Use a half-life of 5,730 years to find the lower and upper bounds");
      const age = Math.round(-Math.log(fraction) / 0.00012);
      const lower = Math.floor(-Math.log2(fraction)) * 5730;
      const result = grade(3, mode, {
        ...responses(3, mode),
        [id + "-time"]: age,
        [id + "-lower"]: lower,
        [id + "-upper"]: lower + 5730,
        [id + "-check"]: (100 * Math.exp(-0.00012 * age)).toFixed(1),
      });
      expect(result.score).toBe(result.maxScore);
    },
  );

  it.each(["guided", "independent"] as const)("grades each complete %s activity", (mode) => {
    for (const example of lesson65Examples) {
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

  it("keeps the exact continuous rate through the model, target and strict comparison", () => {
    const k = Math.log(675 / 80) / 30;
    const result = grade(1, "independent", {
      ...responses(1, "independent"),
      "independent-7a-k": k.toFixed(9),
      "independent-7a-model": "A(t)=80e^(ln(675/80)*t/30)",
      "independent-7b-equation": "6000=80e^((ln(675/80)/30)t)",
      "independent-7b-time": (Math.log(6000 / 80) / k).toFixed(4),
      "independent-7c-inequality": "80e^(ln(675/80)*t/30)<35e^(0.0978t)",
      "independent-7c-threshold-equation": "t>ln(80/35)/(0.0978-ln(675/80)/30)",
      "independent-7c-threshold": (Math.log(80 / 35) / (0.0978 - k)).toFixed(4),
    });
    expect(result.score).toBe(result.maxScore);
  });

  it("accepts either order for a strict comparison when the sign also changes", () => {
    const guided = grade(1, "guided", {
      ...responses(1, "guided"),
      "guided-2c-compare": "2500(1.04)^t < 2200e^(0.047t)",
      "guided-2c-log-steps": "t(ln(1.04)-0.047)<ln(2200/2500)",
      "guided-2c-rate-check": "ln(1.04)-0.047<0",
      "guided-comparison-direction": "16.4325<t",
    });
    expect(guided.score).toBe(guided.maxScore);
    const independent = grade(1, "independent", {
      ...responses(1, "independent"),
      "independent-7c-inequality": "35e^(0.0978t)>80e^((ln(675/80)/30)t)",
      "independent-7c-threshold-equation": "ln(80/35)/(0.0978-ln(675/80)/30)<t",
    });
    expect(independent.score).toBe(independent.maxScore);
  });

  it("accepts exact half-life equations and substitutions in both modes", () => {
    const guided = grade(2, "guided", {
      ...responses(2, "guided"),
      "guided-3-k": (Math.log(2) / 32).toFixed(10),
      "guided-3-model": "y=5e^(-ln(2)*t/32)",
      "guided-3-amount-equation": "y=5e^(-ln(2)*100/32)",
      "guided-3-amount": (5 * 0.5 ** (100 / 32)).toFixed(4),
    });
    expect(guided.score).toBe(guided.maxScore);
    const independent = grade(2, "independent", {
      ...responses(2, "independent"),
      "independent-6a-half-life-equation": "1/2=e^(-48.8k)",
      "independent-6a-k": (Math.log(2) / 48.8).toFixed(11),
      "independent-6a-model": "y=50e^(-ln(2)*t/48.8)",
      "independent-6c-substitution": "y=50e^(-ln(2)*0.8/48.8)",
      "independent-6c-amount": (50 * 0.5 ** (0.8 / 48.8)).toFixed(4),
    });
    expect(independent.score).toBe(independent.maxScore);
  });

  it("requires rounded rates in the decimal fields even when the model uses the exact rate", () => {
    for (const [number, mode, part, rate] of [
      [1, "independent", "independent-7a-k", Math.log(675 / 80) / 30],
      [2, "guided", "guided-3-k", Math.log(2) / 32],
      [2, "independent", "independent-6a-k", Math.log(2) / 48.8],
    ] as const) {
      const result = grade(number, mode, { ...responses(number, mode), [part]: String(rate) });
      expect(result.score).toBe(result.maxScore! - 1);
    }
  });

  it("states the precision for each half-life rate and checks the last digit", () => {
    for (const [mode, part, places, wrong] of [
      ["guided", "guided-3-k", 10, "0.0216608495"],
      ["independent", "independent-6a-k", 11, "0.01420383568"],
    ] as const) {
      expect(lesson65Examples[1][mode].fields.find((f) => f.id === part)?.label).toContain(
        places + " decimal places",
      );
      const result = grade(2, mode, { ...responses(2, mode), [part]: wrong });
      expect(result.score).toBe(lesson65Examples[1][mode].fields.length - 1);
    }
  });

  it("distinguishes strict growth comparison, rate units, and loss from retention", () => {
    for (const [number, mode, part, answer] of [
      [1, "guided", "guided-comparison-direction", "t<16.4325"],
      [1, "guided", "guided-2c-compare", "2500(1.04)^t <= 2200e^(0.047t)"],
      [1, "guided", "guided-2c-rate-check", "ln(1.04)-0.047>0"],
      [1, "independent", "independent-7a-k", "0.071089536"],
      [1, "independent", "independent-7c-inequality", "80e^(ln(675/80)*t/30)>35e^(0.0978t)"],
      [
        1,
        "independent",
        "independent-7c-threshold-equation",
        "t>=ln(80/35)/(0.0978-ln(675/80)/30)",
      ],
      [2, "independent", "independent-6c-time", "t=8"],
      [3, "guided", "guided-4a-remaining", "0.95"],
    ] as const) {
      const result = grade(number, mode, { ...responses(number, mode), [part]: answer });
      expect(result.submissionData.parts.find(({ partId }) => partId === part)?.isCorrect).toBe(
        false,
      );
    }
  });
});
