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

/** Takes the first forms with different text from a generator that shows the same text in two forms. */
export const unrepeated = (make: SkillQuestions["make"]): SkillQuestions["make"] => {
  const seeds = later(() => {
    const seen = new Map<string, number>();
    for (let seed = 0; seen.size < FORMS; seed++) {
      const { prompt, chart, fields } = make(seed);
      const text = JSON.stringify([prompt, chart, fields.map(([label]) => label)]);
      if (!seen.has(text)) seen.set(text, seed);
    }
    return [...seen.values()];
  });
  return (form) => make(seeds()[form]);
};
