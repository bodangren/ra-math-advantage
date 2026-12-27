import { ConvexError } from "convex/values";
import { NextResponse } from "next/server";
import { requireRequestSessionClaims } from "@/lib/auth/server";
import { fetchInternalMutation, internal } from "@/lib/convex/server";

type Submission = {
  rawResponse: string;
  hintsUsed: number;
  revealStepsSeen: number;
  attemptNumber?: number;
  prompt?: string;
};
function parseBody(value: unknown): Submission | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  const fields = Object.keys(record).sort().join("|");
  if (fields === "attemptNumber|hintsUsed|prompt|rawResponse|revealStepsSeen") {
    if (
      !Number.isSafeInteger(record.attemptNumber) ||
      (record.attemptNumber as number) < 1 ||
      typeof record.prompt !== "string" ||
      !record.prompt.trim() ||
      record.prompt.length > 300
    )
      return null;
  } else if (fields !== "hintsUsed|rawResponse|revealStepsSeen") return null;
  if (
    typeof record.rawResponse !== "string" ||
    !Number.isSafeInteger(record.hintsUsed) ||
    (record.hintsUsed as number) < 0 ||
    !Number.isSafeInteger(record.revealStepsSeen) ||
    (record.revealStepsSeen as number) < 0
  )
    return null;
  return record as Submission;
}

export async function POST(request: Request, context: { params: Promise<{ activityId: string }> }) {
  const claims = await requireRequestSessionClaims(request);
  if (claims instanceof Response) return claims;
  const lessonUser = request.headers.get("x-lesson-user");
  if (lessonUser !== null && lessonUser !== claims.sub)
    return NextResponse.json({ error: "Sign in with the same account." }, { status: 401 });
  if (claims.role !== "student") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const credentialActive = claims.sub.trim().length > 0;
  if (!credentialActive) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const idempotencyKey = request.headers.get("Idempotency-Key")?.trim();
  if (!idempotencyKey)
    return NextResponse.json({ error: "Idempotency-Key is required" }, { status: 400 });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const submission = parseBody(body);
  if (submission === null)
    return NextResponse.json({ error: "Invalid submission" }, { status: 400 });
  const { activityId } = await context.params;
  try {
    const result = await fetchInternalMutation(internal.activities.submitTranslationPilot, {
      userId: claims.sub,
      activityId,
      idempotencyKey,
      ...submission,
    });
    return NextResponse.json(result);
  } catch (error) {
    // Convex can wrap a mutation error with a request ID and stack trace.
    const message =
      error instanceof ConvexError && typeof error.data === "string"
        ? error.data
        : error instanceof Error
          ? error.message
          : "";
    const code =
      /^\[Request ID: [0-9a-f]+\] Server Error\r?\nUncaught Error: ([^\r\n]+)/.exec(message)?.[1] ??
      message;
    if (code === "invalid_submission")
      return NextResponse.json({ error: "Invalid submission" }, { status: 400 });
    if (code === "stale_question")
      return NextResponse.json(
        { error: "Refresh practice to get the current question." },
        { status: 409 },
      );
    if (code === "idempotency_conflict")
      return NextResponse.json({ error: "Idempotency key conflict" }, { status: 409 });
    return NextResponse.json({ error: "Unable to submit activity" }, { status: 500 });
  }
}
