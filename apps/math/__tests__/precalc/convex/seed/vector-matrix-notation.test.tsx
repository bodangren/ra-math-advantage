import { readFileSync } from "node:fs";
import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { LessonMarkdownRenderer } from "@math-platform/lesson-renderer";
import { seedLesson4_4 } from "@/convex/seed/precalc/seed_lesson_4_4";
import { seedLesson4_8 } from "@/convex/seed/precalc/seed_lesson_4_8";
import { seedLesson4_9 } from "@/convex/seed/precalc/seed_lesson_4_9";
import { seedLesson4_13 } from "@/convex/seed/precalc/seed_lesson_4_13";
import { seedLessonStandards } from "@/convex/seed/precalc/seed_lesson_standards";
import { seedStandards } from "@/convex/seed/precalc/seed_standards";
import { createHarness } from "./lesson-seed-harness";

const topics = [
  ["4-4-parametric-circles-lines", seedLesson4_4, 6, ["HSF-BF.A.1"]],
  ["4-8-vectors", seedLesson4_8, 31, ["HSN-VM.A.1", "HSN-VM.B.4", "HSN-VM.B.5"]],
  [
    "4-9-vector-valued-functions",
    seedLesson4_9,
    18,
    ["HSN-VM.A.3", "HSN-VM.A.2", "HSN-VM.B.4", "HSN-VM.B.5"],
  ],
  ["4-13-matrix-applications", seedLesson4_13, 3, ["HSN-VM.C.11", "HSN-VM.C.10"]],
] as const;

function source(slug: string) {
  return readFileSync(
    "curriculum/precalc/modules/unit-04-parameters-vectors-matrices/lesson-4-" +
      slug.split("-")[1] +
      "/lesson.md",
    "utf8",
  );
}

