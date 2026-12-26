import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ auth: vi.fn(), query: vi.fn(), replace: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireTeacherSessionClaims: mocks.auth }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: mocks.query,
  internal: {
    course: {
      getTeacherData: "teacher-data",
      getPendingResponses: "pending",
      getTopic11TeacherCandidates: "candidates",
    },
  },
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn(), replace: mocks.replace }),
}));
import TeacherDashboard from "@/app/teacher/dashboard/page";

function mockTeacherQueries(candidates: unknown[]) {
  mocks.query.mockImplementation(async (reference: string) => {
    if (reference === "candidates") return candidates;
    if (reference === "teacher-data")
      return {
        classes: [{ _id: "class", name: "Period 1" }],
        assignments: [],
        enrollments: [],
        lessons: [],
        standards: [],
        students: [],
      };
    throw new Error("Unexpected teacher query");
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.auth.mockResolvedValue({ sub: "teacher" });
});

it("requires a teacher session and renders the exact candidate choices", async () => {
  mockTeacherQueries([
    {
      learnerId: "student",
      learnerName: "Student One",
      submissionId: "submission",
      acknowledgedAt: Date.UTC(2026, 8, 7),
      lessonLabel: "Change in Tandem",
      classChoices: [{ classId: "class", className: "Period 1" }],
    },
  ]);
  render(await TeacherDashboard());
  expect(mocks.auth).toHaveBeenCalledWith("/teacher/dashboard");
  expect(mocks.query).toHaveBeenCalledWith("candidates", { teacherId: "teacher" });
  expect(mocks.query).toHaveBeenCalledWith("teacher-data", {
    teacherId: "teacher",
    view: "review",
  });
  const form = within(
    screen.getByRole("button", { name: "Confirm classroom introduction" }).closest("form")!,
  );
  expect(screen.getByText("Student One")).toBeInTheDocument();
  expect(form.getByRole("combobox", { name: "Class" })).toHaveValue("class");
  expect(form.getByRole("option", { name: "Period 1" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Open gradebook" })).toHaveAttribute(
    "href",
    "/teacher/gradebook",
  );
});

it("renders the empty candidate state", async () => {
  mockTeacherQueries([]);
  render(await TeacherDashboard());
  expect(
    screen.getByText("No Topic 1.1 classroom introductions are waiting for confirmation."),
  ).toBeInTheDocument();
});

it("opens each pending answer directly and keeps setup off the dashboard", async () => {
  const student = {
    id: "s",
    name: "Learner",
    username: "login",
    submissions: [],
    competencies: [],
    pending: null,
  };
  mocks.query.mockImplementation(async (ref, args) => {
    if (ref === "candidates") return [];
    if (ref === "teacher-data") return { classes: [], enrollments: [], students: [student] };
    if (ref !== "pending" || args.teacherId !== "teacher" || args.learnerId !== "s")
      throw new Error("Unexpected query");
    const last = args.paginationOpts.cursor === "next";
    return {
      page: [{ id: last ? "older" : "first", createdAt: 1749000000000 }],
      isDone: last,
      continueCursor: "next",
    };
  });
  render(await TeacherDashboard());
  expect(screen.getByRole("heading", { name: "Answers to review (2)" })).toBeVisible();
  const links = screen.getAllByRole("link", { name: /Learner.*login.*UTC/ });
  expect(links.map((link) => link.getAttribute("href"))).toEqual([
    "/teacher/gradebook/s?response=first",
    "/teacher/gradebook/s?response=older",
  ]);
  expect(screen.getByRole("link", { name: "Classes" })).toHaveAttribute("href", "/teacher/classes");
  expect(screen.queryByLabelText("Class name")).toBeNull();
  expect(screen.queryByLabelText("Enrollment status")).toBeNull();
  expect(screen.queryByLabelText("Mastery level (0 to 4)")).toBeNull();
  expect(screen.getByRole("link", { name: /Manage Learner/ })).toHaveAttribute(
    "href",
    "/teacher/students/s",
  );
});

it("shows the first enrollment step for an empty roster", async () => {
  mockTeacherQueries([]);
  render(await TeacherDashboard());
  expect(screen.getByRole("heading", { name: "Answers to review (0)" })).toBeVisible();
  expect(screen.getByRole("link", { name: "Enroll a student" })).toHaveAttribute(
    "href",
    "/teacher/classes",
  );
});

it("opens class setup and the selected student's controls on separate teacher pages", async () => {
  const { default: Classes } = await import("@/app/teacher/classes/page");
  const { default: Student } = await import("@/app/teacher/students/[student]/page");
  mocks.query.mockResolvedValue({
    classes: [{ _id: "c", name: "Period 2" }],
    standards: [],
    assignments: [],
    lessons: [],
    enrollments: [{ _id: "e", studentId: "s", classId: "c", status: "active" }],
    students: [{ id: "s", name: "Learner", username: "login", competencies: [], submissions: [] }],
  });
  const setup = render(await Classes());
  expect(mocks.auth).toHaveBeenCalledWith("/teacher/classes");
  expect(mocks.query).toHaveBeenCalledWith("teacher-data", {
    teacherId: "teacher",
    view: "classes",
  });
  expect(screen.getByLabelText("Class name")).toBeVisible();
  expect(screen.getByLabelText("Student username")).toBeVisible();
  expect(screen.getByLabelText("Lesson")).toBeVisible();
  expect(screen.queryByText("Practice results")).toBeNull();
  setup.unmount();
  const view = render(await Student({ params: Promise.resolve({ student: "s" }) }));
  expect(mocks.auth).toHaveBeenCalledWith("/teacher/students/s");
  expect(mocks.query).toHaveBeenCalledWith("teacher-data", {
    teacherId: "teacher",
    studentId: "s",
  });
  expect(screen.getByLabelText("Enrollment status")).toBeVisible();
  expect(screen.getByLabelText("Mastery level (0 to 4)")).toBeVisible();
  expect(screen.queryByText("Create a class")).toBeNull();
  mocks.query.mockRejectedValueOnce(new Error("private"));
  view.rerender(await Student({ params: Promise.resolve({ student: "s" }) }));
  expect(screen.getByRole("alert")).toHaveTextContent("Could not open");
  expect(screen.queryByLabelText("Enrollment status")).toBeNull();
});

it("keeps a pending answer accessible if its submission time is unavailable", async () => {
  mocks.query.mockImplementation(async (ref) =>
    ref === "candidates"
      ? []
      : {
          classes: [],
          enrollments: [],
          students: [
            {
              id: "s",
              name: "A",
              username: "u",
              submissions: [],
              pending: [{ id: "row", createdAt: Number.MAX_VALUE }],
            },
          ],
        },
  );
  render(await TeacherDashboard());
  expect(screen.getByRole("link", { name: /Submission time unavailable/ })).toHaveAttribute(
    "href",
    "/teacher/gradebook/s?response=row",
  );
});

it("returns to the roster after a successful withdrawal without reading revoked data", async () => {
  const { default: Student } = await import("@/app/teacher/students/[student]/page");
  mocks.query.mockResolvedValueOnce({
    classes: [{ _id: "c", name: "Period 2" }],
    standards: [],
    enrollments: [{ _id: "e", studentId: "s", classId: "c", status: "active" }],
    students: [{ id: "s", name: "Learner", username: "login", competencies: [], submissions: [] }],
  });
  const post = vi
    .fn()
    .mockResolvedValueOnce(new Response("{}", { status: 400 }))
    .mockResolvedValueOnce(new Response("{}"));
  vi.stubGlobal("fetch", post);
  try {
    render(await Student({ params: Promise.resolve({ student: "s" }) }));
    expect(screen.getByRole("button", { name: "Update enrollment" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Record mastery" })).toBeVisible();
    const confirm = vi.fn().mockReturnValueOnce(false).mockReturnValue(true);
    vi.stubGlobal("confirm", confirm);
    const status = screen.getByLabelText("Enrollment status");
    fireEvent.change(status, { target: { value: "withdrawn" } });
    fireEvent.submit(status.closest("form")!);
    expect(post).not.toHaveBeenCalled();
    expect(confirm).toHaveBeenCalledWith(expect.stringMatching(/Learner.*Period 2/));
    expect(status).toHaveValue("active");
    fireEvent.change(status, { target: { value: "withdrawn" } });
    fireEvent.submit(status.closest("form")!);
    await screen.findByText("Could not update enrollment. Try again.");
    expect(mocks.replace).not.toHaveBeenCalled();
    fireEvent.submit(status.closest("form")!);
    await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith("/teacher/dashboard"));
    expect(mocks.query).toHaveBeenCalledTimes(1);
  } finally {
    vi.unstubAllGlobals();
  }
});

it("keeps a failed username for correction and clears it after enrollment", async () => {
  const { default: Classes } = await import("@/app/teacher/classes/page");
  mocks.query.mockResolvedValueOnce({
    classes: [
      { _id: "a", name: "Period 1" },
      { _id: "b", name: "Period 2" },
    ],
    lessons: [],
    assignments: [],
  });
  const post = vi
    .fn()
    .mockResolvedValueOnce(
      new Response(JSON.stringify({ error: "No student has this username." }), { status: 400 }),
    )
    .mockResolvedValueOnce(new Response("{}"));
  vi.stubGlobal("fetch", post);
  try {
    render(await Classes());
    expect(screen.getByRole("button", { name: "Create class" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Assign lesson" })).toBeVisible();
    const submit = screen.getByRole("button", { name: "Enroll student" });
    const username = screen.getByLabelText("Student username");
    const classroom = within(submit.closest("form")!).getByLabelText("Class");
    fireEvent.change(classroom, { target: { value: "b" } });
    fireEvent.change(username, { target: { value: "mistake" } });
    fireEvent.click(submit);
    await screen.findByText("No student has this username.");
    expect(username).toHaveValue("mistake");
    fireEvent.change(username, { target: { value: "correct" } });
    fireEvent.click(submit);
    await screen.findByText("Student enrolled.");
    expect(username).toHaveValue("");
    expect(classroom).toHaveValue("b");
  } finally {
    vi.unstubAllGlobals();
  }
});
