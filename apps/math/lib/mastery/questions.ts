import chances from "../../curriculum/guess-chances.json";
import repeated from "../../curriculum/repeated-questions.json";
import { FORMS } from "../practice/skill-questions/types";
import { getSkill } from "./graph";

/**
 * Facts about the questions without the questions. The server loads all code of a function before
 * it starts, and the questions are 5 MB. Only the functions that show or check one import them.
 */

/** Each skill of the graph has 60 questions. A test compares this with the question files. */
export const formsOf = (skillId: string) => (getSkill(skillId) ? FORMS : 0);

const inLessons: Record<string, number[]> = repeated;
/** A lesson or an AP check has the same problem. Daily Practice does not select this form. */
export const isInLessons = (skillId: string, form: number) => !!inLessons[skillId]?.includes(form);

// Each list repeats in form order. A typed answer gives a guess chance of zero.
// For a question with choices only, multiply 1 / number of choices for each field.
const chancesBySkill: Record<string, number[]> = chances;
export function guessChance(skillId: string, form = 0) {
  const cycle = chancesBySkill[skillId];
  return cycle ? cycle[form % cycle.length] : 0;
}
