import { beforeEach, describe, it, expect, vi } from "vitest";

const { auth, mutate } = vi.hoisted(() => ({ auth: vi.fn(), mutate: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireActiveTeacherRequestClaims: auth }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalMutation: mutate,
  internal: { activities: { finalizeWorkbook: "grade", recordWorkbookDefense: "defense" } },
}));
const { POST } = await import("@/app/api/teacher/workbook-grades/route");

function submit(body: unknown) {
  return POST(
    new Request("http://localhost/api/teacher/workbook-grades", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  );
}
const approval = { attemptId: "attempt", decision: "approve" };
describe("teacher workbook decisions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    auth.mockResolvedValue({ sub: "teacher", role: "teacher" });
  });
  it("uses the teacher session and rejects a score supplied for approval", async () => {
    expect((await submit({ ...approval, score: 100 })).status).toBe(400);
    expect((await submit({ ...approval, teacherId: "other" })).status).toBe(400);
    expect(mutate).not.toHaveBeenCalled();
    mutate.mockResolvedValue({
      success: true,
      review: { status: "final", score: 3, maxScore: 5, decision: "approve" },
    });
    const response = await submit(approval);
    expect(response.status).toBe(200);
    expect(mutate).toHaveBeenCalledWith("grade", { ...approval, teacherId: "teacher" });
    expect(await response.json()).toMatchObject({ review: { score: 3, status: "final" } });
  });
  it("limits optional student feedback and keeps an explicit request to clear it", async () => {
    for (const studentFeedback of [null, 1, "x".repeat(501)]) {
      expect((await submit({ ...approval, studentFeedback })).status).toBe(400);
    }
    expect(mutate).not.toHaveBeenCalled();
    mutate.mockResolvedValue({ success: true, review: { status: "final" } });
    for (const decision of [
      { ...approval, studentFeedback: "x".repeat(500) },
      { ...approval, decision: "override", score: 2, expectedRevision: 1, studentFeedback: "  " },
    ]) {
      expect((await submit(decision)).status).toBe(200);
      expect(mutate).toHaveBeenLastCalledWith("grade", {
        ...decision,
        studentFeedback: decision.studentFeedback.trim(),
        teacherId: "teacher",
      });
    }
  });
  it("accepts a correction by criterion and rejects ambiguous decisions", async () => {
    const criteria = [{ id: "cost", points: 1, missingEvidence: false }];
    const correction = {
      attemptId: "attempt",
      decision: "override",
      expectedRevision: 2,
      studentFeedback: "Check the sum.",
      criteria,
    };
    for (const bad of [
      { score: 1 },
      { criteria: [] },
      { criteria: [{ ...criteria[0], id: "" }] },
      { expectedRevision: -1 },
      { expectedRevision: 1.5 },
      { decision: "approve" },
    ]) {
      expect((await submit({ ...correction, ...bad })).status).toBe(400);
    }
    expect(mutate).not.toHaveBeenCalled();
    mutate.mockResolvedValue({ success: true, review: { status: "final", score: 1 } });
    expect((await submit(correction)).status).toBe(200);
    expect(mutate).toHaveBeenCalledWith("grade", { ...correction, teacherId: "teacher" });
  });
  it("preserves access and review errors", async () => {
    auth.mockResolvedValueOnce(new Response(null, { status: 403 }));
    expect((await submit(approval)).status).toBe(403);
    expect(mutate).not.toHaveBeenCalled();
    for (const [error, status] of [
      ["forbidden", 403],
      ["invalid_score", 400],
      ["conflict", 409],
      ["no_proposal", 409],
    ]) {
      mutate.mockResolvedValueOnce({ error });
      expect((await submit({ ...approval, decision: "override", score: 4 })).status).toBe(status);
    }
  });
});

it("records only a teacher observation and rejects injected grade and identity fields", async () => {
  const { POST: observe } = await import("@/app/api/teacher/workbook-grades/defense/route");
  const body = {
    attemptId: "attempt",
    outcome: "met",
    feedback: "You explained the risk.",
    expectedRevision: 0,
  };
  const post = (changes: Record<string, unknown> = {}) =>
    observe(
      new Request("http://localhost/api/teacher/workbook-grades/defense", {
        method: "POST",
        body: JSON.stringify({ ...body, ...changes }),
      }),
    );
  vi.clearAllMocks();
  auth
    .mockResolvedValueOnce(new Response(null, { status: 403 }))
    .mockResolvedValue({ sub: "teacher" });
  expect((await post()).status).toBe(403);
  for (const invalid of [
    { outcome: "planned" },
    { feedback: " " },
    { feedback: "x".repeat(501) },
    { score: 5 },
    { teacherId: "other" },
    { expectedRevision: -1 },
  ]) {
    expect((await post(invalid)).status).toBe(400);
  }
  expect(mutate).not.toHaveBeenCalled();
  mutate.mockResolvedValueOnce({ success: true });
  expect((await post()).status).toBe(200);
  expect(mutate).toHaveBeenCalledWith("defense", { ...body, teacherId: "teacher" });
  for (const [error, status] of [
    ["forbidden", 403],
    ["conflict", 409],
    ["invalid_feedback", 400],
  ]) {
    mutate.mockResolvedValueOnce({ error });
    expect((await post()).status).toBe(status);
  }
});
