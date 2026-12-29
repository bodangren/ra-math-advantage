export type Field = [label: string, answer: number | string, choices?: string[]];
export type Chart = {
  kind:
    | "curve"
    | "scatter"
    | "histogram"
    | "angle"
    | "wave"
    | "space"
    | "polygon"
    | "steps"
    | "rays"
    | "pieces"
    | "polar";
  points: [number, number][];
  description: string;
  inputStart?: number;
  split?: number;
  comparison?: [number, number][];
  given?: [number, number];
  pieces?: { middle: number; end?: number };
  turns?: number;
  partial?: boolean;
};
export function q(prompt: string, fields: Field[], hint: string, chart?: Chart) {
  return { prompt, fields, hint, chart };
}
export function choice(label: string, correct: string, ...others: string[]): Field {
  return [label, correct, [correct, ...others].sort()];
}
export function yes(label: string, pass: boolean): Field {
  return [label, pass ? "Yes" : "No", ["Yes", "No"]];
}
export const round = (x: number, places = 2) => Number(x.toFixed(places));
export function samples(
  start: number,
  stop: number,
  steps: number,
  fn: (x: number) => number,
): [number, number][] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const x = start + ((stop - start) * i) / steps;
    return [round(x, 5), round(fn(x), 5)];
  });
}
export function parabola(h: number, k: number, sign = -1): Chart {
  return {
    kind: "curve",
    points: samples(h - 3, h + 3, 60, (x) => k + sign * (x - h) ** 2),
    description: `A parabola through (${h - 2}, ${k + 4 * sign}), (${h}, ${k}) and (${h + 2}, ${k + 4 * sign}). Both arms continue beyond the window.`,
  };
}
export function sign(label: string, n: number): Field {
  return choice(label, n > 0 ? "Positive" : "Negative", n > 0 ? "Negative" : "Positive", "Zero");
}
export function graphInputs(
  xs: number[],
  ys: number[],
  label: string,
  kind: "scatter" | "wave" = "scatter",
): Chart {
  return { kind, points: xs.map((x, i) => [x, ys[i]]), description: label, inputStart: 0 };
}

export type Family = (form: number) => { task: ReturnType<typeof q>; bridge: ReturnType<typeof q> };
