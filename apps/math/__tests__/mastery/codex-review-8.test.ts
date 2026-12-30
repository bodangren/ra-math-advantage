// @vitest-environment node
/** The questions and reports that failed the eighth and the ninth independent review. */
import { afterEach, expect, it, vi } from "vitest";
import { getSkill, prerequisitesOf } from "@/lib/mastery/graph";
import { question, skillsWithQuestions } from "@/lib/practice/skill-questions";
import { FORMS } from "@/lib/practice/skill-questions/types";
import { at, world } from "./world";

vi.setConfig({ testTimeout: 60_000 });
afterEach(() => void vi.useRealTimers());

const sinusoid = "math.us-hs.skill.model-periodic-contexts-with-sinusoidal-functions";
const sas = "math.us-hs.skill.prove-triangle-congruence-with-the-sas-postulate";

it("gives the least period of each temperature function, so that one model only is correct", () => {
  for (let form = 3; form < FORMS; form += 5) {
    const { prompt, fields } = question(sinusoid, form)!;
    const [high, highAt] = /greatest average is (\d+) °F at t = (\d+)/
      .exec(prompt)!
      .slice(1)
      .map(Number);
    const [low, lowAt] = /least average is (\d+) °F at t = (\d+)/
      .exec(prompt)!
      .slice(1)
      .map(Number);
    const a = (high - low) / 2;
    const model = (period: number, t: number) =>
      a * Math.cos((2 * Math.PI * (t - highAt)) / period) + low + a;
    // The model with a period of 4 months has the same extreme values and also repeats after 12.
    for (const period of [4, 12]) {
      expect(model(period, highAt)).toBeCloseTo(high);
      expect(model(period, lowAt)).toBeCloseTo(low);
      expect(model(period, lowAt + 12)).toBeCloseTo(low);
    }
    expect(prompt).toContain("The least positive period of the function is 12 months.");
    expect(prompt).not.toMatch(/repeats every/);
    const [, b, c, d, value] = fields.map(([, key]) => Number(key));
    const t = Number(/at t = (\d+)/.exec(fields[4][0])![1]);
    expect([b, c, d]).toEqual([1 / 6, highAt, low + a]);
    expect(model(12, t)).toBeCloseTo(value);
  }
});

it.each([
  ["a repeated proof", sas, "im1", 42, 10, 11],
  ["an earlier temperature question", sinusoid, "precalc", 3, 0, 9],
] as const)("does not count %s", async (_, skillId, courseKey, excluded, counted, version) => {
  at(0);
  const w = await world();
  const studentId = w.students.Ana;
  await w.lesson(courseKey, courseKey === "im1" ? "14.3" : "3.7");
  const results = async () => {
    const rows = await w.run("mastery:getObjectives", { studentId, courseKey, now: Date.now() });
    return rows
      .flatMap((row: { skills: { title: string; results: number }[] }) => row.skills)
      .find((skill: { title: string }) => skill.title === getSkill(skillId)!.title).results;
  };
  for (const [form, expected] of [
    [counted, 1],
    [excluded, 1],
  ]) {
    await w.ctx.db.insert("skill_answers", {
      studentId,
      skillId,
      courseKey,
      form,
      version,
      reason: "class",
      answers: [],
      correct: question(skillId, form)!.fields.map(() => true),
      submittedAt: Date.now(),
    });
    expect(await results()).toBe(expected);
  }
});

it("names the later lesson that an objective needs", async () => {
  at(0);
  const w = await world();
  const studentId = w.students.Ana;
  const waits = async () => {
    const rows = await w.run("mastery:getObjectives", {
      studentId,
      courseKey: "im1",
      now: Date.now(),
    });
    return rows.flatMap((row: { waitsFor?: string[] }) => row.waitsFor ?? []);
  };
  await w.lesson("im1", "3.4");
  expect(await waits()).toContain("3.6");
  await w.lesson("im1", "3.6");
  expect(await waits()).not.toContain("3.6");
});

