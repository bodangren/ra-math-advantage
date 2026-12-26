// @vitest-environment node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, it } from "vitest";
import { projectTeacherEvidence } from "@math-platform/knowledge-space-practice";
import {
  type KnowledgeSpace,
  knowledgeSpaceSchema,
  getNodesMissingRequiredAlignments,
} from "@math-platform/knowledge-space-core";

const read = (file: string) =>
  JSON.parse(
    readFileSync(
      resolve(import.meta.dirname, "../../curriculum/skill-graph", file + ".json"),
      "utf8",
    ),
  );
const raw = read("edges");
const course: KnowledgeSpace = raw;
const retired = new Set(course.nodes.filter((n) => n.reviewStatus === "rejected").map((n) => n.id));
const graph = knowledgeSpaceSchema.parse({
  nodes: course.nodes.filter((n) => !retired.has(n.id)),
  edges: course.edges.filter(
    (e) =>
      e.type === "aligned_to_standard" &&
      e.reviewStatus !== "rejected" &&
      !retired.has(e.sourceId) &&
      !retired.has(e.targetId),
  ),
});
const catalog = read("standard-edges");
const standards = graph.nodes.filter((n) => n.kind === "standard");
const scoped = graph.edges.filter(
  (e) => e.type === "aligned_to_standard" && e.metadata?.semanticStatus,
);
const links = (id: string) => scoped.filter((e) => e.sourceId === id);

it.each([
  ["math.standard.ccss.a-rei-b-4b", "x² = 49"],
  ["math.standard.ccss.a-sse-b-3c", "1.15^t as (1.15^(1/12))^(12t) ≈ 1.012^(12t)"],
])("preserves exponents in each copy of %s", (id, example) => {
  for (const copy of [read("nodes"), raw, catalog]) {
    const standard = copy.nodes.find((n: { id: string }) => n.id === id);
    expect(standard?.description).toContain(example);
  }
});

it("resolves each source and uses actual Common Core definitions without duplicate codes", () => {
  expect(getNodesMissingRequiredAlignments(graph)).toEqual([]);
  expect(new Set(standards.map((n) => n.metadata.code)).size).toBe(standards.length);
  expect(
    standards
      .filter(
        (n) =>
          n.metadata.isPlaceholder ||
          !n.description ||
          /placeholder|definition not yet available/i.test(n.title + n.description),
      )
      .map((n) => n.id),
  ).toEqual([]);
  expect(catalog.metadata.alignmentStats.missingStandards).toBe(0);
  expect(catalog.metadata.totalNodes).toBe(catalog.nodes.length);
  const teacher = read("projection/teacher-evidence-map");
  expect(teacher.standards.map((s: { standardId: string }) => s.standardId).sort()).toEqual(
    standards.map((n) => n.id).sort(),
  );
});

it("keeps the scope, reason, source and draft status of each task link in both graphs", () => {
  const ids = new Set(scoped.map((e) => e.sourceId));
  expect([...ids].filter((id) => id.startsWith("math.im1.skill.")).length).toBeGreaterThanOrEqual(
    359,
  );
  expect([...ids].filter((id) => id.startsWith("math.im1.example.")).length).toBeGreaterThanOrEqual(
    29,
  );
  const saved = new Map(catalog.edges.map((e: { id: string }) => [e.id, e]));
  for (const edge of scoped) {
    expect(saved.get(edge.id)).toEqual(raw.edges.find((e: { id: string }) => e.id === edge.id));
    expect(edge.reviewStatus).toBe("draft");
    expect(edge.rationale).toMatch(/\S/);
    expect(edge.sourceRefs?.length).toBeGreaterThan(0);
    expect(["component_of_standard", "direct_scope"]).toContain(edge.metadata?.semanticStatus);
  }
  for (const id of ids) {
    expect(
      links(id).filter((e) => e.metadata?.isPrimary),
      id,
    ).toHaveLength(1);
  }
  const diagnostic = links("math.im1.skill.6.1.diagnose-inequality-solving-errors");
  expect(diagnostic).toMatchObject([
    {
      targetId: "math.standard.ccss.a-rei-b-3",
      metadata: { semanticStatus: "component_of_standard" },
    },
  ]);
  expect(links("math.im1.example.1.1.007").map((e) => e.targetId)).toEqual([
    "math.standard.ccss.6-ee-a-2",
  ]);
  expect(links("math.im1.example.1.1.008").map((e) => e.targetId)).toEqual([
    "math.standard.ccss.7-ee-b-3",
  ]);
});

