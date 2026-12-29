/// <reference types="vite/client" />
import { readFileSync, readdirSync } from "node:fs";
import { render } from "@testing-library/react";
import { LessonMarkdownRenderer } from "@math-platform/lesson-renderer";
import { expect, it } from "vitest";
import { teacherKey } from "@/app/teacher/[course]/review/gradebook/[student]/teacherKey";
import { seedLessonStandards } from "@/convex/seed/precalc/seed_lesson_standards";
import { seedStandards } from "@/convex/seed/precalc/seed_standards";
import { createHarness } from "./lesson-seed-harness";

const lessons = import.meta.glob<Record<string, object>>(
  "../../../../convex/seed/precalc/seed_lesson_[1-4]_*.ts",
  { eager: true },
);
const read = (path: string) => readFileSync("curriculum/precalc/" + path, "utf8");
const modules = readdirSync("curriculum/precalc/modules");
// Supporting links identify a component only. They never stand for mastery of a standard.
const reviewed: Record<string, string[]> = {
  "1.1": ["HSF-IF.B.4"],
  "1.2": ["HSF-IF.B.6", "HSF-IF.B.4"],
  "1.3": ["HSF-IF.B.6"],
  "1.4": ["HSF-IF.C.7c"],
  "1.5": ["HSA-APR.B.3", "HSN-CN.C.9"],
  "1.6": ["HSF-IF.C.7c"],
  "1.7": ["HSF-IF.C.7d", "HSA-APR.D.6"],
  "1.8": ["HSF-IF.C.7d", "HSA-SSE.A.2"],
  "1.9": ["HSF-IF.C.7d"],
  "1.11": ["HSA-APR.D.6", "HSF-IF.C.7d", "HSA-APR.C.5"],
  "1.13": ["HSS-ID.B.6", "HSF-IF.B.6"],
  "1.14": ["HSS-ID.B.6", "HSF-BF.A.1"],
  "2.3": ["HSF-IF.C.7e", "HSF-LE.A.1"],
  "2.4": ["HSA-SSE.B.3c", "HSF-BF.B.3"],
  "2.5": ["HSF-LE.A.2", "HSF-LE.B.5"],
  "2.8": ["HSF-BF.B.4"],
  "2.9": ["HSF-BF.B.5"],
  "2.11": ["HSF-BF.B.3", "HSF-IF.C.7e"],
  "2.12": ["HSF-BF.B.5", "HSF-BF.B.3"],
  "2.13": ["HSF-BF.B.5", "HSF-BF.B.4", "HSF-LE.A.4"],
  "2.14": ["HSF-BF.A.1"],
  "2.15": ["HSF-LE.A.2", "HSF-LE.A.1"],
  "3.1": ["HSF-IF.B.4", "HSF-IF.A.2"],
  "3.2": ["HSF-TF.A.2", "HSF-TF.A.1"],
  "3.3": ["HSF-TF.A.3", "HSF-TF.C.8"],
  "3.5": ["HSF-IF.C.7e", "HSF-BF.B.3"],
  "3.8": ["HSF-BF.B.3", "HSF-TF.A.2"],
  "3.10": ["HSF-TF.B.7", "HSF-TF.A.3", "HSF-TF.A.4", "HSA-SSE.A.2"],
  "3.11": ["HSF-BF.B.3"],
  "3.12": ["HSA-SSE.A.2", "HSF-TF.C.8", "HSF-TF.C.9"],
  "3.13": ["HSN-CN.B.4"],
  "3.14": ["HSF-IF.B.5", "HSF-IF.A.2"],
  "3.15": ["HSF-IF.B.6", "HSF-IF.B.4"],
  "4.7": ["HSA-REI.D.10", "HSF-BF.B.4", "HSG-GPE.A.1"],
};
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

it("distinguishes the least tangent period from other periods in Topic 3.8", () => {
  const lesson = source("3_8");
  expect(lesson).toContain("from at least one side");
  expect(lesson).toContain("least positive period");
  expect(lesson).toContain("A full turn of $2\\pi$ also preserves the slope");
  expect(lesson).not.toMatch(/not (?:a full rotation|\$2\\pi\$)/);
});

it.each(ids)("matches the seven authored sections and keeps prior work for %s", async (id) => {
  const { db, rows } = createHarness();
  const topic = id.replace("_", ".");
  const sixth = ["3.4", "3.12"];
  const fifth = ["1.14", "2.13", "3.1", "3.10", "3.14"];
  const fourth = [
    "1.1",
    "1.2",
    "1.3",
    "1.5",
    "1.6",
    "1.11",
    "2.1",
    "2.2",
    "2.7",
    "2.8",
    "2.15",
    "3.2",
    "3.6",
    "3.9",
    "3.11",
    "3.13",
    "3.15",
  ];
  const edition =
    topic === "3.8"
      ? 7
      : sixth.includes(topic)
        ? 6
        : fifth.includes(topic)
          ? 5
          : fourth.includes(topic)
            ? 4
            : topic === "2.6"
              ? 2
              : 3;
  expect(read("topics/unit-" + topic[0] + "-topic-" + topic + ".md")).toContain(
    "[Version " + edition + "]",
  );
  const seed =
    lessons["../../../../convex/seed/precalc/seed_lesson_" + id + ".ts"]["seedLesson" + id];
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
  expect(new Set(codes).size).toBe(codes.length);
  expect(links.filter((link) => link.isPrimary)).toHaveLength(1);
  if (reviewed[topic]) {
    expect(codes).toEqual(reviewed[topic]);
    expect(links.map((link) => link.isPrimary)).toEqual(codes.map((_, i) => i === 0));
  }
  if (topic === "3.5") {
    const graphing = rows.competency_standards.find((s) => s.code === "HSF-IF.C.7e");
    expect(graphing?.description).toMatch(/period.*midline.*amplitude/i);
  }
  if (topic === "4.3") expect(codes).toContain("HSF-IF.B.6");
  if (topic === "4.5") expect(codes).toContain("HSA-REI.D.10");
  if (topic === "4.6") {
    expect(codes).toContain("HSG-GPE.A.1");
    expect(codes).not.toContain("HSF-IF.C.7d");
  }
});

