import { normalizeMathInput } from "@math-platform/practice-core";
import { z } from "zod";

const BLANK_PLACEHOLDER_REGEX = /\{\{blank:(\w+)\}\}/g;

/** Allow space after the sign but keep digits together. Other answers use their own rubric. */
export function matchesIntegerBlank(answer: unknown, expected: unknown): boolean | undefined {
  if (typeof expected !== "string" || !/^-?\d+$/.test(expected)) return undefined;
  return typeof answer === "string" && answer.trim().replace(/^[-−–]\s*/, "-") === expected;
}

/** Normalize typed operators and spacing. Keep a separator between distinct numbers. */
export function normalizeBlankExpression(value: string, allowFullWidth = true): string {
  const input = allowFullWidth
    ? normalizeMathInput(value).replace(/[＊（）]/g, (symbol) =>
        String.fromCharCode(symbol.charCodeAt(0) - 0xfee0),
      )
    : value;
  return input
    .toLowerCase()
    .replace(/\\left|\\right/g, " ")
    .replace(/\\times|\\cdot|×/g, "*")
    .replace(/\\div|÷/g, "/")
    .replace(/[−–]/g, "-")
    .replace(/(\d)\s+(?=\d)|\s+/g, (_, digit) => (digit ? digit + " " : ""));
}

const blankSchema = z.object({
  id: z.string().min(1),
  correctAnswer: z.string().min(1).optional(),
  acceptedAnswers: z.array(z.string().min(1)).min(1).optional(),
  isMath: z.boolean().optional(),
});

export const fillInTheBlankSchema = z
  .object({
    activityId: z.string().min(1).optional(),
    template: z.string().min(1),
    blanks: z.array(blankSchema).min(1),
    reasoningSteps: z
      .array(
        z.object({
          description: z.string().min(1),
          expression: z.string().min(1).optional(),
        }),
      )
      .min(1)
      .optional(),
    guidedSupport: z
      .object({
        feedback: z.literal("on_check"),
        hints: z.array(z.string().min(1)).min(1),
        revealAfterAttempts: z.number().int().positive(),
      })
      .optional(),
    wordBank: z
      .array(
        z.object({
          id: z.string().min(1),
          text: z.string().min(1),
        }),
      )
      .optional(),
  })
  .strict()
  .refine(
    (data) => {
      const templateIds: string[] = [];
      let match;
      BLANK_PLACEHOLDER_REGEX.lastIndex = 0;
      while ((match = BLANK_PLACEHOLDER_REGEX.exec(data.template)) !== null) {
        templateIds.push(match[1]);
      }
      const blankIds = data.blanks.map((b) => b.id);
      return templateIds.length > 0 && templateIds.every((id) => blankIds.includes(id));
    },
    {
      message: "Template must contain {{blank:id}} markers matching all blank IDs",
      path: ["template"],
    },
  );

export type FillInTheBlankProps = z.infer<typeof fillInTheBlankSchema>;
