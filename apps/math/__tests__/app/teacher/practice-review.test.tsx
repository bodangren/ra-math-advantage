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

// The server still sends memory and proficiency values. The page must not show them.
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

const reportStudentIds = ["s1", "s2", "s3", "s4"];
const first = {
  ...data,
  reportStudentIds,
  nextStart: 1,
  streaks: [{ studentId: "s1", displayName: "Taylor", streak: 2 }],
  misconceptions: [{ tag: "sign", count: 2, affectedObjectives: ["A"] }],
};
const last = {
  ...first,
  nextStart: null,
  classHealth: { totalCards: 6, avgStabilityDays: 1.5, practicedToday: 2, totalActiveStudents: 2 },
  overdueLoad: {
    totalOverdue: 4,
    perStudent: reportStudentIds.slice(1).map((studentId, i) => ({
      studentId,
      overdueCount: i === 0 ? 4 : 0,
    })),
  },
  streaks: [{ studentId: "s2", displayName: "Riley", streak: 7 }],
  strugglingStudents: [
    { ...data.strugglingStudents[0], studentId: "s2", displayName: "Riley", overdueCount: 4 },
  ],
  misconceptions: [{ tag: "sign", count: 5, affectedObjectives: ["A", "B"] }],
};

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
    expect(mocks.query).toHaveBeenCalledWith("review", {
      userId: "teacher",
      classId: "b",
      now: expect.any(Number),
      reportStart: 0,
    });
    const selector = screen.getByRole("combobox", { name: /select class/i });
    expect(selector).toHaveValue("b");
    fireEvent.change(selector, { target: { value: "a" } });
    expect(mocks.push).not.toHaveBeenCalled();
    expect(screen.queryByRole("link", { name: /Taylor/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Show class" }));
    expect(mocks.push).toHaveBeenCalledWith("/teacher/dashboard/srs?classId=a&view=all");
    expect(screen.queryByRole("link", { name: /Taylor/ })).toBeNull();
  });
  it("opens the selected student", async () => {
    await open();
    expect(screen.getByRole("heading", { level: 1, name: "Practice review" })).toBeVisible();
    expect(screen.getByText("Current class · Second period")).toBeVisible();
    expect(screen.queryByText(/\bSRS\b/i)).toBeNull();
    expect(screen.getByRole("link", { name: /Taylor/ })).toHaveAttribute(
      "href",
      "/teacher/students?id=s1&classId=b",
    );
  });
  it("uses one class and time, and adds the counts of the full report", async () => {
    mocks.query.mockResolvedValueOnce(first).mockResolvedValueOnce(last);
    render(await Review({ searchParams: Promise.resolve({}) }));
    const { now } = mocks.query.mock.calls[0][1];
    expect(mocks.query).toHaveBeenCalledTimes(2);
    expect(mocks.query).toHaveBeenLastCalledWith("review", {
      userId: "teacher",
      classId: "b",
      now,
      reportStart: 1,
    });
    expect(screen.getByText("2 practiced today")).toBeVisible();
    expect(screen.getByText("for 2 students").closest("article")).toHaveTextContent("5");
    expect(screen.getByText("7d")).toBeVisible();
    expect(screen.getAllByRole("link")[0]).toHaveAttribute(
      "href",
      "/teacher/students?id=s2&classId=b",
    );
    expect(screen.getByText("Showing 1 error type")).toBeVisible();
    expect(screen.getByText("7 recorded in total")).toBeVisible();
  });

  it("keeps healthy panels but never reports partial totals after a panel fails", async () => {
    mocks.query.mockResolvedValueOnce(first).mockResolvedValueOnce({
      ...last,
      misconceptions: null,
      classHealth: { ...last.classHealth, practicedToday: null },
    });
    await open();
    expect(screen.getByText("for 2 students")).toBeVisible();
    expect(screen.getAllByRole("button", { name: "Try again" })).toHaveLength(2);
    expect(screen.queryByText(/practiced today|recorded in total/)).toBeNull();
  });

  it("puts the most planned practice first across three groups before applying display limits", async () => {
    const roster = Array.from({ length: 12 }, (_, index) => "s" + (index + 1));
    for (const start of [0, 4, 8]) {
      const students = roster.slice(start, start + 4).map((studentId, index) => ({
        ...data.strugglingStudents[0],
        studentId,
        displayName: studentId,
        overdueCount: start + index + 1,
        streak: start + index + 1,
      }));
      mocks.query.mockResolvedValueOnce({
        ...data,
        reportStudentIds: roster,
        nextStart: start === 8 ? null : start + 4,
        classHealth: { ...data.classHealth, totalCards: 4, totalActiveStudents: 4 },
        overdueLoad: { totalOverdue: 4, perStudent: students },
        streaks: students,
        strugglingStudents: students,
      });
    }
    await open();
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(10);
    expect(links[0]).toHaveTextContent("s12");
    expect(links[9]).toHaveTextContent("s3");
    expect(screen.getAllByText(/^\d+d$/).map((node) => node.textContent)).toEqual([
      "12d",
      "11d",
      "10d",
      "9d",
      "8d",
    ]);
  });

  it.each([
    ["missing group", null],
    ["different class", { ...last, currentClassId: "a" }],
    ["changed roster", { ...last, reportStudentIds: [...reportStudentIds].reverse() }],
    ["missing roster", { ...last, reportStudentIds: undefined }],
    ["stalled cursor", { ...last, nextStart: 1 }],
    ["wrong student", { ...last, strugglingStudents: first.strugglingStudents }],
    ["incomplete group", { ...last, overdueLoad: { totalOverdue: 0, perStudent: [] } }],
  ])("discards the report and offers a retry for %s", async (_, group) => {
    mocks.query.mockResolvedValueOnce(first).mockResolvedValueOnce(group);
    await open();
    expect(screen.getByRole("button", { name: "Try again" })).toBeVisible();
    expect(screen.queryByText(/Taylor|Riley|No practice data yet/)).toBeNull();
  });
  it("states the plan and makes no statement about mastery, memory or urgency", async () => {
    const { container } = await open();
    expect(screen.getByText("card with a planned time before now")).toBeVisible();
    expect(container).not.toHaveTextContent(
      /overdue|weak|struggling|memory|retention|proficien|urgency|master|%|3\.5|F\.IF\.1/i,
    );
  });

  it("distinguishes an empty class from a class with no planned practice before now", async () => {
    mocks.query.mockResolvedValueOnce({
      ...data,
      reportStudentIds: [],
      nextStart: null,
      classHealth: { ...data.classHealth, totalActiveStudents: 0, totalCards: 0 },
      overdueLoad: { totalOverdue: 0, perStudent: [] },
      strugglingStudents: [],
      weakObjectives: [],
    });
    await open();
    expect(screen.getByText("No practice data yet.")).toBeVisible();
    expect(
      screen.queryByText(/on track|strong understanding|No student has a card|0%/i),
    ).toBeNull();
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
    expect(screen.queryByText(/No practice data yet|No student has a card/i)).toBeNull();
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
    expect(
      screen.queryByText(/no classes|unavailable|No practice data yet|No student has a card/i),
    ).toBeNull();
  });

  it("keeps review links for students who have no planned practice before now", async () => {
    mocks.query.mockResolvedValueOnce({
      ...data,
      overdueLoad: { totalOverdue: 0, perStudent: [{ studentId: "s1", overdueCount: 0 }] },
      strugglingStudents: [{ ...data.strugglingStudents[0], overdueCount: 0 }],
      weakObjectives: [],
    });
    await open();
    expect(screen.getByText("No student has a card with a planned time before now.")).toBeVisible();
    expect(screen.getByRole("link", { name: /Taylor/ })).toBeVisible();
    expect(
      screen.queryByText(
        /on track|strong understanding|need attention|urgency|weak:|Lowest memory strength|No practice data yet/i,
      ),
    ).toBeNull();
  });

  it.each(["misconceptions", "strugglingStudents"])(
    "reports an unavailable %s panel and keeps sibling results",
    async (key) => {
      mocks.query.mockResolvedValueOnce({ ...data, [key]: null });
      await open();
      expect(screen.getByText("Could not load.")).toBeVisible();
      expect(screen.getByRole("button", { name: "Try again" })).toBeVisible();
      expect(screen.getByText("Class practice")).toBeVisible();
      if (key === "misconceptions") expect(screen.getByText("Taylor")).toBeVisible();
      // Most wrong answers have no error type, so an empty list is not shown as "no errors".
      else expect(screen.queryByText("Types of error")).toBeNull();
    },
  );

  it("keeps historical evidence and reports errors even without current cards", async () => {
    mocks.query.mockResolvedValueOnce({
      ...data,
      classHealth: { ...data.classHealth, totalCards: 0 },
      streaks: [{ studentId: "s1", displayName: "Taylor", streak: 2 }],
      strugglingStudents: null,
      misconceptions: [{ tag: "sign", count: 2, affectedObjectives: ["F.IF.1"] }],
    });
    await open();
    expect(screen.getByText("Taylor")).toBeVisible();
    expect(screen.getByText("2 recorded in total")).toBeVisible();
    expect(screen.getByText("Could not load.")).toBeVisible();
    expect(screen.queryByText(/No practice data yet|No student has a card/i)).toBeNull();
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
