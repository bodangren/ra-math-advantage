import { describe, expect, it } from "vitest";
import { objectivesOf, prerequisitesOf } from "@/lib/mastery/graph";
import { dueReviews, nextSkill } from "@/lib/mastery/next";
import type { Reason } from "@/lib/mastery/next";
import { objectiveState, skillState, type Result } from "@/lib/mastery/state";

const DAY = 86_400_000;
const start = Date.UTC(2027, 0, 4, 2);
const answers = (skillId: string, marks: string, day: (i: number) => number = () => 0): Result[] =>
  [...marks].map((mark, form) => ({
    skillId,
    question: String(form),
    correct: mark === "1",
    at: start + day(form) * DAY + form * 60_000,
  }));
const state = (results: Result[], now = start + DAY / 4, skills = ["a"]) =>
  objectiveState(skills, new Set(["a", "b"]), results, now).state;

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

  it("weights recent choice questions more than earlier ones", () => {
    const results = answers("a", "011111111111");
    const choices = (first: number) =>
      results.map((r, i) => (i >= first && i < first + 6 ? { ...r, guessChance: 1 / 5 } : r));
    expect(state(choices(0))).toBe("proficient");
    expect(state(choices(6))).toBe("not yet proficient");
  });

  it("counts the chance of answering both parts of a check correctly", () => {
    const parts = ["a", "b"].flatMap((skill) =>
      answers(skill, "011111111111").map((r) => ({ ...r, check: r.question, guessChance: 1 / 4 })),
    );
    expect(state(parts, start + DAY / 4, ["a", "b"])).toBe("proficient");
    expect(state(parts)).toBe("not yet proficient");
  });

  it("gives mastered only with a success on a later day", () => {
    const spread = answers("a", "111111111111", (i) => Math.floor(i / 4));
    expect(state(spread, start + 2.5 * DAY)).toBe("mastered");
    expect(state(spread, start + 900 * DAY)).toBe("review due");
  });

  it("lets a student recover from early mistakes with new questions", () => {
    expect(state(answers("a", "00" + "1".repeat(10)))).toBe("not yet proficient");
    expect(state(answers("a", "00" + "1".repeat(20)))).toBe("proficient");
  });

  it("removes mastered after an incorrect review, and gives it back after new correct answers", () => {
    const spread = answers("a", "1".repeat(12) + "0", (i) => (i < 12 ? Math.floor(i / 4) : 100));
    expect(state(spread, start + 101 * DAY)).toBe("not yet proficient");
    expect(skillState(spread)).toBe("not met");
    const again = answers("a", "1".repeat(12) + "011", (i) => (i < 12 ? Math.floor(i / 4) : 100));
    expect(state(again, start + 101 * DAY)).toBe("mastered");
  });

  it("needs a correct latest result of each skill", () => {
    const both = [...answers("a", "1111111111"), ...answers("b", "1")];
    expect(state(both, undefined, ["a", "b"])).toBe("not enough evidence");
    const missed = [...answers("a", "11111111111"), ...answers("b", "10")];
    expect(state(missed, undefined, ["a", "b"])).toBe("not yet proficient");
  });

  it("does not count the same question two times", () => {
    const repeat = answers("a", "1".repeat(12)).map((r) => ({ ...r, question: "0" }));
    expect(state(repeat)).toBe("not enough evidence");
    expect(skillState(repeat)).toBe("not known");
  });

  it("uses a proven objective only with a correct latest answer for this skill", () => {
    const proven = (id: string) => id === "a";
    expect(skillState(answers("a", "01"), proven)).toBe("met");
    expect(skillState(answers("a", "10"), proven)).toBe("not met");
    expect(skillState(answers("b", "01"), proven)).toBe("not known");
    expect(skillState([], proven)).toBe("not known");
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
  // number sense -> factoring -> rational expressions; two methods can supply graphing.
  const graph: Record<string, { id: string; group?: string }[]> = {
    rational: [{ id: "factoring" }, { id: "domain" }],
    factoring: [{ id: "multiply" }],
    graphing: [
      { id: "table", group: "method" },
      { id: "intercepts", group: "method" },
    ],
  };
  /** A student who answers one question after the other. `knows` decides each answer. */
  function student(targets: string[], links = graph, forms = 60) {
    const results: Result[] = [];
    const proven = new Set<string>();
    let today: Reason[] = [];
    let now = start;
    const self = {
      results,
      proven,
      get next() {
        return nextSkill({
          targets,
          needed: new Map(
            targets.map((id) => [id, 12 - results.filter((r) => r.skillId === id).length]),
          ),
          prerequisitesOf: (id) => links[id] ?? [],
          proven: (id) => proven.has(id),
          hasNew: (id) => id !== "none" && results.filter((r) => r.skillId === id).length < forms,
          unfinished: [],
          canReview: (id) => id !== "later course",
          results,
          today,
          now,
        });
      },
      add(skillId: string, correct: boolean) {
        now += 60_000;
        results.push({ skillId, question: String(results.length), correct, at: now });
        return self;
      },
      answer(correct: boolean) {
        const step = self.next!;
        self.add(step.skillId, correct);
        today.push(step.reason);
        return step;
      },
      day(count: number) {
        now = start + count * DAY;
        today = [];
        return self;
      },
    };
    return self;
  }

  it("starts with the class skill", () => {
    expect(student(["rational"]).next).toMatchObject({ skillId: "rational", reason: "class" });
    expect(student(["none"]).next).toBeNull();
  });

  it("checks a missing step before repeating a prerequisite from a proven objective", () => {
    const s = student(["rational"]);
    s.add("factoring", false);
    s.add("factoring", true);
    s.answer(false);
    expect(s.next).toMatchObject({ skillId: "factoring", reason: "repair" });
    s.proven.add("factoring");
    expect(s.next).toMatchObject({ skillId: "domain", reason: "check" });
  });

  it("finds the earliest gap, finishes the repair and returns to a class question", () => {
    const s = student(["rational"]);
    s.answer(false);
    expect(s.next).toMatchObject({ skillId: "factoring", reason: "check", target: "rational" });
    s.answer(false);
    expect(s.answer(true)).toMatchObject({ skillId: "multiply", reason: "check" });
    // One correct answer after a miss does not finish the repair.
    expect(s.answer(true)).toMatchObject({ skillId: "factoring", reason: "repair" });
    expect(s.answer(true)).toMatchObject({ skillId: "factoring", reason: "repair" });
    expect(s.answer(true)).toMatchObject({ skillId: "domain", reason: "check" });
    expect(s.next).toMatchObject({ skillId: "rational", reason: "return" });
  });

  it("finishes the repair that needs the fewest earlier skills", () => {
    const s = student(["rational", "factoring"]).add("factoring", false).add("rational", false);
    // The day starts with a class question. Then the repair starts.
    expect(s.answer(false)).toMatchObject({ skillId: "factoring", reason: "return" });
    // Factoring needs one earlier skill. Rational expressions, the latest miss, need three.
    expect(s.next).toMatchObject({ skillId: "multiply", target: "factoring" });
  });

  it("starts each class skill, then finishes one objective before the next", () => {
    const s = student(["a", "b", "c"], {});
    const asked = [1, 2, 3].flatMap((day) => {
      s.day(day);
      return Array.from({ length: 6 }, () => s.next && s.answer(true).skillId);
    });
    expect(asked.slice(0, 6)).toEqual(["a", "b", "c", "a", "b", "c"]);
    const count = (id: string) => asked.filter((skill) => skill === id).length;
    expect(count("a")).toBeGreaterThan(count("c") + 2);
  });

  it("uses the slope-intercept method from IM1 5.1 for a two-point equation in 5.2", () => {
    const targets = [
      "convert-linear-equations-to-standard-form",
      "write-point-slope-equations-from-two-points",
      "write-standard-form-equations-from-intercepts",
      "write-standard-form-equations-from-two-points",
    ].map((name) => "math.us-hs.skill." + name);
    const [convert, pointSlope, intercepts, twoPoints] = targets;
    const slopeIntercept = prerequisitesOf(twoPoints).find(
      ({ id, group }) => group && id !== pointSlope,
    )!.id;
    const s = student(targets, Object.fromEntries(targets.map((id) => [id, prerequisitesOf(id)])))
      .add(convert, true)
      .add(convert, true)
      .add(slopeIntercept, true)
      .add(slopeIntercept, true)
      .add(pointSlope, false);
    // The student can now write the equation from two points, then use it for intercepts.
    expect(prerequisitesOf(intercepts)).toContainEqual({ id: twoPoints });
    expect(s.answer(true)).toMatchObject({ skillId: twoPoints, reason: "class" });
    expect(s.next?.target).toBe(pointSlope);
  });

  it("counts one missing method as one step even if the student has two choices", () => {
    const s = student(["graphing", "factoring", "table", "intercepts", "multiply"]);
    for (const skill of ["table", "intercepts", "multiply"]) s.add(skill, false).add(skill, true);
    expect(s.next?.skillId).toBe("graphing");
  });

  it("repairs one method only when the student missed both choices", () => {
    const known = student(["graphing"])
      .add("table", true)
      .add("table", true)
      .add("graphing", false);
    expect(known.next).toMatchObject({ skillId: "graphing", reason: "return" });
    const s = student(["graphing"]);
    s.answer(false);
    expect(s.answer(false)).toMatchObject({ skillId: "table", reason: "check" });
    expect(s.answer(false)).toMatchObject({ skillId: "intercepts", reason: "check" });
    expect(s.answer(true)).toMatchObject({ skillId: "table", reason: "repair" });
    expect(s.answer(true)).toMatchObject({ skillId: "table", reason: "repair" });
    expect(s.next).toMatchObject({ skillId: "graphing", reason: "return" });
  });

  it("starts the day with class work, then gives a due review of an earlier skill", () => {
    const s = student(["rational"]).add("multiply", true).add("multiply", true).day(200);
    expect(s.answer(true)).toMatchObject({ skillId: "rational", reason: "class" });
    expect(s.next).toMatchObject({ skillId: "multiply", reason: "review" });
  });

  it("does not give a review from a later course", () => {
    const s = student(["rational"]).add("later course", true).add("later course", true).day(200);
    expect(s.next).toMatchObject({ skillId: "rational", reason: "class" });
  });

  it("repairs a skill after an incorrect review", () => {
    const s = student(["rational"]).add("multiply", true).add("multiply", true).day(200);
    s.answer(true);
    expect(s.answer(false).reason).toBe("review");
    expect(s.answer(true).reason).toBe("class");
    expect(s.answer(true)).toMatchObject({ skillId: "multiply", reason: "repair" });
    s.answer(true);
    expect(s.answer(true)).toMatchObject({ skillId: "multiply", reason: "repair" });
  });

  it("can prove the single IM1 14.7 objective in two days of six fresh answers", () => {
    const objective = objectivesOf("im1").find((o) => o.name === "Write coordinate proofs")!;
    expect(objective.lessons).toEqual(["14.7"]);
    const skills = objective.skills.map((skill) => skill.id);
    expect(skills).toHaveLength(1);
    const s = student(skills);
    for (const day of [0, 1]) {
      s.day(day);
      for (let question = 0; question < 6; question++) {
        expect(s.next).toMatchObject({ skillId: skills[0], reason: "class" });
        s.answer(true);
      }
      expect(s.next).toBeNull();
      const report = objectiveState(
        skills,
        new Set(skills),
        s.results,
        start + day * DAY + DAY / 4,
      );
      expect(report.results).toBe(6 * (day + 1));
      expect(report.state).toBe(day ? "mastered" : "not enough evidence");
    }
  });

  it("keeps the four-answer limit for a miss and its unfinished repair", () => {
    const s = student(["a"]);
    for (const correct of [true, true, false, true]) s.answer(correct);
    expect(s.next).toBeNull();
    expect(s.day(1).next).not.toBeNull();
  });

  it("reviews the weakest skill first and then a due skill that finishes an objective", () => {
    const s = student(["a", "new"]);
    s.results.push(
      ...answers("a", "1".repeat(11), (i) => -16 + Math.floor(i / 4)),
      ...answers("b", "1".repeat(12), (i) => -23 + Math.floor(i / 4)),
      ...answers("weakest", "1".repeat(12), (i) => -30 + Math.floor(i / 4)),
    );
    expect(s.answer(true)).toMatchObject({ skillId: "new", reason: "class" });
    expect(s.answer(true)).toMatchObject({ skillId: "weakest", reason: "review" });
    expect(s.answer(true)).toMatchObject({ skillId: "new", reason: "class" });
    const due = () =>
      dueReviews({
        results: s.results,
        hasNew: () => true,
        canReview: () => true,
        now: s.results.at(-1)!.at,
      });
    expect(due()).toEqual(["b", "a"]);
    expect(s.answer(true)).toMatchObject({ skillId: "a", reason: "review" });
    expect(state(s.results)).toBe("mastered");
    expect(due()).toEqual(["b"]);
  });

  it.each([
    [23, "class"],
    [100, "review"],
  ] as const)(
    "after the first review, a skill started %i days ago leaves the next turn to %s",
    (age, reason) => {
      const s = student(["new"]);
      for (const id of ["first", "second"])
        s.results.push(...answers(id, "1".repeat(12), (i) => -age + Math.floor(i / 4)));
      expect(s.answer(true).reason).toBe("class");
      expect(s.answer(true).reason).toBe("review");
      expect(s.answer(true).reason).toBe("class");
      expect(s.next?.reason).toBe(reason);
    },
  );

  it("asks for a class skill before the class skill that needs it", () => {
    expect(student(["hard", "easy"], { hard: [{ id: "easy" }] }).next?.skillId).toBe("easy");
  });

  it("does not repeat a used question, and continues with other work", () => {
    const s = student(["class", "other"], { class: [{ id: "early" }] }, 2);
    s.add("early", false).add("early", false).add("class", false).add("class", false);
    expect(s.next).toMatchObject({ skillId: "other", reason: "class" });
  });

  it("gives class work to a student who knows nothing, and does not stop the class skills", () => {
    const links = {
      first: [{ id: "a" }],
      second: [{ id: "first" }],
      a: [{ id: "b" }, { id: "c" }],
    };
    const s = student(["first", "second"], links);
    const reasons: Reason[] = [];
    for (let i = 0; i < 40 && s.next; i++) reasons.push(s.answer(false).reason);
    const asked = Map.groupBy(s.results, (r) => r.skillId);
    // Each class skill gets a question on the first day, and the repair reaches both roots.
    expect([...asked.keys()].sort()).toEqual(["a", "b", "c", "first", "second"]);
    // Two steps of earlier work never come together while a class question is open.
    const first = reasons.slice(0, 2 * reasons.filter((r) => r === "class").length);
    expect(first.some((r, i) => i && r !== "class" && first[i - 1] !== "class")).toBe(false);
  });

  it("continues after many days of misses, and recovers when the student learns", () => {
    const s = student(["rational"]);
    for (let day = 0; day < 5; day++) {
      s.day(day);
      for (let i = 0; i < 12 && s.next; i++) s.answer(false);
    }
    for (let day = 5; day < 20; day++) {
      s.day(day);
      for (let i = 0; i < 12 && s.next; i++) s.answer(true);
    }
    expect(skillState(s.results.filter((r) => r.skillId === "rational"))).toBe("met");
  });

  it("starts each day with a class question for a student who missed every class skill", () => {
    const s = student(["rational", "graphing"]);
    for (let day = 0; day < 4; day++) {
      s.day(day);
      const reasons = Array.from({ length: 12 }, () => s.next && s.answer(false).reason);
      expect(["class", "return"]).toContain(reasons[0]);
    }
  });
});
