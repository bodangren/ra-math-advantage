import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { knowledgeSpaceSchema, validateKnowledgeSpace } from "@math-platform/knowledge-space-core";
import { projectTeacherEvidence } from "@math-platform/knowledge-space-practice";
import type { KnowledgeSpaceNode, KnowledgeSpaceEdge } from "@math-platform/knowledge-space-core";
import { parseClassPeriodPlan } from "../../lib/curriculum/audit";
import {
  loadFullCurriculumGraph,
  projectApprovedReadinessGraph,
} from "../../lib/curriculum/skill-graph-loader";
import teacher from "../../curriculum/im3/skill-graph/projection/teacher-evidence-map.json";
import activities from "../../curriculum/im3/skill-graph/projection/practice-v1-activity-map.json";
import credit from "../../curriculum/im3/skill-graph/im3-independent-practice-credit.json";

const { nodes, edges } = loadFullCurriculumGraph();
const examples = nodes.filter((n) => n.kind === "worked_example");
const substitutes = ["1.5-6", "2.3-6", "4.1-3"];
const supplements = ["5.4.026", "7.6.032", "8.4.022", "9.7.034"].map(
  (s) => "math.im3.example." + s,
);
const slot = (n: KnowledgeSpaceNode) =>
  [n.metadata?.module, n.metadata?.lesson].join(".") + "-" + n.metadata?.exampleNumber;
const modules = Array.from({ length: 9 }, (_, i) => i + 1);

it.each(modules)(
  "places every Module %i app example in the plan and the generated periods",
  async (m) => {
    const rows = parseClassPeriodPlan(
      readFileSync(`curriculum/im3/module-${m}-class-period-plan.md`, "utf8"),
      m,
    );
    const { periods } = JSON.parse(
      readFileSync(`curriculum/im3/implementation/class-period-packages/module-${m}.json`, "utf8"),
    );
    const expected: string[] = [];
    const actual: string[] = [];
    const lessons = nodes.filter(
      (n) => n.kind === "instructional_unit" && n.metadata?.module === String(m),
    );
    for (const lesson of lessons) {
      const l = lesson.metadata?.lesson;
      const revised = await import(`../../curriculum/im3/lesson-${m}-${l}-revised.ts`);
      const app = revised[`lesson${m}${l}Examples`] as { number: number; title: string }[];
      for (const e of app) expected.push(`${m}.${l}-${e.number}`);
      for (const row of rows.filter(
        (r) => r.dayType === "instruction" && r.sourceLesson === `${m}-${l}`,
      )) {
        const [label, titles] = row.workedExamples.split(" — ");
        const numbers = label
          .split(/Examples? /)[1]
          .split(" and ")
          .flatMap((group) => {
            const [first, last = first] = group.split("-").map(Number);
            return Array.from({ length: last - first + 1 }, (_, i) => first + i);
          });
        expect(titles).toBe(
          numbers.map((num) => app.find((e) => e.number === num)?.title).join("; "),
        );
        expect(periods[row.period - 1].workedExamples).toBe(row.workedExamples);
        for (const n of numbers) actual.push(`${m}.${l}-${n}`);
      }
    }
    expect(expected.length).toBeGreaterThan(0);
    // The growth example continues into a second period for the inequality.
    if (m === 6) expected.push("6.5-1");
    expect(actual.sort()).toEqual(expected.sort());
    const sourceSlots = examples
      .filter((n) => n.metadata?.module === String(m) && !supplements.includes(n.id))
      .map(slot);
    expect(sourceSlots.sort()).toEqual(
      [...new Set(expected.filter((k) => !substitutes.includes(k)))].sort(),
    );
  },
);

function catalog(file: string) {
  return JSON.parse(readFileSync(`curriculum/im3/skill-graph/${file}.json`, "utf8")) as {
    nodes: KnowledgeSpaceNode[];
    edges: KnowledgeSpaceEdge[];
  };
}

