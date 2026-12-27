// @vitest-environment node
import { expect, it } from "vitest";
import { nextStepNumber, stepExercise } from "@/lib/activities/step-exercise";

it("keeps the guided IM2 quadratic available only for saved zero-form checks", () => {
  expect(stepExercise("1.4", 8)!.accepts("x²−6x+16=0")).toBe(true);
  for (let n = 1; n <= 25; n++) {
    expect(nextStepNumber("1.4", n)).toBe(n === 8 ? 9 : n);
    expect(nextStepNumber("1.6", n)).toBe(n);
  }
});

it("uses different denominator zeros for division, vertical asymptotes and earlier help", () => {
  const seen = new Set<number>();
  for (const [lesson, count] of [
    ["2.4", 14],
    ["7.4", 13],
  ] as const) {
    let offered = 0;
    for (let n = 1; n <= 24; n++) {
      if (nextStepNumber(lesson, n) !== n) continue;
      const { prompt } = stepExercise(lesson, n)!;
      const [, b] = /\(2x([+-]\d+)\)/.exec(prompt.replaceAll(" ", "").replace("−", "-"))!;
      const zero = -Number(b) / 2;
      // 2x + 8 in 2.4, 2x + 9 and 2x − 10 in 7.4, and x − 8 in both.
      expect([-4, -9 / 2, 5, 8]).not.toContain(zero);
      expect(seen.has(zero), prompt).toBe(false);
      seen.add(zero);
      offered++;
    }
    expect(offered).toBe(count);
  }
});

it("only generates questions 1 through 24 for a supported step", () => {
  for (const n of [0, -1, 1.5, 25, NaN, Infinity]) expect(stepExercise("1.5", n)).toBeUndefined();
  for (const lesson of ["1.50", "7.30", "", "toString"])
    expect(stepExercise(lesson, 1)).toBeUndefined();
});

it.each(["1.4", "1.5", "1.6", "2.4", "5.1", "7.4", "8.3", "9.2", "9.6"])(
  "checks all 24 distinct %s prompts against their mathematics",
  (lesson) => {
    const prompts = new Set<string>();
    const answers = new Set<string>();
    for (let n = 1; n <= 24; n++) {
      const { prompt, explain, accepts } = stepExercise(lesson, n)!;
      expect(stepExercise(lesson, n)).toMatchObject({ prompt, explain });
      prompts.add(prompt);
      expect(prompt).toMatch(/Enter /);
      const text = prompt.replaceAll("−", "-").replaceAll(" ", "");
      let answer: string, wrong: string;
      if (lesson === "1.4") {
        const [, b, c] = /x²([+-]\d+)x=(-?\d+)/.exec(text)!;
        answer = `x^2${b}x${Number(c) > 0 ? "" : "+"}${-Number(c)}=0`;
        wrong = answer.slice(0, -2);
        expect(accepts(`${-Number(c)} ${b}x + x² = 0`)).toBe(true);
        expect(accepts(`x²${b}x=${c}`)).toBe(false);
      } else if (lesson === "1.5") {
        const [, b] = /x²([+-]\d+)x/.exec(text)!;
        answer = String((Number(b) / 2) ** 2);
        wrong = String(Number(b) / 2);
        expect(accepts(`${Number(b) ** 2} / 4`)).toBe(true);
      } else if (lesson === "1.6") {
        const [, a, b, c] = /(-?\d+)x²([+-]\d+)x([+-]\d+)=0/.exec(text)!;
        answer = String(Number(b) ** 2 - 4 * Number(a) * Number(c));
        wrong = String(Number(b) ** 2 + 4 * Number(a) * Number(c));
        expect(["3x²-2x-4=0", "3x²+2x+6=0", "2x²+2x+3=0"].some((q) => text.includes(q))).toBe(
          false,
        );
      } else if (lesson === "8.3") {
        const values = text.match(/-?\d+/g)!.map(Number);
        const sum = values.reduce((a, b) => a + b);
        answer = String(sum / values.length);
        wrong = String(sum);
        expect(accepts(sum + "/" + values.length)).toBe(true);
      } else if (lesson === "9.2") {
        const [, x, y] = /\((-?\d+),(-?\d+)\)/.exec(text)!;
        expect(Number(x) * Number(y)).not.toBe(0);
        // Exclude the right triangle questions in IM2 Lesson 4.2.
        expect([10, 15, 25, 29]).not.toContain(Math.hypot(Number(x), Number(y)));
        answer = String(Math.sqrt(Number(x) ** 2 + Number(y) ** 2));
        wrong = String(Number(x) ** 2 + Number(y) ** 2);
        expect(Number.isInteger(Number(answer))).toBe(true);
      } else if (lesson === "9.6") {
        const [, a] = /y=(-?\d+)(?:sin|cos)/.exec(text)!;
        answer = String(Math.abs(Number(a)));
        wrong = "-" + answer;
      } else if (lesson === "5.1") {
        const [, k] = /\^x([+-]\d+)/.exec(text)!;
        answer = "y=" + Number(k);
        wrong = "x=" + Number(k);
      } else {
        const [, a, b] = /\/\((\d+)x([+-]\d+)\)/.exec(text)!;
        const value = -Number(b) / Number(a);
        answer = (lesson === "7.4" ? "x=" : "") + value;
        wrong = "y=" + value;
        expect(accepts((lesson === "7.4" ? "x = " : "x ≠ ") + -Number(b) + "/" + a)).toBe(true);
      }
      answers.add(answer);
      expect(accepts(answer.replaceAll("-", "−")), prompt).toBe(true);
      expect(explain.replaceAll("−", "-").replaceAll(" ", "").replaceAll("²", "^2")).toContain(
        answer,
      );
      for (const bad of [
        wrong,
        "",
        " ",
        answer === "0" ? "1" : "0",
        "999",
        answer + "=0",
        answer + " dollars",
        answer + "/0",
        "1".repeat(513),
      ])
        expect(accepts(bad), prompt + " " + bad).toBe(false);
    }
    expect(prompts.size).toBe(24);
    expect(answers.size).toBeGreaterThanOrEqual(12);
    if (lesson === "1.6") {
      expect(answers.has("0")).toBe(true);
      expect([...answers].some((a) => Number(a) < 0)).toBe(true);
      expect([...answers].some((a) => Number(a) > 0)).toBe(true);
    }
  },
);

