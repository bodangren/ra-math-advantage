import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import TeacherDashboard from "@/app/teacher/dashboard/page";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery } from "@/lib/convex/server";

vi.mock("@/lib/auth/server", () => ({ requireTeacherSessionClaims: vi.fn() }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: vi.fn(),
  internal: {
    teacher: { getTeacherDashboardData: "classes" },
    activities: { getTeacherTranslationExposureCandidates: "candidates" },
  },
}));

vi.mock("@/components/teacher/ClassAnswers", () => ({
  ClassAnswers: ({ assignment, cursor }: { assignment: string; cursor: string }) => (
    <p>
      Review {assignment} {cursor}
    </p>
  ),
}));
vi.mock("@/app/teacher/dashboard/actions", () => ({ createClass: vi.fn(), assignLesson: vi.fn() }));
it("starts with My classes and explains how to start without a class", async () => {
  vi.mocked(requireTeacherSessionClaims).mockResolvedValue({ sub: "teacher" } as never);
  vi.mocked(fetchInternalQuery).mockResolvedValue({ classes: [], selected: null });
  render(await TeacherDashboard());
  expect(screen.getByRole("heading", { name: "My classes", level: 1 })).toBeVisible();
  expect(screen.getByText("Create a class to see student work.")).toBeVisible();
  expect(
    screen.queryByText(/Back to Home|Preview Lesson 1.1|Skill review|Practice review|👨‍🏫/),
  ).toBeNull();
  expect(screen.getByRole("link", { name: "Tests and retakes" })).toHaveAttribute(
    "href",
    "/teacher/assessments",
  );
});

it("links the selected class to pending confirmations, unfinished assignments and inactive students", async () => {
  vi.mocked(requireTeacherSessionClaims).mockResolvedValue({ sub: "teacher" } as never);
  const cls = { id: "class", name: "Algebra" };
  vi.mocked(fetchInternalQuery).mockImplementation(async (ref) =>
    ref === "classes"
      ? {
          classes: [cls],
          selected: {
            ...cls,
            students: [
              { id: "one", username: "anna1", name: "Anna" },
              { id: "two", username: "anna2", name: "Anna" },
            ],
            checkIns: [
              { studentId: "one", inactive: false, unfinished: "task" },
              { studentId: "two", inactive: true },
            ],
            assignments: [{ id: "task", slug: "module-1-lesson-1", title: "Numbers" }],
            available: [],
          },
        }
      : [
          {
            classId: cls.id,
            className: cls.name,
            studentId: "one",
            submissionId: "pending",
            studentName: "Anna",
            lessonTitle: "Numbers",
            answer: "10",
            submittedAt: 1,
            score: 0,
            maxScore: 1,
          },
        ],
  );
  render(await TeacherDashboard());
  expect(vi.mocked(fetchInternalQuery)).toHaveBeenCalledWith("candidates", {
    teacherId: "teacher",
    classId: "class",
  });
  const titles = screen.getAllByRole("heading").map((h) => h.textContent);
  expect(titles.slice(0, 3)).toEqual(["My classes", "To review", "Check in"]);
  expect(screen.getByRole("link", { name: /Anna.*Confirm guided instruction/i })).toHaveAttribute(
    "href",
    "/teacher/dashboard?classId=class&confirmation=pending#guided-answer",
  );
  expect(
    screen.getByRole("link", { name: /Anna.*anna1.*Unfinished.*1.1 Numbers/ }),
  ).toHaveAttribute("href", "/teacher/dashboard?classId=class&assignment=task#answers");
  expect(screen.getByRole("link", { name: /Anna.*anna2.*7 days/ })).toHaveAttribute(
    "href",
    "#student-two",
  );
  expect(screen.queryByText(/overdue|behind/i)).toBeNull();
  expect(screen.getByText(/No saved class work in 7 days/)).toBeVisible();
});

