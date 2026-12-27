import { api, fetchInternalQuery, fetchQuery, internal } from "@/lib/convex/server";
import { COURSES } from "./registry";

// Only publish a course after its lessons and practice are available in this app.
export const availableCourses = COURSES.filter((course) => course.courseKey === "im3");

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
