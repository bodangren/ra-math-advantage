import repeated from "../../../curriculum/repeated-questions.json";
import { b01 } from "./b01";
import { b02 } from "./b02";
import { b03 } from "./b03";
import { b04 } from "./b04";
import { b05 } from "./b05";
import { b06 } from "./b06";
import { b07 } from "./b07";
import { b08 } from "./b08";
import { b09 } from "./b09";
import { b10 } from "./b10";
import { b11 } from "./b11";
import { b12 } from "./b12";
import { b13 } from "./b13";
import { b14 } from "./b14";
import { b15 } from "./b15";
import { b16 } from "./b16";
import { b17 } from "./b17";
import { b18 } from "./b18";
import { b19 } from "./b19";
import { b20 } from "./b20";
import { b21 } from "./b21";
import { b22 } from "./b22";
import { b23 } from "./b23";
import { b24 } from "./b24";
import { b25 } from "./b25";
import { b26 } from "./b26";
import { b27 } from "./b27";
import { b28 } from "./b28";
import { b29 } from "./b29";
import { b30 } from "./b30";
import { b31 } from "./b31";
import { b32 } from "./b32";
import { b33 } from "./b33";
import { b34 } from "./b34";
import { b35 } from "./b35";
import { b36 } from "./b36";
import { b37 } from "./b37";
import { b38 } from "./b38";
import { b39 } from "./b39";
import { b40 } from "./b40";
import { b41 } from "./b41";
import { b42 } from "./b42";
import { b43 } from "./b43";
import { b44 } from "./b44";
import { b45 } from "./b45";
import { b46 } from "./b46";
import { b47 } from "./b47";
import { b48 } from "./b48";
import { b49 } from "./b49";
import { b50 } from "./b50";
import { b51 } from "./b51";
import { b52 } from "./b52";
import { b53 } from "./b53";
import { b54 } from "./b54";
import { b55 } from "./b55";
import { b56 } from "./b56";
import { b57 } from "./b57";
import { b58 } from "./b58";
import { b59 } from "./b59";
import { checkFields, unreadable } from "../check-fields";
import type { Chart, Field } from "../im3-questions";
import { FORMS, type SkillQuestions } from "./types";

const sets: SkillQuestions[] = [
  ...b01,
  ...b02,
  ...b03,
  ...b04,
  ...b05,
  ...b06,
  ...b07,
  ...b08,
  ...b09,
  ...b10,
  ...b11,
  ...b12,
  ...b13,
  ...b14,
  ...b15,
  ...b16,
  ...b17,
  ...b18,
  ...b19,
  ...b20,
  ...b21,
  ...b22,
  ...b23,
  ...b24,
  ...b25,
  ...b26,
  ...b27,
  ...b28,
  ...b29,
  ...b30,
  ...b31,
  ...b32,
  ...b33,
  ...b34,
  ...b35,
  ...b36,
  ...b37,
  ...b38,
  ...b39,
  ...b40,
  ...b41,
  ...b42,
  ...b43,
  ...b44,
  ...b45,
  ...b46,
  ...b47,
  ...b48,
  ...b49,
  ...b50,
  ...b51,
  ...b52,
  ...b53,
  ...b54,
  ...b55,
  ...b56,
  ...b57,
  ...b58,
  ...b59,
];
const bank = new Map(sets.map((set) => [set.id, set.make]));

export const skillsWithQuestions = () => [...bank.keys()];
export const hasQuestions = (skillId: string) => bank.has(skillId);
/** The number of different questions of a skill. */
export const formsOf = (skillId: string) => (hasQuestions(skillId) ? FORMS : 0);

const inLessons: Record<string, number[]> = repeated;
/** A lesson or an AP check has the same problem. Daily Practice does not select this form. */
export const isInLessons = (skillId: string, form: number) => !!inLessons[skillId]?.includes(form);

type Question = {
  prompt: string;
  fields: Field[];
  /** The student sees it only after the answer is saved. */
  hint: string;
  chart?: Chart;
};

export function question(skillId: string, form: number): Question | null {
  if (!Number.isInteger(form) || form < 0 || form >= formsOf(skillId)) return null;
  const { prompt, fields, hint, chart } = bank.get(skillId)!(form);
  return { prompt, fields, hint, chart };
}

/** The part of a question that the browser can have before the answer is saved. */
export function publicQuestion(skillId: string, form: number) {
  const item = question(skillId, form);
  if (!item) return null;
  const { prompt, fields, chart } = item;
  return {
    prompt,
    fields: fields.map(([label, , options]) => ({ label, options })),
    // A chart that draws the student's own points must not contain the answers.
    chart:
      chart?.inputStart === undefined
        ? chart
        : { ...chart, points: chart.points.map(([x]): [number, number] => [x, 0]) },
  };
}
export type PublicQuestion = NonNullable<ReturnType<typeof publicQuestion>>;

/** Empty answers mean "I do not know this yet". */
export function checkQuestion(skillId: string, form: number, answers: string[]) {
  const item = question(skillId, form);
  if (!item) return null;
  if (!answers.length) return { correct: item.fields.map(() => false), hints: [item.hint] };
  const correct = checkFields(item.fields, answers);
  if (!correct) return null;
  const invalid = unreadable(item.fields, answers);
  if (invalid.length) return { invalid };
  return { correct, hints: correct.every(Boolean) ? [] : [item.hint] };
}
