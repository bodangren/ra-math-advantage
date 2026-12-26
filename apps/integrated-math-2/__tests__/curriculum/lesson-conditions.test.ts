// @vitest-environment node
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import lessons from "../../curriculum/lessons.json";

function phase(slug: string, number: number) {
  const lesson = lessons.find((item) => item.slug === slug)!;
  const content = lesson.phases.find((item) => item.phaseNumber === number)!;
  const source = readFileSync("curriculum/modules/" + slug, "utf8");
  expect(source.split("## " + content.title + "\n")[1].split("\n## ")[0].trim()).toBe(
    content.markdown,
  );
  return content.markdown;
}

it("limits the vertex guarantee to a closed bounded polygon", () => {
  const inquiry = phase("module-9-lesson-7", 3);
  expect(inquiry).toContain("nonempty closed bounded polygon");
  expect(inquiry).toContain("an entire edge");
  expect(inquiry).not.toContain("always occur at a vertex");
  expect(phase("module-9-lesson-7", 6)).toContain("There is no minimum.");
});

it("distinguishes the four possible common sets of three planes", () => {
  const inquiry = phase("module-9-lesson-8", 3);
  for (const result of ["one point", "a line", "a plane", "no common point"]) {
    expect(inquiry).toContain(result);
  }
  expect(inquiry).toContain("all three planes coincide");
});

it("checks zero and negative thresholds before using two boundaries", () => {
  const rules = phase("module-9-lesson-9", 4);
  expect(rules).toContain("positive threshold");
  expect(rules).toContain("negative threshold");
  expect(rules).toContain("zero threshold");
  expect(rules).toContain("f(x) = 0 and f(x) ≤ 0 give only the vertex input");
  expect(rules).toContain("f(x) < 0 gives no solution");
  expect(rules).toContain("f(x) > 0 gives all inputs except the vertex input");
  expect(rules).toContain("f(x) ≥ 0 gives all real numbers");
  expect(rules).toContain("Include the endpoints for ≤ or ≥");
});

it("allows both signs of the middle term in a perfect square", () => {
  const rule = phase("module-11-lesson-7", 7);
  expect(rule).toContain("2ab or −2ab");
  expect(phase("module-11-lesson-7", 8)).toContain("(4x-7)²");
  expect(phase("module-11-lesson-7", 9)).toContain("(3n+5)²");
});

it("distinguishes the joint count from the two relative frequencies", () => {
  const survey = phase("module-7-lesson-8", 5);
  expect(survey).toContain("joint frequency is 40.");
  expect(survey).toContain("joint relative frequency is 40/100");
  expect(survey).toContain("conditional relative frequency among women is 40/50");
});

it("matches the Lesson 12.9 review notes to the worksheet", () => {
  const notes = readFileSync("curriculum/modules/module-12-lesson-9", "utf8").split(
    "## Review Notes",
  )[1];
  expect(notes).not.toContain("multiplication (as composition)");
  expect(notes).toContain("Problem 29 uses a tile pattern");
  expect(notes).toContain("Problem 30 uses a temperature table");
  expect(notes).toContain("Problem 31 uses a gravel border");
});
