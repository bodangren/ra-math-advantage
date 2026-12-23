import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import Review from "@/app/teacher/dashboard/srs/page";

const mocks = vi.hoisted(() => ({ session: vi.fn(), query: vi.fn(), push: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireTeacherSessionClaims: mocks.session }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: mocks.query,
  internal: { teacher: { getTeacherSrsDashboardData: "review" } },
}));
vi.mock("next/navigation", () => ({
  usePathname: () => "/teacher/dashboard/srs",
  useRouter: () => ({ push: mocks.push }),
  useSearchParams: () => new URLSearchParams("classId=b&view=all"),
}));

const data = {
  classes: [
    { id: "a", name: "First period" },
    { id: "b", name: "Second period" },
  ],
  currentClassId: "b",
  classHealth: { totalActiveStudents: 1, practicedToday: 0, avgRetention: 0.25, totalCards: 2 },
  overdueLoad: { totalOverdue: 1, perStudent: [{ studentId: "s1", overdueCount: 1 }] },
  streaks: [],
  misconceptions: [],
  strugglingStudents: [
    {
      studentId: "s1",
      displayName: "Taylor",
      overdueCount: 1,
      avgRetention: 0.25,
      weakestObjective: "Rate",
    },
  ],
  weakObjectives: [
    {
      objectiveId: "rate",
      standardCode: "F.IF.1",
      standardDescription: "Rate",
      proficientPercent: 10,
      avgRetention: 0.25,
      strugglingStudentCount: 1,
      priority: "essential",
    },
  ],
};
const open = async () => render(await Review({ searchParams: Promise.resolve({ classId: "b" }) }));

describe("Teacher practice review", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.session.mockResolvedValue({ sub: "teacher" });
    mocks.query.mockResolvedValue(data);
  });
  it("checks the teacher session before reading class data", async () => {
    mocks.session.mockRejectedValueOnce(new Error("redirect"));
    await expect(open()).rejects.toThrow("redirect");
    expect(mocks.query).not.toHaveBeenCalled();
  });
  it("switches classes in the review and keeps other search options", async () => {
    await open();
    expect(mocks.query).toHaveBeenCalledWith("review", { userId: "teacher", classId: "b" });
    const selector = screen.getByRole("combobox", { name: /select class/i });
    expect(selector).toHaveValue("b");
    fireEvent.change(selector, { target: { value: "a" } });
    expect(mocks.push).toHaveBeenCalledWith("/teacher/dashboard/srs?classId=a&view=all");
  });
  it("opens the selected student and gives no click cue on read-only objectives", async () => {
    await open();
    expect(screen.getByRole("heading", { level: 1, name: "Practice review" })).toBeVisible();
    expect(screen.queryByText(/\bSRS\b/i)).toBeNull();
    expect(screen.getByRole("link", { name: /Taylor/ })).toHaveAttribute(
      "href",
      "/teacher/students?id=s1",
    );
    expect(screen.getByText("F.IF.1").closest("tr")).not.toHaveClass("cursor-pointer");
  });
  it("provides a path to create a class", async () => {
    mocks.query.mockResolvedValueOnce({ ...data, classes: [], currentClassId: null });
    await open();
    expect(screen.getByRole("link", { name: /create a class/i })).toHaveAttribute(
      "href",
      "/teacher/classes",
    );
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(screen.queryByText("Taylor")).toBeNull();
  });
  it.each([null, { ...data, classes: [data.classes[0]] }])(
    "does not show records for a class outside the active list",
    async (result) => {
      mocks.query.mockResolvedValueOnce(result);
      await open();
      expect(screen.queryByText("Taylor")).toBeNull();
      expect(screen.getByRole("link", { name: /show my classes/i })).toHaveAttribute(
        "href",
        "/teacher/dashboard/srs",
      );
    },
  );
});
