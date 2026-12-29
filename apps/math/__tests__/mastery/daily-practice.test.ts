// @vitest-environment node
/** Daily Practice through the real server functions, for a class that starts in the middle of a course. */
import { afterAll, describe, expect, it, vi } from "vitest";
import type { ObjectiveRow } from "@/components/courses/ObjectiveStates";
import { VERSION } from "@/convex/mastery";
import graph from "@/curriculum/skill-links.json";
import checkpointSkills from "@/curriculum/checkpoint-skills.json";
import { INDEPENDENT_MODULES } from "@/lib/courses/independent";
import {
  courseNames,
  currentSkillId,
  getSkill,
  isTaughtBy,
  prerequisitesOf,
} from "@/lib/mastery/graph";
import { lessonResults, lessonSkillId } from "@/lib/mastery/lesson-evidence";
import { question } from "@/lib/practice/skill-questions";
import { at, world, type Course, type Student } from "./world";

vi.setConfig({ testTimeout: 60_000 });
afterAll(() => void vi.useRealTimers());

type World = Awaited<ReturnType<typeof world>>;
async function school(courseKey: Course, lesson: string) {
  at(0);
  const w = await world();
  await w.lesson(courseKey, lesson);
  await w.ctx.db.patch(w.classes[courseKey], { startUnit: Number(lesson.split(".")[0]) });
  const scope = (student: Student) => ({ studentId: w.students[student], courseKey });
  const next = async (student: Student = "Ana") =>
    (await w.run("dailyPractice:getNext", { ...scope(student), now: Date.now() })).question;
  const answer = async (correct: boolean, student: Student = "Ana") => {
    const item = await next(student);
    // No answers mean "I do not know this yet".
    const answers = correct
      ? question(item.skillId, item.form)!.fields.map(([, key]) => String(key))
      : [];
    const saved = await w.run("dailyPractice:saveAnswer", {
      ...scope(student),
      skillId: item.skillId,
      form: item.form,
      version: item.version,
      answers,
    });
    return { item, saved };
  };
  return { w, scope, next, answer };
}
const rows = (w: World) => w.rows.skill_answers ?? [];

async function sharedObjective(w: World, courseKey: Course, goal: string) {
  const args = { studentId: w.students.Ana, courseKey, now: Date.now() };
  const student: ObjectiveRow[] = await w.run("mastery:getObjectives", args);
  const teacher = await w.run("teacher:getTeacherStudentDetail", {
    ...args,
    userId: w.teacher,
    classId: w.classes[courseKey],
  });
  const parent = await w.run("parent/visualization:projectParentVisualizationQuery", {
    studentId: args.studentId,
    parentProfileId: w.parent,
  });
  expect(teacher.objectives).toEqual(student);
  expect(
    parent.find((row: { courseKey: string }) => row.courseKey === courseKey).objectives,
  ).toEqual(student);
  return student.find((row) => row.name.startsWith(goal))!;
}

it("requires another way to compare rates after twelve AP 1.2.A graph checks", async () => {
  const { w, next, answer } = await school("precalc", "1.2");
  for (let i = 0; i < 12; i++) {
    at(Math.floor(i / 6), i);
    await w.skillCheck("Ana", "1.2", 859);
  }
  const report = () => sharedObjective(w, "precalc", "1.2.A");
  expect(await report()).toMatchObject({ results: 12, state: "not enough evidence" });
  at(2);
  let comparisons = 0;
  for (let i = 0; i < 12 && comparisons < 2; i++) {
    at(2, i);
    const item = await next();
    expect(item).toBeTruthy();
    if (item.skillId.endsWith("compare-pointwise-rates-of-change-from-graphs"))
      expect(item.form % 3).not.toBe(0);
    const { saved } = await answer(true);
    expect(saved.correct.every(Boolean)).toBe(true);
    if (
      item.skillId.endsWith("compare-pointwise-rates-of-change-from-graphs") &&
      item.form % 3 !== 0
    )
      comparisons++;
    if (comparisons < 2) expect((await report()).state).toBe("not enough evidence");
  }
  expect(comparisons).toBe(2);
  expect((await report()).state).toBe("mastered");
});

