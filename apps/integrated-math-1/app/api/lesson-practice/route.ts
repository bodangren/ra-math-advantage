import { z } from "zod";
import { numericAnswer } from "@math-platform/practice-core";
import type { Id } from "@/convex/_generated/dataModel";
import { requireRequestSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { lessonPractice } from "@/lib/lesson-practice";

const input = z.strictObject({
  slug: z
    .string()
    .max(48)
    .regex(/^module-[1-9]\d*-lesson-[1-9]\d*$/),
  stage: z.enum(["checkpoint", "step", "retry"]),
  prompt: z.string().min(1).max(1024),
  usedHint: z.literal(true).optional(),
  answer: z.string().max(128),
});

// This is a self-check. A prompted response cannot serve as independent evidence.
export async function POST(request: Request) {
  const claims = await requireRequestSessionClaims(request);
  if (claims instanceof Response) return claims;
  const parsed = input.safeParse(await request.json().catch(() => null));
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
  if (!item) return Response.json({ error: "This practice is unavailable." }, { status: 404 });
  const { checkpoint, review } = item;
  const task = stage === "checkpoint" ? checkpoint : review[stage];
  if (prompt !== task.prompt)
    return Response.json({ error: "The question changed. Reload this lesson." }, { status: 409 });
  const correct = Math.abs(value - task.answer) <= 1e-9;
  if (!correct && stage === "checkpoint")
    return Response.json({
      correct,
      feedback: review.title,
      next: { stage: "step", prompt: review.step.prompt, source: review.source },
    });
  if ((correct || parsed.data.usedHint) && stage === "step")
    return Response.json({
      correct,
      feedback: task.explanation,
      next: { stage: "retry", prompt: review.retry.prompt },
    });
  return Response.json({
    correct,
    feedback:
      correct || parsed.data.usedHint
        ? task.explanation
        : "hint" in task
          ? task.hint
          : review.title,
  });
}
