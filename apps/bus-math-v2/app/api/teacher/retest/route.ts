import { NextResponse } from "next/server";
import { z } from "zod";
import type { Id } from "@/convex/_generated/dataModel";
import { requireActiveTeacherRequestClaims } from "@/lib/auth/server";
import { fetchInternalMutation, internal } from "@/lib/convex/server";

const id = z.string().trim().min(1);
const retest = z.strictObject({ studentId: id, lessonId: id, submissionId: id });

export async function POST(request: Request) {
  const claims = await requireActiveTeacherRequestClaims(request);
  if (claims instanceof Response) return claims;
  const body = retest.safeParse(await request.json().catch(() => null));
  if (!body.success)
    return NextResponse.json({ error: "Select a submitted unit test part." }, { status: 400 });
  try {
    const status = await fetchInternalMutation(internal.activities.grantRetest, {
      teacherId: claims.sub as Id<"profiles">,
      studentId: body.data.studentId as Id<"profiles">,
      lessonId: body.data.lessonId as Id<"lessons">,
      submissionId: body.data.submissionId as Id<"activity_submissions">,
    });
    if (status === "forbidden")
      return NextResponse.json({ error: "You cannot open this retest." }, { status: 403 });
    if (status === "pending")
      return NextResponse.json(
        { error: "Grade all pending attempts for this workbook first." },
        { status: 409 },
      );
    if (status !== "open")
      return NextResponse.json(
        { error: "The result changed. Reload the gradebook." },
        { status: 409 },
      );
    return NextResponse.json({ retestOpen: true });
  } catch {
    return NextResponse.json(
      { error: "The app could not open the retest. Try again." },
      { status: 500 },
    );
  }
}
