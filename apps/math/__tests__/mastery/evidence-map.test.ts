// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { independentHistory, currentAssignedExercise } from "@/convex/lib/independent_history";
import { studentResults } from "@/convex/mastery";
import { world } from "./world";
import partSkills from "@/curriculum/precalc/check-part-skills.json";
import skillLinks from "@/curriculum/skill-links.json";
import exerciseSkills from "@/curriculum/im3/exercise-skills.json";
import { getSkill, objectivesOf } from "@/lib/mastery/graph";
import { checkResults } from "@/lib/mastery/lesson-evidence";
import { freshResults, objectiveState } from "@/lib/mastery/state";
import { transferSkills, transferTask } from "@/lib/precalc/practice/transfer-questions";
import { formsOf, guessChance, isInLessons } from "@/lib/mastery/questions";
import * as bank from "@/lib/practice/skill-questions";

const SKILL = "math.us-hs.skill.";
const check = (row: number) => transferSkills.find((item) => item.row === row)!;
/** One attempt of an AP check. The listed parts are incorrect. */
const attempt = (row: number, attemptOrdinal: number, wrong: string[] = []) => {
  const { parts } = transferTask(row, attemptOrdinal);
  return checkResults(`${check(row).nodeId}.transfer.v1`, {
    attemptOrdinal,
    score: parts.length - wrong.length,
    maxScore: parts.length,
    submittedAt: 1,
    submissionData: {
      parts: parts.map(({ id }) => ({ partId: id, isCorrect: !wrong.includes(id) })),
    },
  });
};

