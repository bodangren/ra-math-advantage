import type { StudentVisualizationV1, VisualNodeV1 } from "@math-platform/knowledge-space-practice";
import {
  loadFullCurriculumGraph,
  projectApprovedReadinessGraph,
} from "@/lib/curriculum/skill-graph-loader";
import type { StudentDashboardUnitView } from "./dashboard";

export type ReadySkill = Pick<VisualNodeV1, "nodeId" | "title" | "description"> & {
  lessonSlug?: string;
};

/** Match ready skills to the same published, accessible lessons as the dashboard. */
export function resolveStudentSkills(
  progress: StudentVisualizationV1 | null,
  units: StudentDashboardUnitView[],
) {
  if (!progress?.ready.length) return { ready: [], recommendedNext: [] };

  const { nodes } = projectApprovedReadinessGraph(loadFullCurriculumGraph());
  const lessons = units.flatMap((unit) => unit.lessons).filter((lesson) => !lesson.isLocked);
  const ready: ReadySkill[] = [];
  for (const skill of progress.ready) {
    if (skill.state !== "ready") continue;
    const node = nodes.find((candidate) => candidate.id === skill.nodeId);
    if (!node) continue;
    const { course, module, lesson } = node.metadata;
    const number = `${module}.${lesson}`;
    const target =
      course === "im3" && /^[1-9]\d*\.[1-9]\d*$/.test(number)
        ? lessons.find((row) => row.lessonNumber === number)
        : undefined;
    ready.push({
      nodeId: skill.nodeId,
      title: skill.title,
      description: skill.description,
      lessonSlug: target?.slug,
    });
  }
  // Historical draft skills can appear in the planner as unknown. Never promote them.
  const recommendedNext = progress.recommendedNext.flatMap((item) => {
    const match = ready.find((skill) => skill.nodeId === item.nodeId);
    return item.state === "ready" && match ? [match] : [];
  });
  return { ready, recommendedNext };
}
