import { expect, it } from "vitest";
import { generateTopic12TableAverageRateChoice } from "@math-platform/math-content/knowledge-space";
import { seedTransferPractice } from "@/convex/seed/precalc/index";
import { getDashboardData } from "@/convex/precalc/student";
import { practiceSeed } from "@/lib/precalc/practice/independent-form";
import { getLesson, getLessons } from "@/convex/precalc/course";
import {
  createTopic12TableAverageRateSubmission,
  createTopic15RealZerosAndMultiplicitiesSubmission,
} from "@/convex/precalc/activities";
import { seedLesson1_1 } from "@/convex/seed/precalc/seed_lesson_1_1";
import { seedLesson1_2 } from "@/convex/seed/precalc/seed_lesson_1_2";
import { seedLesson1_3 } from "@/convex/seed/precalc/seed_lesson_1_3";
import { seedLesson1_4 } from "@/convex/seed/precalc/seed_lesson_1_4";
import { seedLesson1_5 } from "@/convex/seed/precalc/seed_lesson_1_5";
import { seedLesson1_6 } from "@/convex/seed/precalc/seed_lesson_1_6";
import projection from "@/curriculum/precalc/skill-graph/projection/practice-v1-activity-map.json";
import {
  PRECALCULUS_LEARNING_EVIDENCE_PILOT_NODE_IDS as nodes,
  PRECALCULUS_PILOT_NODE_ID,
  PRECALCULUS_TOPIC_12_NODE_ID as node,
  PRECALCULUS_TOPIC_15_REAL_ZEROS_AND_MULTIPLICITIES_NODE_ID as zerosNode,
  PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_NODE_ID as endBehavior,
} from "@/lib/precalc/learning-evidence/precalc-pilot";
import { topic11Db } from "./topic11Db";
import { createHarness } from "./seed/lesson-seed-harness";

async function setup() {
  const { ctx, rows } = topic11Db();
  const seed = createHarness();
  for (const lesson of [
    seedLesson1_1,
    seedLesson1_2,
    seedLesson1_3,
    seedLesson1_4,
    seedLesson1_5,
    seedLesson1_6,
  ])
    await Reflect.get(lesson, "_handler")({ db: seed.db }, {});
  Object.assign(rows, seed.rows);
  rows.class_enrollments![0]!.updatedAt = 1;
  const read = () => Reflect.get(getDashboardData, "_handler")(ctx, { userId: "student" });
  const independent = node + ".independent_practice";
  const activity = rows.activities!.find((a) => a.stableActivityId === independent)!;
  const submit = async (correct: boolean, mode = "independent_practice", alternate = false) => {
    const activityId = node + "." + mode;
    const answer = generateTopic12TableAverageRateChoice(
      practiceSeed(activityId, mode === "guided_practice" ? 1 : 2, alternate),
    ).correctOptionId;
    const option = correct ? answer : answer === "A" ? "B" : "A";
    const answers = { selectedOptionId: option };
    return Reflect.get(createTopic12TableAverageRateSubmission, "_handler")(ctx, {
      userId: "student",
      activityId,
      idempotencyKey: mode + "-" + rows.activity_submissions!.length,
      ...(alternate && { alternate: true }),
      submissionData: {
        activityId,
        mode,
        contractVersion: "practice.v1",
        attemptNumber: 1,
        status: "submitted",
        submittedAt: new Date().toISOString(),
        answers,
        parts: [{ partId: "selectedOptionId", rawAnswer: option }],
      },
    });
  };
  return { read, rows, activity, submit, ctx };
}

