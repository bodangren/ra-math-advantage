// @vitest-environment node
import { expect, it } from "vitest";
import { isInLessons } from "@/lib/mastery/questions";
import { checkQuestion, formsOf, publicQuestion, question } from "@/lib/practice/skill-questions";

const id = "math.us-hs.skill.logarithms-with-negative-and-fractional-exponents";

it("requires both exponential equations in IM3 6a, even with correct values of x and y", () => {
  expect(checkQuestion(id, 0, ["8", "-2"])).toBeNull();
  let eligible = 0;
  for (let form = 0; form < formsOf(id); form += 2) {
    if (!isInLessons(id, form)) eligible++;
    const { prompt, fields } = question(id, form)!;
    const [, b, exponent, c, argument] = prompt
      .normalize("NFKC")
      .match(/log(\d+) x = (\d+\/\d+).*y = log(\d+)\((1\/[\d,]+)\)/)!;
    const [top, bottom] = exponent.split("/").map(Number);
    const x = Math.round(Number(b) ** (top / bottom));
    const y = -Math.round(
      Math.log(Number(argument.slice(2).replace(",", ""))) / Math.log(Number(c)),
    );
    const numbers = [String(x), String(y)];
    expect(checkQuestion(id, form, numbers)).toBeNull();
    const work = [`${b}^(${exponent}) = x`, numbers[0], `${c}^y = ${argument}`, numbers[1]];
    expect(checkQuestion(id, form, work)?.correct).toEqual([true, true, true, true]);
    for (const i of [0, 2]) {
      const options = fields[i][2]!;
      expect(new Set(options).size).toBe(4);
      expect(options).toContain(work[i]);
      for (const wrong of options.filter((option) => option !== work[i])) {
        const answers = [...work];
        answers[i] = wrong;
        expect(checkQuestion(id, form, answers)?.correct).toEqual(work.map((_, j) => j !== i));
      }
    }
  }
  expect(eligible).toBe(20);
});

it("asks for the value without giving the logarithm argument or exponent in IM3 6.4", () => {
  const conversion = "math.us-hs.skill.convert-between-natural-logarithmic-and-base-e-exponential";
  for (let form = 2; form < formsOf(conversion); form += 5) {
    expect(publicQuestion(conversion, form)!.fields[1].label).toBe(
      "Value of the argument, to four decimal places",
    );
    expect(publicQuestion(conversion, form + 1)!.fields[3].label).toBe(
      "Value of the exponent, to four decimal places",
    );
  }
  const value = Math.exp(4).toFixed(4);
  expect(checkQuestion(conversion, 2, ["ln(x − 3) = 4", value])?.correct).toEqual([true, true]);
  expect(checkQuestion(conversion, 2, ["ln(4) = x − 3", value])?.correct).toEqual([false, true]);
  const exponent = Math.log(9).toFixed(4);
  expect(checkQuestion(conversion, 3, ["9", "2", "1", exponent])?.correct).toEqual([
    true,
    true,
    true,
    true,
  ]);
  expect(checkQuestion(conversion, 3, ["9", "1", "2", exponent])?.correct).toEqual([
    true,
    false,
    false,
    true,
  ]);
});

it("requires each conversion before the calculator values in IM3 6.4", () => {
  const skill = "math.us-hs.skill.convert-between-natural-logarithmic-and-base-e-exponential";
  for (let form = 0; form < formsOf(skill); form++) {
    if (form % 5 > 1) continue;
    const { prompt, fields } = publicQuestion(skill, form)!;
    const [, a, n] = prompt.match(/eˣ = (\d+(?:\.\d+)?).*ln x = (−?\d+(?:\.\d+)?)/)!;
    const log = Math.log(Number(a)).toFixed(4);
    const power = Math.exp(Number(n.replace("−", "-"))).toFixed(4);
    // The choices a = ln x and x = e^a are the same error.
    expect(fields[0].options).not.toEqual(expect.arrayContaining([`${a} = ln x`, `x = e^${a}`]));
    const inverse = `x = e^(${n})`;
    const logarithm = `x = ln ${a}`;
    const pair = form % 5 === 1;
    const k = prompt
      .normalize("NFKC")
      .match(/ln\(e(−?\d+)\)/)?.[1]
      .replace("−", "-");
    const work = pair ? [logarithm, log, inverse, power] : [logarithm, inverse, power, k!];
    expect(checkQuestion(skill, form, pair ? [log, power] : [logarithm, power, k!])).toBeNull();
    expect(checkQuestion(skill, form, work)?.correct).toEqual([true, true, true, true]);
    for (const index of [0, pair ? 2 : 1]) {
      const options = fields[index].options!;
      expect(new Set(options).size).toBe(4);
      expect(options).toContain(work[index]);
      for (const option of options) {
        const answers = [...work];
        answers[index] = option;
        expect(checkQuestion(skill, form, answers)?.correct).toEqual(
          answers.map((value, i) => value === work[i]),
        );
      }
    }
  }
});
