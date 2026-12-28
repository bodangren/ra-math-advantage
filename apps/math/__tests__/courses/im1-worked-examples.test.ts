import { expect, it } from "vitest";
import { lessons } from "@/convex/seed/im1/catalog";

function section(unit: number, lesson: number, phase: number) {
  return lessons
    .find((l) => l.unitNumber === unit && l.orderIndex === lesson)!
    .phases[phase - 1].sections.join("\n");
}

it("uses the 3-to-10 example only in 10.3 and avoids repeated standalone formulas", () => {
  const examples = [];
  for (const { slug, phases } of lessons) {
    const counts = new Map<string, number>();
    for (const { title, sections } of phases) {
      const text = sections.join("\n");
      if (/\b10 - 3\b/.test(text)) examples.push([slug, title]);
      for (const [formula] of text.matchAll(/^\$[^$\n]+\$$/gm)) {
        counts.set(formula, (counts.get(formula) ?? 0) + 1);
        expect(counts.get(formula), slug + " " + formula).toBeLessThan(4);
      }
    }
  }
  expect(examples).toEqual([["module-10-lesson-3", "Worked Example 1"]]);
  expect(section(10, 3, 4)).toContain("AB = 10 - 3 = 7");
});

it("uses the actual segment lengths and coordinates in 10.3 and 10.4", () => {
  const addition = section(10, 3, 5);
  expect(addition).toContain("11 + 4c = 83");
  expect(addition).toContain("YZ = 4(18) = 72");
  expect(section(10, 4, 3)).toContain("d = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}");
  const points = { J: -3, K: 1, L: 5, N: 6, P: 8 };
  for (const [a, b] of [
    ["J", "L"],
    ["J", "K"],
    ["K", "P"],
    ["N", "P"],
    ["J", "P"],
    ["L", "N"],
  ] as const) {
    const line = section(10, 4, 4)
      .split("\n")
      .find((s) => s.startsWith("$" + a + b + " = "));
    expect(line).toContain(" = " + Math.abs(points[b] - points[a]) + "$");
  }
  expect(section(10, 4, 5)).not.toContain("AB = |B - A|");
  expect(section(10, 4, 6)).toContain("AN = \\sqrt{(5 - 2)^2 + (10 - 6)^2} = 5");
});

it("partitions from the starting endpoint and averages both coordinates in 10.5–10.7", () => {
  expect(section(10, 5, 3)).toContain("a + \\frac{m}{m+n}(b - a)");
  expect(section(10, 5, 5)).toContain("36 + \\frac{3}{4}(353 - 36) = 273.75");
  expect(section(10, 6, 3)).toContain("x_1 + \\frac{m}{n}(x_2 - x_1)");
  expect(section(10, 6, 3)).toContain("y_1 + \\frac{m}{n}(y_2 - y_1)");
  expect(section(10, 7, 3)).toContain("\\frac{a + b}{2}");
  expect(section(10, 7, 3)).toContain("\\frac{x_1 + x_2}{2}, \\frac{y_1 + y_2}{2}");
  expect(section(10, 7, 6)).toContain("(4.2, 10.4)");
  expect(section(10, 7, 8)).toContain("FG = 8 + 8 = 16");
});

it("groups each extra system in 7.3 by an operation that eliminates a variable", () => {
  const add = section(7, 3, 4);
  const subtract = section(7, 3, 6);
  const systems = (text: string) => text.split("\n").filter((line) => line.includes("\\text{and}"));
  expect(systems(add)).toHaveLength(2);
  expect(systems(subtract)).toHaveLength(5);
  for (const [text, sign] of [
    [add, 1],
    [subtract, -1],
  ] as const) {
    for (const line of systems(text)) {
      const [x, y, u, v] = Array.from(
        line.replaceAll(" ", "").matchAll(/([+-]?\d*)[xyrtfg](?=[+=-])/g),
        ([, n]) => (n === "-" ? -1 : n === "+" ? 1 : Number(n || 1)),
      );
      expect([x + sign * u, y + sign * v], line).toContain(0);
    }
  }
});

it("uses opposite coefficients before adding in all three 7.4 examples", () => {
  const text = section(7, 4, 4);
  for (const line of [
    "6x + 15y = 33",
    "-20x - 15y = -5",
    "-14x = 28",
    "12x + 21y = -240",
    "-12x - 20y = 232",
    "y = -8",
    "-6x - 8y = -58",
    "6x + 5y = 43",
    "-3y = -15",
  ]) {
    expect(text).toContain(line);
  }
});

it("states the conditions for line and plane intersections in 10.2", () => {
  const text = section(10, 2, 3);
  expect(text).toContain("If two distinct lines intersect, they share exactly one point.");
  expect(text).toContain("If two distinct planes intersect, they share exactly one line.");
  expect(text).toContain("Parallel lines and skew lines have no common points.");
  expect(text).toContain("A line parallel to a plane has no point in that plane.");
});