it("resumes the first active assignment and reports only the latest current reflection", async () => {
  const { ctx, rows } = await setup();
  const list = () => Reflect.get(getLessons, "_handler")(ctx, { learnerId: "student", asOf: 100 });
  const assigned = rows.lessons!.find((row) => row.orderIndex === 3)!;
  rows.class_lessons = [
    { _id: "assigned", classId: "class", lessonId: assigned._id, assignedAt: 1 },
  ];
  const current = rows.lesson_versions!.find((v) => v.lessonId === assigned._id)!;
  const phase = rows.phase_versions!.find(
    (p) => p.lessonVersionId === current._id && p.phaseNumber === 7,
  )!;
  const attempt = {
    learnerId: "student",
    phaseId: phase._id,
    response: "My reflection",
    createdAt: 2,
  };
  rows.lesson_responses = [
    { ...attempt, learnerId: "other" },
    { ...attempt, phaseId: "old" },
  ];
  expect((await list())[2]).toMatchObject({
    topic: "1.3",
    reflection: "Not started",
    resume: true,
  });
  rows.classes![0]!.archived = true;
  expect((await list())[0]).toMatchObject({ topic: "1.1", resume: true });
  rows.classes![0]!.archived = false;
  rows.lesson_responses.push({ ...attempt, score: 0, maxScore: 2 });
  expect((await list())[2]).toMatchObject({ reflection: "Reviewed", resume: false });
  rows.lesson_responses.push(attempt);
  expect((await list())[2]).toMatchObject({ reflection: "Submitted", resume: false });
  rows.lesson_responses.push({ ...attempt, score: 4, maxScore: 2 });
  expect((await list())[2].reflection).toBe("Submitted");
  rows.lesson_versions!.push({ ...current, _id: "new", version: current.version + 1 });
  expect((await list())[2]).toMatchObject({ reflection: "Not started", resume: true });
  expect(rows.learning_evidence).toHaveLength(0);
});

it("resumes a new class assignment without losing the earlier reflection or its grade", async () => {
  const { ctx, read, rows } = await setup();
  const list = () => Reflect.get(getLessons, "_handler")(ctx, { learnerId: "student", asOf: 100 });
  const lessonId = rows.lessons!.find((row) => row.orderIndex === 3)!._id;
  const version = rows.lesson_versions!.find((v) => v.lessonId === lessonId)!;
  const phaseId = rows.phase_versions!.find(
    (row) => row.lessonVersionId === version._id && row.phaseNumber === 7,
  )!._id;
  rows.classes!.push({ ...rows.classes![0], _id: "second", name: "Afternoon" });
  const later = {
    ...rows.class_enrollments![0],
    _id: "new",
    classId: "second",
    enrolledAt: 1,
    updatedAt: 1,
  };
  rows.class_enrollments!.push(later);
  const assigned = { _id: "b", classId: "second", lessonId, assignedAt: 30 };
  rows.class_lessons = [{ _id: "a", classId: "class", lessonId, assignedAt: 20 }, assigned];
  const response = { learnerId: "student", phaseId, response: "My reflection", createdAt: 20 };
  rows.lesson_responses = [response];
  expect((await list())[2]).toMatchObject({ topic: "1.3", reflection: "Submitted", resume: true });
  const graded = { ...response, score: 1, maxScore: 2, gradedAt: 50 };
  rows.lesson_responses = [graded];
  const before = structuredClone(graded);
  for (const [assignedAt, enrolledAt, updatedAt] of [
    [30, 1, 1],
    [1, 30, 30],
    [1, 1, 30],
  ]) {
    Object.assign(assigned, { assignedAt });
    Object.assign(later, { enrolledAt, updatedAt });
    expect((await read()).assignments).toMatchObject([
      { id: "a", hasReflection: true },
      { id: "b", hasReflection: false, earlierReflection: true },
    ]);
    expect((await list())[2]).toMatchObject({ reflection: "Reviewed", resume: true });
  }
  rows.lesson_responses.push({ ...response, createdAt: 30 });
  const current = (await read()).assignments;
  expect(current).toMatchObject([{ hasReflection: true }, { hasReflection: true }]);
  expect(current[1]).not.toHaveProperty("earlierReflection");
  expect((await list())[2]).toMatchObject({ reflection: "Submitted", resume: false });
  expect(graded).toEqual(before);
});

