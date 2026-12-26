import { afterEach, it, expect, vi } from "vitest";
import { GET, POST } from "@/app/api/study/route";

const { auth, read, write } = vi.hoisted(() => ({
  auth: vi.fn(async (): Promise<{ sub: string } | Response> => ({ sub: "student" })),
  read: vi.fn(async () => []),
  write: vi.fn(async () => ({ success: true })),
}));
vi.mock("@/lib/auth/server", () => ({ requireActiveRequestSessionClaims: auth }));
vi.mock("@/lib/convex/server", () => ({
  internal: { study: { getDueTerms: "due", processReview: "rate" } },
  fetchInternalQuery: read,
  fetchInternalMutation: write,
}));
afterEach(() => {
  vi.clearAllMocks();
  vi.useRealTimers();
});
const url = "https://example.test/api/study";
it("takes the student and due cutoff from the signed-in request and server clock", async () => {
  vi.useFakeTimers();
  vi.setSystemTime(1820000000000);
  const request = JSON.stringify({
    operation: "getDueTerms",
    args: { unitNumber: 4, includeNew: true, userId: "other", now: 9999999999999 },
  });
  const response = await GET(new Request(url + "?request=" + encodeURIComponent(request)));
  expect(response.status).toBe(200);
  expect(response.headers.get("Cache-Control")).toContain("no-store");
  expect(read).toHaveBeenCalledWith("due", {
    unitNumber: 4,
    includeNew: true,
    userId: "student",
    now: 1820000000000,
  });
});
it("records only the current student's answer", async () => {
  const args = { termSlug: "gross-pay", rating: "easy", expectedDue: null, userId: "other" };
  const response = await POST(
    new Request(url, {
      method: "POST",
      body: JSON.stringify({ operation: "processReview", args }),
    }),
  );
  expect(response.status).toBe(200);
  expect(write).toHaveBeenCalledWith("rate", { ...args, userId: "student" });
});
it("keeps signed out requests out of study records", async () => {
  auth.mockResolvedValueOnce(new Response(null, { status: 401 }));
  expect((await GET(new Request(url))).status).toBe(401);
  expect(read).not.toHaveBeenCalled();
});
