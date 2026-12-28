import type { ComponentProps } from "react";
import { requireCourse, type CourseParams } from "@/lib/courses/access";
import { redirect } from "next/navigation";
import { teacherRosterScope } from "@/app/teacher/roster";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import {
  rosterFilter,
  rosterHref,
  type RosterFilter,
} from "@/components/teacher/TeacherRosterFilter";
import { ClassObjectives } from "@/components/teacher/ClassObjectives";
import { loadObjectives } from "@/lib/mastery/load";
import CompetencyHeatmapClient from "./CompetencyHeatmapClient";

/** The class mastery report: each objective of the class and the students in each state. */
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
  const heatmapData: ComponentProps<typeof CompetencyHeatmapClient>["heatmapData"] | null =
    await fetchInternalQuery(internal.teacher.getTeacherCompetencyHeatmapData, {
      ...scope,
      courseKey,
      ...(filter.q && { q: filter.q }),
    });
  if (!heatmapData) redirect(rosterHref("/teacher/dashboard", filter));
  const reports = await Promise.all(
    heatmapData.rows.map(async ({ studentId, displayName, username }) => ({
      id: studentId,
      name: displayName ?? username,
      objectives: await loadObjectives(studentId, courseKey),
    })),
  );
  return (
    <CompetencyHeatmapClient courseKey={courseKey} heatmapData={heatmapData} filter={filter}>
      <ClassObjectives students={reports} filter={filter} />
    </CompetencyHeatmapClient>
  );
}