it("ignores invalid and future dates for assignments, enrollments and reflections", async () => {
  const { read, rows } = await setup();
  const lessonId = rows.lessons!.find((row) => row.orderIndex === 1)!._id;
  const version = rows.lesson_versions!.find((v) => v.lessonId === lessonId)!;
  const phaseId = rows.phase_versions!.find(
    (row) => row.lessonVersionId === version._id && row.phaseNumber === 7,
  )!._id;
  const assigned = { _id: "a", classId: "class", lessonId, assignedAt: 1 };
  rows.class_lessons = [assigned];
  const enrollment = rows.class_enrollments![0]!;
  for (const invalid of [0, Number.NaN, 1.5, Number.MAX_SAFE_INTEGER]) {
    assigned.assignedAt = invalid;
    expect((await read()).assignments).toEqual([]);
    assigned.assignedAt = 1;
    enrollment.enrolledAt = invalid;
    expect((await read()).assignments).toEqual([]);
    enrollment.enrolledAt = 1;
    enrollment.updatedAt = invalid;
    expect((await read()).assignments).toEqual([]);
    enrollment.updatedAt = 1;
    rows.lesson_responses = [
      { learnerId: "student", phaseId, response: "My reflection", createdAt: invalid },
    ];
    expect(await read()).toMatchObject({
      assignments: [{ hasReflection: false }],
      firstUnfinished: { topic: "1.1" },
    });
    expect((await read()).assignments[0]).not.toHaveProperty("earlierReflection");
  }
});

it("uses published numeric neighbors across units even without an assignment", async () => {
  const { ctx, rows } = await setup();
  rows.class_enrollments = [];
  rows.lessons![0]!.orderIndex = 10;
  rows.lessons![1]!.unitNumber = 2;
  const draft = rows.lessons![5]!;
  for (const version of rows.lesson_versions!)
    if (version.lessonId === draft._id) version.status = "draft";
  const open = (unit: number, topic: number) =>
    Reflect.get(getLesson, "_handler")(ctx, { learnerId: "student", unit, topic });
  expect(await open(1, 10)).toMatchObject({ previousTopic: "1.5", nextTopic: "2.2" });
  expect(await open(1, 3)).toMatchObject({ previousTopic: null, nextTopic: "1.4" });
  expect(await open(2, 2)).toMatchObject({ previousTopic: "1.10", nextTopic: null });
  expect(await open(1, 6)).toBeNull();
});

it("uses only an active assignment and a current reflection from the signed-in learner", async () => {
  const { read, rows } = await setup();
  const first = rows.lessons!.find((l) => l.orderIndex === 1)!;
  const current = rows.lesson_versions!.find((v) => v.lessonId === first._id)!;
  current.title = "Published title";
  const phases = rows.phase_versions!.filter((p) => p.lessonVersionId === current._id);
  const reflection = phases.find((p) => p.phaseNumber === 7)!;
  rows.classes![0]!.name = "AP";
  rows.class_lessons = [{ _id: "assigned", classId: "class", lessonId: first._id, assignedAt: 1 }];
  const response = {
    learnerId: "student",
    phaseId: reflection._id,
    response: "My work",
    createdAt: 2,
  };
  rows.lesson_responses = [
    { ...response, learnerId: "other" },
    { ...response, phaseId: phases.find((p) => p.phaseNumber === 6)!._id },
    { ...response, response: "   " },
  ];
  const assignment = { id: "assigned", topic: "1.1", title: current.title, className: "AP" };
  expect(await read()).toMatchObject({
    assignments: [{ ...assignment, hasReflection: false }],
    firstUnfinished: { topic: "1.1", title: current.title },
  });
  rows.lesson_responses.push(response);
  expect(await read()).toMatchObject({
    assignments: [{ ...assignment, hasReflection: true }],
    firstUnfinished: { topic: "1.2" },
  });
  rows.phase_versions!.push({ ...reflection, _id: "duplicate" });
  expect((await read()).assignments[0].hasReflection).toBe(false);
  rows.phase_versions!.pop();
  const newer = { ...current, _id: "newer", version: current.version + 1, title: "New" };
  rows.lesson_versions!.push(newer);
  expect((await read()).assignments).toEqual([
    { ...assignment, title: "New", hasReflection: false },
  ]);
  rows.lesson_versions!.push({ ...newer, _id: "ambiguous" });
  expect(await read()).toMatchObject({ assignments: [], firstUnfinished: { topic: "1.2" } });
  expect(rows.learning_evidence).toHaveLength(0);
});

