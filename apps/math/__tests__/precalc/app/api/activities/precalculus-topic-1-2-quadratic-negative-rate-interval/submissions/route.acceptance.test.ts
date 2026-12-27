import { checkPracticeForms } from "../../alternate-request";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { generateTopic12QuadraticNegativeRateIntervalChoiceOutput } from "@math-platform/math-content/knowledge-space";
import {
  PRECALCULUS_TOPIC_12_QUADRATIC_NEGATIVE_RATE_INTERVAL_GUIDED_ACTIVITY_ID,
  PRECALCULUS_TOPIC_12_QUADRATIC_NEGATIVE_RATE_INTERVAL_INDEPENDENT_ACTIVITY_ID,
} from "@/lib/precalc/learning-evidence/precalc-pilot";
import { internal } from "@/lib/convex/server";

const mocks = vi.hoisted(() => ({
  fetchInternalMutation: vi.fn(),
  requirePrecalcStudent: vi.fn(),
}));

vi.mock("@/lib/precalc/request", () => ({
  requirePrecalcStudent: mocks.requirePrecalcStudent,
}));

vi.mock("@/lib/convex/server", () => ({
  fetchInternalMutation: mocks.fetchInternalMutation,
  internal: {
    precalc: {
      activities: {
        createTopic12QuadraticNegativeRateIntervalSubmission:
          "internal.precalc.activities.createTopic12QuadraticNegativeRateIntervalSubmission",
      },
    },
  },
}));

const GUIDED_ACTIVITY_ID = PRECALCULUS_TOPIC_12_QUADRATIC_NEGATIVE_RATE_INTERVAL_GUIDED_ACTIVITY_ID;
const INDEPENDENT_ACTIVITY_ID =
  PRECALCULUS_TOPIC_12_QUADRATIC_NEGATIVE_RATE_INTERVAL_INDEPENDENT_ACTIVITY_ID;
const LEARNER_ID = "profiles:precalc-topic-1-2-quadratic-negative-rate-student";
const IDEMPOTENCY_KEY = "precalc-topic-1-2-quadratic-negative-rate-key";
const SERVER_RESULT = {
  submissionId: "activity_submissions:topic-1-2-quadratic-negative-rate",
  score: 1,
  maxScore: 1,
  attemptOrdinal: 1,
  feedback: "1/1 quadratic negative-rate interval selections matched the server rubric.",
} as const;

function expectedAnswer(seed: 1 | 2): string {
  return (
    generateTopic12QuadraticNegativeRateIntervalChoiceOutput(seed).expectedAnswer as {
      selectedOptionId: string;
    }
  ).selectedOptionId;
}

function makeEnvelope(
  activityId: string,
  mode: "guided_practice" | "independent_practice",
  selectedOptionId: unknown,
) {
  return {
    contractVersion: "practice.v1" as const,
    activityId,
    mode,
    status: "submitted" as const,
    attemptNumber: 4,
    submittedAt: "2026-08-28T10:15:00.000Z",
    answers: { selectedOptionId },
    parts: [{ partId: "selectedOptionId" as const, rawAnswer: selectedOptionId }],
  };
}

function makeRequest(body: unknown, idempotencyKey: string | null = IDEMPOTENCY_KEY): Request {
  return new Request(
    "http://localhost/api/precalc/activities/precalculus-topic-1-2-quadratic-negative-rate-interval/submissions",
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(idempotencyKey === null ? {} : { "Idempotency-Key": idempotencyKey }),
      },
      body: JSON.stringify(body),
    },
  );
}

