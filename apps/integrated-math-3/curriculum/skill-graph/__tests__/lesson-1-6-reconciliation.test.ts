import { describe, expect, it } from "vitest";
import { lesson16Examples } from "../../lesson-1-6-revised";
import {
  gradeLesson11Practice,
  publicLesson11Practice,
} from "../../../lib/activities/lesson-1-1-practice";
import nodesJson from "../module-1/nodes.json";
import blueprintsJson from "../module-1/blueprints.json";

const SOURCE_PDF = "apps/integrated-math-3/curriculum/IM3-reveal-module-1.pdf";
const FORMULA_SKILL = "math.im3.skill.1.6.use-the-quadratic-formula-to-solve-equations";
const DISCRIMINANT_SKILL =
  "math.im3.skill.1.6.use-the-discriminant-to-determine-the-number-and-type-of-sol";

const examples = [
  {
    id: "math.im3.example.1.6.036",
    number: 1,
    page: 43,
    title: "Real Roots, c Is Positive",
    worked: [
      String.raw`\sqrt{960.09}`,
      String.raw`t\approx4.4\quad\text{or}\quad t\approx-2.0`,
      "before launch",
    ],
    field: "discriminant",
    guided: 4096,
    independent: 1024,
  },
  {
    id: "math.im3.example.1.6.037",
    number: 2,
    page: 44,
    title: "Real Roots, c Is Negative",
    worked: [String.raw`\sqrt{84}`, String.raw`x=-2\pm\sqrt{21}`],
    field: "discriminant",
    guided: 48,
    independent: 72,
  },
  {
    id: "math.im3.example.1.6.038",
    number: 3,
    page: 44,
    title: "Complex Roots",
    worked: [
      String.raw`\sqrt{-156}`,
      String.raw`\frac{-4+i\sqrt{39}}5`,
      String.raw`\frac{-4-i\sqrt{39}}5`,
    ],
    field: "discriminant",
    guided: -40,
    independent: -60,
  },
  {
    id: "math.im3.example.1.6.039",
    number: 4,
    page: 46,
    title: "The Discriminant, Real Roots",
    worked: ["100-56=44", "two distinct real roots", "irrational"],
    field: "nonsquare-d",
    guided: 8,
    independent: 12,
  },
  {
    id: "math.im3.example.1.6.040",
    number: 5,
    page: 46,
    title: "The Discriminant, Complex Roots",
    worked: ["100-300=-200", "two distinct nonreal complex roots", "conjugates"],
    field: "discriminant",
    guided: -72,
    independent: -64,
  },
] as const;

function getBlueprint(id: string) {
  const matches = blueprintsJson.blueprints.filter((candidate) => candidate.nodeId === id);
  expect(matches).toHaveLength(1);
  return matches[0]!;
}

describe("IM3 Lesson 1-6 source and classroom practice", () => {
  it.each(examples)(
    "preserves Example $number on page $page and teaches its Worked result",
    (source) => {
      const nodes = nodesJson.nodes.filter((node) => node.id === source.id);
      expect(nodes).toHaveLength(1);
      expect(nodes[0]).toMatchObject({
        kind: "worked_example",
        reviewStatus: "draft",
        metadata: {
          exampleNumber: source.number,
          pdfPage: source.page,
          authoredTitle: source.title,
        },
      });
      expect(nodes[0]!.sourceRefs).toContain(`${SOURCE_PDF}#page=${source.page}`);

      const classroom = lesson16Examples.filter((example) => example.number === source.number);
      expect(classroom).toHaveLength(1);
      for (const step of source.worked) expect(classroom[0]!.worked).toContain(step);
    },
  );

  it("maps all five source examples to the two draft graph skills", () => {
    const formula = getBlueprint(FORMULA_SKILL);
    const discriminant = getBlueprint(DISCRIMINANT_SKILL);

    expect(formula.sourceNodeIds).toEqual([
      "math.im3.example.1.6.036",
      "math.im3.example.1.6.037",
      "math.im3.example.1.6.038",
    ]);
    expect(discriminant.sourceNodeIds).toEqual([
      "math.im3.example.1.6.039",
      "math.im3.example.1.6.040",
    ]);
    expect(formula.sourceNodeIds).not.toContain(DISCRIMINANT_SKILL);
    expect(discriminant.sourceNodeIds).not.toContain(FORMULA_SKILL);
    expect(formula.reviewStatus).toBe("draft");
    expect(discriminant.reviewStatus).toBe("draft");
  });

  it.each(examples)(
    "grades fresh Guided and Independent work for classroom Example $number",
    (source) => {
      const classroom = lesson16Examples.find((example) => example.number === source.number)!;
      // Example 4 puts the equations in the response labels.
      const [guided, independent] = [classroom.guided, classroom.independent].map((practice) => [
        practice.prompt,
        practice.fields.find(({ id }) => id === source.field)?.label,
      ]);
      expect(guided).not.toEqual(independent);
      for (const mode of ["guided", "independent"] as const) {
        const practice = classroom[mode];
        const fields = publicLesson11Practice(practice).fields ?? [];
        expect(fields).toContainEqual(expect.objectContaining({ id: source.field }));
        for (const field of fields) expect(field).not.toHaveProperty("answer");
        const correctAnswer = source[mode];
        for (const [response, score] of [
          [correctAnswer, 1],
          [correctAnswer + 1, 0],
        ] as const) {
          const grades = gradeLesson11Practice(
            practice,
            { [source.field]: String(response) },
            true,
          );
          expect(grades.find((part) => part.partId === source.field)).toMatchObject({
            score,
            maxScore: 1,
          });
        }
      }
    },
  );
});