it("orders published topics numerically and omits draft, duplicate and archived lessons", async () => {
  const { read, rows } = await setup();
  const first = rows.lessons!.find((l) => l.orderIndex === 1)!;
  first.orderIndex = 10;
  const second = rows.lessons!.find((l) => l.orderIndex === 2)!;
  rows.class_lessons = [{ _id: "assigned", classId: "class", lessonId: second._id, assignedAt: 1 }];
  expect((await read()).firstUnfinished.topic).toBe("1.2");
  rows.lessons!.push({ ...second, _id: "duplicate" });
  expect(await read()).toMatchObject({ assignments: [], firstUnfinished: { topic: "1.3" } });
  rows.lessons!.pop();
  for (const v of rows.lesson_versions!)
    v.status = v.lessonId === second._id ? "draft" : "archived";
  expect(await read()).toMatchObject({ assignments: [], firstUnfinished: null });
});

it("finds older reflections after later revisions without granting completion or mastery", async () => {
  const { read, rows } = await setup();
  const reflections = rows.phase_versions!.filter((p) => p.phaseNumber === 7);
  const reflection = reflections[0]!;
  rows.lesson_responses = reflections.map((p) => ({
    learnerId: "student",
    phaseId: p._id,
    response: "What I learned",
    createdAt: 2,
  }));
  for (let i = 0; i < 251; i++) {
    rows.lesson_responses.push({
      learnerId: "student",
      phaseId: reflections[1]!._id,
      response: "Revision " + i,
      createdAt: 3 + i,
    });
  }
  const version = rows.lesson_versions!.find((v) => v._id === reflection.lessonVersionId)!;
  rows.lesson_versions!.push({
    ...version,
    _id: "draft",
    version: version.version + 1,
    status: "draft",
  });
  const before = structuredClone(rows);
  expect((await read()).firstUnfinished).toBeNull();
  expect(rows).toEqual(before);
  reflection.phaseType = "assessment";
  expect((await read()).firstUnfinished.topic).toBe("1.1");
});

it("keeps the published lesson available after its class closes", async () => {
  const { read, rows } = await setup();
  rows.class_lessons = [
    { _id: "assigned", classId: "class", lessonId: rows.lessons![0]!._id, assignedAt: 1 },
  ];
  expect((await read()).assignments).toHaveLength(1);
  rows.class_enrollments![0]!.status = "inactive";
  expect(await read()).toMatchObject({ assignments: [], firstUnfinished: { topic: "1.1" } });
  rows.class_enrollments![0]!.status = "active";
  rows.classes![0]!.archived = true;
  expect(await read()).toMatchObject({ assignments: [], firstUnfinished: { topic: "1.1" } });
});

it("keeps a due AP review after 100 earlier reviews in another course", async () => {
  const { read, rows } = await setup();
  rows.srs_cards = [
    ...Array.from({ length: 100 }, (_, i) => ({
      _id: `im3-${i}`,
      studentId: "student",
      objectiveId: `math.im3.skill.${i}`,
      variantKey: `math.im3.skill.${i}.independent_practice`,
      dueDate: "2025-01-01T00:00:00.000Z",
    })),
    {
      _id: "ap",
      studentId: "student",
      objectiveId: PRECALCULUS_PILOT_NODE_ID,
      variantKey: PRECALCULUS_PILOT_NODE_ID + ".independent_practice",
      dueDate: "2025-01-02T00:00:00.000Z",
    },
  ];
  expect((await read()).dueReviews).toMatchObject([
    { id: "ap", topic: "1.1", mode: "independent_practice", canUpdate: true },
  ]);
  const guided = {
    studentId: "student",
    objectiveId: node,
    problemFamilyId: node + ".guided_practice",
  };
  rows.srs_cards.push(
    { ...guided, _id: "later", dueDate: "2025-01-03T00:00:00.000Z" },
    { ...guided, _id: "future", dueDate: "2099-01-01T00:00:00.000Z" },
  );
  expect((await read()).dueReviews).toMatchObject([
    { id: "ap", canUpdate: true },
    { id: "later", topic: "1.2", canUpdate: false },
  ]);
});

