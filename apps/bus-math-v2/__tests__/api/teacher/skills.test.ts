import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { POST } from "@/app/api/teacher/skills/route";
const { auth, mutate } = vi.hoisted(() => ({ auth: vi.fn(), mutate: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireActiveTeacherRequestClaims: auth }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalMutation: mutate,
  internal: { teacher: { recordSkillInstruction: "teach" } },
}));
const body = { nodeId: "math.bm2.skill.2.1", studentIds: ["one", "two"], version: "published" };
const post = (extra = {}) =>
  POST(
    new Request("http://localhost/api/teacher/skills", {
      method: "POST",
      body: JSON.stringify({ ...body, ...extra }),
    }),
  );
beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("BM2_SKILL_REVIEWS", "enabled");
  auth.mockResolvedValue({ sub: "assigned" });
});
afterEach(() => vi.unstubAllEnvs());
it("accepts only an authenticated teacher and the selected students, skill and version", async () => {
  auth.mockResolvedValueOnce(new Response(null, { status: 403 }));
  expect((await post()).status).toBe(403);
  for (const invalid of [
    { studentIds: [] },
    { studentIds: ["one", "one"] },
    { version: "" },
    { teacherId: "other" },
    { taughtAt: 1 },
    { score: 10 },
  ])
    expect((await post(invalid)).status).toBe(400);
  vi.stubEnv("BM2_SKILL_REVIEWS", "off");
  expect((await post()).status).toBe(403);
  expect(mutate).not.toHaveBeenCalled();
});
it("passes the server actor and handles stale records and failures", async () => {
  mutate
    .mockResolvedValueOnce({ recorded: 2 })
    .mockResolvedValueOnce(null)
    .mockRejectedValueOnce(new Error("unavailable"));
  expect(await (await post()).json()).toEqual({ recorded: 2 });
  expect(mutate).toHaveBeenCalledWith("teach", { ...body, teacherId: "assigned" });
  expect((await post()).status).toBe(409);
  expect((await post()).status).toBe(503);
});
