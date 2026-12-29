// @vitest-environment node
import { expect, it } from "vitest";
import { isInLessons } from "@/lib/mastery/questions";
import { checkQuestion, formsOf, question } from "@/lib/practice/skill-questions";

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
