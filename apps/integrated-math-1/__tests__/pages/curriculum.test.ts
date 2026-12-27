import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import CurriculumPage from "@/app/curriculum/page";

it("lists all 93 lessons in module order with the titles from the 14 lesson seeds", () => {
  const lessons = Array.from({ length: 14 }, (_, index) => {
    const seed = readFileSync(
      resolve(__dirname, `../../convex/seed/seed_module_${index + 1}_lessons.ts`),
      "utf8",
    );
    const rows = seed.matchAll(/slug: "module-(\d+)-lesson-(\d+)",\s+title: "([^"]+)"/g);
    return Array.from(rows, ([, unit, lesson, title]) => `${unit}-${lesson} ${title}`);
  }).flat();
  expect(lessons).toHaveLength(93);
  const outline = readFileSync(resolve(__dirname, "../../IM1.md"), "utf8");
  const rows = outline.matchAll(/^\| (\d+-\d+) \| (.+) \|$/gm);
  expect(Array.from(rows, ([, id, title]) => `${id} ${title}`)).toEqual(lessons);

  render(CurriculumPage());
  const titles = screen.getAllByText(/^\d+-\d+ /).map((row) => row.textContent);
  expect(titles).toEqual(lessons);
  const links = screen.getAllByRole("link");
  expect(links.map((link) => link.textContent)).toEqual(lessons);
  for (const link of links) {
    const [unit, number] = link.textContent!.split(" ")[0].split("-");
    expect(link).toHaveAttribute("href", `/curriculum/module-${unit}-lesson-${number}`);
    expect(link).toHaveClass("underline");
    expect(document.getElementById("module-" + unit)).toContainElement(link);
  }
  expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(14);
  expect(screen.getByText(/14 modules, 93 lessons/)).toBeVisible();
  expect(screen.getByText(/You need an account to open published lessons/)).toBeVisible();
  expect(screen.queryByText(/normal distributions/i)).toBeNull();
});

