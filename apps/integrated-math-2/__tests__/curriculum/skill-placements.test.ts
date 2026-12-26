// @vitest-environment node
import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { knowledgeSpaceSchema } from "@math-platform/knowledge-space-core";
import { projectStudentVisualization, projectTeacherVisualization } from "@math-platform/knowledge-space-practice";
import teacher from "../../curriculum/skill-graph/projection/teacher-evidence-map.json";
import review from "../../curriculum/skill-graph/projection/srs-input.json";
import blueprints from "../../curriculum/skill-graph/blueprints.json";
import gaps from "../../curriculum/skill-graph/generator-gap-queue.json";
import diagrams from "../../curriculum/skill-graph/geometry-renderer-gap-queue.json";
import queue from "../../curriculum/skill-graph/standards-review-queue.json";

const read = (name: string) =>
  JSON.parse(readFileSync("curriculum/skill-graph/" + name + ".json", "utf8"));
const course = knowledgeSpaceSchema.parse(read("edges"));
const catalog = knowledgeSpaceSchema.parse(read("standard-edges"));
const copies = [read("nodes"), read("draft-nodes"), catalog];
const byCode = (code: string) => {
  const matches = course.nodes.filter((n) => n.kind === "skill" && n.title.startsWith(code + ":"));
  expect(matches, code).toHaveLength(1);
  return matches[0];
};
const skill = (suffix: string) => "math.im2.skill." + suffix;
const standard = (id: string) => "math.standard.ccss." + id;
const codes = (id: string) => course.edges
  .filter((e) => e.type === "aligned_to_standard" && e.sourceId === id)
  .map((e) => e.targetId);
const placements = {
  "8c": "8.1", "8d": "8.1", "8g": "8.2", "8i": "8.7", "8j": "8.7", "8k": "8.4",
  "9c": "8.5", "9e": "9.1", "9f": "9.1", "9i": "9.6", "9j": "9.7",
  "10c": "10.3", "10e": "10.1", "10g": "10.6",
  "11c": "11.1", "11d": "11.1", "11l": "12.4", "13b": "13.2", "13d": "13.1",
};

it.each(Object.entries(placements))("places %s at the published task in %s", (code, location) => {
  const n = byCode(code);
  const [unit, lesson] = location.split(".");
  const owner = "math.im2.lesson." + location;
  const ref = "apps/integrated-math-2/curriculum/modules/module-" + unit + "-lesson-" + lesson;
  expect(n.sourceRefs).toContain(ref);
  expect(course.edges.filter((e) => e.type === "contains" && e.targetId === n.id))
    .toMatchObject([{ sourceId: owner, derived: false }]);
  expect(course.edges.filter((e) => e.type === "appears_in_context" && e.sourceId === n.id)
    .map((e) => e.targetId)).toContain(owner);
  for (const copy of copies) {
    expect(copy.nodes.find((r: { id: string }) => r.id === n.id)).toMatchObject({
      metadata: { module: unit, lesson }, sourceRefs: n.sourceRefs,
    });
  }
  for (const list of [teacher.skills, review.skills, gaps.items]) {
    expect(list.find((r) => r.nodeId === n.id)).toMatchObject({ module: unit, lesson });
  }
  for (const r of diagrams.items.filter((r) => r.nodeId === n.id)) {
    expect(r).toMatchObject({ module: unit, lesson });
  }
  expect(blueprints.blueprints.find((r) => r.nodeId === n.id)?.metadata)
    .toMatchObject({ module: unit, lesson, independentPracticeReady: false });
});

it.each(["10j", "11j"])("preserves the old %s identifier outside active IM2 evidence", (code) => {
  const n = byCode(code);
  expect(n).toMatchObject({ reviewStatus: "rejected", independentPracticeReady: false });
  expect(n.description).toContain("Integrated Math 3");
  expect(course.edges.some((e) => e.targetId === n.id || e.sourceId === n.id)).toBe(false);
  expect(teacher.skills.some((r) => r.nodeId === n.id)).toBe(false);
  expect(review.skills.find((r) => r.nodeId === n.id)?.srsEligible).toBe(false);
  expect(blueprints.blueprints.find((r) => r.nodeId === n.id)).toMatchObject({
    reviewStatus: "rejected", alignmentNodeIds: [],
  });
  expect(queue.items.some((r) => r.nodeId === n.id)).toBe(false);
  const projected = projectStudentVisualization(course.nodes, course.edges, { [n.id]: "mastered" });
  expect(projected.mastered.some((r) => r.nodeId === n.id)).toBe(false);
});

