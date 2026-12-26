"use client";

import { useCallback, useRef, useState } from "react";
import { StepByStepper } from "@math-platform/activity-components/algebraic";
import type { AlgebraicStep, StepAttempt } from "@math-platform/activity-components/algebraic";
import type { ProblemType } from "@/lib/activities/schemas/step-by-step-solver.schema";
import { buildAlgebraicSubmission } from "@/lib/activities/schemas/step-by-step-solver.schema";
import { generateDistractors, type DistractorType } from "@/lib/activities/algebraic/distractors";

export interface ActivityComponentProps {
  activityId: string;
  mode: "teaching" | "guided" | "practice";
  onSubmit?: (payload: unknown) => void | Promise<void>;
  onComplete?: () => void;
}

export interface StepByStepSolverActivityProps extends ActivityComponentProps {
  steps?: AlgebraicStep[];
  problemType?: ProblemType;
  equation?: string;
}

const defaultSteps: AlgebraicStep[] = [
  {
    expression: "x^2 + 5x + 6 = 0",
    explanation: "Start with the quadratic equation in standard form.",
    distractors: ["x^2 + 5x - 6 = 0", "x^2 - 5x + 6 = 0"],
  },
  {
    expression: "(x + 2)(x + 3) = 0",
    explanation: "Factor the trinomial into two binomials.",
    distractors: ["(x - 2)(x - 3) = 0", "(x + 1)(x + 6) = 0"],
  },
  {
    expression: "x + 2 = 0 or x + 3 = 0",
    explanation: "Apply the Zero Product Property.",
    distractors: ["x - 2 = 0 or x - 3 = 0", "x + 1 = 0 or x + 6 = 0"],
  },
  {
    expression: "x = -2 or x = -3",
    explanation: "Solve each linear equation.",
    distractors: ["x = 2 or x = 3", "x = -1 or x = -6"],
  },
];

/**
 * Renders a step-by-step algebraic solver activity with teaching, guided, and practice modes.
 *
 * @param {StepByStepSolverActivityProps} props - Activity configuration with steps, problem type, and callbacks.
 * @returns {JSX.Element} An interactive algebraic solver activity.
 */
export function StepByStepSolverActivity({
  activityId,
  mode,
  steps = defaultSteps,
  problemType = "factoring",
  equation = mode === "guided" && steps === defaultSteps ? "x^2 + 5x = -6" : undefined,
  onSubmit,
  onComplete,
}: StepByStepSolverActivityProps) {
  const interactionHistoryRef = useRef<Array<{ type: string; timestamp: number; data?: unknown }>>(
    [],
  );

  const [saveError, setSaveError] = useState(false);
  const lastAttempts = useRef<StepAttempt[]>([]);
  const handlePracticeComplete = useCallback(
    async (attempts: StepAttempt[]) => {
      lastAttempts.current = attempts;
      setSaveError(false);
      const stepsAttemptData = attempts.map((attempt) => ({
        stepIndex: attempt.stepIndex,
        userAnswer: attempt.userAnswer,
        isCorrect: attempt.isCorrect,
      }));

      const submission = buildAlgebraicSubmission({
        activityId,
        mode,
        steps: stepsAttemptData,
        hintsUsed: 0,
        interactionHistory: interactionHistoryRef.current,
        problemType,
        equation: equation ?? defaultSteps[0].expression,
      });

      try {
        await onSubmit?.(submission);
        onComplete?.();
      } catch {
        setSaveError(true);
      }
    },
    [activityId, mode, problemType, equation, onSubmit, onComplete],
  );

  const handleGenerateDistractors = useCallback(
    (expression: string, problemType: string) =>
      generateDistractors(expression, problemType as DistractorType),
    [],
  );

  if (saveError)
    return (
      <div role="alert">
        The answer was not saved.{" "}
        <button type="button" onClick={() => void handlePracticeComplete(lastAttempts.current)}>
          Retry save
        </button>
      </div>
    );

  return (
    <div data-testid="step-by-step-solver">
      <StepByStepper
        key={activityId}
        mode={mode}
        steps={steps}
        equation={equation}
        problemType={problemType}
        generateDistractors={handleGenerateDistractors}
        onPracticeComplete={mode !== "teaching" ? handlePracticeComplete : undefined}
      />
    </div>
  );
}
