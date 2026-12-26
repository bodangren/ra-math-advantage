import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import StudentDashboard from "@/app/student/dashboard/page";
import LessonPage from "@/app/student/lessons/[slug]/page";

const { query, guard } = vi.hoisted(() => ({
  query: vi.fn(),
  guard: vi.fn(async () => ({ sub: "student" })),
}));
vi.mock("@/app/student/dashboard/actions", () => ({ joinClass: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({}),
  notFound: () => {
    throw Error("No lesson");
  },
}));
vi.mock("@/lib/auth/server", () => ({
  requireStudentSessionClaims: guard,
}));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: query,
  internal: { student: { getDashboardData: "dashboard" }, learning: { getLesson: "getLesson" } },
}));

it.each([
  ["module-1-lesson-2", 1],
  ["module-4-lesson-3", 1],
  ["module-9-lesson-4", 1],
  ["module-9-lesson-5", 2],
  ["module-9-lesson-1", 1],
  ["module-9-lesson-3", 0],
] as const)("offers the matching checks for %s", async (slug, count) => {
  query.mockResolvedValueOnce({ title: "Lesson", slug, phases: [] });
  render(await LessonPage({ params: Promise.resolve({ slug }) }));
  const region = screen.queryByRole("region", { name: "Optional practice" });
  if (!count) {
    expect(region).toBeNull();
    return;
  }
  expect(within(region!).getAllByText("Try the problem")).toHaveLength(count);
  const link = region!.querySelector("a")!;
  expect(document.querySelector(link.hash)).toBeTruthy();
});
it("clears the graphing answer when the student opens the algebra lesson", async () => {
  const lesson = async (slug: string) => {
    query.mockResolvedValueOnce({ title: "Lesson", slug, phases: [] });
    return LessonPage({ params: Promise.resolve({ slug }) });
  };
  const view = render(await lesson("module-9-lesson-4"));
  expect(screen.queryByText("Solve a system by substitution")).toBeNull();
  fireEvent.click(screen.getByText("Find the intersection of two lines"));
  const radio = screen.getAllByRole("radio").at(-1)!;
  fireEvent.click(radio);
  expect(radio).toBeChecked();
  view.rerender(await lesson("module-9-lesson-5"));
  expect(screen.getByText("Solve a system by substitution")).toBeVisible();
  expect(view.container.querySelector("input:checked")).toBeNull();
});
it("reviews signed equations and returns to elimination without saving a grade", async () => {
  const slug = "module-9-lesson-5";
  query.mockResolvedValueOnce({ title: "Systems", slug, phases: [] });
  const send = vi.spyOn(globalThis, "fetch");
  try {
    render(await LessonPage({ params: Promise.resolve({ slug }) }));
    const summary = screen.getByText("Solve a system by elimination");
    fireEvent.click(summary);
    const practice = within(summary.closest("details")!);
    const click = (name: string) => fireEvent.click(practice.getByRole("button", { name }));
    const answer = (name: string) => {
      fireEvent.click(practice.getByRole("radio", { name }));
      click("Check answer");
    };
    answer("2 and 3. (2, 1)");
    click("Check an earlier step");
    expect(practice.getByText("Integrated Math 1, Lessons 7.3 and 7.4")).toBeVisible();
    answer("8x = 28");
    click("Try the step again");
    answer("−11x = 44");
    expect(practice.getByText("Review the problem")).toBeVisible();
    click("Try a new problem");
    answer("2 and 3. (−1, 2)");
    expect(practice.getByText("Correct.")).toBeVisible();
    expect(practice.getByText(/Subtract the second equation/)).toBeVisible();
    expect(send).not.toHaveBeenCalled();
  } finally {
    send.mockRestore();
  }
});

it("keeps supplementary work behind lesson access", async () => {
  query.mockResolvedValueOnce(null);
  await expect(
    LessonPage({ params: Promise.resolve({ slug: "module-9-lesson-4" }) }),
  ).rejects.toThrow("No lesson");
});

