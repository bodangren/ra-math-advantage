import { it, expect, vi } from "vitest";
import { POST } from "@/app/api/teacher/reset-password/route";
const m = vi.hoisted(() => ({ auth: vi.fn(), mutate: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireTeacherRequestClaims: m.auth }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalMutation: m.mutate,
  internal: { auth: { resetStudentPassword: "reset" } },
}));
const request = () =>
  new Request("https://school.test/api/teacher/reset-password", {
    method: "POST",
    headers: { origin: "https://school.test", "content-type": "application/json" },
    body: JSON.stringify({ studentId: "s" }),
  });
it("only resets from a teacher session and returns no password on refusal", async () => {
  m.auth
    .mockResolvedValueOnce(new Response(null, { status: 403 }))
    .mockResolvedValue({ sub: "teacher" });
  expect((await POST(request())).status).toBe(403);
  expect(m.mutate).not.toHaveBeenCalled();
  m.mutate.mockResolvedValueOnce({ ok: false }).mockResolvedValueOnce({ ok: true });
  expect(await (await POST(request())).json()).not.toHaveProperty("password");
  expect((await POST(request())).ok).toBe(true);
  expect(m.mutate).toHaveBeenCalledWith(
    "reset",
    expect.objectContaining({
      teacherProfileId: "teacher",
      studentProfileId: "s",
      passwordHash: expect.any(String),
    }),
  );
});
