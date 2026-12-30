import { expect, it } from "vitest";
import { buildPublishedCurriculumSeedPlan } from "@/lib/curriculum/published-manifest";
import { calculateScore, quizReview } from "@/lib/assessments/scoring";
import { isCorrectAnswer, parseQuizNumber } from "@/lib/assessments/numeric-answer";
import { activityPropsSchemas } from "@/lib/schemas/activity-props";
import type { Activity } from "@/lib/schemas/validators";

// Identify the requested units independently from the live question-text matcher.
const rates = [
  "6-5-practice-q1",
  "6-5-check-q1",
  "6-11-mastery-q5",
  "7-2-check-q1",
  "7-4-check-q1",
  "7-6-practice-q1",
  "7-6-check-q1",
  "7-11-mastery-q2",
  "7-11-mastery-q4",
  "8-7-practice-q1",
  "8-7-check-q1",
  "8-11-mastery-q7",
];
const countsAndRatios = [
  "6-1-practice-q1",
  "6-1-check-q1",
  "6-7-practice-q1",
  "6-7-check-q1",
  "6-11-mastery-q1",
  "7-5-practice-q1",
  "7-11-mastery-q5",
  "8-6-practice-q1",
  "8-6-check-q1",
  "8-11-mastery-q6",
];

it("checks response units against every published numeric quiz and assessment key", () => {
  const totals = { rates: 0, countsAndRatios: 0, dollars: 0 };
  for (const activity of buildPublishedCurriculumSeedPlan().lessons.flatMap(
    (lesson) => lesson.activities,
  )) {
    if (
      activity.componentKey !== "comprehension-quiz" &&
      activity.componentKey !== "tiered-assessment"
    )
      continue;
    const { questions } = activityPropsSchemas[activity.componentKey].parse(activity.props);
    for (const question of questions ?? []) {
      const { id, correctAnswer: value, text } = question;
      if (typeof value !== "number") continue;
      const key = activity.key.replace("unit-", "").replace("-lesson-", "-") + "-" + id;
      const rate = rates.includes(key);
      const count = countsAndRatios.includes(key);
      totals[rate ? "rates" : count ? "countsAndRatios" : "dollars"]++;
      const grouped = value.toLocaleString("en-US", { minimumFractionDigits: 2 });
      const wide = grouped.replace(/[0-9,.]/g, (c) =>
        String.fromCharCode(c.charCodeAt(0) + 0xfee0),
      );
      const valid = [String(value), grouped, wide];
      const invalid = [
        String(value + 1),
        (value + 0.01).toFixed(2),
        "€" + value,
        value + " dollars",
        value + "%%",
        "$" + value + "%",
      ];
      (rate ? valid : invalid).push(value + "%", value + " %", wide + "％");
      (rate || count ? invalid : valid).push("$" + value, "$ " + grouped, "＄" + wide);
      if (rate) invalid.push(String(value / 100), value / 100 + "%");
      const one: Activity = {
        id: activity.key,
        displayName: activity.displayName,
        componentKey: activity.componentKey,
        description: null,
        standardId: null,
        createdAt: new Date(0),
        updatedAt: new Date(0),
        props: { questions: [question] },
        gradingConfig: { autoGrade: true, passingScore: 80, partialCredit: false },
      };
      for (const answer of [...valid, ...invalid]) {
        const expected = valid.includes(answer);
        const answers = { [id]: answer };
        const result = calculateScore(one, answers);
        const review = quizReview(one.props, 80, { answers, attempts: 1, ...result });
        const correct = isCorrectAnswer(value, answer, text);
        expect
          .soft([result.score, review?.correct[id], correct], key + " " + answer)
          .toEqual([Number(expected), expected, expected]);
        if (expected) expect(parseQuizNumber(answer, text)).toBe(value);
      }
    }
  }
  expect(totals).toEqual({ rates: 12, countsAndRatios: 10, dollars: 133 });
});
