// @vitest-environment node
import { describe, expect, it } from "vitest";
import graph from "../../curriculum/skill-graph/edges.json";
import standards from "../../curriculum/skill-graph/standard-edges.json";
import queue from "../../curriculum/skill-graph/standards-review-queue.json";
import teacher from "../../curriculum/skill-graph/projection/teacher-evidence-map.json";
import srs from "../../curriculum/skill-graph/projection/srs-input.json";

const application = "math.standard.ccss.g-srt-d-11";
const angleSum = "math.standard.ccss.8-g-a-5";
const modeling = "math.standard.ccss.g-mg-a-1";
const skills = [
  "math.im2.skill.4.7.apply-the-law-of-sines-to-find-missing-sides-and-angles-in-o",
  "math.im2.skill.4.7.determine-whether-a-triangle-has-no-solution-one-solution-or",
  "math.im2.skill.4.8.apply-the-law-of-cosines-to-find-missing-sides-and-angles-in",
  "math.im2.skill.4.8.determine-whether-to-use-law-of-sines-or-law-of-cosines-and",
];

describe("IM2 Lessons 4.7 and 4.8", () => {
  it.each([
    ...skills.map((id) => ({ id, secondary: undefined })),
    { id: "math.im2.example.4.7.027", secondary: angleSum },
    { id: "math.im2.example.4.7.029", secondary: undefined },
    { id: "math.im2.example.4.7.030", secondary: modeling },
    { id: "math.im2.example.4.8.032", secondary: undefined },
    { id: "math.im2.example.4.8.034", secondary: modeling },
    { id: "math.im2.example.4.8.035", secondary: undefined },
  ])("keeps only the supported draft links for $id", ({ id, secondary }) => {
    const targets = secondary ? [application, secondary] : [application];
    for (const catalog of [graph, standards]) {
      const source = catalog.nodes.find((node) => node.id === id);
      expect(source).toBeDefined();
      if (source && "exceptions" in source) {
        expect(source.exceptions?.some((item) => item.type === "alignment")).not.toBe(true);
      }
      const links = catalog.edges.filter(
        (edge) => edge.sourceId === id && edge.type === "aligned_to_standard",
      );
      expect(links.map((edge) => edge.targetId).sort()).toEqual([...targets].sort());
      for (const link of links) {
        const standard = catalog.nodes.find((node) => node.id === link.targetId);
        expect(standard?.kind).toBe("standard");
        expect(standard?.description).toBeTruthy();
        expect(link.reviewStatus).toBe("draft");
        expect(link.metadata?.isPrimary).toBe(link.targetId === application);
        expect(link.id).toMatch(new RegExp("-to-ccss-" + link.targetId.split(".").at(-1) + "$"));
        if (id === skills[1] || link.targetId === angleSum) {
          expect(link.rationale).toMatch(/component/i);
        }
        expect(queue.items).toContainEqual(
          expect.objectContaining({
            nodeId: id,
            edgeId: link.id,
            standardId: link.targetId,
            issue: "ALIGNMENT_REVIEW_REQUIRED",
          }),
        );
      }
    }
    expect(queue.items.filter((item) => item.nodeId === id)).toHaveLength(targets.length);
  });

  it.each(skills)("keeps %s out of independent credit and review scheduling", (nodeId) => {
    expect(teacher.skills.find((row) => row.nodeId === nodeId)).toMatchObject({
      standardsCoverage: { alignedStandards: [application], hasStandardsGap: false },
      independentPracticeReady: false,
      generatorStatus: "not_implemented",
    });
    expect(srs.skills.find((row) => row.nodeId === nodeId)?.srsEligible).toBe(false);
  });
});
