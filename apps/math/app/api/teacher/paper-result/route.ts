import { z } from "zod";
import { requireTeacherRequestClaims } from "@/lib/auth/server";
import { fetchInternalMutation, internal } from "@/lib/convex/server";
import { isCourseKey } from "@/lib/courses/registry";

const bodySchema = z.strictObject({
  studentId: z.string().trim().min(1).max(64),
  courseKey: z.string().refine(isCourseKey),
  skillId: z.string().trim().min(1).max(180),
  recorded: z.number().int().min(0).max(1000),
  paperTask: z.enum(["first", "second"]).optional(),
  correct: z.boolean(),
});

function error(message: string, status: number) {
  return Response.json({ error: message }, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const claims = await requireTeacherRequestClaims(request);
  if (claims instanceof Response) return claims;
  if (request.headers.get("origin") !== new URL(request.url).origin)
    return error("Open the student page and try again.", 403);
  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return error("Check the result and try again.", 400);
  try {
    const saved = await fetchInternalMutation(internal.teacher.recordPaperResult, {
      teacherId: claims.sub,
      ...body.data,
    });
    return saved === true
      ? Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } })
      : error("The result was not saved. Reload the page to see the current skills.", 409);
  } catch {
    return error("Could not confirm the result. Reload the page.", 503);
  }
}
