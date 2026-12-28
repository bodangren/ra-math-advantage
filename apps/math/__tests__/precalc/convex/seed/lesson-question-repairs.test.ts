import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { seedLesson1_12 } from "@/convex/seed/precalc/seed_lesson_1_12";
import { seedLesson1_13 } from "@/convex/seed/precalc/seed_lesson_1_13";
import { seedLesson2_9 } from "@/convex/seed/precalc/seed_lesson_2_9";
import { seedLesson3_1 } from "@/convex/seed/precalc/seed_lesson_3_1";
import { seedLesson3_4 } from "@/convex/seed/precalc/seed_lesson_3_4";
import { seedLessonStandards } from "@/convex/seed/precalc/seed_lesson_standards";
import { seedStandards } from "@/convex/seed/precalc/seed_standards";
import { createHarness } from "./lesson-seed-harness";

const topics = [
  ["1-12-transformations-of-functions", seedLesson1_12, ["HSF-BF.B.3"], 3],
  ["1-13-function-model-selection", seedLesson1_13, ["HSS-ID.B.6", "HSF-IF.B.6"], 3],
  ["2-9-logarithmic-expressions", seedLesson2_9, ["HSF-BF.B.5"], 3],
  ["3-1-periodic-phenomena", seedLesson3_1, ["HSF-IF.B.4", "HSF-IF.A.2"], 5],
  ["3-4-graphs-transformations", seedLesson3_4, ["HSF-IF.C.7e", "HSF-BF.B.3"], 6],
] as const;

