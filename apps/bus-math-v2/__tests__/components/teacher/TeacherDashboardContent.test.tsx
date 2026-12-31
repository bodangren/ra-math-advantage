import { renderToString } from "react-dom/server";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi, beforeAll, afterAll, afterEach } from "vitest";
import {
  TeacherDashboardContent,
  formatLastActive,
} from "../../../components/teacher/TeacherDashboardContent";
import type { StudentDashboardRow } from "../../../lib/teacher/intervention";

const refresh = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
const sampleStudents: StudentDashboardRow[] = [
  {
    id: "student-1",
    username: "demo_student",
    displayName: "Demo Student",
    classes: [
      { id: "a", name: "Morning" },
      { id: "b", name: "Afternoon" },
    ],
    pendingWorkbooks: 2,
    completedPhases: 1,
    totalPhases: 18,
    progressPercentage: 5.6,
    lastActive: "2025-11-13T09:00:00.000Z",
  },
  {
    id: "student-2",
    username: "quiet_student",
    displayName: null,
    classes: [{ id: "a", name: "Morning" }],
    pendingWorkbooks: 1,
    completedPhases: 18,
    totalPhases: 18,
    progressPercentage: 100,
    lastActive: "2025-10-20T09:00:00.000Z",
  },
];

function dashboard(students = sampleStudents) {
  return render(
    <TeacherDashboardContent
      teacher={{ username: "demo_teacher", organizationName: "Demo School" }}
      students={students}
    />,
  );
}
describe("TeacherDashboardContent", () => {
  beforeAll(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2025-11-14T12:00:00.000Z"));
  });

  afterAll(() => {
    vi.useRealTimers();
  });

  it("hydrates the browser time and preserves the status at the snapshot cutoff", () => {
    const asOf = Date.parse("2025-11-20T08:59:59.999Z");
    const row = sampleStudents[0];
    const dashboardPage = (
      <TeacherDashboardContent
        teacher={{ username: "teacher", organizationName: "School" }}
        students={[row]}
        asOf={asOf}
      />
    );
    const root = document.createElement("div");
    document.body.appendChild(root);
    root.innerHTML = renderToString(dashboardPage);
    expect(root.querySelector("time")).toHaveTextContent(/^$/);
    vi.setSystemTime(asOf + 1);
    try {
      const errors = vi.fn();
      render(dashboardPage, { container: root, hydrate: true, onRecoverableError: errors });
      expect(root.querySelector("time")).toHaveTextContent(formatLastActive(row.lastActive));
      expect(within(root).getByRole("list", { name: "Students" })).toHaveTextContent(
        "Recent progress",
      );
      expect(errors).not.toHaveBeenCalled();
    } finally {
      vi.setSystemTime(new Date("2025-11-14T12:00:00.000Z"));
    }
  });

  it("links to the full queue first and keeps reports and account actions grouped", () => {
    dashboard();
    expect(screen.queryByRole("main")).toBeNull();
    expect(screen.getByRole("heading", { level: 1, name: "Teacher dashboard" })).toBeVisible();
    expect(screen.getByRole("link", { name: "3 workbooks to review" })).toHaveAttribute(
      "href",
      "/teacher/workbooks",
    );
    expect(screen.getByText("Demo School")).toBeVisible();
    expect(screen.queryByRole("table")).toBeNull();
    fireEvent.click(screen.getByText("Reports"));
    for (const [label, path] of [
      ["Review practice", "srs"],
      ["Skills", "skills"],
      ["Gradebook", "gradebook"],
    ])
      expect(screen.getByRole("link", { name: label })).toHaveAttribute("href", "/teacher/" + path);
    fireEvent.click(screen.getByText("Accounts"));
    expect(screen.getByRole("button", { name: /bulk import/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /create student/i })).toBeInTheDocument();
  });
  it("shows a single list with factual status and a link for each student", () => {
    dashboard();
    expect(screen.getByRole("link", { name: "Demo Student" })).toHaveAttribute(
      "href",
      "/teacher/students/student-1",
    );
    expect(screen.getByRole("link", { name: "quiet_student" })).toHaveAttribute(
      "href",
      "/teacher/students/student-2",
    );
    expect(screen.queryByText(/at risk|needs attention|on track/i)).toBeNull();
    expect(
      within(screen.getByRole("list", { name: "Students" })).getAllByRole("listitem"),
    ).toHaveLength(2);
    expect(screen.getByText("1 of 18 phases")).toBeVisible();
    expect(screen.getByText("2 pending workbooks")).toBeVisible();
  });
  it("searches name and username within a class without changing the full queue count", () => {
    dashboard();
    expect(
      screen.getByRole("button", { name: "Reset Password for Demo Student (@demo_student)" }),
    ).toBeVisible();
    const search = screen.getByRole("searchbox", { name: "Find a student" });
    fireEvent.change(search, { target: { value: " QUIET " } });
    expect(screen.queryByText("Demo Student")).toBeNull();
    expect(screen.getByText("quiet_student")).toBeVisible();
    expect(screen.getByRole("button", { name: "Reset Password for quiet_student" })).toBeVisible();
    fireEvent.change(screen.getByRole("combobox", { name: "Class" }), { target: { value: "b" } });
    expect(screen.getByText("No students match these filters.")).toBeVisible();
    expect(screen.getByRole("link", { name: "3 workbooks to review" })).toBeVisible();
    fireEvent.change(search, { target: { value: "Student" } });
    expect(screen.getByText("Demo Student")).toBeVisible();
    expect(screen.queryByText("quiet_student")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /All phases complete.*0/i }));
    expect(screen.getByText("No students match these filters.")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByText("quiet_student")).toBeVisible();
  });
  it("gives an empty roster one place to create or import students", () => {
    dashboard([]);
    expect(screen.getByText("You have no students yet.")).toBeVisible();
    expect(screen.getByRole("button", { name: /bulk import/i })).toBeVisible();
    expect(screen.getByRole("button", { name: /create student/i })).toBeVisible();
    expect(screen.queryByRole("searchbox")).toBeNull();
    expect(screen.queryByText(/match|gradebook|workbooks to review/i)).toBeNull();
  });
  it("keeps the review link for one pending workbook and for a cleared queue", () => {
    const view = dashboard([sampleStudents[1]]);
    expect(screen.getByRole("link", { name: "1 workbook to review" })).toBeVisible();
    view.unmount();
    dashboard([{ ...sampleStudents[1], pendingWorkbooks: 0 }]);
    expect(screen.getByRole("link", { name: "0 workbooks to review" })).toBeVisible();
  });
});