it("requires the correct value and format for the requested operation", () => {
  const square = stepExercise("1.5", 1)!;
  expect(square.accepts("169/4")).toBe(true);
  for (const bad of ["16 9/4", "169/4x", "x=42.25", "42.2501", "169/4/1", "42.25..."])
    expect(square.accepts(bad)).toBe(false);
  const equation = stepExercise("1.4", 1)!;
  expect(equation.accepts("x²+5x+9=0")).toBe(true);
  for (const bad of [
    "x²+5x-9=0",
    "x²+5x+9=1",
    "x²+5x+9",
    "0=x²+5x+9",
    "t²+5t+9=0",
    "x²+5x+9+x-x=0",
    "x²+5x+9z^0=0",
  ])
    expect(equation.accepts(bad)).toBe(false);
});

it("uses both directions of vertical shift for growth and decay", () => {
  const forms = new Set<string>();
  for (let n = 1; n <= 24; n++) {
    const { prompt, explain } = stepExercise("5.1", n)!;
    const growing = prompt.includes("2^x");
    forms.add(String(growing) + prompt.match(/\^x ([+−])/)![1]);
    expect(explain).toContain(growing ? "−∞" : "+∞");
  }
  expect(forms.size).toBe(4);
});

it("requires both ordered outputs, including a missing outer input, on 24 new compositions", () => {
  const seen = new Set<string>();
  const forms = new Set<string>();
  for (let n = 1; n <= 24; n++) {
    const { prompt, explain, accepts } = stepExercise("4.1", n)!;
    const [, outer, inner, x] = /Find \(([fg])∘([fg])\)\((-?\d+)\)/.exec(prompt)!;
    expect(outer).not.toBe(inner);
    const read = (name: string) => {
      const rule = prompt.split(name + " = {")[1].split("}")[0];
      const pairs = new Map(
        [...rule.matchAll(/\((-?\d+), (-?\d+)\)/g)].map(([, a, b]) => [Number(a), Number(b)]),
      );
      expect(pairs.size).toBe(2);
      return pairs;
    };
    const first = read(inner).get(Number(x))!;
    const second = read(outer).get(first);
    expect(Number.isInteger(first)).toBe(true);
    seen.add(prompt);
    forms.add(inner + ":" + (second === undefined));
    const pair = first + ", " + String(second);
    expect(accepts(pair), prompt).toBe(true);
    expect(accepts("(" + (first > 0 ? "+" : "") + first + ".0, " + second + ")")).toBe(true);
    expect(accepts(first + ".00000000000000001, " + second)).toBe(false);
    expect(accepts("(" + pair)).toBe(false);
    expect(stepExercise("4.1", n)!.feedback!(String(first))).toContain("Enter both outputs");
    expect(accepts(pair.toUpperCase().replaceAll("-", "−").replace(",", "，"))).toBe(true);
    expect(explain).toContain(inner + "(" + x + ") = " + first);
    expect(explain).toContain(String(second));
    for (const bad of [
      String(second),
      String(first),
      second + ", " + first,
      -first + ", " + second,
      first + ", 999",
      pair + ", 1",
      first + ",",
      "9".repeat(310) + pair,
    ])
      expect(accepts(bad), bad).toBe(false);
  }
  expect(seen.size).toBe(24);
  expect(forms.size).toBe(4);
});

