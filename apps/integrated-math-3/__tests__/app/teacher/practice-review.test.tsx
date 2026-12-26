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
  classHealth: { totalActiveStudents: 1, practicedToday: 0, avgStabilityDays: 3.5, totalCards: 2 },
  overdueLoad: { totalOverdue: 1, perStudent: [{ studentId: "s1", overdueCount: 1 }] },
  streaks: [],
  misconceptions: [],
  strugglingStudents: [
    {
      studentId: "s1",
      displayName: "Taylor",
      overdueCount: 1,
      avgStabilityDays: 3.5,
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
    expect(mocks.push).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Show class" }));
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
  it("uses days for card stability and percentages only for actual retention and proficiency", async () => {
    await open();
    expect(screen.getAllByText("3.5 days")).toHaveLength(2);
    expect(screen.getByText("25%")).toBeVisible();
    expect(screen.getByText("10%")).toBeVisible();
    expect(screen.queryByText("350%")).toBeNull();
  });

  it("distinguishes an empty class from a class with no overdue practice", async () => {
    mocks.query.mockResolvedValueOnce({
      ...data,
      classHealth: { ...data.classHealth, totalActiveStudents: 0, totalCards: 0 },
      overdueLoad: { totalOverdue: 0, perStudent: [] },
      strugglingStudents: [],
      weakObjectives: [],
    });
    await open();
    expect(screen.getByText("No practice data yet.")).toBeVisible();
    expect(screen.queryByText(/on track|strong understanding|flagged|days|0%/i)).toBeNull();
    expect(screen.getByRole("combobox")).toBeVisible();
  });

  it("keeps completed sessions visible without cards or a named streak", async () => {
    mocks.query.mockResolvedValueOnce({
      ...data,
      classHealth: {
        totalActiveStudents: 0,
        totalCards: 0,
        practicedToday: 1,
        avgStabilityDays: 0,
      },
      overdueLoad: { totalOverdue: 0, perStudent: [] },
      strugglingStudents: [],
      weakObjectives: [],
    });
    await open();
    expect(screen.getByText("1 practiced today")).toBeVisible();
    expect(screen.queryByText(/No practice data yet|flagged|days/i)).toBeNull();
  });

  it("offers one retry and keeps class selection when every panel fails", async () => {
    mocks.query.mockResolvedValueOnce({
      ...data,
      classHealth: null,
      overdueLoad: null,
      streaks: null,
      strugglingStudents: null,
      weakObjectives: null,
      misconceptions: null,
    });
    await open();
    expect(screen.getByRole("combobox")).toHaveValue("b");
    expect(screen.getByRole("button", { name: "Try again" })).toBeVisible();
    expect(screen.queryByText(/no classes|unavailable|No practice data yet|flagged/i)).toBeNull();
  });

  it("keeps review links for students without overdue practice without flagging them", async () => {
    mocks.query.mockResolvedValueOnce({
      ...data,
      overdueLoad: { totalOverdue: 0, perStudent: [{ studentId: "s1", overdueCount: 0 }] },
      strugglingStudents: [{ ...data.strugglingStudents[0], overdueCount: 0 }],
      weakObjectives: [],
    });
    await open();
    expect(screen.getByText("No students flagged.")).toBeVisible();
    expect(screen.getByRole("link", { name: /Taylor/ })).toBeVisible();
    expect(
      screen.queryByText(
        /on track|strong understanding|need attention|urgency|weak:|Lowest memory strength|No practice data yet/i,
      ),
    ).toBeNull();
  });

  it.each(["weakObjectives", "misconceptions", "strugglingStudents"])(
    "reports an unavailable %s panel and keeps sibling results",
    async (key) => {
      mocks.query.mockResolvedValueOnce({ ...data, [key]: null });
      await open();
      expect(screen.getByText("Could not load.")).toBeVisible();
      expect(screen.getByRole("button", { name: "Try again" })).toBeVisible();
      expect(screen.getByText("Class practice")).toBeVisible();
      expect(screen.getByText(key === "weakObjectives" ? "Taylor" : "F.IF.1")).toBeVisible();
    },
  );

  it("keeps historical evidence and reports errors even without current cards", async () => {
    mocks.query.mockResolvedValueOnce({
      ...data,
      classHealth: { ...data.classHealth, totalCards: 0 },
      weakObjectives: null,
      streaks: [{ studentId: "s1", displayName: "Taylor", streak: 2 }],
      strugglingStudents: [],
      misconceptions: [{ tag: "sign", count: 2, affectedObjectives: ["F.IF.1"] }],
    });
    await open();
    expect(screen.getByText("Taylor")).toBeVisible();
    expect(screen.getByText("2 total occurrences")).toBeVisible();
    expect(screen.getByText("Could not load.")).toBeVisible();
    expect(screen.queryByText(/No practice data yet|No students flagged/i)).toBeNull();
  });

  it("offers a retry after a query failure without disclosing internal details", async () => {
    mocks.query.mockRejectedValueOnce(new Error("database error"));
    await open();
    expect(screen.getByText("Could not load.")).toBeVisible();
    expect(screen.getByRole("button", { name: "Try again" })).toBeVisible();
    expect(screen.queryByText(/database error|no classes|unavailable/i)).toBeNull();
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
