import { FORMS } from "../practice/skill-questions/types";
import type { Prerequisite } from "./graph";
import { skillMemory, skillState, type Result, type SkillState } from "./state";

/** Why the student gets this question. The page shows it. */
export type Reason = "review" | "class" | "check" | "repair" | "return";
export type NextSkill = {
  skillId: string;
  reason: Reason;
  /** The class skill that this step serves. */ target?: string;
};

type Input = {
  /** Class skills in teaching order. */
  targets: readonly string[];
  prerequisitesOf: (id: string) => readonly Prerequisite[];
  /** A step can use a skill only if a question can prove it. */
  hasQuestions: (id: string) => boolean;
  results: readonly Result[];
  now: number;
};

const ENOUGH_FOR_TODAY = 4;

/**
 * Selects the next skill for one student. There is one rule for daily practice, for repair and for
 * a student who enters without history:
 * ask the class question; after a miss, find the earliest missing skill; prove it; return.
 */
export function nextSkill({
  targets,
  prerequisitesOf,
  hasQuestions,
  results,
  now,
}: Input): NextSkill | null {
  const bySkill = Map.groupBy(
    [...results].sort((a, b) => a.at - b.at),
    (result) => result.skillId,
  );
  const of = (id: string) => bySkill.get(id) ?? [];
  const state = (id: string) => skillState(of(id));
  const today = (id: string) => of(id).filter((result) => now - result.at < 12 * 3_600_000).length;
  const count = (id: string) => new Set(of(id).map((result) => result.form)).size;
  /** A skill without a new question needs the teacher. Practice does not ask it again as new work. */
  const hasNew = (id: string) => hasQuestions(id) && count(id) < FORMS;
  const isOpen = (id: string) => hasNew(id) && today(id) < ENOUGH_FOR_TODAY;

  /**
   * The earliest skill to check or repair for a missed target. The result is null if none is open,
   * and "tomorrow" if the student had sufficient questions about an earlier skill for one day.
   */
  const gap = (
    target: string,
    missedAt: number,
    seen = new Set<string>(),
  ): NextSkill | "tomorrow" | null => {
    if (seen.has(target)) return null;
    seen.add(target);
    const list = prerequisitesOf(target).filter(({ id }) => hasNew(id));
    // One method that the student knows is sufficient for its group.
    const open = list.filter(
      ({ id, group }) =>
        state(id) !== "met" &&
        !(group && list.some((other) => other.group === group && state(other.id) === "met")),
    );
    for (const { id } of open)
      if (state(id) === "not met")
        return (
          gap(id, of(id).at(-1)!.at, seen) ??
          (isOpen(id) ? { skillId: id, reason: "repair" } : "tomorrow")
        );
    // Test one unknown skill at a time. A correct answer before the miss does not explain it.
    for (const { id } of open)
      if (!of(id).some((result) => result.at > missedAt && result.correct))
        return { skillId: id, reason: "check" };
    return null;
  };

  // Class skills with the least evidence. Spread one skill over more than one day.
  // A class skill comes after the class skills that it needs. After a miss there, it waits.
  const earlier = (id: string, wanted: SkillState[]) =>
    prerequisitesOf(id).some(
      (item) => targets.includes(item.id) && hasNew(item.id) && wanted.includes(state(item.id)),
    );
  const open = targets
    .filter((id) => isOpen(id) && state(id) !== "not met" && !earlier(id, ["not met"]))
    .map((id, order) => ({ id, order, waits: Number(earlier(id, ["not known"])) }))
    .sort((a, b) => a.waits - b.waits || count(a.id) - count(b.id) || a.order - b.order);
  const classStep: NextSkill | null = open[0]
    ? { skillId: open[0].id, reason: "class", target: open[0].id }
    : null;

  // Work on earlier skills takes at most half of the practice, so that class work continues.
  const last = results.reduce<Result | null>((a, b) => (a && a.at > b.at ? a : b), null);
  const lastWasEarlier = last && now - last.at < 12 * 3_600_000 && !targets.includes(last.skillId);
  if (lastWasEarlier && classStep) return classStep;

  // Reviews that are due, the weakest memory first. This includes skills of earlier courses.
  const due = [...bySkill.keys()]
    .filter(hasQuestions)
    .map((id) => ({ id, memory: skillMemory(of(id), now)! }))
    .filter(({ memory }) => memory.due <= now)
    .sort((a, b) => a.memory.recall - b.memory.recall);
  const review: NextSkill | null = due[0] ? { skillId: due[0].id, reason: "review" } : null;
  // Reviews and repairs take turns. Without this rule, a student with many gaps gets no review.
  const lastEarlier = results
    .filter((r) => !targets.includes(r.skillId) && now - r.at < 12 * 3_600_000)
    .reduce<Result | null>((a, b) => (a && a.at > b.at ? a : b), null);
  const wasRepair =
    lastEarlier && !of(lastEarlier.skillId).some((r) => lastEarlier.at - r.at > 12 * 3_600_000);
  if (review && wasRepair) return review;

  // Finish the repair of a missed class skill, then return to it.
  const missed = targets
    .filter((id) => isOpen(id) && state(id) === "not met")
    .sort((a, b) => of(b).at(-1)!.at - of(a).at(-1)!.at);
  for (const target of missed) {
    const step = gap(target, of(target).at(-1)!.at);
    if (step === "tomorrow") continue;
    return step ? { ...step, target } : { skillId: target, reason: "return", target };
  }

  return review ?? classStep;
}
