import { getFunctionName } from "convex/server";
import { it, expect, vi } from "vitest";
import { POST } from "@/app/api/precalc/activities/transfer/submissions/route";
import { practiceReturn, dashboardChecks } from "@/lib/precalc/practice/dashboard-checks";
const { query, mutate } = vi.hoisted(() => ({ query: vi.fn(), mutate: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({
  requireStudentRequestClaims: async () => ({ sub: "student", role: "student" }),
}));
vi.mock("@/lib/convex/server", async () => ({
  ...(await import("@/convex/_generated/api")),
  fetchInternalQuery: query,
  fetchInternalMutation: mutate,
}));
function post() {
  return POST(
    new Request("http://localhost/api/precalc/activities/transfer/submissions", {
      method: "POST",
      headers: { "x-lesson-user": "student" },
      body: JSON.stringify({ row: 912, attempt: 1, answers: { x: "2" } }),
    }),
  );
}
it("only accepts practice from a current AP Precalculus enrollment", async () => {
  mutate.mockResolvedValue({ score: 1 });
  for (const rows of [
    [],
    [{ courseKey: "im3", status: "active" }],
    [{ courseKey: "precalc", status: "completed" }],
  ]) {
    query.mockResolvedValue(rows);
    expect((await post()).status).toBe(403);
  }
  expect(mutate).not.toHaveBeenCalled();
  query.mockResolvedValue([{ courseKey: "precalc", status: "active" }]);
  expect((await post()).status).toBe(200);
  expect(query).toHaveBeenLastCalledWith(expect.anything(), { profileId: "student" });
  expect(getFunctionName(mutate.mock.calls[0][0])).toBe("precalc/course:submitTransferPractice");
  expect(mutate.mock.calls[0][1]).toMatchObject({ learnerId: "student", row: 912 });
});
it("returns the student to the original AP exercise after earlier practice", () => {
  const [node, , topic] = dashboardChecks[0];
  expect(practiceReturn(topic, node + "-guided_practice")?.href).toMatch(
    /^\/student\/precalc\/lesson\//,
  );
});
