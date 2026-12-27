import { ConvexError } from "convex/values";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { auth, mutate } = vi.hoisted(() => ({ auth: vi.fn(), mutate: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireRequestSessionClaims: auth }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalMutation: mutate,
  internal: { activities: { submitTranslationPilot: "submit" } },
}));

import { POST } from "@/app/api/activities/[activityId]/submissions/route";

const request = (body: unknown, key = "attempt-1") =>
  new Request("http://local/api/activities/a/submissions", {
    method: "POST",
    headers: { cookie: "session=x", "content-type": "application/json", "Idempotency-Key": key },
    body: JSON.stringify(body),
  });

describe("IM1 translation pilot submission route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    auth.mockResolvedValue({ sub: "student-1", role: "student" });
    mutate.mockResolvedValue({
      kind: "graded",
      submissionId: "submission-1",
      score: 1,
      maxScore: 1,
      evidencePersisted: false,
    });
  });

  it("keeps the correction with the student who opened practice", async () => {
    const body = { rawResponse: "5 + 8", hintsUsed: 1, revealStepsSeen: 0 };
    const attempt = request(body);
    attempt.headers.set("x-lesson-user", "student-1");
    const context = { params: Promise.resolve({ activityId: "activity-1" }) };
    auth.mockResolvedValueOnce({ sub: "student-2", role: "student" });
    expect((await POST(attempt, context)).status).toBe(401);
    expect(mutate).not.toHaveBeenCalled();
    expect((await POST(attempt, context)).status).toBe(200);
    expect(mutate).toHaveBeenCalledWith("submit", expect.objectContaining({ userId: "student-1" }));
  });

  it("passes only the authenticated learner and raw response to the durable mutation", async () => {
    const response = await POST(
      request({ rawResponse: "5 + 8", hintsUsed: 1, revealStepsSeen: 0 }),
      { params: Promise.resolve({ activityId: "activity-1" }) },
    );
    expect(response.status).toBe(200);
    expect(mutate).toHaveBeenCalledWith("submit", {
      userId: "student-1",
      activityId: "activity-1",
      idempotencyKey: "attempt-1",
      rawResponse: "5 + 8",
      hintsUsed: 1,
      revealStepsSeen: 0,
    });
  });

  it("forwards the Independent prompt and attempt, and handles hidden backend messages", async () => {
    const input = {
      rawResponse: "2 * (11 - 5)",
      hintsUsed: 0,
      revealStepsSeen: 0,
      attemptNumber: 2,
      prompt: "Write a numerical expression.",
    };
    const context = { params: Promise.resolve({ activityId: "activity-1" }) };
    expect((await POST(request(input), context)).status).toBe(200);
    expect(mutate).toHaveBeenCalledWith("submit", expect.objectContaining(input));
    const stale = new ConvexError("stale_question");
    stale.message = "Server Error";
    mutate.mockRejectedValueOnce(stale);
    expect((await POST(request(input), context)).status).toBe(409);
  });

  it.each([
    { attemptNumber: 1 },
    { prompt: "One" },
    { prompt: "", attemptNumber: 1 },
    { prompt: "One", attemptNumber: 1.2 },
    { prompt: "One", attemptNumber: 0 },
    { prompt: "One", attemptNumber: 1, seed: 1103 },
  ])("rejects invalid question fields %j", async (fields) => {
    const response = await POST(
      request({ rawResponse: "4", hintsUsed: 0, revealStepsSeen: 0, ...fields }),
      { params: Promise.resolve({ activityId: "activity-1" }) },
    );
    expect(response.status).toBe(400);
    expect(mutate).not.toHaveBeenCalled();
  });

  it("rejects client-owned grade and identity fields", async () => {
    const response = await POST(
      request({
        rawResponse: "5 + 8",
        hintsUsed: 0,
        revealStepsSeen: 0,
        score: 1,
        nodeId: "forged",
      }),
      { params: Promise.resolve({ activityId: "activity-1" }) },
    );
    expect(response.status).toBe(400);
    expect(mutate).not.toHaveBeenCalled();
  });

  it("returns conflict for a changed retry", async () => {
    mutate.mockRejectedValue(new Error("idempotency_conflict"));
    const response = await POST(
      request({ rawResponse: "8 + 5", hintsUsed: 0, revealStepsSeen: 0 }),
      { params: Promise.resolve({ activityId: "activity-1" }) },
    );
    expect(response.status).toBe(409);
  });

  it.each([
    ["invalid_submission", 400, "Invalid submission"],
    [
      "[Request ID: ac1234] Server Error\nUncaught Error: invalid_submission\n    at handler",
      400,
      "Invalid submission",
    ],
    [
      "[Request ID: ac1234] Server Error\nUncaught Error: idempotency_conflict",
      409,
      "Idempotency key conflict",
    ],
    ["storage write failed for invalid_submission", 500, "Unable to submit activity"],
    [
      "[Request ID: ac1234] Server Error\nUncaught Error: invalid_submission_storage_error",
      500,
      "Unable to submit activity",
    ],
    ["storage write failed for idempotency_conflict", 500, "Unable to submit activity"],
  ])("returns the public error for %s", async (message, status, error) => {
    mutate.mockRejectedValueOnce(new Error(message));
    const response = await POST(request({ rawResponse: "", hintsUsed: 0, revealStepsSeen: 0 }), {
      params: Promise.resolve({ activityId: "activity-1" }),
    });
    expect(response.status).toBe(status);
    expect(await response.json()).toEqual({ error });
  });
});
