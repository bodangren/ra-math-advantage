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
  let requestedAt: number | undefined;
  try {
    const result = await fetchInternalMutation(internal.activities.retryWorkbookProposal, args);
    if (result.error === "forbidden")
      return NextResponse.json({ error: "You cannot grade this attempt." }, { status: 403 });
    if (result.error === "missing_instructions")
      return NextResponse.json(
        { error: "This attempt has no saved instructions. Enter a grade manually." },
        { status: 409 },
      );
    if (result.error === "observation_required")
      return NextResponse.json(
        { error: "Score the live presentation from your observations." },
        { status: 409 },
      );
    if (result.error === "busy")
      return NextResponse.json(
        { error: "A recent request is still within the wait period." },
        { status: 429, headers: { "Retry-After": String(result.retryAfter ?? 30) } },
      );
    if (!result.input) return changed();
    requestedAt = result.requestedAt;
    // The submission preserves the assigned read-only cells. Ignore later edits to the activity.
    const proposal = await proposeWorkbookGrade({
      ...result.input,
      initialData: result.input.spreadsheetData,
    });
    if (proposal?.servedModel) {
      const saved = await fetchInternalMutation(internal.activities.saveWorkbookProposal, {
        ...args,
        requestedAt: result.requestedAt,
        ...proposal,
      });
      return saved ? NextResponse.json({ success: true }) : changed();
    }
  } catch {
    // The teacher can still grade the saved workbook.
  }
  const remaining =
    requestedAt === undefined
      ? 30
      : Math.max(0, Math.ceil((requestedAt + 30_000 - Date.now()) / 1000));
  return NextResponse.json(
    { error: "No preliminary grade is available. Enter a grade or try again later." },
    { status: 503, headers: { "Retry-After": String(remaining) } },
  );
}
