import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { lessons } from "@/convex/seed/im1/catalog";
import directions from "@/curriculum/im1/lesson-instructions.json";
import practice from "@/curriculum/im1/lesson-practice.json";
import units from "@/curriculum/im1/units.json";
import { lessonChecks } from "@/lib/courses/im1/lesson-checks-10-14";

const text = (unit: number, lesson: number) =>
  lessons
    .find((l) => l.unitNumber === unit && l.orderIndex === lesson)!
    .phases.flatMap((phase) => phase.sections)
    .join("\n");

it("has no math in bare square brackets", () => {
  const bare = (source: string) =>
    source
      .replace(/\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]/g, "")
      .replace(/(?<![\\$])\$(?!\$)[^$]*\$/g, "")
      .match(/\[[^\]\n]*\](?!\()/g) ?? [];
  expect(bare("If [ a = b ], then $[2, 3]$ and [text](/link).")).toEqual(["[ a = b ]"]);
  const found = [
    ...lessons.flatMap((l) =>
      l.phases.flatMap((p) => p.sections.flatMap(bare).map((m) => l.slug + " " + m)),
    ),
    ...Object.entries(directions).flatMap(([slug, phases]) =>
      Object.values(phases)
        .flatMap(bare)
        .map((m) => slug + " " + m),
    ),
  ];
  expect(found).toEqual([]);
});

it("finds every figure in a worked example", () => {
  const paths = Array.from(
    JSON.stringify(practice).matchAll(/\]\((\/curriculum\/[^)]+)\)/g),
    ([, path]) => path.replace("/curriculum/module-", "/curriculum/im1/module-"),
  );
  expect(paths).toHaveLength(2);
  for (const path of paths) expect(existsSync("public" + path), path).toBe(true);
});

it("uses only methods that an earlier IM1 lesson teaches", () => {
  expect(text(14, 2)).not.toMatch(/\b(SSS|SAS|ASA|AAS)\b/);
  expect(text(14, 2).match(/Definition of congruent polygons \|/g)).toHaveLength(3);
  expect(text(14, 6)).not.toContain("trigonometric");
  // The title stays the same because the teacher report uses it as a label.
  const checks = lessonChecks["module-10-lesson-3"].map((check) => ({ ...check, title: "" }));
  expect(JSON.stringify(checks)).not.toMatch(/\b(factor|root)/i);
});

it("states each corrected rule and value", () => {
  expect(text(1, 1)).toContain('"Five times the difference of eleven and four"');
  expect(text(3, 6)).toContain("\\text{Positive for } 0 < x < 4");
  expect(text(4, 4)).toContain("This is not true for $f(x) = mx + b$ when $b \\neq 0$.");
  expect(text(4, 6)).toContain("When the rule rounds up, the lower step includes the boundary.");
  // 2.50(140) + 0.75(120) = 440 and 140 + 120 = 260
  expect(text(7, 1)).toContain("2.50x + 0.75y = 440");
  expect(text(8, 2)).toContain("factor of 2 and a vertical shift up 2 units");
  expect(text(9, 6)).toContain("multiplies the mean, median and mode by $k$");
  expect(text(12, 7)).toContain("find the supplement of a known angle");
  expect(text(14, 2)).toContain("m\\angle A = m\\angle F");
  expect(text(14, 4)).toContain("\\angle CBA \\cong \\angle KMB");
  expect(text(14, 7)).toContain("the hypotenuse is $\\overline{ST}$");
});

it("gives the data that a worked example needs", () => {
  for (const phrase of [
    "shown in a diagram",
    "Each graph shows",
    "For each graphed function",
    "Given diagrams",
    "From the diagram, note",
    "Read the diagram",
    "value from graph",
  ])
    for (const lesson of lessons)
      expect(lesson.phases.flatMap((p) => p.sections).join("\n"), lesson.slug).not.toContain(
        phrase,
      );
});

it("puts each step of a solution on its own line", () => {
  // Markdown joins consecutive lines, so two inline equations would run together.
  for (const lesson of lessons)
    expect(lesson.phases.flatMap((p) => p.sections).join("\n"), lesson.slug).not.toMatch(
      /^ *\$[^$\n]+\$ *\n *\$[^$\n]+\$ *$/m,
    );
});

it("gives the numbers and figures for examples that use graphs, nets and measurements", () => {
  expect(text(3, 1)).toContain("rises from $(0, 0)$ to $(20, 9000)$");
  expect(text(3, 3)).toContain("Graph 2 is continuous");
  expect(text(6, 1)).toContain("$x > 3$");
  // 8 + 6 + 4 + 2 = 20
  expect(text(9, 2)).toContain("20 students named a favorite sport");
  expect(text(11, 5)).toContain(`= ${2 * 8 * 1.5 + 2 * 4 * 1.5}$ square feet`);
  expect(text(11, 5)).toContain(`= ${8 * 4 * 1.25}$ cubic feet`);
  expect(text(11, 5)).toContain(`\\approx ${Math.round(78 * Math.PI)}$ square inches`);
  expect(text(11, 5)).toContain(`= ${2 * 20 * 12 + 2 * 10 * 12 + 20 * 10}$ square inches`);
  expect(text(11, 5)).toContain(`\\approx ${Math.round(1600 * Math.PI)}$ square meters`);
  expect(text(11, 5)).toContain(`\\approx ${Math.round(12000 * Math.PI)}$ cubic meters`);
  expect(text(11, 6)).toContain(`= ${2 * 24 + 12 * (6 + 8 + 10)}$ square centimeters`);
  expect(text(11, 7)).toContain("Five bags hold 489, 490, 490, 491 and 490 grams");
  expect(text(11, 8)).toContain("from 4.25 cm to 4.35 cm");
  expect(text(12, 5)).toContain("$C$ is the midpoint of $\\overline{BD}$");
  expect(text(13, 4)).toContain("Then translate it 3 units down");
  expect(text(13, 5)).toContain("two octagons meet at every vertex");
  expect(text(14, 5)).toContain("LL does not apply");
  expect(text(14, 6)).toContain("let angle 1 be at vertex $A$");
});

it("names each IM1 module", () => {
  expect(units.map((unit) => unit.number)).toEqual([...new Set(lessons.map((l) => l.unitNumber))]);
  expect(units[1].title).toBe("Equations in One Variable");
});
