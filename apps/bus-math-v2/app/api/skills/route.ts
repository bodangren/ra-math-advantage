import { z } from "zod";
import type { Id } from "@/convex/_generated/dataModel";
import {
  requireActiveStudentRequestClaims,
  requireActiveTeacherRequestClaims,
} from "@/lib/auth/server";
import { fetchInternalQuery, fetchInternalMutation, internal } from "@/lib/convex/server";

export const dynamic = "force-dynamic";

function reply(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const student = params.get("studentId");
  const claims =
    student === null
      ? await requireActiveStudentRequestClaims(request)
      : await requireActiveTeacherRequestClaims(request);
  if (claims instanceof Response) return claims;
  const unit = Number(params.get("unit"));
  if (!Number.isInteger(unit) || unit < 1 || unit > 8 || student === "")
    return reply({ error: "Select a student and a unit." }, 400);
  try {
    const view = await fetchInternalQuery(internal.student.getSkillProgress, {
      studentId: (student ?? claims.sub) as Id<"profiles">,
      ...(student === null ? {} : { teacherId: claims.sub as Id<"profiles"> }),
      unit,
      now: Date.now(),
      enabled: process.env.BM2_SKILL_REVIEWS === "enabled",
    });
    return view ? reply(view) : reply({ error: "This student is unavailable." }, 403);
  } catch {
    return reply({ error: "The app could not load skill progress." }, 503);
  }
}

const responseSchema = z.strictObject({
  nodeId: z.string().min(1).max(100),
  ordinal: z.number().int().min(1).max(1_000_000),
  choice: z.number().int().min(0).max(3),
});
export async function POST(request: Request) {
  const claims = await requireActiveStudentRequestClaims(request);
  if (claims instanceof Response) return claims;
  if (process.env.BM2_SKILL_REVIEWS !== "enabled")
    return reply({ error: "Skill practice is off." }, 403);
  const parsed = responseSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return reply({ error: "Select one answer for this question." }, 400);
  try {
    const result = await fetchInternalMutation(internal.student.recordSkillReview, {
      studentId: claims.sub as Id<"profiles">,
      ...parsed.data,
    });
    return result
      ? reply(result)
      : reply({ error: "This question is unavailable. Reload your skills." }, 409);
  } catch {
    return reply({ error: "The app could not confirm your answer. Try again." }, 503);
  }
}
