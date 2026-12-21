import { NextResponse } from "next/server";
import { z } from "zod";
import type { Id } from "@/convex/_generated/dataModel";
import { proposeWorkbookGrade } from "@/lib/ai/workbook-grade";
import { requireActiveTeacherRequestClaims } from "@/lib/auth/server";
import { fetchInternalMutation, internal } from "@/lib/convex/server";

const retry = z.strictObject({ attemptId: z.string().trim().min(1) });

export async function POST(request: Request) {
  const claims = await requireActiveTeacherRequestClaims(request);
  if (claims instanceof Response) return claims;
  const parsed = retry.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: "Select a workbook attempt." }, { status: 400 });
  const args = {
    teacherId: claims.sub as Id<"profiles">,
    attemptId: parsed.data.attemptId as Id<"spreadsheet_submission_attempts">,
  };
  const changed = () =>
    NextResponse.json({ error: "The review changed. Reload the review." }, { status: 409 });
  try {
    const result = await fetchInternalMutation(internal.activities.retryWorkbookProposal, args);
    if (result.error === "forbidden")
      return NextResponse.json({ error: "You cannot grade this attempt." }, { status: 403 });
    if (result.error === "busy")
      return NextResponse.json({ error: "Wait 30 seconds before you try again." }, { status: 429 });
    if (!result.input) return changed();
    // The submission preserves the assigned read-only cells. Ignore later edits to the activity.
    const criteria = await proposeWorkbookGrade({
      ...result.input,
      initialData: result.input.spreadsheetData,
    });
    if (criteria) {
      const saved = await fetchInternalMutation(internal.activities.saveWorkbookProposal, {
        ...args,
        requestedAt: result.requestedAt,
        criteria,
      });
      return saved ? NextResponse.json({ success: true }) : changed();
    }
  } catch {
    // The teacher can still grade the saved workbook.
  }
  return NextResponse.json(
    { error: "No preliminary grade is available. Enter a grade or try again later." },
    { status: 503 },
  );
}