it.each([
  ["precalc", "3.2", "3.2.A", "Evaluate tangent from terminal ray coordinates"],
  ["im2", "11.1", "Add polynomials", "Add polynomials by combining like terms"],
] as const)(
  "counts a proven prerequisite and still finishes repair in %s Lesson %s",
  async (courseKey, lesson, goal, title) => {
    const { w, next, answer } = await school(courseKey, lesson);
    const report = () => sharedObjective(w, courseKey, goal);
    const status = (row: ObjectiveRow) =>
      row
        .skills!.flatMap((skill) => skill.prerequisites?.flat() ?? [])
        .find((item) => item.title === title)?.state;
    for (const day of [0, 1, 2, 4, 5]) {
      for (let i = 0; i < 20; i++) {
        at(day, i);
        if (!(await next())) break;
        await answer(true);
      }
    }
    expect((await report()).state).toBe("mastered");
    let minute = 0;
    const nextOnSkill = async () => {
      while (minute < 20) {
        at(60, minute++);
        const item = await next();
        if (!item || item.title === title) return item;
        await answer(true);
      }
    };
    expect(await nextOnSkill()).toMatchObject({ title, reason: "review" });
    await answer(false);
    expect(status(await report())).toBe("not met");
    const first = await nextOnSkill();
    expect(first.title).toBe(title);
    await answer(true);
    const recovered = await report();
    expect(recovered.state).toBe("mastered");
    expect.soft(status(recovered)).toBe("met");
    if (courseKey === "precalc") {
      // IM3 uses the tangent skill. Only AP 3.2.A requires it for proficiency.
      await w.lesson("im3", "9.2");
      const earlier = await sharedObjective(w, "im3", "9d.");
      expect(earlier.results).toBe(0);
      expect.soft(status(earlier)).toBe("met");
    }
    const second = await nextOnSkill();
    expect(second).toMatchObject({ title, reason: "repair" });
    expect(second.form).not.toBe(first.form);
  },
);

it("has a worked example for every reachable prerequisite without a lesson in this course", () => {
  for (const course of Object.values(courseNames)) {
    const here = new Set(
      graph.skills
        .filter((s) => s.lessons.some((l) => l.startsWith(course + " ")))
        .map((s) => s.id),
    );
    const accessible = new Set(here);
    for (const id of accessible) {
      for (const prerequisite of prerequisitesOf(id)) accessible.add(prerequisite.id);
      if (!here.has(id)) expect(getSkill(id)?.workedExample, id).toMatch(/\S/);
    }
  }
});

it("teaches an IM1 prerequisite after a saved miss in AP without crediting the target", async () => {
  const { w, next, answer } = await school("precalc", "3.1");
  const target = await next();
  await answer(false);
  at(0, 1);
  const earlier = await next();
  expect(earlier.title).toBe("Evaluate functions at numerical inputs");
  expect(earlier.lesson).toBeUndefined();
  expect(earlier.workedExample).toBeUndefined();
  const { saved } = await answer(false);
  expect(saved.workedExample).toContain("f(");
  expect((await sharedObjective(w, "precalc", "3.1.B")).results).toBe(1);
  for (let i = 2; i < 32; i++) {
    at(Math.floor(i / 10), i % 10);
    const q = await next();
    if (!q) continue;
    if (q.skillId === target.skillId) {
      expect(q.form).not.toBe(target.form);
      expect(q.reason).toBe("return");
      expect((await sharedObjective(w, "precalc", "3.1.B")).results).toBe(1);
      return;
    }
    expect((await answer(true)).saved.workedExample).toBeUndefined();
  }
  throw Error("Missing return to AP 3.1");
});

it.each([
  ["im3", "6.3", "6f.", "Evaluate functions at numerical inputs"],
  ["precalc", "3.8", "3.8.A", "Find exact trigonometric values at special angles"],
] as const)(
  "reports direct prerequisite evidence separately in %s Lesson %s",
  async (courseKey, lesson, goal, earlier) => {
    const { w, next, answer } = await school(courseKey, lesson);
    const report = () => sharedObjective(w, courseKey, goal);
    const status = (row: ObjectiveRow) =>
      row.skills![0].prerequisites?.flat().find((item) => item.title === earlier)?.state;
    const initial = await report();
    expect(initial.provisionalLinks).toBe(true);
    expect(status(initial)).toBe("not known");
    const target = initial.skills![0].title;
    let missed = false;
    const states = [];
    for (let i = 0; i < 36; i++) {
      at(Math.floor(i / 10), i % 10);
      const item = await next();
      if (!item) continue;
      if (item.title === target) {
        if (missed) {
          expect(item.reason).toBe("return");
          expect(states).toEqual(["not met", "not known", "met"]);
          return;
        }
        await answer(false);
        missed = true;
      } else if (missed && item.title === earlier) {
        await answer(item.reason === "repair");
        const current = await report();
        expect(current).toMatchObject({ results: 1, state: "not enough evidence" });
        states.push(status(current));
      } else {
        await answer(true);
      }
    }
    throw new Error("The student did not return to the target skill");
  },
);