describe("the parts of an AP check", () => {
  it.each([776, 919, 925, 937, 938, 939])(
    "keeps the first result for AP check %i even after 24 earlier attempts",
    async (row) => {
      const w = await world();
      const userId = w.students.Ana;
      const stableActivityId = `${check(row).nodeId}.transfer.v1`;
      const earlier = {
        submissionData: {
          parts: [
            { partId: row === 919 ? "slope" : row === 939 ? "basis" : "real" },
            {},
            { partId: row === 925 ? "ray" : "first" },
          ],
        },
      };
      const query = vi.spyOn(w.ctx.db, "query");
      const read = () => studentResults(w.ctx, userId as never);
      await read();
      const normal = query.mock.calls.length;
      for (const old of [0, 1, 17, 24, 49]) {
        const history = Array.from({ length: old + 48 }, (_, index) => {
          const attemptOrdinal = index + 1;
          const { parts } = transferTask(row, attemptOrdinal, index < old ? earlier : undefined);
          const correct = index < old || index >= old + 2;
          return {
            userId,
            activityId: "activity",
            courseKey: "precalc",
            stableActivityId,
            attemptOrdinal,
            submittedAt: attemptOrdinal,
            score: correct ? parts.length : 0,
            maxScore: parts.length,
            submissionData: {
              answers: Object.fromEntries(
                parts.map(({ id, answer }) => [id, correct ? String(answer) : "99"]),
              ),
              parts: parts.map(({ id }) => ({ partId: id, isCorrect: correct })),
            },
          };
        });
        w.rows.activity_submissions = history;
        query.mockClear();
        const results = freshResults(await read());
        const all = history.flatMap((item) => checkResults(stableActivityId, item));
        expect(results, `${old} earlier attempts`).toEqual(freshResults(all));
        // Check 937 did not change. One old answer still leaves a complete cycle in the first 24.
        expect(query.mock.calls).toHaveLength(normal + (row !== 937 && old > 1 ? 1 : 0));
      }
    },
  );

  it("requires the coordinates of both basis images for AP 4.12 evidence", () => {
    const skillId = check(939).nodeId;
    const result = (ids: string[]) =>
      checkResults(`${skillId}.transfer.v1`, {
        attemptOrdinal: 1,
        score: ids.length,
        maxScore: ids.length,
        submittedAt: 1,
        submissionData: { parts: ids.map((partId) => ({ partId, isCorrect: true })) },
      });
    expect(result(["basis", "x", "y", "origin", "linear"])).toEqual([]);
    const ids = transferTask(939, 1).parts.map(({ id }) => id);
    expect(result(ids)).toMatchObject([{ skillId, correct: true }]);
    for (const name of ["firstX", "firstY", "secondX", "secondY"]) {
      expect(result(ids.filter((id) => id !== name))).toEqual([]);
      expect(attempt(939, 1, [name])).toMatchObject([{ skillId, correct: false }]);
    }
    expect(attempt(939, 1, ["linear"])).toMatchObject([{ skillId, correct: true }]);
  });

  it("keeps both old determinant calculations and every distinct inverse in check 938", () => {
    const inverse = check(938).nodeId;
    const original = (attemptOrdinal: number) =>
      checkResults(`${inverse}.transfer.v1`, {
        attemptOrdinal,
        score: 7,
        maxScore: 7,
        submittedAt: attemptOrdinal,
        submissionData: {
          parts: ["det", "area", "first", "second", "third", "last", "singular"].map((partId) => ({
            partId,
            isCorrect: true,
          })),
        },
      });
    const cycle = Array.from({ length: 12 }, (_, i) => i + 1);
    const old = cycle.flatMap(original);
    const fresh = freshResults([...old, ...cycle.flatMap((n) => original(n + 12))]);
    expect(fresh.filter((item) => item.skillId === inverse)).toHaveLength(12);
    expect(fresh.filter((item) => item.skillId !== inverse)).toHaveLength(2);
    const next = cycle.flatMap((n) => attempt(938, n + 12, ["upperLeft"]));
    expect(next.filter((item) => item.skillId === inverse && !item.correct)).toHaveLength(12);
    expect(next.filter((item) => item.skillId !== inverse && item.correct)).toHaveLength(12);
    expect(freshResults([...old, ...next])).toHaveLength(38);
    const determinant = fresh.find((item) => item.skillId !== inverse)!.skillId;
    for (const [skill, count] of [
      [inverse, 24],
      [determinant, 14],
    ] as const) {
      expect(objectiveState([skill], new Set([skill]), [...old, ...next], 24).results).toBe(count);
    }
    expect(freshResults([...cycle.flatMap((n) => attempt(938, n)), ...next])).toHaveLength(24);
  });

  it("counts tangent work only when the check required both unit circle coordinates", () => {
    const skillId = check(919).nodeId;
    for (let n = 1; n <= 12; n++) {
      const { parts } = transferTask(919, n);
      for (const omit of [["x", "y"], ["x"], ["y"], ["slope"]]) {
        const kept = parts.filter(({ id }) => !omit.includes(id));
        expect(
          checkResults(`${skillId}.transfer.v1`, {
            attemptOrdinal: n,
            score: kept.length,
            maxScore: kept.length,
            submittedAt: 1,
            submissionData: { parts: kept.map(({ id }) => ({ partId: id, isCorrect: true })) },
          }),
        ).toEqual([]);
      }
      expect(attempt(919, n)).toMatchObject([{ skillId, correct: true }]);
      for (const id of ["x", "y", "slope"]) {
        expect(attempt(919, n, [id])).toMatchObject([{ skillId, correct: false }]);
      }
    }
  });

  it.each([870, 906])("uses all parts of AP check %i once per objective", (row) => {
    const first = attempt(row, 1);
    const ids = first.map((item) => item.skillId);
    expect(ids).toHaveLength(2);
    const report = (results: typeof first) => objectiveState(ids, new Set(ids), results, 1);
    const all = Array.from({ length: 12 }, (_, i) => attempt(row, i + 1)).flat();
    expect(report(all.slice(0, 22))).toMatchObject({ results: 11, state: "not enough evidence" });
    expect(report([...all, ...attempt(row, 13)])).toMatchObject({
      results: 12,
      state: "proficient",
    });
    for (const { id } of transferTask(row, 1).parts) {
      const partial = [1, 2, 3].flatMap((n) => attempt(row, n, [id]));
      expect(report(partial)).toMatchObject({ results: 3, state: "difficulty" });
    }
  });

  it("count for the skill that each part proves", () => {
    const vector = SKILL + "find-the-components-length-and-direction-of-a-vector";
    const results = attempt(935, 1, ["dot"]);
    expect(results.map(({ skillId, correct }) => [skillId, correct])).toEqual([
      [vector, true],
      [check(935).nodeId, false],
    ]);
    // An error in the sum does not hide the objective of the components.
    expect(getSkill(vector)!.objectives[0][0]).toMatch(/^4\.8\.A/);
    expect(getSkill(check(935).nodeId)!.objectives[0][0]).toMatch(/^4\.8\.B/);
  });

  it("requires all four signed radii before an AP 3.14 check supplies graph evidence", () => {
    const id = `${check(925).nodeId}.transfer.v1`;
    for (let n = 1; n <= 12; n++) {
      const { parts } = transferTask(925, n);
      for (const omit of [["r1", "r2", "r3"], ["radius"], ["r1"], ["r2"], ["r3"]]) {
        const kept = parts.filter(({ id }) => !omit.includes(id));
        expect(
          checkResults(id, {
            attemptOrdinal: n,
            score: kept.length,
            maxScore: kept.length,
            submittedAt: 1,
            submissionData: { parts: kept.map(({ id }) => ({ partId: id, isCorrect: true })) },
          }),
        ).toEqual([]);
      }
      expect(attempt(925, n)[0].correct).toBe(true);
      for (const field of ["radius", "r1", "r2", "r3"]) {
        expect(attempt(925, n, [field])[0].correct).toBe(false);
      }
    }
  });

  it("count for the type of curve that the attempt shows", () => {
    const skillOf = (row: number, n: number) => attempt(row, n)[0].skillId === check(row).nodeId;
    for (let n = 1; n <= 12; n++) {
      // The checks name a rose curve and an ellipse.
      const families = transferTask(925, n).parts.find(({ id }) => id === "family")!;
      expect(skillOf(925, n), String(n)).toBe(String(families.answer).includes("rose"));
      expect(skillOf(933, n), String(n)).toBe(transferTask(933, n).prompt.includes("ellipse"));
    }
  });

  it("do not count if they prove no skill", () => {
    const { parts } = transferTask(941, 1);
    expect(
      attempt(
        941,
        1,
        parts.map(({ id }) => id),
      ),
    ).toEqual([]);
  });

  it("count for the inverse tangent in each third question of check 921", () => {
    const tangent = SKILL + "find-an-inverse-rule-on-a-restricted-tangent-domain";
    for (let n = 1; n <= 12; n++) {
      const usesTangent = transferTask(921, n).prompt.includes("tan(");
      expect(attempt(921, n)[0].skillId === tangent, String(n)).toBe(usesTangent);
    }
  });

  it("name real parts and skills", () => {
    for (const [row, parts] of Object.entries(partSkills))
      for (const [part, skill] of Object.entries(parts)) {
        const ids = transferTask(Number(row), 1).parts.map(({ id }) => id);
        expect(ids, row).toContain(part);
        if (skill) expect(getSkill(skill), skill).toBeDefined();
      }
  });
});

