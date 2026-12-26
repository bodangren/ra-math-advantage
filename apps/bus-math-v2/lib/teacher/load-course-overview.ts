import type { Id } from "@/convex/_generated/dataModel";
import { fetchInternalQuery, internal } from "@/lib/convex/server";

/** Load all assigned groups on the server. Do not send roster query parameters to the browser. */
export async function loadCourseOverview(profileId: string) {
  const userId = profileId as Id<"profiles">;
  const query = internal.teacher.getTeacherCourseOverviewData;
  const first = await fetchInternalQuery(query, { userId });
  if (!first) return null;
  const rows = await loadGradebookRows(first, (studentIds) =>
    fetchInternalQuery(query, { userId, studentIds }),
  );
  return rows ? { rows, units: first.units } : null;
}

// Limit concurrent curriculum reads while students save work.
export async function loadGradebookRows<T>(
  first: { rows: T[]; groups?: Id<"profiles">[][] },
  fetchGroup: (ids: Id<"profiles">[]) => Promise<{ rows: T[] } | null>,
) {
  const rows = [...first.rows];
  const groups = first.groups ?? [];
  const concurrency = 3;
  for (let i = 0; i < groups.length; i += concurrency) {
    const batch = await Promise.all(groups.slice(i, i + concurrency).map(fetchGroup));
    for (const group of batch) {
      if (!group) return null;
      rows.push(...group.rows);
    }
  }
  return rows;
}
