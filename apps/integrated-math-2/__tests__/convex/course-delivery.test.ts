// @vitest-environment node
import { checkpointAnswer } from "../helpers/checkpoint-answer";
import { expect, it, vi } from "vitest";
import type { FunctionReturnType } from "convex/server";
import type { api, internal } from "../../convex/_generated/api";
import { database, invoke } from "../helpers/database";
import { assignLesson, createClass, getClass, joinClass } from "../../convex/classes";
import { completePhase, getLesson, submitAnswer, submitReview } from "../../convex/learning";
import { getCurriculum } from "../../convex/public";
import { listDrafts, previewDraft, publishLesson } from "../../convex/publication";
import { getDashboardData } from "../../convex/student";
import { getGradebook, getStudentEvidence, reviewCheckpointPaper } from "../../convex/teacher";
import previous from "../../convex/seed/previous-lesson-text.json";
import { independentText, seedModule } from "../../convex/seed/lesson_content";
import course from "../../curriculum/lessons.json";
import questions from "../../curriculum/questions.json";
import paper from "../../curriculum/independent-paper.json";
import reviews from "../../curriculum/checkpoint-review.json";
import { seedStandards } from "../../convex/seed/seed_standards";
import { seedModule1LessonStandards } from "../../convex/seed/seed_im2_module_1_standards";
import { seedModule2LessonStandards } from "../../convex/seed/seed_im2_module_2_standards";
import { seedModule3LessonStandards } from "../../convex/seed/seed_im2_module_3_standards";
import { seedModule4LessonStandards } from "../../convex/seed/seed_im2_module_4_standards";
import { seedModule5LessonStandards } from "../../convex/seed/seed_im2_module_5_standards";
import { seedModule6LessonStandards } from "../../convex/seed/seed_im2_module_6_standards";
import { seedModule7LessonStandards } from "../../convex/seed/seed_im2_module_7_standards";
import { seedModule8LessonStandards } from "../../convex/seed/seed_im2_module_8_standards";
import { seedModule9LessonStandards } from "../../convex/seed/seed_im2_module_9_standards";
import { seedModule10LessonStandards } from "../../convex/seed/seed_im2_module_10_standards";
import { seedModule11LessonStandards } from "../../convex/seed/seed_im2_module_11_standards";
import { seedModule12LessonStandards } from "../../convex/seed/seed_im2_module_12_standards";
import { seedModule13LessonStandards } from "../../convex/seed/seed_im2_module_13_standards";

// This is a disposable database. Publication here cannot change a school lesson.
async function releaseToClass(lessons: typeof course) {
  const { ctx, db, tables } = database();
  const account = async (role: "teacher" | "student" | "admin") => {
    const profile = { role, username: role, organizationId: "school" };
    const profileId = await db.insert("profiles", profile);
    await db.insert("auth_credentials", { ...profile, profileId, isActive: true });
    return profileId;
  };
  const adminId = await account("admin");
  const teacherId = await account("teacher");
  const userId = await account("student");
  const classCode = "delivery-test-class";
  const classId: string = await invoke(createClass, ctx, {
    teacherId,
    name: "IM2",
    joinCode: classCode,
  });
  await invoke(joinClass, ctx, { studentId: userId, classCode });
  const classroom = { teacherId, classId };
  const load = (slug: string): Promise<FunctionReturnType<typeof internal.learning.getLesson>> =>
    invoke(getLesson, ctx, { userId, slug });
  const dashboard = (): Promise<FunctionReturnType<typeof internal.student.getDashboardData>> =>
    invoke(getDashboardData, ctx, { userId, now: Date.now() });

  await invoke(seedStandards, ctx, {});
  const standards = [
    seedModule1LessonStandards,
    seedModule2LessonStandards,
    seedModule3LessonStandards,
    seedModule4LessonStandards,
    seedModule5LessonStandards,
    seedModule6LessonStandards,
    seedModule7LessonStandards,
    seedModule8LessonStandards,
    seedModule9LessonStandards,
    seedModule10LessonStandards,
    seedModule11LessonStandards,
    seedModule12LessonStandards,
    seedModule13LessonStandards,
  ];
  for (const unit of new Set(lessons.map((l) => l.unitNumber))) {
    await seedModule(ctx, unit);
    await invoke(standards[unit - 1], ctx, {});
  }
  expect(await invoke(getCurriculum, ctx, {})).toEqual([]);
  expect(await dashboard()).toEqual([]);

  await expect(invoke(listDrafts, ctx, { adminId: teacherId })).rejects.toThrow("not_allowed");
  const drafts: string[] = [];
  let cursor: string | null = null;
  do {
    const page: FunctionReturnType<typeof internal.publication.listDrafts> = await invoke(
      listDrafts,
      ctx,
      { adminId, cursor: cursor ?? undefined },
    );
    drafts.push(...page.drafts.map((d) => d.id));
    expect(drafts.length).toBeLessThanOrEqual(lessons.length);
    cursor = page.nextCursor;
  } while (cursor);
  expect(drafts).toHaveLength(lessons.length);
  expect(new Set(drafts).size).toBe(lessons.length);

  const source = new Map(lessons.map((l) => [l.slug, l]));
  for (const versionId of drafts) {
    const preview: FunctionReturnType<typeof internal.publication.previewDraft> = await invoke(
      previewDraft,
      ctx,
      { adminId, versionId },
    );
    if (!preview) throw Error("Missing draft " + versionId);
    expect(preview.status).toBe("draft");
    const slug = preview.slug as keyof typeof questions;
    const lesson = source.get(slug)!;
    const question = questions[slug];
    expect(preview.phases).toHaveLength(lesson.phases.length + 1);
    const task = preview.phases.find((p) => p.title === "Mixed Exercises");
    expect(task?.sections[0].body).toContain(paper[slug].prompt);
    const checkpoint = preview.phases.at(-1)!.sections[0].body;
    expect(checkpoint).toContain(question.prompt);
    expect(checkpoint).toContain("Answer: " + question.answer);
    expect(checkpoint).toContain(question.explanation);
    const lessonId = tables.lessons.find((l) => l.slug === slug)!._id;
    const assignment = { ...classroom, lessonId };
    await expect(invoke(assignLesson, ctx, assignment)).rejects.toThrow("not_available");
    await invoke(publishLesson, ctx, { adminId, versionId });
    expect(await load(slug)).toBeNull();
    await invoke(assignLesson, ctx, assignment);
  }
  const published: FunctionReturnType<typeof api.public.getCurriculum> = await invoke(
    getCurriculum,
    ctx,
    {},
  );
  expect(published.flatMap((unit) => unit.lessons.map((lesson) => lesson.slug))).toEqual(
    lessons.map((l) => l.slug),
  );
  expect(await invoke(listDrafts, ctx, { adminId })).toEqual({ drafts: [], nextCursor: null });
  const roster: FunctionReturnType<typeof internal.classes.getClass> = await invoke(
    getClass,
    ctx,
    classroom,
  );
  expect(roster.assignedLessonIds).toHaveLength(lessons.length);
  expect(roster.paperTasks).toHaveLength(lessons.length);
  for (const row of published.flatMap((unit) => unit.lessons)) {
    expect(roster.paperTasks.find((t) => t.lessonId === row.id)).toEqual({
      lessonId: row.id,
      ...paper[row.slug as keyof typeof paper],
    });
  }
  expect(roster.students).toEqual([{ id: userId, name: "student" }]);
  const initial = await dashboard();
  expect(initial.map((l) => l.slug)).toEqual(lessons.map((l) => l.slug));
  return { ctx, db, tables, classroom, userId, adminId, initial, source, load, dashboard };
}