function source(topic: string) {
  const directory = [
    "unit-01-polynomial-rational",
    "unit-02-exponential-logarithmic",
    "unit-03-trigonometric-polar",
  ][Number(topic[0]) - 1];
  const markdown = readFileSync(
    "curriculum/precalc/modules/" + directory + "/lesson-" + topic + "/lesson.md",
    "utf8",
  );
  return markdown
    .split(/^## .+\n\n### Section: text\n\n/gm)
    .slice(1)
    .map((s) => s.trim());
}

it("uses the given function, valid intervals and the correct order of transformations", () => {
  const [explore, , learn, worked, guided, independent, exit] = source("1-12");
  expect(explore).toContain("f(5) =");
  expect(learn).toContain("b \\ne 0");
  expect(worked).toContain("$[-3, 7]$");
  expect(worked).toContain("$[-1, 13]$");
  expect(guided).toContain("domain $[-6, 9]$ and range $[-8, 10]$");
  expect(guided).toContain("4 - 2f(5 - x)");
  expect(guided).toContain("p/2 - 2");
  expect(guided + worked).not.toMatch(/\[\[|n\(5 - x\)|\$\]/);
  expect(independent).toContain("\\frac{1}{2}f(x + 2)");
  expect(exit).toContain("3f(2x + 4) - 2");
  expect(independent).not.toContain("3f(2x + 4) - 2");
});

it("provides equally spaced inputs and a model choice on the exit ticket", () => {
  const [, vocabulary, , worked, guided, independent, exit] = source("1-13");
  for (const phase of [vocabulary, worked]) expect(phase).toContain("\\hat{y}");
  expect(guided).toMatch(/divide each change.*input/i);
  expect(independent).toContain("average rates of change");
  expect(independent).toContain("one assumption");
  expect(independent).toContain("beyond the data");
  expect(exit).toContain("(0, 5), (1, 9), (2, 19), (3, 35), (4, 57)");
  expect(exit).toMatch(/linear, quadratic or cubic/i);
  expect(exit).toMatch(/differences/i);
});

it("restricts logarithms to invertible exponential functions with positive outputs", () => {
  const [explore, , learn] = source("2-9");
  expect(explore).not.toContain("Every operation has exactly one inverse");
  for (const phase of [explore, learn]) {
    expect(phase).toContain("b > 0");
    expect(phase).toContain("b \\ne 1");
    expect(phase).toContain("c > 0");
  }
});

it("supplies the missing cycles, table value and quarter turns", () => {
  const [, , , worked, guided, independent] = source("3-1");
  expect(worked).toContain("(0, 2), (3, 8), (6, 2)");
  expect(worked).toContain("g(1) = 4");
  expect(worked).toContain("g(2) = 6");
  expect(worked + guided).not.toMatch(/midpoint of the rise|graph is shown/i);
  expect(guided).toContain("(0, 1), (1, 4), (3, -2), (4, 1)");
  expect(independent).toContain("(0, 0), (3, 9), (5, 12), (10, 0)");
  for (const phase of [worked, guided, independent]) expect(phase).toMatch(/line segments/i);
  expect(independent).toContain("w(1) = 4");
  expect(independent).toContain("w(4) = 9");
  expect(independent).toContain("w(w(8))");
  expect(independent).toContain("constant speed");
  expect(independent).toContain("0, 2, 4, 6, 8");
});

it("specifies adjacent extrema so their separation determines half the period", () => {
  const [, , , , guided, independent, reflection] = source("3-4");
  expect(independent).toMatch(
    /minimum at \$\(\\pi, -10\)\$ and the next maximum at \$\(4\\pi, 0\)\$/,
  );
  expect(guided).toContain("from a maximum to the next minimum");
  const sineHint = guided
    .split("**Problem 2:**")[1]
    .split("**Problem 3:**")[0]
    .split("**Hint:**")[1];
  expect(sineHint).toContain("(\\pi, 3\\pi/2)");
  expect(sineHint).not.toContain("2\\pi");
  expect(reflection).not.toContain("Four parameters define");
  expect(reflection).toContain("horizontal shift");
});

it.each(topics)(
  "keeps old work and links while loading all seven corrected phases for %s",
  async (slug, seed, codes, edition) => {
    const sections = source(slug.split("-").slice(0, 2).join("-"));
    expect(sections).toHaveLength(7);
    const { db, rows } = createHarness();
    rows.lessons.push({ courseKey: "precalc", _id: "lesson", slug });
    rows.lesson_versions.push({ _id: "v2", lessonId: "lesson", version: 2, status: "published" });
    rows.phase_versions.push({ _id: "old", lessonVersionId: "v2", phaseNumber: 6 });
    rows.phase_sections.push({
      _id: "section",
      phaseVersionId: "old",
      sequenceOrder: 1,
      content: { markdown: "Earlier task" },
    });
    rows.lesson_responses = [{ _id: "response", phaseId: "old", response: "Earlier answer" }];
    rows.lesson_standards = [{ _id: "link", lessonVersionId: "v2", standardId: "earlier" }];
    const original = structuredClone(rows);
    await Reflect.get(seedStandards, "_handler")({ db }, {});
    const load = async () => {
      await Reflect.get(seed, "_handler")({ db }, {});
      await Reflect.get(seedLessonStandards, "_handler")({ db }, {});
    };
    await load();
    for (const [table, before] of Object.entries(original)) {
      expect(rows[table].slice(0, before.length)).toEqual(before);
    }
    const current = rows.lesson_versions.find((v) => v.version === edition);
    expect(current).toMatchObject({ lessonId: "lesson", status: "published" });
    const phases = rows.phase_versions.filter((p) => p.lessonVersionId === current?._id);
    expect(
      phases.map((p) => rows.phase_sections.find((s) => s.phaseVersionId === p._id)?.content),
    ).toEqual(sections.map((markdown) => ({ markdown })));
    expect(rows.lesson_standards).toHaveLength(1 + codes.length);
    for (const [index, code] of codes.entries()) {
      const standard = rows.competency_standards.find((s) => s.code === code);
      expect(rows.lesson_standards).toContainEqual(
        expect.objectContaining({
          lessonVersionId: current?._id,
          standardId: standard?._id,
          isPrimary: index === 0,
        }),
      );
    }
    const snapshot = structuredClone(rows);
    await load();
    expect(rows).toEqual(snapshot);
  },
);