it.each([
  ["missing", {}],
  ["conflicting", { variantKey: node + ".guided_practice", problemFamilyId: "other" }],
] as const)("skips a due card with a %s practice identity", async (_, identity) => {
  const { read, rows } = await setup();
  const card = { studentId: "student", objectiveId: node, dueDate: "2025-01-01T00:00:00.000Z" };
  rows.srs_cards = [
    { ...card, _id: "invalid", ...identity },
    { ...card, _id: "valid", legacyProblemFamilyId: node + ".independent_practice" },
  ];
  const before = structuredClone(rows.srs_cards);
  expect((await read()).dueReviews).toMatchObject([{ id: "valid", canUpdate: false }]);
  expect(rows.srs_cards).toEqual(before);
});

it("routes only due reviews of known families to their own published topics in due order", async () => {
  const { read, rows } = await setup();
  const card = {
    studentId: "student",
    objectiveId: node,
    problemFamilyId: node + ".guided_practice",
    dueDate: "2026-01-02T00:00:00.000Z",
  };
  const earlier = {
    ...card,
    objectiveId: endBehavior,
    problemFamilyId: endBehavior + ".independent_practice",
    dueDate: "2026-01-01T00:00:00.000Z",
  };
  rows.srs_cards = [
    { ...card, _id: "guided" },
    { ...earlier, _id: "independent" },
    { ...card, _id: "wrong learner", studentId: "other" },
    { ...card, _id: "future", dueDate: "2099-01-01T00:00:00.000Z" },
    { ...card, _id: "invalid", dueDate: "" },
    { ...card, _id: "mismatch", problemFamilyId: zerosNode + ".guided_practice" },
    { ...card, _id: "worked", problemFamilyId: node + ".worked_example" },
    { ...card, _id: "unknown", objectiveId: "unknown", problemFamilyId: "unknown.guided_practice" },
  ];
  expect((await read()).dueReviews).toEqual([
    {
      id: "independent",
      canUpdate: false,
      nodeId: endBehavior,
      title: expect.any(String),
      mode: "independent_practice",
      topic: "1.6",
      dueDate: earlier.dueDate,
    },
    {
      id: "guided",
      canUpdate: false,
      nodeId: node,
      title: expect.any(String),
      mode: "guided_practice",
      topic: "1.2",
      dueDate: card.dueDate,
    },
  ]);
  const row = projection.activities.find((r) => r.stableActivityId === earlier.problemFamilyId)!;
  const original = row.srsEligible;
  try {
    row.srsEligible = true;
    expect((await read()).dueReviews).toMatchObject([
      { id: "independent", canUpdate: true },
      { id: "guided", canUpdate: false },
    ]);
  } finally {
    row.srsEligible = original;
  }
  const target = rows.lessons!.find((l) => l.orderIndex === 6)!;
  rows.lesson_versions!.find((v) => v.lessonId === target._id)!.status = "draft";
  expect((await read()).dueReviews).toMatchObject([{ topic: "1.2" }]);
});

function setTime(row: ReturnType<typeof topic11Db>["rows"][string][number], at: number) {
  row.submittedAt = at;
  row.gradedAt = at;
  row.submissionData.submittedAt = new Date(at).toISOString();
}

it("uses the latest Independent submission time and suppresses ties", async () => {
  const { rows, read, submit } = await setup();
  await submit(false);
  await submit(true);
  const [miss, correct] = rows.activity_submissions!;
  setTime(miss!, 1000);
  setTime(correct!, 2000);
  rows.activity_submissions!.reverse();
  expect((await read()).independentMisses).toEqual([]);
  setTime(correct!, 1000);
  expect((await read()).independentMisses).toEqual([]);
  setTime(correct!, 500);
  expect((await read()).independentMisses).toHaveLength(1);
  correct!.submittedAt = 0;
  expect((await read()).independentMisses).toEqual([]);
});

