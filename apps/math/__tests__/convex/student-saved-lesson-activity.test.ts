import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { describe, expect, it, vi } from "vitest";
import { getDashboardData, getLessonProgress } from "@/convex/student";
import { buildStudentDashboardViewModel, type StudentDashboardUnit } from "@/lib/student/dashboard";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";
import { normalizeSeedProps } from "@/lib/activities/seed-props";

const learnerId = "profiles:learner";
const activityId = "activities:current";
const phaseId = "phase_versions:current";
const lessonId = "lessons:current";
const versionId = "lesson_versions:published";

const examples = [
  {
    lessonSlug: "module-1-lesson-4",
    phaseType: "explore",
    componentKey: "step-by-step-solver",
    props: {
      problemType: "factoring",
      equation: "x^2 - 5x + 6 = 0",
      steps: [
        { expression: "(x-2)(x-3)=0", explanation: "Factor the quadratic." },
        { expression: "x=2 or x=3", explanation: "Apply the zero product property." },
      ],
    },
    answers: { step_0: "(x-2)(x-3)=0", step_1: "x=2 or x=3" },
  },
  {
    lessonSlug: "module-7-lesson-3",
    phaseType: "discourse",
    componentKey: "comprehension-quiz",
    props: {
      questions: [
        {
          question: "What is the vertical asymptote of g(x) = 1/(x - 3)?",
          options: ["x = 3", "y = 3", "x = -3"],
          correctIndex: 0,
        },
        {
          question: "What type of graph does the parent reciprocal function f(x) = 1/x produce?",
          options: ["Parabola", "Hyperbola", "Line"],
          correctIndex: 1,
        },
      ],
    },
    answers: { q1: { answer: "x = 3" }, q2: { answer: "Hyperbola" } },
  },
] as const;

const explore83 = {
  lessonSlug: "module-8-lesson-3",
  phaseType: "explore",
  componentKey: "comprehension-quiz",
  props: {
    questions: [
      {
        question: "A population has values {2, 4, 6, 8, 10}. What is the mean of this population?",
        options: ["5", "6", "7", "8"],
        correctIndex: 1,
      },
    ],
  },
  answers: { q1: { answer: "6" } },
} as const;

type Row = Record<string, unknown>;
type LessonProgress = {
  phases: Array<{
    status: string;
    savedActivity?: { activityId: string; score: number; maxScore: number };
  }>;
};
const loadProgress = (
  getLessonProgress as unknown as {
    _handler: (
      ctx: unknown,
      args: { userId: string; lessonIdentifier: string },
    ) => Promise<LessonProgress>;
  }
)._handler;

function setup(example: (typeof examples)[number] | typeof explore83) {
  const activity = {
    _id: activityId,
    componentKey: example.componentKey,
    props: normalizeSeedProps(example.componentKey, example.props),
    gradingConfig: { autoGrade: true, partialCredit: true },
    updatedAt: 50,
  };
  const grade = (answers: Record<string, unknown>) =>
    gradeServerOwnedSubmission(
      { id: activityId, componentKey: activity.componentKey, props: activity.props },
      buildPracticeSubmissionEnvelope({
        activityId,
        mode: "independent_practice",
        answers,
      }),
    );
  const attempt = (answers: Record<string, unknown>, attemptOrdinal: number) => {
    const result = grade(answers);
    return {
      ...result,
      userId: learnerId,
      activityId,
      attemptOrdinal,
      submittedAt: 100,
      gradedAt: 100,
      submissionData: { ...result.submissionData, attemptNumber: attemptOrdinal },
    };
  };
  const row = attempt(example.answers, 1);
  const rows: Record<string, Row[]> = {
    lessons: [{ _id: lessonId, slug: example.lessonSlug, title: "Current lesson" }],
    lesson_versions: [{ _id: versionId, lessonId, version: 1, status: "published" }],
    phase_versions: [
      { _id: phaseId, lessonVersionId: versionId, phaseType: example.phaseType, phaseNumber: 1 },
    ],
    phase_sections: [
      {
        _id: "section",
        phaseVersionId: phaseId,
        sequenceOrder: 2,
        sectionType: "activity",
        content: { componentKey: example.componentKey, activityId },
      },
    ],
    activities: [activity],
    profiles: [
      { _id: learnerId, role: "student", organizationId: "school" },
      { _id: "teacher", role: "teacher", organizationId: "school" },
    ],
    class_enrollments: [],
    classes: [],
    class_lessons: [],
    student_progress: [],
    activity_submissions: [row],
  };
  const reads = vi.fn();
  const db = {
    get: async (key: string, id?: string) =>
      (id ? rows[key] : Object.values(rows).flat()).find((entry) => entry._id === (id ?? key)) ??
      null,
    normalizeId: (_table: string, id: string) => id,
    query: (table: string) => ({
      collect: async () => rows[table],
      withIndex(
        indexName: string,
        configure: (index: { eq(field: string, value: unknown): unknown }) => unknown,
      ) {
        const conditions = new Map<string, unknown>();
        const index = {
          eq(field: string, value: unknown) {
            conditions.set(field, value);
            return index;
          },
        };
        configure(index);
        reads(table, indexName, conditions);
        const selected = rows[table].filter((entry) =>
          [...conditions].every(([field, value]) => entry[field] === value),
        );
        return {
          [Symbol.iterator]: () => selected.values(),
          unique: async () => selected[0] ?? null,
          collect: async () => selected,
          order: (direction: string) => {
            expect(direction).toBe("desc");
            return {
              first: async () =>
                selected.sort(
                  (left, right) => Number(right.attemptOrdinal) - Number(left.attemptOrdinal),
                )[0] ?? null,
            };
          },
        };
      },
    }),
  };
  const load = () => loadProgress({ db }, { userId: learnerId, lessonIdentifier: lessonId });
  const dashboardRows = () => {
    const loadDashboard = (
      getDashboardData as unknown as {
        _handler: (ctx: unknown, args: { userId: string }) => Promise<StudentDashboardUnit[]>;
      }
    )._handler;
    return loadDashboard({ db }, { userId: learnerId });
  };
  const dashboard = async () => buildStudentDashboardViewModel(await dashboardRows());
  return { activity, attempt, row, rows, reads, load, dashboard, dashboardRows };
}

