import { set01 } from "./set01";
import { set02 } from "./set02";
import { set03 } from "./set03";
import { set04 } from "./set04";
import { set05 } from "./set05";
import { set06 } from "./set06";
import { set07 } from "./set07";
import { set08 } from "./set08";
import { set09 } from "./set09";
import { set10 } from "./set10";
import { set11 } from "./set11";
import { set12 } from "./set12";
import { set13 } from "./set13";
import { set14 } from "./set14";
import { set15 } from "./set15";
import { transferSkills, transferTask } from "../../precalc/practice/transfer-questions";
import type { TransferQuestion } from "../../precalc/practice/transfer-question";
import { currentSkillId } from "../../mastery/graph";
import { checkFields } from "../check-fields";
import type { Chart, Field } from "../im3-questions";
import { FORMS, type SkillQuestions } from "./types";

const sets: SkillQuestions[] = [
  ...set01,
  ...set02,
  ...set03,
  ...set04,
  ...set05,
  ...set06,
  ...set07,
  ...set08,
  ...set09,
  ...set10,
  ...set11,
  ...set12,
  ...set13,
  ...set14,
  ...set15,
];
const bank = new Map(sets.map((set) => [set.id, set.make]));
const transferRows = new Map(transferSkills.map((s) => [currentSkillId(s.nodeId), s.row]));

export const skillsWithQuestions = () => [...new Set([...bank.keys(), ...transferRows.keys()])];

type Question = {
  prompt: string;
  fields: Field[];
  /** The student sees it only after the answer is saved. */
  hints: string[];
  chart?: Chart;
  graph?: Pick<TransferQuestion, "points" | "semiLog" | "wave" | "curve">;
};

export const hasQuestions = (skillId: string) => bank.has(skillId) || transferRows.has(skillId);

export function question(skillId: string, form: number): Question | null {
  if (!Number.isInteger(form) || form < 0 || form >= FORMS) return null;
  const make = bank.get(skillId);
  if (make) {
    const { prompt, fields, hint, chart } = make(form);
    return { prompt, fields, hints: fields.map(() => hint), chart };
  }
  const row = transferRows.get(skillId);
  if (row === undefined) return null;
  const { prompt, parts, points, semiLog, wave, curve } = transferTask(row, form + 1);
  return {
    prompt,
    fields: parts.map(({ label, answer, choices }) => [label, answer, choices]),
    hints: parts.map((part) => part.feedback),
    graph: { points, semiLog, wave, curve },
  };
}

/** The part of a question that the browser can have before the answer is saved. */
export function publicQuestion(skillId: string, form: number) {
  const item = question(skillId, form);
  if (!item) return null;
  const { prompt, fields, chart, graph } = item;
  return {
    prompt,
    graph,
    fields: fields.map(([label, , options]) => ({ label, options })),
    // A chart that draws the student's own points must not contain the answers.
    chart:
      chart?.inputStart === undefined
        ? chart
        : { ...chart, points: chart.points.map(([x]): [number, number] => [x, 0]) },
  };
}
export type PublicQuestion = NonNullable<ReturnType<typeof publicQuestion>>;

export function checkQuestion(skillId: string, form: number, answers: string[]) {
  const item = question(skillId, form);
  const correct = item && checkFields(item.fields, answers);
  if (!item || !correct) return null;
  return { correct, hints: [...new Set(item.hints.filter((_, i) => !correct[i]))] };
}