it("keeps a regular miss on the dashboard after Form B success and reopens the regular exercise", async () => {
  const { rows, read, submit, ctx } = await setup();
  const attempts = rows.activity_submissions!;
  const save = async (correct: boolean, alternate = false) => {
    const result = await submit(correct, "independent_practice", alternate);
    expect(result.score).toBe(Number(correct));
    setTime(attempts.at(-1)!, attempts.length * 1000);
  };
  await save(false);
  const original = (await read()).independentMisses;
  expect(original).toMatchObject([{ nodeId: node, attempt: 1, score: 0 }]);
  await save(true, true);
  expect((await read()).independentMisses).toEqual(original);
  const lesson = await Reflect.get(getDashboardData, "_handler")(ctx, {
    userId: "student",
    lessonTopic: "1.2",
  });
  expect(lesson.independentMisses).toEqual([]);
  await save(false, true);
  expect((await read()).independentMisses).toMatchObject([{ attempt: 3, alternate: true }]);
  await save(true, true);
  expect((await read()).independentMisses).toEqual(original);
  await save(true);
  await save(true, true);
  expect((await read()).independentMisses).toEqual([]);
  expect(rows.learning_evidence).toHaveLength(0);
});

it("requires both the regular miss and the full Form B score to be valid and unambiguous", async () => {
  const { rows, read, submit } = await setup();
  await submit(false);
  await submit(true, "independent_practice", true);
  const attempts = rows.activity_submissions!;
  const regular = attempts[0]!;
  const alternate = attempts[1]!;
  setTime(regular, 1000);
  setTime(alternate, 2000);
  expect((await read()).independentMisses).toHaveLength(1);
  for (const item of [regular, alternate]) {
    for (const change of [{ activityId: "stale" }, { gradedAt: 0 }, { submissionData: {} }]) {
      const saved = { ...item };
      Object.assign(item, change);
      expect((await read()).independentMisses).toEqual([]);
      Object.assign(item, saved);
    }
    attempts.push({ ...item, _id: "tie" });
    expect((await read()).independentMisses).toEqual([]);
    attempts.pop();
  }
  attempts.shift();
  expect((await read()).independentMisses).toEqual([]);
});

it("checks every raw answer against the saved response before restoring a miss", async () => {
  const { rows, read, submit } = await setup();
  await submit(false);
  const data = rows.activity_submissions![0]!.submissionData;
  const answers = data.answers;
  for (const bad of [undefined, {}, { selectedOptionId: "other" }, { ...answers, extra: "A" }]) {
    data.answers = bad;
    expect((await read()).independentMisses).toEqual([]);
  }
  data.answers = answers;
  delete data.parts[0].rawAnswer;
  expect((await read()).independentMisses).toEqual([]);
});

it("matches stored zero and multiplicity pairs by value and preserves their order", async () => {
  const { ctx, rows, read } = await setup();
  const activityId = zerosNode + ".independent_practice";
  const answers = {
    a: [
      { zero: 98, multiplicity: 1 },
      { zero: 99, multiplicity: 2 },
    ],
    b: [
      { zero: 96, multiplicity: 1 },
      { zero: 97, multiplicity: 2 },
    ],
  };
  await Reflect.get(createTopic15RealZerosAndMultiplicitiesSubmission, "_handler")(ctx, {
    userId: "student",
    activityId,
    idempotencyKey: "zero-pairs",
    submissionData: {
      activityId,
      mode: "independent_practice",
      contractVersion: "practice.v1",
      attemptNumber: 1,
      status: "submitted",
      submittedAt: new Date().toISOString(),
      answers,
      parts: Object.entries(answers).map(([partId, rawAnswer]) => ({ partId, rawAnswer })),
    },
  });
  const data = rows.activity_submissions![0]!.submissionData;
  data.answers = structuredClone(data.answers);
  expect((await read()).independentMisses).toHaveLength(1);
  data.answers.a.reverse();
  expect((await read()).independentMisses).toEqual([]);
});

