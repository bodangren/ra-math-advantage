import { expect, it } from "vitest";
import { practiceSubmissionEnvelopeSchema } from "@math-platform/practice-core";
import { seedTransferPractice } from "@/convex/seed";
import {
  getTransferPractice,
  submitTransferPractice,
  getTeacherData,
  getTeacherPractice,
  getLesson,
} from "@/convex/course";
import { transferTask } from "@/convex/transferPractice";
import { PRECALCULUS_LEARNING_EVIDENCE_PILOT_NODE_IDS as nodes } from "@/lib/learning-evidence/precalc-pilot";
import { topic11Db } from "./topic11Db";

function setup() {
  const { ctx, rows } = topic11Db();
  for (let i = 2; i <= 6; i++) {
    rows.lessons!.push({ _id: "lesson" + i, unitNumber: 1, orderIndex: i });
    rows.lesson_versions!.push({
      _id: "version" + i,
      lessonId: "lesson" + i,
      version: 1,
      status: "published",
    });
  }
  const run = (fn: object, args: object = {}) => Reflect.get(fn, "_handler")(ctx, args);
  const seed = () => run(seedTransferPractice);
  const read = (row: number, learnerId = "student") => run(getTransferPractice, { row, learnerId });
  const submit = (row: number, attempt: number, answers: Record<string, string>) =>
    run(submitTransferPractice, { row, learnerId: "student", attempt, answers });
  const history = (cursor: string | null = null, numItems = 10) =>
    run(getTeacherPractice, {
      teacherId: "teacher",
      learnerId: "student",
      paginationOpts: { cursor, numItems },
    });
  return { rows, run, seed, read, submit, history };
}

it("provisions a separate family per exact dashboard skill and grades all forms on the server", async () => {
  const { rows, seed, run, read, submit, history } = setup();
  expect(await read(856)).toBeNull();
  expect(await seed()).toBe(18);
  expect(await seed()).toBe(0);
  const ids = new Set<string>();
  const covered = new Set<string>();
  for (let topic = 1; topic <= 6; topic++) {
    const lesson = await run(getLesson, { learnerId: "student", unit: 1, topic });
    for (const { row, title } of lesson.transferChecks) {
      const prompts = new Set<string>();
      const sets = new Set<string>();
      for (let attempt = 1; attempt <= 12; attempt++) {
        const task = await read(row);
        expect(task).toMatchObject({ title, row, topic: "1." + topic, attempt });
        const q = transferTask(row, attempt);
        expect(q.parts.length).toBeGreaterThanOrEqual(2);
        expect(task.parts).toEqual(
          q.parts.map(({ id, label, choices }) => ({ id, label, ...(choices ? { choices } : {}) })),
        );
        expect(new Set(q.parts.map((p) => p.id)).size).toBe(q.parts.length);
        sets.add(JSON.stringify(q.parts.map((p) => p.answer)));
        prompts.add(JSON.stringify([q.prompt, q.points]));
        const answers = Object.fromEntries(q.parts.map((p) => [p.id, String(p.answer)]));
        const result = await submit(row, attempt, answers);
        expect(result.missed).toEqual([]);
        expect(result.score).toBe(q.parts.length);
        expect(result.maxScore).toBe(q.parts.length);
        const stored = rows.activity_submissions!.at(-1)!;
        expect(stored.stableActivityId).toBe(task.nodeId + ".transfer.v1");
        expect(stored.submissionData.mode).toBe("independent_practice");
        expect(practiceSubmissionEnvelopeSchema.safeParse(stored.submissionData).success).toBe(
          true,
        );
        expect(stored.submissionData.parts.every((p: { isCorrect: boolean }) => p.isCorrect)).toBe(
          true,
        );
        expect(stored.attemptOrdinal).toBe(attempt);
        covered.add(task.nodeId);
        ids.add(stored.stableActivityId);
      }
      expect(sets.size, String(row)).toBe(12);
      expect(prompts.size, String(row)).toBe(12);
      expect((await read(row)).attempt).toBe(13);
      expect(transferTask(row, 13)).toEqual(transferTask(row, 1));
    }
  }
  expect(covered).toEqual(new Set(nodes));
  expect(ids.size).toBe(18);
  expect(rows.activity_submissions).toHaveLength(216);
  const expected = rows.activity_submissions!.map((s) => {
    const activity = rows.activities!.find((a) => a._id === s.activityId)!;
    return {
      title: activity.displayName,
      row: activity.props.row,
      submittedAt: s.submittedAt,
      attempt: s.attemptOrdinal,
      score: s.score,
      maxScore: s.maxScore,
      missed: [],
    };
  });
  const actual = [];
  let cursor: string | null = null;
  for (let i = 0; i < 5; i++) {
    const result = await history(cursor, 50);
    expect(result).toMatchObject({
      name: "student",
      username: "student",
      invalid: 0,
      isDone: i === 4,
    });
    actual.push(...result.page);
    cursor = result.continueCursor;
  }
  expect(actual).toEqual(expected.reverse());
  expect(rows.learning_evidence).toEqual([]);
  expect(rows.srs_cards).toEqual([]);
});

