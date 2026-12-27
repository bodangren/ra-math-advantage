import { z } from "zod";

export const practiceModuleNumber = z.number().int().min(1).max(9);
export const practiceAnswer = z.object({
  questionId: z.string().min(1).max(64),
  answer: z.string().min(1).max(2000),
});
