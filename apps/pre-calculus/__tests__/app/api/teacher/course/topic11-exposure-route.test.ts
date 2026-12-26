import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ claims: vi.fn(), mutate: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireTeacherRequestClaims: mocks.claims }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalMutation: mocks.mutate,
  internal: {
    learningEvidence: {
      submitTopic11TeacherSubmission: "topic11TeacherSubmission",
      submitDashboardTeacherSubmission: "dashboardTeacherSubmission",
    },
    course: {},
  },
}));

import { POST } from "@/app/api/teacher/course/route";

function request(body: unknown) {
  return new Request("http://local.test/api/teacher/course", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe.each([
  ["recordTopic11Exposure", "topic11TeacherSubmission"],
  ["recordPracticeExposure", "dashboardTeacherSubmission"],
])("%s teacher exposure route", (action, writer) => {
  const payload = { action, classId: "class", studentId: "student", submissionId: "submission" };
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.claims.mockResolvedValue({ sub: "teacher" });
    mocks.mutate.mockResolvedValue({
      persisted: true,
      masteryApplied: false,
      kstApplied: false,
      delivery: "new",
      decision: {
        idempotency: "new",
        exposureState: "introduced",
        eligible: false,
        reason: "teacher_led",
        masteryBearing: false,
      },
    });
  });

  it("uses the session teacher and passes only stored identity fields", async () => {
    const response = await POST(request(payload));
    expect(response.status).toBe(200);
    expect(mocks.mutate).toHaveBeenCalledWith(writer, {
      teacherId: "teacher",
      learnerId: "student",
      classId: "class",
      submissionId: "submission",
    });
    expect(await response.json()).toEqual({ delivery: "new" });
  });

  it.each([401, 403])("stops before mutation when the session check returns %i", async (status) => {
    mocks.claims.mockResolvedValueOnce(new Response(null, { status }));
    const response = await POST(request(payload));
    expect(response.status).toBe(status);
    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it.each([
    { trusted: true },
    { teacherId: "other" },
    { skillId: "skill" },
    { nodeId: "node" },
    { occurredAt: 1234 },
    { submittedAt: 1234 },
    { score: 1 },
    { studentId: "" },
    { classId: " " },
    { submissionId: undefined },
  ])("rejects client trust fields and invalid identifiers %j", async (extra) => {
    const response = await POST(request({ ...payload, ...extra }));
    expect(response.status).toBe(400);
    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it("does not expose a server authorization reason", async () => {
    mocks.mutate.mockResolvedValueOnce({ accepted: false, reason: "submission_not_found" });
    const response = await POST(request(payload));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: "Could not complete this action. Check the selected class, student, and lesson.",
    });
  });

  it.each([
    {},
    {
      persisted: true,
      masteryApplied: true,
      kstApplied: false,
      delivery: "new",
      decision: {
        idempotency: "new",
        exposureState: "introduced",
        eligible: false,
        reason: "teacher_led",
        masteryBearing: false,
      },
    },
    {
      persisted: true,
      masteryApplied: false,
      kstApplied: false,
      delivery: "new",
      decision: {
        idempotency: "new",
        exposureState: "introduced",
        eligible: false,
        reason: "teacher_led",
        masteryBearing: false,
      },
      privateReason: "do not expose",
    },
    {
      persisted: true,
      masteryApplied: false,
      kstApplied: false,
      delivery: "new",
      decision: {
        idempotency: "conflict",
        exposureState: "introduced",
        eligible: false,
        reason: "teacher_led",
        masteryBearing: false,
      },
    },
    {
      persisted: false,
      masteryApplied: false,
      kstApplied: false,
      delivery: "new",
      decision: {
        idempotency: "new",
        exposureState: "introduced",
        eligible: false,
        reason: "teacher_led",
        masteryBearing: false,
      },
    },
    {
      persisted: true,
      masteryApplied: false,
      kstApplied: false,
      delivery: "new",
      decision: {
        idempotency: "new",
        exposureState: "awaiting_teacher_exposure",
        eligible: false,
        reason: "node_not_enabled",
        masteryBearing: false,
      },
    },
  ])("rejects a malformed teacher result without exposing it", async (result) => {
    mocks.mutate.mockResolvedValueOnce(result);
    const response = await POST(request(payload));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: "Could not complete this action. Check the selected class, student, and lesson.",
    });
  });

  it("returns the exact replay receipt", async () => {
    mocks.mutate.mockResolvedValueOnce({
      persisted: false,
      masteryApplied: false,
      kstApplied: false,
      delivery: "replay",
      decision: {
        idempotency: "replay",
        exposureState: "introduced",
        eligible: false,
        reason: "teacher_led",
        masteryBearing: false,
      },
    });
    const response = await POST(request(payload));
    expect(response.status).toBe(200);
    expect(mocks.mutate).toHaveBeenCalledWith(writer, {
      teacherId: "teacher",
      learnerId: "student",
      classId: "class",
      submissionId: "submission",
    });
    expect(await response.json()).toEqual({ delivery: "replay" });
  });
});

it("distinguishes an unknown school username from a failed class update", async () => {
  mocks.claims.mockResolvedValue({ sub: "teacher" });
  const form = { action: "enrollStudent", classId: "c", username: "missing" };
  mocks.mutate
    .mockResolvedValueOnce("student_not_found")
    .mockRejectedValueOnce(new Error("private"));
  const missing = await POST(request(form));
  expect(missing.status).toBe(400);
  expect(await missing.json()).toEqual({ error: "No student has this username." });
  const denied = await POST(request(form));
  expect(denied.status).toBe(400);
  expect(await denied.json()).toEqual({
    error: "Could not enroll the student. Check the class and try again.",
  });
});
