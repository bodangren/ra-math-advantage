// @vitest-environment node
import { expect, it, vi } from "vitest";
import { ConvexError } from "convex/values";
import { POST } from "@/app/api/learning/route";
const { mutate } = vi.hoisted(() => ({ mutate: vi.fn() }));
vi.mock("@/lib/convex/server", () => ({
  internal: {
    learning: { submitAnswer: "submit", submitReview: "review", completePhase: "complete" },
  },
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

it("submits an optional step as the signed-in student without accepting a client grade", async () => {
  const current = {
    phaseId: "p",
    submissionId: "s",
    position: 0,
    prompt: "Find the constant.",
    answer: "-3",
  };
  const send = (override: Record<string, unknown> = {}) =>
    POST(
      new Request("http://localhost/api/learning", {
        method: "POST",
        body: JSON.stringify({
          operation: "review",
          ...current,
          userId: "other",
          score: 1,
          correct: true,
          ...override,
        }),
      }),
    );
  mutate.mockClear().mockResolvedValueOnce({ stage: "retry" });
  const next = await send();
  expect(next.status).toBe(200);
  expect(await next.json()).toEqual({ stage: "retry" });
  expect(mutate).toHaveBeenCalledWith("review", { userId: "student", ...current });
  for (const bad of [
    { position: -1 },
    { position: 1.5 },
    { position: 4 },
    { submissionId: "" },
    { prompt: "" },
    { answer: "8".repeat(129) },
  ])
    expect((await send(bad)).status).toBe(400);
  expect(mutate).toHaveBeenCalledTimes(1);
  mutate.mockRejectedValueOnce(new ConvexError("replay_conflict"));
  expect((await send()).status).toBe(409);
});

it.each([
  { operation: "submit", activityId: "q", submissionKey: "attempt", answer: "7" },
  { operation: "review", submissionId: "s", position: 0, prompt: "Find x.", answer: "7" },
  { operation: "complete" },
])("checks and forwards the selected assignment for $operation", async (operation) => {
  const current = { ...operation, phaseId: "phase" };
  const send = (assignmentId: unknown, lessonUser?: string) =>
    POST(
      new Request("http://localhost/api/learning", {
        method: "POST",
        headers: lessonUser === undefined ? {} : { "x-lesson-user": lessonUser },
        body: JSON.stringify({ ...current, assignmentId, userId: "other" }),
      }),
    );
  mutate.mockClear().mockResolvedValueOnce({ score: 1 });
  for (const bad of ["", " ", "a".repeat(101), ["one", "two"], null])
    expect((await send(bad)).status).toBe(400);
  for (const mismatch of ["other", ""]) expect((await send("one", mismatch)).status).toBe(401);
  expect(mutate).not.toHaveBeenCalled();
  expect((await send("one", "student")).status).toBe(200);
  expect(mutate).toHaveBeenCalledTimes(1);
  const { operation: name, ...fields } = current;
  expect(mutate).toHaveBeenCalledWith(name, { ...fields, userId: "student", assignmentId: "one" });
  mutate.mockResolvedValueOnce({ score: 1 });
  expect((await send("one")).status).toBe(200);
});

it.each(["not_allowed", "not_available"])(
  "directs the student to current assignments after %s",
  async (code) => {
    mutate.mockRejectedValueOnce(new ConvexError(code));
    const response = await POST(
      new Request("http://localhost/api/learning", {
        method: "POST",
        body: JSON.stringify({ operation: "complete", phaseId: "phase", assignmentId: "one" }),
      }),
    );
    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({ error: expect.stringContaining("My lessons") });
  },
);

it("explains why a new checkpoint error requires another answer", async () => {
  mutate.mockRejectedValueOnce(new ConvexError("complete_practice"));
  const response = await POST(
    new Request("http://localhost/api/learning", {
      method: "POST",
      body: JSON.stringify({ operation: "complete", phaseId: "phase", assignmentId: "one" }),
    }),
  );
  expect(response.status).toBe(400);
  expect(await response.json()).toMatchObject({
    error: expect.stringContaining("latest checkpoint answer must be correct"),
  });
});
