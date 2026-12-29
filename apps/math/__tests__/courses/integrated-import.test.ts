import { expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { render } from "@testing-library/react";
import { LessonMarkdownRenderer } from "@math-platform/lesson-renderer/markdown";
import type { MutationCtx } from "@/convex/_generated/server";
import { finish, catalogs, seedModule, seedMetadata } from "@/convex/seed/integrated";
import previous from "@/convex/seed/previous-lesson-text.json";
import { checkpoint, gradeCheckpoint, teacherCheckpointReview } from "@/lib/courses/checkpoints";
import im1 from "@/curriculum/im1/lesson-practice.json";
import im2 from "@/curriculum/im2/questions.json";
import { canonicalCcssCode } from "@/lib/courses/ccss";

import { getLesson, submit, teacherCheckpoints, parentCheckpoints } from "@/convex/integrated";
import { practiceSubmissionEnvelopeSchema } from "@math-platform/practice-core";
import { INDEPENDENT_MODULES } from "@/lib/courses/independent";
import { fixture, type Row } from "./_helpers/fixture";
const assigned = vi.hoisted(() => vi.fn());
vi.mock("@/convex/teacher/content_authoring", () => ({ activeLessonAssignments: assigned }));
const keys = ["im1", "im2"] as const;
const probabilitySlug = "module-7-lesson-2";
const earlierQuestion =
  "A code consists of one letter from A, B and C followed by one digit from 0, 1, 2 and 3. Select a code at random. All codes are equally likely. What is the probability that the letter is A and the digit is even?";

function checkpointAnswer(courseKey: string, slug: string, answer: number) {
  if (courseKey === "im2" && slug === probabilitySlug) return "1/6";
  if (courseKey === "im2" && slug === "module-13-lesson-1") return "-35/37";
  return String(answer);
}

it.each(keys)("matches every %s checkpoint to its original lesson and server key", (course) => {
  const source = course === "im1" ? im1 : im2;
  const lessons = catalogs[course].lessons;
  expect(lessons.map((row) => row.slug).sort()).toEqual(Object.keys(source).sort());
  expect(lessons).toHaveLength(course === "im1" ? 93 : 96);
  for (const lesson of lessons) {
    const task = checkpoint(course, lesson.slug);
    const original =
      course === "im1"
        ? im1[lesson.slug as keyof typeof im1].checkpoint
        : im2[lesson.slug as keyof typeof im2];
    expect(task.prompt).toBe(original.prompt);
    expect(task).not.toHaveProperty("answer");
    expect(lesson.phases.length).toBeGreaterThan(0);
    expect(lesson.phases.some((p) => p.sections.length === 0)).toBe(false);
    expect(
      gradeCheckpoint(
        course,
        lesson.slug,
        "checkpoint",
        checkpointAnswer(course, lesson.slug, original.answer),
      ),
    ).toMatchObject({ correct: true });
  }
});
it("seeds each course once, preserving shared standards and separating duplicate slugs", async () => {
  const { ctx, rows, tables } = fixture();
  await ctx.db.insert("competency_standards", {
    code: "HSG-CO.A.1",
    description: "Original",
    createdAt: 1,
    isActive: true,
  });
  const seed = async () => {
    for (const courseKey of keys) {
      await seedMetadata(ctx, courseKey);
      for (const n of new Set(catalogs[courseKey].lessons.map((l) => l.unitNumber)))
        await seedModule(ctx, courseKey, n);
      await (
        finish as unknown as {
          _handler(ctx: MutationCtx, args: { courseKey: typeof courseKey }): Promise<number>;
        }
      )._handler(ctx, { courseKey });
    }
  };
  await seed();
  expect(rows("courses")).toHaveLength(2);
  expect(rows("lessons")).toHaveLength(189);
  expect(rows("lesson_versions")).toHaveLength(189);
  const work = keys.flatMap((key) => INDEPENDENT_MODULES[key].flatMap((m) => Object.keys(m)));
  expect(rows("activities")).toHaveLength(189 + work.length);
  expect(
    rows("lessons")
      .filter((l) => l.slug === "module-1-lesson-1")
      .map((l) => l.courseKey),
  ).toEqual(keys);
  const standards = rows("competency_standards");
  expect(standards.filter((s) => s.code === "HSG-CO.A.1")).toMatchObject([
    { description: "Original" },
  ]);
  expect(new Set(standards.map((s) => s.code)).size).toBe(standards.length);
  expect(standards.every((s) => s.code === canonicalCcssCode(String(s.code)))).toBe(true);
  expect(rows("objective_policies")).toHaveLength(48);
  expect(rows("objective_policies").every((p) => p.courseKey === "im2")).toBe(true);
  expect(rows("lesson_standards")).toHaveLength(323);
  for (const courseKey of keys) {
    const families = rows("practice_variants").filter((r) => r.courseKey === courseKey);
    expect(families).toHaveLength(catalogs[courseKey].families.length);
    expect(families.length).toBeGreaterThan(0);
  }
  expect(rows("activities").every((a) => a.srsEligible === false && !a.masteryNodeId)).toBe(true);
  const snapshot = JSON.stringify(tables);
  await seed();
  expect(JSON.stringify(tables) === snapshot).toBe(true);
}, 15000);

it("corrects the 16 original IM2 variant standards without replacing records or saved work", async () => {
  const { ctx, rows, tables } = fixture();
  await seedMetadata(ctx, "im2");
  const variants = rows("practice_variants");
  const multiply = variants.find(
    (row) => row.variantKey === "step-by-step-solver:multiply-polynomials",
  )!;
  expect(multiply.objectiveIds).toEqual(["HSA-APR.A.1"]);
  rows("srs_cards").push({
    _id: "srs_cards:0",
    studentId: "profiles:0",
    variantKey: multiply.variantKey,
    objectiveId: "HSF-BF.A.1",
    reps: 2,
  });
  const current = structuredClone(tables);
  // The 9a6dd4e02 seed stored canonical standard codes, including the HS prefix.
  for (const [names, ...codes] of [
    ["permutations combinations", "HSS-CP.A.1"],
    ["solving-linear-equations", "HSF-IF.A.2"],
    ["graphing-linear-equations systems-of-inequalities", "HSF-IF.C.7", "HSG-GPE.B.5"],
    ["linear-inequalities", "HSF-IF.C.7", "HSF-IF.B.5"],
    ["systems-of-equations", "HSF-IF.A.2", "HSF-BF.A.1"],
    ["polynomial-vocabulary", "HSF-IF.B.4"],
    [
      "add-subtract-polynomials multiply-polynomials special-products factoring-polynomials",
      "HSF-BF.A.1",
    ],
    ["solving-polynomial-equations", "HSF-IF.B.4", "HSF-BF.A.1"],
    ["factoring-quadratics quadratic-formula", "HSF-IF.C.7"],
    ["completing-the-square", "HSG-GPE.A.1", "HSF-IF.C.7"],
  ]) {
    for (const name of names.split(" ")) {
      const variant = variants.find((row) => String(row.variantKey).endsWith(":" + name))!;
      variant.objectiveIds = codes;
    }
  }
  const patch = vi.spyOn(ctx.db, "patch");
  await seedMetadata(ctx, "im2");
  expect(patch).toHaveBeenCalledTimes(16);
  expect(patch).toHaveBeenCalledWith(multiply._id, { objectiveIds: ["HSA-APR.A.1"] });
  expect(tables).toEqual(current);
  patch.mockClear();
  await seedMetadata(ctx, "im2");
  expect(patch).not.toHaveBeenCalled();
  expect(tables).toEqual(current);
});

it("leaves teacher changes and another course's copy of an IM2 variant alone", async () => {
  const { ctx, rows, tables } = fixture();
  await seedMetadata(ctx, "im2");
  const variants = rows("practice_variants");
  const find = (name: string) =>
    variants.find((row) => row.variantKey === "step-by-step-solver:" + name)!;
  const edited = find("multiply-polynomials");
  edited.objectiveIds = ["HSF-BF.A.1"];
  variants.push({ ...edited, _id: "practice_variants:other", courseKey: "im1" });
  edited.displayName = "Teacher example";
  find("permutations").objectiveIds = ["HSS-CP.A.1", "HSS-CP.B.9"];
  const custom = find("combinations");
  custom.objectiveIds = ["HSS-CP.A.1"];
  custom.metadata = { unit: 7, topic: "my combinations" };
  const before = structuredClone(tables);
  await seedMetadata(ctx, "im2");
  expect(tables).toEqual(before);
});

const lessonSlug = "module-1-lesson-1";
async function courseFixture(courseKey: "im1" | "im2") {
  const { ctx, rows } = fixture();
  await seedMetadata(ctx, courseKey);
  await seedModule(ctx, courseKey, 1);
  const profileId = "profiles:0";
  rows("profiles").push({ _id: profileId, role: "student" });
  const access = vi.fn(async () => [{ courseKey, status: "active" }]);
  const scope = { ...ctx, runQuery: access };
  const args = { profileId, lessonSlug, courseKey };
  const get = () =>
    (
      getLesson as unknown as {
        _handler(
          ctx: unknown,
          args: unknown,
        ): Promise<{
          state: { prompt: string; stage: string; ordinal: number; feedback: string };
          phases: unknown[];
          unassigned?: boolean;
        }>;
      }
    )._handler(scope, args);
  const save = (ordinal: number, answer: string) =>
    (submit as unknown as { _handler(ctx: unknown, args: unknown): Promise<unknown> })._handler(
      scope,
      { ...args, ordinal, answer },
    );
  return { get, save, rows, access, scope };
}
it("rechecks student enrollment and the IM2 assignment before saving", async () => {
  const { get, save, rows, access } = await courseFixture("im2");
  assigned.mockResolvedValue(new Map());
  expect(await get()).toEqual({ unassigned: true });
  expect(assigned).toHaveBeenCalledWith(
    expect.anything(),
    "profiles:0",
    rows("lessons")[0]._id,
    "im2",
  );
  await expect(save(0, "4")).rejects.toThrow();
  assigned.mockResolvedValue(new Map([[rows("lessons")[0]._id, new Set(["teacher"])]]));
  expect((await get()).state.prompt).toBe(im2[lessonSlug].prompt);
  access.mockResolvedValue([]);
  await expect(save(0, "4")).rejects.toThrow();
  expect(rows("activity_submissions")).toHaveLength(0);
});
it("keeps the original attempt, hint, recovery and final correct answer separately", async () => {
  const { get, save, rows } = await courseFixture("im1");
  const source = im1[lessonSlug];
  const chosen = source.review.specific;
  expect((await get()).state.prompt).toBe(source.checkpoint.prompt);
  await save(0, String(chosen.wrong));
  expect((await get()).state).toMatchObject({ stage: "step", ordinal: 1, prompt: chosen.prompt });
  await expect(save(0, "1")).rejects.toThrow();
  await save(1, String(chosen.answer + 1));
  expect((await get()).state.feedback).toBe(chosen.hint);
  await save(2, String(chosen.answer));
  await save(3, String(source.review.retry.answer));
  expect((await get()).state.stage).toBe("checkpoint");
  expect(rows("student_progress")).toMatchObject([{ status: "in_progress" }]);
  await save(4, String(source.checkpoint.answer));
  expect((await get()).state.stage).toBe("solved");
  expect(rows("activity_submissions").map((row) => row.score)).toEqual([0, 0, 1, 1, 1]);
  expect(rows("student_progress")).toMatchObject([{ status: "completed" }]);
  expect(rows("learning_evidence")).toHaveLength(0);
  for (const row of rows("activity_submissions"))
    expect(practiceSubmissionEnvelopeSchema.safeParse(row.submissionData).success).toBe(true);
  await expect(save(5, "0")).rejects.toThrow();
});

function queryHandler(query: unknown) {
  return (query as { _handler(ctx: unknown, args: unknown): Promise<unknown> })._handler;
}

it("shows all three vowels and visible set braces in the IM2 7.2 Learn section", () => {
  const content = catalogs.im2.lessons.find((l) => l.slug === probabilitySlug)!.phases[3]
    .sections[0];
  expect(readFileSync("curriculum/im2/modules/module-7-lesson-2", "utf8")).toContain(content);
  const { container } = render(createElement(LessonMarkdownRenderer, { content }));
  const formulas = Array.from(container.querySelectorAll(".katex-html"), (node) =>
    node.textContent?.replace(/\s/g, ""),
  );
  expect(formulas).toContain("A={A,E,I}");
  expect(formulas).toContain("A∩B={6}");
  expect(formulas).toContain("A∪B={A,E,I,J}");
  const practice = catalogs.im2.lessons.find((l) => l.slug === probabilitySlug)!.phases[8]
    .sections[0];
  const { container: paper } = render(createElement(LessonMarkdownRenderer, { content: practice }));
  expect(paper.textContent).toContain("spinner");
  expect(
    Array.from(paper.querySelectorAll(".katex-html"), (node) =>
      node.textContent?.replace(/\s/g, ""),
    ),
  ).toContain("A∪B={A,E,O,U,J}");
  expect(practice).toContain("Correct both errors");
});

it("updates only the earlier IM1 and IM2 teaching sections and preserves teacher editions", async () => {
  const { ctx, rows, tables } = fixture();
  for (const course of keys) await seedMetadata(ctx, course);
  const load = async () => {
    const messages = [];
    for (const course of keys) {
      for (const unit of new Set(catalogs[course].lessons.map((l) => l.unitNumber)))
        messages.push(...(await seedModule(ctx, course, unit)));
    }
    return messages;
  };
  await load();
  const sections: { section: Row; expected: unknown; markdown: string }[] = [];
  for (const course of keys) {
    const earlier: Record<string, Record<string, string>> = previous[course];
    for (const [slug, prior] of Object.entries(earlier)) {
      const lesson = rows("lessons").find((l) => l.courseKey === course && l.slug === slug)!;
      const version = rows("lesson_versions").find((v) => v.lessonId === lesson._id)!;
      for (const [number, markdown] of Object.entries(prior)) {
        const phase = rows("phase_versions").find(
          (p) => p.lessonVersionId === version._id && p.phaseNumber === Number(number),
        )!;
        const section = rows("phase_sections").find((s) => s.phaseVersionId === phase._id)!;
        sections.push({ section, expected: section.content, markdown });
        section.content = { markdown };
      }
    }
  }
  const original = sections[0].section;
  const phase = rows("phase_versions").find((p) => p._id === original.phaseVersionId)!;
  const version = rows("lesson_versions").find((v) => v._id === phase.lessonVersionId)!;
  rows("lesson_versions").push({ ...version, _id: "teacher-version", teacherId: "teacher" });
  rows("phase_versions").push({
    ...phase,
    _id: "teacher-phase",
    lessonVersionId: "teacher-version",
  });
  const copy: Row = { ...original, _id: "teacher-section", phaseVersionId: "teacher-phase" };
  rows("phase_sections").push(copy);
  expect(await load()).toEqual([]);
  expect(sections.length).toBeGreaterThanOrEqual(29);
  for (const { section, expected, markdown } of sections) {
    expect(section.content, section._id).toEqual(expected);
    expect(section.content, section._id).not.toEqual({ markdown });
  }
  // The original diagrams supply the exterior angle in 14.1 and the intersection in 14.2.
  const updated = (prior: string) => {
    expect(prior, "Missing the original lesson text from the school release").toBeTruthy();
    return (
      sections.find(({ markdown }) => markdown === prior)!.section.content as { markdown: string }
    ).markdown;
  };
  expect(updated(previous.im1["module-11-lesson-3"][8])).not.toMatch(/rectangle/);
  expect(updated(previous.im2["module-13-lesson-5"][11])).toContain("by factoring");
  const light = updated(previous.im1["module-14-lesson-1"][5]);
  expect(light).toContain("exterior angle measures $116^\\circ$");
  expect(light).toContain("8x + (7x - 4) = 116");
  expect(light).toContain("m\\angle 1 = 8(8) = 64^\\circ");
  const triangles = updated(previous.im1["module-14-lesson-7"][6]);
  expect(triangles).toContain("R(a,0),\\quad P(a,b),\\quad Q(0,b)");
  expect(triangles).toContain("U=\\left(\\frac{-a+a}{2},0\\right)=(0,0)");
  expect(triangles).toContain("m_{BM}=\\frac{a-0}{a-0}=1");
  expect(triangles).toContain("BC=\\sqrt{4a^2+4b^2}=2AP");
  expect(triangles).toContain("ST=(a+c)-c=a=\\frac{1}{2}AB");
  const map = updated(previous.im1["module-14-lesson-7"][7]);
  expect(map).toContain("52+13=65");
  expect(map).toContain("scalene right triangle");
  expect(map).toContain("right angle is at the school");
  const proof = updated(previous.im1["module-14-lesson-2"][7]);
  const bisector = "$\\overline{AC}$ bisects $\\overline{BD}$ at $E$";
  expect(proof).toContain(", " + bisector);
  expect(proof).toContain("| " + bisector + " | Given |");
  expect(copy.content).toEqual({ markdown: sections[0].markdown });
  original.content = { markdown: sections[0].markdown + "\nExtra note" };
  const result = structuredClone(tables);
  // A different stored text stays. The message names the lesson and the section.
  expect(await load()).toEqual([
    expect.stringMatching(/^Kept the stored text of im1\/module-\d+-lesson-\d+, section \d+\./),
  ]);
  expect(tables).toEqual(result);
});

it("restores only the missing secondary standard on an existing IM2 13.1 lesson", async () => {
  const { ctx, rows, tables } = fixture();
  const courseKey = "im2";
  const lessonSlug = "module-13-lesson-1";
  await seedMetadata(ctx, courseKey);
  await seedModule(ctx, courseKey, 13);
  const lesson = rows("lessons").find((l) => l.slug === lessonSlug)!;
  const version = rows("lesson_versions").find((v) => v.lessonId === lesson._id)!;
  const profileId = "profiles:0";
  rows("profiles").push({ _id: profileId, role: "student" });
  assigned.mockResolvedValue(new Map([[lesson._id, new Set(["teacher"])]]));
  await queryHandler(submit)(
    { ...ctx, runQuery: async () => [{ courseKey, status: "active" }] },
    { profileId, courseKey, lessonSlug, ordinal: 0, answer: "-35/37" },
  );
  expect(rows("activity_submissions")).toHaveLength(1);

  // The earlier lesson has a teacher link in place of the new catalog link.
  const standard = (code: string) => rows("competency_standards").find((s) => s.code === code)!._id;
  const standardId = standard("HSF-TF.A.2");
  const links = rows("lesson_standards");
  const link = links.find((l) => l.lessonVersionId === version._id && l.standardId === standardId)!;
  link.standardId = standard("HSF-TF.C.9");
  rows("phase_sections")[0].content = { markdown: "Teacher notes" };
  const expected = structuredClone(tables);
  expected.lesson_standards.push(
    expect.objectContaining({ lessonVersionId: version._id, standardId, isPrimary: false }),
  );
  await seedModule(ctx, courseKey, 13);
  expect(tables).toEqual(expected);
  const repaired = structuredClone(tables);
  await seedModule(ctx, courseKey, 13);
  expect(tables).toEqual(repaired);
});

it.each([
  ["im1", 8, 2, "14", "734", "32", "5"],
  ["im1", 8, 3, "5", "2.5", "18", "72"],
  ["im2", 13, 3, "3/4", "0", "24/25", "1/4"],
] as const)(
  "updates the earlier %s %i.%i checkpoint without changing its history",
  async (courseKey, unit, lesson, correct, wrong, step, retry) => {
    const { ctx, rows, tables } = fixture();
    const lessonSlug = `module-${unit}-lesson-${lesson}`;
    const scope = { ...ctx, runQuery: async () => [{ courseKey, status: "active" }] };
    const input = (profileId: string) => ({ courseKey, lessonSlug, profileId });
    const save = (id: string, ordinal: number, answer: string, prompt?: string) =>
      queryHandler(submit)(scope, { ...input(id), answer, ordinal, prompt });
    const get = (id: string) => queryHandler(getLesson)(scope, input(id));
    const [first, unfinished, fresh] = ["profiles:0", "profiles:1", "profiles:2"];
    for (const _id of [first, unfinished, fresh]) rows("profiles").push({ _id, role: "student" });
    const item = im1[lessonSlug as keyof typeof im1];
    const question = courseKey === "im1" ? item.checkpoint : im2["module-13-lesson-3"];
    const original = { ...question };
    const old =
      courseKey === "im1"
        ? original.prompt.replace("ˣ", "^x")
        : "Use a difference identity to evaluate [cos(60° − 30°)]².";
    const changed = courseKey === "im1" ? [item.review.specific, item.review.retry] : [];
    const prompts = changed.map((q) => q.prompt);
    const lessonId = () => rows("lessons").find((l) => l.slug === lessonSlug)!._id;
    await seedMetadata(ctx, courseKey);
    try {
      question.prompt = old;
      if (courseKey === "im2") question.answer = 0.75;
      for (const q of changed) q.prompt = q.prompt.replace("ˣ", "^x");
      await seedModule(ctx, courseKey, unit);
      assigned.mockResolvedValue(new Map([[lessonId(), new Set(["teacher"])]]));
      await save(first, 0, correct, old);
      await save(unfinished, 0, wrong, old);
      await save(unfinished, 1, step);
      if (courseKey === "im1") await save(unfinished, 2, retry);
    } finally {
      Object.assign(question, original);
      changed.forEach((q, i) => {
        q.prompt = prompts[i];
      });
    }
    const report = (studentId: string) =>
      queryHandler(teacherCheckpoints)(
        {
          ...ctx,
          runQuery: async () => ({
            lessons: [{ lessonId: lessonId() }],
            rows: [{ studentId, username: "Pat", displayName: "Pat" }],
            classes: [],
          }),
        },
        {
          userId: "teacher",
          studentId,
          courseKey,
          unitNumber: unit,
          reportStart: 0,
          now: Date.now(),
        },
      );
    const previousAnswers = structuredClone(rows("activity_submissions"));
    expect(await get(fresh)).toMatchObject({ state: { prompt: original.prompt } });
    await seedModule(ctx, courseKey, unit);
    const activity = rows("activities").find(
      (a) => a.stableActivityId === `math.${courseKey}.lesson.${unit}.${lesson}.checkpoint`,
    )!;
    expect(activity.props).toEqual({ courseKey, lessonSlug, prompt: original.prompt });
    const once = structuredClone(tables);
    await seedModule(ctx, courseKey, unit);
    expect(tables).toEqual(once);
    expect(await get(first)).toMatchObject({
      state: { stage: "solved", prompt: old, lastAnswer: correct },
    });
    expect(await report(first)).toMatchObject({ rows: [{ results: ["first"] }] });
    if (courseKey === "im2") {
      expect(await get(unfinished)).toMatchObject({ state: { stage: "retry" } });
      await save(unfinished, 2, retry);
      // The previous Worker can call the new mutation until both deployments finish.
      await expect(save(fresh, 0, correct)).rejects.toThrow("stale");
      await expect(save(fresh, 0, correct, old)).rejects.toThrow("stale");
      expect(await save(fresh, 0, correct, original.prompt)).toMatchObject({ stage: "step" });
    }
    expect(await save(unfinished, 3, String(original.answer), original.prompt)).toMatchObject({
      stage: "solved",
    });
    expect(await report(unfinished)).toMatchObject({
      rows: [
        {
          history: [
            [
              { result: "specific", step: [{ correct: true }], retry: [{ correct: true }] },
              { result: "correct" },
            ],
          ],
        },
      ],
    });
    expect(rows("activity_submissions").slice(0, previousAnswers.length)).toEqual(previousAnswers);
    activity.props = { courseKey, lessonSlug, prompt: old + " " };
    expect(await seedModule(ctx, courseKey, unit)).toContain(
      `Existing lesson does not match ${courseKey}/${lessonSlug}. It was not updated.`,
    );
    expect(await get(fresh)).toBeNull();
  },
);

it("guides IM2 13.3 teachers through the difference identity without squaring", () => {
  for (const result of ["general", "specific"]) {
    const text = teacherCheckpointReview("im2", "module-13-lesson-3", result)!.focus.teacher;
    expect(text).toContain("80°");
    expect(text).not.toMatch(/equal products|squar/i);
  }
});

it("requires a fraction for new IM2 7.2 responses", () => {
  expect(im2[probabilitySlug].prompt).toBe(earlierQuestion + " Enter a fraction.");
  const grade = (value: string) => gradeCheckpoint("im2", probabilitySlug, "checkpoint", value);
  expect(grade("1/6").correct).toBe(true);
  expect(grade("2/12").correct).toBe(true);
  expect(grade("1/12").correct).toBe(false);
  expect(() => grade("0.167")).toThrow("Enter a fraction.");
  expect(() => grade("0.1666666667")).toThrow("Enter a fraction.");
});

it("refreshes only the original IM2 7.2 copy and keeps both old grades across two loads", async () => {
  const { ctx, rows, tables } = fixture();
  const courseKey = "im2";
  const question = im2[probabilitySlug];
  const updated = question.prompt;
  const prompt = earlierQuestion + " Enter a fraction.";
  const scope = { ...ctx, runQuery: async () => [{ courseKey, status: "active" }] };
  const input = (profileId: string) => ({ profileId, lessonSlug: probabilitySlug, courseKey });
  const save = (id: string, answer: string, ordinal = 0) =>
    queryHandler(submit)(scope, { ...input(id), ordinal, answer });
  const get = (id: string) => queryHandler(getLesson)(scope, input(id));
  const lesson = () => rows("lessons").find((l) => l.slug === probabilitySlug)!;
  const [correct, missed, fresh] = ["profiles:0", "profiles:1", "profiles:2"];
  for (const _id of [correct, missed, fresh]) rows("profiles").push({ _id, role: "student" });
  await seedMetadata(ctx, courseKey);
  // Use the real writer with the previous prompt, which accepted precise decimal answers.
  try {
    question.prompt = earlierQuestion;
    await seedModule(ctx, courseKey, 7);
    assigned.mockResolvedValue(new Map([[lesson()._id, new Set(["teacher"])]]));
    await save(correct, "0.1666666667");
    await save(missed, "0.167");
  } finally {
    question.prompt = updated;
  }
  const activity = rows("activities").find(
    (a) => a.stableActivityId === "math.im2.lesson.7.2.checkpoint",
  )!;
  const version = rows("lesson_versions").find((v) => v.lessonId === lesson()._id)!;
  const phase = rows("phase_versions").find(
    (p) => p.lessonVersionId === version._id && p.phaseNumber === 4,
  )!;
  const section = rows("phase_sections").find((s) => s.phaseVersionId === phase._id)!;
  const content = section.content as { markdown: string };
  const original = previous.im2[probabilitySlug][4];
  section.content = { markdown: original };
  const practicePhase = rows("phase_versions").find(
    (p) => p.lessonVersionId === version._id && p.phaseNumber === 9,
  )!;
  const paper = rows("phase_sections").find((s) => s.phaseVersionId === practicePhase._id)!;
  paper.content = { markdown: previous.im2[probabilitySlug][9] };
  const before = structuredClone(tables);
  const report = (studentId: string) =>
    queryHandler(teacherCheckpoints)(
      {
        ...ctx,
        runQuery: async () => ({
          lessons: [{ lessonId: lesson()._id }],
          rows: [{ studentId, username: "Pat", displayName: "Pat" }],
          classes: [],
        }),
      },
      { userId: "teacher", studentId, courseKey, unitNumber: 7, reportStart: 0, now: Date.now() },
    );
  expect(await get(fresh)).toMatchObject({ state: { prompt } });
  expect(await report(correct)).toMatchObject({ rows: [{ results: ["first"] }] });
  await seedModule(ctx, courseKey, 7);
  expect(activity.props).toEqual({ courseKey, lessonSlug: probabilitySlug, prompt });
  expect(section.content).toEqual(content);
  expect((paper.content as { markdown: string }).markdown).toContain("Correct both errors");
  expect(section.content).not.toEqual({ markdown: original });
  for (const name of Object.keys(before)) {
    expect(rows(name).map((row) => row._id)).toEqual(before[name].map((row) => row._id));
    if (!["activities", "phase_sections"].includes(name)) expect(rows(name)).toEqual(before[name]);
  }
  const refreshed = structuredClone(tables);
  await seedModule(ctx, courseKey, 7);
  expect(tables).toEqual(refreshed);
  expect(await get(fresh)).toHaveProperty("phases.3.sections", [content.markdown]);
  expect(await get(correct)).toMatchObject({
    state: { stage: "solved", prompt: earlierQuestion, lastAnswer: "0.1666666667" },
  });
  expect(await report(correct)).toMatchObject({
    rows: [{ results: ["first"], history: [[{ result: "correct" }]] }],
  });
  expect(await report(missed)).toMatchObject({
    rows: [{ results: ["open"], history: [[{ result: "general" }]] }],
  });
  expect(await get(missed)).toMatchObject({ state: { stage: "step" } });
  await save(missed, "3", 1);
  expect(await save(missed, "1/4", 2)).toMatchObject({ stage: "checkpoint", prompt });
  await expect(save(missed, "0.167", 3)).rejects.toThrow("fraction");
  await save(missed, "2/12", 3);
  expect(await report(missed)).toMatchObject({
    rows: [{ results: ["recovered"], history: [[{ result: "general" }, { result: "correct" }]] }],
  });
  const data = rows("activity_submissions")[0].submissionData as { artifact: { prompt: string } };
  data.artifact.prompt = earlierQuestion + " ";
  expect(await report(correct)).toMatchObject({ rows: [{ results: ["none"], history: [null] }] });
  data.artifact.prompt = prompt;
  expect(await report(correct)).toHaveProperty("rows.0.history", [null]);
  section.content = { markdown: original + "\nTeacher notes" };
  await seedModule(ctx, courseKey, 7);
  expect(section.content).toEqual({ markdown: original + "\nTeacher notes" });
  activity.props = { courseKey, lessonSlug: probabilitySlug, prompt: earlierQuestion + " " };
  const mismatch = structuredClone(tables);
  expect(await seedModule(ctx, courseKey, 7)).toContain(
    "Existing lesson does not match im2/module-7-lesson-2. It was not updated.",
  );
  expect(tables).toEqual(mismatch);
  expect(await get(fresh)).toBeNull();
});

it.each(keys)(
  "keeps %s checkpoint and guided answers together across history batches",
  async (courseKey) => {
    const { rows, scope, save } = await courseFixture(courseKey);
    const lessonId = rows("lessons")[0]._id;
    const studentId = "profiles:0";
    assigned.mockResolvedValue(new Map([[lessonId, new Set(["teacher"])]]));
    const runQuery = vi.fn().mockResolvedValue({
      classes: [],
      lessons: [{ lessonId }],
      rows: [{ studentId, username: "p", displayName: "Pat" }],
    });
    const read = () =>
      queryHandler(teacherCheckpoints)(
        { ...scope, runQuery },
        { userId: "teacher", studentId, courseKey, unitNumber: 1, reportStart: 0, now: 1 },
      );
    const [wrong, step, correct] = courseKey === "im1" ? ["45", "31", "47"] : ["14", "9", "4"];
    const cycle = [wrong, "0", step, "0", "0"];
    const answers = [wrong, step, "0", "0", ...Array(20).fill(cycle).flat(), correct];
    for (const [ordinal, answer] of answers.entries()) await save(ordinal, answer);
    const saved = rows("activity_submissions");
    expect(saved).toHaveLength(105);
    const report = await read();
    expect(report).toHaveProperty("rows.0.history.0.length", 22);
    expect(report).toHaveProperty("rows.0.history.0.20", {
      at: saved[99].submittedAt,
      result: "specific",
      step: [
        { at: saved[100].submittedAt, correct: false },
        { at: saved[101].submittedAt, correct: true },
      ],
      retry: [
        { at: saved[102].submittedAt, correct: false },
        { at: saved[103].submittedAt, correct: false },
      ],
    });
    expect(report).toHaveProperty("rows.0.history.0.21", {
      at: saved[104].submittedAt,
      result: "correct",
      step: [],
      retry: [],
    });
    saved.splice(100, 0, { ...saved[99] });
    expect(await read()).toHaveProperty("rows.0.history", [null]);
    saved.splice(100, 2);
    expect(await read()).toHaveProperty("rows.0.history", [null]);
  },
);

it.each(keys)(
  "groups dated %s help under the original checkpoint for one authorized student",
  async (courseKey) => {
    const { rows, scope, save } = await courseFixture(courseKey);
    const lesson = rows("lessons")[0];
    const studentId = "profiles:0";
    assigned.mockResolvedValue(new Map([[lesson._id, new Set(["teacher"])]]));
    const roster = {
      lessons: [{ lessonId: lesson._id, lessonTitle: lesson.title, orderIndex: 1 }],
      rows: [studentId, "profiles:1"].map((id) => ({
        studentId: id,
        username: id,
        displayName: id,
      })),
      classes: [],
    };
    const runQuery = vi.fn().mockResolvedValue(roster);
    const read = (selected?: string) =>
      queryHandler(teacherCheckpoints)(
        { ...scope, runQuery },
        {
          userId: "teacher",
          classId: "section",
          courseKey,
          unitNumber: 1,
          now: 1,
          reportStart: 0,
          ...(selected && { studentId: selected }),
        },
      );
    const answers =
      courseKey === "im1" ? ["45", "0", "31", "0", "0", "47"] : ["14", "0", "9", "0", "0", "4"];
    for (const [ordinal, answer] of answers.entries()) await save(ordinal, answer);
    const saved = rows("activity_submissions");
    const dates = saved.map((s) => s.submittedAt);
    expect(saved).toHaveLength(6);
    expect(await read()).not.toHaveProperty("rows.0.history");
    expect(await read("outside")).not.toHaveProperty("rows.0.history");
    const result = await read(studentId);
    expect(runQuery.mock.lastCall?.[1]).toEqual({
      userId: "teacher",
      classId: "section",
      courseKey,
      unitNumber: 1,
      now: 1,
      reportStart: 0,
    });
    expect(result).toHaveProperty("rows.0.history", [
      [
        {
          at: dates[0],
          result: "specific",
          step: [
            { at: dates[1], correct: false },
            { at: dates[2], correct: true },
          ],
          retry: [
            { at: dates[3], correct: false },
            { at: dates[4], correct: false },
          ],
        },
        { at: dates[5], result: "correct", step: [], retry: [] },
      ],
    ]);
    expect(result).not.toHaveProperty("rows.1.history");
    expect(result).toHaveProperty("rows.0.results", ["recovered"]);
    saved.pop();
    saved.pop();
    expect(await read(studentId)).toHaveProperty("rows.0.history.0.0.retry", [
      { at: dates[3], correct: false },
    ]);
    const part = saved[1].submissionData as { artifact: Record<string, unknown> };
    const prompt = part.artifact.prompt;
    part.artifact.prompt = "Different question";
    expect(await read(studentId)).toHaveProperty("rows.0.history", [null]);
    part.artifact.prompt = prompt;
    saved[1].submittedAt = -1;
    expect(await read(studentId)).toHaveProperty("rows.0.history", [null]);
    saved[1].submittedAt = dates[1];
    saved.splice(1, 1);
    expect(await read(studentId)).toHaveProperty("rows.0.history", [null]);
  },
);
it.each(keys)(
  "reports %s checkpoints only to the authorized roster and linked parent",
  async (courseKey) => {
    const { rows, scope, save, access } = await courseFixture(courseKey);
    const lesson = rows("lessons")[0];
    const studentId = "profiles:0";
    const parentProfileId = "profiles:1";
    rows("profiles").push({ _id: parentProfileId, role: "parent" });
    const link = { _id: "parent_links:1", parentId: parentProfileId, studentId, status: "active" };
    rows("parent_links").push({ ...link, _id: "parent_links:0", status: "revoked" }, link);
    assigned.mockResolvedValue(new Map([[lesson._id, new Set(["teacher"])]]));
    const parent = () => queryHandler(parentCheckpoints)(scope, { studentId, parentProfileId });
    const teacher = (roster: unknown) =>
      queryHandler(teacherCheckpoints)(
        { ...scope, runQuery: vi.fn(async () => roster) },
        { userId: "teacher", courseKey, unitNumber: 1, reportStart: 0, now: 1 },
      );
    const roster = {
      lessons: [{ lessonId: lesson._id, lessonTitle: lesson.title, orderIndex: 1 }],
      rows: [{ studentId, username: "p", displayName: "Pat" }],
      classes: [],
    };
    expect(await teacher(null)).toBeNull();
    expect(await teacher(roster)).toMatchObject({ rows: [{ results: ["none"] }] });
    if (courseKey === "im1") {
      const source = im1[lessonSlug];
      await save(0, String(source.review.specific.wrong));
      await save(1, String(source.review.specific.answer));
      await save(2, String(source.review.retry.answer));
      expect(await teacher(roster)).toMatchObject({ rows: [{ results: ["open"] }] });
      expect(await parent()).toEqual([{ courseKey, first: 0, recovered: 0, open: 1 }]);
      await save(3, String(source.checkpoint.answer));
    } else await save(0, String(im2[lessonSlug].answer));
    expect(await teacher(roster)).toMatchObject({
      rows: [{ results: [courseKey === "im1" ? "recovered" : "first"] }],
    });
    expect(await parent()).toEqual([
      {
        courseKey,
        first: Number(courseKey === "im2"),
        recovered: Number(courseKey === "im1"),
        open: 0,
      },
    ]);
    expect(rows("learning_evidence")).toHaveLength(0);
    link.status = "revoked";
    await expect(parent()).rejects.toThrow();
    link.status = "active";
    access.mockResolvedValue([]);
    expect(await parent()).toEqual([]);
    rows("lessons")[0].courseKey = courseKey === "im1" ? "im2" : "im1";
    expect(await teacher(roster)).toBeNull();
  },
);

it("replays all 189 imported checkpoints in both courses", async () => {
  const { ctx, rows } = fixture();
  const studentId = "profiles:0",
    parentProfileId = "profiles:1";
  rows("profiles").push(
    { _id: studentId, role: "student", organizationId: "org" },
    { _id: parentProfileId, role: "parent", organizationId: "org" },
  );
  rows("parent_links").push({
    _id: "link",
    parentId: parentProfileId,
    studentId,
    organizationId: "org",
    status: "active",
  });
  const scope = {
    ...ctx,
    runQuery: async () => keys.map((courseKey) => ({ courseKey, status: "active" })),
  };
  const missing: string[] = [];
  for (const courseKey of keys) {
    await seedMetadata(ctx, courseKey);
    for (const unitNumber of new Set(
      catalogs[courseKey].lessons.map((lesson) => lesson.unitNumber),
    )) {
      await seedModule(ctx, courseKey, unitNumber);
      const lessons = rows("lessons").filter(
        (row) => row.courseKey === courseKey && row.unitNumber === unitNumber,
      );
      for (const lesson of lessons) {
        const lessonSlug = lesson.slug as string;
        assigned.mockResolvedValue(new Map([[lesson._id, new Set(["t"])]]));
        const task =
          courseKey === "im1"
            ? im1[lessonSlug as keyof typeof im1].checkpoint
            : im2[lessonSlug as keyof typeof im2];
        const answer = checkpointAnswer(courseKey, lessonSlug, task.answer);
        const result = await queryHandler(submit)(scope, {
          courseKey,
          lessonSlug,
          profileId: studentId,
          ordinal: 0,
          prompt: task.prompt,
          answer,
        });
        expect(result).toMatchObject({ stage: "solved" });
      }
      const teacher = await queryHandler(teacherCheckpoints)(
        {
          ...ctx,
          runQuery: async () => ({
            lessons: lessons.map((lesson) => ({
              lessonId: lesson._id,
              lessonTitle: lesson.title,
              orderIndex: lesson.orderIndex,
            })),
            rows: [{ studentId, displayName: "Pat", username: "p" }],
            classes: [],
          }),
        },
        { userId: "teacher", courseKey, unitNumber, reportStart: 0, now: 1 },
      );
      expect(teacher).toMatchObject({ rows: [{ results: lessons.map(() => "first") }] });
      for (const lesson of (
        teacher as { lessons: { title: string; practice?: string; standards: string[] }[] }
      ).lessons) {
        if (!lesson.standards.length) {
          missing.push(lesson.title);
          expect(lesson.practice).toMatch(/^MP[367]\./);
        }
      }
    }
  }
  assigned.mockResolvedValue(
    new Map(rows("lessons").map((lesson) => [lesson._id, new Set(["teacher"])])),
  );
  expect(missing).toHaveLength(8);
  expect(await queryHandler(parentCheckpoints)(scope, { studentId, parentProfileId })).toEqual([
    { courseKey: "im1", first: 93, recovered: 0, open: 0 },
    { courseKey: "im2", first: 96, recovered: 0, open: 0 },
  ]);
  expect(rows("learning_evidence")).toHaveLength(0);
}, 20000);

it("updates the last activity date on checkpoint review without changing the first date", async () => {
  const { save, rows } = await courseFixture("im1");
  const review = im1[lessonSlug].review.specific;
  const clock = vi.spyOn(Date, "now").mockReturnValue(10);
  try {
    await save(0, String(review.wrong));
    clock.mockReturnValue(20);
    await save(1, String(review.answer));
    expect(rows("student_progress")).toMatchObject([
      { status: "in_progress", startedAt: 10, updatedAt: 20 },
    ]);
  } finally {
    clock.mockRestore();
  }
});