it("holds unsupported matches out of coverage and sends the weak count classification to review", () => {
  const count = "math.im1.skill.9.2.classify-count-data-as-discrete";
  for (const id of [
    count,
    ...["4.2.013", "10.3.008", "10.3.009"].map((n) => "math.im1.example." + n),
  ]) {
    expect(graph.nodes.find((n) => n.id === id)?.exceptions ?? []).toContainEqual({
      type: "alignment",
      reason: expect.stringMatching(/\S/),
    });
    expect(
      graph.edges.filter(
        (e) =>
          e.type === "aligned_to_standard" && e.sourceId === id && e.reviewStatus !== "rejected",
      ),
    ).toEqual([]);
  }
  const queue = read("standards-review-queue");
  expect(queue).toContainEqual(
    expect.objectContaining({ skillId: count, standardCode: "6.SP.B.5", confidence: "low" }),
  );
  expect(catalog.metadata.alignmentStats.reviewQueue).toBe(queue.length);
});

it.each([
  ["6.1.graph-symbolic-inequalities-on-number-lines", "6-ee-b-8"],
  ["6.1.write-inequalities-from-number-line-graphs", "6-ee-b-8"],
  ["6.1.graph-solved-one-step-inequalities-on-number-lines", "6-ee-b-8"],
  ["9.2.scale-a-dot-plot-number-line", "6-sp-b-4"],
  ["9.2.explain-why-a-dot-plot-scale-may-be-needed", "6-sp-b-4"],
  ["9.2.explain-when-and-how-to-construct-a-histogram", "s-id-a-1"],
  ["9.5.describe-distribution-shape-from-a-histogram", "s-id-a-1"],
])("limits mixed bounds or partial graph work to component evidence for %s", (skill, code) => {
  const link = links("math.im1.skill." + skill).find(
    (e) => e.targetId === "math.standard.ccss." + code,
  );
  expect(link?.metadata?.semanticStatus).toBe("component_of_standard");
});

it("uses task evidence for every active IM1 skill link and keeps lesson suggestions out of practice", () => {
  const active = graph.edges.filter((e) => e.sourceId.startsWith("math.im1.skill."));
  expect(active.filter((e) => !e.metadata?.semanticStatus).map((e) => e.id)).toEqual([]);
  const targets = new Map<string, string[]>();
  for (const edge of active) {
    const list = targets.get(edge.sourceId) ?? [];
    list.push(edge.targetId);
    targets.set(edge.sourceId, list);
  }
  const proposals = read("standards-review-queue");
  expect(catalog.metadata.alignmentStats.reviewQueue).toBe(proposals.length);
  for (const item of proposals) {
    expect(targets.get(item.skillId) ?? []).not.toContain(item.standardId);
    expect(item.sources.length).toBeGreaterThan(0);
  }
  for (const row of read("projection/practice-v1-activity-map").activities) {
    if (!row.nodeId.startsWith("math.im1.skill.")) continue;
    expect([...row.alignmentNodeIds].sort(), row.nodeId).toEqual([...(targets.get(row.nodeId) ?? [])].sort());
  }
  const properties = "math.im1.skill.1.3.identify-and-apply-the-reflexive-symmetric-and-transitive-pr";
  expect(targets.get(properties)).toEqual(["math.standard.ccss.a-rei-a-1"]);
  expect(links(properties)[0].metadata?.semanticStatus).toBe("component_of_standard");
  expect(proposals).toContainEqual(expect.objectContaining({
    skillId: "math.im1.skill.4.3.write-linear-equations-in-slope-intercept-form-given-the-slo",
    standardCode: "8.F.B.4",
  }));
});

it.each([
  ["2.7.solve-literal-equations-and-formulas-for-a-specified-variabl", "a-rei-b-3", "direct_scope"],
  ["6.1.graph-the-solution-set-of-a-one-step-inequality-on-a-number", "6-ee-b-8", "component_of_standard"],
  ["9.2.construct-dot-plots-bar-graphs-and-histograms-to-represent-d", "6-sp-b-4", "direct_scope"],
  ["9.4.determine-the-five-number-summary-and-construct-a-box-plot-f", "6-sp-b-4", "direct_scope"],
  ["9.5.construct-and-interpret-histograms-and-box-plots-to-visualiz", "6-sp-b-4", "direct_scope"],
  ["12.7.use-properties-of-parallel-lines-and-transversals-to-find-un", "8-g-a-5", "component_of_standard"],
])("limits %s to its actual task on %s", (skill, code, scope) => {
  const pairs = links("math.im1.skill." + skill).filter((e) => e.targetId === "math.standard.ccss." + code);
  expect(pairs).toHaveLength(1);
  expect(pairs[0].metadata?.semanticStatus).toBe(scope);
});

it("counts worked examples without treating a skill link as a guided practice activity", () => {
  const saved = read("projection/teacher-evidence-map").standards;
  const fresh = projectTeacherEvidence(course.nodes, course.edges).standards;
  expect(saved).toHaveLength(fresh.length);
  for (const row of fresh) {
    const copy = saved.find((s: { standardId: string }) => s.standardId === row.standardId);
    expect({ ...copy, nodeIds: [...copy.nodeIds].sort() }).toEqual({
      ...row,
      nodeIds: [...row.nodeIds].sort(),
    });
  }
});
