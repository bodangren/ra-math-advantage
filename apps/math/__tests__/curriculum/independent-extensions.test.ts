// @vitest-environment node
import { expect, it } from "vitest";
import { independentExtensions } from "@/curriculum/im3/independent-extensions";
import extra from "@/curriculum/im3/independent-extra-practice.json";
import { lesson14Examples } from "@/curriculum/im3/lesson-1-4-revised";
import { lesson15Examples } from "@/curriculum/im3/lesson-1-5-revised";
import { lesson16Examples } from "@/curriculum/im3/lesson-1-6-revised";
import {
  gradeLesson11Practice,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";

const lessons = { "1.4": lesson14Examples, "1.5": lesson15Examples, "1.6": lesson16Examples };

function classify(a: number, b: number, c: number) {
  const d = b * b - 4 * a * c;
  if (d < 0) return [d, 0, "two-nonreal-conjugate"];
  if (d === 0) return [0, 1, "repeated-real"];
  return [d, 2, Number.isInteger(Math.sqrt(d)) ? "two-rational-real" : "two-irrational-real"];
}

// Student entries in display order, independent of the stored answer keys.
const cases: [string, number, string, (number | string)[]][] = [
  ["1.4-8", 7, "x^2=-289", ["x²+289=0", "(x−17i)(x+17i)=0", "−17i", "17i", -289, -289]],
  ["1.4-9", 7, "x^2=-529", ["x²+529=0", "(x+23i)(x−23i)=0", "−23i", "23i", -529, -529]],
  ["1.5-12", 4, "x^2+23x+c", ["23/2", "529/4", "(x+23/2)²"]],
  ["1.5-13", 4, "x^2-31x+c", ["-31/2", "961/4", "(x−15.5)²"]],
  ["1.5-14", 7, "4x^2-36x+65=0", ["x²−9x+65/4=0", "81/4", "(x−9/2)²=4", "5/2", "13/2", 0, 0]],
  ["1.5-15", 8, "2x^2-28x+134=0", ["x²−14x+67=0", 49, "(x−7)²=−18", 7, 2, 3, -3]],
  ["1.5-16", 8, "3x^2+48x+336=0", ["x²+16x+112=0", 64, "(x+8)²=−48", -8, 3, 4, -4]],
  ["1.5-17", 10, "y=3x^2+42x+135", [49, "y=3(x+7)²−12", "x=−7", "(−7,−12)", "minimum", -12]],
  ["1.5-18", 10, "y=-5x^2+60x-157", [36, "y=−5(x−6)²+23", "x=6", "(6,23)", "maximum", 23]],
  ["1.6-6", 2, "3x^2-14x+7=0", [112, 14, 4, 7, 6, "7/3", "-2/3", "2/3"]],
  ["1.6-7", 2, "5x^2+18x-3=0", [384, -18, 8, 6, 10, "-9/5", "-4/5", "4/5"]],
  ["1.6-8", 3, "4x^2+14x+29=0", [-268, -14, 2, 67, 8, "-7/4", "1/4", "-1/4"]],
  ["1.6-9", 3, "3x^2-22x+59=0", [-224, 22, 4, 14, 6, "11/3", "2/3", "-2/3"]],
  [
    "1.6-10",
    4,
    "7x² − 12x + 8",
    [
      ...classify(7, -12, 8),
      ...classify(6, -13, 6),
      ...classify(4, -28, 49),
      ...classify(3, 16, -7),
    ],
  ],
  [
    "1.6-11",
    4,
    "5x² + 24x + 4",
    [
      ...classify(5, 24, 4),
      ...classify(9, 42, 49),
      ...classify(4, 18, 27),
      ...classify(4, -17, -15),
    ],
  ],
];

it.each(cases)(
  "grades every field of %s and isolates each missed step",
  (key, after, equation, entries) => {
    const lesson = lessons[key.split("-")[0] as keyof typeof lessons];
    const parent = lesson.find((example) => example.number === after)!.independent;
    const extension = independentExtensions[key];
    expect(extension.after).toBe(after);
    expect(lesson.some(({ number }) => number === Number(key.split("-")[1]))).toBe(false);
    const { practice } = extension;
    const ids = practice.fields.map(({ id }) => id);
    expect([...ids].sort()).toEqual(parent.fields.map(({ id }) => id).sort());
    expect(ids).toHaveLength(entries.length);
    expect(practice.prompt).not.toBe(parent.prompt);
    const props = publicLesson11Practice(practice);
    expect(JSON.stringify(props)).toContain(equation);
    expect(props.fields?.some((field) => "answer" in field)).toBe(false);
    const answers = Object.fromEntries(ids.map((id, index) => [id, String(entries[index])]));
    const grade = (values: Record<string, string>) =>
      gradeLesson11Practice(practice, values, true)
        .filter((part) => !part.isCorrect)
        .map((part) => part.partId);
    expect(grade(answers)).toEqual([]);
    for (const id of ids) expect(grade({ ...answers, [id]: "999" })).toEqual([id]);
    const [prompt, solution] = extra[key as keyof typeof extra];
    expect(prompt).not.toBe(extra[(key.split("-")[0] + "-" + after) as keyof typeof extra][0]);
    expect(solution).toMatch(/=/);
  },
);
