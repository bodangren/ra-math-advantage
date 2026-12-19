import { readFileSync, readdirSync } from "node:fs";
import { render } from "@testing-library/react";
import { LessonMarkdownRenderer } from "@math-platform/lesson-renderer";
import { expect, it } from "vitest";

const read = (path: string) => readFileSync("curriculum/" + path, "utf8");
const modules = readdirSync("curriculum/modules");
const revised = [
  "1.12",
  "1.13",
  "2.5",
  "2.9",
  "3.1",
  "3.4",
  "4.4",
  "4.8",
  "4.9",
  "4.10",
  "4.11",
  "4.12",
  "4.13",
  "4.14",
];
const keyFor = (topic: string) => read("topics/unit-" + topic[0] + "-topic-" + topic + ".md");
const numbers = (text: string) =>
  [...text.matchAll(/^(?:\*\*Problem (\d+)|(\d+)\. )/gm)].map((m) => m[1] ?? m[2]);

it.each(revised)(
  "gives teachers an answer and a return task for the current edition of %s",
  (topic) => {
    const directory = modules.find((name) => name.startsWith("unit-0" + topic[0] + "-"));
    const path = "modules/" + directory + "/lesson-" + topic.replace(".", "-") + "/lesson.md";
    const lesson = read(path);
    const guide = keyFor(topic);
    expect(guide).toContain("[Version 3](../" + path + ")");
    const key = guide.slice(guide.indexOf("## Guided Practice Key"));
    const [, guided, independent, exit, review] = key.split(/^## .+\n/gm);
    expect(key.match(/^## .+/gm)).toEqual([
      "## Guided Practice Key",
      "## Independent Practice Key",
      "## Exit Ticket Key",
      "## Prerequisite check",
    ]);
    const phases = lesson.split(/^## .+\n\n### Section: text\n\n/gm).slice(1);
    expect(phases).toHaveLength(7);
    expect(numbers(guided)).toEqual(numbers(phases[4]));
    expect(numbers(independent)).toEqual(numbers(phases[5]));
    expect(phases[6]).toMatch(/exit ticket/i);
    expect(exit.trim()).not.toEqual("");
    expect(review).toMatch(
      /\*\*Check\.\*\*[\s\S]+\*\*Model\.\*\*[\s\S]+\*\*Retry\.\*\*[\s\S]+\*\*Return\.\*\*/,
    );
    const instruction = review.split("**Return.**")[1];
    const target = instruction.match(/(Guided|Independent) Practice Problem (\d+)/);
    if (target) expect(numbers(target[1] === "Guided" ? guided : independent)).toContain(target[2]);
    else expect(instruction).toMatch(/exit ticket/i);
    expect(lesson).not.toMatch(/Practice Key|Exit Ticket Key|\*\*Return\.\*\*/);
    const { container } = render(<LessonMarkdownRenderer content={key} />);
    expect(container.querySelector(".katex-error")).toBeNull();
    expect(container.querySelector("math")).not.toBeNull();
  },
);

it("uses the actual starting heights and separates graph construction from feature calculations", () => {
  const periodic = keyFor("3.1");
  expect(periodic).toContain("3.1.B");
  expect(periodic).not.toContain("J at the midline crossing");
  expect(periodic).toContain("J(4,40)");
  expect(periodic).toContain("J(15,112)");
  const graphs = keyFor("3.4");
  expect(graphs).toMatch(/3\.4\.A.*unit circle/i);
  expect(graphs).toMatch(/3\.5\.A.*amplitude/i);
});

it("checks both backward steps, singular models and the optional system independently", () => {
  const independent = keyFor("4.14").split("## Independent Practice Key")[1];
  const forward = ([east, west]: number[]) => [0.8 * east + 0.3 * west, 0.2 * east + 0.7 * west];
  for (const pair of [[160, 40], forward([160, 40]), forward(forward([160, 40])), [120, 80]]) {
    expect(independent).toContain("(" + pair.join(",") + ")");
  }
  expect(forward([120, 80])).toEqual([120, 80]);
  expect(independent).toContain("determinant zero");
  expect(independent).toContain("3 acres of corn and 4 acres of wheat");
});

it("checks a verbal context and both unit circle graphs on the right days", () => {
  const { periods } = JSON.parse(read("implementation/class-period-packages/unit-3.json"));
  const calendar = read("unit-3-class-period-plan.md").split("\n");
  for (const [day, objective] of [
    [3, "3.1.B"],
    [9, "3.4.A"],
    [10, "3.5.A"],
  ] as const) {
    expect(periods[day - 1].competencyTarget.learningObjectiveFamily).toBe(objective);
    expect(calendar.find((line) => line.startsWith("| " + day + " |"))).toContain(objective);
  }
  expect(periods[2].dailyPhases.warmUp).toContain("touches the wall");
  expect(periods[8].dailyPhases.independentPractice).toMatch(/unit circle.*sine and cosine/);
  expect(periods[8].dailyPhases.exitEvidence).toMatch(/coordinate/);
});
