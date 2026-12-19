// @vitest-environment node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, it } from "vitest";
import postulates from "../../curriculum/implementation/class-period-packages/module-12-p08.json";
import proofs from "../../curriculum/implementation/class-period-packages/module-12-p09.json";

const read = (file: string) => readFileSync(resolve(__dirname, "../../curriculum", file), "utf8");
const plan = read("module-12-class-period-plan.md");
const examples = Array.from(
  read("modules/module-12-lesson-4").matchAll(/^## (Example \d+ — .+)$/gm),
  ([, heading]) => "12-4, " + heading,
);

it("uses the five source headings in order in the plan and both period packages", () => {
  expect(examples).toHaveLength(5);
  for (const [period, code, task, expected] of [
    [8, "12g", postulates, examples.slice(0, 2)],
    [9, "12h", proofs, examples.slice(2)],
  ] as const) {
    expect(task.periodId).toBe(`m12-p0${period}`);
    expect(task.dayType).toBe("instruction");
    expect(task.sourceLesson).toBe("12-4");
    expect(task.classObjectiveCode).toBe(code);
    expect(task.workedExamples).toEqual(expected);
    const row = plan.split("\n").find((line) => line.startsWith(`| ${period} | `))!;
    expect(row).toContain(`\`${code}. ${task.classObjective}\``);
    expect(Array.from(row.matchAll(/`(12-4, Example [^`]+)`/g), ([, title]) => title)).toEqual(expected);
  }
});

it("classifies geometric statements before writing independent two-column proofs", () => {
  expect(postulates.independentPractice).toMatch(/always, sometimes, or never/i);
  expect(postulates.independentPractice).toMatch(/justif/i);
  expect(proofs.guidedPractice).toMatch(/flow proof.*paragraph proof/i);
  expect(proofs.independentPractice).toMatch(/two-column proof/i);
  expect(proofs.independentPractice).toMatch(/in that order/);
  expect(proofs.assessment).toMatch(/two-column proof/i);
});
