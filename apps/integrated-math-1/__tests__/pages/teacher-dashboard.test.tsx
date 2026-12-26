import { fireEvent, render, screen, within } from "@testing-library/react";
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
it("previews the three lesson prompts before any Guided submissions exist", async () => {
  vi.mocked(requireTeacherSessionClaims).mockResolvedValue({ sub: "teacher" } as never);
  vi.mocked(fetchInternalQuery).mockImplementation(async (ref) =>
    ref === "classes" ? { classes: [], selected: null } : [],
  );
  render(await TeacherDashboard());

  const summary = screen.getByText("Preview Lesson 1.1 practice");
  const details = summary.closest("details")!;
  expect(summary.tagName).toBe("SUMMARY");
  expect(details).not.toHaveAttribute("open");
  const preview = within(details);
  expect(preview.getByText("Skill review · draft")).toBeInTheDocument();
  expect(preview.getByText("Practice review · draft")).toBeInTheDocument();
  for (const [mode, phrase] of [
    ["Worked", "the sum of 16 and 17, divided by 12"],
    ["Guided", "the sum of 9 and 11, divided by 10"],
    ["Independent", "the product of 17 and the difference between 25 and 7"],
  ]) {
    const item = preview.getByText(mode).closest("li")!;
    expect(item).toHaveTextContent(`Write a numerical expression for “${phrase}”`);
  }
  expect(details).toHaveTextContent(/group/i);
  expect(details).toHaveTextContent(/new expression/i);
  expect(details.textContent).not.toMatch(/\{\{blank|16\s*\+\s*17|25\s*[-−]\s*7/);
  expect(screen.getByText("No Guided submissions are ready for review.")).toBeInTheDocument();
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
  expect(screen.getByLabelText("New class name")).toBeVisible();
  expect(screen.getByText("test-join-code")).toBeVisible();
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
