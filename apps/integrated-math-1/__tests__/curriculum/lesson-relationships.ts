// Standards have their own scope checks. Keep every other incoming and
// outgoing edge in the lesson tests, including unexpected prerequisites.
export function isLessonRelationship(
  edge: {
    sourceId: string;
    targetId: string;
    type: string;
    reviewStatus: string;
    metadata?: Record<string, unknown>;
  },
  id: string,
) {
  if (edge.targetId === id) return true;
  if (edge.sourceId !== id) return false;
  const scope = edge.metadata?.semanticStatus;
  return !(
    edge.type === "aligned_to_standard" &&
    edge.reviewStatus === "draft" &&
    edge.targetId.startsWith("math.standard.ccss.") &&
    (scope === "component_of_standard" || scope === "direct_scope")
  );
}