it("shows all 96 lessons on the roster and dashboard after review, publication and assignment", async () => {
  expect(course).toHaveLength(96);
  const { initial, db, ctx, userId, classroom, dashboard, tables } = await releaseToClass(course);
  expect(initial.reduce((total, l) => total + l.total, 0)).toBe(978);
  const firstLesson = initial[0].id;
  const firstVersion = tables.lesson_versions.find((v) => v.lessonId === firstLesson)!;
  const phases = tables.phase_versions.filter((p) => p.lessonVersionId === firstVersion._id);
  await db.insert("student_progress", {
    userId: userId,
    phaseId: phases[0]._id,
    status: "completed",
    createdAt: 1,
    updatedAt: 1,
  });
  await db.insert("student_progress", {
    userId: userId,
    lessonId: firstLesson,
    phaseId: phases[1]._id,
    status: "in_progress",
    createdAt: 1,
    updatedAt: 1,
  });
  expect((await dashboard())[0].completed).toBe(0);
  const before: FunctionReturnType<typeof internal.teacher.getGradebook> = await invoke(
    getGradebook,
    ctx,
    { ...classroom, unitNumber: 1 },
  );
  expect(before.students[0].completed[0]).toBe(0);
  await db.insert("student_progress", {
    userId,
    assignmentId: initial[0].assignmentId,
    phaseId: phases[0]._id,
    status: "completed",
    completedAt: Date.now(),
    createdAt: Date.now(),
    updatedAt: Date.now(),
  });
  const spy = vi.spyOn(ctx.db, "query");
  const reads = () => spy.mock.calls.filter(([table]) => table === "student_progress").length;
  expect((await dashboard())[0].completed).toBe(1);
  expect(reads()).toBeLessThanOrEqual(course.length + 1);
  spy.mockClear();
  const gradebook: FunctionReturnType<typeof internal.teacher.getGradebook> = await invoke(
    getGradebook,
    ctx,
    { ...classroom, unitNumber: 1 },
  );
  expect(gradebook.students[0].completed[0]).toBe(1);
  expect(reads()).toBeLessThanOrEqual(gradebook.lessons.length + 1);
  spy.mockRestore();
  expect(initial.map((row) => row.total)).toEqual(course.map((lesson) => lesson.phases.length + 1));
});

