// @vitest-environment node
import { readFileSync } from "node:fs";
import { it, expect } from "vitest";
import { database, invoke } from "../../helpers/database";
import { seedStandards } from "../../../convex/seed/seed_standards";
import { seedModule1LessonStandards } from "../../../convex/seed/seed_im2_module_1_standards";
import { seedModule2LessonStandards } from "../../../convex/seed/seed_im2_module_2_standards";
import { seedModule3LessonStandards } from "../../../convex/seed/seed_im2_module_3_standards";
import { seedModule4LessonStandards } from "../../../convex/seed/seed_im2_module_4_standards";
import { seedModule5LessonStandards } from "../../../convex/seed/seed_im2_module_5_standards";
import { seedModule6LessonStandards } from "../../../convex/seed/seed_im2_module_6_standards";
import { seedModule7LessonStandards } from "../../../convex/seed/seed_im2_module_7_standards";
import { seedModule8LessonStandards } from "../../../convex/seed/seed_im2_module_8_standards";
import { seedModule9LessonStandards } from "../../../convex/seed/seed_im2_module_9_standards";
import { seedModule10LessonStandards } from "../../../convex/seed/seed_im2_module_10_standards";
import { seedModule11LessonStandards } from "../../../convex/seed/seed_im2_module_11_standards";
import { seedModule12LessonStandards } from "../../../convex/seed/seed_im2_module_12_standards";
import { seedModule13LessonStandards } from "../../../convex/seed/seed_im2_module_13_standards";
import paper from "../../../curriculum/independent-paper.json";
import lessons from "../../../curriculum/lessons.json";
it("seeds relevant foundation and topic links instead of unrelated standards", async () => {
  const t = database();
  const revisions = new Map<string, string>();
  for (const lesson of lessons) {
    const lessonId = await t.db.insert("lessons", {
      slug: lesson.slug,
      unitNumber: lesson.unitNumber,
    });
    revisions.set(
      lesson.slug,
      await t.db.insert("lesson_versions", { lessonId, status: "draft", version: 2 }),
    );
  }
  await invoke(seedStandards, t.ctx, {});
  for (const seed of [
    seedModule1LessonStandards,
    seedModule2LessonStandards,
    seedModule3LessonStandards,
    seedModule4LessonStandards,
    seedModule5LessonStandards,
    seedModule6LessonStandards,
    seedModule7LessonStandards,
    seedModule8LessonStandards,
    seedModule9LessonStandards,
    seedModule10LessonStandards,
    seedModule11LessonStandards,
    seedModule12LessonStandards,
    seedModule13LessonStandards,
  ])
    await invoke(seed, t.ctx, {});
  const expected: Record<string, string[]> = {
    "1-5": ["N-RN.B.3"],
    "2-3": ["G-GPE.B.4", "G-CO.C.11"],
    "4-3": ["8.G.B.8", "8.G.B.7"],
    "5-1": ["7.G.B.4"],
    "5-3": ["G-C.A.2", "8.G.B.7"],
    "5-5": ["G-C.A.2"],
    "5-6": ["G-C.A.2"],
    "6-1": ["7.G.B.6"],
    "6-2": ["7.G.B.6", "8.G.B.7"],
    "6-4": ["7.G.B.6", "G-MG.A.1"],
    "6-6": ["G-GMD.A.3", "7.G.B.6"],
    "6-7": ["G-GMD.A.3"],
    "7-1": ["7.SP.C.8b", "S-CP.A.1"],
    "7-3": ["7.SP.C.7a", "7.G.B.4"],
    "7-6": ["S-CP.B.7", "S-CP.A.1", "S-MD.A.2", "S-MD.B.5"],
    "7-8": ["S-CP.A.4"],
    "8-3": ["F-IF.B.4", "F-IF.A.2"],
    "7-7": ["S-CP.B.6", "S-CP.A.3", "S-CP.A.5"],
    "7-2": ["S-CP.A.1", "S-CP.B.7"],
    "9-8": ["A-REI.C.6"],
    "11-4": ["A-SSE.A.2", "A-APR.A.1"],
    "13-5": ["A-REI.B.4", "F-TF.B.7", "A-REI.D.11"],
  };
  for (const [key, codes] of Object.entries(expected)) {
    const [unit, number] = key.split("-");
    const version = revisions.get(`module-${unit}-lesson-${number}`);
    const actual = t.tables.lesson_standards
      .filter((row) => row.lessonVersionId === version)
      .map(
        (row) =>
          t.tables.competency_standards.find((standard) => standard._id === row.standardId)?.code,
      );
    expect(actual.sort(), key).toEqual(codes.sort());
  }
  const primary: Record<string, string | null> = {
    "1-2": null,
    "1-5": null,
    "3-3": "G-SRT.B.5",
    "4-2": "8.G.B.7",
    "4-5": "G-SRT.C.6",
    "6-8": null,
    "7-1": "7.SP.C.8b",
    "7-3": "7.SP.C.7a",
    "7-6": "S-CP.B.7",
    "8-3": "F-IF.B.4",
    "8-5": "A-REI.D.12",
    "9-1": "A-REI.B.3",
    "10-4": "N-RN.A.2",
    "11-4": "A-APR.A.1",
    "12-4": "A-REI.B.4",
    "13-5": null,
  };
  expect(revisions.size).toBe(96);
  for (const [slug, id] of revisions) {
    const rows = t.tables.lesson_standards.filter((r) => r.lessonVersionId === id);
    expect(rows.length, slug).toBeGreaterThan(0);
    expect(new Set(rows.map((r) => r.standardId)).size, slug).toBe(rows.length);
    const main = rows.filter((r) => r.isPrimary);
    expect(main.length, slug).toBeLessThanOrEqual(1);
    const key = slug.replace("module-", "").replace("-lesson-", "-");
    if (Object.hasOwn(primary, key))
      expect(
        main.map((r) => t.tables.competency_standards.find((s) => s._id === r.standardId)?.code),
        slug,
      ).toEqual(primary[key] ? [primary[key]] : []);
  }
});

