/// <reference types="vite/client" />
import { expect, it } from "vitest";
import {
  getLesson,
  getTeacherResponses,
  gradeResponse,
  saveResponse,
} from "@/convex/precalc/course";
import { topic11Db } from "./topic11Db";
import { writtenChecks, phaseTitleFor } from "@/lib/precalc/written-checks";
import { writtenPrompt } from "@/lib/precalc/lesson-source";

const seeds = import.meta.glob<Record<string, object>>(
  "../../../convex/seed/precalc/seed_lesson_[1-4]_*.ts",
  {
    eager: true,
  },
);
function handler<T>(fn: object) {
  return Reflect.get(fn, "_handler") as (ctx: unknown, args: object) => Promise<T>;
}
async function fixture(topic: string) {
  const { ctx, rows } = topic11Db();
  if (topic === "1.1") rows.lessons = [];
  const id = topic.replace(".", "_");
  const { lessonVersionId } = await handler<{ lessonVersionId: string }>(
    seeds["../../../convex/seed/precalc/seed_lesson_" + id + ".ts"]["seedLesson" + id],
  )(ctx, {});
  const check = writtenChecks[topic];
  const phase = rows.phase_versions!.find(
    (p) => p.lessonVersionId === lessonVersionId && p.title === phaseTitleFor(check.target),
  )!;
  const section = rows.phase_sections!.find((s) => s.phaseVersionId === phase._id)!;
  const writtenReview = { topic, prompt: writtenPrompt(topic) };
  expect(writtenReview.prompt).toBe(section.content.markdown);
  const submit = (idempotencyKey?: string) =>
    handler<string>(saveResponse)(ctx, {
      learnerId: "student",
      phaseId: phase._id,
      response: "My work",
      idempotencyKey,
    });
  const old = await submit();
  const responseId = await submit("retry-key");
  const grade = (changes: object = {}) =>
    handler<null>(gradeResponse)(ctx, {
      teacherId: "teacher",
      responseId,
      score: 1,
      maxScore: 4,
      feedback: "Check the step.",
      writtenReview,
      ...changes,
    });
  const eligible = async () =>
    (
      await handler<{
        page: { _id: string; canReviewWritten?: boolean; writtenReview?: string }[];
      }>(getTeacherResponses)(ctx, {
        teacherId: "teacher",
        learnerId: "student",
        paginationOpts: { cursor: null, numItems: 10 },
      })
    ).page.filter((r) => r.canReviewWritten);
  return {
    ctx,
    rows,
    phase,
    section,
    grade,
    eligible,
    old,
    responseId,
    check,
    writtenReview,
    submit,
  };
}
it.each(Object.keys(writtenChecks))(
  "limits %s suggestions to the current answer and clears on regrade",
  async (topic) => {
    const { ctx, rows, grade, eligible, responseId, old, check, phase, submit } =
      await fixture(topic);
    expect((await eligible()).map((r) => r._id)).toEqual([responseId]);
    await expect(grade({ responseId: old })).rejects.toThrow();
    await grade();
    const graded = structuredClone(rows.lesson_responses);
    expect(await submit("retry-key")).toBe(responseId);
    expect(rows.lesson_responses).toEqual(graded);
    expect((await eligible())[0].writtenReview).toBe(check.title);
    const [unit, number] = topic.split(".").map(Number);
    const result = await handler<{
      version: number;
      phases: { _id: string; responses: { writtenReview?: string }[] }[];
    }>(getLesson)(ctx, { learnerId: "student", unit, topic: number });
    expect(result.version).toBe(check.version);
    expect(result.phases.find((p) => p._id === phase._id)!.responses[0].writtenReview).toBe(
      check.title,
    );
    await grade({ writtenReview: undefined });
    expect((await eligible())[0].writtenReview).toBeUndefined();
  },
);
it.each(["full score", "blank", "duplicate", "edited", "wrong topic", "new edition", "mixed"])(
  "rejects %s",
  async (change) => {
    const { rows, grade, phase, section, writtenReview } = await fixture("4.1");
    if (change === "blank") rows.lesson_responses!.at(-1)!.response = " ";
    if (change === "duplicate") rows.phase_versions!.push({ ...phase, _id: "other" });
    if (change === "edited") section.content.markdown = "Other question";
    if (change === "new edition")
      rows.lesson_versions!.find((v) => v._id === phase.lessonVersionId)!.version++;
    if (change === "wrong topic") writtenReview.topic = "4.12";
    await expect(
      grade({
        score: change === "full score" ? 4 : 1,
        rationalReview: change === "mixed" ? "zeros" : undefined,
      }),
    ).rejects.toThrow();
    expect(rows.lesson_responses!.at(-1)!.score).toBeUndefined();
  },
);

it("keeps author notes and standard codes out of all 58 published lessons", async () => {
  expect(Object.keys(seeds)).toHaveLength(58);
  const flagged: string[] = [];
  for (const [file, seed] of Object.entries(seeds)) {
    const { ctx, rows } = topic11Db();
    rows.lessons = [];
    const id = file.split("seed_lesson_")[1].split(".")[0];
    await handler(seed["seedLesson" + id])(ctx, {});
    const sections = rows.phase_sections!.filter((s) => s.sectionType === "text");
    expect(sections, id).toHaveLength(7);
    for (const section of sections) {
      if (
        /authored|recovered Passwater|mastery evidence|Passwater's|\b[1-4]\.\d+\.[A-Z]\b/i.test(
          section.content.markdown,
        )
      )
        flagged.push(id);
    }
  }
  expect(flagged).toEqual([]);
});

it("allows the exact earlier Topic 1.1 question and rejects an edited table", async () => {
  const { section, grade, writtenReview, eligible, check } = await fixture("1.1");
  expect(writtenReview.prompt).toMatch(/^Assume that \$p\$/);
  const earlier =
    "**Authored practice:** This table is not a recovered Passwater example. " +
    writtenReview.prompt!.replace(
      "This question does not count toward Topic 1.1 mastery.",
      "This preview does not supply Topic 1.1 mastery evidence.",
    );
  section.content.markdown = earlier;
  await grade();
  expect((await eligible())[0].writtenReview).toBe(check.title);
  section.content.markdown = earlier.replace("linear", "quadratic");
  await expect(grade()).rejects.toThrow("Invalid review");
});
