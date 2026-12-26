// @vitest-environment node
import { describe, expect, it } from "vitest";
import inventory from "../../curriculum/skill-graph/nodes.json";
import draft from "../../curriculum/skill-graph/draft-nodes.json";
import graph from "../../curriculum/skill-graph/edges.json";
import standards from "../../curriculum/skill-graph/standard-edges.json";
import queue from "../../curriculum/skill-graph/standards-review-queue.json";
import blueprints from "../../curriculum/skill-graph/blueprints.json";
import teacher from "../../curriculum/skill-graph/projection/teacher-evidence-map.json";
import srs from "../../curriculum/skill-graph/projection/srs-input.json";
import activities from "../../curriculum/skill-graph/projection/practice-v1-activity-map.json";

const rewrite = "a-sse-a-2";
const pythagorean = "f-tf-c-8";
const addition = "f-tf-c-9";
const model = "f-tf-b-7";
const intersection = "a-rei-d-11";
const skills = [
  ["1.apply-reciprocal-and-quotient-identities-to-simplify-and-eva", rewrite],
  ["1.verify-trigonometric-identities-using-fundamental-relationsh", rewrite],
  ["2.apply-sin-cos-1-and-its-pythagorean-variants", pythagorean],
  ["2.use-pythagorean-identities-to-find-missing-trig-values-and-s", pythagorean],
  ["3.apply-sum-and-difference-identities-for-sine-cosine-and-tang", addition],
  ["4.apply-double-angle-identities-for-sine-cosine-all-three-form", addition],
  ["5.solve-trigonometric-equations-on-a-restricted-domain-using-a", model],
  ["5.use-graphical-methods-to-verify-solutions-of-trigonometric-e", intersection],
] as const;

const examples = [
  ["1.001", pythagorean],
  ["1.002", pythagorean],
  ["1.003", pythagorean],
  ["1.004", "g-srt-c-7"],
  ["1.005", pythagorean],
  ["2.007", pythagorean],
  ["2.008", pythagorean],
  ["2.009", rewrite],
  ["2.010", "f-tf-a-2"],
  ["3.013", addition],
  ["3.014", addition],
  ["3.015", addition],
  ["3.016", addition],
  ["3.017", addition],
  ["4.019", addition, pythagorean],
  ["4.020", addition],
  ["4.021", addition],
  ["4.022", addition, "f-tf-a-3"],
  ["4.023", "8-g-a-5"],
  ["5.025", "a-rei-b-4"],
  ["5.026", rewrite],
  ["5.027", model],
  ["5.028", null],
  ["5.029", pythagorean],
  ["5.030", "f-tf-a-4"],
] as const;

