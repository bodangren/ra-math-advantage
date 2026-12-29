// @vitest-environment node
import { afterEach, expect, it, vi } from "vitest";
import { formsOf, isInLessons } from "@/lib/mastery/questions";
import { at, world } from "./world";

vi.setConfig({ testTimeout: 60_000 });
afterEach(() => vi.useRealTimers());

const skillId = "math.us-hs.skill.apply-linear-transformations-using-matrices";

async function classroom(version: 4 | 5, miss?: number) {
  at(0);
  const w = await world();
  const courseKey = "precalc";
  await w.lesson(courseKey, "4.12");
  const scope = { studentId: w.students.Ana, courseKey };
  for (let form = 0; form < formsOf(skillId); form++) {
    // Leave a direct problem unused in the old bank. All basis-image seeds have been seen.
    if (isInLessons(skillId, form) || (version === 4 && form === 59)) continue;
    at(Math.floor(form / 4), form % 4);
    const parts = version === 4 && form % 2 === 0 ? 4 : 6;
    await w.ctx.db.insert("skill_answers", {
      ...scope,
      skillId,
      reason: "class",
      version,
      form,
      answers: Array(parts).fill("1"),
      correct: Array(parts).fill(form !== miss),
      submittedAt: Date.now(),
    });
  }
  at(16);
  if (version === 5) {
    // The earlier paper record names the skill but does not identify the operation.
    await w.ctx.db.insert("skill_answers", {
      ...scope,
      skillId,
      reason: "teacher",
      version: 0,
      form: 0,
      answers: [],
      correct: [true],
      submittedAt: Date.now(),
    });
  }
  at(17);
  const ask = (name: string) => w.run(name, { ...scope, now: Date.now() });
  return {
    objective: async () =>
      (await ask("mastery:getObjectives")).find((o: { name: string }) =>
        o.name.startsWith("4.12.A "),
      ),
    practice: () => ask("mastery:getPractice"),
    next: () => ask("dailyPractice:getNext"),
    save: (recorded: number, paperTask?: "first" | "second") =>
      w.run("teacher:recordPaperResult", {
        ...scope,
        skillId,
        teacherId: w.teacher,
        recorded,
        correct: true,
        ...(paperTask && { paperTask }),
      }),
  };
}

it("offers paper basis work when only a direct calculation remains in AP 4.12.A", async () => {
  const { objective, practice, next, save } = await classroom(4);
  expect(await objective()).toMatchObject({ state: "not enough evidence", otherTypeNeeded: 2 });
  expect((await next()).question?.skillId).not.toBe(skillId);
  expect((await practice()).usedUp).toContainEqual(
    expect.objectContaining({ skillId, recorded: 0, paperTask: "second" }),
  );
  expect(await save(0)).toBe(false);
  expect(await save(0, "first")).toBe(false);
  expect(await save(0, "second")).toBe(true);
  expect(await save(0, "second")).toBe(false);
  expect(await objective()).toMatchObject({ state: "not enough evidence", otherTypeNeeded: 1 });
  at(18);
  expect(await save(1, "second")).toBe(true);
  expect(await objective()).toMatchObject({ state: "mastered" });
});

it.each([
  [58, "second", "first"],
  [59, "first", "second"],
] as const)("requires a matching paper task after a miss on form %i", async (form, task, other) => {
  const { objective, practice, save } = await classroom(5, form);
  expect(await objective()).toMatchObject({ state: "not yet proficient" });
  expect((await practice()).usedUp).toContainEqual(
    expect.objectContaining({ skillId, recorded: 1, paperTask: task }),
  );
  expect(await save(1, other)).toBe(false);
  expect(await save(1)).toBe(false);
  expect(await objective()).toMatchObject({ state: "not yet proficient" });
  expect(await save(1, task)).toBe(true);
  expect(await objective()).toMatchObject({ state: "mastered" });
});