it("checks the actual operation of the geometry and algebra tasks", () => {
  const expected = {
    "1g": "g-co-c-10", "1h": "g-co-c-10", "1k": "g-co-c-10", "1l": "g-co-c-10",
    "1m": "g-co-c-10", "1n": "g-co-c-10", "2e": "g-co-c-11", "2h": "g-gpe-b-4",
    "3f": "g-srt-b-5", "8e": "f-if-a-2", "8k": "f-if-c-9", "9g": "a-rei-c-6",
    "9i": "a-rei-d-12", "10i": "a-rei-a-2", "11c": "a-apr-a-1", "12b": "f-if-c-7a",
  };
  for (const [code, target] of Object.entries(expected)) {
    expect(codes(byCode(code).id), code).toEqual([standard(target)]);
  }
  for (const code of ["1g", "1h", "1k", "1l", "1m", "1n", "10i", "11l", "13a", "13b"]) {
    const id = byCode(code).id;
    expect(course.edges.filter((e) => e.sourceId === id && e.type === "aligned_to_standard"))
      .toMatchObject([{ metadata: { semanticStatus: "component_of_standard" } }]);
  }
  const task = course.edges.find((e) => e.sourceId === byCode("10i").id && e.type === "aligned_to_standard");
  expect(task?.sourceRefs).toContainEqual(expect.objectContaining({
    source: expect.stringContaining("Int2_1005_practice.docx"), location: expect.stringContaining("76"),
  }));
});

it("checks end behavior as one component and cites the paper tasks for the other skills", () => {
  const behavior = skill("8.3.describe-left-and-right-end-behavior-from-a-function-graph");
  const links = course.edges.filter((e) => e.type === "aligned_to_standard");
  expect(links.filter((e) => e.sourceId === behavior)).toMatchObject([{
    targetId: standard("f-if-b-4"), metadata: { semanticStatus: "component_of_standard" },
  }]);
  for (const id of [
    skill("8.3.identify-relative-and-absolute-extrema-from-graphs"),
    skill("9.3.write-linear-equations-in-point-slope-form-given-a-point-and"),
  ]) {
    expect(links.find((e) => e.sourceId === id)?.sourceRefs)
      .toContainEqual(expect.objectContaining({ source: "curriculum/independent-paper.json" }));
  }
});

it.each(["1i", "1j"])("keeps indirect proof %s separate from symmetry and irrational products", (code) => {
  const skill = byCode(code);
  expect(codes(skill.id)).toEqual([]);
  expect(skill.exceptions).toContainEqual(expect.objectContaining({
    type: "alignment", reason: expect.stringMatching(/contradiction/),
  }));
  expect(teacher.skills.find((s) => s.nodeId === skill.id)?.standardsCoverage)
    .toMatchObject({ alignedStandards: [], hasStandardsGap: true });
  expect(blueprints.blueprints.find((b) => b.nodeId === skill.id)?.alignmentNodeIds).toEqual([]);
});

it("checks the contextual bound and function domains on the student worksheets", () => {
  for (const [code, file, items] of [
    ["8c", "0801", "Problems 1 to 6, 29 and 33"],
    ["8d", "0801", "Problems 14, 15, 29, 30, 33 and 34"],
    ["9f", "0901", "Problems 31 and 39"],
  ]) {
    const source = "public/curriculum/worksheets/Int2_" + file + "_practice.pdf";
    expect(existsSync(source)).toBe(true);
    const id = byCode(code).id;
    const link = course.edges.find((e) => e.sourceId === id && e.type === "aligned_to_standard");
    expect(link?.sourceRefs).toContainEqual(expect.objectContaining({ source, location: items }));
  }
  const context = byCode("9f");
  expect(context.description).toContain("one variable");
  expect(codes(context.id)).toEqual([standard("a-ced-a-3")]);
  expect(course.edges.filter((e) => e.sourceId === context.id && e.type === "appears_in_context"))
    .toMatchObject([{ targetId: "math.im2.lesson.9.1" }]);
});

