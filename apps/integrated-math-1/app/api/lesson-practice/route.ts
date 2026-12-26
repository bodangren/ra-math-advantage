import { ConvexError } from "convex/values";
import { z } from "zod";
import { numericAnswer } from "@math-platform/practice-core";
import type { Id } from "@/convex/_generated/dataModel";
import { requireRequestSessionClaims } from "@/lib/auth/server";
import { fetchInternalMutation, fetchInternalQuery, internal } from "@/lib/convex/server";
import {
  checkpointReview,
  lessonPractice,
  practiceAnswerCorrect,
  practiceQuestion,
} from "@/lib/lesson-practice";

const preview = z.strictObject({
  slug: z
    .string()
    .max(48)
    .regex(/^module-[1-9]\d*-lesson-[1-9]\d*$/),
  stage: z.enum(["checkpoint", "step", "retry"]),
  prompt: z.string().min(1).max(1024),
  usedHint: z.literal(true).optional(),
  answer: z.string().max(128),
});

const submission = preview.omit({ usedHint: true }).extend({
  assignment: z.string().min(1).max(100).optional(),
  attemptNumber: z.number().int().nonnegative(),
  position: z.number().int().min(0).max(5),
});

// This is a self-check. A prompted response cannot serve as independent evidence.
export async function POST(request: Request) {
  const claims = await requireRequestSessionClaims(request);
  if (claims instanceof Response) return claims;
  const lessonUser = request.headers.get("x-lesson-user");
  if (lessonUser !== null && lessonUser !== claims.sub)
    return Response.json({ error: "Sign in with the same account." }, { status: 401 });
  const body: unknown = await request.json().catch(() => null);
  if (claims.role === "student") {
    const saved = submission.safeParse(body);
    if (!saved.success || numericAnswer(saved.data.answer) === undefined)
      return Response.json(
        {
          error: "Check the question and enter a number or a fraction with a nonzero denominator.",
        },
        { status: 400 },
      );
    try {
      const practice = await fetchInternalMutation(internal.student.submitLessonPractice, {
        userId: claims.sub as Id<"profiles">,
        ...saved.data,
      });
      return Response.json({ practice });
    } catch (error) {
      if (error instanceof ConvexError) {
        if (error.data === "stale")
          return Response.json(
            { error: "Reload the lesson before you continue." },
            { status: 409 },
          );
        if (error.data === "invalid")
          return Response.json({ error: "Check your answer." }, { status: 400 });
        if (error.data === "unavailable")
          return Response.json({ error: "This practice is unavailable." }, { status: 404 });
      }
      return Response.json({ error: "Could not save your answer. Try again." }, { status: 503 });
    }
  }
  if (claims.role !== "teacher" && claims.role !== "admin")
    return Response.json({ error: "Staff access is required." }, { status: 403 });
  const parsed = preview.safeParse(body);
  const value = parsed.success ? numericAnswer(parsed.data.answer) : undefined;
  if (
    !parsed.success ||
    value === undefined ||
    (parsed.data.stage === "checkpoint" && parsed.data.usedHint)
  )
    return Response.json(
      { error: "Enter a number or a fraction with a nonzero denominator." },
      { status: 400 },
    );
  const { slug, stage, prompt } = parsed.data;
  const lesson = await fetchInternalQuery(internal.student.getPublishedLesson, {
    userId: claims.sub as Id<"profiles">,
    slug,
  });
  const item = lessonPractice(slug, lesson);
  if (!item || !lesson?.staff)
    return Response.json({ error: "This practice is unavailable." }, { status: 404 });
  const { review } = item;
  const task = practiceQuestion(item, stage, prompt);
  if (prompt !== task.prompt)
    return Response.json({ error: "The question changed. Reload this lesson." }, { status: 409 });
  const correct = practiceAnswerCorrect(task, parsed.data.answer, value);
  if (!correct && stage === "checkpoint") {
    const followUp = checkpointReview(review, parsed.data.answer);
    return Response.json({
      correct,
      feedback: followUp.title,
      next: { stage: "step", prompt: followUp.step.prompt, source: followUp.source },
    });
  }
  if ((correct || parsed.data.usedHint) && stage === "step")
    return Response.json({
      correct,
      feedback: task.explanation,
      next: { stage: "retry", prompt: review.retry.prompt },
    });
  return Response.json({
    correct,
    feedback: correct || parsed.data.usedHint ? task.explanation : task.hint,
  });
}
