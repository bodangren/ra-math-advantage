import { afterEach, expect, it, vi } from "vitest";
import * as mastery from "@/convex/mastery";
import { projectParentVisualizationQuery } from "@/convex/parent/visualization";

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
  "returns only the objectives of the enrolled %s course",
  async (courseKey) => {
    const ctx = context([
      { courseKey, status: "active" },
      { courseKey: "unknown", status: "active" },
    ]);
    ctx.rows.unshift({ status: "revoked", organizationId: "school" });
    const objectives = [
      {
        name: "Goal",
        lessons: ["6.1"],
        state: "mastered" as const,
        results: 12,
        needed: 12,
        provisionalLinks: true,
        skills: [
          { title: "Evaluate a logarithm", results: 12, lastCorrect: true, prerequisites: [] },
        ],
      },
    ];
    const history = vi.spyOn(mastery, "studentResults").mockResolvedValue([]);
    const reports = vi.spyOn(mastery, "objectiveReports").mockResolvedValue(objectives);
    // The row has no other field.
    expect(await read(ctx, pair)).toEqual([{ courseKey, objectives }]);
    expect(ctx.runQuery).toHaveBeenCalledWith(expect.anything(), { profileId: pair.studentId });
    expect(history).toHaveBeenCalledExactlyOnceWith(ctx, pair.studentId);
    expect(reports).toHaveBeenCalledExactlyOnceWith(
      ctx,
      pair.studentId,
      courseKey,
      expect.any(Number),
      [],
    );
  },
);

it("does not fall back to Integrated Math 3 without course access", async () => {
  const history = vi.spyOn(mastery, "studentResults");
  const reports = vi.spyOn(mastery, "objectiveReports");
  const ctx = context([{ courseKey: "im3", status: "withdrawn" }]);
  expect(await read(ctx, pair)).toEqual([]);
  expect(reports).not.toHaveBeenCalled();
  expect(history).not.toHaveBeenCalled();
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
