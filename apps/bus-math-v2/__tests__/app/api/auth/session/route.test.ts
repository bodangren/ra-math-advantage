import { beforeEach, expect, it, vi } from "vitest";
const { set, query, verify } = vi.hoisted(() => ({
  set: vi.fn(),
  query: vi.fn(),
  verify: vi.fn(),
}));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => ({ value: "session" }), set }),
}));
vi.mock("@/lib/auth/session", () => ({ verifySessionToken: verify }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: query,
  internal: {
    auth: { getCredentialByUsername: "auth" },
    activities: { getProfileById: "profile" },
  },
}));
import { GET } from "@/app/api/auth/session/route";

const identity = { username: "learner", role: "student", organizationId: "school" };
const credential = { ...identity, profileId: "p", updatedAt: 1530 };
beforeEach(() => {
  vi.clearAllMocks();
  verify.mockResolvedValue({
    ...identity,
    sub: "p",
    iat: 1,
    exp: 20000,
    credentialUpdatedAt: 1530,
  });
  query.mockImplementation(async (name) =>
    name === "auth" ? credential : { ...identity, id: "p" },
  );
});
it("keeps a current session and reads an older session issued after the last update", async () => {
  expect((await (await GET()).json()).authenticated).toBe(true);
  verify.mockResolvedValue({ ...identity, sub: "p", iat: 2, exp: 20000 });
  expect((await (await GET()).json()).authenticated).toBe(true);
  expect(set).not.toHaveBeenCalled();
});
it.each([null, { ...credential, updatedAt: 1531 }, { ...credential, organizationId: "elsewhere" }])(
  "expires inactive or superseded sessions",
  async (row) => {
    query.mockResolvedValueOnce(row);
    expect(await (await GET()).json()).toEqual({ authenticated: false });
    expect(set).toHaveBeenCalledWith(
      "bm_session",
      "",
      expect.objectContaining({ expires: new Date(0) }),
    );
  },
);
it("rejects an old token issued before a reset", async () => {
  verify.mockResolvedValue({ ...identity, sub: "p", iat: 1, exp: 20000 });
  query.mockResolvedValueOnce({ ...credential, updatedAt: 2010 });
  expect(await (await GET()).json()).toEqual({ authenticated: false });
  expect(set).toHaveBeenCalledTimes(2);
  expect(set).toHaveBeenCalledWith("bm-signin", "", { path: "/", maxAge: 0 });
});
it("leaves the cookie alone during an outage", async () => {
  query.mockRejectedValueOnce(new Error("service unavailable"));
  expect((await GET()).status).toBe(503);
  expect(set).not.toHaveBeenCalled();
});

it("retires a demo session in production", async () => {
  vi.stubEnv("VERCEL_ENV", "production");
  try {
    verify.mockResolvedValue({ ...identity, username: "demo_teacher", sub: "p", iat: 2 });
    query.mockResolvedValue({ ...credential, username: "demo_teacher", id: "p" });
    expect(await (await GET()).json()).toEqual({ authenticated: false });
    expect(set).toHaveBeenCalledTimes(2);
    expect(set).toHaveBeenCalledWith("bm-signin", "", { path: "/", maxAge: 0 });
  } finally {
    vi.unstubAllEnvs();
  }
});