it("resolves source IDs consistently and preserves the separate assignment decisions", () => {
  expect(examples).toHaveLength(290);
  expect(examples.find((n) => n.id === "math.im3.example.4.1.002")?.metadata?.exampleNumber).toBe(
    4,
  );
  expect(examples.find((n) => n.id === "math.im3.example.4.1.006")?.metadata?.exampleNumber).toBe(
    2,
  );
  for (const key of ["1.5-6", "4.1-3"]) expect(Object.keys(credit.assigned)).not.toContain(key);
  expect(credit.assigned["2.3-6"]).toBe(
    "math.us-hs.skill.multiply-polynomials-using-the-distributive-property-and-foi",
  );
  for (const id of supplements) {
    const n = examples.find((n) => n.id === id);
    expect(n?.reviewStatus).toBe("draft");
    expect(n?.metadata?.exampleNumber).toBeUndefined();
    expect(edges.filter((e) => e.sourceId === id).map((e) => e.type)).toEqual([
      "appears_in_context",
    ]);
  }
  const index = (ns: KnowledgeSpaceNode[]) =>
    new Map(ns.filter((n) => n.kind === "worked_example").map((n) => [n.id, n]));
  for (const name of ["draft-nodes", "edges", "standard-edges"]) {
    expect(index(catalog(name).nodes), name).toEqual(index(examples));
  }
  expect(index(modules.flatMap((m) => catalog(`module-${m}/nodes`).nodes))).toEqual(
    index(examples),
  );
  expect(
    projectApprovedReadinessGraph({ nodes, edges }).nodes.some((n) => n.kind === "worked_example"),
  ).toBe(false);
});

it("links each source to its lesson in both directions and keeps draft standards separate from skill evidence", () => {
  const ids = new Set(nodes.map((n) => n.id));
  expect(ids.size).toBe(nodes.length);
  expect(new Set(edges.map((e) => e.id)).size).toBe(edges.length);
  const alignments = edges.filter(
    (e) => e.type === "aligned_to_standard" && e.sourceId.startsWith("math.im3.example."),
  );
  expect(alignments).toHaveLength(448);
  for (const e of alignments) {
    expect(ids.has(e.targetId)).toBe(true);
    expect(e.reviewStatus).toBe("draft");
  }
  for (const n of examples) {
    const lesson = `math.im3.lesson.${n.metadata?.module}.${n.metadata?.lesson}`;
    expect(
      edges.filter((e) => e.targetId === n.id && e.type === "contains").map((e) => e.sourceId),
    ).toEqual([lesson]);
    expect(
      edges
        .filter((e) => e.sourceId === n.id && e.type === "appears_in_context")
        .map((e) => e.targetId),
    ).toEqual([lesson]);
    if (!supplements.includes(n.id))
      expect(
        alignments.some((e) => e.sourceId === n.id),
        n.id,
      ).toBe(true);
  }
  const targets = (id: string) =>
    alignments
      .filter((e) => e.sourceId === "math.im3.example." + id)
      .map((e) => e.targetId)
      .sort();
  expect(targets("1.1.004")).toEqual(["math.standard.ccss.hsf-if-b-6"]);
  expect(targets("1.4.025")).not.toContain("math.standard.ccss.hsn-cn-c-8");
  expect(targets("9.7.033")).toEqual([
    "math.standard.ccss.f-tf-b-7",
    "math.standard.ccss.g-srt-c-8",
  ]);
});

it("shows the current standards and examples in both teacher views", () => {
  const projected = projectTeacherEvidence(nodes, edges);
  for (const view of [teacher, activities.teacherEvidence]) {
    expect(view.standards).toEqual(projected.standards);
    expect(view.attemptArtifacts).toEqual(projected.attemptArtifacts);
  }
});

it("keeps every source traceable and explains the four pending standard links", () => {
  const graph = { nodes, edges };
  expect(knowledgeSpaceSchema.safeParse(graph).success).toBe(true);
  expect(validateKnowledgeSpace(graph).errors).toEqual([]);
  for (const id of supplements) {
    expect(examples.find((n) => n.id === id)?.exceptions).toEqual([
      { type: "alignment", reason: expect.stringContaining("draft") },
    ]);
  }
});

it.each(modules)("keeps Module %i example links consistent with the course graph", (m) => {
  const prefix = "math.im3.example." + m + ".";
  const relevant = (e: KnowledgeSpaceEdge) =>
    (e.sourceId.startsWith(prefix) || e.targetId.startsWith(prefix)) &&
    (m !== 1 || e.type !== "aligned_to_standard");
  const index = (rows: KnowledgeSpaceEdge[]) =>
    new Map(rows.filter(relevant).map((e) => [e.id, e]));
  expect(index(catalog(`module-${m}/edges`).edges)).toEqual(index(edges));
});
