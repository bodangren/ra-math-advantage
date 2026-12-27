// @vitest-environment node
import { it, expect, vi } from "vitest";
import { practiceSubmissionEnvelopeSchema } from "@math-platform/practice-core";
import { database, invoke } from "../helpers/database";
import {
  getPublishedLesson,
  submitLessonPractice,
  getClassAnswers,
  reviewCheckpointPaper,
} from "../../convex/student";
import { getAssignments, getTeacherDashboardData } from "../../convex/teacher";
import items from "../../curriculum/lesson-practice.json";

type State = {
  attemptNumber: number;
  position: number;
  stage: string;
  prompt: string;
  original: string;
  feedback: string;
  correct?: boolean;
};
async function setup(slug: keyof typeof items = "module-1-lesson-1") {
  const { db, ctx, tables } = database();
  const account = async (username: string, role = "student", organizationId = "school") => {
    const data = { username, role, organizationId };
    const profileId = await db.insert("profiles", data);
    await db.insert("auth_credentials", { profileId, ...data, isActive: true });
    return profileId;
  };
  const teacherId = await account("Teacher", "teacher"),
    userId = await account("Student");
  const item = items[slug];
  const classId = await db.insert("classes", { name: "Geometry", archived: false, teacherId });
  const enrollment = await db.insert("class_enrollments", {
    classId,
    studentId: userId,
    status: "active",
    enrolledAt: 1,
  });
  const lessonId = await db.insert("lessons", { slug });
  const assignment = await db.insert("class_lessons", { lessonId, classId, assignedAt: 2 });
  const lessonVersionId = await db.insert("lesson_versions", {
    lessonId,
    status: "published",
    version: 1,
    title: item.title,
  });
  const phaseVersionId = await db.insert("phase_versions", { lessonVersionId, phaseNumber: 1 });
  await db.insert("phase_sections", {
    phaseVersionId,
    sectionType: "text",
    sequenceOrder: 1,
    content: { markdown: "Lesson notes" },
  });
  const read = (extra = {}) =>
    invoke<unknown, { practice?: State; next?: { slug: string; assignment?: string } } | null>(
      getPublishedLesson,
      ctx,
      {
        userId,
        slug,
        assignment,
        ...extra,
      },
    );
  const list = (extra = {}) =>
    invoke<unknown, { submissions: unknown[]; nextCursor: string | null } | null>(
      getClassAnswers,
      ctx,
      { teacherId, assignment, ...extra },
    );
  const save = (state: State, answer: string, extra = {}) =>
    invoke<unknown, State>(submitLessonPractice, ctx, {
      userId,
      slug,
      assignment,
      stage: state.stage === "return" || state.stage === "solved" ? "checkpoint" : state.stage,
      position: state.position,
      attemptNumber: state.attemptNumber,
      prompt: state.prompt,
      answer,
      ...extra,
    });
  const review = (submissionId: string, extra = {}) =>
    invoke<unknown, boolean>(reviewCheckpointPaper, ctx, {
      teacherId,
      classId,
      submissionId,
      expectedAt: null,
      outcome: "independent",
      ...extra,
    });
  const start = {
    stage: "checkpoint",
    attemptNumber: 0,
    position: 0,
    prompt: item.checkpoint.prompt,
    feedback: "",
    original: "",
  };
  return {
    db,
    ctx,
    tables,
    account,
    teacherId,
    userId,
    item,
    classId,
    enrollment,
    assignment,
    lessonId,
    lessonVersionId,
    read,
    list,
    save,
    review,
    start,
  };
}

it("keeps the paper review on the selected checkpoint only and protects corrections from stale writes", async () => {
  const t = await setup();
  const clock = vi.spyOn(Date, "now").mockReturnValue(100);
  try {
    const first = await t.save(t.start, "45");
    await t.save(first, "47", { stage: "checkpoint", prompt: t.item.checkpoint.prompt });
    const [older, newer] = t.tables.activity_submissions;
    const before = structuredClone(older);
    const studentView = await t.read();
    expect((await t.list())?.submissions).toMatchObject([
      { submissionId: newer._id, attemptNumber: 2 },
      { submissionId: older._id, attemptNumber: 1 },
    ]);
    clock.mockReturnValue(200);
    expect(await t.review(older._id)).toBe(true);
    const paper = { outcome: "independent", reviewedAt: 200 };
    expect(older).toEqual({ ...before, paper });
    expect((await t.list())?.submissions[1]).toMatchObject({ paper });
    expect((await t.list())?.submissions[0]).not.toHaveProperty("paper");
    expect(await t.review(older._id, { outcome: "retry" })).toBe(false);
    expect(await t.review(older._id, { outcome: "assisted", expectedAt: 200 })).toBe(true);
    expect(older.paper).toEqual({ outcome: "assisted", reviewedAt: 201 });
    clock.mockReturnValue(300);
    expect(await t.review(older._id, { outcome: "assisted", expectedAt: 200 })).toBe(true);
    expect(await t.review(older._id, { outcome: "withdrawn", expectedAt: 200 })).toBe(false);
    expect(await t.review(older._id, { outcome: "withdrawn", expectedAt: 201 })).toBe(true);
    expect(await t.review(older._id)).toBe(false);
    expect(await t.review(newer._id, { outcome: "retry" })).toBe(true);
    expect((await t.list())?.submissions).toMatchObject([
      { submissionId: newer._id, paper: { outcome: "retry", reviewedAt: 300 } },
      { submissionId: older._id, paper: { outcome: "withdrawn", reviewedAt: 300 } },
    ]);
    expect(await t.read()).toEqual(studentView);
    expect(t.tables.learning_evidence).toBeUndefined();
    expect(t.tables.student_competency).toBeUndefined();
  } finally {
    clock.mockRestore();
  }
});

it("rejects paper reviews outside the teacher's active assignment and keeps personal work private", async () => {
  const t = await setup();
  await t.save(t.start, "47", { assignment: undefined });
  await t.save(t.start, "45");
  const [personal, assigned] = t.tables.activity_submissions;
  expect(await t.review(personal._id)).toBe(false);
  expect(await t.review("missing")).toBe(false);
  const classId = await t.db.insert("classes", { teacherId: t.teacherId, archived: false });
  expect(await t.review(assigned._id, { classId })).toBe(false);
  for (const teacherId of [
    t.userId,
    await t.account("Other", "teacher"),
    await t.account("Admin", "admin"),
  ])
    expect(await t.review(assigned._id, { teacherId })).toBe(false);
  await t.db.patch(t.classId, { teacherId: t.userId });
  expect(await t.review(assigned._id, { teacherId: t.userId })).toBe(false);
  expect(t.tables.activity_submissions.every((r) => !r.paper)).toBe(true);
});
it("reports only the latest verified class checkpoint and keeps follow-up success in progress", async () => {
  const t = await setup();
  const { checkpoint, review } = t.item;
  const dashboard = () =>
    invoke<unknown, { assignments: { id: string; checkpoint: string }[] }[]>(
      getAssignments,
      t.ctx,
      { studentId: t.userId, asOf: Date.now() },
    );
  const status = async () =>
    (await dashboard()).flatMap((c) => c.assignments).find((a) => a.id === t.assignment)
      ?.checkpoint;
  await t.save(t.start, String(checkpoint.answer), { assignment: undefined });
  expect(await status()).toBe("not_started");
  const miss = await t.save(t.start, "999999");
  expect(await status()).toBe("in_progress");
  const retry = await t.save(miss, String(review.step.answer));
  expect(await status()).toBe("in_progress");
  const back = await t.save(retry, String(review.retry.answer));
  expect(back).toMatchObject({ stage: "return", correct: true });
  expect(await status()).toBe("in_progress");
  const solved = await t.save(back, String(checkpoint.answer));
  expect(await status()).toBe("solved");
  const second = await t.db.insert("classes", {
    teacherId: t.teacherId,
    archived: false,
    name: "Other",
  });
  await t.db.insert("class_enrollments", {
    classId: second,
    studentId: t.userId,
    status: "active",
    enrolledAt: 1,
  });
  const other = await t.db.insert("class_lessons", {
    classId: second,
    lessonId: t.lessonId,
    assignedAt: 2,
  });
  expect(
    (await dashboard()).flatMap((c) => c.assignments).find((a) => a.id === other)?.checkpoint,
  ).toBe("not_started");
  await t.save(solved, "999999");
  expect(await status()).toBe("in_progress");
  expect(JSON.stringify(await dashboard())).not.toContain("999999");
  const last = t.tables.activity_submissions.at(-1)!;
  await t.db.patch(last._id, { submissionData: {} });
  expect(await status()).toBe("not_started");
  await t.db.patch(t.assignment, { assignedAt: Date.now() + 60000 });
  expect(await status()).toBeUndefined();
  await t.db.patch(t.assignment, { assignedAt: 2 });
  await t.db.insert("class_enrollments", {
    classId: t.classId,
    studentId: t.userId,
    status: "active",
    enrolledAt: 1,
  });
  expect(await status()).toBeUndefined();
});

