import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { internalQuery, type QueryCtx } from "./_generated/server";
import { COURSES, isCourseKey } from "../lib/courses/registry";
import {
  courseNames,
  currentSkillId,
  getSkill,
  isTaughtBy,
  objectivesOf,
  prerequisitesOf,
  provisionalLinks,
  skillsOfLesson,
  type CourseKey,
} from "../lib/mastery/graph";
import {
  CHECK_ATTEMPTS,
  checkResults,
  lessonResults,
  practiceSetResult,
} from "../lib/mastery/lesson-evidence";
import { dueReviews, nextSkill } from "../lib/mastery/next";
import {
  isDifficult,
  freshResults,
  objectiveState,
  RESULTS_FOR_EACH_SKILL,
  skillState,
  type Result,
} from "../lib/mastery/state";
import { formsOf, guessChance, isInLessons } from "../lib/mastery/questions";
import { secondDailyTask } from "../lib/mastery/ap-question-types";
import { transferSkills } from "../lib/precalc/practice/transfer-questions";
import { schoolDayStart } from "../lib/srs/school-day";
import { courseLessons, courseOf } from "./lib/courses";
import { getAuthorizedTeacher } from "./auth";
import { studentStartUnit } from "./lib/class_start";
import { activeLessonAssignments } from "./teacher/content_authoring";

/** Increase this number when a change gives a form another question or another key. */
export const VERSION = 11;

/** Before version 9, a calculator alone could give all answers in some forms of these skills. */
const METHOD_ADDED = new Set([
  "math.us-hs.skill.apply-completing-the-square-to-real-world-problems-involving",
  "math.us-hs.skill.apply-double-angle-identities-for-sine-cosine-all-three-form",
  "math.us-hs.skill.apply-double-angle-identities-with-a-missing-value",
  "math.us-hs.skill.apply-sum-and-difference-identities-for-sine-cosine-and-tang",
  "math.us-hs.skill.apply-trigonometric-identities-and-equivalent-representations",
  "math.us-hs.skill.connect-completing-the-square-to-vertex-form",
  "math.us-hs.skill.convert-between-equivalent-representations-of-rational-functions",
  "math.us-hs.skill.determine-a-system-solution-from-a-graph",
  "math.us-hs.skill.evaluate-angle-sums-and-differences",
  "math.us-hs.skill.evaluate-functions-by-using-synthetic-substitution",
  "math.us-hs.skill.find-the-zero-of-a-linear-function-from-its-graph-and-explain-it",
  "math.us-hs.skill.interpret-the-vertex-of-a-quadratic-model",
  "math.us-hs.skill.model-centered-within-tolerance-ranges-with-absolute-value-inequalities",
  "math.us-hs.skill.model-values-outside-centered-ranges-with-absolute-value-inequalities",
  "math.us-hs.skill.model-with-a-quadratic-equation-and-solve-it-by-factoring",
  "math.us-hs.skill.rewrite-expressions-with-negative-exponents-using-positive-e",
  "math.us-hs.skill.simplify-expressions-with-zero-exponents",
  "math.us-hs.skill.solve-a-linear-equation-by-graphing-its-two-sides-as-a-system",
  "math.us-hs.skill.solve-linear-and-quadratic-equations-by-graphing-and-find-th",
  "math.us-hs.skill.solve-multi-step-equations-with-the-distributive-property",
  "math.us-hs.skill.solve-quadratic-equations-with-special-factoring-patterns",
  "math.us-hs.skill.solve-systems-of-linear-equations-using-elimination-when-mul",
  "math.us-hs.skill.solve-trigonometric-equations-on-a-restricted-domain-using-a",
  "math.us-hs.skill.solve-trigonometric-equations-with-double-angle-identities",
  "math.us-hs.skill.solve-trigonometric-equations-with-the-sine-double-angle-identity",
  "math.us-hs.skill.source-objective-3-4",
  "math.us-hs.skill.source-objective-4",
  "math.us-hs.skill.use-double-angle-identities-to-rewrite-and-evaluate-expressions",
  "math.us-hs.skill.use-the-quadratic-formula-in-a-model-and-select-the-valid",
  "math.us-hs.skill.manipulate-exponential-expressions-into-standard-form",
  "math.us-hs.skill.multiply-square-roots-of-negative-numbers",
]);

