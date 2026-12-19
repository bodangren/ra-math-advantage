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
    expect(document.getElementById("module-" + unit)).toContainElement(link);
  }
  expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(14);
  expect(screen.getByText(/14 modules, 93 lessons/)).toBeVisible();
  expect(screen.queryByText(/normal distributions/i)).toBeNull();
});