function addLesson(t: Awaited<ReturnType<typeof setup>>) {
  return async (slug: keyof typeof items, classId: string, assignedAt = 1) => {
    const lessonId = await t.db.insert("lessons", { slug });
    const lessonVersionId = await t.db.insert("lesson_versions", {
      lessonId,
      version: 1,
      title: items[slug].title,
      status: "published",
    });
    const phaseVersionId = await t.db.insert("phase_versions", { lessonVersionId, phaseNumber: 1 });
    await t.db.insert("phase_sections", {
      phaseVersionId,
      sequenceOrder: 1,
      sectionType: "text",
      content: { markdown: "Read" },
    });
    const id = await t.db.insert("class_lessons", { classId, lessonId, assignedAt });
    return { id, lessonVersionId };
  };
}

it("chooses the next published assignment in the same class and keeps personal navigation separate", async () => {
  const t = await setup("module-1-lesson-6");
  const add = addLesson(t);
  const asOf = Date.now();
  const next = await add("module-2-lesson-4", t.classId);
  await add("module-2-lesson-1", "other");
  const hidden = await add("module-2-lesson-2", t.classId);
  await t.db.patch(hidden.lessonVersionId, { status: "draft" });
  await add("module-2-lesson-3", t.classId, asOf + 60000);
  expect((await t.read({ asOf }))?.next).toEqual({
    slug: "module-2-lesson-4",
    assignment: next.id,
  });
  expect((await t.read({ asOf, assignment: undefined }))?.next).toEqual({
    slug: "module-2-lesson-1",
  });
  expect(
    (await t.read({ asOf, userId: t.teacherId, assignment: undefined }))?.next,
  ).toBeUndefined();
  expect(
    (await t.read({ asOf, slug: "module-2-lesson-4", assignment: next.id }))?.next,
  ).toBeUndefined();
  await t.db.patch(next.lessonVersionId, { version: 2 });
  expect((await t.read({ asOf }))?.next).toBeUndefined();
});

it("skips solved assignments in lesson order and offers a new miss again", async () => {
  const t = await setup("module-2-lesson-2");
  const add = addLesson(t);
  const middle = {
    slug: "module-2-lesson-3",
    assignment: (await add("module-2-lesson-3", t.classId)).id,
  };
  const last = {
    slug: "module-2-lesson-4",
    assignment: (await add("module-2-lesson-4", t.classId)).id,
  };
  const next = async () => (await t.read({ asOf: Date.now() }))?.next;
  expect(await next()).toEqual(middle);
  const solved = await t.save((await t.read(middle))!.practice!, "5", middle);
  await t.save(t.start, "-7");
  expect(await next()).toEqual(last);
  expect((await t.read({ asOf: Date.now(), assignment: undefined }))?.next).toEqual({
    slug: middle.slug,
  });
  await t.save((await t.read(last))!.practice!, "6", last);
  expect(await next()).toBeUndefined();
  expect((await t.read(middle))?.practice).toEqual(solved);
  await t.save(solved, "8", middle);
  expect(await next()).toEqual(middle);
});

it("skips personal solves in lesson order and reopens the checkpoint after a new miss", async () => {
  const t = await setup("module-2-lesson-2");
  const add = addLesson(t);
  const middle = { slug: "module-2-lesson-3", assignment: undefined } as const;
  const last = { slug: "module-2-lesson-4", assignment: undefined };
  const assigned = await add(middle.slug, t.classId);
  await add("module-2-lesson-4", t.classId);
  const next = async (userId = t.userId) =>
    (await t.read({ userId, assignment: undefined, asOf: Date.now() }))?.next;
  const solved = await t.save((await t.read(middle))!.practice!, "5", middle);
  await t.save(t.start, "-7", { assignment: undefined });
  expect(await next()).toEqual({ slug: last.slug });
  expect(await next(await t.account("Peer"))).toEqual({ slug: middle.slug });
  expect((await t.read({ asOf: Date.now() }))?.next).toEqual({
    slug: middle.slug,
    assignment: assigned.id,
  });
  await t.save((await t.read(last))!.practice!, "6", last);
  expect(await next()).toBeUndefined();

  const miss = await t.save(solved, "999999", middle);
  expect(await next()).toEqual({ slug: middle.slug });
  const { review } = items[middle.slug];
  const retry = await t.save(miss, String(review.step.answer), middle);
  const back = await t.save(retry, String(review.retry.answer), middle);
  expect(back.stage).toBe("return");
  expect(await next()).toEqual({ slug: middle.slug });
  await t.save(back, "5", middle);
  expect(await next()).toBeUndefined();
});

it("keeps personal work available for future, malformed or previous edition results", async () => {
  const t = await setup("module-2-lesson-2");
  const middle = { slug: "module-2-lesson-3", assignment: undefined } as const;
  const { lessonVersionId } = await addLesson(t)(middle.slug, t.classId);
  const next = async (asOf = Date.now()) => (await t.read({ assignment: undefined, asOf }))?.next;
  await t.save((await t.read(middle))!.practice!, "5", middle);
  const row = t.tables.activity_submissions[0];
  const time = Number(row.submittedAt);
  expect(await next(time - 1)).toEqual({ slug: middle.slug });
  expect(await next(time)).toBeUndefined();
  const data = row.submissionData;
  await t.db.patch(row._id, { submissionData: {} });
  expect(await next()).toEqual({ slug: middle.slug });
  await t.db.patch(row._id, { submissionData: data });
  expect(await next()).toBeUndefined();
  await t.db.patch(lessonVersionId, { version: 2 });
  expect(await next()).toEqual({ slug: middle.slug });
});

it("skips only a verified solve by this student in the current assignment and enrollment", async () => {
  const t = await setup("module-2-lesson-2");
  const target = await addLesson(t)("module-2-lesson-3", t.classId);
  const middle = { slug: "module-2-lesson-3", assignment: target.id };
  const peer = await t.account("Peer");
  await t.db.insert("class_enrollments", {
    classId: t.classId,
    studentId: peer,
    status: "active",
    enrolledAt: 1,
  });
  const clock = vi.spyOn(Date, "now").mockReturnValue(100);
  try {
    await t.save((await t.read(middle))!.practice!, "5", middle);
    clock.mockReturnValue(200);
    const asOf = Date.now();
    await t.db.patch(t.assignment, { assignedAt: 150 });
    expect((await t.read({ asOf }))?.next).toBeUndefined();
    expect((await t.read({ asOf, userId: peer }))?.next).toEqual(middle);
    await t.db.patch(t.enrollment, { enrolledAt: 150 });
    expect((await t.read({ asOf }))?.next).toEqual(middle);
    await t.db.patch(t.enrollment, { enrolledAt: 1 });
    await t.db.patch(target.id, { assignedAt: 150 });
    expect((await t.read({ asOf }))?.next).toEqual(middle);
    await t.db.patch(target.id, { assignedAt: 1 });
    await t.db.patch(t.tables.activity_submissions[0]._id, { submissionData: {} });
    expect((await t.read({ asOf }))?.next).toEqual(middle);
  } finally {
    clock.mockRestore();
  }
});

