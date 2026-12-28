import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { internalMutation, internalQuery, type QueryCtx } from "./_generated/server";
import { isCourseKey } from "../lib/courses/registry";
import {
  currentSkillId,
  getSkill,
  objectivesOf,
  prerequisitesOf,
  skillsOfLesson,
  type CourseKey,
} from "../lib/mastery/graph";
import { nextSkill } from "../lib/mastery/next";
import { objectiveState, type Result } from "../lib/mastery/state";
import { checkQuestion, hasQuestions, publicQuestion } from "../lib/practice/skill-questions";
import { FORMS } from "../lib/practice/skill-questions/types";
import { transferSkills } from "../lib/precalc/practice/transfer-questions";
import { courseLessons } from "./lib/courses";
import { studentStartUnit } from "./lib/class_start";
import { activeLessonAssignments } from "./teacher/content_authoring";

/** Increase this number when a change gives a form another question or another key. */
const VERSION = 1;
// A review can use a form again. This limit covers more than four years of daily work.
const MAX_ANSWERS = 8_000;

const transferIds = new Map(
  transferSkills.map((s) => [s.nodeId + ".transfer.v1", currentSkillId(s.nodeId)]),
);

/** All independent results of one student, from Daily Practice and the AP skill checks. */
export async function studentResults(ctx: QueryCtx, studentId: Id<"profiles">) {
  const [answers, checks] = await Promise.all([
    ctx.db
      .query("skill_answers")
      .withIndex("by_student", (q) => q.eq("studentId", studentId))
      .take(MAX_ANSWERS),
    ctx.db
      .query("activity_submissions")
      .withIndex("by_user_and_course", (q) => q.eq("userId", studentId).eq("courseKey", "precalc"))
      .take(MAX_ANSWERS),
  ]);
  const results: Result[] = answers
    .filter((row) => row.version === VERSION)
    .map(({ skillId, form, correct, submittedAt }) => ({
      skillId: currentSkillId(skillId),
      form,
      correct: correct.every(Boolean),
      at: submittedAt,
    }));
  for (const row of checks) {
    const skillId = transferIds.get(row.stableActivityId ?? "");
    if (!skillId || !row.attemptOrdinal || row.score === undefined || !row.maxScore) continue;
    results.push({
      skillId,
      form: (row.attemptOrdinal - 1) % FORMS,
      correct: row.score === row.maxScore,
      at: row.submittedAt,
    });
  }
  return results;
}

/** The lessons that the teacher assigned, from the unit where the class starts. */
async function classLessons(ctx: QueryCtx, studentId: Id<"profiles">, courseKey: CourseKey) {
  const [assigned, all, startUnit] = await Promise.all([
    activeLessonAssignments(ctx, studentId, undefined, courseKey),
    courseLessons(ctx, courseKey),
    studentStartUnit(ctx, studentId, courseKey),
  ]);
  const open = all.filter((lesson) => lesson.unitNumber >= startUnit);
  const current = open.filter((lesson) => assigned.has(lesson._id));
  // Before the first assignment, practice prepares for the first lesson of the class.
  return (current.length ? current : open.slice(0, 1)).map(
    (lesson) => `${lesson.unitNumber}.${lesson.orderIndex}`,
  );
}

async function nextFor(ctx: QueryCtx, studentId: Id<"profiles">, courseKey: string, now: number) {
  if (!isCourseKey(courseKey)) return null;
  const lessons = await classLessons(ctx, studentId, courseKey);
  const results = await studentResults(ctx, studentId);
  const targets = [
    ...new Set(lessons.flatMap((n) => skillsOfLesson(courseKey, n)).map((s) => s.id)),
  ];
  const next = nextSkill({ targets, prerequisitesOf, hasQuestions, results, now });
  if (!next) return { results, next: null };
  // Use each form one time. After that, use the form with the oldest answer for a review.
  const latest = new Map<number, number>();
  for (const { skillId, form, at } of results)
    if (skillId === next.skillId) latest.set(form, Math.max(at, latest.get(form) ?? 0));
  const form = Array.from({ length: FORMS }, (_, i) => i).sort(
    (a, b) => (latest.get(a) ?? 0) - (latest.get(b) ?? 0) || a - b,
  )[0];
  return { results, next: { ...next, form } };
}

