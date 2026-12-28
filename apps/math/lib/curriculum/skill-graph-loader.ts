import type {
  KnowledgeSpace,
  KnowledgeSpaceEdge,
  KnowledgeSpaceNode,
  ObjectiveProficiencyResult,
} from "@math-platform/knowledge-space-core";
import type { MathCourse } from "@math-platform/math-content/knowledge-space";
import im1Nodes from "@/curriculum/im1/skill-graph/nodes.json";
import im1Edges from "@/curriculum/im1/skill-graph/edges.json";
import im2Nodes from "@/curriculum/im2/skill-graph/nodes.json";
import im2Edges from "@/curriculum/im2/skill-graph/edges.json";
import precalcNodes from "@/curriculum/precalc/skill-graph/nodes.json";
import precalcEdges from "@/curriculum/precalc/skill-graph/edges.json";
import fullNodesJson from "@/curriculum/im3/skill-graph/nodes.json";
import fullEdgesJson from "@/curriculum/im3/skill-graph/edges.json";
import { canonicalCcssCode } from "../courses/ccss";
import { getCourse } from "../courses/registry";

// Import only course data bundled with this app. Keep draft links for review.
export const GRAPH_SOURCES = {
  im1: {
    nodes: (im1Nodes as { nodes: KnowledgeSpaceNode[] }).nodes,
    edges: (im1Edges as { edges: KnowledgeSpaceEdge[] }).edges,
  },
  im2: {
    nodes: (im2Nodes as { nodes: KnowledgeSpaceNode[] }).nodes,
    edges: (im2Edges as { edges: KnowledgeSpaceEdge[] }).edges,
  },
  precalc: {
    nodes: (precalcNodes as { nodes: KnowledgeSpaceNode[] }).nodes,
    edges: (precalcEdges as { edges: KnowledgeSpaceEdge[] }).edges,
  },
  im3: {
    nodes: (fullNodesJson as { nodes: KnowledgeSpaceNode[] }).nodes,
    edges: (fullEdgesJson as { edges: KnowledgeSpaceEdge[] }).edges,
  },
} satisfies Record<MathCourse, KnowledgeSpace>;

// The AP source stores some topic and skill placements only in node metadata.
// These are container links. They cannot unlock a skill or award credit.
function precalcPlacements({nodes,edges}: KnowledgeSpace): KnowledgeSpaceEdge[] {
  const owned = new Set(edges.filter(edge=>edge.type==="contains").map(edge=>edge.targetId));
  const placements: KnowledgeSpaceEdge[]=[];
  for(const child of nodes) {
    if(owned.has(child.id)||child.reviewStatus==="rejected"||child.metadata.course!=="precalc") continue;
    if(child.kind!=="instructional_unit" && child.kind!=="skill") continue;
    const parent=nodes.find(node=>
      node.reviewStatus!=="rejected" && node.metadata.course==="precalc" &&
      node.metadata.unit===child.metadata.unit &&
      (child.kind==="instructional_unit"
        ? node.kind==="content_group"
        : node.kind==="instructional_unit" && node.metadata.lesson===child.metadata.lesson));
    if(parent) placements.push({
      id:parent.id+".contains."+child.id,sourceId:parent.id,targetId:child.id,
      type:"contains",weight:1,confidence:"high",reviewStatus:"draft",
    });
  }
  return placements;
}

const sources = Object.values(GRAPH_SOURCES);
const mathNodes = new Map(
  sources.flatMap(({ nodes }) => nodes.map((node) => [node.id, node] as const)),
);
// IM2 stores the standard definitions with its edges. Keep the original
// inventories authoritative for all nodes they already define.
const im2Standards = new Set(
  GRAPH_SOURCES.im2.edges.filter(edge => edge.type === "aligned_to_standard").map(edge => edge.targetId),
);
for (const node of im2Edges.nodes as KnowledgeSpaceNode[]) {
  if (node.kind === "standard" && im2Standards.has(node.id) && !mathNodes.has(node.id))
    mathNodes.set(node.id, node);
}
const mathGraph: KnowledgeSpace = {
  nodes: [...mathNodes.values()],
  edges: [...sources.flatMap(({ edges }) => edges), ...precalcPlacements(GRAPH_SOURCES.precalc)],
};

export function loadMathGraph(): KnowledgeSpace {
  return mathGraph;
}

/** A course owns the content its containers reach. A prerequisite does not establish ownership. */
export function courseView(graph: KnowledgeSpace, courseKey: string): KnowledgeSpace {
  const root = getCourse(courseKey).graphCourseNodeId;
  const active = new Map(
    graph.nodes.filter((node) => node.reviewStatus !== "rejected").map((node) => [node.id, node]),
  );
  if (!active.has(root)) throw new Error("Course graph is unavailable.");

  const children = new Map<string, string[]>();
  for (const edge of graph.edges) {
    if (edge.reviewStatus === "rejected" || !active.has(edge.targetId)) continue;
    if (edge.type !== "contains" && edge.type !== "appears_in_context") continue;
    const ids = children.get(edge.sourceId) ?? [];
    ids.push(edge.targetId);
    children.set(edge.sourceId, ids);
  }

  // Set iteration visits new items once, even when context links form a cycle.
  const members = new Set([root]);
  for (const id of members) {
    for (const child of children.get(id) ?? []) members.add(child);
  }
  for (const edge of graph.edges) {
    if (
      edge.type === "aligned_to_standard" &&
      edge.reviewStatus !== "rejected" &&
      members.has(edge.sourceId) &&
      active.get(edge.targetId)?.kind === "standard"
    ) {
      members.add(edge.targetId);
    }
  }

  return {
    nodes: graph.nodes.filter((node) => members.has(node.id)),
    edges: graph.edges.filter(
      (edge) =>
        edge.reviewStatus !== "rejected" &&
        members.has(edge.sourceId) &&
        members.has(edge.targetId),
    ),
  };
}