it("corrects the primary standard of a stored lesson link once", async () => {
  const { db, rows } = createHarness();
  rows.lessons.push({ _id: "lesson", courseKey: "precalc", slug: "2-12-logarithmic-equations" });
  rows.lesson_versions.push({ _id: "version", lessonId: "lesson", version: 3 });
  await Reflect.get(seedStandards, "_handler")({ db }, {});
  const id = (code: string) => rows.competency_standards.find((s) => s.code === code)!._id;
  rows.lesson_standards = [
    ["shift", "HSF-BF.B.3", true],
    ["inverse", "HSF-BF.B.5", false],
  ].map(([_id, code, isPrimary]) => ({
    _id: String(_id),
    lessonVersionId: "version",
    standardId: id(String(code)),
    isPrimary,
  }));
  for (let i = 0; i < 2; i++) {
    await Reflect.get(seedLessonStandards, "_handler")({ db }, {});
    expect(rows.lesson_standards.map((link) => [link._id, link.isPrimary])).toEqual([
      ["shift", false],
      ["inverse", true],
    ]);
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

it("requires two graph readings in Topic 1.6 and limits the key to the new prompt", () => {
  const task = source("1_6")
    .split("## Independent Practice\n\n### Section: text")[1]
    .split("## Reflection")[0]
    .trim();
  expect(task).toContain("Match the four graph descriptions");
  const { container } = render(<LessonMarkdownRenderer content={task} />);
  const images = [...container.querySelectorAll("img")];
  expect(images.map((img) => img.getAttribute("src"))).toEqual([
    "/polynomial-p.svg",
    "/polynomial-q.svg",
  ]);
  for (const img of images) {
    expect(img.alt).toMatch(/left.*right/i);
    const svg = readFileSync("public" + img.getAttribute("src"), "utf8");
    expect(svg).toContain('aria-labelledby="title description"');
    expect(svg).toContain('<desc id="description">');
  }
  expect(task).toContain("both limits");
  const row = { topic: "1.6", version: 4, phaseTitle: "Independent Practice", prompts: [task] };
  const key = teacherKey(row);
  expect(key).toContain(String.raw`\lim_{x\to-\infty}P(x)=-\infty`);
  expect(key).toContain(String.raw`\lim_{x\to+\infty}P(x)=+\infty`);
  expect(key).toContain(String.raw`\lim_{x\to-\infty}Q(x)=-\infty`);
  expect(key).toContain(String.raw`\lim_{x\to+\infty}Q(x)=-\infty`);
  expect(key).toContain("IM1 Lesson 3.5");
  expect(teacherKey({ ...row, version: 3 })).toBeNull();
  expect(teacherKey({ ...row, prompts: [task.split("**Problem 4")[0].trim()] })).toBeNull();
});

it.each([
  ["1_2", "Compare the rates near", "14.79-15.19", "0.9,1.1"],
  ["1_3", "two changes between consecutive rates", "4.5,18", "integer indices"],
  ["1_11", "(2x-3)^4", "16x^4-96x^3+216x^2-216x+81", "Pascal"],
  ["1_14", "Verify all three heights", "H(t)=-t^2+6t+2", "coefficient equations"],
  ["2_1", "whole-number", "40+6n", "stamps"],
  ["2_13", "2^{x-1}+3", "1+\\log_2(x-3)", "inverse"],
  ["2_15", "Draw a semi-log plot", "rising line", "log"],
  ["3_4", "4\\pi/3", "(-1/2", "unit circle"],
  ["3_8", "Describe the transformations", "horizontal stretch", "horizontal compression"],
  ["3_10", "(\\sin(\\theta) + 1) < 0", "3\\pi/2,5\\pi/3", "cos"],
  ["3_12", "\\sin(5x)", "\\sin(7x)", "unequal angles"],
  ["3_14", "Sketch the complete polar graph", "(x-2)^2+y^2=4", "polar circle"],
])(
  "gives the student an independent task and a matching private key for %s",
  (id, task, solution, example) => {
    const [worked, , independent] = source(id)
      .split(/^## .+\n\n### Section: text\n\n/gm)
      .slice(-4)
      .map((part) => part.trim());
    const topic = id.replace("_", ".");
    const version =
      topic === "3.8"
        ? 7
        : ["3.4", "3.12"].includes(topic)
          ? 6
          : ["1.14", "2.13", "3.10", "3.14"].includes(topic)
            ? 5
            : 4;
    const row = { topic, version, prompts: [independent], phaseTitle: "Independent Practice" };
    expect(worked.toLowerCase()).toContain(example.toLowerCase());
    expect(independent).toContain(task);
    expect(independent).not.toContain(solution);
    if (id === "3_10" || id === "3_12") expect(independent).not.toMatch(/\*\*Hint/);
    expect(teacherKey(row)).toContain(solution);
    expect(teacherKey({ ...row, version: version - 1 })).toBeNull();
  },
);
