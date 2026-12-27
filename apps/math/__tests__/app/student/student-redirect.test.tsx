import { describe, it, expect, vi } from "vitest";

const mockRedirect = vi.fn();
vi.mock("next/navigation", () => ({ redirect: mockRedirect }));

describe("app/student/page.tsx", () => {
  it("redirects to /student/dashboard when rendered", async () => {
    const { default: StudentPage } = await import("@/app/student/page");
    StudentPage();
    expect(mockRedirect).toHaveBeenCalledWith("/student/dashboard");
  });
});

const requireStudent = vi.hoisted(() => vi.fn().mockResolvedValue({ sub: "student" }));
vi.mock("@/lib/auth/server", () => ({ requireStudentSessionClaims: requireStudent }));
vi.mock("@/lib/convex/server", () => ({
  internal: {},
  fetchInternalQuery: vi.fn(),
  fetchInternalMutation: vi.fn(),
}));

describe("Student page destinations", () => {
  it.each([
    ["dashboard", () => import("@/app/student/dashboard/page")],
    ["practice", () => import("@/app/student/[course]/practice/page")],
    ["knowledge-state", () => import("@/app/student/[course]/knowledge-state/page")],
    ["study/flashcards", () => import("@/app/student/[course]/study/flashcards/page")],
    ["study/review", () => import("@/app/student/[course]/study/review/page")],
    ["study/speed-round", () => import("@/app/student/[course]/study/speed-round/page")],
    ["study/matching", () => import("@/app/student/[course]/study/matching/page")],
  ] as const)("requests the actual student path for %s", async (path, load) => {
    const { default: page } = await load();
    requireStudent.mockRejectedValueOnce(new Error("Sign in"));
    await expect(page({ params: Promise.resolve({ course: "im3" }) })).rejects.toThrow("Sign in");
    expect(requireStudent).toHaveBeenLastCalledWith(
      (path === "dashboard" ? "/student/" : "/student/im3/") + path,
    );
  });
});

vi.mock("@/lib/courses/catalog", () => import("@/__tests__/fixtures/course-catalog"));
