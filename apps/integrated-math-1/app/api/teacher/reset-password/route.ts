import { resetStudentPasswordResponse } from "@math-platform/core-auth";
import { requireTeacherRequestClaims } from "@/lib/auth/server";
import { fetchInternalMutation, internal } from "@/lib/convex/server";

export async function POST(request: Request) {
  const claims = await requireTeacherRequestClaims(request);
  if (claims instanceof Response) return claims;
  return resetStudentPasswordResponse(request, async (fields) => {
    if (!fields.classId || !claims.organizationId) return false;
    return fetchInternalMutation(internal.teacher.resetStudentPassword, {
      ...fields,
      teacherId: claims.sub,
      organizationId: claims.organizationId,
    });
  });
}
