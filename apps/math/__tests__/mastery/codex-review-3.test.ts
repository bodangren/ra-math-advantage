// @vitest-environment node
/** The student histories that failed the third independent review. */
import { afterEach, expect, it, vi } from "vitest";
import { question } from "@/lib/practice/skill-questions";
import { getSkill, skillsOfLesson } from "@/lib/mastery/graph";
import { at, world } from "./world";

vi.setConfig({ testTimeout: 60_000 });
afterEach(() => vi.useRealTimers());

async function start(course: "im1" | "im2" | "im3" | "precalc", lesson: string) {
  at(0);
  const w = await world();
  await w.lesson(course, lesson);
  const studentId = w.students.Ana;
  const ask = (name: string, courseKey: string = course) =>
    w.run((name === "getNext" ? "dailyPractice:" : "mastery:") + name, {
      studentId,
      courseKey,
      now: Date.now(),
    });
  const reply = async (know: boolean) => {
    const { question: item } = await ask("getNext");
    if (!item) return null;
    const answers = know
      ? question(item.skillId, item.form)!.fields.map(([, key]) => String(key))
      : [];
    const args = { studentId, courseKey: course, skillId: item.skillId, form: item.form, answers };
    if (!(await w.run("dailyPractice:saveAnswer", args))) throw new Error("Not saved");
    return item as { skillId: string; form: number; reason: string };
  };
  /** An earlier answer, written directly. */
  const add = (skillId: string, form: number, correct: boolean, courseKey: string = course) =>
    w.ctx.db.insert("skill_answers", {
      studentId,
      courseKey,
      reason: "class",
      skillId,
      form,
      version: 2,
      answers: [],
      correct: [correct],
      submittedAt: Date.now(),
    });
  const state = async (name: string) =>
    (await ask("getObjectives")).find((o: { name: string }) => o.name.startsWith(name))?.state;
  return { w, studentId, ask, reply, add, state };
}

it("keeps the evidence of an objective after 15,000 later answers", async () => {
  const { w, ask, reply } = await start("precalc", "3.1");
  for (let day = 0; day < 4; day++)
    for (let i = 0; i < 12; i++) {
      at(day, i);
      await reply(true);
    }
  const before = await ask("getObjectives");
  expect(before.some((o: { state: string }) => o.state === "mastered")).toBe(true);
  const row = w.rows.skill_answers.at(-1)!;
  for (let i = 0; i < 15_000; i++)
    w.rows.skill_answers.push({
      ...row,
      _id: `skill_answers|later${i}`,
      _creationTime: row._creationTime + 1 + i,
      skillId: "another",
      form: i,
    });
  expect(await ask("getObjectives")).toEqual(before);
});

it("lets the teacher give new evidence for a skill without a new question", async () => {
  const { w, studentId, ask, add } = await start("im1", "1.1");
  const skills = skillsOfLesson("im1", "1.1");
  for (let form = 0; form < 60; form++) {
    at(Math.floor(form / 4), form % 4);
    for (const skill of skills) await add(skill.id, form, form >= 56);
  }
  at(20);
  expect((await ask("getNext")).question).toBeNull();
  const teacher = w.rows.classes.find((row) => row.courseKey === "im1")!.teacherId;
  const save = (skillId: string, recorded: number, correct = true, teacherId = teacher) =>
    w.run("teacher:recordPaperResult", {
      teacherId,
      studentId,
      courseKey: "im1",
      skillId,
      recorded,
      correct,
    });
  const [{ skillId, recorded }] = (await ask("getPractice")).usedUp;
  expect(recorded).toBe(0);
  // Another person, a skill with new questions and a second click save nothing.
  expect(await save(skillId, 0, true, studentId)).toBe(false);
  expect(await save(skillsOfLesson("im1", "3.1")[0].id, 0)).toBe(false);
  expect(await save(skillId, 0)).toBe(true);
  expect(await save(skillId, 0)).toBe(false);
  expect((await ask("getPractice")).usedUp).toContainEqual(
    expect.objectContaining({ skillId, recorded: 1 }),
  );
  // A teacher result is evidence, but it is not Daily Practice of the student.
  expect((await ask("getPractice")).today).toBe(0);
  for (let i = 0; i < 200; i++) {
    at(20 + i);
    const { usedUp } = await ask("getPractice");
    if (!usedUp.length) break;
    for (const item of usedUp) expect(await save(item.skillId, item.recorded)).toBe(true);
  }
  const states = (await ask("getObjectives")).map((o: { state: string }) => o.state);
  expect(new Set(states)).toEqual(new Set(["mastered"]));
});

it("counts the same reviews for the teacher as for the student", async () => {
  const { ask, reply, add } = await start("im3", "6.1");
  await add(skillsOfLesson("im1", "1.1")[0].id, 0, false, "im1");
  for (let i = 0; i < 40; i++) {
    at(100, i);
    if (!(await reply(true))) break;
  }
  expect((await ask("getNext")).question).toBeNull();
  expect((await ask("getPractice")).reviews).toBe(0);
});

it("counts the repair of an earlier objective as earlier work", async () => {
  const { w, ask, reply, add } = await start("precalc", "3.1");
  for (let day = 0; day < 6; day++)
    for (let i = 0; i < 12; i++) {
      at(day, i);
      await reply(true);
    }
  const own = skillsOfLesson("precalc", "3.1").filter((skill) => skill.objectives.length);
  w.rows.class_lessons = [];
  await w.lesson("precalc", "3.2");
  at(100);
  for (const { id } of own) {
    const used = w.rows.skill_answers.filter((row) => row.skillId === id).map((row) => row.form);
    await add(id, Math.max(...used) + 1, false);
  }
  const now = new Set(skillsOfLesson("precalc", "3.2").map((skill) => skill.id));
  let earlier = 0;
  for (let i = 0; i < 12; i++) {
    at(101, i);
    const item = await reply(true);
    if (!item) break;
    const isClass = ["class", "return"].includes(item.reason);
    // Only a skill of the assigned lesson is class work.
    if (own.some((skill) => skill.id === item.skillId) && !now.has(item.skillId))
      expect(isClass, getSkill(item.skillId)!.title).toBe(false);
    if (!isClass) earlier++;
    expect(earlier).toBeLessThanOrEqual((i + 1) / 2);
  }
  expect((await ask("getObjectives")).length).toBeGreaterThan(1);
});
