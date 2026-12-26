import { numericAnswer } from "@math-platform/practice-core";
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
  const pair = /^([+-]?\d+)\s*\/\s*([+-]?\d+)$/.exec(answer.trim().replaceAll("−", "-"));
  if (!pair || BigInt(pair[2]) === BigInt(0)) return;
  return [BigInt(pair[1]), BigInt(pair[2])] as const;
}

function exactFraction(answer: string, expected: number) {
  const pair = readFraction(answer);
  if (!pair) return false;
  // The numeric keys in these lessons have reduced denominators at most 625.
  // Recover the small fraction from the key, never from the student's rounded value.
  for (let d = 1; d <= 625; d++) {
    const n = Math.round(expected * d);
    if (n / d === expected) return pair[0] * BigInt(d) === pair[1] * BigInt(n);
  }
  return false;
}

function numericMatch(question: Extract<Question, { kind: "numeric" }>, answer: string) {
  const value = numericAnswer(answer);
  return value !== undefined && Math.abs(value - question.answer) <= (question.tolerance ?? 1e-9);
}

// Before the fraction requirement, a decimal or rounded fraction could earn full credit.
// Keep those scores on replay only. New work always uses gradeQuestion.
export function matchesSavedGrade(question: Question, answer: string, score: number) {
  if (
    question.kind === "numeric" &&
    requiresFraction(question.prompt) &&
    (score === 1 || !readFraction(answer))
  )
    return numericMatch(question, answer) === (score === 1);
  return gradeQuestion(question, answer).score === score;
}

export function gradeQuestion(question: Question, answer: string) {
  const correct =
    question.kind === "choice"
      ? question.choices.some((choice) => choice.id === answer) && answer === question.answer
      : requiresFraction(question.prompt)
        ? exactFraction(answer, question.answer)
        : numericMatch(question, answer);
  return {
    score: correct ? 1 : 0,
    maxScore: 1,
    feedback: correct ? `Correct. ${question.explanation}` : "Check your answer and try again.",
  };
}
