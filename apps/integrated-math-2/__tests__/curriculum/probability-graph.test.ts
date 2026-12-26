// @vitest-environment node
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { knowledgeSpaceSchema } from "@math-platform/knowledge-space-core";
import { projectStudentVisualization } from "@math-platform/knowledge-space-practice";
import teacher from "../../curriculum/skill-graph/projection/teacher-evidence-map.json";
import review from "../../curriculum/skill-graph/projection/srs-input.json";
import gaps from "../../curriculum/skill-graph/generator-gap-queue.json";
import queue from "../../curriculum/skill-graph/standards-review-queue.json";
import blueprints from "../../curriculum/skill-graph/blueprints.json";

const read = (name: string) =>
  JSON.parse(readFileSync("curriculum/skill-graph/" + name + ".json", "utf8"));
const course = knowledgeSpaceSchema.parse(read("edges"));
const catalog = knowledgeSpaceSchema.parse(read("standard-edges"));
const inventory = [read("nodes"), read("draft-nodes"), catalog];
const standard = (id: string) => "math.standard.ccss." + id;
const skill = (id: string) => "math.im2.skill.7." + id;
const example = (id: string) => "math.im2.example.7." + id;
const overlap = skill("2.identify-unions-and-intersections");
const addition = skill("6.find-probability-of-a-union-using-the-addition-rule");
const links = (id: string) =>
  course.edges.filter((e) => e.type === "aligned_to_standard" && e.sourceId === id);
const codes = (id: string) => links(id).map((e) => e.targetId);
const subjects = course.nodes.filter((n) =>
  /^math\.im2\.(skill|example)\.7\.[1-6]\./.test(n.id),
);
const skills = subjects.filter((n) => n.kind === "skill");

it.each([
  ["2.apply-the-fundamental-counting-principle-to-determine-the-nu", "1"],
  ["3.compute-permutations-and-interpret-npr-in-context", "4"],
])("preserves the identifier but uses the published lesson for %s", (suffix, lesson) => {
  const id = skill(suffix);
  const owner = "math.im2.lesson.7." + lesson;
  expect(course.edges.filter((e) => e.type === "contains" && e.targetId === id)).toMatchObject([
    { sourceId: owner },
  ]);
  expect(
    course.edges.filter((e) => e.type === "appears_in_context" && e.sourceId === id),
  ).toMatchObject([{ targetId: owner }]);
  expect(skills.find((n) => n.id === id)?.metadata.lesson).toBe(lesson);
});

it("covers each required operation without using optional work for the addition rule", () => {
  const expected = [
    ["1.describe-events-as-subsets", "s-cp-a-1"],
    ["2.identify-unions-and-intersections", "s-cp-a-1"],
    ["2.find-probabilities-of-complementary-events", "s-cp-a-1"],
    ["3.find-geometric-probability-from-lengths-and-areas", "g-mg-a-1"],
    ["5.multiply-independent-event-probabilities", "s-cp-a-2"],
    ["5.apply-the-conditional-product-rule", "s-cp-b-8"],
    ["6.find-probability-of-a-union-using-the-addition-rule", "s-cp-b-7"],
  ];
  for (const [id, code] of expected) {
    expect(codes(skill(id)), id).toEqual([standard(code)]);
    expect(course.edges.find((e) => e.type === "contains" && e.targetId === skill(id))?.sourceId)
      .toBe("math.im2.lesson.7." + id[0]);
  }
  const optional = skills.filter((n) => /^7[ij]:/.test(n.title));
  expect(optional).toHaveLength(2);
  for (const n of optional) {
    expect(n.metadata.isExtension).toBe(true);
    expect(links(n.id).every((e) => e.metadata?.isExtension)).toBe(true);
    expect(codes(n.id)).toEqual(
      (n.title.startsWith("7i:") ? ["s-md-a-2"] : ["s-md-b-5", "s-md-a-2"]).map(standard),
    );
  }
  for (const id of ["s-md-a-2", "s-md-b-5", "s-cp-b-8", "s-cp-b-9"]) {
    expect(course.nodes.find((n) => n.id === standard(id))?.metadata.ccssPlus).toBe(true);
  }
});

