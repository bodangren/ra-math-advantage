import { NextResponse } from "next/server";
import { requireStudentRequestClaims } from "@/lib/auth/server";
import { getModuleConfig } from "@/lib/practice-tests/modules";
import { practiceAnswer, practiceModuleNumber } from "@/lib/practice-tests/requests";

const checkSchema = practiceAnswer.extend({ moduleNumber: practiceModuleNumber }).strict();

/** Give feedback on one submitted answer. Only completion records the practice attempt. */
export async function POST(request: Request) {
  const claims = await requireStudentRequestClaims(request);
  if (claims instanceof Response) return claims;

  const parsed = checkSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request body" }, { status: 400 });

  const { moduleNumber, questionId, answer } = parsed.data;
  const question = getModuleConfig(moduleNumber)?.questions.find((q) => q.id === questionId);
  if (!question || (answer !== question.correctAnswer && !question.distractors.includes(answer))) {
    return NextResponse.json({ error: "Invalid practice answer" }, { status: 400 });
  }

  return NextResponse.json({
    correct: answer === question.correctAnswer,
    correctAnswer: question.correctAnswer,
    explanation: question.explanation,
  });
}
