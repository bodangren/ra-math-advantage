import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, it } from "vitest";
import { lesson35Examples } from "../../curriculum/im3/lesson-3-5-revised";

const read = (file: string) => readFileSync(resolve(__dirname, "../../curriculum/im3", file), "utf8");
const lesson = read("modules/module-3-lesson-5");
const plan = read("module-3-class-period-plan.md");
const examples = lesson.split(/^## Example \d+ — /m);

it("counts zero with multiplicity and separates nonreal roots from purely imaginary roots", () => {
  expect(lesson).toContain("same multiplicity");
  expect(lesson).toContain("odd multiplicity");
  expect(lesson).toContain("even multiplicity");
  expect(examples[1]).toContain("2 ± 6i");
  expect(examples[1]).toContain("(x − 2)² + 36 = x² − 4x + 40");
  expect(examples[1]).toContain("crosses the x-axis at 0");
  const answer = (id: string) => lesson35Examples[0].guided.fields.find((f) => f.id === id)?.answer;
  expect(examples[1]).toContain(
    `${answer("guided-zero-multiplicity")} real roots and 2 nonreal roots`,
  );
  expect(examples[1]).toContain("3 distinct roots");
  expect(lesson).not.toMatch(/1 real root, 4|3 imaginary|Imaginary Zero/);
});

it("checks both sign lists and all feasible count triples before factoring Problem 17", () => {
  const coefficients = [3, -4, -17, 6];
  const changes = [coefficients, coefficients.map((v, i) => (i % 2 ? v : -v))].map((values) => {
    const signs = values.map((v) => (v > 0 ? "+" : "−"));
    const count = signs.slice(1).filter((s, i) => s !== signs[i]).length;
    expect(examples[2]).toContain(signs.join(", ") + " gives " + count + " sign change");
    return count;
  });
  const possible = [];
  for (let p = changes[0]; p >= 0; p -= 2)
    for (let n = changes[1]; n >= 0; n -= 2) possible.push(`(${p}, ${n}, ${3 - p - n})`);
  expect(examples[2].match(/\(\d, \d, \d\)/g)).toEqual(possible);
  expect(examples[2]).toContain("(3x − 1)(x − 3)(x + 2)");
});

it("gives the original graph data in page order and checks the scales", () => {
  expect(examples[3]).toContain("1 ± √2");
  for (const [index, roots] of [
    [-3, 2],
    [-2, 1, 3],
    [-1, 1, 2, 4],
  ].entries()) {
    const problem = examples[4]
      .split("**Problem " + (41 + index) + ".**")[1]
      ?.split("**Problem")[0]
      .replaceAll("−", "-");
    expect(problem).toContain(roots.join(", "));
    expect(problem).toContain("(0, " + roots.reduce((v, r) => v * -r, 1) + ")");
  }
  expect(examples[4]).toContain("(x + 3)(x − 2)");
  expect(examples[4]).toContain("(x + 1)(x − 1)(x − 2)(x − 4)");
  expect(lesson).not.toContain("![](");
  expect(lesson).toContain("r⁴ + 1 = 0");
  expect(lesson).toContain("flat minimum");
});

it("keeps six distinct fish crossings in seconds and uses a stated condition to select a profit model", () => {
  expect(examples[5]).toContain("−180, −120, −60, 60, 120, 180");
  expect(examples[5]).toContain("t = x/60");
  expect(examples[5]).toContain("(t² − 1)(t² − 4)(t² − 9)");
  expect(examples[5]).toContain("degree at least 6");
  expect(examples[5]).toContain("2014");
  expect(examples[5]).toContain("−x² + 9x − 14");
  expect(examples[5]).toContain("2 < x < 7");
});

it("retains all five example groups and reserves repeated worksheet questions for the app", () => {
  expect(examples).toHaveLength(6);
  expect(plan.match(/^\| \d+ \| /gm)).toHaveLength(16);
  expect(plan).toMatch(/12 \| .*3-5, Examples 1-2/);
  expect(plan).toMatch(/13 \| .*3-5, Examples 3-5/);
  expect(plan).toContain("16, 22, 30 and 42");
  expect(
    lesson
      .match(/^\*\*(?:Problem |FISH \(Problem |BUSINESS \(Problem )?(\d+)\b/gm)
      ?.map((x) => Number(x.match(/\d+/)?.[0])),
  ).toEqual(Array.from({ length: 66 }, (_, i) => i + 1));
});
