// @vitest-environment node
import { checkpointAnswer } from "../helpers/checkpoint-answer";
import { it, expect, vi } from "vitest";
import { database, invoke } from "../helpers/database";
import { getClass } from "../../convex/classes";
import {
  getClassPriorities,
  getGradebook,
  getStudentEvidence,
  reviewCheckpointPaper,
} from "../../convex/teacher";
import { getDashboardData } from "../../convex/student";
import reviews from "../../curriculum/checkpoint-review.json";
import questions from "../../curriculum/questions.json";
import { completePhase, getLesson, submitAnswer, submitReview } from "../../convex/learning";
async function setup() {
  const t = database();
  const user = await t.db.insert("profiles", {
    username: "learner",
    role: "student",
    organizationId: "org1",
  });
  await t.db.insert("auth_credentials", {
    profileId: user,
    username: "learner",
    role: "student",
    organizationId: "org1",
    isActive: true,
  });
  const teacher = await t.db.insert("profiles", {
    username: "teacher",
    role: "teacher",
    organizationId: "org1",
  });
  const teacherCredential = await t.db.insert("auth_credentials", {
    profileId: teacher,
    username: "teacher",
    role: "teacher",
    organizationId: "org1",
    isActive: true,
  });
  const classroom = await t.db.insert("classes", {
    teacherId: teacher,
    name: "First",
    archived: false,
  });
  await t.db.insert("class_enrollments", {
    classId: classroom,
    studentId: user,
    enrolledAt: 0,
    status: "active",
  });
  const lesson = await t.db.insert("lessons", { slug: "module-1-lesson-1" });
  await t.db.insert("class_lessons", { classId: classroom, lessonId: lesson, assignedAt: 0 });
  const version = await t.db.insert("lesson_versions", {
    lessonId: lesson,
    status: "published",
  });
  const first = await t.db.insert("phase_versions", {
    lessonVersionId: version,
    phaseNumber: 1,
  });
  const second = await t.db.insert("phase_versions", {
    lessonVersionId: version,
    phaseNumber: 2,
  });
  const activity = await t.db.insert("activities", {
    componentKey: "im2-question",
    props: {
      kind: "numeric",
      prompt: "Solve 2x + 1 = 11.",
      answer: 5,
      explanation: "Subtract 1, then divide by 2.",
    },
  });
  await t.db.insert("phase_sections", {
    phaseVersionId: second,
    sectionType: "activity",
    content: { activityId: activity },
    sequenceOrder: 1,
  });
  return {
    ...t,
    user,
    first,
    second,
    activity,
    teacherCredential,
    teacher,
    classroom,
    lesson,
    version,
  };
}
it("requires the previous phase and correct server grading before completion", async () => {
  const t = await setup();
  await expect(
    invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.second }),
  ).rejects.toThrow();
  await invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.first });
  const wrong = await invoke(submitAnswer, t.ctx, {
    userId: t.user,
    phaseId: t.second,
    activityId: t.activity,
    answer: "9",
    submissionKey: "attempt-1",
  });
  expect(wrong).toMatchObject({ score: 0, maxScore: 1 });
  await expect(
    invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.second }),
  ).rejects.toThrow();
  const correct = await invoke(submitAnswer, t.ctx, {
    userId: t.user,
    phaseId: t.second,
    activityId: t.activity,
    answer: "10/2",
    submissionKey: "attempt-2",
  });
  expect(correct).toMatchObject({ score: 1, maxScore: 1 });
  await invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.second });
  await invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.second });
  expect(t.tables.student_progress).toHaveLength(2);
});
it("hides missing, draft and unassigned lessons and refuses unassigned writes", async () => {
  const t = await setup();
  const slug = "module-12-lesson-5";
  const read = () => invoke(getLesson, t.ctx, { userId: t.user, slug });
  await expect(read()).resolves.toBeNull();
  t.tables.lessons[0].slug = slug;
  await expect(read()).resolves.toMatchObject({ slug });
  t.tables.lesson_versions[0].status = "draft";
  await expect(read()).resolves.toBeNull();
  t.tables.class_lessons.length = 0;
  await expect(read()).resolves.toBeNull();
  t.tables.lesson_versions[0].status = "published";
  await expect(read()).resolves.toBeNull();
  await expect(invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.first })).rejects.toThrow(
    "not_allowed",
  );
  await expect(
    invoke(submitAnswer, t.ctx, {
      userId: t.user,
      phaseId: t.second,
      activityId: t.activity,
      answer: "5",
      submissionKey: "unassigned",
    }),
  ).rejects.toThrow("not_allowed");
  expect(t.tables.student_progress ?? []).toHaveLength(0);
  expect(t.tables.activity_submissions ?? []).toHaveLength(0);
});
it("does not permit an unenrolled account or an inactive account", async () => {
  const t = await setup();
  const read = () => invoke(getLesson, t.ctx, { userId: t.user, slug: "module-1-lesson-1" });
  t.tables.class_enrollments[0].status = "withdrawn";
  await expect(read()).resolves.toBeNull();
  await expect(
    invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.first }),
  ).rejects.toThrow();
  t.tables.class_enrollments[0].status = "active";
  t.tables.auth_credentials[0].isActive = false;
  await expect(read()).resolves.toBeNull();
  await expect(
    invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.first }),
  ).rejects.toThrow();
});
it("keeps an enrolled student and scores visible when sign-in changes", async () => {
  const t = await setup();
  await t.db.patch(t.lesson, { unitNumber: 1, title: "Lesson 1" });
  await invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.first });
  await invoke(submitAnswer, t.ctx, {
    userId: t.user,
    phaseId: t.second,
    activityId: t.activity,
    answer: "5",
    submissionKey: "saved",
  });
  const room = { teacherId: t.teacher, classId: t.classroom };
  const roster = () => invoke(getClass, t.ctx, room);
  const book = () => invoke(getGradebook, t.ctx, { ...room, unitNumber: 1 });
  const evidence = () => invoke(getStudentEvidence, t.ctx, { ...room, studentId: t.user });
  const before = await Promise.all([roster(), book(), evidence()]);
  const learner = { id: t.user, name: "learner" };
  expect(before[0]).toMatchObject({ students: [learner] });
  expect(before[2]).not.toHaveProperty("signInUnavailable");
  t.tables.auth_credentials[0].isActive = false;
  const saved = { ...learner, signInUnavailable: true };
  await expect(roster()).resolves.toMatchObject({ students: [saved] });
  await expect(book()).resolves.toMatchObject({ students: [{ ...saved, completed: [1] }] });
  await expect(evidence()).resolves.toMatchObject({
    signInUnavailable: true,
    submissions: [{ score: 1, maxScore: 1, canRecordExposure: false }],
  });
  expect(t.tables.class_enrollments[0].status).toBe("active");
  t.tables.auth_credentials[0].isActive = true;
  expect(await Promise.all([roster(), book(), evidence()])).toEqual(before);
  t.tables.class_enrollments[0].status = "withdrawn";
  await expect(roster()).resolves.toMatchObject({ students: [] });
  await expect(book()).resolves.toMatchObject({ students: [] });
  await expect(evidence()).rejects.toThrow("not_allowed");
});
it.each(["missing", "mismatched", "duplicate"])(
  "keeps the roster and refuses entry with a %s student credential",
  async (issue) => {
    const t = await setup();
    const credentials = t.tables.auth_credentials;
    if (issue === "missing") credentials.shift();
    if (issue === "mismatched") credentials[0].username = "other";
    if (issue === "duplicate") await t.db.insert("auth_credentials", { ...credentials[0] });
    await expect(
      invoke(getClass, t.ctx, { teacherId: t.teacher, classId: t.classroom }),
    ).resolves.toMatchObject({
      students: [{ id: t.user, name: "learner", signInUnavailable: true }],
    });
    await expect(
      invoke(getLesson, t.ctx, { userId: t.user, slug: "module-1-lesson-1" }),
    ).resolves.toBeNull();
  },
);
it("replays a submission without writing duplicate evidence and rejects a changed replay", async () => {
  const t = await setup();
  await invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.first });
  const args = {
    userId: t.user,
    phaseId: t.second,
    activityId: t.activity,
    answer: "5",
    submissionKey: "same-key",
  };
  await invoke(submitAnswer, t.ctx, args);
  await invoke(submitAnswer, t.ctx, args);
  expect(t.tables.activity_submissions).toHaveLength(1);
  await expect(invoke(submitAnswer, t.ctx, { ...args, answer: "8" })).rejects.toThrow();
});

it("retains correct evidence after more than 100 later incorrect attempts", async () => {
  const t = await setup();
  await invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.first });
  await invoke(submitAnswer, t.ctx, {
    userId: t.user,
    phaseId: t.second,
    activityId: t.activity,
    answer: "5",
    submissionKey: "correct",
  });
  for (let n = 0; n < 101; n++) {
    await t.db.insert("activity_submissions", {
      userId: t.user,
      phaseId: t.second,
      activityId: t.activity,
      assignmentId: t.tables.class_lessons[0]._id,
      score: 0,
      maxScore: 1,
    });
  }
  await expect(
    invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.second }),
  ).resolves.toBeNull();
});

it("rejects a class whose teacher account is inactive", async () => {
  const t = await setup();
  await t.db.patch(t.teacherCredential, { isActive: false });
  await expect(invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.first })).rejects.toThrow(
    "not_allowed",
  );
});

it("keeps a current class accessible after more than 100 closed enrollments", async () => {
  const t = await setup();
  const current = t.tables.class_enrollments.shift()!;
  for (let n = 0; n < 101; n++) {
    await t.db.insert("class_enrollments", {
      classId: current.classId,
      studentId: t.user,
      status: n % 2 ? "withdrawn" : "completed",
    });
  }
  t.tables.class_enrollments.push(current);
  await expect(
    invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.first }),
  ).resolves.toBeNull();
  const dashboard = await invoke(getDashboardData, t.ctx, { userId: t.user, now: Date.now() });
  expect(dashboard).toHaveLength(1);
});

it("offers the constant review only for the published 12.5 checkpoint question", async () => {
  const t = await setup();
  const slug = "module-12-lesson-5";
  const source = questions[slug];
  const lessonId = t.tables.lessons[0]._id;
  await t.db.patch(lessonId, { slug });
  await t.db.patch(t.second, { phaseType: "assessment" });
  await t.db.patch(t.activity, { props: source });
  await invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.first });
  const read = async (currentSlug = slug) => {
    const result = await invoke<unknown, { phases: { sections: Record<string, unknown>[] }[] }>(
      getLesson,
      t.ctx,
      { userId: t.user, slug: currentSlug },
    );
    return result.phases[1].sections[0];
  };
  expect(await read()).not.toHaveProperty("review");
  await invoke(submitAnswer, t.ctx, {
    userId: t.user,
    phaseId: t.second,
    activityId: t.activity,
    answer: "12",
    submissionKey: "first",
  });
  expect(await read()).toMatchObject({
    id: t.activity,
    review: { title: "Practice completing the square" },
  });
  expect(await read()).not.toHaveProperty("answer");
  await t.db.patch(t.activity, { props: { ...source, prompt: "Find a root." } });
  expect((await read()).review).toBeUndefined();
  expect(await read()).not.toHaveProperty("saved");
  await t.db.patch(t.activity, { props: source });
  await t.db.patch(t.second, { phaseType: "guided_practice" });
  expect((await read()).review).toBeUndefined();
  await t.db.patch(t.second, { phaseType: "assessment" });
  await t.db.patch(lessonId, { slug: "module-12-lesson-6" });
  expect((await read("module-12-lesson-6")).review).toBeUndefined();
});

