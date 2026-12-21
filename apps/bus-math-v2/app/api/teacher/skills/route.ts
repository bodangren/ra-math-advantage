import { z } from "zod";
import type { Id } from "@/convex/_generated/dataModel";
import { requireActiveTeacherRequestClaims } from "@/lib/auth/server";
import { fetchInternalMutation, internal } from "@/lib/convex/server";

const id = z.string().trim().min(1).max(100);
const instruction = z.strictObject({
  nodeId: id,
  version: id,
  studentIds: z
    .array(id)
    .min(1)
    .max(100)
    .refine((ids) => new Set(ids).size === ids.length),
});
export async function POST(request: Request) {
  const claims = await requireActiveTeacherRequestClaims(request);
  if (claims instanceof Response) return claims;
  if (process.env.BM2_SKILL_REVIEWS !== "enabled")
    return Response.json({ error: "Skill practice is off." }, { status: 403 });
  const parsed = instruction.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return Response.json(
      { error: "Select a lesson and up to 100 different students." },
      { status: 400 },
    );
  try {
    const result = await fetchInternalMutation(internal.teacher.recordSkillInstruction, {
      teacherId: claims.sub as Id<"profiles">,
      nodeId: parsed.data.nodeId,
      studentIds: parsed.data.studentIds as Id<"profiles">[],
      version: parsed.data.version as Id<"lesson_versions">,
    });
    if (!result)
      return Response.json(
        { error: "Reload the lesson and check your class list." },
        { status: 409 },
      );
    return Response.json(result);
  } catch {
    return Response.json(
      { error: "The app could not confirm instruction. Try again." },
      { status: 503 },
    );
  }
}