describe("formatLastActive", () => {
  it("formats timestamps and handles missing values", () => {
    expect(formatLastActive("2025-11-14T09:15:00.000Z")).toMatch(/2025/);
    expect(formatLastActive(null)).toBe("No activity recorded");
    expect(formatLastActive("invalid")).toBe("No activity recorded");
  });
});

describe("Restoring student access", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });
  const renderInactive = () =>
    render(
      <TeacherDashboardContent
        teacher={{ username: "teacher", organizationName: "School" }}
        students={[]}
        deactivated={[{ id: "a", username: "user_a", displayName: "Alex" }]}
      />,
    );
  it("keeps the last student available to restore and waits for confirmation", async () => {
    const submit = vi.fn().mockResolvedValue(Response.json({ studentId: "a", deactivated: false }));
    vi.stubGlobal("fetch", submit);
    renderInactive();
    fireEvent.click(screen.getByText(/Deactivated students/));
    const restore = screen.getByRole("button", { name: "Reactivate Alex" });
    fireEvent.click(restore);
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(submit).not.toHaveBeenCalled();
    fireEvent.click(restore);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Restore access" }));
    });
    expect(submit).toHaveBeenCalledWith(
      "/api/users/update-student",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ studentId: "a", deactivate: false }),
      }),
    );
    expect(refresh).toHaveBeenCalledOnce();
  });
  it("finds the restored account even when the filters would hide it", async () => {
    const student = {
      ...sampleStudents[0],
      id: "a",
      username: "user_a",
      displayName: "Alex",
      classes: [],
    };
    const teacher = { username: "teacher", organizationName: "School" };
    const view = render(
      <TeacherDashboardContent
        teacher={teacher}
        students={sampleStudents}
        deactivated={[student]}
      />,
    );
    const search = screen.getByRole("searchbox");
    fireEvent.change(search, { target: { value: "quiet" } });
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "a" } });
    fireEvent.click(screen.getByRole("button", { name: /All phases complete/ }));
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(Response.json({ studentId: "a", deactivated: false })),
    );
    fireEvent.click(screen.getByText(/Deactivated students/));
    fireEvent.click(screen.getByRole("button", { name: "Reactivate Alex" }));
    expect(screen.queryByRole("button", { name: /Reset Password for Alex/ })).toBeNull();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Restore access" }));
    });
    view.rerender(
      <TeacherDashboardContent teacher={teacher} students={[...sampleStudents, student]} />,
    );
    expect(search).toHaveValue("user_a");
    expect(screen.getByRole("button", { name: "Reset Password for Alex (@user_a)" })).toBeVisible();
  });
  it("keeps the record available after a failed restore", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(Response.json({ error: "unavailable" }, { status: 404 })),
    );
    renderInactive();
    fireEvent.click(screen.getByText(/Deactivated students/));
    fireEvent.click(screen.getByRole("button", { name: "Reactivate Alex" }));
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Restore access" }));
    });
    expect(screen.getByRole("alert")).toHaveTextContent("Could not restore access");
    expect(refresh).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Restore access" })).toBeEnabled();
  });
});
