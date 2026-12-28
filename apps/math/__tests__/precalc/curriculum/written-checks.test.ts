import { readFileSync, readdirSync } from "node:fs";
import { expect, it } from "vitest";
import { writtenChecks } from "@/lib/precalc/written-checks";
import { lessonChecks } from "@/lib/precalc/lesson-checks";

const stages = ["entry", "step", "retry", "returnTask"] as const;
const topics = readdirSync("curriculum/precalc/topics")
  .map((file) => file.match(/^unit-\d-topic-(\d+\.\d+)\.md$/)?.[1])
  .filter((topic): topic is string => !!topic && topic !== "1.8");

it("keeps the three specific rational review choices separate", () => {
  expect(topics).toHaveLength(57);
  expect(Object.keys(writtenChecks).sort()).toEqual(topics.sort());
});

it.each(topics)("offers a matching check and a different return for %s", (topic) => {
  const guide = readFileSync(
    "curriculum/precalc/topics/unit-" + topic[0] + "-topic-" + topic + ".md",
    "utf8",
  );
  const check = writtenChecks[topic];
  expect(check.version).toBe(
    Number(guide.match(/Use these answers only for \[Version (\d+)\]/)?.[1]),
  );
  expect(guide.split("**Return.**").at(-1)).toContain(check.target);
  expect(check.target).toMatch(
    /^(?:(?:Independent|Guided) Practice Problem \d+(?:\([a-z]\))?|exit ticket)$/,
  );
  expect(check.title.trim().length).toBeGreaterThan(6);
  expect(check.earlierLesson.trim().length).toBeGreaterThan(8);
  expect(check.earlierLesson).not.toBe("AP Precalculus, Topic " + topic);
  for (const stage of stages) {
    const { prompt, choices, answer, explanation } = check[stage];
    expect(prompt.trim().length).toBeGreaterThan(15);
    expect([3, 4]).toContain(choices.length);
    expect(choices).toContain(answer);
    expect(new Set(choices.map((v) => v.trim())).size).toBe(choices.length);
    expect(choices.every((v) => v.trim())).toBe(true);
    expect(explanation.trim().length).toBeGreaterThan(18);
    expect([prompt, ...choices, explanation].join(" ")).not.toMatch(/\\|\$|<script|mastery/i);
  }
});

it("does not repeat a prompt from another step or an existing optional check", () => {
  const checks = [...Object.values(writtenChecks), ...Object.values(lessonChecks).flat()];
  const prompts = checks.flatMap((check) => stages.map((stage) => check[stage].prompt.trim()));
  expect(new Set(prompts).size).toBe(prompts.length);
  expect(new Set(checks.map((check) => check.title.trim())).size).toBe(checks.length);
});

it.each([
  ["1.4", "Integrated Math 2, Lesson 12.2"],
  ["2.11", "Integrated Math 1, Lesson 8.1"],
  ["3.7", "Integrated Math 3, Lesson 9.1"],
  ["3.12", "Integrated Math 3, Lesson 7.1"],
  ["1.9", "AP Precalculus, Topic 1.8"],
  ["1.10", "AP Precalculus, Topic 1.5"],
  ["2.4", "Integrated Math 2, Lesson 10.1"],
  ["2.5", "Integrated Math 2, Lesson 10.2"],
  ["2.7", "Integrated Math 2, Lesson 11.4"],
  ["2.12", "Write a power as a repeated product."],
  ["2.13", "AP Precalculus, Topic 2.3"],
  ["4.2", "Compare the coordinates of two ordered pairs."],
  ["4.3", "Integrated Math 1, Lesson 4.2"],
  ["4.5", "Integrated Math 1, Lesson 4.2"],
  ["4.7", "Integrated Math 3, Lesson 4.2"],
  ["4.8", "Integrated Math 2, Lesson 4.2"],
])("points to the operation used by the earlier questions in %s", (topic, lesson) => {
  expect(writtenChecks[topic].earlierLesson).toBe(lesson);
});

it.each(topics)(
  "gives a distinct check for each incorrect written review choice in %s",
  (topic) => {
    const { entry, returnTask } = writtenChecks[topic];
    for (const task of [entry, returnTask]) {
      const prompts = Object.entries(task.choiceChecks ?? {});
      const wrong = task.choices.filter((choice) => choice !== task.answer);
      expect(prompts.map(([choice]) => choice).sort()).toEqual(wrong.sort());
      expect(new Set(prompts.map(([, prompt]) => prompt)).size).toBe(wrong.length);
      for (const [, prompt] of prompts) {
        expect(prompt.trim().length).toBeGreaterThan(12);
        expect(prompt).not.toBe(task.explanation);
      }
    }
  },
);