describe("dashboard lesson assignments", () => {
  it("marks only published lessons assigned in a current class without adding progress", async () => {
    const { rows, reads, dashboardRows } = setup(examples[1]);
    const classId = "classes:current";
    rows.classes.push({ _id: classId, teacherId: "teacher", archived: false });
    rows.class_enrollments.push({ studentId: learnerId, classId, status: "active" });
    rows.class_lessons.push({ classId, lessonId });
    rows.lessons.push({ _id: "lessons:other", slug: "module-7-lesson-4", title: "Other lesson" });
    rows.lesson_versions.push(
      { _id: "versions:other", lessonId: "lessons:other", version: 1, status: "published" },
      { _id: "versions:draft", lessonId, version: 2, status: "draft" },
    );
    const [current, other] = (await dashboardRows()).flatMap((unit) => unit.lessons);
    expect(current).toMatchObject({
      id: lessonId,
      isAssigned: true,
      completedPhases: 0,
      hasSavedWork: false,
    });
    expect(other).not.toHaveProperty("isAssigned");
    expect(reads).toHaveBeenCalledWith(
      "class_enrollments",
      "by_student",
      new Map([["studentId", learnerId]]),
    );
    expect(reads).toHaveBeenCalledWith(
      "class_lessons",
      "by_class_and_lesson",
      new Map([["classId", classId]]),
    );
    rows.lesson_versions[0].status = "draft";
    expect((await dashboardRows())[0].lessons[0]).not.toHaveProperty("isAssigned");
    rows.lesson_versions[0].status = "published";
    rows.class_lessons = [];
    expect((await dashboardRows())[0].lessons[0]).not.toHaveProperty("isAssigned");
  });

  it("ignores other students, inactive enrollments, archived classes and missing classes", async () => {
    const { rows, dashboardRows } = setup(examples[1]);
    for (const key of ["other", "withdrawn", "completed", "archived", "missing"]) {
      const classId = "classes:" + key;
      if (key !== "missing")
        rows.classes.push({ _id: classId, teacherId: "teacher", archived: key === "archived" });
      rows.class_enrollments.push({
        classId,
        studentId: key === "other" ? "profiles:other" : learnerId,
        status: key === "withdrawn" || key === "completed" ? key : "active",
      });
      rows.class_lessons.push({ classId, lessonId });
    }
    expect((await dashboardRows())[0].lessons[0]).not.toHaveProperty("isAssigned");
  });
});

