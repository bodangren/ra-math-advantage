import type { ProblemFamilyInput } from "@math-platform/practice-core";

// These links identify practice that supports each standard. Mastery requires separate evidence.
// F-TF.C.8 and F-TF.C.9 require proofs. F-TF.B.7 requires a model, technology, and interpretation.
export const UNIT13_PROBLEM_FAMILIES: ProblemFamilyInput[] = [
  // Fundamental Trig Identities
  {
    variantKey: "step-by-step-solver:fundamental-trig-identities",
    componentKey: "step-by-step-solver",
    displayName: "Fundamental Trig Identities",
    description: "Simplify expressions using reciprocal, quotient, and Pythagorean identities",
    objectiveIds: ["F-TF.C.8"],
    difficulty: "standard",
    metadata: { unit: 13, topic: "fundamental-identities" },
  },
  // Pythagorean Identities
  {
    variantKey: "step-by-step-solver:pythagorean-identities",
    componentKey: "step-by-step-solver",
    displayName: "Pythagorean Identities",
    description: "Use Pythagorean identities to simplify expressions and verify trig identities",
    objectiveIds: ["F-TF.C.8"],
    difficulty: "standard",
    metadata: { unit: 13, topic: "pythagorean-identities" },
  },
  // Sum and Difference Identities
  {
    variantKey: "step-by-step-solver:sum-difference-identities",
    componentKey: "step-by-step-solver",
    displayName: "Sum and Difference Identities",
    description: "Use sum and difference formulas to find exact values of trigonometric functions",
    objectiveIds: ["F-TF.C.9"],
    difficulty: "challenging",
    metadata: { unit: 13, topic: "sum-difference" },
  },
  // Lesson 13.4 derives double-angle identities from addition formulas.
  {
    variantKey: "step-by-step-solver:double-half-angle-identities",
    componentKey: "step-by-step-solver",
    displayName: "Double and Half-Angle Identities",
    description:
      "Apply double-angle and half-angle identities to evaluate and simplify expressions",
    objectiveIds: ["F-TF.C.9"],
    difficulty: "challenging",
    metadata: { unit: 13, topic: "double-half-angle" },
  },
  // Solving Trig Equations
  {
    variantKey: "step-by-step-solver:solving-trig-equations",
    componentKey: "step-by-step-solver",
    displayName: "Solving Trigonometric Equations",
    description: "Solve trigonometric equations using identities and inverse trig functions",
    objectiveIds: ["F-TF.B.7"],
    difficulty: "challenging",
    metadata: { unit: 13, topic: "solving-trig" },
  },
];