describe("POST /api/precalc/activities/precalculus-topic-1-2-quadratic-negative-rate-interval/submissions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.requirePrecalcStudent.mockResolvedValue({ sub: LEARNER_ID, role: "student" });
    mocks.fetchInternalMutation.mockResolvedValue(SERVER_RESULT);
  });

  it.each([
    ["Guided", GUIDED_ACTIVITY_ID, "guided_practice", 1],
    ["Independent", INDEPENDENT_ACTIVITY_ID, "independent_practice", 2],
  ] as const)(
    "accepts the exact %s envelope and calls only the Example 5 mutation",
    async (_label, activityId, mode, seed) => {
      const selectedOptionId = expectedAnswer(seed);
      const submissionData = makeEnvelope(activityId, mode, selectedOptionId);
      const { POST } =
        await import("@/app/api/precalc/activities/precalculus-topic-1-2-quadratic-negative-rate-interval/submissions/route");

      const response = await POST(makeRequest(submissionData, "  trimmed-quadratic-key  "));

      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toStrictEqual(SERVER_RESULT);
      expect(mocks.fetchInternalMutation).toHaveBeenCalledTimes(1);
      expect(mocks.fetchInternalMutation).toHaveBeenCalledWith(
        "internal.precalc.activities.createTopic12QuadraticNegativeRateIntervalSubmission",
        {
          userId: LEARNER_ID,
          activityId,
          submissionData,
          idempotencyKey: "trimmed-quadratic-key",
        },
      );
      expect(internal).not.toHaveProperty("learningEvidence");
      await checkPracticeForms(POST, makeRequest(submissionData), mocks.fetchInternalMutation);
    },
  );

  it("passes through auth responses and rejects missing or invalid claims before mutation", async () => {
    const { POST } =
      await import("@/app/api/precalc/activities/precalculus-topic-1-2-quadratic-negative-rate-interval/submissions/route");
    const submissionData = makeEnvelope(GUIDED_ACTIVITY_ID, "guided_practice", expectedAnswer(1));

    const authResponse = new Response("Forbidden", { status: 403 });
    mocks.requirePrecalcStudent.mockResolvedValueOnce(authResponse);
    await expect(POST(makeRequest(submissionData))).resolves.toBe(authResponse);
    mocks.requirePrecalcStudent.mockResolvedValueOnce({ sub: "  ", role: "student" });
    await expect(POST(makeRequest(submissionData))).resolves.toHaveProperty("status", 401);
    mocks.requirePrecalcStudent.mockResolvedValueOnce({ role: "student" });
    await expect(POST(makeRequest(submissionData))).resolves.toHaveProperty("status", 401);
    mocks.requirePrecalcStudent.mockResolvedValueOnce({ sub: LEARNER_ID, role: "teacher" });
    await expect(POST(makeRequest(submissionData))).resolves.toHaveProperty("status", 403);
    expect(mocks.fetchInternalMutation).not.toHaveBeenCalled();
  });

  it.each([
    ["missing key", makeEnvelope(GUIDED_ACTIVITY_ID, "guided_practice", "A"), null],
    ["blank key", makeEnvelope(GUIDED_ACTIVITY_ID, "guided_practice", "A"), "  "],
    [
      "unknown activity",
      makeEnvelope("math.precalc.skill.1.2.unknown.guided_practice", "guided_practice", "A"),
      IDEMPOTENCY_KEY,
    ],
    [
      "mismatched mode",
      makeEnvelope(GUIDED_ACTIVITY_ID, "independent_practice", "A"),
      IDEMPOTENCY_KEY,
    ],
    [
      "blank selected option",
      makeEnvelope(GUIDED_ACTIVITY_ID, "guided_practice", " "),
      IDEMPOTENCY_KEY,
    ],
    [
      "missing selected option",
      { ...makeEnvelope(GUIDED_ACTIVITY_ID, "guided_practice", "A"), answers: {} },
      IDEMPOTENCY_KEY,
    ],
    [
      "unknown selected option",
      makeEnvelope(GUIDED_ACTIVITY_ID, "guided_practice", "E"),
      IDEMPOTENCY_KEY,
    ],
    [
      "mismatched raw part",
      {
        ...makeEnvelope(GUIDED_ACTIVITY_ID, "guided_practice", "A"),
        parts: [{ partId: "selectedOptionId", rawAnswer: "B" }],
      },
      IDEMPOTENCY_KEY,
    ],
    [
      "extra outer field",
      { ...makeEnvelope(GUIDED_ACTIVITY_ID, "guided_practice", "A"), learnerId: LEARNER_ID },
      IDEMPOTENCY_KEY,
    ],
    [
      "extra answer field",
      {
        ...makeEnvelope(GUIDED_ACTIVITY_ID, "guided_practice", "A"),
        answers: { selectedOptionId: "A", score: 1 },
      },
      IDEMPOTENCY_KEY,
    ],
    [
      "extra part field",
      {
        ...makeEnvelope(GUIDED_ACTIVITY_ID, "guided_practice", "A"),
        parts: [{ partId: "selectedOptionId", rawAnswer: "A", isCorrect: true }],
      },
      IDEMPOTENCY_KEY,
    ],
    [
      "nonpositive attempt",
      { ...makeEnvelope(GUIDED_ACTIVITY_ID, "guided_practice", "A"), attemptNumber: 0 },
      IDEMPOTENCY_KEY,
    ],
    [
      "noninteger attempt",
      { ...makeEnvelope(GUIDED_ACTIVITY_ID, "guided_practice", "A"), attemptNumber: 1.5 },
      IDEMPOTENCY_KEY,
    ],
    [
      "invalid timestamp",
      { ...makeEnvelope(GUIDED_ACTIVITY_ID, "guided_practice", "A"), submittedAt: "not-a-date" },
      IDEMPOTENCY_KEY,
    ],
  ] as const)("rejects %s before the Convex mutation", async (_label, body, key) => {
    const { POST } =
      await import("@/app/api/precalc/activities/precalculus-topic-1-2-quadratic-negative-rate-interval/submissions/route");

    const response = await POST(makeRequest(body, key));

    expect(response.status).toBe(400);
    expect(mocks.fetchInternalMutation).not.toHaveBeenCalled();
  });

  it("rejects malformed JSON before the Convex mutation", async () => {
    const { POST } =
      await import("@/app/api/precalc/activities/precalculus-topic-1-2-quadratic-negative-rate-interval/submissions/route");
    const request = new Request(
      "http://localhost/api/precalc/activities/precalculus-topic-1-2-quadratic-negative-rate-interval/submissions",
      {
        method: "POST",
        headers: { "content-type": "application/json", "Idempotency-Key": IDEMPOTENCY_KEY },
        body: "{",
      },
    );

    const response = await POST(request);

    expect(response.status).toBe(400);
    expect(mocks.fetchInternalMutation).not.toHaveBeenCalled();
  });

  it("returns 409 only for the exact idempotency conflict sentinel", async () => {
    const { POST } =
      await import("@/app/api/precalc/activities/precalculus-topic-1-2-quadratic-negative-rate-interval/submissions/route");
    const submissionData = makeEnvelope(
      INDEPENDENT_ACTIVITY_ID,
      "independent_practice",
      expectedAnswer(2),
    );
    mocks.fetchInternalMutation.mockRejectedValueOnce(new Error("idempotency_conflict"));

    const response = await POST(makeRequest(submissionData));

    expect(response.status).toBe(409);
    await expect(response.json()).resolves.toStrictEqual({
      error: "Idempotency key was already used for a different submission",
    });
  });

  it.each([
    ["extra result field", { ...SERVER_RESULT, hidden: true }],
    ["blank submission ID", { ...SERVER_RESULT, submissionId: " " }],
    ["invalid score", { ...SERVER_RESULT, score: 2 }],
    ["invalid maximum score", { ...SERVER_RESULT, maxScore: 0 }],
    ["nonpositive ordinal", { ...SERVER_RESULT, attemptOrdinal: 0 }],
    ["noninteger ordinal", { ...SERVER_RESULT, attemptOrdinal: 1.5 }],
    ["invalid feedback", { ...SERVER_RESULT, feedback: 1 }],
  ] as const)("returns a safe 500 for %s", async (_label, result) => {
    const { POST } =
      await import("@/app/api/precalc/activities/precalculus-topic-1-2-quadratic-negative-rate-interval/submissions/route");
    const submissionData = makeEnvelope(GUIDED_ACTIVITY_ID, "guided_practice", expectedAnswer(1));
    mocks.fetchInternalMutation.mockResolvedValueOnce(result);

    const response = await POST(makeRequest(submissionData));

    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toStrictEqual({
      error: "Unable to create Topic 1.2 quadratic negative-rate interval practice submission",
    });
  });

  it("returns safe 500 responses for auth and non-conflict mutation errors", async () => {
    const { POST } =
      await import("@/app/api/precalc/activities/precalculus-topic-1-2-quadratic-negative-rate-interval/submissions/route");
    const submissionData = makeEnvelope(GUIDED_ACTIVITY_ID, "guided_practice", expectedAnswer(1));

    mocks.requirePrecalcStudent.mockRejectedValueOnce(new Error("secret auth detail"));
    const authError = await POST(makeRequest(submissionData));
    expect(authError.status).toBe(500);
    await expect(authError.text()).resolves.not.toContain("secret auth detail");

    mocks.fetchInternalMutation.mockRejectedValueOnce(new Error("secret backend detail"));
    const mutationError = await POST(makeRequest(submissionData));
    expect(mutationError.status).toBe(500);
    await expect(mutationError.text()).resolves.not.toContain("secret backend detail");
  });
});
