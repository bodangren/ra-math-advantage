import { beforeEach, expect, it, vi } from "vitest";
import { POST } from "@/app/api/users/join-class/route";
const m = vi.hoisted(() => ({ auth: vi.fn(), mutate: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireStudentRequestClaims: m.auth }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalMutation: m.mutate,
  internal: { auth: { joinClass: "join" } },
}));
const post = (body: unknown, origin = "https://school.test") =>
  POST(
    new Request("https://school.test/api/users/join-class", {
      method: "POST",
      headers: { origin, "content-type": "application/json" },
      body: JSON.stringify(body),
    }),
  );
beforeEach(() => {
  vi.resetAllMocks();
  m.auth.mockResolvedValue({ sub: "student", role: "student" });
});

it("joins only the signed-in student and returns the class", async () => {
  m.mutate.mockResolvedValueOnce({ ok: true, className: "Period 1", courseKey: "im2" });
  const response = await post({ code: " ABCD3479 " });
  expect(await response.json()).toEqual({ className: "Period 1", courseKey: "im2" });
  expect(m.mutate).toHaveBeenCalledWith("join", { studentProfileId: "student", code: "ABCD3479" });
  m.mutate.mockResolvedValueOnce({ ok: false });
  expect((await post({ code: "ABCD3479" })).status).toBe(409);
  m.mutate.mockRejectedValueOnce(new Error("internal details"));
  const failed = await post({ code: "ABCD3479" });
  expect(failed.status).toBe(503);
  expect(await failed.text()).not.toContain("internal details");
});

it("refuses other roles, other sites and invalid input before the change", async () => {
  m.auth.mockResolvedValueOnce(new Response(null, { status: 403 }));
  expect((await post({ code: "ABCD3479" })).status).toBe(403);
  expect((await post({ code: "ABCD3479" }, "https://other.test")).status).toBe(403);
  for (const body of [null, {}, { code: " " }, { code: "A", studentProfileId: "other" }])
    expect((await post(body)).status).toBe(400);
  expect(m.mutate).not.toHaveBeenCalled();
});
