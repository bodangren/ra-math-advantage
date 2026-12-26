// @vitest-environment node
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import lessons from "../../curriculum/lessons.json";

const outline = readFileSync("curriculum/modules/module-7-probability.md", "utf8");
const published = lessons.filter((lesson) => lesson.unitNumber === 7);

it("lists all eight probability lessons in published order", () => {
  expect(published).toHaveLength(8);
  expect(outline.match(/^### .*$/gm)).toEqual(
    published.map((lesson) => `### 7-${lesson.orderIndex} ${lesson.title}`),
  );
});

it("keeps the addition rule in Lesson 7.6 and marks expected value as optional", () => {
  const sections = outline.split(/^### 7-\d+ .*$/m);
  expect(sections[1]).toMatch(/counting principle/i);
  expect(sections[2]).toMatch(/complement/i);
  expect(sections[3]).toMatch(/length.*area/i);
  expect(sections[6]).toMatch(/subtract.*overlap/i);
  expect(sections[6]).toMatch(/optional.*expected value/i);
  expect(outline.match(/expected value/gi)).toHaveLength(1);
});
