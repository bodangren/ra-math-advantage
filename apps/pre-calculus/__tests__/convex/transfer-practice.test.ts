import graphs from "@/curriculum/skill-checks/graphs.json";
import zeros from "@/curriculum/skill-checks/zeros.json";
import tails from "@/curriculum/skill-checks/tails.json";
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
  for (let i = 2; i <= 14; i++) {
    if (i === 8) continue;
    rows.lessons!.push({ _id: "lesson" + i, unitNumber: 1, orderIndex: i });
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
      rows.lessons!.push({ _id: lessonId, unitNumber: unit, orderIndex: i });
      rows.lesson_versions!.push({
        _id: "version-" + lessonId,
        lessonId,
        version: 1,
        status: "published",
      });
    }
  for (const unit of [1, 3]) {
    rows.lessons!.push({ _id: "lesson" + unit + "-8", unitNumber: unit, orderIndex: 8 });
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
        covered.add(task.nodeId);
        ids.add(stored.stableActivityId);
      }
      expect(sets.size, String(row)).toBe(12);
      expect(prompts.size, String(row)).toBe(12);
      expect((await read(row)).attempt).toBe(13);
      expect(transferTask(row, 13)).toEqual(transferTask(row, 1));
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
      const original = transferTask(row, transferReview.attempt);
      expect(transferReview.points).toEqual(original.points);
      expect(transferReview.wave).toEqual(original.wave);
      expect(transferReview.semiLog).toEqual(original.semiLog);
      expect(transferReview.prompt).toBe(original.prompt);
      expect(transferReview.curve).toEqual(transferTask(row, transferReview.attempt).curve);
      expect(transferReview.missed).toEqual([parts[transferReview.attempt - 1].id]);
    }
    expect(rows.learning_evidence).toEqual([]);
    expect(rows.srs_cards).toEqual([]);
  }
  expect(count).toBe(541);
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
    const n = Number(q.prompt.match(/centered at θ = (−?\d+)π/)![1].replace("−", "-"));
    const [a, b] = q.prompt
      .match(/α = (−?\d+)π\/(\d+)/)!
      .slice(1)
      .map((x) => Number(x.replace("−", "-")));
    expect(Math.abs(a / b - n)).toBeLessThan(0.5);
    const coords = q.prompt.match(/unit circle point is \(([^,]+), ([^)]+)\)/)!.slice(1);
    for (const [i, c] of coords.entries()) {
      const magnitude = Number(c.replace("−", "").replace("√", "").split("/")[0]);
      const coordinate = ((c.startsWith("−") ? -1 : 1) * Math.sqrt(magnitude)) / 2;
      expect(coordinate).toBeCloseTo((i ? Math.sin : Math.cos)((a / b) * Math.PI), 10);
    }
    const slope = Math.tan((a / b) * Math.PI);
    const value = Math.abs(slope) > 1.5 ? "√3" : Math.abs(slope) < 0.75 ? "√3/3" : "1";
    const right = q.prompt.includes("right endpoint");
    const answers = {
      slope: (slope < 0 ? "−" : "") + value,
      axes: q.prompt.includes("vertical ray first") ? "Undefined, then 0" : "0, then undefined",
      left: 2 * n - 1 + "/2",
      right: 2 * n + 1 + "/2",
      limit: right ? "+∞" : "−∞",
      adjacent: String(n + (q.prompt.includes("next branch to the right") ? 1 : -1)),
    };
    seen.add(JSON.stringify(answers));
    const score = await submit(919, attempt, answers);
    expect(score, q.prompt).toMatchObject({ score: 6, maxScore: 6, missed: [] });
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