it.each(topics)("renders both delimiters for every vector in %s", (slug, _seed, count) => {
  const { container } = render(<LessonMarkdownRenderer content={source(slug)} />);
  expect(container.querySelector(".katex-error")).toBeNull();
  const symbols = [...container.querySelectorAll("math mo")].map((node) => node.textContent);
  expect(symbols.filter((s) => s === "⟨")).toHaveLength(count);
  expect(symbols.filter((s) => s === "⟩")).toHaveLength(count);
  if (slug === "4-13-matrix-applications") {
    expect(symbols.filter((s) => s === "∘")).toHaveLength(2);
    expect(container.querySelectorAll("math mtable")).toHaveLength(26);
    for (const matrix of container.querySelectorAll("math mtable"))
      expect(matrix.querySelectorAll("mtr")).toHaveLength(2);
  }
  if (slug === "4-4-parametric-circles-lines") {
    expect(source(slug)).not.toMatch(/r(?:cos|sin)\(/);
    expect(source(slug)).toContain("r\\cos(t)");
    expect(source(slug)).toContain("r\\sin(t)");
  }
});

function tasks(slug: string) {
  const [, , learn, worked, , independent] = source(slug)
    .split(/^## .+\n\n### Section: text\n\n/gm)
    .slice(1);
  return { learn, worked, independent };
}

it("models a bounded trip at constant speed and checks both endpoints", () => {
  const { worked, independent } = tasks("4-4-parametric-circles-lines");
  expect(worked).toContain("$(2, 3)$ to $(-1, 15)$ in 3 seconds");
  expect(worked).toContain("x = 2 - t");
  expect(worked).toContain("y = 3 + 4t");
  expect(worked).toContain("0 \\leq t \\leq 3");
  expect(worked).not.toContain("\\frac{dy}{dx}");
  expect(independent).toContain("$(-4, 5)$ to $(8, -3)$ in 4 seconds");
  expect(independent).toMatch(/constant speed along the segment/);
  expect(independent).toContain("time interval");
  expect([2 - 3, 3 + 4 * 3]).toEqual([-1, 15]);
  const position = (t: number) => [-4 + 3 * t, 5 - 2 * t];
  expect([0, 2, 4].map(position)).toEqual([
    [-4, 5],
    [2, 1],
    [8, -3],
  ]);
});

it("reconstructs signed components and finds the smaller angle and resultant magnitude", () => {
  const { learn, worked, independent } = tasks("4-8-vectors");
  expect(learn).toContain("a = r\\cos\\theta");
  expect(learn).toContain("b = r\\sin\\theta");
  expect(learn).toMatch(/angle between .*undefined/i);
  expect(worked).toContain("4\\cos 300° = 2");
  expect(worked).toContain("4\\sin 300° = -2\\sqrt{3}");
  expect(worked).toContain("4\\cos 60° = 2");
  expect(worked).toContain("4\\sin 60° = 2\\sqrt{3}");
  expect(worked).toContain("360° - 240° = 120°");
  expect(worked).toContain("\\langle 4, 0\\rangle");
  expect(independent).toContain("4\\sqrt{2}");
  expect(independent).toContain("225°");
  expect(independent).toContain("angle between");
  expect(independent).toContain("zero vector");
  expect(worked).toContain("2(2) + (-2\\sqrt{3})(2\\sqrt{3}) = -8");
  expect(worked).toContain("\\cos\\phi = \\frac{-8}{4(4)} = -\\frac{1}{2}");
  expect(independent).toContain("Use the dot product and cosine");
  for (const [r1, theta1, r2, theta2, dot, angle, magnitude] of [
    [4, 300, 4, 60, -8, 120, 4],
    [4 * Math.SQRT2, 225, 4, 0, -16, 135, 4],
  ]) {
    const a = (theta1 * Math.PI) / 180,
      b = (theta2 * Math.PI) / 180;
    const x = r1 * Math.cos(a),
      y = r1 * Math.sin(a),
      u = r2 * Math.cos(b),
      v = r2 * Math.sin(b);
    expect(x * u + y * v).toBeCloseTo(dot, 8);
    expect((Math.acos(dot / (r1 * r2)) * 180) / Math.PI).toBeCloseTo(angle, 8);
    expect(Math.hypot(x + u, y + v)).toBeCloseTo(magnitude, 8);
  }
});

it("distinguishes scalar multiplication from the dot product and tests perpendicularity", () => {
  const { learn, worked, independent } = tasks("4-8-vectors");
  expect(learn).toContain("c \\langle a, b\\rangle = \\langle ca, cb\\rangle");
  expect(learn).toContain("\\mathbf{u}\\cdot\\mathbf{v} = a_1a_2 + b_1b_2");
  expect(learn).toContain("\\mathbf{u}\\cdot\\mathbf{v} = |\\mathbf{u}||\\mathbf{v}|\\cos\\phi");
  expect(learn).toContain(
    "Two nonzero vectors are perpendicular if and only if their dot product is zero",
  );
  expect(worked).toContain("3(4) + (-4)(3) = 0");
  expect(worked).toContain("90°");
  expect(independent).toContain("2\\mathbf{v}");
  expect(independent).toContain("\\mathbf{v}\\cdot\\mathbf{w}");
  expect(independent).toContain("\\langle 3, -1\\rangle");
  expect(independent).toContain("\\langle 1, 3\\rangle");
  expect(independent).toMatch(/perpendicular/);
  expect(3 * 4 + -4 * 3).toBe(0);
  expect([3, -1].map((x) => 2 * x)).toEqual([6, -2]);
  expect(3 * 1 + -1 * 3).toBe(0);
});

it("constructs planar motion from an initial position, velocity and time interval", () => {
  const { worked, independent } = tasks("4-9-vector-valued-functions");
  expect(worked).toContain("\\langle 2 + 3t, -1 + t\\rangle");
  expect(worked).toContain("0 \\leq t \\leq 4");
  expect(worked).toContain("(14, 3)");
  expect(independent).toContain("0 \\leq t \\leq 2\\pi");
  expect(independent).toContain("(-3, 5)");
  expect(independent).toContain("2 meters right and 3 meters down");
  expect(independent).toContain("constant velocity");
  expect(independent).toContain("Write a vector-valued function");
  expect(independent).toContain("first 3 seconds");
  expect([2 + 3 * 4, -1 + 4]).toEqual([14, 3]);
  expect([-3 + 2 * 3, 5 - 3 * 3]).toEqual([3, -4]);
});

it("recovers an input using an inverse and verifies both matrix products", () => {
  const { worked, independent } = tasks("4-13-matrix-applications");
  expect(worked).toContain("T(x,y) = (2x + y, x + y)");
  expect(worked).toContain("1 & -1 \\\\ -1 & 2");
  expect(worked).toContain("A^{-1}A");
  expect(worked).toContain("AA^{-1}");
  expect(independent).toContain("S(x,y) = (3x + y, x + y)");
  expect(independent).toContain("both matrix products");
  expect(independent).toContain("S^{-1}(8,4)");
  function multiply([a, b, c, d]: number[], [e, f, g, h]: number[]) {
    return [a * e + b * g, a * f + b * h, c * e + d * g, c * f + d * h];
  }
  for (const [matrix, inverse] of [
    [
      [2, 1, 1, 1],
      [1, -1, -1, 2],
    ],
    [
      [3, 1, 1, 1],
      [0.5, -0.5, -0.5, 1.5],
    ],
  ]) {
    expect(multiply(matrix, inverse)).toEqual([1, 0, 0, 1]);
    expect(multiply(inverse, matrix)).toEqual([1, 0, 0, 1]);
  }
  expect([(8 - 4) / 2, (-8 + 3 * 4) / 2]).toEqual([2, 2]);
});

it("defines direction in each quadrant, on the axes and at the origin", () => {
  const lesson = source("4-8-vectors");
  expect(lesson).toMatch(/zero vector has no direction/i);
  expect(lesson).toContain("0° \\leq \\theta < 360°");
  expect(lesson).toContain("a > 0$ and $b \\geq 0$, use $\\theta = \\alpha$");
  expect(lesson).toContain("a > 0$ and $b < 0$, use $\\theta = \\alpha + 360°$");
  expect(lesson).toContain("a < 0$, use $\\theta = \\alpha + 180°$");
  expect(lesson).toContain("a = 0$ and $b > 0$, use $\\theta = 90°$");
  expect(lesson).toContain("a = 0$ and $b < 0$, use $\\theta = 270°$");
});

it.each(topics)(
  "keeps v2 work separate and loads matching v3 links for %s",
  async (slug, seed, _count, codes) => {
    const { db, rows } = createHarness();
    rows.lessons.push({ courseKey: "precalc", _id: "lesson", slug });
    rows.lesson_versions.push({ _id: "v2", lessonId: "lesson", version: 2, status: "published" });
    rows.phase_versions.push({ _id: "phase", lessonVersionId: "v2", phaseNumber: 6 });
    rows.phase_sections.push({
      _id: "old",
      phaseVersionId: "phase",
      sequenceOrder: 1,
      content: { markdown: "Earlier problem" },
    });
    rows.lesson_responses = [{ _id: "saved", phaseId: "phase", response: "Earlier work" }];
    rows.lesson_standards = [{ _id: "prior", lessonVersionId: "v2", standardId: "prior-standard" }];
    const before = structuredClone(rows);
    await Reflect.get(seedStandards, "_handler")({ db }, {});
    const load = async () => {
      await Reflect.get(seed, "_handler")({ db }, {});
      await Reflect.get(seedLessonStandards, "_handler")({ db }, {});
    };
    await load();
    const current = rows.lesson_versions.find((row) => row.version === 3);
    expect(current).toMatchObject({ lessonId: "lesson", status: "published" });
    for (const [table, original] of Object.entries(before))
      expect(rows[table].slice(0, original.length)).toEqual(original);
    const sections = source(slug)
      .split(/^## .+\n\n### Section: text\n\n/gm)
      .slice(1)
      .map((section) => ({ markdown: section.trim() }));
    expect(sections).toHaveLength(7);
    const phases = rows.phase_versions.filter((p) => p.lessonVersionId === current?._id);
    expect(
      phases.map(
        (phase) => rows.phase_sections.find((s) => s.phaseVersionId === phase._id)?.content,
      ),
    ).toEqual(sections);
    const links = rows.lesson_standards.filter((s) => s.lessonVersionId === current?._id);
    expect(rows.lesson_standards).toHaveLength(1 + codes.length);
    expect(
      links.map((link) => rows.competency_standards.find((s) => s._id === link.standardId)?.code),
    ).toEqual(codes);
    expect(links.map((link) => link.isPrimary)).toEqual(codes.map((_, index) => index === 0));
    const snapshot = structuredClone(rows);
    await load();
    expect(rows).toEqual(snapshot);
  },
);