it("restores a miss, two hint paths, a return and a correction in each of the 93 published lessons", async () => {
  const slugs = Object.keys(items) as (keyof typeof items)[];
  expect(slugs).toHaveLength(93);
  for (const slug of slugs) {
    const t = await setup(slug);
    const { checkpoint, review } = t.item;
    expect((await t.read())?.practice, slug).toEqual({ ...t.start, className: "Geometry" });
    expect((await t.list())?.submissions).toEqual([]);
    const miss = await t.save(t.start, "9999999");
    expect(miss).toMatchObject({
      attemptNumber: 1,
      position: 1,
      stage: "step",
      original: "9999999",
      correct: false,
      feedback: review.title,
      source: review.source,
      prompt: review.step.prompt,
    });
    expect(miss).not.toHaveProperty("answer");
    expect(miss).not.toHaveProperty("correctionAnswer");
    expect(miss).not.toHaveProperty("teacher");
    expect(await t.save(t.start, "9999999")).toEqual(miss);
    const first = await t.save(miss, "8888888");
    expect(first).toMatchObject({
      position: 2,
      stage: "step",
      correct: false,
      feedback: review.step.hint,
      correctionAnswer: "8888888",
    });
    expect((await t.read())?.practice).toEqual(first);
    expect(await t.save(miss, "8888888")).toEqual(first);
    const next = await t.save(first, String(review.step.answer));
    expect(next).toMatchObject({
      stage: "retry",
      prompt: review.retry.prompt,
      feedback: review.step.explanation,
      correct: true,
      position: 3,
    });
    expect((await t.read())?.practice).toEqual(next);
    expect(next).not.toHaveProperty("correctionAnswer");
    const second = await t.save(next, "８８/７");
    expect(second).toMatchObject({
      stage: "retry",
      correct: false,
      feedback: review.retry.hint,
      correctionAnswer: "８８/７",
      position: 4,
    });
    expect((await t.read())?.practice).toEqual(second);
    const done = await t.save(second, "7777777");
    expect(done).toMatchObject({
      stage: "return",
      prompt: checkpoint.prompt,
      feedback: "Worked step. " + review.retry.explanation,
      correct: false,
      position: 5,
    });
    expect((await t.read())?.practice).toEqual(done);
    expect(done).not.toHaveProperty("correctionAnswer");
    const corrected = await t.save(done, String(checkpoint.answer));
    expect(corrected).toMatchObject({
      attemptNumber: 2,
      position: 1,
      stage: "solved",
      correct: true,
      feedback: checkpoint.explanation,
    });
    expect((await t.read())?.practice).toEqual(corrected);
    expect(await t.save(done, String(checkpoint.answer))).toEqual(corrected);
    expect((await t.list())?.submissions).toMatchObject([
      {
        student: "Student",
        attemptNumber: 2,
        parts: [{ stage: "checkpoint", correct: true, answer: String(checkpoint.answer) }],
      },
      {
        attemptNumber: 1,
        parts: [
          { stage: "checkpoint", correct: false },
          { stage: "step", usedHint: false, correct: false },
          { stage: "step", usedHint: true, correct: true },
          { stage: "retry", usedHint: false, correct: false },
          { stage: "retry", worked: true, correct: false },
        ],
      },
    ]);
    expect(t.tables.activity_submissions).toHaveLength(2);
    for (const row of t.tables.activity_submissions) {
      expect(row.score).toBeUndefined();
      expect(practiceSubmissionEnvelopeSchema.parse(row.submissionData)).toMatchObject({
        mode: "guided_practice",
        status: "submitted",
        activityId: row.activityId,
      });
    }
    for (const table of [
      "learning_evidence",
      "student_progress",
      "student_competency",
      "srs_cards",
      "srs_review_log",
    ])
      expect(t.tables[table] ?? []).toHaveLength(0);
  }
});
it.each([
  [
    "module-1-lesson-6",
    "8/20",
    ".40",
    "A bin holds 8 blue beads and 12 white beads. What fraction of the beads are blue? Enter a decimal.",
  ],
  [
    "module-8-lesson-4",
    "27/25",
    "1.080",
    "What decimal factor represents an increase of 8% in one period?",
  ],
] as const)(
  "requires a decimal on the %s step and preserves earlier fraction results",
  async (slug, fraction, decimal, oldPrompt) => {
    const t = await setup(slug);
    const step = await t.save(t.start, "1");
    const hint = await t.save(step, fraction);
    expect(hint).toMatchObject({ stage: "step", correct: false });
    expect((await t.read())?.practice).toEqual(hint);
    const retry = await t.save(hint, decimal);
    expect(retry).toMatchObject({ stage: "retry", correct: true });
    expect((await t.list())?.submissions[0]).toMatchObject({
      parts: [
        { answer: "1" },
        { answer: fraction, correct: false },
        { answer: decimal, correct: true, usedHint: true },
      ],
    });

    const old = await setup(slug);
    const first = await old.save(old.start, "1");
    const saved = await old.save(first, decimal);
    const row = old.tables.activity_submissions[0];
    const data = practiceSubmissionEnvelopeSchema.parse(row.submissionData);
    data.artifact!.step1 = oldPrompt;
    data.answers.step1 = data.parts[1].rawAnswer = fraction;
    row.submissionData = data;
    expect((await old.read())?.practice).toEqual({
      ...saved,
      feedback: expect.stringContaining("checked only the numerical value"),
    });
    expect((await old.list())?.submissions[0]).toMatchObject({
      parts: [{}, { answer: fraction, correct: true, earlierPrompt: oldPrompt }],
    });
    data.artifact!.step1 = step.prompt;
    expect((await old.list())?.submissions).toEqual([]);
  },
);

it("keeps typed full-width numbers while checking decimal form and significant digits", async () => {
  const decimal = await setup("module-1-lesson-6");
  const step = await decimal.save(decimal.start, "１");
  const hint = await decimal.save(step, "８／２０");
  expect(hint).toMatchObject({ stage: "step", correct: false });
  const retry = await decimal.save(hint, "＋０．４０");
  expect(retry).toMatchObject({ stage: "retry", correct: true });
  expect((await decimal.read())?.practice).toEqual(retry);
  expect((await decimal.list())?.submissions[0]).toMatchObject({
    parts: [
      { answer: "１" },
      { answer: "８／２０", correct: false },
      { answer: "＋０．４０", correct: true, usedHint: true },
    ],
  });

  const area = await setup("module-11-lesson-8");
  const miss = await area.save(area.start, "８．９０");
  expect(miss).toMatchObject({ stage: "step", correct: false, original: "８．９０" });
  const next = await area.save(miss, "６／２");
  const back = await area.save(next, "１６");
  expect(back).toMatchObject({ stage: "return", correct: true });
  const solved = await area.save(back, "０８．９");
  expect(solved).toMatchObject({ stage: "solved", correct: true, original: "０８．９" });
  expect((await area.read())?.practice).toEqual(solved);
  expect((await area.list())?.submissions).toMatchObject([
    { parts: [{ answer: "０８．９", correct: true }] },
    { parts: [{ answer: "８．９０", correct: false }, { answer: "６／２" }, { answer: "１６" }] },
  ]);
});

it("keeps extra significant digits in the saved error and checks precision on the retry", async () => {
  const t = await setup("module-11-lesson-8");
  const miss = await t.save(t.start, "8.90");
  expect(miss).toMatchObject({ stage: "step", correct: false, original: "8.90" });
  const retry = await t.save(miss, "6/2");
  expect(retry).toMatchObject({ stage: "retry", correct: true });
  const hint = await t.save(retry, "16.0");
  expect(hint).toMatchObject({
    stage: "retry",
    correct: false,
    feedback: t.item.review.retry.hint,
  });
  expect((await t.read())?.practice).toEqual(hint);
  const back = await t.save(hint, "16");
  expect(back).toMatchObject({ stage: "return", correct: true, original: "8.90" });
  expect(await t.save(back, "8.9")).toMatchObject({ stage: "solved", correct: true });
  expect((await t.list())?.submissions[1]).toMatchObject({
    parts: [
      { answer: "8.90", correct: false },
      { answer: "6/2", correct: true },
      { answer: "16.0", correct: false },
      { answer: "16", correct: true, usedHint: true },
    ],
  });
});

it("preserves the two original area prompts and grades without accepting changed prompts or scores", async () => {
  const t = await setup("module-11-lesson-8");
  const oldCheckpoint =
    "A rectangle measures 4.2 cm by 2.13 cm. Find its area in square centimeters. Round to the number of significant digits the measurements support.";
  const oldRetry =
    "A rectangular card measures 5.12 cm by 3.1 cm. Report the area in square centimeters with the correct number of significant digits.";
  const step = await t.save(t.start, "8.946");
  const retry = await t.save(step, "2");
  const back = await t.save(retry, "16");
  const solved = await t.save(back, "8.9");
  const [earlier, latest] = t.tables.activity_submissions;
  const prior = practiceSubmissionEnvelopeSchema.parse(earlier.submissionData);
  prior.artifact!.checkpoint0 = oldCheckpoint;
  prior.artifact!.retry2 = oldRetry;
  prior.answers.retry2 = prior.parts[2].rawAnswer = "16.0";
  earlier.submissionData = prior;
  const result = practiceSubmissionEnvelopeSchema.parse(latest.submissionData);
  result.artifact!.checkpoint0 = oldCheckpoint;
  result.answers.checkpoint0 = result.parts[0].rawAnswer = "8.90";
  latest.submissionData = result;
  expect((await t.read())?.practice).toEqual({
    ...solved,
    original: "8.90",
    feedback: expect.stringContaining("checked only the numerical value"),
  });
  expect((await t.list())?.submissions).toMatchObject([
    { parts: [{ earlierPrompt: oldCheckpoint, answer: "8.90", correct: true }] },
    {
      parts: [
        { earlierPrompt: oldCheckpoint },
        { answer: "2" },
        { earlierPrompt: oldRetry, answer: "16.0", correct: true },
      ],
    },
  ]);
  result.artifact!.checkpoint0 = oldCheckpoint + "Changed.";
  expect((await t.list())?.submissions).toHaveLength(1);
  prior.answers.retry2 = prior.parts[2].rawAnswer = "15";
  expect((await t.list())?.submissions).toHaveLength(0);
});

