import { requiresObservation } from "@/lib/activities/student-grading-guide";
import { after, NextResponse } from "next/server";
import { z } from "zod";
import { applyWorkbookStarter } from "@/convex/workbookReview";
import { spreadsheetCellSchema } from "@/lib/schemas/spreadsheet-responses";
import {
  requireActiveRequestSessionClaims,
  requireActiveStudentRequestClaims,
} from "@/lib/auth/server";
import { fetchInternalQuery, fetchInternalMutation, internal } from "@/lib/convex/server";
import {
  validateSpreadsheetData,
  validateSubmission,
} from "@/lib/activities/spreadsheet-validation";
import {
  buildSpreadsheetEvaluatorSubmission,
  workbookEntryError,
} from "@/lib/activities/spreadsheet-practice";
import { generateAiFeedback } from "@/lib/ai/spreadsheet-feedback";

import { proposeWorkbookGrade } from "@/lib/ai/workbook-grade";
import { spreadsheetActivityPropsSchemas } from "@/lib/schemas/activities-spreadsheet";

const spreadsheetEvaluatorPropsSchema = spreadsheetActivityPropsSchemas["spreadsheet-evaluator"];

const requestSchema = z.object({
  attemptNumber: z.number().int().nonnegative().optional(),
  spreadsheetData: z.array(z.array(spreadsheetCellSchema.required({ value: true }))),
});

type RequestPayload = z.infer<typeof requestSchema>;

