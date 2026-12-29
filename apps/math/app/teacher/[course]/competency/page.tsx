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
import { StandardsAndMap } from "@/components/teacher/CurriculumReviewDownload";
import { ClassPractice } from "@/components/teacher/ClassPractice";
import { loadPractice } from "@/lib/mastery/load";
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
  // Each query reads a learner's history. Limit simultaneous reads on a full roster.
  const reports = [];
  const batch = 4;
  for (let i = 0; i < heatmapData.rows.length; i += batch) {
    const rows = heatmapData.rows.slice(i, i + batch);
    reports.push(
      ...(await Promise.all(
        rows.map(async ({ studentId, displayName, username }) => {
          const practice = await loadPractice(studentId, courseKey, scope.now);
          return {
            id: studentId,
            name: displayName ?? username,
            objectives: practice?.objectives ?? null,
            practice,
          };
        }),
      )),
    );
  }
  return (
    <CompetencyHeatmapClient courseKey={courseKey} heatmapData={heatmapData} filter={filter}>
      <ClassPractice students={reports} filter={filter} />
      <StandardsAndMap />
      <h2 className="text-xl font-semibold">Objectives</h2>
      <ClassObjectives students={reports} filter={filter} />
    </CompetencyHeatmapClient>
  );
}