it("checks a lost slope sign and preserves an earlier signed-change correction", async () => {
  const t = await setup("module-4-lesson-2");
  const { step, specific, retry } = t.item.review;
  const miss = await t.save(t.start, "4/2");
  expect(miss).toMatchObject({ stage: "step", prompt: specific.prompt, correct: false });
  const hinted = await t.save(miss, "3");
  expect(hinted).toMatchObject({ correct: false, feedback: specific.hint });
  expect((await t.save(hinted, "-3")).prompt).toBe(retry.prompt);
  expect((await t.list())?.submissions).toMatchObject([{ parts: [{ specific: true }, {}, {}] }]);

  const row = t.tables.activity_submissions[0];
  const old = practiceSubmissionEnvelopeSchema.parse(row.submissionData);
  old.parts.pop();
  delete old.answers.step2;
  delete old.artifact!.step2;
  old.artifact!.step1 = step.prompt;
  row.submissionData = old;
  const pending = (await t.read())!.practice!;
  expect(pending).toMatchObject({ prompt: step.prompt, correctionAnswer: "3" });
  const next = await t.save(pending, "9");
  expect(next.prompt).toBe(retry.prompt);
  const back = await t.save(next, "1.5");
  expect((await t.save(back, "2.0000000001")).prompt).toBe(step.prompt);
});

it.each([
  [
    "module-6-lesson-3",
    "How many integers x satisfy −7 < 2x + 1 ≤ 5?",
    "How many integers n satisfy 1 ≤ 3n − 2 < 10?",
    "−4 < x ≤ 2",
    "1 ≤ n < 4",
  ],
  [
    "module-7-lesson-5",
    "For x = 2, how many integer values of y satisfy both y > x − 1 and 2x + y ≤ 9?",
    "For x = 3, how many integer values of y satisfy both y ≥ 2x − 5 and x + y < 10?",
    "y ≤ 5",
    "y < 7",
  ],
] as const)(
  "preserves the original bounds on saved %s attempts",
  async (slug, first, last, bounds, retryBounds) => {
    const t = await setup(slug);
    const { checkpoint, review } = t.item;
    const count = String(checkpoint.answer);
    await expect(t.save(t.start, count, { prompt: first })).rejects.toThrow("stale");
    const step = await t.save(t.start, "99");
    const retry = await t.save(step, String(review.step.answer));
    const back = await t.save(retry, String(review.retry.answer));
    const [row] = t.tables.activity_submissions;
    const old = practiceSubmissionEnvelopeSchema.parse(row.submissionData);
    old.artifact!.checkpoint0 = first;
    if (slug === "module-6-lesson-3")
      old.artifact!.step1 = "How many integers are in the interval 3 ≤ x < 7?";
    old.artifact!.retry2 = last;
    row.submissionData = old;
    expect((await t.read())?.practice).toMatchObject({
      stage: "return",
      prompt: checkpoint.prompt,
      feedback: expect.stringContaining(retryBounds),
    });
    expect((await t.list())?.submissions).toMatchObject([
      { parts: [{ earlierPrompt: first }, {}, { earlierPrompt: last }] },
    ]);
    await t.save(back, count);
    const solved = t.tables.activity_submissions[1];
    const data = practiceSubmissionEnvelopeSchema.parse(solved.submissionData);
    data.artifact!.checkpoint0 = first;
    solved.submissionData = data;
    expect((await t.read())?.practice).toMatchObject({
      stage: "solved",
      prompt: first,
      original: count,
      feedback: expect.stringContaining(bounds),
    });
    data.artifact!.checkpoint0 = first + "Changed.";
    expect((await t.list())?.submissions).toHaveLength(1);
  },
);

it("keeps the pending correction after a bound changes in Lesson 6.3", async () => {
  const t = await setup("module-6-lesson-3");
  const miss = await t.save(t.start, "5");
  await t.save(miss, "3");
  const row = t.tables.activity_submissions[0];
  const old = practiceSubmissionEnvelopeSchema.parse(row.submissionData);
  old.artifact!.checkpoint0 = "How many integers x satisfy −7 < 2x + 1 ≤ 5?";
  old.artifact!.step1 = "How many integers are in the interval 3 ≤ x < 7?";
  row.submissionData = old;
  const pending = (await t.read())!.practice!;
  expect(pending).toMatchObject({
    prompt: "How many integers are in the interval 3 ≤ x < 6.5?",
    correctionAnswer: "3",
    feedback: expect.stringMatching(/bound.*changed/),
  });
  const next = await t.save(pending, "4");
  expect((await t.read())?.practice).toEqual(next);
  expect((await t.list())?.submissions).toMatchObject([
    { parts: [{}, { earlierPrompt: old.artifact!.step1 }, { answer: "4", usedHint: true }] },
  ]);
});

it("requires a negative ratio on both follow-ups after a positive sixth term in Lesson 8.5", async () => {
  const t = await setup("module-8-lesson-5");
  const step = await t.save(t.start, String(3 * 2 ** 5));
  expect(step.prompt).toBe(
    "A geometric sequence starts with 5 and has common ratio −3. What is the fourth term?",
  );
  const hint = await t.save(step, String(5 * 3 ** 3));
  expect(hint).toMatchObject({ stage: "step", correct: false });
  const retry = await t.save(hint, String(5 * (-3) ** 3));
  expect(retry.prompt).toBe("A geometric sequence begins 15, −45, 135. What is the fourth term?");
  const second = await t.save(retry, String(15 * 3 ** 3));
  expect(second).toMatchObject({ stage: "retry", correct: false });
  const back = await t.save(second, String(15 * (-3) ** 3));
  expect(back).toMatchObject({ stage: "return", correct: true, original: "96" });
  expect((await t.read())?.practice).toEqual(back);
  expect(await t.save(back, "−96")).toMatchObject({ stage: "solved", correct: true });
});

it("keeps the original Lesson 8.5 fifth term only for a verified saved answer", async () => {
  const t = await setup("module-8-lesson-5");
  const old = "A geometric sequence begins −5, 15, −45. What is the fifth term?";
  const retry = await t.save(await t.save(t.start, "96"), "-135");
  await expect(t.save(retry, "-405", { prompt: old })).rejects.toThrow("stale");
  await t.save(retry, "-405");
  const [row] = t.tables.activity_submissions;
  const data = practiceSubmissionEnvelopeSchema.parse(row.submissionData);
  data.artifact!.retry2 = old;
  row.submissionData = data;
  expect((await t.read())?.practice).toMatchObject({
    stage: "return",
    correct: true,
    feedback: expect.stringContaining("135 × (−3) = −405"),
  });
  expect((await t.list())?.submissions).toMatchObject([
    { parts: [{}, {}, { earlierPrompt: old, answer: "-405", correct: true }] },
  ]);
  data.artifact!.retry2 = old + "Changed.";
  expect((await t.list())?.submissions).toHaveLength(0);
  data.artifact!.retry2 = old;
  data.answers.retry2 = data.parts[2].rawAnswer = "405";
  expect((await t.list())?.submissions).toHaveLength(0);
});

const oldRotation =
  "Rotate (−4, 2) by 90° counterclockwise about (1, −3). Find the y-coordinate of the image.";

it("distinguishes a quarter turn from a half turn and reflection in Lesson 13.3", async () => {
  const t = await setup("module-13-lesson-3");
  const retry = await t.save(await t.save(t.start, "3"), "7");
  expect(retry.prompt).toBe(
    "Rotate (−4, 4) by 90° counterclockwise about (1, −3). Find the y-coordinate of the image.",
  );
  await expect(t.save(retry, "-8", { prompt: oldRotation })).rejects.toThrow("stale");
  // Both a half turn and reflection across y = −3 give the wrong y-coordinate.
  const hint = await t.save(retry, String(2 * -3 - 4));
  expect(hint).toMatchObject({ stage: "retry", correct: false });
  const back = await t.save(hint, String(-3 + (-4 - 1)));
  expect(back).toMatchObject({
    stage: "return",
    correct: true,
    feedback: expect.stringContaining("(−6, −8)"),
  });
  expect((await t.read())?.practice).toEqual(back);
  expect(await t.save(back, "5")).toMatchObject({ stage: "solved" });
});

