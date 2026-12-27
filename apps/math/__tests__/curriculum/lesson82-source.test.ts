import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { lesson82Examples } from "@/curriculum/im3/lesson-8-2-revised";

const notes = readFileSync("curriculum/im3/modules/module-8-lesson-2", "utf8");
const exercise = (n: number) => notes.split("\n" + n + ". ")[1].split("\n\n")[0];

describe("Lesson 8.2 probability models", () => {
  it("compares each recorded frequency with the stated model", () => {
    expect(lesson82Examples[0].worked).toContain("8.5 percentage points");
    for (const [hits, total, model] of [
      [38, 100, 25],
      [73, 125, 50],
      [27, 150, 100 / 6],
    ]) {
      const observed = (100 * hits) / total;
      const gap = Math.round(10 * (observed - model)) / 10;
      expect(notes).toContain(hits + "/" + total + " = " + observed + "%");
      expect(notes).toContain(gap + " percentage points");
    }
    expect(exercise(13)).toContain("20/250 = 8%");
    expect(exercise(16)).toContain("52/500 = 10.4%");
    expect(exercise(16)).toContain("78/500 = 15.6%");
  });

  it("uses the correct trial and sampling rule", () => {
    expect(exercise(12)).toMatch(/one trial.*whole period/i);
    expect(exercise(15)).toMatch(/without replacement/i);
    expect(exercise(15)).toContain("3.963%");
    expect(exercise(23)).toMatch(/120°\s*\/\s*360°\s*=\s*1\/3/);
  });

  it("distinguishes exact frequencies from long-run predictions", () => {
    expect(exercise(20)).toMatch(/never.*7\.5 heads/i);
    expect(exercise(21)).toMatch(/every trial/i);
    expect(exercise(24)).toMatch(/sometimes.*equally likely/i);
  });
});
