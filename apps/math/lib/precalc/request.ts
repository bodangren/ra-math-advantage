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
  return access.some((row) => row.courseKey === "precalc" && row.status === "active")
    ? claims
    : Response.json({ error: "Active AP Precalculus enrollment is required." }, { status: 403 });
}
