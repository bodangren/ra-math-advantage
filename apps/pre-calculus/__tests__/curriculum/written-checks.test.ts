import { readFileSync, readdirSync } from "node:fs";
import { expect, it } from "vitest";
import { writtenChecks } from "@/lib/written-checks";
import { lessonChecks } from "@/lib/lesson-checks";

const stages = ["entry", "step", "retry", "returnTask"] as const;
const topics = readdirSync("curriculum/topics")
  .map((file) => file.match(/^unit-\d-topic-(\d+\.\d+)\.md$/)?.[1])
  .filter((topic): topic is string => !!topic && topic !== "1.8");

it("keeps the three specific rational review choices separate", () => {
  expect(topics).toHaveLength(57);
  expect(Object.keys(writtenChecks).sort()).toEqual(topics.sort());
});

it.each(topics)("offers a matching check and a different return for %s", (topic) => {
  const guide = readFileSync(
    "curriculum/topics/unit-" + topic[0] + "-topic-" + topic + ".md",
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
