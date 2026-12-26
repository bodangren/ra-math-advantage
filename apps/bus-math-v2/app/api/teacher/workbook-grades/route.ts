import { NextResponse } from "next/server";
import { z } from "zod";
import type { Id } from "@/convex/_generated/dataModel";
import { requireActiveTeacherRequestClaims } from "@/lib/auth/server";
import { fetchInternalMutation, internal } from "@/lib/convex/server";

const grade = {
  attemptId: z.string().trim().min(1),
  expectedRevision: z.number().int().nonnegative().optional(),
  studentFeedback: z.string().trim().max(500).optional(),
};
const criterion = z.strictObject({
  id: z.string().trim().min(1),
  points: z.number().nonnegative(),
  missingEvidence: z.boolean(),
});
const decisionSchema = z.union([
  z.strictObject({ ...grade, decision: z.literal("approve") }),
  z.strictObject({
    ...grade,
    decision: z.literal("override"),
    score: z.number().nonnegative(),
  }),
  z.strictObject({
    ...grade,
    decision: z.literal("override"),
    criteria: z.array(criterion).min(1),
  }),
]);

export async function POST(request: Request) {
  const claims = await requireActiveTeacherRequestClaims(request);
  if (claims instanceof Response) return claims;
  const parsed = decisionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: "Enter a valid grade decision." }, { status: 400 });
  try {
    const result = await fetchInternalMutation(internal.activities.finalizeWorkbook, {
      ...parsed.data,
      teacherId: claims.sub as Id<"profiles">,
      attemptId: parsed.data.attemptId as Id<"spreadsheet_submission_attempts">,
    });
    if (result.error === "forbidden")
      return NextResponse.json({ error: "You cannot grade this attempt." }, { status: 403 });
    if (result.error === "invalid_feedback")
      return NextResponse.json(
        { error: "Use up to 500 characters for feedback." },
        { status: 400 },
      );
    if (result.error === "invalid_score")
      return NextResponse.json(
        { error: "Enter a score within the rubric range." },
        { status: 400 },
      );
    if (result.error === "no_proposal")
      return NextResponse.json(
        { error: "Enter a score. This attempt has no preliminary grade." },
        { status: 409 },
      );
    if (result.error)
      return NextResponse.json({ error: "The grade changed. Reload the review." }, { status: 409 });
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "The app could not save this grade." }, { status: 500 });
  }
}
