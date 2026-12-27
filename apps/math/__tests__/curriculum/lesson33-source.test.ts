import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { lesson33Examples } from "../../curriculum/im3/lesson-3-3-revised";

const lesson = readFileSync("curriculum/im3/modules/module-3-lesson-3", "utf8");
const [body, notes] = lesson.split("## Review Notes");
const problems = body.split(/^\*\*\d+\.\*\* /m);

it("keeps the two example groups and all 25 worksheet problems usable without the original images", () => {
  expect(body.match(/^## Example \d+/gm)).toEqual(
    lesson33Examples.map((item) => "## Example " + item.number),
  );
  expect(body.match(/^\*\*\d+\.\*\* /gm)).toEqual(
    Array.from({ length: 25 }, (_, i) => "**" + (i + 1) + ".** "),
  );
  expect(lesson).not.toContain("media/image");
  expect(lesson).not.toContain("Substitution Proof");
});

it("keeps the radical in Problem 4 separate from Pedro's Pythagorean identity", () => {
  expect(problems[4]).toContain("(2x² + y²)² = (2x² − y²)² + (2xy√2)²");
  expect(problems[4]).toContain("8x²y²");
  expect(problems[4]).toContain("4x⁴ + 4x²y² + y⁴");
  expect(body).toContain("(x² − y²)² + (2xy)² = (x² + y²)²");
  expect(body).toContain("converse of the Pythagorean Theorem");
  expect(problems[22]).toContain("3, 4, 5");
  expect(problems[23]).toContain("x > y > 0");
  expect(problems[24]).toContain("0 < b < a");
});

it("retains both diagrams and reserves the two Independent proofs for the app", () => {
  expect(problems[6]).toContain("x³ + y³ = (x + y)(x² − xy + y²)");
  expect(problems[9]).toContain("| 3x |");
  expect(problems[9]).toContain("9x² + 6xy + y²");
  expect(problems[10]).toContain("2x + y");
  expect(problems[10]).toContain("2x − y");
  expect(problems[10]).toContain("4x² − y²");
  expect(problems[10]).toContain("shaded");
  expect(problems[10]).not.toContain("Julio is correct");
  expect(notes).toMatch(/Problems 6 and 10.*Independent/);
});

it("gives the five original inputs and distinguishes numerical agreement from proof", () => {
  const rows = problems[16].match(/^\| \d \|.*$/gm) ?? [];
  expect(rows.map((row) => Number(row.split("|")[1]))).toEqual([0, 1, 2, 3, 4]);
  const results = [0, 1, 2, 3, 4].map((x) => (x - 2) ** 2 * (x ** 3 + 9 * x ** 2 + 27 * x + 27));
  expect(notes).toContain(results.join(", "));
  expect(notes).toContain("(x − 2)²(x + 3)³");
  expect(problems[13]).toContain("(x² − 2x − 3)(x − 1)");
  expect(problems[15]).toContain("a² − 2ab + b²");
});

it("shows the actual distribution error and checks the sign of the fourth product", () => {
  expect(problems[25]).toContain("a³ − a²b + ab² − a²b − ab² + b³");
  expect(problems[25]).toContain("a³ − 2a²b + b³");
  expect(notes).toContain("b · a² = +a²b");
});
