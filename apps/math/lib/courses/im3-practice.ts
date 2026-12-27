import { notFound } from "next/navigation";
import { im3SkillSets } from "@/lib/practice/im3-skills";

export type PracticeQuery = { skill?: string | string[]; form?: string | string[] };

// Accept only a known question. Never take a return URL from the query.
export function im3PracticeOrigin({ skill, form }: PracticeQuery) {
  if (skill === undefined && form === undefined) return;
  const set = im3SkillSets.find((entry) => entry.id === skill);
  if (!set || typeof form !== "string" || !/^[012]$/.test(form)) notFound();
  return {
    id: set.id,
    form: Number(form),
    target: set.prerequisiteTarget,
    query: `?skill=${encodeURIComponent(set.id)}&form=${form}`,
  };
}
