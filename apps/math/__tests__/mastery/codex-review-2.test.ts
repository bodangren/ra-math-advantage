// @vitest-environment node
/** The student histories that failed the second independent review. */
import { afterEach, expect, it, vi } from "vitest";
import { question } from "@/lib/practice/skill-questions";
import { at, world } from "./world";

afterEach(() => vi.useRealTimers());

async function start(course: "im1" | "im3" | "precalc", lesson: string) {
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
    const args = {
      studentId,
      courseKey: course,
      skillId: item.skillId,
      form: item.form,
      version: item.version,
      answers,
    };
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
  return { w, ask, reply, add };
}

it("starts each day with class work for a student who does not know anything", async () => {
  const { reply } = await start("precalc", "3.1");
  for (let day = 0; day < 4; day++) {
    const reasons: string[] = [];
    for (let i = 0; i < 12; i++) {
      at(day, i);
      const item = await reply(false);
      if (item) reasons.push(item.reason);
    }
    expect(["class", "return"]).toContain(reasons[0]);
  }
});

it("keeps earlier work at half or less while class work is ready", async () => {
  const { reply, add } = await start("im3", "6.1");
  // Three skills of IM1 are due for review after 100 days.
  const early = [
    "evaluate-numerical-expressions-accurately-using-the-order-of",
    "evaluate-algebraic-expressions-by-substituting-given-values",
    "solve-multi-step-linear-equations-using-properties-of-equali",
  ];
  for (const id of early)
    for (const form of [0, 1]) await add("math.us-hs.skill." + id, form, true, "im1");
  let earlier = 0;
  for (let i = 0; i < 12; i++) {
    at(100, i);
    const item = await reply(true);
    if (item && !["class", "return"].includes(item.reason)) earlier++;
    expect(earlier).toBeLessThanOrEqual((i + 1) / 2);
  }
  expect(earlier).toBeGreaterThanOrEqual(3);
});

it("keeps an objective in the report after a missed review", async () => {
  const { w, ask, reply } = await start("precalc", "3.1");
  for (let day = 0; day < 4; day++)
    for (let i = 0; i < 12; i++) {
      at(day, i);
      await reply(true);
    }
  const before = await ask("getObjectives");
  const proven = before.filter((o: { state: string }) => o.state === "mastered");
  expect(proven.length).toBeGreaterThan(0);
  w.rows.class_lessons = [];
  await w.lesson("precalc", "3.2");
  at(110);
  for (let i = 0; i < 12; i++) {
    at(110, i);
    await reply(false);
  }
  const after = await ask("getObjectives");
  const states = proven.map(
    ({ name }: { name: string }) => after.find((o: { name: string }) => o.name === name)?.state,
  );
  expect(states).not.toContain(undefined);
  expect(states.some((state: string) => !["mastered", "review due"].includes(state))).toBe(true);
});

it("tells the student and the teacher when a skill has no new question", async () => {
  const { w, ask, add } = await start("im1", "1.1");
  const ids = [...new Set((await ask("getObjectives")).map((o: { name: string }) => o.name))];
  expect(ids.length).toBeGreaterThan(0);
  // Use all questions of each class skill. Only the last four answers are correct.
  for (let form = 0; form < 60; form++) {
    at(Math.floor(form / 4), form % 4);
    const { skillsOfLesson } = await import("@/lib/mastery/graph");
    for (const skill of skillsOfLesson("im1", "1.1")) await add(skill.id, form, form >= 56);
  }
  at(20);
  const { question: item, usedUp } = await ask("getNext");
  expect(item).toBeNull();
  expect(usedUp.length).toBeGreaterThan(0);
  const practice = await ask("getPractice");
  expect(practice.reviews).toBe(0);
  expect(practice.help.join()).toContain("no new questions");
  expect(w.rows.skill_answers.length).toBeGreaterThan(0);
});

it("does not repeat a question that is older than the evidence limit", async () => {
  const { ask, add, w } = await start("precalc", "3.1");
  const first = (await ask("getNext")).question;
  await add(first.skillId, first.form, true);
  const row = w.rows.skill_answers[0];
  for (let i = 0; i < 15_000; i++)
    w.rows.skill_answers.push({
      ...row,
      _id: `skill_answers|old${i}`,
      _creationTime: row._creationTime + 1 + i,
      skillId: "another",
      form: i,
    });
  const next = (await ask("getNext")).question;
  expect([next.skillId, next.form]).not.toEqual([first.skillId, first.form]);
});

it("shows the last Daily Practice answer of the selected course only", async () => {
  const { ask, reply } = await start("precalc", "3.1");
  await reply(true);
  expect((await ask("getPractice")).lastAt).not.toBeNull();
  expect((await ask("getPractice", "im3")).lastAt).toBeNull();
});
