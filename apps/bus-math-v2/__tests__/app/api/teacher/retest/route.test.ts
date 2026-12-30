import { beforeEach, expect, it, vi } from "vitest";
import { POST } from "@/app/api/teacher/retest/route";

const { auth, mutate } = vi.hoisted(() => ({ auth: vi.fn(), mutate: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireActiveTeacherRequestClaims: auth }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalMutation: mutate,
  internal: { activities: { grantRetest: "grant" } },
}));

const part = { studentId: "student", lessonId: "test", submissionId: "answer" };
const post = (body: unknown = part) =>
  POST(new Request("http://local.test", { method: "POST", body: JSON.stringify(body) }));
beforeEach(() => {
  vi.resetAllMocks();
  auth.mockResolvedValue({ sub: "teacher" });
  mutate.mockResolvedValue("open");
});
it("accepts the server identity and one submitted result", async () => {
  expect(await (await post()).json()).toEqual({ retestOpen: true });
  expect(mutate).toHaveBeenCalledWith("grant", { ...part, teacherId: "teacher" });
});
it("rejects extra authority fields and student callers", async () => {
  expect((await post({ ...part, teacherId: "teacher" })).status).toBe(400);
  auth.mockResolvedValue(new Response(null, { status: 403 }));
  expect((await post()).status).toBe(403);
  expect(mutate).not.toHaveBeenCalled();
});
it.each([
  ["forbidden", 403],
  ["pending", 409],
  ["stale", 409],
])("handles %s", async (reason, status) => {
  mutate.mockResolvedValue(reason);
  expect((await post()).status).toBe(status);
});
