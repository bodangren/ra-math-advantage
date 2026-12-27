import { z } from "zod";
import { requirePrecalcStudent as requireStudentRequestClaims } from "@/lib/precalc/request";
import { fetchInternalMutation, internal } from "@/lib/convex/server";

const label = z.string().max(128).regex(/\S/);
const step = z.strictObject({ prompt: z.string().max(512).regex(/\S/), choice: label });
const check = z.strictObject({
  row: z.int().positive(),
  attempt: z.int().positive(),
  submissionId: label,
  title: label,
  responses: z
    .array(step)
    .min(2)
    .max(5)
    .refine((answers) => new Set(answers.map((a) => a.prompt)).size === answers.length),
});

export async function POST(request: Request) {
  try {
    const claims = await requireStudentRequestClaims(request);
    if (claims instanceof Response) return claims;
    const lessonUser = request.headers.get("x-lesson-user");
    if (lessonUser !== null && lessonUser !== claims.sub)
      return Response.json(null, { status: 401 });
    const type = request.headers.get("content-type")?.split(";", 1)[0]?.trim().toLowerCase();
    if (type !== "application/json") return Response.json(null, { status: 400 });
    const body = check.safeParse(await request.json().catch(() => null));
    if (!body.success) return Response.json(null, { status: 400 });
    const result = await fetchInternalMutation(internal.precalc.course.shareTransferSteps, {
      learnerId: claims.sub,
      ...body.data,
    });
    return Response.json(result, { status: result ? 200 : 409 });
  } catch {
    return Response.json(null, { status: 503 });
  }
}
