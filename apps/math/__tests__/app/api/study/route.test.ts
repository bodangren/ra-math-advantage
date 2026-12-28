import { expect, it, vi, beforeEach } from "vitest";
import { GLOSSARY } from "@/lib/study/glossary";
const { auth, read, write } = vi.hoisted(() => ({ auth: vi.fn(), read: vi.fn(), write: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireStudentRequestClaims: auth }));
const courses = vi.hoisted(() => vi.fn());
vi.mock("@/lib/courses/catalog", () => ({ enrolledCourses: courses }));
vi.mock("@/lib/convex/server", () => ({
  internal: { study: { getDueTerms: "due", processReview: "rate", recordStudySession: "finish" } },
  fetchInternalQuery: read,
  fetchInternalMutation: write,
}));
const request = (body: unknown, student = "student") =>
  new Request("http://localhost/api/study", {
    method: "POST",
    headers: { "content-type": "application/json", ...(student && { "x-lesson-user": student }) },
    body: JSON.stringify(body),
  });
const termSlug = GLOSSARY[0].slug;
const attemptId = crypto.randomUUID();
const rate = { termSlug, rating: "again", attemptId };
const session = {
  attemptId,
  activityType: "flashcards",
  moduleNumber: 1,
  results: { itemsSeen: 14, itemsCorrect: 14, itemsIncorrect: 0, durationSeconds: 4 },
};
beforeEach(() => {
  vi.resetAllMocks();
  auth.mockResolvedValue({ sub: "student" });
  courses.mockResolvedValue([{ courseKey: "im3" }]);
});
it.each(["first-student", ""])(
  "rejects a mismatched or missing study identity (%s)",
  async (owner) => {
    const { GET, POST } = await import("@/app/api/study/route");
    expect((await GET(request(null, owner))).status).toBe(401);
    for (const work of [rate, session]) expect((await POST(request(work, owner))).status).toBe(401);
    expect(read).not.toHaveBeenCalled();
    expect(write).not.toHaveBeenCalled();
  },
);
it("checks course access again before loading or saving IM3 study work", async () => {
  const { GET, POST } = await import("@/app/api/study/route");
  courses.mockResolvedValue([{ courseKey: "im2" }]);
  expect((await GET(request(null))).status).toBe(403);
  for (const work of [rate, session]) expect((await POST(request(work))).status).toBe(403);
  expect(courses).toHaveBeenCalledWith("student");
  expect(read).not.toHaveBeenCalled();
  expect(write).not.toHaveBeenCalled();
});
it("requires an active student for reads and writes", async () => {
  const { GET, POST } = await import("@/app/api/study/route");
  auth.mockResolvedValue(new Response("Forbidden", { status: 403 }));
  expect((await GET(request(null))).status).toBe(403);
  expect((await POST(request(rate))).status).toBe(403);
  expect(write).not.toHaveBeenCalled();
  expect(read).not.toHaveBeenCalled();
});
it("loads only due slugs and distinguishes unavailable reviews", async () => {
  const { GET } = await import("@/app/api/study/route");
  read
    .mockResolvedValueOnce([{ termSlug, fsrsState: {} }])
    .mockRejectedValueOnce(new Error("unavailable"));
  const res = await GET(request(null));
  expect(read).toHaveBeenCalledWith("due", { userId: "student" });
  expect(await res.json()).toEqual([termSlug]);
  expect((await GET(request(null))).status).toBe(500);
});
it("binds a rating and completed session to the signed-in student", async () => {
  const { POST } = await import("@/app/api/study/route");
  expect((await POST(request(rate))).status).toBe(200);
  expect(write).toHaveBeenCalledWith("rate", { ...rate, userId: "student" });
  expect((await POST(request(session))).status).toBe(200);
  expect(write).toHaveBeenCalledWith("finish", {
    attemptId,
    userId: "student",
    activityType: "flashcards",
    curriculumScope: { type: "module", moduleNumber: 1 },
    results: session.results,
  });
  write.mockRejectedValueOnce(new Error("offline"));
  expect((await POST(request(session))).status).toBe(500);
});
it.each([
  { ...rate, userId: "another" },
  { ...rate, masteryDelta: 1 },
  { ...rate, termSlug: "fake" },
  { ...rate, rating: "perfect" },
  { ...session, activityType: "practice_test" },
  { ...session, moduleNumber: 100 },
  { ...session, results: { ...session.results, itemsCorrect: 200 } },
])("rejects invalid or over-specified requests", async (body) => {
  const { POST } = await import("@/app/api/study/route");
  expect((await POST(request(body))).status).toBe(400);
  expect(write).not.toHaveBeenCalled();
});
it.each([
  { activityType: "matching", itemsSeen: 6, itemsCorrect: 6, itemsIncorrect: 3 },
  { activityType: "speed_round", itemsSeen: 12, itemsCorrect: 9, itemsIncorrect: 3 },
  { activityType: "srs_review", itemsSeen: 2, itemsCorrect: 1, itemsIncorrect: 1 },
])(
  "preserves $activityType results as separate study work",
  async ({ activityType, ...counts }) => {
    const { POST } = await import("@/app/api/study/route");
    const payload = { attemptId, activityType, results: { ...counts, durationSeconds: 50 } };
    expect((await POST(request(payload))).status).toBe(200);
    expect(write).toHaveBeenCalledWith("finish", {
      ...payload,
      userId: "student",
      curriculumScope: { type: "all_units" },
    });
  },
);
