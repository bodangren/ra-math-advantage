// @vitest-environment node
import { expect, it } from "vitest";
import lessons from "../../curriculum/lessons.json";
import paper from "../../curriculum/independent-paper.json";

// The school objective, the lesson example and the independent task must agree.
// A correct numerical checkpoint cannot establish a proof or a construction.
const evidence = [
  [
    "IM2-M03-A5",
    "module-3-lesson-2",
    2,
    "60° and 120°",
    "15 cm by 25 cm",
    "15/6 = 25/10 = 2.5",
    "corresponding angles",
  ],
  [
    "IM2-M03-A11",
    "module-3-lesson-5",
    3,
    "DE/BC = 1/2",
    "midpoint of PQ",
    "PT/PR = PS/PQ = 1/2",
    "parallel lines",
  ],
  [
    "IM2-M03-A9",
    "module-3-lesson-6",
    2,
    "AD/PU = AB/PQ",
    "two acute triangles",
    "Triangles ABH and DET are similar by angle-angle similarity.",
    "right angles",
  ],
  [
    "IM2-M03-G15",
    "module-3-lesson-6",
    3,
    "BD/DC = 10/14 = 5/7",
    "BC = 21 cm",
    "BD = 9 cm and DC = 12 cm",
    "corresponding side order",
  ],
  [
    "IM2-M04-A4",
    "module-4-lesson-3",
    1,
    "OA = √(2² + 1² + 5²) = √30",
    "Sketch the box",
    "AB = √(5² + 12²) = 13",
    "space diagonal",
  ],
  ["IM2-M04-A8", "module-4-lesson-6", 4, "h = b sin C", "included angle of 120°", "48√3", "height"],
  [
    "IM2-M05-A3",
    "module-5-lesson-1",
    2,
    "factor s/r",
    "any two circles",
    "factor 13/9",
    "translation",
  ],
  [
    "IM2-M05-A7",
    "module-5-lesson-4",
    2,
    "3x + 10 + x + 30 = 180",
    "inscribed quadrilateral",
    "112°",
    "opposite",
  ],
  [
    "IM2-M05-A9",
    "module-5-lesson-7",
    1,
    "perpendicular bisectors",
    "incircle and circumcircle",
    "radius 8.5",
    "tangency",
  ],
  ["IM2-M09-A3", "module-9-lesson-1", 2, "x > −4", "13 − 2x ≥ 3x − 7", "x ≤ 4", "closed point"],
  ["IM2-M10-A7", "module-10-lesson-3", 1, "(3x − 6)⁰", "(2t + 8)⁰", "t ≠ −4", "nonzero base"],
  [
    "IM2-M11-A10",
    "module-11-lesson-6",
    4,
    "2x(x + 5) + (x + 5)",
    "6x² + x − 2",
    "(3x + 2)(2x − 1)",
    "middle term",
  ],
] as const;

it.each(evidence)(
  "%s has worked reasoning, guided practice and a separate paper check",
  (_, slug, number, reasoning, prompt, solution, criterion) => {
    const lesson = lessons.find((row) => row.slug === slug)!;
    const phase = lesson.phases.find((row) => row.title.startsWith("Example " + number + " "))!;
    expect(phase.phaseType).toBe("worked_example");
    const [worked, guided] = phase.markdown.split("**Try one step.**");
    expect(worked).toContain(reasoning);
    expect(guided).toMatch(/\?\s+\*\*Check your work\.\*\* .+/);
    expect(paper[slug].prompt).toContain(prompt);
    expect(paper[slug].solution).toContain(solution);
    expect(paper[slug].criteria).toContain(criterion);
    expect(paper[slug].prompt).not.toContain(solution);
  },
);

it("distinguishes the two circle centers and the radius of each construction", () => {
  const { solution } = paper["module-5-lesson-7"];
  const a = 8,
    b = 15,
    c = Math.hypot(a, b);
  expect(solution).toContain(`(${a / 2}, ${b / 2})`);
  expect(solution).toContain(`radius ${c / 2}`);
  const r = (a + b - c) / 2;
  expect(solution).toContain(`(${r}, ${r})`);
  expect(solution).toContain(`radius ${r}`);
});

it("uses the worksheet theorem numbers for the two different angle bisector results", () => {
  const vocabulary = lessons
    .find((l) => l.slug === "module-3-lesson-6")!
    .phases.find((p) => p.phaseType === "vocabulary")!.markdown;
  expect(vocabulary).toMatch(/8\.12.*corresponding angle bisectors/i);
  expect(vocabulary).toMatch(/8\.13.*medians/);
  expect(vocabulary).toMatch(/8\.14.*opposite side/);
});
it("shows the plotted space diagonal from the origin to A", () => {
  const phase = lessons
    .find((l) => l.slug === "module-4-lesson-3")!
    .phases.find((p) => p.phaseType === "worked_example")!;
  expect(phase.markdown).toContain("](/curriculum/module-4-lesson-3/space-diagonal.svg)");
});
