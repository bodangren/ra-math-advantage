// @vitest-environment node
import { afterAll, expect, it, vi } from "vitest";
import { studentResults, VERSION } from "@/convex/mastery";
import { objectivesOf } from "@/lib/mastery/graph";
import { isInLessons } from "@/lib/mastery/questions";
import { question } from "@/lib/practice/skill-questions";
import { at, world } from "./world";

afterAll(() => void vi.useRealTimers());

it("reserves four angle-pair answers for the two skills of IM1 12.9", async () => {
  at(0);
  const w = await world();
  await w.lesson("im1", "12.7");
  const scope = { studentId: w.students.Ana, courseKey: "im1" };
  const ask = (name: string) => w.run(name, { ...scope, now: Date.now() });
  const answer = async (day: number, count: number) => {
    for (let i = 0; i < count; i++) {
      at(day, i);
      const { skillId, form, version } = (await ask("dailyPractice:getNext")).question;
      const answers = question(skillId, form)!.fields.map(([, key]) => String(key));
      const saved = await w.run("dailyPractice:saveAnswer", {
        ...scope,
        skillId,
        form,
        version,
        answers,
      });
      expect(saved.correct.every(Boolean)).toBe(true);
    }
  };
  await answer(0, 8);
  expect(await ask("mastery:getObjectives")).toMatchObject([
    { state: "not enough evidence", results: 8, needed: 12 },
  ]);
  expect((await ask("dailyPractice:getNext")).question).toMatchObject({
    skillId: "math.us-hs.skill.write-a-paragraph-proof-for-a-segment-or-angle-relationship",
    reason: "class",
  });
  await w.lesson("im1", "12.9");
  await answer(1, 4);
  expect(await ask("mastery:getObjectives")).toMatchObject([{ state: "mastered", results: 12 }]);
});

it(
  "keeps the original work, skips its seeds and requires new work for the method",
  { timeout: 60_000 },
  async () => {
    at(0);
    const w = await world();
    await w.lesson("im3", "2.4");
    await w.ctx.db.patch(w.classes.im3, { startUnit: 2 });
    const scope = { studentId: w.students.Ana, courseKey: "im3" };
    const skillId = "math.us-hs.skill.divide-polynomials-by-using-long-division";
    for (let form = 0; form < 12; form++) {
      at(form);
      const answers = question(skillId, form)!
        .fields.slice(2)
        .map(([, v]) => String(v));
      await w.ctx.db.insert("skill_answers", {
        ...scope,
        skillId,
        form,
        version: 2,
        reason: "class",
        answers,
        correct: answers.map(() => true),
        submittedAt: Date.now(),
      });
    }
    const history = structuredClone(w.rows.skill_answers);
    at(12);
    const report = async () =>
      (await w.run("mastery:getObjectives", { ...scope, now: Date.now() })).find(
        (row: { name: string }) => row.name.startsWith("2g."),
      );
    expect(await report()).toMatchObject({ results: 0, state: "not measured" });
    expect(history[0].answers).toEqual(["1", "4", "5"]);
    for (let i = 0; i < 20; i++) {
      at(12, i);
      const { question: item } = await w.run("dailyPractice:getNext", {
        ...scope,
        now: Date.now(),
      });
      if (!item) break;
      const answers = question(item.skillId, item.form)!.fields.map(([, v]) => String(v));
      const submission = {
        ...scope,
        skillId: item.skillId,
        form: item.form,
        version: item.version,
        answers,
      };
      expect((await w.run("dailyPractice:saveAnswer", submission)).correct.every(Boolean)).toBe(
        true,
      );
      if (item.skillId === skillId) {
        expect(item.form).toBeGreaterThanOrEqual(12);
        expect(w.rows.skill_answers.at(-1)!.version).toBeGreaterThan(2);
        await w.run("dailyPractice:saveAnswer", submission);
        break;
      }
    }
    expect(await report()).toMatchObject({ results: 1 });
    expect(w.rows.skill_answers.slice(0, 12)).toEqual(history);
  },
);

