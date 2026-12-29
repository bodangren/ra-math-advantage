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

const chance: Record<string, number> = chances;
/** The chance of a correct guess: a number has almost none, a choice has 1 of n for each field. */
export const guessChance = (skillId: string) => chance[skillId] ?? 0;
