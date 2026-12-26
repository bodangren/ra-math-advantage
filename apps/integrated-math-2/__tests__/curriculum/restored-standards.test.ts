// @vitest-environment node
import { readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { expect, it } from "vitest";
import { knowledgeSpaceSchema } from "@math-platform/knowledge-space-core";
import {
  projectTeacherVisualization,
  projectStudentVisualization,
} from "@math-platform/knowledge-space-practice";
import teacher from "../../curriculum/skill-graph/projection/teacher-evidence-map.json";
import review from "../../curriculum/skill-graph/projection/srs-input.json";
import queue from "../../curriculum/skill-graph/standards-review-queue.json";
import blueprints from "../../curriculum/skill-graph/blueprints.json";

const read = (name: string) =>
  JSON.parse(
    readFileSync(
      resolve(import.meta.dirname, "../../curriculum/skill-graph", name + ".json"),
      "utf8",
    ),
  );
const course = knowledgeSpaceSchema.parse(read("edges"));
const catalog = knowledgeSpaceSchema.parse(read("standard-edges"));
const copies = [read("nodes"), read("draft-nodes"), read("standard-edges")];
const objective = (lesson: string, number: number) =>
  "math.im2.skill." + lesson + ".source-objective-" + number;
const standard = (code: string) => "math.standard.ccss." + code;
const targets = (id: string) =>
  course.edges.filter((e) => e.type === "aligned_to_standard" && e.sourceId === id);
const skills = course.nodes.filter(
  (n) => n.kind === "skill" && n.id.includes(".source-objective-"),
);
const examples = course.nodes.filter(
  (n) =>
    n.kind === "worked_example" &&
    Number(n.metadata.module) >= 6 &&
    Number(n.metadata.module) <= 12,
);

it("replaces temporary review notes with task evidence or a specific exception", () => {
  expect(skills).toHaveLength(53);
  expect(
    [...examples, ...skills]
      .filter((n) =>
        n.exceptions?.some(
          (e) => e.type === "alignment" && /restored|pending content review/i.test(e.reason),
        ),
      )
      .map((n) => n.id),
  ).toEqual([]);
  const scoped = course.edges.filter(
    (e) => e.type === "aligned_to_standard" && e.metadata?.semanticStatus,
  );
  const worked = examples.filter((n) => scoped.some((e) => e.sourceId === n.id));
  expect(worked.length).toBeGreaterThanOrEqual(70);
  for (const node of [...skills, ...worked]) {
    for (const copy of copies)
      expect(copy.nodes.find((n: { id: string }) => n.id === node.id)).toEqual(node);
    const links = targets(node.id);
    const rows = queue.items.filter((r) => r.nodeId === node.id);
    const exception = node.exceptions?.find((e) => e.type === "alignment");
    if (!links.length) {
      expect(exception?.reason, node.id).toMatch(/\S/);
      expect(rows).toMatchObject([{ issue: "ALIGNMENT_MISSING", reason: exception?.reason }]);
      continue;
    }
    expect(exception).toBeUndefined();
    expect(rows).toHaveLength(links.length);
    expect(links.filter((e) => e.metadata?.isPrimary)).toHaveLength(1);
    for (const e of links) {
      expect(e.reviewStatus).toBe("draft");
      expect(["component_of_standard", "direct_scope"]).toContain(e.metadata?.semanticStatus);
      expect(catalog.edges.find((a) => a.id === e.id)).toEqual(e);
      expect(rows.find((r) => r.edgeId === e.id)).toMatchObject({
        title: node.title,
        issue: "ALIGNMENT_REVIEW_REQUIRED",
        standardId: e.targetId,
        reason: e.rationale,
      });
      const ref = e.sourceRefs?.[0];
      if (!ref || typeof ref === "string") throw Error("Missing lesson reference for " + e.id);
      const source = resolve(import.meta.dirname, "../..", ref.source);
      expect(statSync(source).isFile()).toBe(true);
      expect(readFileSync(source, "utf8")).toContain(node.title.replace(/^Example \d+ — /, ""));
    }
  }
});

it("keeps draft coverage consistent with the teacher view and out of mastery and scheduled review", () => {
  const stats = Object.fromEntries(skills.map((n) => [n.id, { mastered: 1, total: 1 }]));
  const report = projectTeacherVisualization(course.nodes, course.edges, stats);
  expect(report.standardsCoverage.every((r) => r.proficiencyRate === 0)).toBe(true);
  for (const skill of skills) {
    const codes = targets(skill.id).map((e) => e.targetId);
    expect(skill).toMatchObject({ reviewStatus: "draft", independentPracticeReady: false });
    expect(skill.exceptions?.some((e) => e.type === "generator")).toBe(true);
    expect(blueprints.blueprints.find((b) => b.nodeId === skill.id)).toMatchObject({
      reviewStatus: "draft",
      alignmentNodeIds: codes,
      rendererKey: "",
    });
    expect(teacher.skills.find((r) => r.nodeId === skill.id)).toMatchObject({
      title: skill.title,
      independentPracticeReady: false,
      generatorStatus: "not_implemented",
      standardsCoverage: { alignedStandards: codes, hasStandardsGap: !codes.length },
    });
    expect(review.skills.find((r) => r.nodeId === skill.id)).toMatchObject({
      title: skill.title,
      srsEligible: false,
    });
  }
});

it("separates multiplying outputs from substituting one function into another", () => {
  const id = objective("12.9", 2);
  const title =
    "Distinguish function multiplication from composition. Interpret composition in context.";
  expect(skills.find((n) => n.id === id)).toMatchObject({ title, description: title });
  expect(targets(id).map((e) => [e.targetId, e.metadata?.semanticStatus])).toEqual([
    [standard("f-bf-a-1b"), "component_of_standard"],
    [standard("f-bf-a-1c"), "component_of_standard"],
  ]);
  expect(targets("math.im2.example.12.9.002").map((e) => e.targetId)).toEqual([
    standard("f-bf-a-1c"),
  ]);
  expect(course.nodes.find((n) => n.id === standard("f-bf-a-1c"))?.metadata.ccssPlus).toBe(true);
});

it("withholds unsupported table, exponent, intersection and feasibility claims", () => {
  for (const number of ["002", "003"])
    expect(targets("math.im2.example.7.8." + number).map((e) => e.targetId)).not.toContain(
      standard("s-cp-a-4"),
    );
  expect(targets(objective("10.6", 1))).toMatchObject([
    { targetId: standard("a-sse-a-2"), metadata: { semanticStatus: "component_of_standard" } },
  ]);
  for (const id of [objective("9.7", 2), objective("9.9", 3), objective("9.9", 5)]) {
    expect(targets(id)).toHaveLength(0);
    expect(skills.find((n) => n.id === id)?.exceptions).toContainEqual({
      type: "alignment",
      reason: expect.stringMatching(/vertex|vertices|inequalit|threshold/i),
    });
  }
});

it("retains exponent notation in the additional standard examples", () => {
  for (const graph of [course, catalog]) {
    const text = (code: string) => graph.nodes.find((n) => n.id === standard(code))?.description;
    expect(text("a-rei-b-4b")).toContain("x² = 49");
    expect(text("a-rei-c-7")).toContain("x² + y² = 3");
    expect(text("a-sse-b-3c")).toContain("1.15^t");
    expect(text("a-sse-b-3c")).toContain("(1.15^(1/12))^(12t)");
  }
});

it.each([
  ["7.7", 2, "7.7", 4],
  ["9.6", 1, "9.7", 1],
  ["10.6", 1, "10.6", 2],
] as const)(
  "checks %s objective %i before judging the complete task in %s",
  (prior, from, lesson, to) => {
    const source = objective(prior, from);
    const target = objective(lesson, to);
    const links = course.edges.filter(
      (e) => e.type === "prerequisite_for" && e.targetId === target,
    );
    expect(links).toMatchObject([{ sourceId: source, reviewStatus: "reviewed", derived: false }]);
    expect(teacher.skills.find((s) => s.nodeId === target)).toMatchObject({
      prerequisites: [source],
      independentPracticeReady: false,
    });
    expect(review.skills.find((s) => s.nodeId === target)).toMatchObject({
      prerequisiteNodeIds: [source],
      srsEligible: false,
    });
    const waiting = projectStudentVisualization(course.nodes, course.edges, {});
    expect(waiting.blocked.map((n) => n.nodeId)).toContain(target);
    const ready = projectStudentVisualization(course.nodes, course.edges, { [source]: "mastered" });
    expect(ready.ready.map((n) => n.nodeId)).toContain(target);
    expect(ready.mastered.map((n) => n.nodeId)).not.toContain(target);
  },
);

it("offers the sum and difference model without blocking multiplication or composition", () => {
  const source = objective("12.9", 1);
  const target = objective("12.9", 3);
  expect(course.edges.filter((e) => e.sourceId === source && e.targetId === target)).toMatchObject([
    { type: "supports" },
  ]);
  const waiting = projectStudentVisualization(course.nodes, course.edges, {});
  for (const id of [target, objective("12.9", 2)]) {
    expect(waiting.blocked.map((n) => n.nodeId)).not.toContain(id);
    expect(teacher.skills.find((s) => s.nodeId === id)?.prerequisites).toEqual([]);
  }
});

it("includes the interpretation of conditional probability in context", () => {
  for (const graph of [course, catalog]) {
    expect(graph.nodes.find((n) => n.id === standard("s-cp-b-6"))?.description).toContain(
      "interpret the answer in terms of the model",
    );
  }
  for (const link of targets("math.im2.example.7.8.001")) {
    expect(link.rationale).toContain("joint relative frequency of 40/100");
  }
});

it("uses the free fall task to check the radical rewrite", () => {
  const [link] = targets(objective("10.6", 4));
  expect(link.sourceRefs).toContainEqual({
    source: "curriculum/source-materials/practice-worksheet-student-bundle/Int2_1006_practice.docx",
    location: "Problem 45a",
  });
  expect(link.rationale).toContain("(√800 − √288)/4 = 2√2");
});
