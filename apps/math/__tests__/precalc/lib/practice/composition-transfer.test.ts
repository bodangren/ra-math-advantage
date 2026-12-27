import { expect, it } from "vitest";
import { compositionTransfer } from "@/lib/precalc/practice/composition-transfer";
import { compositionRecovery } from "@/lib/precalc/practice/composition-recovery";
import written from "@/curriculum/precalc/skill-checks/composition.json";

const seeds = Array.from({ length: 12 }, (_, i) => i);
const nums = (s: string) =>
  [...s.replaceAll("−", "-").replaceAll("- ", "-").matchAll(/-?\d+/g)].map((m) => Number(m[0]));

it.each(seeds)(
  "evaluates each order, checks every coefficient and tests the domain on either side %i",
  (seed) => {
    const { prompt, parts } = compositionTransfer(899, seed)!;
    const [c, zero, m, n] = nums(prompt);
    const [x] = nums(parts[0].label);
    expect(zero).toBe(0);
    expect(nums(parts[1].label)).toEqual([x]);
    const f = (t: number) => t ** 2 + c;
    const g = (t: number) => m * t + n;
    expect(x).toBeGreaterThanOrEqual(0);
    expect(g(x)).toBeGreaterThanOrEqual(0);
    const [forward, reverse, middle, constant, domain] = parts.map((p) => p.answer);
    expect(forward).toBe(f(g(x)));
    expect(reverse).toBe(g(f(x)));
    expect(forward).not.toBe(reverse);
    for (const z of [-1, 0, 1, 4])
      expect(m * m * z * z + Number(middle) * z + Number(constant)).toBe(f(g(z)));
    const boundary = -n / m;
    expect(domain).toBe("x " + (m > 0 ? "≥" : "≤") + " " + String(boundary).replace("-", "−"));
    expect(g(boundary)).toBe(0);
    expect(g(boundary + 1) >= 0).toBe(String(domain).includes("≥"));
  },
);

it.each(seeds)(
  "reconstructs the rational rule with the requested inner coefficient and original domain %i",
  (seed) => {
    const { prompt, parts } = compositionTransfer(900, seed)!;
    const [a, c, b, d] = nums(prompt);
    const [p, q, k, excluded, check] = parts.map((v) => Number(v.answer));
    expect(c * excluded + b).toBe(0);
    expect(excluded + p).toBe(0);
    const inputs = [excluded - 3, excluded - 1, excluded + 1, excluded + 2];
    for (const x of inputs) expect(q / (x + p) ** 2 + k).toBeCloseTo(a / (c * x + b) ** 2 + d, 10);
    const [x] = nums(parts[4].label);
    expect(check).toBe(a / (c * x + b) ** 2 + d);
  },
);

it.each(seeds)(
  "reflects the vertex, swaps the domain and range, and checks the proposed branch %i",
  (seed) => {
    const { prompt, parts } = compositionTransfer(901, seed)!;
    const [opposite, k, h] = nums(prompt);
    expect(opposite).toBe(-h);
    const direction = prompt.includes("≥") ? 1 : -1;
    const [branch, domain, vertex, value, verify] = parts.map((p) => p.answer);
    expect(branch).toBe(direction > 0 ? "Plus" : "Minus");
    expect(domain).toBe("x ≥ " + k);
    expect(vertex).toBe("(" + k + ", " + h + ")");
    const f = (z: number) => (z - h) ** 2 + k;
    expect((Number(value) - h) * direction).toBeGreaterThan(0);
    expect(f(Number(value))).toBe(nums(parts[3].label).at(-1));
    const [start, end, z] = nums(parts[4].label);
    expect(start).toBe(h);
    expect(end).toBe(-k);
    expect((z - h) * direction).toBeGreaterThan(0);
    expect(verify).toBe(h + (parts[4].label.includes("+") ? 1 : -1) * Math.sqrt(f(z) - k));
    const proof = parts[4].feedback;
    expect(proof).toContain("x " + (direction > 0 ? "≥ " : "≤ ") + h);
    expect(proof).toContain("t ≥ " + k);
    expect(proof).toContain(
      "G(f(x)) = " + h + (direction > 0 ? " + " : " − ") + "|x − " + h + "| = x",
    );
    expect(proof).toContain("f(G(t)) = t");
    expect(proof.includes("wrong branch")).toBe(verify !== z);
  },
);

it("varies domains, inverse branches and valid and invalid inverse proposals", () => {
  const values = (row: number, i: number) =>
    seeds.map((s) => compositionTransfer(row, s)!.parts[i]);
  expect(new Set(values(899, 4).map((p) => String(p.answer).split(" ")[1]))).toEqual(
    new Set(["≤", "≥"]),
  );
  for (const i of [1, 2]) {
    const parts = values(901, i);
    expect(new Set(parts.map((p) => p.choices!.indexOf(String(p.answer)))).size).toBe(
      parts[0].choices!.length,
    );
  }
  expect(new Set(values(901, 0).map((p) => p.answer))).toEqual(new Set(["Plus", "Minus"]));
  expect(new Set(values(901, 4).map((p) => p.answer === nums(p.label).at(-1)))).toEqual(
    new Set([true, false]),
  );
});
it("keeps all tasks distinct and gives every scored error a check, retry and return", () => {
  const ids = new Map([
    [899, ["forward", "reverse", "middle", "constant", "domain"]],
    [900, ["shift", "scale", "outside", "excluded", "check"]],
    [901, ["branch", "domain", "vertex", "value", "verify"]],
  ]);
  const prompts = new Set<string>();
  const checks = new Set<string>();
  expect(Object.values(written).map((x) => x.row)).toEqual([...ids.keys()]);
  for (const w of Object.values(written)) {
    expect(w.lesson).toBe(w.row === 901 ? "Topic 2.8" : "Topic 2.7");
    for (const stage of [w.entry, w.return, w.confirmation]) {
      prompts.add(stage.prompt);
      expect(stage.solution.length).toBeGreaterThan(80);
    }
    const vectors = new Set<string>();
    for (const seed of seeds) {
      const q = compositionTransfer(w.row, seed)!;
      prompts.add(q.prompt);
      vectors.add(JSON.stringify(q.parts.map((p) => p.answer)));
      expect(q.parts.map((p) => p.id)).toEqual(ids.get(w.row));
      for (const p of q.parts) {
        expect(p.feedback.length).toBeGreaterThan(25);
        if (p.choices) {
          expect(p.choices).toContain(p.answer);
          expect(new Set(p.choices).size).toBe(p.choices.length);
        } else expect(Number.isFinite(p.answer)).toBe(true);
        const c = compositionRecovery(w.row, p.id)!;
        checks.add(c.title);
        for (const stage of [c.step, c.retry, c.returnTask])
          expect(stage.choices).toContain(stage.answer);
        expect(Object.keys(c.returnTask.choiceChecks!).sort()).toEqual(
          c.returnTask.choices.filter((x) => x !== c.returnTask.answer).sort(),
        );
      }
    }
    expect(vectors.size).toBe(12);
    expect(compositionRecovery(w.row, "bad")).toBeUndefined();
  }
  expect(prompts.size).toBe(45);
  expect(checks.size).toBe(11);
  expect(compositionRecovery(902, "domain")).toBeUndefined();
  expect(compositionTransfer(902, 0)).toBeUndefined();
});
