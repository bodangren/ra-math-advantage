// @vitest-environment node
import { expect, it } from "vitest";
import { checkQuestion, formsOf, publicQuestion } from "@/lib/practice/skill-questions";

const skill = "math.us-hs.skill.apply-linear-transformations-using-matrices";

it("requires the matrix from basis images or the images of all three vertices in AP 4.12.A", () => {
  const responses = new Set<string>();
  expect(formsOf(skill)).toBe(60);
  for (let form = 0; form < formsOf(skill); form++) {
    const item = publicQuestion(skill, form)!;
    const { prompt, fields } = item;
    const pairs = Array.from(
      prompt.replaceAll("−", "-").matchAll(/[⟨(](-?\d+), (-?\d+)[⟩)]/g),
      ([, x, y]) => [Number(x), Number(y)],
    );
    expect(pairs, prompt).toHaveLength(5);
    const image = (x: number, y: number, a: number, b: number, c: number, d: number) => [
      a * x + b * y,
      c * x + d * y,
    ];
    let expected: number[];
    if (form % 2 === 0) {
      const [first, [a, c], second, [b, d], [x, y]] = pairs;
      expect([first, second]).toEqual([
        [1, 0],
        [0, 1],
      ]);
      expect(b).not.toBe(c);
      const output = image(x, y, a, b, c, d);
      expect(pairs).not.toContainEqual(output);
      expected = [a, b, c, d, ...output];
    } else {
      const [p, q, r, [a, b], [c, d]] = pairs;
      expected = [p, q, r].flatMap(([x, y]) => image(x, y, a, b, c, d));
    }
    expect(item).not.toHaveProperty("hint");
    expect(fields).toEqual(expected.map(() => ({ label: expect.any(String) })));
    const answers = expected.map(String);
    responses.add(answers.join());
    expect(checkQuestion(skill, form, answers)?.correct).toEqual(expected.map(() => true));
    for (const [i, answer] of expected.entries()) {
      const wrong = answers.with(i, String(answer + 1));
      expect(checkQuestion(skill, form, wrong)?.correct).toEqual(expected.map((_, j) => i !== j));
    }
  }
  expect(responses.size).toBe(60);
});