describe("IM2 Unit 13 standard support", () => {
  it("records only the cosecant exception and gives no credit for the four examples", () => {
    for (const id of ["4.021", "4.022", "5.028", "5.030"]) {
      const nodeId = "math.im2.example.13." + id;
      for (const catalog of [inventory, draft, graph, standards]) {
        const node = catalog.nodes.find((item) => item.id === nodeId);
        expect(node).toMatchObject({ kind: "worked_example", reviewStatus: "draft" });
        expect(node?.exceptions ?? []).toEqual(
          id === "5.028"
            ? [{ type: "alignment", reason: expect.stringContaining("trigonometric inequality") }]
            : [],
        );
        expect(node).not.toHaveProperty("independentPracticeReady", true);
      }
      expect(teacher.skills.some((row) => row.nodeId === nodeId)).toBe(false);
      expect(srs.skills.some((row) => row.nodeId === nodeId)).toBe(false);
    }
  });

  it.each([
    ...skills.map(([id, code]) => ({ nodeId: "math.im2.skill.13." + id, codes: [code] })),
    ...examples.map(([id, ...codes]) => ({ nodeId: "math.im2.example.13." + id, codes })),
  ])("matches the specific work in $nodeId", ({ nodeId, codes }) => {
    const targets = codes.filter(Boolean).map((code) => "math.standard.ccss." + code);
    const reviews = queue.items.filter((item) => item.nodeId === nodeId);
    for (const catalog of [graph, standards]) {
      const links = catalog.edges.filter(
        (edge) => edge.type === "aligned_to_standard" && edge.sourceId === nodeId,
      );
      expect(links.map((edge) => edge.targetId).sort()).toEqual([...targets].sort());
      expect(catalog.nodes.find((node) => node.id === nodeId)?.reviewStatus).toBe("draft");
      for (const link of links) {
        expect(link.reviewStatus).toBe("draft");
        expect(link.metadata?.isPrimary).toBe(
          link.targetId === targets[0] && !link.targetId.endsWith("." + intersection),
        );
        expect(catalog.nodes.find((node) => node.id === link.targetId)?.kind).toBe("standard");
        expect(link.id.endsWith("-to-ccss-" + link.targetId.split(".").at(-1))).toBe(true);
        expect(link.rationale).not.toContain("Aligned via lesson standard mapping");
        expect(reviews).toContainEqual(
          expect.objectContaining({
            edgeId: link.id,
            standardId: link.targetId,
            issue: "ALIGNMENT_REVIEW_REQUIRED",
          }),
        );
      }
    }
    if (["math.im2.example.13.4.021", "math.im2.example.13.4.022", "math.im2.example.13.5.030"].includes(nodeId)) {
      for (const catalog of [graph, standards]) {
        for (const edge of catalog.edges.filter((e) => e.sourceId === nodeId && e.type === "aligned_to_standard")) {
          expect(edge.metadata).toMatchObject({ semanticStatus: "component_of_standard" });
          expect(edge.rationale).toMatch(/half-angle|period of tangent|reference angle/i);
        }
      }
    }
    expect(reviews).toHaveLength(targets.length || 1);
    if (!targets.length) expect(reviews[0].issue).toBe("ALIGNMENT_MISSING");
    if (!nodeId.includes(".skill.")) return;
    expect(inventory.nodes.find((node) => node.id === nodeId)?.reviewStatus).toBe("approved");
    expect(blueprints.blueprints.find((row) => row.nodeId === nodeId)).toMatchObject({
      alignmentNodeIds: targets,
      reviewStatus: "draft",
      metadata: { independentPracticeReady: false, implementationStatus: "unavailable" },
    });
    expect(teacher.skills.find((row) => row.nodeId === nodeId)).toMatchObject({
      standardsCoverage: { alignedStandards: targets, hasStandardsGap: targets.length === 0 },
      independentPracticeReady: false,
      generatorStatus: "not_implemented",
    });
    expect(srs.skills.find((row) => row.nodeId === nodeId)?.srsEligible).toBe(false);
  });

  it.each([["3", "reference"], ["4", "periodicity"]])("defines F-TF.A.%s as an additional standard", (number, term) => {
    for (const catalog of [graph, standards]) {
      expect(catalog.nodes.filter((n) => n.id === "math.standard.ccss.f-tf-a-" + number)).toMatchObject([
        { kind: "standard", reviewStatus: "draft", description: expect.stringContaining(term),
          metadata: { code: "F-TF.A." + number, ccssPlus: true } },
      ]);
    }
  });

  it("limits the graphical verification alignment to the new Lesson 13.5 tasks", () => {
    const nodeId =
      "math.im2.skill.13.5.use-graphical-methods-to-verify-solutions-of-trigonometric-e";
    const standardId = "math.standard.ccss." + intersection;
    for (const catalog of [graph, standards]) {
      const links = catalog.edges.filter(
        (edge) =>
          edge.type === "aligned_to_standard" &&
          edge.targetId === standardId &&
          edge.sourceId.startsWith("math.im2.skill.13."),
      );
      expect(links.map((edge) => edge.sourceId)).toEqual([nodeId]);
      expect(links[0]).toMatchObject({
        rationale: expect.stringContaining("same height"),
        sourceRefs: [
          {
            source: "curriculum/modules/module-13-lesson-5",
            location: "Example 5, Check the original graphs",
          },
          {
            source: "curriculum/independent-paper.json",
            location: "module-13-lesson-5",
          },
        ],
      });
      expect(catalog.nodes.filter((node) => node.id === standardId)).toMatchObject([
        { kind: "standard", reviewStatus: "draft", metadata: { code: "A-REI.D.11" } },
      ]);
    }
    const projected = activities.activities as { nodeId: string }[];
    expect(projected.some((row) => row.nodeId === nodeId)).toBe(false);
  });

  it("reconciles the graph and review counts", () => {
    const stats = standards.metadata.alignmentStats;
    const alignments = standards.edges.filter((edge) => edge.type === "aligned_to_standard");
    const documented = standards.nodes.filter(
      (row) => "exceptions" in row && row.exceptions?.some((item) => item.type === "alignment"),
    );
    expect(stats.exceptions).toBe(documented.length);
    expect(stats.totalEdges).toBe(alignments.length);
    expect(stats.highConfidence).toBe(alignments.filter((e) => e.confidence === "high").length);
    expect(graph.meta.totalEdges).toBe(graph.edges.length);
    expect(graph.meta.totalNodes).toBe(graph.nodes.length);
    expect(queue.meta.totalKnownStandards).toBe(
      standards.nodes.filter((node) => node.kind === "standard").length,
    );
    expect(queue.meta.nodesToReview).toBe(new Set(queue.items.map((item) => item.nodeId)).size);
    expect(teacher.metadata.standardsGapCount).toBe(
      teacher.skills.filter((row) => row.standardsCoverage.hasStandardsGap).length,
    );
  });
});
