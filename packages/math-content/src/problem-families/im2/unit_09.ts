import type { ProblemFamilyInput } from "@math-platform/practice-core";

export const UNIT9_PROBLEM_FAMILIES: ProblemFamilyInput[] = [
  // Solving Linear Equations
  {
    variantKey: "step-by-step-solver:solving-linear-equations",
    componentKey: "step-by-step-solver",
    displayName: "Solving Linear Equations",
    description:
      "Solve one-variable linear equations including multi-step and variables on both sides",
    objectiveIds: ["A-REI.B.3"],
    difficulty: "standard",
    metadata: { unit: 9, topic: "linear-equations" },
  },
  // Graphing Linear Equations
  {
    variantKey: "graphing-explorer:graphing-linear-equations",
    componentKey: "graphing-explorer",
    displayName: "Graphing Linear Equations",
    description: "Graph linear equations in slope-intercept and standard form",
    objectiveIds: ["A-REI.D.10"],
    difficulty: "standard",
    metadata: { unit: 9, topic: "graphing-lines" },
  },
  // Linear Inequalities
  {
    variantKey: "graphing-explorer:linear-inequalities",
    componentKey: "graphing-explorer",
    displayName: "Linear Inequalities",
    description: "Graph linear inequalities on the coordinate plane and identify solution regions",
    objectiveIds: ["A-REI.D.12"],
    difficulty: "standard",
    metadata: { unit: 9, topic: "linear-inequalities" },
  },
  // Systems of Equations
  {
    variantKey: "step-by-step-solver:systems-of-equations",
    componentKey: "step-by-step-solver",
    displayName: "Systems of Equations",
    description: "Solve systems of linear equations using substitution and elimination methods",
    objectiveIds: ["A-REI.C.6"],
    difficulty: "standard",
    metadata: { unit: 9, topic: "systems" },
  },
  // Systems of Inequalities
  {
    variantKey: "graphing-explorer:systems-of-inequalities",
    componentKey: "graphing-explorer",
    displayName: "Systems of Inequalities",
    description: "Graph systems of linear inequalities and identify the feasible region",
    objectiveIds: ["A-REI.D.12"],
    difficulty: "challenging",
    metadata: { unit: 9, topic: "systems-inequalities" },
  },
];