it("counts unchanged questions once across versions and keeps teacher evidence separate", async () => {
  at(0);
  const w = await world();
  const studentId = w.students.Ana;
  const add = async (skillId: string, version: number, form: number, fields: number) =>
    w.ctx.db.insert("skill_answers", {
      studentId,
      courseKey: "im2",
      reason: version === 0 ? "teacher" : "class",
      skillId,
      form,
      version,
      answers: version === 0 ? [] : Array(fields).fill("1"),
      correct: Array(fields).fill(true),
      submittedAt: Date.now(),
    });
  const results = () => studentResults(w.ctx as never, studentId as never);
  const skill = (course: "precalc" | "im2" | "im3", name: string) =>
    objectivesOf(course).find((o) => o.name.startsWith(name))!.skills[0].id;
  const unchanged = skill("im2", "Add polynomials");
  const graph = skill("im2", "Sketch and compare graphs");
  const order = skill("im2", "Write polynomials in standard form");
  const log = skill("im3", "6f.");
  const tangent = skill("precalc", "3.8.A");
  const first = Array.from({ length: 60 }, (_, form) => form).find(
    (form) => !isInLessons(unchanged, form),
  )!;
  await add(unchanged, 1, first, 3);
  await add(unchanged, 2, first, 3);
  await add(graph, 0, 0, 1);
  await add(graph, 2, 0, 5);
  await add(
    "math.us-hs.skill.find-the-midpoint-of-a-segment-in-three-dimensional-space-an",
    2,
    0,
    4,
  );
  const sas = "math.us-hs.skill.prove-triangle-congruence-with-the-sas-postulate";
  await add(sas, 2, 2, 2);
  await add(sas, 2, 34, 2);
  await add(tangent, 2, 0, 3);
  await add(order, 2, 1, 4);
  await add(log, 2, 2, 2);
  await add(order, 2, 4, 5);
  await add(log, 2, 5, 3);
  await add("math.us-hs.skill.graph-dilated-images-and-find-perimeter-relationships", 3, 0, 5);
  await add("math.us-hs.skill.classify-and-graph-polar-functions", 3, 2, 3);
  await add("math.us-hs.skill.graph-limacons-cardioids-and-polar-circles", 3, 5, 3);
  await add("math.us-hs.skill.solve-quadratic-trigonometric-equations-by-factoring", 3, 6, 5);
  await add(
    "math.us-hs.skill.solve-quadratic-trigonometric-inequalities-with-a-sign-chart",
    3,
    1,
    2,
  );
  await add(
    "math.us-hs.skill.graph-piecewise-defined-functions-and-step-functions-greates",
    3,
    1,
    6,
  );
  await add(graph, 3, 2, 7);
  const conversion = "math.us-hs.skill.logarithms-with-negative-and-fractional-exponents";
  const cycles = "math.us-hs.skill.analyze-periodic-phenomena-and-periodic-functions";
  await add(cycles, 1, 0, 5);
  await add(cycles, 2, 1, 5);
  await add(cycles, 3, 2, 5);
  await add(conversion, 3, 0, 2);
  await add(conversion, 3, 1, 2);
  const natural = "math.us-hs.skill.convert-between-natural-logarithmic-and-base-e-exponential";
  await add(natural, 7, 0, 3); // A correct logarithmic equation.
  await add(natural, 7, 1, 2); // Only two numbers.
  await add(natural, 7, 2, 2); // An equation and a number.
  await add(natural, VERSION, 1, 4); // Same seed cannot supply new evidence.
  await add(natural, VERSION, 6, 4);
  expect((await results()).filter((r) => r.skillId === natural).map((r) => r.question)).toEqual([
    "daily.0",
    "daily.2",
    "daily.6",
  ]);
  await add(graph, VERSION, 1, 7);
  expect((await results()).map((r) => r.skillId)).toEqual([
    unchanged,
    graph,
    sas,
    order,
    log,
    graph,
    cycles,
    conversion,
    natural,
    natural,
    natural,
    graph,
  ]);
});

it("offers paper work after all previous questions have been seen", async () => {
  at(0);
  const w = await world();
  await w.lesson("im2", "8.4");
  await w.ctx.db.patch(w.classes.im2, { startUnit: 8 });
  const scope = { studentId: w.students.Ana, courseKey: "im2" };
  const skillId = objectivesOf("im2").find((o) => o.name.startsWith("Sketch and compare graphs"))!
    .skills[0].id;
  for (let form = 0; form < 60; form++) {
    if (isInLessons(skillId, form)) continue;
    await w.ctx.db.insert("skill_answers", {
      ...scope,
      skillId,
      form,
      version: 2,
      reason: "class",
      answers: Array(5).fill("1"),
      correct: Array(5).fill(true),
      submittedAt: Date.now(),
    });
  }
  at(1);
  const practice = await w.run("mastery:getPractice", { ...scope, now: Date.now() });
  expect(practice.usedUp).toContainEqual(expect.objectContaining({ skillId, recorded: 0 }));
});

it("keeps previous synthetic rows and base 10 steps without inferring work from roots", async () => {
  at(0);
  const w = await world();
  const studentId = w.students.Ana;
  for (const objective of objectivesOf("im3").filter((o) => /^(2h|3b|3c|6e)\./.test(o.name))) {
    for (const { id: skillId } of objective.skills) {
      for (let form = 0; form < 3; form++) {
        await w.ctx.db.insert("skill_answers", {
          studentId,
          courseKey: "im3",
          skillId,
          form,
          version: 2,
          reason: "class",
          answers: ["1"],
          correct: [true],
          submittedAt: Date.now(),
        });
      }
    }
  }
  const rows = await studentResults(w.ctx as never, studentId as never);
  const counted = (end: string) =>
    rows.filter((row) => row.skillId.endsWith(end)).map((row) => row.question);
  expect(counted("by-using-synthetic-division")).toEqual(["daily.2"]);
  expect(counted("by-using-common-logarithms")).toEqual(["daily.0", "daily.2"]);
  expect(
    rows.filter((row) =>
      /with-a-common-factor|quadratic-form|zero-produ|leading-coefficient$/.test(row.skillId),
    ),
  ).toEqual([]);
});
