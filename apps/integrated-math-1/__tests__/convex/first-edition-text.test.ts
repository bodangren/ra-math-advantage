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

it("gives direct instructions and real mixed exercises in every published IM1 lesson", async () => {
  const t = await setup();
  expect(t.tables.lessons).toHaveLength(93);
  for (const { slug } of t.tables.lessons) {
    const lesson = await t.read(slug as Slug);
    const sections = lesson.phases.flatMap((p) => p.sections);
    const mixed = sections.filter((text) => text.startsWith("## Mixed Exercises"));
    expect(mixed, String(slug)).toHaveLength(1);
    expect(mixed[0], String(slug)).toMatch(/^1\. .+\n2\. /m);
    for (const text of sections) {
      expect(text, String(slug)).not.toMatch(
        /\bStudents |\bThey (consider|explore|discuss)|\b[Pp]roblems include|\b[Pp]ractice involves|\b[Tt]he mixed exercises|\bworksheet\b|ask students to/,
      );
    }
  }
});

it("keeps the original mixed problems, numerical data and inquiry questions", async () => {
  const t = await setup();
  for (const [name, fragments] of [
    ["module-1-lesson-1", ["2, 4", "Make 30", "Tyrell", "Sanchez"]],
    ["module-1-lesson-3", ["multiplicative identity", "3(22-21)"]],
    ["module-1-lesson-6", ["6.66", "gross monthly income", "12 months", "one row"]],
    ["module-2-lesson-4", ["6.78j - 5.2", "4.33j + 2.15", "h=4"]],
    [
      "module-2-lesson-7",
      ["sample exchange rate", "\\approx 0.4536", "\\approx 0.39", "\\approx 1.094"],
    ],
    ["module-4-lesson-1", ["bone length in centimeters"]],
    ["module-4-lesson-5", ["a_1 = 124", "128 - 56 = 72"]],
    ["module-5-lesson-2", ["distinct nonvertical lines", "chirps per minute"]],
    ["module-7-lesson-2", ["17.72", "45", "7:5", "infinitely many solutions"]],
    ["module-8-lesson-4", ["0.98", "faster decay"]],
    ["module-9-lesson-2", ["Which Graph Best Tells the Story?", "Inquiry Question"]],
    ["module-9-lesson-7", ["Joint percentage", "22.5"]],
    ["module-10-lesson-4", ["M(-4, 9)", "Y(0, 6)"]],
    ["module-12-lesson-8", ["A trail rises from 42 m to 57 m"]],
    ["module-14-lesson-4", ["Do the 5 cm sides correspond?"]],
    ["module-14-lesson-2", ["a different pair", "angle Z"]],
  ] as const) {
    const text = (await t.read(name)).phases.flatMap((p) => p.sections).join("\n");
    for (const fragment of fragments) expect(text, name).toContain(fragment);
  }
});

it("leaves custom instructions, descriptions and later editions alone", async () => {
  const t = await setup();
  const name = "module-9-lesson-2";
  const r = t.rows(name);
  const original = (r.section(2).content as { markdown: string }).markdown;
  const read = async () =>
    (await t.read(name)).phases.find((p) => p.phaseNumber === 2)!.sections[0];
  const custom = original + " Students use my data.";
  r.section(2).content = { markdown: custom };
  expect(await read()).toEqual(custom);
  r.section(2).content = { markdown: original };
  r.version.version = 2;
  expect(await read()).toEqual(original);
  r.version.version = 1;
  r.version.description = "Another edition";
  expect(await read()).toEqual(original);
});

it("uses corresponding sides and the nonincluded side for angle-angle-side proofs", async () => {
  const t = await setup();
  const phases = (await t.read("module-14-lesson-4")).phases;
  const example = (n: number) => phases.find((p) => p.phaseNumber === n)!.sections[0];
  expect(example(4)).toContain("Choose D where the angle bisector of angle ABC meets AC.");
  expect(example(4)).toContain(String.raw`\overline{RT} \cong \overline{UT}`);
  expect(example(4)).toContain(String.raw`\overline{CB} \cong \overline{CD}`);
  expect(example(6)).toContain("P lies between M and R and between S and Q.");
  expect(example(6)).toContain(String.raw`\angle DFG \cong \angle FDE`);
  expect(example(6)).toContain(String.raw`\overline{DF} \cong \overline{FD}`);
});

it("uses both axis cases in the 5.2 terms that support the 12.8 slope check", async () => {
  const t = await setup();
  const name = "module-5-lesson-2";
  const terms = async (id: string) =>
    (await t.read(name, id)).phases.find((p) => p.phaseNumber === 1)!.sections[0];
  for (const id of [t.studentId, t.teacherId]) {
    const text = await terms(id);
    expect(text).toContain("not both zero");
    expect(text).toContain("Two distinct vertical lines are parallel.");
    expect(text).toContain("A horizontal line and a vertical line are perpendicular.");
    expect(text).toContain("negative reciprocals");
    expect(text).toContain("$0x + y = 5$");
    expect(text).toContain("$x + 0y = 3$");
    expect(text).not.toContain(String.raw`A \ne 0`);
  }
  const section = t.rows(name).section(1);
  section.content = { markdown: earlierMath[name]["1"] };
  expect(await terms(t.studentId)).toContain("not both zero");
  section.content = { markdown: "Compare the two lines in your notebook." };
  expect(await terms(t.studentId)).toBe("Compare the two lines in your notebook.");
});
