import { expect, it } from "vitest";
import { graphsTransfer } from "@/lib/precalc/practice/graphs-transfer";
import { graphsRecovery } from "@/lib/precalc/practice/graphs-recovery";
import written from "@/curriculum/precalc/skill-checks/graphs.json";

const seeds = Array.from({ length: 12 }, (_, i) => i);
const numbers = (s: string) =>
  [...s.replaceAll("−", "-").matchAll(/-?\d+/g)].map((m) => Number(m[0]));
const display = (n: number) => String(n).replace("-", "−");

it.each(seeds)("reconstructs both legs of the temperature sketch from the narrative %i", (seed) => {
  const { prompt, parts, points } = graphsTransfer(42, seed)!;
  expect(points).toBeUndefined();
  expect(prompt).toMatch(/draw.*paper/i);
  const [initial, speed, turn, back, span] = numbers(prompt);
  const rate = prompt.includes("first falls") ? -speed : speed;
  const peak = initial + rate * turn;
  const last = peak - Math.sign(rate) * back * span;
  expect(initial * peak).toBeLessThan(0);
  expect(parts.map((p) => p.answer)).toEqual([
    peak,
    -initial / rate,
    last,
    span === turn && initial === last ? "Yes" : "No",
  ]);
});

it.each(seeds)("uses the direction of each segment regardless of height %i", (seed) => {
  const question = graphsTransfer(853, seed)!;
  const points = question.points!;
  expect(points).toHaveLength(5);
  const signs = points.slice(1).map(([x, y], i) => {
    const [u, v] = points[i];
    expect(x).toBeGreaterThan(u);
    expect(numbers(question.parts[i].label)).toEqual([u, x]);
    return ["Negative", "Zero", "Positive"][Math.sign((y - v) / (x - u)) + 1];
  });
  expect(new Set(signs).size).toBe(3);
  expect(question.parts.map((p) => p.answer)).toEqual(signs);
});

it.each(seeds)(
  "checks the two changes against the actual quadratic and tests its curvature %i",
  (seed) => {
    const { curve, prompt, parts } = graphsTransfer(854, seed)!;
    expect(curve).toMatchObject({ min: 0, max: 2, tails: false });
    const [c, b, a] = curve!.coefficients;
    const outputs = [0, 1, 2].map((x) => a * x * x + b * x + c);
    outputs.forEach((y, x) => expect(prompt).toContain("(" + x + ", " + display(y) + ")"));
    expect(parts.map((p) => p.answer)).toEqual([
      outputs[1] - outputs[0],
      outputs[2] - outputs[1],
      a > 0 ? "Increases" : "Decreases",
      a > 0 ? "Concave up" : "Concave down",
    ]);
  },
);

it.each(seeds)(
  "finds interior zeros and includes nonzero endpoints of the closed domain %i",
  (seed) => {
    const { parts, points } = graphsTransfer(855, seed)!;
    const [[a, f], [b, g], [c, h]] = points!;
    expect(f * g).toBeLessThan(0);
    expect(h * g).toBeLessThan(0);
    const x = a - (f * (b - a)) / (g - f),
      y = b - (g * (c - b)) / (h - g);
    expect([x, y].every(Number.isInteger)).toBe(true);
    const inside = "(" + display(x) + ", " + display(y) + ")";
    const outside =
      "[" + display(a) + ", " + display(x) + ") ∪ (" + display(y) + ", " + display(c) + "]";
    expect(parts.map((p) => p.answer)).toEqual([
      x,
      y,
      g > 0 ? inside : outside,
      g > 0 ? outside : inside,
    ]);
  },
);

it("separates the keys and assigns a specific earlier task to each scored part", () => {
  const all = new Set<string>();
  const ids = new Map([
    [42, ["turn", "zero", "end", "symmetry"]],
    [853, ["first", "second", "third", "fourth"]],
    [854, ["first", "second", "trend", "curve"]],
    [855, ["lower", "upper", "positive", "negative"]],
  ]);
  expect(Object.values(written).map((w) => w.row)).toEqual([...ids.keys()]);
  for (const w of Object.values(written)) {
    expect(w.lesson).toBe("Topic 1.1");
    for (const stage of [w.entry, w.return, w.confirmation]) {
      expect(all.has(stage.prompt)).toBe(false);
      all.add(stage.prompt);
      expect(stage.solution.length).toBeGreaterThan(80);
    }
    const answers = new Set<string>();
    for (const seed of seeds) {
      const q = graphsTransfer(w.row, seed)!;
      expect(all.has(q.prompt)).toBe(false);
      all.add(q.prompt);
      answers.add(JSON.stringify(q.parts.map((p) => p.answer)));
      expect(q.parts.map((p) => p.id)).toEqual(ids.get(w.row));
      for (const p of q.parts) {
        if (p.choices) {
          expect(p.choices).toContain(p.answer);
          expect(new Set(p.choices).size).toBe(p.choices.length);
        }
        const task = graphsRecovery(w.row, p.id)!;
        expect(task).toBeDefined();
        for (const question of [task.step, task.retry, task.returnTask]) {
          expect(question.choices).toContain(question.answer);
        }
      }
      expect(graphsRecovery(w.row, "other")).toBeUndefined();
    }
    expect(answers.size, w.title).toBe(12);
  }
  expect(graphsTransfer(856, 0)).toBeUndefined();
  expect(graphsRecovery(856, "first")).toBeUndefined();
});

it("varies correct sign positions and never identifies both zeros through the options alone", () => {
  const positions = [new Set<number>(), new Set<number>()];
  for (const seed of seeds) {
    const { parts } = graphsTransfer(855, seed)!;
    for (const [i, part] of parts.slice(2).entries()) {
      const choices = part.choices!;
      positions[i].add(choices.indexOf(String(part.answer)));
      const wrongPair = choices.filter((c) =>
        numbers(c).every((n) => n !== parts[0].answer && n !== parts[1].answer),
      );
      expect(wrongPair.some((c) => c.includes("∪"))).toBe(true);
      expect(wrongPair.some((c) => !c.includes("∪"))).toBe(true);
    }
  }
  for (const group of positions) expect(group.size).toBeGreaterThanOrEqual(4);
});