it.each(["-8", "-10"])("keeps the earlier Lesson 13.3 rotation answer %s", async (answer) => {
  const t = await setup("module-13-lesson-3");
  const retry = await t.save(await t.save(t.start, "3"), "7");
  await t.save(retry, answer);
  const [row] = t.tables.activity_submissions;
  const data = practiceSubmissionEnvelopeSchema.parse(row.submissionData);
  data.artifact!.retry2 = oldRotation;
  row.submissionData = data;
  const saved = (await t.read())!.practice!;
  if (answer === "-8") {
    expect(saved.stage).toBe("return");
    expect(saved.feedback).toContain("(−4, −8)");
    expect(saved.feedback).not.toContain("(−6, −8)");
  } else {
    expect(saved).toMatchObject({
      stage: "retry",
      correctionAnswer: answer,
      prompt: t.item.review.retry.prompt,
      feedback: expect.stringMatching(/point has changed/),
    });
    expect(saved.feedback).not.toContain("−8");
    await t.save(saved, "-8");
  }
  const expected = [
    {},
    {},
    { earlierPrompt: oldRotation, answer, correct: answer === "-8" },
    ...(answer === "-8" ? [] : [{ answer: "-8", correct: true, usedHint: true }]),
  ];
  expect((await t.list())?.submissions).toMatchObject([{ parts: expected }]);
  data.artifact!.retry2 = oldRotation + "Changed.";
  row.submissionData = data;
  expect((await t.list())?.submissions).toHaveLength(0);
});

it("clears the step answer when the student goes directly back to the checkpoint", async () => {
  const t = await setup();
  const miss = await t.save(t.start, "45");
  const hinted = await t.save(miss, "24");
  expect((await t.read())?.practice).toMatchObject({ correctionAnswer: "24" });
  const solved = await t.save(hinted, "47", {
    stage: "checkpoint",
    prompt: t.item.checkpoint.prompt,
  });
  expect(solved).not.toHaveProperty("correctionAnswer");
  expect((await t.read())?.practice).toEqual(solved);
});

it("restores the last verdict for two different paths to the same retry position", async () => {
  for (const missedStep of [false, true]) {
    const t = await setup();
    const miss = await t.save(t.start, "9999999");
    const step = missedStep ? await t.save(miss, "9999999") : miss;
    const retry = await t.save(step, String(t.item.review.step.answer));
    const latest = missedStep ? retry : await t.save(retry, "9999999");
    expect(latest).toMatchObject({ stage: "retry", position: 3, correct: missedStep });
    expect((await t.read())?.practice).toEqual(latest);
    expect(await t.save(t.start, "9999999")).toEqual(latest);
    expect(t.tables.activity_submissions).toHaveLength(1);
  }
});

it("keeps personal practice separate, allows a direct retry and resists stale updates", async () => {
  const t = await setup();
  const personal = { assignment: undefined };
  const solved = await t.save(t.start, "94/2", personal);
  expect((await t.read(personal))?.practice).toEqual(solved);
  expect(solved).not.toHaveProperty("className");
  expect((await t.read())?.practice).toMatchObject(t.start);
  expect((await t.list())?.submissions).toEqual([]);
  const miss = await t.save(t.start, "2");
  const again = await t.save(miss, "47", { stage: "checkpoint", prompt: t.item.checkpoint.prompt });
  expect(again.stage).toBe("solved");
  await expect(t.save(miss, "2")).rejects.toThrow("stale");
  await expect(t.save(t.start, "1")).rejects.toThrow("stale");
  const later = await t.save(again, "1");
  expect(later).toMatchObject({ attemptNumber: 3, stage: "step" });
  const retry = await t.save(later, String(t.item.review.step.answer));
  expect(retry).toMatchObject({ stage: "retry", position: 2 });
  expect(await t.save(retry, String(t.item.review.retry.answer))).toMatchObject({
    stage: "return",
    feedback: t.item.review.retry.explanation,
    correct: true,
  });
  expect((await t.list())?.submissions).toHaveLength(3);
  expect((await t.read(personal))?.practice).toEqual(solved);
});
it("checks the actual prompt, stage and learner before every write", async () => {
  const t = await setup();
  for (const bad of ["", "2/0", "a", "5".repeat(129)])
    await expect(t.save(t.start, bad)).rejects.toThrow("invalid");
  for (const bad of [
    { stage: "step", prompt: t.item.review.step.prompt },
    { stage: "retry", prompt: t.item.review.retry.prompt },
    { position: 2 },
    { attemptNumber: -1 },
    { position: -1 },
    { position: 0.1 },
    { prompt: "other" },
    { userId: t.teacherId },
    { assignment: "bogus" },
  ])
    await expect(t.save(t.start, "47", bad)).rejects.toThrow();
  expect(t.tables.activity_submissions ?? []).toHaveLength(0);
  const miss = await t.save(t.start, "3");
  await expect(
    t.save(miss, "7", { stage: "retry", prompt: t.item.review.retry.prompt }),
  ).rejects.toThrow();
  const hint = await t.save(miss, "8888888");
  await expect(t.save(miss, "4")).rejects.toThrow("stale");
  const retry = await t.save(hint, "8888888");
  expect(retry.feedback).toEqual("Worked step. " + t.item.review.step.explanation);
  const other = await t.account("Other");
  expect(await t.read({ userId: other })).toBeNull();
  await expect(t.save(retry, "3", { userId: other })).rejects.toThrow();
  expect(await t.list({ teacherId: other })).toBeNull();
  expect(await t.list({ teacherId: await t.account("Other teacher", "teacher") })).toBeNull();
  expect(await t.list({ assignment: "bad" })).toBeNull();
});
it.each([
  "archived",
  "withdrawn",
  "inactive",
  "teacher",
  "organization",
  "another lesson",
  "version",
  "title",
])("revokes reads and writes on %s changes", async (change) => {
  const t = await setup();
  const miss = await t.save(t.start, "5");
  if (change === "archived") await t.db.patch(t.classId, { archived: true });
  if (change === "withdrawn") await t.db.patch(t.enrollment, { status: "withdrawn" });
  if (change === "inactive") t.tables.auth_credentials[1].isActive = false;
  if (change === "teacher") t.tables.auth_credentials[0].isActive = false;
  if (change === "organization")
    for (const row of [t.tables.auth_credentials[1], t.tables.profiles[1]])
      row.organizationId = "different";
  if (change === "another lesson") await t.db.patch(t.assignment, { lessonId: "different" });
  if (change === "version") await t.db.patch(t.lessonVersionId, { status: "archived" });
  if (change === "title") await t.db.patch(t.lessonVersionId, { title: "Changed" });
  expect(await t.read()).toBeNull();
  expect((await t.list())?.submissions ?? []).toEqual([]);
  expect(await t.review(t.tables.activity_submissions[0]._id)).toBe(false);
  await expect(t.save(miss, "7")).rejects.toThrow();
});
it("does not use conflicting records or answers from before enrollment", async () => {
  const t = await setup();
  await t.save(t.start, "5");
  const row = t.tables.activity_submissions[0];
  const data = row.submissionData as { parts: { isCorrect: boolean }[] };
  data.parts[0].isCorrect = true;
  expect((await t.list())?.submissions).toEqual([]);
  expect(await t.review(row._id)).toBe(false);
  expect((await t.read())?.practice?.stage).not.toBe("step");
  data.parts[0].isCorrect = false;
  await t.db.patch(t.enrollment, { enrolledAt: Number(row.submittedAt) + 10000 });
  expect((await t.list())?.submissions).toEqual([]);
  expect(await t.review(row._id)).toBe(false);
  expect((await t.read())?.practice?.stage).not.toBe("step");
});
it("pages class answers in reverse order and excludes another class and another student's private work", async () => {
  const t = await setup();
  const classId = await t.db.insert("classes", {
    teacherId: t.teacherId,
    archived: false,
    name: "Other",
  });
  const assignment = await t.db.insert("class_lessons", {
    lessonId: t.lessonId,
    classId,
    assignedAt: 0,
  });
  await t.db.insert("class_enrollments", {
    classId,
    studentId: t.userId,
    status: "active",
    enrolledAt: 0,
  });
  await t.save(t.start, "1", { assignment });
  const other = await t.account("Other");
  await t.save(t.start, "5", { userId: other, assignment: undefined });
  let state = t.start;
  for (let i = 0; i < 21; i++) state = await t.save(state, "47");
  const page = await t.list();
  expect(page?.submissions).toHaveLength(20);
  expect(page?.submissions[0]).toMatchObject({ attemptNumber: 21 });
  expect(page?.nextCursor).toBeTruthy();
  expect((await t.list({ cursor: page!.nextCursor }))?.submissions).toMatchObject([
    { attemptNumber: 1 },
  ]);
  expect((await t.list({ assignment }))?.submissions).toMatchObject([{ attemptNumber: 1 }]);
});

