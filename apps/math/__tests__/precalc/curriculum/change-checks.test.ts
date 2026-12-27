import { expect, it } from "vitest";
import {
  PRECALCULUS_PILOT_NODE_ID as intervals,
  PRECALCULUS_PHYSICAL_CONTEXT_NODE_ID as physical,
  PRECALCULUS_TOPIC_12_NODE_ID as table,
  PRECALCULUS_TOPIC_12_GRAPH_AVERAGE_RATE_NODE_ID as graph,
  PRECALCULUS_TOPIC_12_NEGATIVE_RATE_CONTEXT_NODE_ID as model,
  PRECALCULUS_TOPIC_12_QUADRATIC_NEGATIVE_RATE_INTERVAL_NODE_ID as quadratic,
} from "@/lib/precalc/learning-evidence/precalc-pilot";
import checks from "@/curriculum/precalc/skill-checks/change.json";

const stages = ["entry", "return", "confirmation"] as const;
const signed = (value: number) => String(value).replace("-", "−");
const interval = (a: number, b: number) => `[${a},${b}]`;

it("matches the six course skills to distinct written checks in the shared graph", () => {
  const prompts = new Set<string>();
  for (const [id, row] of [
    [intervals, 856],
    [physical, 857],
    [table, 858],
    [graph, 860],
    [quadratic, 861],
    [model, 863],
  ] as const) {
    expect(checks[id].row).toBe(row);
    expect(checks[id].lesson).toBe("Topic " + id.split(".").slice(3, 5).join("."));
    for (const stage of stages) prompts.add(checks[id][stage].prompt);
  }
  expect(prompts.size).toBe(18);
});

it.each(stages)("reads the plotted vertices and combines consecutive segments for %s", (stage) => {
  const { prompt, solution, graph: g } = checks[intervals][stage];
  const runs: { sign: number; start: number; end: number }[] = [];
  for (const [i, [x, y]] of g.points.entries()) {
    expect(prompt).toContain(`(${x},${y})`);
    if (!i) continue;
    const [a, b] = g.points[i - 1];
    expect(x).toBeGreaterThan(a);
    const sign = Math.sign(y - b);
    const previous = runs.at(-1);
    if (previous?.sign === sign) previous.end = x;
    else runs.push({ sign, start: a, end: x });
  }
  for (const sign of [1, -1, 0]) {
    const ranges = runs.filter((r) => r.sign === sign).map((r) => interval(r.start, r.end));
    const label = sign === 1 ? "Increasing" : sign === -1 ? "Decreasing" : "Constant";
    expect(solution).toContain(label + " on " + ranges.join(" and ") + ".");
  }
});

it.each(stages)("calculates water height from the volume in each section for %s", (stage) => {
  const { prompt, solution } = checks[physical][stage];
  const [flow, base, low, top, high, choice] = {
    entry: [60, 15, 8, 30, 6, "B"],
    return: [72, 36, 6, 12, 12, "A"],
    confirmation: [90, 30, 9, 45, 10, "B"],
  }[stage] as [number, number, number, number, number, string];
  const t = (low * base) / flow;
  const end = t + (high * top) / flow;
  expect(prompt).toContain(`${flow} cm³/s`);
  expect(prompt).toContain(`${low} cm high with a horizontal area of ${base} cm²`);
  expect(prompt).toContain(`${high} cm high with a horizontal area of ${top} cm²`);
  const line = `Graph ${choice} joins (0,0), (${t},${low}) and (${end},${low + high}).`;
  expect(prompt).toContain(line);
  expect(solution).toContain("Graph " + choice);
  expect(solution).toContain(`${flow / base} cm/s`);
  expect(solution).toContain(`${flow / top} cm/s`);
  expect(solution).toContain(`(${end},${low + high})`);
});

it.each(stages)(
  "distinguishes the greatest increase from the fastest average increase for %s",
  (stage) => {
    const { prompt, solution } = checks[table][stage];
    const [times, values] = prompt
      .split("\n")
      .slice(1, 3)
      .map((line) => line.split("|").slice(1).map(Number));
    expect(times).toHaveLength(4);
    const changes = values.slice(1).map((v, i) => v - values[i]);
    const rates = changes.map((d, i) => d / (times[i + 1] - times[i]));
    expect(rates.filter((r) => r > 0).length).toBeGreaterThanOrEqual(2);
    const fastest = rates.indexOf(Math.max(...rates));
    expect(fastest).not.toBe(changes.indexOf(Math.max(...changes)));
    expect(solution).toContain(rates.map(signed).join(", "));
    expect(solution).toContain(interval(times[fastest], times[fastest + 1]));
  },
);

it.each(stages)("uses endpoints across several graph segments for %s", (stage) => {
  const { prompt, solution, graph: g } = checks[graph][stage];
  for (const [x, y] of g.points) expect(prompt).toContain(`(${x},${y})`);
  const first = g.points[0],
    last = g.points.at(-1)!;
  const rate = (last[1] - first[1]) / (last[0] - first[0]);
  expect(solution).toContain(
    signed(rate) +
      " " +
      g.yLabel.split("(")[1].slice(0, -1) +
      "/" +
      g.xLabel.split("(")[1].slice(0, -1),
  );
  expect(g.points.some((p, i) => i > 0 && (p[1] - g.points[i - 1][1]) * rate < 0)).toBe(true);
});

it.each(stages)(
  "uses the opening direction and vertex to select the decreasing branch for %s",
  (stage) => {
    const { prompt, solution } = checks[quadratic][stage];
    const [a, b, left, right] = {
      entry: [1, -6, -2, 6],
      return: [-2, -8, -6, 4],
      confirmation: [2, 10, -5, 2],
    }[stage];
    const vertex = -b / (2 * a);
    expect(prompt).toContain(signed(left) + " ≤ x ≤ " + right);
    expect(solution).toContain("x = " + signed(vertex));
    const branch = a > 0 ? [left, vertex] : [vertex, right];
    expect(solution).toContain(`[${signed(branch[0])},${signed(branch[1])}]`);
    for (let x = left; x < right; x += 0.5) {
      const change = a * ((x + 0.5) ** 2 - x ** 2) + b * 0.5;
      expect(change < 0).toBe(x >= branch[0] && x < branch[1]);
    }
  },
);

it.each(stages)("models a decreasing quantity through exhaustion for %s", (stage) => {
  const { prompt, solution } = checks[model][stage];
  const [initial, rate] = { entry: [48, 3], return: [126, 7], confirmation: [160, 8] }[stage];
  expect(prompt).toContain(String(initial));
  expect(prompt).toContain(String(rate));
  expect(solution).toContain(`y = ${initial} − ${rate}x`);
  expect(solution).toContain(`0 ≤ x ≤ ${initial / rate}`);
  expect(solution).toContain(signed(-rate));
});