it("distinguishes overlapping events from independence and conditional products", () => {
  for (const id of ["2.007", "2.008", "2.009", "2.010", "6.025"]) {
    expect(codes(example(id))).toEqual([standard("s-cp-a-1")]);
  }
  expect(codes(example("5.019"))).toEqual([standard("s-cp-a-2")]);
  expect(codes(example("5.020"))).toEqual(["s-cp-a-3", "s-cp-b-6"].map(standard));
  expect(codes(example("5.021"))).toEqual(["s-cp-b-8", "s-cp-b-6"].map(standard));
  expect(codes(example("6.026"))).toEqual([standard("s-cp-b-7")]);
  expect(subjects.filter((n) => !links(n.id).length).map((n) => n.id).sort()).toEqual(
    ["1.003", "3.010", "3.011"].map(example),
  );
});

it("keeps the evidence, exceptions and review queue consistent with each task", () => {
  for (const n of subjects) {
    for (const copy of inventory) {
      expect(copy.nodes.find((r: { id: string }) => r.id === n.id)).toEqual(n);
    }
    const rows = queue.items.filter((r) => r.nodeId === n.id);
    const task = links(n.id);
    if (!task.length) {
      const reason = n.exceptions?.find((e) => e.type === "alignment")?.reason;
      expect(reason).toMatch(/\S/);
      expect(rows).toMatchObject([{ issue: "ALIGNMENT_MISSING", reason }]);
      continue;
    }
    expect(rows).toHaveLength(task.length);
    expect(task.filter((e) => e.metadata?.isPrimary)).toHaveLength(1);
    for (const e of task) {
      expect(e).toMatchObject({ reviewStatus: "draft", derived: false });
      expect(e.metadata?.semanticStatus).toMatch(/^(direct_scope|component_of_standard)$/);
      expect(e.sourceRefs?.[0]).toMatchObject({
        source: "curriculum/modules/module-7-lesson-" + n.metadata.lesson,
      });
      expect(catalog.edges.find((r) => r.id === e.id)).toEqual(e);
      expect(rows.find((r) => r.edgeId === e.id)).toMatchObject({
        standardId: e.targetId,
        reason: e.rationale,
      });
    }
  }
});

it("keeps the lesson and generator status consistent without granting practice credit", () => {
  for (const n of skills) {
    const lesson = n.metadata.lesson;
    expect(n.reviewStatus).toBe("draft");
    expect(blueprints.blueprints.find((r) => r.nodeId === n.id)).toMatchObject({
      alignmentNodeIds: codes(n.id),
      metadata: { lesson, independentPracticeReady: false },
    });
    expect(teacher.skills.find((r) => r.nodeId === n.id)).toMatchObject({
      lesson,
      independentPracticeReady: false,
      standardsCoverage: { alignedStandards: codes(n.id) },
    });
    expect(review.skills.find((r) => r.nodeId === n.id)).toMatchObject({ lesson, srsEligible: false });
    expect(gaps.items.find((r) => r.nodeId === n.id)?.lesson).toBe(lesson);
  }
  const missing = teacher.skills.filter((r) => r.generatorStatus === "not_implemented");
  expect(gaps.items.map((r) => r.nodeId).sort()).toEqual(missing.map((r) => r.nodeId).sort());
  expect(gaps.meta.totalSkills).toBe(teacher.skills.length);
});

it("requires the meaning of both and either for the union task, without granting its credit", () => {
  expect(teacher.skills.find((r) => r.nodeId === addition)?.prerequisites).toEqual([overlap]);
  expect(review.skills.find((r) => r.nodeId === addition)?.prerequisiteNodeIds).toEqual([overlap]);
  const before = projectStudentVisualization(course.nodes, course.edges, {});
  expect(before.blocked.map((r) => r.nodeId)).toContain(addition);
  const after = projectStudentVisualization(course.nodes, course.edges, { [overlap]: "mastered" });
  expect(after.ready.map((r) => r.nodeId)).toContain(addition);
  expect(after.mastered.map((r) => r.nodeId)).not.toContain(addition);
});
