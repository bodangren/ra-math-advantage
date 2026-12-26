import type { Id } from "@/convex/_generated/dataModel";
import { fetchInternalQuery, internal } from "@/lib/convex/server";

/** Load all assigned groups on the server. Do not send roster query parameters to the browser. */
export async function loadCourseOverview(profileId: string) {
  const userId = profileId as Id<"profiles">;
  const query = internal.teacher.getTeacherCourseOverviewData;
  const first = await fetchInternalQuery(query, { userId });
  if (!first) return null;
  const rows = [...first.rows];
  for (const studentIds of first.groups ?? []) {
    const group = await fetchInternalQuery(query, { userId, studentIds });
    if (!group) return null;
    rows.push(...group.rows);
  }
  return { rows, units: first.units };
}