it.each([0, 1])(
  "checks substitution after an AP 2.14.A miss with %i prior successes",
  async (prior) => {
    const { w, scope, answer, next } = await school("precalc", "2.14");
    const target = "math.us-hs.skill.construct-logarithmic-models-from-data";
    const [log, subtract, substitute] = prerequisitesOf(target).map(({ id }) => id);
    expect(substitute).toContain("substitute");
    const history = prior ? [log, log, subtract, substitute] : [log, log, subtract];
    for (const [i, skillId] of history.entries()) {
      at(0, i);
      const form = i === 1 ? 1 : 0;
      const fields = question(skillId, form)!.fields;
      await w.ctx.db.insert("skill_answers", {
        ...scope("Ana"),
        courseKey: skillId === log ? "im3" : "im1",
        skillId,
        form,
        reason: "class",
        version: VERSION,
        correct: fields.map(() => skillId !== subtract),
        answers: skillId === subtract ? [] : fields.map(([, key]) => String(key)),
        submittedAt: Date.now(),
      });
    }
    at(0, 4);
    const { item } = await answer(false);
    expect(item.skillId).toBe(target);
    at(0, 5);
    expect(await next()).toMatchObject({ skillId: substitute, reason: "check" });
    await answer(true);
    expect(await next()).toMatchObject({ skillId: target, reason: "return" });
  },
);

it.each([
  ["im1", "3.5", "Describe end behavior", 0, "mastered"],
  ["im2", "8.3", "Identify end behavior of graphs and functions", 0, "mastered"],
  ["im1", "1.2", "Write algebraic expressions", 4, "not yet proficient"],
] as const)(
  "uses the chance of guessing each question in %s %s",
  async (course, lesson, name, miss, state) => {
    const { w, scope } = await school(course, lesson);
    const skillId = graph.skills.find((s) => s.objectives.some(([title]) => title === name))!.id;
    for (let form = 0; form < 12; form++) {
      at(Math.floor(form / 4), form);
      const fields = question(skillId, form)!.fields;
      await w.ctx.db.insert("skill_answers", {
        ...scope("Ana"),
        skillId,
        form,
        reason: "class",
        version: VERSION,
        correct: fields.map(() => form !== miss),
        answers: form === miss ? [] : fields.map(([, key]) => String(key)),
        submittedAt: Date.now(),
      });
    }
    expect(await sharedObjective(w, course, name)).toMatchObject({ results: 12, state });
  },
);

it("keeps alternative prerequisite methods together in IM1 Lesson 8.5", async () => {
  const { w, scope } = await school("im1", "8.5");
  const report: ObjectiveRow[] = await w.run("mastery:getObjectives", {
    ...scope("Ana"),
    now: Date.now(),
  });
  const row = report.find((item) => item.name === "Generate geometric sequence terms")!;
  const target = row.skills!.find((skill) => skill.title.startsWith("Determine an initial term"))!;
  expect(target.prerequisites?.map((group) => group.map((item) => item.title))).toEqual([
    ["Write an exponential function from two points"],
    [
      "Extend a geometric sequence forward or backward using its common ratio",
      "Evaluate a specified term of a geometric sequence with an explicit formula",
    ],
  ]);
});

