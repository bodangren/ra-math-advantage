import { problemFamilySchema } from "@math-platform/practice-core";
import { describe, expect, it } from "vitest";
import { IM2_PROBLEM_FAMILIES } from "../problem-families/im2";

describe("IM2 Unit 13 trigonometric identity and equation standards", () => {
  it.each([
    ["fundamental-trig-identities", "F-TF.C.8"],
    ["pythagorean-identities", "F-TF.C.8"],
    ["sum-difference-identities", "F-TF.C.9"],
    ["double-half-angle-identities", "F-TF.C.9"],
    ["solving-trig-equations", "F-TF.B.7"],
  ])("links %s only to the function standard it supports", (topic, standard) => {
    const matches = IM2_PROBLEM_FAMILIES.filter(
      (family) => family.variantKey === `step-by-step-solver:${topic}`,
    );
    expect(matches).toHaveLength(1);
    const family = problemFamilySchema.parse(matches[0]);
    expect(family.metadata.unit).toBe(13);
    expect(family.objectiveIds).toEqual([standard]);
  });
});
