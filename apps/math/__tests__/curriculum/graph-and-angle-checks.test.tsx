import { readFileSync } from "node:fs";
import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { LessonMarkdownRenderer } from "@/components/lesson/MarkdownRenderer";
import { lesson76Examples } from "@/curriculum/im3/lesson-7-6-revised";
import { lesson97Examples } from "@/curriculum/im3/lesson-9-7-revised";

const rational = lesson76Examples[5];
const angles = lesson97Examples[2];
const notes = (name: string) => readFileSync("curriculum/im3/modules/module-" + name, "utf8");

it.each([rational, angles])("renders $title with three separate written checks", (example) => {
  const check = example.teacherCheck!;
  expect(check).toBeDefined();
  for (const mode of ["worked", "guided", "independent"] as const) {
    const { container } = render(<LessonMarkdownRenderer content={check[mode]} />);
    expect(container.querySelector("math")).not.toBeNull();
    expect(container.querySelector(".katex-error")).toBeNull();
    if (mode !== "worked") {
      expect(check[mode]).toMatch(/teacher/i);
      expect(check[mode]).toMatch(/activity score/i);
    }
  }
  expect(check.independent).not.toMatch(/\b(answer key|solution key)\b/i);
});

it("uses both curves and the common domain for equality and inequality", () => {
  const check = rational.teacherCheck!;
  expect(check.worked).toContain("(3,2)");
  expect(check.worked).toContain("(-\\infty,1)\\cup[3,\\infty)");
  const { container } = render(<LessonMarkdownRenderer content={check.worked} />);
  const image = container.querySelector("img")!;
  expect(image.alt).toMatch(/two branches/i);
  const svg = readFileSync("public" + image.getAttribute("src"), "utf8");
  expect(svg).toContain("<desc");
  expect(svg).toContain("(3, 2)");
  expect(check.guided).toContain("6/(x+1)");
  expect(check.independent).toContain("f(x)=-x-2");
  expect(check.independent).toContain("g(x)=-3/x");
  expect(check.independent).not.toContain("[-3,0)");
  const key = notes("7-lesson-6");
  expect(key).toContain("(−1,1]");
  expect(key).toContain("[−3,0) ∪ [1,∞)");
  for (const x of [-4, -3, -2, 0, 0.5, 1, 2]) {
    expect(x !== 0 && -x - 2 <= -3 / x).toBe((x >= -3 && x < 0) || x >= 1);
  }
});

it("checks all rotations and both endpoints without changing the principal angle task", () => {
  const check = angles.teacherCheck!;
  expect(check.worked).toContain("210");
  expect(check.worked).toContain("330");
  expect(check.guided).toContain("\\cos");
  expect(check.independent).toContain("-\\pi\\le");
  expect(check.independent).toContain("3\\pi");
  expect(check.independent).not.toContain("7\\pi/4");
  expect(angles.independent.fields).toHaveLength(1);
  expect(angles.independent.prompt).toContain("principal angle");
  const key = notes("9-lesson-7");
  expect(key).toContain("5π/6 and 7π/6");
  expect(key).toContain("−3π/4, −π/4, 5π/4 and 7π/4");
  expect(key).toContain("−π, 0, π and 2π");
  const candidates = Array.from({ length: 16 }, (_, i) => i - 4);
  expect(candidates.filter(k => Math.abs(Math.sin(k * Math.PI / 4) + Math.SQRT1_2) < 1e-10))
    .toEqual([-3, -1, 5, 7]);
});
