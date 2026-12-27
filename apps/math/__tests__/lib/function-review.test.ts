import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { describe, expect, it } from "vitest";
import { lesson34Examples } from "@/curriculum/im3/lesson-3-4-revised";
import { lesson42Examples } from "@/curriculum/im3/lesson-4-2-revised";
import { lesson43Examples } from "@/curriculum/im3/lesson-4-3-revised";
import { functionChecks, functionSteps } from "@/lib/activities/function-review";
import { LESSON11_COMPONENT, lesson11NumericInput } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

const examples = {
  "3.4-1": lesson34Examples[0],
  "3.4-2": lesson34Examples[1],
  "4.2-4": lesson42Examples[3],
  "4.2-5": lesson42Examples[4],
  "4.2-6": lesson42Examples[5],
  "4.3-5": lesson43Examples[4],
  "4.3-6": lesson43Examples[5],
} as const;

describe("Function review", () => {
  it("covers every scored part in the seven Independent examples", () => {
    expect(Object.keys(functionSteps).sort()).toEqual(Object.keys(examples));
    const used = new Set<string>();
    const returns = new Set<string>();
    for (const id of Object.keys(examples) as (keyof typeof examples)[]) {
      const { number, independent } = examples[id];
      const activityId = `math.im3.lesson.${id.split("-")[0]}.example-${number}.independent`;
      const { submissionData, score, maxScore } = gradeServerOwnedSubmission(
        {
          id: activityId,
          stableActivityId: activityId,
          componentKey: LESSON11_COMPONENT,
          props: {},
        },
        buildPracticeSubmissionEnvelope({
          activityId,
          mode: "independent_practice",
          answers: Object.fromEntries(independent.fields.map(({ id }) => [id, "99999"])),
        }),
      );
      expect(score).toBe(0);
      expect(maxScore).toBe(independent.fields.length);
      const steps: Record<string, keyof typeof functionChecks> = functionSteps[id];
      expect(Object.keys(steps).sort()).toEqual(
        submissionData.parts.map(({ partId }) => partId).sort(),
      );
      const retries = new Set<string>();
      for (const name of Object.values(steps)) {
        used.add(name);
        const { prompt } = functionChecks[name].retry;
        retries.add(prompt);
        returns.add(prompt);
        expect(prompt).not.toBe(independent.prompt);
      }
      expect(retries.size).toBe(1);
    }
    expect(returns.size).toBe(7);
    expect([...used].sort()).toEqual(Object.keys(functionChecks).sort());
  });

  it("keeps input, multiplication, addition and direct evaluation separate", () => {
    const steps = functionSteps["3.4-1"];
    expect(steps["at-negative-five-synthetic-value"]).toBe("fnInput");
    expect(steps["at-negative-five-product-1"]).toBe("fnMultiply");
    expect(steps["at-negative-five-bottom-2"]).toBe("fnAdd");
    expect(steps["direct-negative-cubic"]).toBe("fnDirect");
    expect(Object.keys(steps).indexOf("at-negative-five-bottom-2")).toBeLessThan(
      Object.keys(steps).indexOf("at-negative-five-product-2"),
    );
    expect(functionSteps["3.4-2"]["ad-2022-synthetic-value"]).toBe("fnYear");
    expect(functionSteps["3.4-2"]["ad-extrapolation"]).toBe("fnPrediction");
  });

  it("separates direction, composition and domain from the inverse conclusion", () => {
    const code = functionSteps["4.2-4"];
    expect(code["decode-47-second"]).toBe("fnDecode");
    expect(code["encode-14-second"]).toBe("fnEncode");
    expect(functionSteps["4.2-5"]["domain-g"]).toBe("fnLinearDomain");
    const area = functionSteps["4.2-6"];
    expect(area["area-after-height"]).toBe("fnAreaComposition");
    expect(area["area-domain"]).toBe("fnAreaDomain");
    expect(area["inverse-conclusion"]).toBe("fnAreaConclusion");
  });

  it("checks the two inner values before simplifying both compositions", () => {
    const steps = functionSteps["4.2-5"];
    expect(steps["h-after-g"]).toBe("fnComposition");
    expect(steps["g-after-h"]).toBe("fnComposition");
    expect(steps["inverse-conclusion"]).toBe("fnConclusion");
    const f = (x: number) => 2 * x - 3;
    const g = (x: number) => x / 2 + 4;
    expect(functionChecks.fnComposition.earlierLesson).toBe("IM3 Lesson 4.1");
    expect(functionChecks.fnComposition.teacher).toContain("IM2 Lesson 12.9");
    expect(functionChecks.fnComposition.teacher).toContain("symbolic");
    expect(functionChecks.fnComposition.fields.map(([, value]) => value)).toEqual([
      g(4),
      f(g(4)),
      f(4),
      g(f(4)),
      f(g(0)),
      g(f(0)),
    ]);
  });

  it("separates conversion, root evaluation, power laws and real domains", () => {
    const power = functionSteps["4.3-5"];
    expect(power["radical-form"]).toBe("fnConvert");
    expect(power["positive-power"]).toBe("fnRoot");
    const variable = functionSteps["4.3-6"];
    expect(variable["a-simplified-expression"]).toBe("fnProduct");
    expect(variable["a-real-domain"]).toBe("fnEvenDomain");
    expect(variable["b-real-domain"]).toBe("fnNegativeDomain");
  });

  it("offers one unambiguous answer per field and unique labels in each question", () => {
    for (const [name, check] of Object.entries(functionChecks)) {
      expect(name).toMatch(/^fn[A-Z][a-zA-Z]+$/);
      expect(check.teacher.trim()).not.toBe("");
      expect(check.retry.feedback.trim()).not.toBe("");
      for (const task of [check, check.retry]) {
        expect(task.fields.length).toBeGreaterThan(0);
        expect(new Set(task.fields.map(([label]) => label)).size).toBe(task.fields.length);
        for (const [, answer, choices] of task.fields) {
          if (typeof answer === "number") {
            expect(lesson11NumericInput(String(answer))).toBe(answer);
          } else {
            expect(choices).toContain(answer);
            expect(new Set(choices).size).toBe(choices.length);
            expect(choices.length).toBeGreaterThan(1);
          }
        }
      }
    }
  });

  it("asks for a product from each synthetic calculation before the next sum", () => {
    const polynomial = functionChecks.fnMultiply.retry.fields;
    expect(polynomial).toContainEqual(["Second product at −2", -4 * -2]);
    expect(polynomial).toContainEqual(["Second product at 3", 6 * 3]);
    const model = functionChecks.fnModelMultiply.retry.fields;
    expect(model).toContainEqual(["Second product for 2020", 0.4 * 2]);
    expect(model).toContainEqual(["Second product for 2023", 0.7 * 5]);
  });

  it("keeps the code k and the letter number n distinct through the inverse", () => {
    const { prompt, fields } = functionChecks.fnSwap.retry;
    expect(prompt).toContain("c⁻¹(k) = mk + b");
    const key = Object.fromEntries(fields);
    expect(key["Equation to solve for n"]).toBe("k = 3n + 2");
    for (const [index, code] of [11, 5, 62].entries()) {
      const number = Number(key["Coefficient m"]) * code + Number(key["Constant b"]);
      expect(number).toBeCloseTo("CAT".charCodeAt(index) - 64);
    }
  });

  it("checks the proposed composition at its height boundary and rejects zero volume", () => {
    const { fields } = functionChecks.fnAreaComposition.retry;
    const key = Object.fromEntries(fields);
    expect(key["Domain of V(H(v))"]).toBe("v ≥ B/3");
    expect(key["H(0)"]).toBe("−B");
    expect(key["Is V(H(0)) defined?"]).toBe("No");
    expect(key["Is H the inverse?"]).toBe("No");
    expect(key["Correct height formula"]).toBe("3v/B");
    expect(key["Domain of the correct inverse"]).toBe("v ≥ 0");
  });

  it("checks the two signed synthetic rows and both model estimates by direct evaluation", () => {
    const polynomial = functionChecks.fnInput.retry.fields;
    for (const x of [-2, 3]) {
      expect(polynomial).toContainEqual([`p(${x === -2 ? "−2" : "3"})`, 2 * x ** 3 - 3 * x + 1]);
    }
    const model = functionChecks.fnYear.retry.fields;
    for (const year of [2020, 2023]) {
      const t = year - 2018;
      expect(model).toContainEqual([
        `${year} sales in thousands of dollars`,
        (t ** 3 + 2 * t ** 2 + 10 * t + 40) / 10,
      ]);
    }
  });
});
