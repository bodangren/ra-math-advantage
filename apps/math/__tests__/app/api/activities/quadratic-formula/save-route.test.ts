import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/activities/submissions/route";

const mocks = vi.hoisted(() => ({ auth: vi.fn(), mutate: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireStudentRequestClaims: mocks.auth }));
vi.mock("@/lib/convex/server", () => ({
  internal: { activities: { createServerOwnedSubmission: "save" } },
  fetchInternalMutation: mocks.mutate,
  fetchInternalQuery: vi.fn(),
}));

const pendingSubmissionId = "activity_submissions:pending";
const idempotencyKey = `qf:${pendingSubmissionId}`;
const answers = { discriminant: "16", x1: "2", x2: "-2" };
const envelope = {
  contractVersion: "practice.v1",
  activityId: "activities:qf",
  mode: "independent_practice",
  status: "submitted",
  attemptNumber: 2,
  submittedAt: "2026-12-15T12:00:00.000Z",
  answers,
  parts: Object.entries(answers).map(([partId, rawAnswer]) => ({ partId, rawAnswer })),
};

function request(value: unknown = envelope, pendingId = pendingSubmissionId, key = idempotencyKey) {
  return new Request("http://local/api/activities/submissions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": key,
      "X-Pending-Submission-Id": pendingId,
    },
    body: JSON.stringify(value),
  });
}

describe("Pending quadratic-formula save route", () => {
  beforeEach(() => {
    mocks.auth.mockReset().mockResolvedValue({ sub: "profiles:learner" });
    mocks.mutate
      .mockReset()
      .mockResolvedValue({ submissionId: pendingSubmissionId, score: 3, maxScore: 3 });
  });

  it("sends the authenticated learner, the pending ID, and the exact request to the mutation", async () => {
    const response = await POST(request());
    expect(response.status).toBe(200);
    expect(mocks.mutate).toHaveBeenCalledExactlyOnceWith("save", {
      userId: "profiles:learner",
      activityId: envelope.activityId,
      submissionData: envelope,
      idempotencyKey,
      pendingSubmissionId,
    });
    expect(await response.json()).toEqual({
      submissionId: pendingSubmissionId,
      score: 3,
      maxScore: 3,
    });
    expect(response.headers.get("cache-control")).toBe("private, no-store");
  });

  it("lets the writer check an exact legacy replay without a pending handle", async () => {
    mocks.mutate.mockResolvedValue({
      submissionId: "activity_submissions:legacy",
      score: 3,
      maxScore: 3,
    });
    const legacy = new Request("http://local/api/activities/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Idempotency-Key": "legacy-key" },
      body: JSON.stringify(envelope),
    });
    const response = await POST(legacy);
    expect(response.status).toBe(200);
    expect(mocks.mutate).toHaveBeenCalledExactlyOnceWith("save", {
      activityId: envelope.activityId,
      userId: "profiles:learner",
      submissionData: envelope,
      idempotencyKey: "legacy-key",
    });
    expect(await response.json()).toEqual({
      submissionId: "activity_submissions:legacy",
      score: 3,
      maxScore: 3,
    });
  });

  it.each([
    [
      { ...envelope, mode: "worked_example", answers: {}, parts: [] },
      pendingSubmissionId,
      idempotencyKey,
    ],
    [envelope, pendingSubmissionId, "unrelated-key"],
    [envelope, "", idempotencyKey],
    [
      { ...envelope, parts: [{ ...envelope.parts[0], score: 1 }, ...envelope.parts.slice(1)] },
      pendingSubmissionId,
      idempotencyKey,
    ],
  ])(
    "rejects a pending claim with the wrong shape or key before mutation",
    async (body, id, key) => {
      expect((await POST(request(body, id, key))).status).toBe(400);
      expect(mocks.mutate).not.toHaveBeenCalled();
    },
  );

  it.each([
    {
      ...envelope,
      answers: { "discriminant|x1": "16", x2: "-2" },
      parts: [
        { partId: "discriminant|x1", rawAnswer: "16" },
        { partId: "x2", rawAnswer: "-2" },
      ],
    },
    { ...envelope, parts: [envelope.parts[0], envelope.parts[0], envelope.parts[2]] },
  ])("rejects merged or duplicate field IDs before calling the mutation", async (body) => {
    expect((await POST(request(body))).status).toBe(400);
    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it("rejects a response that does not belong to the pending row", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      mocks.mutate.mockResolvedValue({
        submissionId: "activity_submissions:wrong",
        score: 3,
        maxScore: 3,
      });
      const response = await POST(request());
      expect(response.status).toBe(503);
      expect(await response.json()).not.toHaveProperty("submissionId");
    } finally {
      log.mockRestore();
    }
  });
});
