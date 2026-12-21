import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { GET, POST } from "@/app/api/skills/route";
const { student, teacher, query, mutate } = vi.hoisted(() => ({
  student: vi.fn(),
  teacher: vi.fn(),
  query: vi.fn(),
  mutate: vi.fn(),
}));
vi.mock("@/lib/auth/server", () => ({
  requireActiveStudentRequestClaims: student,
  requireActiveTeacherRequestClaims: teacher,
}));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalMutation: mutate,
  fetchInternalQuery: query,
  internal: { student: { recordSkillReview: "review", getSkillProgress: "progress" } },
}));
beforeEach(() => {
  vi.resetAllMocks();
  student.mockResolvedValue({ sub: "me" });
  teacher.mockResolvedValue({ sub: "teacher" });
  query.mockResolvedValue({ skills: [], enabled: false });
  vi.stubEnv("BM2_SKILL_REVIEWS", "off");
});
afterEach(() => vi.unstubAllEnvs());
const base = "http://localhost/api/skills";
const body = { nodeId: "math.bm2.skill.1.3", ordinal: 1, choice: 1 };
const post = (extra = {}) =>
  POST(new Request(base, { method: "POST", body: JSON.stringify({ ...body, ...extra }) }));
it("keeps student reports private and ignores client settings", async () => {
  const result = await GET(new Request(base + "?unit=4&enabled=true"));
  expect(result.headers.get("Cache-Control")).toContain("no-store");
  expect(query).toHaveBeenCalledWith("progress", {
    studentId: "me",
    unit: 4,
    enabled: false,
    now: expect.any(Number),
  });
  expect((await GET(new Request(base + "?unit=9"))).status).toBe(400);
  expect((await post()).status).toBe(403);
  expect(mutate).not.toHaveBeenCalled();
});
it("requires a teacher session and an assigned student for a named report", async () => {
  teacher.mockResolvedValueOnce(new Response(null, { status: 401 }));
  const request = new Request(base + "?unit=4&studentId=other");
  expect((await GET(request)).status).toBe(401);
  expect(query).not.toHaveBeenCalled();
  query.mockResolvedValueOnce(null);
  expect((await GET(request)).status).toBe(403);
  expect(query).toHaveBeenCalledWith(
    "progress",
    expect.objectContaining({ teacherId: "teacher", studentId: "other" }),
  );
});
it("accepts only a choice and exact review identity", async () => {
  vi.stubEnv("BM2_SKILL_REVIEWS", "enabled");
  student.mockResolvedValueOnce(new Response(null, { status: 403 }));
  expect((await post()).status).toBe(403);
  for (const extra of [
    { choice: 4 },
    { correct: true },
    { ordinal: 0 },
    { studentId: "other" },
    { score: 1 },
  ]) {
    expect((await post(extra)).status).toBe(400);
  }
  expect(mutate).not.toHaveBeenCalled();
  mutate
    .mockResolvedValueOnce(null)
    .mockResolvedValueOnce({ correct: false, explanation: "Recheck the amount." });
  expect((await post()).status).toBe(409);
  expect(await (await post()).json()).toEqual({
    correct: false,
    explanation: "Recheck the amount.",
  });
  expect(mutate).toHaveBeenLastCalledWith("review", { ...body, studentId: "me" });
});
