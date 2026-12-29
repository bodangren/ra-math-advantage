import type { q } from "../im3-questions";

/**
 * The number of different questions that each generator supplies. The proof of an objective needs 12.
 * The others are for recovery after mistakes and for reviews, because a used question never returns.
 */
export const FORMS = 60;

/** Fresh questions for one graph skill. The server selects the form, which is the seed. */
export type SkillQuestions = {
  id: string;
  make: (form: number) => ReturnType<typeof q>;
};

/** A list that is built at its first use, because the server loads all question files for each request. */
export const later = <T>(make: () => T) => {
  let value: T | undefined;
  return () => (value ??= make());
};
