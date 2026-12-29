// @vitest-environment node
import { expect, it } from "vitest";
import { isInLessons } from "@/lib/mastery/questions";
import { checkQuestion, formsOf, publicQuestion, question } from "@/lib/practice/skill-questions";

const roses = "math.us-hs.skill.classify-and-graph-polar-functions";
const others = "math.us-hs.skill.graph-limacons-cardioids-and-polar-circles";

/** Recover the equation from the givens, including the inverse questions. */
function curve(prompt: string) {
  const text = prompt.replaceAll("−", "-");
  const rose = /has (\d+) petals. Each petal has length (\d+)/.exec(text);
  if (rose) {
    const count = Number(rose[1]);
    const trig = text.includes("positive x-axis") ? Math.cos : Math.sin;
    const n = count % 2 ? count : count / 2;
    return { n, r: (t: number) => Number(rose[2]) * trig(n * t) };
  }
  const known = Array.from(text.matchAll(/, [xy] = (-?\d+(?:\.\d+)?)/g), (m) => Number(m[1]));
  if (known.length) {
    const [u, v] = known;
    if (known.length === 1) return { n: 1, r: () => 2 * u };
    const trig = text.includes("cos θ") ? Math.cos : Math.sin;
    // Each given coordinate is r times 1/2 or −1/2.
    return { n: 1, r: (t: number) => u - v + 2 * (u + v) * trig(t) };
  }
  const [, offset, scale, wave, frequency] =
    /r=(?:(\d+)(?=[+-]))?([+-]?\d+)(cos|sin)\(?(\d*)θ/.exec(text.replaceAll(" ", ""))!;
  const trig = wave === "sin" ? Math.sin : Math.cos;
  const n = Number(frequency || 1);
  return { n, r: (t: number) => Number(offset || 0) + Number(scale) * trig(n * t) };
}

function radians(angle: string) {
  if (angle === "0") return 0;
  const [, numerator, denominator] = /^(\d*)π(?:\/(\d+))?$/.exec(angle)!;
  return (Math.PI * Number(numerator || 1)) / Number(denominator || 1);
}

it.each([roses, others])("requires signed radii for every graph in %s", (id) => {
  const excluded: number[] = [];
  const graphs = new Set<string>();
  for (let form = 0; form < formsOf(id); form++) {
    if (isInLessons(id, form)) excluded.push(form);
    const { prompt, fields, chart } = publicQuestion(id, form)!;
    expect(chart?.kind).toBe("polar");
    expect(prompt).toContain("signed");
    expect(prompt).toContain("radians");
    const { n, r } = curve(prompt);
    const inverse = id === roses && form % 3 === 2;
    const part = /only the part for (\S+) ≤ θ ≤ (\S+)\./.exec(prompt);
    const quarter = Math.PI / (2 * n);
    const start = part ? Math.round(radians(part[1]) / quarter) : 0;
    const end = part
      ? Math.round(radians(part[2]) / quarter)
      : prompt.includes("constant r")
        ? 0
        : 3;
    const indices = Array.from({ length: end - start + 1 }, (_, i) => i + start);
    expect(chart).toEqual({
      kind: "polar",
      inputStart: 0,
      points:
        indices.length === 2
          ? [
              [start, 0],
              [end, 0],
              [start + (Math.abs(r(start * quarter)) < 1e-8 ? 1 : 2) / 3, 0],
            ]
          : indices.map((h) => [h, 0]),
      ...(inverse ? {} : { turns: n }),
      ...(part && { partial: true }),
      description: expect.stringMatching(/^[^0-9]+$/),
    });
    const answers = question(id, form)!.fields.map(([, key]) => String(key));
    const labels = fields.filter(({ label }) => label.startsWith("r at θ = "));
    expect(labels).toHaveLength(indices.length === 2 ? 3 : indices.length);
    for (const [i, { label }] of labels.entries()) {
      const angle = label.slice("r at θ = ".length);
      const theta = inverse ? i * quarter : radians(angle);
      if (inverse) expect(angle).toBe(["0", "π/(2n)", "π/n", "3π/(2n)"][i]);
      if (i < indices.length) expect(theta).toBeCloseTo(indices[i] * quarter, 10);
      else {
        expect(theta).toBeGreaterThan(start * quarter);
        expect(theta).toBeLessThan(end * quarter);
      }
      expect(Number(answers[i])).toBeCloseTo(r(theta), 10);
      const wrong = answers.with(i, String(Number(answers[i]) + 1));
      expect(checkQuestion(id, form, wrong)?.correct?.[i]).toBe(false);
    }
    if (inverse) expect(answers[5]).toBe(String(n));
    const radii = answers.slice(0, labels.length);
    if (id === roses) expect(radii.some((v) => Number(v) < 0)).toBe(true);
    const unsigned = [
      ...radii.map((v) => String(Math.abs(Number(v)))),
      ...answers.slice(labels.length),
    ];
    if (radii.some((v) => Number(v) < 0))
      expect(checkQuestion(id, form, unsigned)?.correct).toContain(false);
    expect(checkQuestion(id, form, answers.slice(labels.length))).toBeNull();
    expect(checkQuestion(id, form, answers)?.correct).toEqual(answers.map(() => true));
    graphs.add(JSON.stringify([n, start, end, radii]));
  }
  expect(graphs.size).toBe(60);
  expect(excluded).toEqual(id === roses ? [16, 28, 38, 41, 46, 49] : [1, 2, 14, 24, 26, 36, 41]);
});