it("does not require absolute value equations to find a coordinate", () => {
  const id =
    "math.us-hs.skill.find-possible-values-of-one-coordinate-from-a-fixed-coordinate-and-distance";
  expect(prerequisitesOf(id).map((p) => p.id)).toEqual([
    "math.us-hs.skill.use-the-distance-formula-to-find-the-distance-between-two-po",
  ]);
});

it("does not ask for the same two compositions again", () => {
  const id = "math.us-hs.skill.compute-and-analyze-function-compositions";
  const rules = Array.from({ length: FORMS }, (_, form) => question(id, form)!.prompt)
    .map((prompt) => /f\(x\) = (.*?) and g\(x\) = (x².*?)\. 1/.exec(prompt)?.slice(1).join("|"))
    .filter(Boolean);
  expect(rules.length).toBe(FORMS / 2);
  expect(new Set(rules).size).toBe(rules.length);
});

/** Read a choice such as "−8 ≤ x < −5" or "w ≤ −2 or w ≥ 5". */
function contains(set: string, x: number): boolean {
  if (set === "No solution") return false;
  if (set === "All real numbers") return true;
  if (set.includes(" or ")) return set.split(" or ").some((part) => contains(part, x));
  const parts = set.replaceAll("−", "-").split(" ");
  const values = parts.map((part) => (/^[a-z]$/.test(part) ? x : Number(part)));
  return parts.every((sign, i) => {
    if (i % 2 === 0) return true;
    const [a, b] = [values[i - 1], values[i + 1]];
    return (/[≤≥]/.test(sign) && a === b) || (/[<≤]/.test(sign) ? a < b : a > b);
  });
}

it.each([
  "math.us-hs.skill.solve-and-compound-inequalities-as-intersections",
  "math.us-hs.skill.solve-or-compound-inequalities-as-unions",
])("shows the boundary points in the solution set of %s", (id) => {
  for (let form = 0; form < FORMS; form++) {
    const [first, second, [, key, options], [, count]] = question(id, form)!.fields;
    const integers = Array.from({ length: 21 }, (_, i) => i - 10);
    expect(integers.filter((x) => contains(String(key), x)).length, `form ${form}`).toBe(count);
    // One value in each part of the number line and the two boundaries identify a set.
    const [low, high] = [Number(first[1]), Number(second[1])].sort((a, b) => a - b);
    const sets = options!.map((option) =>
      [low - 1, low, (low + high) / 2, high, high + 1].map((x) => contains(option, x)).join(),
    );
    expect(new Set(sets).size, `form ${form}`).toBe(6);
  }
});

const field = (id: string, form: number, label: RegExp) =>
  question(id, form)!.fields.find(([name]) => label.test(name))!;

it("counts a pair that the given list states directly", () => {
  // Given: PQ ≅ ST, PQ ∥ ST and QT ≅ RU. Only the first one is a pair of corresponding parts.
  for (const form of [13, 45]) expect(field(sas, form, /^Number of pairs/)[1]).toBe(1);
});

it("has one correct choice where two choices were correct", () => {
  const id = (title: string) => skillsWithQuestions().find((x) => getSkill(x)!.title === title)!;
  const segments = id("Write a segment-addition equation or statement from betweenness");
  for (let form = 0; form < FORMS; form++) {
    const { prompt, fields } = question(segments, form)!;
    const given = [...prompt.matchAll(/([A-Z])([A-Z]) = (\d+)/g)];
    if (!/^Points .* are on one line in this order/.test(prompt) || given.length !== 3) continue;
    // The third name is the end of the line. Compare the position of the ends of each choice.
    const place: Record<string, number> = { [given[0][1]]: 0 };
    for (const [, from, to, length] of given) place[to] = place[from] + Number(length);
    const [, key, options] = fields[0];
    const size = (name: string) => place[name[1]] - place[name[0]];
    expect(
      options!.filter((x) => size(x) === size(String(key))),
      `form ${form}`,
    ).toEqual([key]);
  }
  // At t = 0 the ball leaves the roof and is also at its greatest height.
  expect(field(id("Interpret quadratic roots in context"), 35, /point P/)[2]).not.toContain(
    "The ball leaves the roof",
  );
});
