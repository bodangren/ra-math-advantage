import { it, expect, vi, afterEach } from "vitest";
import { GET } from "@/app/api/srs/route";
const { auth, read } = vi.hoisted(() => ({
  auth: vi.fn(async (): Promise<{ sub: string } | Response> => ({ sub: "learner" })),
  read: vi.fn(async () => [{ available: false }, { available: true }, { available: true }]),
}));
vi.mock("@/lib/auth/server", () => ({ requireActiveStudentRequestClaims: auth }));
vi.mock("@/lib/convex/server", () => ({
  internal: { srs: { getDueCards: "due" } },
  fetchInternalQuery: read,
}));
afterEach(() => vi.clearAllMocks());
it("counts available problems for the signed-in learner at the server time", async () => {
  const response = await GET(
    new Request("https://example.test/api/srs?summary=1&studentId=other&now=2099"),
  );
  expect(await response.json()).toEqual({ dueCount: 2 });
  expect(response.headers.get("Cache-Control")).toContain("no-store");
  expect(read).toHaveBeenCalledWith("due", {
    studentId: "learner",
    now: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T/),
  });
});
it("uses the same protected query for the full queue", async () => {
  const response = await GET(new Request("https://example.test/api/srs"));
  expect(await response.json()).toEqual([
    { available: false },
    { available: true },
    { available: true },
  ]);
});
it("requires a student for the summary", async () => {
  auth.mockResolvedValueOnce(new Response(null, { status: 403 }));
  expect((await GET(new Request("https://example.test/api/srs?summary=1"))).status).toBe(403);
  expect(read).not.toHaveBeenCalled();
});
