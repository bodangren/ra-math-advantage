import { ConvexError } from "convex/values";
import { LESSON_ANSWER_CHANGED, LESSON_PRACTICE_CHANGED } from "@/lib/activities/submission";
import { NextResponse } from "next/server";
import { requireStudentRequestClaims } from "@/lib/auth/server";
import { fetchInternalMutation, fetchInternalQuery, internal } from "@/lib/convex/server";
import {
  practiceSubmissionEnvelopeSchema,
  PRACTICE_CONTRACT_VERSION,
} from "@math-platform/practice-core/contract";

const IDEMPOTENCY_CONFLICT = "idempotency_conflict";
// Convex wraps the legacy mutation's plain Error without structured error data.
const WRAPPED_IDEMPOTENCY_CONFLICT =
  /^\[Request ID: [0-9a-f]+\] Server Error\r?\nUncaught Error: idempotency_conflict(?:\r?\n|$)/;

async function lessonStudent(request: Request) {
  const claims = await requireStudentRequestClaims(request);
  if (claims instanceof Response) return claims;
  // A graph can stay open while another tab changes accounts.
  const lessonUser = request.headers.get("x-lesson-user");
  if (lessonUser !== null && lessonUser !== claims.sub)
    return NextResponse.json({ error: "Sign in with the same account." }, { status: 401 });
  return claims;
}

export async function GET(request: Request) {
  const claims = await lessonStudent(request);
  if (claims instanceof Response) return claims;

  const activityId = new URL(request.url).searchParams.get("activityId")?.trim();
  if (!activityId) {
    return NextResponse.json({ error: "An activity ID is required" }, { status: 400 });
  }

  try {
    const receipt = await fetchInternalQuery(internal.activities.getLessonPracticeReceipt, {
      userId: claims.sub,
      activityId,
    });
    return NextResponse.json({ receipt }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.error("Error loading lesson practice receipt:", error);
    return NextResponse.json({ error: "Failed to load saved responses" }, { status: 500 });
  }
}

/**
 * Handles POST requests to submit a practice activity result.
 * Validates the student session, parses the submission envelope
 * against the practice.v1 contract, and persists the result via Convex.
 *
 * @param {Request} request - The incoming request with a JSON submission envelope.
 * @returns {JSX.Element} A JSON response with the submission result or an error.
 */
export async function POST(request: Request) {
  const authResult = await lessonStudent(request);

  if (authResult instanceof Response) {
    return authResult;
  }

  const idempotencyKey = request.headers.get("Idempotency-Key")?.trim();
  if (!idempotencyKey) {
    return NextResponse.json({ error: "A non-empty Idempotency-Key is required" }, { status: 400 });
  }

  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      return NextResponse.json({ error: "Send valid JSON." }, { status: 400 });
    }
    const validation = practiceSubmissionEnvelopeSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid submission envelope", details: validation.error.format() },
        { status: 400 },
      );
    }

    const envelope = validation.data;

    if (envelope.contractVersion !== PRACTICE_CONTRACT_VERSION) {
      return NextResponse.json(
        {
          error: `Invalid contract version: ${envelope.contractVersion}. Expected: ${PRACTICE_CONTRACT_VERSION}`,
        },
        { status: 400 },
      );
    }

    const result = await fetchInternalMutation(internal.activities.submitActivity, {
      userId: authResult.sub as `profiles:${string}`,
      activityId: envelope.activityId as `activities:${string}`,
      submissionData: envelope,
      idempotencyKey,
    });

    return NextResponse.json(
      {
        success: true,
        submissionId: result.id,
        score: result.score,
        maxScore: result.maxScore,
        ...(result.receipt ? { receipt: result.receipt } : {}),
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    if (error instanceof ConvexError && error.data === "Invalid written practice response") {
      return NextResponse.json(
        { error: "Enter a written answer of 1 to 240 characters." },
        { status: 400 },
      );
    }
    if (error instanceof ConvexError && error.data === "lesson_answer_changed") {
      return NextResponse.json({ error: LESSON_ANSWER_CHANGED }, { status: 409 });
    }
    if (error instanceof ConvexError && error.data === "lesson_practice_changed") {
      return NextResponse.json(
        {
          error: LESSON_PRACTICE_CHANGED,
        },
        { status: 409 },
      );
    }
    if (error instanceof ConvexError && error.data === "unavailable") {
      return NextResponse.json(
        { error: "Ask your teacher to check your enrollment and lesson assignment." },
        { status: 403 },
      );
    }
    const isConflict =
      error instanceof ConvexError
        ? error.data === IDEMPOTENCY_CONFLICT
        : error instanceof Error &&
          (error.message === IDEMPOTENCY_CONFLICT ||
            WRAPPED_IDEMPOTENCY_CONFLICT.test(error.message));
    if (isConflict) {
      return NextResponse.json(
        { error: "Idempotency key was already used for a different submission" },
        { status: 409 },
      );
    }
    console.error("Error submitting activity:", error);
    return NextResponse.json({ error: "Failed to submit activity" }, { status: 500 });
  }
}
