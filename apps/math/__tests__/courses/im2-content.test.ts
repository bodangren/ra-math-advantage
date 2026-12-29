import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { catalogs } from "@/convex/seed/integrated";
import checks from "@/curriculum/im2/standard-checks.json";
import paper from "@/curriculum/im2/independent-paper.json";
import { canonicalCcssCode } from "@/lib/courses/ccss";
import { LessonMarkdownRenderer } from "@math-platform/lesson-renderer/markdown";

const { lessons, links, families } = catalogs.im2;

it("uses consistent square dimensions for the regular polygon area check", () => {
  // For apothem 4 the square has perimeter 32. The pentagon already has perimeter below 30.
  const { check, help } = checks["G-GMD.A.1"];
  const [, perimeter, apothem] = check.match(/perimeter (\d+) cm and apothem (\d+) cm/)!;
  expect.soft(Number(perimeter)).toBe(8 * Number(apothem));
  expect.soft(help).toContain(`= ${(Number(perimeter) * Number(apothem)) / 2} cm²`);
});

it("limits extrema and division points to the given segments", () => {
  expect.soft(checks["F-IF.C.9"].check).toContain("consists of");
  // A length ratio alone also allows external division, for example Q(40, −23).
  const ratio = checks["G-GPE.B.6"];
  expect.soft(ratio.entry.prompt).toContain("Q on segment AB");
  expect.soft(ratio.return.prompt).toContain("U on segment MN");
  expect.soft(ratio.confirmation.prompt).toContain("Q on the path");
});

it("explains why the selected quadratic methods fit each equation", () => {
  const roots = checks["A-REI.B.4b"];
  expect.soft(roots.entry.solution).toContain("perfect square");
  expect.soft(roots.return.solution).toContain("product 12 and sum −7");
});

it("supplies every graph value for the exponential comparisons", () => {
  const comparisons = checks["F-LE.A.3"];
  for (const [stage, start, end, base, linear, square, cube] of [
    ["entry", 2, 11, 2, 10, 4, 1],
    ["return", 2, 7, 3, 18, 8, 3],
    ["confirmation", 6, 13, 2, 16, 9, 2],
  ] as const) {
    const inputs = Array.from({ length: end - start + 1 }, (_, i) => start + i);
    for (const values of [
      inputs.map((n) => base ** n),
      inputs.map((n) => linear * n),
      inputs.map((n) => square * n ** 2),
      inputs.map((n) => cube * n ** 3),
    ])
      expect.soft(comparisons[stage].solution).toContain(values.join(", "));
  }
});

it("asks for the product test and gives the counts in each two-way table", () => {
  const product = checks["S-CP.A.2"];
  for (const stage of ["entry", "return", "confirmation"] as const)
    expect.soft(product[stage].prompt).toContain("product test");
  expect.soft(product.help).toContain("7, 3 and 10");
  expect.soft(product.help).toContain("2, 8 and 10");
  expect.soft(checks["S-CP.A.4"].help).toContain("9, 3 and 12");
  expect.soft(checks["S-CP.A.4"].help).toContain("8, 5 and 13");
  const { help } = checks["S-CP.A.5"];
  expect.soft(help).toContain("not large");
  expect.soft(help).toContain("7, 13 and 20");
});

it("asks for the geometry evidence required on the IM2 paper", () => {
  expect.soft(paper["module-1-lesson-2"].prompt).toContain("both perpendiculars");
  expect.soft(paper["module-3-lesson-5"].prompt).toContain("converse");
  expect.soft(paper["module-3-lesson-5"].prompt).toContain("Use triangle similarity");
  const volume = paper["module-6-lesson-7"];
  expect.soft(volume.prompt).toContain("Check the new height");
  expect.soft(volume.solution).toContain("16π × 9 = 144π cm³");
});

it("specifies the counts and vertex comparisons used to judge the solution", () => {
  const committee = paper["module-7-lesson-4"];
  expect.soft(committee.prompt).toContain("Count all committees");
  expect.soft(committee.solution).toContain("3 × 2 × 1 = 6");
  expect.soft(paper["module-9-lesson-7"].prompt).toContain("each vertex");
});

it("allows a positive divisor and distinguishes cancellation from a change of degree", () => {
  const inequality = paper["module-9-lesson-1"];
  expect.soft(inequality.criteria).toContain("5x ≤ 20");
  const polynomial = paper["module-11-lesson-2"];
  expect.soft(polynomial.prompt).not.toContain("the degree decreases");
  expect.soft(polynomial.prompt).toContain("fifth-degree terms");
  expect.soft(paper["module-11-lesson-3"].prompt).toContain("four products");
});

it("asks for exact values and explains the quadrant of the double angle", () => {
  const angles = paper["module-13-lesson-4"];
  expect.soft(angles.prompt).toContain("exact values");
  expect.soft(angles.prompt).toContain("quadrant");
  expect.soft(angles.solution).toContain("2θ is in quadrant III");
  expect.soft(paper["module-13-lesson-5"].prompt).toContain("by factoring");
});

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