it("links a paper follow-up separately and does not give an all-clear for partial history", async () => {
  vi.mocked(requireTeacherSessionClaims).mockResolvedValue({ sub: "teacher" } as never);
  const cls = { id: "class", name: "Geometry" };
  const selected = {
    ...cls,
    students: [{ id: "one", username: "anna1", name: "Anna" }],
    assignments: [
      { id: "a", slug: "module-13-lesson-1", title: "Reflections" },
      { id: "b", slug: "module-13-lesson-2", title: "Rotations" },
    ],
    available: [],
    paperLimited: true,
  };
  const paper = { assignment: "a", attemptNumber: 2, outcome: "retry" };
  const show = async (checkIns: unknown[]) => {
    vi.mocked(fetchInternalQuery).mockResolvedValueOnce({
      classes: [cls],
      selected: { ...selected, checkIns },
    });
    return TeacherDashboard();
  };
  const student = { studentId: "one", inactive: false, paper };
  const view = render(await show([student]));
  expect(
    screen.getByRole("link", {
      name: /Anna.*Paper.*13.1 Reflections.*Attempt 2.*Method needs more work/,
    }),
  ).toHaveAttribute("href", "/teacher/dashboard?classId=class&assignment=a#answers");
  expect(screen.queryByText(/Unfinished checkpoint/)).toBeNull();
  for (const [stage, message] of [
    ["step", "the earlier step"],
    ["retry", "the follow-up problem"],
    ["both", "the earlier step and the follow-up problem"],
  ]) {
    const worked = { assignment: "b", attemptNumber: 1, stage };
    view.rerender(await show([{ ...student, worked }]));
    const link = screen.getByRole("link", { name: /Anna.*13.2 Rotations.*Attempt 1/ });
    expect(link).toHaveAttribute("href", "/teacher/dashboard?classId=class&assignment=b#answers");
    expect(link).toHaveTextContent("The app showed the solution for " + message + ".");
    expect(link).toHaveTextContent("Ask the student to solve a new problem on paper without help.");
    expect(screen.queryByText(/Unfinished checkpoint/)).toBeNull();
    expect(screen.getByRole("link", { name: /Paper follow-up/ })).toBeVisible();
  }
  view.rerender(
    await show([{ ...student, unfinished: "b", paper: { ...paper, outcome: "assisted" } }]),
  );
  expect(screen.getByRole("link", { name: /Anna.*Paper.*Correct with help/ })).toBeVisible();
  expect(screen.getByRole("link", { name: /Anna.*Unfinished.*13.2 Rotations/ })).toHaveAttribute(
    "href",
    "/teacher/dashboard?classId=class&assignment=b#answers",
  );
  view.rerender(await show([]));
  expect(screen.getByText(/paper records are incomplete/i)).toBeVisible();
  expect(screen.queryByText("No check-ins for this class.")).toBeNull();
});

it("checks teacher access before loading the dashboard", async () => {
  vi.mocked(fetchInternalQuery).mockClear();
  vi.mocked(requireTeacherSessionClaims).mockRejectedValue(new Error("Teacher access required"));
  await expect(TeacherDashboard()).rejects.toThrow("Teacher access required");
  expect(requireTeacherSessionClaims).toHaveBeenCalledWith("/teacher/dashboard");
  expect(fetchInternalQuery).not.toHaveBeenCalled();
});

it("offers available lessons and opens only a selected class assignment", async () => {
  vi.mocked(requireTeacherSessionClaims).mockResolvedValue({ sub: "teacher" } as never);
  const cls = { id: "class", name: "Algebra" };
  const data = {
    classes: [cls],
    selected: {
      ...cls,
      students: [
        { id: "one", username: "anna1", name: "Student" },
        { id: "two", username: "anna2", name: "Student" },
      ],
      checkIns: [],
      joinCode: "test-join-code",
      assignments: [{ id: "task", slug: "module-1-lesson-1", title: "Numbers" }],
      available: [{ slug: "module-3-lesson-2", title: "Equations" }],
    },
  };
  vi.mocked(fetchInternalQuery).mockImplementation(async (ref) => (ref === "classes" ? data : []));
  const page = (assignment: string) =>
    TeacherDashboard({
      searchParams: Promise.resolve({ classId: "class", assignment, cursor: "next" }),
    });
  const view = render(await page("task"));
  expect(screen.getByText("No Guided submissions are ready for review.")).toBeVisible();
  expect(screen.getByText("No check-ins for this class.")).toBeVisible();
  expect(screen.getByLabelText("New class name")).toBeVisible();
  expect(screen.getByText("test-join-code")).toBeVisible();
  expect(screen.getByRole("button", { name: "Copy" })).toBeVisible();
  expect(screen.getByText("Students enter this code on their dashboard.")).toBeVisible();
  fireEvent.click(screen.getByText("Students (2)"));
  for (const username of ["anna1", "anna2"]) {
    const row = screen
      .getByRole("button", { name: "Reset password for " + username })
      .closest("li")!;
    expect(row).toHaveTextContent("Student");
    expect(row).toHaveTextContent(username);
  }
  const send = vi.fn().mockResolvedValue(new Response(null, { status: 403 }));
  vi.stubGlobal("fetch", send);
  try {
    fireEvent.click(screen.getByRole("button", { name: "Reset password for anna2" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm reset" }));
    await screen.findByRole("alert");
    expect(JSON.parse(send.mock.calls[0][1].body)).toEqual({ studentId: "two", classId: "class" });
  } finally {
    vi.unstubAllGlobals();
  }
  expect(screen.getByRole("option", { name: "3.2 Equations" })).toHaveValue("module-3-lesson-2");
  expect(screen.getByRole("link", { name: /Review answers for 1\.1 Numbers/ })).toHaveAttribute(
    "href",
    "/teacher/dashboard?classId=class&assignment=task#answers",
  );
  const answers = screen.getByText("Review task next");
  expect(answers).toBeVisible();
  expect(answers.parentElement?.lastElementChild).toBe(answers);
  view.rerender(await page("other"));
  expect(screen.queryByText(/Review other/)).toBeNull();
});
