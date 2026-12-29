import { NextResponse } from "next/server";
import { requireStudentRequestClaims } from "@/lib/auth/server";
import { fetchInternalMutation, internal } from "@/lib/convex/server";
import { practiceAnswer, practiceModuleNumber } from "@/lib/practice-tests/requests";
import { z } from "zod";

const completeSchema = z.object({
  attemptId: z.string().min(1).max(100),
  moduleNumber: practiceModuleNumber,
  answers: z.array(practiceAnswer).min(1).max(100),
  durationSeconds: z.number().int().min(0).max(86400),
});

/**
 * Records a student test from its answers. The backend calculates and keeps the score.
 * It is for self-study only, so the browser does not receive it. The check route shows each key before this route
 * receives the answers. Do not use the score for a grade.
 */
export async function POST(request: Request) {
  const claims = await requireStudentRequestClaims(request);
  if (claims instanceof Response) return claims;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = completeSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  try {
    await fetchInternalMutation(internal.study.completePracticeTest, {
      userId: claims.sub,
      ...parsed.data,
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to save practice test:", error);
    return NextResponse.json({ error: "The test result was not saved." }, { status: 500 });
  }
}
