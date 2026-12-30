import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TeacherSRSDashboardClient } from "@/components/teacher/srs/TeacherSRSDashboardClient";

const classes = ["A", "B"].map((name) => ({
  id: name,
  name: "Class " + name,
  description: null,
  academicYear: "2026",
}));
function data(classId = "A") {
  return Response.json({
    health: {
      classId,
      totalStudents: 20,
      studentsWithCards: 15,
      averageRetentionRate: 75,
      overdueCardCount: 3,
      cardsDueToday: 5,
      totalCards: 100,
    },
    families: [
      {
        problemFamilyId: "classification",
        displayName: "Account classification",
        againCount: 5,
        hardCount: 3,
        goodCount: 10,
        easyCount: 2,
        totalReviews: 20,
        againRate: 0.25,
        averageRating: 2.5,
      },
    ],
    students: [
      {
        studentId: "student-" + classId,
        username: "learner",
        displayName: "Student " + classId,
        overdueCards: 4,
        totalCards: 10,
        totalReviews: 15,
        againRate: 0.3,
        lastActive: null,
      },
    ],
  });
}
const request = vi.fn<typeof fetch>();
const posts = () =>
  request.mock.calls
    .filter(([, options]) => options?.method === "POST")
    .map(([url, options]) => {
      expect(url).toBe("/api/teacher/srs");
      return JSON.parse(String(options?.body));
    });
function renderClass(initialClassId?: string) {
  render(
    <TeacherSRSDashboardClient
      organizationName="Test School"
      classes={classes}
      initialClassId={initialClassId}
    />,
  );
  return userEvent.setup();
}

describe("Review practice", () => {
  beforeEach(() => {
    request
      .mockReset()
      .mockImplementation(async (url, options) =>
        options?.method === "POST"
          ? Response.json({ success: true, affectedCount: 2 })
          : data(String(url).split("=")[1]),
      );
    vi.stubGlobal("fetch", request);
    // jsdom does not implement the native dialog methods.
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function () {
      this.open = false;
    };
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(HTMLDialogElement.prototype, "showModal");
    Reflect.deleteProperty(HTMLDialogElement.prototype, "close");
  });

  it("links to the dashboard when the teacher has no class", () => {
    render(<TeacherSRSDashboardClient organizationName="Test School" classes={[]} />);
    expect(screen.queryByRole("main")).toBeNull();
    expect(screen.getByRole("link", { name: "Teacher dashboard" })).toHaveAttribute(
      "href",
      "/teacher",
    );
    expect(screen.getByRole("heading", { name: "Review practice" })).toBeVisible();
    expect(screen.getByRole("link", { name: /add students on the dashboard/i })).toHaveAttribute(
      "href",
      "/teacher",
    );
    expect(request).not.toHaveBeenCalled();
  });

  it("assigns only on request and reports the server count for the selected class", async () => {
    const user = renderClass("B");
    expect(await screen.findByText("Student B")).toBeVisible();
    expect(screen.getByDisplayValue("Class B (2026)")).toBeVisible();
    expect(screen.getByText("Test School")).toBeVisible();
    expect(screen.getByRole("heading", { name: "Topics to reteach" })).toBeVisible();
    const topic = screen.getByLabelText("Practice topic");
    expect(
      within(topic)
        .getAllByRole("option")
        .map((o) => o.textContent),
    ).toEqual(["Normal balances", "Account classification"]);
    expect(screen.getByText(/existing schedules stay unchanged/i)).toBeVisible();
    await user.selectOptions(topic, "classification");
    expect(posts()).toEqual([]);
    await user.click(screen.getByRole("button", { name: "Assign practice" }));
    expect(await screen.findByText("Assigned to 2 students.")).toBeVisible();
    expect(posts()).toEqual([
      { action: "assign", classId: "B", problemFamilyId: "classification" },
    ]);
    await user.selectOptions(screen.getByLabelText("Class"), "A");
    expect(screen.queryByText("Student B")).toBeNull();
    expect(screen.queryByText("Assigned to 2 students.")).toBeNull();
    expect(await screen.findByText("Student A")).toBeVisible();
  });

  it("selects the topic with Enter and confirms how many students now have practice due", async () => {
    const user = renderClass();
    const button = await screen.findByRole("button", { name: "Make due now" });
    button.focus();
    await user.keyboard("{Enter}");
    const dialog = screen.getByRole("dialog");
    const topic = within(dialog).getByLabelText("Topic");
    expect(topic).toHaveValue("classification");
    expect(topic).toHaveFocus();
    expect(posts()).toEqual([]);
    expect(dialog).not.toHaveTextContent("20 students");
    request.mockResolvedValueOnce(Response.json({ success: true, affectedCount: 1 }));
    await user.click(within(dialog).getByRole("button", { name: "Make due now" }));
    expect(await screen.findByText("Due now for 1 student.")).toBeVisible();
    expect(posts()).toEqual([{ action: "bump", classId: "A", problemFamilyId: "classification" }]);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(button).toHaveFocus();
  });

  it("requires confirmation to restart a student's topic and supports cancellation", async () => {
    const user = renderClass();
    const restart = await screen.findByRole("button", {
      name: "Restart this topic for Student A",
    });
    await user.click(restart);
    let dialog = screen.getByRole("dialog");
    expect(dialog).toHaveTextContent("Student A");
    fireEvent(dialog, new Event("cancel", { cancelable: true }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(posts()).toEqual([]);
    await user.click(restart);
    dialog = screen.getByRole("dialog");
    const confirm = within(dialog).getByRole("button", { name: "Restart this topic" });
    expect(confirm).toBeDisabled();
    await user.selectOptions(within(dialog).getByLabelText("Topic"), "normal-balance");
    await user.click(confirm);
    expect(await screen.findByText(/Restarted.*Student A/)).toBeVisible();
    expect(posts()).toEqual([
      { action: "reset", studentId: "student-A", problemFamilyId: "normal-balance" },
    ]);
  });

  it("ignores a late class response and hides all reports if the next load fails", async () => {
    let finish!: (response: Response) => void;
    request.mockReturnValueOnce(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    const user = renderClass();
    await user.selectOptions(screen.getByLabelText("Class"), "B");
    expect(await screen.findByText("Student B")).toBeVisible();
    await act(async () => finish(data("A")));
    expect(screen.queryByText("Student A")).toBeNull();
    expect(screen.getByText("Student B")).toBeVisible();
    request.mockResolvedValueOnce(new Response(null, { status: 503 }));
    await user.selectOptions(screen.getByLabelText("Class"), "A");
    expect(await screen.findByRole("alert")).toHaveTextContent(/could not load/i);
    expect(screen.queryByText("Student B")).toBeNull();
    expect(screen.queryByText("Topics to reteach")).toBeNull();
    expect(screen.queryByText("Class practice")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("Student A")).toBeVisible();
  });

  it("does not claim an assignment after a failed or incomplete receipt", async () => {
    const user = renderClass();
    const button = await screen.findByRole("button", { name: "Assign practice" });
    for (const result of [new Response(null, { status: 403 }), Response.json({ success: true })]) {
      request.mockResolvedValueOnce(result);
      await user.click(button);
      expect(await screen.findByRole("alert")).toBeVisible();
      expect(screen.queryByText(/Assigned to/)).toBeNull();
    }
    request.mockResolvedValueOnce(Response.json({ success: true, affectedCount: 0 }));
    await user.click(button);
    expect(await screen.findByText("Assigned to 0 students.")).toBeVisible();
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