/** A shared standard can receive direct evidence. Its related skills cannot inherit that credit. */
export function objectiveNodeIds(graph: KnowledgeSpace, objectiveId: string): string[] {
  const canonical = canonicalCcssCode(objectiveId);
  // The graph prints " (+)" after extension standards. School records omit it.
  const graphCodes = [canonical, canonical + " (+)"];
  return graph.nodes
    .filter((node) => {
      if (node.kind !== "standard" || node.reviewStatus === "rejected") return false;
      const { framework, code } = node.metadata;
      return (
        (framework === "ccss" || framework === undefined) &&
        typeof code === "string" &&
        code.length > 0 &&
        graphCodes.includes(canonicalCcssCode(code))
      );
    })
    .map((node) => node.id);
}

/** Share a scored standard across courses. Preserve direct skill observations. */
export function graphProficiencies(
  graph: KnowledgeSpace,
  results: readonly ObjectiveProficiencyResult[],
): ObjectiveProficiencyResult[] {
  return results.flatMap((result) => {
    const ids = objectiveNodeIds(graph, result.objectiveId);
    return ids.length ? ids.map((objectiveId) => ({ ...result, objectiveId })) : [result];
  });
}

/** Existing IM3 consumers also need unplaced generators, renderers and historical nodes. */
export function loadFullCurriculumGraph(): KnowledgeSpace {
  return GRAPH_SOURCES.im3;
}

/**
 * Derive the closed graph that can control learner readiness in IM3.
 * Candidate curriculum remains available through `loadFullCurriculumGraph`.
 * @param {{ nodes: KnowledgeSpaceNode[]; edges: KnowledgeSpaceEdge[] }} graph - Complete candidate graph.
 * @returns {{ nodes: KnowledgeSpaceNode[]; edges: KnowledgeSpaceEdge[] }} Closed readiness graph.
 */
export function projectApprovedReadinessGraph(graph: {
  nodes: KnowledgeSpaceNode[];
  edges: KnowledgeSpaceEdge[];
}): { nodes: KnowledgeSpaceNode[]; edges: KnowledgeSpaceEdge[] } {
  const approvedSkillIds = new Set(
    graph.nodes
      .filter((node) => node.kind === 'skill' && node.reviewStatus === 'approved')
      .map((node) => node.id),
  );
  const quarantined = new Set<string>();

  for (const edge of graph.edges) {
    if (edge.type !== 'prerequisite_for' || !approvedSkillIds.has(edge.targetId)) continue;
    if (edge.reviewStatus === 'rejected') continue;

    const validApprovedEdge = edge.reviewStatus === 'approved'
      && approvedSkillIds.has(edge.sourceId)
      && approvedSkillIds.has(edge.targetId);

    if (!validApprovedEdge) quarantined.add(edge.targetId);
  }

  let changed = true;
  while (changed) {
    changed = false;
    for (const edge of graph.edges) {
      if (
        edge.type === 'prerequisite_for'
        && edge.reviewStatus === 'approved'
        && approvedSkillIds.has(edge.targetId)
        && quarantined.has(edge.sourceId)
        && !quarantined.has(edge.targetId)
      ) {
        quarantined.add(edge.targetId);
        changed = true;
      }
    }
  }

  const eligibleIds = new Set(
    [...approvedSkillIds].filter((nodeId) => !quarantined.has(nodeId)),
  );

  return {
    nodes: graph.nodes.filter((node) => eligibleIds.has(node.id)),
    edges: graph.edges.filter((edge) =>
      edge.type === 'prerequisite_for'
      && edge.reviewStatus === 'approved'
      && eligibleIds.has(edge.sourceId)
      && eligibleIds.has(edge.targetId)),
  };
}

/**
 * Add evidenced historical nodes to a readiness graph without adding edges.
 * @param {{ nodes: KnowledgeSpaceNode[]; edges: KnowledgeSpaceEdge[] }} readinessGraph - Approved readiness graph.
 * @param {{ nodes: KnowledgeSpaceNode[]; edges: KnowledgeSpaceEdge[] }} fullGraph - Complete candidate graph.
 * @param {ReadonlySet<string>} historicalNodeIds - IDs with learner evidence.
 * @returns {{ nodes: KnowledgeSpaceNode[]; edges: KnowledgeSpaceEdge[] }} Presentation graph.
 */
export function includeHistoricalEvidenceNodes(
  readinessGraph: { nodes: KnowledgeSpaceNode[]; edges: KnowledgeSpaceEdge[] },
  fullGraph: { nodes: KnowledgeSpaceNode[]; edges: KnowledgeSpaceEdge[] },
  historicalNodeIds: ReadonlySet<string>,
): { nodes: KnowledgeSpaceNode[]; edges: KnowledgeSpaceEdge[] } {
  const included = new Set(readinessGraph.nodes.map((node) => node.id));
  return {
    nodes: [
      ...readinessGraph.nodes,
      ...fullGraph.nodes.filter((node) =>
        historicalNodeIds.has(node.id) && !included.has(node.id)),
    ].map((node) => {
      // Remove the curriculum code before a skill name. Keep numbers and ratios.
      const title = node.kind === 'skill'
        ? node.title.replace(/^[1-9]\d?[a-z]: (?=[A-Z][a-z])/, '')
        : node.title;
      return title === node.title ? node : { ...node, title };
    }),
    edges: readinessGraph.edges,
  };
}
