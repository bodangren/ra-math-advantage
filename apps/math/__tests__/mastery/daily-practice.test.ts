// @vitest-environment node
/** Daily Practice through the real server functions, for a class that starts in the middle of a course. */
import { afterAll, describe, expect, it, vi } from "vitest";
import checkpointSkills from "@/curriculum/checkpoint-skills.json";
import { INDEPENDENT_MODULES } from "@/lib/courses/independent";
import { currentSkillId, getSkill, isTaughtBy } from "@/lib/mastery/graph";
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
      answers,
    });
    return { item, saved };
  };
  return { w, scope, next, answer };
}
const rows = (w: World) => w.rows.skill_answers ?? [];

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
  it("accepts only the question that the server selected, one time", async () => {
    const { w, scope, next } = await school("im3", "6.1");
    const { skillId, form, fields } = await next();
    const answers = fields.map(({ options }: any) => options?.[0] ?? "0");
    const save = (changes: object) =>
      w.run("dailyPractice:saveAnswer", { ...scope("Ana"), skillId, form, answers, ...changes });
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
    const { skillId, form, fields } = await next();
    const saved = await w.run("dailyPractice:saveAnswer", {
      ...scope("Ana"),
      skillId,
      form,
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
    const objectives = await w.run("mastery:getObjectives", { ...scope("Ana"), now: Date.now() });
    expect(await practice()).toEqual({
      today: 0,
      lastAt: null,
      reviews: 0,
      help: [],
      usedUp: [],
      objectives,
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
