import { z } from "zod";
import { requirePrecalcStudent as requireStudentRequestClaims } from "@/lib/precalc/request";
import { fetchInternalMutation, internal } from "@/lib/convex/server";

const check = z.strictObject({
  row: z.int().positive(),
  attempt: z.int().positive(),
  answers: z
    .record(z.string().regex(/^[a-zA-Z][a-zA-Z0-9_-]{0,39}$/), z.string().max(240).regex(/\S/))
    .refine((a) => Object.keys(a).length > 0 && Object.keys(a).length <= 12),
});
export async function POST(request: Request) {
  const claims = await requireStudentRequestClaims(request);
  if (claims instanceof Response) return claims;
  const lessonUser = request.headers.get("x-lesson-user");
  if (lessonUser !== null && lessonUser !== claims.sub) return Response.json(null, { status: 401 });
  const body = check.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json(null, { status: 400 });
  try {
    const result = await fetchInternalMutation(internal.precalc.course.submitTransferPractice, {
      learnerId: claims.sub,
      ...body.data,
    });
    return Response.json(result, { status: result ? 200 : 409 });
  } catch {
    return Response.json(null, { status: 503 });
  }
}