it("checks the step suggested by each of 93 numerical errors without assigning credit", async () => {
  for (const slug of Object.keys(items) as (keyof typeof items)[]) {
    const t = await setup(slug);
    const { checkpoint, review } = t.item;
    const { specific } = review;
    expect(specific, slug).toBeDefined();
    const miss = await t.save(t.start, String(specific.wrong));
    expect(miss, slug).toMatchObject({
      stage: "step",
      feedback: specific.title,
      correct: false,
      prompt: specific.prompt,
      source: "source" in specific ? specific.source : "This lesson",
    });
    expect(JSON.stringify(miss)).not.toContain(specific.teacher);
    expect(JSON.stringify(miss)).not.toContain(specific.explanation);
    expect((await t.read())?.practice).toEqual(miss);
    await expect(
      t.save(miss, String(review.step.answer), { prompt: review.step.prompt }),
    ).rejects.toThrow("stale");
    const hint = await t.save(miss, "9999999");
    expect(hint).toMatchObject({ stage: "step", prompt: specific.prompt, feedback: specific.hint });
    expect((await t.read())?.practice).toEqual(hint);
    const retry = await t.save(hint, String(specific.answer));
    expect(retry, slug).toMatchObject({
      stage: "retry",
      prompt: review.retry.prompt,
      feedback: specific.explanation,
    });
    const back = await t.save(retry, String(review.retry.answer));
    expect(back).toMatchObject({
      stage: "return",
      prompt: checkpoint.prompt,
      original: String(specific.wrong),
    });
    const done = await t.save(back, String(checkpoint.answer));
    expect(done).toMatchObject({ stage: "solved", attemptNumber: 2 });
    const rows = (await t.list())?.submissions;
    expect(rows).toMatchObject([
      { parts: [{ stage: "checkpoint", correct: true }] },
      {
        parts: [
          { stage: "checkpoint", correct: false, specific: true },
          { stage: "step", correct: false, usedHint: false },
          { stage: "step", correct: true, usedHint: true },
          { stage: "retry", correct: true, usedHint: false },
        ],
      },
    ]);
    for (const row of t.tables.activity_submissions) expect(row.score).toBeUndefined();
  }
});

it("replays an equivalent fraction and preserves the original general question on older work", async () => {
  const t = await setup();
  const { specific, step } = t.item.review;
  const miss = await t.save(t.start, "90/2");
  expect(miss.prompt).toBe(specific.prompt);
  expect(await t.save(t.start, "90/2")).toEqual(miss);
  const hint = await t.save(miss, "999999");
  const worked = await t.save(hint, "999998");
  expect(worked.feedback).toBe("Worked step. " + specific.explanation);
  expect(worked.correct).toBe(false);
  expect((await t.read())?.practice).toEqual(worked);
  const other = await setup();
  const old = await other.save(other.start, "9999999");
  const oldHint = await other.save(old, "999999");
  const data = practiceSubmissionEnvelopeSchema.parse(
    other.tables.activity_submissions[0].submissionData,
  );
  data.answers.checkpoint0 = "45";
  data.parts[0].rawAnswer = "45";
  other.tables.activity_submissions[0].submissionData = data;
  const saved = (await other.read())?.practice;
  expect(saved).toMatchObject({ original: "45", prompt: step.prompt, feedback: step.hint });
  expect((await other.list())?.submissions[0]).not.toHaveProperty("parts.0.specific");
  const retry = await other.save(oldHint, String(step.answer));
  expect(retry.feedback).toBe(step.explanation);
  data.artifact!.step1 = "Unrecognized step";
  other.tables.activity_submissions[0].submissionData = data;
  expect((await other.list())?.submissions).toEqual([]);
});

it("identifies classmates with the same name only in their teacher's answer list", async () => {
  const t = await setup();
  const other = await t.account("Other");
  for (const userId of [t.userId, other]) await t.db.patch(userId, { displayName: "Lee" });
  await t.db.insert("class_enrollments", {
    classId: t.classId,
    studentId: other,
    status: "active",
    enrolledAt: 1,
  });
  await t.save(t.start, "47");
  await t.save(t.start, "7", { userId: other });
  expect((await t.list())?.submissions).toMatchObject([
    { student: "Lee", username: "Other", parts: [{ answer: "7" }] },
    { student: "Lee", username: "Student", parts: [{ answer: "47" }] },
  ]);
  expect(await t.list({ teacherId: other })).toBeNull();
});

it("dates each follow-up on the server and keeps the first time on a replay", async () => {
  const t = await setup();
  const clock = vi.spyOn(Date, "now");
  const first = Date.parse("2026-12-01T23:59:59.000Z");
  const at = (ms: number) => new Date(first + ms).toISOString();
  try {
    clock.mockReturnValue(first);
    const miss = await t.save(t.start, "999999");
    clock.mockReturnValue(first + 500);
    const hint = await t.save(miss, "999999");
    clock.mockReturnValue(first + 1000);
    expect(await t.save(miss, "999999")).toEqual(hint);
    const retry = await t.save(hint, String(t.item.review.step.answer));
    const back = await t.save(retry, String(t.item.review.retry.answer));
    expect(back).not.toHaveProperty("answeredAt");
    const row = t.tables.activity_submissions[0];
    expect(row.submittedAt).toBe(first);
    expect(row.score).toBeUndefined();
    expect((await t.list())?.submissions).toMatchObject([
      {
        submittedAt: first,
        parts: [
          { stage: "checkpoint" },
          { stage: "step", answeredAt: at(500), correct: false },
          { stage: "step", answeredAt: at(1000), correct: true, usedHint: true },
          { stage: "retry", answeredAt: at(1000), correct: true },
        ],
      },
    ]);
    const data = practiceSubmissionEnvelopeSchema.parse(row.submissionData);
    row.submissionData = data;
    for (const invalid of [
      undefined,
      "bad",
      at(-1),
      at(499),
      at(1001),
      at(1000).replace(".000Z", "Z"),
    ]) {
      data.parts[2].answeredAt = invalid;
      const teacher = (await t.list())?.submissions[0];
      expect(teacher).toMatchObject({
        parts: [{}, {}, { stage: "step", correct: true, usedHint: true }, { stage: "retry" }],
      });
      expect(teacher).not.toHaveProperty("parts.2.answeredAt");
      expect((await t.read())?.practice).toEqual(back);
    }
  } finally {
    clock.mockRestore();
  }
});

async function priorities(t: Awaited<ReturnType<typeof setup>>, classId?: string) {
  return (
    await invoke<
      unknown,
      { selected: { checkIns: unknown[]; limited: boolean; paperLimited: boolean } | null }
    >(getTeacherDashboardData, t.ctx, { teacherId: t.teacherId, classId })
  ).selected;
}
const week = 7 * 24 * 60 * 60 * 1000;
it("keeps the latest paper observation by attempt through a numerical correction and a withdrawal", async () => {
  const t = await setup("module-13-lesson-1");
  const clock = vi.spyOn(Date, "now").mockReturnValue(100);
  try {
    const missed = await t.save(t.start, "11");
    const first = t.tables.activity_submissions[0]._id;
    const paper = { assignment: t.assignment, attemptNumber: 1, outcome: "retry" };
    const followUp = { studentId: t.userId, inactive: false, paper };
    expect(await t.review(first, { outcome: "retry" })).toBe(true);
    expect((await priorities(t))?.checkIns).toEqual([{ ...followUp, unfinished: t.assignment }]);
    clock.mockReturnValue(200);
    const solved = await t.save(missed, "-11", { stage: "checkpoint", prompt: t.start.prompt });
    expect(solved.stage).toBe("solved");
    expect((await priorities(t))?.checkIns).toEqual([followUp]);
    const second = t.tables.activity_submissions[1]._id;
    expect(await t.review(second)).toBe(true);
    clock.mockReturnValue(300);
    expect(await t.review(first, { outcome: "assisted", expectedAt: 100 })).toBe(true);
    expect((await priorities(t))?.checkIns).toEqual([]);
    expect(await t.review(second, { outcome: "withdrawn", expectedAt: 200 })).toBe(true);
    expect((await priorities(t))?.checkIns).toEqual([
      { ...followUp, paper: { ...paper, outcome: "assisted" } },
    ]);
    expect((await t.read())?.practice).toMatchObject({ stage: "solved", attemptNumber: 2 });
    expect(t.tables.learning_evidence).toBeUndefined();
    clock.mockReturnValue(400);
    expect(await t.review(first, { outcome: "withdrawn", expectedAt: 300 })).toBe(true);
    expect(await priorities(t)).toMatchObject({ checkIns: [], paperLimited: false });
  } finally {
    clock.mockRestore();
  }
});