// Each group exercises multiple pages of teacher evidence on a fresh class.
it.each([
  [1, 4],
  [5, 8],
  [9, 13],
])("retains misses and corrections across modules %i through %i", async (first, last) => {
  const lessons = course.filter((l) => first <= l.unitNumber && l.unitNumber <= last);
  const { ctx, tables, classroom, userId, initial, source, load, dashboard } =
    await releaseToClass(lessons);
  for (const row of initial) {
    const slug = row.slug as keyof typeof questions;
    const { prompt } = questions[slug];
    const review = reviews[slug];
    const student = (await load(slug))!;
    expect(student.standards?.length).toBeGreaterThan(0);
    expect(student.phases).toHaveLength(source.get(slug)!.phases.length + 1);
    expect(row.completed).toBe(0);
    expect(row.total).toBe(student.phases.length);
    const phaseId = student.phases.at(-1)!.id;
    expect(student.phases.at(-1)).toMatchObject({ unlocked: false, sections: [] });
    for (const phase of student.phases.slice(0, -1))
      await invoke(completePhase, ctx, { userId, phaseId: phase.id });
    const ready = (await load(slug))!;
    const lesson = source.get(slug)!;
    for (const phase of lesson.phases.filter((p) => p.phaseType === "explore")) {
      const section = ready.phases[phase.phaseNumber - 1].sections[0];
      if (section.kind !== "text") throw Error("Missing exploration");
      expect(section.markdown, slug).not.toMatch(
        /\bstudents?\b|\bThey (?:also|discover|explore|consider|notice)/i,
      );
      expect(section.markdown, slug).toContain("Answer the question");
      expect(section.markdown, slug).toContain(phase.markdown.split("Inquiry Question:")[1].trim());
    }
    const onPaper = ready.phases.find((p) => p.title === "Mixed Exercises")?.sections[0];
    expect(onPaper).toMatchObject({
      kind: "text",
      markdown: expect.stringContaining(paper[slug].prompt),
    });
    if (onPaper?.kind !== "text") throw Error("Missing paper task");
    const work = onPaper.markdown;
    const original = lesson.phases.find((p) => p.phaseType === "independent_practice")!.markdown;
    const code = [lesson.unitNumber, lesson.orderIndex]
      .map((n) => String(n).padStart(2, "0"))
      .join("");
    expect(work, slug).toContain("](/curriculum/worksheets/Int2_" + code + "_practice.pdf)");
    expect(work, slug).toMatch(/problems \d+ to \d+/i);
    expect(work, slug).not.toMatch(
      /Practice involves|Problems include|The mixed exercises provide|The mixed exercises section|Practice includes|Practice covers|provide (?:additional |extensive )?practice|Writing two-column proofs/,
    );
    expect(work, slug).not.toContain(paper[slug].solution);
    expect(work, slug).not.toContain(paper[slug].criteria);
    expect(work.match(/!\[[^\]]*\]\([^)]+\)/g)).toEqual(original.match(/!\[[^\]]*\]\([^)]+\)/g));
    const range = original.match(/^Problems (\d+)[–-](\d+)/);
    if (range) expect(work, slug).toContain("problems " + range[1] + " to " + range[2]);
    if (["0104", "0707", "0902", "0903", "0904", "0905", "1209"].includes(code))
      expect(work, slug).toContain(original);
    if (code === "1301") expect(work).toMatch(/Problem 11.*possible sine value/);
    if (code === "1302") expect(work).toMatch(/Problem 9.*30°.*Problem 23.*90°/);
    if (code === "0101") expect(work).toContain("problems 11 to 24");
    if (code === "0103") expect(work).toContain("problems 16 to 28 and 30 to 36");
    if (code === "0702") expect(work).toContain("Create a Venn diagram for months with 31 days");
    if (code === "0807") expect(work).toContain("Describe the translation in [y = x^2 - 4]");
    if (code === "1101") expect(work).toContain("Find and correct errors");
    if (code === "0704") expect(work).toContain(String.raw`\,_{n}C_{r}`);
    if (code === "0708")
      expect(
        ready.phases.some((p) =>
          p.sections.some((s) => s.kind === "text" && s.markdown.includes("Students buy 181")),
        ),
      ).toBe(true);
    const exercise = ready.phases.at(-1)!.sections[0];
    if (exercise.kind !== "question") throw Error("Missing checkpoint for " + slug);
    expect(exercise.prompt).toBe(prompt);
    expect(exercise).not.toHaveProperty("answer");
    expect(exercise).not.toHaveProperty("review");
    expect(exercise).not.toHaveProperty("explanation");
    const request = { userId, phaseId, activityId: exercise.id };
    const miss = { ...request, answer: "99999999/1", submissionKey: slug + "-miss" };
    const initialMiss: FunctionReturnType<typeof internal.learning.submitAnswer> = await invoke(
      submitAnswer,
      ctx,
      miss,
    );
    expect(initialMiss).toMatchObject({
      score: 0,
      maxScore: 1,
      review: { source: review.source, stage: "step", prompt: review.step.prompt },
    });
    if (!initialMiss.review) throw Error("Missing review for " + slug);
    const practice = { userId, phaseId, submissionId: initialMiss.review.submissionId };
    const next = await invoke(submitReview, ctx, {
      ...practice,
      position: 0,
      prompt: review.step.prompt,
      answer: checkpointAnswer(review.step),
    });
    expect(next).toMatchObject({
      stage: "retry",
      prompt: review.retry.prompt,
      feedback: review.step.explanation,
    });
    expect((await load(slug))?.phases.at(-1)?.sections[0]).toMatchObject({ review: next });
    const done = await invoke(submitReview, ctx, {
      ...practice,
      position: 1,
      prompt: review.retry.prompt,
      answer: checkpointAnswer(review.retry),
    });
    expect(done).toMatchObject({ stage: "return", feedback: review.retry.explanation });
    expect(await invoke(submitAnswer, ctx, miss)).toMatchObject({ score: 0, review: done });
    await expect(invoke(completePhase, ctx, { userId, phaseId })).rejects.toThrow(
      "complete_practice",
    );
    const { specific } = review;
    expect(specific, slug).toBeDefined();
    const targeted = {
      ...request,
      answer: slug === "module-13-lesson-1" ? "35/37" : String(specific.wrong),
      submissionKey: slug + "-specific",
    };
    const error: FunctionReturnType<typeof internal.learning.submitAnswer> = await invoke(
      submitAnswer,
      ctx,
      targeted,
    );
    expect(error).toMatchObject({
      score: 0,
      maxScore: 1,
      review: {
        stage: "step",
        prompt: specific.prompt,
        title: specific.title,
        source: specific.source,
        position: 0,
      },
    });
    if (!error.review) throw Error("No specific step for " + slug);
    for (const field of ["teacher", "answer", "explanation", "skillId", "hint", "wrong"])
      expect(error.review).not.toHaveProperty(field);
    expect((await load(slug))?.phases.at(-1)?.sections[0]).toMatchObject({ review: error.review });
    const step = {
      userId,
      phaseId,
      submissionId: error.review.submissionId,
      prompt: specific.prompt,
      position: 0,
      answer: "99999999/1",
    };
    await expect(
      invoke(submitReview, ctx, { ...step, prompt: review.step.prompt }),
    ).rejects.toThrow("replay_conflict");
    const hint = await invoke(submitReview, ctx, step);
    expect(hint).toMatchObject({ position: 1, stage: "step", hint: specific.hint });
    expect(await invoke(submitReview, ctx, step)).toEqual(hint);
    expect((await load(slug))?.phases.at(-1)?.sections[0]).toMatchObject({ review: hint });
    const retry = await invoke(submitReview, ctx, {
      ...step,
      position: 1,
      answer: checkpointAnswer(specific),
    });
    expect(retry).toMatchObject({
      stage: "retry",
      position: 2,
      feedback: specific.explanation,
      prompt: review.retry.prompt,
    });
    const back = await invoke(submitReview, ctx, {
      ...step,
      position: 2,
      prompt: review.retry.prompt,
      answer: checkpointAnswer(review.retry),
    });
    expect(back).toMatchObject({ stage: "return", feedback: review.retry.explanation });
    expect(await invoke(submitAnswer, ctx, targeted)).toMatchObject({ score: 0, review: back });
    await expect(invoke(completePhase, ctx, { userId, phaseId })).rejects.toThrow(
      "complete_practice",
    );
    const correct = {
      ...request,
      answer: checkpointAnswer(questions[slug]),
      submissionKey: slug + "-correct",
    };
    const result = await invoke(submitAnswer, ctx, correct);
    expect(result).toMatchObject({
      score: 1,
      maxScore: 1,
      feedback: expect.stringContaining(questions[slug].explanation),
    });
    expect(await invoke(submitAnswer, ctx, correct)).toEqual(result);
    await invoke(completePhase, ctx, { userId, phaseId });
  }
  const complete = await dashboard();
  expect(complete).toHaveLength(lessons.length);
  expect(complete.every((row) => row.completed === row.total)).toBe(true);
  await expect(
    invoke(getStudentEvidence, ctx, {
      teacherId: userId,
      classId: classroom.classId,
      studentId: userId,
    }),
  ).rejects.toThrow("not_allowed");
  let cursor: string | null = null;
  const attempts: FunctionReturnType<typeof internal.teacher.getStudentEvidence>["submissions"] =
    [];
  do {
    const page: FunctionReturnType<typeof internal.teacher.getStudentEvidence> = await invoke(
      getStudentEvidence,
      ctx,
      { ...classroom, studentId: userId, cursor: cursor ?? undefined },
    );
    attempts.push(...page.submissions);
    expect(attempts.length).toBeLessThanOrEqual(lessons.length * 3);
    cursor = page.nextCursor;
  } while (cursor);
  expect(attempts).toHaveLength(lessons.length * 3);
  for (const [index, lesson] of lessons.toReversed().entries()) {
    const slug = lesson.slug as keyof typeof questions;
    const { prompt, explanation } = questions[slug];
    const guide = reviews[slug];
    expect(attempts[index * 3]).toMatchObject({
      prompt,
      answer: checkpointAnswer(questions[slug]),
      score: 1,
      feedback: expect.stringContaining(explanation),
      checkpoint: { lessonSlug: slug, attemptNumber: 3, retry: true },
    });
    const { specific } = guide;
    const missed = attempts[index * 3 + 1];
    expect(missed).toMatchObject({
      prompt,
      answer: slug === "module-13-lesson-1" ? "35/37" : String(specific.wrong),
      score: 0,
      checkpoint: {
        lessonSlug: slug,
        attemptNumber: 2,
        retry: true,
        guidance: specific.teacher,
        check: {
          source: specific.source,
          prompt: specific.prompt,
          explanation: specific.explanation,
        },
        practice: [
          {
            prompt: specific.prompt,
            answers: ["99999999/1", checkpointAnswer(specific)],
            outcome: "correct_after_hint",
          },
          {
            prompt: guide.retry.prompt,
            answers: [checkpointAnswer(guide.retry)],
            outcome: "correct",
          },
        ],
      },
    });
    expect(missed.checkpoint?.check?.skillId).toBe(
      "skillId" in specific ? specific.skillId : undefined,
    );
    expect(attempts[index * 3 + 2]).toMatchObject({
      prompt,
      answer: "99999999/1",
      score: 0,
      checkpoint: {
        lessonSlug: slug,
        attemptNumber: 1,
        retry: false,
        guidance: guide.teacher,
        practice: [
          {
            prompt: guide.step.prompt,
            answers: [checkpointAnswer(guide.step)],
            outcome: "correct",
          },
          {
            prompt: guide.retry.prompt,
            answers: [checkpointAnswer(guide.retry)],
            outcome: "correct",
          },
        ],
        check: {
          source: guide.source,
          prompt: guide.step.prompt,
          ...("skillId" in guide ? { skillId: guide.skillId } : {}),
        },
      },
    });
  }
  expect(tables.learning_evidence ?? []).toHaveLength(0);
  expect(tables.srs_cards ?? []).toHaveLength(0);
  expect(tables.srs_review_log ?? []).toHaveLength(0);
});

