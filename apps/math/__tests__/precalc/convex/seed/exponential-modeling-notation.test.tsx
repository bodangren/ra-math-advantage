import { readFileSync } from "node:fs";
import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { LessonMarkdownRenderer } from "@math-platform/lesson-renderer";
import { seedLesson2_5 } from "@/convex/seed/precalc/seed_lesson_2_5";
import { seedLessonStandards } from "@/convex/seed/precalc/seed_lesson_standards";
import { seedStandards } from "@/convex/seed/precalc/seed_standards";
import { createHarness } from "./lesson-seed-harness";

const sections = readFileSync(
  "curriculum/precalc/modules/unit-02-exponential-logarithmic/lesson-2-5/lesson.md",
  "utf8",
)
  .split(/^## .+\n\n### Section: text\n\n/gm)
  .slice(1)
  .map((s) => s.trim());
const [explore, , learn, worked, guided, independent, exit] = sections;

it("renders the price, annual rate and formula as separate parts of the question", () => {
  const { container } = render(<LessonMarkdownRenderer content={independent} />);
  expect(container.textContent).toContain("39,645 dollars");
  expect(container.textContent).toContain("17% per year");
  const formulas = [...container.querySelectorAll("math annotation")].map((n) => n.textContent);
  expect(formulas).toContain("V(t) = a \\cdot b^t");
  expect(formulas.join(" ")).not.toMatch(/39,645|17%/);
  const monthly = (1 - 0.17) ** (1 / 12);
  expect(39645 * monthly ** 12).toBeCloseTo(32905.35, 2);
});

it("distinguishes continuous growth from a rounded annual or hourly factor", () => {
  expect(explore).toContain("continuous rate of 31% per hour");
  const rounded = Math.exp(0.31).toFixed(3);
  for (const phase of [learn, worked])
    expect(phase).toContain("\\approx 17 \\cdot (" + rounded + ")^t");
  expect(worked + guided).not.toContain("\\quad");
});

it("uses actual input times in the equations and elapsed time in the quotient", () => {
  expect(guided).toContain("b > 0");
  expect(guided).toContain("47 = a \\cdot b^2");
  expect(guided).toContain("2602 = a \\cdot b^{20}");
  expect(guided).toContain("\\frac{2602}{47} = b^{18}");
  const b = (2602 / 47) ** (1 / (20 - 2));
  const a = 47 / b ** 2;
  expect(a * b ** 20).toBeCloseTo(2602, 8);
});

it("uses a fresh exit problem with a unique positive decay factor", () => {
  expect(exit).toContain("90 milligrams after 1 hour");
  expect(exit).toContain("40 milligrams after 3 hours");
  expect(exit).toContain("b > 0");
  const b = (40 / 90) ** (1 / (3 - 1));
  const a = 90 / b;
  expect(b).toBeCloseTo(2 / 3, 10);
  expect(a).toBeCloseTo(135, 10);
  expect(a * b ** 3).toBeCloseTo(40, 10);
  expect(independent).not.toContain("90 milligrams");
});

it("seeds seven corrected phases and their standards without changing version 2", async () => {
  const { db, rows } = createHarness();
  rows.lessons.push({ courseKey: "precalc", _id: "lesson", slug: "2-5-exponential-modeling" });
  rows.lesson_versions.push({ _id: "v2", lessonId: "lesson", version: 2, status: "published" });
  rows.phase_versions.push({ _id: "phase", lessonVersionId: "v2", phaseNumber: 7 });
  rows.phase_sections.push({
    _id: "section",
    phaseVersionId: "phase",
    sequenceOrder: 1,
    content: { markdown: "Earlier question" },
  });
  rows.lesson_responses = [{ _id: "response", phaseId: "phase", response: "Earlier response" }];
  rows.lesson_standards = [{ _id: "link", lessonVersionId: "v2", standardId: "old" }];
  const before = structuredClone(rows);
  await Reflect.get(seedStandards, "_handler")({ db }, {});
  for (let i = 0; i < 2; i++) {
    await Reflect.get(seedLesson2_5, "_handler")({ db }, {});
    await Reflect.get(seedLessonStandards, "_handler")({ db }, {});
  }
  for (const [key, val] of Object.entries(before))
    expect(rows[key].slice(0, val.length)).toEqual(val);
  const latest = rows.lesson_versions.find((v) => v.version === 3);
  expect(latest).toMatchObject({ lessonId: "lesson", status: "published" });
  const current = rows.phase_versions.filter((p) => p.lessonVersionId === latest?._id);
  expect(current).toHaveLength(7);
  expect(
    current.map((p) => rows.phase_sections.find((s) => s.phaseVersionId === p._id)?.content),
  ).toEqual(sections.map((markdown) => ({ markdown })));
  expect(rows.lesson_standards).toHaveLength(3);
  const links = rows.lesson_standards.filter((s) => s.lessonVersionId === latest?._id);
  expect(
    links.map((link) => rows.competency_standards.find((s) => s._id === link.standardId)?.code),
  ).toEqual(["HSF-LE.A.2", "HSF-LE.B.5"]);
});
