// @vitest-environment node
import { expect, it } from "vitest";
import credit from "@/curriculum/im3/skill-graph/im3-independent-practice-credit.json";
import written from "@/curriculum/im3/independent-written-review.json";

it("keeps the worked step distinct from the answer to the return problem", () => {
  const pairs: [keyof typeof written, RegExp, RegExp][] = [
    ["1.2-5", /between 1 s and 2 s/, /\(2,3\)/],
    ["1.4-3", /44 ft\/s/, /22 ft\/s/],
    ["1.6-1", /3 s is feasible/, /Only 4 s is feasible/],
    ["1.6-5", /two distinct real roots/, /nonreal conjugates/],
    ["3.4-3", /not a factor/, /zero remainder/],
    ["3.5-2", /4, 2 or 0/, /2 or 0\. For f\(−x\)/],
    ["3.5-5", /a > 0/, /negative|reflected/],
    ["4.4-7", /x ≥ 5/, /cube root/i],
    ["4.5-2", /4b²/, /5v³/],
    ["4.5-6", /u < 4/, /t > 0/],
    ["7.2-3", /3\/12.*2\/12/, /s\/\(rs\)/],
    ["9.2-4", /[Cc]otangent/, /tan θ = y/],
    ["9.3-3", /4 − \(−2\) = 6/, /10 − 2 = 8/],
    ["9.4-3", /y = 1.*180°/, /y = 0.*360°/],
    ["9.5-3", /π\/2.*3π\/2/, /0, π and 2π/],
    ["9.5-4", /270°.*360°/, /x = 0°.*x = 180°/],
    ["9.6-4", /amplitude.*4 m.*midline.*6 m/i, /amplitude.*3 m.*midline.*11 m/i],
  ];
  for (const [id, practice, result] of pairs) {
    const [prompt, explanation, , solution] = written[id];
    expect.soft(explanation, id).toMatch(practice);
    expect.soft(solution, id).toMatch(result);
    expect.soft(prompt + " " + explanation, id).not.toMatch(result);
  }
});

it("gives enough information for the sampling, wheel and regression checks", () => {
  expect(written["8.1-1"][0]).toContain("fixed interval");
  expect(written["8.1-5"][3]).toMatch(/select one/i);
  expect(written["9.3-4"][0]).toMatch(/rim.*vertical wheel.*fixed axle/);
  const key = written["2.2-4"][3];
  expect(key).toContain("48 + t");
  expect(key).toContain("0.003");
  expect(key).toContain("0.945");
  expect(key).toMatch(/cubic coefficient is zero/);
  expect(key).toContain("283 vehicles");
});

it("states the assumptions needed for the model and the full boundary", () => {
  expect(written["1.1-2"][2]).toMatch(/quadratic function/);
  expect(written["1.5-11"][0]).toMatch(/downward-opening quadratic/);
  expect(written["4.4-4"][3]).toMatch(/solid vertical ray.*x = 1.*y ≤ −2/);
  expect(written["5.2-2"][2]).toMatch(/exponential decay.*real/);
  expect(written["6.5-2"][2]).toContain("decays exponentially");
  expect(written["7.6-3"][0]).toContain("by volume");
  expect(written["7.6-3"][2]).toContain("by volume");
  expect(written["8.5-1"][2]).toMatch(/independent.*large population/);
  expect(written["8.5-4"][2]).toMatch(/sample proportion.*midpoint/);
  expect(written["9.5-5"][2]).toMatch(/any nonnegative horizontal distance/);
});

it("limits the two real completing-the-square tasks to their part of A-REI.B.4", () => {
  const skill = "math.us-hs.skill.solve-quadratic-equations-by-completing-the-square";
  for (const key of ["1.5-5", "1.5-7"] as const) {
    expect(credit.assigned[key]).toBe(skill);
  }
  expect(credit.standards[skill]).toEqual([
    { code: "A-REI.B.4b", scope: "component" },
    { code: "A-REI.B.4a", scope: "component" },
  ]);
});