it("checks both signed translations across 48 fresh questions with different directions", () => {
  const pairs = new Set<string>();
  for (const lesson of ["4.4", "7.3"]) {
    const directions = new Set<string>();
    for (let n = 1; n <= 24; n++) {
      const { prompt, explain, accepts, feedback } = stepExercise(lesson, n)!;
      const rule = prompt.replaceAll("−", "-").replaceAll(" ", "");
      const [, inside, outside] = (
        lesson === "4.4" ? /∛\(x([+-]\d+)\)([+-]\d+)/ : /\/\(x([+-]\d+)\)([+-]\d+)/
      ).exec(rule)!;
      const h = -Number(inside),
        k = Number(outside);
      directions.add(Math.sign(h) + "," + Math.sign(k));
      pairs.add(h + "," + k);
      expect(accepts(h + ", " + k), prompt).toBe(true);
      expect(accepts(("(" + h + ".0，" + k + ")").replaceAll("-", "−"))).toBe(true);
      expect(explain).toContain(h < 0 ? "left" : "right");
      expect(explain).toContain(k < 0 ? "down" : "up");
      expect(feedback!(-h + "," + k)).toContain("horizontal shift");
      expect(feedback!(h + "," + -k)).toContain("vertical shift");
      expect(feedback!(-h + "," + -k)).toContain("both shifts");
      expect(feedback!(String(k))).toContain("Enter both");
      for (const bad of [
        String(h),
        String(k),
        k + "," + h,
        -h + "," + k,
        h + "," + -k,
        h + ".0000000000000001," + k,
        h + ",",
        h + ", " + k + ", 0",
        "9".repeat(110),
      ])
        expect(accepts(bad), bad).toBe(false);
    }
    expect(directions.size).toBe(4);
  }
  expect(pairs.size).toBe(48);
});

it.each(["4.6", "7.6"])("checks the original equation and candidate in Lesson %s", (lesson) => {
  const prompts = new Set<string>();
  const candidates = new Set<number>();
  const outcomes = new Set<string>();
  for (let n = 1; n <= 24; n++) {
    const { prompt, accepts, feedback, explain } = stepExercise(lesson, n)!;
    prompts.add(prompt);
    const text = prompt.replaceAll("−", "-").replaceAll(" ", "");
    const x = Number(/x=(-?\d+)/.exec(text)![1]);
    candidates.add(x);
    let left: number | string, right: number | string;
    if (lesson === "4.6") {
      const [, a, b] = /√\(x([+-]\d+)\)=(\d+)-√x/.exec(text)!;
      left = Math.sqrt(x + Number(a));
      right = Number(b) - Math.sqrt(x);
      expect(left ** 2).toBe(right ** 2);
      expect(left).toBeGreaterThan(0);
    } else {
      const [, a, b, c, d] = /(-?\d+)\/\(x([+-]\d+)\)=\(2x([+-]\d+)\)\/\(x([+-]\d+)\)/.exec(text)!;
      const denominator = x + Number(b);
      expect(b).toBe(d);
      left = denominator === 0 ? "undefined" : Number(a) / denominator;
      right = denominator === 0 ? "undefined" : (2 * x + Number(c)) / denominator;
      if (denominator === 0) {
        expect(Number(a)).toBe(2 * x + Number(c));
        outcomes.add("undefined");
      } else if (left !== right) outcomes.add("unequal");
    }
    const decision = left !== "undefined" && left === right ? "keep" : "reject";
    outcomes.add(decision);
    const result = [left, right, decision].join(", ");
    expect(accepts(result), prompt).toBe(true);
    expect(accepts(result.replaceAll("-", "−").toUpperCase())).toBe(true);
    expect(explain.toLowerCase()).toContain(decision);
    const opposite = decision === "keep" ? "reject" : "keep";
    for (const bad of [decision, result + ",", result + " ".repeat(120), [left, right].join(",")]) {
      expect(accepts(bad)).toBe(false);
    }
    expect(feedback!(decision)).toMatch(/Enter both/);
    for (const [bad, reason] of [
      [["999", right, decision], left === "undefined" ? "denominator" : "left"],
      [[left, "999", decision], left === "undefined" ? "denominator" : "right"],
      [[left, right, opposite], "decision"],
    ] as const) {
      expect(accepts(bad.join(","))).toBe(false);
      expect(feedback!(bad.join(","))).toContain(reason);
    }
  }
  expect(candidates.size).toBe(24);
  expect(prompts.size).toBe(24);
  expect(outcomes).toEqual(
    new Set(lesson === "4.6" ? ["keep", "reject"] : ["keep", "reject", "undefined", "unequal"]),
  );
});