it("restores only the latest 12.5 checkpoint miss without changing completed work", async () => {
  const t = await setup();
  const slug = "module-12-lesson-5";
  await t.db.patch(t.tables.lessons[0]._id, { slug });
  await t.db.patch(t.second, { phaseType: "assessment" });
  await t.db.patch(t.activity, { props: questions[slug] });
  await invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.first });
  const ids = { userId: t.user, phaseId: t.second, activityId: t.activity };
  async function read() {
    const result = await invoke<unknown, { phases: { sections: Record<string, unknown>[] }[] }>(
      getLesson,
      t.ctx,
      { userId: t.user, slug },
    );
    return result.phases[1].sections[0];
  }
  async function attempt(answer: string, submissionKey: string) {
    await invoke(submitAnswer, t.ctx, { ...ids, answer, submissionKey });
    // The storage double does not add the Convex creation time.
    t.tables.activity_submissions.at(-1)!._creationTime = t.tables.activity_submissions.length;
  }
  expect((await read()).review).toBeUndefined();
  await attempt("3", "first");
  for (const other of [
    { userId: "different learner" },
    { activityId: "different checkpoint" },
    { phaseId: t.first },
    { maxScore: 2 },
  ]) {
    await t.db.insert("activity_submissions", {
      ...ids,
      assignmentId: t.tables.class_lessons[0]._id,
      score: 1,
      maxScore: 1,
      ...other,
      _creationTime: 2,
    });
  }
  const review = await read();
  expect(review).toMatchObject({ review: { title: reviews[slug].specific.title } });
  expect(review).not.toHaveProperty("answer");
  expect(review).not.toHaveProperty("submissionData");
  await expect(invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.second })).rejects.toThrow(
    "complete_practice",
  );
  await attempt("18/2", "second");
  await expect(
    invoke(submitAnswer, t.ctx, { ...ids, answer: "3", submissionKey: "first" }),
  ).rejects.toThrow("replay_conflict");
  expect((await read()).review).toBeUndefined();
  await attempt("6", "third");
  const finish = () => invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.second });
  const active = (await read()).review;
  expect(active).toBeDefined();
  await expect(finish()).rejects.toThrow("complete_practice");
  expect((await read()).review).toEqual(active);
  expect(t.tables.student_progress).toHaveLength(1);
  await attempt("9", "fourth");
  await expect(finish()).resolves.toBeNull();
  expect((await read()).review).toBeUndefined();
  expect(
    t.tables.activity_submissions
      .filter(
        (row) =>
          row.userId === t.user &&
          row.activityId === t.activity &&
          row.phaseId === t.second &&
          row.maxScore === 1,
      )
      .map((row) => row.score),
  ).toEqual([0, 1, 0, 1]);
});

async function checkpoint(slug: keyof typeof questions) {
  const t = await setup();
  await t.db.patch(t.lesson, { slug });
  await t.db.patch(t.version, { version: 2 });
  await t.db.patch(t.second, { phaseType: "assessment" });
  await t.db.patch(t.activity, { props: questions[slug] });
  const standardId = await t.db.insert("competency_standards", {
    code: "S-CP.A.1",
    isActive: true,
  });
  await t.db.insert("lesson_standards", {
    lessonVersionId: t.version,
    standardId,
    isPrimary: true,
  });
  await invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.first });
  const submit = (answer: string, submissionKey = "miss") =>
    invoke<
      unknown,
      { score: number; review?: { submissionId: string; prompt: string; position: number } }
    >(submitAnswer, t.ctx, {
      userId: t.user,
      phaseId: t.second,
      activityId: t.activity,
      answer,
      submissionKey,
    });
  const read = async () =>
    await invoke<
      unknown,
      {
        phases: { sections: Record<string, unknown>[] }[];
        standards: { code: string; isPrimary: boolean }[];
      }
    >(getLesson, t.ctx, { userId: t.user, slug });
  const rows = async () =>
    (
      await invoke<
        unknown,
        {
          submissions: {
            prompt?: string;
            checkpoint?: {
              guidance?: string;
              standards: { code: string; isPrimary: boolean }[];
              retry: boolean;
            };
            canRecordExposure: boolean;
          }[];
        }
      >(getStudentEvidence, t.ctx, {
        teacherId: t.teacher,
        classId: t.classroom,
        studentId: t.user,
      })
    ).submissions;
  return { ...t, submit, read, rows };
}

it("keeps the exact earlier IM2 12.8 checkpoint with its own score and review", async () => {
  const slug = "module-12-lesson-8";
  const t = await checkpoint(slug);
  const earlier = {
    kind: "numeric",
    prompt:
      "A quadratic model y = ax squared + bx + c passes through (0, 1), (1, 4), and (2, 9). Find a.",
    answer: 1,
    explanation:
      "The first point gives c = 1. The others give a + b = 3 and 4a + 2b = 8. Subtract twice the first equation to get 2a = 2, so a = 1.",
  };
  await t.db.patch(t.activity, { props: earlier });
  const miss = await t.submit("2");
  expect(miss.review?.prompt).toBe(reviews[slug].specific.prompt);
  expect((await t.read()).phases[1].sections[0]).toMatchObject({
    prompt: earlier.prompt,
    saved: { response: "2", correct: false },
    review: miss.review,
  });
  expect((await t.rows())[0].checkpoint?.guidance).toBe(reviews[slug].specific.teacher);
  expect((await t.submit("1", "return")).score).toBe(1);
  const history = structuredClone(t.tables.activity_submissions);
  for (const props of [
    { ...earlier, explanation: questions[slug].explanation },
    { ...earlier, prompt: questions[slug].prompt },
    { ...earlier, answer: 7 },
  ]) {
    await t.db.patch(t.activity, { props });
    expect((await t.rows()).some((row) => row.checkpoint)).toBe(false);
  }
  await t.db.patch(t.activity, { props: earlier });
  expect((await t.read()).phases[1].sections[0].saved).toEqual({ response: "1", correct: true });
  expect(t.tables.activity_submissions).toEqual(history);
});

const week = 7 * 24 * 60 * 60 * 1000;

it("checks an active enrollment after seven days without assignments and skips invalid dates", async () => {
  const t = await setup();
  await t.db.delete(t.tables.class_lessons[0]._id);
  const read = (now: number) =>
    invoke(getClassPriorities, t.ctx, {
      teacherId: t.teacher,
      classId: t.classroom,
      now,
    });
  const enrollment = t.tables.class_enrollments[0];
  enrollment.enrolledAt = 99;
  await expect(read(week + 98)).resolves.toMatchObject({ students: [] });
  await expect(read(week + 99)).resolves.toEqual({
    students: [{ id: t.user, name: "learner", unfinished: 0, inactiveSince: 99, noWork: true }],
    nextCursor: null,
  });
  for (const date of [NaN, -1, -Number.MAX_VALUE, 0.25, Infinity]) {
    enrollment.enrolledAt = date;
    await expect(read(week + 99)).resolves.toMatchObject({ students: [] });
  }
});

it("limits check-ins to active students and current work in the teacher's class", async () => {
  const t = await setup();
  const args = { teacherId: t.teacher, classId: t.classroom, now: week + 50 };
  const read = () => invoke(getClassPriorities, t.ctx, args);
  await expect(invoke(getClassPriorities, t.ctx, { ...args, teacherId: t.user })).rejects.toThrow(
    "not_allowed",
  );
  const enrollment = t.tables.class_enrollments[0];
  const assignment = t.tables.class_lessons[0];
  enrollment.enrolledAt = 50;
  assignment.assignedAt = 45;
  const submission = {
    userId: t.user,
    lessonId: t.lesson,
    activityId: t.activity,
    assignmentId: assignment._id,
    phaseId: t.second,
    submittedAt: 100,
    submissionData: { answers: { response: "private answer" } },
  };
  for (const invalid of [
    { submittedAt: 49 },
    { submittedAt: args.now + 1 },
    { assignmentId: "other" },
    { phaseId: "earlier" },
    { lessonId: "other" },
    { assignmentId: undefined },
  ])
    await t.db.insert("activity_submissions", { ...submission, ...invalid });
  await expect(read()).resolves.toEqual({
    students: [{ id: t.user, name: "learner", unfinished: 1, inactiveSince: 50, noWork: true }],
    nextCursor: null,
  });
  enrollment.enrolledAt = 51;
  await expect(read()).resolves.toMatchObject({ students: [{ unfinished: 1 }] });
  expect(JSON.stringify(await read())).not.toContain("inactiveSince");
  const id = await t.db.insert("activity_submissions", submission);
  await expect(read()).resolves.toEqual({
    students: [{ id: t.user, name: "learner", unfinished: 1, review: "ungraded" }],
    nextCursor: null,
  });
  expect(await t.db.get(id)).not.toHaveProperty("score");
  await expect(
    invoke(getStudentEvidence, t.ctx, {
      teacherId: t.teacher,
      classId: t.classroom,
      studentId: t.user,
    }),
  ).resolves.toMatchObject({
    submissions: expect.arrayContaining([expect.objectContaining({ id, ungraded: true })]),
  });
  for (const [row, key, value] of [
    [enrollment, "status", "withdrawn"],
    [enrollment, "enrolledAt", args.now + 1],
    [assignment, "assignedAt", args.now + 1],
    [t.tables.lesson_versions[0], "status", "draft"],
    [t.tables.auth_credentials[0], "isActive", false],
  ] as const) {
    const original = row[key];
    row[key] = value;
    await expect(read()).resolves.toMatchObject({ students: [] });
    row[key] = original;
  }
  t.tables.classes[0].archived = true;
  await expect(read()).rejects.toThrow("not_allowed");
});

it("skips activity reads for a first correct checkpoint and checks repeated misses once", async () => {
  const t = await checkpoint("module-1-lesson-1");
  const read = async (reads: number) => {
    const get = vi.spyOn(t.db, "get");
    try {
      const result = await invoke(getClassPriorities, t.ctx, {
        teacherId: t.teacher,
        classId: t.classroom,
        now: Date.now(),
      });
      expect(get.mock.calls.filter(([id]) => id === t.activity)).toHaveLength(reads);
      return result;
    } finally {
      get.mockRestore();
    }
  };
  await t.submit("4", "first-correct");
  await expect(read(0)).resolves.toEqual({
    students: [{ id: t.user, name: "learner", unfinished: 1 }],
    nextCursor: null,
  });
  await t.submit("14", "miss");
  await t.submit("14", "again");
  await expect(read(1)).resolves.toMatchObject({ students: [{ review: "missed" }] });
});

it("keeps the missed checkpoint beside a separate ungraded answer in the same class", async () => {
  const lessonSlug = "module-1-lesson-1";
  const t = await checkpoint(lessonSlug);
  const read = () =>
    invoke(getClassPriorities, t.ctx, {
      teacherId: t.teacher,
      classId: t.classroom,
      now: Date.now(),
    });
  await t.submit("14");
  await t.submit("14", "again");
  const ungraded = await t.db.insert("activity_submissions", {
    assignmentId: "another-assignment",
    userId: t.user,
    lessonId: t.lesson,
    phaseId: t.first,
    activityId: t.activity,
    submissionData: { answers: { response: "ungraded work" } },
    submittedAt: Date.now(),
  });
  const missedCheckpoint = { lessonSlug, attemptNumber: 2 };
  await expect(read()).resolves.toMatchObject({
    students: [{ review: "missed", missedCheckpoint }],
  });
  await t.db.patch(ungraded, { assignmentId: t.tables.class_lessons[0]._id });
  await expect(read()).resolves.toMatchObject({
    students: [{ review: "ungraded", missedCheckpoint }],
  });
  await t.submit("4", "retry");
  await expect(read()).resolves.toEqual({
    students: [{ id: t.user, name: "learner", unfinished: 1, review: "ungraded" }],
    nextCursor: null,
  });
});

