import { ConvexError } from "convex/values";
import { z } from "zod";
import { requireStudentRequestClaims } from "@/lib/auth/server";
import { fetchInternalMutation, internal } from "@/lib/convex/server";

const lesson = z.strictObject({
  courseKey: z.enum(["im1", "im2"]),
  lessonSlug: z
    .string()
    .max(48)
    .regex(/^module-[1-9]\d*-lesson-[1-9]\d*$/),
});
const submission = z.union([
  lesson.extend({
    ordinal: z.number().int().nonnegative(),
    answer: z.string().min(1).max(128),
    prompt: z.string().min(1).max(2048).optional(),
  }),
  lesson.extend({ phaseNumber: z.number().int().positive().max(32) }),
]);
export async function POST(request: Request) {
  const claims = await requireStudentRequestClaims(request);
  if (claims instanceof Response) return claims;
  if (request.headers.get("x-lesson-user") !== claims.sub)
    return Response.json({ error: "Sign in with the same account." }, { status: 401 });
  const parsed = submission.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return Response.json({ error: "Check the submitted answer." }, { status: 400 });
  const args = { ...parsed.data, profileId: claims.sub };
  try {
    if ("phaseNumber" in args) {
      await fetchInternalMutation(internal.integrated.completeReading, args);
      return Response.json({ complete: true });
    }
    // A page left open before the IM2 13.3 correction sends no prompt and has a different key.
    if (args.courseKey === "im2" && args.lessonSlug === "module-13-lesson-3" && !args.prompt)
      return Response.json({ error: "This question changed. Reload the lesson." }, { status: 409 });
    const state = await fetchInternalMutation(internal.integrated.submit, args);
    return Response.json({ state });
  } catch (error) {
    if (error instanceof ConvexError) {
      if (error.data === "stale")
        return Response.json(
          { error: "This attempt changed. Reload the lesson." },
          { status: 409 },
        );
      if (error.data === "fraction")
        return Response.json(
          { error: "Enter a fraction with a nonzero denominator." },
          { status: 400 },
        );
      if (error.data === "invalid")
        return Response.json(
          { error: "Enter a number or a fraction with a nonzero denominator." },
          { status: 400 },
        );
      if (error.data === "unavailable")
        return Response.json(
          { error: "Ask your teacher to check your enrollment and lesson assignment." },
          { status: 403 },
        );
    }
    return Response.json(
      { error: "Could not confirm the save. Reload the lesson before you try again." },
      { status: 503 },
    );
  }
}