const scope = { studentId: v.id("profiles"), courseKey: v.string(), now: v.number() };

/** The next Daily Practice question. It has no answer key. */
export const getNext = internalQuery({
  args: scope,
  handler: async (ctx, { studentId, courseKey, now }) => {
    const found = await nextFor(ctx, studentId, courseKey, now);
    if (!found) return null;
    const { next, results } = found;
    const today = results.filter((r) => now - r.at < 12 * 3_600_000).length;
    if (!next) return { today, question: null };
    const skill = getSkill(next.skillId)!;
    // The student can study the skill in a lesson of this course.
    const lesson = (await courseLessons(ctx, courseKey)).find((row) =>
      skill.lessons.includes(
        `${courseKey === "precalc" ? "ap-precalc" : courseKey} ${row.unitNumber}.${row.orderIndex}`,
      ),
    );
    return {
      today,
      question: {
        skillId: next.skillId,
        form: next.form,
        reason: next.reason,
        title: skill.title,
        ...(lesson && {
          lesson: { slug: lesson.slug, number: `${lesson.unitNumber}.${lesson.orderIndex}` },
        }),
        ...(next.target &&
          next.target !== next.skillId && { target: getSkill(next.target)!.title }),
        ...publicQuestion(next.skillId, next.form)!,
      },
    };
  },
});

/** Saves the first answer to the question that the server selected. */
export const saveAnswer = internalMutation({
  args: {
    studentId: v.id("profiles"),
    courseKey: v.string(),
    skillId: v.string(),
    form: v.number(),
    answers: v.array(v.string()),
  },
  handler: async (ctx, { studentId, courseKey, skillId, form, answers }) => {
    if (answers.some((answer) => answer.length > 100)) return null;
    const now = Date.now();
    const checked = checkQuestion(skillId, form, answers);
    if (!checked) return null;
    // The browser can send the same answer again after a lost reply.
    const last = await ctx.db
      .query("skill_answers")
      .withIndex("by_student", (q) => q.eq("studentId", studentId))
      .order("desc")
      .first();
    if (
      last?.skillId === skillId &&
      last.form === form &&
      last.answers.length === answers.length &&
      last.answers.every((answer, i) => answer === answers[i])
    )
      return checked;
    const next = (await nextFor(ctx, studentId, courseKey, now))?.next;
    if (next?.skillId !== skillId || next.form !== form) return null;
    await ctx.db.insert("skill_answers", {
      studentId,
      skillId,
      form,
      version: VERSION,
      answers,
      correct: checked.correct,
      submittedAt: now,
    });
    return checked;
  },
});

/** The chance of a correct guess: a number has almost none, a choice has 1 of n for each field. */
function guessFloor(skillIds: readonly string[]) {
  const floors = skillIds
    .filter(hasQuestions)
    .map((id) =>
      publicQuestion(id, 0)!.fields.reduce((p, f) => p * (f.options ? 1 / f.options.length : 0), 1),
    );
  return floors.length ? floors.reduce((a, b) => a + b, 0) / floors.length : 0;
}

/** The state of each objective of the class. Student, parent and teacher pages all use it. */
export async function objectiveReports(
  ctx: QueryCtx,
  studentId: Id<"profiles">,
  courseKey: string,
  now: number,
) {
  if (!isCourseKey(courseKey)) return null;
  const lessons = await classLessons(ctx, studentId, courseKey);
  const results = await studentResults(ctx, studentId);
  return objectivesOf(courseKey, lessons).map(({ name, skills, lessons: taught }) => {
    const ids = skills.map((skill) => skill.id);
    const measurable = new Set(ids.filter(hasQuestions));
    return {
      name,
      lessons: taught,
      ...objectiveState(ids, measurable, results, guessFloor(ids), now),
    };
  });
}

export const getObjectives = internalQuery({
  args: scope,
  handler: (ctx, { studentId, courseKey, now }) => objectiveReports(ctx, studentId, courseKey, now),
});
