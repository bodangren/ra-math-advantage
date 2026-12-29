import { NextResponse } from "next/server";
import { z } from "zod";
import { requireStudentRequestClaims } from "@/lib/auth/server";
import { fetchInternalMutation, internal } from "@/lib/convex/server";
import { enrolledCourses } from "@/lib/courses/catalog";
import { FORMS } from "@/lib/practice/skill-questions/types";

const schema = z
  .object({
    courseKey: z.string().max(20),
    skillId: z.string().max(180),
    version: z.number().int().positive().optional(),
    form: z
      .number()
      .int()
      .min(0)
      .max(FORMS - 1),
    // An empty list means "I do not know this yet".
    answers: z.array(z.string().trim().min(1).max(200)).max(16),
  })
  .strict();

export async function POST(request: Request) {
  const claims = await requireStudentRequestClaims(request);
  if (claims instanceof Response) return claims;
  if (request.headers.get("x-lesson-user") !== claims.sub)
    return NextResponse.json({ error: "Sign in with the same account." }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: "Check each answer and try again." }, { status: 400 });
  const enrolled = (await enrolledCourses(claims.sub)).some(
    (course) => course.courseKey === parsed.data.courseKey && !course.completed,
  );
  if (!enrolled) return NextResponse.json({ error: "Select an enrolled course." }, { status: 403 });
  const checked = await fetchInternalMutation(internal.dailyPractice.saveAnswer, {
    ...parsed.data,
    studentId: claims.sub,
  });
  // The question changed, for example in another tab.
  if (!checked) return NextResponse.json({ error: "Load the next question." }, { status: 409 });
  if ("invalid" in checked)
    return NextResponse.json(
      { error: `Type a number, for example 12, −0.5 or 3/4: ${checked.invalid.join("; ")}.` },
      { status: 422 },
    );
  return NextResponse.json(checked);
}
