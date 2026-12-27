import { readFileSync, readdirSync } from "node:fs";
import { render } from "@testing-library/react";
import { LessonMarkdownRenderer } from "@math-platform/lesson-renderer";
import { expect, it } from "vitest";
import { teacherKey } from "@/app/teacher/[course]/review/gradebook/[student]/teacherKey";

const read = (path: string) => readFileSync("curriculum/precalc/" + path, "utf8");
const modules = readdirSync("curriculum/precalc/modules");
const topics = [14, 15, 15, 14].flatMap((size, unit) =>
  Array.from({ length: size }, (_, i) => unit + 1 + "." + (i + 1)),
);
const keyFor = (topic: string) => read("topics/unit-" + topic[0] + "-topic-" + topic + ".md");
const numbers = (text: string) =>
  [...text.matchAll(/^(?:\*\*Problem (\d+)|(\d+)\. )/gm)].map((m) => m[1] ?? m[2]);

it.each(topics)(
  "gives teachers an answer and a return task for the current edition of %s",
  (topic) => {
    const directory = modules.find((name) => name.startsWith("unit-0" + topic[0] + "-"));
    const path = "modules/" + directory + "/lesson-" + topic.replace(".", "-") + "/lesson.md";
    const lesson = read(path);
    const guide = keyFor(topic);
    const version = Number(guide.match(/Use these answers only for \[Version (\d+)\]/)?.[1]);
    expect(version).toBeGreaterThan(1);
    expect(guide).toContain("[Version " + version + "](../" + path + ")");
    expect(read("README.md")).toContain(
      "(topics/unit-" + topic[0] + "-topic-" + topic + ".md#lesson-answers)",
    );
    const key = guide.slice(guide.indexOf("## Guided Practice Key"));
    const [, guided, independent, exit, review] = key.split(/^## .+\n/gm);
    expect(key.match(/^## .+/gm)).toEqual([
      "## Guided Practice Key",
      "## Independent Practice Key",
      "## Exit Ticket Key",
      "## Prerequisite check",
    ]);
    const phases = lesson.split(/^## .+\n\n### Section: text\n\n/gm).slice(-3);
    expect(phases).toHaveLength(3);
    expect(numbers(guided)).toEqual(numbers(phases[0]));
    expect(numbers(independent)).toEqual(numbers(phases[1]));
    expect(phases[2]).toMatch(/exit ticket/i);
    for (const [i, phaseTitle] of [
      "Guided Practice",
      "Independent Practice",
      "Reflection",
    ].entries()) {
      const row = { topic, version, phaseTitle, prompts: [phases[i].trim()] };
      const result = teacherKey(row);
      expect(result).toContain([guided, independent, exit][i].trim());
      if (phaseTitle === "Independent Practice") {
        const objectives = guide.split("\n").filter((line) => line.includes("** in Independent Practice."));
        expect(objectives.length).toBeGreaterThan(0);
        expect(result).toContain("Check each objective separately.");
        expect(result?.split("\n").filter((line) => line.includes("** in Independent Practice."))).toEqual(objectives);
        expect(result).not.toMatch(/CED Essential Knowledge|Scaffolding Notes|Guided Practice Key/);
      } else {
        expect(result).not.toContain("Objectives for this work");
      }
      expect(teacherKey({ ...row, version: version - 1 })).toBeNull();
      expect(teacherKey({ ...row, prompts: ["Changed question"] })).toBeNull();
    }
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

it("keeps the double-speed clock and shifted tangent asymptotes consistent", () => {
  const clock = keyFor("3.5").split("**Example 4 — FRQ 3 Revisited:**")[1].split("\n\n")[0];
  expect(clock).toContain("twice");
  expect(clock).toContain("30 minutes");
  expect(clock).toContain("128, 120, 112, 120, 128");
  expect(keyFor("3.8")).toContain("θ = 1/3 + π/2 + kπ");
});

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

it("does not carry the original false premises into teacher notes", () => {
  expect(keyFor("1.4")).not.toContain("odd degree must have");
  expect(keyFor("1.4")).toContain("x³");
  expect(keyFor("1.5")).not.toContain("All imaginary roots");
  expect(keyFor("2.12")).toContain("a = b = 2");
  expect(keyFor("3.11")).toContain("cot(π/2) = 0");
  expect(keyFor("3.12")).not.toContain("cos⁻¹(x) = sin⁻¹(√");
  expect(keyFor("3.12")).toContain("arcsin x + arccos x = π/2");
  expect(keyFor("3.14")).not.toMatch(
    /only (appear in )?multiple choice|appear only in multiple choice/i,
  );
  expect(keyFor("3.15")).toContain("Compare |r|");
});
