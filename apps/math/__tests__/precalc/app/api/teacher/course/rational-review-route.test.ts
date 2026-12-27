import { beforeEach, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ claims: vi.fn(), mutate: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireTeacherRequestClaims: mocks.claims }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalMutation: mocks.mutate,
  fetchInternalQuery: async () => [{ courseKey: "precalc", status: "active" }],
  internal: {
    auth: { listCourseAccess: "access" },
    precalc: { course: { gradeResponse: "gradeResponse" } },
  },
}));
import { POST } from "@/app/api/precalc/teacher/course/route";

const grade = { responseId: "response", score: 1, maxScore: 3, feedback: "Check your factors." };
function request(fields: Record<string, unknown>) {
  return POST(
    new Request("http://local.test/api/precalc/teacher/course", {
      method: "POST",
      body: JSON.stringify({ action: "gradeResponse", ...grade, ...fields }),
    }),
  );
}
beforeEach(() => {
  vi.clearAllMocks();
  mocks.claims.mockResolvedValue({ sub: "teacher" });
});
it.each(["restrictions", "cancellation", "zeros"])(
  "passes %s and the signed-in teacher to the grade writer",
  async (rationalReview) => {
    expect((await request({ rationalReview })).status).toBe(200);
    expect(mocks.mutate).toHaveBeenCalledWith("gradeResponse", {
      ...grade,
      teacherId: "teacher",
      rationalReview,
    });
  },
);
it("passes a regrade without a selection", async () => {
  expect((await request({ score: 3 })).status).toBe(200);
  expect(mocks.mutate).toHaveBeenCalledWith("gradeResponse", {
    ...grade,
    score: 3,
    teacherId: "teacher",
  });
});
it.each([
  { rationalReview: "other" },
  { rationalReview: "zeros", score: 3 },
  { rationalReview: "zeros", score: 4 },
])("rejects an invalid review before the write", async (fields) => {
  expect((await request(fields)).status).toBe(400);
  expect(mocks.mutate).not.toHaveBeenCalled();
});

it("gets the original exit ticket from the lesson on the server", async () => {
  expect((await request({ writtenReview: "4.1", prompt: "edited" })).status).toBe(200);
  expect(mocks.mutate).toHaveBeenCalledWith("gradeResponse", {
    ...grade,
    teacherId: "teacher",
    writtenReview: { topic: "4.1", prompt: expect.stringContaining("Exit Ticket") },
  });
});
it.each([
  { writtenReview: "1.8" },
  { writtenReview: "1.99" },
  { writtenReview: "4.1", score: 3 },
  { writtenReview: "4.1", rationalReview: "zeros" },
])("rejects incompatible suggestions", async (fields) => {
  expect((await request(fields)).status).toBe(400);
  expect(mocks.mutate).not.toHaveBeenCalled();
});