it("routes the Lesson 7.6 product to an addition check and preserves earlier recorded steps", async () => {
  const slug = "module-7-lesson-6";
  const { ctx, classroom, userId, load, tables } = await releaseToClass(
    course.filter((lesson) => lesson.unitNumber === 7),
  );
  const lesson = (await load(slug))!;
  for (const phase of lesson.phases.slice(0, -1))
    await invoke(completePhase, ctx, { userId, phaseId: phase.id });
  const phase = (await load(slug))!.phases.at(-1)!;
  const question = phase.sections[0];
  if (question.kind !== "question") throw Error("Missing checkpoint");
  const phaseId = phase.id;
  const submit = (
    answer: string,
  ): Promise<FunctionReturnType<typeof internal.learning.submitAnswer>> =>
    invoke(submitAnswer, ctx, {
      userId,
      phaseId,
      activityId: question.id,
      answer,
      submissionKey: "answer-" + answer,
    });
  const { step, specific, product, retry } = reviews[slug];
  expect((await submit("0.7")).review?.prompt).toBe(specific.prompt);
  expect((await submit("0.121")).review?.prompt).toBe(step.prompt);
  const miss = await submit("0.12");
  expect(miss.review?.title).toBe("Choose the rule for either event");
  expect(product.wrong).toBeCloseTo(0.4 * 0.3, 9);
  expect(product.answer).toBe((6 + 3) / 20);
  expect(miss.review).toMatchObject({ prompt: product.prompt, source: product.source });
  const earlier = tables.activity_submissions.find((row) => row._id === miss.review?.submissionId)!;
  earlier.checkpointPractice = [
    { prompt: step.prompt, answer: "3", correct: true },
    { prompt: retry.prompt, answer: "0.75", correct: true },
  ];
  const saved = structuredClone(earlier);
  expect((await load(slug))?.phases.at(-1)?.sections[0]).toMatchObject({
    review: { stage: "return", position: 2, title: reviews[slug].title },
  });
  expect(earlier).toEqual(saved);
  const fresh = await submit("3/25");
  expect(fresh).toMatchObject({ score: 0, review: { stage: "step", prompt: product.prompt } });
  const respond = (position: number, prompt: string, answer: string) =>
    invoke(submitReview, ctx, {
      userId,
      phaseId,
      submissionId: fresh.review!.submissionId,
      position,
      prompt,
      answer,
    });
  await expect(respond(0, specific.prompt, "28")).rejects.toThrow("replay_conflict");
  expect(await respond(0, product.prompt, "0.045")).toMatchObject({ hint: product.hint });
  expect((await load(slug))?.phases.at(-1)?.sections[0]).toMatchObject({
    review: { prompt: product.prompt, hint: product.hint, position: 1 },
  });
  expect(await respond(1, product.prompt, "9/20")).toMatchObject({
    stage: "retry",
    prompt: retry.prompt,
    feedback: product.explanation,
  });
  expect(await respond(2, retry.prompt, "0.75")).toMatchObject({ stage: "return" });
  const evidence: FunctionReturnType<typeof internal.teacher.getStudentEvidence> = await invoke(
    getStudentEvidence,
    ctx,
    { ...classroom, studentId: userId },
  );
  expect(evidence.submissions[0]).toMatchObject({
    score: 0,
    checkpoint: {
      guidance: product.teacher,
      check: { prompt: product.prompt },
      practice: [
        { prompt: product.prompt, outcome: "correct_after_hint" },
        { prompt: retry.prompt, outcome: "correct" },
      ],
    },
  });
  expect(evidence.submissions[1].checkpoint?.check?.prompt).toBe(step.prompt);
  expect(earlier).toEqual(saved);
  const correct = await submit("0.6");
  expect(correct.score).toBe(1);
  expect(correct.review).toBeUndefined();
  expect(tables.learning_evidence ?? []).toEqual([]);
});

