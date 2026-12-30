// @vitest-environment node
import { expect, it } from "vitest";
import { isInLessons } from "@/lib/mastery/questions";
import { checkQuestion, formsOf, publicQuestion, question } from "@/lib/practice/skill-questions";

const id = "math.us-hs.skill.graph-piecewise-defined-functions-and-step-functions-greates";

it("requires both step heights and both boundary choices in IM1 4.6 and IM2 8.6", () => {
  const excluded: number[] = [];
  for (let form = 0; form < formsOf(id); form++) {
    if (isInLessons(id, form)) excluded.push(form);
    const { prompt, chart } = publicQuestion(id, form)!;
    expect(chart).toMatchObject({ kind: "steps", inputStart: 0 });
    const [[left], [right]] = chart!.points;
    const c = left + 0.5;
    expect(chart!.points).toEqual([
      [c - 0.5, 0],
      [c + 0.5, 0],
    ]);

    // Evaluate the printed rule at both midpoints and at their common boundary.
    const text = prompt.replaceAll("−", "-").replaceAll(" ", "");
    const [, a, minus, shift, constant] =
      /g\(x\)=(-?(?:\(1\/2\)|\d+)?)⌊(-?)x([+-]\d+)?⌋([+-]\d+)?/.exec(text)!;
    const scale = a === "(1/2)" ? 0.5 : Number(a === "-" ? "-1" : a || 1);
    const g = (x: number) =>
      scale * Math.floor((minus ? -x : x) + Number(shift || 0)) + Number(constant || 0);
    const window = /for(-?\d+)≤x[<≤](-?\d+)/.exec(text);
    if (window) {
      expect(c).toBe(Number(window[1]) + 1);
      expect(c + 1).toBeLessThan(Number(window[2]));
    }
    const rental = /if0<x≤(\d+)/.exec(text);
    if (rental) expect(c).toBe(Number(rental[1]));
    const closed = g(c) === g(left) ? "Left" : "Right";
    const piece = /if(?:0<)?x≤/.test(text) ? "Left" : text.includes("ifx≥") ? "Right" : "Neither";
    const [, leftRule, split, rightRule] =
      /f\(x\)=([^i]+)if(?:0<)?x[<≤](-?\d+),andf\(x\)=([^i]+)if/.exec(
        text.replaceAll("dollars", ""),
      )!;
    const value = (rule: string, x: number) => {
      const [, m, b] = /^(-?(?:\(1\/2\)|\d*))x([+-]\d+(?:\/2)?)?$/.exec(rule)!;
      const [n, d = 1] = (b || "0").split("/").map(Number);
      return Number(m === "-" ? -1 : m.replace("(1/2)", "0.5") || 1) * x + n / d;
    };
    const middle = Number(split);
    const end = rental
      ? Number(/for more than 0 hours and at most (\d+) hours/.exec(prompt)![1])
      : undefined;
    expect(chart!.pieces).toEqual(end ? { middle, end } : { middle });
    const extra = [value(leftRule, end ? 0 : middle - 1), value(rightRule, end ?? middle + 1)].map(
      String,
    );
    const rest = question(id, form)!
      .fields.slice(8)
      .map(([, key]) => String(key));
    const work = [
      String(g(left)),
      String(g(right)),
      closed,
      piece,
      String(value(leftRule, middle)),
      String(value(rightRule, middle)),
      ...extra,
      ...rest,
    ];
    const check = (answers: string[]) => checkQuestion(id, form, answers);
    expect(check(rest)).toBeNull();
    expect(check(work)?.correct).toEqual(work.map(() => true));
    expect(check(work.with(6, String(Number(work[6]) + 1)))?.correct?.[6]).toBe(false);
    expect(check([work[1], work[0], ...work.slice(2)])?.correct?.slice(0, 2)).toEqual([
      false,
      false,
    ]);
    work[2] = closed === "Left" ? "Right" : "Left";
    work[3] = piece === "Left" ? "Right" : "Left";
    expect(check(work)?.correct?.slice(0, 4)).toEqual([true, true, false, false]);
  }
  expect(excluded).toEqual([12, 17, 26, 44, 49, 53]);
});
