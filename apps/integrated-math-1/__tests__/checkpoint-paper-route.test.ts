import { expect, it, vi } from "vitest";
import { POST } from "@/app/api/teacher/checkpoint-paper/route";

const { auth, save } = vi.hoisted(() => ({ auth: vi.fn(), save: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireTeacherRequestClaims: auth }));
vi.mock("@/lib/convex/server", () => ({
  internal: { student: { reviewCheckpointPaper: "paper" } },
  fetchInternalMutation: save,
}));
it("uses the signed-in teacher for the paper result and never accepts client identity", async () => {
  const draft = { classId: "c", submissionId: "s", expectedAt: null, outcome: "retry" };
  const post = (fields = {}) =>
    POST(
      new Request("http://localhost/api/teacher/checkpoint-paper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...draft, ...fields }),
      }),
    );
  auth
    .mockResolvedValueOnce(new Response(null, { status: 403 }))
    .mockResolvedValue({ sub: "teacher" });
  expect((await post()).status).toBe(403);
  expect((await post({ teacherId: "bad" })).status).toBe(400);
  expect(save).not.toHaveBeenCalled();
  save.mockResolvedValueOnce(true);
  expect((await post()).status).toBe(204);
  expect(save).toHaveBeenCalledWith("paper", { ...draft, teacherId: "teacher" });
});