/** Version 11 corrects a fact, a choice or a key. A correct student could get an incorrect result. */
const FACTS_CORRECTED = new Set([
  "math.us-hs.skill.solve-polynomial-equations-by-graphing",
  "math.us-hs.skill.plan-a-sample-survey-with-unbiased-questions",
  "math.us-hs.skill.solve-and-compound-inequalities-as-intersections",
  "math.us-hs.skill.solve-or-compound-inequalities-as-unions",
  "math.us-hs.skill.select-equation-scale-factors-for-elimination",
  "math.us-hs.skill.write-a-transformed-exponential-equation-from-a-verbal-description",
  "math.us-hs.skill.write-a-compound-interest-model-from-financial-terms",
  "math.us-hs.skill.choose-histogram-intervals-for-measurement-data",
  "math.us-hs.skill.compare-sampling-frames-for-bias",
  "math.us-hs.skill.identify-bias-in-survey-wording",
  "math.us-hs.skill.apply-geometric-postulates-about-points-lines-and-planes-to",
  "math.us-hs.skill.write-a-segment-addition-equation-or-statement-from-betweenness",
  "math.us-hs.skill.find-the-geometric-mean-between-two-numbers-and-write-simila",
  "math.us-hs.skill.interpret-zeros-of-a-quadratic-function-in-real-world-contex",
  "math.us-hs.skill.construct-a-rational-model-from-context",
]);

/** The second copy of a proof has other point names, another layout or another wrong reason. */
const PROOFS = new Set([
  "math.us-hs.skill.prove-triangle-congruence-with-the-sas-postulate",
  "math.us-hs.skill.write-two-column-paragraph-and-flow-proofs-to-prove-triangle",
  "math.us-hs.skill.use-properties-of-parallel-lines-midpoints-and-angle-bisecto",
]);

