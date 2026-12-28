import { describe, expect, it } from "vitest";
import { nextSkill } from "@/lib/mastery/next";
import { objectiveState, skillState, type Result } from "@/lib/mastery/state";

const DAY = 86_400_000;
const start = Date.UTC(2027, 0, 4, 2);
const answers = (skillId: string, marks: string, day: (i: number) => number = () => 0): Result[] =>
  [...marks].map((mark, form) => ({
    skillId,
    form,
    correct: mark === "1",
    at: start + day(form) * DAY + form * 60_000,
  }));
const state = (results: Result[], now = start + DAY / 4, skills = ["a"]) =>
  objectiveState(skills, new Set(["a", "b"]), results, 0, now).state;

describe("objective states", () => {
  it.each([
    ["", "not measured"],
    ["1", "not enough evidence"],
    ["0001", "difficulty"],
    ["111111111111", "proficient"],
    ["011111111111", "proficient"],
    ["001111111111", "not yet proficient"],
    ["111111111110", "not yet proficient"],
  ])("answers %s on one day give %s", (marks, expected) => {
    expect(state(answers("a", marks))).toBe(expected);
  });

  it("gives mastered only with a success on a later day", () => {
    const spread = answers("a", "111111111111", (i) => Math.floor(i / 4));
    expect(state(spread, start + 2.5 * DAY)).toBe("mastered");
    expect(state(spread, start + 900 * DAY)).toBe("review due");
  });

  it("needs a correct latest result of each skill", () => {
    const both = [...answers("a", "1111111111"), ...answers("b", "1")];
    expect(state(both, undefined, ["a", "b"])).toBe("not enough evidence");
    const missed = [...answers("a", "11111111111"), ...answers("b", "10")];
    expect(state(missed, undefined, ["a", "b"])).toBe("not yet proficient");
  });

  it("does not count the same question two times", () => {
    const repeat = answers("a", "1".repeat(12)).map((r) => ({ ...r, form: 0 }));
    expect(state(repeat)).toBe("not enough evidence");
    expect(skillState(repeat)).toBe("not known");
  });

  it("does not measure an objective with a skill that has no questions", () => {
    expect(state(answers("a", "111111111111"), undefined, ["a", "none"])).toBe("not measured");
  });

  it("never lowers a state after a correct answer", () => {
    const rank = ["not measured", "difficulty", "not enough evidence", "not yet proficient"];
    const value = (s: string) => (rank.includes(s) ? rank.indexOf(s) : 4);
    let seed = 7;
    for (let i = 0; i < 400; i++) {
      const marks = Array.from({ length: 1 + (i % 11) }, () =>
        (seed = (seed * 16807) % 2147483647) % 10 < 7 ? "1" : "0",
      ).join("");
      const before = state(answers("a", marks));
      const after = state(answers("a", marks + "1"));
      // The count can reach 12. Then "not enough evidence" becomes a real result.
      if (marks.length + 1 !== 12) expect(value(after)).toBeGreaterThanOrEqual(value(before));
    }
  });
});

describe("next question", () => {
  // number sense -> factoring -> rational expressions; two methods can supply factoring.
  const graph: Record<string, { id: string; group?: string }[]> = {
    rational: [{ id: "factoring" }, { id: "domain" }],
    factoring: [{ id: "multiply" }],
    graphing: [
      { id: "table", group: "method" },
      { id: "intercepts", group: "method" },
    ],
  };
  const next = (results: Result[], targets = ["rational"], now = start + DAY / 24) =>
    nextSkill({
      targets,
      prerequisitesOf: (id) => graph[id] ?? [],
      hasQuestions: (id) => id !== "none",
      results,
      now,
    });
  let minute = 0;
  const say = (skillId: string, correct: boolean, form = 0): Result => ({
    skillId,
    form,
    correct,
    at: start + ++minute * 60_000,
  });

  it("starts with the class skill", () => {
    expect(next([])).toMatchObject({ skillId: "rational", reason: "class" });
    expect(next([], ["none"])).toBeNull();
  });

  it("finds the earliest gap, repairs it and returns to a class question", () => {
    const work = [say("rational", false)];
    expect(next(work)).toMatchObject({ skillId: "factoring", reason: "check", target: "rational" });
    work.push(say("factoring", false));
    expect(next(work)).toMatchObject({ skillId: "multiply", reason: "check" });
    work.push(say("multiply", true));
    expect(next(work)).toMatchObject({ skillId: "factoring", reason: "repair" });
    work.push(say("factoring", true, 1), say("factoring", true, 2));
    expect(next(work)).toMatchObject({ skillId: "domain", reason: "check" });
    work.push(say("domain", true));
    expect(next(work)).toMatchObject({ skillId: "rational", reason: "return" });
  });

  it("accepts one known method of a group", () => {
    const work = [say("table", true), say("table", true, 1), say("graphing", false)];
    expect(next(work, ["graphing"])).toMatchObject({ skillId: "graphing", reason: "return" });
  });

  it("gives a due review of an earlier skill before new class work", () => {
    const work = [say("multiply", true), say("multiply", true, 1)];
    expect(next(work, ["rational"], start + 200 * DAY)).toMatchObject({
      skillId: "multiply",
      reason: "review",
    });
  });

  it("moves to another class skill after four questions on one day", () => {
    const work = [0, 1, 2, 3].map((form) => say("rational", true, form));
    expect(next(work, ["rational", "graphing"])?.skillId).toBe("graphing");
    expect(next(work)).toBeNull();
  });

  it("asks for a class skill before the class skill that needs it", () => {
    expect(
      nextSkill({
        targets: ["hard", "easy"],
        prerequisitesOf: (id) => (id === "hard" ? [{ id: "easy" }] : []),
        hasQuestions: () => true,
        results: [],
        now: start,
      }),
    ).toMatchObject({ skillId: "easy", reason: "class" });
  });

  it("stops the repair of one skill for the day, and never repeats a used question as new work", () => {
    const wrong = (skillId: string, form: number, at: number) => ({
      skillId,
      form,
      correct: false,
      at,
    });
    const input = {
      targets: ["class", "other"],
      prerequisitesOf: (id: string) => (id === "class" ? [{ id: "early" }] : []),
      hasQuestions: () => true,
    };
    const results = [wrong("class", 0, start)];
    for (let form = 0; form < 4; form++) results.push(wrong("early", form, start + form + 1));
    expect(nextSkill({ ...input, results, now: start + 10 })).toMatchObject({ skillId: "other" });
    expect(nextSkill({ ...input, results, now: start + 13 * 3_600_000 })).toMatchObject({
      skillId: "early",
      reason: "repair",
    });
    for (let form = 4; form < 12; form++) results.push(wrong("early", form, start + form + 1));
    expect(nextSkill({ ...input, results, now: start + 13 * 3_600_000 })).toMatchObject({
      skillId: "class",
      reason: "return",
    });
  });

  it("gives class work after each question about an earlier skill", () => {
    const input = {
      targets: ["missed", "other"],
      prerequisitesOf: (id: string) => (id === "missed" ? [{ id: "a" }, { id: "b" }] : []),
      hasQuestions: () => true,
    };
    const results = [say("missed", false)];
    const step = () => nextSkill({ ...input, results, now: results.at(-1)!.at + 1 });
    expect(step()).toMatchObject({ skillId: "a", reason: "check" });
    results.push(say("a", true));
    expect(step()).toMatchObject({ skillId: "other", reason: "class" });
    results.push(say("other", true));
    expect(step()).toMatchObject({ skillId: "b", reason: "check", target: "missed" });
  });
});
