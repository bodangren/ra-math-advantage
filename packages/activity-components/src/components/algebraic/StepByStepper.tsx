"use client";

import React, { useState, useMemo } from "react";
import InlineMath from "@matejmazur/react-katex";
import "katex/dist/katex.min.css";
import { normalizeSolverAnswer } from "../../schemas/step-by-step-solver.schema";
import { MathInputField } from "../algebraic/MathInputField";

export type StepMode = "teaching" | "guided" | "practice";

export interface AlgebraicStep {
  expression: string;
  explanation: string;
  hint?: string;
  isKeyStep?: boolean;
  distractors?: string[];
}

export interface StepAttempt {
  stepIndex: number;
  userAnswer: string | null;
  isCorrect: boolean;
}

export interface StepByStepperProps {
  mode: StepMode;
  steps: AlgebraicStep[];
  equation?: string;
  scaffoldLevel?: number;
  problemType?: string;
  generateDistractors?: (expression: string, problemType: string) => string[];
  onPracticeComplete?: (attempts: StepAttempt[]) => void;
}

export function WorkedSteps({ steps }: { steps: React.ReactNode[] }) {
  const [visibleCount, setVisibleCount] = useState(1);
  const current = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (visibleCount > 1) current.current?.focus();
  }, [visibleCount]);

  return (
    <div className="space-y-4">
      {steps.map((step, index) => (
        <div
          key={index}
          role="group"
          aria-label={"Step " + (index + 1) + " of " + steps.length}
          tabIndex={-1}
          ref={index === visibleCount - 1 ? current : undefined}
          style={index >= visibleCount ? { display: "none" } : undefined}
          className="min-w-0 space-y-3 print:block!"
        >
          {step}
        </div>
      ))}
      {visibleCount < steps.length && (
        <button
          type="button"
          className="min-h-11 rounded-md border border-current px-4 py-2 font-medium print:hidden"
          onClick={() => setVisibleCount((count) => count + 1)}
        >
          Show next step
        </button>
      )}
    </div>
  );
}

const ROOTS: Record<string, string> = {
  sqrt: "",
  "√": "",
  cuberoot: "3",
  fourthroot: "4",
  fifthroot: "5",
};

/** Give the index after the bracket that closes the one at `open`, or -1. */
function closing(text: string, open: number) {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === "(") depth++;
    else if (text[i] === ")" && --depth === 0) return i + 1;
  }
  return -1;
}

