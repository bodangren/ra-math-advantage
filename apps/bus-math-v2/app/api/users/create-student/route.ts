import { requireActiveTeacherRequestClaims } from "@/lib/auth/server";
import { fetchInternalMutation, internal } from "@/lib/convex/server";
import {
  getTeacherProfileId,
  studentAccountSchema,
  prepareStudentAccounts,
  toCreatedStudentResponses,
  toStudentMutationPayloads,
} from "@/lib/teacher/student-accounts";

/**
 * Creates a single student account for the authenticated teacher.
 *
 * @param request - The incoming request with JSON body containing optional
 *   firstName, lastName, displayName, and username fields.
 * @returns A JSON response with the created student's details (status 201).
 * @throws Returns 400 for validation errors, 403 for non-teachers, 500 on errors.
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

    const parsedBody = studentAccountSchema.safeParse(body ?? {});
    if (!parsedBody.success) {
      return Response.json(
        { error: "Invalid request payload", details: parsedBody.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const [preparedStudent] = await prepareStudentAccounts([parsedBody.data]);
    const [studentPayload] = toStudentMutationPayloads([preparedStudent!]);

    const result = await fetchInternalMutation(internal.auth.createStudentAccount, {
      teacherProfileId: getTeacherProfileId(claims),
      student: studentPayload!,
    });

    if (!result.ok) {
      if (result.reason === "teacher_not_found") {
        return Response.json({ error: "Teacher profile not found" }, { status: 403 });
      }

      if (result.reason === "forbidden") {
        return Response.json({ error: "Only teachers can create students" }, { status: 403 });
      }

      return Response.json({ error: "Failed to create student" }, { status: 500 });
    }

    const [createdStudent] = toCreatedStudentResponses(
      [
        {
          studentId: result.studentId,
          username: result.username,
          displayName: result.displayName,
        },
      ],
      [preparedStudent!],
    );

    return Response.json(
      { ...createdStudent, className: result.className },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json({ error: "Unexpected error" }, { status: 500 });
  }
}
