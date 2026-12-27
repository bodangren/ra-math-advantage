// @vitest-environment node
import { expect, it } from "vitest";
import { identityExtensions } from "@/curriculum/im3/independent-extensions-identities";
import { lesson33Examples } from "@/curriculum/im3/lesson-3-3-revised";
import { lesson34Examples } from "@/curriculum/im3/lesson-3-4-revised";
import { earlyChecks } from "@/lib/activities/early-checks";
import { functionSteps } from "@/lib/activities/function-review";
import {
  gradeLesson11Practice,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";

function check(key: string, parent: number, entries: (string | number)[]) {
  const { after, practice } = identityExtensions[key];
  const lesson = key.split("-")[0];
  expect(after).toBe(parent);
  const original = (lesson === "3.3" ? lesson33Examples : lesson34Examples)[parent - 1].independent;
  const ids = practice.fields.map(({ id }) => id);
  expect(ids).toEqual(original.fields.map(({ id }) => id));
  const diagnostics = parent === 1 ? functionSteps["3.4-1"] : earlyChecks[lesson + "-" + parent];
  expect([...ids].sort()).toEqual(Object.keys(diagnostics).sort());
  expect(ids).toHaveLength(entries.length);
  const props = publicLesson11Practice(practice);
  expect(props.table).toEqual(original.table);
  expect(props.prompt).not.toBe(original.prompt);
  expect(JSON.stringify(props)).not.toMatch(/"answer"\s*:|Julio/);
  const answers = Object.fromEntries(ids.map((id, i) => [id, String(entries[i])]));
  const missed = (patch: Record<string, unknown>) =>
    gradeLesson11Practice(practice, { ...answers, ...patch }, true)
      .filter((part) => !part.isCorrect)
      .map((part) => part.partId);
  expect(missed({})).toEqual([]);
  for (const id of ids) expect(missed({ [id]: "99999" })).toEqual([id]);
  return { props, missed };
}

it.each([
  [3, 4, 1, 1, "yes"],
  [4, 5, 3, 3, "no"],
] as const)(
  "checks both distributions, positivity and a general conclusion in 3.3-%i",
  (number, a, b, claimedSquares, decision) => {
    // The expansion (ax+by)(ax-by) leaves a²x²−b²y². For y>0, subtracting k squares of side y works exactly when k=b².
    expect(claimedSquares === b * b).toBe(decision === "yes");
    expect(a).toBeGreaterThan(b);
    const cross = a * b + "yx";
    const xx = a * a + "x²";
    const yy = b === 1 ? "y²" : b * b + "y²";
    const { props, missed } = check("3.3-" + number, 2, [
      "-" + cross + "+" + xx,
      cross + "-" + yy,
      cross,
      xx + "-" + yy,
      "Positive",
      "positive",
      decision,
    ]);
    expect(props.prompt).toContain("x>y>0");
    expect(props.prompt).toContain("every");
    expect(props.prompt).toContain(claimedSquares === 1 ? "one square" : "three squares");
    const labels = props.fields!.map((f) => f.label).join(" ");
    expect(labels).toContain(a + "x");
    expect(labels).toContain(b === 1 ? "y" : "3y");
    expect(
      missed({
        "rectangle-cancellation": "-" + cross,
        "rectangle-simplified": xx + "+" + yy,
        "rectangle-conclusion": decision === "yes" ? "no" : "yes",
      }),
    ).toEqual(["rectangle-cancellation", "rectangle-simplified", "rectangle-conclusion"]);
  },
);

function synthetic(root: number, coefficients: number[]) {
  const bottom = [coefficients[0]];
  const products = [];
  for (const coefficient of coefficients.slice(1)) {
    const product = root * bottom[bottom.length - 1];
    products.push(product);
    bottom.push(coefficient + product);
  }
  return [root, ...coefficients, ...products, ...bottom];
}

it("distinguishes missing powers, signed inputs and the two direct checks", () => {
  const row = (x: number) => [
    ...synthetic(x, [3, 0, -4, 7]),
    3 * x ** 3 - 4 * x + 7,
    3 * x ** 3,
    -4 * x,
  ];
  const { props, missed } = check("3.4-4", 1, [...row(-5), ...row(2), "f(a)"]);
  expect(props.prompt).toContain("3x^3-4x+7");
  expect(props.table?.rows).toHaveLength(24);
  expect(
    missed({
      "at-negative-five-coefficient-1": -4,
      "direct-negative-cubic": -125,
      "f-two": 16,
      "remainder-rule": "a",
    }),
  ).toEqual(["at-negative-five-coefficient-1", "direct-negative-cubic", "f-two", "remainder-rule"]);
});

it.each([
  [5, -3, -2, 2, 5, "x+3", "2x^3+7x^2-7x-30"],
  [6, 4, 3, 3, -2, "x-4", "3x^3-5x^2-34x+24"],
] as const)(
  "tests a signed input and the two distinct integer factors in 3.4-%i",
  (number, r, b, m, c, divisor, polynomial) => {
    // Expand (x-r)(x+b)(mx+c) independently of the synthetic row.
    const q = m * b + c;
    const p = b * c;
    const coefficients = [m, q - m * r, p - q * r, -p * r];
    const row = synthetic(r, coefficients);
    expect(row.slice(-4)).toEqual([m, q, p, 0]);
    const { props, missed } = check("3.4-" + number, 3, [
      ...row,
      p + "+" + q + "x+" + m + "x^2",
      0,
      "Yes",
      b + "+x",
      c + "+" + m + "x",
    ]);
    expect(props.prompt).toContain(divisor);
    expect(props.prompt).toContain(polynomial);
    expect(props.prompt).toContain("integer");
    expect(
      props.fields!.find((f) => f.id === "independent-factor-theorem")!.label.replace("−", "-"),
    ).toContain(divisor);
    expect(props.table?.rows).toHaveLength(12);
    expect(
      missed({
        "factor-independent-synthetic-value": -r,
        "independent-monic-factor": c + "+" + m + "x",
        "independent-other-factor": b + "+x",
      }),
    ).toEqual([
      "factor-independent-synthetic-value",
      "independent-monic-factor",
      "independent-other-factor",
    ]);
  },
);