describe.each([
  ["im3", "6.1"],
  ["precalc", "3.2"],
] as const)("a new student in %s Lesson %s", (courseKey, lesson) => {
  it("gets a class question, then an earlier skill after a miss, then the class skill again", async () => {
    const { next, answer } = await school(courseKey, lesson);
    const first = await next();
    expect(first.reason).toBe("class");
    expect(JSON.stringify(first)).not.toContain("hint");
    const { saved } = await answer(false);
    expect(saved.correct).not.toContain(true);
    const check = await next();
    expect(check.reason).toBe("check");
    expect(check.target).toBe(first.title);

    // Correct answers prove the earlier skills. Then the student returns to a new class question.
    let last = check;
    for (let i = 0; i < 40 && last.reason !== "return"; i++) {
      await answer(true);
      last = await next();
    }
    expect(last).toMatchObject({ reason: "return", skillId: first.skillId });
    expect(last.form).not.toBe(first.form);
    expect(last.prompt).not.toBe(first.prompt);
  });

  it("gives different next questions and different reports to a correct and an incorrect student", async () => {
    const { w, scope, answer } = await school(courseKey, lesson);
    const asked = { Ana: [] as string[], Ben: [] as string[] };
    for (let i = 0; i < 6; i++) {
      at(0, i);
      for (const student of ["Ana", "Ben"] as const) {
        const { item } = await answer(student === "Ana", student);
        asked[student].push(item.skillId);
      }
    }
    expect(asked.Ana[0]).toBe(asked.Ben[0]);
    expect(asked.Ana).not.toEqual(asked.Ben);
    const report = (student: Student) =>
      w.run("mastery:getObjectives", { ...scope(student), now: Date.now() });
    expect(await report("Ana")).not.toEqual(await report("Ben"));
  });

  it("reaches mastery of an objective after correct work on several days", async () => {
    const { w, scope, next, answer } = await school(courseKey, lesson);
    for (let day = 0; day < 12; day++)
      for (let i = 0; i < 12; i++) {
        at(day, i);
        if (await next()) await answer(true);
      }
    const report = await w.run("mastery:getObjectives", { ...scope("Ana"), now: Date.now() });
    expect(report.map((row: any) => row.state)).toContain("mastered");
  });
});

describe("the required results of the scenarios", () => {
  const report = async ({ w, scope }: Awaited<ReturnType<typeof school>>) =>
    w.run("mastery:getObjectives", { ...scope("Ana"), now: Date.now() });

  it("says that nothing is measured for a new student, and not that a student struggles after one answer", async () => {
    const s = await school("im3", "6.1");
    const states = async () => new Set((await report(s)).map((row: any) => row.state));
    expect(await states()).toEqual(new Set(["not measured"]));
    await s.answer(true);
    expect(await states()).toContain("not enough evidence");
    expect(await states()).not.toContain("difficulty");
  });

  it("gives each due review after 80 days, in turn with class questions", async () => {
    const s = await school("im3", "6.1");
    for (let day = 0; day < 2; day++)
      for (let i = 0; i < 8; i++) {
        at(day, i);
        if (await s.next()) await s.answer(true);
      }
    const known = new Set(rows(s.w).map((row) => row.skillId));
    at(80);
    const reviewed = new Set<string>();
    let last = "";
    let classDone = false;
    for (let i = 0; i < 2 * known.size + 2; i++) {
      at(80, i);
      const item = await s.next();
      if (!item) break;
      if (item.reason === "review") {
        // Reviews follow each other only when no class question is left for today.
        if (last === "review") classDone = true;
        reviewed.add(item.skillId);
      } else {
        expect(classDone).toBe(false);
        known.delete(item.skillId);
      }
      last = item.reason;
      await s.answer(true);
    }
    expect(reviewed.size).toBeGreaterThan(0);
    // A class question about the skill also renews its memory.
    expect([...known].filter((id) => !reviewed.has(id))).toEqual([]);
  });

  it("uses a result from Integrated Math 3 in AP Precalculus", async () => {
    const s = await school("im3", "6.1");
    await s.w.lesson("precalc", "2.11");
    for (let i = 0; i < 12; i++) {
      at(0, i);
      if (await s.next()) await s.answer(true);
    }
    await s.w.ctx.db.patch(s.w.classes.precalc, { startUnit: 2 });
    const ap = await s.w.run("mastery:getObjectives", {
      studentId: s.w.students.Ana,
      courseKey: "precalc",
      now: Date.now(),
    });
    expect(ap.some((row: any) => row.results > 0)).toBe(true);
  });
});

