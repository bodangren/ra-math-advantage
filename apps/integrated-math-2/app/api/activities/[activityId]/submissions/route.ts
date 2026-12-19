import { NextResponse } from "next/server";
import { z } from "zod";
import { ConvexError } from "convex/values";
import { requireRequestSessionClaims } from "@/lib/auth/server";
import { fetchInternalMutation, internal } from "@/lib/convex/server";
import type { Id } from "@/convex/_generated/dataModel";

const legacyBodySchema = z
  .object({
    rawResponse: z.string().max(128),
    hintsUsed: z.number().int().nonnegative(),
    revealStepsSeen: z.number().int().nonnegative(),
  })
  .strict();
const triangleBodySchema = z
  .object({
    answers: z.record(z.string().min(1), z.string().max(128)),
    hintsUsed: z.number().int().nonnegative(),
    revealStepsSeen: z.number().int().nonnegative(),
  })
  .strict();
const independentBodySchema = legacyBodySchema.extend({
  attemptNumber: z.number().int().positive(),
  prompt: z.string().min(1).max(300),
});
const bodySchema = z.union([legacyBodySchema, independentBodySchema, triangleBodySchema]);
export async function POST(request: Request, context: { params: Promise<{ activityId: string }> }) {
  const claims = await requireRequestSessionClaims(request);
  if (claims instanceof Response) return claims;
  if (claims.role !== "student")
    return NextResponse.json({ error: "Student access is required." }, { status: 403 });
  const key = request.headers.get("Idempotency-Key")?.trim();
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!key || key.length > 80 || !parsed.success)
    return NextResponse.json({ error: "Check the submitted answer." }, { status: 400 });
  const { activityId } = await context.params;
  try {
    return NextResponse.json(
      await fetchInternalMutation(internal.activities.submitBoundedPractice, {
        userId: claims.sub as Id<"profiles">,
        activityId: activityId as Id<"activities">,
        idempotencyKey: key,
        ...parsed.data,
      }),
    );
  } catch (error) {
    const message =
      error instanceof ConvexError && typeof error.data === "string"
        ? error.data
        : error instanceof Error
          ? error.message
          : "";
    if (message.includes("stale_question"))
      return NextResponse.json(
        { error: "Reload practice to get the current problem." },
        { status: 409 },
      );
    if (message.includes("idempotency_conflict"))
      return NextResponse.json(
        { error: "This attempt conflicts with the saved response." },
        { status: 409 },
      );
    if (message.includes("inactive_student"))
      return NextResponse.json({ error: "Student access is required." }, { status: 403 });
    if (
      message.includes("unpublished_curriculum") ||
      message.includes("unsupported_activity") ||
      message.includes("invalid_submission")
    )
      return NextResponse.json({ error: "This activity is not available." }, { status: 400 });
    return NextResponse.json({ error: "Could not save your work. Try again." }, { status: 503 });
  }
}
