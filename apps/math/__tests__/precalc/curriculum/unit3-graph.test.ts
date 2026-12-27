import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const read = (f: string) => readFileSync("curriculum/precalc/" + f, "utf8");
const graph = (name: string) => JSON.parse(read("skill-graph/" + name + ".json"));
const { nodes, edges } = graph("edges");
const { blueprints } = graph("blueprints");
const { activities, teacherEvidence, srsInputs } = graph("projection/practice-v1-activity-map");
const standardEdges = graph("standard-edges").edges;
const standard = (code: string) => "math.standard.ccss." + code;
type Id = { id: string };
type Row = { nodeId: string };
type Edge = { type: string; sourceId: string; targetId: string };
const topics = Array.from({ length: 15 }, (_, i) => i + 1);

it.each(topics)("keeps the graph and both written phases aligned with Topic 3.%i", (i) => {
  const source = "modules/unit-03-trigonometric-polar/lesson-3-" + i + "/lesson.md";
  const [, , , worked, guided] = read(source)
    .split(/^## .+\n\n### Section: text\n\n/gm)
    .slice(1)
    .map((x) => x.trim());
  const parts = worked.split(/\n+(?=\*\*Example \d+)/);
  const prompts = guided.split(/\n+(?=\*\*Problem \d+)/);
  const lesson = "math.precalc.lesson.3." + i;
  const prefix = "math.precalc.example.3." + i + ".";
  const examples = parts.map((_, j) => prefix + String(j + 1).padStart(3, "0"));
  const bp = blueprints.find((b: Row) => b.nodeId.startsWith("math.precalc.skill.3." + i + "."));
  expect(bp.sourceNodeIds).toEqual(examples);
  expect(
    nodes
      .filter((n: Id) => n.id.startsWith(prefix))
      .map((n: Id) => n.id)
      .sort(),
  ).toEqual(examples);
  for (const [j, id] of examples.entries()) {
    const ex = nodes.find((n: Id) => n.id === id);
    expect(ex.metadata.rawText, id).toBe(parts[j]);
    expect(ex.sourceRefs.join(" ")).toContain(source);
    expect(ex.reviewStatus).toBe("draft");
    for (const [type, sourceId, targetId] of [
      ["contains", lesson, id],
      ["appears_in_context", id, lesson],
    ]) {
      expect(
        edges.filter(
          (e: Edge) => e.type === type && e.sourceId === sourceId && e.targetId === targetId,
        ),
      ).toHaveLength(1);
    }
    const links = edges.filter((e: Edge) => e.sourceId === id && e.type === "aligned_to_standard");
    expect(standardEdges.filter((e: Edge) => e.sourceId === id)).toEqual(links);
    for (const link of links) {
      expect(link.reviewStatus).toBe("draft");
      expect(["direct_scope", "component_of_standard"]).toContain(link.metadata.semanticStatus);
    }
  }
  const w = bp.workedExampleSpec,
    g = bp.guidedPracticeSpec;
  expect(w.givens).toEqual([worked]);
  expect(w.target.workedSolutions).toBe(worked);
  expect(w.steps.map((s: { description: string }) => s.description)).toEqual(parts);
  expect(w.explanation).toBe(worked);
  expect(g.scaffoldedPrompt).toBe(guided);
  expect(g.stepPrompts).toEqual(prompts);
  expect(g.checksPerStep.map((s: { check: string }) => s.check)).toEqual(prompts);
  expect(g.hints).toHaveLength(prompts.length);
  for (const [j, p] of prompts.entries()) expect(p).toContain(g.hints[j]);
  const matches = (r: Row) => r.nodeId === bp.nodeId;
  const rows = activities.filter(matches);
  expect(rows).toMatchObject([
    { mode: "worked_example", props: { content: worked }, srsEligible: false },
    { mode: "guided_practice", props: { content: guided }, srsEligible: false },
  ]);
  const support = edges
    .filter(
      (e: Edge) =>
        ["prerequisite_for", "supports", "extends"].includes(e.type) && e.targetId === bp.nodeId,
    )
    .map((e: Edge) => e.sourceId);
  for (const r of rows) expect(r.sourceNodeIds).toEqual([...new Set([...examples, ...support])]);
  for (const code of bp.alignmentNodeIds) expect(nodes.some((n: Id) => n.id === code)).toBe(true);
  expect(srsInputs.find(matches)).toMatchObject({
    standards: bp.alignmentNodeIds,
    generatorReady: false,
  });
  expect(teacherEvidence.skills.find(matches)).toMatchObject({
    standardsCovered: bp.alignmentNodeIds,
    independentPracticeReady: false,
  });
  const codes = teacherEvidence.standards
    .filter((s: { nodeIds: string[] }) => s.nodeIds.includes(bp.nodeId))
    .map((s: { standardId: string }) => s.standardId);
  expect(codes.sort()).toEqual([...bp.alignmentNodeIds].sort());
});

it("distinguishes the assessed task from component work and from polar graphing", () => {
  const codes = (id: string) =>
    standardEdges
      .filter((e: Edge) => e.sourceId === "math.precalc.example.3." + id)
      .map((e: Edge) => e.targetId)
      .sort();
  expect(codes("8.004")).toEqual(["hsf-tf-a-2", "hsf-tf-a-3"].map(standard));
  expect(codes("8.005")).toEqual([standard("hsf-tf-a-2")]);
  expect(codes("8.006")).toEqual(["hsf-bf-b-3", "hsf-if-c-7e"].map(standard));
  expect(codes("12.005")).toEqual([standard("a-rei-a-1")]);
  expect(codes("12.006")).toEqual([standard("f-tf-c-9")]);
  expect(codes("14.005")).toEqual([standard("g-gpe-a-1")]);
  for (const i of [13, 14]) {
    for (let j = 1; j <= 4; j++) expect(codes(i + ".00" + j)).toEqual([]);
    expect(
      blueprints.find((r: Row) => r.nodeId.startsWith("math.precalc.skill.3." + i + "."))
        .alignmentNodeIds,
    ).toEqual([]);
  }
});

it("validates course records and requires explicit scope for every Unit 3 example and skill", async () => {
  const { knowledgeSpaceSchema, validateKnowledgeSpace } =
    await import("@math-platform/knowledge-space-core");
  const parsed = knowledgeSpaceSchema.safeParse(graph("edges"));
  expect(parsed.error?.issues.map((e) => e.path.join(".")) ?? []).toEqual([]);
  if (!parsed.success) return;
  const errors = validateKnowledgeSpace(parsed.data).errors;
  expect(errors.filter((e) => e.nodeId?.match(/^math\.precalc\.(skill|example)\.3\./))).toEqual([]);
  for (const b of blueprints.filter((b: Row) => b.nodeId.startsWith("math.precalc.skill.3."))) {
    const links = edges.filter(
      (e: Edge) => e.type === "aligned_to_standard" && e.sourceId === b.nodeId,
    );
    expect(links.map((e: Edge) => e.targetId)).toEqual(b.alignmentNodeIds);
    expect(standardEdges.filter((e: Edge) => e.sourceId === b.nodeId)).toEqual(links);
  }
  expect(nodes.find((n: Id) => n.id === "math.precalc.example.3.1.002").title).toMatch(
    /period (of )?(6|six)/i,
  );
  expect(nodes.find((n: Id) => n.id === "math.precalc.example.3.6.003").title).toMatch(/describe/i);
});