it("records the feasible domain and range of museum revenue without inferring profit", async () => {
  const w = await world();
  await w.answer("Ana", "im3", "1.1", 3);
  expect(await studentResults(w.ctx, w.students.Ana as never)).toMatchObject([
    {
      skillId: SKILL + "determine-the-contextual-domain-and-range-of-a-quadratic-model",
      correct: true,
    },
  ]);
});

it("shows a complex number answer in teacher history without granting a standard or a practice variant", async () => {
  const w = await world();
  const studentId = w.students.Ana;
  await w.answer("Ana", "im3", "1.3", 5);
  await w.answer("Ana", "im3", "1.3", 5, { wrong: true });
  const history = async () => (await independentHistory(w.ctx, studentId as never, null)).history;
  const skill = "Add and subtract complex numbers";
  expect(await history()).toMatchObject([
    { lesson: "1.3", example: 5, attempt: 2, skill, standards: [] },
    { lesson: "1.3", example: 5, attempt: 1, skill, standards: [] },
  ]);
  const objectives = await w.run("mastery:getObjectives", {
    studentId,
    courseKey: "im3",
    now: Date.now(),
  });
  expect(objectives.find((o: { name: string }) => o.name.startsWith("1f. "))).toMatchObject({
    results: 1,
  });
  const activity = w.rows.activities.find(
    (a) => a.stableActivityId === "math.im3.lesson.1.3.example-5.independent",
  )!;
  expect(await currentAssignedExercise(w.ctx, activity as never)).toBeUndefined();
  const props = activity.props;
  activity.props = {};
  expect(await history()).toEqual([]);
  activity.props = props;
  w.rows.activities.push({ ...activity, _id: "activities|duplicate" });
  expect(await history()).toEqual([]);
});

it("gives each IM3 exercise a skill of the graph", () => {
  for (const [exercise, skill] of Object.entries(exerciseSkills as Record<string, string | null>))
    if (skill) expect(getSkill(skill), exercise).toBeDefined();
});

it("keeps enough questions for Daily Practice without the problems of the lessons", () => {
  for (const id of bank.skillsWithQuestions()) {
    const left = Array.from({ length: formsOf(id) }, (_, form) => form).filter(
      (form) => !isInLessons(id, form),
    );
    expect(left.length, id).toBeGreaterThanOrEqual(20);
  }
});

it("has one to six skills for each objective of the four courses", () => {
  const counts = (["im1", "im2", "im3", "precalc"] as const).map((course) => {
    const objectives = objectivesOf(course);
    for (const { name, skills } of objectives) {
      expect(skills.length, name).toBeGreaterThan(0);
      expect(skills.length, name).toBeLessThanOrEqual(6);
    }
    return objectives.length;
  });
  expect(counts).toEqual([145, 123, 105, 90]);
});

it("checks the guess chance of every Daily Practice form", { timeout: 60_000 }, () => {
  const ids = bank.skillsWithQuestions();
  for (const id of ids) {
    expect(formsOf(id), id).toBe(bank.formsOf(id));
    for (let form = 0; form < formsOf(id); form++) {
      const { fields } = bank.publicQuestion(id, form)!;
      const chance = fields.reduce((p, { options }) => (options ? p / options.length : 0), 1);
      expect(guessChance(id, form), `${id} form ${form}`).toBeCloseTo(chance, 12);
    }
  }
  // Each skill of the graph has questions.
  expect(new Set(skillLinks.skills.map((skill) => skill.id))).toEqual(new Set(ids));
});