it.each(["module-7-lesson-7", "module-12-lesson-9"] as const)(
  "keeps scores for the original %s questions separate after publication into an active class",
  async (slug) => {
    const unit = course.find((l) => l.slug === slug)!.unitNumber;
    const { ctx, db, tables, classroom, userId, adminId, initial, load, dashboard } =
      await releaseToClass(course.filter((l) => l.unitNumber === unit));
    const { id: lessonId, assignmentId, total } = initial.find((l) => l.slug === slug)!;
    const evidence = (): Promise<FunctionReturnType<typeof internal.teacher.getStudentEvidence>> =>
      invoke(getStudentEvidence, ctx, { ...classroom, studentId: userId });
    const reach = async () => {
      const lesson = (await load(slug))!;
      expect(lesson.assignmentId).toBe(assignmentId);
      for (const phase of lesson.phases.slice(0, -1))
        await invoke(completePhase, ctx, { userId, assignmentId, phaseId: phase.id });
      const phase = (await load(slug))!.phases.at(-1)!;
      const question = phase.sections[0];
      if (question.kind !== "question") throw Error("Missing checkpoint");
      expect(question).not.toHaveProperty("review");
      return { userId, assignmentId, phaseId: phase.id, activityId: question.id };
    };
    const old = await reach();
    // Model one previous question and one unchanged question in a replaced edition.
    const original =
      slug === "module-7-lesson-7"
        ? {
            ...questions[slug],
            prompt: "What is half of one?",
            answer: 0.5,
            explanation: "One half is 0.5.",
          }
        : questions[slug];
    await db.patch(old.activityId, { props: original });
    await invoke(submitAnswer, ctx, { ...old, answer: "999999", submissionKey: "first" });
    await invoke(submitAnswer, ctx, {
      ...old,
      answer: String(original.answer),
      submissionKey: "retry",
    });
    await invoke(completePhase, ctx, { userId, assignmentId, phaseId: old.phaseId });
    const saved = structuredClone(tables.activity_submissions);
    const progress = structuredClone(tables.student_progress);
    const draft = (await seedModule(ctx, unit)).lessons.find((l) => l.lessonId === lessonId)!;
    expect((await dashboard()).find((l) => l.slug === slug)?.completed).toBe(total);
    await invoke(publishLesson, ctx, { adminId, versionId: draft.lessonVersionId });
    expect(tables.activity_submissions).toEqual(saved);
    expect(tables.student_progress).toEqual(progress);
    expect((await dashboard()).find((l) => l.slug === slug)).toMatchObject({
      assignmentId,
      completed: 0,
    });
    await expect(
      invoke(submitAnswer, ctx, { ...old, answer: "1", submissionKey: "stale" }),
    ).rejects.toThrow("not_available");
    const replacement = await reach();
    expect(replacement.phaseId).not.toBe(old.phaseId);
    await invoke(submitAnswer, ctx, { ...replacement, answer: "99999", submissionKey: "current" });
    const [current, pass, miss] = (await evidence()).submissions;
    expect(current).toMatchObject({
      prompt: questions[slug].prompt,
      score: 0,
      checkpoint: { attemptNumber: 1, retry: false },
    });
    expect(current).not.toHaveProperty("earlierRevision");
    for (const [row, score] of [
      [pass, 1],
      [miss, 0],
    ] as const) {
      expect(row).toMatchObject({
        earlierRevision: 2,
        prompt: original.prompt,
        score,
        canRecordExposure: false,
      });
      expect(row).not.toHaveProperty("checkpoint");
      expect(row).not.toHaveProperty("unverifiedCheckpoint");
    }
    const oldSection = tables.phase_sections.find((s) => s.phaseVersionId === old.phaseId)!;
    await db.patch(oldSection._id, { content: { activityId: replacement.activityId } });
    const invalid = (await evidence()).submissions[1];
    expect(invalid).toMatchObject({ earlierRevision: 2, unverifiedCheckpoint: true });
    expect(invalid).not.toHaveProperty("prompt");
  },
);

