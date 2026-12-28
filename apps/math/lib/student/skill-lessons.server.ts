import type { StudentVisualizationV1, VisualNodeV1 } from "@math-platform/knowledge-space-practice";
import {
  loadFullCurriculumGraph,
  loadMathGraph,
  projectApprovedReadinessGraph,
} from "@/lib/curriculum/skill-graph-loader";
import { getCourse } from "../courses/registry";
import type { StudentDashboardUnitView } from "./dashboard";

export type ReadySkill = Pick<VisualNodeV1, "nodeId" | "title" | "description"> & {
  lessonSlug?: string;
  courseKey?: string;
};

/** Match ready skills to the same published, accessible lessons as the dashboard. */
export function resolveStudentSkills(
  progress: StudentVisualizationV1 | null,
  units: StudentDashboardUnitView[],
  courseKey = "im3",
) {
  if (!progress?.ready.length) return { ready: [], recommendedNext: [] };

  const { nodes } = projectApprovedReadinessGraph(
    courseKey === "im3" ? loadFullCurriculumGraph() : loadMathGraph(),
  );
  const domain = getCourse(courseKey).graphCourseNodeId;
  const lessons = units.flatMap((unit) => unit.lessons).filter((lesson) => !lesson.isLocked);
  const ready: ReadySkill[] = [];
  for (const skill of progress.ready) {
    if (skill.state !== "ready") continue;
    const node = nodes.find((candidate) => candidate.id === skill.nodeId);
    if (!node || node.domain !== domain) continue;
    const { module, lesson } = node.metadata;
    const number = `${module}.${lesson}`;
    const target =
      node.metadata.course === courseKey && /^[1-9]\d*\.[1-9]\d*$/.test(number)
        ? lessons.find((row) => row.lessonNumber === number)
        : undefined;
    if (courseKey !== "im3" && !target) continue;
    ready.push({
      ...(courseKey !== "im3" && { courseKey }),
      nodeId: skill.nodeId,
      title: skill.title,
      description: skill.description,
      lessonSlug: target?.slug,
    });
  }
  // Lessons before the class start are review. Do not recommend them as the next step.
  const earlier = new Set(
    units.flatMap((unit) => (unit.beforeStart ? unit.lessons.map(({ slug }) => slug) : [])),
  );
  // Historical draft skills can appear in the planner as unknown. Never promote them.
  const recommendedNext = progress.recommendedNext.flatMap((item) => {
    const match = ready.find((skill) => skill.nodeId === item.nodeId);
    return item.state === "ready" && match && !earlier.has(match.lessonSlug ?? "") ? [match] : [];
  });
  return { ready, recommendedNext };
}
