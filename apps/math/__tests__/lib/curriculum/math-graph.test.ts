import { describe, expect, it } from "vitest";
import im2Edges from "@/curriculum/im2/skill-graph/edges.json";
import im2Nodes from "@/curriculum/im2/skill-graph/nodes.json";
import type {
  KnowledgeSpace,
  KnowledgeSpaceEdge,
  KnowledgeSpaceNode,
} from "@math-platform/knowledge-space-core";
import {
  courseView,
  loadMathGraph,
  objectiveNodeIds,
  graphProficiencies,
  projectApprovedReadinessGraph,
} from "@/lib/curriculum/skill-graph-loader";

function node(id: string, kind: KnowledgeSpaceNode["kind"], metadata = {}): KnowledgeSpaceNode {
  return { id, kind, metadata, domain: "math", title: id, reviewStatus: "draft" };
}

function edge(
  sourceId: string,
  type: KnowledgeSpaceEdge["type"],
  targetId: string,
): KnowledgeSpaceEdge {
  return {
    id: [sourceId, type, targetId].join("-"),
    sourceId,
    targetId,
    type,
    confidence: "high",
    weight: 1,
    reviewStatus: "draft",
  };
}

function course(
  root: string,
  lesson: string,
  skill: string,
  standard: string,
  code: string,
): KnowledgeSpace {
  return {
    nodes: [
      node(root, "domain"),
      node(lesson, "instructional_unit", { slug: "module-2-lesson-1" }),
      node(skill, "skill"),
      node(standard, "standard", { framework: "ccss", code }),
    ],
    edges: [
      edge(root, "contains", lesson),
      edge(lesson, "appears_in_context", skill),
      edge(skill, "aligned_to_standard", standard),
    ],
  };
}

const one = course("math.im1", "first", "factor", "first-code", "A-SSE.A.1");
const three = course("math.im3", "later", "interpret", "later-code", "HSA-SSE.A.1");
const graph: KnowledgeSpace = {
  nodes: [...one.nodes, ...three.nodes],
  edges: [
    ...one.edges,
    ...three.edges,
    edge("factor", "prerequisite_for", "interpret"),
    edge("factor", "appears_in_context", "first"),
  ],
};

