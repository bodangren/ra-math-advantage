import { expect, it } from "vitest";
import { transformationsTransfer } from "@/lib/precalc/practice/transformations-transfer";
import { transformationsRecovery } from "@/lib/precalc/practice/transformations-recovery";

const seeds = Array.from({ length: 12 }, (_, i) => i);
const num = (s: string) => Number(s.replace("−", "-").replaceAll(" ", ""));

it("offers twelve distinct answer sets and a separate earlier operation for each part", () => {
  expect(transformationsTransfer(885, 0)).toBeUndefined();
  expect(transformationsRecovery(888, "x")).toBeUndefined();
  const titles = new Set<string>();
  for (const row of [886, 887]) {
    const tasks = seeds.map((i) => transformationsTransfer(row, i)!);
    expect(new Set(tasks.map((t) => t.prompt)).size).toBe(12);
    expect(new Set(tasks.map((t) => JSON.stringify(t.parts.map((p) => p.answer)))).size).toBe(12);
    for (const key of ["constructor", "toString", "__proto__", "unknown"])
      expect(transformationsRecovery(row, key)).toBeUndefined();
    for (const part of tasks[0].parts) {
      const check = transformationsRecovery(row, part.id)!;
      titles.add(check.title);
      expect(check).not.toHaveProperty("entry");
      const questions = [check.step, check.retry, check.returnTask];
      expect(new Set(questions.map((t) => t.prompt)).size).toBe(3);
      for (const q of questions) {
        expect(q.choices).toContain(q.answer);
        expect(new Set(q.choices).size).toBe(q.choices.length);
      }
      const q = check.returnTask;
      expect(Object.keys(q.choiceChecks!).sort()).toEqual(
        q.choices.filter((c) => c !== q.answer).sort(),
      );
    }
    for (const [idx, p] of tasks[0].parts.entries()) {
      expect(new Set(tasks.map((t) => t.parts[idx].answer)).size).toBeGreaterThan(2);
      if (p.choices)
        expect(
          new Set(tasks.map((t) => t.parts[idx].choices!.indexOf(String(t.parts[idx].answer))))
            .size,
        ).toBe(4);
    }
  }
  expect(titles.size).toBe(8);
});

it.each(seeds)("checks the printed point and the image rule on two inputs %i", (i) => {
  const q = transformationsTransfer(886, i)!;
  const [, f, p, y] = q.prompt.match(/f\(x\) = (.+?)\. Its graph contains \((−?\d+), (−?\d+)\)/)!;
  const [, sign, denominator, stretch, distance, side, rise, direction] = q.prompt.match(
    /by (−?)1\/(\d+) and each y-coordinate by (−?\d+)\. Then move the graph (\d+) units (left|right) and (\d+) units (up|down)/,
  )!;
  const scale = sign + denominator;
  const h = num(distance) * (side === "left" ? -1 : 1),
    k = num(rise) * (direction === "down" ? -1 : 1);
  const rule = (x: number) => (f.includes("/") ? num(f.split("/")[0]) / x : x * x + x);
  expect(rule(num(p))).toBe(num(y));
  expect(q.parts.map((p) => p.id)).toEqual(["b", "c", "a", "x", "y"]);
  const [b, c, a, x, y2] = q.parts.map((p) => Number(p.answer));
  const xFeedback = q.parts[3].feedback.replaceAll("−", "-");
  expect(xFeedback).toContain("(" + num(p) + ") / (" + num(scale) + ") = " + num(p) / num(scale));
  expect(xFeedback).toContain("x = " + x + ".");
  for (const [part, factor, axis] of [
    [0, b, "y"],
    [2, a, "x"],
  ] as const) {
    expect(q.parts[part].feedback.includes("across the " + axis + "-axis")).toBe(factor < 0);
  }
  expect(x).toBe(num(p) / num(scale) + h);
  expect(y2).toBe(num(stretch) * num(y) + k);
  expect(a).toBe(num(stretch));
  for (const u of [num(p), -num(p)]) {
    const image = u / num(scale) + h;
    expect(b * image + c).toBe(u);
    expect(a * rule(b * image + c) + k).toBe(num(stretch) * rule(u) + k);
  }
});

it.each(seeds)(
  "matches membership at and around every endpoint and tests the original denominator %i",
  (i) => {
    const q = transformationsTransfer(887, i)!;
    const [, a, b, s, k] = q.prompt.match(
      /g\(x\) = (−?\d+)f\((−?\d+)\(x ([+−] \d+)\)\) ([+−] \d+)/,
    )!;
    const [, d, r] = q.prompt.match(/domain (.+?) and range (.+?)\./)!;
    const [, constant] = q.prompt.match(/r\(x\) = 1\/\(x ([+−] \d+)\)/)!;
    const inside = (interval: string, x: number) => {
      const [lo, hi] = interval.slice(1, -1).split(", ").map(num);
      return (
        (x > lo || (x === lo && interval.startsWith("["))) &&
        (x < hi || (x === hi && interval.endsWith("]")))
      );
    };
    expect(q.parts.map((p) => p.id)).toEqual(["domain", "range", "excluded"]);
    for (const [idx, source, preimage] of [
      [0, d, (x: number) => num(b) * (x + num(s))],
      [1, r, (y: number) => (y - num(k)) / num(a)],
    ] as const) {
      const { answer, choices } = q.parts[idx];
      const feedback = q.parts[idx].feedback;
      const factor = num(idx === 0 ? b : a);
      expect(feedback).toContain(
        idx === 0 ? "Divide each input by " + b : "Multiply each output by " + a,
      );
      expect(feedback.includes("reverses the order")).toBe(factor < 0);
      const [lower, upper] = String(answer).slice(1, -1).split(", ");
      const included = String(answer).startsWith("[") ? lower : upper;
      const excluded = included === lower ? upper : lower;
      expect(feedback).toContain("Include " + included + ".");
      expect(feedback).toContain("Exclude " + excluded + ".");
      expect(feedback).toContain(String(answer));
      expect(new Set(choices).size).toBe(4);
      const samples = Array.from({ length: 401 }, (_, j) => j / 2 - 100);
      expect(
        choices!.filter((option) =>
          samples.every((x) => inside(option, x) === inside(source, preimage(x))),
        ),
      ).toEqual([answer]);
    }
    expect(num(b) * (Number(q.parts[2].answer) + num(s)) + num(constant)).toBe(0);
  },
);

it("keeps each excluded input independent from the point just mapped", () => {
  for (const i of seeds) {
    const point = transformationsTransfer(886, i)!.parts[3].answer;
    const excluded = transformationsTransfer(887, i)!.parts[2].answer;
    expect(excluded).not.toBe(point);
  }
});
