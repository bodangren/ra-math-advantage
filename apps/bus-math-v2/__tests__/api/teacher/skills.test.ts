import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { GET, POST } from "@/app/api/teacher/skills/route";
const { auth, mutate, query } = vi.hoisted(() => ({
  auth: vi.fn(),
  mutate: vi.fn(),
  query: vi.fn(),
}));
vi.mock("@/lib/auth/server", () => ({ requireActiveTeacherRequestClaims: auth }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalMutation: mutate,
  fetchInternalQuery: query,
  internal: { teacher: { recordSkillInstruction: "teach", getTeacherSkillSummary: "summary" } },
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
const read = (unit = "2") => GET(new Request("http://localhost/api/teacher/skills?unit=" + unit));
const roster = ["a", "b", "c", "d", "e", "f", "g"].map((id) => ({ id, enrolledAt: 1 }));
const skills = [
  {
    nodeId: body.nodeId,
    title: "Post entries",
    lesson: 1,
    teachingVersion: "v",
    revise: ["a"],
    missed: ["c"],
    unscored: ["b"],
    pending: [],
  },
];
const first = { roster, groups: [["f", "g"]], skills };
const next = {
  roster,
  groups: [],
  skills: [
    {
      ...skills[0],
      revise: [],
      missed: ["f"],
      unscored: ["g"],
      pending: [{ studentId: "f", pendingAttemptId: "attempt" }],
    },
  ],
};
it("combines all groups without exposing enrollment dates, questions or disabled instruction", async () => {
  query.mockResolvedValueOnce(structuredClone(first)).mockResolvedValueOnce(next);
  vi.stubEnv("BM2_SKILL_REVIEWS", "off");
  const result = await read();
  expect(result.headers.get("Cache-Control")).toBe("private, no-store");
  expect(await result.json()).toEqual({
    enabled: false,
    studentIds: roster.map((r) => r.id),
    skills: [
      {
        nodeId: body.nodeId,
        title: "Post entries",
        lesson: 1,
        revise: ["a"],
        missed: ["c", "f"],
        unscored: ["b", "g"],
        pending: next.skills[0].pending,
      },
    ],
  });
  const now = query.mock.calls[0][1].now;
  expect(now).toEqual(expect.any(Number));
  expect(query).toHaveBeenNthCalledWith(1, "summary", { teacherId: "assigned", unit: 2, now });
  expect(query).toHaveBeenNthCalledWith(2, "summary", {
    teacherId: "assigned",
    unit: 2,
    now,
    studentIds: ["f", "g"],
  });
});
it("shows current instruction and rejects invalid units and unauthorized reads", async () => {
  auth.mockResolvedValueOnce(new Response(null, { status: 403 }));
  expect((await read()).status).toBe(403);
  for (const unit of ["", "1.5", "9", "2&studentId=someone"])
    expect((await read(unit)).status).toBe(400);
  expect(query).not.toHaveBeenCalled();
  query.mockResolvedValueOnce(null).mockResolvedValueOnce({ ...first, groups: [] });
  expect((await read()).status).toBe(403);
  expect((await (await read()).json()).skills[0].teachingVersion).toBe("v");
});
it("withholds partial results after a transfer, curriculum change, or query failure", async () => {
  for (const change of [
    null,
    { ...next, roster: roster.slice(1) },
    { ...next, roster: roster.map((r) => ({ ...r, enrolledAt: 9 })) },
    { ...next, skills: [{ ...skills[0], teachingVersion: "old" }] },
    { ...next, skills: [] },
  ]) {
    query.mockResolvedValueOnce(structuredClone(first)).mockResolvedValueOnce(change);
    const result = await read();
    expect(result.status).toBe(409);
    expect(await result.json()).not.toHaveProperty("skills");
  }
  query.mockResolvedValueOnce(first).mockRejectedValueOnce(new Error("failure"));
  expect((await read()).status).toBe(503);
});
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
