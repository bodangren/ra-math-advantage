import { expect, it } from "vitest";
import { rationalTransfer } from "@/lib/precalc/practice/rational-transfer";
import { rationalRecovery } from "@/lib/precalc/practice/rational-recovery";

const seeds = Array.from({ length: 12 }, (_, i) => i);
const key = (row: number, seed: number) => rationalTransfer(row, seed)!.parts.map((p) => p.answer);
const number = (s: string) => Number(s.replace("−", "-").replaceAll(" ", ""));
const end = (x: number) => (x < 0 ? "−∞" : "+∞");

it("keeps twelve distinct rational tasks per row and recovers each part", () => {
  expect(rationalTransfer(877, 0)).toBeUndefined();
  expect(rationalRecovery(883, "left")).toBeUndefined();
  for (const row of [878, 879, 880, 881, 882]) {
    const tasks = seeds.map((i) => rationalTransfer(row, i)!);
    expect(new Set(tasks.map((t) => t.prompt)).size).toBe(12);
    expect(new Set(seeds.map((i) => JSON.stringify(key(row, i)))).size).toBe(12);
    expect(rationalRecovery(row, "unknown")).toBeUndefined();
    for (const t of tasks) {
      expect(t.parts.map((p) => p.id)).toEqual(tasks[0].parts.map((p) => p.id));
      for (const p of t.parts) {
        if (typeof p.answer === "string") expect(p.choices).toContain(p.answer);
        const check = rationalRecovery(row, p.id)!;
        expect(check).not.toHaveProperty("entry");
        const { step, retry, returnTask } = check;
        expect(new Set([step.prompt, retry.prompt, returnTask.prompt]).size).toBe(3);
        expect(Object.keys(returnTask.choiceChecks!).sort()).toEqual(
          returnTask.choices.filter((o) => o !== returnTask.answer).sort(),
        );
      }
    }
  }
});

it.each(seeds)("samples both tails of all three printed expressions %i", (i) => {
  const { prompt } = rationalTransfer(878, i)!;
  const expressions = [...prompt.matchAll(/\((−?\d+)x([²³⁴]?) \+ 1\)\/\(2x² \+ 3\)/g)];
  expect(expressions).toHaveLength(3);
  expect(key(878, i)).toEqual(
    expressions.map(([, a, p]) =>
      [-1e6, 1e6]
        .map((x) => {
          const exponent = ["", "²", "³", "⁴"].indexOf(p) + 1;
          const value = (number(a) * x ** exponent + 1) / (2 * x * x + 3);
          return Math.abs(value) > 100 ? end(value) : String(Math.round(value)).replace("-", "−");
        })
        .join(", "),
    ),
  );
});

it.each(seeds)("checks both original polynomials for zeros and exclusions %i", (i) => {
  const { prompt } = rationalTransfer(879, i)!;
  const [, c, h, p] = prompt.match(/\(x² − (\d+)\)\/\[\(x ([+−] \d+)\)\(x ([+−] \d+)\)\]/)!;
  const inputs = Array.from({ length: 41 }, (_, j) => j - 20);
  const allowed = (x: number) => (x + number(h)) * (x + number(p)) !== 0;
  expect(key(879, i)).toEqual([
    ...inputs.filter((x) => x * x === +c && allowed(x)),
    ...inputs.filter((x) => !allowed(x)),
  ]);
});

