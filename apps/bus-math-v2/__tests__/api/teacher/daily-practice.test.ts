import { expect, it, vi, afterEach } from "vitest";
import { POST, GET } from "@/app/api/teacher/srs/route";
const { auth, read, write } = vi.hoisted(() => ({
  auth: vi.fn(async (): Promise<Response | { sub: string }> => ({ sub: "teacher" })),
  read: vi.fn(async () => ({ students: [] })),
  write: vi.fn(async () => ({ success: true, affectedCount: 2 })),
}));
vi.mock("@/lib/auth/server", () => ({ requireActiveTeacherRequestClaims: auth }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalMutation: write,
  fetchInternalQuery: read,
  internal: {
    srs: {
      assignDailyPractice: "assign",
      resetStudentCard: "reset",
      bumpFamilyPriority: "bump",
      getClassSrsHealth: "health",
      getStrugglingStudents: "students",
      getWeakFamilies: "topics",
    },
  },
}));
const url = "https://example.test/api/teacher/srs";
const action = (action: string, problemFamilyId = "normal-balance") =>
  POST(
    new Request(url, {
      method: "POST",
      body: JSON.stringify({
        action,
        problemFamilyId,
        classId: "mine",
        studentId: "learner",
        userId: "other",
      }),
    }),
  );
afterEach(() => vi.clearAllMocks());
it.each(["assign", "bump", "reset"])(
  "accepts %s only for the two available topics",
  async (name) => {
    for (const value of ["accounting-equation", "other"]) {
      expect((await action(name, value)).status).toBe(400);
    }
    expect(write).not.toHaveBeenCalled();
    for (const problemFamilyId of ["normal-balance", "classification"]) {
      expect((await action(name, problemFamilyId)).status).toBe(200);
      expect(write).toHaveBeenCalledWith(name, {
        userId: "teacher",
        problemFamilyId,
        ...(name === "reset" ? { studentId: "learner" } : { classId: "mine" }),
      });
    }
  },
);
it("checks access and keeps a failed assignment out of the counts", async () => {
  auth.mockResolvedValueOnce(new Response(null, { status: 401 }));
  expect((await action("assign")).status).toBe(401);
  expect(write).not.toHaveBeenCalled();
  write.mockRejectedValueOnce(new Error("Unauthorized"));
  expect((await action("assign")).status).toBe(403);
});
it("uses one server clock for both summaries", async () => {
  const response = await GET(new Request(url + "?classId=mine"));
  expect(response.status).toBe(200);
  expect(read).toHaveBeenCalledWith("health", {
    userId: "teacher",
    classId: "mine",
    now: expect.any(Number),
  });
  expect(read.mock.calls[0]).toEqual(["health", read.mock.calls.at(-1)?.at(1)]);
});