it("keeps a verified miss in class priorities until a verified correction", async () => {
  const t = await checkpoint("module-1-lesson-1");
  const read = () =>
    invoke(getClassPriorities, t.ctx, {
      teacherId: t.teacher,
      classId: t.classroom,
      now: Date.now(),
    });
  const miss = await t.submit("14");
  await t.submit("4", "retry");
  const attempts = t.tables.activity_submissions;
  attempts[1].gradedAt = undefined;
  expect((await t.read()).phases[1].sections[0].review).toEqual(miss.review);
  await expect(read()).resolves.toMatchObject({ students: [{ review: "missed" }] });
  await t.submit("4", "correction");
  await t.submit("14", "unverified-miss");
  attempts[3].gradedAt = undefined;
  await expect(read()).resolves.toEqual({
    students: [{ id: t.user, name: "learner", unfinished: 1 }],
    nextCursor: null,
  });
});

it("uses the most recent checkpoint and practice date and clears a corrected miss", async () => {
  const t = await checkpoint("module-1-lesson-1");
  const read = (now: number) =>
    invoke(getClassPriorities, t.ctx, { teacherId: t.teacher, classId: t.classroom, now });
  const miss = await t.submit("999");
  const submitted = Number(t.tables.activity_submissions[0].submittedAt);
  await expect(read(submitted + week)).resolves.toMatchObject({
    students: [{ review: "missed", inactiveSince: submitted, unfinished: 1 }],
  });
  await invoke(submitReview, t.ctx, {
    userId: t.user,
    phaseId: t.second,
    submissionId: miss.review!.submissionId,
    position: 0,
    prompt: miss.review!.prompt,
    answer: "999",
  });
  const practice = t.tables.activity_submissions[0].checkpointPractice as { submittedAt: number }[];
  practice[0].submittedAt = submitted + 1;
  await expect(read(submitted + week)).resolves.toEqual({
    students: [
      {
        id: t.user,
        name: "learner",
        review: "missed",
        missedCheckpoint: { lessonSlug: "module-1-lesson-1", attemptNumber: 1 },
        unfinished: 1,
      },
    ],
    nextCursor: null,
  });
  await t.submit("4", "retry");
  await expect(read(Date.now())).resolves.toEqual({
    students: [{ id: t.user, name: "learner", unfinished: 1 }],
    nextCursor: null,
  });
  await invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.second });
  await expect(read(Date.now())).resolves.toMatchObject({ students: [] });
  const completedAt = Date.now() + 1000;
  t.tables.student_progress[1].completedAt = completedAt;
  await expect(read(completedAt + week)).resolves.toMatchObject({
    students: [{ unfinished: 0, inactiveSince: completedAt }],
  });
});

it.each([
  ["5", "6", true],
  ["9", "11", true],
  ["5", "11", true],
  ["9", "6", false],
] as const)(
  "checks worked practice after correcting 1.1 with %s and %s",
  async (step, retry, worked) => {
    const t = await checkpoint("module-1-lesson-1");
    const scope = { teacherId: t.teacher, classId: t.classroom };
    const read = () => invoke(getClassPriorities, t.ctx, { ...scope, now: Date.now() + 100 });
    let review = (await t.submit("14")).review!;
    expect(review).toMatchObject({ source: "Integrated Math 1, Lesson 2.3" });
    for (const answer of ["18", step, "8", retry]) {
      const { submissionId, position, prompt } = review;
      review = await invoke(submitReview, t.ctx, {
        userId: t.user,
        phaseId: t.second,
        submissionId,
        position,
        prompt,
        answer,
      });
    }
    expect(review).toMatchObject({ stage: "return" });
    const attempts = t.tables.activity_submissions;
    const original = structuredClone(attempts[0]);
    await t.submit("4", "correction");
    await invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.second });
    const request = {
      id: t.user,
      name: "learner",
      unfinished: 0,
      practiceFollowUp: { lessonSlug: "module-1-lesson-1", attemptNumber: 1 },
    };
    await expect(read()).resolves.toEqual({ students: worked ? [request] : [], nextCursor: null });
    if (!worked) return;
    const saved = attempts[0].checkpointPractice;
    attempts[0].checkpointPractice = [
      { prompt: "Changed", answer: "5", correct: false },
      { prompt: "Changed", answer: "5", correct: false },
    ];
    await expect(read()).resolves.toMatchObject({ students: [] });
    attempts[0].checkpointPractice = saved;
    const steps = saved as { submittedAt: number }[];
    const time = steps[0].submittedAt;
    steps[0].submittedAt = steps[1].submittedAt + 1;
    await expect(read()).resolves.toMatchObject({ students: [] });
    steps[0].submittedAt = time;
    attempts[0].paper = { outcome: "independent", reviewedAt: steps[3].submittedAt + 1 };
    await expect(read()).resolves.toMatchObject({ students: [] });
    delete attempts[0].paper;
    const record = async (outcome: string) => {
      const paper = attempts[1].paper as { reviewedAt: number } | undefined;
      expect(
        await invoke(reviewCheckpointPaper, t.ctx, {
          ...scope,
          submissionId: attempts[1]._id,
          expectedAt: paper?.reviewedAt ?? null,
          outcome,
        }),
      ).toBe(true);
    };
    await record("assisted");
    await expect(read()).resolves.toMatchObject({
      students: [{ ...request, paperFollowUp: { attemptNumber: 2 } }],
    });
    await record("independent");
    await expect(read()).resolves.toMatchObject({ students: [] });
    await record("withdrawn");
    await expect(read()).resolves.toEqual({ students: [request], nextCursor: null });
    expect(attempts[0]).toEqual(original);
    expect(attempts.map((row) => row.score)).toEqual([0, 1]);
  },
);

it("keeps a paper proof separate from a corrected numerical answer and orders paper work by attempt", async () => {
  const t = await checkpoint("module-13-lesson-1");
  const scope = { teacherId: t.teacher, classId: t.classroom };
  const read = () => invoke(getClassPriorities, t.ctx, { ...scope, now: Date.now() + 100 });
  const record = async (index: number, outcome: string) => {
    const row = t.tables.activity_submissions[index];
    const paper = row.paper as { reviewedAt: number } | undefined;
    expect(
      await invoke(reviewCheckpointPaper, t.ctx, {
        ...scope,
        submissionId: row._id,
        expectedAt: paper?.reviewedAt ?? null,
        outcome,
      }),
    ).toBe(true);
  };
  const followUp = {
    id: t.user,
    name: "learner",
    unfinished: 0,
    paperFollowUp: { lessonSlug: "module-13-lesson-1", attemptNumber: 1 },
  };
  await t.submit("35/37");
  await record(0, "retry");
  await expect(read()).resolves.toMatchObject({
    students: [
      {
        review: "missed",
        paperFollowUp: { lessonSlug: "module-13-lesson-1", attemptNumber: 1 },
        unfinished: 1,
      },
    ],
  });
  await t.submit("−35/37", "correction");
  await invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.second });
  await expect(read()).resolves.toEqual({ students: [followUp], nextCursor: null });
  await record(1, "independent");
  await record(0, "assisted");
  await expect(read()).resolves.toMatchObject({ students: [] });
  const newer = t.tables.activity_submissions[1];
  const verified = newer.submissionData;
  newer.submissionData = { mode: "assessment" };
  await expect(read()).resolves.toEqual({ students: [followUp], nextCursor: null });
  newer.submissionData = verified;
  await record(1, "withdrawn");
  await expect(read()).resolves.toEqual({ students: [followUp], nextCursor: null });
  await record(0, "withdrawn");
  await expect(read()).resolves.toMatchObject({ students: [] });
  await record(1, "retry");
  await expect(read()).resolves.toEqual({
    students: [{ ...followUp, paperFollowUp: { ...followUp.paperFollowUp, attemptNumber: 2 } }],
    nextCursor: null,
  });
  await record(1, "independent");
  await expect(read()).resolves.toMatchObject({ students: [] });
  expect(t.tables.activity_submissions.map((row) => row.score)).toEqual([0, 1]);
});

it("only flags verified paper work for the current class, assignment and checkpoint", async () => {
  const t = await checkpoint("module-1-lesson-1");
  await t.submit("4");
  await invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.second });
  const row = t.tables.activity_submissions[0];
  const now = Date.now() + 100;
  const read = () =>
    invoke(getClassPriorities, t.ctx, { teacherId: t.teacher, classId: t.classroom, now });
  row.paper = { outcome: "assisted", reviewedAt: now };
  await expect(read()).resolves.toMatchObject({
    students: [{ paperFollowUp: { lessonSlug: "module-1-lesson-1", attemptNumber: 1 } }],
  });
  for (const change of [
    { assignmentId: "other" },
    { phaseId: "archived" },
    { lessonId: "other" },
    { submissionData: { mode: "assessment" } },
    { paper: { outcome: "retry", reviewedAt: now + 1 } },
    { paper: { outcome: "retry", reviewedAt: Number(row.submittedAt) - 1 } },
  ]) {
    const original = { ...row };
    Object.assign(row, change);
    await expect(read()).resolves.toMatchObject({ students: [] });
    Object.assign(row, original);
  }
  t.tables.phase_sections[0].content = { activityId: "unrelated" };
  await expect(read()).resolves.toMatchObject({ students: [] });
});

it("keeps the original checkpoint answer through practice and shows the correction after completion", async () => {
  const t = await checkpoint("module-1-lesson-1");
  const read = async () => (await t.read()).phases[1].sections[0];
  const miss = await t.submit("14");
  const guide = reviews["module-1-lesson-1"];
  const practice = (position: number, prompt: string, answer: string) =>
    invoke(submitReview, t.ctx, {
      userId: t.user,
      phaseId: t.second,
      submissionId: miss.review!.submissionId,
      position,
      prompt,
      answer,
    });
  await practice(0, guide.specific.prompt, "9");
  await practice(1, guide.retry.prompt, "6");
  expect(await read()).toMatchObject({
    saved: { response: "14", correct: false },
    review: { stage: "return" },
  });
  const finish = () => invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.second });
  await expect(finish()).rejects.toThrow("complete_practice");
  await t.submit("8/2", "correction");
  const corrected = await read();
  expect(corrected.saved).toEqual({ response: "8/2", correct: true });
  expect(corrected).not.toHaveProperty("review");
  expect(t.tables.student_progress).toHaveLength(1);
  await finish();
  expect(await read()).toEqual(corrected);
  expect(t.tables.activity_submissions.map((row) => row.score)).toEqual([0, 1]);
});

