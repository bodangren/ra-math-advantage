// @vitest-environment node
import { expect, it } from "vitest";
import { objectivesOf } from "@/lib/mastery/graph";
import { checkQuestion, question } from "@/lib/practice/skill-questions";
import { FORMS } from "@/lib/practice/skill-questions/types";

it("requires the common logarithms after isolating an exponential term in IM3 6e", () => {
  const id = "math.us-hs.skill.solve-exponential-equations-by-using-common-logarithms";
  for (let form = 1; form < FORMS; form += 3) {
    const { prompt, fields } = question(id, form)!;
    const [, factor, base, m, extra, right] = prompt
      .replaceAll("−", "-")
      .replace(/[ ,()]/g, "")
      .match(/Solve(\d+)·(\d+)\^(\d*)x([+-]\d+)=(\d+)by/)!;
    const n = (Number(right) - Number(extra)) / Number(factor);
    const coefficient = Number(m || 1) * Math.log10(Number(base));
    const x = (Math.log10(n) / coefficient).toFixed(4);
    const work = [String(n), coefficient.toFixed(4), Math.log10(n).toFixed(4), x];
    expect(checkQuestion(id, form, [String(n), x])).toBeNull();
    expect(fields[1][0]).toMatch(/coefficient of x/i);
    expect(checkQuestion(id, form, work)?.correct).toEqual([true, true, true, true]);
    work[2] = Math.log(n).toFixed(4);
    expect(checkQuestion(id, form, work)?.correct).toEqual([true, true, false, true]);
  }
});

it("uses a complete cycle for AP 3.1.B, even when two peaks occur within a period", () => {
  const { skills } = objectivesOf("precalc").find((row) => row.name.startsWith("3.1.B "))!;
  expect(skills).toHaveLength(1);
  const [{ id }] = skills;
  let multiple = 0;
  for (let form = 0; form < FORMS; form++) {
    const { prompt, hint, fields } = question(id, form)!;
    expect(prompt).toMatch(/one complete cycle/i);
    expect(hint).toMatch(/complete cycle/);
    if (!prompt.includes("third peak")) continue;
    multiple++;
    const points = Array.from(
      prompt.replaceAll("−", "-").matchAll(/\((-?\d+), (-?\d+)\)/g),
      (m) => [Number(m[1]), Number(m[2])],
    );
    const [[start], [next], [end]] = points;
    const period = end - start;
    expect(next - start).toBeLessThan(period);
    expect(fields[0][1]).toBe(period);
    for (const [label, key] of fields.slice(1, 4)) {
      const x = Number(label.replaceAll("−", "-").slice(2, -1));
      const matches = points.filter(([t]) => (x - t) % period === 0);
      expect(matches.map(([, y]) => y)).toEqual([key]);
    }
    const x = Number(fields[4][0].split(" = ").at(-1)!.replace("−", "-"));
    expect(fields[4][1]).toBe(start + ((((x - start) % period) + period) % period));
  }
  expect(multiple).toBe(30);
});

it("requires the change-of-base quotient before IM3 6f can count a function value", () => {
  const { skills } = objectivesOf("im3").find((row) => row.name.startsWith("6f."))!;
  expect(skills).toHaveLength(1);
  const [{ id }] = skills;
  let functions = 0;
  for (let form = 0; form < FORMS; form++) {
    const { prompt, fields } = question(id, form)!;
    if (!prompt.startsWith("Let f(x)")) continue;
    functions++;
    const [, coefficient, base, shift, argument] = prompt
      .normalize("NFKC")
      .replaceAll("−", "-")
      .replaceAll(" ", "")
      .match(/=(\d+)log(\d+)x([+-]\d+)\.Findf\((\d+)\)/)!;
    const log = Math.log2(Number(argument)) / Math.log2(Number(base));
    const numeric = [log.toFixed(4), (Number(coefficient) * log + Number(shift)).toFixed(3)];
    expect(checkQuestion(id, form, numeric)).toBeNull();
    const quotient = "log " + argument + " / log " + base;
    expect(fields[0][2]).toContain(quotient);
    expect(checkQuestion(id, form, [quotient, ...numeric])).toMatchObject({
      correct: [true, true, true],
    });
    expect(
      checkQuestion(id, form, ["log " + base + " / log " + argument, ...numeric]),
    ).toMatchObject({ correct: [false, true, true] });
  }
  expect(functions).toBe(20);
});
