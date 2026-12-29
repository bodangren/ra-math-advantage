// @vitest-environment node
import { expect, it } from "vitest";
import { checkQuestion, formsOf, publicQuestion } from "@/lib/practice/skill-questions";

const id = "math.us-hs.skill.identify-the-congruent-angles-of-an-angle-bisector";

it("requires the correct halves or bisector as well as the measure on every form", () => {
  expect(formsOf(id)).toBe(60);
  const halves = new Set<number>();
  const cases = new Set<string>();
  for (let form = 0; form < formsOf(id); form++) {
    const { prompt, fields } = publicQuestion(id, form)!;
    const [{ options }, { label }] = fields;
    const [, first, second, third, outer] = prompt.match(
      /Rays (\w\w), (\w\w) and (\w\w) lie inside ∠(\w{3})/,
    )!;
    const [a, vertex, b] = outer;
    const rays = [first, second, third];
    expect(new Set([a, vertex, b, ...rays.map((ray) => ray[1])]).size).toBe(6);
    expect(rays.every((ray) => ray[0] === vertex)).toBe(true);
    const pairs = rays.map((ray) => `∠${a}${ray} ≅ ∠${ray[1]}${vertex}${b}`);
    const given = prompt.includes("≅") ? pairs : rays.map((ray) => `Ray ${ray} bisects ∠${outer}`);
    const matches = given.filter((fact) => prompt.includes(fact));
    expect(matches, prompt).toHaveLength(1);
    const index = given.indexOf(matches[0]);
    const answer = prompt.includes("≅") ? `Ray ${rays[index]}` : pairs[index];
    expect(options).toContain(answer);
    expect(new Set(options).size).toBeGreaterThanOrEqual(3);

    // Assign one unit to each half and two units to the original angle.
    const [left, right] = pairs[index].split(" ≅ ");
    const units = new Map([
      [left, 1],
      [right, 1],
      [`∠${outer}`, 2],
    ]);
    const larger = prompt.match(new RegExp(`Ray ${vertex}${b} bisects (∠${a}${vertex}[A-Z])`));
    if (larger) units.set(larger[1], 4);
    const [, known, degrees] = prompt.match(/m(∠\w{3}) = (\d+)°/)!;
    const target = label.includes("each half") ? left : label.match(/∠\w{3}/)![0];
    const half = Number(degrees) / units.get(known)!;
    const measure = half * units.get(target)!;
    expect(half).toBeGreaterThan(0);
    expect(half * (larger ? 4 : 2)).toBeLessThan(180);
    expect(measure).not.toBe(Number(degrees));
    halves.add(half);
    cases.add([prompt.includes("≅"), units.get(known), units.get(target)].join("/"));
    for (const option of options!) {
      expect(checkQuestion(id, form, [option, String(measure)])?.correct, prompt).toEqual([
        option === answer,
        true,
      ]);
    }
    expect(checkQuestion(id, form, [answer, degrees])?.correct).toEqual([true, false]);
  }
  // Relabeling points must never replay the same two halves.
  expect(halves.size).toBe(60);
  expect(cases.size).toBe(6);
});
