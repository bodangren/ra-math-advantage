import { schoolDayStart } from "../srs/school-day";
import type { Prerequisite } from "./graph";
import { freshResults, REMEMBERED, skillMemory, skillState, type Result } from "./state";

/** Why the student gets this question. The page shows it, and the server saves it. */
export type Reason = "review" | "class" | "check" | "repair" | "return";
export type NextSkill = {
  skillId: string;
  reason: Reason;
  /** The class skill that this step serves. */ target?: string;
};

type Input = {
  /** Class skills in teaching order. */
  targets: readonly string[];
  /** Class skills that still need evidence, with the results that their nearest objective still
   * needs. The number is infinite for a skill without an objective.
   */
  needed: ReadonlyMap<string, number>;
  prerequisitesOf: (id: string) => readonly Prerequisite[];
  /** The student has a proficient objective that requires this skill. */
  proven?: (id: string) => boolean;
  /** The skill has a question that this student did not see. */
  hasNew: (id: string) => boolean;
  /** This course can review the skill. */
  canReview: (id: string) => boolean;
  /** Skills of the unproven objectives in the report whose lessons are not assigned now. */
  unfinished: readonly string[];
  results: readonly Result[];
  /** The reasons of the questions that this course gave today, in order. */
  today: readonly Reason[];
  now: number;
};

const ENOUGH_FOR_TODAY = 4;
// A one-skill objective needs twelve results in two school days.
const CLASS_LIMIT = 6;
const NEW_SKILL_RESULTS = 2;
const isEarlier = (reason: Reason | undefined) =>
  reason === "review" || reason === "check" || reason === "repair";

/** A miss in the last two answers. The student must finish this repair. */
const inRepair = (own: readonly Result[]) => own.slice(-2).some((result) => !result.correct);

type ReviewInput = Pick<Input, "results" | "hasNew" | "canReview" | "now">;

/**
 * The reviews that are due and that the student can do now, the weakest memory first. This includes
 * skills of earlier courses. A missed skill is not a review. It needs repair. The teacher report
 * counts the same reviews.
 */
function dueSkills({ results, hasNew, canReview, now }: ReviewInput) {
  const day = schoolDayStart(now);
  return [...Map.groupBy(freshResults(results), (result) => result.skillId)]
    .filter(
      ([id, own]) =>
        canReview(id) &&
        hasNew(id) &&
        !inRepair(own) &&
        own.filter((result) => result.at >= day).length < ENOUGH_FOR_TODAY,
    )
    .map(([id, own]) => ({ id, memory: skillMemory(own, now)! }))
    .filter(({ memory }) => memory.due <= now)
    .sort((a, b) => a.memory.recall - b.memory.recall);
}

export function dueReviews(input: ReviewInput): string[] {
  return dueSkills(input).map(({ id }) => id);
}

/**
 * Selects the next skill for one student. There is one rule for daily practice, for repair and for
 * a student who enters without history:
 * ask the class question; after a miss, find the earliest missing skill; prove it; return.
 */