/** Change plain notation such as "sqrt(x)", "x^(2/3)" and "log_2 8" to TeX. */
export function plainTex(text: string): string {
  const root = /(√|sqrt|cuberoot|fourthroot|fifthroot)(?:\[(\d+)\])?\(|([\^_])\(/.exec(text);
  if (root) {
    const open = root.index + root[0].length - 1;
    const end = closing(text, open);
    if (end > 0) {
      const body = plainTex(text.slice(open + 1, end - 1));
      const index = root[2] ?? ROOTS[root[1] ?? ""];
      const tex = root[3]
        ? root[3] + "{" + body + "}"
        : "\\sqrt" + (index ? "[" + index + "]" : "") + "{" + body + "}";
      return plainTex(text.slice(0, root.index)) + tex + plainTex(text.slice(end));
    }
  }
  return text
    .replace(/([\^_])([-−]\d+|\d+\.\d+|\d{2,})/g, "$1{$2}")
    .replace(
      /(?<![a-z])(log|ln|sin|cos|tan|csc|sec|cot)(\d+)?(?![a-z])/gi,
      (_, name, base) => "\\" + name.toLowerCase() + (base ? "_{" + base + "}" : "") + " ",
    )
    .replace(/(?<![a-z])(pi|theta)(?![a-z])/g, "\\$1 ")
    .replace(/√(\d+|[a-z])/g, "\\sqrt{$1}")
    .replace(/\+\/-/g, "\\pm ")
    .replace(/<=/g, "\\le ")
    .replace(/>=/g, "\\ge ")
    .replace(/!=/g, "\\ne ")
    .replace(/\*/g, "\\cdot ")
    .replace(/[%$]/g, "\\$&");
}

// Words stay text. A run of variables such as "xy", "16by" or "kpf" is not a word.
const WORDS =
  /((?<![a-z\d\\_^])(?!(?:sqrt|cuberoot|fourthroot|fifthroot|log|ln|sin|cos|tan|csc|sec|cot|pi|theta)(?![a-z]))(?:LCD|LHS|RHS|(?=[a-z]{3})[a-z]*[aeiou][a-z]*|or|at|is|to|as|of|in|on|no|if|up|ft|cm|au|gs|by|so|nth)(?![a-z\d^(_]|\s*\^)[.:,;]?)/i;

/** Show the math of a step as math and its words as text. */
function StepExpression({ expression }: { expression: string }) {
  if (expression.includes("\\")) {
    // Some expressions combine TeX with labels such as "domain of" or "growth".
    const math = expression
      .replace(/([:=] )\{([^{}]+)\}/g, "$1\\{$2\\}")
      .replace(/\\[a-z]+(?:\{[^{}]*\})?|\b[a-z]{2,}\b(?: +[a-z]{2,}\b)*/gi, (word) =>
        word.startsWith("\\") ? word : "\\text{ " + word + " }",
      );
    return <InlineMath math={math} renderError={() => <span>{expression}</span>} />;
  }
  return (
    <span>
      {expression.split(WORDS).map((part, index) => {
        const text = part.trim();
        if (!text) return part;
        if (index % 2 || !/[a-z\d]/i.test(text)) return <span key={index}>{part}</span>;
        const math = plainTex(text.replace(/(?<!\^)\{([^{}]*)\}/g, "\\{$1\\}"));
        return (
          <React.Fragment key={index}>
            {part.startsWith(" ") && " "}
            <InlineMath math={math} renderError={() => <span>{text}</span>} />
            {part.endsWith(" ") && " "}
          </React.Fragment>
        );
      })}
    </span>
  );
}

/**
 * Render a step-by-step algebraic problem solver.
 * @param {StepByStepperProps} props - The stepper configuration including mode, steps, and scaffold level
 * @returns {React.JSX.Element | undefined} The stepper component JSX
 */
export function StepByStepper({
  mode,
  steps,
  equation,
  scaffoldLevel = 0,
  problemType,
  generateDistractors,
  onPracticeComplete,
}: StepByStepperProps) {
  if (steps.length === 0) {
    return <div className="my-6" />;
  }

  if (mode === "teaching") {
    return (
      <div className="my-6">
        <WorkedSteps
          steps={steps.map((step, index) => (
            <div key={index} className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold text-sm">
                {index + 1}
              </div>
              <div className="prose prose-sm min-w-0 flex-1 max-w-none space-y-2 pt-1">
                <div className="text-lg font-medium overflow-x-auto">
                  <StepExpression expression={step.expression} />
                </div>
                <div className="text-sm text-muted-foreground">{step.explanation}</div>
              </div>
            </div>
          ))}
        />
      </div>
    );
  }

  if (mode === "guided") {
    return (
      <GuidedMode
        steps={steps}
        equation={equation}
        problemType={problemType}
        generateDistractors={generateDistractors}
        onComplete={onPracticeComplete}
      />
    );
  }

  if (mode === "practice") {
    return (
      <PracticeMode
        steps={steps}
        equation={equation ?? steps[0].expression}
        scaffoldLevel={scaffoldLevel}
        onComplete={onPracticeComplete}
      />
    );
  }
}

/**
 * Render guided mode with multiple-choice step selection and hints.
 * @param {{ steps: AlgebraicStep[]; problemType?: string; generateDistractors?: (expression: string, problemType: string) => string[] }} props - The steps, problem type, and optional distractor generator
 * @returns {React.JSX.Element} The guided mode component JSX
 */
function GuidedMode({
  steps,
  equation,
  problemType,
  generateDistractors,
  onComplete,
}: {
  steps: AlgebraicStep[];
  equation?: string;
  problemType?: string;
  generateDistractors?: (expression: string, problemType: string) => string[];
  onComplete?: (attempts: StepAttempt[]) => void;
}) {
  const [complete, setComplete] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [hintCount, setHintCount] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const currentStep = steps[currentStepIndex];
  const previousLine = currentStepIndex === 0 ? equation : steps[currentStepIndex - 1].expression;
  const showLine = previousLine && previousLine !== currentStep.expression;
  const hint = currentStep.hint?.trim();
  const isLastStep = currentStepIndex === steps.length - 1;

  const options = useMemo(() => {
    if (!currentStep) return [];
    const distractors =
      currentStep.distractors ||
      (generateDistractors
        ? generateDistractors(currentStep.expression, problemType || "factoring")
        : []);
    return [currentStep.expression, ...distractors].sort(() => Math.random() - 0.5);
  }, [currentStep, problemType, generateDistractors]);

  const handleOptionClick = (expression: string) => {
    if (expression === currentStep.expression) {
      setShowHint(false);
      setShowExplanation(true);
      setErrorMessage("Correct! See explanation below.");
    } else {
      setShowHint(true);
      setHintCount((prev) => prev + 1);
      setErrorMessage("Incorrect. Try again or view the hint.");
    }
  };

  const handleNext = () => {
    if (isLastStep) {
      setComplete(true);
      onComplete?.(
        steps.map((step, stepIndex) => ({
          stepIndex,
          userAnswer: step.expression,
          isCorrect: true,
        })),
      );
    } else {
      setCurrentStepIndex((prev) => prev + 1);
      setShowHint(false);
      setShowExplanation(false);
      setErrorMessage("");
    }
  };

  if (complete) return <p role="status">Guided practice complete.</p>;

  return (
    <div className="space-y-4">
      {/* Always-present assertive live region for incorrect-step feedback (a11y) */}
      <div role="alert" aria-live="assertive" className="sr-only">
        {errorMessage}
      </div>

      {steps.map((step, idx) => {
        const isActive = idx === currentStepIndex;
        const isPrior = idx < currentStepIndex;
        return (
          <div
            key={idx}
            role="region"
            aria-label={`Step ${idx + 1}`}
            aria-current={isActive ? "step" : undefined}
            className="space-y-3"
          >
            {isActive && showLine && !showExplanation && (
              <div className="p-4 bg-muted/30 rounded-lg">
                <div className="text-sm font-medium text-muted-foreground mb-2">
                  {currentStepIndex === 0 ? "Problem:" : "Previous step:"}
                </div>
                <div className="text-lg">
                  <StepExpression expression={previousLine} />
                </div>
              </div>
            )}

            {isActive && showExplanation && (
              <div className="p-4 bg-green-50 text-green-900 border border-green-200 rounded-md">
                <div className="text-lg font-medium mb-2">
                  <StepExpression expression={currentStep.expression} />
                </div>
                <div className="text-sm text-green-700">{currentStep.explanation}</div>
              </div>
            )}

            {isActive && !showExplanation && (
              <div className="text-lg font-medium">What&apos;s the next step?</div>
            )}

            {isActive && !showExplanation && (
              <div className="space-y-2">
                {options.map((option, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleOptionClick(option)}
                    className="w-full p-3 text-left border rounded-md hover:bg-secondary transition-colors"
                  >
                    <StepExpression expression={option} />
                  </button>
                ))}
              </div>
            )}

            {isActive && showHint && (
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                <div className="text-sm font-medium text-yellow-800 mb-1">Hint:</div>
                <div className="text-sm text-yellow-700">
                  {hint && !hint.includes(currentStep.expression)
                    ? hint
                    : showLine
                      ? "Not correct. Compare each option with the line above. Which operation keeps the equation true?"
                      : "Not correct. Check the operation and the signs in each option."}
                </div>
              </div>
            )}

            {isActive && showExplanation && (
              <button
                type="button"
                onClick={handleNext}
                className="px-4 py-2 min-h-[44px] min-w-[44px] bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLastStep ? "Complete" : "Next"}
              </button>
            )}

            {isPrior && (
              <div className="text-sm text-muted-foreground">Step {idx + 1} completed.</div>
            )}
          </div>
        );
      })}

      {hintCount > 0 && (
        <div className="text-xs text-muted-foreground">Hints used: {hintCount}</div>
      )}
    </div>
  );
}

/**
 * Render practice mode with free-form text input for each step.
 * @param {{ steps: AlgebraicStep[]; scaffoldLevel: number; onComplete?: (attempts: StepAttempt[]) => void }} props - The steps, scaffold level, and completion callback
 * @returns {React.JSX.Element} The practice mode component JSX
 */
function PracticeMode({
  steps,
  equation,
  scaffoldLevel,
  onComplete,
}: {
  steps: AlgebraicStep[];
  equation: string;
  scaffoldLevel: number;
  onComplete?: (attempts: StepAttempt[]) => void;
}) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [showSolution, setShowSolution] = useState<Record<number, boolean>>({});
  const [submitted, setSubmitted] = useState<Record<number, boolean>>({});
  const [isComplete, setIsComplete] = useState(false);

  const currentStep = steps[currentStepIndex];

  const handleSubmit = (stepIndex: number) => {
    setSubmitted((prev) => ({ ...prev, [stepIndex]: true }));
    setShowSolution((prev) => ({ ...prev, [stepIndex]: true }));

    if (stepIndex === steps.length - 1) {
      setIsComplete(true);
      const attempts: StepAttempt[] = steps.map((step, idx) => ({
        stepIndex: idx,
        userAnswer: userAnswers[idx] ?? null,
        isCorrect:
          normalizeSolverAnswer(userAnswers[idx] ?? "") === normalizeSolverAnswer(step.expression),
      }));
      onComplete?.(attempts);
    }
  };

  const handleNext = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    }
  };

  const isStepComplete = submitted[currentStepIndex] && currentStepIndex === steps.length - 1;

  if (isComplete || isStepComplete) {
    const correctCount = Object.entries(submitted).filter(([idx, submitted]) => {
      if (!submitted) return false;
      const stepIndex = parseInt(idx);
      const userAnswer = userAnswers[stepIndex];
      const correctAnswer = steps[stepIndex].expression;
      return (
        userAnswer && normalizeSolverAnswer(userAnswer) === normalizeSolverAnswer(correctAnswer)
      );
    }).length;

    return (
      <div className="space-y-4">
        <div className="text-lg font-semibold text-green-600">✓ Complete!</div>
        <div className="text-sm text-muted-foreground">
          {correctCount} / {steps.length} steps correct
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="p-4 bg-muted/30 rounded-lg">
        <div className="text-sm font-medium text-muted-foreground mb-2">Problem:</div>
        <div className="text-lg">
          <StepExpression expression={equation} />
        </div>
      </div>

      {scaffoldLevel > 0 && currentStepIndex >= scaffoldLevel && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
          <div className="text-sm font-medium text-blue-800 mb-1">Hint:</div>
          <div className="text-sm text-blue-700">
            <StepExpression expression={steps[scaffoldLevel - 1].expression} />
          </div>
        </div>
      )}

      {!submitted[currentStepIndex] && (
        <div className="space-y-3">
          <div className="text-sm text-muted-foreground">
            Step {currentStepIndex + 1} of {steps.length}
          </div>
          <MathInputField
            value={userAnswers[currentStepIndex] || ""}
            onChange={(value) => setUserAnswers((prev) => ({ ...prev, [currentStepIndex]: value }))}
            label="Your answer"
            placeholder="Enter your answer..."
            showValidation={false}
          />
          <button
            type="submit"
            onClick={() => handleSubmit(currentStepIndex)}
            disabled={!userAnswers[currentStepIndex]?.trim()}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Submit
          </button>
        </div>
      )}

      {submitted[currentStepIndex] && showSolution[currentStepIndex] && (
        <div className="space-y-3">
          <div className="p-3 bg-green-50 border border-green-200 rounded-md">
            <div className="text-sm font-medium text-green-800 mb-1">Correct solution:</div>
            <div className="text-lg">
              <StepExpression expression={currentStep.expression} />
            </div>
            <div className="text-sm text-green-700 mt-2">{currentStep.explanation}</div>
          </div>

          {userAnswers[currentStepIndex] && (
            <div
              className={`p-3 rounded-md border ${
                normalizeSolverAnswer(userAnswers[currentStepIndex]) ===
                normalizeSolverAnswer(currentStep.expression)
                  ? "bg-green-50 border-green-200"
                  : "bg-red-50 border-red-200"
              }`}
            >
              <div className="text-sm font-medium mb-1">Your answer:</div>
              <div className="text-lg">
                <StepExpression expression={userAnswers[currentStepIndex]} />
              </div>
              <div
                className={`text-sm mt-1 ${
                  normalizeSolverAnswer(userAnswers[currentStepIndex]) ===
                  normalizeSolverAnswer(currentStep.expression)
                    ? "text-green-700"
                    : "text-red-700"
                }`}
              >
                {normalizeSolverAnswer(userAnswers[currentStepIndex]) ===
                normalizeSolverAnswer(currentStep.expression)
                  ? "✓ Correct!"
                  : "✗ Incorrect"}
              </div>
            </div>
          )}

          {currentStepIndex < steps.length - 1 && (
            <button
              type="button"
              onClick={handleNext}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
            >
              Next Step
            </button>
          )}
        </div>
      )}
    </div>
  );
}
