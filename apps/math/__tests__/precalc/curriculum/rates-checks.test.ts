import { expect, it } from "vitest";
import {
  PRECALCULUS_TOPIC_12_POINTWISE_COMPARISON_NODE_ID as order,
  PRECALCULUS_TOPIC_12_POINTWISE_LEAST_RATE_NODE_ID as least,
  PRECALCULUS_TOPIC_13_RATE_PATTERN_CLASSIFICATION_NODE_ID as patterns,
  PRECALCULUS_TOPIC_13_CONCAVITY_NODE_ID as bend,
  PRECALCULUS_TOPIC_14_RATE_SIGN_AND_TREND_NODE_ID as trend,
  PRECALCULUS_TOPIC_14_POLYNOMIAL_EXTREMA_NODE_ID as extrema,
} from "@/lib/precalc/learning-evidence/precalc-pilot";
import checks from "@/curriculum/precalc/skill-checks/rates.json";

const forms = ["entry", "return", "confirmation"] as const;
const differences = (values: number[]) => values.slice(1).map((v, i) => v - values[i]!);
const signed = (value: number) => String(value).replace("-", "−");
const list = (values: number[]) => values.map(signed).join(", ");
function slopes(points: number[][]) {
  return points.slice(1).map(([x, y], i) => (y! - points[i]![1]!) / (x! - points[i]![0]!));
}
it("keeps all six keys on their own skills and separates the 18 questions", () => {
  const prompts = new Set<string>();
  for (const [id, row] of [
    [order, 859],
    [least, 862],
    [patterns, 864],
    [bend, 865],
    [trend, 866],
    [extrema, 640],
  ] as const) {
    expect(checks[id].row).toBe(row);
    expect(checks[id].lesson).toBe("Topic " + id.split(".").slice(3, 5).join("."));
    for (const form of forms) prompts.add(checks[id][form].prompt);
  }
  expect(prompts.size).toBe(18);
});

it.each(forms)("computes signed tangent slopes from the endpoints on %s", (form) => {
  for (const id of [order, least] as const) {
    const { prompt, solution } = checks[id][form];
    const lines = [...prompt.matchAll(/([A-D]) joins \((\d+), (\d+)\) to \((\d+), (\d+)\)/g)];
    const slopes = lines.map(([, label, x, y, u, v]) => ({
      label,
      slope: (Number(v) - Number(y)) / (Number(u) - Number(x)),
    }));
    expect(slopes.length).toBe(id === order ? 3 : 4);
    expect(new Set(slopes.map((p) => p.slope)).size).toBe(slopes.length);
    for (const { label, slope } of slopes)
      expect(solution).toContain(label + " = " + signed(slope));
    const ranked = slopes.sort((a, b) => a.slope - b.slope).map((p) => p.label);
    expect(solution).toContain(id === order ? ranked.join(", ") : "least rate is at " + ranked[0]);
  }
});

it.each(forms)("checks equal spacing and both differences for each table on %s", (form) => {
  for (const id of [patterns, bend] as const) {
    const { prompt, solution } = checks[id][form];
    const [inputs, ...outputs] = [...prompt.matchAll(/(?:Inputs|[A-C]) = ([−\d, ]+)/g)].map((m) =>
      m[1]!.split(", ").map((n) => Number(n.replace("−", "-"))),
    );
    expect(outputs.length).toBe(id === patterns ? 3 : 1);
    const widths = differences(inputs!);
    expect(new Set(widths).size).toBe(1);
    expect(widths[0]).toBeGreaterThan(0);
    for (const [i, ys] of outputs.entries()) {
      expect(ys.length).toBe(5);
      expect(ys.length).toBe(inputs!.length);
      const rates = differences(ys).map((rise, k) => rise / widths[k]!);
      const changes = differences(rates);
      const model = changes.every((n) => n === 0)
        ? "a linear model"
        : new Set(changes).size === 1
          ? "a quadratic model"
          : "neither";
      const direction = changes.every((n) => n > 0)
        ? "a concave up model"
        : changes.every((n) => n < 0)
          ? "a concave down model"
          : "neither";
      expect(solution).toContain("ABC"[i] + " has rates " + list(rates));
      expect(solution).toContain("ABC"[i] + " fits " + (id === patterns ? model : direction));
    }
  }
});

it.each(forms)("checks plotted coordinates, rate trends and all extrema on %s", (form) => {
  for (const id of [trend, extrema] as const) {
    const { graph, prompt, solution } = checks[id][form];
    const points = graph.points;
    const values = points.map((p) => p[1]!);
    for (const [i, p] of points.entries()) {
      expect(prompt).toContain("(" + p.join(", ") + ")");
      expect(p[0]).toBeGreaterThan(i ? points[i - 1]![0]! : -1);
      expect(p[0]).toBeLessThanOrEqual(6);
      expect(p[1]).toBeGreaterThanOrEqual(0);
      expect(p[1]).toBeLessThanOrEqual(60);
      expect(p[1]! % 10).toBe(0);
    }
    if (id === trend) {
      const rates = slopes(points);
      expect(solution).toContain(list(rates));
      expect(rates.every((r) => r > 0) || rates.every((r) => r < 0)).toBe(true);
      expect(solution).toContain(rates.every((r) => r > 0) ? "positive" : "negative");
      expect(differences(rates).every((r) => r > 0) || differences(rates).every((r) => r < 0)).toBe(
        true,
      );
      expect(solution).toContain(
        differences(rates).every((r) => r > 0) ? "increasing" : "decreasing",
      );
    } else {
      for (const [i, p] of points.entries()) {
        const y = values[i]!;
        const mark = "(" + p.join(", ") + ")";
        if (y > values[i - 1]! && y > values[i + 1]!) expect(solution).toContain("peak at " + mark);
        if (y < values[i - 1]! && y < values[i + 1]!)
          expect(solution).toContain("valley at " + mark);
        if (y === Math.max(...values)) expect(solution).toContain("absolute maximum at " + mark);
        if (y === Math.min(...values)) expect(solution).toContain("absolute minimum at " + mark);
      }
    }
  }
});

it("limits supplied tangent evidence and contrasts a local peak with a higher endpoint", () => {
  for (const node of [least, order] as const)
    expect(checks[node].criteria).toContain("locate a tangent");
  expect(checks[extrema].check).toContain("rises again");
});
