import { afterEach, expect, it, vi } from "vitest";
import * as student from "@/convex/student/knowledge_state";
import * as mastery from "@/convex/mastery";
import { projectParentVisualizationQuery } from "@/convex/parent/visualization";
import { courseView, loadMathGraph } from "@/lib/curriculum/skill-graph-loader";

const read = Reflect.get(projectParentVisualizationQuery, "_handler");
const pair = { studentId: "learner", parentProfileId: "parent" };
function context(access: { courseKey: string; status: string }[], link = "active") {
  const rows = [{ status: link, organizationId: "school" }];
  return {
    rows,
    runQuery: vi.fn(async () => access),
    db: {
      get: async (id: string) => ({
        role: id === pair.studentId ? "student" : "parent",
        organizationId: "school",
      }),
      query: () => ({
        withIndex: () => ({ first: async () => rows[0], collect: async () => rows }),
      }),
    },
  };
}

afterEach(() => vi.restoreAllMocks());
it.each(["im1", "im2", "im3", "precalc"])(
  "projects only the enrolled student's %s graph",
  async (courseKey) => {
    const ctx = context([
      { courseKey, status: "active" },
      { courseKey: "unknown", status: "active" },
    ]);
    ctx.rows.unshift({ status: "revoked", organizationId: "school" });
    const graph = courseView(loadMathGraph(), courseKey);
    const skill = graph.nodes.find((n) => n.kind === "skill")!;
    const progress = vi.spyOn(student, "getStudentKnowledgeStateHandler").mockResolvedValue({
      schemaVersion: "v1",
      mastered: [{ nodeId: skill.id, title: skill.title, domain: skill.domain, state: "mastered" }],
      ready: [],
      nearlyReady: [],
      blocked: [],
      reviewDue: [],
      recommendedNext: [],
      edges: [],
      activeMisconceptionCount: 0,
    });
    const objectives = [
      { name: "Goal", lessons: ["6.1"], state: "mastered" as const, results: 12, needed: 12 },
    ];
    vi.spyOn(mastery, "objectiveReports").mockResolvedValue(objectives as never);
    const result = await read(ctx, pair);
    expect(result[0].objectives).toBe(objectives);
    expect(ctx.runQuery).toHaveBeenCalledWith(expect.anything(), { profileId: pair.studentId });
    expect(progress).toHaveBeenCalledExactlyOnceWith(ctx, { studentId: pair.studentId, courseKey });
    expect(result).toHaveLength(1);
    expect(result[0].courseKey).toBe(courseKey);
    const members = new Set(graph.nodes.map((n) => n.id));
    const nodes = result[0].projection.nodes;
    expect(nodes).toContainEqual(expect.objectContaining({ nodeId: skill.id, state: "mastered" }));
    expect(nodes.every(({ nodeId }: { nodeId: string }) => members.has(nodeId))).toBe(true);
  },
);

it("does not fall back to Integrated Math 3 without course access", async () => {
  const progress = vi.spyOn(student, "getStudentKnowledgeStateHandler");
  const ctx = context([{ courseKey: "im3", status: "withdrawn" }]);
  expect(await read(ctx, pair)).toEqual([]);
  expect(progress).not.toHaveBeenCalled();
});

it("rejects a revoked parent link before loading the student's courses", async () => {
  const ctx = context([{ courseKey: "im2", status: "active" }], "revoked");
  await expect(read(ctx, pair)).rejects.toThrow(/no active parent link/);
  expect(ctx.runQuery).not.toHaveBeenCalled();
});

it("rejects a link to a student in another school", async () => {
  const ctx = context([{ courseKey: "precalc", status: "active" }]);
  ctx.db.get = async (id) =>
    id === pair.studentId
      ? { role: "student", organizationId: "school" }
      : { role: "parent", organizationId: "elsewhere" };
  await expect(read(ctx, pair)).rejects.toThrow(/unavailable/);
  expect(ctx.runQuery).not.toHaveBeenCalled();
});
