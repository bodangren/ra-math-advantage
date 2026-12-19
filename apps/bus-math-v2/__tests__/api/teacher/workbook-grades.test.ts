import { beforeEach, describe, it, expect, vi } from "vitest";

const { auth, mutate } = vi.hoisted(() => ({ auth: vi.fn(), mutate: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireActiveTeacherRequestClaims: auth }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalMutation: mutate,
  internal: { activities: { finalizeWorkbook: "grade" } },
}));
const { POST } = await import("@/app/api/teacher/workbook-grades/route");

function submit(body: unknown) {
  return POST(
    new Request("http://localhost/api/teacher/workbook-grades", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  );
}
const approval = { attemptId: "attempt", decision: "approve" };
describe("teacher workbook decisions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    auth.mockResolvedValue({ sub: "teacher", role: "teacher" });
  });
  it("uses the teacher session and rejects a score supplied for approval", async () => {
    expect((await submit({ ...approval, score: 100 })).status).toBe(400);
    expect((await submit({ ...approval, teacherId: "other" })).status).toBe(400);
    expect(mutate).not.toHaveBeenCalled();
    mutate.mockResolvedValue({
      success: true,
      review: { status: "final", score: 3, maxScore: 5, decision: "approve" },
    });
    const response = await submit(approval);
    expect(response.status).toBe(200);
    expect(mutate).toHaveBeenCalledWith("grade", { ...approval, teacherId: "teacher" });
    expect(await response.json()).toMatchObject({ review: { score: 3, status: "final" } });
  });
  it("preserves access and review errors", async () => {
    auth.mockResolvedValueOnce(new Response(null, { status: 403 }));
    expect((await submit(approval)).status).toBe(403);
    expect(mutate).not.toHaveBeenCalled();
    for (const [error, status] of [
      ["forbidden", 403],
      ["invalid_score", 400],
      ["conflict", 409],
      ["no_proposal", 409],
    ]) {
      mutate.mockResolvedValueOnce({ error });
      expect((await submit({ ...approval, decision: "override", score: 4 })).status).toBe(status);
    }
  });
});