describe("the unified math graph", () => {
  it("resolves every edge endpoint in the four-course graph", () => {
    const graph = loadMathGraph();
    const ids = new Set(graph.nodes.map(node => node.id));
    const missing = graph.edges.filter(edge => !ids.has(edge.sourceId) || !ids.has(edge.targetId));
    expect(missing.map(edge => edge.id)).toHaveLength(0);
  });

  it("retains IM2 standard links and leaves reviewed nodes and draft decisions intact", () => {
    const graph = loadMathGraph();
    const nodes = new Map(graph.nodes.map(n => [n.id,n]));
    const view = courseView(graph, "im2");
    const edges = new Set(view.edges.map(e => e.id));
    expect(objectiveNodeIds(view, "HSA-SSE.B.3")).toContain("math.standard.ccss.a-sse-b-3");
    for(const row of im2Nodes.nodes) expect(nodes.get(row.id),row.id).toEqual(row);
    const members = new Set(view.nodes.map(n => n.id));
    for (const edge of im2Edges.edges) {
      if (edge.type !== "aligned_to_standard" || !members.has(edge.sourceId)) continue;
      expect(nodes.get(edge.targetId)?.kind,edge.targetId).toBe("standard");
      if (String(edge.reviewStatus) !== "rejected") expect(edges.has(edge.id),edge.id).toBe(true);
    }
    expect(nodes.get("math.standard.ccss.a-sse-b-3")?.reviewStatus).toBe("draft");
    expect(projectApprovedReadinessGraph(view).nodes.some(n=>n.kind==="standard")).toBe(false);
  });

  it("loads the saved IM3 graph with all nine modules and 52 lessons", () => {
    const graph = loadMathGraph();
    const view = courseView(graph, "im3");
    expect(view.nodes.filter((n) => n.kind === "content_group")).toHaveLength(9);
    expect(view.nodes.filter((n) => n.kind === "instructional_unit")).toHaveLength(52);
    expect(view.nodes.some((n) => n.id === "math.im3")).toBe(true);
    expect(objectiveNodeIds(graph, "HSA-SSE.B.3")).toContain("math.standard.ccss.hsa-sse-b-3");
    // The saved IM3 tasks assess the two parts separately.
    expect(objectiveNodeIds(view, "A-SSE.B.3a")).toEqual(["math.standard.ccss.hsa-sse-b-3a"]);
    expect(objectiveNodeIds(view, "A-SSE.B.3b")).toEqual(["math.standard.ccss.hsa-sse-b-3b"]);
    expect(objectiveNodeIds(view, "A-SSE.B.3")).toEqual([]);
    expect(new Set(graph.nodes.map((n) => n.id)).size).toBe(graph.nodes.length);
    expect(new Set(graph.edges.map((e) => e.id)).size).toBe(graph.edges.length);
    expect(() => courseView(graph, "unknown")).toThrow(/unknown math course/i);
  });

  it("isolates identical lesson slugs by reachable containers, including cycles", () => {
    expect(courseView(graph, "im3")).toEqual(three);
    const view = courseView(graph, "im1");
    expect(view.nodes).toEqual(one.nodes);
    expect(view.edges).toHaveLength(4);
    expect(view.edges.some((e) => e.type === "prerequisite_for")).toBe(false);
    expect(() => courseView(graph, "im2")).toThrow(/graph/i);
  });

  it.each(["im3", "precalc"])("matches %s extension standards with or without the printed (+)", (course) => {
    const view = courseView(loadMathGraph(), course);
    const extensions = view.nodes.filter(
      (n) => n.kind === "standard" && String(n.metadata.code).endsWith(" (+)"),
    );
    expect(extensions).toHaveLength(10);
    for (const { id, metadata } of extensions) {
      const printed = String(metadata.code);
      const code = printed.slice(0, -4);
      expect(objectiveNodeIds(view, code)).toEqual([id]);
      expect(objectiveNodeIds(view, code.slice(2))).toEqual([id]);
      expect(objectiveNodeIds(view, printed)).toEqual([id]);
    }
    expect(objectiveNodeIds(view, "F-BF.B.4")).toEqual(
      course === "precalc" ? ["math.standard.ccss.hsf-bf-b-4"] : [],
    );
    expect(objectiveNodeIds(view, "F-BF.B.4d")).toEqual(
      course === "im3" ? ["math.standard.ccss.hsf-bf-b-4d"] : [],
    );
    for (const code of ["N-CN.C.9(+)", "N-CN.C.9 (+) ", "N-CN.C.9 (+) (+)"]) {
      expect(objectiveNodeIds(view, code)).toEqual([]);
    }
  });

  it("maps dated extension evidence only to the exact shared standard", () => {
    const combined = loadMathGraph();
    expect(objectiveNodeIds(combined, "F-BF.B.4c")).toEqual([
      "math.standard.ccss.f-bf-b-4c",
      "math.standard.ccss.hsf-bf-b-4c",
    ]);
    const score = {
      objectiveId: "HSN-CN.C.9",
      isProficient: true,
      retentionStrength: 0.9,
      observedAt: 100,
      practiceCoverage: 1,
    };
    const objectiveId = "math.standard.ccss.hsn-cn-c-9";
    expect(graphProficiencies(combined, [score])).toEqual([{ ...score, objectiveId }]);
    expect(combined.nodes.find((n) => n.id === objectiveId)?.reviewStatus).toBe("draft");
    expect(projectApprovedReadinessGraph(combined).nodes.some((n) => n.id === objectiveId)).toBe(false);
  });

  it("shares exact canonical competencies without credit for a skill, an AP code or a subpart", () => {
    const nodes = [
      ...graph.nodes,
      node("skill", "skill", { code: "A-SSE.A.1" }),
      node("subpart", "standard", { code: "A-SSE.A.1a" }),
      node("other", "standard", { framework: "ap", code: "HSA-SSE.A.1" }),
      node("missing", "standard"),
      { ...node("retired", "standard", { code: "A-SSE.A.1" }), reviewStatus: "rejected" as const },
    ];
    expect(objectiveNodeIds({ nodes, edges: [] }, "HSA-SSE.A.1")).toEqual([
      "first-code",
      "later-code",
    ]);
    expect(objectiveNodeIds(courseView(graph, "im3"), "A-SSE.A.1")).toEqual(["later-code"]);
    expect(objectiveNodeIds(graph, "HSA-SSE.A.1a")).toEqual([]);
    expect(projectApprovedReadinessGraph(graph)).toEqual({ nodes: [], edges: [] });
  });

  it("keeps dates and individual skill scores when a standard has two course nodes", () => {
    const score = {
      objectiveId: "A-SSE.A.1",
      isProficient: true,
      retentionStrength: 0.92,
      observedAt: 100,
      practiceCoverage: 1,
    };
    const skill = { ...score, objectiveId: "factor", isProficient: false, observedAt: 110 };
    expect(graphProficiencies(graph, [score, skill])).toEqual([
      { ...score, objectiveId: "first-code" },
      { ...score, objectiveId: "later-code" },
      skill,
    ]);
    expect(score.objectiveId).toBe("A-SSE.A.1");
  });

  it("excludes unrelated skills through shared standards or rejected edges", () => {
    const unrelated = node("other", "skill");
    const rejected = edge("math.im3", "contains", "other");
    rejected.reviewStatus = "rejected";
    const joined = {
      nodes: [...three.nodes, unrelated],
      edges: [...three.edges, rejected, edge("other", "aligned_to_standard", "later-code")],
    };
    expect(courseView(joined, "im3")).toEqual(three);
  });
});

it.each([
  ["im1", 14, 93],
  ["im2", 13, 96],
  ["im3", 9, 52],
  ["precalc", 4, 59],
] as const)("keeps the original %s graph containers in the combined graph", (key, units, lessons) => {
  const view = courseView(loadMathGraph(), key);
  expect(view.nodes.filter((node) => node.kind === "content_group")).toHaveLength(units);
  expect(view.nodes.filter((node) => node.kind === "instructional_unit")).toHaveLength(lessons);
  expect(view.nodes.filter((node) => node.kind === "domain").map((node) => node.id)).toEqual([
    "math." + key,
  ]);
});

it("keeps the 58 AP topics and the review placeholder with their source skills", () => {
  const view = courseView(loadMathGraph(), "precalc");
  const skills=view.nodes.filter(n=>n.kind==="skill");
  expect(skills).toHaveLength(87);
  for (const lesson of ["4.2","4.3","4.9","4.14"]) {
    expect(view.nodes.some(n=>n.id==="math.precalc.lesson."+lesson)).toBe(true);
  }
});
