import { beforeEach, describe, expect, it, vi } from "vitest";

import { practiceSubmissionEnvelopeSchema } from "@math-platform/practice-core/contract";
import { getLessonPracticeReceipt, submitActivity } from "@/lib/activities/submission";

global.fetch = vi.fn() as unknown as typeof fetch;

function makeResponse(body: unknown, ok = true): Response {
  return {
    ok,
    json: async () => body,
  } as Response;
}

const GENERIC_ENVELOPE = practiceSubmissionEnvelopeSchema.parse({
  contractVersion: "practice.v1",
  activityId: "generic-im3-activity",
  mode: "assessment",
  status: "submitted",
  attemptNumber: 7,
  submittedAt: "2026-08-20T10:00:00.000Z",
  answers: { q1: "A", q2: "B" },
  parts: [
    { partId: "q1", rawAnswer: "A" },
    { partId: "q2", rawAnswer: "B" },
  ],
  artifact: { clientGraph: "raw visual state" },
  interactionHistory: [{ type: "hint", at: "2026-08-20T09:59:00.000Z" }],
  analytics: { timeSpent: 120 },
  studentFeedback: "I am ready to submit.",
  timing: {
    startedAt: "2026-08-20T09:58:00.000Z",
    submittedAt: "2026-08-20T10:00:00.000Z",
    wallClockMs: 120000,
    activeMs: 110000,
    idleMs: 10000,
    pauseCount: 0,
    focusLossCount: 0,
    visibilityHiddenCount: 0,
    confidence: "high",
  },
});

const GENERIC_KEY = "im3-generic-submit-key";
const IDEMPOTENT_GENERIC_ENVELOPE = {
  ...GENERIC_ENVELOPE,
  idempotencyKey: GENERIC_KEY,
};

describe("submitActivity generic practice path", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("bounds signed-in lesson reads and retries with separate signals", async () => {
    const timeout = vi.spyOn(AbortSignal, "timeout");
    const mockFetch = vi.mocked(fetch);
    const saved = { ...IDEMPOTENT_GENERIC_ENVELOPE, lessonUser: "learner" };
    try {
      mockFetch.mockResolvedValueOnce(makeResponse({ receipt: null }));
      await expect(getLessonPracticeReceipt("graph", "learner")).resolves.toBeNull();
      const failure = new DOMException("Timed out", "TimeoutError");
      mockFetch.mockRejectedValueOnce(failure).mockRejectedValueOnce(failure);
      for (let i = 0; i < 2; i++) {
        await expect(submitActivity(saved)).resolves.toMatchObject({
          success: false,
          idempotencyKey: GENERIC_KEY,
        });
      }
      expect(timeout.mock.calls).toEqual([[30000], [30000], [30000]]);
      const options = mockFetch.mock.calls.map(([, request]) => request);
      expect(options.map((request) => request?.signal)).toEqual(
        timeout.mock.results.map((result) => result.value),
      );
      expect(new Set(options.map((request) => request?.signal)).size).toBe(3);
      expect(options[2]?.body).toEqual(options[1]?.body);
      expect(options[2]?.headers).toEqual(options[1]?.headers);
    } finally {
      timeout.mockRestore();
    }
  });

  it("posts one complete practice.v1 envelope to the generic route", async () => {
    const mockFetch = vi.mocked(fetch);
    mockFetch.mockResolvedValueOnce(
      makeResponse({
        success: true,
        submissionId: "generic-im3-submission",
        score: 6,
        maxScore: 8,
      }),
    );

    const result = await submitActivity(IDEMPOTENT_GENERIC_ENVELOPE, "learner");

    expect(result).toEqual({
      success: true,
      submissionId: "generic-im3-submission",
      score: 6,
      maxScore: 8,
      idempotencyKey: GENERIC_KEY,
    });
    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [url, options] = mockFetch.mock.calls[0] ?? [];
    expect(url).toBe("/api/activities/submit");
    expect(new Headers(options?.headers).get("x-lesson-user")).toBe("learner");
    expect(options).toMatchObject({
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": GENERIC_KEY,
      },
    });
    expect(JSON.parse(String(options?.body))).toEqual(GENERIC_ENVELOPE);
    expect(mockFetch.mock.calls.map(([requestUrl]) => requestUrl)).not.toContain(
      "/api/activities/submissions",
    );
    expect(mockFetch.mock.calls.map(([requestUrl]) => requestUrl)).not.toContain(
      "/api/learning-evidence/im3-pilot",
    );
  });

  it("returns a generic route failure without a create or opaque delivery request", async () => {
    const mockFetch = vi.mocked(fetch);
    mockFetch.mockResolvedValueOnce(makeResponse({ error: "Invalid submission" }, false));

    const result = await submitActivity(IDEMPOTENT_GENERIC_ENVELOPE);

    expect(result).toEqual({
      success: false,
      error: "Invalid submission",
      idempotencyKey: GENERIC_KEY,
    });
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch.mock.calls[0]?.[0]).toBe("/api/activities/submit");
  });

  it("returns a generic network error after one request", async () => {
    const mockFetch = vi.mocked(fetch);
    mockFetch.mockRejectedValueOnce(new Error("Network error"));

    const result = await submitActivity(IDEMPOTENT_GENERIC_ENVELOPE);

    expect(result).toEqual({
      success: false,
      error: "Network error",
      idempotencyKey: GENERIC_KEY,
    });
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch.mock.calls[0]?.[0]).toBe("/api/activities/submit");
  });

  it.each([
    {},
    { success: false, submissionId: "saved" },
    { success: true, submissionId: " " },
    { success: true, submissionId: 1 },
  ])("keeps the retry key when a 200 response cannot confirm a save (%j)", async (reply) => {
    vi.mocked(fetch).mockResolvedValueOnce(makeResponse(reply));
    await expect(submitActivity(IDEMPOTENT_GENERIC_ENVELOPE)).resolves.toMatchObject({
      success: false,
      idempotencyKey: GENERIC_KEY,
    });
  });

  it.each([
    {},
    { answers: {}, parts: [null], score: 0, maxScore: 1 },
    { answers: {}, parts: [], score: 2, maxScore: 1 },
  ])("rejects an invalid lesson receipt on load and save (%j)", async (receipt) => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(makeResponse({ receipt }))
      .mockResolvedValueOnce(makeResponse({ success: true, submissionId: "saved", receipt }));
    await expect(getLessonPracticeReceipt("graph")).rejects.toThrow(
      "Failed to load saved responses",
    );
    await expect(
      submitActivity({ ...IDEMPOTENT_GENERIC_ENVELOPE, lessonUser: "learner" }),
    ).resolves.toMatchObject({
      success: false,
      idempotencyKey: GENERIC_KEY,
    });
  });
});
