import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { lesson31Examples } from "../../curriculum/im3/lesson-3-1-revised";
import { lesson32Examples } from "../../curriculum/im3/lesson-3-2-revised";
import { lesson33Examples } from "../../curriculum/im3/lesson-3-3-revised";
import { lesson34Examples } from "../../curriculum/im3/lesson-3-4-revised";
import { lesson35Examples } from "../../curriculum/im3/lesson-3-5-revised";
import periodPlan from "../../curriculum/im3/implementation/class-period-packages/module-3.json";

const source = readFileSync("curriculum/im3/modules/module-3-lesson-1", "utf8");
const plan = readFileSync("curriculum/im3/module-3-class-period-plan.md", "utf8");

it("keeps the two source groups, all 21 problems and the four equations from the image", () => {
  expect([...source.matchAll(/^## Example \d — (.+)$/gm)].map((m) => m[1])).toEqual(
    lesson31Examples.map((e) => e.title),
  );
  expect([...source.matchAll(/^\*\*(\d+)\.\*\*/gm)].map((m) => Number(m[1]))).toEqual(
    Array.from({ length: 21 }, (_, i) => i + 1),
  );
  expect(source).not.toContain("media/");
  for (const equation of [
    "x − 17 = 18x³ + 3x²",
    "x² = 4x⁴ + 3x² − 8",
    "5x² = −2x − 11",
    "−4 = 2x⁵ − x²",
  ])
    expect(source.split("**21.**")[1]).toContain(equation);
  expect(source).toContain("g(t) = −16t² + 27t + c");
  expect(source).toContain("(12 + 2x)(16 + 2x) = 285");
  expect(source).toContain("15 ft by 19 ft");
  expect(source).toContain("−2.31 and 2.31");
  expect(plan).toContain("Reserve Problems 3 and 9");
});

const lessons = [
  lesson31Examples,
  lesson32Examples,
  lesson33Examples,
  lesson34Examples,
  lesson35Examples,
];
const periods = [
  [1, 1, 1, 2],
  [3, 2, 1, 5],
  [4, 2, 6, 7],
  [7, 3, 1, 2],
  [8, 4, 1, 2],
  [9, 4, 3, 3],
  [12, 5, 1, 2],
  [13, 5, 3, 5],
];
it("keeps the 19 app examples in the eight instruction periods", () => {
  expect(periodPlan.periods).toHaveLength(16);
  expect(
    periodPlan.periods.filter((p) => p.dayType === "instruction").map((p) => p.period),
  ).toEqual(periods.map((p) => p[0]));
  for (const [period, lesson, first, last] of periods) {
    const titles = lessons[lesson - 1]
      .slice(first - 1, last)
      .map((e) => e.title)
      .join("; ");
    const row = periodPlan.periods[period - 1];
    expect(row.workedExamples).toBe(
      `3-${lesson}, Examples ${first === last ? first : first + "-" + last} — ${titles}`,
    );
    expect(plan).toContain(row.workedExamples!);
    expect(row.dailyPhases?.conceptDevelopment).toContain(titles);
    expect(row.dailyPhases?.guidedPractice).toContain(titles);
  }
});
type Edge = { id: string; reviewStatus: string; sourceId: string; targetId: string; type: string };
type Example = { id: string; title: string; reviewStatus: string; metadata: { rawText: string } };
function graph(name: string) {
  return JSON.parse(readFileSync("curriculum/im3/skill-graph/" + name + ".json", "utf8")) as {
    nodes: Example[];
    edges: Edge[];
  };
}
it.each(["draft-nodes", "nodes", "module-3/nodes", "edges", "standard-edges"])(
  "matches the draft examples in %s to the assigned periods",
  (name) => {
    const examples = graph(name).nodes.filter((n) => n.id.startsWith("math.im3.example.3."));
    expect(examples).toHaveLength(19);
    let ordinal = 0;
    for (const [period, lesson, first, last] of periods)
      for (let i = first; i <= last; i++) {
        const id = `math.im3.example.3.${lesson}.${String(++ordinal).padStart(3, "0")}`;
        expect(examples.find((n) => n.id === id)).toMatchObject({
          title: `Example ${i}: ${lessons[lesson - 1][i - 1].title}`,
          reviewStatus: "draft",
          metadata: { rawText: periodPlan.periods[period - 1].workedExamples },
        });
      }
  },
);
it.each(["edges", "module-3/edges"])(
  "keeps the last three worked examples in Lesson 3.5 without adding mastery evidence in %s",
  (name) => {
    const { edges } = graph(name);
    expect(new Set(edges.map((e) => e.id)).size).toBe(edges.length);
    for (const i of [17, 18, 19]) {
      const id = "math.im3.example.3.5.0" + i;
      expect(
        edges
          .filter(
            (e) => e.type !== "aligned_to_standard" && (e.sourceId === id || e.targetId === id),
          )
          .map((e) => [e.type, e.sourceId, e.targetId])
          .sort(),
      ).toEqual([
        ["appears_in_context", id, "math.im3.lesson.3.5"],
        ["contains", "math.im3.lesson.3.5", id],
      ]);
    }
  },
);

// Each row lists only the operations in one worked example. These are curriculum links.
const standardsByExample = {
  "1.001": ["hsa-rei-d-11"],
  "1.002": ["hsa-ced-a-1", "hsa-rei-d-11"],
  "2.003": ["a-sse-a-2"],
  "2.004": ["a-sse-a-2"],
  "2.005": ["a-sse-a-2"],
  "2.006": ["a-sse-a-2", "hsa-apr-b-3"],
  "2.007": ["a-sse-a-2", "hsa-apr-b-3", "hsa-ced-a-1"],
  "2.008": ["a-sse-a-2"],
  "2.009": ["a-sse-a-2", "hsa-rei-b-4b"],
  "3.010": ["hsa-apr-c-4"],
  "3.011": ["hsa-apr-c-4"],
  "4.012": ["hsa-apr-b-2"],
  "4.013": ["hsa-apr-b-2", "hsf-if-a-2"],
  "4.014": ["hsa-apr-b-2"],
  "5.015": ["hsa-apr-b-3", "hsn-cn-c-9", "n-cn-c-7"],
  "5.016": ["hsn-cn-c-9"],
  "5.017": ["hsa-apr-b-2", "hsa-apr-b-3", "n-cn-c-7"],
  "5.018": ["a-sse-a-2", "hsa-apr-a-1", "hsa-apr-b-2"],
  "5.019": ["hsa-apr-b-3", "hsf-if-c-7c"],
};
it.each(["standard-edges", "edges", "module-3/edges"])(
  "links each worked example in %s only to its own draft standards",
  (name) => {
    const { nodes, edges } = graph(name);
    const ids = new Set((nodes ?? graph("nodes").nodes).map((n) => n.id));
    for (const [suffix, codes] of Object.entries(standardsByExample)) {
      const links = edges.filter(
        (e) => e.type === "aligned_to_standard" && e.sourceId === "math.im3.example.3." + suffix,
      );
      expect(links.map((e) => e.targetId).sort(), suffix).toEqual(
        codes.map((code) => "math.standard.ccss." + code),
      );
      for (const link of links) {
        expect(ids.has(link.targetId)).toBe(true);
        expect(link.reviewStatus).toBe("draft");
      }
    }
  },
);
