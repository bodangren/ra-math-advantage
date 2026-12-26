import { normalizeMathInput, numericAnswer } from "@math-platform/practice-core";
import { z } from "zod";
export const questionSchema = z
  .discriminatedUnion("kind", [
    z.object({
      kind: z.literal("numeric"),
      prompt: z.string().min(1),
      answer: z.number().finite(),
      tolerance: z.number().nonnegative().max(0.1).optional(),
      explanation: z.string().min(1),
      hint: z.string().optional(),
    }),
    z.object({
      kind: z.literal("choice"),
      prompt: z.string().min(1),
      choices: z.array(z.object({ id: z.string().min(1), text: z.string().min(1) })).min(2),
      answer: z.string().min(1),
      explanation: z.string().min(1),
      hint: z.string().optional(),
    }),
  ])
  .refine(
    (question) =>
      question.kind !== "choice" ||
      (new Set(question.choices.map((choice) => choice.id)).size === question.choices.length &&
        question.choices.some((choice) => choice.id === question.answer)),
    { message: "Choice IDs must be unique. The answer must name a choice." },
  );
export type Question = z.infer<typeof questionSchema>;

export function requiresFraction(prompt: string) {
  return /\b(?:enter|as) a (?:signed )?fraction\.$/i.test(prompt.trim());
}

export function readFraction(answer: string) {
  if (answer.length > 128) return;
  const pair = /^([+-]?\d+)\s*\/\s*([+-]?\d+)$/.exec(normalizeMathInput(answer).trim());
  if (!pair || BigInt(pair[2]) === BigInt(0)) return;
  return [BigInt(pair[1]), BigInt(pair[2])] as const;
}

function decimalPair(text: string) {
  const [whole, digits = ""] = text.trim().split(".");
  return [BigInt(whole + digits), BigInt(10) ** BigInt(digits.length)] as const;
}

export function matchesNumericAnswer(
  answer: string,
  expected: number,
  tolerance?: number,
  fractionOnly = false,
) {
  if (answer.length > 128 || (fractionOnly && !readFraction(answer))) return false;
  const value = numericAnswer(answer);
  if (value === undefined) return false;
  if (!fractionOnly && tolerance !== undefined) return Math.abs(value - expected) <= tolerance;
  // The reduced denominators of the lesson keys are at most 625.
  for (let d = 1; d <= 625; d++) {
    const n = Math.round(expected * d);
    if (n / d !== expected) continue;
    const [top, bottom] = normalizeMathInput(answer).split("/");
    // A decimal cannot express a repeating value exactly.
    if (bottom === undefined) {
      let factor = d;
      while (factor % 2 === 0) factor /= 2;
      while (factor % 5 === 0) factor /= 5;
      if (factor !== 1) return Math.abs(value - expected) <= 1e-9;
    }
    const [a, b] = decimalPair(top);
    const [c, e] = decimalPair(bottom ?? "1");
    return a * e * BigInt(d) === b * c * BigInt(n);
  }
  return !fractionOnly && Math.abs(value - expected) <= 1e-9;
}

// The earlier grader accepted nearby values and decimals on fraction tasks.
// Retain those grades only for saved work.
export function matchesSavedGrade(question: Question, answer: string, score: number) {
  if (
    question.kind === "numeric" &&
    (score === 1 || (requiresFraction(question.prompt) && !readFraction(answer)))
  ) {
    return (
      matchesNumericAnswer(answer, question.answer, question.tolerance ?? 1e-9) === (score === 1)
    );
  }
  return gradeQuestion(question, answer).score === score;
}

export function gradeQuestion(question: Question, answer: string) {
  const correct =
    question.kind === "choice"
      ? question.choices.some((choice) => choice.id === answer) && answer === question.answer
      : matchesNumericAnswer(
          answer,
          question.answer,
          question.tolerance,
          requiresFraction(question.prompt),
        );
  return {
    score: correct ? 1 : 0,
    maxScore: 1,
    feedback: correct ? `Correct. ${question.explanation}` : "Check your answer and try again.",
  };
}