/**
 * Fetches submission history for a spreadsheet activity.
 *
 * @param request - The incoming request with session cookie and optional
 *   studentId query param for teacher/admin cross-student access.
 * @param params - Route params containing the activityId string.
 * @returns A JSON response with submission data, attempts, and validation results.
 * @throws Returns 400 for invalid IDs, 403 for forbidden access, 500 on errors.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ activityId: string }> },
) {
  try {
    const { activityId } = await params;
    if (!activityId?.trim()) {
      return NextResponse.json({ error: "Invalid activity ID format" }, { status: 400 });
    }

    const requestedStudentId = new URL(request.url).searchParams.get("studentId");
    if (requestedStudentId !== null && requestedStudentId.trim().length === 0) {
      return NextResponse.json({ error: "Invalid student ID format" }, { status: 400 });
    }

    const claims = await requireActiveRequestSessionClaims(request);
    if (claims instanceof Response) {
      return claims;
    }

    const requesterId = claims.sub;

    const requesterProfile = await fetchInternalQuery(internal.activities.getProfileByUserId, {
      userId: requesterId as never,
    });

    if (!requesterProfile?.role) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    let targetStudentId = requesterId;
    if (requestedStudentId && requestedStudentId !== requesterId) {
      if (requesterProfile.role !== "teacher" && requesterProfile.role !== "admin") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }

      const targetProfile = await fetchInternalQuery(internal.activities.getProfileById, {
        profileId: requestedStudentId as never,
      });

      if (
        !targetProfile ||
        targetProfile.role !== "student" ||
        targetProfile.organizationId !== requesterProfile.organizationId
      ) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }

      targetStudentId = requestedStudentId;
    }

    const response = await fetchInternalQuery(internal.workbookDrafts.getSpreadsheetResponse, {
      requesterId: requesterId as never,
      studentId: targetStudentId as never,
      activityId: activityId as never,
    });

    if (!response) {
      return NextResponse.json({ error: "Spreadsheet response not found" }, { status: 404 });
    }

    return NextResponse.json({
      readOnly: true,
      activityId,
      studentId: response.studentId,
      spreadsheetData: response.spreadsheetData,
      draftData: response.draftData,
      draftRevision: response.draftRevision,
      isCompleted: response.isCompleted,
      attempts: response.attempts,
      attemptHistory: response.attemptHistory,
      review: response.review,
      maxAttempts: response.maxAttempts,
      retestOpen: response.retestOpen,
      lastValidationResult: response.lastValidationResult,
      submittedAt: response.submittedAt,
      updatedAt: response.updatedAt,
    });
  } catch (error) {
    console.error("Spreadsheet replay retrieval error:", error);
    return NextResponse.json({ error: "Failed to load spreadsheet replay" }, { status: 500 });
  }
}

/**
 * Submits a final spreadsheet submission with optional AI feedback.
 *
 * @param request - The incoming request with session cookie and JSON body
 *   containing spreadsheetData (2D array of cell values).
 * @param params - Route params containing the activityId string.
 * @returns A JSON response with validation results, attempt info, and
 *   optional AI feedback and mastery update.
 * @throws Returns 400/422 for validation errors, 404 if not found, 500 on errors.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ activityId: string }> },
) {
  try {
    const { activityId } = await params;

    if (!activityId?.trim()) {
      return NextResponse.json({ error: "Invalid activity ID format" }, { status: 400 });
    }

    const claimsOrResponse = await requireActiveStudentRequestClaims(request);
    if (claimsOrResponse instanceof Response) {
      return claimsOrResponse;
    }

    const userId = claimsOrResponse.sub;

    let payload: RequestPayload;
    try {
      const body = await request.json();
      const parsed = requestSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          {
            error: "Invalid payload",
            details: parsed.error.flatten().fieldErrors,
          },
          { status: 400 },
        );
      }
      payload = parsed.data;
    } catch {
      return NextResponse.json({ error: "Unable to parse request body" }, { status: 400 });
    }

    const activity = await fetchInternalQuery(internal.activities.getActivityForValidation, {
      activityId: activityId as never,
    });

    if (!activity) {
      return NextResponse.json({ error: "Activity not found" }, { status: 404 });
    }

    if (activity.componentKey !== "spreadsheet-evaluator") {
      return NextResponse.json(
        { error: "Activity configuration is not a spreadsheet evaluator" },
        { status: 422 },
      );
    }

    const parsedEvaluatorProps = spreadsheetEvaluatorPropsSchema.safeParse(activity.props);
    if (!parsedEvaluatorProps.success) {
      return NextResponse.json(
        {
          error: "Activity configuration is invalid",
          details: parsedEvaluatorProps.error.flatten().fieldErrors,
        },
        { status: 422 },
      );
    }

    const { teacherReview, rubric, initialData, sheets, targetCells } = parsedEvaluatorProps.data;
    if (sheets && initialData && !validateSpreadsheetData(initialData, sheets).isValid) {
      return NextResponse.json(
        { error: "The assigned workbook contains an invalid formula." },
        { status: 422 },
      );
    }
    if (teacherReview) {
      if (payload.attemptNumber === undefined)
        return NextResponse.json({ error: "Include the current attempt number." }, { status: 400 });
      const normalized = applyWorkbookStarter(payload.spreadsheetData, initialData);
      if (!normalized)
        return NextResponse.json(
          { error: "Use the assigned workbook and locked values." },
          { status: 400 },
        );
      const entryError = workbookEntryError(normalized, initialData);
      if (entryError) return NextResponse.json({ error: entryError }, { status: 422 });
      payload.spreadsheetData = normalized;
    }
    const sanitizationResult = sheets
      ? validateSpreadsheetData(payload.spreadsheetData, sheets)
      : validateSpreadsheetData(payload.spreadsheetData);
    if (!sanitizationResult.isValid)
      return NextResponse.json({ error: sanitizationResult.error }, { status: 400 });
    const validationResult = sheets
      ? validateSubmission(payload.spreadsheetData, targetCells, sheets)
      : validateSubmission(payload.spreadsheetData, targetCells);

    const idempotencyKey = request.headers.get("Idempotency-Key")?.trim();
    if (!idempotencyKey)
      return NextResponse.json({ error: "A submission request key is required." }, { status: 400 });
    const submissionData = buildSpreadsheetEvaluatorSubmission({
      activityId,
      templateId: parsedEvaluatorProps.data.templateId,
      instructions: parsedEvaluatorProps.data.instructions,
      targetCells,
      spreadsheetData: payload.spreadsheetData,
      validationResult,
      mode: "assessment",
    });
    const { attemptId, attemptNumber, review, replayed, gradingInstructions } =
      await fetchInternalMutation(internal.activities.submitSpreadsheet, {
        userId: userId as never,
        activityId: activityId as never,
        spreadsheetData: payload.spreadsheetData,
        activityUpdatedAt: activity.updatedAt,
        rubric: teacherReview ? rubric : undefined,
        attemptNumber: teacherReview ? payload.attemptNumber : undefined,
        isCompleted: !teacherReview && validationResult.isComplete,
        validationResult,
        idempotencyKey,
        submissionData: { ...submissionData, mode: "assessment" },
      });

    if (review) {
      if (!replayed && rubric && initialData && !requiresObservation(rubric)) {
        // The saved attempt is the receipt. A slow model must not hold up the next phase.
        try {
          after(async () => {
            try {
              const proposal = await proposeWorkbookGrade({
                instructions: gradingInstructions ?? parsedEvaluatorProps.data.instructions,
                initialData,
                rubric,
                sheets,
                spreadsheetData: payload.spreadsheetData,
                validationResult,
              });
              if (proposal?.servedModel)
                await fetchInternalMutation(internal.activities.saveWorkbookProposal, {
                  attemptId,
                  ...proposal,
                });
            } catch {
              // A failed proposal leaves the saved attempt available for manual grading.
            }
          });
        } catch {
          // A runtime without background work can still issue the receipt.
        }
      }
      return NextResponse.json({
        success: true,
        attemptId,
        attemptNumber,
        isComplete: review.status === "final",
        review,
      });
    }

    let aiFeedback;
    try {
      aiFeedback = await generateAiFeedback({
        spreadsheetData: payload.spreadsheetData,
        validationResult,
        targetCells,
        activityName:
          ((activity as Record<string, unknown>)?.displayName as string) ||
          "Business Math Spreadsheet Activity",
      });
    } catch {
      aiFeedback = null;
    }

    if (aiFeedback) {
      try {
        await fetchInternalMutation(internal.activities.updateAttemptWithAiFeedback, {
          attemptId: attemptId as never,
          aiFeedback,
        });
      } catch (error) {
        console.error("Optional feedback save failed", error);
        aiFeedback = null;
      }
    }

    return NextResponse.json({
      success: true,
      isComplete: validationResult.isComplete,
      feedback: validationResult.feedback,
      attemptNumber,
      attemptId,
      aiFeedback,
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes("workbook_teacher_required"))
      return NextResponse.json(
        { error: "Save your draft. Ask your teacher to add you to the class before you submit." },
        { status: 422 },
      );
    if (error instanceof Error && error.message.includes("stale_attempt"))
      return NextResponse.json(
        { error: "A newer submission exists. Reload the workbook." },
        { status: 409 },
      );
    if (error instanceof Error && error.message.includes("activity_changed")) {
      return NextResponse.json(
        { error: "The activity changed. Reload it before you submit." },
        { status: 409 },
      );
    }
    if (error instanceof Error && error.message.includes("idempotency_conflict")) {
      return NextResponse.json(
        { error: "This request key was used for different work." },
        { status: 409 },
      );
    }
    if (error instanceof Error && error.message.includes("Maximum attempts")) {
      return NextResponse.json(
        { error: "You have used all submission attempts for this activity." },
        { status: 409 },
      );
    }
    console.error("Spreadsheet submission error:", error);
    return NextResponse.json({ error: "Unexpected error during submission" }, { status: 500 });
  }
}