describe("saved answers", () => {
  it("does not check an older question against the current answer key", async () => {
    const { w, scope, next } = await school("im3", "6.1");
    const { skillId, form, version } = await next();
    const attempt = { ...scope("Ana"), skillId, form, answers: [] };
    expect(
      await w.run("dailyPractice:saveAnswer", { ...attempt, version: VERSION - 1 }),
    ).toBeNull();
    expect(rows(w)).toHaveLength(0);
    expect(version).toBe(VERSION);
    expect(await w.run("dailyPractice:saveAnswer", { ...attempt, version })).toBeTruthy();
  });

  it("recovers only the same answer in the original course after a second class saves work", async () => {
    const { w, scope, next } = await school("im3", "6.1");
    const { skillId, form, version } = await next();
    const answers = question(skillId, form)!.fields.map(([, key]) => String(key));
    const first = { ...scope("Ana"), skillId, form, version, answers };
    const feedback = await w.run("dailyPractice:saveAnswer", first);
    expect(feedback.correct.every(Boolean)).toBe(true);
    await w.lesson("im1", "1.1");
    at(0, 1);
    const other = { ...scope("Ana"), courseKey: "im1" };
    const { question: item } = await w.run("dailyPractice:getNext", { ...other, now: Date.now() });
    await w.run("dailyPractice:saveAnswer", {
      ...other,
      skillId: item.skillId,
      form: item.form,
      version: item.version,
      answers: [],
    });
    expect(rows(w)).toHaveLength(2);
    expect(await w.run("dailyPractice:saveAnswer", first)).toEqual(feedback);
    expect(await w.run("dailyPractice:saveAnswer", { ...first, answers: [] })).toBeNull();
    expect(await w.run("dailyPractice:saveAnswer", { ...first, ...other })).toBeNull();
    expect(rows(w)).toHaveLength(2);
  });

  it("accepts only the question that the server selected, one time", async () => {
    const { w, scope, next } = await school("im3", "6.1");
    const { skillId, form, version, fields } = await next();
    const answers = fields.map(({ options }: any) => options?.[0] ?? "0");
    const save = (changes: object) =>
      w.run("dailyPractice:saveAnswer", {
        ...scope("Ana"),
        skillId,
        form,
        version,
        answers,
        ...changes,
      });
    const other = question(skillId, form + 1)!.fields.map(([, key]) => String(key));
    expect(await save({ form: form + 1, answers: other })).toBeNull();
    expect(await save({ skillId: "unknown" })).toBeNull();
    expect(await save({ courseKey: "none" })).toBeNull();
    expect(rows(w)).toHaveLength(0);
    expect(await save({})).toEqual(await save({}));
    expect(rows(w)).toHaveLength(1);
  });

  it("does not save an entry that is not a number", async () => {
    const { w, scope, next } = await school("im3", "6.1");
    const { skillId, form, version, fields } = await next();
    const saved = await w.run("dailyPractice:saveAnswer", {
      ...scope("Ana"),
      skillId,
      form,
      version,
      answers: fields.map(() => "invalid"),
    });
    expect(saved.invalid).toEqual(fields.map((field: any) => field.label));
    expect(rows(w)).toHaveLength(0);
  });

  it("never gives the same question two times, also in reviews", async () => {
    const { w, next, answer } = await school("precalc", "3.1");
    for (let day = 0; day < 200; day += 4)
      for (let i = 0; i < 6; i++) {
        at(day, i);
        if (await next()) await answer(i % 5 !== 3);
      }
    const asked = rows(w).map((row) => `${row.skillId} ${row.form}`);
    expect(asked.length).toBeGreaterThan(20);
    expect(new Set(asked).size).toBe(asked.length);
  });

  it("keeps a proven objective when the teacher assigns another lesson", async () => {
    const { w, scope, next, answer } = await school("im3", "6.1");
    for (let day = 0; day < 12; day++)
      for (let i = 0; i < 12; i++) {
        at(day, i);
        if (await next()) await answer(true);
      }
    const proven = async () =>
      (await w.run("mastery:getObjectives", { ...scope("Ana"), now: Date.now() }))
        .filter((row: any) => ["proficient", "mastered"].includes(row.state))
        .map((row: any) => row.name);
    const before = await proven();
    expect(before.length).toBeGreaterThan(0);
    await w.lesson("im3", "6.4");
    expect(await proven()).toEqual(before);
  });

  it("also asks the earlier skill that an objective of the lesson needs", async () => {
    const { w, scope, next, answer } = await school("im1", "7.3");
    const asked = new Set<string>();
    for (let day = 0; day < 20; day++)
      for (let i = 0; i < 12; i++) {
        at(day, i);
        const item = await next();
        if (!item) break;
        asked.add(item.skillId);
        await answer(true);
      }
    // The number of solutions belongs to Lesson 7.1. The objective "Use graphs to solve equation
    // systems" needs it, and Lesson 7.3 has this objective too.
    expect(asked).toContain("math.us-hs.skill.determine-the-number-of-solutions-from-a-graph");
    const report = await w.run("mastery:getObjectives", { ...scope("Ana"), now: Date.now() });
    expect(new Set(report.map((row: any) => row.state))).toEqual(new Set(["mastered"]));
  });

  it("resets both practice counts at midnight in Bangkok and keeps the last answer", async () => {
    const { w, scope, answer } = await school("im3", "6.1");
    const check = async (today: number, lastAt: number) => {
      const args = { ...scope("Ana"), now: Date.now() };
      expect(await w.run("dailyPractice:getNext", args)).toMatchObject({ today });
      expect(await w.run("mastery:getPractice", args)).toMatchObject({ today, lastAt });
    };
    const midnight = Date.parse("2027-01-05T00:00:00+07:00");
    vi.setSystemTime(midnight - 1);
    await answer(true);
    await check(1, midnight - 1);
    vi.setSystemTime(midnight);
    await check(0, midnight - 1);
    await answer(false);
    await check(1, midnight);
    vi.setSystemTime(Date.parse("2027-01-05T00:00:00Z"));
    await check(1, midnight);
  });

  it("shows the teacher the skills that need help and the reviews that are due", async () => {
    const { w, scope, answer } = await school("im3", "6.1");
    const practice = (now = Date.now()) => w.run("mastery:getPractice", { ...scope("Ana"), now });
    const objectives: ObjectiveRow[] = await w.run("mastery:getObjectives", {
      ...scope("Ana"),
      now: Date.now(),
    });
    expect(await practice()).toEqual({
      today: 0,
      lastAt: null,
      reviews: 0,
      help: [],
      usedUp: [],
      objectives: objectives.map(({ name, lessons, state, results, needed }) => ({
        name,
        lessons,
        state,
        results,
        needed,
      })),
    });
    for (let i = 0; i < 24; i++) {
      at(0, i);
      await answer(false).catch(() => null);
    }
    const first = await practice();
    expect(first.today).toBe(rows(w).length);
    expect(first.help.length).toBeGreaterThan(0);
    // A missed skill needs repair and not a review.
    expect((await practice(Date.now() + 30 * 86_400_000)).reviews).toBe(0);
    for (let day = 1; day < 8; day++)
      for (let i = 0; i < 12; i++) {
        at(day, i);
        await answer(true).catch(() => null);
      }
    expect((await practice(Date.now() + 60 * 86_400_000)).reviews).toBeGreaterThan(0);
  });

  it("does not bring AP Precalculus reviews into Integrated Math 3", async () => {
    const { w, scope } = await school("precalc", "3.1");
    await w.lesson("im3", "6.1");
    await w.ctx.db.patch(w.classes.im3, { startUnit: 6 });
    const step = async (courseKey: string, correct: boolean) => {
      const who = { studentId: scope("Ana").studentId, courseKey };
      const { question: item, today } = await w.run("dailyPractice:getNext", {
        ...who,
        now: Date.now(),
      });
      const answers = correct
        ? question(item.skillId, item.form)!.fields.map(([, key]) => String(key))
        : [];
      await w.run("dailyPractice:saveAnswer", {
        ...who,
        skillId: item.skillId,
        form: item.form,
        version: item.version,
        answers,
      });
      return { ...item, today };
    };
    for (let i = 0; i < 4; i++) {
      at(0, i);
      await step("precalc", true);
    }
    at(60);
    const first = await step("im3", true);
    expect(first.today).toBe(0);
    expect(first.lesson?.number).toBe("6.1");
  });

  it("counts as work on the teacher dashboard", async () => {
    const { w, answer } = await school("im3", "6.1");
    const inactive = async () => {
      const { students } = await w.run("teacher:getTeacherDashboardData", {
        userId: w.teacher,
        courseKey: "im3",
        now: Date.now(),
      });
      return students.find((row: any) => row.id === w.students.Ana).inactive;
    };
    at(20);
    expect(await inactive()).toBe(true);
    await answer(true);
    expect(await inactive()).toBe(false);
  });
});

