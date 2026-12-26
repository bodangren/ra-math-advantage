import type { KnowledgeSpaceNode, KnowledgeSpaceEdge } from "@math-platform/knowledge-space-core";

// A projection can receive only part of a course. Drop explicit rejections
// without treating an omitted source as a rejected source.
export function activeGraph(nodes: KnowledgeSpaceNode[], edges: KnowledgeSpaceEdge[]) {
  const rejected = new Set(nodes.filter((n) => n.reviewStatus === "rejected").map((n) => n.id));
  const active = (id: string) => !rejected.has(id);
  const rejectedLinks = edges.filter(
    (e) => e.type === "aligned_to_standard" && e.reviewStatus === "rejected",
  );
  const allowsStandard = (source: string, target: string) =>
    active(source) &&
    active(target) &&
    !rejectedLinks.some((e) => e.sourceId === source && e.targetId === target);
  return {
    nodes: nodes.filter((n) => active(n.id)),
    edges: edges.filter(
      (e) =>
        e.reviewStatus !== "rejected" &&
        active(e.sourceId) &&
        active(e.targetId) &&
        (e.type !== "aligned_to_standard" || allowsStandard(e.sourceId, e.targetId)),
    ),
    active,
    allowsStandard,
  };
}
