import { readFileSync } from "node:fs";
import { expect, it, vi } from "vitest";
import { GET } from "@/app/api/teacher/curriculum-review/route";

const auth = vi.hoisted(() => ({ verify: vi.fn(), credential: vi.fn() }));
vi.mock("@math-platform/core-auth", async (original) => ({
  ...(await original<typeof import("@math-platform/core-auth")>()),
  SESSION_COOKIE_NAME: "session",
  getAuthJwtSecret: vi.fn(),
  verifySessionToken: auth.verify,
}));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: auth.credential,
  internal: { auth: { getCredentialByUsername: "credential" } },
}));

function download(role?: string, isActive = true) {
  const claims = { role, sub: "test", username: "test", organizationId: "school" };
  auth.verify.mockResolvedValue(claims);
  auth.credential.mockResolvedValue({ ...claims, profileId: claims.sub, isActive });
  return GET(
    new Request("https://school.test/api/teacher/curriculum-review", {
      headers: role ? { cookie: "session=test" } : {},
    }),
  );
}

it.each([
  [undefined, false, 401],
  ["student", true, 403],
  ["parent", true, 403],
  ["teacher", false, 401],
] as const)("keeps the keys private for %s with active status %s", async (role, active, status) => {
  const response = await download(role, active);
  expect(response.status).toBe(status);
  expect(response.headers.has("Content-Disposition")).toBe(false);
  expect((await response.text()).includes('id="data"')).toBe(false);
});

it.each(["teacher", "admin"])("gives an active %s the original offline report", async (role) => {
  const response = await download(role);
  expect(response.status).toBe(200);
  expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  expect(response.headers.get("Content-Disposition")).toBe(
    'attachment; filename="hs-curriculum-review.html"',
  );
  expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
  const original = readFileSync("../../outputs/hs-curriculum-review.html");
  expect(original.equals(Buffer.from(await response.arrayBuffer()))).toBe(true);
});