it("preserves the first answer, checks equivalent numbers, and gives feedback for the missed step only", async () => {
  const { seed, rows, run, submit, read } = setup();
  await seed();
  const row = 858;
  const q = transferTask(row, 1);
  const answers = Object.fromEntries(q.parts.map((p) => [p.id, String(p.answer)]));
  const numeric = q.parts.find((p) => typeof p.answer === "number")!;
  answers[numeric.id] = String(Number(numeric.answer) * 2) + "/2";
  const missed = q.parts.find((p) => p.id !== numeric.id)!;
  const partial = {
    ...answers,
    [missed.id]: missed.choices?.find((c) => c !== missed.answer) ?? "99999",
  };
  expect(await submit(row, 2, answers)).toBeNull();
  expect(await submit(row, 1, { ...answers, score: "100" })).toBeNull();
  expect(await submit(row, 1, { ...answers, [numeric.id]: "0/0" })).toBeNull();
  expect(await submit(row, 1, {})).toBeNull();
  expect(rows.activity_submissions).toHaveLength(0);
  const result = await submit(row, 1, partial);
  expect(result.score).toBe(q.parts.length - 1);
  expect(result.missed).toEqual([missed.id]);
  expect(result.feedback).toContain(missed.feedback);
  expect(result.feedback).not.toContain(numeric.feedback);
  expect(await submit(row, 1, partial)).toEqual(result);
  expect(await submit(row, 1, answers)).toBeNull();
  expect((await read(row)).last).toEqual(result);
  const data = await run(getTeacherData, { teacherId: "teacher" });
  expect(data.students[0].submissions[0].transferReview.parts).toContainEqual({
    label: missed.label,
    rawAnswer: partial[missed.id],
    isCorrect: false,
  });
  expect(data.students[0].submissions[0].feedback).toEqual(result.feedback);
  expect(rows.activity_submissions).toHaveLength(1);
});

it("refuses missing, inactive, changed or withheld practice and unpublished lessons", async () => {
  const { seed, read, rows } = setup();
  await seed();
  expect(await read(200)).toBeNull();
  expect(await read(856, "teacher")).toBeNull();
  const activity = rows.activities!.find((a) => a.props.row === 856)!;
  activity.approval = { status: "rejected" };
  expect(await read(856)).toBeNull();
  await seed();
  expect(await read(856)).toBeNull();
  activity.approval = { status: "needs_changes" };
  expect(await read(856)).toBeNull();
  delete activity.approval;
  rows.auth_credentials![1]!.isActive = false;
  expect(await read(856)).toBeNull();
  rows.auth_credentials![1]!.isActive = true;
  rows.lesson_versions![0]!.status = "draft";
  expect(await read(856)).toBeNull();
  rows.lesson_versions![0]!.status = "published";
  activity.props.nodeId = "unrelated";
  expect(await read(856)).toBeNull();
  await expect(seed()).rejects.toThrow();
});