it("describes the numbered diagrams in Lesson 1.4 and preserves teacher edits", async () => {
  const { ctx, tables, userId, load } = await releaseToClass(
    course.filter((l) => l.unitNumber === 1),
  );
  const slug = "module-1-lesson-4";
  const lesson = (await load(slug))!;
  for (const phase of lesson.phases.slice(0, 4))
    await invoke(completePhase, ctx, { userId, phaseId: phase.id });
  const ready = (await load(slug))!;
  const example = ready.phases[1].sections[0];
  const mixed = ready.phases[4].sections[0];
  if (example.kind !== "text" || mixed.kind !== "text") throw Error("Missing diagram");
  expect(example.markdown).toContain("X, T, W and V");
  expect(example.markdown).toContain("2 at T, 3 at U and 1 at W");
  expect(example.markdown).toContain("4 at W, 5 at U and 6 at V");
  expect(example.markdown).toContain("Angle 7 is angle XTU");
  expect(example.markdown).toContain("module-1-lesson-4/image1.png");
  expect(mixed.markdown).toContain("Squares 1 and 3 meet at the 47° angle");
  expect(mixed.markdown).toContain("Squares 2 and 3 meet at the 54° angle");
  expect(mixed.markdown).toContain("5 at A, 4 at B and 6 at C");
  expect(mixed.markdown).toContain("2 at A, 1 at B and 7 at C");
  expect(mixed.markdown).toContain("10 at A, 12 at O and 11 at D");
  expect(mixed.markdown).toContain("9 at C, 13 at O and 14 at D");
  expect(mixed.markdown).toContain("3 at A and 8 at C");
  expect(mixed.markdown).toContain("AB is 17 cm, AC is 12 cm and BC is 11 cm");
  expect(mixed.markdown).toContain("CD is 8 cm and BD is 10 cm");
  expect(mixed.markdown).toContain("1 at A, 2 at B and 3 at C");
  expect(mixed.markdown).toContain("4 at C, 5 at B and 6 at D");
  for (const index of [1, 4]) {
    const row = tables.phase_sections.find((s) => s.phaseVersionId === ready.phases[index].id)!;
    const markdown =
      (row.content as { markdown: string }).markdown + "\n\nUse the diagram on the board.";
    row.content = { markdown };
    expect((await load(slug))!.phases[index].sections[0]).toEqual({ kind: "text", markdown });
  }
});

