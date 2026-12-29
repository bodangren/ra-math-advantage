import { requireStudentRequestClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";

// Students can read completed courses. Only active enrollment permits submissions.
export async function requirePrecalcStudent(request: Request) {
  const claims = await requireStudentRequestClaims(request);
  if (claims instanceof Response) return claims;
  const access: { courseKey: string; status: string }[] = await fetchInternalQuery(
    internal.auth.listCourseAccess,
    { profileId: claims.sub },
  );
  if (!access.some((row) => row.courseKey === "precalc" && row.status === "active"))
    return Response.json(
      { error: "Active AP Precalculus enrollment is required." },
      { status: 403 },
    );
  if (request.headers.get("x-lesson-user") !== claims.sub)
    return Response.json(
      { error: "Sign in with the account that opened this lesson. Then try again." },
      { status: 401 },
    );
  return claims;
}
