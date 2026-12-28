import { requireCourse, type CourseParams } from "@/lib/courses/access";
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
  params: route,
  searchParams,
}: {
  params: CourseParams;
  searchParams?: Promise<RosterFilter>;
}) {
  const { courseKey } = await requireCourse("teacher", route, "/auth/login");
  const filter = { ...rosterFilter(await searchParams), course: courseKey };
  const scope = await teacherRosterScope(filter.classId);
  const heatmapData = await fetchInternalQuery(internal.teacher.getTeacherCompetencyHeatmapData, {
    ...scope,
    courseKey,
    ...(filter.q && { q: filter.q }),
  });
  if (!heatmapData) redirect(rosterHref("/teacher/dashboard", filter));
  return (
    <CompetencyHeatmapClient courseKey={courseKey} heatmapData={heatmapData} filter={filter} />
  );
}