it("displays older math in all eight unedited sections without changing assignments or scores", async () => {
  const { ctx, tables, userId, load } = await releaseToClass(
    course.filter((l) => [6, 7, 12].includes(l.unitNumber)),
  );
  const slugs = Object.keys(previous) as (keyof typeof previous)[];
  expect(slugs).toHaveLength(8);
  for (const slug of slugs) {
    const lesson = (await load(slug))!;
    const { assignmentId } = lesson;
    const { phaseNumber, markdown } = previous[slug];
    const phase = lesson.phases[phaseNumber - 1];
    expect(phase.sections).toHaveLength(0);
    for (const p of lesson.phases.slice(0, -1))
      await invoke(completePhase, ctx, { userId, assignmentId, phaseId: p.id });
    const checkpoint = (await load(slug))!.phases.at(-1)!;
    const question = checkpoint.sections[0];
    if (question.kind !== "question") throw Error("Missing checkpoint");
    await invoke(submitAnswer, ctx, {
      userId,
      assignmentId,
      phaseId: checkpoint.id,
      activityId: question.id,
      answer: String(questions[slug].answer),
      submissionKey: slug,
    });
    const fresh = await load(slug);
    const saved = tables.phase_sections.find((s) => s.phaseVersionId === phase.id)!;
    const old =
      slug === "module-7-lesson-4" ? independentText(paper[slug].prompt, markdown) : markdown;
    saved.content = { markdown: old };
    const before = structuredClone([saved, tables.student_progress, tables.activity_submissions]);
    expect(await load(slug), slug).toEqual(fresh);
    expect([saved, tables.student_progress, tables.activity_submissions]).toEqual(before);
  }
});

it("keeps the exact 7.4 key and directions for the earlier edition, and never replaces teacher edits", async () => {
  const slug = "module-7-lesson-4";
  const { ctx, tables, classroom, userId, load } = await releaseToClass(
    course.filter((l) => l.unitNumber === 7),
  );
  const lesson = (await load(slug))!;
  const paperIndex = previous[slug].phaseNumber - 1;
  for (const phase of lesson.phases.slice(0, paperIndex))
    await invoke(completePhase, ctx, {
      userId,
      assignmentId: lesson.assignmentId,
      phaseId: phase.id,
    });
  const section = tables.phase_sections.find(
    (s) => s.phaseVersionId === lesson.phases[paperIndex].id,
  )!;
  const key = async () => {
    const roster: FunctionReturnType<typeof internal.classes.getClass> = await invoke(
      getClass,
      ctx,
      classroom,
    );
    return roster.paperTasks.find((task) => task.lessonId === lesson.id);
  };
  const read = async () => (await load(slug))!.phases[paperIndex].sections[0];
  const current = await read();
  const earlier = independentText(paper[slug].prompt, previous[slug].markdown);
  section.content = { markdown: earlier };
  expect(await key()).toMatchObject(paper[slug]);
  expect(await read()).toEqual(current);
  const savedPhase = tables.phase_versions.find((p) => p._id === lesson.phases[paperIndex].id)!;
  const version = tables.lesson_versions.find((v) => v._id === savedPhase.lessonVersionId)!;
  version.version = 3;
  expect(await key()).toBeUndefined();
  expect(await read()).toEqual({ kind: "text", markdown: earlier });
  version.version = 2;
  for (const markdown of [
    earlier + " Extra work.",
    earlier.replace(paper[slug].prompt, "New task."),
  ]) {
    section.content = { markdown };
    expect(await key()).toBeUndefined();
    expect(await read()).toEqual({ kind: "text", markdown });
  }
  const explore = lesson.phases.find((p) => p.title.startsWith("Explore"))!;
  const edited = tables.phase_sections.find((s) => s.phaseVersionId === explore.id)!;
  const note = (edited.content as { markdown: string }).markdown + " Extra work.";
  edited.content = { markdown: note };
  expect((await load(slug))!.phases.find((p) => p.id === explore.id)!.sections[0]).toEqual({
    kind: "text",
    markdown: note,
  });
});

it("preserves teacher edits and later editions of older math", async () => {
  const slug = "module-6-lesson-2";
  const { ctx, db, tables, userId, load } = await releaseToClass(
    course.filter((l) => l.unitNumber === 6),
  );
  const lesson = (await load(slug))!;
  for (const p of lesson.phases.slice(0, 3))
    await invoke(completePhase, ctx, { userId, phaseId: p.id });
  const phase = tables.phase_versions.find((p) => p._id === lesson.phases[3].id)!;
  const version = tables.lesson_versions.find((v) => v._id === phase.lessonVersionId)!;
  const section = tables.phase_sections.find((s) => s.phaseVersionId === phase._id)!;
  const { markdown } = previous[slug];
  section.content = { markdown };
  const read = async () => (await load(slug))!.phases[3].sections[0];
  for (const [row, patch] of [
    [version, { version: 3 }],
    [version, { title: "Alternate" }],
    [version, { description: "Alternate" }],
    [phase, { title: "Custom" }],
    [phase, { metadata: { edited: true } }],
    [phase, { phaseType: "vocabulary" }],
    [phase, { estimatedMinutes: 5 }],
    [section, { sequenceOrder: 2 }],
    [section, { content: { markdown, edited: true } }],
  ] as const) {
    const original = { ...row };
    Object.assign(row, patch);
    expect(await read()).toEqual({ kind: "text", markdown });
    for (const key of Object.keys(patch)) delete row[key];
    Object.assign(row, original);
  }
  const edited = markdown + " Extra note.";
  section.content = { markdown: edited };
  expect(await read()).toEqual({ kind: "text", markdown: edited });
  section.content = { markdown };
  await db.insert("phase_sections", {
    phaseVersionId: phase._id,
    sequenceOrder: 2,
    sectionType: "text",
    content: { markdown: "Extra note." },
  });
  expect(await read()).toEqual({ kind: "text", markdown });
});