it("restores the latest independent miss without treating guided success as a correction", async () => {
  const { read, submit, rows } = await setup();
  const result = await submit(false);
  expect(result.score).toBe(0);
  const wrong = rows.activity_submissions![0]!;
  rows.activity_submissions!.push({
    ...wrong,
    _id: "different learner",
    userId: "other",
    score: 1,
  });
  const guided = await submit(true, "guided_practice");
  expect(guided.score).toBe(1);
  const { independentMisses } = await read();
  expect(independentMisses).toEqual([
    { nodeId: node, attempt: 1, score: 0, maxScore: 1, feedback: result.feedback },
  ]);
  expect((await read()).independentMisses).toEqual(independentMisses);
  expect((await submit(true)).score).toBe(1);
  expect((await read()).independentMisses).toEqual([]);
  expect(rows.learning_evidence).toHaveLength(0);
});

it("accepts only active learners and current, unambiguous published practice", async () => {
  const { read, submit, rows, activity } = await setup();
  await submit(false);
  const attempt = rows.activity_submissions![0]!;
  const version = rows.lesson_versions!.find(
    (v) => v.lessonId === rows.lessons!.find((l) => l.orderIndex === 2)!._id,
  )!;
  for (const [item, changes] of [
    [attempt, { score: -1 }],
    [attempt, { score: 0.5 }],
    [
      attempt,
      {
        submissionData: {
          ...(attempt.submissionData as object),
          parts: [{ partId: "selectedOptionId", isCorrect: true, score: 1, maxScore: 1 }],
        },
      },
    ],
    [attempt, { attemptOrdinal: 3 }],
    [attempt, { maxScore: 2 }],
    [attempt, { userId: "other" }],
    [attempt, { activityId: "other" }],
    [attempt, { gradedAt: undefined }],
    [attempt, { submissionData: {} }],
    [activity, { componentKey: "other" }],
    [activity, { gradingConfig: { variantSeed: 99 } }],
    [activity, { approval: { status: "rejected" } }],
    [version, { status: "draft" }],
  ] as const) {
    const before = { ...item };
    Object.assign(item, changes);
    expect((await read()).independentMisses, JSON.stringify(changes)).toEqual([]);
    Object.assign(item, before);
    if (!("approval" in before)) delete item.approval;
  }
  expect((await read()).independentMisses).toHaveLength(1);
  rows.activities!.push({ ...activity, _id: "duplicate" });
  expect((await read()).independentMisses).toEqual([]);
  rows.auth_credentials!.find((c) => c.profileId === "student")!.isActive = false;
  await expect(read()).rejects.toThrow("Forbidden");
});

it("recognizes every seeded dashboard skill and leaves the selected Topic 1.1 path separate", async () => {
  const { rows, read } = await setup();
  const at = Date.now();
  for (const nodeId of nodes) {
    const stableActivityId = nodeId + ".independent_practice";
    const activity = rows.activities!.find((a) => a.stableActivityId === stableActivityId)!;
    const ids = projection.activities.find((a) => a.stableActivityId === stableActivityId)!
      .gradingConfig.partIds!;
    rows.activity_submissions!.push({
      _id: stableActivityId,
      userId: "student",
      activityId: activity._id,
      stableActivityId,
      attemptOrdinal: 1,
      score: 0,
      maxScore: ids.length,
      masteryContractVersion: "learning-evidence.v1",
      gradedAt: at,
      submittedAt: at,
      createdAt: at,
      updatedAt: at,
      feedback: "Try again.",
      submissionData: {
        contractVersion: "practice.v1",
        mode: "independent_practice",
        status: "graded",
        attemptNumber: 1,
        submittedAt: new Date(at).toISOString(),
        activityId: stableActivityId,
        answers: Object.fromEntries(ids.map((partId) => [partId, "response"])),
        parts: ids.map((partId) => ({
          partId,
          rawAnswer: "response",
          isCorrect: false,
          score: 0,
          maxScore: 1,
        })),
      },
    });
  }
  const result = await read();
  expect(result.independentMisses.map((m: { nodeId: string }) => m.nodeId).sort()).toEqual(
    nodes.filter((id) => id !== PRECALCULUS_PILOT_NODE_ID).sort(),
  );
  // Topic 1.6 returns to the earlier check in 1.4.
  const earlier = rows.lessons!.find((l) => l.orderIndex === 4)!;
  rows.lesson_versions!.find((v) => v.lessonId === earlier._id)!.status = "draft";
  const misses = (await read()).independentMisses;
  expect(
    misses.some((m: { nodeId: string }) => m.nodeId.startsWith("math.precalc.skill.1.6.")),
  ).toBe(false);
  expect(
    misses.some((m: { nodeId: string }) => m.nodeId.startsWith("math.precalc.skill.1.5.")),
  ).toBe(true);
});

