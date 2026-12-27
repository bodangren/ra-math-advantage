import { readFileSync } from "node:fs";
import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { LessonMarkdownRenderer } from "@math-platform/lesson-renderer";
import { seedLesson4_10 } from "@/convex/seed/precalc/seed_lesson_4_10";
import { seedLesson4_11 } from "@/convex/seed/precalc/seed_lesson_4_11";
import { seedLesson4_12 } from "@/convex/seed/precalc/seed_lesson_4_12";
import { seedLessonStandards } from "@/convex/seed/precalc/seed_lesson_standards";
import { seedStandards } from "@/convex/seed/precalc/seed_standards";
import { createHarness } from "./lesson-seed-harness";

const lessons = [
  ["4-10-matrix-operations", seedLesson4_10, [8, 6, 7, 9]],
  ["4-11-matrix-transformations", seedLesson4_11, [10]],
  ["4-12-matrix-systems", seedLesson4_12, [11, 12]],
] as const;

function sections(number: number) {
  return readFileSync(
    "curriculum/precalc/modules/unit-04-parameters-vectors-matrices/lesson-4-" +
      number +
      "/lesson.md",
    "utf8",
  )
    .split(/^## .+\n\n### Section: text\n\n/gm)
    .slice(1)
    .map((s) => s.trim());
}

it("models data, checks dimensions and demonstrates two different product orders", () => {
  const [explore, , learn, worked, , independent] = sections(10);
  expect(explore).toContain("total");
  expect(learn).toContain("m \\times p");
  expect(worked).toContain("19 & 3 \\\\ 3 & -1");
  expect(worked).toContain("4 & 12 \\\\ 7 & 14");
  expect(independent).toMatch(/\$AB\$ and \$BA\$/);
  expect(independent).toContain("undefined");
});

it("connects the determinant, dependence and invertibility in both directions", () => {
  const [, , learn, worked, guided, independent, exit] = sections(11);
  expect(learn).toContain("linearly dependent");
  expect(learn).toContain("zero vector");
  expect(learn).toContain("if and only if");
  expect(learn).toContain("\\det(AB) = \\det(A)\\det(B)");
  expect(worked).toContain("3(4) - 1(2) = 12 - 2 = 10");
  expect(worked).toContain("6(2) - 3(4) = 12 - 12 = 0");
  expect(worked).toMatch(/first column is twice the second/i);
  for (const phase of [guided, independent, exit]) {
    expect(phase).toMatch(/column/i);
    expect(phase).toMatch(/dependen/i);
  }
  expect(guided).toMatch(/0 & \d+ \\\\ 0 & -?\d+/);
  expect(independent).toContain("AA^{-1}");
});

it("uses absolute determinant for area, including a negative determinant and a zero determinant", () => {
  const [, , learn, worked, guided, independent, exit] = sections(12);
  expect(learn).toContain("|\\det(A)|");
  expect(worked).toContain("\\det(A) = -6");
  expect(worked).toContain("6 times");
  expect(guided).toMatch(/area/i);
  expect(independent).toContain("\\det(A) = 0");
  expect(exit).toContain("absolute value");
});

it.each(lessons)(
  "loads %s as version 3 with intact notation and historical work",
  async (slug, seed, codes) => {
    const content = sections(Number(slug.split("-")[1]));
    expect(content).toHaveLength(7);
    const { container } = render(
      <>
        {content.map((text, i) => (
          <LessonMarkdownRenderer key={i} content={text} />
        ))}
      </>,
    );
    expect(container.querySelector(".katex-error")).toBeNull();
    const matrices = container.querySelectorAll("math mtable");
    expect(matrices.length).toBe(content.join("").match(/\\begin\{[bp]matrix\}/g)?.length);
    for (const matrix of matrices) {
      expect(matrix.querySelectorAll("mtr")).toHaveLength(2);
    }
    const { db, rows } = createHarness();
    rows.lessons.push({ courseKey: "precalc", _id: "lesson", slug });
    rows.lesson_versions.push({ _id: "v2", lessonId: "lesson", version: 2, status: "published" });
    rows.phase_versions.push({ _id: "previous", lessonVersionId: "v2", phaseNumber: 6 });
    rows.phase_sections.push({
      _id: "old",
      phaseVersionId: "previous",
      sequenceOrder: 1,
      content: { markdown: "Old matrix" },
    });
    rows.lesson_responses = [{ _id: "work", phaseId: "previous", response: "Earlier response" }];
    rows.lesson_standards = [{ _id: "link", lessonVersionId: "v2", standardId: "prior" }];
    const before = structuredClone(rows);
    const load = async () => {
      for (const fn of [seedStandards, seed, seedLessonStandards])
        await Reflect.get(fn, "_handler")({ db }, {});
    };
    await load();
    for (const [key, original] of Object.entries(before))
      expect(rows[key].slice(0, original.length)).toEqual(original);
    const current = rows.lesson_versions.find((row) => row.version === 3);
    expect(current).toMatchObject({ lessonId: "lesson", status: "published" });
    const phases = rows.phase_versions.filter((phase) => phase.lessonVersionId === current?._id);
    expect(
      phases.map(
        (phase) => rows.phase_sections.find((s) => s.phaseVersionId === phase._id)?.content,
      ),
    ).toEqual(content.map((markdown) => ({ markdown })));
    const links = rows.lesson_standards.filter((link) => link.lessonVersionId === current?._id);
    expect(
      links.map((link) => [
        rows.competency_standards.find((s) => s._id === link.standardId)?.code,
        link.isPrimary,
      ]),
    ).toEqual(codes.map((code, i) => ["HSN-VM.C." + code, i === 0]));
    expect(rows.lesson_standards.length).toBe(links.length + 1);
    const once = structuredClone(rows);
    await load();
    expect(rows).toEqual(once);
  },
);

it("repairs the two vector labels without changing their IDs or other standards", async () => {
  const { rows, db } = createHarness();
  const other = { _id: "other", code: "HSN-VM.C.7", description: "Existing wording" };
  rows.competency_standards = [
    { _id: "add", code: "HSN-VM.B.4", description: "Add, subtract and multiply", isActive: false },
    { _id: "scale", code: "HSN-VM.B.5", description: "Subtract" },
    { ...other },
  ];
  await Reflect.get(seedStandards, "_handler")({ db }, {});
  expect(rows.competency_standards[0]).toMatchObject({
    _id: "add",
    isActive: false,
    description: "Add and subtract vectors",
  });
  expect(rows.competency_standards[1]).toMatchObject({
    _id: "scale",
    description: "Multiply a vector by a scalar",
  });
  expect(rows.competency_standards[2]).toEqual(other);
  const area = rows.competency_standards.find((row) => row.code === "HSN-VM.C.12");
  expect(area?.description).toMatch(/absolute value.*determinant.*area/i);
});

it("preserves shared vector labels when a teacher uses different wording", async () => {
  const { rows, db } = createHarness();
  const shared = [
    { _id: "add", code: "HSN-VM.B.4", description: "Add or subtract two vectors." },
    { _id: "scale", code: "HSN-VM.B.5", description: "Scale a vector." },
  ];
  rows.competency_standards = structuredClone(shared);
  await Reflect.get(seedStandards, "_handler")({ db }, {});
  expect(rows.competency_standards.slice(0, 2)).toEqual(shared);
});
