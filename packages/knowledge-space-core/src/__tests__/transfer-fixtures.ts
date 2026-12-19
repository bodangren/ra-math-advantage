import type { EquivalenceComponent } from "../cross-course-equivalence";

// A list of node IDs alone cannot establish an equivalence for credit.
export function makeComponent(componentId: string, nodeIds: string[]): EquivalenceComponent {
  const course = (id: string) => id.split(".").slice(0, 2).join(".");
  return {
    componentId,
    nodeIds: [...nodeIds].sort(),
    courses: [...new Set(nodeIds.map(course))].sort(),
    edges: nodeIds.slice(1).map((targetId, index) => ({
      id: componentId + ".edge." + index,
      sourceId: nodeIds[0],
      targetId,
      type: "equivalent_to",
      reviewStatus: "reviewed",
      confidence: "high",
      weight: 1,
      metadata: { courses: [course(nodeIds[0]), course(targetId)] },
    })),
  };
}
