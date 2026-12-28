import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const read = (file: string) => readFileSync(file, "utf8");
const { blueprints } = JSON.parse(read("curriculum/precalc/skill-graph/blueprints.json"));
const { activities } = JSON.parse(
  read("curriculum/precalc/skill-graph/projection/practice-v1-activity-map.json"),
);

function lesson(n: number) {
  const topic = "3." + n;
  const file = "curriculum/precalc/modules/unit-03-trigonometric-polar/lesson-3-" + n + "/lesson.md";
  const phases = read(file)
    .split(/^## .+\n\n### Section: text\n\n/gm)
    .slice(1)
    .map((s) => s.trim());
  const key = read("curriculum/precalc/topics/unit-3-topic-" + topic + ".md");
  return { phases, worked: phases[3], guided: phases[4], task: phases[5], key };
}

it.each([1, 4, 8, 12])("keeps 3.%i examples, hints and teacher review in sync", (n) => {
  const { phases, worked, guided, task } = lesson(n);
  const seed = read("convex/seed/precalc/seed_lesson_3_" + n + ".ts");
  expect(phases).toHaveLength(7);
  expect(
    [...seed.matchAll(/markdown:\s*("(?:\\.|[^"\\])*")/g)].map((m) => JSON.parse(m[1])),
  ).toEqual(phases);
  expect(task).toMatch(/show.*teacher/i);
  const skill = blueprints.find((b: { nodeId: string }) =>
    b.nodeId.startsWith("math.precalc.skill.3." + n + "."),
  );
  expect(skill).toMatchObject({
    metadata: { grading: "teacher-reviewed" },
    workedExampleSpec: { rendererProps: { content: worked } },
    guidedPracticeSpec: { rendererProps: { content: guided } },
  });
  expect(activities.filter((a: { nodeId: string }) => a.nodeId === skill.nodeId)).toMatchObject([
    { mode: "worked_example", props: { content: worked }, srsEligible: false },
    { mode: "guided_practice", props: { content: guided }, srsEligible: false },
  ]);
});

it.each([
  [1, "periodic-tank"],
  [4, "circle-sine-cosine"],
  [8, "circle-tangent"],
] as const)("links the worked graph in 3.%i with a text description", (n, name) => {
  const path = "/" + name + ".svg";
  expect(lesson(n).worked).toContain("](" + path + ")");
  expect(read("public" + path)).toContain('<desc id="description">');
});

it("constructs two cycles from changing rates before the circular path task", () => {
  const { worked, guided, task, key } = lesson(1);
  expect(worked).toContain("(0,2),(2,8),(6,2),(8,8),(12,2)");
  expect(guided).toMatch(/sketch.*cycles/i);
  expect(task).toContain("toy car");
  expect(key).toContain("2<t<4");
});

it("projects both coordinates onto angle axes and checks quadrant III independently", () => {
  const { worked, guided, task, key } = lesson(4);
  expect(worked).toContain("(\\theta,y)");
  expect(worked).toContain("(\\theta,x)");
  expect(guided).toContain("5\\pi/6");
  expect(task).toContain("4\\pi/3");
  expect(key).toContain("(4\\pi/3,-\\sqrt{3}/2)");
  expect(key).toContain("(4\\pi/3,-1/2)");
  expect(task).not.toContain("-\\sqrt{3}/2");
});

it("distinguishes zeros from undefined slopes on consecutive branches", () => {
  const { worked, guided, task, key } = lesson(8);
  expect(worked).toContain("y/x");
  expect(worked).toContain("x=0");
  expect(guided).toContain("-3\\pi/4");
  expect(task).toContain("(\\pi/2,3\\pi/2)");
  expect(key).toContain("(3\\pi/4,-1),(\\pi,0),(5\\pi/4,1)");
  expect(task).not.toContain("(3\\pi/4,-1)");
});

it("solves by rewriting and rejects an undefined candidate in the original equation", () => {
  const { worked, guided, task, key } = lesson(12);
  expect(worked).toContain("(2\\sin x-1)(\\sin x+1)=0");
  expect(guided).toContain("\\cos(2x)=-\\sin x");
  expect(task).toContain("\\cos(2x)=\\cos x");
  expect(task).toContain("\\tan x\\csc x=1");
  expect(key).toContain("(2\\cos x+1)(\\cos x-1)=0");
  expect(key).toContain("0,2\\pi/3,4\\pi/3");
  expect(key).toContain("no solution");
  expect(task).not.toContain("0,2\\pi/3,4\\pi/3");
});

it("checks the phase and heights in the sinusoidal teaching examples", () => {
  const extrema = lesson(5).key.split("**Example 3:**")[1].split("**Example 4")[0];
  expect(extrema).toMatch(/adjacent|next minimum/);
  const model = lesson(6).key.split("**Example 8:**")[1].split("## ")[0];
  expect(model).toContain("5 sin(πt/6 + π/6) + 11");
  const outputs = [2, 5, 8, 11, 14].map((t) => Math.round(5 * Math.sin(Math.PI * (t + 1) / 6) + 11));
  expect(model).toContain(outputs.join(", "));
  const guide = lesson(7).key.split("## Lesson answers")[0];
  expect(guide).toContain("x = 0");
  expect(guide).toContain("July");
  expect(guide).toContain("January");
  expect(guide).toContain("3 − 2 cos(4πt)");
  expect(guide).not.toContain("3 + 2 = 5");
  for (const n of [6, 8]) expect(lesson(n).key).toContain("1/|b|");
});

it("teaches each case that the skill checks and tests use", () => {
  const learn = (n: number) => lesson(n).phases[2];
  expect(learn(1)).toContain("| First | 128 to 120 | Falls faster | Decreases | Concave down |");
  expect(learn(2)).toContain("the angle is $-5/2$ radians");
  expect(learn(4)).toContain("$\\sin(-\\theta) = -\\sin \\theta$");
  expect(learn(4)).toContain("$\\cos(-\\theta) = \\cos \\theta$");
  expect(learn(6)).toContain("A negative $a$ reflects the graph across its midline.");
  expect(learn(6)).toContain("$(5\\pi/12,-2)$");
  const y = (t: number) => -3 * Math.sin(2 * t - Math.PI / 3) + 1;
  expect(y(Math.PI / 6)).toBeCloseTo(1);
  expect(y((5 * Math.PI) / 12)).toBeCloseTo(-2);
  expect(learn(8)).toContain("If $a<0$ and $b>0$, each branch decreases.");
  expect(learn(8)).toContain("concave down to the left of its center");
  expect(lesson(8).phases[6]).not.toContain("midline");
});

it("keeps the gear radius and center height separate in the teacher notes", () => {
  const { key } = lesson(7);
  expect(key).toContain("Answer: h(t) = 10 − 6 cos(πt)");
  expect(key).toContain("Check h(0) = 4 and h(1) = 16.");
  expect(key).not.toContain("Answer: h(t) = 6 − 4 cos(πt)");
});

it("keeps original restrictions and distinguishes signed radius from distance", () => {
  const identities = lesson(12).key;
  expect(identities.split("**Example 1:**")[1].split("**Example 2")[0]).toContain("sin x ≠ 0 and cos x ≠ 0");
  expect(identities).not.toContain("But the options");
  expect(lesson(13).key).toContain("D(−7, π/2)");
  const distance = lesson(15).key.split("**Example 4:**")[1].split("## ")[0];
  expect(distance).toContain("|r|");
  expect(distance).toContain("r = 0");
});
