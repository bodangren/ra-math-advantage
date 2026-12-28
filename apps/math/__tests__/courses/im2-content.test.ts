import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { catalogs } from "@/convex/seed/integrated";
import { canonicalCcssCode } from "@/lib/courses/ccss";
import { LessonMarkdownRenderer } from "@math-platform/lesson-renderer/markdown";

const { lessons, links, families } = catalogs.im2;
const sections = lessons.flatMap((lesson) =>
  lesson.phases.flatMap((phase, i) =>
    phase.sections.map((text) => ({ at: `${lesson.slug} phase ${i + 1}`, text })),
  ),
);
const phase = (slug: string, title: RegExp) =>
  lessons.find((l) => l.slug === slug)!.phases.find((p) => title.test(p.title))!.sections[0];

// Read the page as a student sees it. Keep the formulas apart from the text.
const pages = sections.map(({ at, text }) => {
  const page = document.createElement("div");
  page.innerHTML = renderToStaticMarkup(createElement(LessonMarkdownRenderer, { content: text }));
  const errors = page.querySelectorAll(".katex-error").length;
  const formulas = Array.from(page.querySelectorAll("annotation"), (node) => node.textContent!);
  page.querySelectorAll(".katex").forEach((node) => node.replaceWith(" "));
  return { at, errors, formulas, prose: page.textContent! };
});

// A paper task can use the calculator form 32^(3/5). It is plain text in other views.
it("shows IM2 mathematics as formulas, not as raw notation in brackets", () => {
  const raw = pages.flatMap(({ at, prose }) =>
    (prose.match(/\[[^\n]*|.*(?:\^(?!\()|\bsqrt\b|theta\b|->|<=|>=|\+\/-).*/g) ?? []).map(
      (found) => `${at}: ${found}`,
    ),
  );
  expect(raw).toEqual([]);
});

it("renders each IM2 formula without an error or a sentence inside it", () => {
  const faults = pages.flatMap(({ at, errors, formulas }) => [
    ...(errors ? [`${at}: ${errors} errors`] : []),
    ...formulas
      .filter((tex) => /[a-z]{4,}/.test(tex.replace(/\\text\{[^}]*\}|\\[A-Za-z]+/g, "")))
      .map((tex) => `${at}: ${tex}`),
  ]);
  expect(faults).toEqual([]);
});

it("keeps each price in the IM2 exercises as text", () => {
  const read = (slug: string) =>
    pages
      .filter((page) => page.at.startsWith(slug + " "))
      .map((page) => page.prose)
      .join("\n");
  expect(read("module-9-lesson-4")).toContain("a total of $550. On the second day");
  expect(read("module-9-lesson-5")).toContain("tickets for $22. Ms. Pham");
  expect(read("module-8-lesson-5")).toContain("Desktops at $1000, notebooks at $1200");
  expect(read("module-8-lesson-6")).toContain("Rates at $5 for 2 hours or less, $10 for 4 hours");
});

it("lets the long distance formula in the Lesson 4.3 vocabulary scroll on a phone", () => {
  const page = document.createElement("div");
  page.innerHTML = renderToStaticMarkup(
    createElement(LessonMarkdownRenderer, { content: phase("module-4-lesson-3", /Vocabulary/) }),
  );
  // Only display formulas scroll. A root inside a line cannot break.
  expect(page.querySelector(".katex-display annotation")?.textContent).toContain("d = \\sqrt{");
  expect(page.querySelectorAll("li")).toHaveLength(3);
});

it("teaches the side and angle rules in Lesson 1.4 before the problems", () => {
  const text = phase("module-1-lesson-4", /Goals/);
  expect(text).toContain("the largest angle is opposite the longest side");
  expect(text).toContain("Exterior Angle Inequality");
  expect(text).toContain("### Solution");
  // The exterior angle rule compares only the remote angles. An acute angle beside the
  // exterior angle can also be smaller, so part (c) must not ask for every smaller angle.
  expect(text).toContain("Which two angles must be smaller than ∠ZYW?");
  expect(text).toContain("m∠ZYW > m∠X and m∠ZYW > m∠Z");
});

it("teaches sine and cosine of any angle before the Unit 13 identities", () => {
  const text = phase("module-13-lesson-1", /^Learn/);
  expect(text.indexOf("Signs in Each Quadrant")).toBeGreaterThan(0);
  expect(text.indexOf("Signs in Each Quadrant")).toBeLessThan(text.indexOf("Reciprocal"));
  expect(text).toContain("### Solution");
});

it("tells students to use the worksheet for summaries without a figure", () => {
  const missing = lessons.flatMap((lesson) => {
    const text = lesson.phases.at(-1)!.sections[0];
    return /in the figure|shaded region|Find the volume of a cone/.test(text) &&
      !text.includes("![") &&
      !text.includes("Use the worksheet data and diagrams")
      ? [lesson.slug]
      : [];
  });
  expect(missing).toEqual([]);
});

it("links each IM2 lesson to the standards that its teacher checks use", () => {
  for (const [lessonSlug, standardCode] of [
    ["module-5-lesson-1", "G-C.A.1"],
    ["module-5-lesson-7", "G-C.A.3"],
    ["module-8-lesson-1", "F-IF.B.5"],
    ["module-10-lesson-6", "N-RN.B.3"],
    ["module-13-lesson-1", "F-TF.A.2"],
  ])
    expect(links).toContainEqual({ lessonSlug, standardCode, isPrimary: false });
});

it.each([7, 9, 11, 12])("uses standards from Unit %i lessons for its practice families", (unit) => {
  const taught = new Set(
    links
      .filter((l) => l.lessonSlug.startsWith(`module-${unit}-lesson-`))
      .map((l) => canonicalCcssCode(l.standardCode)),
  );
  for (const family of families.filter((f) => f.metadata?.unit === unit)) {
    // Lesson 12.4 teaches equations. The Unit 11 lessons only factor expressions.
    if (family.variantKey.endsWith(":solving-polynomial-equations")) {
      expect(family.objectiveIds).toEqual(["A-REI.B.4"]);
      continue;
    }
    for (const code of family.objectiveIds)
      expect([family.variantKey, taught.has(canonicalCcssCode(code))]).toEqual([
        family.variantKey,
        true,
      ]);
  }
});
