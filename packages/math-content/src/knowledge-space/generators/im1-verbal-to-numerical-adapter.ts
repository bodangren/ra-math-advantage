import { normalizeBlankExpression } from "@math-platform/activity-components/schemas/fill-in-the-blank";
import type { GeneratorInput, GeneratorOutput } from "@math-platform/knowledge-space-practice";
import { IM1_GENERATORS } from "../../problem-families/im1/generators";

export type IM1TranslationMode = "worked_example" | "guided_practice" | "independent_practice";

export interface IM1TranslationProjection {
  componentKey: "fill-in-the-blank";
  props: {
    activityId: string;
    mode: "teaching" | "guided" | "practice";
    template: string;
    blanks: Array<{
      id: "expression";
      isMath: true;
      correctAnswer?: string;
      acceptedAnswers?: string[];
    }>;
    reasoningSteps?: Array<{ description: string; expression: string }>;
    guidedSupport?: {
      feedback: "on_check";
      hints: string[];
      revealAfterAttempts: 1;
    };
  };
}

export interface IM1TranslationGrade {
  score: number;
  maxScore: 1;
  parts: Array<{
    partId: "expression";
    rawAnswer: string;
    isCorrect: boolean;
    score: number;
    maxScore: 1;
  }>;
}

const entry = IM1_GENERATORS.find(
  (candidate) => candidate.skillIdKey === "1-1-verbal-to-numerical",
);

if (!entry) {
  throw new Error("The IM1 verbal-to-numerical generator is not registered.");
}
const verbalToNumericalEntry = entry;

function acceptedExpressions(output: GeneratorOutput): string[] {
  const forms = output.data.acceptedExpressions;
  if (!Array.isArray(forms) || forms.some((form) => typeof form !== "string")) {
    throw new Error("The IM1 translation generator did not provide accepted expressions.");
  }
  return forms;
}

/**
 * Generate one deterministic expression-translation problem.
 * @param {GeneratorInput} input - Server-owned generator settings.
 * @returns {GeneratorOutput} Problem and private grading data.
 */
export function generateIM1VerbalToNumericalOutput(input: GeneratorInput): GeneratorOutput {
  return verbalToNumericalEntry.generate(input);
}

/**
 * Build the selected mode's display props without Independent answer data.
 * @param {GeneratorInput} input - Server-owned generator settings.
 * @param {IM1TranslationMode} mode - Requested learning mode.
 * @param {string} activityId - Exact activity identity.
 * @returns {IM1TranslationProjection} Display component and mode props.
 */
export function projectIM1VerbalToNumerical(
  input: GeneratorInput,
  mode: IM1TranslationMode,
  activityId: string,
): IM1TranslationProjection {
  const output = generateIM1VerbalToNumericalOutput(input);
  const verbal = output.data.verbal;
  const expression = output.data.expression;
  const hints = output.data.guidedHints;
  if (
    typeof verbal !== "string" ||
    typeof expression !== "string" ||
    !Array.isArray(hints) ||
    hints.length !== 2 ||
    !hints.every((hint) => typeof hint === "string")
  ) {
    throw new Error("The IM1 translation generator returned invalid public content.");
  }

  const blank = { id: "expression" as const, isMath: true as const };
  const displayExpression = expression.replace(/\*/g, "×").replace(/\//g, "÷");
  const reasoningSteps = output.solutionSteps
    .filter((step) => step.description !== "Evaluate" && typeof step.expression === "string")
    .map((step) => ({ description: step.description, expression: step.expression as string }));
  if (!reasoningSteps.some((step) => step.expression === displayExpression)) {
    reasoningSteps.push({
      description: "Write the complete numerical expression.",
      expression: displayExpression,
    });
  }
  return {
    componentKey: "fill-in-the-blank",
    props: {
      activityId,
      mode:
        mode === "worked_example" ? "teaching" : mode === "guided_practice" ? "guided" : "practice",
      template: `Write a numerical expression for “${verbal}”: {{blank:expression}}`,
      blanks:
        mode === "independent_practice"
          ? [blank]
          : [
              {
                ...blank,
                correctAnswer: expression,
                acceptedAnswers: [...acceptedExpressions(output)],
              },
            ],
      ...(mode === "worked_example" && { reasoningSteps }),
      ...(mode === "guided_practice" && {
        guidedSupport: {
          feedback: "on_check" as const,
          hints,
          revealAfterAttempts: 1 as const,
        },
      }),
    },
  };
}

/**
 * Compare the response with the generated finite expression forms.
 * @param {GeneratorInput} input - Server-owned generator settings.
 * @param {{ expression: string }} answers - Validated learner response.
 * @param {{ allowImplicitMultiplication?: boolean; allowMultiplicationDots?: boolean; allowReordering?: boolean; allowFullWidth?: boolean; allowParenthesizedFactor?: boolean }} options - Disable newer notation rules to verify an older grade.
 * @returns {IM1TranslationGrade} Exact expression-part grade.
 */
export function gradeIM1VerbalToNumerical(
  input: GeneratorInput,
  answers: { expression: string },
  {
    allowImplicitMultiplication = true,
    allowMultiplicationDots = true,
    allowReordering = true,
    allowFullWidth = true,
    allowParenthesizedFactor = true,
  }: {
    allowImplicitMultiplication?: boolean;
    allowMultiplicationDots?: boolean;
    allowReordering?: boolean;
    allowFullWidth?: boolean;
    allowParenthesizedFactor?: boolean;
  } = {},
): IM1TranslationGrade {
  const output = generateIM1VerbalToNumericalOutput(input);
  const notation = normalizeBlankExpression(
    allowMultiplicationDots ? answers.expression.replace(/[⋅·]/g, "*") : answers.expression,
    allowFullWidth,
  );
  let normalizedAnswer = allowImplicitMultiplication
    ? notation.replace(/^(\d+)(\(\d+-\d+\))$/, "$1*$2")
    : notation;
  if (allowParenthesizedFactor && allowImplicitMultiplication) {
    // Keep the difference intact. Only the integer factor can lose its parentheses.
    normalizedAnswer = normalizedAnswer
      .replace(/^\((\d+)\)\*?(\(\d+-\d+\))$/, "$1*$2")
      .replace(/^(\(\d+-\d+\))\*?\((\d+)\)$/, "$1*$2");
  }
  // Earlier grouped sums and products required the order in the prompt.
  const original = output.data.expression;
  const forms =
    !allowReordering && typeof original === "string" && original.includes("(")
      ? [original]
      : acceptedExpressions(output);
  const isCorrect = forms.some((form) => normalizeBlankExpression(form) === normalizedAnswer);
  const score = isCorrect ? 1 : 0;
  return {
    score,
    maxScore: 1,
    parts: [
      {
        partId: "expression",
        rawAnswer: answers.expression,
        isCorrect,
        score,
        maxScore: 1,
      },
    ],
  };
}

export const im1VerbalToNumericalGenerator = {
  key: "1-1-verbal-to-numerical",
  nodeIds: [...verbalToNumericalEntry.nodeIds],
  description: "Generates IM1 verbal-to-numerical expression translations.",
  generate: generateIM1VerbalToNumericalOutput,
};
