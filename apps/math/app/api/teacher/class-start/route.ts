import { z } from "zod";
import { requireTeacherRequestClaims } from "@/lib/auth/server";
import { fetchInternalMutation, internal } from "@/lib/convex/server";

const bodySchema = z.strictObject({
  classId: z.string().trim().min(1).max(64),
  startUnit: z.number().int().min(1).max(20),
});

function error(message: string, status: number) {
  return Response.json({ error: message }, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const claims = await requireTeacherRequestClaims(request);
  if (claims instanceof Response) return claims;
  if (request.headers.get("origin") !== new URL(request.url).origin)
    return error("Open the class start page and try again.", 403);
  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return error("Check the class and try again.", 400);
  try {
    const changed = await fetchInternalMutation(internal.classStart.setClassStart, {
      teacherId: claims.sub,
      ...body.data,
    });
    return changed === true
      ? Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } })
      : error("Could not change this class. Select one of your open classes.", 403);
  } catch {
    return error("Could not confirm the change. Reload the page.", 503);
  }
}
