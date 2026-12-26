import { beforeEach, describe, expect, it, vi } from "vitest";
import { redirect } from "next/navigation";

const { mockRequireTeacherSessionClaims, mockFetchInternalQuery } = vi.hoisted(() => ({
  mockRequireTeacherSessionClaims: vi.fn(),
  mockFetchInternalQuery: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  redirect: vi.fn((path: string) => {
    throw new Error(`NEXT_REDIRECT:${path}`);
  }),
}));

vi.mock("@/lib/auth/server", () => ({
  requireTeacherSessionClaims: mockRequireTeacherSessionClaims,
}));

vi.mock("@/lib/convex/server", async () => {
  const actual = await vi.importActual<typeof import("@/lib/convex/server")>("@/lib/convex/server");
  return {
    ...actual,
    fetchInternalQuery: mockFetchInternalQuery,
    internal: {
      teacher: {
        getTeacherCourseOverviewData: "internal.teacher.getTeacherCourseOverviewData",
      },
    },
  };
});

const { default: CourseGradebookPage } = await import("../../../../app/teacher/gradebook/page");

describe("CourseGradebookPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRequireTeacherSessionClaims.mockResolvedValue({
      sub: "teacher_profile_1",
      username: "teacher_one",
      role: "teacher",
      iat: 1,
      exp: 2,
    });
    mockFetchInternalQuery.mockResolvedValue({ rows: [], units: [] });
  });

  it("redirects unauthenticated users to login", async () => {
    mockRequireTeacherSessionClaims.mockRejectedValue(
      new Error("NEXT_REDIRECT:/auth/login?redirect=/teacher/gradebook"),
    );

    await expect(CourseGradebookPage()).rejects.toThrow(
      "NEXT_REDIRECT:/auth/login?redirect=/teacher/gradebook",
    );
    expect(mockRequireTeacherSessionClaims).toHaveBeenCalledWith("/teacher/gradebook");
  });

  it("loads the course overview from an internal teacher query", async () => {
    const page = await CourseGradebookPage();

    expect(page).toBeDefined();
    expect(mockFetchInternalQuery).toHaveBeenCalledWith(
      "internal.teacher.getTeacherCourseOverviewData",
      {
        userId: "teacher_profile_1",
      },
    );
  });

  it("includes every assigned overview group and stops on a lost teacher session", async () => {
    const first = {
      rows: [{ studentId: "a" }],
      units: [{ unitNumber: 1 }],
      groups: [["b"], ["c"]],
    };
    mockFetchInternalQuery
      .mockResolvedValueOnce(first)
      .mockResolvedValueOnce({ rows: [{ studentId: "b" }] })
      .mockResolvedValueOnce({ rows: [{ studentId: "c" }] });
    const page = await CourseGradebookPage();
    expect(mockFetchInternalQuery).toHaveBeenCalledTimes(3);
    expect(mockFetchInternalQuery).toHaveBeenLastCalledWith(
      "internal.teacher.getTeacherCourseOverviewData",
      { userId: "teacher_profile_1", studentIds: ["c"] },
    );
    expect(JSON.stringify(page)).toContain('"studentId":"c"');
    expect(page.type).not.toBe("main");
    expect(page.props.className).toContain("teacher-gradebook");
    mockFetchInternalQuery.mockResolvedValueOnce(first).mockResolvedValueOnce(null);
    await expect(CourseGradebookPage()).rejects.toThrow("NEXT_REDIRECT:/teacher");
  });

  it("starts the remaining roster reads together and keeps group order", async () => {
    mockFetchInternalQuery
      .mockResolvedValueOnce({ lessons: [], units: [], rows: [], groups: [["a"], ["b"]] })
      .mockImplementationOnce(async () => {
        await Promise.resolve();
        expect(mockFetchInternalQuery).toHaveBeenCalledTimes(3);
        return { rows: [{ studentId: "first-group" }] };
      })
      .mockResolvedValueOnce({ rows: [{ studentId: "later-group" }] });
    const page = await CourseGradebookPage();
    const data = JSON.stringify(page);
    expect(data.indexOf("first-group")).toBeGreaterThan(-1);
    expect(data.indexOf("first-group")).toBeLessThan(data.indexOf("later-group"));
  });

  it("returns teachers to the dashboard when the gradebook payload is unavailable", async () => {
    mockFetchInternalQuery.mockResolvedValue(null);

    await expect(CourseGradebookPage()).rejects.toThrow("NEXT_REDIRECT:/teacher");
    expect(redirect).toHaveBeenCalledWith("/teacher");
  });

  it("stops after a denied group without starting later batches", async () => {
    mockFetchInternalQuery
      .mockResolvedValueOnce({
        rows: [],
        lessons: [],
        units: [],
        groups: [["a"], ["b"], ["c"], ["d"], ["e"]],
      })
      .mockResolvedValueOnce(null)
      .mockResolvedValue({ rows: [] });
    await expect(CourseGradebookPage()).rejects.toThrow("NEXT_REDIRECT:/teacher");
    expect(mockFetchInternalQuery).toHaveBeenCalledTimes(4);
  });
});