it("binds a scored error and a new problem to each current checkpoint in both views", async () => {
  for (const slug of Object.keys(questions) as (keyof typeof questions)[]) {
    const t = await checkpoint(slug);
    const source = questions[slug];
    const initial = (await t.read()).phases[1].sections[0];
    expect(initial, slug).not.toHaveProperty("review");
    expect(initial, slug).not.toHaveProperty("answer");
    expect(initial, slug).not.toHaveProperty("saved");
    const miss = await t.submit("99999/1");
    expect(miss.score).toBe(0);
    const check = reviews[slug];
    expect(miss.review, slug).toMatchObject({ source: expect.any(String) });
    expect(miss.review).toMatchObject({ source: check.source });
    expect(miss.review).not.toHaveProperty("skillId");
    expect(check.step.answer).not.toBe(source.answer);
    expect(miss.review).toMatchObject({ stage: "step", prompt: check.step.prompt, position: 0 });
    for (const field of ["answer", "explanation", "hint", "step", "retry", "feedback"])
      expect(miss.review).not.toHaveProperty(field);
    expect(check.retry.answer).not.toBe(source.answer);
    expect(miss.review).not.toHaveProperty("teacher");
    t.tables.activity_submissions[0]._creationTime = 1;
    const missed = (await t.read()).phases[1].sections[0];
    expect(missed.review, slug).toEqual(miss.review);
    expect(missed.saved, slug).toEqual({ response: "99999/1", correct: false });
    expect(await t.submit("99999/1")).toEqual(miss);
    expect(t.tables.activity_submissions).toHaveLength(1);
    expect((await t.rows())[0], slug).toMatchObject({
      prompt: source.prompt,
      canRecordExposure: false,
      checkpoint: {
        guidance: check.teacher,
        retry: false,
        check: {
          source: check.source,
          prompt: check.step.prompt,
          explanation: check.step.explanation,
          ...("skillId" in check ? { skillId: check.skillId } : {}),
        },
      },
    });
    const correct = await t.submit(checkpointAnswer(source), "correct");
    t.tables.activity_submissions[1]._creationTime = 2;
    expect(correct.score).toBe(1);
    expect(correct.review).toBeUndefined();
    const corrected = (await t.read()).phases[1].sections[0];
    expect(corrected.review).toBeUndefined();
    expect(corrected.saved, slug).toEqual({ response: checkpointAnswer(source), correct: true });
    await invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.second });
    const completed = (await t.read()).phases[1];
    expect(completed, slug).toMatchObject({ completed: true });
    expect(completed.sections[0], slug).toEqual(corrected);
    const [latest, prior] = await t.rows();
    expect(latest.checkpoint?.retry).toBe(true);
    expect(latest.checkpoint?.guidance).toBeUndefined();
    expect(latest.checkpoint).not.toHaveProperty("check");
    expect(prior.checkpoint?.guidance).toBeTruthy();
    expect(t.tables.learning_evidence ?? []).toHaveLength(0);
    expect(t.tables.srs_review_log ?? []).toHaveLength(0);
  }
});
it("keeps conflicting legacy links at the supporting level in both views", async () => {
  const t = await checkpoint("module-7-lesson-2");
  const link = t.tables.lesson_standards[0];
  await t.db.insert("lesson_standards", {
    lessonVersionId: t.version,
    standardId: link.standardId,
    isPrimary: false,
  });
  await t.submit("12");
  const expected = [{ code: "S-CP.A.1", isPrimary: false }];
  expect((await t.read()).standards).toEqual(expected);
  expect((await t.rows())[0].checkpoint?.standards).toEqual(expected);
});

it("shows current Common Core lesson links without inferring mastery from the checkpoint", async () => {
  const t = await checkpoint("module-7-lesson-2");
  for (const [code, isActive] of [
    ["S-CP.B.7", true],
    ["LOCAL", true],
    ["A-CED.A.2", false],
  ] as const) {
    const standardId = await t.db.insert("competency_standards", { code, isActive });
    await t.db.insert("lesson_standards", {
      lessonVersionId: t.version,
      standardId,
      isPrimary: false,
    });
  }
  await t.submit("12");
  expect((await t.read()).standards).toEqual([
    { code: "S-CP.A.1", isPrimary: true },
    { code: "S-CP.B.7", isPrimary: false },
  ]);
  expect((await t.rows())[0].checkpoint?.standards).toEqual([
    { code: "S-CP.A.1", isPrimary: true },
    { code: "S-CP.B.7", isPrimary: false },
  ]);
  t.tables.phase_sections[0].sequenceOrder = 2;
  expect((await t.read()).phases[1].sections[0]).not.toHaveProperty("review");
  expect((await t.rows())[0].checkpoint).toBeUndefined();
  t.tables.phase_sections[0].sequenceOrder = 1;
  t.tables.lesson_versions[0].status = "archived";
  expect((await t.rows())[0].checkpoint).toBeUndefined();
  await expect(t.read()).resolves.toBeNull();
});
it.each([
  ["module-4-lesson-7", "G-SRT.D.11", true],
  ["module-7-lesson-4", "S-CP.B.9", true],
  ["module-7-lesson-5", "S-CP.B.8", true],
  ["module-13-lesson-3", "F-TF.C.9", true],
  ["module-13-lesson-5", "F-TF.B.7", false],
  ["module-7-lesson-5", "S-MD.A.2", false],
] as const)(
  "keeps the saved role of additional standard %s %s in both views",
  async (slug, code, isPrimary) => {
    const t = await checkpoint(slug);
    const standard = t.tables.competency_standards[0];
    await t.db.patch(standard._id, { code, description: "Teacher description" });
    await t.db.patch(t.tables.lesson_standards[0]._id, { isPrimary });
    const expected = [{ code, isPrimary, isPlus: true }];
    expect((await t.read()).standards).toEqual(expected);
    await t.submit(String(questions[slug].answer));
    expect((await t.rows())[0].checkpoint?.standards).toEqual(expected);
    expect(await t.db.get(standard._id)).toMatchObject({ description: "Teacher description" });
  },
);

it("identifies optional extension standards without changing checkpoint credit", async () => {
  const slug = "module-7-lesson-6";
  const t = await checkpoint(slug);
  for (const code of ["S-MD.A.2", "S-MD.B.5"]) {
    const standardId = await t.db.insert("competency_standards", { code, isActive: true });
    await t.db.insert("lesson_standards", {
      lessonVersionId: t.version,
      standardId,
      isPrimary: false,
    });
  }
  const expected = [
    { code: "S-CP.A.1", isPrimary: true },
    { code: "S-MD.A.2", isPrimary: false, isPlus: true, isExtension: true },
    { code: "S-MD.B.5", isPrimary: false, isPlus: true, isExtension: true },
  ];
  expect((await t.read()).standards).toEqual(expected);
  expect(await t.submit("99999", "miss")).toMatchObject({ score: 0, maxScore: 1 });
  expect(await t.submit(String(questions[slug].answer), "correct")).toMatchObject({
    score: 1,
    maxScore: 1,
  });
  expect((await t.rows()).map((row) => row.checkpoint?.standards)).toEqual([expected, expected]);
  await invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.second });
  expect(t.tables.activity_submissions).toHaveLength(2);
  expect(t.tables.learning_evidence ?? []).toHaveLength(0);
  expect(t.tables.srs_review_log ?? []).toHaveLength(0);
});

it("excludes blanks, malformed fractions, unsupported components and conflicting saved answers", async () => {
  const t = await checkpoint("module-7-lesson-2");
  for (const answer of [" ", "2/0", "abc", "2/3/4"])
    await expect(t.submit(answer)).rejects.toThrow("invalid_answer");
  expect(t.tables.activity_submissions ?? []).toHaveLength(0);
  await t.submit("1/3");
  const data = t.tables.activity_submissions[0].submissionData as {
    answers: { response: string };
    parts: { score: number }[];
  };
  data.answers.response = "1/6";
  expect((await t.read()).phases[1].sections[0]).not.toHaveProperty("review");
  expect((await t.rows())[0].checkpoint).toBeUndefined();
  data.answers.response = "1/3";
  data.parts[0].score = 1;
  expect((await t.read()).phases[1].sections[0]).not.toHaveProperty("review");
  data.parts[0].score = 0;
  t.tables.activities[0].componentKey = "other";
  await expect(t.submit("12", "changed")).rejects.toThrow("not_available");
  expect((await t.rows())[0].checkpoint).toBeUndefined();
});
it("accepts printed minus signs and rejects a stale retry or contradictory completion", async () => {
  const t = await checkpoint("module-12-lesson-5");
  await t.submit("−1 / 2");
  t.tables.activity_submissions[0]._creationTime = 1;
  expect((await t.submit("18 / 2", "correct")).score).toBe(1);
  t.tables.activity_submissions[1]._creationTime = 2;
  await expect(t.submit("−1 / 2")).rejects.toThrow("replay_conflict");
  const data = t.tables.activity_submissions[1].submissionData as {
    parts: { isCorrect: boolean }[];
  };
  data.parts[0].isCorrect = false;
  await expect(invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.second })).rejects.toThrow(
    "complete_practice",
  );
  expect((await t.rows())[0].checkpoint).toBeUndefined();
});
it("restores the last verified miss when later scores disagree with the saved answers", async () => {
  const t = await checkpoint("module-12-lesson-5");
  const miss = await t.submit("3");
  const history = t.tables.activity_submissions;
  history[0]._creationTime = 1;
  await t.submit("9", "wrong-success");
  history[1]._creationTime = 2;
  const success = history[1].submissionData as { parts: { isCorrect: boolean }[] };
  success.parts[0].isCorrect = false;
  expect((await t.read()).phases[1].sections[0].saved).toEqual({ response: "3", correct: false });
  const review = async () => (await t.read()).phases[1].sections[0].review;
  expect(await review()).toEqual(miss.review);
  expect(await t.submit("3")).toEqual(miss);
  await t.submit("6", "wrong-miss");
  history[2]._creationTime = 3;
  const error = history[2].submissionData as { answers: { response: string } };
  error.answers.response = "9";
  expect(await review()).toEqual(miss.review);
  expect(await t.submit("3")).toEqual(miss);
  const [badMiss, badSuccess, original] = await t.rows();
  expect(badMiss).toMatchObject({ unverifiedCheckpoint: true });
  expect(badSuccess).toMatchObject({ unverifiedCheckpoint: true });
  expect(original.checkpoint?.guidance).toBeTruthy();
  await t.submit("9", "correct");
  history[3]._creationTime = 4;
  expect(await review()).toBeUndefined();
  await expect(t.submit("3")).rejects.toThrow("replay_conflict");
  expect(history).toHaveLength(4);
});

it("rejects a delayed success after a newer checkpoint error and preserves the correct review", async () => {
  const t = await checkpoint("module-9-lesson-8");
  const correct = await t.submit("2", "first");
  expect(correct.score).toBe(1);
  expect(await t.submit("2", "first")).toEqual(correct);
  const miss = await t.submit("4", "newer");
  expect(miss.review?.prompt).toBeTruthy();
  const history = t.tables.activity_submissions;
  history[0]._creationTime = history[1]._creationTime = 1;
  await expect(t.submit("2", "first")).rejects.toThrow("replay_conflict");
  expect(await t.submit("4", "newer")).toEqual(miss);
  expect((await t.read()).phases[1].sections[0]).toMatchObject({
    saved: { response: "4", correct: false },
    review: miss.review,
  });
  expect((await t.rows())[0]).toMatchObject({ score: 0 });
  const finish = () => invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.second });
  await expect(finish()).rejects.toThrow("complete_practice");
  expect(history).toHaveLength(2);
  const fixed = await t.submit("2", "corrected");
  expect(fixed.score).toBe(1);
  await expect(t.submit("4", "newer")).rejects.toThrow("replay_conflict");
  expect(await t.submit("2", "corrected")).toEqual(fixed);
  await expect(finish()).resolves.toBeNull();
  expect(history.map((r) => r.score)).toEqual([1, 0, 1]);
});