describe("saved work before an optional lesson phase is finished", () => {
  it("restores the latest server grade for Lesson 8.3 Explore, including zero", async () => {
    const { load, attempt, row, rows } = setup(explore83);
    expect(row).toMatchObject({ score: 1, maxScore: 1, submissionData: { status: "graded" } });
    expect((await load()).phases[0].savedActivity).toEqual({ activityId, score: 1, maxScore: 1 });
    const wrong = attempt({ q1: { answer: "5", isCorrect: true } }, 2);
    expect(wrong.score).toBe(0);
    rows.activity_submissions.push(wrong);
    expect((await load()).phases[0].savedActivity).toEqual({ activityId, score: 0, maxScore: 1 });
    expect(rows.student_progress).toEqual([]);
  });

  it("requires the current student's complete grade for the published quiz questions", async () => {
    const { activity, load, attempt, row, rows, reads } = setup(explore83);
    for (const invalid of [
      { ...row, userId: "profiles:other" },
      { ...row, gradedAt: activity.updatedAt - 1 },
      attempt({}, 2),
      { ...row, submissionData: { ...row.submissionData, parts: [] } },
    ]) {
      rows.activity_submissions = [invalid];
      expect((await load()).phases[0].savedActivity).toBeUndefined();
    }
    rows.activity_submissions = [row];
    const question = (activity.props.questions as Record<string, unknown>[])[0];
    activity.props.questions = [{ ...question, id: "mean" }];
    expect((await load()).phases[0].savedActivity).toBeUndefined();
    rows.activity_submissions.push(attempt({ mean: { answer: "6" } }, 2));
    expect((await load()).phases[0].savedActivity).toEqual({ activityId, score: 1, maxScore: 1 });
    reads.mockClear();
    for (const questions of [[question, question], [{ ...question, id: " " }], []]) {
      activity.props.questions = questions;
      expect((await load()).phases[0].savedActivity).toBeUndefined();
    }
    activity.props.questions = [{ ...question, id: "mean" }];
    activity.gradingConfig.autoGrade = false;
    expect((await load()).phases[0].savedActivity).toBeUndefined();
    expect(reads.mock.calls.some(([table]) => table === "activity_submissions")).toBe(false);
  });

  it("does not look for a grade in a worked example or locked quiz", async () => {
    const { rows, reads, load } = setup(explore83);
    rows.phase_versions[0].phaseType = "worked_example";
    rows.phase_versions.push({
      _id: "later",
      lessonVersionId: versionId,
      phaseType: "discourse",
      phaseNumber: 2,
    });
    rows.phase_sections.push({ ...rows.phase_sections[0], phaseVersionId: "later" });
    const { phases } = await load();
    expect(phases[0].savedActivity).toBeUndefined();
    expect(phases[1].status).toBe("locked");
    expect(reads.mock.calls.some(([table]) => table === "activity_submissions")).toBe(false);
  });

  it("keeps Lesson 1.4 open after a skip only if the student saved a solver answer", async () => {
    const { dashboard, rows, row, reads } = setup(examples[0]);
    Object.assign(rows.lessons[0], { unitNumber: 1, orderIndex: 4 });
    rows.lessons.push({
      _id: "previous",
      unitNumber: 1,
      orderIndex: 3,
      slug: "module-1-lesson-3",
      title: "Previous lesson",
    });
    rows.lesson_versions.push({
      _id: "earlier",
      lessonId: "previous",
      version: 1,
      status: "published",
    });
    rows.phase_versions.push(
      { _id: "first", lessonVersionId: "earlier", phaseType: "learn", phaseNumber: 1 },
      { _id: "second", lessonVersionId: versionId, phaseType: "vocabulary", phaseNumber: 2 },
    );
    expect((await dashboard()).continueUrl).toBe("/student/im3/lesson/module-1-lesson-4?phase=1");
    rows.student_progress.push({ userId: learnerId, phaseId, status: "skipped" });
    const vm = await dashboard();
    expect(vm.continueUrl).toBe("/student/im3/lesson/module-1-lesson-4?phase=2");
    expect(vm.summary.completedLessons).toBe(0);
    for (const grades of [[], [{ ...row, userId: "profiles:other" }]]) {
      rows.activity_submissions = grades;
      expect((await dashboard()).units[0].lessons[1]).toMatchObject({
        isLocked: true,
        hasSavedWork: false,
        lockedBy: "lesson 1.3",
      });
    }
    reads.mockClear();
    rows.student_progress.push({ userId: learnerId, phaseId: "second", status: "completed" });
    expect((await dashboard()).summary.completedLessons).toBe(1);
    expect(reads.mock.calls.some(([table]) => table === "activity_submissions")).toBe(false);
  });

  it("offers the first solver again without completing the phase or using another learner's grade", async () => {
    const { dashboard, rows, row } = setup(examples[0]);
    const vm = await dashboard();
    expect(vm.nextLesson?.actionLabel).toBe("Resume Lesson");
    expect(vm.continueUrl).toBe("/student/im3/lesson/module-1-lesson-4?phase=1");
    expect(vm.summary.completedLessons).toBe(0);
    expect(vm.summary.progressPercentage).toBe(0);
    expect(rows.student_progress).toEqual([]);
    rows.activity_submissions = [{ ...row, userId: "profiles:other" }];
    expect((await dashboard()).nextLesson?.actionLabel).toBe("Start Lesson");
    rows.activity_submissions = [row];
    rows.phase_sections.push({ ...rows.phase_sections[0] });
    expect((await dashboard()).nextLesson?.actionLabel).toBe("Start Lesson");
    rows.phase_sections.pop();
    rows.lesson_versions[0].status = "draft";
    expect((await dashboard()).nextLesson).toBeNull();
  });
  it.each(examples)("restores graded $lessonSlug work for the current learner", async (example) => {
    const { row, load, reads } = setup(example);

    expect(row.score).toBe(2);
    expect(row.maxScore).toBe(2);
    expect((await load()).phases[0]).toMatchObject({
      status: "available",
      savedActivity: { activityId, score: 2, maxScore: 2 },
    });
    expect(reads).toHaveBeenCalledWith(
      "activity_submissions",
      "by_user_activity_attempt_ordinal",
      new Map([
        ["userId", learnerId],
        ["activityId", activityId],
      ]),
    );
  });

  it("requires the latest exact learner, activity, and complete grade", async () => {
    const { row, rows, load } = setup(examples[1]);
    const data = row.submissionData;
    const otherStudent = { ...row, userId: "profiles:other" };
    const otherActivity = { ...row, activityId: "activities:other" };
    const wrongEnvelope = { ...row, submissionData: { ...data, activityId: "activities:other" } };
    const wrongMode = { ...row, submissionData: { ...data, mode: "guided_practice" } };
    const submitted = { ...row, submissionData: { ...data, status: "submitted" } };
    const partial = { ...row, score: 1 };
    const duplicatePart = {
      ...row,
      submissionData: { ...data, parts: [data.parts[0], data.parts[0]] },
    };
    for (const invalid of [
      otherStudent,
      otherActivity,
      wrongEnvelope,
      wrongMode,
      submitted,
      partial,
      duplicatePart,
    ]) {
      rows.activity_submissions = [invalid];
      expect((await load()).phases[0]?.savedActivity).toBeUndefined();
    }

    rows.activity_submissions = [
      row,
      { ...partial, attemptOrdinal: 2, submissionData: { ...data, attemptNumber: 2 } },
    ];
    expect((await load()).phases[0]?.savedActivity).toBeUndefined();
  });

  it.each(examples)(
    "uses the newest complete grade, including 1/2 and 0/2, for $lessonSlug",
    async (example) => {
      const { row, attempt, rows, load } = setup(example);
      const [first, last] = Object.keys(example.answers);
      const partialAnswers = { ...example.answers, [first]: "wrong answer" };
      const partial = attempt(partialAnswers, 2);
      const wrong = attempt({ [first]: "wrong answer", [last]: "another wrong answer" }, 3);
      expect(partial.score).toBe(1);
      expect(wrong.score).toBe(0);

      rows.activity_submissions = [row, partial];
      expect((await load()).phases[0]?.savedActivity).toEqual({
        activityId,
        score: 1,
        maxScore: 2,
      });

      rows.activity_submissions.push(wrong);
      expect((await load()).phases[0]?.savedActivity).toEqual({
        activityId,
        score: 0,
        maxScore: 2,
      });

      for (const missing of [undefined, "   "]) {
        const answers: Record<string, unknown> = { ...partialAnswers };
        if (missing === undefined) delete answers[last];
        else answers[last] = missing;
        const incomplete = attempt(answers, 4);
        expect(incomplete.submissionData.parts).toHaveLength(2);
        rows.activity_submissions = [row, incomplete];
        expect((await load()).phases[0]?.savedActivity).toBeUndefined();
      }
    },
  );

  it("does not restore a stale grade or read from an unrelated lesson or locked phase", async () => {
    const { activity, load, reads, rows } = setup(examples[0]);
    activity.updatedAt = 110;
    expect((await load()).phases[0]?.savedActivity).toBeUndefined();

    activity.updatedAt = 50;
    reads.mockClear();
    rows.lessons[0].slug = "module-1-lesson-3";
    expect((await load()).phases[0]?.savedActivity).toBeUndefined();
    expect(reads.mock.calls.some(([table]) => table === "activity_submissions")).toBe(false);

    rows.lessons[0].slug = examples[0].lessonSlug;
    rows.phase_versions[0].phaseNumber = 2;
    rows.phase_versions.unshift({
      _id: "earlier",
      lessonVersionId: versionId,
      phaseType: "learn",
      phaseNumber: 1,
    });
    expect((await load()).phases[1]).toMatchObject({ status: "locked" });
    expect(reads.mock.calls.some(([table]) => table === "activity_submissions")).toBe(false);
  });
});
