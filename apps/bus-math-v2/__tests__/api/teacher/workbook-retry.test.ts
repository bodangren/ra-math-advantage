import { beforeEach, describe, expect, it, vi } from "vitest";

const { auth, mutate, propose } = vi.hoisted(() => ({
  auth: vi.fn(),
  mutate: vi.fn(),
  propose: vi.fn(),
}));
vi.mock("@/lib/auth/server", () => ({ requireActiveTeacherRequestClaims: auth }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalMutation: mutate,
  internal: { activities: { retryWorkbookProposal: "reserve", saveWorkbookProposal: "save" } },
}));
vi.mock("@/lib/ai/workbook-grade", () => ({ proposeWorkbookGrade: propose }));
const { POST } = await import("@/app/api/teacher/workbook-grades/retry/route");

function retry(body: unknown = { attemptId: "a" }) {
  return POST(
    new Request("http://localhost/api/teacher/workbook-grades/retry", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  );
}

describe("teacher workbook proposal retry", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    auth.mockResolvedValue({ sub: "t" });
  });
  it("reserves a retry before asking the provider and saves only the returned criteria", async () => {
    const input = { rubric: [], spreadsheetData: [[{ value: "A" }]] };
    const criteria = [{ id: "cash", points: 1 }];
    mutate.mockResolvedValueOnce({ input, requestedAt: 123 }).mockResolvedValueOnce(true);
    propose.mockResolvedValueOnce(criteria);
    expect((await retry()).status).toBe(200);
    expect(mutate).toHaveBeenNthCalledWith(1, "reserve", { teacherId: "t", attemptId: "a" });
    expect(propose).toHaveBeenCalledWith({ ...input, initialData: input.spreadsheetData });
    expect(mutate).toHaveBeenNthCalledWith(2, "save", {
      teacherId: "t",
      attemptId: "a",
      requestedAt: 123,
      criteria,
    });
  });
  it("rejects outside data and concurrent requests before provider use", async () => {
    auth.mockResolvedValueOnce(new Response(null, { status: 403 }));
    expect((await retry()).status).toBe(403);
    expect((await retry({ teacherId: "other", attemptId: "a" })).status).toBe(400);
    expect(mutate).not.toHaveBeenCalled();
    for (const [error, status] of [
      ["forbidden", 403],
      ["busy", 429],
      ["conflict", 409],
    ]) {
      mutate.mockResolvedValueOnce({ error });
      expect((await retry()).status).toBe(status);
    }
    expect(propose).not.toHaveBeenCalled();
  });
  it("keeps manual grading available after a failed or stale proposal", async () => {
    mutate.mockResolvedValueOnce({ input: {}, requestedAt: 123 });
    propose.mockResolvedValueOnce(null);
    expect((await retry()).status).toBe(503);
    expect(mutate).toHaveBeenCalledTimes(1);
    mutate.mockResolvedValueOnce({ input: {}, requestedAt: 456 }).mockResolvedValueOnce(false);
    propose.mockResolvedValueOnce([]);
    expect((await retry()).status).toBe(409);
  });
});
