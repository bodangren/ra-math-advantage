import { z } from "zod";
import { requireStudentRequestClaims } from "@/lib/auth/server";
import { fetchInternalMutation, internal } from "@/lib/convex/server";

const bodySchema = z.object({ code: z.string().trim().min(1).max(80) }).strict();
const error = (message: string, status: number) =>
  Response.json({ error: message }, { status, headers: { "Cache-Control": "no-store" } });

/** The signed-in student enters the join code of a class. */
export async function POST(request: Request) {
  const claims = await requireStudentRequestClaims(request);
  if (claims instanceof Response) return claims;
  if (request.headers.get("origin") !== new URL(request.url).origin)
    return error("Open Settings and try again.", 403);
  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return error("Enter the class code.", 400);
  try {
    const result = await fetchInternalMutation(internal.auth.joinClass, {
      studentProfileId: claims.sub,
      code: body.data.code,
    });
    if (!result.ok) return error("This code does not work. Ask your teacher for a new code.", 409);
    return Response.json(
      { className: result.className, courseKey: result.courseKey },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return error("Could not join the class. Try again.", 503);
  }
}