/** Some older forms asked only for the final answer. Keep the attempt, but do not infer the method. */
function showsRequiredWork(id: string, form: number, parts: number, version: number) {
  if (PROOFS.has(id) && isInLessons(id, form)) return false;
  if (version < 9 && METHOD_ADDED.has(id)) return false;
  if (version < 11 && FACTS_CORRECTED.has(id)) return false;
  // Earlier quadratic graph questions allowed a different scale or required negative
  // whole numbers. The vertex questions and four nonnegative tables were valid.
  if (
    version < 11 &&
    id === "math.us-hs.skill.solve-quadratic-equations-by-finding-x-intercepts-of-the-rel"
  )
    return form % 4 === 1 || [14, 20, 30, 52].includes(form);
  // This proof plan counted 0 given pairs. The correct count is 1.
  if (
    version < 11 &&
    form === 13 &&
    id === "math.us-hs.skill.prove-triangle-congruence-with-the-sas-postulate"
  )
    return false;
  // The temperature forms did not give the least period, thus a second model was correct.
  if (
    version < 10 &&
    id === "math.us-hs.skill.model-periodic-contexts-with-sinusoidal-functions" &&
    form % 5 === 3
  )
    return false;
  // The second IM3 6.4 variant used to accept two calculator values without a conversion.
  if (
    version < 8 &&
    id === "math.us-hs.skill.convert-between-natural-logarithmic-and-base-e-exponential" &&
    form % 5 === 1
  )
    return false;
  if (version < 4) {
    switch (id) {
      case "math.us-hs.skill.logarithms-with-negative-and-fractional-exponents":
        return form % 2 === 1;
      case "math.us-hs.skill.graph-dilated-images-and-find-perimeter-relationships":
      case "math.us-hs.skill.graph-piecewise-defined-functions-and-step-functions-greates":
      case "math.us-hs.skill.classify-and-graph-polar-functions":
      case "math.us-hs.skill.graph-limacons-cardioids-and-polar-circles":
      case "math.us-hs.skill.solve-quadratic-trigonometric-equations-by-factoring":
      case "math.us-hs.skill.solve-quadratic-trigonometric-inequalities-with-a-sign-chart":
        return false;
    }
  }
  if (version >= 3) return true;
  switch (id) {
    // The original question did not say when a full cycle ends. Both prompts used version 2.
    case "math.us-hs.skill.analyze-periodic-phenomena-and-periodic-functions":
    case "math.us-hs.skill.find-the-midpoint-of-a-segment-in-three-dimensional-space-an":
    case "math.us-hs.skill.compare-two-or-more-functions-represented-as-graphs-tables-e":
    case "math.us-hs.skill.divide-polynomials-by-using-long-division":
    case "math.us-hs.skill.divide-polynomials-when-the-divisor-has-a-leading-coefficient":
    case "math.us-hs.skill.solve-polynomial-equations-by-factoring-using-the-zero-produ":
    case "math.us-hs.skill.solve-a-polynomial-equation-with-a-common-factor-and-a-trinomial":
    case "math.us-hs.skill.solve-polynomial-equations-by-writing-them-in-quadratic-form":
    case "math.us-hs.skill.solve-equations-in-quadratic-form-with-imaginary-solutions":
    case "math.us-hs.skill.construct-the-tangent-graph-from-the-unit-circle":
      return false;
    case "math.us-hs.skill.divide-polynomials-by-using-synthetic-division":
      return form % 3 === 2; // Only the missing entries required the product row.
    case "math.us-hs.skill.solve-exponential-equations-by-using-common-logarithms":
      return form % 3 !== 1; // The other two variants already required a base 10 logarithm.
    // These two generators added a field during version 2.
    case "math.us-hs.skill.classify-polynomials-by-degree-number-of-terms-and-write-in":
      return form % 3 !== 1 || parts === 5;
    case "math.us-hs.skill.evaluate-logarithms-with-the-change-of-base-formula":
      return form % 3 !== 2 || parts === 3;
    default:
      return true;
  }
}

/**
 * All independent first answers of one student: Daily Practice, the independent work and the
 * checkpoints of the lessons, the AP skill checks and the practice of one IM3 skill. Each question
 * keeps its own identity, also if the skill is the same.
 *
 * The first 24 AP attempts cover each question unless the check changed during practice.
 */