describe("the work of a lesson", () => {
  const reported = async (w: World, courseKey: Course) =>
    (
      await w.run("mastery:getObjectives", {
        studentId: w.students.Ana,
        courseKey,
        now: Date.now(),
      })
    ).map((row: any) => row.results);

  it.each([
    ["im1", "1.1", 0],
    ["im2", "1.1", 0],
    ["im3", "6.4", 9],
  ] as const)(
    "counts the first answers of %s Lesson %s one time",
    async (courseKey, n, example) => {
      const { w } = await school(courseKey, n);
      expect(new Set(await reported(w, courseKey))).toEqual(new Set([0]));
      await w.answer("Ana", courseKey, n, example, { wrong: true });
      const first = await reported(w, courseKey);
      expect(Math.max(...first)).toBeGreaterThan(0);
      // A correction of the same question is not new evidence.
      at(0, 5);
      await w.answer("Ana", courseKey, n, example);
      expect(await reported(w, courseKey)).toEqual(first);
    },
  );

  it("excludes IM3 6.3 Change of Base when the saved answer records a revealed step", async () => {
    const { w } = await school("im3", "6.3");
    const { submissionId } = await w.answer("Ana", "im3", "6.3", 5);
    expect(Math.max(...(await reported(w, "im3")))).toBeGreaterThan(0);
    const { submissionData } = await w.ctx.db.get(submissionId);
    submissionData.parts[0].revealStepsSeen = 1;
    await w.ctx.db.patch(submissionId, { submissionData });
    expect(new Set(await reported(w, "im3"))).toEqual(new Set([0]));
  });

  it("keeps the independent answers when one IM1 1.1 question has a revealed step", () => {
    const id = "math.im1.lesson.1.1.independent";
    const parts = ["q1", "q2", "q3"].map((partId) => ({
      partId,
      isCorrect: true,
      revealStepsSeen: partId === "q1" ? 1 : 0,
    }));
    const row = {
      attemptOrdinal: 1,
      score: 3,
      maxScore: 3,
      submittedAt: 5,
      submissionData: { parts },
    };
    expect(lessonResults(id, row).map((result) => result.question)).toEqual([
      `${id}.q2`,
      `${id}.q3`,
    ]);
  });

  it.each(["im1", "im2"] as const)("counts the first answer to a checkpoint of %s", async (key) => {
    const [slug, skill] = Object.entries(checkpointSkills[key]).find((entry) => entry[1])!;
    const row = { attemptOrdinal: 1, score: 1, maxScore: 1, submittedAt: 5 };
    const parts = [{ partId: "response", isCorrect: true, hintsUsed: 0 }];
    const [, unit, lesson] = /^module-(\d+)-lesson-(\d+)$/.exec(slug)!;
    const id = `math.${key}.lesson.${unit}.${lesson}.checkpoint`;
    expect(lessonResults(id, { ...row, submissionData: { parts } })).toEqual([
      { skillId: currentSkillId(skill!), question: `${id}.all`, correct: true, at: 5 },
    ]);
    expect(lessonResults(id, { ...row, attemptOrdinal: 2, submissionData: { parts } })).toEqual([]);
    const helped = [{ ...parts[0], hintsUsed: 1 }];
    expect(lessonResults(id, { ...row, submissionData: { parts: helped } })).toEqual([]);
    const revealed = [{ ...parts[0], revealStepsSeen: 1 }];
    expect(lessonResults(id, { ...row, submissionData: { parts: revealed } })).toEqual([]);
  });

  it("gives each lesson question a skill that the class has met", () => {
    for (const course of ["im1", "im2"] as const) {
      for (const lessons of INDEPENDENT_MODULES[course])
        for (const [slug, { questions }] of Object.entries(lessons))
          for (const { skill, question } of questions) {
            // An empty name: the answer proves no single skill.
            if (!skill) continue;
            const id = lessonSkillId(skill);
            expect(getSkill(id), skill).toBeDefined();
            const lesson = slug.replace("module-", "").replace("-lesson-", ".");
            expect(isTaughtBy(course, [lesson], id), `${course} ${lesson} ${question}`).toBe(true);
          }
      for (const [slug, skill] of Object.entries(checkpointSkills[course]))
        if (skill) expect(getSkill(skill), slug).toBeDefined();
    }
  });
});
