import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { internalMutation, internalQuery, type QueryCtx } from "./_generated/server";
import { isCourseKey } from "../lib/courses/registry";
import {
  currentSkillId,
  getSkill,
  isTaughtBy,
  objectivesOf,
  prerequisitesOf,
  skillsOfLesson,
  type CourseKey,
} from "../lib/mastery/graph";
import { checkResults, lessonResults } from "../lib/mastery/lesson-evidence";
import { nextSkill } from "../lib/mastery/next";
import {
  isDifficult,
  freshResults,
  objectiveState,
  RESULTS_FOR_EACH_SKILL,
  skillMemory,
  skillState,
  type Result,
} from "../lib/mastery/state";
import {
  checkQuestion,
  formsOf,
  hasQuestions,
  isInLessons,
  publicQuestion,
} from "../lib/practice/skill-questions";
import { schoolDayStart } from "../lib/srs/school-day";
import { courseLessons } from "./lib/courses";
import { studentStartUnit } from "./lib/class_start";
import { activeLessonAssignments } from "./teacher/content_authoring";

/** Increase this number when a change gives a form another question or another key. */
const VERSION = 2;
// 12 answers on each day of six years. The four courses take four years.
const MAX_ANSWERS = 15_000;
const MAX_ANSWER_LENGTH = 200;
const seedOf = (form: number) => `daily.${VERSION}.${form}`;

/**
 * All independent first answers of one student: Daily Practice, the independent work and the
 * checkpoints of the lessons, the AP skill checks and the practice of one IM3 skill. Each question keeps its own identity, also if the skill is the same.
 */