async function studentHistory(ctx: QueryCtx, studentId: Id<"profiles">) {
  const [answers, checks, attempts, firstWork] = await Promise.all([
    ctx.db
      .query("skill_answers")
      .withIndex("by_student", (q) => q.eq("studentId", studentId))
      .collect(),
    ctx.db
      .query("activity_submissions")
      .withIndex("by_user_course_attempt_ordinal", (q) =>
        q
          .eq("userId", studentId)
          .eq("courseKey", "precalc")
          .gte("attemptOrdinal", 1)
          .lte("attemptOrdinal", CHECK_ATTEMPTS),
      )
      .collect(),
    ctx.db
      .query("im3_skill_attempts")
      .withIndex("by_user", (q) => q.eq("userId", studentId))
      .collect(),
    ctx.db
      .query("activity_submissions")
      .withIndex("by_user_course_attempt_ordinal", (q) =>
        q.eq("userId", studentId).eq("courseKey", undefined).eq("attemptOrdinal", 1),
      )
      .collect(),
  ]);
  // Each revised check introduced a part that occurs once per new question. Check 776
  // alternates forms, so its 12 unmatched-zero questions can span 24 attempts.
  const revisedParts: Record<number, string> = {
    776: "unmatched",
    919: "x",
    925: "r1",
    938: "upperLeft",
    939: "firstX",
  };
  for (const { activityId, stableActivityId } of checks.filter(
    (row) => row.attemptOrdinal === CHECK_ATTEMPTS,
  )) {
    const skill = transferSkills.find(({ nodeId }) => `${nodeId}.transfer.v1` === stableActivityId);
    const part = skill && revisedParts[skill.row];
    if (!part) continue;
    const seen = checks.filter(
      (row) =>
        row.activityId === activityId && row.submissionData.parts.some((p) => p.partId === part),
    ).length;
    if (seen >= 12) continue;
    const later = await ctx.db
      .query("activity_submissions")
      .withIndex("by_user_activity_attempt_ordinal", (q) =>
        q.eq("userId", studentId).eq("activityId", activityId).gt("attemptOrdinal", CHECK_ATTEMPTS),
      )
      .filter((q) => q.neq(q.field(`submissionData.answers.${part}`), undefined))
      .take(12 - seen);
    checks.push(...later);
  }
  // A submission of IM1, IM2 or IM3 does not store the lasting name of its activity.
  const names = new Map(
    await Promise.all(
      [...new Set(firstWork.map((row) => row.activityId))].map(
        async (id) => [id, (await ctx.db.get(id))?.stableActivityId] as const,
      ),
    ),
  );
  const used = new Set<string>();
  const results: Result[] = [];
  for (const { skillId, version, form, paperTask, correct, submittedAt } of answers) {
    const id = currentSkillId(skillId);
    // A generator update does not make the same seed a fresh question. Paper uses a separate count.
    if (version !== 0) {
      const key = `${id} ${form}`;
      if (used.has(key)) continue;
      used.add(key);
      if (!showsRequiredWork(id, form, correct.length, version)) continue;
    }
    results.push({
      skillId: id,
      question: version === 0 ? `paper.${form}` : `daily.${form}`,
      version,
      ...(paperTask && { paperTask }),
      guessChance: version === 0 ? 0 : guessChance(id, form),
      correct: correct.every(Boolean),
      at: submittedAt,
    });
  }
  for (const row of attempts) results.push(...practiceSetResult(row));
  for (const row of firstWork) results.push(...lessonResults(names.get(row.activityId), row));
  for (const row of checks) results.push(...checkResults(row.stableActivityId, row));
  const newForm = (id: string, reports: ReturnType<typeof reportsFor>) => {
    const task = taskFor(reports, id);
    for (let form = 0; form < formsOf(id); form++)
      if (
        !isInLessons(id, form) &&
        !used.has(`${currentSkillId(id)} ${form}`) &&
        (!task || secondDailyTask(task.code, form, VERSION) === task.second)
      )
        return form;
  };
  return { results, newForm };
}

export async function studentResults(ctx: QueryCtx, studentId: Id<"profiles">) {
  return (await studentHistory(ctx, studentId)).results;
}

/** Closed classes keep their lesson list for reports only. A new active class takes priority. */
async function completedLessons(
  ctx: QueryCtx,
  studentId: Id<"profiles">,
  courseKey: CourseKey,
  lessons: Awaited<ReturnType<typeof courseLessons>>,
) {
  const enrolled = await ctx.db
    .query("class_enrollments")
    .withIndex("by_student", (q) => q.eq("studentId", studentId))
    .collect();
  if (!enrolled.some((row) => row.status === "completed")) return;
  const student = await ctx.db.get(studentId);
  if (student?.role !== "student" || student.metadata?.isDeactivated) return;
  const assigned = new Set<Id<"lessons">>();
  let startUnit = Infinity;
  for (const { classId, status } of enrolled) {
    if (status === "withdrawn") continue;
    const section = await ctx.db.get(classId);
    if (!section || courseOf(section) !== courseKey) continue;
    const teacher = await getAuthorizedTeacher(ctx, section.teacherId);
    if (
      !teacher ||
      teacher.metadata?.isDeactivated ||
      teacher.organizationId !== student.organizationId
    )
      continue;
    if (status === "active") {
      if (!section.archived) return;
      continue;
    }
    const rows = await ctx.db
      .query("class_lessons")
      .withIndex("by_class_and_lesson", (q) => q.eq("classId", classId))
      .collect();
    const ids = new Set(rows.map((row) => row.lessonId));
    const start = section.startUnit ?? 1;
    startUnit = Math.min(startUnit, start);
    for (const lesson of lessons)
      if (lesson.unitNumber >= start && ids.has(lesson._id)) assigned.add(lesson._id);
  }
  if (Number.isFinite(startUnit)) return { startUnit, assigned };
}