it("separates coordinate distances, the right triangle converse, area and modeling", () => {
  for (const [tag, codes, scope] of [
    ["4d", ["8-g-b-6", "8-g-b-8"], "component_of_standard"],
    ["6a", ["g-mg-a-1", "7-g-b-6"], "direct_scope"],
  ] as const) {
    const id = byCode(tag).id;
    const matches = course.edges.filter((e) => e.sourceId === id && e.type === "aligned_to_standard");
    expect(matches.map((e) => e.targetId)).toEqual(codes.map(standard));
    expect(matches.map((e) => e.metadata?.isPrimary)).toEqual([true, false]);
    expect(matches.every((e) => e.metadata?.semanticStatus === scope)).toBe(true);
    const [first, second] = matches;
    expect(first.rationale).not.toBe(second.rationale);
    expect(first.rationale).toMatch(tag === "4d" ? /converse/ : /shadow/);
    expect(second.rationale).toMatch(tag === "4d" ? /coordinate/ : /area/);
  }
});

it("distinguishes applications from proofs across the course", () => {
  const partial = {
    "1a": "g-co-c-9", "1e": "g-co-c-10", "2c": "g-co-c-11", "3h": "g-srt-b-4",
    "4n": "g-srt-d-11", "5l": "g-gpe-a-1", "6j": "g-gmd-b-4",
    "8b": "f-if-a-1", "11e": "a-apr-a-1", "13c": "f-tf-c-8",
  };
  for (const [tag, code] of Object.entries(partial)) {
    expect(course.edges.filter((e) => e.sourceId === byCode(tag).id && e.type === "aligned_to_standard"), tag)
      .toMatchObject([{ targetId: standard(code), metadata: { semanticStatus: "component_of_standard" } }]);
  }
  for (const [tag, code] of Object.entries({
    "3e": "g-srt-b-5", "4c": "8-g-b-7", "6r": "g-mg-a-2", "10b": "8-ee-a-1", "13d": "f-tf-c-8",
  })) {
    expect(codes(byCode(tag).id), tag).toEqual([standard(code)]);
  }
  const contexts = (tag: string) => course.edges
    .filter((e) => e.sourceId === byCode(tag).id && e.type === "appears_in_context")
    .map((e) => e.targetId).sort();
  for (const code of ["8c", "8d"]) {
    expect(contexts(code)).toEqual(["math.im2.lesson.8.1", "math.im2.lesson.8.2"]);
  }
  expect(contexts("13a")).toEqual(["math.im2.lesson.13.1", "math.im2.lesson.13.2"]);
  expect(contexts("13b")).toEqual(["math.im2.lesson.13.1", "math.im2.lesson.13.2"]);
  expect(contexts("13d")).toEqual(["math.im2.lesson.13.1", "math.im2.lesson.13.2", "math.im2.lesson.13.4"]);
  expect(contexts("10a")).toEqual(["math.im2.lesson.10.1", "math.im2.lesson.10.2"]);
  expect(contexts("11h")).toEqual(["math.im2.lesson.11.5", "math.im2.lesson.11.6", "math.im2.lesson.11.7"]);
});

