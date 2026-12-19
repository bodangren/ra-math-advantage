import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { LessonMarkdownRenderer } from "@math-platform/lesson-renderer/markdown";
import practice from "../../curriculum/lesson-practice.json";
import forms from "../../curriculum/assessment-forms.json";

const slug = "module-12-lesson-4";
const source = readFileSync(resolve(__dirname, "../../curriculum/modules", slug), "utf8");
const seed = readFileSync(resolve(__dirname, "../../convex/seed/seed_module_12_lessons.ts"), "utf8")
  .split('slug: "module-12-lesson-4"')[1]
  .split('slug: "module-12-lesson-5"')[0];
const example = source.slice(source.indexOf("## Example 3"), source.indexOf("## Example 4"));

it("keeps the lesson and its first-edition seed in agreement on the postulates and examples", () => {
  const sections = source.split(/^## /m).filter((text) => /^(Learn|Example [1-5])/.test(text));
  expect(sections).toHaveLength(6);
  for (const section of sections) {
    expect(seed).toContain(JSON.stringify("## " + section.trim()).slice(1, -1));
    expect(section).not.toMatch(/ext\{|\\overline|\\cong/);
  }
});

it("requires distinct objects and an intersection before applying either intersection postulate", () => {
  expect(source).toContain("Two distinct points determine exactly one line.");
  expect(source).toContain("If two distinct lines intersect, they share exactly one point.");
  expect(source).toContain("If two distinct planes intersect, their intersection is a line.");
  expect(source).toContain("Parallel planes");
  expect(source).toContain("skew lines");
  expect(source).not.toContain("The intersection of two lines is a point.");
  expect(source).not.toContain("The intersection of two planes is a line.");
});

it("asks for illustrations of postulates in the mixed exercises", () => {
  for (const text of [source, seed]) {
    expect(text).toContain("a figure that illustrates five of the seven postulates");
  }
});

it("renders one statement and one reason per row of each proof for worksheet problems 11 to 14", () => {
  render(<LessonMarkdownRenderer content={example} />);
  const proofs = screen.getAllByRole("table");
  expect(proofs).toHaveLength(4);
  for (const proof of proofs) {
    expect(within(proof).getByRole("columnheader", { name: "Statement" })).toBeVisible();
    expect(within(proof).getByRole("columnheader", { name: "Reason" })).toBeVisible();
    for (const row of within(proof).getAllByRole("row").slice(1)) {
      const cells = within(row).getAllByRole("cell");
      expect(cells).toHaveLength(2);
      for (const cell of cells) expect(cell.textContent?.trim()).toBeTruthy();
    }
  }
  expect(proofs[0]).toHaveTextContent("XY = ZW");
  expect(proofs[0]).toHaveTextContent("Transitive Property");
  expect(proofs[0]).toHaveTextContent("Segment XY is congruent to segment ZW");
});

it("uses the segment labels in the worksheet figures to justify both variable values", () => {
  expect(example).toContain("JK = 4w + 1");
  expect(example).toContain("LM = 6w − 6");
  expect(example).toContain("4w + 1 = 6w − 6");
  const w = (1 + 6) / (6 - 4);
  expect(example).toContain(`w = ${w}`);
  expect(4 * w + 1).toBe(6 * w - 6);
  expect(example).toContain("FH = 2x + 7");
  expect(example).toContain("HG = 12x − 5.5");
  expect(example).toContain("2x + 7 = 12x − 5.5");
  const x = (7 + 5.5) / (12 - 2);
  expect(example).toContain(`x = ${x}`);
  expect(2 * x + 7).toBe(12 * x - 5.5);
});

it("establishes both midpoint claims with betweenness and equal lengths", () => {
  expect(example).toContain("R lies between S and T");
  expect(example).toContain("R lies between U and V");
  expect(example).toContain("SR = RT");
  expect(example).toContain("UR = RV");
  expect(example).toContain("R is the midpoint of ST");
  expect(example).toContain("R is the midpoint of UV");
  expect(example).toContain("Equal distances alone");
});

it("gives a written proof, a paragraph argument and a different proof after instruction", () => {
  const { title, paper, checkpoint } = practice[slug];
  expect(title).toBe("Writing Proofs");
  expect(checkpoint.answer).toBe(6);
  expect(paper.prompt).toMatch(/two-column proof/);
  expect(paper.prompt).toContain("flow proof");
  expect(paper.prompt).toMatch(/paragraph proof/);
  expect(paper.prompt).toContain("M lies between A and B");
  expect(paper.solution).toContain("AM = MB = 7");
  expect(paper.solution).toContain("DE = GH");
  expect(paper.solution).toContain("→");
  expect(paper.prompt).toContain("After feedback");
  expect(paper.criteria).toMatch(/between/);
});

it("checks a missing position separately from the step that equates the two lengths", () => {
  const { criteria } = practice[slug].paper;
  expect(criteria).toContain("PX = PY");
  expect(criteria).toContain("P lies between X and Y");
  expect(criteria).toContain("Q lies between U and V");
  expect(criteria).toContain("UQ = QV");
  expect(criteria).toContain("Q is the midpoint of UV");
});

it.each(["initial", "retake"] as const)("checks each proof mode for one point on the %s form", (form) => {
  const item = forms[slug][form];
  expect(item.prompt).toContain("two-column proof");
  expect(item.prompt).toContain("paragraph proof");
  expect(item.solution).toMatch(/midpoint/);
  expect(item.solution).toContain("congruent");
  expect(item.criteria).toMatch(/1 point for .*two-column proof/);
  expect(item.criteria).toMatch(/1 point for .*paragraph proof/);
  expect(item.criteria.match(/1 point for/g)).toHaveLength(2);
});

it("shows the flow and paragraph arguments without requiring omitted diagrams", () => {
  const flow = source.slice(source.indexOf("## Example 4"), source.indexOf("## Example 5"));
  expect(flow).toContain("JL = LK");
  expect(flow).toContain("LK = MK");
  expect(flow).toContain("→");
  expect(flow).toContain("MN = 90");
  const paragraph = source.slice(source.indexOf("## Example 5"), source.indexOf("## Mixed Exercises"));
  expect(paragraph).toContain("AB = CD");
  expect(paragraph).toContain("PQ = 4(7 − 3) + 1 = 17");
  expect(paragraph).toContain("QR = 7 + 10 = 17");
  expect(source).not.toContain("visual reference is essential");
});
