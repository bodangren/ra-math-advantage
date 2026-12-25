// @vitest-environment node
import { expect, it } from "vitest";
import { database, invoke } from "../helpers/database";
import { getPublishedLesson, getClassAnswers, submitLessonPractice } from "../../convex/student";
import earlierMath from "../../convex/seed/previous-math-text.json";
import previous from "../../convex/seed/previous-lesson-text.json";
import tasks from "../../curriculum/lesson-practice.json";

type Slug = keyof typeof previous | keyof typeof earlierMath;
type Lesson = {
  phases: { phaseNumber: number; title: string; sections: string[] }[];
  practice?: { attemptNumber: number; stage: string; prompt: string };
};
async function setup() {
  const { db, ctx, tables } = database();
  for (let number = 1; number <= 14; number++) {
    const seed = await import(`../../convex/seed/seed_module_${number}_lessons.ts`);
    await invoke(seed[`seedModule${number}Lessons`], ctx, {});
  }
  async function user(role: string) {
    const info = { role, organizationId: "school", username: role };
    const profileId = await db.insert("profiles", info);
    await db.insert("auth_credentials", { profileId, ...info, isActive: true });
    return profileId;
  }
  const teacherId = await user("teacher"),
    studentId = await user("student");
  const read = (slug: Slug, userId = studentId, assignment?: string) =>
    invoke<unknown, Lesson>(getPublishedLesson, ctx, { userId, slug, assignment });
  function rows(slug: Slug) {
    const lesson = tables.lessons.find((l) => l.slug === slug)!;
    const version = tables.lesson_versions.find((v) => v.lessonId === lesson._id)!;
    const phase = (n: number) =>
      tables.phase_versions.find((p) => p.lessonVersionId === version._id && p.phaseNumber === n)!;
    const section = (n: number) =>
      tables.phase_sections.find((s) => s.phaseVersionId === phase(n)._id)!;
    function restore(text: Record<string, string> = previous[slug as keyof typeof previous]) {
      for (const [n, markdown] of Object.entries(text)) section(Number(n)).content = { markdown };
    }
    return { lesson, version, phase, section, restore };
  }
  return { ctx, db, tables, read, rows, studentId, teacherId };
}
it("shows the corrected first edition to both roles without writing to the saved sections", async () => {
  const t = await setup();
  let total = 0;
  for (const slug of Object.keys(previous) as (keyof typeof previous)[]) {
    const fresh = await t.read(slug);
    const r = t.rows(slug);
    r.restore();
    for (const [n, markdown] of Object.entries(previous[slug])) {
      const current = fresh.phases.find((p) => p.phaseNumber === Number(n))!;
      expect(current.sections[0], slug).not.toEqual(markdown);
      total++;
    }
    const before = structuredClone(t.tables.phase_sections);
    for (const id of [t.teacherId, t.studentId]) {
      const lesson = await t.read(slug, id);
      expect(lesson.phases, slug).toEqual(fresh.phases);
    }
    expect(t.tables.phase_sections).toEqual(before);
  }
  expect(total).toBe(32);
});
const slug = "module-12-lesson-8";
it("keeps edited text, custom phases and later editions separate", async () => {
  const t = await setup(),
    r = t.rows(slug);
  r.restore();
  const saved = previous[slug][3];
  const read = async () =>
    (await t.read(slug)).phases.find((p) => p.phaseNumber === 3)!.sections[0];
  r.section(3).content = { markdown: saved + " Custom note." };
  expect(await read()).toBe(saved + " Custom note.");
  r.restore();
  for (const [row, changes] of [
    [r.version, { version: 2 }],
    [r.version, { title: "Other course" }],
    [r.version, { description: "Custom" }],
    [r.phase(3), { title: "Edited" }],
    [r.phase(3), { metadata: { custom: true } }],
    [r.phase(3), { phaseType: "assessment" }],
    [r.section(3), { sequenceOrder: 2 }],
    [r.section(3), { content: { markdown: saved, custom: true } }],
  ] as const) {
    const before = { ...row };
    Object.assign(row, changes);
    expect(await read()).toBe(saved);
    for (const key of Object.keys(changes)) delete row[key];
    Object.assign(row, before);
  }
  await t.db.insert("phase_sections", {
    phaseVersionId: r.phase(3)._id,
    sectionType: "text",
    sequenceOrder: 2,
    content: { markdown: "My example" },
  });
  expect(await read()).toBe(saved);
});
it("continues an assigned correction with its original attempt, class and question", async () => {
  const t = await setup(),
    r = t.rows(slug);
  const classId = await t.db.insert("classes", {
    teacherId: t.teacherId,
    name: "Geometry",
    archived: false,
  });
  await t.db.insert("class_enrollments", {
    classId,
    studentId: t.studentId,
    status: "active",
    enrolledAt: 1,
  });
  const assignment = await t.db.insert("class_lessons", {
    classId,
    lessonId: r.lesson._id,
    assignedAt: 2,
  });
  const saved = await invoke(submitLessonPractice, t.ctx, {
    userId: t.studentId,
    slug,
    assignment,
    stage: "checkpoint",
    prompt: tasks[slug].checkpoint.prompt,
    answer: "999999",
    attemptNumber: 0,
    position: 0,
  });
  const review = () => invoke(getClassAnswers, t.ctx, { teacherId: t.teacherId, assignment });
  const original = await review();
  expect(original).toMatchObject({ submissions: [{ attemptNumber: 1 }] });
  r.restore();
  const before = structuredClone(t.tables.activity_submissions);
  const page = await t.read(slug, t.studentId, assignment);
  expect(page.phases[2].sections[0]).toContain("A vertical line has undefined slope.");
  expect(page.practice).toEqual(saved);
  expect(await review()).toEqual(original);
  expect(t.tables.activity_submissions).toEqual(before);
});

it("displays current math for 394 exact earlier sections without updating stored work", async () => {
  const t = await setup();
  let count = 0;
  for (const slug of Object.keys(earlierMath) as (keyof typeof earlierMath)[]) {
    const fresh = await t.read(slug);
    const rows = t.rows(slug);
    const old = earlierMath[slug];
    rows.restore(old);
    const shown = await t.read(slug);
    for (const [n, markdown] of Object.entries(old)) {
      const current = fresh.phases.find((p) => p.phaseNumber === Number(n))!;
      expect(current.sections[0], slug).not.toEqual(markdown);
      expect(
        shown.phases.find((p) => p.phaseNumber === Number(n)),
        slug,
      ).toEqual(current);
      expect(rows.section(Number(n)).content).toEqual({ markdown });
      count++;
    }
  }
  expect(count).toBe(394);
});
it("leaves customized math sections alone even when the rest of the edition matches", async () => {
  const t = await setup();
  const name = "module-2-lesson-1";
  const r = t.rows(name);
  const [phase, old] = Object.entries(earlierMath[name])[0];
  const markdown = old + " Teacher example.";
  r.section(Number(phase)).content = { markdown };
  const shown = await t.read(name);
  expect(shown.phases.find((p) => p.phaseNumber === Number(phase))?.sections).toEqual([markdown]);
});
