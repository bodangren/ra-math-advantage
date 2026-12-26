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
  it("returns the server wait time when a second teacher requests the same attempt", async () => {
    mutate.mockResolvedValueOnce({ error: "busy", retryAfter: 6 });
    const response = await retry();
    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("6");
    expect(propose).not.toHaveBeenCalled();
  });
  it("explains why an older attempt needs a manual grade", async () => {
    mutate.mockResolvedValueOnce({ error: "missing_instructions" });
    const response = await retry();
    expect(response.status).toBe(409);
    expect((await response.json()).error).toContain("Enter a grade manually.");
    expect(propose).not.toHaveBeenCalled();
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
      const response = await retry();
      expect(response.status).toBe(status);
      expect(response.headers.get("Retry-After")).toBe(status === 429 ? "30" : null);
    }
    expect(propose).not.toHaveBeenCalled();
  });
  it("keeps manual grading available after a failed or stale proposal", async () => {
    const clock = vi.spyOn(Date, "now").mockReturnValue(50_000);
    mutate.mockResolvedValueOnce({ input: {}, requestedAt: 40_000 });
    propose.mockResolvedValueOnce(null);
    const response = await retry();
    clock.mockRestore();
    expect(response.status).toBe(503);
    expect(response.headers.get("Retry-After")).toBe("20");
    expect(mutate).toHaveBeenCalledTimes(1);
    mutate.mockResolvedValueOnce({ input: {}, requestedAt: 456 }).mockResolvedValueOnce(false);
    propose.mockResolvedValueOnce([]);
    expect((await retry()).status).toBe(409);
  });
});