it("uses attempt order when the verified scores share a creation time", async () => {
  const t = await checkpoint("module-7-lesson-2");
  await t.submit("1/6", "first");
  const miss = await t.submit("1/3");
  const history = t.tables.activity_submissions;
  history[0]._creationTime = history[1]._creationTime = 1;
  expect((await t.read()).phases[1].sections[0].review).toEqual(miss.review);
  expect(await t.submit("1/3")).toEqual(miss);
  const finish = () => invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.second });
  await expect(finish()).rejects.toThrow("complete_practice");
  await t.submit("2/12", "third");
  history[2]._creationTime = 1;
  expect((await t.read()).phases[1].sections[0].review).toBeUndefined();
  await expect(t.submit("1/3")).rejects.toThrow("replay_conflict");
  await expect(finish()).resolves.toBeNull();
});

it.each([
  { first: "9", fresh: "3", score: 0 },
  { first: "3", fresh: "9", score: 1 },
])(
  "uses the new checkpoint score $score after a malformed attempt number",
  async ({ first, fresh, score }) => {
    const t = await checkpoint("module-12-lesson-5");
    await t.submit(first, "first");
    await t.submit("3", "damaged");
    const history = t.tables.activity_submissions;
    history[0]._creationTime = 1;
    history[1]._creationTime = 2;
    const damaged = history[1].submissionData as { attemptNumber: number };
    damaged.attemptNumber = 1.5;

    const result = await t.submit(fresh, "fresh");
    history[2]._creationTime = 3;
    expect(result.score).toBe(score);
    expect((await t.read()).phases[1].sections[0].saved).toEqual({
      response: fresh,
      correct: score === 1,
    });
    expect((await t.rows())[0]).toMatchObject({
      score,
      checkpoint: { attemptNumber: 3, retry: true },
    });
    await expect(t.submit(fresh, "fresh")).resolves.toEqual(result);
    expect(history).toHaveLength(3);
    expect(damaged.attemptNumber).toBe(1.5);
    const finish = invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.second });
    if (score === 1) await expect(finish).resolves.toBeNull();
    else await expect(finish).rejects.toThrow("complete_practice");
  },
);

it("counts retries with missing or unusable numbers only in the current enrollment", async () => {
  const t = await checkpoint("module-12-lesson-5");
  await t.submit("3", "previous");
  const history = t.tables.activity_submissions;
  history[0].submittedAt = 0;
  t.tables.class_enrollments[0].enrolledAt = 1;
  await t.submit("3", "current");
  expect(history[1].submissionData).toMatchObject({ attemptNumber: 1 });
  for (const number of [undefined, 0, -1, Number.MAX_SAFE_INTEGER]) {
    const prior = history.at(-1)!.submissionData as { attemptNumber?: number };
    prior.attemptNumber = number;
    await t.submit("3", String(history.length));
    expect(history.at(-1)!.submissionData).toMatchObject({ attemptNumber: history.length - 1 });
  }
});

it("requires a new answer when two different grades have the same time and attempt number", async () => {
  const t = await checkpoint("module-12-lesson-5");
  const finish = () => invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.second });
  await t.submit("9", "correct");
  await t.submit("3");
  const history = t.tables.activity_submissions;
  history[0]._creationTime = history[1]._creationTime = 1;
  (history[1].submissionData as { attemptNumber: number }).attemptNumber = 1;
  expect((await t.read()).phases[1].sections[0]).not.toHaveProperty("saved");
  await expect(finish()).rejects.toThrow("complete_practice");
  expect((await t.read()).phases[1].sections[0].review).toBeUndefined();
  await t.submit("9", "new");
  history[2]._creationTime = 2;
  await expect(finish()).resolves.toBeNull();
});

it("ignores an unverified miss after a correct answer and keeps completed phases closed", async () => {
  const t = await checkpoint("module-12-lesson-5");
  const finish = () => invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.second });
  await t.submit("9", "correct");
  await t.submit("3");
  const [first, second] = t.tables.activity_submissions;
  first._creationTime = 1;
  second._creationTime = 2;
  const gradedAt = second.gradedAt;
  second.gradedAt = undefined;
  await expect(finish()).resolves.toBeNull();
  expect((await t.read()).phases[1].sections[0].saved).toEqual({ response: "9", correct: true });
  // A completed phase can predate the latest-answer rule.
  second.gradedAt = gradedAt;
  await expect(finish()).resolves.toBeNull();
  const completed = (await t.read()).phases[1];
  expect(completed).toMatchObject({ completed: true });
  const section = completed.sections[0];
  expect(section.saved).toEqual({ response: "3", correct: false });
  expect(section).not.toHaveProperty("review");
  expect(section).not.toHaveProperty("answer");
  expect(section).not.toHaveProperty("explanation");
  expect((await t.submit("3")).review).toBeUndefined();
  await expect(t.submit("9", "correct")).rejects.toThrow("replay_conflict");
  await expect(t.submit("9", "repeat")).rejects.toThrow("phase_completed");
  first.gradedAt = second.gradedAt = undefined;
  expect((await t.read()).phases[1].sections[0]).not.toHaveProperty("saved");
  expect(t.tables.student_progress).toHaveLength(2);
});

it("does not finish on a stale success if a newer miss may lie beyond the search limit", async () => {
  const t = await checkpoint("module-12-lesson-5");
  const finish = () => invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.second });
  await t.submit("9", "correct");
  await t.submit("3");
  const history = t.tables.activity_submissions;
  history[0]._creationTime = 1;
  history[1]._creationTime = 2;
  for (let i = 0; i < 10; i++) {
    await t.submit("3", "bad-" + i);
    history[i + 2]._creationTime = i + 3;
    history[i + 2].gradedAt = undefined;
  }
  await expect(finish()).rejects.toThrow("complete_practice");
  await t.submit("9", "correction");
  history[12]._creationTime = 13;
  await expect(finish()).resolves.toBeNull();
});

it("does not restore a stale miss when later valid work may lie beyond the review limit", async () => {
  const t = await checkpoint("module-7-lesson-2");
  await t.submit("1/3");
  await t.submit("1/6", "correct");
  const history = t.tables.activity_submissions;
  history[0]._creationTime = 1;
  history[1]._creationTime = 2;
  for (let i = 0; i < 10; i++) {
    await t.submit("1/6", "bad-" + i);
    history[i + 2]._creationTime = i + 3;
    history[i + 2].gradedAt = undefined;
  }
  expect((await t.read()).phases[1].sections[0].review).toBeUndefined();
  await expect(t.submit("1/3")).rejects.toThrow("replay_conflict");
  const miss = await t.submit("1/4", "new");
  history[12]._creationTime = 13;
  expect((await t.read()).phases[1].sections[0].review).toEqual(miss.review);
});
it("accepts a correct choice ID for a published assessment with no numeric review", async () => {
  const t = await checkpoint("module-7-lesson-2");
  await t.db.patch(t.activity, {
    props: {
      kind: "choice",
      prompt: "Select the even number.",
      choices: [
        { id: "a", text: "4" },
        { id: "b", text: "5" },
      ],
      answer: "a",
      explanation: "4 is divisible by 2.",
    },
  });
  await expect(t.submit("unknown")).rejects.toThrow("invalid_answer");
  expect((await t.submit("b")).review).toBeUndefined();
  const correct = await t.submit("a", "valid");
  expect(correct.score).toBe(1);
  expect(correct.review).toBeUndefined();
  await expect(
    invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.second }),
  ).resolves.toBeNull();
});
it("requires a consistent saved grade and permits a later valid answer", async () => {
  const t = await checkpoint("module-7-lesson-2");
  await t.submit("1/6");
  const saved = t.tables.activity_submissions[0];
  const data = saved.submissionData as {
    answers: { response: string };
    parts: { rawAnswer: string }[];
    rawResponse?: string;
  };
  const finish = () => invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.second });
  data.rawResponse = "1/3";
  expect((await t.rows())[0]).toMatchObject({ unverifiedCheckpoint: true });
  expect((await t.rows())[0].checkpoint).toBeUndefined();
  delete data.rawResponse;
  data.answers.response = data.parts[0].rawAnswer = "1/3";
  expect((await t.rows())[0].checkpoint).toBeUndefined();
  await expect(t.submit("1/3")).rejects.toThrow("replay_conflict");
  await expect(finish()).rejects.toThrow("complete_practice");
  await t.submit("2/12", "fresh");
  await expect(finish()).resolves.toBeNull();
  expect(saved.score).toBe(1);
});
it("does not recommend practice when the saved response contradicts a miss", async () => {
  const t = await checkpoint("module-7-lesson-2");
  await t.submit("1/3");
  const data = t.tables.activity_submissions[0].submissionData as {
    answers: { response: string };
    parts: { rawAnswer: string }[];
  };
  data.answers.response = data.parts[0].rawAnswer = "1/6";
  expect((await t.read()).phases[1].sections[0].review).toBeUndefined();
  expect((await t.rows())[0].checkpoint).toBeUndefined();
});
it("keeps a stale tab from adding work or restoring a review after completion", async () => {
  const t = await checkpoint("module-7-lesson-2");
  await t.submit("1/3");
  const grade = await t.submit("1/6", "ok");
  await invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.second });
  expect(await t.submit("1/6", "ok")).toEqual(grade);
  await expect(t.submit("1/3")).rejects.toThrow("replay_conflict");
  expect((await t.read()).phases[1].sections[0].saved).toEqual({ response: "1/6", correct: true });
  await expect(t.submit("1/3", "third")).rejects.toThrow("phase_completed");
  expect(t.tables.activity_submissions).toHaveLength(2);
});

async function missedReview() {
  const slug = "module-12-lesson-5";
  const t = await checkpoint(slug);
  const guide = reviews[slug];
  const first = await t.submit("6");
  const original = t.tables.activity_submissions[0];
  original._creationTime = 1;
  const step = {
    userId: t.user,
    phaseId: t.second,
    submissionId: first.review!.submissionId,
    prompt: guide.step.prompt,
    position: 0,
    answer: "5",
  };
  const save = (change: Record<string, unknown> = {}) =>
    invoke(submitReview, t.ctx, { ...step, ...change });
  const resume = async () => (await t.read()).phases[1].sections[0].review;
  return { ...t, original, save, resume, guide };
}

it("restores each prompt, distinguishes help from a correct first answer and keeps the miss unchanged", async () => {
  const t = await missedReview();
  const grade = structuredClone(t.original);
  const { step, retry } = t.guide;
  const hint = await t.save();
  expect(hint).toMatchObject({
    stage: "step",
    position: 1,
    hint: step.hint,
    correctionAnswer: "5",
  });
  expect(hint).not.toHaveProperty("feedback");
  expect(await t.save()).toEqual(hint);
  expect(await t.resume()).toEqual(hint);
  expect((await t.rows())[0].checkpoint).toMatchObject({
    practice: [{ prompt: step.prompt, answers: ["5"], outcome: "hint" }],
  });
  await expect(t.save({ answer: "-5" })).rejects.toThrow("replay_conflict");
  const next = await t.save({ answer: "-10/2", position: 1 });
  expect(next).toMatchObject({
    stage: "retry",
    position: 2,
    prompt: retry.prompt,
    feedback: step.explanation,
  });
  expect(next).not.toHaveProperty("hint");
  expect(next).not.toHaveProperty("correctionAnswer");
  expect(await t.resume()).toEqual(next);
  const second = { prompt: retry.prompt, position: 2, answer: "-49" };
  const retryHint = await t.save(second);
  expect(retryHint).toMatchObject({
    stage: "retry",
    position: 3,
    hint: retry.hint,
    correctionAnswer: "-49",
  });
  expect(await t.resume()).toEqual(retryHint);
  const last = { ...second, position: 3, answer: "7" };
  const done = await t.save(last);
  expect(done).toMatchObject({
    stage: "return",
    position: 4,
    feedback:
      "Worked step. " + retry.explanation + " Ask your teacher to check this new problem with you.",
  });
  expect(done).not.toHaveProperty("correctionAnswer");
  expect(await t.resume()).toEqual(done);
  expect(await t.save(last)).toEqual(done);
  expect(t.tables.activity_submissions).toHaveLength(1);
  expect(t.original).toMatchObject(grade);
  expect(t.original.submissionData).toEqual(grade.submissionData);
  await expect(invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.second })).rejects.toThrow(
    "complete_practice",
  );
  expect((await t.rows())[0].checkpoint).toMatchObject({
    practice: [
      { prompt: step.prompt, answers: ["5", "-10/2"], outcome: "correct_after_hint" },
      { prompt: retry.prompt, answers: ["-49", "7"], outcome: "worked" },
    ],
  });
  await t.submit("9", "correct");
  t.tables.activity_submissions[1]._creationTime = 2;
  expect(await t.resume()).toBeUndefined();
  await expect(t.save(last)).rejects.toThrow("replay_conflict");
  const [latest, prior] = await t.rows();
  expect(latest.checkpoint).not.toHaveProperty("practice");
  expect(prior.checkpoint).toHaveProperty("practice");
  expect(t.tables.learning_evidence ?? []).toHaveLength(0);
  expect(t.tables.srs_review_log ?? []).toHaveLength(0);
});

