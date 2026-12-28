import type { GlossaryTerm } from "@math-platform/math-content/glossary";

export type { GlossaryTerm } from "@math-platform/math-content/glossary";

import {
  getGlossaryTermBySlug as _getBySlug,
  getGlossaryTermsByModule as _getByModule,
  getAllGlossaryModules as _getAllModules,
  getAllGlossaryTopics as _getAllTopics,
  IM3_GLOSSARY,
} from "@math-platform/math-content/glossary";

// Mixed study decks can show both meanings of "Degree" in the same round.
export const GLOSSARY = IM3_GLOSSARY.map((card) => {
  if (card.slug === "degree") return { ...card, term: "Degree of a polynomial" };
  if (card.slug === "degree-angle") return { ...card, term: "Degree (angle measure)" };
  return card;
});

/** Looks up a glossary term by its URL slug. */
export function getGlossaryTermBySlug(slug: string): GlossaryTerm | undefined {
  return _getBySlug(GLOSSARY, slug);
}

/** Returns all glossary terms belonging to the specified module. */
export function getGlossaryTermsByModule(moduleNumber: number): GlossaryTerm[] {
  return _getByModule(GLOSSARY, moduleNumber);
}

/** Returns a sorted list of all distinct module numbers in the glossary. */
export function getAllGlossaryModules(): number[] {
  return _getAllModules(IM3_GLOSSARY);
}

/** Returns a sorted list of all distinct topic names in the glossary. */
export function getAllGlossaryTopics(): string[] {
  return _getAllTopics(IM3_GLOSSARY);
}