export async function studentResults(ctx: QueryCtx, studentId: Id<"profiles">) {
  const [answers, checks, attempts, lessonWork] = await Promise.all([
    ctx.db
      .query("skill_answers")
      .withIndex("by_student", (q) => q.eq("studentId", studentId))
      .order("desc")
      .take(MAX_ANSWERS),
    ctx.db
      .query("activity_submissions")
      .withIndex("by_user_and_course", (q) => q.eq("userId", studentId).eq("courseKey", "precalc"))
      .order("desc")
      .take(2_000),
    ctx.db
      .query("im3_skill_attempts")
      .withIndex("by_user", (q) => q.eq("userId", studentId))
      .order("desc")
      .take(2_000),
    ctx.db
      .query("activity_submissions")
      .withIndex("by_user_and_course", (q) => q.eq("userId", studentId).eq("courseKey", undefined))
      .order("desc")
      .take(4_000),
  ]);
  // A submission of IM1, IM2 or IM3 does not store the lasting name of its activity.
  const firstWork = lessonWork.filter((row) => row.attemptOrdinal === 1);
  const names = new Map(
    await Promise.all(
      [...new Set(firstWork.map((row) => row.activityId))].map(
        async (id) => [id, (await ctx.db.get(id))?.stableActivityId] as const,
      ),
    ),
  );
  const results: Result[] = answers.map(({ skillId, version, form, correct, submittedAt }) => ({
    skillId: currentSkillId(skillId),
    question: `daily.${version}.${form}`,
    correct: correct.every(Boolean),
    at: submittedAt,
  }));
  for (const row of attempts)
    if (getSkill(row.id))
      results.push({
        skillId: currentSkillId(row.id),
        question: `im3-skill.${row.form}`,
        correct: row.correct.every(Boolean),
        at: row.submittedAt,
      });
  for (const row of firstWork) results.push(...lessonResults(names.get(row.activityId), row));
  for (const row of checks) results.push(...checkResults(row.stableActivityId, row));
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

/** The answers that this course gave in Daily Practice today, in order. */
async function answersToday(
  ctx: QueryCtx,
  studentId: Id<"profiles">,
  courseKey: CourseKey,
  now: number,
) {
  const rows = await ctx.db
    .query("skill_answers")
    .withIndex("by_student_and_course", (q) =>
      q
        .eq("studentId", studentId)
        .eq("courseKey", courseKey)
        .gte("_creationTime", schoolDayStart(now)),
    )
    .take(500);
  return rows;
}

async function nextFor(ctx: QueryCtx, studentId: Id<"profiles">, courseKey: string, now: number) {
  if (!isCourseKey(courseKey)) return null;
  const [lessons, results, todayRows] = await Promise.all([
    classLessons(ctx, studentId, courseKey),
    studentResults(ctx, studentId),
    answersToday(ctx, studentId, courseKey, now),
  ]);
  const today = todayRows.length;
  // Ordinary class questions stop when each objective of the skill is proven. Reviews continue.
  const objectives = reportsFor(courseKey, lessons, results, now);
  const unproven = objectives.filter((o) => !PROVEN.has(o.state));
  const open = new Set(unproven.flatMap((o) => o.skillIds));
  const measured = new Set(objectives.flatMap((o) => o.skillIds));
  // An objective can also need a skill of an earlier lesson. The skills that prove an objective
  // of these lessons come first.
  const lessonSkills = lessons.flatMap((n) => skillsOfLesson(courseKey, n)).map((s) => s.id);
  const targets = [
    ...new Set([
      ...lessonSkills.filter((id) => measured.has(id)),
      ...[...open].filter((id) => isTaughtBy(courseKey, lessons, id)),
      ...lessonSkills,
    ]),
  ];
  const answered = Map.groupBy(results, (result) => result.skillId);
  const needed = new Map<string, number>();
  for (const o of unproven) {
    const own = o.skillIds.map((id) => freshResults(answered.get(id) ?? []));
    const missing = own.reduce(
      (n, list) => n + Math.max(0, RESULTS_FOR_EACH_SKILL - list.length),
      0,
    );
    const left = Math.max(missing, o.needed - o.results);
    for (const [i, id] of o.skillIds.entries()) {
      // This skill has its evidence. The objective waits for another skill, possibly of a later lesson.
      const isComplete =
        (o.state === "not enough evidence" || o.state === "not measured") &&
        o.results >= o.needed &&
        own[i].length >= RESULTS_FOR_EACH_SKILL &&
        own[i].at(-1)!.correct;
      if (!isComplete) needed.set(id, Math.min(needed.get(id) ?? Infinity, left));
    }
  }
  // A skill without an objective needs two correct answers. It comes after the reported skills.
  for (const id of targets)
    if (!measured.has(id) && skillState(answered.get(id) ?? []) !== "met") needed.set(id, Infinity);
  const select = (used: readonly Result[]) => {
    const newForm = newForms(used);
    const next = nextSkill({
      targets,
      needed,
      prerequisitesOf,
      hasNew: (id) => newForm(id) !== undefined,
      canReview: (id) => isTaughtBy(courseKey, lessons, id),
      results,
      today: todayRows.map((row) => row.reason),
      now,
    });
    return next && { ...next, form: newForm(next.skillId)! };
  };
  // The evidence has a limit. The used questions of the selected skill do not.
  let next = select(results);
  for (const used = [...results]; next;) {
    const { skillId, form } = next;
    const rows = await ctx.db
      .query("skill_answers")
      .withIndex("by_student_and_skill", (q) => q.eq("studentId", studentId).eq("skillId", skillId))
      .take(500);
    if (!rows.some((row) => row.version === VERSION && row.form === form)) break;
    used.push(
      ...rows.map((row) => ({
        skillId,
        question: `daily.${row.version}.${row.form}`,
        correct: row.correct.every(Boolean),
        at: row.submittedAt,
      })),
    );
    next = select(used);
  }
  return {
    today,
    next,
    usedUp: usedUp(objectives, targets, results),
  };
}

/** The first question of a skill that the student did not see. */
function newForms(results: readonly Result[]) {
  const used = new Set(results.map((result) => `${result.skillId} ${result.question}`));
  return (id: string) => {
    for (let form = 0; form < formsOf(id); form++)
      if (!isInLessons(id, form) && !used.has(`${currentSkillId(id)} ${seedOf(form)}`)) return form;
  };
}

/** The skills that need more evidence or a review, but have no new question. The teacher must help. */
function usedUp(
  objectives: ReturnType<typeof reportsFor>,
  targets: readonly string[],
  results: readonly Result[],
) {
  const newForm = newForms(results);
  const answered = Map.groupBy(results, (result) => result.skillId);
  const done = new Set(["proficient", "mastered"]);
  const waiting = new Set([
    ...objectives.filter((o) => !done.has(o.state)).flatMap((o) => o.skillIds),
    ...targets.filter((id) => skillState(answered.get(id) ?? []) !== "met"),
  ]);
  return [...waiting].filter((id) => hasQuestions(id) && newForm(id) === undefined);
}

const scope = { studentId: v.id("profiles"), courseKey: v.string(), now: v.number() };

/** The next Daily Practice question. It has no answer key. */
export const getNext = internalQuery({
  args: scope,
  handler: async (ctx, { studentId, courseKey, now }) => {
    const found = await nextFor(ctx, studentId, courseKey, now);
    if (!found) return null;
    const { next, today } = found;
    const usedUp = found.usedUp.map((id) => getSkill(id)!.title);
    if (!next) return { today, question: null, usedUp };
    const skill = getSkill(next.skillId)!;
    // The student can study the skill in a lesson of this course.
    const lesson = (await courseLessons(ctx, courseKey)).find((row) =>
      skill.lessons.includes(
        `${courseKey === "precalc" ? "ap-precalc" : courseKey} ${row.unitNumber}.${row.orderIndex}`,
      ),
    );
    return {
      today,
      usedUp,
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

/** Saves the first answer to the question that the server selected. No answers mean "I do not know". */
export const saveAnswer = internalMutation({
  args: {
    studentId: v.id("profiles"),
    courseKey: v.string(),
    skillId: v.string(),
    form: v.number(),
    answers: v.array(v.string()),
  },
  handler: async (ctx, { studentId, courseKey, skillId, form, answers }) => {
    if (answers.some((answer) => answer.length > MAX_ANSWER_LENGTH)) return null;
    const now = Date.now();
    const checked = checkQuestion(skillId, form, answers);
    // An entry that is not a number says nothing about mathematics. The student can correct it.
    if (!checked || "invalid" in checked) return checked;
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
      courseKey,
      reason: next.reason,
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

const PROVEN = new Set<string>(["proficient", "mastered", "review due"]);

/**
 * The objectives of the class lessons. An objective with full evidence stays in the report when the
 * teacher changes the assignments, also after a missed review.
 */
function reportsFor(
  courseKey: CourseKey,
  lessons: readonly string[],
  results: readonly Result[],
  now: number,
) {
  const answered = Map.groupBy(results, (result) => result.skillId);
  return objectivesOf(courseKey)
    .map(({ name, skills, lessons: taught }) => {
      const skillIds = skills.map((skill) => skill.id);
      const measurable = new Set(skillIds.filter(hasQuestions));
      const report = objectiveState(
        skillIds,
        measurable,
        skillIds.flatMap((id) => answered.get(id) ?? []),
        guessFloor(skillIds),
        now,
      );
      return { name, lessons: taught, skillIds, ...report };
    })
    .filter(
      (o) =>
        (o.results >= o.needed && o.state !== "not enough evidence") ||
        o.lessons.some((lesson) => lessons.includes(lesson)),
    );
}

/** The state of each objective of the class. Student, parent and teacher pages all use it. */
export async function objectiveReports(
  ctx: QueryCtx,
  studentId: Id<"profiles">,
  courseKey: string,
  now: number,
) {
  if (!isCourseKey(courseKey)) return null;
  const [lessons, results] = await Promise.all([
    classLessons(ctx, studentId, courseKey),
    studentResults(ctx, studentId),
  ]);
  return reportsFor(courseKey, lessons, results, now).map(
    ({ name, lessons: taught, state, results: count, needed, lastAt }) => ({
      name,
      lessons: taught,
      state,
      results: count,
      needed,
      ...(lastAt && { lastAt }),
    }),
  );
}

export const getObjectives = internalQuery({
  args: scope,
  handler: (ctx, { studentId, courseKey, now }) => objectiveReports(ctx, studentId, courseKey, now),
});

/** Daily Practice of one student for the teacher. It uses the same answers as the next question. */
export const getPractice = internalQuery({
  args: scope,
  handler: async (ctx, { studentId, courseKey, now }) => {
    if (!isCourseKey(courseKey)) return null;
    const [lessons, results, today] = await Promise.all([
      classLessons(ctx, studentId, courseKey),
      studentResults(ctx, studentId),
      answersToday(ctx, studentId, courseKey, now),
    ]);
    const last = await ctx.db
      .query("skill_answers")
      .withIndex("by_student_and_course", (q) =>
        q.eq("studentId", studentId).eq("courseKey", courseKey),
      )
      .order("desc")
      .first();
    const skills = [...Map.groupBy(results, (result) => result.skillId)].filter(([id]) =>
      isTaughtBy(courseKey, lessons, id),
    );
    const newForm = newForms(results);
    const ids = skills.map(([id]) => id);
    const empty = new Set(usedUp(reportsFor(courseKey, lessons, results, now), ids, results));
    return {
      today: today.length,
      lastAt: last?.submittedAt ?? null,
      // A review needs a new question.
      reviews: skills.filter(
        ([id, own]) => newForm(id) !== undefined && skillMemory(own, now)!.due <= now,
      ).length,
      // The student had several misses on different questions, or used all the questions.
      help: skills
        .filter(([id, own]) => isDifficult(own) || empty.has(id))
        .map(([id]) => getSkill(id)!.title + (empty.has(id) ? " (no new questions)" : "")),
    };
  },
});
