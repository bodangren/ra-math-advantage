import { z } from "zod";
import checks from "@/curriculum/im3/practice-test-checks.json";
import { drawRandomQuestions } from "@/lib/practice-tests/question-banks";
import { NextResponse } from "next/server";
import { requireStudentRequestClaims } from "@/lib/auth/server";
import { getModuleConfig } from "@/lib/practice-tests/modules";
import { practiceAnswer, practiceModuleNumber } from "@/lib/practice-tests/requests";

const checkSchema = practiceAnswer
  .extend({
    moduleNumber: practiceModuleNumber,
    reviewAnswer: z.string().min(1).max(500).optional(),
  })
  .strict();

/** Give feedback on one submitted answer. Only completion records the practice attempt. */
export async function POST(request: Request) {
  const claims = await requireStudentRequestClaims(request);
  if (claims instanceof Response) return claims;

  const parsed = checkSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request body" }, { status: 400 });

  const { moduleNumber, questionId, answer, reviewAnswer } = parsed.data;
  const question = getModuleConfig(moduleNumber)?.questions.find((q) => q.id === questionId);
  if (!question || (answer !== question.correctAnswer && !question.distractors.includes(answer))) {
    return NextResponse.json({ error: "Invalid practice answer" }, { status: 400 });
  }

  const correct = answer === question.correctAnswer;
  const check = checks[question.id as keyof typeof checks];
  if (reviewAnswer !== undefined) {
    if (
      correct ||
      !check ||
      (reviewAnswer !== check.correctAnswer && reviewAnswer !== check.distractor)
    ) {
      return NextResponse.json({ error: "Invalid check answer" }, { status: 400 });
    }
    return NextResponse.json({
      correct: reviewAnswer === check.correctAnswer,
      explanation: check.explanation,
    });
  }
  const review =
    correct || !check
      ? undefined
      : {
          skill: check.skill,
          prompt: check.prompt,
          choices: drawRandomQuestions([check.correctAnswer, check.distractor], 2),
        };
  return NextResponse.json({
    correct,
    review,
    correctAnswer: question.correctAnswer,
    explanation: question.explanation,
  });
}
