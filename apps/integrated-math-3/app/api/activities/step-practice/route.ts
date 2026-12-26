import { NextResponse } from "next/server";
import { z } from "zod";
import { requireStudentRequestClaims } from "@/lib/auth/server";
import { fetchInternalMutation, internal } from "@/lib/convex/server";

const requestBody = z
  .object({
    submissionId: z.string().min(1).max(128),
    number: z.number().int().min(1).max(24),
    answer: z.string().trim().min(1).max(100),
  })
  .strict();

export async function POST(request: Request) {
  const claims = await requireStudentRequestClaims(request);
  if (claims instanceof Response) return claims;
  const body = requestBody.safeParse(await request.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: "Check your answer." }, { status: 400 });
  try {
    const step = await fetchInternalMutation(internal.activities.submitStepPractice, {
      userId: claims.sub,
      ...body.data,
    });
    if (!step)
      return NextResponse.json(
        { error: "Reload the lesson to check your progress." },
        { status: 409 },
      );
    return NextResponse.json({ step }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return NextResponse.json({ error: "Could not save your answer. Try again." }, { status: 500 });
  }
}
