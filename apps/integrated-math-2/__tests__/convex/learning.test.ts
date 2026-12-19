// @vitest-environment node
import { it, expect } from "vitest";
import { database, invoke } from "../helpers/database";
import { getDashboardData } from "../../convex/student";
import questions from "../../curriculum/questions.json";
import { completePhase, getLesson, submitAnswer } from "../../convex/learning";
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
    archived: false,
  });
  await t.db.insert("class_enrollments", {
    classId: classroom,
    studentId: user,
    status: "active",
  });
  const lesson = await t.db.insert("lessons", { slug: "module-1-lesson-1" });
  await t.db.insert("class_lessons", { classId: classroom, lessonId: lesson });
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
  return { ...t, user, first, second, activity, teacherCredential };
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
  const dashboard = await invoke(getDashboardData, t.ctx, { userId: t.user });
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
  expect(await read()).toMatchObject({ id: t.activity, constantReview: true });
  expect(await read()).not.toHaveProperty("answer");
  await t.db.patch(t.activity, { props: { ...source, prompt: "Find a root." } });
  expect((await read()).constantReview).toBeUndefined();
  await t.db.patch(t.activity, { props: source });
  await t.db.patch(t.second, { phaseType: "guided_practice" });
  expect((await read()).constantReview).toBeUndefined();
  await t.db.patch(t.second, { phaseType: "assessment" });
  await t.db.patch(lessonId, { slug: "module-12-lesson-6" });
  expect((await read("module-12-lesson-6")).constantReview).toBeUndefined();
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
  expect((await read()).resumeConstantReview).toBeUndefined();
  await attempt("3", "first");
  for (const other of [
    { userId: "different learner" },
    { activityId: "different checkpoint" },
    { phaseId: t.first },
    { maxScore: 2 },
  ]) {
    await t.db.insert("activity_submissions", {
      ...ids,
      score: 1,
      maxScore: 1,
      ...other,
      _creationTime: 2,
    });
  }
  const review = await read();
  expect(review).toMatchObject({ constantReview: true, resumeConstantReview: true });
  expect(review).not.toHaveProperty("answer");
  expect(review).not.toHaveProperty("submissionData");
  await expect(invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.second })).rejects.toThrow(
    "complete_practice",
  );
  await attempt("18/2", "second");
  await invoke(submitAnswer, t.ctx, { ...ids, answer: "3", submissionKey: "first" });
  expect((await read()).resumeConstantReview).toBeUndefined();
  await attempt("6", "third");
  expect((await read()).resumeConstantReview).toBe(true);
  await invoke(completePhase, t.ctx, { userId: t.user, phaseId: t.second });
  expect((await read()).resumeConstantReview).toBeUndefined();
});
