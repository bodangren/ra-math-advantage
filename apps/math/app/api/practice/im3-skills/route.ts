import { z } from "zod";
import { NextResponse } from "next/server";
import { requireStudentRequestClaims } from "@/lib/auth/server";
import { enrolledCourses } from "@/lib/courses/catalog";
import { fetchInternalMutation, internal } from "@/lib/convex/server";
const schema = z
  .object({
    attemptId: z.string().trim().min(1).max(100),
    id: z.string().max(180),
    form: z.number().int().min(0).max(2),
    answers: z.array(z.string().trim().min(1).max(100)).min(1).max(16),
  })
  .strict();
export async function POST(request: Request) {
  const claims = await requireStudentRequestClaims(request);
  if (claims instanceof Response) return claims;
  const lessonUser = request.headers.get("x-lesson-user");
  if (lessonUser !== null && lessonUser !== claims.sub)
    return NextResponse.json({ error: "Sign in with the same account." }, { status: 401 });
  if (!(await enrolledCourses(claims.sub)).some((course) => course.courseKey === "im3"))
    return NextResponse.json({ error: "Select an enrolled course." }, { status: 403 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  const checked =
    parsed.success &&
    (await fetchInternalMutation(internal.study.saveIm3SkillAttempt, {
      ...parsed.data,
      userId: claims.sub,
    }));
  if (!checked)
    return NextResponse.json({ error: "Check each answer and try again." }, { status: 400 });
  return NextResponse.json(checked);
}
