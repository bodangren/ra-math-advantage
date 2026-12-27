import { z } from "zod";
import { requireStudentRequestClaims } from "@/lib/auth/server";
import { fetchInternalMutation, internal } from "@/lib/convex/server";

const submission = z.strictObject({
  courseKey: z.enum(["im1", "im2", "im3", "precalc"]),
  pair: z.string().regex(/^\d{1,5}>\d{1,5}$/),
  stage: z.enum(["check", "practice", "retry"]),
  answers: z.array(z.string().trim().min(1).max(100)).min(1).max(4),
  attemptId: z.string().trim().min(1).max(100),
});
export async function POST(request: Request) {
  const claims = await requireStudentRequestClaims(request);
  if (claims instanceof Response) return claims;
  if (request.headers.get("x-lesson-user") !== claims.sub)
    return Response.json({ error: "Sign in with the same account." }, { status: 401 });
  const body = submission.safeParse(await request.json().catch(() => null));
  const result =
    body.success &&
    (await fetchInternalMutation(internal.study.savePrerequisite, {
      userId: claims.sub,
      ...body.data,
    }));
  return result
    ? Response.json(result)
    : Response.json({ error: "Check your answers and course access." }, { status: 400 });
}
