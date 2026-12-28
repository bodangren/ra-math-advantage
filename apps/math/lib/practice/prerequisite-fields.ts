import fields from "../../curriculum/prerequisite-fields.json";
import lessons from "../../curriculum/prerequisite-lessons.json";
import { links } from "../../curriculum/prerequisite-practice.json";
import type { Field } from "./im3-questions";

export const recentPrerequisiteLimit = 24;
export const stages = ["check", "practice", "retry"] as const;
export type Stage = (typeof stages)[number];
export function pairFor(courseKey: string, pair: string) {
  const row = links.find((link) => link.from + ">" + link.to === pair);
  return row && lessons.some((l) => l.course === courseKey && l.target && l.code === row.target)
    ? row
    : undefined;
}
export function stageFields(pair: string, stage: Stage): Field[] {
  if (!Object.hasOwn(fields, pair) || !stages.includes(stage)) return [];
  return fields[pair as keyof typeof fields][stage] as Field[];
}
export function publicFields(pair: string, stage: Stage) {
  return stageFields(pair, stage).map(([label, , options]) => ({
    label,
    options: options?.slice().sort(),
  }));
}