/** The lessons that the teacher assigned, from the unit where the class starts. */
async function classLessons(
  ctx: QueryCtx,
  studentId: Id<"profiles">,
  courseKey: CourseKey,
  forReport = false,
) {
  const [assigned, all, startUnit] = await Promise.all([
    activeLessonAssignments(ctx, studentId, undefined, courseKey),
    courseLessons(ctx, courseKey),
    studentStartUnit(ctx, studentId, courseKey),
  ]);
  const prior =
    forReport && !assigned.size
      ? await completedLessons(ctx, studentId, courseKey, all)
      : undefined;
  const open = all.filter((lesson) => lesson.unitNumber >= (prior?.startUnit ?? startUnit));
  const current = open.filter((lesson) => (prior?.assigned ?? assigned).has(lesson._id));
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
  return rows.flatMap(({ reason }) => (reason === "teacher" ? [] : [reason]));
}

/** Selects the next question of Daily Practice. */
export async function nextFor(
  ctx: QueryCtx,
  studentId: Id<"profiles">,
  courseKey: string,
  now: number,
) {
  if (!isCourseKey(courseKey)) return null;
  const [lessons, { results, newForm }, today] = await Promise.all([
    classLessons(ctx, studentId, courseKey),
    studentHistory(ctx, studentId),
    answersToday(ctx, studentId, courseKey, now),
  ]);
  // Ordinary class questions stop when each objective of the skill is proven. Reviews continue.
  const objectives = reportsFor(courseKey, lessons, results, now);
  // An objective of a lesson that is not assigned now stays in the report. Its skills are earlier
  // work: a review or a repair.
  const unproven = objectives.filter(
    (o) => !PROVEN.has(o.state) && o.lessons.some((lesson) => lessons.includes(lesson)),
  );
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
    const left = o.otherTypeNeeded ?? Math.max(missing, o.needed - o.results);
    for (const [i, id] of o.skillIds.entries()) {
      // Required answers on the remaining skills will fill the objective minimum.
      const isComplete =
        !o.otherTypeNeeded &&
        (o.state === "not enough evidence" || o.state === "not measured") &&
        o.results + missing >= o.needed &&
        own[i].length >= RESULTS_FOR_EACH_SKILL &&
        own[i].at(-1)!.correct;
      if (!isComplete) needed.set(id, Math.min(needed.get(id) ?? Infinity, left));
    }
  }
  // A skill without an objective needs two correct answers. It comes after the reported skills.
  for (const id of targets)
    if (!measured.has(id) && skillState(answered.get(id) ?? []) !== "met") needed.set(id, Infinity);
  const next = nextSkill({
    targets,
    needed,
    prerequisitesOf,
    proven: (id) => hasProvenObjective(id, courseKey, objectives, results, now),
    hasNew: (id) => newForm(id, objectives) !== undefined,
    // A reported objective can have skills of a lesson that is not assigned now.
    canReview: (id) => measured.has(id) || isTaughtBy(courseKey, lessons, id),
    unfinished: objectives
      .filter((o) => !PROVEN.has(o.state) && !unproven.includes(o))
      .flatMap((o) => o.skillIds),
    results,
    today,
    now,
  });
  return {
    today: today.length,
    next: next && { ...next, form: newForm(next.skillId, objectives)! },
    usedUp: usedUp(objectives, targets, results, newForm),
  };
}

function taskFor(reports: ReturnType<typeof reportsFor>, id: string) {
  return reports.find((o) => o.nextTask && o.skillIds.includes(id))?.nextTask;
}

