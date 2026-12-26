import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { notFound, redirect } from "next/navigation";

const { mockRequireTeacherSessionClaims, mockFetchInternalQuery } = vi.hoisted(() => ({
  mockRequireTeacherSessionClaims: vi.fn(),
  mockFetchInternalQuery: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
  redirect: vi.fn((path: string) => {
    throw new Error(`NEXT_REDIRECT:${path}`);
  }),
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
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
        getTeacherGradebookData: "internal.teacher.getTeacherGradebookData",
      },
    },
  };
});

const { default: UnitGradebookPage } =
  await import("../../../../../app/teacher/units/[unitNumber]/page");

describe("UnitGradebookPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchInternalQuery.mockReset();
    mockRequireTeacherSessionClaims.mockResolvedValue({
      sub: "teacher_profile_1",
      username: "teacher_one",
      role: "teacher",
      iat: 1,
      exp: 2,
    });
    mockFetchInternalQuery.mockResolvedValue({ rows: [], lessons: [] });
  });

  it("returns notFound for an invalid unit number", async () => {
    await expect(
      UnitGradebookPage({
        params: Promise.resolve({ unitNumber: "abc" }),
      }),
    ).rejects.toThrow("NEXT_NOT_FOUND");
    expect(notFound).toHaveBeenCalled();
  });

  it("loads the unit gradebook from an internal teacher query", async () => {
    const page = await UnitGradebookPage({
      params: Promise.resolve({ unitNumber: "2" }),
    });

    expect(page).toBeDefined();
    expect(mockFetchInternalQuery).toHaveBeenCalledWith(
      "internal.teacher.getTeacherGradebookData",
      {
        userId: "teacher_profile_1",
        unitNumber: 2,
      },
    );
  });

  it("joins all assigned groups before showing a unit and stops if access changes", async () => {
    const load = () => UnitGradebookPage({ params: Promise.resolve({ unitNumber: "2" }) });
    const first = { rows: [{ studentId: "one" }], lessons: [], groups: [["two"], ["three"]] };
    mockFetchInternalQuery
      .mockResolvedValueOnce(first)
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [{ studentId: "three" }] });
    const page = await load();
    expect(mockFetchInternalQuery).toHaveBeenCalledTimes(3);
    expect(mockFetchInternalQuery).toHaveBeenLastCalledWith(
      "internal.teacher.getTeacherGradebookData",
      { userId: "teacher_profile_1", unitNumber: 2, studentIds: ["three"] },
    );
    expect(JSON.stringify(page)).toContain('"studentId":"three"');
    expect(first.rows).toHaveLength(1);
    mockFetchInternalQuery.mockResolvedValueOnce(first).mockResolvedValueOnce(null);
    await expect(load()).rejects.toThrow("NEXT_REDIRECT:/teacher");
  });

  it("labels unit 9 as the capstone on the gradebook page", async () => {
    const page = await UnitGradebookPage({
      params: Promise.resolve({ unitNumber: "9" }),
    });

    const { container } = render(page);
    expect(container.querySelector(".teacher-gradebook")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Course Gradebook" })).toHaveClass("print:hidden");
    expect(screen.queryByRole("main")).toBeNull();

    expect(screen.getByRole("heading", { name: "Capstone — Gradebook" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Capstone gradebook" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Unit 9 — Gradebook" })).not.toBeInTheDocument();
  });

  it("redirects unauthenticated users to login", async () => {
    mockRequireTeacherSessionClaims.mockRejectedValue(
      new Error("NEXT_REDIRECT:/auth/login?redirect=/teacher/units/2"),
    );

    await expect(
      UnitGradebookPage({
        params: Promise.resolve({ unitNumber: "2" }),
      }),
    ).rejects.toThrow("NEXT_REDIRECT:/auth/login?redirect=/teacher/units/2");
    expect(mockRequireTeacherSessionClaims).toHaveBeenCalledWith("/teacher/units/2");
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
    const page = await UnitGradebookPage({ params: Promise.resolve({ unitNumber: "2" }) });
    const data = JSON.stringify(page);
    expect(data.indexOf("first-group")).toBeGreaterThan(-1);
    expect(data.indexOf("first-group")).toBeLessThan(data.indexOf("later-group"));
  });

  it("returns teachers to the dashboard when unit gradebook data is unavailable", async () => {
    mockFetchInternalQuery.mockResolvedValue(null);

    await expect(
      UnitGradebookPage({
        params: Promise.resolve({ unitNumber: "2" }),
      }),
    ).rejects.toThrow("NEXT_REDIRECT:/teacher");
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
    await expect(
      UnitGradebookPage({ params: Promise.resolve({ unitNumber: "2" }) }),
    ).rejects.toThrow("NEXT_REDIRECT:/teacher");
    expect(mockFetchInternalQuery).toHaveBeenCalledTimes(4);
  });
});