it("prevents optional answers on a stale, wrong, changed or completed checkpoint", async () => {
  const t = await missedReview();
  for (const answer of ["", "0/0", "abc", "4".repeat(129)])
    await expect(t.save({ answer })).rejects.toThrow("invalid_answer");
  for (const change of [
    { position: 1 },
    { position: -1 },
    { position: 1.1 },
    { position: 4 },
    { submissionId: "different" },
    { prompt: t.guide.retry.prompt },
    { phaseId: t.first },
    { userId: t.teacher },
  ])
    await expect(t.save(change)).rejects.toThrow();
  expect(t.original.checkpointPractice).toBeUndefined();
  t.tables.class_enrollments[0].status = "inactive";
  await expect(t.save()).rejects.toThrow("not_allowed");
  t.tables.class_enrollments[0].status = "active";
  t.tables.phase_sections[0].sequenceOrder = 5;
  await expect(t.save()).rejects.toThrow();
  t.tables.phase_sections[0].sequenceOrder = 1;
  await t.save();
  const next = await t.save({ position: 1, answer: "6" });
  expect(next).toMatchObject({
    stage: "retry",
    feedback: "Worked step. " + t.guide.step.explanation,
  });
  await t.submit("8", "again");
  t.tables.activity_submissions[1]._creationTime = 2;
  await expect(t.save()).rejects.toThrow("replay_conflict");
  expect(await t.resume()).toMatchObject({ stage: "step", position: 0 });
  await t.db.insert("student_progress", {
    userId: t.user,
    phaseId: t.second,
    assignmentId: t.tables.class_lessons[0]._id,
    completedAt: Date.now(),
    status: "completed",
  });
  await expect(t.save({ submissionId: t.tables.activity_submissions[1]._id })).rejects.toThrow(
    "phase_completed",
  );
});

it("does not attach old practice to changed prompts or show inconsistent answers", async () => {
  const t = await missedReview();
  await t.save();
  const attempt = (t.original.checkpointPractice as Record<string, unknown>[])[0];
  for (const item of [
    { ...attempt, prompt: "a prior edition" },
    { ...attempt, correct: true },
    { ...attempt, answer: "1/0" },
  ]) {
    t.original.checkpointPractice = [item];
    const row = (await t.rows())[0];
    expect(row).toMatchObject({ score: 0, checkpoint: { attemptNumber: 1 } });
    expect(row.checkpoint).not.toHaveProperty("practice");
    expect(row.checkpoint).not.toHaveProperty("guidance");
    expect(row.checkpoint).not.toHaveProperty("check");
    expect(await t.resume()).toBeUndefined();
    await expect(t.save()).rejects.toThrow("replay_conflict");
  }
  expect((await t.submit("9", "direct")).score).toBe(1);
});

it("keeps optional answers with the class period that includes the missed checkpoint", async () => {
  const t = await missedReview();
  const at = Number(t.original.submittedAt);
  await t.save();
  const enrollment = t.tables.class_enrollments[0],
    assignment = t.tables.class_lessons[0];
  enrollment.enrolledAt = at;
  assignment.assignedAt = at;
  expect((await t.rows())[0].checkpoint).toHaveProperty("practice");
  expect((await t.rows())[0]).not.toHaveProperty("earlierWork");
  for (const [enrolledAt, assignedAt] of [
    [at + 1, at],
    [at, at + 1],
    [Number.NaN, at],
    [at, Number.NaN],
  ]) {
    enrollment.enrolledAt = enrolledAt;
    assignment.assignedAt = assignedAt;
    const row = (await t.rows())[0];
    expect(row).toMatchObject({ earlierWork: true, score: 0, canRecordExposure: false });
    expect(row.checkpoint).not.toHaveProperty("practice");
    expect(row.checkpoint).not.toHaveProperty("check");
    const lesson = await t.read();
    expect(lesson?.phases[1].sections[0]?.review).toBeUndefined();
    await expect(t.save()).rejects.toThrow();
  }
  enrollment.enrolledAt = 0;
  assignment.assignedAt = 0;
  enrollment.status = "withdrawn";
  await expect(t.rows()).rejects.toThrow("not_allowed");
  enrollment.status = "active";
  t.tables.classes[0].archived = true;
  await expect(t.rows()).rejects.toThrow("not_allowed");
  t.tables.classes[0].archived = false;
  t.tables.class_lessons.length = 0;
  expect(await t.rows()).toEqual([]);
});

it("separates two current assignments through correction, retry, review and completion", async () => {
  const slug = "module-12-lesson-5";
  const t = await checkpoint(slug);
  const userId = t.user;
  const a = t.tables.class_lessons[0]._id;
  const classId = await t.db.insert("classes", {
    teacherId: t.teacher,
    name: "Second",
    archived: false,
  });
  await t.db.insert("class_enrollments", {
    studentId: userId,
    classId,
    status: "active",
    enrolledAt: 0,
  });
  const b = await t.db.insert("class_lessons", { classId, lessonId: t.lesson, assignedAt: 0 });
  const load = (assignmentId?: string) => invoke(getLesson, t.ctx, { slug, userId, assignmentId });
  const finish = (assignmentId: string, phaseId = t.second) =>
    invoke(completePhase, t.ctx, { userId, phaseId, assignmentId });
  const submit = (assignmentId: string, answer: string, submissionKey: string) =>
    invoke(submitAnswer, t.ctx, {
      userId,
      assignmentId,
      phaseId: t.second,
      activityId: t.activity,
      answer,
      submissionKey,
    });
  const second = () =>
    invoke(getStudentEvidence, t.ctx, { studentId: userId, teacherId: t.teacher, classId });
  expect(await load()).toBeNull();
  expect(await load("missing")).toBeNull();
  await expect(t.submit("3")).rejects.toThrow("not_allowed");
  await expect(finish("missing", t.first)).rejects.toThrow("not_allowed");
  expect(await load(b)).toMatchObject({
    assignmentId: b,
    className: "Second",
    phases: [{ completed: false }, { unlocked: false }],
  });
  await expect(submit(b, "3", "miss")).rejects.toThrow("complete_previous_phase");
  await finish(b, t.first);
  await submit(a, "3", "miss");
  const row = t.tables.activity_submissions[0];
  expect(row.assignmentId).toBe(a);
  const review = (assignmentId: string) =>
    invoke(submitReview, t.ctx, {
      userId,
      assignmentId,
      phaseId: t.second,
      submissionId: row._id,
      position: 0,
      prompt: reviews[slug].specific.prompt,
      answer: "5",
    });
  await review(a);
  await expect(review(b)).rejects.toThrow("replay_conflict");
  await expect(submit(b, "3", "miss")).rejects.toThrow("replay_conflict");
  expect(await second()).toMatchObject({ submissions: [] });
  expect(JSON.stringify(await load(b))).not.toContain(reviews[slug].specific.hint);
  expect(await load(b)).not.toHaveProperty("phases.1.sections.0.saved");
  await submit(b, "9", "second-correct");
  await finish(b);
  await expect(finish(a)).rejects.toThrow("complete_practice");
  expect(await second()).toMatchObject({
    submissions: [{ answer: "9", checkpoint: { retry: false } }],
  });
  expect(await t.rows()).toMatchObject([
    { answer: "3", checkpoint: { practice: [{ answers: ["5"], outcome: "hint" }] } },
  ]);
  expect(JSON.stringify(await load(a))).toContain(reviews[slug].specific.hint);
  expect(await load(b)).toMatchObject({ phases: [{ completed: true }, { completed: true }] });
  await submit(a, "9", "first-correct");
  await finish(a);
  expect(await t.rows()).toMatchObject([
    { answer: "9", checkpoint: { retry: true } },
    { answer: "3" },
  ]);
  expect(t.tables.student_progress.map((p) => p.assignmentId)).toEqual([a, b, b, a]);
  t.tables.class_enrollments[0].status = "withdrawn";
  expect(await load(a)).toBeNull();
  await expect(finish(a)).rejects.toThrow("not_allowed");
  expect(await load()).toMatchObject({ assignmentId: b });
});

it("does not attach legacy classroom work to the current assignment", async () => {
  const t = await missedReview();
  await t.save();
  delete t.original.assignmentId;
  expect(await t.rows()).toEqual([]);
  expect(await t.resume()).toBeUndefined();
  await expect(t.save()).rejects.toThrow("replay_conflict");
  await expect(t.submit("3")).rejects.toThrow("replay_conflict");
  await t.submit("9", "new");
  delete t.tables.activity_submissions[1].assignmentId;
  await expect(invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.second })).rejects.toThrow(
    "complete_practice",
  );
  expect(t.tables.activity_submissions).toHaveLength(2);
  expect(t.original.checkpointPractice).toHaveLength(1);
});

it("rejects stale phase writes when a newer edition is also published", async () => {
  const t = await missedReview();
  await t.db.insert("lesson_versions", { lessonId: t.lesson, version: 3, status: "published" });
  const [previous] = await t.rows();
  expect(previous).toMatchObject({ earlierRevision: 2 });
  expect(previous).not.toHaveProperty("checkpoint");
  await expect(t.save()).rejects.toThrow("not_available");
  await expect(t.submit("9", "stale")).rejects.toThrow("not_available");
  await expect(invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.first })).rejects.toThrow(
    "not_available",
  );
});

it("ignores invalid class dates even if the other date is valid", async () => {
  const t = await missedReview();
  const enrollment = t.tables.class_enrollments[0];
  const assignment = t.tables.class_lessons[0];
  for (const key of ["assignedAt", "enrolledAt"]) {
    const row = key === "assignedAt" ? assignment : enrollment;
    row[key] = -Infinity;
    expect(await t.read()).toBeNull();
    await expect(t.save()).rejects.toThrow("not_allowed");
    row[key] = 0;
  }
});

