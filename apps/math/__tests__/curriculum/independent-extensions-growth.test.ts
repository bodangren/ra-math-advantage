// @vitest-environment node
import { expect, it } from "vitest";
import { growthExtensions } from "@/curriculum/im3/independent-extensions-growth";
import { lesson64Examples } from "@/curriculum/im3/lesson-6-4-revised";
import { lesson65Examples } from "@/curriculum/im3/lesson-6-5-revised";
import { laterChecks } from "@/lib/activities/later-checks";
import {
  gradeLesson11Practice,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";

function check(key: string, parent: number, entries: (string | number)[]) {
  const { after, practice } = growthExtensions[key];
  const lesson = key.split("-")[0];
  const source = (lesson === "6.4" ? lesson64Examples : lesson65Examples)[parent - 1].independent;
  expect(after).toBe(parent);
  const ids = practice.fields.map(({ id }) => id);
  expect(ids).toEqual(source.fields.map((f) => f.id));
  expect(ids).toEqual(Object.keys(laterChecks[lesson + "-" + parent]));
  expect(ids).toHaveLength(entries.length);
  const props = publicLesson11Practice(practice);
  expect(JSON.stringify(props)).not.toMatch(
    /"answer"\s*:|#\d|Worksheet|Bacteria|Culture|Carbon-14|6000/,
  );
  expect(props.prompt).not.toBe(source.prompt);
  const answers = Object.fromEntries(ids.map((id, i) => [id, String(entries[i])]));
  const missed = (changes: Record<string, unknown>) =>
    gradeLesson11Practice(practice, { ...answers, ...changes }, true)
      .filter((p) => !p.isCorrect)
      .map((p) => p.partId);
  expect(missed({})).toEqual([]);
  for (const id of ids) expect(missed({ [id]: "999999" })).toEqual([id]);
  return { missed, ids, props };
}

it.each([
  [8, 2, 3, 4, 3, 5, 3],
  [9, 5, 5, 3, 4, 3, 5],
])("requires the power, quotient and product steps in 6.4-%i", (example, a, p, q, b, r, s) => {
  const u = "(1/" + a + ")^" + p;
  const v = "(1/" + a * a + ")^" + q;
  const w = "(1/" + b + ")^" + r;
  const z = b + "^" + s;
  const result = b ** (s - r);
  const { missed, ids } = check("6.4-" + example, 3, [
    "ln(" + u + ")-ln(" + v + ")",
    "ln(" + u + "/" + v + ")",
    "ln(" + a ** (2 * q - p) + ")",
    "ln(" + z + ")+ln(" + w + ")",
    "ln(" + z + "*" + w + ")",
    "ln(" + (result < 1 ? "1/" + 1 / result : result) + ")",
  ]);
  expect(
    missed({
      [ids[0]]: p + "ln(1/" + a + ")-" + q + "ln(1/" + a * a + ")=ln(" + u + ")-ln(" + v + ")",
      [ids[4]]: "ln(" + w + "*" + z + ")",
    }),
  ).toEqual([]);
  expect(
    missed({ [ids[1]]: "ln(" + v + "/" + u + ")", [ids[4]]: "ln(" + w + "/" + z + ")" }),
  ).toEqual([ids[1], ids[4]]);
});

it("checks the exact inverse step before the four-place decimal in 6.4-10", () => {
  const { missed, ids } = check("6.4-10", 4, [
    "ln(72)=5x",
    "x=(ln(72))/5",
    (Math.log(72) / 5).toFixed(4),
  ]);
  expect(missed({ [ids[0]]: "5x = ln(72)", [ids[1]]: "x=ln(72)/5" })).toEqual([]);
  expect(missed({ [ids[1]]: "x=ln(72/5)", [ids[2]]: "0.8554" })).toEqual([ids[1], ids[2]]);
});

it.each([
  [4, 60, 120, 8, 30, 0.10906, 400],
  [5, 75, 225, 20, 25, 0.09039, 350],
])(
  "checks both sides of the strict crossing and the rate precision in 6.5-%i",
  (number, a, end, duration, b, h, target) => {
    const factor = end / a;
    const k = Math.log(factor) / duration;
    const exact = "ln(" + factor + ")/" + duration;
    const rate = k.toFixed(9);
    const model = a + "e^((" + exact + ")*t)";
    const second = b + "e^(" + h + "t)";
    const aAt = (t: number) => a * factor ** (t / duration);
    const bAt = (t: number) => b * Math.exp(h * t);
    const time = Math.log(target / a) / k;
    const crossing = Math.log(a / b) / (h - k);
    expect(aAt(30.9)).toBeGreaterThan(bAt(30.9));
    expect(aAt(31)).toBeLessThan(bAt(31));
    expect(aAt(crossing)).toBeCloseTo(bAt(crossing), 9);
    const { missed, ids, props } = check("6.5-" + number, 1, [
      end + "=" + a + "e^(" + duration + "k)",
      "k=" + exact,
      rate,
      "A(t)=" + model,
      model + "=" + target,
      time.toFixed(4),
      model + "<" + second,
      "ln(" + a + "/" + b + ")/(" + h + "-" + exact + ")<t",
      crossing.toFixed(4),
      ...[30.9, 31].flatMap((t) => [aAt(t).toFixed(3), bAt(t).toFixed(3)]),
    ]);
    expect(props.fields!.map((f) => f.label).join(" ")).toContain(String(target));
    expect(missed({ [ids[2]]: String(k) })).toEqual([ids[2]]);
    const decimal = a + "e^(" + rate + "t)";
    expect(
      missed({
        [ids[0]]: a + "e^(" + duration + "*k)=" + end,
        [ids[1]]: "k=ln(" + end + "/" + a + ")/" + duration,
        [ids[3]]: "A(t)=" + decimal,
        [ids[4]]: target + "=" + decimal,
        [ids[6]]: second + ">" + decimal,
        [ids[7]]: "t>ln(" + b + "/" + a + ")/(" + rate + "-" + h + ")",
      }),
    ).toEqual([]);
    expect(
      missed({
        [ids[2]]: (Number(rate) + 1e-9).toFixed(9),
        [ids[6]]: second + ">=" + model,
        [ids[7]]: "t>=ln(" + a + "/" + b + ")/(" + h + "-" + exact + ")",
        [ids[8]]: crossing.toFixed(3),
        [ids[10]]: aAt(30.9).toFixed(3),
      }),
    ).toEqual([ids[2], ids[6], ids[7], ids[8], ids[10]]);
  },
);

it("checks the rounded age, adjacent half-lives and actual retention after rounding in 6.5-6", () => {
  const age = Math.round(-12 * Math.log2(0.19));
  const percent = (100 * 2 ** (-age / 12)).toFixed(1);
  const { missed, ids } = check("6.5-6", 3, [
    "0.19=e^(-ln(2)*t/12)",
    "t=-12*ln(0.19)/ln(2)",
    age,
    24,
    36,
    percent + "%",
  ]);
  expect(
    missed({
      [ids[0]]: "e^(-(ln(2)/12)t)=0.19",
      [ids[1]]: "t=ln(0.19)/(-ln(2)/12)",
      [ids[5]]: percent,
    }),
  ).toEqual([]);
  expect(missed({ [ids[1]]: "t=12*ln(0.19)/ln(2)", [ids[3]]: 12, [ids[5]]: "19%" })).toEqual([
    ids[1],
    ids[3],
    ids[5],
  ]);
});
