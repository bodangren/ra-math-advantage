import { lazy } from "react";
import {
  registerActivity,
  getActivityComponent,
  getRegisteredActivityKeys,
  clearActivityRegistry,
} from "@math-platform/activity-components/registry";

// Re-export registry functions so existing local consumers keep working.
// All registrations go into the shared package registry.
export { registerActivity, getActivityComponent, getRegisteredActivityKeys, clearActivityRegistry };

// Lazy-loaded activity implementations to keep the client entry chunk small.
// Each activity is split into its own chunk and only fetched when used.
const FillInTheBlankActivity = lazy(() =>
  import("@/components/activities/blanks/FillInTheBlankActivity").then((m) => ({
    default: m.FillInTheBlankActivity,
  })),
);
const GraphingExplorerActivity = lazy(() =>
  import("@/components/activities/graphing/GraphingExplorerActivity").then((m) => ({
    default: m.GraphingExplorerActivity,
  })),
);
const StepByStepSolverActivity = lazy(() =>
  import("@/components/activities/algebraic/StepByStepSolverActivity").then((m) => ({
    default: m.StepByStepSolverActivity,
  })),
);
const ComprehensionQuizActivity = lazy(() =>
  import("@/components/activities/quiz/ComprehensionQuizActivity").then((m) => ({
    default: m.ComprehensionQuizActivity,
  })),
);
const RateOfChangeCalculatorActivity = lazy(() =>
  import("@/components/activities/roc/RateOfChangeCalculatorActivity").then((m) => ({
    default: m.RateOfChangeCalculatorActivity,
  })),
);
const QuadraticFormulaActivity = lazy(() =>
  import("@math-platform/activity-components/algebraic").then((m) => ({
    default: m.QuadraticFormulaActivity,
  })),
);
const DiscriminantAnalyzerActivity = lazy(() =>
  import("@/components/activities/discriminant/DiscriminantAnalyzerActivity").then((m) => ({
    default: m.DiscriminantAnalyzerActivity,
  })),
);
const Lesson11PracticeActivity = lazy(() =>
  import("@/components/activities/lesson-1-1/Lesson11PracticeActivity").then((m) => ({
    default: m.Lesson11PracticeActivity,
  })),
);

// Register all activity types
registerActivity("fill-in-the-blank", FillInTheBlankActivity);
registerActivity("graphing-explorer", GraphingExplorerActivity);
registerActivity("step-by-step-solver", StepByStepSolverActivity);
registerActivity("comprehension-quiz", ComprehensionQuizActivity);
registerActivity("rate-of-change-calculator", RateOfChangeCalculatorActivity);
registerActivity("discriminant-analyzer", DiscriminantAnalyzerActivity);
registerActivity("quadratic-formula", QuadraticFormulaActivity);
registerActivity("lesson-1-1-practice", Lesson11PracticeActivity);