export function nextSkill({
  targets,
  needed,
  prerequisitesOf,
  proven,
  hasNew,
  canReview,
  unfinished,
  results,
  today,
  now,
}: Input): NextSkill | null {
  const bySkill = Map.groupBy(freshResults(results), (result) => result.skillId);
  const of = (id: string) => bySkill.get(id) ?? [];
  const state = (id: string) => skillState(of(id), proven);
  const day = schoolDayStart(now);
  const isOpen = (id: string, limit = ENOUGH_FOR_TODAY) =>
    hasNew(id) && of(id).filter((result) => result.at >= day).length < limit;
  const isMissed = (id: string) => inRepair(of(id));

  /**
   * The earliest skill to check or repair for a missed target. The result is null if each earlier
   * skill is known, and "wait" if the student did enough work on the open ones today.
   */
  const gap = (
    target: string,
    missedAt: number,
    seen = new Set<string>(),
  ): NextSkill | "wait" | null => {
    if (seen.has(target)) return null;
    seen.add(target);
    const known = (id: string) =>
      state(id) === "met" ||
      // One correct answer after the miss is enough for a skill that the student did not miss.
      (!isMissed(id) && of(id).some((result) => result.at > missedAt && result.correct));
    const list = prerequisitesOf(target).filter(({ id }) => hasNew(id) || of(id).length);
    // The members of a group are methods for one step. One known method is sufficient.
    // Check a recent success or an untried method before repairing a failed method.
    const steps = [...Map.groupBy(list, ({ id, group }) => group ?? id).values()].flatMap(
      (methods) => {
        if (methods.some(({ id }) => known(id))) return [];
        const available = methods.filter(({ id }) => isOpen(id));
        const best =
          available.find(({ id }) => of(id).at(-1)?.correct) ??
          available.find(({ id }) => !of(id).length) ??
          available[0] ??
          methods[0];
        return [best.id];
      },
    );
    let wait = false;
    // Repair a known gap before the check of another skill.
    for (const id of [...steps.filter(isMissed), ...steps.filter((id) => !isMissed(id))]) {
      const deeper = state(id) === "not met" ? gap(id, of(id).at(-1)!.at, seen) : null;
      if (deeper && deeper !== "wait") return deeper;
      if (!deeper && isOpen(id)) return { skillId: id, reason: isMissed(id) ? "repair" : "check" };
      // A skill with no new question needs the teacher. It must not stop the other work.
      if (deeper || hasNew(id)) wait = true;
    }
    return wait ? "wait" : null;
  };

  // Class skills that still need evidence. A missed one goes through its repair first.
  // A method learned in a previous lesson can satisfy the whole step.
  const classPrerequisites = (id: string) =>
    [...Map.groupBy(prerequisitesOf(id), (item) => item.group ?? item.id).values()].filter(
      (methods) =>
        !methods.some((item) => state(item.id) === "met") &&
        methods.some((item) => targets.includes(item.id) && hasNew(item.id)),
    );
  const isBlocked = (id: string) =>
    classPrerequisites(id).some((methods) => methods.every((item) => state(item.id) === "not met"));
  // The reported skills, and the class skills that they use.
  const reported = targets.filter((id) => Number.isFinite(needed.get(id) ?? Infinity));
  const wanted = new Set([
    ...reported,
    ...reported.flatMap((id) =>
      classPrerequisites(id)
        .flat()
        .map((item) => item.id),
    ),
  ]);
  const isNew = (id: string) => of(id).length < NEW_SKILL_RESULTS && wanted.has(id);
  // Start each new skill, so that the lesson of today gets practice. Then finish the objective that
  // needs the fewest results. If practice gives each skill the same number of questions, a student
  // starts all objectives and proves few.
  const effort = (id: string) => (isNew(id) ? classPrerequisites(id).length : needed.get(id)!);
  const classLimit = (id: string) =>
    Number.isFinite(needed.get(id)) && !isMissed(id) ? CLASS_LIMIT : ENOUGH_FOR_TODAY;
  const open = targets
    .filter((id) => needed.has(id) && isOpen(id, classLimit(id)) && state(id) !== "not met")
    .map((id, order) => ({ id, order, blocked: isBlocked(id), fresh: isNew(id), left: effort(id) }))
    .sort(
      (a, b) =>
        Number(a.blocked) - Number(b.blocked) ||
        Number(b.fresh) - Number(a.fresh) ||
        a.left - b.left ||
        of(a.id).length - of(b.id).length ||
        a.order - b.order,
    );
  /** The number of earlier skills to prove before the return to a missed skill. */
  const distances = new Map<string, number>();
  const distance = (id: string): number => {
    if (distances.has(id)) return distances.get(id)!;
    distances.set(id, 0);
    const list = prerequisitesOf(id).filter((item) => hasNew(item.id) || of(item.id).length);
    let count = 0;
    for (const methods of Map.groupBy(list, (item) => item.group ?? item.id).values())
      if (!methods.some((item) => state(item.id) === "met"))
        count += Math.min(
          ...methods.map((item) => 1 + (state(item.id) === "not met" ? distance(item.id) : 0)),
        );
    distances.set(id, count);
    return count;
  };

  const classStep: NextSkill | null = open[0]
    ? { skillId: open[0].id, reason: "class", target: open[0].id }
    : null;

  // While class work is open, earlier work takes at most half of the practice of the day.
  const earlier = today.filter(isEarlier).length;
  if (classStep && earlier >= today.length - earlier) return classStep;
  // The student missed each class skill. The day starts with a new question of the nearest one, then
  // the practice closes the gap. More class questions before that only produce more misses.
  if (!classStep && !today.length) {
    const nearest = targets
      .filter((id) => needed.has(id) && isOpen(id) && state(id) === "not met")
      .sort((a, b) => distance(a) - distance(b) || of(a).at(-1)!.at - of(b).at(-1)!.at)[0];
    if (nearest) return { skillId: nearest, reason: "return", target: nearest };
  }

  // The first review serves the weakest memory. While an assigned objective needs evidence,
  // later reviews also supply it, unless recall is below the mastery threshold (§18.3).
  const focusClass = classStep && reported.includes(classStep.skillId) && today.includes("review");
  const due = dueSkills({ results, hasNew, canReview, now }).find(
    ({ id, memory }) => !focusClass || memory.recall < REMEMBERED || reported.includes(id),
  );
  const review: NextSkill | null = due ? { skillId: due.id, reason: "review" } : null;
  // Reviews and repairs take turns. Without this rule, a student with many gaps gets no review.
  const lastEarlier = today.findLast(isEarlier);
  if (review && lastEarlier && lastEarlier !== "review") return review;

  // Finish the repair that needs the fewest earlier skills, then the latest miss. Then return to
  // the missed skill. If the latest miss always came first, a student with large gaps would start
  // many repairs and finish few.
  // A missed review is a gap too, also if it is not a class skill. After the correct answer, class
  // practice gives the second one. If the class practice of the skill is complete, the repair must
  // give it, because a skill in repair gets no review.
  const isClass = (id: string) => targets.includes(id) && needed.has(id);
  const rank = (id: string) => (isClass(id) ? 0 : targets.includes(id) || wasMet(of(id)) ? 1 : 2);
  const missed = [...bySkill.keys()]
    .filter((id) => (isClass(id) ? state(id) === "not met" : canReview(id) && isMissed(id)))
    .sort(
      (a, b) =>
        rank(a) - rank(b) || distance(a) - distance(b) || of(b).at(-1)!.at - of(a).at(-1)!.at,
    );
  for (const target of missed) {
    // The student never met this skill, and no class work needs it now. It comes last.
    if (rank(target) === 2 && (review ?? classStep)) return review ?? classStep;
    const step = state(target) === "not met" ? gap(target, of(target).at(-1)!.at) : null;
    if (step === "wait") continue;
    if (step) return { ...step, target };
    if (isOpen(target))
      return isClass(target)
        ? { skillId: target, reason: "return", target }
        : { skillId: target, reason: "repair", target };
  }

  if (review ?? classStep) return review ?? classStep;
  // The report shows an earlier objective that is not proven. Without this step, only a review from
  // time to time could prove it.
  const [rest] = unfinished
    .filter((id) => isOpen(id))
    .sort((a, b) => of(a).length - of(b).length || of(a).at(-1)!.at - of(b).at(-1)!.at);
  return rest ? { skillId: rest, reason: "repair" } : null;
}

/** The student met this skill at some time. */
const wasMet = (results: readonly Result[]) =>
  results.some((_, i) => skillState(results.slice(0, i)) === "met");
