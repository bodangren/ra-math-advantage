// @vitest-environment node
import { expect, it } from "vitest";
import items from "../../../curriculum/lesson-practice.json";
import inventory from "../../../convex/seed/standards_inventory.json";
type Link = { lessonSlug: string; standardCode: string; isPrimary: boolean };
async function moduleLinks(unit: number) {
  const m = await import(`../../../convex/seed/seed_im1_module_${unit}_standards.ts`);
  return m[`module${unit}LessonStandards`] as Link[];
}
it("keeps the lesson focus distinct from support and reasoning practices across all 14 modules", async () => {
  const codes = new Set(inventory.filter((t) => t.framework === "CCSS-M").map((t) => t.code));
  const entries = await Promise.all(Array.from({ length: 14 }, (_, i) => moduleLinks(i + 1)));
  for (const [i, links] of entries.entries()) {
    expect(links).toBeDefined();
    for (const link of links) {
      expect(link.lessonSlug).toMatch(new RegExp("^module-" + (i + 1) + "-lesson-"));
      expect(Object.hasOwn(items, link.lessonSlug)).toBe(true);
      expect(codes.has(link.standardCode), link.standardCode).toBe(true);
    }
  }
  for (const [slug, item] of Object.entries(items)) {
    const links = entries.flat().filter((link) => link.lessonSlug === slug);
    expect(new Set(links.map((l) => l.standardCode)).size, slug).toBe(links.length);
    expect(links.filter((l) => l.isPrimary).length, slug).toBeLessThanOrEqual(1);
    if (!links.length) expect(item).toHaveProperty("mathematicalPractice");
  }
});
it.each([
  ["1.1", "6.EE.A.1"],
  ["1.6", "N-Q.A.3"],
  ["3.5", "F-IF.B.4"],
  ["4.4", "F-BF.B.3"],
  ["5.4", "S-ID.C.9"],
  ["5.6", "F-BF.B.4a"],
  ["6.1", "A-REI.B.3"],
  ["7.4", "A-REI.C.6"],
  ["8.4", "F-IF.C.8"],
  ["9.7", "S-ID.B.5"],
  ["10.2", null],
  ["10.3", null],
  ["10.4", "8.G.B.8"],
  ["11.2", "7.G.B.5"],
  ["11.6", "6.G.A.4"],
  ["11.7", "N-Q.A.3"],
  ["11.8", "N-Q.A.3"],
  ["12.1", null],
  ["12.2", null],
  ["12.3", null],
  ["12.4", null],
  ["12.6", "G-CO.C.9"],
  ["12.9", "G-CO.C.9"],
  ["13.6", "G-CO.A.3"],
  ["14.5", "G-SRT.B.5"],
] as const)("uses the operation in Lesson %s", async (id, code) => {
  const [unit, number] = id.split(".");
  const rows = (await moduleLinks(Number(unit))).filter(
    (l) => l.lessonSlug === "module-" + unit + "-lesson-" + number,
  );
  expect(rows.filter((l) => l.isPrimary).map((l) => l.standardCode)).toEqual(code ? [code] : []);
  if (id === "9.7") expect(rows).toHaveLength(1);
  if (id === "10.2" || ["12.1", "12.2", "12.3", "12.4"].includes(id)) expect(rows).toHaveLength(0);
});

it("does not attach first edition links to a different revision", async () => {
  for (let unit = 1; unit <= 14; unit++) {
    const m = await import(`../../../convex/seed/seed_im1_module_${unit}_standards.ts`);
    let wrongVersion = false;
    const db = {
      query: (table: string) => ({
        withIndex: (name: string, where: (q: unknown) => void) => {
          const keys = new Map<string, unknown>();
          const q = {
            eq(k: string, v: unknown) {
              keys.set(k, v);
              return q;
            },
          };
          where(q);
          if (
            table === "lesson_versions" &&
            (name !== "by_lesson_and_version" || keys.get("version") !== 1)
          )
            wrongVersion = true;
          const result = table === "lessons" ? { _id: "lesson" } : null;
          return { unique: async () => result, first: async () => result };
        },
      }),
    };
    await m[`seedModule${unit}LessonStandards`]._handler({ db }, {});
    expect(wrongVersion, String(unit)).toBe(false);
  }
});

it.each(["module-14-lesson-2", "module-14-lesson-3", "module-14-lesson-4"] as const)(
  "requires a rigid motion argument for the congruence link in %s",
  (slug) => {
    const { paper } = items[slug];
    expect(paper.prompt).toMatch(/rigid motion|reflection/i);
    expect(paper.solution).toMatch(/reflect/i);
    expect(paper.criteria).toMatch(/rigid motion|reflection/i);
  },
);

it("checks both calculated values in the triangle correspondence criteria", () => {
  const criteria = items["module-14-lesson-2"].paper.criteria;
  expect(criteria).toContain("x = 7");
  expect(criteria).toContain("70°");
});
