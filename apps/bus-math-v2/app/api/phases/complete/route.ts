import { NextResponse } from "next/server";
import { z } from "zod";
import { requireActiveStudentRequestClaims } from "@/lib/auth/server";
import {
  fetchInternalQuery,
  fetchInternalMutation,
  fetchQuery,
  api,
  internal,
} from "@/lib/convex/server";
import { COMPETENCY_STANDARD_CODE_PATTERN } from "@/lib/curriculum/standards";
import { formatRateLimitError } from "@/convex/apiRateLimits";
import type { Id } from "@/convex/_generated/dataModel";
import type { CompletePhaseRequest, CompletePhaseResponse } from "@/types/api";

const CompletePhaseSchema = z.object({
  lessonId: z.string().trim().min(1, "Lesson identifier is required"),
  phaseNumber: z.number().int().positive("Phase number must be a positive integer"),
  timeSpent: z
    .number()
    .int()
    .nonnegative("Time spent must be non-negative")
    .max(86400, "Time spent cannot exceed 24 hours"),
  idempotencyKey: z.string().uuid("Invalid idempotency key format"),
  linkedStandardId: z
    .string()
    .trim()
    .regex(COMPETENCY_STANDARD_CODE_PATTERN, "Invalid standard code format")
    .optional(),
});

type CompletePhasePayload = z.infer<typeof CompletePhaseSchema> & CompletePhaseRequest;

/**
 * Marks a lesson phase as complete for the authenticated student.
 *
 * @param request - The incoming request with JSON body containing lessonId,
 *   phaseNumber, timeSpent, idempotencyKey, and optional linkedStandardId.
 * @returns A JSON response with completion status, phaseId, and next phase info.
 * @throws Returns 400 for validation errors, 403 for access violations,
 *   404 if lesson/phase not found, 500 on internal errors.
 */
export async function POST(request: Request) {
  try {
    const claimsOrResponse = await requireActiveStudentRequestClaims(
      request,
      "Unauthorized. Please sign in to complete phases.",
    );
    if (claimsOrResponse instanceof Response) {
      return claimsOrResponse;
    }

    const userId = claimsOrResponse.sub as Id<"profiles">;

    const body = await request.json();
    const validationResult = CompletePhaseSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: "Invalid request data",
          details: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const {
      lessonId: lessonIdentifier,
      phaseNumber,
      timeSpent,
      idempotencyKey,
      linkedStandardId,
    }: CompletePhasePayload = validationResult.data;

    const rateLimitResult = await fetchInternalMutation(
      internal.apiRateLimits.checkAndIncrementApiRateLimit,
      {
        userId,
        endpoint: "phases/complete",
      },
    );
    if (!rateLimitResult.allowed) {
      return formatRateLimitError(rateLimitResult.windowExpiresAt);
    }

    const serverTimestamp = new Date().toISOString();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const apiAny = api as any;
    const lesson = await fetchQuery(apiAny.api.getLessonBySlugOrId, {
      identifier: lessonIdentifier,
    });
    if (!lesson) {
      return NextResponse.json(
        {
          error: "Lesson not found",
          details: "No lesson exists for the provided identifier",
        },
        { status: 404 },
      );
    }

    const canAccess = await fetchInternalQuery(internal.api.canAccessPhase, {
      userId: userId,
      lessonId: lesson._id as Id<"lessons">,
      phaseNumber,
    });

    if (!canAccess) {
      return NextResponse.json(
        {
          success: false,
          nextPhaseUnlocked: false,
          error: "Cannot complete this phase. Previous phase must be completed first.",
        },
        { status: 403 },
      );
    }

    const phaseContext = await fetchInternalQuery(internal.api.getPhaseContext, {
      lessonId: lesson._id as Id<"lessons">,
      phaseNumber,
    });

    if (!phaseContext) {
      return NextResponse.json(
        {
          error: "Phase not found",
          details: "No versioned phase exists for this lesson and phase number",
        },
        { status: 404 },
      );
    }

    const { phaseId, lessonVersionId } = phaseContext;

    const existingWithKey = await fetchInternalQuery(
      internal.api.getStudentProgressByIdempotencyKey,
      {
        userId: userId,
        idempotencyKey,
      },
    );

    if (existingWithKey) {
      if (existingWithKey.phaseId !== phaseId) {
        return NextResponse.json(
          {
            error: "Idempotency key already used for a different phase",
            details: "This idempotency key has been used for another completion",
          },
          { status: 409 },
        );
      }

      const nextPhaseExists = await fetchInternalQuery(internal.api.checkNextPhaseExists, {
        lessonVersionId,
        phaseNumber,
      });

      return NextResponse.json({
        success: true,
        nextPhaseUnlocked: nextPhaseExists,
        message: "Phase already completed (idempotent request)",
        phaseId,
        completedAt: existingWithKey.completedAt
          ? new Date(existingWithKey.completedAt).toISOString()
          : serverTimestamp,
      });
    }

    const existingProgress = await fetchInternalQuery(internal.api.getStudentProgressByPhase, {
      userId: userId,
      phaseId,
    });

    if (
      existingProgress &&
      existingProgress.idempotencyKey &&
      existingProgress.idempotencyKey !== idempotencyKey
    ) {
      const nextPhaseExists = await fetchInternalQuery(internal.api.checkNextPhaseExists, {
        lessonVersionId,
        phaseNumber,
      });

      return NextResponse.json(
        {
          success: true,
          nextPhaseUnlocked: nextPhaseExists,
          message: `Phase ${phaseNumber} was already completed.`,
          phaseId,
          completedAt: existingProgress.completedAt
            ? new Date(existingProgress.completedAt).toISOString()
            : serverTimestamp,
        },
        { status: 200 },
      );
    }

    const result = await fetchInternalMutation(internal.api.completePhaseMutation, {
      userId: userId,
      phaseId,
      timeSpent,
      idempotencyKey,
      linkedStandardId,
    });

    const nextPhaseUnlocked = await fetchInternalQuery(internal.api.checkNextPhaseExists, {
      lessonVersionId,
      phaseNumber,
    });

    const response: CompletePhaseResponse = {
      success: true,
      nextPhaseUnlocked,
      message: nextPhaseUnlocked
        ? `Phase ${phaseNumber} completed. Phase ${phaseNumber + 1} unlocked.`
        : `Phase ${phaseNumber} completed. This was the final phase.`,
      phaseId,
      completedAt: result.completedAt
        ? new Date(result.completedAt).toISOString()
        : serverTimestamp,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("idempotency_conflict"))
      return NextResponse.json({ error: "This request key is already used." }, { status: 409 });
    if (message.includes("required_activity_incomplete"))
      return NextResponse.json(
        {
          code: "required_activity_incomplete",
          error: "Save and pass each required activity before you complete this phase.",
        },
        { status: 409 },
      );
    if (message.includes("previous_phase_incomplete") || message.includes("phase_unavailable"))
      return NextResponse.json({ error: "This phase is not available." }, { status: 403 });
    console.error("Unexpected error in /api/phases/complete:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