it("elicits the probability reasoning on paper", () => {
  expect(paper["module-7-lesson-1"].prompt).toContain("same letter");
  expect(paper["module-7-lesson-1"].solution).toContain("AA, BB and CC");
  expect(paper["module-7-lesson-3"].prompt).toContain("equal squares");
  expect(paper["module-7-lesson-3"].solution).toContain("1/192");
  expect(paper["module-7-lesson-7"].prompt).toContain("in everyday language");
});

it("uses the original curves to test candidates and requires a new graph on paper", () => {
  const slug = "module-13-lesson-5";
  const lesson = lessons.find((l) => l.slug === slug)!;
  const worked = lesson.phases.find((p) => p.title.startsWith("Example 5"))!;
  const path = "/curriculum/" + slug + "/verify-solutions.svg";
  expect(worked.markdown).toContain(path);
  expect(worked.markdown).toContain("(π/2, 1)");
  expect(worked.markdown).toContain("(π, 0)");
  expect(worked.markdown).toContain("3π/2");
  const image = readFileSync(new URL("../../../public" + path, import.meta.url), "utf8");
  expect(image).toContain("<desc");
  expect(image).toContain("stroke-dasharray");
  const intersections = Array.from(image.matchAll(/<circle cx="(\d+)" cy="(\d+)"/g), (m) => [
    Number(m[1]),
    Number(m[2]),
  ]);
  expect(intersections).toHaveLength(2);
  for (const [i, [x, y]] of intersections.entries()) {
    const theta = ((x - 72) / 480) * 2 * Math.PI;
    const value = (253 - y) / 78;
    expect(theta).toBeCloseTo(((i + 1) * Math.PI) / 2);
    expect(value).toBeCloseTo(Math.sin(theta));
    expect(value).toBeCloseTo(1 + Math.cos(theta));
  }
  const { prompt, solution, criteria } = paper[slug];
  expect(prompt).toContain("Graph y = 2cos² θ and y = cos θ + 1");
  expect(prompt).toContain("why");
  expect(criteria).toMatch(/graph.*separately/i);
  for (const angle of [0, 120, 240]) {
    const c = Math.cos((angle * Math.PI) / 180);
    expect(2 * c * c).toBeCloseTo(1 + c);
    expect(solution).toContain("(" + angle + "°, " + (angle === 0 ? "2" : "1/2") + ")");
  }
  expect(solution).toContain("excludes 360°");
});

it("separates optional expected value work from the survey and includes the fee in both outcomes", () => {
  const slug = "module-7-lesson-6";
  const worked = lessons.find((l) => l.slug === slug)!.phases.at(-2)!.markdown;
  expect(worked).toContain("### Optional extension");
  const { prompt, solution, criteria } = paper[slug];
  expect(prompt).toMatch(/Venn diagram[\s\S]*Optional extension.*delivery/);
  expect(criteria).toContain("Do not require this extension");
  expect(solution).toContain("40/50 = 4/5");
  for (const [text, a, b, both, reduction, cost, fixed, unit] of [
    [worked, 50, 40, 20, 80, 30, 20, "call"],
    [worked, 30, 25, 10, 60, 24, 5, "job"],
    [solution, 45, 30, 15, 55, 20, 11, "delivery"],
  ] as const) {
    const probability = (a + b - both) / 100;
    const saving = probability * reduction - cost;
    expect(text).toContain(
      `${probability.toFixed(2)} × ${reduction - cost} + ${(1 - probability).toFixed(2)} × (−${cost}) = ${saving} dollars per ${unit}`,
    );
    expect(text).toContain(`${fixed} dollars`);
  }
  expect(solution).toContain("long-run average");
});

it("asks for a function decision and a new model interpretation on paper", () => {
  const relation = "module-8-lesson-1";
  const model = "module-8-lesson-3";
  const worked = (slug: string) => lessons.find((l) => l.slug === slug)!.phases.at(-2)!.markdown;
  expect(worked(relation)).toContain("Input 2 now has two outputs");
  expect(paper[relation].prompt).toContain("(0, 2), (0, 5)");
  expect(paper[relation].solution).toContain("S reaches both 2 and 5");
  expect(paper[relation].criteria).toContain("conflicting outputs");
  expect(worked(model)).toContain("T(3 + h) = 6 + h²");
  expect(paper[model].prompt).toContain("H(3 + d) for −3 ≤ d ≤ 3");
  expect(paper[model].solution).toContain("5 m high");
  expect(paper[model].solution).toContain("H(3 + d) = 9 − d²");
  expect(paper[model].criteria).toContain("bound that applies across the span");
});