it.each(["step", "retry", "both"] as const)(
  "keeps a check-in for a shown solution (%s) after correction until an independent paper check",
  async (stage) => {
    const t = await setup("module-2-lesson-2");
    const clock = vi.spyOn(Date, "now").mockReturnValue(100);
    try {
      let state = await t.save(t.start, "7");
      const first = t.tables.activity_submissions[0];
      expect(await t.review(first._id)).toBe(true);
      clock.mockReturnValue(200);
      state = await t.save(state, "8");
      state = await t.save(state, stage === "retry" ? "-8" : "8");
      state = await t.save(state, "-13.5");
      state = await t.save(state, stage === "step" ? "13.5" : "-13.5");
      expect(state.stage).toBe("return");
      const solved = await t.save(state, "-7");
      expect(solved.stage).toBe("solved");
      const corrected = t.tables.activity_submissions[1];
      const worked = { assignment: t.assignment, attemptNumber: 1, stage };
      const reminder = { studentId: t.userId, inactive: false, worked };
      expect((await priorities(t))?.checkIns).toEqual([reminder]);
      clock.mockReturnValue(300);
      expect(await t.review(corrected._id, { outcome: "assisted" })).toBe(true);
      expect((await priorities(t))?.checkIns).toMatchObject([
        { worked, paper: { outcome: "assisted" } },
      ]);
      clock.mockReturnValue(400);
      expect(await t.review(corrected._id, { expectedAt: 300 })).toBe(true);
      expect((await priorities(t))?.checkIns).toEqual([]);
      clock.mockReturnValue(500);
      expect(await t.review(corrected._id, { expectedAt: 400, outcome: "withdrawn" })).toBe(true);
      expect((await priorities(t))?.checkIns).toEqual([reminder]);
      expect((await t.read())?.practice).toEqual(solved);
      expect((await t.list())?.submissions).toHaveLength(2);
      expect(t.tables.learning_evidence).toBeUndefined();
    } finally {
      clock.mockRestore();
    }
  },
);

it("distinguishes a hint from a solution and rejects an unverified earlier answer", async () => {
  const t = await setup("module-2-lesson-2");
  const miss = await t.save(t.start, "7");
  const hint = await t.save(miss, "8");
  const retry = await t.save(hint, "-8");
  const back = await t.save(retry, "13.5");
  await t.save(back, "-7");
  expect((await priorities(t))?.checkIns).toEqual([]);
  const first = t.tables.activity_submissions[0];
  const data = first.submissionData as { parts: { revealStepsSeen: number }[] };
  data.parts[2].revealStepsSeen = 1;
  expect((await priorities(t))?.checkIns).toEqual([]);
});

it("checks a solution against the paper review time on the same attempt", async () => {
  const t = await setup("module-2-lesson-2");
  const clock = vi.spyOn(Date, "now").mockReturnValue(100);
  try {
    const miss = await t.save(t.start, "7");
    const retry = await t.save(await t.save(miss, "8"), "8");
    const first = t.tables.activity_submissions[0];
    clock.mockReturnValue(200);
    expect(await t.review(first._id)).toBe(true);
    clock.mockReturnValue(300);
    const back = await t.save(await t.save(retry, "-13.5"), "-13.5");
    await t.save(back, "-7");
    expect((await priorities(t))?.checkIns).toMatchObject([
      { worked: { stage: "retry", attemptNumber: 1 } },
    ]);
    clock.mockReturnValue(400);
    expect(await t.review(first._id, { expectedAt: 200, outcome: "withdrawn" })).toBe(true);
    clock.mockReturnValue(500);
    expect(await t.review(first._id, { expectedAt: 400 })).toBe(true);
    expect((await priorities(t))?.checkIns).toEqual([]);
  } finally {
    clock.mockRestore();
  }
});

it("does not report paper from an invalid, future or out-of-enrollment attempt", async () => {
  const t = await setup();
  const clock = vi.spyOn(Date, "now").mockReturnValue(100);
  try {
    const solved = await t.save(t.start, String(t.item.checkpoint.answer));
    const first = t.tables.activity_submissions[0];
    clock.mockReturnValue(200);
    await t.save(solved, String(t.item.checkpoint.answer));
    for (const reviewedAt of [99, NaN, 201]) {
      await t.db.patch(first._id, { paper: { outcome: "retry", reviewedAt } });
      expect(await priorities(t)).toMatchObject({ checkIns: [], paperLimited: true });
    }
    await t.db.patch(first._id, { paper: { outcome: "retry", reviewedAt: 150 }, score: 1 });
    expect(await priorities(t)).toMatchObject({ checkIns: [], paperLimited: true });
    await t.db.patch(first._id, { score: undefined });
    await t.db.patch(t.enrollment, { enrolledAt: 175 });
    expect((await priorities(t))?.checkIns).toEqual([]);
  } finally {
    clock.mockRestore();
  }
});

it("reports incomplete paper history when a review falls outside the bounded answer window", async () => {
  const t = await setup("module-13-lesson-1");
  let solved = await t.save(t.start, "-11");
  expect(await t.review(t.tables.activity_submissions[0]._id, { outcome: "retry" })).toBe(true);
  for (let n = 0; n < 250; n++) solved = await t.save(solved, "-11");
  expect(await priorities(t)).toMatchObject({ checkIns: [], limited: false, paperLimited: true });
  expect(await t.review(t.tables.activity_submissions.at(-1)!._id)).toBe(true);
  expect(await priorities(t)).toMatchObject({ checkIns: [], limited: false, paperLimited: false });
});

it("shows the first unfinished assignment separately from seven days without class checkpoint work", async () => {
  const t = await setup();
  const now = Date.now();
  const unfinished = { studentId: t.userId, inactive: false, unfinished: t.assignment };
  vi.useFakeTimers();
  try {
    vi.setSystemTime(now);
    await t.db.patch(t.enrollment, { enrolledAt: now });
    expect((await priorities(t))?.checkIns).toEqual([unfinished]);
    vi.setSystemTime(now + week - 1);
    expect((await priorities(t))?.checkIns).toEqual([unfinished]);
    vi.setSystemTime(now + week);
    await t.save(t.start, String(t.item.checkpoint.answer), { assignment: undefined });
    expect((await priorities(t))?.checkIns).toEqual([{ ...unfinished, inactive: true }]);
    const missed = await t.save(t.start, "999999");
    expect((await priorities(t))?.checkIns).toEqual([unfinished]);
    vi.setSystemTime(now + 2 * week);
    const step = await t.save(missed, String(t.item.review.step.answer));
    expect((await priorities(t))?.checkIns).toEqual([unfinished]);
    const back = await t.save(step, String(t.item.review.retry.answer));
    expect((await priorities(t))?.checkIns).toEqual([unfinished]);
    await t.save(back, String(t.item.checkpoint.answer));
    expect((await priorities(t))?.checkIns).toEqual([]);
    vi.setSystemTime(now + 3 * week);
    expect((await priorities(t))?.checkIns).toEqual([{ studentId: t.userId, inactive: true }]);
    await t.db.patch(t.enrollment, { enrolledAt: now + 3 * week });
    expect((await priorities(t))?.checkIns).toEqual([unfinished]);
  } finally {
    vi.useRealTimers();
  }
});
it("does not claim inactivity for undated follow-ups or unknown dates", async () => {
  const t = await setup();
  const now = Date.now();
  vi.useFakeTimers();
  try {
    vi.setSystemTime(now - week);
    const missed = await t.save(t.start, "999999");
    vi.setSystemTime(now);
    await t.save(missed, String(t.item.review.step.answer));
    const data = t.tables.activity_submissions[0].submissionData as {
      parts: { answeredAt?: string }[];
    };
    delete data.parts[1].answeredAt;
    expect((await priorities(t))?.checkIns).toEqual([
      { studentId: t.userId, inactive: false, unfinished: t.assignment },
    ]);
    await t.db.patch(t.enrollment, { enrolledAt: NaN });
    expect((await priorities(t))?.checkIns).toEqual([]);
  } finally {
    vi.useRealTimers();
  }
});
it("checks only current editions, active unique same-school enrollments and the requested owned class", async () => {
  const t = await setup();
  await t.db.patch(t.enrollment, { enrolledAt: Date.now() - 1000 });
  expect(await priorities(t, "foreign")).toBeNull();
  await t.db.patch(t.lessonVersionId, { status: "draft" });
  expect((await priorities(t))?.checkIns).toEqual([]);
  await t.db.patch(t.lessonVersionId, { status: "published" });
  await t.db.patch(t.assignment, { assignedAt: Date.now() + 60000 });
  expect((await priorities(t))?.checkIns).toEqual([]);
  await t.db.patch(t.assignment, { assignedAt: 1 });
  const outsider = await t.account("Elsewhere", "student", "other-school");
  for (const studentId of [outsider, t.userId])
    await t.db.insert("class_enrollments", {
      classId: t.classId,
      studentId,
      status: "active",
      enrolledAt: 1,
    });
  expect((await priorities(t))?.checkIns).toEqual([]);
});