it.each([
  ["0.6/0.1", true],
  ["−.6 / −.1", true],
  ["6.0000000000000001", false],
  ["5.9999999999999999", false],
])("grades %s without rounding", async (text, correct) => {
  const { seed, submit } = setup();
  await seed();
  const q = transferTask(858, 1);
  expect(q.parts[0].answer).toBe(6);
  const answers = Object.fromEntries(q.parts.map((p) => [p.id, String(p.answer)]));
  answers[q.parts[0].id] = text;
  expect((await submit(858, 1, answers)).score).toBe(q.parts.length - Number(!correct));
});

it("uses each stored wrong answer for the same step on save, replay, reload and teacher review", async () => {
  let count = 0;
  for (const row of [
    856, 857, 858, 859, 860, 861, 862, 863, 864, 865, 866, 867, 868, 640, 870, 872, 760, 874,
  ]) {
    const { seed, rows, submit, run, read } = setup();
    await seed();
    const parts = transferTask(row, 1).parts;
    for (const [i, { id }] of parts.entries()) {
      const attempt = i + 1;
      const q = transferTask(row, attempt);
      const answers = Object.fromEntries(
        q.parts.map((p) => [
          p.id,
          p.id === id ? (p.choices?.find((c) => c !== p.answer) ?? "999999") : String(p.answer),
        ]),
      );
      const result = await submit(row, attempt, answers);
      expect(result.missed).toEqual([id]);
      expect(result.score).toBe(parts.length - 1);
      expect(await submit(row, attempt, answers)).toEqual(result);
      expect((await read(row)).last).toEqual(result);
      count++;
    }
    const data = await run(getTeacherData, { teacherId: "teacher" });
    expect(data.students[0].submissions).toHaveLength(parts.length);
    for (const { transferReview } of data.students[0].submissions) {
      expect(transferReview.row).toBe(row);
      expect(transferReview.missed).toEqual([parts[transferReview.attempt - 1].id]);
    }
    expect(rows.learning_evidence).toEqual([]);
    expect(rows.srs_cards).toEqual([]);
  }
  expect(count).toBe(77);
});

it("clears earlier help after success without changing the original multi-part review", async () => {
  const { seed, submit, run, read } = setup();
  await seed();
  const row = 874;
  const q = transferTask(row, 1);
  const answers = Object.fromEntries(q.parts.map((p) => [p.id, String(p.answer)]));
  const first = await submit(row, 1, { ...answers, degree: "100", left: "0" });
  expect(first.missed).toEqual(["degree", "left"]);
  const current = await submit(
    row,
    2,
    Object.fromEntries(transferTask(row, 2).parts.map((p) => [p.id, String(p.answer)])),
  );
  expect(current.missed).toEqual([]);
  expect((await read(row)).last).toEqual(current);
  const data = await run(getTeacherData, { teacherId: "teacher" });
  expect(
    data.students[0].submissions.map(
      (s: { transferReview: { missed: string[] } }) => s.transferReview.missed,
    ),
  ).toEqual([[], ["degree", "left"]]);
});

it("keeps the practice cursor through unrelated attempts and excludes other learners and answer text", async () => {
  const { rows, seed, submit, history } = setup();
  await seed();
  const parts = transferTask(874, 1).parts;
  const answers = Object.fromEntries(parts.map((p) => [p.id, String(p.answer)]));
  const result = await submit(874, 1, { ...answers, degree: "100", left: "0" });
  const all = rows.activity_submissions!;
  const saved = all[0]!;
  all.push({ userId: "student", stableActivityId: "unrelated" });
  all.push({ ...saved, userId: "other" });
  const first = await history(null, 1);
  expect(first).toMatchObject({ page: [], isDone: false, invalid: 0 });
  const last = await history(first.continueCursor, 1);
  expect(last).toMatchObject({ isDone: true, invalid: 0 });
  expect(last.page).toEqual([
    {
      title: rows.activities!.find((a) => a._id === saved.activityId)!.displayName,
      row: 874,
      attempt: 1,
      submittedAt: saved.submittedAt,
      score: result.score,
      maxScore: result.maxScore,
      missed: ["degree", "left"],
    },
  ]);
});