it("distinguishes a missing square from a missed half and preserves the general question on existing work", async () => {
  const slug = "module-12-lesson-5";
  const { step, specific, retry } = reviews[slug];
  const t = await checkpoint(slug);
  const miss = await t.submit("6/2");
  expect(miss.review?.prompt).not.toBe(step.prompt);
  expect(miss.review?.prompt).toBe(specific.prompt);
  const saved = t.tables.activity_submissions[0];
  saved._creationTime = 1;
  const args = {
    userId: t.user,
    phaseId: t.second,
    submissionId: saved._id,
    prompt: step.prompt,
    position: 0,
    answer: "6",
  };
  await expect(invoke(submitReview, t.ctx, args)).rejects.toThrow("replay_conflict");
  saved.checkpointPractice = [{ prompt: step.prompt, answer: "6", correct: false }];
  expect((await t.read()).phases[1].sections[0].review).toMatchObject({
    prompt: step.prompt,
    hint: step.hint,
  });
  expect((await t.rows())[0].checkpoint).toMatchObject({
    guidance: reviews[slug].teacher,
    check: { prompt: step.prompt },
  });
  expect(
    await invoke(submitReview, t.ctx, { ...args, position: 1, answer: String(step.answer) }),
  ).toMatchObject({ stage: "retry", prompt: retry.prompt, feedback: step.explanation });
  expect(saved.score).toBe(0);
  expect(t.tables.activity_submissions).toHaveLength(1);
});

it("keeps the request for help after a worked step and a correct new problem", async () => {
  const t = await missedReview();
  await t.save();
  await t.save({ position: 1, answer: "6" });
  const { retry, source } = t.guide;
  const done = await t.save({ position: 2, prompt: retry.prompt, answer: String(retry.answer) });
  expect(done).toMatchObject({
    stage: "return",
    feedback: retry.explanation + " Ask your teacher about the worked step from " + source + ".",
  });
  expect(await t.resume()).toEqual(done);
  expect(t.original.score).toBe(0);
  expect((await t.rows())[0].checkpoint).toMatchObject({
    practice: [{ outcome: "worked" }, { outcome: "correct" }],
  });
});

it("shows a worked solution after two missed attempts on the specific step", async () => {
  const slug = "module-12-lesson-5";
  const t = await checkpoint(slug);
  const { specific, retry } = reviews[slug];
  const miss = await t.submit("3");
  t.tables.activity_submissions[0]._creationTime = 1;
  const args = {
    userId: t.user,
    phaseId: t.second,
    submissionId: miss.review!.submissionId,
    prompt: specific.prompt,
    answer: "99999999",
  };
  await invoke(submitReview, t.ctx, { ...args, position: 0 });
  const next = await invoke(submitReview, t.ctx, { ...args, position: 1 });
  expect(next).toMatchObject({
    stage: "retry",
    prompt: retry.prompt,
    feedback: "Worked step. " + specific.explanation,
  });
  expect((await t.rows())[0].checkpoint).toMatchObject({
    practice: [{ prompt: specific.prompt, outcome: "worked" }],
  });
  expect(await t.submit("9", "direct")).toMatchObject({ score: 1 });
});

it("keeps server times for individual answers across an exact retry and old records", async () => {
  const t = await missedReview();
  const start = Number(t.original.submittedAt);
  const clock = vi.spyOn(Date, "now").mockReturnValue(start + 1);
  try {
    await t.save();
    clock.mockReturnValue(start + 2);
    await t.save();
    await t.save({ answer: "-5", position: 1 });
    clock.mockReturnValue(start + 3);
    await t.save({ prompt: t.guide.retry.prompt, position: 2, answer: "49" });
    const attempts = t.original.checkpointPractice as { submittedAt?: number }[];
    expect(attempts.map((a) => a.submittedAt)).toEqual([start + 1, start + 2, start + 3]);
    expect((await t.rows())[0]).toMatchObject({
      score: 0,
      submittedAt: start,
      checkpoint: {
        practice: [
          { answerTimes: [start + 1, start + 2], outcome: "correct_after_hint" },
          { answerTimes: [start + 3], outcome: "correct" },
        ],
      },
    });
    delete attempts[0].submittedAt;
    expect((await t.rows())[0].checkpoint).toMatchObject({
      practice: [
        { answerTimes: [null, start + 2], answers: ["5", "-5"] },
        { answerTimes: [start + 3] },
      ],
    });
    expect(await t.resume()).toMatchObject({ stage: "return", position: 3 });
  } finally {
    clock.mockRestore();
  }
});

it("saves exact fractions for 13.1 and distinguishes incorrect fractions from format errors", async () => {
  const slug = "module-13-lesson-1";
  const t = await checkpoint(slug);
  const { specific, retry } = reviews[slug];
  for (const entry of ["-0.945945946", "-35.0/37", "-35/0", "-3 5/37"])
    await expect(t.submit(entry)).rejects.toThrow("invalid_answer");
  expect(t.tables.activity_submissions ?? []).toHaveLength(0);
  const miss = await t.submit("35/37");
  expect(miss.review?.prompt).toBe(specific.prompt);
  const practice = (position: number, prompt: string, answer: string) =>
    invoke(submitReview, t.ctx, {
      userId: t.user,
      phaseId: t.second,
      submissionId: miss.review!.submissionId,
      position,
      prompt,
      answer,
    });
  await expect(practice(0, specific.prompt, "-0.96")).rejects.toThrow("invalid_answer");
  expect(t.tables.activity_submissions[0]).not.toHaveProperty("checkpointPractice");
  await expect(practice(0, specific.prompt, "-96000000001/100000000000")).resolves.toMatchObject({
    position: 1,
    hint: specific.hint,
  });
  await expect(practice(1, specific.prompt, "48/−50")).resolves.toMatchObject({
    stage: "retry",
    position: 2,
  });
  await expect(practice(2, retry.prompt, "−30 / 34")).resolves.toMatchObject({ stage: "return" });
  expect((await t.read()).phases[1].sections[0]).toMatchObject({
    saved: { response: "35/37", correct: false },
    review: { stage: "return" },
  });
  const close = "-945945946/1000000000";
  await expect(t.submit(close, "near")).resolves.toMatchObject({ score: 0 });
  expect((await t.read()).phases[1].sections[0]).toMatchObject({
    saved: { response: close, correct: false },
  });
  const finish = () => invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.second });
  await expect(finish()).rejects.toThrow("complete_practice");
  await expect(t.submit("−70 / 74", "correct")).resolves.toMatchObject({ score: 1 });
  expect((await t.read()).phases[1].sections[0]).toMatchObject({
    saved: { response: "−70 / 74", correct: true },
  });
  await finish();
  expect(t.tables.activity_submissions.map((r) => r.score)).toEqual([0, 0, 1]);
});

it("checks the exact full-width fraction and restores the typed response in both views", async () => {
  const slug = "module-13-lesson-1";
  const t = await checkpoint(slug);
  const { specific, step } = reviews[slug];
  for (const entry of [
    "－０．９４５９４５９４６",
    "－３５．０／３７",
    "－３５／０",
    "－３ ５／３７",
  ])
    await expect(t.submit(entry)).rejects.toThrow("invalid_answer");
  const near = await t.submit("９４５９４５９４６／１０００００００００", "near");
  expect(near.review?.prompt).toBe(step.prompt);
  const miss = await t.submit("＋７０／７４", "wrong-sign");
  expect(miss.review?.prompt).toBe(specific.prompt);
  expect((await t.rows())[0]).toMatchObject({
    answer: "＋７０／７４",
    checkpoint: { guidance: specific.teacher },
  });
  const correction = await t.submit("－３５／３７", "correct");
  expect(correction.score).toBe(1);
  expect(await t.submit("－３５／３７", "correct")).toEqual(correction);
  expect((await t.read()).phases[1].sections[0]).toMatchObject({
    saved: { response: "－３５／３７", correct: true },
  });
  expect((await t.rows())[0]).toMatchObject({ answer: "－３５／３７", score: 1 });
  expect(t.tables.activity_submissions).toHaveLength(3);
});

it("replays previously accepted decimal checkpoint and review answers without changing old grades", async () => {
  const slug = "module-13-lesson-1";
  const t = await checkpoint(slug);
  const miss = await t.submit("35/37");
  const { specific } = reviews[slug];
  const oldStep = { prompt: specific.prompt, answer: "-0.96", correct: true };
  t.tables.activity_submissions[0].checkpointPractice = [oldStep];
  const read = async () => (await t.read()).phases[1].sections[0];
  expect(await read()).toMatchObject({ review: { stage: "retry", position: 1 } });
  await expect(
    invoke(submitReview, t.ctx, {
      userId: t.user,
      phaseId: t.second,
      submissionId: miss.review!.submissionId,
      position: 0,
      prompt: specific.prompt,
      answer: "-0.96",
    }),
  ).resolves.toMatchObject({ stage: "retry", position: 1 });
  expect(t.tables.activity_submissions[0].checkpointPractice).toEqual([oldStep]);
  const correct = await t.submit("-35/37", "old");
  const data = t.tables.activity_submissions[1].submissionData as {
    answers: { response: string };
    parts: { rawAnswer: string }[];
  };
  const oldAnswer = "-0.945945946";
  data.answers.response = oldAnswer;
  data.parts[0].rawAnswer = oldAnswer;
  expect(await read()).toMatchObject({ saved: { response: oldAnswer, correct: true } });
  expect(await t.submit(oldAnswer, "old")).toEqual(correct);
  await expect(t.submit(oldAnswer, "new")).rejects.toThrow("invalid_answer");
  await invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.second });
  expect(t.tables.activity_submissions.map((r) => r.score)).toEqual([0, 1]);
});

it.each([
  ["module-11-lesson-1", "What is the coefficient of x in 7x² − 6x + 8?", "-6"],
  ["module-12-lesson-1", "In y = 4x² − 7x + 2, find the signed coefficient of x.", "-7"],
] as const)(
  "keeps the signed coefficient check in %s and preserves saved practice",
  async (slug, prompt, answer) => {
    const t = await checkpoint(slug);
    expect(await t.submit("0")).toMatchObject({
      score: 0,
      review: { source: "This lesson", prompt },
    });
    t.tables.activity_submissions[0].checkpointPractice = [{ prompt, answer, correct: true }];
    expect((await t.read()).phases[1].sections[0]).toMatchObject({
      saved: { response: "0", correct: false },
      review: { stage: "retry", prompt: reviews[slug].retry.prompt },
    });
    const [row] = await t.rows();
    expect(row).toMatchObject({
      score: 0,
      checkpoint: {
        check: { source: "This lesson", prompt },
        practice: [{ answers: [answer], outcome: "correct" }],
      },
    });
    expect(row).not.toHaveProperty("checkpoint.check.skillId");
  },
);

it("keeps Lesson 9.8 elimination help with the missed checkpoint after reload and correction", async () => {
  const slug = "module-9-lesson-8";
  const { specific, retry } = reviews[slug];
  const t = await checkpoint(slug);
  const miss = await t.submit("4");
  expect(miss).toMatchObject({ score: 0, review: { prompt: specific.prompt } });
  t.tables.activity_submissions[0]._creationTime = 1;
  const practice = (position: number, prompt: string, answer: string) =>
    invoke(submitReview, t.ctx, {
      userId: t.user,
      phaseId: t.second,
      submissionId: miss.review!.submissionId,
      position,
      prompt,
      answer,
    });
  await practice(0, specific.prompt, "34");
  const load = async () => (await t.read()).phases[1].sections[0];
  expect((await load()).review).toMatchObject({
    prompt: specific.prompt,
    hint: expect.stringMatching(/add.*equations.*cancel/i),
  });
  await practice(1, specific.prompt, "17");
  expect((await load()).review).toMatchObject({
    stage: "retry",
    prompt: retry.prompt,
    feedback: specific.explanation,
  });
  await practice(2, retry.prompt, "9");
  expect(await load()).toMatchObject({
    saved: { response: "4", correct: false },
    review: { stage: "return" },
  });
  const finish = () => invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.second });
  await expect(finish()).rejects.toThrow("complete_practice");
  await expect(t.submit("2", "correction")).resolves.toMatchObject({ score: 1 });
  t.tables.activity_submissions[1]._creationTime = 2;
  expect(await load()).not.toHaveProperty("review");
  await finish();
  expect(await t.rows()).toMatchObject([
    { answer: "2", score: 1, checkpoint: { retry: true } },
    {
      answer: "4",
      score: 0,
      checkpoint: {
        guidance: specific.teacher,
        check: { skillId: specific.skillId, explanation: specific.explanation },
        practice: [
          { answers: ["34", "17"], outcome: "correct_after_hint" },
          { answers: ["9"], outcome: "correct" },
        ],
      },
    },
  ]);
});

