import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { knowledgeSpaceSchema, validateKnowledgeSpace } from "@math-platform/knowledge-space-core";
import { getGenerator } from "@math-platform/math-content/knowledge-space";
const read = (name: string) => readFileSync("curriculum/precalc/" + name, "utf8");
const graph = (name: string) => JSON.parse(read("skill-graph/" + name + ".json"));
const { nodes, edges } = graph("edges");
type Node = {
  id: string;
  kind: string;
  reviewStatus: string;
  generatorKey?: string;
  independentPracticeReady?: boolean;
};
type Edge = { type: string; sourceId: string; targetId: string };
type Row = { nodeId: string };
const links = (id: string, type: string) =>
  edges.filter((e: Edge) => e.type === type && e.sourceId === id).map((e: Edge) => e.targetId);
const node = (id: string) => nodes.find((n: Node) => n.id === id);
const { blueprints } = graph("blueprints");
const { activities, teacherEvidence, srsInputs } = graph("projection/practice-v1-activity-map");
it.each([
  ["math.standard.ccss.hsn-cn-c-8", "x² + 4 as (x + 2i)(x – 2i)"],
  ["math.standard.ccss.hsa-sse-b-3c", "1.15^t as (1.15^(1/12))^(12t) ≈ 1.012^(12t)"],
])("preserves exponents in each copy of %s", (id, example) => {
  for (const copy of [graph("nodes"), graph("draft-nodes"), { nodes }, graph("standard-edges")]) {
    const standard = copy.nodes.find((n: { id: string }) => n.id === id);
    expect(standard?.description).toContain(example);
  }
});

it("validates every AP node and edge and excludes the rejected duplicate", () => {
  const data = { nodes, edges };
  expect(knowledgeSpaceSchema.safeParse(data).success).toBe(true);
  expect(
    validateKnowledgeSpace(data)
      .errors.map((e) => e.code)
      .filter((v, i, a) => a.indexOf(v) === i),
  ).toEqual([]);
  expect(nodes).toEqual(graph("nodes").nodes);
  expect(new Set(edges.map((e: Edge) => [e.sourceId, e.type, e.targetId].join(" "))).size).toBe(
    edges.length,
  );
  expect(teacherEvidence.skills).toHaveLength(87);
  for (const n of nodes as Node[]) {
    if (n.kind !== "skill" || n.reviewStatus === "rejected") continue;
    const id = n.id;
    const refs = links(id, "aligned_to_standard");
    const required = edges
      .filter((e: Edge) => e.type === "prerequisite_for" && e.targetId === id)
      .map((e: Edge) => e.sourceId);
    expect(srsInputs.find((r: Row) => r.nodeId === id)?.prerequisites, id).toEqual(required);
    expect(teacherEvidence.skills.find((r: Row) => r.nodeId === id)?.prerequisitesMet, id).toBe(
      required.length === 0,
    );
    expect(teacherEvidence.skills.find((r: Row) => r.nodeId === id)?.standardsCovered, id).toEqual(
      refs,
    );
    expect(srsInputs.find((r: Row) => r.nodeId === id)?.standards, id).toEqual(refs);
    for (const a of activities.filter((r: Row) => r.nodeId === id))
      expect(a.alignmentNodeIds, id).toEqual(refs);
  }
});
it("runs the registered generators for all 16 ready skills without approving new credit", () => {
  const ready = nodes.filter((n: Node) => n.kind === "skill" && n.independentPracticeReady);
  expect(ready).toHaveLength(16);
  for (const { id, generatorKey } of ready) {
    const generator = getGenerator(generatorKey);
    expect(generator.nodeIds).toContain(id);
    for (const seed of [0, 1, 17]) {
      const result = generator.generate({ nodeId: id, seed, difficulty: 0.5 });
      expect(result.prompt.length).toBeGreaterThan(0);
      expect(result.expectedAnswer).toBeDefined();
    }
    const targets = links(id, "generated_by");
    expect(targets, id).toHaveLength(1);
    expect(node(targets[0])).toMatchObject({
      kind: "generator",
      generatorKey,
      reviewStatus: "draft",
    });
  }
});
const units = [
  "unit-01-polynomial-rational",
  "unit-02-exponential-logarithmic",
  "",
  "unit-04-parameters-vectors-matrices",
];
const topics = [1, 2, 4].flatMap((u) =>
  Array.from({ length: u === 2 ? 15 : 14 }, (_, i) => [u, i + 1]),
);
it.each(topics)("connects the current Worked and Guided sections in Topic %i.%i", (u, i) => {
  const source = "modules/" + units[u - 1] + "/lesson-" + u + "-" + i + "/lesson.md";
  const lesson = read(source);
  // Topic 1.1 has both reference examples and a second group for the class.
  const start = lesson.indexOf("## Worked Example");
  expect(start).toBeGreaterThan(0);
  const worked = lesson
    .slice(start)
    .split("## Guided Practice")[0]
    .split("### Section: text")
    .slice(1)
    .join("### Section: text")
    .split("**Optional review")[0]
    .trim();
  const guided = lesson
    .split("## Guided Practice")[1]
    .split("## Independent Practice")[0]
    .split("### Section: text")[1]
    .trim();
  const topic = u + "." + i;
  const examples = worked.split(/\n+(?=\*\*Example \d+)/);
  const ordinals =
    topic === "1.1"
      ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 13]
      : examples.map((_, j) =>
          topic === "1.14" && j === 2 ? 6 : j + 1 + (topic === "1.2" ? 6 : topic === "1.6" ? 5 : 0),
        );
  const ids = ordinals.map(
    (x) => "math.precalc.example." + topic + "." + String(x).padStart(3, "0"),
  );
  const parent = "math.precalc.lesson." + topic;
  for (const [j, id] of ids.entries()) {
    const ex = node(id);
    expect(ex, id).toBeDefined();
    expect(links(parent, "contains"), id).toContain(id);
    expect(links(id, "appears_in_context"), id).toContain(parent);
    if (topic === "1.1" && j < 2) expect(ex.sourceRefs[0]).toContain("Passwater.pdf");
    else if (topic === "1.1") expect(worked).toContain(ex.metadata.rawText);
    else expect(ex.metadata.rawText, id).toBe(examples[j]);
  }
  for (const bp of blueprints.filter(
    (r: Row & { rendererKey: string }) =>
      r.nodeId.startsWith("math.precalc.skill." + topic + ".") &&
      r.rendererKey === "lesson-written-response",
  )) {
    expect(bp.sourceNodeIds).toEqual(ids);
    const w = bp.workedExampleSpec,
      g = bp.guidedPracticeSpec;
    expect(w.steps.map((s: { description: string }) => s.description)).toEqual(examples);
    expect(w.target.workedSolutions).toBe(worked);
    expect(g.scaffoldedPrompt).toBe(guided);
    expect(g.checksPerStep.map((s: { check: string }) => s.check)).toEqual(g.stepPrompts);
    for (const hint of g.hints)
      expect(["1.8", "1.9"].includes(topic) ? lesson : guided).toContain(hint);
    expect(activities.filter((r: Row) => r.nodeId === bp.nodeId)).toMatchObject([
      { props: { content: worked }, srsEligible: false },
      { props: { content: guided }, srsEligible: false },
    ]);
  }
});
it("keeps the 2021 prediction separate from interpolation and requires the inverse only for recovery", () => {
  expect(node("math.precalc.example.1.14.003").metadata.rawText).toContain("2021");
  expect(node("math.precalc.example.1.14.006").metadata.rawText).toContain("2008");
  const inverse = "math.precalc.skill.4.11.compute-determinant-and-inverse-of-matrices";
  const tank = "math.precalc.skill.4.14.model-contexts-with-matrices";
  expect(links(inverse, "prerequisite_for")).not.toContain(tank);
  expect(links(inverse, "supports")).toContain(tank);
});

