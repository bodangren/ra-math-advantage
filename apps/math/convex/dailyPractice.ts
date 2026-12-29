/** The functions of Daily Practice that show or check a question. Only they load the questions. */
import { v } from "convex/values";
import { internalMutation, internalQuery } from "./_generated/server";
import { courseLessons } from "./lib/courses";
import { nextFor, scope, VERSION } from "./mastery";
import { getSkill } from "../lib/mastery/graph";
import { checkQuestion, publicQuestion } from "../lib/practice/skill-questions";

const MAX_ANSWER_LENGTH = 200;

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
        version: VERSION,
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
    // Older tabs omit the version. Ask them to reload before grading.
    version: v.optional(v.number()),
    answers: v.array(v.string()),
  },
  handler: async (ctx, { studentId, courseKey, skillId, form, version, answers }) => {
    if (version !== VERSION) return null;
    if (answers.some((answer) => answer.length > MAX_ANSWER_LENGTH)) return null;
    const now = Date.now();
    const checked = checkQuestion(skillId, form, answers);
    // An entry that is not a number says nothing about mathematics. The student can correct it.
    if (!checked || "invalid" in checked) return checked;
    // Show a different worked problem only after a missed attempt is saved.
    const workedExample = checked.correct.includes(false) && getSkill(skillId)?.workedExample;
    const feedback = workedExample ? { ...checked, workedExample } : checked;
    // A lost reply can arrive after another class has saved work.
    const prior = await ctx.db
      .query("skill_answers")
      .withIndex("by_student_and_skill", (q) => q.eq("studentId", studentId).eq("skillId", skillId))
      .filter((q) => q.and(q.eq(q.field("form"), form), q.eq(q.field("version"), version)))
      .first();
    if (prior)
      return prior.courseKey === courseKey &&
        prior.answers.length === answers.length &&
        prior.answers.every((answer, i) => answer === answers[i])
        ? feedback
        : null;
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
    return feedback;
  },
});