it.each(seeds)(
  "tests all intervals and three boundary reasons in the original inequality %i",
  (i) => {
    const q = rationalTransfer(880, i)!;
    const [, s, z, h, h2, p] = q.prompt.match(
      /(−?)\(x ([+−] \d+)\)²\(x ([+−] \d+)\)\/\[\(x ([+−] \d+)\)\(x ([+−] \d+)\)\]/,
    )!;
    expect(h2).toBe(h);
    const xs = [z, h, p].map((v) => -number(v)).sort((a, b) => a - b);
    const f = (x: number) =>
      ((s ? -1 : 1) * (x + number(z)) ** 2 * (x + number(h))) /
      ((x + number(h2)) * (x + number(p)));
    const reasons = xs.map((x) =>
      f(x) === 0
        ? "Include the zero"
        : Number.isNaN(f(x))
          ? "Exclude the hole"
          : "Exclude the vertical asymptote",
    );
    const labels = xs.map((x) => String(x).replace("-", "−"));
    labels.forEach((x, j) => expect(q.parts[j].label).toContain("x = " + x));
    const samples = [xs[0] - 0.5, ...xs.map((x) => x + 0.5)];
    const signs = samples.map((x) => (f(x) > 0 ? "+" : "−"));
    expect(key(880, i).slice(0, 4)).toEqual([...reasons, signs.join(", ")]);
    const { choices, answer } = q.parts[4];
    const matches = choices!.filter((option) => {
      const pieces = option.split(" ∪ ");
      return [...samples, ...xs].every((x) => {
        const included = pieces.some((piece) => {
          if (piece.startsWith("{")) return x === number(piece.slice(1, -1));
          const [lo, hi] = piece.slice(1, -1).replace("∞", "Infinity").split(", ").map(number);
          return lo < x && x < hi;
        });
        return included === (Number.isFinite(f(x)) && f(x) >= 0);
      });
    });
    expect(matches).toEqual([answer]);
  },
);

it("varies all boundary orders and the position of the correct choices", () => {
  const tasks = seeds.map((i) => rationalTransfer(880, i)!.parts);
  expect(
    new Set(
      tasks.map((parts) =>
        parts
          .slice(0, 3)
          .map((p) => p.answer)
          .join("|"),
      ),
    ).size,
  ).toBe(6);
  for (const [j, part] of tasks[0].entries()) {
    const positions = tasks.map((parts) => parts[j].choices!.indexOf(String(parts[j].answer)));
    expect(new Set(positions).size, part.id).toBe(part.choices!.length);
  }
});

it.each(seeds)("factors the printed numerator and compares the denominator powers %i", (i) => {
  const { prompt } = rationalTransfer(881, i)!;
  const [, b, c, a, e, d, g] = prompt.match(
    /\(x² ([+−] \d+)x ([+−] \d+)\)\/\[\(x ([+−] \d+)\)([²³]?)\(x ([+−] \d+)\)([²³]?)\]/,
  )!;
  const roots = [-number(a), -number(d)];
  const counts = roots.map((r, j) => {
    const copies = 1 + ["", "²", "³"].indexOf([e, g][j]);
    const zero = r * r + number(b) * r + number(c) === 0;
    const repeated = zero && 2 * r + number(b) === 0;
    return copies - (repeated ? 2 : zero ? 1 : 0);
  });
  expect(counts.filter((v) => v > 0)).toHaveLength(1);
  expect(key(881, i)).toEqual([
    roots[counts.findIndex((v) => v <= 0)],
    roots[counts.findIndex((v) => v > 0)],
    Math.max(...counts),
  ]);
});

it("requires the numerator to distinguish a hole from a pole with identical denominators", () => {
  for (let i = 0; i < 12; i += 2) {
    const pair = [i, i + 1].map((j) => rationalTransfer(881, j)!);
    expect(pair[0].prompt.split("/")[1]).toBe(pair[1].prompt.split("/")[1]);
    expect(key(881, i).slice(0, 2)).toEqual(
      key(881, i + 1)
        .slice(0, 2)
        .reverse(),
    );
  }
  expect(new Set(seeds.map((i) => key(881, i)[2]))).toEqual(new Set([1, 2]));
});

it.each(seeds)("evaluates both sides of both poles %i", (i) => {
  const q = rationalTransfer(882, i)!;
  const expressions = [...q.prompt.matchAll(/(−?\d+)\/\(x ([+−] \d+)\)(²?)/g)];
  expect(expressions).toHaveLength(2);
  expect(key(882, i)).toEqual(
    expressions.flatMap(([, a, b, p]) =>
      [-0.001, 0.001].map((delta) => {
        const x = -number(b) + delta;
        return end(number(a) / (x + number(b)) ** (p ? 2 : 1));
      }),
    ),
  );
});
