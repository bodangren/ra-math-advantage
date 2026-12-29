import { NextResponse } from "next/server";
import { requirePrecalcStudent as requireStudentRequestClaims } from "@/lib/precalc/request";
import { fetchInternalMutation, internal } from "@/lib/convex/server";
export async function POST(request: Request) {
  const claims = await requireStudentRequestClaims(request);
  if (claims instanceof Response) return claims;
  if (request.headers.get("x-lesson-user") !== claims.sub)
    return NextResponse.json({ error: "Sign in with the same account." }, { status: 401 });
  const body = await request.json().catch(() => null);
  const idempotencyKey = request.headers.get("Idempotency-Key")?.trim();
  if (
    (idempotencyKey !== undefined && (!idempotencyKey || idempotencyKey.length > 128)) ||
    typeof body?.phaseId !== "string" ||
    typeof body?.response !== "string" ||
    !body.response.trim() ||
    body.response.length > 10000
  )
    return NextResponse.json({ error: "Invalid response" }, { status: 400 });
  try {
    const id = await fetchInternalMutation(internal.precalc.course.saveResponse, {
      learnerId: claims.sub,
      phaseId: body.phaseId,
      response: body.response,
      ...(idempotencyKey && { idempotencyKey }),
    });
    if (id === "idempotency_conflict") return NextResponse.json({ error: id }, { status: 409 });
    if (id === null)
      return NextResponse.json(
        { error: "This lesson version is no longer available." },
        { status: 409 },
      );
    return NextResponse.json({ id });
  } catch {
    return NextResponse.json({ error: "Could not save response" }, { status: 400 });
  }
}