it("keeps all reviewed links in draft and synchronizes the teacher view and queues", () => {
  const selected = course.nodes.filter((n) => n.kind === "skill" && n.reviewStatus !== "rejected"
    && n.sourceRefs?.some((ref) => typeof ref === "string" && ref.includes("/curriculum/modules/module-")));
  const lessons = course.nodes.filter((n) => n.kind === "instructional_unit");
  const active = new Set(course.nodes.filter((n) => n.kind === "skill" && n.reviewStatus !== "rejected").map((n) => n.id));
  expect(lessons).toHaveLength(96);
  expect(active.size).toBe(236);
  const placements = course.edges.filter((e) => e.type === "contains" && active.has(e.targetId));
  expect(new Set(placements.map((e) => e.sourceId))).toEqual(new Set(lessons.map((n) => n.id)));
  expect(placements.map((e) => e.targetId).sort()).toEqual([...active].sort());
  expect(new Set(selected.map((n) => n.id))).toEqual(active);
  for (const n of selected) {
    const matches = course.edges.filter((e) => e.type === "aligned_to_standard" && e.sourceId === n.id);
    const targets = codes(n.id);
    const assigned = queue.items.filter((r) => r.nodeId === n.id);
    if (!targets.length) {
      expect(assigned).toMatchObject([{ issue: "ALIGNMENT_MISSING" }]);
      continue;
    }
    expect(assigned).toHaveLength(targets.length);
    expect(teacher.skills.find((r) => r.nodeId === n.id)?.standardsCoverage.alignedStandards).toEqual(targets);
    expect(blueprints.blueprints.find((r) => r.nodeId === n.id)?.alignmentNodeIds).toEqual(targets);
    for (const e of matches) {
      expect(e.reviewStatus).toBe("draft");
      expect(["direct_scope", "component_of_standard"], e.id).toContain(e.metadata?.semanticStatus);
      expect(catalog.edges.find((a) => a.id === e.id)).toEqual(e);
      expect(assigned.find((r) => r.edgeId === e.id)?.standardId).toBe(e.targetId);
      for (const ref of e.sourceRefs ?? []) {
        if (typeof ref !== "string" && ref.source.startsWith("curriculum/")) {
          expect(existsSync(ref.source), ref.source).toBe(true);
        }
      }
    }
  }
  expect(course.edges.find((e) => e.id === skill("1.1.perpendicular-bisector-equidistance.aligned-to-standard"))
    ?.metadata?.semanticStatus).toBe("component_of_standard");
  const scores = Object.fromEntries(selected.map((n) => [n.id, { mastered: 1, total: 1 }]));
  const report = projectTeacherVisualization(course.nodes, course.edges, scores);
  expect(report.standardsCoverage.every((r) => r.proficiencyRate === 0)).toBe(true);
});

it("keeps the three solution methods separate and does not require one for the others", () => {
  const graphing = skill("9.4.determine-a-system-solution-from-a-graph");
  const substitution = skill("9.5.substitute-an-isolated-expression-to-solve-a-one-solution-li");
  const elimination = skill("9.5.solve-one-solution-systems-by-scaled-elimination");
  const methods = [graphing, substitution, elimination];
  for (const id of methods) {
    expect(codes(id)).toContain(standard("a-rei-c-6"));
    expect(course.edges.some((e) => e.targetId === id && e.type === "prerequisite_for" &&
      methods.includes(e.sourceId))).toBe(false);
  }
  expect(course.edges.filter((e) => e.sourceId === byCode("9g").id && e.type === "appears_in_context")
    .map((e) => e.targetId).sort()).toEqual(["math.im2.lesson.9.4", "math.im2.lesson.9.5"]);
});

it("checks each necessary step and grants no target credit for the earlier work", () => {
  const scaled = skill("9.5.solve-one-solution-systems-by-scaled-elimination");
  const pairs = [
    [skill("9.5.select-equation-scale-factors-for-elimination"), scaled],
    [skill("9.5.solve-one-solution-systems-by-direct-elimination"), scaled],
    [skill("11.2.multiply-a-polynomial-by-a-monomial"), skill("11.2.solve-polynomial-equations-by-expansion-and-cancellation")],
    [skill("11.5.factor-by-reversing-distribution"), skill("11.6.factor-quadratic-trinomials-by-grouping")],
    [byCode("12i").id, byCode("12j").id],
    [skill("12.5.solve-quadratic-equations-using-the-square-root-property"), byCode("12j").id],
  ];
  for (const [source, target] of pairs) {
    const required = pairs.filter(([, t]) => t === target).map(([s]) => s);
    const state = (ids: string[]) => projectStudentVisualization(course.nodes, course.edges,
      Object.fromEntries(ids.map((id) => [id, "mastered" as const])));
    expect(teacher.skills.find((n) => n.nodeId === target)?.prerequisites).toEqual(required);
    expect(review.skills.find((n) => n.nodeId === target)?.prerequisiteNodeIds).toEqual(required);
    expect(state(required.filter((s) => s !== source)).blocked.map((n) => n.nodeId)).toContain(target);
    const ready = state(required);
    expect(ready.ready.map((n) => n.nodeId)).toContain(target);
    expect(ready.mastered.map((n) => n.nodeId)).not.toContain(target);
  }
  expect(teacher.skills.find((n) => n.nodeId === byCode("12k").id)?.prerequisites).toEqual([]);
});
