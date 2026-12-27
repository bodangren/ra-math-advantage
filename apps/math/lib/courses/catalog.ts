import { api, fetchInternalQuery, fetchQuery, internal } from "@/lib/convex/server";
import { COURSES } from "./registry";

export const availableCourses = COURSES;

export async function publishedCourses() {
  const keys: string[] = await fetchQuery(api.public.listActiveCourses, {});
  return availableCourses.filter((course) => keys.includes(course.courseKey));
}

export async function enrolledCourses(profileId: string) {
  const rows: { courseKey: string; status: string }[] = await fetchInternalQuery(
    internal.auth.listCourseAccess,
    { profileId },
  );
  return availableCourses.filter((course) =>
    rows.some(
      (row) =>
        row.courseKey === course.courseKey &&
        (row.status === "active" || row.status === "completed"),
    ),
  );
}
