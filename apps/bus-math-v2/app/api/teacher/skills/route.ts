import { z } from "zod";
import type { Id } from "@/convex/_generated/dataModel";
import { requireActiveTeacherRequestClaims } from "@/lib/auth/server";
import { fetchInternalMutation, fetchInternalQuery, internal } from "@/lib/convex/server";

function report(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

export async function GET(request: Request) {
  const claims = await requireActiveTeacherRequestClaims(request);
  if (claims instanceof Response) return claims;
  const params = new URL(request.url).searchParams;
  const unit = params.get("unit");
  if (params.size !== 1 || !unit || !/^[1-8]$/.test(unit))
    return report({ error: "Select a unit from 1 to 8." }, 400);
  const args = { teacherId: claims.sub as Id<"profiles">, unit: Number(unit), now: Date.now() };
  const query = internal.teacher.getTeacherSkillSummary;
  try {
    const data = await fetchInternalQuery(query, args);
    if (!data) return report({ error: "The class is unavailable." }, 403);
    const { roster, skills } = data;
    for (const studentIds of data.groups) {
      const group = await fetchInternalQuery(query, { ...args, studentIds });
      // Do not combine reports from different rosters, enrollments or published versions.
      if (
        !group ||
        group.roster.length !== roster.length ||
        group.roster.some(
          (r, i) => r.id !== roster[i].id || r.enrolledAt !== roster[i].enrolledAt,
        ) ||
        group.skills.length !== skills.length ||
        group.skills.some(
          (s, i) =>
            s.nodeId !== skills[i].nodeId || s.teachingVersion !== skills[i].teachingVersion,
        )
      )
        return report({ error: "The class or lessons changed. Reload the report." }, 409);
      group.skills.forEach((skill, i) => {
        skills[i].missed.push(...skill.missed);
        skills[i].revise.push(...skill.revise);
        skills[i].unscored.push(...skill.unscored);
        skills[i].pending.push(...skill.pending);
      });
    }
    const enabled = process.env.BM2_SKILL_REVIEWS === "enabled";
    return report({
      enabled,
      studentIds: roster.map((r) => r.id),
      skills: skills.map((skill) => ({
        ...skill,
        teachingVersion: enabled ? skill.teachingVersion : undefined,
      })),
    });
  } catch {
    return report({ error: "The app could not load class skill progress. Try again." }, 503);
  }
}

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
