import { NextResponse } from "next/server";
import { z } from "zod";
import { requireStudentRequestClaims } from "@/lib/auth/server";
import { fetchInternalMutation, internal } from "@/lib/convex/server";

const answers = z.array(z.string().min(1).max(100)).min(1).max(32);
const requestBody = z
  .object({
    submissionId: z.string().min(1).max(128),
    check: z
      .object({
        step: z.string().min(1).max(128),
        prompt: z.string().min(1).max(2048),
        first: answers,
        retry: answers.optional(),
      })
      .strict(),
  })
  .strict();

export async function POST(request: Request) {
  const claims = await requireStudentRequestClaims(request);
  if (claims instanceof Response) return claims;
  const body = requestBody.safeParse(await request.json().catch(() => null));
  if (!body.success)
    return NextResponse.json({ error: "Check the step answers." }, { status: 400 });
  try {
    const shared = await fetchInternalMutation(internal.activities.shareLessonStep, {
      userId: claims.sub,
      ...body.data,
    });
    if (shared)
      return NextResponse.json(
        { shared: true },
        { headers: { "Cache-Control": "private, no-store" } },
      );
    return NextResponse.json(
      { error: "Open the latest review and check your answers." },
      { status: 409 },
    );
  } catch {
    return NextResponse.json({ error: "Could not share this step. Try again." }, { status: 500 });
  }
}