it("keeps other students' check-ins when a date is unavailable", async () => {
  const t = await setup();
  const studentId = await t.account("Inactive");
  await t.db.insert("class_enrollments", {
    classId: t.classId,
    status: "active",
    studentId,
    enrolledAt: 1,
  });
  await t.save(t.start, "999999");
  await t.db.patch(t.tables.activity_submissions[0]._id, { submittedAt: NaN });
  expect(await priorities(t)).toMatchObject({
    limited: true,
    checkIns: [{ studentId, inactive: true, unfinished: t.assignment }],
  });
});

it("checks an older answer by student when a classmate fills the recent history", async () => {
  const t = await setup();
  const studentId = await t.account("Frequent");
  await t.db.insert("class_enrollments", {
    classId: t.classId,
    status: "active",
    studentId,
    enrolledAt: 1,
  });
  await t.save(t.start, String(t.item.checkpoint.answer));
  const row = t.tables.activity_submissions[0];
  for (let i = 0; i < 252; i++)
    await t.db.insert("activity_submissions", { ...row, userId: studentId });
  expect(await priorities(t)).toMatchObject({ limited: false, checkIns: [] });
  await t.db.patch(t.enrollment, { enrolledAt: Number(row.submittedAt) + 1 });
  const clock = vi.spyOn(Date, "now").mockReturnValue(Number(row.submittedAt) + 2);
  try {
    expect(await priorities(t)).toMatchObject({
      limited: false,
      checkIns: [{ studentId: t.userId, inactive: false, unfinished: t.assignment }],
    });
  } finally {
    clock.mockRestore();
  }
});

it("finds the earliest students' latest attempts across 93 assignments with two tries each", async () => {
  const t = await setup();
  const add = addLesson(t);
  const enroll = async (username: string) => {
    const studentId = await t.account(username);
    await t.db.insert("class_enrollments", {
      classId: t.classId,
      status: "active",
      enrolledAt: 1,
      studentId,
    });
    return studentId;
  };
  const first = await enroll("First");
  const now = Date.now();
  const clock = vi.spyOn(Date, "now").mockReturnValue(now - week);
  try {
    const miss = await t.save(t.start, "999999", { userId: first });
    await t.save(miss, "999998", {
      userId: first,
      stage: "checkpoint",
      prompt: t.start.prompt,
    });
    for (const slug of Object.keys(items) as (keyof typeof items)[]) {
      const assignment =
        slug === "module-1-lesson-1" ? t.assignment : (await add(slug, t.classId)).id;
      const { prompt, answer } = items[slug].checkpoint;
      const task = { slug, assignment, prompt, stage: "checkpoint" };
      const wrong = await t.save(t.start, "999999", task);
      const solved = await t.save(wrong, String(answer), task);
      expect(solved.stage, slug).toBe("solved");
    }
    const rows = t.tables.activity_submissions.filter((row) => row.userId === t.userId);
    for (const row of rows) {
      if (row.activityId !== t.tables.activity_submissions[0].activityId)
        await t.db.insert("activity_submissions", { ...row, userId: first });
    }
    for (let i = 0; i < 38; i++) {
      const userId = await enroll("Student" + i);
      for (const row of rows) await t.db.insert("activity_submissions", { ...row, userId });
    }
    clock.mockReturnValue(now);
    expect(t.tables.activity_submissions).toHaveLength(93 * 40 * 2);
    const result = await priorities(t);
    expect(result?.limited).toBe(false);
    expect(result?.paperLimited).toBe(true);
    expect(result?.checkIns).toHaveLength(40);
    expect(result?.checkIns).toContainEqual({
      studentId: first,
      inactive: true,
      unfinished: t.assignment,
    });
    expect(result?.checkIns).toContainEqual({ studentId: t.userId, inactive: true });
    for (let i = 0; i < 30; i++) await enroll("New" + i);
    const reads = vi.spyOn(t.db, "query");
    expect((await t.read({ asOf: now }))?.next).toBeUndefined();
    for (const name of ["activities", "activity_submissions"]) {
      expect(reads.mock.calls.filter(([table]) => table === name)).toHaveLength(93);
    }
    reads.mockClear();
    const limited = await priorities(t);
    expect(
      reads.mock.calls.filter(([table]) => table === "activity_submissions").length,
    ).toBeLessThanOrEqual(93 + 2000);
    expect(limited?.limited).toBe(true);
    expect(limited?.checkIns).not.toContainEqual(expect.objectContaining({ studentId: t.userId }));
  } finally {
    clock.mockRestore();
  }
});

it("saves strict integer checks and only assigns a matching endpoint error", async () => {
  const t = await setup("module-6-lesson-1");
  const miss = await t.save(t.start, "7.0000000001");
  expect(miss).toMatchObject({ correct: false, prompt: t.item.review.step.prompt });
  expect((await t.read())?.practice).toEqual(miss);
  const step = await t.save(miss, String(t.item.review.step.answer));
  const retry = await t.save(step, String(t.item.review.retry.answer));
  const done = await t.save(retry, "−0.7 / -.1");
  expect(done).toMatchObject({ stage: "solved", correct: true });
  expect((await t.read())?.practice).toEqual(done);
  const fresh = await t.save(done, "6.0000000001");
  expect(fresh.prompt).toBe(t.item.review.step.prompt);
  expect((await t.read())?.practice).toEqual(fresh);
});

it("retains previously accepted numbers and a specific step already answered under the old precision", async () => {
  const t = await setup("module-6-lesson-1");
  const done = await t.save(t.start, "7");
  const miss = await t.save(done, "6");
  const next = await t.save(miss, String(t.item.review.specific.answer));
  for (const [i, row] of t.tables.activity_submissions.entries()) {
    const data = practiceSubmissionEnvelopeSchema.parse(row.submissionData);
    data.parts[0].rawAnswer = data.answers.checkpoint0 = i === 0 ? "7.0000000001" : "6.0000000001";
    row.submissionData = data;
  }
  expect((await t.list())?.submissions).toHaveLength(2);
  expect((await t.read())?.practice).toMatchObject({ stage: next.stage, original: "6.0000000001" });
  const retry = await t.save(next, String(t.item.review.retry.answer));
  expect(retry.stage).toBe("return");
});

it("keeps both earlier histogram questions and their grades after the data change", async () => {
  const t = await setup("module-9-lesson-2");
  const step = await t.save(t.start, "4");
  const retry = await t.save(step, "2");
  await t.save(retry, "4");
  const row = t.tables.activity_submissions[0];
  const old = practiceSubmissionEnvelopeSchema.parse(row.submissionData);
  old.artifact!.step1 =
    "Six observations are 3, 4, 4, 6, 6 and 8. How many observations satisfy 4 ≤ x < 6?";
  old.artifact!.retry2 =
    "A histogram shows lengths in meters. The data are 0.9, 1.0, 1.2, 1.2, 1.8, 2.0 and 2.4. What is the frequency of the interval 1 ≤ L < 2?";
  row.submissionData = old;
  expect((await t.list())?.submissions).toMatchObject([
    {
      parts: [
        { specific: true, correct: false },
        { correct: true, earlierPrompt: old.artifact!.step1 },
        { correct: true, earlierPrompt: old.artifact!.retry2 },
      ],
    },
  ]);
  expect((await t.read())?.practice).toMatchObject({
    stage: "return",
    feedback: expect.stringContaining("2.0"),
  });
  old.parts[0].rawAnswer = old.answers.checkpoint0 = "4.0000000001";
  expect((await t.read())?.practice).toMatchObject({ stage: "return", original: "4.0000000001" });
  const fresh = await setup("module-9-lesson-2");
  expect((await fresh.save(fresh.start, "4.0000000001")).prompt).toBe(
    fresh.item.review.step.prompt,
  );
  old.artifact!.step1 += "Changed.";
  expect((await t.list())?.submissions).toHaveLength(0);
});

it("resumes a saved histogram hint with the current data and keeps the correction assisted", async () => {
  const t = await setup("module-9-lesson-2");
  const step = await t.save(t.start, "4");
  await t.save(step, "1");
  const row = t.tables.activity_submissions[0];
  const old = practiceSubmissionEnvelopeSchema.parse(row.submissionData);
  old.artifact!.step1 =
    "Six observations are 3, 4, 4, 6, 6 and 8. How many observations satisfy 4 ≤ x < 6?";
  row.submissionData = old;
  const pending = (await t.read())!.practice!;
  expect(pending).toMatchObject({
    prompt: t.item.review.specific.prompt,
    correctionAnswer: "1",
    feedback: expect.stringMatching(/bound.*changed/),
  });
  const next = await t.save(pending, "2");
  expect(next.prompt).toBe(t.item.review.retry.prompt);
  expect((await t.list())?.submissions).toMatchObject([
    { parts: [{}, { earlierPrompt: old.artifact!.step1 }, { correct: true, usedHint: true }] },
  ]);
});
