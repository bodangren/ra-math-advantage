import { beforeEach, it, expect, vi } from "vitest";
import { PASSWORD_HASH_ITERATIONS } from "@math-platform/core-auth/constants";
import { hashPassword, verifyPassword } from "@math-platform/core-auth/session";
import { POST } from "@/app/api/teacher/reset-password/route";
const m = vi.hoisted(() => ({ auth: vi.fn(), mutate: vi.fn(), hashPassword: vi.fn() }));
vi.mock("@/lib/auth/passwords", () => ({ hashPassword: m.hashPassword }));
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
beforeEach(() => {
  vi.resetAllMocks();
  m.auth.mockResolvedValue({ sub: "teacher" });
  m.hashPassword.mockImplementation(
    (password: string, salt: string, count = PASSWORD_HASH_ITERATIONS) =>
      hashPassword(password, salt, count),
  );
});
it("only resets from a teacher session and returns no password on refusal", async () => {
  m.auth.mockResolvedValueOnce(new Response(null, { status: 403 }));
  expect((await POST(request())).status).toBe(403);
  expect(m.hashPassword.mock.calls.length).toBe(0);
  expect(m.mutate).not.toHaveBeenCalled();
  m.mutate.mockResolvedValueOnce({ ok: false });
  expect(await (await POST(request())).json()).not.toHaveProperty("password");
});
it("saves the verifier for the generated password after one server call", async () => {
  m.mutate.mockResolvedValueOnce({ ok: true });
  const response = await POST(request());
  expect(response.ok).toBe(true);
  expect(response.headers.get("cache-control")).toBe("no-store");
  const { password } = await response.json();
  expect(m.hashPassword.mock.calls.length).toBe(1);
  expect(m.mutate.mock.calls.length).toBe(1);
  const [input, salt] = m.hashPassword.mock.calls[0];
  const [mutation, args] = m.mutate.mock.calls[0];
  expect(mutation).toBe("reset");
  expect(args.teacherProfileId).toBe("teacher");
  expect(args.studentProfileId).toBe("s");
  expect(args.passwordHashIterations).toBe(PASSWORD_HASH_ITERATIONS);
  expect(input === password && salt === args.passwordSalt).toBe(true);
  expect(JSON.stringify(args).includes(password)).toBe(false);
  expect(
    await verifyPassword(password, {
      salt: args.passwordSalt,
      iterations: args.passwordHashIterations,
      passwordHash: args.passwordHash,
    }),
  ).toBe(true);
});
it("does not reset the account if the password service fails", async () => {
  m.hashPassword.mockRejectedValueOnce(new Error("internal details"));
  const result = await POST(request());
  expect(result.status).toBe(503);
  expect(await result.json()).not.toHaveProperty("password");
  expect(m.mutate.mock.calls.length).toBe(0);
});
