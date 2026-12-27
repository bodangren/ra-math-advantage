import { expect, it } from "vitest";
import {
  getLesson,
  getTeacherResponses,
  gradeResponse,
  saveResponse,
} from "@/convex/precalc/course";
import { seedLesson1_8 } from "@/convex/seed/precalc/seed_lesson_1_8";
import { topic11Db } from "./topic11Db";

type ResponseRow = { _id: string; rationalReview?: string; canReviewRationalZeros?: boolean };
type Phase = { _id: string; responses: ResponseRow[]; canReviewRationalZeros?: boolean };

function handler<T>(fn: object) {
  return Reflect.get(fn, "_handler") as (ctx: unknown, args: object) => Promise<T>;
}

async function fixture() {
  const { rows, ctx } = topic11Db();
  const { lessonId, lessonVersionId } = await handler<{
    lessonId: string;
    lessonVersionId: string;
  }>(seedLesson1_8)(ctx, {});
  const phase = rows.phase_versions!.find(
    (p) => p.lessonVersionId === lessonVersionId && p.phaseNumber === 6,
  )!;
  const section = rows.phase_sections!.find((s) => s.phaseVersionId === phase._id)!;
  expect(section.content.markdown).toContain(
    "**Problem 2:** Find the zeros of $f(x) = (x² - 9) / (x² - 2x - 15)$.",
  );
  const write = (phaseId: string, idempotencyKey?: string) =>
    handler<string>(saveResponse)(ctx, {
      learnerId: "student",
      phaseId,
      response: "I got 3 and −3.",
      idempotencyKey,
    });
  const older = await write(phase._id);
  const latest = await write(phase._id, "latest");
  const other = await write("phase");
  const grade = (changes: object = {}) =>
    handler<null>(gradeResponse)(ctx, {
      teacherId: "teacher",
      responseId: latest,
      score: 1,
      maxScore: 3,
      feedback: " Check Problem 2. ",
      ...changes,
    });
  const student = async () =>
    (
      await handler<{ phases: Phase[] } | null>(getLesson)(ctx, {
        learnerId: "student",
        unit: 1,
        topic: 8,
      })
    )?.phases ?? [];
  const eligible = async (cursor: string | null = null) =>
    (
      await handler<{ page: ResponseRow[] }>(getTeacherResponses)(ctx, {
        teacherId: "teacher",
        learnerId: "student",
        paginationOpts: { cursor, numItems: 10 },
      })
    ).page
      .filter((r) => r.canReviewRationalZeros)
      .map((r) => r._id);
  return {
    rows,
    phase,
    section,
    older,
    latest,
    other,
    grade,
    student,
    eligible,
    lessonId,
    lessonVersionId,
    write,
  };
}

it.each([2, 3])("recognizes the unchanged Independent question in edition %i", async (edition) => {
  const { rows, latest, eligible, lessonVersionId } = await fixture();
  rows.lesson_versions!.find((row) => row._id === lessonVersionId)!.version = edition;
  expect(await eligible()).toEqual([latest]);
});

it("offers the latest Topic 1.8 response only, even across pages of other work", async () => {
  const { write, eligible, latest } = await fixture();
  for (let n = 0; n < 18; n++) await write("phase");
  expect(await eligible()).toEqual([]);
  expect(await eligible("10")).toEqual([latest]);
  expect(await eligible("20")).toEqual([]);
});

it.each(["restrictions", "cancellation", "zeros"])(
  "saves %s on just the newest Independent response and clears it on an ordinary regrade",
  async (rationalReview) => {
    const { rows, phase, older, latest, grade, student, eligible, lessonId, write } =
      await fixture();
    rows.lesson_versions!.push({ _id: "draft", lessonId, version: 4, status: "draft" });
    expect(await eligible()).toEqual([latest]);
    await grade({ rationalReview });
    expect(await write(phase._id, "latest")).toBe(latest);
    const phases = await student();
    expect(phases.filter((p) => p.canReviewRationalZeros).map((p) => p._id)).toEqual([phase._id]);
    expect(phases.find((p) => p._id === phase._id)!.responses).toMatchObject([
      {
        _id: latest,
        rationalReview,
        score: 1,
        maxScore: 3,
        feedback: "Check Problem 2.",
        gradedBy: "teacher",
      },
      { _id: older },
    ]);
    await grade({ score: 0, rationalReview: "zeros" });
    expect(rows.lesson_responses![1]!.rationalReview).toEqual("zeros");
    await grade({ score: 2 });
    expect(rows.lesson_responses![1]!.rationalReview).toBeUndefined();
    await grade({ rationalReview });
    await grade({ score: 3 });
    expect(rows.lesson_responses![1]!.rationalReview).toBeUndefined();
  },
);

