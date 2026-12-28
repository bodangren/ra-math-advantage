import { z } from "zod";

import { PASSWORD_HASH_ITERATIONS } from "@/lib/auth/constants";
import { requireActiveTeacherRequestClaims } from "@/lib/auth/server";
import { hashPassword } from "@/lib/auth/passwords";
import { generatePasswordSalt, generateRandomPassword } from "@/lib/auth/session";
import { fetchInternalMutation, internal } from "@/lib/convex/server";
import { getTeacherProfileId } from "@/lib/teacher/student-accounts";
import type { Id } from "@/convex/_generated/dataModel";

const requestSchema = z.object({
  // Convex IDs are opaque alphanumeric strings, not UUIDs — uuid() validation would reject them
  studentId: z.string().trim().min(1, "studentId is required"),
});

/**
 * Resets a student's password and returns the new plaintext password.
 *
 * @param request - The incoming request with JSON body containing studentId.
 * @returns A JSON response with studentId, username, displayName, and new password.
 * @throws Returns 400 for validation errors, 403 for non-teachers,
 *   404 if student not found, 500 on internal errors.
 */
export async function POST(request: Request) {
  try {
    const claimsOrResponse = await requireActiveTeacherRequestClaims(request);
    if (claimsOrResponse instanceof Response) {
      return claimsOrResponse;
    }
    const claims = claimsOrResponse;

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const parsedBody = requestSchema.safeParse(body);
    if (!parsedBody.success) {
      return Response.json(
        { error: "Invalid request payload", details: parsedBody.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const password = generateRandomPassword(12);
    const passwordSalt = generatePasswordSalt();
    const passwordHash = await hashPassword(password, passwordSalt, PASSWORD_HASH_ITERATIONS);

    const result = await fetchInternalMutation(internal.auth.resetStudentPassword, {
      teacherProfileId: getTeacherProfileId(claims),
      studentProfileId: parsedBody.data.studentId as Id<"profiles">,
      passwordHash,
      passwordSalt,
      passwordHashIterations: PASSWORD_HASH_ITERATIONS,
    });

    if (!result.ok) {
      if (result.reason === "teacher_not_found") {
        return Response.json({ error: "Teacher profile not found" }, { status: 403 });
      }

      if (result.reason === "forbidden") {
        return Response.json(
          { error: "Only teachers can reset student passwords" },
          { status: 403 },
        );
      }

      if (result.reason === "student_not_found") {
        return Response.json({ error: "Student not found" }, { status: 404 });
      }

      return Response.json({ error: "Failed to reset student password" }, { status: 500 });
    }

    return Response.json(
      {
        studentId: result.studentId,
        username: result.username,
        displayName: result.displayName,
        password,
        className: result.className,
        organizationName: result.organizationName,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json({ error: "Unexpected error" }, { status: 500 });
  }
}
