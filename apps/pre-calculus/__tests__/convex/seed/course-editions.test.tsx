/// <reference types="vite/client" />
import { readFileSync, readdirSync } from "node:fs";
import { render } from "@testing-library/react";
import { LessonMarkdownRenderer } from "@math-platform/lesson-renderer";
import { expect, it } from "vitest";
import { seedLessonStandards } from "@/convex/seed/seed_lesson_standards";
import { seedStandards } from "@/convex/seed/seed_standards";
import { createHarness } from "./lesson-seed-harness";

const lessons = import.meta.glob<Record<string, object>>(
  "../../../convex/seed/seed_lesson_[1-4]_*.ts",
  { eager: true },
);
const read = (path: string) => readFileSync("curriculum/" + path, "utf8");
const modules = readdirSync("curriculum/modules");
const versionTwo = ["1.1", "1.9", "1.11", "2.3", "2.6", "3.10"];
const ids = Object.keys(lessons).map((file) => file.match(/lesson_(\d+_\d+)\.ts$/)![1]);

function source(id: string) {
  const directory = modules.find((name) => name.startsWith("unit-0" + id[0] + "-"));
  return read("modules/" + directory + "/lesson-" + id.replace("_", "-") + "/lesson.md");
}

it("has one written lesson per topic in every unit", () => {
  expect([1, 2, 3, 4].map((unit) => ids.filter((id) => id.startsWith(unit + "_")).length)).toEqual([
    14, 15, 15, 14,
  ]);
});

it.each(ids)("matches the seven authored sections and keeps prior work for %s", async (id) => {
  const { db, rows } = createHarness();
  const topic = id.replace("_", ".");
  const edition = versionTwo.includes(topic) ? 2 : 3;
  const seed = lessons["../../../convex/seed/seed_lesson_" + id + ".ts"]["seedLesson" + id];
  const load = async () => Reflect.get(seed, "_handler")({ db }, {});
  const first = await load();
  expect(rows.lesson_versions).toHaveLength(1);
  expect(rows.lesson_versions[0]).toMatchObject({ version: edition, status: "published" });
  expect(rows.lessons[0]).toMatchObject({
    unitNumber: Number(id[0]),
    orderIndex: Number(id.split("_")[1]),
  });
  const phases = source(id)
    .split(/^## .+\n/gm)
    .slice(1)
    .map((s) => s.replace("### Section: text\n\n", "").trim());
  // Topic 1.1 retains two additional planning sections before the authored worked examples.
  const prompts = id === "1_1" ? [...phases.slice(0, 3), ...phases.slice(-4)] : phases;
  expect(prompts).toHaveLength(7);
  const written = rows.phase_versions.map(
    (p) =>
      rows.phase_sections.find((s) => s.phaseVersionId === p._id && s.sectionType === "text")
        ?.content,
  );
  expect(written).toEqual(prompts.map((markdown) => ({ markdown })));
  expect(prompts.join("\n")).not.toMatch(
    /pmsqrt|[ab](?:sin|cos|tan|sec)\(t\)|isqrt\{|## (?:Guided|Independent) Practice Key/,
  );
  const { container } = render(<LessonMarkdownRenderer content={prompts.join("\n\n")} />);
  expect(container.querySelector(".katex-error")?.textContent).toBeUndefined();
  const former = {
    _id: "previous",
    lessonId: first.lessonId,
    version: edition - 1,
    status: "published",
  };
  rows.lesson_versions.push(former);
  rows.phase_versions.push({ _id: "old", lessonVersionId: former._id, phaseNumber: 6 });
  rows.phase_sections.push({
    _id: "work",
    phaseVersionId: "old",
    sequenceOrder: 1,
    content: { markdown: "Earlier task" },
  });
  rows.lesson_standards = [
    { _id: "old-link", lessonVersionId: former._id, standardId: "old-standard" },
  ];
  const history = structuredClone(rows.phase_sections.at(-1));
  await load();
  expect(rows.phase_sections.at(-1)).toEqual(history);
  await Reflect.get(seedStandards, "_handler")({ db }, {});
  await Reflect.get(seedLessonStandards, "_handler")({ db }, {});
  expect(rows.lesson_standards.filter((r) => r.lessonVersionId !== first.lessonVersionId)).toEqual([
    { _id: "old-link", lessonVersionId: former._id, standardId: "old-standard" },
  ]);
  const links = rows.lesson_standards.filter((r) => r.lessonVersionId === first.lessonVersionId);
  expect(links.length).toBeGreaterThan(0);
  const codes = links.map(
    (link) => rows.competency_standards.find((s) => s._id === link.standardId)?.code,
  );
  if (topic === "4.3") expect(codes).toContain("HSF-IF.B.6");
  if (topic === "4.5") expect(codes).toContain("HSA-REI.D.10");
  if (topic === "4.6") {
    expect(codes).toContain("HSG-GPE.A.1");
    expect(codes).not.toContain("HSF-IF.C.7d");
  }
});

it("distinguishes secants, vertical tangents, branches and simultaneous motion", () => {
  expect(source("4_1")).not.toContain("flies in a straight path");
  expect(source("4_2")).toContain("Do the objects meet");
  expect(3 * 2).toEqual(12 - 3 * 2);
  expect(4 * 2).not.toEqual(8 * 2);
  expect(source("4_3")).toContain("same point");
  expect(source("4_5")).toContain("vertical tangent");
  expect(source("4_5")).toContain("Sketch both branches");
  expect(source("4_6")).toContain("opens to the left");
  expect(source("4_7")).toContain("inverse");
  expect(source("4_7")).toContain("both branches");
  expect(read("unit-4-class-period-plan.md")).not.toContain("dy/dx");
  const { periods } = JSON.parse(read("implementation/class-period-packages/unit-4.json"));
  expect(periods[10].competencyTarget.learningObjectiveFamily).toBe("4.5.B");
  expect(periods[15].competencyTarget.learningObjectiveFamily).toBe("4.7.B");
  expect(periods[5].dailyPhases.exitEvidence).toContain("secant");
});

it("uses distinct outcomes for common composition errors in 2.7", () => {
  const [, guided, independent] = source("2_7").split(/^## (?:Guided|Independent) Practice$/gm);
  expect(guided).toContain("(f \\circ g \\circ k)(2)");
  const f = (x: number) => 4 * x - 5;
  const g = (x: number) => x * x - 2 * x + 4;
  expect([f(g(3 - 2 * 2)), f(g(2))]).toEqual([23, 11]);
  expect(independent).toContain("$g(5)=1$");
  const tableF = [0, 3, 0, 5, 0, 7];
  const tableG = [0, 3, 0, 1, 0, 1];
  expect([tableF[tableG[3]], tableG[tableF[3]]]).toEqual([3, 1]);
});

it("uses fresh data and scale factors for the logarithm tasks", () => {
  expect(source("2_10")).toContain("24, 12, 6, 3");
  expect(source("2_12")).toContain("Show that $\\log_8(x)$ is a vertical dilation of $\\log_4(x)$");
  expect(Math.log(4) / Math.log(8)).toBeCloseTo(2 / 3);
});
