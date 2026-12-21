import { NextResponse } from "next/server";
import { z } from "zod";
import type { Id } from "@/convex/_generated/dataModel";
import { requireActiveTeacherRequestClaims } from "@/lib/auth/server";
import { fetchInternalMutation, internal } from "@/lib/convex/server";

const observation = z.strictObject({
  attemptId: z.string().trim().min(1),
  outcome: z.enum(["met", "revise"]),
  feedback: z.string().trim().min(1).max(500),
  expectedRevision: z.number().int().nonnegative(),
});

export async function POST(request: Request) {
  const claims = await requireActiveTeacherRequestClaims(request);
  if (claims instanceof Response) return claims;
  const parsed = observation.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { error: "Select the outcome. Enter 1 to 500 characters of feedback." },
      { status: 400 },
    );
  try {
    const result = await fetchInternalMutation(internal.activities.recordWorkbookDefense, {
      ...parsed.data,
      attemptId: parsed.data.attemptId as Id<"spreadsheet_submission_attempts">,
      teacherId: claims.sub as Id<"profiles">,
    });
    if (result.error === "forbidden")
      return NextResponse.json(
        { error: "You cannot record a defense for this attempt." },
        { status: 403 },
      );
    if (result.error === "invalid_feedback")
      return NextResponse.json(
        { error: "Enter 1 to 500 characters of feedback." },
        { status: 400 },
      );
    if (result.error)
      return NextResponse.json(
        { error: "The review changed. Reload the review." },
        { status: 409 },
      );
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "The app could not save the defense." }, { status: 500 });
  }
}
