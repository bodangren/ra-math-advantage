import {
  computePracticeVariantEvidence,
  createCard,
  PROFICIENCY_EVIDENCE_HALF_LIFE,
  PROFICIENCY_EVIDENCE_POLICY_VERSION,
  scheduleReview,
  stabilityToRetention,
} from "@math-platform/srs-engine";
import { schoolDayStart } from "../srs/school-day";
import { secondTask } from "./ap-question-types";

/**
 * The one mastery calculation. It implements Section 18 "Objective Evidence Rules" of the shared
 * specification. All input is independent first answers. Nothing here is stored.
 */
export type Result = {
  skillId: string;
  /** The identity of the question: its source, version and seed. */
  question: string;
  /** Shared question for the skills of a multipart check. */
  check?: string;
  version?: number;
  paperTask?: "first" | "second";
  /** Probability of a correct guess. A free response has zero chance. */
  guessChance?: number;
  correct: boolean;
  at: number;
};
export type SkillState = "not known" | "met" | "not met";
export type ObjectiveState =
  | "not measured"
  | "not enough evidence"
  | "difficulty"
  | "not yet proficient"
  | "proficient"
  | "mastered"
  | "review due";

export const RESULTS_NEEDED = 12;
export const RESULTS_FOR_EACH_SKILL = 2;
const PROFICIENT = 0.7;
export const REMEMBERED = 0.7;
const DAY = 86_400_000;

/** The same question again is not new evidence. Keep its first answer. */
export function freshResults(results: readonly Result[]): Result[] {
  const seen = new Set<string>();
  return [...results]
    .sort((a, b) => a.at - b.at)
    .filter(({ skillId, question }) => {
      const key = `${skillId} ${question}`;
      return !seen.has(key) && seen.add(key);
    });
}

/** Three misses in the last four different questions. */
export const isDifficult = (results: readonly Result[]) =>
  freshResults(results)
    .slice(-4)
    .filter((result) => !result.correct).length >= 3;

/** A correct latest answer needs a second success or proficiency in a required objective. */
export function skillState(
  results: readonly Result[],
  proven?: (id: string) => boolean,
): SkillState {
  const fresh = freshResults(results);
  const last = fresh.at(-1);
  if (!last) return "not known";
  if (!last.correct) return "not met";
  if (fresh.length < RESULTS_FOR_EACH_SKILL) return "not known";
  return fresh.at(-2)?.correct || proven?.(last.skillId) ? "met" : "not known";
}

/** Replays the answers of one skill through the scheduler. */
export function skillMemory(results: readonly Result[], now: number) {
  let card = createCard({ studentId: "-", objectiveId: "-", now: new Date(0).toISOString() });
  let last: Result | undefined;
  for (const result of freshResults(results)) {
    card = scheduleReview({
      card,
      rating: result.correct ? "Good" : "Again",
      now: new Date(result.at).toISOString(),
    }).card;
    last = result;
  }
  if (!last) return null;
  const recall = stabilityToRetention(card.stability, Math.max(0, now - last.at) / DAY);
  return { recall, due: Date.parse(card.dueDate) };
}

export type ObjectiveReport = {
  state: ObjectiveState;
  /** Fresh independent results. */
  results: number;
  needed: number;
  otherTypeNeeded?: number;
  nextTask?: { code: string; second: boolean };
  lastAt?: number;
};

/**
 * The state of one objective.
 * `skills` lists each required skill, `measurable` the ones that can supply enough new questions.
 */
export function objectiveState(
  skills: readonly string[],
  measurable: ReadonlySet<string>,
  all: readonly Result[],
  now: number,
  apCode?: string,
): ObjectiveReport {
  const required = new Set(skills);
  const own = all.filter((result) => required.has(result.skillId));
  const answers = freshResults(own);
  // A check supplies one result for this objective. Other questions, such as daily.0,
  // can have the same form number on different skills and must stay separate.
  const fresh = answers.some((item) => item.check)
    ? [...Map.groupBy(answers, (item) => item.check ?? item).values()].map((parts) => ({
        ...parts[0],
        correct: parts.every((part) => part.correct),
        guessChance: parts.reduce((chance, part) => chance * (part.guessChance ?? 0), 1),
      }))
    : answers;
  const report = (state: ObjectiveState): ObjectiveReport => ({
    state,
    results: fresh.length,
    needed: RESULTS_NEEDED,
    ...(fresh.length && { lastAt: fresh.at(-1)!.at }),
  });
  if (!fresh.length || !skills.length || skills.some((id) => !measurable.has(id)))
    return report("not measured");
  if (isDifficult(fresh)) return report("difficulty");
  const bySkill = skills.map((id) => answers.filter((result) => result.skillId === id));
  if (
    fresh.length < RESULTS_NEEDED ||
    bySkill.some((results) => results.length < RESULTS_FOR_EACH_SKILL)
  )
    return report("not enough evidence");
  // Multiple required skills already test separate operations. A single AP skill
  // must supply two tasks. Changing only the numbers does not establish breadth.
  if (apCode && skills.length === 1) {
    // A paper mark without a task still counts for the skill. It cannot prove a specific method.
    const tasks = Map.groupBy(fresh, (item) =>
      item.version === 0 ? item.paperTask && item.paperTask === "second" : secondTask(apCode, item),
    );
    const first = tasks.get(false) ?? [];
    const second = tasks.get(true) ?? [];
    const least = Math.min(first.length, second.length);
    if (least < RESULTS_FOR_EACH_SKILL)
      return {
        ...report("not enough evidence"),
        otherTypeNeeded: RESULTS_FOR_EACH_SKILL - least,
        nextTask: { code: apCode, second: second.length < first.length },
      };
    if (!first.at(-1)!.correct || !second.at(-1)!.correct)
      return {
        ...report("not yet proficient"),
        nextTask: { code: apCode, second: !second.at(-1)!.correct },
      };
  }
  // Section 18.2 uses the same recency weights for guessing and correctness.
  let guesses = 0;
  let weights = 0;
  for (const [index, answer] of fresh.entries()) {
    const weight = 0.5 ** ((fresh.length - 1 - index) / PROFICIENCY_EVIDENCE_HALF_LIFE);
    guesses += weight * (answer.guessChance ?? 0);
    weights += weight;
  }
  const { retentionStrength } = computePracticeVariantEvidence({
    policyVersion: PROFICIENCY_EVIDENCE_POLICY_VERSION,
    variantKey: "objective",
    practiceCoverage: 1,
    guessFloor: {
      policyVersion: "objective-evidence",
      answerFormat: "mixed",
      value: guesses / weights,
    },
    attempts: fresh.map((result, sequence) => ({
      attemptId: String(sequence),
      sequence,
      isCorrect: result.correct,
      answerFormat: "mixed",
    })),
  });
  if (retentionStrength < PROFICIENT || bySkill.some((results) => !results.at(-1)!.correct))
    return report("not yet proficient");
  const days = new Set(fresh.filter((r) => r.correct).map((r) => schoolDayStart(r.at)));
  if (days.size < 2) return report("proficient");
  const recall = Math.min(
    ...skills.map(
      (id) =>
        skillMemory(
          own.filter((r) => r.skillId === id),
          now,
        )!.recall,
    ),
  );
  return report(recall < REMEMBERED ? "review due" : "mastered");
}
