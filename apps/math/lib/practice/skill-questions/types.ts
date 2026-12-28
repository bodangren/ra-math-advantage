import type { q } from "../im3-questions";

/** The number of different questions that each set supplies. A proof of an objective needs 12 results. */
export const FORMS = 12;

/** Fresh questions for one graph skill. The server selects the form. */
export type SkillQuestions = {
  id: string;
  make: (form: number) => ReturnType<typeof q>;
};
