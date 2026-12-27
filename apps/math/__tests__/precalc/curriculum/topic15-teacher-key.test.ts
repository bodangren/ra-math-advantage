import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { teacherKey } from "@/app/teacher/[course]/review/gradebook/[student]/teacherKey";
import { periods } from "../../../curriculum/precalc/implementation/class-period-packages/unit-1.json";

const lesson = readFileSync(
  "curriculum/precalc/modules/unit-01-polynomial-rational/lesson-1-5/lesson.md",
  "utf8",
);
const guide = readFileSync("curriculum/precalc/topics/unit-1-topic-1.5.md", "utf8");
const prompt = (phase: string) =>
  lesson.split("## " + phase + "\n\n### Section: text\n\n")[1].split("\n## ")[0].trim();
const phaseTitle = "Independent Practice";
const row = { topic: "1.5", version: 4, phaseTitle, prompts: [prompt(phaseTitle)] };
const key = teacherKey(row);

it("shows the separate factorization tasks only with the exact Independent prompt and edition", () => {
  expect(key).toContain("Day 16");
  expect(key).toContain("separate written response");
  expect(key).toContain("Your work and explanation");
  expect(key).toContain("no automatic credit");
  expect(teacherKey({ ...row, version: 3 })).toBeNull();
  expect(teacherKey({ ...row, prompts: [prompt(phaseTitle).replace("3i", "2i")] })).toBeNull();
  expect(teacherKey({ ...row, prompts: [...row.prompts, "extra"] })).toBeNull();
  for (const phase of ["Guided Practice", "Reflection"]) {
    const other = teacherKey({ ...row, phaseTitle: phase, prompts: [prompt(phase)] });
    expect(other).toBeTruthy();
    expect(other).not.toContain("Day 16");
  }
});

it("separates conjugate reasoning from the multiplicity count in Problem 2", () => {
  expect(key).toMatch(/\*\*Conjugates\.\*\*.*real coefficients.*-3i.*4\+i/);
  expect(key).toMatch(/\*\*Multiplicity\.\*\*.*3 twice.*2\+2\+2=6/);
  expect(key).toContain("A degree alone");
  expect(key).toContain("Repeat Independent Practice Problem 2");
});

it("recovers both quartics from the conjugate pair and the remaining factors", () => {
  const task = periods.find((period) => period.period === 16)?.dailyPhases?.independentPractice;
  expect(task).toContain("3-2i is a zero");
  expect(task).toContain("x⁴−6x³+14x²−6x+13");
  // (x² − 2ax + a² + b²)(x² + c) has nonreal roots a ± bi.
  const expand = (a: number, b: number, c: number) => {
    const d = a * a + b * b;
    return [1, -2 * a, d + c, -2 * a * c, d * c];
  };
  expect(expand(3, 2, 1)).toEqual([1, -6, 14, -6, 13]);
  expect(key).toContain("x^4-6x^3+14x^2-6x+13");
  expect(key).toContain("(x^2-6x+13)(x^2+1)");
  expect(key).toContain("(x-3+2i)(x-3-2i)(x-i)(x+i)");
  expect(expand(-2, 1, -4)).toEqual([1, 4, 1, -16, -20]);
  expect(key).toContain("x^4+4x^3+x^2-16x-20");
  expect(key).toContain("(x^2+4x+5)(x^2-4)");
  expect(key).toContain("(x+2-i)(x+2+i)(x-2)(x+2)");
});

it("uses the correct boundary for the inequality and only consistent odd-function data", () => {
  const example = guide.split("\n- Example 5")[1].split("\n")[0];
  expect(example).toContain("(x+2)²(x−5)");
  expect(example).toContain("−2 and 5");
  expect(example).toContain("(−∞, 5]");
  const table = guide.split("\n- Worksheet E Problem 1")[1].split("\n")[0];
  expect(table).toMatch(/adapted/i);
  expect(table).toContain("f(2) = −4");
  expect(table).toContain("f(−2) = −f(2) = 4");
  expect(table).not.toMatch(/−1, 2|interpolate/);
});