it("reserves specific guidance for an exact error in both views", async () => {
  for (const [slug, near, exact] of [
    ["module-11-lesson-7", "25.0000000005", "50/2"],
    ["module-12-lesson-5", "180000000001/60000000000", "6/2"],
    ["module-13-lesson-1", "945945946/1000000000", "35/37"],
    ["module-7-lesson-6", "1200000001/10000000000", "3/25"],
  ] as const) {
    const t = await checkpoint(slug);
    const base = reviews[slug];
    const specific = "product" in base ? base.product : base.specific;
    expect((await t.submit(near)).review?.prompt).toBe(base.step.prompt);
    expect((await t.rows())[0].checkpoint?.guidance).toBe(base.teacher);
    expect((await t.submit(exact, "specific")).review?.prompt).toBe(specific.prompt);
  }
});

it("restores only the exact earlier Lesson 12.2 vertical check and flags the equal coordinates", async () => {
  const slug = "module-12-lesson-2";
  const t = await checkpoint(slug);
  const { specific, retry } = reviews[slug];
  const prompt =
    "The point (−3, 6) moves 5 units left and 14 units down. What is the new vertical coordinate?";
  const read = async () => (await t.read()).phases[1].sections[0];
  expect((await t.submit("2")).review?.prompt).toBe(specific.prompt);
  const saved = t.tables.activity_submissions[0];
  saved.checkpointPractice = [{ prompt, answer: "6", correct: false }];
  expect(await read()).toMatchObject({ review: { stage: "step", prompt, correctionAnswer: "6" } });
  saved.checkpointPractice = [{ prompt, answer: "-8", correct: true }];
  expect(await read()).toMatchObject({ review: { stage: "retry", prompt: retry.prompt } });
  const [row] = await t.rows();
  expect(row).toMatchObject({
    score: 0,
    checkpoint: { check: { prompt }, practice: [{ prompt, answers: ["-8"], outcome: "correct" }] },
  });
  expect(row.checkpoint?.guidance).toContain("Both coordinates were −8");
  saved.checkpointPractice = [
    { prompt: prompt.replace("5 units", "9 units"), answer: "-8", correct: true },
  ];
  expect((await read()).review).toBeUndefined();
});

it("keeps an old specific review and old grades without crediting new near misses", async () => {
  const slug = "module-12-lesson-5";
  const t = await checkpoint(slug);
  const { specific, retry } = reviews[slug];
  await t.submit("3.0000000005");
  const saved = t.tables.activity_submissions[0];
  saved.checkpointPractice = [{ prompt: specific.prompt, answer: "64.0000000005", correct: true }];
  const read = async () => (await t.read()).phases[1].sections[0];
  expect(await read()).toMatchObject({ review: { stage: "retry", prompt: retry.prompt } });
  expect((await t.rows())[0].checkpoint?.guidance).toBe(specific.teacher);
  const old = await t.submit("9", "old");
  const data = t.tables.activity_submissions[1].submissionData as {
    answers: { response: string };
    parts: { rawAnswer: string }[];
  };
  const near = "540000000001/60000000000";
  data.answers.response = near;
  data.parts[0].rawAnswer = near;
  expect(await t.submit(near, "old")).toEqual(old);
  expect(await read()).toMatchObject({ saved: { response: near, correct: true } });
  expect((await t.submit(near, "new")).score).toBe(0);
  expect(await read()).toMatchObject({ saved: { response: near, correct: false } });
});

it("separates a missing outer calculation from reversed order and old practice in Lesson 12.9", async () => {
  const slug = "module-12-lesson-9";
  const t = await checkpoint(slug);
  const { step, specific, retry } = reviews[slug];
  const prompt = "Given g(2) = 5 and f(t) = 3t − 4, find f(g(2)).";
  const read = async () => (await t.read()).phases[1].sections[0];
  const miss = await t.submit("18/2");
  expect(miss).toMatchObject({ score: 0, review: { prompt } });
  await invoke(submitReview, t.ctx, {
    userId: t.user,
    phaseId: t.second,
    submissionId: miss.review!.submissionId,
    position: 0,
    prompt,
    answer: String(3 * 5 - 4),
  });
  expect(await read()).toMatchObject({ review: { stage: "retry", prompt: retry.prompt } });
  expect((await t.rows())[0]).toMatchObject({
    score: 0,
    checkpoint: {
      check: { prompt, skillId: "math.us-hs.skill.evaluate-functions-at-numerical-inputs" },
      practice: [{ answers: ["11"], outcome: "correct" }],
    },
  });
  t.tables.activity_submissions[0].checkpointPractice = [
    { prompt: step.prompt, answer: String(step.answer), correct: true },
  ];
  expect(await read()).toMatchObject({ review: { stage: "retry", prompt: retry.prompt } });
  expect((await t.rows())[0]).toMatchObject({ checkpoint: { check: { prompt: step.prompt } } });
  expect((await t.submit("9.0000000001", "near")).review?.prompt).toBe(step.prompt);
  expect((await t.submit("16", "reverse")).review?.prompt).toBe(specific.prompt);
  expect((await t.submit("10", "correct")).score).toBe(1);
});

it.each([
  [
    "module-4-lesson-2",
    "225",
    "A segment has length d centimeters. If d² = 361, find d.",
    "19",
    "29",
    "15",
  ],
  [
    "module-12-lesson-3",
    "−4/2",
    "The graph crosses the x-axis at (−11, 0) and (11, 0). Enter the positive x-coordinate.",
    "11",
    "7",
    "2",
  ],
  [
    "module-12-lesson-4",
    "6/2",
    "The solutions of a quadratic equation are 8 and −6. Enter the smaller solution.",
    "-6",
    "-5",
    "2",
  ],
] as const)(
  "checks the choice of root in %s before assigning earlier work",
  async (slug, other, prompt, selection, followUp, correction) => {
    const t = await checkpoint(slug);
    const { step, specific, retry } = reviews[slug];
    const miss = await t.submit(other);
    expect(miss).toMatchObject({ score: 0, review: { source: "This lesson", prompt } });
    const read = async () => (await t.read()).phases[1].sections[0];
    const practice = (position: number, prompt: string, answer: string) =>
      invoke(submitReview, t.ctx, {
        userId: t.user,
        phaseId: t.second,
        submissionId: miss.review!.submissionId,
        position,
        prompt,
        answer,
      });
    await practice(0, prompt, selection);
    expect(await read()).toMatchObject({ review: { stage: "retry", prompt: retry.prompt } });
    await practice(1, retry.prompt, followUp);
    expect(await read()).toMatchObject({
      review: { stage: "return" },
      saved: { response: other, correct: false },
    });
    expect((await t.rows())[0]).toMatchObject({
      score: 0,
      checkpoint: {
        check: { prompt, source: "This lesson" },
        practice: [
          { answers: [selection], outcome: "correct" },
          { answers: [followUp], outcome: "correct" },
        ],
      },
    });
    expect((await t.rows())[0]).not.toHaveProperty("checkpoint.check.skillId");
    t.tables.activity_submissions[0].checkpointPractice = [
      { prompt: step.prompt, answer: String(step.answer), correct: true },
    ];
    expect(await read()).toMatchObject({ review: { stage: "retry", prompt: retry.prompt } });
    expect((await t.rows())[0]).toMatchObject({ checkpoint: { check: { prompt: step.prompt } } });
    expect((await t.submit("999", "general")).review?.prompt).toBe(step.prompt);
    expect((await t.submit(String(specific.wrong), "specific")).review?.prompt).toBe(
      specific.prompt,
    );
    expect((await t.submit(correction, "correct")).score).toBe(1);
    expect(t.tables.learning_evidence ?? []).toEqual([]);
  },
);

it.each([
  ["module-1-lesson-1", "2", "Solve 3t + 4 = 5t − 12. Find t.", "8"],
  ["module-5-lesson-5", "6/3", "Solve 2p + 5 = 5p − 10. Find p.", "5"],
  [
    "module-9-lesson-5",
    "9/3",
    "Use substitution to solve y = 2x − 1 and x + y = 20. Enter x.",
    "7",
  ],
] as const)(
  "checks the earlier equation and restores the original review in %s",
  async (slug, answer, prompt, solution) => {
    const t = await checkpoint(slug);
    const { step, specific, retry, equation } = reviews[slug];
    const system = slug === "module-9-lesson-5";
    const source = system ? "Integrated Math 1, Lesson 7.2" : "Integrated Math 1, Lesson 2.4";
    const freshAnswer = system ? "5" : "6";
    const miss = await t.submit(answer);
    expect(miss).toMatchObject({ score: 0, review: { prompt, source } });
    expect(miss.review).not.toHaveProperty("explanation");
    const read = async () => (await t.read()).phases[1].sections[0];
    const practice = (position: number, prompt: string, answer: string) =>
      invoke(submitReview, t.ctx, {
        userId: t.user,
        phaseId: t.second,
        submissionId: miss.review!.submissionId,
        position,
        prompt,
        answer,
      });
    expect(await practice(0, prompt, "2")).toMatchObject({ stage: "step", hint: equation.hint });
    expect(await read()).toMatchObject({ review: { position: 1, prompt, source } });
    const next = await practice(1, prompt, solution);
    expect(next).toMatchObject({
      stage: "retry",
      prompt: retry.prompt,
      feedback: equation.explanation,
    });
    expect(await practice(1, prompt, solution)).toEqual(next);
    await practice(2, retry.prompt, freshAnswer);
    expect(await read()).toMatchObject({
      review: { stage: "return" },
      saved: { response: answer, correct: false },
    });
    expect((await t.rows())[0]).toMatchObject({
      score: 0,
      checkpoint: {
        guidance: equation.teacher,
        check: {
          prompt,
          source,
          skillId: system
            ? "math.us-hs.skill.substitute-an-isolated-expression-to-solve-a-one-solution-li"
            : "math.us-hs.skill.solve-linear-equations-that-have-the-variable-on-both-sides",
        },
        practice: [
          { prompt, answers: ["2", solution], outcome: "correct_after_hint" },
          { prompt: retry.prompt, answers: [freshAnswer], outcome: "correct" },
        ],
      },
    });
    // A saved general check must still resume with the original question.
    t.tables.activity_submissions[0].checkpointPractice = [
      { prompt: step.prompt, answer: String(step.answer), correct: true },
    ];
    expect(await read()).toMatchObject({ review: { stage: "retry", prompt: retry.prompt } });
    expect((await t.rows())[0]).toMatchObject({ checkpoint: { check: { prompt: step.prompt } } });
    expect((await t.submit(system ? "3.0000000005" : "2.0000000005", "near")).review?.prompt).toBe(
      step.prompt,
    );
    expect((await t.submit(String(specific.wrong), "specific")).review?.prompt).toBe(
      specific.prompt,
    );
    expect((await t.submit("4", "correction")).score).toBe(1);
    expect(t.tables.learning_evidence ?? []).toEqual([]);
  },
);
