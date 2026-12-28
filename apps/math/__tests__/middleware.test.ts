import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextResponse } from "next/server";

const mockVerifySessionToken = vi.fn();
const mockGetAuthJwtSecret = vi.fn(() => "test-secret");

vi.mock("@math-platform/core-auth", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@math-platform/core-auth")>()),
  verifySessionToken: mockVerifySessionToken,
  SESSION_COOKIE_NAME: "bm_session",
  getAuthJwtSecret: mockGetAuthJwtSecret,
}));

vi.mock("next/server", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next/server")>();
  return {
    ...actual,
    NextResponse: {
      next: vi.fn(() => ({ type: "next" })),
      redirect: vi.fn((url: string | URL) => ({ type: "redirect", url: url.toString() })),
      json: vi.fn((body: unknown, init?: { status?: number }) => ({
        type: "json",
        body,
        status: init?.status ?? 200,
      })),
    },
  };
});

function makeRequest(pathname: string, cookieHeader?: string) {
  return {
    nextUrl: { pathname },
    url: `http://localhost${pathname}`,
    headers: {
      get: (name: string) => (name.toLowerCase() === "cookie" ? (cookieHeader ?? null) : null),
    },
  } as unknown as import("next/server").NextRequest;
}

describe("middleware", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("passes through non-matching routes unchanged", async () => {
    const { middleware } = await import("@/middleware");
    const res = await middleware(makeRequest("/"));
    expect(res).toEqual({ type: "next" });
  });

  it("passes through other dev routes unchanged", async () => {
    const { middleware } = await import("@/middleware");
    const res = await middleware(makeRequest("/dev/other"));
    expect(res).toEqual({ type: "next" });
  });

  it.each([
    ["/student/dashboard", ""],
    ["/student/im3/practice", ""],
    ["/student/im3/knowledge-state", ""],
    ["/student/im3/study", ""],
    ["/student/im3/study/flashcards", ""],
    ["/student/im3/study/review", ""],
    ["/student/im3/study/matching", "?module=4"],
    ["/student/im3/study/speed-round", "?module=2"],
    ["/student/im3/study/practice-tests", ""],
    ["/student/im3/study/practice-tests/3", ""],
    ["/student/im3/lesson/module-1-lesson-1", "?phase=5"],
    ["/student/im3/lesson/module-1-lesson-1", "?review=12"],
  ])(
    "keeps the requested page and selection for %s before the student layout runs",
    async (path, query) => {
      const { middleware } = await import("@/middleware");
      const request = makeRequest(path);
      const result = await middleware({
        ...request,
        url: request.url + query + (query ? "&" : "?") + "redirect=/teacher/dashboard&other=value",
      } as typeof request);
      expect(result).toEqual({
        type: "redirect",
        url: "http://localhost/auth/login?" + new URLSearchParams({ redirect: path + query }),
      });
    },
  );

  const guided =
    "math.precalc.skill.1.6.determine-polynomial-end-behavior-from-equations-guided_practice";
  const question = "skill=math.us-hs.skill.add-subtract-and-multiply-radicals&form=2";
  it.each([
    ["im1/prerequisites", "lesson=module-1-lesson-5&checkpoint=1"],
    ["im2/prerequisites", "pair=230-655"],
    ["im3/prerequisites", question + "&pair=681-786"],
    ["im3/prerequisites", "pair=49-741"],
    ["im3/prerequisites", "pair=1005-840&review=11"],
    ["im3/prerequisites", question],
    ["im3/practice/skills", question],
    ["im3/practice/skills", "topics=1"],
    ["precalc/prerequisites", "pair=52-929"],
    ["precalc/prerequisites", "pair=745-860&from=929"],
  ])("keeps a practice destination through sign-in for %s with %s", async (route, query) => {
    const { middleware } = await import("@/middleware");
    const path = "/student/" + route;
    const request = makeRequest(path);
    const response = await middleware({
      ...request,
      url: request.url + "?" + query + "&_rsc=a&redirect=/teacher/dashboard",
    } as typeof request);
    expect(response).toEqual({
      type: "redirect",
      url: "http://localhost/auth/login?" + new URLSearchParams({ redirect: path + "?" + query }),
    });
  });
  it.each([
    "pair=52-929&pair=860-929",
    "pair=../teacher",
    "lesson=module-7-lesson-6",
    "skill=unknown&form=2",
  ])("drops an invalid AP return %s", async (query) => {
    const { middleware } = await import("@/middleware");
    const request = makeRequest("/student/precalc/prerequisites");
    const response = await middleware({
      ...request,
      url: request.url + "?" + query,
    } as typeof request);
    expect(response).toEqual({
      type: "redirect",
      url:
        "http://localhost/auth/login?" +
        new URLSearchParams({ redirect: request.nextUrl.pathname }),
    });
  });
  const independent =
    "math.precalc.skill.1.4.determine-end-behavior-from-leading-term-independent_practice";
  it.each([
    ["1.4", "exercise=" + guided, "exercise=" + guided],
    ["1-4-polynomial-functions-rates", "exercise=" + guided, "exercise=" + guided],
    ["1.4/checks/868", "exercise=" + independent, "exercise=" + independent],
    ["1.4/checks/868", "from=878&exercise=" + independent, "from=878"],
    ["3.3/checks/912", "from=3.13", "from=3.13"],
    ["3.3/checks/912", "from=3.14", ""],
    ["3.3/checks/912", "from=3.13&from=3.13", ""],
    ["1.4/checks/868", "exercise=" + guided, ""],
    ["1.4/checks/868", "from=913", ""],
    ["1.4", "exercise=" + guided + "&exercise=" + guided, ""],
    ["1.4", "exercise=//elsewhere.example", ""],
    ["1.6", "exercise=" + guided, ""],
  ])("keeps only a matching AP practice origin for %s?%s", async (slug, query, expected) => {
    mockVerifySessionToken.mockResolvedValue(null);
    const { middleware } = await import("@/middleware");
    const path = "/student/precalc/lesson/" + slug;
    for (const cookie of [undefined, "bm_session=expired"]) {
      const request = makeRequest(path, cookie);
      const response = await middleware({
        ...request,
        url: request.url + "?" + query + "&redirect=/teacher/dashboard&_rsc=invalid",
      } as typeof request);
      expect(response).toEqual({
        type: "redirect",
        url:
          "http://localhost/auth/login?" +
          new URLSearchParams({ redirect: path + (expected ? "?" + expected : "") }),
      });
    }
  });

  it.each(["review=0", "review=1&review=2", "review=100", "review=01"])(
    "omits an invalid IM3 review selection %s",
    async (query) => {
      const { middleware } = await import("@/middleware");
      const path = "/student/im3/lesson/module-1-lesson-1";
      const request = makeRequest(path);
      expect(
        await middleware({ ...request, url: request.url + "?" + query } as typeof request),
      ).toEqual({
        type: "redirect",
        url: "http://localhost/auth/login?" + new URLSearchParams({ redirect: path }),
      });
    },
  );

  it("keeps a signed-in AP check under the student guard", async () => {
    mockVerifySessionToken.mockResolvedValue({ role: "student" });
    const { middleware } = await import("@/middleware");
    expect(
      await middleware(
        makeRequest("/student/precalc/lesson/3.3/checks/912", "bm_session=valid-token"),
      ),
    ).toEqual({ type: "next" });
  });

  it("leaves the active student and role checks on a signed-in study page", async () => {
    mockVerifySessionToken.mockResolvedValue({ role: "student" });
    const { middleware } = await import("@/middleware");
    expect(
      await middleware(
        makeRequest("/student/im3/study/practice-tests/7", "bm_session=valid-token"),
      ),
    ).toEqual({ type: "next" });
  });

  it("drops invalid module selections on expired study visits", async () => {
    mockVerifySessionToken.mockResolvedValue(null);
    const { middleware } = await import("@/middleware");
    const request = makeRequest("/student/im3/study/matching", "bm_session=expired");
    const res = await middleware({
      ...request,
      url: request.url + "?module=none",
    } as typeof request);
    expect(res).toEqual({
      type: "redirect",
      url: "http://localhost/auth/login?redirect=%2Fstudent%2Fim3%2Fstudy%2Fmatching",
    });
  });

  it.each([undefined, "bm_session=expired", "bm_session=%E0%A4"])(
    "returns a signed-out student to the requested lesson with cookie %s",
    async (cookie) => {
      mockVerifySessionToken.mockResolvedValue(null);
      const { middleware } = await import("@/middleware");
      const request = makeRequest("/student/im3/lesson/module-2-lesson-1", cookie);
      const response = await middleware({
        ...request,
        url: request.url + "?redirect=/teacher/gradebook&other=value",
      } as typeof request);
      expect(response).toEqual({
        type: "redirect",
        url: "http://localhost/auth/login?redirect=%2Fstudent%2Fim3%2Flesson%2Fmodule-2-lesson-1",
      });
      if (cookie === "bm_session=expired") {
        expect(mockVerifySessionToken).toHaveBeenCalledWith("expired", "test-secret");
      } else {
        expect(mockVerifySessionToken).not.toHaveBeenCalled();
      }
    },
  );

  it.each(["teacher", "admin"])(
    "routes a signed-in %s to the same read-only lesson before the student layout",
    async (role) => {
      mockVerifySessionToken.mockResolvedValue({ sub: "p1", role });
      const { middleware } = await import("@/middleware");
      const request = makeRequest("/student/im3/lesson/module-1.2", "bm_session=valid-token");
      const response = await middleware({
        ...request,
        url: request.url + "?phase=4&redirect=/student/im3/practice",
      } as typeof request);
      expect(response).toEqual({
        type: "redirect",
        url: "http://localhost/teacher/im3/lesson/module-1.2",
      });
    },
  );

  it.each(["student", "parent"])(
    "leaves role and active account checks to the student lesson guards for a signed-in %s",
    async (role) => {
      mockVerifySessionToken.mockResolvedValue({ sub: "p1", role });
      const { middleware } = await import("@/middleware");
      expect(
        await middleware(
          makeRequest("/student/im3/lesson/module-2-lesson-1", "bm_session=valid-token"),
        ),
      ).toEqual({ type: "next" });
      expect(mockVerifySessionToken).toHaveBeenCalledWith("valid-token", "test-secret");
    },
  );

  it.each([
    "/student/im3/lesson/",
    "/student/im3/lesson/first/second",
    "/student/im3/lesson/%2e%2e",
    "/student/im3/lesson/..",
    "/student/im3/lesson/one%3Fredirect=two",
    "/student/im3/lesson/one\r\n",
    "/teacher/im3/lesson/module-2-lesson-1",
    "/auth/login",
  ])("does not create a lesson redirect for %j", async (path) => {
    const { middleware } = await import("@/middleware");
    expect(await middleware(makeRequest(path))).toEqual({ type: "next" });
    expect(NextResponse.redirect).not.toHaveBeenCalled();
    expect(mockVerifySessionToken).not.toHaveBeenCalled();
  });

  it("redirects to login when no cookie is present on dev component-approval route", async () => {
    const { middleware } = await import("@/middleware");
    const res = await middleware(makeRequest("/dev/component-approval"));
    expect(NextResponse.redirect).toHaveBeenCalled();
    expect(res).toEqual({
      type: "redirect",
      url: "http://localhost/auth/login?redirect=%2Fdev%2Fcomponent-approval",
    });
  });

  it("redirects to login when token is invalid", async () => {
    mockVerifySessionToken.mockResolvedValue(null);
    const { middleware } = await import("@/middleware");
    const res = await middleware(makeRequest("/dev/component-approval", "bm_session=bad-token"));
    expect(mockVerifySessionToken).toHaveBeenCalledWith("bad-token", "test-secret");
    expect(NextResponse.redirect).toHaveBeenCalled();
    expect(res).toEqual({
      type: "redirect",
      url: "http://localhost/auth/login?redirect=%2Fdev%2Fcomponent-approval",
    });
  });

  it("returns 403 when user is not an admin", async () => {
    mockVerifySessionToken.mockResolvedValue({
      sub: "p1",
      username: "alice",
      role: "teacher",
      iat: 1,
      exp: 9999999999,
    });
    const { middleware } = await import("@/middleware");
    const res = await middleware(makeRequest("/dev/component-approval", "bm_session=valid-token"));
    expect(NextResponse.json).toHaveBeenCalledWith(
      { error: "Forbidden: Admin access required" },
      { status: 403 },
    );
    expect(res).toEqual({
      type: "json",
      body: { error: "Forbidden: Admin access required" },
      status: 403,
    });
  });

  it("allows access when user is an admin", async () => {
    mockVerifySessionToken.mockResolvedValue({
      sub: "p1",
      username: "admin",
      role: "admin",
      iat: 1,
      exp: 9999999999,
    });
    const { middleware } = await import("@/middleware");
    const res = await middleware(
      makeRequest("/dev/component-approval/subpage", "bm_session=valid-token"),
    );
    expect(res).toEqual({ type: "next" });
  });
});

describe("middleware config", () => {
  it("preserves student bookmarks and protects the approval area", async () => {
    const { config } = await import("@/middleware");
    expect(config.matcher).toEqual(["/dev/component-approval/:path*", "/student/:path*"]);
  });
});