async function paperClass() {
  const fixture = await releaseToClass(course.filter((l) => l.unitNumber === 1));
  const { ctx, classroom, userId, load, tables } = fixture;
  const slug = "module-1-lesson-1";
  const lesson = (await load(slug))!;
  const assignmentId = lesson.assignmentId;
  for (const phase of lesson.phases.slice(0, -1))
    await invoke(completePhase, ctx, { userId, assignmentId, phaseId: phase.id });
  const phase = (await load(slug))!.phases.at(-1)!;
  const question = phase.sections[0];
  if (question.kind !== "question") throw Error("Missing checkpoint");
  const attempt = { userId, assignmentId, phaseId: phase.id, activityId: question.id };
  await invoke(submitAnswer, ctx, { ...attempt, answer: "999999", submissionKey: "first" });
  await invoke(submitAnswer, ctx, {
    ...attempt,
    answer: String(questions[slug].answer),
    submissionKey: "second",
  });
  const evidence = (): Promise<FunctionReturnType<typeof internal.teacher.getStudentEvidence>> =>
    invoke(getStudentEvidence, ctx, { ...classroom, studentId: userId });
  const [first, second] = tables.activity_submissions;
  const request = {
    ...classroom,
    submissionId: first._id,
    expectedAt: null,
    outcome: "independent",
  };
  const record = (change = {}) => invoke(reviewCheckpointPaper, ctx, { ...request, ...change });
  return { ...fixture, evidence, first, second, record, slug };
}

it("keeps a paper review on the selected checkpoint attempt without changing student results", async () => {
  const { tables, load, slug, first, second, record, evidence } = await paperClass();
  const original = structuredClone(tables.activity_submissions);
  const studentView = await load(slug);
  const before = await evidence();
  const start = Date.now();
  expect(await record()).toBe(true);
  const after = await evidence();
  const [correction, miss] = after.submissions;
  const paper = miss.checkpoint!.paper!;
  expect(paper.outcome).toBe("independent");
  expect(paper.reviewedAt).toBeGreaterThanOrEqual(start);
  expect(miss).toMatchObject({ id: first._id, score: 0 });
  expect(correction).toEqual(before.submissions[0]);
  expect(correction).toMatchObject({ id: second._id, score: 1 });
  expect(tables.activity_submissions).toEqual([{ ...original[0], paper }, original[1]]);
  expect(await load(slug)).toEqual(studentView);
  expect(tables.learning_evidence ?? []).toEqual([]);
  expect(await record()).toBe(true);
  expect(await evidence()).toEqual(after);
  expect(await record({ outcome: "retry" })).toBe(false);
  expect(await record({ expectedAt: paper.reviewedAt, outcome: "assisted" })).toBe(true);
  const updated = (await evidence()).submissions[1].checkpoint!.paper!;
  expect(updated.outcome).toBe("assisted");
  expect(updated.reviewedAt).toBeGreaterThan(paper.reviewedAt);
  expect(await record({ expectedAt: paper.reviewedAt, outcome: "withdrawn" })).toBe(false);
  expect(await record({ expectedAt: updated.reviewedAt, outcome: "withdrawn" })).toBe(true);
  expect(await record({ submissionId: second._id, outcome: "retry" })).toBe(true);
  expect((await evidence()).submissions.map((s) => s.checkpoint?.paper?.outcome)).toEqual([
    "retry",
    "withdrawn",
  ]);
});

it("limits a paper review to the teacher, enrollment and assignment that own the checkpoint", async () => {
  const { db, ctx, classroom, tables, userId, first, adminId, record, evidence } =
    await paperClass();
  const classId = await db.insert("classes", { teacherId: classroom.teacherId, archived: false });
  await db.insert("class_enrollments", {
    classId,
    studentId: userId,
    status: "active",
    enrolledAt: 0,
  });
  await db.insert("class_lessons", { classId, lessonId: first.lessonId, assignedAt: 0 });
  expect(await record({ teacherId: userId })).toBe(false);
  expect(await record({ teacherId: adminId })).toBe(false);
  expect(await record({ classId })).toBe(false);
  const enrollment = tables.class_enrollments[0];
  await db.patch(enrollment._id, { status: "withdrawn" });
  expect(await record()).toBe(false);
  await db.patch(enrollment._id, { status: "active" });
  expect(first).not.toHaveProperty("paper");
  expect(await record()).toBe(true);
  expect(
    await invoke(getStudentEvidence, ctx, { ...classroom, classId, studentId: userId }),
  ).toMatchObject({ submissions: [] });
  await db.patch(enrollment._id, { enrolledAt: Number(first.submittedAt) + 1 });
  expect((await evidence()).submissions[1].checkpoint).not.toHaveProperty("paper");
  expect(await record()).toBe(false);
});

it("rejects paper reviews on unverified checkpoints and replaced editions", async () => {
  const { db, first, record, evidence, tables } = await paperClass();
  const submittedAt = first.submittedAt;
  await db.patch(first._id, { submittedAt: Date.now() + 60000 });
  expect(await record()).toBe(false);
  await db.patch(first._id, { submittedAt, score: 1 });
  expect(await record()).toBe(false);
  await db.patch(first._id, { score: 0 });
  expect(await record()).toBe(true);
  const version = tables.lesson_versions.find((v) => v.lessonId === first.lessonId)!;
  await db.patch(version._id, { status: "archived" });
  expect(await record()).toBe(false);
  expect((await evidence()).submissions[1]).not.toHaveProperty("checkpoint");
});
