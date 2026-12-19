import { problemFamilySchema } from "@math-platform/practice-core";
import { describe, expect, it } from "vitest";
import { IM2_PROBLEM_FAMILIES } from "../problem-families/im2";

describe("IM2 Unit 4 triangle standards", () => {
  it.each([
    ["law-of-sines", ["G-SRT.D.11"]],
    ["law-of-cosines", ["G-SRT.D.11"]],
    ["pythagorean-theorem", ["G-SRT.C.8"]],
    ["special-right-triangles", ["G-SRT.C.6", "G-SRT.C.8"]],
    ["trig-ratios-sin-cos-tan", ["G-SRT.C.6", "G-SRT.C.8"]],
    ["solving-right-triangles", ["G-SRT.C.8"]],
  ] as const)("maps the %s solver to its own objectives", (topic, objectives) => {
    const matches = IM2_PROBLEM_FAMILIES.filter(
      (family) => family.variantKey === `step-by-step-solver:${topic}`,
    );
    expect(matches).toHaveLength(1);
    const family = problemFamilySchema.parse(matches[0]);
    expect(family.componentKey).toBe("step-by-step-solver");
    expect(family.objectiveIds).toEqual(objectives);
  });
});
