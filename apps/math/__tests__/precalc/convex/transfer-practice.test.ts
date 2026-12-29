import { recoveryChecks } from "@/lib/precalc/practice/transfer-recovery";
import graphs from "@/curriculum/precalc/skill-checks/graphs.json";
import zeros from "@/curriculum/precalc/skill-checks/zeros.json";
import tails from "@/curriculum/precalc/skill-checks/tails.json";
import { expect, it, vi } from "vitest";
import { practiceSubmissionEnvelopeSchema } from "@math-platform/practice-core";
import { seedTransferPractice } from "@/convex/seed/precalc/index";
import { seedStandards } from "@/convex/seed/precalc/seed_standards";
import { getDashboardData } from "@/convex/precalc/student";
import {
  getTransferPractice,
  shareTransferSteps,
  submitTransferPractice,
  getTeacherData,
  getTeacherPractice,
  getLesson,
} from "@/convex/precalc/course";
import { zerosTransfer } from "@/lib/precalc/practice/zeros-transfer";
import { transferTask } from "@/convex/precalc/transferPractice";
import { PRECALCULUS_LEARNING_EVIDENCE_PILOT_NODE_IDS as nodes } from "@/lib/precalc/learning-evidence/precalc-pilot";
import { topic11Db } from "./topic11Db";

function setup() {
  const { ctx, rows } = topic11Db();
  for (let i = 2; i <= 14; i++) {
    if (i === 8) continue;
    rows.lessons!.push({ _id: "lesson" + i, courseKey: "precalc", unitNumber: 1, orderIndex: i });
    rows.lesson_versions!.push({
      _id: "version" + i,
      lessonId: "lesson" + i,
      version: 1,
      status: "published",
    });
  }
  for (const unit of [2, 3, 4])
    for (let i = 1; i <= (unit === 4 ? 14 : 15); i++) {
      if (unit === 3 && i === 8) continue;
      const lessonId = "unit" + unit + "-" + i;
      rows.lessons!.push({ _id: lessonId, courseKey: "precalc", unitNumber: unit, orderIndex: i });
      rows.lesson_versions!.push({
        _id: "version-" + lessonId,
        lessonId,
        version: 1,
        status: "published",
      });
    }
  for (const unit of [1, 3]) {
    rows.lessons!.push({
      _id: "lesson" + unit + "-8",
      courseKey: "precalc",
      unitNumber: unit,
      orderIndex: 8,
    });
    rows.lesson_versions!.push({
      _id: "version" + unit + "-8",
      lessonId: "lesson" + unit + "-8",
      version: 1,
      status: "published",
    });
  }
  const run = (fn: object, args: object = {}) => Reflect.get(fn, "_handler")(ctx, args);
  const seed = () => run(seedTransferPractice);
  const read = (row: number, learnerId = "student") => run(getTransferPractice, { row, learnerId });
  const submit = (row: number, attempt: number, answers: Record<string, string>) =>
    run(submitTransferPractice, { row, learnerId: "student", attempt, version: 1, answers });
  const history = (cursor: string | null = null, numItems = 10) =>
    run(getTeacherPractice, {
      teacherId: "teacher",
      learnerId: "student",
      paginationOpts: { cursor, numItems },
    });
  return { rows, run, seed, read, submit, history };
}

it("grades only the displayed version and keeps checks saved before version tracking", async () => {
  const { rows, run, seed, read } = setup();
  await seed();
  const row = 856;
  const answers = Object.fromEntries(
    transferTask(row, 1).parts.map((p) => [p.id, String(p.answer)]),
  );
  const send = (version?: number) =>
    run(submitTransferPractice, { learnerId: "student", row, attempt: 1, answers, version });
  expect(await send(0)).toBeNull();
  expect(await send()).toBeNull();
  const task = await read(row);
  expect(task).toMatchObject({ attempt: 1, version: 1 });
  const saved = await send(task.version);
  expect(saved.score).toBe(saved.maxScore);
  const entry = rows.activity_submissions![0];
  expect(entry.submissionData.artifact).toEqual({ generatorVersion: 1, seed: 0 });
  expect(await send(task.version)).toEqual(saved);
  expect(rows.activity_submissions).toHaveLength(1);
  delete entry.submissionData.artifact;
  expect((await read(row)).last).toMatchObject({ attempt: 1, score: saved.score });
  expect(await send()).toEqual(saved);
});

it("keeps exact teacher decisions separate from practice and broader standards", async () => {
  const { rows, run, seed, submit } = setup();

  const existingDecision = (standardId: string, masteryLevel: number) => {
    (rows.student_competency ??= []).push({
      _id: standardId,
      studentId: "student",
      standardId,
      masteryLevel,
      updatedBy: "teacher",
      createdAt: 1,
      lastUpdated: 1,
    });
  };
  await run(seedStandards);
  const standards = structuredClone(rows.competency_standards!);
  const choices = [
    ["HSF-BF.A.1c", "Functions", /\(\+\).*compose/i],
    ["HSF-BF.A.2", "Functions", /arithmetic and geometric.*recursive.*explicit.*convert/i],
    ["HSF-BF.B.4a", "Functions", /f\(x\) = c.*inverse/i],
    ["HSS-ID.B.6a", "Statistics and Probability", /fit.*data.*context/i],
    ["HSS-ID.B.6b", "Statistics and Probability", /plot.*analyze.*residuals/i],
  ] as const;
  const prior = standards.find((s) => s.code === "HSS-ID.B.6");
  existingDecision(prior!._id, 50);
  const original = structuredClone(rows.student_competency);
  await seed();
  const question = transferTask(891, 1);
  const answers = Object.fromEntries(question.parts.map((p) => [p.id, String(p.answer)]));
  expect(await submit(891, 1, answers)).toMatchObject({ score: 5, maxScore: 5 });
  expect(rows.student_competency).toEqual(original);
  for (const [code, category, description] of choices) {
    const standard = standards.find((s) => s.code === code);
    expect(standard, code).toMatchObject({
      category,
      isActive: true,
      description: expect.stringMatching(description),
    });
    existingDecision(standard!._id, 75);
  }
  await run(seedStandards);
  const saved = rows.competency_standards!;
  expect(saved).toEqual(standards);
  const decisions = rows.student_competency!;
  expect(decisions).toHaveLength(1 + choices.length);
  expect(decisions[0]).toEqual(original[0]);
  for (const [code] of choices) {
    const standard = saved.find((s) => s.code === code);
    expect(decisions).toContainEqual(
      expect.objectContaining({
        standardId: standard!._id,
        masteryLevel: 75,
        updatedBy: "teacher",
      }),
    );
  }
  expect(rows.learning_evidence).toEqual([]);
  expect(rows.srs_cards).toEqual([]);
});

it("provisions a separate family per exact dashboard skill and grades all forms on the server", async () => {
  const { rows, seed, run, read, submit, history } = setup();
  expect(await read(856)).toBeNull();
  expect(await seed()).toBe(112);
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
        expect(task.curve).toEqual(q.curve);
        if (row === 873 || row === 854) expect(task.curve?.tails).toBe(row === 873);
        expect(q.parts.length).toBeGreaterThanOrEqual(2);
        expect(task.parts).toEqual(
          q.parts.map(({ id, label, choices }) => ({ id, label, ...(choices ? { choices } : {}) })),
        );
        expect(new Set(q.parts.map((p) => p.id)).size).toBe(q.parts.length);
        sets.add(JSON.stringify(q.parts.map((p) => p.answer)));
        prompts.add(JSON.stringify([q.prompt, q.points, q.curve]));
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
        expect(stored.submissionData.artifact).toEqual({
          generatorVersion: task.version,
          seed: attempt - 1,
        });
        covered.add(task.nodeId);
        ids.add(stored.stableActivityId);
      }
      expect(sets.size, String(row)).toBe(12);
      expect(prompts.size, String(row)).toBe(12);
      expect((await read(row)).attempt).toBe(13);
      expect(transferTask(row, row === 776 ? 25 : 13)).toEqual(transferTask(row, 1));
    }
  }
  expect(covered).toEqual(
    new Set([...nodes, ...Object.keys(graphs), ...Object.keys(zeros), ...Object.keys(tails)]),
  );
  expect(ids.size).toBe(30);
  expect(rows.activity_submissions).toHaveLength(360);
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
  for (let i = 0; i < 8; i++) {
    const result = await history(cursor, 50);
    expect(result).toMatchObject({
      name: "student",
      username: "student",
      invalid: 0,
      isDone: i === 7,
    });
    actual.push(...result.page);
    cursor = result.continueCursor;
  }
  expect(actual).toEqual(expected.reverse());
  expect(rows.learning_evidence).toEqual([]);
  expect(rows.srs_cards).toEqual([]);
});

const laterTopics = [
  [3, 1, [843, 910]],
  [3, 2, [911, 942]],
  [3, 3, [912, 913]],
  [3, 4, [914]],
  [3, 5, [915]],
  [3, 6, [850, 916]],
  [3, 7, [917]],
  [3, 8, [918, 919]],
  [3, 9, [920, 921]],
  [3, 10, [852]],
  [3, 11, [922]],
  [3, 12, [923, 924]],
  [3, 14, [925]],
  [3, 15, [926]],
  [4, 1, [927]],
  [4, 2, [928]],
  [4, 3, [929]],
  [4, 4, [930]],
  [4, 5, [931]],
  [4, 6, [932, 964]],
  [4, 7, [933]],
  [4, 8, [934, 935, 965, 966]],
  [4, 9, [936, 967]],
  [4, 10, [937]],
  [4, 11, [938]],
  [4, 12, [939]],
  [4, 13, [940]],
  [4, 14, [941, 968]],
  [2, 1, [891]],
  [2, 2, [892, 893, 894]],
  [2, 3, [895]],
  [2, 4, [896]],
  [2, 5, [271, 897]],
  [2, 6, [898, 963]],
  [2, 7, [899, 900]],
  [2, 8, [901]],
  [2, 9, [805]],
  [2, 10, [902, 903]],
  [2, 11, [801]],
  [2, 12, [803]],
  [2, 13, [904, 905, 906]],
  [2, 14, [907]],
  [2, 15, [908, 909]],
  [1, 7, [878]],
  [1, 8, [879, 880]],
  [1, 9, [881, 882]],
  [1, 10, [818, 883]],
  [1, 11, [767, 884, 885]],
  [1, 12, [886, 887]],
  [1, 13, [888, 889]],
  [1, 14, [821, 890, 962]],
] as const;

it.each(laterTopics)(
  "opens Topic %i.%i directly and records separate attempts without credit",
  async (unit, topic, expected) => {
    const { rows, run, seed, read, submit, history } = setup();
    await seed();
    const lesson = await run(getLesson, { learnerId: "student", unit, topic });
    expect(lesson.transferChecks.map((s: { row: number }) => s.row)).toEqual(expected);
    for (const row of expected) {
      const prompts = new Set<string>();
      const answers = new Set<string>();
      const ids = transferTask(row, 1).parts.map((p) => p.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (let attempt = 1; attempt <= 12; attempt++) {
        const task = await read(row);
        expect(task).toMatchObject({ row, topic: unit + "." + topic, attempt });
        expect(task.parts).toEqual(
          transferTask(row, attempt).parts.map(({ id, label, choices }) => ({
            id,
            label,
            ...(choices ? { choices } : {}),
          })),
        );
        const question = transferTask(row, attempt);
        expect(question.parts.map((p) => p.id)).toEqual(ids);
        const values = Object.fromEntries(question.parts.map((p) => [p.id, String(p.answer)]));
        expect(task.semiLog).toEqual(question.semiLog);
        if (row === 908) expect(task.semiLog.points).toHaveLength(5);
        if (row === 911 && attempt === 1) {
          expect(
            task.parts.find((part: { id: string }) => part.id === "tangent").choices,
          ).toContain("4/3");
          expect(values.tangent).toBe("4/3");
        }
        expect(task.wave).toEqual(question.wave);
        if (row === 915 || row === 850) expect(task.wave.points).toHaveLength(5);
        prompts.add(JSON.stringify([question.prompt, question.semiLog, question.wave]));
        answers.add(JSON.stringify(values));
        const result = await submit(row, attempt, values);
        expect(result).toMatchObject({ missed: [], score: ids.length, maxScore: ids.length });
        const stored = rows.activity_submissions!.at(-1)!;
        expect(stored.stableActivityId).toBe(task.nodeId + ".transfer.v1");
        expect(practiceSubmissionEnvelopeSchema.safeParse(stored.submissionData).success).toBe(
          true,
        );
      }
      expect(prompts.size, String(row)).toBe(12);
      expect(answers.size, String(row)).toBe(12);
      expect(transferTask(row, 13)).toEqual(transferTask(row, 1));
    }
    const result = await history(null, 50);
    expect(result.invalid).toBe(0);
    expect(result.page).toHaveLength(expected.length * 12);
    expect(rows.learning_evidence).toEqual([]);
    expect(rows.srs_cards).toEqual([]);
  },
);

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
  const data = await run(getTeacherData, {
    teacherId: "teacher",
    view: "review",
    reviewIds: ["student"],
  });
  expect(data.students[0].submissions[0].transferReview.parts).toContainEqual({
    label: missed.label,
    rawAnswer: partial[missed.id],
    isCorrect: false,
  });
  expect(data.students[0].submissions[0].feedback).toEqual(result.feedback);
  expect(rows.activity_submissions).toHaveLength(1);
});

