import { describe, expect, it } from "vitest";
import { getGenerator } from "../registry";
import {
  generateIM1VerbalToNumericalOutput,
  gradeIM1VerbalToNumerical,
  projectIM1VerbalToNumerical,
} from "../../index";
import { getRenderer } from "../../renderers/registry";

const NODE_ID = "math.im1.skill.1.1.translate-verbal-descriptions-into-correct-numerical-express";

const input = (seed: number) => ({ nodeId: NODE_ID, seed, difficulty: 0.5 });

function findOutput(predicate: (expression: string) => boolean) {
  for (let seed = 0; seed < 200; seed += 1) {
    const output = generateIM1VerbalToNumericalOutput(input(seed));
    const expression = output.data.expression as string;
    if (predicate(expression)) return { seed, output, expression };
  }
  throw new Error("Required deterministic template was not generated.");
}

describe("IM1 verbal-to-numerical runtime adapter", () => {
  it("registers the real IM1 generator under its blueprint key", () => {
    const registered = getGenerator("1-1-verbal-to-numerical");
    expect(registered.nodeIds).toEqual([NODE_ID]);
    expect(registered.generate(input(11))).toEqual(generateIM1VerbalToNumericalOutput(input(11)));
  });

  it("guides grouping without giving a complete or partial expression in any template", () => {
    const operations = {
      sum: "addition",
      difference: "subtraction",
      product: "multiplication",
      quotient: "division",
      "divided by": "division",
    };
    const templates = new Set<string>();
    for (let seed = 0; seed < 2048; seed++) {
      const question = input(seed);
      const { data } = generateIM1VerbalToNumericalOutput(question);
      const verbal = String(data.verbal);
      templates.add(verbal.replace(/\d+/g, "#"));
      const props = projectIM1VerbalToNumerical(question, "guided_practice", "guided").props;
      const hints = props.guidedSupport!.hints;
      expect(hints, verbal).toHaveLength(2);
      for (const [word, operation] of Object.entries(operations)) {
        if (!verbal.includes(word)) continue;
        expect(hints[0].toLowerCase(), verbal).toContain(word);
        expect(hints[0], verbal).toContain(operation);
      }
      expect(hints[1], verbal).toMatch(/^Which .*\?$/);
      for (const hint of hints) {
        expect(hint, verbal).not.toMatch(/[\d+*/×÷=()−-]/);
        for (const answer of data.acceptedExpressions as string[]) {
          expect(hint, verbal).not.toContain(answer);
        }
      }
      expect(props.blanks[0].acceptedAnswers).toEqual(data.acceptedExpressions);
    }
    expect(templates.size).toBe(8);
  });

  it("projects valid FillInTheBlank props for all modes without leaking Independent answers", () => {
    const modes = ["worked_example", "guided_practice", "independent_practice"] as const;
    for (const mode of modes) {
      const projection = projectIM1VerbalToNumerical(input(4), mode, `activity-${mode}`);
      expect(projection.componentKey).toBe("fill-in-the-blank");
      expect(getRenderer("fill-in-the-blank").propsSchema.safeParse(projection.props).success).toBe(
        true,
      );
      expect(projection.props.mode).toBe(
        mode === "worked_example" ? "teaching" : mode === "guided_practice" ? "guided" : "practice",
      );
      const serialized = JSON.stringify(projection.props);
      if (mode === "independent_practice") {
        const generated = generateIM1VerbalToNumericalOutput(input(4));
        expect(projection.props).toEqual({
          activityId: `activity-${mode}`,
          mode: "practice",
          template: `Write a numerical expression for “${generated.data.verbal}”: {{blank:expression}}`,
          blanks: [{ id: "expression", isMath: true }],
        });
        expect(serialized).not.toContain(String(generated.data.expression));
        expect(serialized).not.toContain("correctAnswer");
        expect(serialized).not.toContain("acceptedAnswers");
        expect(serialized).not.toContain("solutionSteps");
        expect(serialized).not.toContain("expectedAnswer");
      } else {
        expect(projection.props.blanks[0]?.correctAnswer).toBeTruthy();
        expect(projection.props.blanks[0]?.acceptedAnswers?.length ?? 0).toBeGreaterThan(0);
      }
      if (mode === "worked_example") {
        const reasoningSteps = projection.props.reasoningSteps ?? [];
        expect(reasoningSteps.length).toBeGreaterThanOrEqual(2);
        expect(
          reasoningSteps.some((step) => step.expression.includes(expressionFor(projection))),
        ).toBe(true);
      }
      if (mode === "guided_practice") {
        expect(projection.props.guidedSupport).toEqual(
          expect.objectContaining({
            feedback: "on_check",
            revealAfterAttempts: 1,
          }),
        );
      }
    }
  });

  it("accepts explicit grouping and input notation but rejects an evaluated scalar", () => {
    const { seed, output, expression } = findOutput(
      (value) => value.includes(" + ") && value.includes(" * "),
    );
    const [left, product] = expression.split(" + ");
    const grouped = `${left} + (${product})`;
    expect(output.data.acceptedExpressions).toContain(grouped);
    expect(gradeIM1VerbalToNumerical(input(seed), { expression: grouped }).score).toBe(1);
    expect(
      gradeIM1VerbalToNumerical(input(seed), {
        expression: grouped.replace("*", "\\cdot"),
      }).score,
    ).toBe(1);
    expect(
      gradeIM1VerbalToNumerical(input(seed), {
        expression: String(output.data.value),
      }).score,
    ).toBe(0);
  });

  it("accepts either factor order on every independent question without reversing subtraction", () => {
    let checked = 0;
    for (let seed = 1103; seed <= 1846; seed++) {
      const question = { nodeId: NODE_ID, seed, difficulty: 1 };
      const { expression } = generateIM1VerbalToNumericalOutput(question).data;
      const match = /^(\d+) \* \((\d+) - (\d+)\)$/.exec(String(expression));
      if (!match || expression === "3 * (11 - 4)") continue;
      const [, a, b, c] = match;
      const grade = (value: string) =>
        gradeIM1VerbalToNumerical(question, { expression: value }).score;
      const fullWidth = (digits: string) =>
        digits.replace(/\d/g, (digit) => String.fromCharCode(digit.charCodeAt(0) + 0xfee0));
      const difference = `（${fullWidth(b)}－${fullWidth(c)}）`;
      expect(grade(`${fullWidth(a)}×${difference}`)).toBe(1);
      expect(grade(`${difference}＊${fullWidth(a)}`)).toBe(1);
      expect(grade(`${fullWidth(a)}${difference}`)).toBe(1);
      expect(grade(`(${b} − ${c}) × ${a}`)).toBe(1);
      expect(grade(`(${a})(${b} − ${c})`)).toBe(1);
      expect(grade(`${difference}（${fullWidth(a)}）`)).toBe(1);
      expect(grade(`(${a}) × (${b} − ${c})`)).toBe(1);
      expect(grade(`(${b} − ${c}) · (${a})`)).toBe(1);
      expect(grade(`(${a})(${c} − ${b})`)).toBe(0);
      expect(grade(`(${c} − ${b}) × ${a}`)).toBe(0);
      expect(grade(`${b} − ${c} × ${a}`)).toBe(0);
      checked++;
    }
    expect(checked).toBe(96);
  });

  it("accepts either addend order before division in guided practice", () => {
    const question = input(1110);
    const { props } = projectIM1VerbalToNumerical(question, "guided_practice", "guided");
    expect(props.blanks[0].acceptedAnswers).toContain("(11 + 9) ÷ 10");
    const grade = (expression: string) => gradeIM1VerbalToNumerical(question, { expression }).score;
    expect(grade("（１１＋９）／１０")).toBe(1);
    expect(grade("（１ １＋９）／１０")).toBe(0);
    expect(grade("（１¹＋９）／１０")).toBe(0);
    expect(grade("１１＋９／１０")).toBe(0);
    expect(grade("(11 + 9) / 10")).toBe(1);
    expect(grade("10 / (11 + 9)")).toBe(0);
    expect(grade("11 + 9 / 10")).toBe(0);
    expect(grade("2")).toBe(0);
  });

  it.each(["17(25 - 7)", "17 (25 − 7)", String.raw`17\left(25-7\right)`])(
    "accepts implicit multiplication in the grouped product %s",
    (expression) => {
      const question = { nodeId: NODE_ID, seed: 1103, difficulty: 1 };
      expect(generateIM1VerbalToNumericalOutput(question).data.expression).toBe("17 * (25 - 7)");
      expect(gradeIM1VerbalToNumerical(question, { expression })).toMatchObject({
        score: 1,
        parts: [{ rawAnswer: expression, isCorrect: true }],
      });
    },
  );

  it.each(["17 ⋅ (25 − 7)", "17·(25-7)"])(
    "accepts a multiplication dot in %s and preserves the earlier grading rule",
    (expression) => {
      const question = { nodeId: NODE_ID, seed: 1103, difficulty: 1 };
      expect(gradeIM1VerbalToNumerical(question, { expression })).toMatchObject({
        score: 1,
        parts: [{ rawAnswer: expression, isCorrect: true }],
      });
      const earlierRules = { allowMultiplicationDots: false };
      expect(gradeIM1VerbalToNumerical(question, { expression }, earlierRules).score).toBe(0);
      expect(
        gradeIM1VerbalToNumerical(question, { expression: "17(25-7)" }, earlierRules).score,
      ).toBe(1);
    },
  );

  it("keeps digits together in all eight translation templates", () => {
    const templates = new Set<string>();
    for (let seed = 1100; seed < 1200; seed++) {
      const question = input(seed);
      const { data } = generateIM1VerbalToNumericalOutput(question);
      for (const form of data.acceptedExpressions as string[]) {
        const spaced = form.replaceAll(" ", "  \t");
        expect(gradeIM1VerbalToNumerical(question, { expression: spaced }).score, form).toBe(1);
        for (const match of form.matchAll(/\d(?=\d)/g)) {
          templates.add(String(data.verbal).replace(/\d+/g, "#"));
          const position = match.index + 1;
          const expression = form.slice(0, position) + " \t " + form.slice(position);
          expect(gradeIM1VerbalToNumerical(question, { expression }).score, expression).toBe(0);
        }
      }
    }
    expect(templates.size).toBe(8);
  });

  it.each([
    "306",
    "17.(25 - 7)",
    "17.0(25 - 7)",
    "17 ⋅ · (25 - 7)",
    "17 ⋅ ",
    "⋅ (25 - 7)",
    "17 · (7 - 25)",
    "17 ⋅ 25 - 7",
    "17(7 - 25)",
    "17(25 + 7)",
    "17(25) - 7",
    "17(18)",
    "(17)(18)",
    "(17)(25 + 7)",
    "(17) + (25 - 7)",
    "(17)**(25 - 7)",
    "(17(25 - 7)",
    "(1 7)(25 - 7)",
    "1 7(25 − 7)",
    "17(2 5 − 7)",
    "17(2\\left5 − 7)",
  ])("rejects a grouped product that changes the expression %s", (expression) => {
    const question = { nodeId: NODE_ID, seed: 1103, difficulty: 1 };
    expect(gradeIM1VerbalToNumerical(question, { expression }).score).toBe(0);
  });

  it("can apply the original notation rules to a saved grade", () => {
    const question = { nodeId: NODE_ID, seed: 1103, difficulty: 1 };
    const originalRules = { allowImplicitMultiplication: false };
    expect(
      gradeIM1VerbalToNumerical(question, { expression: "17(25 - 7)" }, originalRules).score,
    ).toBe(0);
    expect(
      gradeIM1VerbalToNumerical(question, { expression: "17 * (25 - 7)" }, originalRules).score,
    ).toBe(1);
  });

  it("rejects changed order and changed grouping", () => {
    const difference = findOutput((value) => /^\d+ - \d+$/.test(value));
    const [minuend, subtrahend] = difference.expression.split(" - ");
    expect(
      gradeIM1VerbalToNumerical(input(difference.seed), {
        expression: `${subtrahend} - ${minuend}`,
      }).score,
    ).toBe(0);

    const grouped = findOutput((value) => value.includes(" * ("));
    expect(
      gradeIM1VerbalToNumerical(input(grouped.seed), {
        expression: grouped.expression.replace(/[()]/g, ""),
      }).score,
    ).toBe(0);
  });
});

function expressionFor(projection: ReturnType<typeof projectIM1VerbalToNumerical>): string {
  return projection.props.blanks[0]?.correctAnswer?.replace(/\*/g, "×") ?? "";
}
