// @vitest-environment node
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import lessons from "../../curriculum/lessons.json";
import units from "../../curriculum/units.json";

const outlines = [
  [8, "functions", 7],
  [9, "linear-systems", 9],
  [10, "exponents-roots", 7],
  [11, "polynomials", 7],
  [12, "quadratic-functions", 9],
] as const;
const sections = new Map<string, string>();

for (const [unit, file, count] of outlines) {
  const text = readFileSync(`curriculum/modules/module-${unit}-${file}.md`, "utf8");
  const published = lessons.filter((lesson) => lesson.unitNumber === unit);
  for (const section of text.split(/^### /m).slice(1)) {
    const [title, ...body] = section.split("\n");
    sections.set(title.split(" ")[0], body.join("\n").split("## Skills Developed")[0]);
  }

  it(`lists the ${count} lessons in Unit ${unit} in published order`, () => {
    expect(text.split("\n")[0]).toBe(`# Unit ${unit}: ${units.find((u) => u.number === unit)?.title}`);
    expect(published).toHaveLength(count);
    expect(text.match(/^### .*$/gm)).toEqual(
      published.map((lesson) => `### ${unit}-${lesson.orderIndex} ${lesson.title}`),
    );
  });
}

it("keeps each task with the lesson that teaches it", () => {
  expect(sections.get("8-6")).toMatch(/piecewise.*floor/i);
  expect(sections.get("8-7")).toMatch(/parent function/i);
  expect(sections.get("9-7")).toMatch(/vertices.*objective function/i);
  expect(sections.get("9-8")).toMatch(/three equations/i);
  expect(sections.get("10-1")).toMatch(/scientific notation/i);
  expect(sections.get("10-5")).toMatch(/simplify.*square root/i);
  expect(sections.get("10-5")).not.toMatch(/solve.*radical equation/i);
  expect(sections.get("10-6")).toMatch(/like radicals/i);
  expect(sections.get("11-1")).toMatch(/combine like terms/i);
  expect(sections.get("11-6")).toMatch(/factor.*trinomial/i);
  expect(sections.get("11-6")).not.toMatch(/solve.*equation|zero product/i);
  expect(sections.get("12-4")).toMatch(/zero product/i);
  expect(sections.get("12-9")).toMatch(/product.*composition/i);
});
