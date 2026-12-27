// @vitest-environment node
import { expect, it } from "vitest";
import { studyExtensions } from "@/curriculum/im3/independent-extensions-studies";
import { lesson81Examples } from "@/curriculum/im3/lesson-8-1-revised";
import { dataAndTrigChecks } from "@/lib/activities/data-trig-checks";
import {
  gradeLesson11Practice,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";

const cases: [number, number, string, string[]][] = [
  [
    8,
    2,
    "every sixth",
    [
      "The 20 selected puzzle club members",
      "All 600 students at the school",
      "Systematic",
      "Undercoverage",
      "Students outside the club cannot be selected.",
    ],
  ],
  [
    9,
    2,
    "every eighth",
    [
      "The 30 selected fair visitors",
      "All 240 visitors to this fair",
      "Systematic",
      "No clear source of bias",
      "The full list has no relevant pattern and everyone selected answers.",
    ],
  ],
  [10, 3, "brilliant", ["Leading", "Calling the puzzle wall brilliant favors keeping it."]],
  [11, 3, "wasteful", ["Leading", "The word wasteful encourages a vote against paper maps."]],
  [
    12,
    4,
    "45",
    [
      "Estimate which opening time members prefer",
      "Survey",
      "The 45 members who answer",
      "All 360 members of the game club",
      "Members report their preferences.",
    ],
  ],
  [
    13,
    4,
    "28",
    [
      "Estimate the mean number of games played per visitor",
      "Survey",
      "The 28 visitors who answer",
      "All 140 visitors to the arcade that day",
      "Visitors report how many games they played.",
    ],
  ],
  [
    14,
    6,
    "66%",
    [
      "Observational study",
      "71.3%",
      "85.50%",
      "Runs without the brake engaged",
      "The mean success rate was higher with the brake off in these runs.",
      "Other differences between runs could explain the gap.",
    ],
  ],
];

it.each(cases)("scores only the intended steps for 8.1-%i", (number, after, detail, responses) => {
  const extension = studyExtensions["8.1-" + number];
  expect(extension.after).toBe(after);
  const { practice } = extension;
  const source = lesson81Examples[after - 1].independent;
  const shape = ({ id, reviewText, answerFormat }: (typeof practice.fields)[number]) => ({
    id,
    reviewText,
    answerFormat,
  });
  expect(practice.fields.map(shape)).toEqual(source.fields.map(shape));
  const props = publicLesson11Practice(practice);
  expect(props.prompt).toContain(detail);
  expect(props.prompt).toMatch(/fictional/i);
  if (number === 9) expect(props.prompt).toContain("arrival order");
  expect(JSON.stringify(props)).not.toMatch(/"(answer|answerFormat|hint)":|worksheet|#\d/i);
  const scored = practice.fields.filter((field) => !field.reviewText);
  expect(scored).toHaveLength(responses.length);
  const answers = Object.fromEntries(scored.map(({ id }, i) => [id, responses[i]]));
  const grade = (change: Record<string, string>) =>
    gradeLesson11Practice(practice, { ...answers, ...change }, true);
  const correct = grade({});
  expect(correct.map((p) => p.partId)).toEqual(Object.keys(dataAndTrigChecks["8.1-" + after]));
  expect(correct.every((p) => p.isCorrect)).toBe(true);
  for (const { id, options } of scored) {
    if (options) {
      expect(new Set(options).size).toBe(options.length);
      expect(options.length).toBeGreaterThanOrEqual(3);
      expect(options).toContain(answers[id]);
      expect(props.fields?.find((field) => field.id === id)?.options).toEqual(options);
    }
    for (const wrong of options?.filter((option) => option !== answers[id]) ?? ["0.713%", "86%"]) {
      expect(
        grade({ [id]: wrong })
          .filter((p) => !p.isCorrect)
          .map((p) => p.partId),
      ).toEqual([id]);
    }
  }
  if (after === 3) {
    const written = props.fields?.filter((field) => field.reviewText);
    expect(written?.map((field) => field.id)).toEqual([
      "independent-10-rewrite",
      "independent-10-options",
    ]);
    expect(
      grade({
        "independent-10-rewrite": "Should the club keep it?",
        "independent-10-options": "Keep it, remove it, unsure",
      }),
    ).toEqual(correct);
    expect(correct).toHaveLength(2);
  }
});

it("uses unweighted mean percentages and rounds once", () => {
  const { practice } = studyExtensions["8.1-14"];
  const [engaged, off] = ["Engaged", "Off"].map((label) => {
    const rows = practice.prompt.split("\n").filter((row) => row.includes("| " + label + " |"));
    const rates = rows.map((row) => Number(row.match(/(\d+)%/)?.[1]));
    return (rates.reduce((a, b) => a + b, 0) / rates.length).toFixed(1);
  });
  expect([engaged, off]).toEqual(["71.3", "85.5"]);
  const parts = gradeLesson11Practice(
    practice,
    { "independent-18-engaged-mean": engaged, "independent-18-not-engaged-mean": off },
    true,
  );
  expect(parts.filter((p) => p.isCorrect).map((p) => p.partId)).toEqual([
    "independent-18-engaged-mean",
    "independent-18-not-engaged-mean",
  ]);
});
