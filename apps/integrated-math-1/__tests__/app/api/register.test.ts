import { beforeEach, expect, it, vi } from "vitest";
import { POST } from "@/app/api/auth/register/route";

const mutate = vi.hoisted(() => vi.fn());
vi.mock("@/lib/convex/server", () => ({
  fetchInternalMutation: mutate,
  internal: {
    auth: { ensureProfileByUsername: "profile", upsertCredentialByUsername: "credential" },
  },
}));
vi.mock("@math-platform/core-auth", () => ({
  hashPassword: vi.fn(),
  generatePasswordSalt: vi.fn(),
  PASSWORD_HASH_ITERATIONS: 1,
}));
const submit = () =>
  POST(
    new Request("http://localhost/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ username: " account ", password: crypto.randomUUID() }),
    }),
  );
beforeEach(() => {
  mutate.mockReset();
});
it("preserves existing accounts and makes no credential change", async () => {
  mutate.mockResolvedValueOnce({ ok: true, created: false });
  expect((await submit()).status).toBe(409);
  expect(mutate).toHaveBeenCalledTimes(1);
});
it("only registers a new student and checks the save result", async () => {
  for (const ok of [false, true]) {
    mutate.mockResolvedValueOnce({ ok: true, created: true }).mockResolvedValueOnce({ ok });
    expect((await submit()).status).toBe(ok ? 200 : 500);
    expect(mutate).toHaveBeenLastCalledWith(
      "credential",
      expect.objectContaining({ username: "account", role: "student", isActive: true }),
    );
  }
});
