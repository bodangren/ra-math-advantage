// @vitest-environment node
import { expect, it, vi } from "vitest";
import { ConvexError } from "convex/values";
import { POST } from "@/app/api/learning/route";
const { mutate } = vi.hoisted(() => ({ mutate: vi.fn() }));
vi.mock("@/lib/convex/server", () => ({
  internal: { learning: { submitAnswer: "submit" } },
  fetchInternalMutation: mutate,
}));
vi.mock("@/lib/auth/server", () => ({
  requireRequestSessionClaims: async () => ({ sub: "student", role: "student" }),
}));
it("explains how to enter a valid answer when no grade was saved", async () => {
  mutate.mockRejectedValueOnce(new ConvexError("invalid_answer"));
  const response = await POST(
    new Request("http://localhost/api/learning", {
      method: "POST",
      body: JSON.stringify({
        operation: "submit",
        answer: "2/0",
        activityId: "q",
        phaseId: "p",
        submissionKey: "x",
      }),
    }),
  );
  expect(response.status).toBe(400);
  expect(await response.json()).toEqual({
    error: "Check the answer format. A fraction must have a nonzero denominator.",
  });
});
it.each(["phase_completed", "replay_conflict"])(
  "directs the student to current work after %s",
  async (code) => {
    mutate.mockRejectedValueOnce(new ConvexError(code));
    const response = await POST(
      new Request("http://localhost/api/learning", {
        method: "POST",
        body: JSON.stringify({
          operation: "submit",
          answer: "12",
          activityId: "q",
          phaseId: "p",
          submissionKey: "a",
        }),
      }),
    );
    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({
      error: "Your saved work has changed. Reload the lesson before you continue.",
    });
  },
);
