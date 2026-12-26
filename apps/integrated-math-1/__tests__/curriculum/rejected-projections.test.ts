// @vitest-environment node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, it } from "vitest";
import { projectSrsInputs, projectTeacherEvidence } from "@math-platform/knowledge-space-practice";

const read = (name: string) =>
  JSON.parse(
    readFileSync(
      resolve(import.meta.dirname, "../../curriculum/skill-graph", name + ".json"),
      "utf8",
    ),
  );
const { nodes, edges } = read("edges");
const { blueprints } = read("blueprints");
const rejected = nodes
  .filter((n: { reviewStatus: string }) => n.reviewStatus === "rejected")
  .map((n: { id: string }) => n.id);

it("keeps rejected source identities outside the saved teacher and review records", () => {
  const teacher = read("projection/teacher-evidence-map");
  const { srsInputs } = read("projection/srs-input");
  const map = read("projection/practice-v1-activity-map");
  expect(rejected).toContain("math.im1.example.9.6.022");
  expect(rejected.some((id: string) => id.includes("solve-real-world-optimization"))).toBe(true);
  expect(map.teacherEvidence).toEqual(teacher);
  expect(map.srsInputs).toEqual(srsInputs);
  const saved = JSON.stringify([teacher, map.activities]);
  expect(
    srsInputs.filter((entry: { nodeId: string }) => rejected.includes(entry.nodeId)),
  ).toMatchObject([{ standards: [], prerequisites: [], generatorReady: false }]);
  for (const id of rejected) expect(saved.includes(id), id).toBe(false);
  for (const standard of teacher.standards) {
    expect(standard.workedExampleCount, standard.standardId).toBe(
      standard.nodeIds.filter((id: string) => id.startsWith("math.im1.example.")).length,
    );
  }
  expect(
    teacher.standards.find((s: { standardId: string }) => s.standardId.endsWith("s-id-a-2"))
      .nodeIds,
  ).toContain("math.im1.example.9.6.021");
});

it("keeps rejected source identities out when the teacher and review records are rebuilt", () => {
  const output = JSON.stringify(projectTeacherEvidence(nodes, edges));
  const review = projectSrsInputs(nodes, edges, blueprints);
  expect(review.filter((entry) => rejected.includes(entry.nodeId))).toMatchObject([
    { standards: [], prerequisites: [], generatorReady: false },
  ]);
  expect(review.flatMap((entry) => entry.prerequisites).some((id) => rejected.includes(id))).toBe(
    false,
  );
  for (const id of rejected) expect(output.includes(id), id).toBe(false);
});

it("uses each current alignment once and clears assignments removed from the course graph", () => {
  const { standards, skills } = read("projection/teacher-evidence-map");
  const { srsInputs } = read("projection/srs-input");
  const allowed = new Map<string, string[]>();
  for (const edge of edges) {
    if (
      edge.type !== "aligned_to_standard" ||
      edge.reviewStatus === "rejected" ||
      rejected.includes(edge.sourceId)
    )
      continue;
    const codes = allowed.get(edge.sourceId) ?? [];
    codes.push(edge.targetId);
    allowed.set(edge.sourceId, codes);
  }
  for (const standard of standards) {
    const ids = [...allowed]
      .filter(([, codes]) => codes.includes(standard.standardId))
      .map(([id]) => id);
    expect([...standard.nodeIds].sort(), standard.standardId).toEqual(ids.sort());
  }
  for (const row of [...skills, ...srsInputs]) {
    expect([...(row.standardsCovered ?? row.standards)].sort(), row.nodeId).toEqual(
      [...(allowed.get(row.nodeId) ?? [])].sort(),
    );
  }
});
