import { NextResponse } from "next/server";
import { z } from "zod";
import { spreadsheetCellSchema } from "@/lib/schemas/spreadsheet-responses";
import { requireActiveStudentRequestClaims } from "@/lib/auth/server";
import { fetchInternalQuery, fetchInternalMutation, internal } from "@/lib/convex/server";

const draftSchema = z.object({
  draftData: z.array(z.array(spreadsheetCellSchema.required({ value: true }))),
  draftRevision: z.number().int().nonnegative().optional(),
  attemptNumber: z.number().int().nonnegative().optional(),
});

/**
 * Fetches the latest draft for a spreadsheet activity.
 *
 * @param request - The incoming request with session cookie.
 * @param params - Route params containing the activityId string.
 * @returns A JSON response with draftData and updatedAt, or null if no draft exists.
 * @throws Returns 400 for invalid IDs, 500 on internal errors.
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

    const claimsOrResponse = await requireActiveStudentRequestClaims(request);
    if (claimsOrResponse instanceof Response) {
      return claimsOrResponse;
    }

    const userId = claimsOrResponse.sub;

    const response = await fetchInternalQuery(internal.workbookDrafts.getSpreadsheetDraft, {
      userId: userId as never,
      activityId: activityId as never,
    });

    if (!response?.draftData) {
      return NextResponse.json({ draftData: null });
    }

    return NextResponse.json({
      draftData: response.draftData,
      updatedAt: response.updatedAt,
    });
  } catch (error) {
    console.error("Draft retrieval error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/**
 * Creates or updates a draft submission for a spreadsheet activity.
 *
 * @param request - The incoming request with session cookie and JSON body
 *   containing draftData (2D array of cell values).
 * @param params - Route params containing the activityId string.
 * @returns A JSON response with success flag and updatedAt timestamp.
 * @throws Returns 400 for invalid payload, 500 on internal errors.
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

    let payload: z.infer<typeof draftSchema>;
    try {
      const body = await request.json();
      const parsed = draftSchema.safeParse(body);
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
      return NextResponse.json(
        {
          error: "Unable to parse request body",
        },
        { status: 400 },
      );
    }

    const result = await fetchInternalMutation(internal.workbookDrafts.saveSpreadsheetDraft, {
      userId: userId as never,
      activityId: activityId as never,
      ...payload,
    });

    return NextResponse.json({
      success: true,
      updatedAt: result.updatedAt,
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes("stale_draft"))
      return NextResponse.json(
        { error: "A newer draft or submission exists. Reload to see it." },
        { status: 409 },
      );
    if (error instanceof Error && error.message.includes("invalid_workbook"))
      return NextResponse.json(
        { error: "Use the assigned workbook and locked values." },
        { status: 400 },
      );
    console.error("Draft save error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
