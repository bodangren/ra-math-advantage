import { readFileSync } from "node:fs";
import { render } from "@testing-library/react";
import { LessonMarkdownRenderer } from "@math-platform/lesson-renderer";
import { expect, it } from "vitest";
import { seedLesson4_14 } from "@/convex/seed/precalc/seed_lesson_4_14";
import { seedLessonStandards } from "@/convex/seed/precalc/seed_lesson_standards";
import { seedStandards } from "@/convex/seed/precalc/seed_standards";
import { createHarness } from "./lesson-seed-harness";

const sections = readFileSync(
  "curriculum/precalc/modules/unit-04-parameters-vectors-matrices/lesson-4-14/lesson.md",
  "utf8",
)
  .split(/^## .+\n\n### Section: text\n\n/gm)
  .slice(1)
  .map((s) => s.trim());
const [explore, , learn, worked, guided, independent, exit] = sections;
const plan = readFileSync("curriculum/precalc/unit-4-class-period-plan.md", "utf8");
const period = (day: number) => plan.split("\n").find((row) => row.startsWith("| " + day + " |"));

it("teaches both targets before the final test", () => {
  expect(period(32)).toMatch(/instruction.*4\.14\.A.*transition matrix.*bikes/i);
  expect(period(33)).toMatch(/instruction.*4\.14\.B.*inverse.*steady state/i);
  expect(period(34)).toMatch(/test.*4\.14\.B.*transition/i);
  expect(learn).toContain("**Build a model.**");
  expect(learn).toContain("**Predict future and past states.**");
  expect(learn).toContain("T^n");
  expect(learn).toContain("(T^{-1})^n");
  expect(learn).toContain("Ts = s");
  expect(learn).toMatch(/each column.*1/i);
  expect(learn).toMatch(/negative/i);
});

it("renders the transition matrix, repeated products and recovery with an inverse", () => {
  expect(explore).toMatch(/25%[\s\S]*50%/);
  const { container } = render(<LessonMarkdownRenderer content={sections.join("\n\n")} />);
  expect(container.querySelector(".katex-error")).toBeNull();
  expect(container.querySelectorAll("math mtable").length).toBeGreaterThan(8);
  expect(worked).toContain("0.75 & 0.50 \\\\ 0.25 & 0.50");
  expect(worked).toContain("2 & -2 \\\\ -1 & 3");
  const before = (a: number, b: number) => [2 * a - 2 * b, -a + 3 * b];
  let a = 48,
    b = 72;
  for (const next of [
    [72, 48],
    [78, 42],
    [79.5, 40.5],
  ]) {
    const x = 0.75 * a + 0.5 * b;
    const y = 0.25 * a + 0.5 * b;
    expect([x, y]).toEqual(next);
    expect(before(x, y)).toEqual([a, b]);
    expect(worked).toContain(x + " \\\\ " + y);
    [a, b] = [x, y];
  }
  expect(worked).toContain("80 \\\\ 40");
  expect(before(80, 40)).toEqual([80, 40]);
  expect(worked).toMatch(/singular/i);
  expect(worked).toMatch(/optional.*systems/i);
  expect(worked).toMatch(/bakery/i);
});

it("requires independent predictions, a steady state check and an ambiguous past", () => {
  expect(guided).toMatch(/50%[\s\S]*25%[\s\S]*inverse[\s\S]*steady state/i);
  expect(independent).toMatch(/20%[\s\S]*30%[\s\S]*transition matrix[\s\S]*three days/i);
  expect(independent).toMatch(/inverse[\s\S]*two days earlier[\s\S]*steady state/i);
  expect(independent).toMatch(/two different.*same/i);
  expect(independent).not.toContain("Hint");
  const east = (x: number) => (8 * x + 3 * (200 - x)) / 10;
  expect(east(east(east(40)))).toBe(110);
  expect(east(east(160))).toBe(130);
  expect(east(120)).toBe(120);
  expect(plan).toContain("(110, 90)");
  expect(plan).toContain("(160, 40)");
  expect(plan).toContain("(120, 80)");
  expect(exit).toMatch(/10%[\s\S]*40%[\s\S]*matrix[\s\S]*next month[\s\S]*last month/i);
  expect(plan).toContain("(75, 25)");
  expect(plan).toContain("(60, 40)");
});

it("seeds a separate topic 4.14 revision and keeps old work and links on version 2", async () => {
  const { db, rows } = createHarness();
  rows.lessons.push({ courseKey: "precalc", _id: "lesson", slug: "4-14-matrix-inverses" });
  rows.lesson_versions.push({ _id: "v2", lessonId: "lesson", version: 2, status: "published" });
  rows.phase_versions.push({ _id: "old", lessonVersionId: "v2", phaseNumber: 6 });
  rows.phase_sections.push({
    _id: "section",
    phaseVersionId: "old",
    sequenceOrder: 1,
    content: { markdown: "Farm system" },
  });
  rows.lesson_responses = [{ _id: "response", phaseId: "old", response: "Previous work" }];
  rows.lesson_standards = [{ _id: "link", lessonVersionId: "v2", standardId: "old-standard" }];
  const old = structuredClone(rows);
  await Reflect.get(seedStandards, "_handler")({ db }, {});
  const replay = async () => {
    await Reflect.get(seedLesson4_14, "_handler")({ db }, {});
    await Reflect.get(seedLessonStandards, "_handler")({ db }, {});
  };
  await replay();
  for (const [table, before] of Object.entries(old))
    expect(rows[table].slice(0, before.length)).toEqual(before);
  const current = rows.lesson_versions.find((v) => v.version === 3);
  expect(current).toMatchObject({
    lessonId: "lesson",
    status: "published",
    title: expect.stringMatching(/transition/i),
  });
  const phases = rows.phase_versions.filter((p) => p.lessonVersionId === current?._id);
  expect(phases).toHaveLength(7);
  expect(
    phases.map((p) => rows.phase_sections.find((s) => s.phaseVersionId === p._id)?.content),
  ).toEqual(sections.map((markdown) => ({ markdown })));
  const links = rows.lesson_standards.filter((s) => s.lessonVersionId === current?._id);
  expect(
    links.map((l) => [
      rows.competency_standards.find((s) => s._id === l.standardId)?.code,
      l.isPrimary,
    ]),
  ).toEqual([
    ["HSN-VM.C.11", true],
    ["HSN-VM.C.6", false],
    ["HSN-VM.C.10", false],
  ]);
  const snapshot = structuredClone(rows);
  await replay();
  expect(rows).toEqual(snapshot);
});
