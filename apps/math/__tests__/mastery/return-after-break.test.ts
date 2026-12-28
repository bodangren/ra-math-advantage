// @vitest-environment node
/** Scenario 11 of measure/tracks/mastery-advantage-foundation_20261228/spec.md. */
import { afterAll, describe, expect, it, vi } from "vitest";
import type { KnowledgeSpace } from "@math-platform/knowledge-space-core";
import { at, world, type Course } from "./world";

// The full seed is slow under load. A test with the mark it.fails must not "fail" from the time limit.
vi.setConfig({ testTimeout: 60_000 });

type World = Awaited<ReturnType<typeof world>>;

const SHARED = "math.us-hs.skill.";
const links = [
  {
    course: "im3",
    source: SHARED + "understand-and-use-the-imaginary-unit-i",
    target: "math.im3.skill.1.3.perform-operations-with-complex-numbers",
  },
  {
    course: "precalc",
    source: SHARED + "find-rational-function-zeros-with-domain-restrictions",
    target: "math.precalc.skill.1.8.solve-rational-inequalities-by-sign-chart",
  },
] as const;

// Only the graph data changes: the two real links and their skills are approved, and each source has
// the shared ID that the exercises credit. All functions are real.
vi.mock("@/lib/curriculum/skill-graph-loader", async (importActual) => {
  const actual = await importActual<typeof import("@/lib/curriculum/skill-graph-loader")>();
  const targets = [
    "math.im3.skill.1.3.perform-operations-with-complex-numbers",
    "math.precalc.skill.1.8.solve-rational-inequalities-by-sign-chart",
  ];
  const real = actual.loadMathGraph();
  const edges = real.edges.filter(
    ({ type, targetId }) => type === "prerequisite_for" && targets.includes(targetId),
  );
  const used = new Set(edges.flatMap((edge) => [edge.sourceId, edge.targetId]));
  const sources = new Set(edges.map((edge) => edge.sourceId));
  const shared = (id: string) =>
    sources.has(id) ? id.replace(/^math\.\w+\.skill\.\d+\.\d+\./, "math.us-hs.skill.") : id;
  const graph: KnowledgeSpace = {
    nodes: real.nodes.map((node) =>
      used.has(node.id) ? { ...node, id: shared(node.id), reviewStatus: "approved" } : node,
    ),
    edges: real.edges.map((edge) => ({
      ...edge,
      sourceId: shared(edge.sourceId),
      targetId: shared(edge.targetId),
      ...(edges.includes(edge) ? { reviewStatus: "approved" as const } : {}),
    })),
  };
  return { ...actual, loadMathGraph: () => graph };
});

afterAll(() => void vi.useRealTimers());

describe("Scenario 11: a student returns after 80 days without practice", () => {
  const page = (w: World, courseKey: Course) =>
    w.run("student/knowledge_state:getStudentKnowledgeState", {
      studentId: w.students.Ana,
      courseKey,
    });
  /** The lists of the student page that hold the skill. */
  const lists = (state: object, id: string) =>
    Object.entries(state)
      .filter(
        ([name, list]) =>
          name !== "recommendedNext" &&
          Array.isArray(list) &&
          list.some((node) => node.nodeId === id),
      )
      .map(([name]) => name);

  async function proven() {
    at(0);
    const w = await world();
    const answers = [];
    for (const example of [1, 8, 9]) answers.push(await w.answer("Ana", "im3", "1.3", example));
    for (const example of [2, 7, 8]) answers.push(await w.answer("Ana", "im3", "7.4", example));
    return { w, answers };
  }

  it.each(links)("today $course blocks the next skill", async ({ course, source, target }) => {
    const { w, answers } = await proven();
    expect(answers.map(({ score, maxScore }) => score === maxScore)).toEqual(Array(6).fill(true));
    const before = await page(w, course);
    expect([lists(before, source), lists(before, target)]).toEqual([["mastered"], ["ready"]]);
    at(80);
    const after = await page(w, course);
    expect([lists(after, source), lists(after, target)]).toEqual([["reviewDue"], ["blocked"]]);
  });

  // RC6. getKnowledgeState (knowledge-space-core/src/knowledge-state-engine.ts) sets
  // mastery = retention * factor, and computeWeightedReadiness (weighted-readiness.ts) uses that
  // mastery as the gate. The loss of memory thus closes the next skill.
  it.fails.each(links)(
    "required: $course shows a review of the proven skill and does not block the next skill",
    async ({ course, source, target }) => {
      const { w } = await proven();
      at(80);
      const after = await page(w, course);
      expect(lists(after, source)).toContain("reviewDue");
      expect(lists(after, target)).not.toEqual([]);
      expect(lists(after, target)).not.toContain("blocked");
    },
  );
});