it("keeps an AP Independent miss after 100 Integrated Math submissions", async () => {
  const { rows, read, submit } = await setup();
  await submit(false);
  const recent = rows.activity_submissions!;
  for (let i = 0; i < 100; i++)
    recent.push({ _id: "im" + i, userId: "student", activityId: "im3" });
  expect((await read()).independentMisses).toMatchObject([{ nodeId: node, attempt: 1 }]);
  expect(recent[0]!.courseKey).toBe("precalc");
  await submit(true);
  expect((await read()).independentMisses).toEqual([]);
});

it("uses the teacher's 100 most recent AP submissions without reviving an older miss", async () => {
  const { rows, read, submit } = await setup();
  await submit(false);
  for (let i = 0; i < 99; i++)
    rows.activity_submissions!.push({
      _id: "other" + i,
      userId: "student",
      courseKey: "precalc",
      stableActivityId: "other",
    });
  expect((await read()).independentMisses).toHaveLength(1);
  rows.activity_submissions!.push({
    _id: "new",
    userId: "student",
    courseKey: "precalc",
    stableActivityId: "another",
  });
  expect((await read()).independentMisses).toEqual([]);
});

it("offers only published checks with a single usable earlier activity", async () => {
  const { rows, read, ctx } = await setup();
  expect((await read()).earlierCheckRows).toEqual([]);
  await Reflect.get(seedTransferPractice, "_handler")(ctx, {});
  expect((await read()).earlierCheckRows.sort()).toEqual([776, 859, 868]);
  const first = rows.activities!.find((a) => a.props?.row === 859)!;
  const second = rows.activities!.find((a) => a.props?.row === 868)!;
  rows.activities!.push({ ...second, _id: "duplicate" });
  for (const status of ["rejected", "needs_changes"]) {
    first.approval = { status };
    expect((await read()).earlierCheckRows).toEqual([776]);
  }
  const lesson = rows.lessons!.find((l) => l.unitNumber === 1 && l.orderIndex === 5)!;
  for (const version of rows.lesson_versions!) {
    if (version.lessonId === lesson._id) version.status = "draft";
  }
  expect((await read()).earlierCheckRows).toEqual([]);
});

it("reads only the current topic practice when a class reopens a lesson", async () => {
  const { ctx, submit } = await setup();
  await submit(false);
  const query = ctx.db.query.bind(ctx.db);
  const tables = new Set<string>();
  const db = {
    ...ctx.db,
    query(table: Parameters<typeof query>[0]) {
      tables.add(table);
      return query(table);
    },
  };
  const read = (lessonTopic: string) =>
    Reflect.get(getDashboardData, "_handler")({ db }, { userId: "student", lessonTopic });
  expect(await read("1.1")).toEqual({ independentMisses: [], earlierCheckRows: [] });
  expect(tables.has("phase_versions")).toBe(false);
  expect(tables.has("srs_cards")).toBe(false);
  expect(tables.has("lesson_responses")).toBe(false);
  expect(tables.has("class_lessons")).toBe(false);
  expect((await read("1.2")).independentMisses).toMatchObject([{ nodeId: node }]);
});
