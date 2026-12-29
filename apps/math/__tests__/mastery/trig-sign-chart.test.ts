// @vitest-environment node
import { expect, it } from "vitest";
import { isInLessons } from "@/lib/mastery/questions";
import { checkQuestion, formsOf, question } from "@/lib/practice/skill-questions";

const equation = "math.us-hs.skill.solve-quadratic-trigonometric-equations-by-factoring";
const inequality = "math.us-hs.skill.solve-quadratic-trigonometric-inequalities-with-a-sign-chart";

it("requires the factors even when every root and angle is correct", () => {
  // 2 sin²θ − 3 sin θ + 1 = 0 on [−2π, 0).
  const previous = ["1/2", "1", "-11/6", "-3/2", "-7/6"];
  expect(checkQuestion(equation, 6, previous)).toBeNull();
  const work = ["1", "-1", "2", "-1", ...previous];
  expect(checkQuestion(equation, 6, work)?.correct).toEqual(work.map(() => true));
  work[1] = "1";
  expect(checkQuestion(equation, 6, work)?.correct).toEqual(work.map((_, i) => i !== 1));
  for (let form = 0; form < formsOf(equation); form++) {
    const { fields } = question(equation, form)!;
    const [a, b, c, d, smaller, larger] = fields.map(([, key]) => Number(key));
    expect(a).toBeGreaterThan(0);
    expect(a).toBeLessThan(c);
    expect([-b / a, -d / c].sort((x, y) => x - y)).toEqual([smaller, larger]);
  }
});

it("requires the sign on each interval and the solution at every endpoint", () => {
  // 2 sin²θ + 21 sin θ + 10 < 0. The two zeros alone do not solve the inequality.
  expect(checkQuestion(inequality, 1, ["7/6", "11/6"])).toBeNull();
  const available = new Set<string>();
  for (let form = 0; form < formsOf(inequality); form++) {
    const { prompt, fields } = question(inequality, form)!;
    expect(prompt).not.toContain("The solution is");
    const [, a, f, signB, b, signC, c, relation] =
      /^Solve (\d+) (sin|cos)²θ ([+−]) (?:([0-9]+) )?\2 θ ([+−]) (\d+) ([<>≤≥]) 0/.exec(prompt)!;
    const value = (t: number) => {
      const x = f === "sin" ? Math.sin(t * Math.PI) : Math.cos(t * Math.PI);
      return (
        Number(a) * x * x +
        (signB === "+" ? 1 : -1) * Number(b || 1) * x +
        (signC === "+" ? 1 : -1) * Number(c)
      );
    };
    const [A, B] = fields.slice(0, 2).map(([, key]) => Number(key));
    expect(A).toBeGreaterThan(0);
    expect(B).toBeGreaterThan(A);
    expect(B).toBeLessThan(2);
    expect(value(A)).toBeCloseTo(0);
    expect(value(B)).toBeCloseTo(0);
    const signs = [A / 2, (A + B) / 2, (B + 2) / 2].map((t) =>
      value(t) > 0 ? "Positive" : "Negative",
    );
    const outside = (signs[0] === "Positive") === (relation === ">" || relation === "≥");
    const intervals = outside ? "0 < θ < A or B < θ < 2π" : "A < θ < B";
    const zero = { "<": value(0) < 0, "≤": value(0) <= 0, ">": value(0) > 0, "≥": value(0) >= 0 }[
      relation
    ];
    const closed = relation === "≤" || relation === "≥";
    const endpoints = zero ? (closed ? "0, A and B" : "0 only") : closed ? "A and B" : "None";
    if (!isInLessons(inequality, form)) available.add(endpoints);
    const work = [String(A), String(B), ...signs, intervals, endpoints];
    const check = () => checkQuestion(inequality, form, work)?.correct;
    expect(check(), prompt).toEqual(work.map(() => true));
    work[3] = signs[1] === "Positive" ? "Negative" : "Positive";
    work[5] = outside ? "A < θ < B" : "0 < θ < A or B < θ < 2π";
    work[6] = endpoints === "None" ? "A and B" : "None";
    expect(check()).toEqual([true, true, true, false, true, false, false]);
  }
  expect(available).toEqual(new Set(["None", "A and B", "0 only", "0, A and B"]));
});