/** The skills that need more evidence or a review, but have no new question. The teacher must help. */
function usedUp(
  objectives: ReturnType<typeof reportsFor>,
  targets: readonly string[],
  results: readonly Result[],
  newForm: (id: string, reports: ReturnType<typeof reportsFor>) => number | undefined,
) {
  const answered = Map.groupBy(results, (result) => result.skillId);
  const waiting = new Set([
    ...objectives
      .filter(({ state, skillIds }) =>
        // One more answer on another day masters the objective. Any of its skills can supply it.
        state === "proficient"
          ? skillIds.every((id) => newForm(id, objectives) === undefined)
          : state !== "mastered",
      )
      .flatMap((o) => o.skillIds),
    ...targets.filter((id) => skillState(answered.get(id) ?? []) !== "met"),
  ]);
  return [...waiting].filter((id) => newForm(id, objectives) === undefined);
}

export const scope = { studentId: v.id("profiles"), courseKey: v.string(), now: v.number() };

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
  requiredSkill?: string,
) {
  const answered = Map.groupBy(results, (result) => result.skillId);
  return objectivesOf(courseKey)
    .filter(({ skills }) => !requiredSkill || skills.some(({ id }) => id === requiredSkill))
    .map(({ name, skills, lessons: taught }) => {
      const skillIds = skills.map((skill) => skill.id);
      const report = objectiveState(
        skillIds,
        new Set(skillIds),
        skillIds.flatMap((id) => answered.get(id) ?? []),
        now,
        courseKey === "precalc" ? name.split(" ")[0] : undefined,
      );
      return { name, lessons: taught, skillIds, ...report };
    })
    .filter(
      (o) =>
        (o.results >= o.needed && o.state !== "not enough evidence") ||
        o.lessons.some((lesson) => lessons.includes(lesson)),
    );
}

// After a miss and one correction, an objective in another course can establish readiness.
// The second repair question is still due. It uses the answer history alone.
function hasProvenObjective(
  id: string,
  course: CourseKey,
  reports: ReturnType<typeof reportsFor>,
  history: readonly Result[],
  now: number,
) {
  if (reports.some((o) => o.skillIds.includes(id) && PROVEN.has(o.state))) return true;
  const skill = getSkill(id);
  return COURSES.some(
    ({ courseKey }) =>
      courseKey !== course &&
      skill?.objectives.some(([, place]) => place.startsWith(courseNames[courseKey] + " ")) &&
      reportsFor(courseKey, [], history, now, id).some((o) => PROVEN.has(o.state)),
  );
}

/** Explain the evidence for each objective without exposing answers or internal IDs. */
function publicReports(
  course: CourseKey,
  reports: ReturnType<typeof reportsFor>,
  history: readonly Result[],
  now: number,
  assigned: readonly string[],
) {
  // Daily Practice cannot ask for a skill before the class starts one of its lessons.
  const laterLesson = (id: string) =>
    isTaughtBy(course, assigned, id)
      ? undefined
      : getSkill(id)!
          .lessons.find((place) => place.startsWith(courseNames[course] + " "))
          ?.split(" ")[1];
  const bySkill = Map.groupBy(freshResults(history), (result) => result.skillId);
  const proven = (id: string) => hasProvenObjective(id, course, reports, history, now);
  return reports.map(
    ({ name, lessons, state, results, needed, lastAt, skillIds, otherTypeNeeded }) => {
      const waitsFor = [
        ...new Set(
          skillIds
            .filter((id) => (bySkill.get(id)?.length ?? 0) < RESULTS_FOR_EACH_SKILL)
            .flatMap((id) => laterLesson(id) ?? []),
        ),
      ];
      return {
        name,
        lessons,
        state,
        results,
        needed,
        ...(otherTypeNeeded && { otherTypeNeeded }),
        provisionalLinks,
        ...(waitsFor.length > 0 && { waitsFor }),
        skills: skillIds.map((id) => {
          const answers = bySkill.get(id) ?? [];
          const last = answers.at(-1);
          const steps = Map.groupBy(prerequisitesOf(id), (item) => item.group ?? item.id);
          return {
            title: getSkill(id)!.title,
            results: answers.length,
            ...(last && { lastCorrect: last.correct }),
            prerequisites: [...steps.values()].map((methods) =>
              methods.map(({ id: source }) => ({
                title: getSkill(source)!.title,
                state: skillState(bySkill.get(source) ?? [], proven),
              })),
            ),
          };
        }),
        ...(lastAt && { lastAt }),
      };
    },
  );
}