const shared = {
  id: "lesson",
  slug: "module-9-lesson-4",
  title: "Systems",
  unitNumber: 9,
  orderIndex: 4,
  total: 1,
  phases: [
    {
      id: "phase",
      number: 1,
      title: "Test",
      unlocked: true,
      completed: false,
      sections: [
        {
          kind: "question",
          id: "question",
          prompt: "Find x.",
          answerType: "numeric",
          choices: [],
          hint: "",
        },
      ],
    },
  ],
};
const first = { ...shared, className: "Morning", assignmentId: "first", completed: 1 };
const second = { ...shared, className: "Afternoon", assignmentId: "second", completed: 0 };
const params = Promise.resolve({ slug: shared.slug });
it("shows the current task before the worksheet and checks, with a return link to the work", async () => {
  query.mockResolvedValueOnce(second);
  render(await LessonPage({ params }));
  const work = screen.getByRole("button", { name: "Complete this phase" });
  const worksheet = screen.getByRole("link", { name: /original worksheet/ });
  const optional = screen.getByRole("region", { name: "Optional practice" });
  expect(work.compareDocumentPosition(worksheet)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  expect(work.compareDocumentPosition(optional)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  expect(worksheet).toHaveAttribute("href", "/curriculum/worksheets/Int2_0904_practice.pdf");
  expect(worksheet).toHaveAttribute("target", "_blank");
  expect(screen.getByRole("link", { name: "My lessons" })).toHaveAttribute(
    "href",
    "/student/dashboard",
  );
  const start = document.getElementById("lesson-work");
  expect(start).toHaveAttribute("tabindex", "-1");
  expect(start).toContainElement(work);
  fireEvent.click(within(optional).getByText("Find the intersection of two lines"));
  expect(within(optional).getByRole("link", { name: "Return to the lesson" })).toHaveAttribute(
    "href",
    "#lesson-work",
  );
});
it("distinguishes the two assignments and continues the unfinished class", async () => {
  query.mockResolvedValueOnce([first, second]);
  render(await StudentDashboard({ searchParams: Promise.resolve({}) }));
  for (const row of [first, second]) {
    const links = screen.getAllByRole("link", { name: new RegExp(row.className) });
    expect(links).toHaveLength(row.completed ? 1 : 2);
    for (const link of links)
      expect(link).toHaveAttribute(
        "href",
        "/student/lessons/" + row.slug + "?assignmentId=" + row.assignmentId,
      );
    expect(screen.getByRole("progressbar", { name: new RegExp(row.className) })).toHaveAttribute(
      "value",
      String(row.completed),
    );
  }
});
it("puts the unfinished lesson and list before the closed class form", async () => {
  query.mockResolvedValueOnce([first, second]);
  render(await StudentDashboard({ searchParams: Promise.resolve({}) }));
  const resume = screen.getByRole("link", { name: /Continue Afternoon/ });
  const list = screen.getByRole("list");
  const summary = screen.getByText("Join another class");
  const code = screen.getByLabelText("Class code");
  expect(resume.compareDocumentPosition(list)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  expect(list.compareDocumentPosition(summary)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  expect(code).not.toBeVisible();
  fireEvent.click(summary);
  expect(code).toBeVisible();
  expect(code).toBeRequired();
  expect(screen.getByRole("button", { name: "Join class" })).toBeEnabled();
});
it.each([undefined, "joined"])(
  "keeps class access visible with no lessons (join=%s)",
  async (join) => {
    query.mockResolvedValueOnce([]);
    render(await StudentDashboard({ searchParams: Promise.resolve({ join }) }));
    expect(screen.getByRole("textbox", { name: "Class code" })).toBeVisible();
    expect(screen.getByText(/No lessons are available yet/)).toBeVisible();
    expect(screen.queryByRole("link", { name: /Continue/ })).toBeNull();
    if (join) expect(screen.getByRole("status")).toBeVisible();
  },
);
it("confirms enrollment even when the class form is closed and all work is complete", async () => {
  query.mockResolvedValueOnce([first]);
  render(await StudentDashboard({ searchParams: Promise.resolve({ join: "joined" }) }));
  expect(screen.getByRole("status")).toBeVisible();
  expect(screen.getByLabelText("Class code")).not.toBeVisible();
  expect(screen.queryByRole("link", { name: /Continue/ })).toBeNull();
});
it.each(["invalid_class", "enrollment_closed", "unavailable"])(
  "shows the message and opens the class form after %s",
  async (join) => {
    query.mockResolvedValueOnce([second]);
    render(await StudentDashboard({ searchParams: Promise.resolve({ join }) }));
    expect(screen.getByRole("alert")).toBeVisible();
    expect(screen.getByRole("textbox", { name: "Class code" })).toBeVisible();
  },
);
it.each([0, 5, 10])("styles the native progress bar for %i of 10 phases", async (completed) => {
  query.mockResolvedValueOnce([{ ...first, total: 10, completed }]);
  render(await StudentDashboard({ searchParams: Promise.resolve({}) }));
  const bar = screen.getByRole("progressbar", { name: "Morning · Systems progress" });
  expect(bar).toHaveProperty("position", completed / 10);
  expect(bar).toHaveClass(
    "appearance-none",
    "bg-muted",
    "[&::-webkit-progress-bar]:bg-transparent",
    "[&::-webkit-progress-value]:bg-primary",
    "[&::-moz-progress-bar]:bg-primary",
  );
  expect(screen.getByText(`${completed} of 10 phases complete`)).toBeVisible();
});
it("preserves the selected class at sign in and clears drafts when the class changes", async () => {
  const open = async (row: typeof first) => {
    query.mockResolvedValueOnce(row);
    return LessonPage({
      params,
      searchParams: Promise.resolve({ assignmentId: row.assignmentId }),
    });
  };
  const view = render(await open(first));
  expect(guard).toHaveBeenLastCalledWith("/student/lessons/" + first.slug + "?assignmentId=first");
  expect(query).toHaveBeenLastCalledWith("getLesson", {
    userId: "student",
    slug: first.slug,
    assignmentId: "first",
  });
  expect(screen.getByText(/Morning/)).toBeVisible();
  fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "12" } });
  fireEvent.click(screen.getByText("Find the intersection of two lines"));
  fireEvent.click(screen.getAllByRole("radio").at(-1)!);
  view.rerender(await open(second));
  expect(screen.getByText(/Afternoon/)).toBeVisible();
  expect(view.container.querySelector("input:checked")).toBeNull();
  expect(screen.getByLabelText("Your answer")).toHaveValue("");
});
it("keeps the resolved assignment on completion from an older lesson link", async () => {
  query.mockResolvedValueOnce(second);
  const send = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(Response.json({ error: "Test response" }, { status: 409 }));
  try {
    render(await LessonPage({ params }));
    expect(query).toHaveBeenLastCalledWith("getLesson", { userId: "student", slug: shared.slug });
    fireEvent.click(screen.getByRole("button", { name: "Complete this phase" }));
    expect(await screen.findByText("Test response")).toBeVisible();
    expect(JSON.parse(String(send.mock.calls[0][1]?.body))).toEqual({
      operation: "complete",
      phaseId: "phase",
      assignmentId: "second",
    });
  } finally {
    send.mockRestore();
  }
});
it("does not resolve an invalid or repeated assignment as an older link", async () => {
  query.mockClear();
  for (const assignmentId of ["", "a&other", "a".repeat(101), ["first", "second"]]) {
    await expect(
      LessonPage({ params, searchParams: Promise.resolve({ assignmentId }) }),
    ).rejects.toThrow("No lesson");
  }
  expect(query).not.toHaveBeenCalled();
});
it("directs a student with an unavailable lesson link to select a class", async () => {
  const { default: ChooseAssignment } = await import("@/app/student/lessons/[slug]/not-found");
  render(<ChooseAssignment />);
  expect(screen.getByText(/choose your class/i)).toBeVisible();
  expect(screen.getByRole("link", { name: "My lessons" })).toHaveAttribute(
    "href",
    "/student/dashboard",
  );
});
