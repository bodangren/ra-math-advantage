import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { seedStandards } from "@/convex/seed/precalc/seed_standards";
import { seedLessonStandards } from "@/convex/seed/precalc/seed_lesson_standards";

const slug = "2-6-model-validation";
const graph = (name: string) =>
  JSON.parse(readFileSync("curriculum/precalc/skill-graph/" + name + ".json", "utf8"));

describe("Topic 2.6 standards", () => {
  it("places the three links on the current lesson only and preserves earlier work", async () => {
    type Row = Record<string, unknown>;
    const old = { lessonVersionId: "v1", standardId: "old", isPrimary: true };
    const tables: Record<string, Row[]> = {
      lessons: [{ courseKey: "precalc", slug, _id: "lesson" }],
      lesson_versions: [1, 2].map((version) => ({
        lessonId: "lesson",
        version,
        _id: "v" + version,
      })),
      competency_standards: [],
      lesson_standards: [old],
    };
    const db = {
      query(name: string) {
        let rows = tables[name];
        return {
          withIndex(_index: string, lookup: (q: unknown) => unknown) {
            lookup(this);
            return this;
          },
          eq(key: string, value: unknown) {
            rows = rows.filter((row) => row[key] === value);
            return this;
          },
          first: () => rows[0],
          unique: () => rows[0],
        };
      },
      insert(name: string, row: Row) {
        const _id = row.code ?? tables[name].length;
        tables[name].push({ ...row, _id });
        return _id;
      },
    };
    await (seedStandards as any)._handler({ db }, {});
    for (let i = 0; i < 2; i++) await (seedLessonStandards as any)._handler({ db }, {});
    expect(tables.lesson_standards).toHaveLength(4);
    expect(tables.lesson_standards[0]).toEqual(old);
    expect(tables.lesson_standards.slice(1)).toEqual(
      expect.arrayContaining(
        ["HSS-ID.B.6", "HSF-BF.A.1", "HSF-LE.A.1"].map((standardId) =>
          expect.objectContaining({
            lessonVersionId: "v2",
            standardId,
            isPrimary: standardId === "HSS-ID.B.6",
          }),
        ),
      ),
    );
  });

  it.each(["edges", "standard-edges"])("separates construction and validation in %s", (name) => {
    const { nodes, edges } = graph(name);
    const validation = graph("blueprints").blueprints.find((b: { nodeId: string }) =>
      b.nodeId.startsWith("math.precalc.skill.2.6."),
    );
    expect(validation.alignmentNodeIds).toEqual(["math.standard.ccss.hss-id-b-6b"]);
    for (const [example, expected] of [
      ["001", ["math.standard.ccss.hsf-bf-a-1a"]],
      ["002", validation.alignmentNodeIds],
    ] as const) {
      const links = edges.filter(
        (e: { sourceId: string; type: string }) =>
          e.sourceId === "math.precalc.example.2.6." + example && e.type === "aligned_to_standard",
      );
      expect(links.map((e: { targetId: string }) => e.targetId).sort()).toEqual(
        [...expected].sort(),
      );
      for (const link of links) {
        expect(link.metadata.semanticStatus).toBe("component_of_standard");
        expect(link.reviewStatus).toBe("draft");
        expect(nodes).toContainEqual(
          expect.objectContaining({ id: link.targetId, kind: "standard" }),
        );
      }
    }
  });
});
