import { expect, it } from "vitest";
import { numericAnswer } from "@math-platform/practice-core";
import { practiceAnswerCorrect } from "@/lib/courses/im1/lesson-practice";
import im1 from "@/curriculum/im1/lesson-practice.json";
import { gradeQuestion } from "@/lib/courses/im2/practice/question";
import { lesson45Examples } from "@/curriculum/im3/lesson-4-5-revised";
import { lesson72Examples } from "@/curriculum/im3/lesson-7-2-revised";
import { lesson42Examples } from "@/curriculum/im3/lesson-4-2-revised";
import { lesson61Examples } from "@/curriculum/im3/lesson-6-1-revised";
import { lesson63Examples } from "@/curriculum/im3/lesson-6-3-revised";
import { gradeLesson11Practice, type Lesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeTopic11IntervalGraph } from "@/lib/precalc/practice/topic11-interval-graph";

it("keeps IM1 typed decimals and fractions exact", () => {
  const task = im1["module-1-lesson-1"].checkpoint;
  for (const answer of ["47", "＋４７．０", "９４／２", "－９４／−２"])
    expect(practiceAnswerCorrect(task, answer, numericAnswer(answer)!)).toBe(true);
  for (const answer of ["４７．００００００００００００００００１", "−４７", "９５／２"])
    expect(practiceAnswerCorrect(task, answer, numericAnswer(answer)!)).toBe(false);
  expect(numericAnswer("４，７")).toBeUndefined();
});

it("preserves the IM2 fraction requirement and the sign", () => {
  const task = {
    kind: "numeric" as const,
    prompt: "Enter a signed fraction.",
    answer: -0.75,
    explanation: "Divide −3 by 4.",
  };
  for (const answer of ["-3/4", "−３／４", "６／－８"])
    expect(gradeQuestion(task, answer).score).toBe(1);
  for (const answer of ["－０．７５", "＋３／４", "－３／０", "－３，４", "３／４／５"])
    expect(gradeQuestion(task, answer).score).toBe(0);
});

it("checks the AP Precalculus endpoints and does not join separated digits", () => {
  const answers = {
    increasingIntervals: "(０，２)",
    decreasingIntervals: "(４，＋８．０)",
    constantIntervals: "[２，４]",
  };
  const result = gradeTopic11IntervalGraph(2, answers);
  expect(result.score).toBe(3);
  expect(result.parts[0].rawAnswer).toBe(answers.increasingIntervals);
  for (const value of ["(０，３)", "(０，０ ２)", "(０，２，３)"])
    expect(gradeTopic11IntervalGraph(2, { ...answers, increasingIntervals: value }).score).toBe(2);
});

function check(practice: Lesson11Practice, id: string, answer: string, correct: boolean) {
  const part = gradeLesson11Practice(practice, { [id]: answer }, true).find(
    (row) => row.partId === id,
  );
  expect(part, answer).toMatchObject({ rawAnswer: answer, isCorrect: correct });
}

it("checks the correct endpoint and direction in IM3 Lesson 4.2", () => {
  const task = lesson42Examples[2].independent;
  for (const value of ["4 ≤ x", "４⩽ｘ", "ｘ≧４", "［４，∞）"])
    check(task, "inverse-domain", value, true);
  for (const value of ["４⩾ｘ", "４＜ｘ", "４ ０⩽ｘ", "４＜ ＝ｘ"])
    check(task, "inverse-domain", value, false);
});

it("reads lg as base ten in IM3 graph rules without changing other bases", () => {
  const task = lesson61Examples[5].independent;
  for (const value of ["-3log_10(x-2)+1", "－３lg（ｘ－２）＋１", "−３ｌｇ（ｘ－２）＋１"])
    check(task, "rule", value, true);
  for (const value of [
    "－３lg_10（ｘ－２）＋１",
    "－３log_２（ｘ－２）＋１",
    "－３lg（ｘ＋２）＋１",
    "－３lg（ｘ－０ ２）＋１",
  ])
    check(task, "rule", value, false);
  check(lesson61Examples[4].guided, "guided-24-rule", "－lg（ｘ）", false);
});

it("keeps the common log quotient in order for IM3 Lesson 6.3", () => {
  const task = lesson63Examples[4].independent;
  for (const value of ["log(.4)/log(5)", "lg（０．４）／lg（５）"])
    check(task, "independent-26-common-logs", value, true);
  for (const value of [
    "lg（５）／lg（０．４）",
    "lg（０． ４）／lg（５）",
    "lg_２（０．４）／lg（５）",
  ])
    check(task, "independent-26-common-logs", value, false);
});

it("preserves strict versus inclusive comparisons in IM3 Lesson 6.3", () => {
  const task = lesson63Examples[3].guided;
  check(task, "guided-15-log-inequality", "（３ｘ－１）lg（７）⩾lg（２１）", true);
  check(task, "guided-15-log-inequality", "（３ｘ－１）lg（７）⩽lg（２１）", false);
  check(task, "guided-15-solution", "ｘ≧０．８５４９", true);
  check(task, "guided-15-solution", "ｘ＞０．８５４９", false);
});

it("keeps a choice ID separate from a typed mathematical expression", () => {
  const choice: Lesson11Practice = {
    prompt: "Select the equation.",
    fields: [{ id: "answer", label: "Equation", answer: "x=2", options: ["x=2", "x=3"] }],
  };
  check(choice, "answer", "ｘ＝２", false);
});

it("uses the same algebraic path for full-width input in IM3 Lessons 4.5 and 7.2", () => {
  const root = lesson45Examples[5].independent;
  const ratio = lesson72Examples[3].guided;
  check(root, "multiplier", "sqrt(１０x^３)", true);
  check(root, "multiplier", "sqrt(１０x)", true);
  check(ratio, "guided-16-reduced-numerator", "－５x－６", true);
  const parts = gradeLesson11Practice(ratio, {
    "guided-16-reduced-numerator": "－５x－６",
    "guided-16-reduced-denominator": "－x－９",
  });
  expect(parts.find((p) => p.partId === "guided-16-reduced-denominator")?.isCorrect).toBe(false);
});
