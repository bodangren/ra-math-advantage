import { resetStudentPasswordResponse } from "@math-platform/core-auth";
import { hashPassword } from "@/lib/auth/passwords";
import { requireTeacherRequestClaims } from "@/lib/auth/server";
import { fetchInternalMutation, internal } from "@/lib/convex/server";

export async function POST(request: Request) {
  const claims = await requireTeacherRequestClaims(request);
  if (claims instanceof Response) return claims;
  return resetStudentPasswordResponse(
    request,
    async ({ studentId, classId, ...credential }) => {
      if (classId) return false;
      const result = await fetchInternalMutation(internal.auth.resetStudentPassword, {
        ...credential,
        teacherProfileId: claims.sub,
        studentProfileId: studentId,
      });
      return result.ok;
    },
    hashPassword,
  );
}