it("pairs each retained dashboard prerequisite with its own independent check", async () => {
  const { dashboardChecks } = await import("@/lib/precalc/practice/dashboard-checks");
  const checks = ["rates", "polynomials", "zeros"].flatMap((name) =>
    Object.values(JSON.parse(read("skill-checks/" + name + ".json")) as Record<
      string, { row: number; lesson: string; confirmation: { prompt: string } }
    >),
  );
  const offered = dashboardChecks.flatMap(([target, , topic, , earlier]) => {
    if (!earlier) return [];
    const task = checks.find((entry) => entry.row === earlier.row);
    expect(task?.lesson).toBe("Topic " + topic);
    expect(task?.confirmation.prompt).toBeTruthy();
    return [[target, earlier.row]];
  });
  expect(offered).toEqual([
    ["math.precalc.skill.1.5.determine-least-polynomial-degree-from-zeros-and-conjugate-pairs", 776],
    ["math.precalc.skill.1.2.identify-least-pointwise-rate-of-change-from-graphs", 859],
    ["math.precalc.skill.1.4.determine-end-behavior-from-leading-term", 868],
  ]);
});

it("keeps optional methods out of AP readiness across the four units", () => {
  const skillLinks = edges.filter((e: Edge) => node(e.sourceId)?.kind === "skill" && node(e.targetId)?.kind === "skill");
  expect(skillLinks.filter((e: Edge) => e.type === "supports")).toHaveLength(70);
  const pairs = skillLinks
    .filter((e: Edge) => e.type === "prerequisite_for")
    .map((e: Edge) => [e.sourceId, e.targetId].map(id => id.replace("math.precalc.skill.", "")).join(" → "));
  expect(pairs.sort()).toEqual([
    "1.1.determine-rate-of-change-sign-from-graphs → 1.4.describe-rate-of-change-behavior-on-intervals",
    "1.2.compare-pointwise-rates-of-change-from-graphs → 1.2.identify-least-pointwise-rate-of-change-from-graphs",
    "1.2.compute-and-interpret-average-rate-of-change → 3.15.analyze-rates-of-change-in-polar-functions",
    "1.2.compute-and-interpret-average-rate-of-change → 4.3.compute-rates-of-change-for-parametric-functions",
    "1.4.identify-polynomial-degree-and-leading-coefficient → 1.4.determine-end-behavior-from-leading-term",
    "1.4.identify-polynomial-degree-and-leading-coefficient → 1.7.classify-rational-end-behavior-three-cases",
    "1.5.apply-complex-conjugate-zeros-theorem → 1.5.determine-least-polynomial-degree-from-zeros-and-conjugate-pairs",
    "1.8.find-rational-function-zeros-with-domain-restrictions → 1.8.solve-rational-inequalities-by-sign-chart",
    "1.10.distinguish-holes-from-vertical-asymptotes → 1.10.construct-rational-functions-with-specified-discontinuities",
    "3.2.evaluate-sine-cosine-and-tangent-using-the-unit-circle → 3.3.find-exact-trigonometric-values-at-special-angles",
    "4.12.apply-linear-transformations-using-matrices → 4.13.interpret-matrices-as-functions",
  ].sort());
});
