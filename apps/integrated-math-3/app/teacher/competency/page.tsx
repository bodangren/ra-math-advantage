import { redirect } from "next/navigation";
import { teacherRosterScope } from "@/app/teacher/roster";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import {
  rosterFilter,
  rosterHref,
  type RosterFilter,
} from "@/components/teacher/TeacherRosterFilter";
import CompetencyHeatmapClient from "./CompetencyHeatmapClient";

/**
 * Renders the teacher competency heatmap page, displaying a class-wide view of
 * student mastery across learning standards.
 *
 * @returns {JSX.Element} The rendered TeacherCompetencyPage JSX.
 */
export default async function TeacherCompetencyPage({
  searchParams,
}: { searchParams?: Promise<RosterFilter> } = {}) {
  const filter = rosterFilter(await searchParams);
  const scope = await teacherRosterScope(filter.classId);
  const heatmapData = await fetchInternalQuery(internal.teacher.getTeacherCompetencyHeatmapData, {
    ...scope,
    ...(filter.q && { q: filter.q }),
  });
  if (!heatmapData) redirect(rosterHref("/teacher/dashboard", filter));
  return <CompetencyHeatmapClient heatmapData={heatmapData} filter={filter} />;
}