it("binds one paper problem and four different numeric tasks to each lesson in order", () => {
  const supplement = JSON.parse(
    readFileSync(resolve(__dirname, "../../curriculum/lesson-practice.json"), "utf8"),
  );
  const prompts = new Set<string>();
  const slugs = [];
  for (let unit = 1; unit <= 14; unit++) {
    const seed = readFileSync(
      resolve(__dirname, `../../convex/seed/seed_module_${unit}_lessons.ts`),
      "utf8",
    );
    for (const [, slug, title] of seed.matchAll(
      /slug: "(module-\d+-lesson-\d+)",\s+title: "([^"]+)"/g,
    )) {
      slugs.push(slug);
      const s = supplement[slug];
      expect(s.title, slug).toBe(title);
      const tasks = [s.checkpoint, s.review.step, s.review.retry, s.review.specific];
      expect(s.review.specific, slug).toBeDefined();
      expect(s.review.specific.wrong, slug).not.toBe(s.checkpoint.answer);
      expect(new Set(tasks.map((t) => t.answer)).size, slug).toBe(4);
      for (const t of tasks) {
        expect(t.explanation.trim().length, slug).toBeGreaterThan(12);
        expect(Number.isFinite(t.answer), slug).toBe(true);
      }
      for (const text of [
        s.review.step.hint,
        s.review.specific.hint,
        s.review.specific.teacher,
        s.review.retry.hint,
        s.review.teacher,
        s.paper.solution,
        s.paper.criteria,
      ])
        expect(text.trim().length, slug).toBeGreaterThan(12);
      for (const { prompt } of [...tasks, s.paper]) {
        expect(prompt.trim().length, slug).toBeGreaterThan(12);
        expect(prompts.has(prompt), slug + " " + prompt).toBe(false);
        prompts.add(prompt);
      }
    }
  }
  expect(slugs).toHaveLength(93);
  expect(Object.keys(supplement)).toEqual(slugs);
  expect(prompts.size).toBe(465);
});
it("checks the arithmetic for each possible error and its separate question", () => {
  const lessons = JSON.parse(
    readFileSync(resolve(__dirname, "../../curriculum/lesson-practice.json"), "utf8"),
  );
  // Each pair gives the result of a possible mistake and the key to the new question.
  const pairs: Record<string, [number, number]> = {
    "module-1-lesson-1": [5 * (13 - 4), 4 * 6 + 7],
    "module-1-lesson-2": [(7 + 3) * -4, 6 + 2 * -8],
    "module-1-lesson-3": [14 - 14, -(19 - 0)],
    "module-1-lesson-4": [-7, 8 * -6],
    "module-1-lesson-5": [Math.abs(-8) - 5, Math.abs(-6 + 8)],
    "module-1-lesson-6": [18 / 75, 0.36 * 100],
    "module-2-lesson-1": [7, 3 * 5],
    "module-2-lesson-2": [42 / 6, 72 / -9],
    "module-2-lesson-3": [(39 - 4) / 5 + 3, 24 / 3],
    "module-2-lesson-4": [(8 - 16) / (7 - 3), 11 + 9],
    "module-2-lesson-5": [(9 + 5) / 2, (8 - 20) / 3],
    "module-2-lesson-6": [6 + (40 - 16), 7 * (36 / 12)],
    "module-2-lesson-7": [54 - 2 * 18, 26 / 2],
    "module-3-lesson-1": [[8, 5, 8, 6].length, new Set([12, 12, 9, 14, 9, 11, 8]).size],
    "module-3-lesson-2": [(-4) ** 2 - 3 * 4, 11 - 2 * -6],
    "module-3-lesson-3": [10 + (10 - 4), 7 * (9 - 5)],
    "module-3-lesson-4": [4 * 0 - 28, (0 + 45) / 5],
    "module-3-lesson-5": [Math.max(1, 7, 2), [3, 16, 5].indexOf(Math.max(3, 16, 5)) * 6 + 2],
    "module-3-lesson-6": [4 * (8 / (4 - 2)), 42 / 7],
    "module-4-lesson-1": [18 / 2, 40 / 8],
    "module-4-lesson-2": [(4 - -2) / (1 - 13), -15 / 5],
    "module-4-lesson-3": [12 / 4, 0 - 7],
    "module-4-lesson-4": [2 * (1 + 4), 9 - 6],
    "module-4-lesson-5": [31 + 10 * (27 - 31), 14 - 1],
    "module-4-lesson-6": [3 + 7, 6 + 9],
    "module-4-lesson-7": [3 * Math.abs(-4 + 4) - 5, -9],
    "module-5-lesson-1": [5 + -3 * 4, 6 - -14],
    "module-5-lesson-2": [4 - 2 * 3, 4 * 0 - (4 * 0 + 5)],
    "module-5-lesson-3": [(5 * (21 - 9)) / (6 - 2), 11 + 4 * (8 - 3)],
    "module-5-lesson-4": [
      4 - 1,
      [65 - 80, 69 - 65, 72 - 69, 78 - 72].filter((change) => change < 0).length,
    ],
    "module-5-lesson-5": [4 * 5 + 7 - 24, 0 - 8],
    "module-5-lesson-6": [3 * 14 - 7, (38 - 6) / 2],
    "module-6-lesson-1": [-35 / -5 - 1, Math.max(...[-5, -4, -3].filter((n) => n <= -4))],
    "module-6-lesson-2": [(13 + 2 - 3) / (4 - 2), 7 * 3],
    "module-6-lesson-3": [Math.floor((6 - 1) / 2) - -4 + 1, Math.floor((-11 - 1) / 3) + 1],
    "module-6-lesson-4": [(6 + 4) / 2 - (6 - 4) / 2 - 1, -4 + 10],
    "module-6-lesson-5": [24 / 3, 35 - 4 * 5],
    "module-7-lesson-1": [8 - (8 + 1) / (2 + 1), ([-6, 12] as const)[0]],
    "module-7-lesson-2": [3 * ((48 + 4 * 2) / (2 + 4 * 3)) - 2, (8 + 17) / 5],
    "module-7-lesson-3": [11 + 13, (-51 - 12) / (7 + 2)],
    "module-7-lesson-4": [(14 * 5 - 24 * 2) / (3 * 5 - 2 * 2), (8 * 3) / 3],
    "module-7-lesson-5": [Math.floor(9.5 - 2 * 2) - (2 - 1) + 1, Math.floor(14 / 2) + 1],
    "module-8-lesson-1": [9 + (9 - 27), 64 * (16 / 64) ** 2],
    "module-8-lesson-2": [3 ** (4 + 2) + 5, 2 ** (9 - 4)],
    "module-8-lesson-3": [10 / (40 / 10), 54 / Math.sqrt(486 / 54)],
    "module-8-lesson-4": [5 + 5, 250 * (1 + 20 / 100) ** 2],
    "module-8-lesson-5": [3 * 2 ** 5, 5 * (-3) ** 3],
    "module-8-lesson-6": [54 / 3 ** 2, 32 / 2 ** (6 - 4)],
    "module-9-lesson-1": [(14 + 5) / 2, [6, 19, 2, 15, 10].sort((a, b) => a - b)[2]!],
    "module-9-lesson-2": [
      new Set([5, 7, 8, 8, 9, 10, 11, 12].filter((x) => x >= 8 && x < 12)).size,
      [3, 4, 4, 6, 6, 8].filter((x) => x >= 4 && x < 6).length,
    ],
    "module-9-lesson-3": [48 - 40 - (42 - 40), 35 / 7],
    "module-9-lesson-4": [
      ((1 - 6) ** 2 + 2 * (5 - 6) ** 2 + 2 * (7 - 6) ** 2 + (11 - 6) ** 2) / 6,
      Math.sqrt(36),
    ],
    "module-9-lesson-5": [21 - 8, 13 - 3 - 4],
    "module-9-lesson-6": [6 * 3 + 5, 12 * 2 + 7 - (5 * 2 + 7)],
    "module-9-lesson-7": [(18 * 100) / 80, (6 * 100) / 15],
    "module-10-lesson-1": [
      (7 * 6) / 2,
      ["AB", "AC", "BC", "CD", "AD", "BD"].filter((pair) => pair.includes("A")).length,
    ],
    "module-10-lesson-2": [(4 * 3) / 2, 6 - 1],
    "module-10-lesson-3": [39 - 8 - 4, (55 - 7) / 4],
    "module-10-lesson-4": [Math.abs(6 - -2) + Math.abs(-3 - 3), Math.hypot(5, 12)],
    "module-10-lesson-5": [(12 - -8) / 4, -11 + 4],
    "module-10-lesson-6": [11 + (2 * (-4 - 11)) / 5, 3 + (18 - 3) / 3],
    "module-10-lesson-7": [(-3 + 5) / 2, -6 * 2 - 2],
    "module-11-lesson-1": [34 / 2, 29 + 29],
    "module-11-lesson-2": [(90 - 6 - 12) / (4 + 2), 2 * 90],
    "module-11-lesson-3": [2 * (5 - -3 + 9 - 4), 7 * 3],
    "module-11-lesson-4": [-7, -6],
    "module-11-lesson-5": [9 * 4 * 5, 75 / 3],
    "module-11-lesson-6": [12 + 20 + 15, 2 * (6 * 3 + 6 * 7 + 3 * 7)],
    "module-11-lesson-7": [1 / 10, 1 / 200],
    "module-11-lesson-8": [8946 / 1000, Math.min(2, 4)],
    "module-12-lesson-1": [4 ** 2 + 4 + 1, (28 - 4) / 3],
    "module-12-lesson-2": [12, 7 * 2],
    "module-12-lesson-3": [6, 17 - 8],
    "module-12-lesson-4": [4 * 3, (5 * 4) / 2],
    "module-12-lesson-5": [19 + 6, 32 - 9],
    "module-12-lesson-6": [(180 - 5 - 10) / (3 + 2), 4 * 17 + 9],
    "module-12-lesson-7": [73, 2 * 90],
    "module-12-lesson-8": [5 - 4 / 2, -1 / (2 / 5)],
    "module-12-lesson-9": [(180 - 95 - 11) / 4, 117 - 9],
    "module-12-lesson-10": [12.5 - 0, Math.sqrt(15 ** 2 - 12 ** 2)],
    "module-13-lesson-1": [-7, 2 * 3 - 10],
    "module-13-lesson-2": [3 - -4, -8 + 11],
    "module-13-lesson-3": [-(-2 - 1), -4 + 11],
    "module-13-lesson-4": [2 * -1 - (2 * 4 - -4), 2 * 7 - (2 * 2 - 1)],
    "module-13-lesson-5": [180 / 60, 360 / 90],
    "module-13-lesson-6": [((12 - 2) * 180) / 12, 360 / 9],
    "module-14-lesson-1": [180 - 124, 31 + 72],
    "module-14-lesson-2": [25 - 1, 36 / 4],
    "module-14-lesson-3": [(21 + 3) / 2, 37 - 7],
    "module-14-lesson-4": [(30 - 2) / 4, 26 + 8],
    "module-14-lesson-5": [27 / 2 - 5, (35 - 8) / 3],
    "module-14-lesson-6": [180 - 54, 142 / 2],
    "module-14-lesson-7": [6 ** 2 + 8 ** 2, Math.sqrt(225)],
  };
  expect(Object.keys(pairs)).toEqual(Object.keys(lessons));
  expect(lessons["module-4-lesson-2"].review.specific.alsoWrong).toBe(
    Math.abs((1 - 13) / (4 - -2)),
  );
  for (const [slug, [wrong, answer]] of Object.entries(pairs)) {
    const { specific } = lessons[slug].review;
    expect(specific.wrong, slug).toBeCloseTo(wrong, 9);
    expect(specific.answer, slug).toBeCloseTo(answer, 9);
  }
});