/** The state of each objective of the class. Student, parent and teacher pages all use it. */
export async function objectiveReports(
  ctx: QueryCtx,
  studentId: Id<"profiles">,
  courseKey: string,
  now: number,
  history?: readonly Result[],
) {
  if (!isCourseKey(courseKey)) return null;
  const [lessons, results] = await Promise.all([
    classLessons(ctx, studentId, courseKey, true),
    history ?? studentResults(ctx, studentId),
  ]);
  return publicReports(
    courseKey,
    reportsFor(courseKey, lessons, results, now),
    results,
    now,
    lessons,
  );
}

export const getObjectives = internalQuery({
  args: scope,
  handler: (ctx, { studentId, courseKey, now }) => objectiveReports(ctx, studentId, courseKey, now),
});

/** The objectives and the Daily Practice of one student for the teacher. */
export async function masteryReport(
  ctx: QueryCtx,
  studentId: Id<"profiles">,
  courseKey: string,
  now: number,
  view: "student" | "class" = "student",
) {
  if (!isCourseKey(courseKey)) return null;
  const [lessons, { results, newForm }, today] = await Promise.all([
    classLessons(ctx, studentId, courseKey),
    studentHistory(ctx, studentId),
    answersToday(ctx, studentId, courseKey, now),
  ]);
  const last = await ctx.db
    .query("skill_answers")
    .withIndex("by_student_and_course", (q) =>
      q.eq("studentId", studentId).eq("courseKey", courseKey),
    )
    .order("desc")
    .filter((q) => q.neq(q.field("reason"), "teacher"))
    .first();
  const reports = reportsFor(courseKey, lessons, results, now);
  const measured = new Set(reports.flatMap((o) => o.skillIds));
  const canReview = (id: string) => measured.has(id) || isTaughtBy(courseKey, lessons, id);
  const skills = [...Map.groupBy(results, (result) => result.skillId)].filter(([id]) =>
    canReview(id),
  );
  const ids = skills.map(([id]) => id);
  const empty = new Set(usedUp(reports, ids, results, newForm));
  const practice = {
    today: today.length,
    lastAt: last?.submittedAt ?? null,
    reviews: dueReviews({
      results,
      hasNew: (id) => newForm(id, reports) !== undefined,
      canReview,
      now,
    }).length,
    // The student had several misses on different questions, or used all the questions.
    help: skills
      .filter(([id, own]) => isDifficult(own) || empty.has(id))
      .map(([id]) => getSkill(id)!.title + (empty.has(id) ? " (no new questions)" : "")),
    // The teacher can record the result of a question on paper for these skills.
    usedUp: [...empty].map((id) => {
      const skill = {
        skillId: id,
        title: getSkill(id)!.title,
        recorded: paperResults(results, id),
      };
      const task = taskFor(reports, id);
      const exampleForm =
        task &&
        Array.from({ length: formsOf(id) }, (_, i) => i).find(
          (form) =>
            !isInLessons(id, form) && secondDailyTask(task.code, form, VERSION) === task.second,
        );
      return {
        ...skill,
        ...(task && {
          paperTask: task.second ? ("second" as const) : ("first" as const),
          exampleForm,
        }),
      };
    }),
  };
  // The class view groups students by objective state. Only individual reports need skill details.
  const objectives =
    view === "class"
      ? reports.map(({ name, lessons, state, results, needed }) => ({
          name,
          lessons,
          state,
          results,
          needed,
        }))
      : publicReports(courseKey, reports, results, now, lessons);
  return { lessons, objectives, practice };
}

export const getPractice = internalQuery({
  args: scope,
  handler: async (ctx, { studentId, courseKey, now }) => {
    const report = await masteryReport(ctx, studentId, courseKey, now, "class");
    return report && { ...report.practice, objectives: report.objectives };
  },
});

/** The number of paper questions that the teacher recorded for a skill. */
const paperResults = (results: readonly Result[], id: string) =>
  results.filter((result) => result.skillId === id && result.question.startsWith("paper.")).length;
