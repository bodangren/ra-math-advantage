import { NextResponse } from "next/server";
import { z } from "zod";

import { requireActiveTeacherRequestClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import type { Id } from "@/convex/_generated/dataModel";

const querySchema = z.object({
  studentId: z.string().trim().min(1, "studentId is required"),
  lessonId: z.string().trim().min(1, "lessonId is required"),
});

/**
 * Fetches detailed submission data for a student's lesson.
 *
 * @param request - The incoming request with studentId and lessonId query params.
 * @returns A JSON response with submission detail including phases and evidence.
 * @throws Returns 400 for invalid params, 403 for non-teachers,
 *   404 if student/lesson not found, 500 on internal errors.
 */
export async function GET(request: Request) {
  try {
    const claims = await requireActiveTeacherRequestClaims(request);
    if (claims instanceof Response) {
      return claims;
    }

    const { searchParams } = new URL(request.url);
    const parsed = querySchema.safeParse({
      studentId: searchParams.get("studentId"),
      lessonId: searchParams.get("lessonId"),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid parameters", details: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const { studentId, lessonId } = parsed.data;

    const teacher = await fetchInternalQuery(internal.teacher.getProfileWithOrg, {
      userId: claims.sub as Id<"profiles">,
    });

    if (!teacher || (teacher.role !== "teacher" && teacher.role !== "admin")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const student = await fetchInternalQuery(internal.activities.getProfileById, {
      profileId: studentId as Id<"profiles">,
    });

    if (
      !student ||
      student.role !== "student" ||
      student.organizationId !== teacher.organizationId
    ) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    const studentName = student.displayName ?? student.username ?? "Unknown";

    const detail = await fetchInternalQuery(internal.teacher.getSubmissionDetail, {
      teacherId: claims.sub as Id<"profiles">,
      studentId: studentId as Id<"profiles">,
      lessonId: lessonId as Id<"lessons">,
      studentName,
    });

    if (!detail) {
      return NextResponse.json(
        { error: "Lesson not found or has no published phases" },
        { status: 404 },
      );
    }

    return NextResponse.json(detail);
  } catch (error) {
    console.error("[submission-detail] Unexpected error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
