import { NextResponse } from "next/server";
import { z } from "zod";
import { ConvexError } from "convex/values";
import { requireRequestSessionClaims } from "@/lib/auth/server";
import { fetchInternalMutation, internal } from "@/lib/convex/server";
import type { Id } from "@/convex/_generated/dataModel";
const assignmentId = z
  .string()
  .regex(/^[a-zA-Z0-9_-]{1,100}$/)
  .optional();
const input = z.discriminatedUnion("operation", [
  z.object({
    operation: z.literal("review"),
    assignmentId,
    phaseId: z.string().min(1).max(100),
    submissionId: z.string().min(1).max(100),
    position: z.number().int().min(0).max(3),
    prompt: z.string().min(1).max(512),
    answer: z.string().max(128),
  }),
  z.object({
    operation: z.literal("complete"),
    assignmentId,
    phaseId: z.string().min(1).max(100),
  }),
  z.object({
    operation: z.literal("submit"),
    assignmentId,
    phaseId: z.string().min(1).max(100),
    activityId: z.string().min(1).max(100),
    answer: z.string().max(128),
    submissionKey: z.string().min(1).max(80),
  }),
]);
export async function POST(request: Request) {
  const claims = await requireRequestSessionClaims(request);
  if (claims instanceof Response) return claims;
  const lessonUser = request.headers.get("x-lesson-user");
  if (lessonUser !== null && lessonUser !== claims.sub)
    return NextResponse.json({ error: "Sign in with the same account." }, { status: 401 });
  if (claims.role !== "student")
    return NextResponse.json({ error: "Student access is required." }, { status: 403 });
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: "Check the submitted answer." }, { status: 400 });
  const args = {
    userId: claims.sub as Id<"profiles">,
    ...(parsed.data.assignmentId
      ? { assignmentId: parsed.data.assignmentId as Id<"class_lessons"> }
      : {}),
    phaseId: parsed.data.phaseId as Id<"phase_versions">,
  };
  try {
    if (parsed.data.operation === "review") {
      const { submissionId, position, prompt, answer } = parsed.data;
      return NextResponse.json(
        await fetchInternalMutation(internal.learning.submitReview, {
          ...args,
          submissionId: submissionId as Id<"activity_submissions">,
          position,
          prompt,
          answer,
        }),
      );
    }
    if (parsed.data.operation === "complete") {
      await fetchInternalMutation(internal.learning.completePhase, args);
      return NextResponse.json({ success: true });
    }
    return NextResponse.json(
      await fetchInternalMutation(internal.learning.submitAnswer, {
        ...args,
        activityId: parsed.data.activityId as Id<"activities">,
        answer: parsed.data.answer,
        submissionKey: parsed.data.submissionKey,
      }),
    );
  } catch (error) {
    if (
      error instanceof ConvexError &&
      (error.data === "not_allowed" || error.data === "not_available")
    )
      return NextResponse.json(
        {
          error: "This assignment is unavailable. Open My lessons to check your class and lesson.",
        },
        { status: 403 },
      );
    if (
      error instanceof ConvexError &&
      (error.data === "replay_conflict" || error.data === "phase_completed")
    )
      return NextResponse.json(
        { error: "Your saved work has changed. Reload the lesson before you continue." },
        { status: 409 },
      );
    if (error instanceof ConvexError && error.data === "complete_practice")
      return NextResponse.json(
        {
          error:
            "Submit a correct answer to complete this phase. Your latest checkpoint answer must be correct.",
        },
        { status: 400 },
      );
    if (error instanceof ConvexError && error.data === "invalid_answer")
      return NextResponse.json(
        { error: "Check the answer format. A fraction must have a nonzero denominator." },
        { status: 400 },
      );
    return NextResponse.json(
      {
        error:
          error instanceof ConvexError
            ? "Complete the required work before you continue."
            : "Could not save your work. Try again.",
      },
      { status: error instanceof ConvexError ? 400 : 503 },
    );
  }
}
