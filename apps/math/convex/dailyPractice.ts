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
      last.version === VERSION &&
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