it("keeps the student review on the submitted graph and omits a mismatched part set", async () => {
  const { seed, submit, read, rows } = setup();
  await seed();
  const first = await read(856);
  expect(first.last).toBeNull();
  const result = await submit(856, 1, {
    increasing: "[-8, -4]",
    decreasing: "[-8, -6]",
    constant: "[-8, -6]",
  });
  const next = await read(856);
  expect(next.last).toEqual(result);
  expect(next.last.review.points).toEqual(first.points);
  expect(next.points).not.toEqual(first.points);
  expect(next.last.review.parts.map((part: { isCorrect: boolean }) => part.isCorrect)).toEqual([
    true,
    false,
    false,
  ]);
  expect(JSON.stringify(next.parts)).not.toMatch(/"answer"|"explanation"|"rawAnswer"/);
  const saved = rows.activity_submissions![0];
  saved.submissionData.parts.reverse();
  const mismatched = await read(856);
  expect(mismatched).toMatchObject({ last: null, attempt: 2 });
});

it("withholds an unverified skill check on reload, retry and teacher review without losing the next question", async () => {
  const { seed, submit, read, history, run, rows } = setup();
  await seed();
  const teacher = async () =>
    (await run(getTeacherData, { teacherId: "teacher", view: "review", reviewIds: ["student"] }))
      .students[0].submissions;
  const first = await submit(859, 1, attemptAnswers(859, 1));
  const answers = attemptAnswers(859, 2, "rate1");
  const second = await submit(859, 2, answers);
  expect(second).toMatchObject({ score: 3, missed: ["rate1"] });
  expect(await submit(859, 2, answers)).toEqual(second);

  // The stored marks agree with the total but contradict the student's actual answer.
  const saved = rows.activity_submissions![1];
  Object.assign(saved.submissionData.parts[0], { isCorrect: true, score: 1 });
  saved.score = saved.maxScore;
  expect(await history()).toMatchObject({ invalid: 1, page: [{ attempt: 1 }] });
  expect(await read(859)).toMatchObject({ last: null, attempt: 3 });
  expect(await submit(859, 2, answers)).toBeNull();
  const [invalid, earlier] = await teacher();
  expect(invalid.transferReview).toBeUndefined();
  expect(earlier.transferReview.attempt).toBe(first.attempt);

  const third = await submit(859, 3, attemptAnswers(859, 3));
  expect(third).toMatchObject({ score: 4, missed: [], attempt: 3 });
  expect(third.stepProgress).toBeUndefined();
  expect((await read(859)).last).toEqual(third);
  expect(rows.activity_submissions).toHaveLength(3);
  expect(rows.learning_evidence).toEqual([]);
  expect(rows.srs_cards).toEqual([]);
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
  ["－０．６ ／ －０．１", true],
  ["＋６", true],
  ["５．９９９９９９９９９９９９９９９９", false],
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

it("keeps full-width input on replay and in the teacher review", async () => {
  const { seed, submit, read, run, rows } = setup();
  await seed();
  const row = 879;
  const answers = { zero: "－４／２", lower: "＋２", upper: "５．０" };
  for (const zero of ["２／０", "－２²", "－２，０"]) {
    expect(await submit(row, 1, { ...answers, zero })).toBeNull();
  }
  const result = await submit(row, 1, answers);
  expect(result).toMatchObject({ score: 3, missed: [] });
  expect(await submit(row, 1, answers)).toEqual(result);
  expect(await read(row)).toMatchObject({ last: result });
  expect(rows.activity_submissions).toHaveLength(1);
  const data = await run(getTeacherData, {
    teacherId: "teacher",
    view: "review",
    reviewIds: ["student"],
  });
  expect(data.students[0].submissions[0].transferReview.parts).toMatchObject(
    Object.values(answers).map((rawAnswer) => ({ rawAnswer, isCorrect: true })),
  );
});

it("uses each stored wrong answer for the same step on save, replay, reload and teacher review", async () => {
  let count = 0;
  for (const row of [
    856,
    857,
    858,
    859,
    860,
    861,
    862,
    863,
    864,
    865,
    866,
    867,
    868,
    640,
    870,
    872,
    760,
    874,
    42,
    853,
    854,
    855,
    753,
    776,
    869,
    871,
    873,
    875,
    876,
    877,
    ...laterTopics.flatMap(([, , ids]) => ids),
  ]) {
    const { seed, rows, submit, run, read } = setup();
    await seed();
    const parts = transferTask(row, 1).parts;
    // Exercise each part of both conjugate questions in the order the student sees them.
    const misses =
      row === 776
        ? [
            "real",
            "unmatched",
            "imaginary",
            "partnerReal",
            "multiplicity",
            "partnerImaginary",
            "guaranteed",
          ]
        : parts.map((p) => p.id);
    for (const [i, id] of misses.entries()) {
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
      expect(result.review.prompt).toBe(q.prompt);
      expect(result.review.parts).toEqual(
        q.parts.map((p) => ({
          id: p.id,
          label: p.label,
          rawAnswer: answers[p.id],
          isCorrect: p.id !== id,
          explanation: p.feedback,
        })),
      );
      expect(result.review).not.toHaveProperty("curve");
      expect(result.score).toBe(q.parts.length - 1);
      expect(await submit(row, attempt, answers)).toEqual(result);
      const reloaded = await read(row);
      expect(reloaded.last).toEqual(result);
      expect(reloaded.previousCurve).toEqual(q.curve);
      count++;
    }
    const data = await run(getTeacherData, {
      teacherId: "teacher",
      view: "review",
      reviewIds: ["student"],
    });
    expect(data.students[0].submissions).toHaveLength(misses.length);
    for (const { transferReview } of data.students[0].submissions) {
      expect(transferReview.row).toBe(row);
      const original = transferTask(row, transferReview.attempt);
      expect(transferReview.points).toEqual(original.points);
      expect(transferReview.wave).toEqual(original.wave);
      expect(transferReview.semiLog).toEqual(original.semiLog);
      expect(transferReview.prompt).toBe(original.prompt);
      expect(transferReview.curve).toEqual(transferTask(row, transferReview.attempt).curve);
      expect(transferReview.missed).toEqual([misses[transferReview.attempt - 1]]);
    }
    expect(rows.learning_evidence).toEqual([]);
    expect(rows.srs_cards).toEqual([]);
  }
  expect(count).toBe(552);
});

it("preserves the original conjugate question on old attempts and rejects stale new answers", async () => {
  const { seed, submit, read, history, rows, run } = setup();
  await seed();
  const answers = (attempt: number) =>
    Object.fromEntries(zerosTransfer(776, attempt - 1)!.parts.map((p) => [p.id, String(p.answer)]));
  await submit(776, 1, answers(1));
  const second = await read(776);
  expect(second.parts.map((p: { id: string }) => p.id)).toEqual([
    "unmatched",
    "partnerReal",
    "partnerImaginary",
  ]);
  expect(await submit(776, 2, answers(2))).toBeNull();
  const old = structuredClone(rows.activity_submissions![0]!);
  old._id = "old-second";
  delete old.submissionData.artifact;
  old.attemptOrdinal = old.submissionData.attemptNumber = 2;
  old.submissionData.answers = answers(2);
  for (const part of old.submissionData.parts) part.rawAnswer = answers(2)[part.partId];
  rows.activity_submissions!.push(old);
  const original = zerosTransfer(776, 1)!;
  const last = (await read(776)).last;
  expect(last.review.prompt).toBe(original.prompt);
  expect(
    await run(submitTransferPractice, {
      learnerId: "student",
      row: 776,
      attempt: 2,
      answers: answers(2),
    }),
  ).toEqual(last);
  const teacher = await run(getTeacherData, {
    teacherId: "teacher",
    view: "review",
    reviewIds: ["student"],
  });
  expect(
    teacher.students[0].submissions.find(
      (s: { transferReview: { attempt: number } }) => s.transferReview.attempt === 2,
    ).transferReview.prompt,
  ).toBe(original.prompt);
  expect((await history()).invalid).toBe(0);
  old.submissionData.parts[0].partId = "unmatched";
  expect((await history()).invalid).toBe(1);
});

it("keeps earlier single-basis answers in both reviews but requires both images on new work", async () => {
  const { rows, seed, run, read, submit, history } = setup();
  await seed();
  const answers = { basis: "(−1, 1)", x: "3", y: "1", origin: "(0, 0)", linear: "No" };
  expect(await submit(939, 1, answers)).toBeNull();
  await submitAt(submit, 939, 1);
  const saved = rows.activity_submissions![0]!;
  saved.score = saved.maxScore = 5;
  saved.submissionData.answers = answers;
  saved.submissionData.parts = Object.entries(answers).map(([partId, rawAnswer]) => ({
    ...saved.submissionData.parts[0],
    partId,
    rawAnswer,
  }));
  const last = (await read(939)).last;
  expect(last.review.prompt).toContain("rows (0, −1) and (2, 1)");
  expect(last.review.parts[0]).toMatchObject({
    id: "basis",
    rawAnswer: "(−1, 1)",
    isCorrect: true,
  });
  expect(await submit(939, 1, answers)).toEqual(last);
  expect(await submit(939, 2, answers)).toBeNull();
  const teacher = await run(getTeacherData, {
    teacherId: "teacher",
    view: "review",
    reviewIds: ["student"],
  });
  expect(teacher.students[0].submissions[0].transferReview.prompt).toBe(last.review.prompt);
  expect((await submitAt(submit, 939, 2)).score).toBe(8);
  expect((await history()).invalid).toBe(0);
});

it("keeps the old matrix for check 938 reviews and rejects it for new work", async () => {
  const { rows, seed, run, read, submit, history } = setup();
  await seed();
  const answers = {
    det: "-2",
    area: "2",
    first: "0",
    second: "0.5",
    third: "1",
    last: "-1",
    singular: "Dependent",
  };
  expect(await submit(938, 1, answers)).toBeNull();
  expect(await submitAt(submit, 938, 1)).toMatchObject({ score: 7 });
  const old = rows.activity_submissions![0]!.submissionData;
  old.answers = answers;
  for (const [i, [partId, rawAnswer]] of Object.entries(answers).entries()) {
    Object.assign(old.parts[i], { partId, rawAnswer });
  }
  const last = (await read(938)).last;
  expect(last.review.prompt).toContain("rows (2, 1) and (2, 0)");
  expect(last.review.parts[2]).toMatchObject({ id: "first", rawAnswer: "0", isCorrect: true });
  expect(await submit(938, 1, answers)).toEqual(last);
  expect(await submit(938, 2, answers)).toBeNull();
  const teacher = await run(getTeacherData, {
    teacherId: "teacher",
    view: "review",
    reviewIds: ["student"],
  });
  expect(teacher.students[0].submissions[0].transferReview.prompt).toBe(last.review.prompt);
  expect((await submitAt(submit, 938, 2)).score).toBe(7);
  expect((await history()).invalid).toBe(0);
});

it("saves 24 distinct conjugate checks without automatic credit", async () => {
  const { seed, read, submit, history, rows } = setup();
  await seed();
  const prompts = new Set<string>();
  for (let attempt = 1; attempt <= 24; attempt++) {
    const task = await read(776);
    prompts.add(task.prompt);
    const q = transferTask(776, attempt);
    const answers = Object.fromEntries(q.parts.map((p) => [p.id, String(p.answer)]));
    const result = await submit(776, attempt, answers);
    expect(result.score).toBe(q.parts.length);
    expect((await read(776)).last).toEqual(result);
  }
  expect(prompts.size).toBe(24);
  expect((await history(null, 50)).invalid).toBe(0);
  expect(rows.srs_cards).toEqual([]);
  expect(rows.learning_evidence).toEqual([]);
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
  const data = await run(getTeacherData, {
    teacherId: "teacher",
    view: "review",
    reviewIds: ["student"],
  });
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

it("keeps verified history but blocks only the skill with an invalid latest attempt on every page", async () => {
  const { seed, submit, rows, history } = setup();
  await seed();
  await submit(874, 1, attemptAnswers(874, 1, "degree"));
  await submit(859, 1, attemptAnswers(859, 1));
  await submit(874, 2, attemptAnswers(874, 2, "degree"));
  await submit(874, 3, attemptAnswers(874, 3));
  const latest = rows.activity_submissions!.at(-1)!;
  latest.score = 0;

  const blocked = [
    { row: 874, attempt: 2, missed: ["degree"], exportBlocked: true },
    { row: 859, attempt: 1 },
    { row: 874, attempt: 1, missed: ["degree"], exportBlocked: true },
  ];
  const together = await history();
  expect(together).toMatchObject({ invalid: 1, page: blocked });
  expect(together.page[1]).not.toHaveProperty("exportBlocked");
  const first = await history(null, 1);
  expect(first).toMatchObject({ invalid: 1, page: [], isDone: false });
  const older = await history(first.continueCursor);
  expect(older).toMatchObject({ invalid: 0, page: blocked });
  expect(older.page[1]).not.toHaveProperty("exportBlocked");

  await submit(874, 4, attemptAnswers(874, 4));
  const restored = await history();
  expect(restored).toMatchObject({
    invalid: 1,
    page: [
      { row: 874, attempt: 4 },
      { row: 874, attempt: 2 },
      { row: 859 },
      { row: 874, attempt: 1 },
    ],
  });
  const prior = await history((await history(null, 1)).continueCursor);
  expect(prior.invalid).toBe(1);
  expect(prior.page).toEqual(restored.page.slice(1));
  for (const item of restored.page) expect(item).not.toHaveProperty("exportBlocked");
});

it.each(["transfer labels", "attempt number"])(
  "checks earlier pages after a newer attempt loses its %s",
  async (missing) => {
    const { seed, submit, rows, history } = setup();
    await seed();
    await submit(874, 1, attemptAnswers(874, 1, "degree"));
    await submit(874, 2, attemptAnswers(874, 2));
    const latest = rows.activity_submissions!.at(-1)!;
    if (missing === "attempt number") delete latest.attemptOrdinal;
    else {
      delete latest.stableActivityId;
      latest.submissionData.activityId = "unknown";
    }
    const prior = [{ row: 874, attempt: 1, exportBlocked: true }];
    expect((await history()).page).toMatchObject(prior);
    const first = await history(null, 1);
    expect((await history(first.continueCursor)).page).toMatchObject(prior);
  },
);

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

it("requires published Topic 3.8 even if Topic 1.8 is available and accepts all twelve tangent forms", async () => {
  const { rows, seed, run, read, submit, history } = setup();
  await seed();
  const version = rows.lesson_versions!.find((v) => v.lessonId === "lesson3-8")!;
  version.status = "draft";
  expect(await read(918)).toBeNull();
  expect(await read(919)).toBeNull();
  expect(await submit(919, 1, {})).toBeNull();
  version.status = "published";
  const lesson = await run(getLesson, { learnerId: "student", unit: 3, topic: 8 });
  expect(lesson.transferChecks).toEqual([
    { row: 918, title: expect.any(String) },
    { row: 919, title: "Construct a tangent branch from the unit circle" },
  ]);
  const other = await run(getLesson, { learnerId: "student", unit: 1, topic: 8 });
  expect(other.transferChecks.map((link: { row: number }) => link.row)).toEqual([879, 880]);
  rows.lesson_versions!.find((v) => v.lessonId === "lesson1-8")!.status = "draft";
  expect(await read(879)).toBeNull();
  expect(await read(880)).toBeNull();
  const seen = new Set<string>();
  for (let attempt = 1; attempt <= 12; attempt++) {
    const task = await read(919);
    expect(task).toMatchObject({
      topic: "3.8",
      nodeId: "math.us-hs.skill.construct-the-tangent-graph-from-the-unit-circle",
      attempt,
    });
    expect(JSON.stringify(task.parts)).not.toMatch(/"feedback"|"answer"/);
    const q = transferTask(919, attempt);
    const center = q.prompt.match(/centered at θ = (−?)(\d*)π/)!;
    const n = Number(center[2] || 1) * (center[1] ? -1 : 1);
    const [a, b] = q.prompt
      .match(/α = (−?\d+)π\/(\d+)/)!
      .slice(1)
      .map((x) => Number(x.replace("−", "-")));
    expect(Math.abs(a / b - n)).toBeLessThan(0.5);
    expect(task.prompt).not.toMatch(/unit circle point is|√/);
    const coords = ["x", "y"].map((id) => String(q.parts.find((p) => p.id === id)!.answer));
    for (const [i, c] of coords.entries()) {
      const magnitude = Number(c.replace("−", "").replace("√", "").split("/")[0]);
      const coordinate = ((c.startsWith("−") ? -1 : 1) * Math.sqrt(magnitude)) / 2;
      expect(coordinate).toBeCloseTo((i ? Math.sin : Math.cos)((a / b) * Math.PI), 10);
    }
    const slope = Math.tan((a / b) * Math.PI);
    const value = Math.abs(slope) > 1.5 ? "√3" : Math.abs(slope) < 0.75 ? "√3/3" : "1";
    const right = q.prompt.includes("right endpoint");
    const answers = {
      x: coords[0],
      y: coords[1],
      slope: (slope < 0 ? "−" : "") + value,
      axes: q.prompt.includes("vertical ray first") ? "Undefined, then 0" : "0, then undefined",
      left: 2 * n - 1 + "/2",
      right: 2 * n + 1 + "/2",
      limit: right ? "+∞" : "−∞",
      adjacent: String(n + (q.prompt.includes("next branch to the right") ? 1 : -1)),
    };
    seen.add(JSON.stringify(answers));
    const score = await submit(919, attempt, answers);
    expect(score, q.prompt).toMatchObject({ score: 8, maxScore: 8, missed: [] });
    expect(await submit(919, attempt, answers)).toEqual(score);
    if (attempt === 1) {
      version.status = "draft";
      expect(await submit(919, 2, answers)).toBeNull();
      version.status = "published";
    }
  }
  expect(seen.size).toBe(12);
  expect((await history(null, 50)).page).toHaveLength(12);
  expect(rows.learning_evidence).toEqual([]);
  expect(rows.srs_cards).toEqual([]);
});

it("keeps saved tangent feedback but refuses new answers that omit the unit circle point", async () => {
  const { rows, seed, run, read, submit, history } = setup();
  await seed();
  const answers = {
    slope: "−√3",
    axes: "Undefined, then 0",
    left: "-6.5",
    right: "-5.5",
    limit: "+∞",
    adjacent: "-5",
  };
  expect(await submit(919, 1, answers)).toBeNull();
  const result = await submit(919, 1, { x: "√3/2", y: "−1/2", ...answers });
  expect(result.missed).toEqual(["slope"]);
  // Restore the six parts that the earlier form saved.
  const old = rows.activity_submissions![0]!;
  old.score = 5;
  old.maxScore = 6;
  old.submissionData.parts.splice(0, 2);
  old.submissionData.answers = answers;
  const last = (await read(919)).last;
  expect(last.review.prompt).toContain("unit circle point is (√3/2, −1/2)");
  expect(last.review.parts[0]).toMatchObject({
    id: "slope",
    explanation: "Divide y by x. Here (−1/2)/(√3/2) = −√3/3.",
  });
  expect(last.feedback).toBe(result.feedback);
  expect(await submit(919, 1, answers)).toEqual(last);
  const teacher = await run(getTeacherData, {
    teacherId: "teacher",
    view: "review",
    reviewIds: ["student"],
  });
  expect(teacher.students[0].submissions[0].transferReview.prompt).toBe(last.review.prompt);
  expect((await history()).invalid).toBe(0);
  expect(await submit(919, 2, answers)).toBeNull();
});

it("reuses the published coordinate practice in Topic 3.13 without a second record or credit", async () => {
  const { seed, run, submit, read, rows, history } = setup();
  const open = () => run(getLesson, { learnerId: "student", unit: 3, topic: 13 });
  expect((await open()).transferChecks).toEqual([]);
  await seed();
  const task = await read(912);
  expect((await open()).transferChecks).toEqual([
    { row: 912, title: task.title, sourceTopic: "3.3" },
  ]);
  const q = transferTask(912, 1);
  const values = Object.fromEntries(q.parts.map((p) => [p.id, String(p.answer)]));
  await submit(912, 1, values);
  expect((await open()).transferChecks).toHaveLength(1);
  expect((await read(912)).attempt).toBe(2);
  expect((await history()).page).toHaveLength(1);
  expect(rows.learning_evidence).toEqual([]);
  expect(rows.srs_cards).toEqual([]);
  const earlier = rows.lesson_versions!.find((v) => v.lessonId === "unit3-3")!;
  earlier.status = "draft";
  expect((await open()).transferChecks).toEqual([]);
  earlier.status = "published";
  rows.activities!.find((a) => a.props?.row === 912)!.approval = { status: "rejected" };
  expect((await open()).transferChecks).toEqual([]);
});

it("returns a reversed logarithm quotient to IM3 Lesson 6.3 and keeps the saved lesson", async () => {
  const { seed, submit, rows, read, history } = setup();
  await seed();
  const result = await submit(803, 1, {
    power: "2",
    denominator: "-2",
    product: "u^2·v/w",
    domain: "u > 0, v > 0, w > 0",
    base: "ln(2) / ln(x)",
  });
  expect(result).toMatchObject({ missed: ["base"], score: 4, maxScore: 5 });
  const [check] = recoveryChecks(803, result.missed);
  const saved = rows.activity_submissions![0];
  saved.precalcSharedSteps = [
    {
      title: check.title,
      earlierLesson: "Integrated Math 3, Lesson 6.4",
      responses: (["step", "returnTask"] as const).map((stage) => ({
        stage,
        prompt: check[stage].prompt,
        choice: check[stage].answer,
        correct: true,
      })),
    },
  ];
  const original = structuredClone(saved);
  expect((await read(803)).last).toEqual({ ...result, sharedSteps: original.precalcSharedSteps });
  expect((await history()).page[0].sharedSteps).toEqual(original.precalcSharedSteps);
  expect(saved).toEqual(original);
  expect(check.earlierLesson).toBe("Integrated Math 3, Lesson 6.3");
  expect(check.returnTask.answer).toBe("1/3");
  expect(recoveryChecks(803, ["domain"])[0].earlierLesson).toBe("Integrated Math 3, Lesson 6.4");
});

async function missedTransfer() {
  const f = setup();
  await f.seed();
  const row = 874;
  const answers = Object.fromEntries(
    transferTask(row, 1).parts.map((p) => [p.id, String(p.answer)]),
  );
  const result = await f.submit(row, 1, { ...answers, degree: "100", left: "0" });
  const [first, second] = recoveryChecks(row, result.missed);
  const bad = first.step.choices.find((c) => c !== first.step.answer)!;
  const responses = [first.step, first.retry, first.returnTask].map((q, i) => ({
    prompt: q.prompt,
    choice: i === 0 ? bad : q.answer,
  }));
  const data = {
    learnerId: "student",
    attempt: 1,
    row,
    submissionId: result.submissionId,
    title: first.title,
    responses,
  };
  const share = (patch: object = {}) => f.run(shareTransferSteps, { ...data, ...patch });
  const teacher = () =>
    f.run(getTeacherData, { teacherId: "teacher", view: "review", reviewIds: ["student"] });
  return { ...f, share, teacher, first, second, data, result };
}
it("keeps a shared earlier step with its original attempt and leaves the score and export intact", async () => {
  const { share, history, teacher, read, rows, result, submit, first, second, data } =
    await missedTransfer();
  const before = await history();
  const original = structuredClone(rows.activity_submissions![0]);
  expect(result.submissionId).toBe(original._id);
  expect(result.sharedSteps).toBeUndefined();
  const expected = {
    title: first.title,
    earlierLesson: first.earlierLesson,
    responses: data.responses.map((r, i) => ({
      ...r,
      stage: ["step", "retry", "returnTask"][i],
      correct: i > 0,
    })),
  };
  expect(await share()).toEqual(expected);
  expect(await share()).toEqual(expected);
  expect(
    await share({
      responses: [first.step, first.returnTask].map((q) => ({
        prompt: q.prompt,
        choice: q.answer,
      })),
    }),
  ).toBeNull();
  expect((await read(874)).last).toEqual({ ...result, sharedSteps: [expected] });
  const more = await share({
    title: second.title,
    responses: [second.step, second.returnTask].map((q) => ({
      prompt: q.prompt,
      choice: q.answer,
    })),
  });
  expect(more.responses.map((r: { stage: string }) => r.stage)).toEqual(["step", "returnTask"]);
  expect(rows.activity_submissions).toEqual([
    { ...original, precalcSharedSteps: [expected, more] },
  ]);
  expect(await history()).toEqual({
    ...before,
    page: [{ ...before.page[0], sharedSteps: [expected, more] }],
  });
  const next = Object.fromEntries(transferTask(874, 2).parts.map((p) => [p.id, String(p.answer)]));
  await submit(874, 2, next);
  expect(await share()).toBeNull();
  expect((await read(874)).last.sharedSteps).toBeUndefined();
  const [newer, older] = (await teacher()).students[0].submissions;
  expect(newer.transferReview.sharedSteps).toBeUndefined();
  expect(older.transferReview.sharedSteps).toEqual([expected, more]);
  expect(older.sharedSteps).toBeUndefined();
  expect(older.precalcSharedSteps).toBeUndefined();
  expect(rows.learning_evidence).toEqual([]);
  expect(rows.srs_cards).toEqual([]);
});
it("rejects missing, substituted or out of sequence answers, stale attempts and invalid scores", async () => {
  const { share, rows, data, first, second } = await missedTransfer();
  const [step, retry, last] = data.responses;
  const correct = { ...step, choice: first.step.answer };
  for (const patch of [
    { submissionId: "another" },
    { row: 875 },
    { attempt: 2 },
    { learnerId: "teacher" },
    { title: "Other" },
    { title: second.title },
    { responses: [] },
    { responses: [step, last] },
    { responses: [correct, retry, last] },
    { responses: [step, last, retry] },
    { responses: [step, retry, last, last] },
    { responses: [{ ...step, choice: "Not a choice" }, retry, last] },
    { responses: [correct, { ...last, prompt: "different problem" }] },
  ])
    expect(await share(patch)).toBeNull();
  const saved = rows.activity_submissions![0]!;
  saved.score++;
  expect(await share()).toBeNull();
  saved.score--;
  rows.auth_credentials![1]!.isActive = false;
  expect(await share()).toBeNull();
  rows.auth_credentials![1]!.isActive = true;
  rows.lesson_versions!.forEach((v) => (v.status = "draft"));
  expect(await share()).toBeNull();
  expect(saved.precalcSharedSteps).toBeUndefined();
});
it("keeps an unsuccessful retry and limits the review to an active teacher in the student's school", async () => {
  const { share, teacher, rows, first } = await missedTransfer();
  const responses = [first.step, first.retry, first.returnTask].map((q) => ({
    prompt: q.prompt,
    choice: q.choices.find((c) => c !== q.answer)!,
  }));
  expect(
    (await share({ responses })).responses.map((r: { correct: boolean }) => r.correct),
  ).toEqual([false, false, false]);
  rows.auth_credentials![0]!.isActive = false;
  await expect(teacher()).rejects.toThrow("Forbidden");
  rows.auth_credentials![0]!.isActive = true;
  rows.profiles![1]!.organizationId = "other";
  await expect(teacher()).rejects.toThrow("Check the class roster.");
  rows.profiles![1]!.organizationId = "org";
  rows.class_enrollments![0]!.status = "inactive";
  await expect(teacher()).rejects.toThrow("Check the class roster.");
});

it.each([
  [891, "difference", "6", 893, "unitRate"],
  [902, "asymptote", "y = 0", 895, "right"],
  [904, "inverseG", "2^((x − 2)/2) − 3", 904, "inverseF"],
  [920, "composite", "−4/5", 899, "forward"],
] as const)(
  "preserves shared answers when practice %i offers a more specific check",
  async (row, part, wrong, oldRow, oldPart) => {
    const { seed, submit, rows, read, history } = setup();
    await seed();
    const answers = Object.fromEntries(
      transferTask(row, 1).parts.map((p) => [p.id, String(p.answer)]),
    );
    const result = await submit(row, 1, { ...answers, [part]: wrong });
    expect(result.missed).toEqual([part]);
    const [old] = recoveryChecks(oldRow, [oldPart]);
    const saved = rows.activity_submissions![0];
    saved.precalcSharedSteps = [
      {
        title: old.title,
        earlierLesson: old.earlierLesson,
        responses: (["step", "returnTask"] as const).map((stage) => ({
          stage,
          prompt: old[stage].prompt,
          choice: old[stage].answer,
          correct: true,
        })),
      },
    ];
    const before = structuredClone(saved);
    const { last } = await read(row);
    expect(last).toEqual({ ...result, sharedSteps: before.precalcSharedSteps });
    expect((await history()).page[0].sharedSteps).toEqual(before.precalcSharedSteps);
    const [current] = recoveryChecks(row, last.missed);
    if (row === 920) {
      expect(current.title).toBe(old.title);
      expect(current.returnTask.prompt).not.toBe(old.returnTask.prompt);
    } else expect(current.title).not.toBe(old.title);
    expect(saved).toEqual(before);
  },
);

it("matches shared answers to each missed operation across the entire AP course", async () => {
  const { seed, rows, submit, read, run } = setup();
  await seed();
  let total = 0;
  const skills = rows.activities!.filter((a) => a.componentKey === "precalculus-transfer");
  expect(skills).toHaveLength(112);
  for (const {
    props: { row },
  } of skills) {
    const { parts } = transferTask(row, 1);
    const wrong = Object.fromEntries(
      parts.map((p) => [p.id, p.choices?.find((c) => c !== p.answer) ?? "9999999"]),
    );
    const result = await submit(row, 1, wrong);
    expect(result.score, String(row)).toBe(0);
    const checks = recoveryChecks(row, result.missed);
    for (const check of checks) {
      const responses = [check.step, check.retry, check.returnTask].map((q, i) => ({
        prompt: q.prompt,
        choice: i === 0 ? q.choices.find((c) => c !== q.answer)! : q.answer,
      }));
      const step = await run(shareTransferSteps, {
        row,
        attempt: 1,
        learnerId: "student",
        submissionId: result.submissionId,
        title: check.title,
        responses,
      });
      expect(
        step?.responses.map((r: { correct: boolean }) => r.correct),
        check.title,
      ).toEqual([false, true, true]);
      total++;
    }
    const task = await read(row);
    expect(task.last.sharedSteps.map((r: { title: string }) => r.title)).toEqual(
      checks.map((c) => c.title),
    );
  }
  expect(total).toBe(451);
  expect(rows.activity_submissions).toHaveLength(112);
  expect(rows.learning_evidence).toEqual([]);
  expect(rows.srs_cards).toEqual([]);
});

it("keeps shared checks in teacher history beyond the latest 100 submissions", async () => {
  const { share, rows, teacher, history } = await missedTransfer();
  const shared = await share();
  for (let i = 0; i < 100; i++)
    rows.activity_submissions!.push({
      _id: "older" + i,
      userId: "student",
      courseKey: "precalc",
      stableActivityId: "other",
    });
  expect(
    (await teacher()).students[0].submissions.every(
      (s: { transferReview?: unknown }) => !s.transferReview,
    ),
  ).toBe(true);
  const first = await history(null, 50);
  const second = await history(first.continueCursor, 50);
  const last = await history(second.continueCursor, 50);
  expect([first.page, second.page]).toEqual([[], []]);
  expect(last.page).toMatchObject([{ attempt: 1, row: 874, sharedSteps: [shared] }]);
  rows.class_enrollments![0]!.status = "inactive";
  await expect(history(second.continueCursor, 50)).rejects.toThrow("Forbidden");
});

it("keeps other students visible when a former class member has moved schools", async () => {
  const { rows, teacher, share, history, run } = await missedTransfer();
  rows.profiles!.push({
    _id: "current",
    organizationId: "org",
    username: "current",
    role: "student",
  });
  rows.class_enrollments!.push({
    _id: "other",
    classId: "class",
    studentId: "current",
    status: "active",
  });
  await share();
  rows.profiles![1]!.organizationId = "new-school";
  await expect(teacher()).rejects.toThrow("Check the class roster.");
  const current = () =>
    run(getTeacherData, { teacherId: "teacher", view: "review", reviewIds: ["current"] });
  const view = await current();
  expect(view.students.map((s: { id: string }) => s.id)).toEqual(["current"]);
  expect(view.enrollments.map((e: { studentId: string }) => e.studentId)).toEqual(["current"]);
  await expect(history()).rejects.toThrow("Forbidden");
  rows.activity_submissions!.length = 0;
  expect((await current()).students).toHaveLength(1);
  rows.auth_credentials![0]!.isActive = false;
  await expect(teacher()).rejects.toThrow("Forbidden");
});

async function submitAt(
  submit: ReturnType<typeof setup>["submit"],
  row: number,
  attempt: number,
  ...wrong: string[]
) {
  const clock = vi.spyOn(Date, "now").mockReturnValue(1000 + attempt);
  try {
    return await submit(row, attempt, attemptAnswers(row, attempt, ...wrong));
  } finally {
    clock.mockRestore();
  }
}

it("keeps a clean skill check available until three different questions confirm the earlier step", async () => {
  const { seed, run, submit, rows } = setup();
  await seed();
  const dashboard = () => run(getDashboardData, { userId: "student", includeSkillChecks: true });
  await submitAt(submit, 859, 1, "rate1");
  expect((await dashboard()).transferSteps).toEqual([]);
  for (const attempt of [2, 3]) {
    const saved = await submitAt(submit, 859, attempt);
    expect(saved.score).toBe(saved.maxScore);
    const data = await dashboard();
    expect(data.transferMisses).toEqual([]);
    expect(data.transferSteps).toEqual([
      {
        topic: "1.2",
        row: 859,
        title: "Compare three local rates",
        steps: [
          {
            title: "Calculate the slope inside a straight segment",
            earlierLesson: "Integrated Math 1, Lesson 4.2",
            correct: attempt - 1,
            onNextQuestion: true,
          },
        ],
      },
    ]);
  }
  expect((await run(getDashboardData, { userId: "student" })).transferSteps).toEqual([]);
  await submitAt(submit, 859, 4);
  expect((await dashboard()).transferSteps).toEqual([]);
  expect(rows.srs_cards).toEqual([]);
  expect(rows.learning_evidence).toEqual([]);
  await submitAt(submit, 859, 5, "rate2");
  expect((await dashboard()).transferMisses).toHaveLength(1);
  expect((await dashboard()).transferSteps).toEqual([]);
});

it("keeps the negative ray count when the next question only checks a positive radius", async () => {
  const { seed, run, submit, read, history } = setup();
  await seed();
  const dashboard = async () =>
    (await run(getDashboardData, { userId: "student", includeSkillChecks: true })).transferSteps;
  for (let n = 1; n <= 7; n++) await submitAt(submit, 925, n);
  await submitAt(submit, 925, 8, "ray", "pole");
  const ninth = await submitAt(submit, 925, 9);
  const [check] = await dashboard();
  expect(check.steps).toContainEqual(
    expect.objectContaining({
      title: "Locate a negative radius on the opposite ray",
      correct: 0,
      onNextQuestion: false,
    }),
  );
  expect(check.steps).toContainEqual(expect.objectContaining({ correct: 1, onNextQuestion: true }));
  expect((await read(925)).last).toEqual(ninth);
  expect((await history()).page[0].stepProgress).toEqual(ninth.stepProgress);
});

it("matches conjugate steps by operation when the next question uses different parts", async () => {
  const { seed, run, submit } = setup();
  await seed();
  await submitAt(submit, 776, 1, "imaginary", "multiplicity");
  await submitAt(submit, 776, 2);
  await submitAt(submit, 776, 3);
  const data = await run(getDashboardData, { userId: "student", includeSkillChecks: true });
  expect(data.transferSteps[0].steps).toEqual([
    expect.objectContaining({ correct: 2, onNextQuestion: true }),
    expect.objectContaining({ correct: 1, onNextQuestion: false }),
  ]);
});

it("requires a complete, current and verified recent history for an earlier step link", async () => {
  const { seed, rows, run, submit } = setup();
  await seed();
  const dashboard = async () =>
    (await run(getDashboardData, { userId: "student", includeSkillChecks: true })).transferSteps;
  await submitAt(submit, 859, 1, "rate1");
  await submitAt(submit, 859, 2);
  const recent = rows.activity_submissions!;
  const [first, last] = recent;
  expect(await dashboard()).toHaveLength(1);
  first!.score = 0;
  expect(await dashboard()).toEqual([]);
  first!.score = 3;
  recent.push({ ...last, _id: "duplicate" });
  expect(await dashboard()).toEqual([]);
  recent.pop();
  recent.unshift({ ...first, _id: "ambiguous", activityId: "other" });
  expect(await dashboard()).toEqual([]);
  recent.shift();
  const item = rows.activities!.find((a) => a.props?.row === 859)!;
  item.approval = { status: "rejected" };
  expect(await dashboard()).toEqual([]);
  delete item.approval;
  const lesson = rows.lesson_versions!.find((v) => v.lessonId === "lesson2")!;
  lesson.status = "draft";
  expect(await dashboard()).toEqual([]);
  lesson.status = "published";
  for (let i = 0; i < 98; i++)
    recent.push({ userId: "student", courseKey: "precalc", activityId: "other" });
  expect(await dashboard()).toHaveLength(1);
  recent.push({ userId: "student", courseKey: "precalc", activityId: "other" });
  expect(await dashboard()).toEqual([]);
});

it("does not recommend repeated questions after a late mistake in a skill check", async () => {
  const { seed, run, submit } = setup();
  await seed();
  const dashboard = async () =>
    (await run(getDashboardData, { userId: "student", includeSkillChecks: true })).transferSteps;
  for (let n = 1; n < 10; n++) await submitAt(submit, 912, n);
  await submitAt(submit, 912, 10, "direction");
  await submitAt(submit, 912, 11);
  expect(await dashboard()).toMatchObject([{ row: 912, steps: [{ correct: 1 }] }]);
  await submitAt(submit, 912, 12);
  expect(await dashboard()).toEqual([]);
});

it("keeps AP transfer results in student and teacher review after 100 Integrated Math submissions", async () => {
  const { seed, rows, run, submit } = setup();
  await seed();
  const dashboard = () => run(getDashboardData, { userId: "student", includeSkillChecks: true });
  const teacher = async () =>
    (await run(getTeacherData, { teacherId: "teacher", view: "review", reviewIds: ["student"] }))
      .students[0].submissions;
  await submitAt(submit, 859, 1, "rate1");
  const recent = rows.activity_submissions!;
  const first = recent[0]!;
  for (let i = 0; i < 100; i++)
    recent.push({ _id: "im" + i, userId: "student", activityId: "im3" });
  expect(await teacher()).toMatchObject([{ _id: first._id, transferReview: { attempt: 1 } }]);
  expect((await dashboard()).transferMisses).toMatchObject([{ row: 859, attempt: 1 }]);
  expect(first.courseKey).toBe("precalc");
  await submitAt(submit, 859, 2);
  const second = recent.at(-1)!;
  expect((await dashboard()).transferSteps).toMatchObject([{ row: 859 }]);
  expect(await teacher()).toMatchObject([{ _id: second._id }, { _id: first._id }]);
  delete second.courseKey;
  expect((await dashboard()).transferMisses).toEqual([]);
  expect((await dashboard()).transferSteps).toMatchObject([{ row: 859 }]);
  expect(await teacher()).toMatchObject([{ _id: second._id }, { _id: first._id }]);
});

it("shows only the latest verified miss per skill on the dashboard", async () => {
  const { seed, rows, read, run, submit } = setup();
  await seed();
  const dashboard = async () =>
    (await run(getDashboardData, { userId: "student", includeSkillChecks: true })).transferMisses;
  const { title } = await read(912);
  await submit(912, 1, attemptAnswers(912, 1, "direction"));
  const expected = { title, row: 912, topic: "3.3", attempt: 1, score: 3, maxScore: 4 };
  expect(await dashboard()).toEqual([expected]);
  expect((await run(getDashboardData, { userId: "student" })).transferMisses).toEqual([]);
  const first = rows.activity_submissions!.at(-1)!;
  first.submittedAt -= 1;
  await submit(912, 2, attemptAnswers(912, 2, "direction"));
  expect(await dashboard()).toEqual([{ ...expected, attempt: 2 }]);
  await submit(912, 3, attemptAnswers(912, 3));
  expect(await dashboard()).toEqual([]);
});

it("omits ambiguous, unavailable or stale dashboard skill checks within the last 100 submissions", async () => {
  const { seed, rows, run, submit } = setup();
  await seed();
  const dashboard = async () =>
    (await run(getDashboardData, { userId: "student", includeSkillChecks: true })).transferMisses;
  await submit(912, 1, attemptAnswers(912, 1, "direction"));
  const recent = rows.activity_submissions!;
  const saved = recent.at(-1)!;
  for (const newer of [
    { attemptOrdinal: 2 },
    { submittedAt: saved.submittedAt + 1 },
    { submittedAt: NaN, attemptOrdinal: 2 },
    { attemptOrdinal: 2, stableActivityId: undefined },
  ]) {
    recent.push({ ...saved, _id: "new", ...newer });
    expect(await dashboard()).toEqual([]);
    recent.pop();
  }
  saved.score = 0;
  expect(await dashboard()).toEqual([]);
  saved.score = 3;
  const activity = rows.activities!.find((a) => a.props?.row === 912)!;
  activity.approval = { status: "rejected" };
  expect(await dashboard()).toEqual([]);
  delete activity.approval;
  const lesson = rows.lesson_versions!.find((v) => v.lessonId === "unit3-3")!;
  lesson.status = "draft";
  expect(await dashboard()).toEqual([]);
  lesson.status = "published";
  recent.push({ ...saved, _id: "other", userId: "another" });
  for (let i = 0; i < 99; i++)
    recent.push({ userId: "student", courseKey: "precalc", activityId: "other" });
  expect(await dashboard()).toHaveLength(1);
  recent.push({ userId: "student", courseKey: "precalc", activityId: "other" });
  expect(await dashboard()).toEqual([]);
});

function attemptAnswers(row: number, attempt: number, ...wrong: string[]) {
  return Object.fromEntries(
    transferTask(row, attempt).parts.map((p) => [
      p.id,
      wrong.includes(p.id)
        ? (p.choices?.find((c) => c !== p.answer) ?? "999999")
        : String(p.answer),
    ]),
  );
}

it.each([
  [753, "total", "first"],
  [753, "total", "second"],
  [753, "total", "quadratic"],
  [760, "signs", "lower"],
  [760, "signs", "upper"],
  [760, "solution", "lower"],
  [760, "solution", "upper"],
  [760, "solution", "signs"],
  [852, "principal", "isolate"],
  [852, "first", "isolate"],
  [852, "last", "isolate"],
  [854, "trend", "first"],
  [854, "trend", "second"],
  [855, "positive", "lower"],
  [855, "positive", "upper"],
  [855, "negative", "lower"],
  [855, "negative", "upper"],
  [857, "joinTime", "lowerRate"],
  [857, "fillTime", "joinTime"],
  [857, "fillTime", "upperRate"],
  [857, "graph", "joinTime"],
  [857, "graph", "fillTime"],
  [858, "fastest", "rate1"],
  [858, "fastest", "rate2"],
  [858, "fastest", "rate3"],
  [859, "order", "rate1"],
  [859, "order", "rate2"],
  [859, "order", "rate3"],
  [861, "left", "axis"],
  [861, "right", "axis"],
  [861, "rate", "left"],
  [861, "rate", "right"],
  [862, "least", "rate1"],
  [862, "least", "rate2"],
  [862, "least", "rate3"],
  [862, "least", "rate4"],
  [864, "prediction", "rate1"],
  [864, "prediction", "rate2"],
  [864, "prediction", "rate3"],
  [864, "model", "rate1"],
  [864, "model", "rate2"],
  [864, "model", "rate3"],
  [864, "model", "rate4"],
  [865, "concavity", "rate1"],
  [865, "concavity", "rate2"],
  [865, "concavity", "rate3"],
  [865, "concavity", "rate4"],
  [866, "trend", "velocity1"],
  [866, "trend", "velocity2"],
  [866, "trend", "velocity3"],
  [866, "speed", "velocity1"],
  [866, "speed", "velocity2"],
  [866, "speed", "velocity3"],
  [867, "left", "coefficient"],
  [867, "right", "coefficient"],
  [869, "parity", "leading"],
  [869, "parity", "lower"],
  [869, "symmetry", "leading"],
  [869, "symmetry", "lower"],
  [871, "leftCount", "left"],
  [871, "rightCount", "right"],
  [871, "leftBehavior", "leftCount"],
  [871, "rightBehavior", "rightCount"],
  [874, "left", "degree"],
  [874, "left", "coefficient"],
  [874, "right", "coefficient"],
  [877, "left", "degree"],
  [877, "left", "coefficient"],
  [877, "right", "coefficient"],
  [880, "solution", "first"],
  [880, "solution", "middle"],
  [880, "solution", "last"],
  [880, "solution", "signs"],
  [886, "c", "b"],
  [892, "kind", "sameDiff"],
  [892, "kind", "sameRatio"],
  [894, "intercept", "slope"],
  [894, "multiplier", "base"],
  [896, "half", "base"],
  [896, "double", "base"],
  [897, "initial", "offset"],
  [897, "initial", "factor"],
  [897, "output", "offset"],
  [897, "output", "factor"],
  [897, "output", "initial"],
  [897, "time", "offset"],
  [897, "time", "factor"],
  [897, "time", "initial"],
  [898, "pattern", "linear"],
  [898, "fit", "linear"],
  [898, "fit", "exponential"],
  [900, "check", "shift"],
  [900, "check", "scale"],
  [900, "check", "outside"],
  [963, "first", "square"],
  [963, "middle", "base"],
  [903, "check", "rule"],
  [909, "initial", "intercept"],
  [909, "base", "slope"],
  [905, "solution", "boundary"],
  [905, "solution", "product"],
  [934, "cosine", "opposite"],
  [934, "cosine", "squared"],
  [934, "angle", "cosine"],
  [935, "magnitude", "components"],
  [935, "direction", "components"],
  [935, "sum", "components"],
  [935, "scale", "components"],
  [935, "dot", "components"],
  [965, "x", "length"],
  [965, "y", "length"],
  [966, "angle", "dot"],
  [818, "height", "hole"],
  [870, "degree", "multiplicity"],
  [872, "lowerCount", "lower"],
  [872, "upperCount", "upper"],
  [872, "crossings", "lowerCount"],
  [872, "crossings", "upperCount"],
  [915, "frequency", "period"],
  [917, "b", "period"],
  [919, "slope", "x"],
  [919, "slope", "y"],
  [920, "principal", "interval"],
  [921, "range", "branch"],
  [921, "point", "branch"],
  [923, "double", "missing"],
  [923, "sum", "missing"],
  [923, "difference", "missing"],
  [924, "factor", "rewrite"],
  [924, "extreme", "rewrite"],
  [924, "count", "rewrite"],
  [924, "count", "factor"],
  [924, "count", "allowed"],
  [925, "ray", "radius"],
  [925, "quadrant", "radius"],
  [925, "quadrant", "ray"],
  [928, "height", "time"],
  [928, "position", "landing"],
  [928, "collision", "time"],
  [928, "collision", "height"],
  [938, "area", "det"],
  [938, "upperLeft", "det"],
  [938, "second", "det"],
  [938, "third", "det"],
  [938, "last", "det"],
  [939, "linear", "origin"],
  [941, "steady", "enter"],
  [941, "steady", "leave"],
] as const)("holds row %i progress on %s at two when %s is wrong", async (row, partId, input) => {
  const { seed, submit, read, rows, history } = setup();
  await seed();
  const answer = (n: number, ...missed: string[]) =>
    submit(row, n, attemptAnswers(row, n, ...missed));
  const progress = (correct: number) => expect.objectContaining({ partId, missedAt: 1, correct });
  await answer(1, partId);
  await answer(2);
  expect((await answer(3)).stepProgress).toContainEqual(progress(2));
  const held = await answer(4, input);
  const maxScore = transferTask(row, 4).parts.length;
  expect(held).toMatchObject({ score: maxScore - 1, maxScore, missed: [input] });
  expect(held.stepProgress).toContainEqual(progress(2));
  expect((await read(row)).last).toEqual(held);
  expect((await history()).page[0]).toMatchObject({
    score: maxScore - 1,
    stepProgress: held.stepProgress,
  });
  const saved = structuredClone(rows.activity_submissions!);
  const next = await answer(5);
  expect(next.stepProgress).toContainEqual(progress(3));
  expect((await history()).page[0].stepProgress).toEqual(next.stepProgress);
  expect(rows.activity_submissions!.slice(0, 4)).toEqual(saved);
});

it.each([
  [852, "boundary", ["isolate"]],
  [852, "first", ["principal"]],
  [854, "curve", ["first", "second", "trend"]],
  [855, "lower", ["positive"]],
  [857, "joinTime", ["upperRate", "fillTime", "graph"]],
  [858, "largest", ["rate1", "rate2", "rate3", "fastest"]],
  [858, "fastest", ["largest"]],
  [864, "prediction", ["rate4", "model"]],
  [864, "model", ["prediction"]],
  [866, "sign", ["velocity1", "velocity2", "velocity3", "trend", "speed"]],
  [866, "trend", ["speed"]],
  [866, "speed", ["trend"]],
  [869, "lower", ["parity"]],
  [871, "leftCount", ["leftBehavior"]],
  [874, "right", ["degree"]],
  [877, "right", ["degree"]],
  [877, "notation", ["degree", "coefficient", "left", "right"]],
  [880, "signs", ["first"]],
  [880, "first", ["solution"]],
  [886, "x", ["a", "b", "c"]],
  [886, "y", ["a", "b", "c"]],
  [886, "c", ["x", "y", "a"]],
  [887, "domain", ["range", "excluded"]],
  [887, "range", ["domain", "excluded"]],
  [887, "excluded", ["domain", "range"]],
  [896, "double", ["coefficient"]],
  [271, "amount", ["meaning", "seconds"]],
  [897, "factor", ["offset"]],
  [897, "time", ["output"]],
  [897, "output", ["time"]],
  [898, "pattern", ["exponential"]],
  [898, "fit", ["pattern"]],
  [898, "limit", ["linear", "exponential", "pattern", "fit"]],
  [899, "forward", ["domain", "middle", "constant"]],
  [900, "check", ["excluded"]],
  [900, "excluded", ["shift", "scale", "outside"]],
  [901, "verify", ["branch", "value", "domain", "vertex"]],
  [901, "value", ["verify", "domain", "vertex"]],
  [963, "first", ["slope", "base", "middle"]],
  [963, "middle", ["slope", "square", "first"]],
  [903, "check", ["output", "input"]],
  [903, "rule", ["check"]],
  [909, "intercept", ["initial", "base"]],
  [909, "slope", ["initial", "base"]],
  [905, "solution", ["exact"]],
  [934, "squared", ["cosine"]],
  [928, "collision", ["landing", "position", "peak"]],
  [928, "landing", ["height", "time", "collision"]],
  [928, "time", ["landing", "position"]],
  [928, "peak", ["height", "time", "collision"]],
  [935, "components", ["magnitude", "direction", "sum", "scale", "dot"]],
  [935, "dot", ["magnitude", "direction", "sum", "scale"]],
  [935, "direction", ["magnitude", "sum", "scale", "dot"]],
  [965, "unit", ["length"]],
  [966, "angle", ["x"]],
  [966, "length", ["dot"]],
  [818, "height", ["pole"]],
  [870, "degree", ["imaginary", "linear", "constant"]],
  [870, "constant", ["multiplicity", "degree"]],
  [872, "crossings", ["lower", "upper"]],
  [872, "lowerCount", ["crossings"]],
  [884, "identity", ["pascal"]],
  [885, "remainder", ["pole", "zero"]],
  [915, "frequency", ["amplitude", "midline"]],
  [917, "b", ["a", "d"]],
  [920, "composite", ["interval"]],
  [921, "range", ["domain", "rule", "point"]],
  [921, "point", ["domain", "rule", "range"]],
  [921, "domain", ["branch", "range"]],
  [921, "boundary", ["branch", "range"]],
  [921, "rule", ["branch"]],
  [923, "square", ["missing"]],
  [923, "domain", ["missing"]],
  [923, "sum", ["square", "domain"]],
  [924, "factor", ["extreme"]],
  [924, "extreme", ["factor"]],
  [924, "allowed", ["extreme"]],
  [924, "count", ["extreme"]],
  [925, "pole", ["radius", "ray"]],
  [938, "singular", ["det", "area"]],
  [939, "linear", ["firstX", "secondY", "x", "y"]],
  [939, "origin", ["linear"]],
  [941, "steady", ["stay", "remain"]],
  [968, "past", ["first", "next"]],
] as const)(
  "counts independent work on row %i for %s despite an unrelated error",
  async (row, partId, missed) => {
    const { seed, submit } = setup();
    await seed();
    await submit(row, 1, attemptAnswers(row, 1, partId));
    const next = await submit(row, 2, attemptAnswers(row, 2, ...missed));
    expect(next.stepProgress).toContainEqual(
      expect.objectContaining({ partId, missedAt: 1, correct: 1 }),
    );
  },
);

it("keeps the boundary count after an interval error in Topic 1.8", async () => {
  const { seed, submit, read, history } = setup();
  await seed();
  await submit(880, 1, attemptAnswers(880, 1, "first"));
  await submit(880, 2, attemptAnswers(880, 2));
  const last = await submit(880, 3, attemptAnswers(880, 3, "solution"));
  expect(last).toMatchObject({
    score: 4,
    missed: ["solution"],
    stepProgress: [
      { partId: "first", correct: 2, missedAt: 1, earlierLesson: "Integrated Math 3, Lesson 7.4" },
      {
        partId: "solution",
        correct: 0,
        missedAt: 3,
        earlierLesson: "Integrated Math 3, Lesson 7.6",
      },
    ],
  });
  expect((await read(880)).last.stepProgress).toEqual(last.stepProgress);
  expect((await history()).page[0].stepProgress).toEqual(last.stepProgress);
});

it("resets the distinct count after a wrong total even when a factor is also wrong", async () => {
  const { seed, submit } = setup();
  await seed();
  await submit(753, 1, attemptAnswers(753, 1, "total"));
  await submit(753, 2, attemptAnswers(753, 2));
  const miss = await submit(753, 3, attemptAnswers(753, 3, "quadratic", "total"));
  expect(miss.score).toBe(2);
  expect(miss.stepProgress).toContainEqual(
    expect.objectContaining({ partId: "total", missedAt: 3, correct: 0 }),
  );
});

it("counts the two roots as one step and keeps their progress when only the solution is wrong", async () => {
  const { seed, submit } = setup();
  await seed();
  await submit(760, 1, attemptAnswers(760, 1, "lower", "upper"));
  const second = await submit(760, 2, attemptAnswers(760, 2, "upper"));
  expect(second.stepProgress).toEqual([
    expect.objectContaining({ partId: "upper", missedAt: 2, correct: 0 }),
  ]);
  const third = await submit(760, 3, attemptAnswers(760, 3, "solution"));
  expect(third.stepProgress).toContainEqual(
    expect.objectContaining({ partId: "upper", missedAt: 2, correct: 1 }),
  );
});

it("checks both quotient terms before counting a long division step", async () => {
  const { seed, submit, read, history } = setup();
  await seed();
  const answer = (n: number, ...missed: string[]) =>
    submit(767, n, attemptAnswers(767, n, ...missed));
  const title = recoveryChecks(767, ["constant"])[0].title;
  expect(recoveryChecks(767, ["first"])[0].title).toBe(title);
  await answer(1, "constant");
  await answer(2);
  await answer(3);
  const held = await answer(4, "subtraction");
  expect(held.score).toBe(3);
  expect(held.stepProgress).toContainEqual(expect.objectContaining({ title, correct: 2 }));
  const reset = await answer(5, "first");
  expect(reset.stepProgress).toContainEqual(
    expect.objectContaining({ title, missedAt: 5, correct: 0 }),
  );
  const fresh = await answer(6, "remainder");
  expect(fresh.stepProgress).toContainEqual(
    expect.objectContaining({ title, missedAt: 5, correct: 1 }),
  );
  expect((await read(767)).last.stepProgress).toEqual((await history()).page[0].stepProgress);
});

it("keeps a correct week-zero residual when the slope is wrong", async () => {
  const { seed, submit } = setup();
  await seed();
  await submit(890, 1, attemptAnswers(890, 1, "residual"));
  const next = await submit(890, 2, attemptAnswers(890, 2, "slope"));
  expect(next.stepProgress).toContainEqual(
    expect.objectContaining({ partId: "residual", correct: 0 }),
  );
  expect(transferTask(890, 3).prompt).toContain("residual at t = 0");
  const zero = await submit(890, 3, attemptAnswers(890, 3, "slope"));
  expect(zero.stepProgress).toContainEqual(
    expect.objectContaining({ partId: "residual", correct: 1 }),
  );
});

it("counts distinct problems once per missed operation and shows the same practice progress to both roles", async () => {
  const { seed, submit, rows, read, history } = setup();
  await seed();
  const slope = recoveryChecks(859, ["rate1"])[0];
  const rank = recoveryChecks(859, ["order"])[0];
  const first = await submit(859, 1, attemptAnswers(859, 1, "rate1", "rate2"));
  expect(first.missed).toEqual(["rate1", "rate2"]);
  const next = attemptAnswers(859, 2, "order");
  const second = await submit(859, 2, next);
  expect(second.stepProgress).toContainEqual({
    title: slope.title,
    earlierLesson: slope.earlierLesson,
    partId: "rate1",
    missedAt: 1,
    correct: 1,
  });
  expect(await submit(859, 2, next)).toEqual(second);
  expect((await read(859)).last).toEqual(second);
  expect((await history(null, 1)).page[0].stepProgress).toEqual(second.stepProgress);
  await submit(862, 1, attemptAnswers(862, 1));
  expect((await read(859)).last).toEqual(second);
  const third = await submit(859, 3, attemptAnswers(859, 3, "rate3"));
  expect(third.stepProgress).toContainEqual(
    expect.objectContaining({ title: slope.title, missedAt: 3, correct: 0 }),
  );
  expect(third.stepProgress).toContainEqual(
    expect.objectContaining({ title: rank.title, missedAt: 2, correct: 0 }),
  );
  for (const attempt of [4, 5, 6]) {
    const result = await submit(859, attempt, attemptAnswers(859, attempt));
    expect(result.stepProgress).toContainEqual(
      expect.objectContaining({ title: slope.title, missedAt: 3, correct: attempt - 3 }),
    );
    expect(result.stepProgress).toContainEqual(
      expect.objectContaining({ title: rank.title, missedAt: 2, correct: attempt - 3 }),
    );
  }
  const latest = (await read(859)).last;
  const page = await history(null, 2);
  expect(page.page[0].stepProgress).toEqual(latest.stepProgress);
  expect(page.page[1].stepProgress).toBeUndefined();
  expect((await history(page.continueCursor, 2)).page[0].stepProgress).toBeUndefined();
  expect(rows.learning_evidence).toEqual([]);
  expect(rows.srs_cards).toEqual([]);
  expect(rows.activity_submissions).toHaveLength(7);
});

it("shows the latest progress for a skill after a full page of other skills", async () => {
  const { rows, seed, submit, read, history } = setup();
  await seed();
  await submit(859, 1, attemptAnswers(859, 1, "rate1"));
  await submit(859, 2, attemptAnswers(859, 2));
  const others = rows.activities!.filter(
    (a) => a.componentKey === "precalculus-transfer" && a.props.row !== 859,
  );
  for (const { props } of others.slice(0, 50))
    await submit(props.row, 1, attemptAnswers(props.row, 1));
  const progress = (await read(859)).last.stepProgress;
  expect(progress).toEqual([expect.objectContaining({ missedAt: 1, correct: 1 })]);
  const first = await history(null, 50);
  expect(first.page).toHaveLength(50);
  const older = await history(first.continueCursor, 50);
  expect(older.page).toMatchObject([
    { row: 859, attempt: 2, stepProgress: progress },
    { row: 859, attempt: 1 },
  ]);
  expect(older.page[1].stepProgress).toBeUndefined();
  expect(older.isDone).toBe(true);
});

it("does not repeat progress for older attempts beyond a complete question cycle", async () => {
  const { seed, submit, history } = setup();
  await seed();
  for (let i = 1; i <= 14; i++)
    await submit(859, i, attemptAnswers(859, i, ...(i === 11 ? ["rate1"] : [])));
  const first = await history(null, 1);
  expect(first.page[0].stepProgress).toEqual([
    expect.objectContaining({ missedAt: 11, correct: 1 }),
  ]);
  const previous = await history(first.continueCursor, 1);
  expect(previous.page[0].attempt).toBe(13);
  expect(previous.page[0].stepProgress).toBeUndefined();
});

it("keeps the points but requires the unmatched zero for both conjugate step counts", async () => {
  const { seed, submit, read, history, rows } = setup();
  await seed();
  await submit(776, 1, attemptAnswers(776, 1, "real", "imaginary"));
  const second = await submit(776, 2, attemptAnswers(776, 2, "unmatched"));
  expect(second).toMatchObject({ score: 2, maxScore: 3, missed: ["unmatched"] });
  expect((await read(776)).last).toEqual(second);
  expect((await history()).page[0].stepProgress).toEqual(second.stepProgress);
  const third = await submit(776, 3, attemptAnswers(776, 3));
  for (const partId of ["real", "imaginary"]) {
    expect(second.stepProgress).toContainEqual(expect.objectContaining({ partId, correct: 0 }));
    expect(third.stepProgress).toContainEqual(expect.objectContaining({ partId, correct: 1 }));
  }
  expect(rows.learning_evidence).toEqual([]);
  expect(rows.srs_cards).toEqual([]);
});

it("keeps absent operations open and combines equivalent conjugate parts across question types", async () => {
  const { seed, submit } = setup();
  await seed();
  await submit(776, 1, attemptAnswers(776, 1, "real", "multiplicity"));
  const second = await submit(776, 2, attemptAnswers(776, 2));
  expect(second.stepProgress).toContainEqual(
    expect.objectContaining({ partId: "real", correct: 1 }),
  );
  expect(second.stepProgress).toContainEqual(
    expect.objectContaining({ partId: "multiplicity", correct: 0 }),
  );
});

it("ignores repeated questions and does not use older scores as evidence of no assistance", async () => {
  const { seed, submit, rows, read, history } = setup();
  await seed();
  for (let i = 1; i <= 13; i++)
    await submit(859, i, attemptAnswers(859, i, ...(i === 10 ? ["rate1"] : [])));
  const progress = async () => (await read(859)).last.stepProgress;
  expect(await progress()).toContainEqual(
    expect.objectContaining({ partId: "rate1", missedAt: 10, correct: 2 }),
  );
  const data = rows.activity_submissions![10].submissionData;
  expect(data.parts[0]).toMatchObject({ hintsUsed: 0, revealStepsSeen: 0 });
  data.status = "submitted";
  for (const part of data.parts) {
    delete part.hintsUsed;
    delete part.revealStepsSeen;
  }
  expect((await history(null, 20)).invalid).toBe(0);
  expect(await progress()).toContainEqual(expect.objectContaining({ partId: "rate1", correct: 1 }));
});

it.each(["duplicate", "missing", "time", "hints", "changed", "unscored", "wrong mode"])(
  "does not infer progress from %s records",
  async (kind) => {
    const { seed, submit, rows, read, history } = setup();
    await seed();
    for (let i = 1; i <= 4; i++)
      await submit(859, i, attemptAnswers(859, i, ...(i === 1 ? ["rate1"] : [])));
    const records = rows.activity_submissions!;
    const item = records[1];
    if (kind === "duplicate") records.splice(1, 0, structuredClone(item));
    if (kind === "missing") records.splice(1, 1);
    if (kind === "time") item.submittedAt = item.gradedAt = item.createdAt = item.updatedAt = 1;
    if (kind === "hints") item.submissionData.parts[0].hintsUsed = 1;
    if (kind === "changed") item.submissionData.answers.rate1 = "4567";
    if (kind === "unscored") delete item.submissionData.parts[0].isCorrect;
    if (kind === "wrong mode") item.submissionData.mode = "guided_practice";
    expect((await read(859)).last.stepProgress).toBeUndefined();
    expect((await history()).page[0].stepProgress).toBeUndefined();
  },
);

it("verifies every missed operation against the next three questions on all 112 skill checks", async () => {
  const { seed, rows, submit, read } = setup();
  await seed();
  let count = 0;
  let groups = 0;
  for (const activity of rows.activities!.filter(
    (a) => a.componentKey === "precalculus-transfer",
  )) {
    const row = activity.props.row;
    const fields = transferTask(row, 1).parts.map((p) => p.id);
    const checks = recoveryChecks(row, fields);
    const first = await submit(row, 1, attemptAnswers(row, 1, ...fields));
    expect(first.missed, String(row)).toEqual(fields);
    for (const n of [2, 3, 4]) await submit(row, n, attemptAnswers(row, n));
    const steps = (await read(row)).last.stepProgress;
    expect(steps, String(row)).toHaveLength(checks.length);
    for (const { title, earlierLesson } of checks) {
      const present = [2, 3, 4].filter((n) =>
        recoveryChecks(
          row,
          transferTask(row, n).parts.map((p) => p.id),
          n,
        ).some((c) => c.title === title),
      );
      if (row === 884) {
        const fields = [
          "Find the Pascal entry for term 4",
          "Find the signed coefficient of term 4",
          "Check the alternating sum of the coefficients",
        ];
        expect(steps).toContainEqual(
          expect.objectContaining({
            title: fields[checks.findIndex((check) => check.title === title)],
            earlierLesson,
            missedAt: 1,
            correct: 1,
          }),
        );
        groups++;
        continue;
      }
      // Only attempt 3 repeats the vertical direction of the first question.
      const vertical =
        (row === 911 || row === 942) && title === "Distinguish zero slope from undefined slope";
      expect(steps, String(row)).toContainEqual(
        expect.objectContaining({
          title: vertical ? "Find the slope of a vertical ray" : title,
          earlierLesson,
          missedAt: 1,
          correct: vertical ? 1 : present.length,
        }),
      );
      groups++;
    }
    count++;
  }
  expect(count).toBe(112);
  expect(groups).toBeGreaterThanOrEqual(112);
}, 60000);

it("shows a new miss on the same step instead of dropping its progress", async () => {
  const { seed, submit, history } = setup();
  await seed();
  for (const i of [1, 2, 3])
    await submit(859, i, attemptAnswers(859, i, ...(i === 2 ? [] : ["rate1"])));
  expect((await history()).page[0].stepProgress).toEqual([
    expect.objectContaining({ missedAt: 3, correct: 0 }),
  ]);
});

it.each([
  [891, "difference", "3", false, false],
  [891, "difference", "12", true, true],
  [902, "asymptote", "(1, 0) and (10, 1), x = 0, all real x", false, true],
  [870, "imaginary", "8", true, false],
  [872, "lower", "−3, −2, 2 and 3", true, true],
  [923, "missing", "−5/13", false, true],
  [923, "missing", "25/169", true, true],
] as const)(
  "checks the complete follow-up on %i for %s after the return answer %s",
  async (row, part, choice, retryFirst, retryNext) => {
    const { seed, submit, run, read, rows } = setup();
    await seed();
    const answers = Object.fromEntries(
      transferTask(row, 1).parts.map((p) => [
        p.id,
        p.choices?.find((c) => c !== p.answer) ?? "9999999",
      ]),
    );
    const result = await submit(row, 1, answers);
    expect(result.missed).toContain(part);
    const [check] = recoveryChecks(row, [part]);
    const extra = check.returnTask.choicePractice![choice];
    const pick = (q: typeof check.step, miss = false) => ({
      prompt: q.prompt,
      choice: miss ? q.choices.find((c) => c !== q.answer)! : q.answer,
    });
    const first = [pick(check.step, retryFirst), ...(retryFirst ? [pick(check.retry)] : [])];
    const base = [...first, { prompt: check.returnTask.prompt, choice }];
    const all = [...base, pick(extra.step, retryNext), ...(retryNext ? [pick(extra.retry)] : [])];
    const share = (responses: typeof all) =>
      run(shareTransferSteps, {
        learnerId: "student",
        row,
        attempt: 1,
        submissionId: result.submissionId,
        title: check.title,
        responses,
      });
    const before = structuredClone(rows.activity_submissions![0]);
    for (const incomplete of [
      base,
      all.slice(0, -1),
      [...base, pick(check.step)],
      [...all, pick(extra.retry)],
      [...first, pick(check.returnTask), pick(extra.step)],
      [...base, { prompt: extra.step.prompt, choice: "Not a choice" }],
    ]) {
      expect(await share(incomplete)).toBeNull();
      expect(rows.activity_submissions![0]).toEqual(before);
    }
    const saved = await share(all);
    expect(saved.responses).toEqual(
      all.map((r, index) => ({
        ...r,
        stage:
          index === 0 || index === base.length
            ? "step"
            : index === first.length
              ? "returnTask"
              : "retry",
        ...(index === base.length ? { earlierLesson: extra.earlierLesson } : {}),
        correct:
          index !== first.length &&
          !(index === 0 && retryFirst) &&
          !(index === base.length && retryNext),
      })),
    );
    expect(await share(all)).toEqual(saved);
    expect(rows.activity_submissions![0]).toEqual({ ...before, precalcSharedSteps: [saved] });
    expect((await read(row)).last.sharedSteps).toEqual([saved]);
    const teacher = await run(getTeacherData, {
      teacherId: "teacher",
      view: "review",
      reviewIds: ["student"],
    });
    expect(teacher.students[0].submissions[0].transferReview.sharedSteps).toEqual([saved]);
    expect(rows.learning_evidence).toEqual([]);
    expect(rows.srs_cards).toEqual([]);
  },
);

it("shows the original six polar answers to both readers and requires new graph work", async () => {
  const { seed, submit, read, rows, run, history } = setup();
  await seed();
  const full = attemptAnswers(925, 1, "ray");
  const old = Object.fromEntries(
    Object.entries(full).filter(([id]) => !["r1", "r2", "r3"].includes(id)),
  );
  expect(await submit(925, 1, old)).toBeNull();
  const graded = await submit(925, 1, full);
  expect(graded).toMatchObject({ score: 8, maxScore: 9, missed: ["ray"] });
  const saved = rows.activity_submissions![0]!;
  saved.score = 5;
  saved.maxScore = 6;
  saved.submissionData.parts.splice(2, 3);
  saved.submissionData.answers = old;
  const last = (await read(925)).last;
  expect(last.review.parts.map((p: { id: string }) => p.id)).toEqual(Object.keys(old));
  expect(last.review.prompt).toContain("Use a table");
  expect(last.feedback).toEqual(graded.feedback);
  expect(await submit(925, 1, old)).toEqual(last);
  const teacher = await run(getTeacherData, {
    teacherId: "teacher",
    view: "review",
    reviewIds: ["student"],
  });
  const review = teacher.students[0].submissions[0].transferReview;
  expect(review.prompt).toBe(last.review.prompt);
  expect(review.parts).toHaveLength(6);
  expect((await history()).invalid).toBe(0);
  expect(await submit(925, 2, old)).toBeNull();
  const missed = await submit(925, 2, attemptAnswers(925, 2, "r2"));
  expect(missed).toMatchObject({ score: 8, maxScore: 9, missed: ["r2"] });
  expect((await read(925)).last).toEqual(missed);
  expect((await history()).invalid).toBe(0);
});

it("keeps progress on the two polar rays separate on save, reload, teacher review and repeats", async () => {
  const { seed, submit, read, rows, history } = setup();
  await seed();
  for (let n = 1; n <= 7; n++) await submit(925, n, attemptAnswers(925, n));
  const miss = await submit(925, 8, attemptAnswers(925, 8, "ray"));
  expect(miss).toMatchObject({ score: 8, maxScore: 9, missed: ["ray"] });
  const original = structuredClone(rows.activity_submissions!);
  for (let n = 9; n <= 15; n++) {
    const result = await submit(925, n, attemptAnswers(925, n));
    expect(result.stepProgress).toEqual([
      expect.objectContaining({
        title: "Locate a negative radius on the opposite ray",
        missedAt: 8,
        correct: 0,
      }),
    ]);
    expect((await read(925)).last).toEqual(result);
    expect((await history()).page[0].stepProgress).toEqual(result.stepProgress);
  }
  expect(rows.activity_submissions!.slice(0, 8)).toEqual(original);
  expect(rows.learning_evidence).toEqual([]);
});

it("keeps earlier shared polar work and counts corrections only for the sign checked", async () => {
  const { seed, submit, read, rows, run, history } = setup();
  await seed();
  for (let n = 1; n <= 8; n++)
    await submit(925, n, attemptAnswers(925, n, ...(n === 6 ? ["ray"] : [])));
  const miss = await submit(925, 9, attemptAnswers(925, 9, "ray"));
  const [negative] = recoveryChecks(925, ["ray"], 8);
  const [positive] = recoveryChecks(925, ["ray"], 9);
  const previous = {
    title: negative.title,
    earlierLesson: negative.earlierLesson,
    responses: (["step", "returnTask"] as const).map((stage) => ({
      stage,
      prompt: negative[stage].prompt,
      choice: negative[stage].answer,
      correct: true,
    })),
  };
  rows.activity_submissions![8].precalcSharedSteps = [previous];
  const share = (check: typeof positive) =>
    run(shareTransferSteps, {
      row: 925,
      attempt: 9,
      learnerId: "student",
      submissionId: miss.submissionId,
      title: check.title,
      responses: [check.step, check.returnTask].map(({ prompt, answer }) => ({
        prompt,
        choice: answer,
      })),
    });
  expect(await share(negative)).toBeNull();
  const saved = await share(positive);
  expect(saved.title).toMatch(/positive radius/);
  expect((await read(925)).last).toMatchObject({ score: 8, sharedSteps: [previous, saved] });
  expect((await history()).page[0].sharedSteps).toEqual([previous, saved]);
  for (let n = 10; n <= 13; n++) {
    const result = await submit(925, n, attemptAnswers(925, n));
    expect(result.stepProgress).toEqual([
      expect.objectContaining({ title: negative.title, missedAt: 6, correct: 2 }),
      expect.objectContaining({ title: positive.title, missedAt: 9, correct: Math.min(n - 9, 3) }),
    ]);
  }
  expect((await read(925)).last.stepProgress).toEqual((await history()).page[0].stepProgress);
});

it("counts products and cross terms separately after the leading powers cancel", async () => {
  const { seed, submit, read, history, run } = setup();
  await seed();
  const cross = "Combine the cross terms in a product";
  const product = "Multiply the constants of two linear factors";
  await submitAt(submit, 868, 1, "coefficient");
  const second = await submitAt(submit, 868, 2, "coefficient");
  expect(second.stepProgress).toMatchObject([
    { title: cross, missedAt: 1, correct: 0 },
    { title: product, missedAt: 2, correct: 0 },
  ]);
  for (let attempt = 3; attempt <= 11; attempt++) {
    const result = await submitAt(submit, 868, attempt);
    const products = Math.floor((attempt - 2) / 3);
    expect(result.stepProgress).toMatchObject([
      { title: cross, correct: Math.min(attempt - 2 - products, 3) },
      { title: product, correct: products },
    ]);
    if (attempt === 4) {
      const dashboard = await run(getDashboardData, {
        userId: "student",
        includeSkillChecks: true,
      });
      expect(dashboard.transferSteps[0].steps).toMatchObject([
        { title: cross, onNextQuestion: false },
        { title: product, onNextQuestion: true },
      ]);
    }
  }
  expect((await read(868)).last.stepProgress).toEqual((await history()).page[0].stepProgress);
});

it("keeps the coefficient point without confirming a product when the degree is wrong", async () => {
  const { seed, submit } = setup();
  await seed();
  await submitAt(submit, 868, 1);
  await submitAt(submit, 868, 2, "coefficient");
  await submitAt(submit, 868, 3);
  await submitAt(submit, 868, 4);
  const fifth = await submitAt(submit, 868, 5, "degree");
  expect(fifth.score).toBe(1);
  expect(fifth.stepProgress).toContainEqual(
    expect.objectContaining({ partId: "coefficient", missedAt: 2, correct: 0 }),
  );
});

it("keeps earlier shared work and counts only new parabola heights after a missed k", async () => {
  const { seed, submit, rows, read, history, run } = setup();
  await seed();
  for (let n = 1; n <= 2; n++) await submit(932, n, attemptAnswers(932, n));
  const miss = await submit(932, 3, attemptAnswers(932, 3, "k"));
  expect(miss.missed).toEqual(["k"]);
  const [center] = recoveryChecks(932, ["k"], 2);
  const [height] = recoveryChecks(932, ["k"], 3);
  const previous = {
    title: center.title,
    earlierLesson: center.earlierLesson,
    responses: (["step", "returnTask"] as const).map((stage) => ({
      stage,
      prompt: center[stage].prompt,
      choice: center[stage].answer,
      correct: true,
    })),
  };
  rows.activity_submissions![2].precalcSharedSteps = [previous];
  const share = (check: typeof height) =>
    run(shareTransferSteps, {
      row: 932,
      attempt: 3,
      learnerId: "student",
      submissionId: miss.submissionId,
      title: check.title,
      responses: [check.step, check.returnTask].map(({ prompt, answer }) => ({
        prompt,
        choice: answer,
      })),
    });
  expect(await share(center)).toBeNull();
  const saved = await share(height);
  expect(saved.title).toMatch(/vertex/i);
  expect((await read(932)).last).toMatchObject({ score: 4, sharedSteps: [previous, saved] });
  expect((await history()).page[0].sharedSteps).toEqual([previous, saved]);
  for (let n = 4; n <= 15; n++) {
    const result = await submit(932, n, attemptAnswers(932, n));
    expect(result.stepProgress).toEqual([
      expect.objectContaining({
        title: height.title,
        missedAt: 3,
        correct: n < 7 ? 0 : n < 11 ? 1 : 2,
      }),
    ]);
  }
  expect((await read(932)).last.stepProgress).toEqual((await history()).page[0].stepProgress);
  expect(rows.learning_evidence).toEqual([]);
});

it.each([
  [911, "axis"],
  [942, "axes"],
] as const)("counts only matching rays in Topic 3.2 check %i", async (row, part) => {
  const { seed, run, submit, read, history } = setup();
  await seed();
  const dashboard = async () =>
    (await run(getDashboardData, { userId: "student", includeSkillChecks: true })).transferSteps;
  const vertical = "Find the slope of a vertical ray";
  const horizontal = "Find the slope of a horizontal ray";
  await submitAt(submit, row, 1, part);
  const second = await submitAt(submit, row, 2);
  expect(second.score).toBe(second.maxScore);
  expect(second.stepProgress).toEqual([
    expect.objectContaining({ title: vertical, missedAt: 1, correct: 0 }),
  ]);
  await submitAt(submit, row, 3);
  expect((await dashboard())[0].steps).toMatchObject([
    { title: vertical, correct: 1, onNextQuestion: false },
  ]);
  await submitAt(submit, row, 4, part);
  for (const attempt of [5, 6, 7, 8, 9, 10]) {
    const saved = await submitAt(submit, row, attempt);
    expect(saved.stepProgress).toMatchObject([
      { title: vertical, missedAt: 1, correct: Math.min(Math.floor((attempt - 1) / 2), 3) },
      { title: horizontal, missedAt: 4, correct: Math.floor((attempt - 4) / 2) },
    ]);
    expect((await read(row)).last).toEqual(saved);
    expect((await history()).page[0].stepProgress).toEqual(saved.stepProgress);
    if (attempt === 5)
      expect((await dashboard())[0].steps).toMatchObject([
        { title: vertical, correct: 2, onNextQuestion: false },
        { title: horizontal, correct: 0, onNextQuestion: true },
      ]);
  }
  expect(await dashboard()).toEqual([]);
});

it("counts only the matching reference angle toward a missed special triangle leg", async () => {
  const { seed, submit, read, history, run } = setup();
  await seed();
  const title = (degrees: number) => "Find the leg opposite " + degrees + "°";
  await submitAt(submit, 913, 1, "leg");
  await submitAt(submit, 913, 2, "leg");
  await submitAt(submit, 913, 3, "leg");
  const counts = [0, 0, 0];
  for (let n = 4; n <= 12; n++) {
    const result = await submitAt(submit, 913, n);
    const index = ["π/6", "π/4", "π/3"].indexOf(String(transferTask(913, n).parts[0].answer));
    counts[index]++;
    expect(result.stepProgress).toMatchObject(
      [30, 45, 60].map((degrees, i) => ({
        title: title(degrees),
        missedAt: i + 1,
        correct: counts[i],
      })),
    );
    if (n === 4) {
      const dashboard = await run(getDashboardData, {
        userId: "student",
        includeSkillChecks: true,
      });
      expect(dashboard.transferSteps[0].steps).toMatchObject(
        [30, 45, 60].map((degrees) => ({
          title: title(degrees),
          onNextQuestion: degrees === 45,
        })),
      );
    }
  }
  expect(counts).toEqual([3, 3, 3]);
  expect((await read(913)).last.stepProgress).toEqual((await history()).page[0].stepProgress);
});
it("retains shared special triangle work while checking only the matching leg with a correct reference angle", async () => {
  const { seed, submit, read, history, rows, run } = setup();
  await seed();
  await submitAt(submit, 913, 1, "leg");
  const saved = rows.activity_submissions![0];
  saved.precalcSharedSteps = [
    {
      title: "Use the side ratios of a special right triangle",
      earlierLesson: "Integrated Math 2, Lesson 4.4",
      responses: [
        {
          stage: "step",
          prompt: "A 30°-60°-90° triangle has hypotenuse 6. How long is the leg opposite 30°?",
          choice: "3",
          correct: true,
        },
        {
          stage: "returnTask",
          prompt: "A right triangle has hypotenuse 10. Find the leg opposite the 60° angle.",
          choice: "5√3",
          correct: true,
        },
      ],
    },
  ];
  const original = structuredClone(saved.precalcSharedSteps);
  expect((await read(913)).last.sharedSteps).toEqual(original);
  const second = await submitAt(submit, 913, 2, "leg");
  const [check] = recoveryChecks(913, ["leg"], 2);
  const shared = await run(shareTransferSteps, {
    learnerId: "student",
    row: 913,
    attempt: 2,
    submissionId: second.submissionId,
    title: check.title,
    responses: [check.step, check.returnTask].map((q) => ({ prompt: q.prompt, choice: q.answer })),
  });
  expect(shared).toMatchObject({ title: "Find the leg opposite 45°" });
  expect((await read(913)).last.sharedSteps).toEqual([shared]);
  await submitAt(submit, 913, 3);
  await submitAt(submit, 913, 4);
  const fifth = await submitAt(submit, 913, 5, "reference");
  expect(fifth).toMatchObject({
    score: 4,
    stepProgress: [{ correct: 0 }, { correct: 0 }, { partId: "reference" }],
  });
  const past = await history();
  expect(past.page[3].sharedSteps).toEqual([shared]);
  expect(past.page[4].sharedSteps).toEqual(original);
});

it("keeps the two binomial terms separate and checks Pascal before advancing a coefficient", async () => {
  const { seed, run, submit, read, history, rows } = setup();
  await seed();
  const answer = (n: number, ...wrong: string[]) => submitAt(submit, 884, n, ...wrong);
  const dashboard = async () =>
    (await run(getDashboardData, { userId: "student", includeSkillChecks: true })).transferSteps;
  const term = (t: number, correct: number) =>
    expect.objectContaining({
      title: "Find the signed coefficient of term " + t,
      partId: "coefficient",
      missedAt: t === 4 ? 1 : 2,
      correct,
    });
  await answer(1, "coefficient");
  await answer(2, "coefficient");
  const first = await answer(3);
  expect(first.stepProgress).toEqual([term(4, 1), term(2, 0)]);
  expect((await dashboard())[0].steps).toMatchObject([
    { correct: 1, onNextQuestion: false },
    { correct: 0, onNextQuestion: true },
  ]);
  await answer(4);
  await answer(5);
  await answer(6);
  const held = await answer(7, "pascal");
  expect(held).toMatchObject({ score: 2, maxScore: 3, missed: ["pascal"] });
  expect(held.stepProgress).toEqual(expect.arrayContaining([term(4, 2), term(2, 2)]));
  expect((await read(884)).last).toEqual(held);
  expect((await history()).page[0].stepProgress).toEqual(held.stepProgress);
  const saved = structuredClone(rows.activity_submissions!);
  expect((await answer(8)).stepProgress).toEqual(expect.arrayContaining([term(4, 2), term(2, 3)]));
  const last = await answer(9);
  expect(last.stepProgress).toEqual(expect.arrayContaining([term(4, 3), term(2, 3)]));
  expect((await history()).page[0].stepProgress).toEqual(last.stepProgress);
  expect(rows.activity_submissions!.slice(0, 7)).toEqual(saved);
});

it("checks each binomial coefficient sum only on its own substitution", async () => {
  const { seed, submit, read, history } = setup();
  await seed();
  const counts = [0, 0];
  for (let n = 1; n <= 10; n++) {
    const alternating = transferTask(884, n).parts[2].answer === "x = −1";
    const miss = n === 1 || n === 3;
    const saved = await submitAt(submit, 884, n, ...(miss ? ["identity"] : []));
    if (n === 1) {
      expect(saved.missed).toEqual(["identity"]);
      expect(saved.stepProgress).toBeUndefined();
      continue;
    }
    if (!miss) counts[alternating ? 0 : 1]++;
    expect(saved.stepProgress).toMatchObject([
      {
        title: "Check the alternating sum of the coefficients",
        missedAt: 1,
        correct: Math.min(3, counts[0]),
      },
      ...(n >= 3
        ? [
            {
              title: "Check the sum of all coefficients",
              missedAt: 3,
              correct: Math.min(3, counts[1]),
            },
          ]
        : []),
    ]);
    expect((await read(884)).last).toEqual(saved);
    expect((await history()).page[0].stepProgress).toEqual(saved.stepProgress);
  }
});
