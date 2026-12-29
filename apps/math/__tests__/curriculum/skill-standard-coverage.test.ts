import {
  projectActivityMap,
  projectSrsInputs,
  type KnowledgeBlueprint,
} from "@math-platform/knowledge-space-practice";
import { readFileSync } from "node:fs";
import { it, expect } from "vitest";
import type { KnowledgeSpaceEdge, KnowledgeSpaceNode } from "@math-platform/knowledge-space-core";
import {
  loadFullCurriculumGraph,
  projectApprovedReadinessGraph,
} from "../../lib/curriculum/skill-graph-loader";
import credit from "../../curriculum/im3/skill-graph/im3-independent-practice-credit.json";
import teacher from "../../curriculum/im3/skill-graph/projection/teacher-evidence-map.json";
import activities from "../../curriculum/im3/skill-graph/projection/practice-v1-activity-map.json";
import cards from "../../curriculum/im3/skill-graph/projection/srs-input.json";
import moduleOne from "../../curriculum/im3/skill-graph/module-1/projection/practice-v1-activity-map.json";
import blueprints from "../../curriculum/im3/skill-graph/blueprints.json";

const { nodes, edges } = loadFullCurriculumGraph();
const skills = nodes.filter((n) => n.kind === "skill");
const links = edges.filter(
  (e) => e.type === "aligned_to_standard" && e.sourceId.startsWith("math.im3.skill."),
);
const targets = (id: string) => links.filter((e) => e.sourceId === id).map((e) => e.targetId);
function read(name: string) {
  return JSON.parse(readFileSync("curriculum/im3/skill-graph/" + name + ".json", "utf8")) as {
    edges: KnowledgeSpaceEdge[];
    nodes: KnowledgeSpaceNode[];
  };
}
it("places all 110 skills in existing lessons without activating unapproved prerequisites", () => {
  expect(skills).toHaveLength(110);
  const lessonIds = new Set(nodes.filter((n) => n.kind === "instructional_unit").map((n) => n.id));
  for (const node of skills) {
    const id = "math.im3.lesson." + node.metadata?.module + "." + node.metadata?.lesson;
    expect(lessonIds.has(id), node.id).toBe(true);
    for (const es of [edges, read("module-" + node.metadata?.module + "/edges").edges]) {
      expect(
        es.filter((e) => e.type === "contains" && e.targetId === node.id).map((e) => e.sourceId),
        node.id,
      ).toEqual([id]);
    }
  }
  expect(projectApprovedReadinessGraph({ nodes, edges }).nodes).toHaveLength(0);
});
it("keeps graphing methods optional and checks the imaginary unit before complex operations", () => {
  const source = "math.im3.skill.1.3.understand-and-use-the-imaginary-unit-i";
  const target = "math.im3.skill.1.3.perform-operations-with-complex-numbers";
  // The module stores the source weights. The course stores normalized weights.
  const moduleEdges = read("module-1/edges").edges;
  for (const graph of [edges, moduleEdges]) {
    expect(graph.filter((edge) => edge.type === "prerequisite_for")).toMatchObject([
      {
        sourceId: source,
        targetId: target,
        reviewStatus: "draft",
        weight: graph === edges ? 1 : 0.9,
      },
    ]);
    for (const suffix of ["057", "059", "064"]) {
      expect(graph.find((edge) => edge.id === "math.im3.edge.m1." + suffix)).toMatchObject({
        type: "supports",
        reviewStatus: "draft",
        weight: graph === edges ? 0.75 : suffix === "057" ? 0.8 : 0.7,
      });
    }
  }
  for (const view of [teacher, activities.teacherEvidence, moduleOne.teacherEvidence]) {
    expect(view.prerequisiteGaps).toMatchObject([{ nodeId: target, missingPrerequisites: [source] }]);
    expect(
      view.skills.filter((entry) => !entry.prerequisitesMet).map((entry) => entry.nodeId),
    ).toEqual([target]);
  }
  for (const view of [cards, activities, moduleOne]) {
    expect(view.srsInputs.filter((entry) => entry.prerequisites.length)).toMatchObject([
      { nodeId: target, prerequisites: [source] },
    ]);
  }
});
it("uses the reviewed shared standards for automatically mapped skills and retains component scope", () => {
  const generated = links.filter((e) => e.derived);
  expect(new Set(generated.map((e) => e.sourceId)).size).toBe(94);
  const crosswalk = new Map(Object.entries(credit.standards));
  const checked = new Set<string>();
  let components = 0;
  for (const id of new Set(generated.map((e) => e.sourceId))) {
    const rows = generated.filter((e) => e.sourceId === id);
    const ref = rows[0].sourceRefs?.[0];
    if (!ref || typeof ref === "string" || !ref.location)
      throw new Error("Missing shared skill for " + id);
    expect(ref.location.startsWith("math.us-hs.skill.")).toBe(true);
    expect(rows.every((e) => e.reviewStatus === "draft")).toBe(true);
    const expected = crosswalk.get(ref.location);
    if (!expected) continue;
    checked.add(ref.location);
    const normalized = targets(id).map((x) => x.replace(/^math\.standard\.ccss\.(hs)?/, ""));
    // Two current exercises have a different scope from the earlier lesson projection.
    if (id.startsWith("math.im3.skill.5.3.analyze-expressions")) {
      expect(normalized.sort()).toEqual(["f-if-c-7e", "f-le-b-5"]);
      // These questions only simplify powers of e.
      expect(expected).toEqual([{ code: "8.EE.A.1", scope: "direct" }]);
      continue;
    }
    if (id.startsWith("math.im3.skill.8.4.classify")) {
      expect(normalized).toEqual(["s-md-a-1"]);
      // The student must also compute the expected value.
      expect(expected).toEqual([
        { code: "S-MD.A.1", scope: "direct", plus: true },
        { code: "S-MD.A.2", scope: "direct", plus: true },
      ]);
      continue;
    }
    expect(normalized.sort(), id).toEqual(
      expected.map((v) => v.code.toLowerCase().replaceAll(".", "-")).sort(),
    );
    components += expected.filter((v) => v.scope === "component").length;
  }
  expect(checked.size).toBe(81);
  expect(components).toBe(72);
});
it("separates complex arithmetic, polynomial graphing, random variables and expected value", () => {
  const codes = (key: string) =>
    targets(skills.find((n) => n.id.startsWith("math.im3.skill." + key))!.id);
  expect(codes("1.3.perform-operations")).toEqual([
    "math.standard.ccss.n-cn-a-2",
    "math.standard.ccss.hsn-cn-a-3",
  ]);
  expect(codes("3.1.solve-polynomial")).toEqual(["math.standard.ccss.hsa-rei-d-11"]);
  expect(codes("8.4.classify")).toEqual(["math.standard.ccss.hss-md-a-1"]);
  expect(skills.find((n) => n.title.startsWith("8f:"))?.title).toBe(
    "8f: Classify random variables and analyze probability distributions",
  );
  expect(
    credit.standards[credit.assigned["8.4-2"] as keyof typeof credit.standards].map((s) => s.code),
  ).toEqual(["S-MD.A.2"]);
  expect(Object.keys(credit.assigned)).not.toContain("8.4-1");
});
it("keeps standard targets consistent in lesson materials, the teacher report and scheduled review", () => {
  for (const n of skills) {
    const match = targets(n.id).sort();
    expect(match.length).toBeGreaterThan(0);
    const same = (ids: string[]) => expect([...ids].sort(), n.id).toEqual(match);
    for (const view of [teacher, activities.teacherEvidence]) {
      same(view.skills.find((row) => row.nodeId === n.id)!.standardsCovered);
    }
    same(cards.srsInputs.find((row) => row.nodeId === n.id)!.standards);
    const blueprint = blueprints.blueprints.find((row) => row.nodeId === n.id);
    if (blueprint?.alignmentNodeIds.length) same(blueprint.alignmentNodeIds);
    for (const map of n.metadata?.module === "1" ? [activities, moduleOne] : [activities]) {
      same(map.teacherEvidence.skills.find((row) => row.nodeId === n.id)!.standardsCovered);
      same(map.srsInputs.find((row) => row.nodeId === n.id)!.standards);
      for (const row of map.activities.filter((row) => row.nodeId === n.id))
        same(row.alignmentNodeIds);
    }
  }
});

it("excludes empty Independent specifications and uses the current standard order for practice and review", () => {
  const specs = blueprints.blueprints as unknown as KnowledgeBlueprint[];
  const projected = projectActivityMap(nodes, edges, specs);
  expect(activities.activities.map((row) => row.stableActivityId)).toEqual(
    projected.map((row) => row.stableActivityId),
  );
  expect(activities.activities).toEqual(projected);
  const scheduled = projectSrsInputs(nodes, edges, specs);
  expect(cards.srsInputs).toEqual(scheduled);
  expect(activities.srsInputs).toEqual(scheduled);
});
