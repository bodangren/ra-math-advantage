// @vitest-environment node
import { expect, it } from "vitest";
import lessons from "../../curriculum/lessons.json";
import questions from "../../curriculum/questions.json";
import review from "../../curriculum/checkpoint-review.json";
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

it("checks products, nested powers and powers of products separately in Lesson 10.1", () => {
  const task = paper["module-10-lesson-1"];
  expect(task.prompt).toContain("(a³)⁴");
  expect(task.prompt).toContain("(2ab)³");
  expect(task.solution).toContain("12a³b⁴");
  expect(task.solution).toContain("(a³)⁴ = a¹²");
  expect(task.solution).toContain("8a³b³");
  expect(task.criteria).toContain("each rule separately");
});

it("checks both quotient rules and preserves the excluded value in Lesson 10.2", () => {
  const task = paper["module-10-lesson-2"];
  expect(task.prompt).toContain("(2m/(3n))³");
  expect(task.solution).toContain("3m⁵");
  expect(task.solution).toContain("8m³/(27n³)");
  expect(task.solution).toContain("m = 0 is allowed");
  expect(task.criteria).toContain("both parts of the fraction");
});

it("checks the inverse multiplication step before retrying division", () => {
  const item = review["module-10-lesson-2"];
  expect(item.skillId).toBe("math.us-hs.skill.multiply-powers-with-the-same-base");
  expect(item.source).toBe("Integrated Math 2, Lesson 10.1");
  expect(item.step.prompt).toContain("t³ · t⁴");
  expect(item.step.answer).toBe(3 + 4);
  expect(item.retry.prompt).toContain("b¹² ÷ b⁴");
  expect(item.retry.answer).toBe(12 - 4);
});

it("distinguishes the solid cone section from its boundary", () => {
  const phase = lessons.find((l) => l.slug === "module-6-lesson-5")?.phases.find((p) =>
    p.title.includes("Identify Cross Section Shapes"),
  );
  expect(phase?.markdown).toContain("disk");
  expect(phase?.markdown).toContain("boundary is a circle");
  expect(phase?.markdown).toContain("base radius 15 cm and height 12 cm");
  expect(phase?.markdown).toContain("4 cm from the vertex");
  expect(phase?.markdown).toContain(`radius is ${(15 * 4) / 12} cm`);
  expect(paper["module-6-lesson-5"].solution).toContain("radius is 3 cm");
});

it("teaches substitution with fractions and requires a separate elimination solution", () => {
  const phase = lessons.find((l) => l.slug === "module-9-lesson-5")?.phases.find((p) =>
    p.title.includes("Substitution with Fractional Coefficients"),
  );
  expect(phase?.markdown).toContain("4x + 2(4x − 8) = 16");
  expect(phase?.markdown).toContain("x = 8/3");
  expect(phase?.markdown).toContain("y = 8/3");
  const task = paper["module-9-lesson-5"];
  expect(task.prompt).toContain("by substitution");
  expect(task.prompt).toContain("by elimination");
  expect(task.solution).toContain("13x = 26");
  expect(task.criteria).toContain("both methods");
});

it("uses the worksheet counts to test independence against the marginal probability in 7.7", () => {
  const lesson = lessons.find((l) => l.slug === "module-7-lesson-7")!;
  expect(lesson.phases).toHaveLength(6);
  const task = lesson.phases[5].markdown;
  expect(task).toMatch(/60 students.*12.*library only.*6.*both.*36.*home only/);
  expect(task).toContain("Draw a Venn diagram");
  expect(task).toContain("two-way table");
  const library = 12 + 6;
  const home = 36 + 6;
  expect(task).toContain(`${60 - library - 36} study at neither`);
  expect(task).toContain(`P(H | L) = 6/${library}`);
  expect(task).toContain(`P(L | H) = 6/${home}`);
  expect(task).toContain(`P(H) = ${home}/60`);
  expect(task).toContain("dependent");
});

it("distinguishes a product from a composition and models a sum and difference in 12.9", () => {
  const lesson = lessons.find((l) => l.slug === "module-12-lesson-9")!;
  expect(lesson.phases).toHaveLength(7);
  const task = lesson.phases[6].markdown;
  expect(task).not.toContain("(ℓ ∘ w)(x)");
  expect(task).toContain("A(x) = (20 − 2x)(12 − 2x)");
  expect(task).toContain("0 < x < 6");
  const x = 1.5;
  expect(task).toContain(`A(${x}) = ${(20 - 2 * x) * (12 - 2 * x)} square inches`);
  expect(task).toContain("C(n) = 30 + 4n");
  expect(task).toContain("P(n) = 6n − 30");
  expect(task).toContain("whole numbers from 0 to 40");
  expect(task).toContain("f(g(x)) = √(2x − 8)");
  expect(task).toContain("x ≥ 4");
});

it("keeps the worked rhombus distinct from the independent retry", () => {
  const slug = "module-2-lesson-5";
  const example = lessons.find((l) => l.slug === slug)!.phases[7].markdown;
  expect(example).toContain("diagonals 16 cm and 30 cm");
  const side = Math.hypot(16 / 2, 30 / 2);
  expect(example).toContain(`=${side}$ cm`);
  expect(side).not.toBe(review[slug].retry.answer);
});

it("uses a different cylinder radius in the worked example and checkpoint", () => {
  const slug = "module-6-lesson-5";
  const example = lessons.find((l) => l.slug === slug)!.phases[6].markdown;
  expect(example).toContain("4 cm by 9 cm");
  expect(example).toContain("radius 4 cm and height 9 cm");
  expect(questions[slug].answer).not.toBe(4);
});

it("requires a new zero of a line after the worked intercepts", () => {
  const slug = "module-8-lesson-2";
  const example = lessons.find((l) => l.slug === slug)!.phases[7].markdown;
  const slope = (6 - 12) / (2 - 0);
  const zero = -12 / slope;
  expect(example).toContain("(0, 12) and passes through (2, 6)");
  expect(example).toContain(`y = ${slope}x + 12`);
  expect(example).toContain(`(${zero}, 0) and (0, 12)`);
  expect(questions[slug].answer).not.toBe(zero);
  expect(review[slug].retry.answer).not.toBe(zero);
});