it("applies the same teacher and roster checks on each page of skill practice", async () => {
  const { history, rows, run } = setup();
  await expect(history(null, 51)).rejects.toThrow("Invalid page");
  await expect(history(null, 0)).rejects.toThrow("Invalid page");
  await expect(
    run(getTeacherPractice, {
      teacherId: "student",
      learnerId: "student",
      paginationOpts: { cursor: null, numItems: 10 },
    }),
  ).rejects.toThrow();
  await expect(
    run(getTeacherPractice, {
      teacherId: "teacher",
      learnerId: "student",
      paginationOpts: { cursor: null, numItems: 10, endCursor: "1" },
    }),
  ).rejects.toThrow("Invalid page");
  rows.profiles![1]!.organizationId = "other";
  await expect(history()).rejects.toThrow("Forbidden");
  rows.profiles![1]!.organizationId = "org";
  rows.classes![0]!.archived = true;
  await expect(history()).rejects.toThrow("Forbidden");
  rows.classes![0]!.archived = false;
  rows.auth_credentials![0]!.isActive = false;
  await expect(history()).rejects.toThrow("Forbidden");
  rows.auth_credentials![0]!.isActive = true;
  rows.class_enrollments![0]!.status = "inactive";
  await expect(history("1")).rejects.toThrow("Forbidden");
});

it("rechecks the question and the recorded marks before including an attempt in the report", async () => {
  const { history, seed, submit, rows } = setup();
  await seed();
  const q = transferTask(858, 1);
  const answers = Object.fromEntries(q.parts.map((p) => [p.id, String(p.answer)]));
  answers[q.parts[0].id] = "12 / 2";
  await submit(858, 1, answers);
  const saved = rows.activity_submissions![0]!;
  const { submissionData: data } = saved;
  const badAnswers = { ...answers, [q.parts[0].id]: "6.0000000000000001" };
  const forgedParts = structuredClone(data.parts);
  forgedParts[0].rawAnswer = badAnswers[q.parts[0].id];
  const otherParts = structuredClone(data.parts);
  otherParts[0].isCorrect = false;
  otherParts[0].score = 0;
  const changes = [
    { stableActivityId: undefined },
    { stableActivityId: "unknown.transfer.v1" },
    { activityId: "guided-activity" },
    { attemptOrdinal: 0 },
    { attemptOrdinal: 2 },
    { submittedAt: NaN },
    { submittedAt: 0 },
    { submittedAt: Number.MAX_SAFE_INTEGER },
    { gradedAt: undefined },
    { createdAt: 0 },
    { gradedBy: "teacher" },
    { updatedAt: 0 },
    { alternate: true },
    { score: 0 },
    { maxScore: 0 },
    { submissionData: null },
    { submissionData: { ...data, answers: null } },
    { submissionData: { ...data, activityId: "unrelated" } },
    { submissionData: { ...data, mode: "guided_practice" } },
    { submissionData: { ...data, status: "draft" } },
    { submissionData: { ...data, submittedAt: "invalid" } },
    { submissionData: { ...data, contractVersion: "other" } },
    { submissionData: { ...data, parts: [] } },
    { submissionData: { ...data, answers: badAnswers, parts: forgedParts } },
    { submissionData: { ...data, parts: otherParts }, score: q.parts.length - 1 },
  ];
  for (const change of changes) {
    rows.activity_submissions![0] = { ...saved, ...change };
    expect(await history(), JSON.stringify(change)).toMatchObject({ page: [], invalid: 1 });
  }
  rows.activity_submissions![0] = saved;
  expect((await history()).page).toHaveLength(1);
  const activity = rows.activities!.find((a) => a._id === saved.activityId)!;
  rows.activities!.push({ ...activity, _id: "duplicate" });
  await expect(history()).resolves.toMatchObject({ page: [], invalid: 1 });
  rows.activities!.pop();
  activity.props.row = 874;
  expect(await history()).toMatchObject({ page: [], invalid: 1 });
});