it("rejects stale work and other phases only for a requested review", async () => {
  const { older, other, grade, rows } = await fixture();
  for (const responseId of [older, other]) {
    await expect(grade({ responseId, rationalReview: "zeros" })).rejects.toThrow();
    expect(rows.lesson_responses!.find((r) => r._id === responseId)!.score).toBeUndefined();
    await expect(grade({ responseId })).resolves.toBeNull();
  }
});

it.each([
  "draft",
  "new publication",
  "duplicate version",
  "unrecognized edition",
  "wrong slug",
  "wrong phase",
  "edited problem",
  "duplicate phase",
  "extra section",
])("rejects a %s in both views and in the grade writer", async (change) => {
  const { rows, phase, section, grade, student, eligible, lessonId, lessonVersionId } =
    await fixture();
  const version = rows.lesson_versions!.find((v) => v._id === lessonVersionId)!;
  if (change === "draft") version.status = "draft";
  if (change === "new publication")
    rows.lesson_versions!.push({ _id: "replacement", lessonId, version: 4, status: "published" });
  if (change === "unrecognized edition") version.version = 4;
  if (change === "duplicate version") rows.lesson_versions!.push({ ...version, _id: "duplicate" });
  if (change === "wrong slug")
    rows.lessons!.find((l) => l._id === lessonId)!.slug = "another-lesson";
  if (change === "wrong phase") phase.phaseType = "guided_practice";
  if (change === "edited problem")
    section.content.markdown = section.content.markdown.replace("x² - 9", "x² - 4");
  if (change === "duplicate phase") rows.phase_versions!.push({ ...phase, _id: "duplicate" });
  if (change === "extra section")
    rows.phase_sections!.push({ ...section, _id: "duplicate", sequenceOrder: 2 });
  await expect(grade({ rationalReview: "zeros" })).rejects.toThrow();
  expect(rows.lesson_responses![1]!.score).toBeUndefined();
  expect(await eligible()).toEqual([]);
  expect((await student()).some((p) => p.canReviewRationalZeros)).toBe(false);
});

it.each(["archived", "withdrawn", "other teacher", "student"])(
  "keeps the gradebook authorization for %s",
  async (change) => {
    const { rows, grade } = await fixture();
    if (change === "archived") rows.classes![0]!.archived = true;
    if (change === "withdrawn") rows.class_enrollments![0]!.status = "withdrawn";
    if (change === "other teacher") rows.classes![0]!.teacherId = "other";
    if (change === "student") rows.profiles![0]!.role = "student";
    await expect(grade({ rationalReview: "restrictions" })).rejects.toThrow();
    expect(rows.lesson_responses![1]!.score).toBeUndefined();
  },
);

it.each([3, 4, -1, NaN, Infinity])("rejects a review for score %s out of 3", async (score) => {
  const { grade, rows } = await fixture();
  await expect(grade({ score, rationalReview: "cancellation" })).rejects.toThrow();
  expect(rows.lesson_responses![1]!.score).toBeUndefined();
});

it("does not offer review for a blank saved response or fall back to older work", async () => {
  const { rows, grade, eligible } = await fixture();
  rows.lesson_responses![1]!.response = "   ";
  expect(await eligible()).toEqual([]);
  await expect(grade({ rationalReview: "cancellation" })).rejects.toThrow();
  expect(rows.lesson_responses![1]!.score).toBeUndefined();
  await expect(grade()).resolves.toBeNull();
});
