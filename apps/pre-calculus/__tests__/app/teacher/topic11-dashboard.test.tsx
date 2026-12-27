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
import { teacherReview } from "@/app/teacher/review";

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
    reviewIds: [],
    asOf: expect.any(Number),
  });
  const form = within(
    screen.getByRole("button", { name: "Confirm that you taught this" }).closest("form")!,
  );
  expect(screen.getByText("Student One")).toBeInTheDocument();
  expect(form.getByRole("combobox", { name: "Class" })).toHaveValue("class");
  expect(form.getByRole("option", { name: "Period 1" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Gradebook" })).toHaveAttribute(
    "href",
    "/teacher/gradebook",
  );
});

it("reviews each student once in bounded groups with a single cutoff", async () => {
  const ids = Array.from({ length: 40 }, (_, i) => "s" + i);
  const enrollments = ids.map((studentId) => ({ studentId, classId: "a", status: "active" }));
  enrollments.push({ studentId: "s2", classId: "b", status: "active" });
  const requests: string[][] = [];
  const dates = new Set<number>();
  mocks.query.mockImplementation(async (ref, args) => {
    expect(ref).toBe("teacher-data");
    expect(args.teacherId).toBe("teacher");
    expect(args.reviewIds.length).toBeLessThanOrEqual(2);
    requests.push(args.reviewIds);
    dates.add(args.asOf);
    return {
      classes: [{ _id: "a" }, { _id: "b" }],
      enrollments,
      students: args.reviewIds.map((id: string) => ({ id, pending: [] })),
    };
  });
  const review = await teacherReview("teacher");
  expect(dates.size).toBe(1);
  expect(requests[0]).toEqual([]);
  expect(requests.at(-1)).toEqual([]);
  expect(requests.flat()).toEqual(ids);
  expect(review.students.map((student) => student.id)).toEqual(ids);
  expect(review.enrollments).toHaveLength(41);
});

it.each(["class", "student", "withdrawal"])(
  "withholds a partial review after a %s change",
  async (change) => {
    let pendingRead = false;
    mocks.query.mockImplementation(async (ref, args) => {
      if (ref === "pending") {
        pendingRead = true;
        return { page: [], isDone: true };
      }
      const batch = args.reviewIds?.length;
      return {
        classes: [{ _id: "a" }],
        enrollments:
          pendingRead && change === "withdrawal"
            ? []
            : [
                {
                  studentId: "s",
                  classId: batch && change === "class" ? "b" : "a",
                  status: "active",
                },
              ],
        students: batch ? [{ id: change === "student" ? "other" : "s", pending: null }] : [],
      };
    });
    await expect(teacherReview("teacher")).rejects.toThrow(/roster/i);
    if (change === "withdrawal") expect(pendingRead).toBe(true);
  },
);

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
    if (ref === "teacher-data")
      return {
        classes: [{ _id: "c", name: "Class" }],
        enrollments: [{ _id: "e", studentId: "s", classId: "c", status: "active", enrolledAt: 1 }],
        students: [student],
      };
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
  const links = screen.getAllByRole("link", { name: /Learner.*login.*Beijing time/ });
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
    "/teacher/students/s#enrollment-e",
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

it("requires a standard choice and dates each saved competency level in school time", async () => {
  const { default: Student } = await import("@/app/teacher/students/[student]/page");
  mocks.query.mockResolvedValue({
    classes: [],
    standards: [
      { _id: "a", code: "HSF-BF.A.1c", description: "Compose functions." },
      { _id: "b", code: "HSF-BF.A.2", description: "Model a sequence." },
    ],
    assignments: [],
    lessons: [],
    enrollments: [],
    students: [
      {
        id: "s",
        name: "Learner",
        username: "login",
        competencies: [
          {
            _id: "saved",
            standardId: "b",
            masteryLevel: 0,
            lastUpdated: Date.UTC(2026, 11, 16, 17, 4),
          },
          { _id: "old", standardId: "inactive", masteryLevel: 3 },
        ],
        submissions: [],
      },
    ],
  });
  render(await Student({ params: Promise.resolve({ student: "s" }) }));
  const choice = screen.getByLabelText("Standard");
  expect(choice).toHaveValue("");
  expect(choice).toBeInvalid();
  fireEvent.change(choice, { target: { value: "b" } });
  expect(choice).toBeValid();
  expect(screen.getByText("HSF-BF.A.2: 0/4").closest("li")).toHaveTextContent(
    "Last saved · 17 Dec 2026, 01:04:00 Beijing time",
  );
  expect(screen.getByText("Standard unavailable: 3/4").closest("li")).toHaveTextContent(
    "Time unavailable",
  );
  expect(screen.getByText(/Use the date of the student/)).toBeVisible();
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
          classes: [{ _id: "m", name: "Morning" }],
          enrollments: [{ studentId: "s", classId: "m", status: "active" }],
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
    .mockResolvedValueOnce(Response.json({ ok: true }));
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
    .mockResolvedValueOnce(Response.json({ ok: true }));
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

it("shows pending work next to named check-ins and keeps the written response link exact", async () => {
  const active = {
    id: "a",
    username: "alex",
    name: "Alex",
    pending: [{ id: "work", createdAt: 1 }],
    competencies: [],
    submissions: [],
    checkIns: [],
  };
  const absent = {
    ...active,
    id: "b",
    username: "bo",
    name: "Bo",
    pending: [],
    checkIns: [
      { classId: "m", remaining: ["1.2", "2.1"], earlier: ["1.1", "2.2"], inactive: true },
    ],
  };
  mocks.query.mockImplementation(async (ref) =>
    ref === "candidates"
      ? []
      : {
          classes: [{ _id: "m", name: "Morning" }],
          students: [active, absent],
          enrollments: [
            { studentId: "a", classId: "m", status: "active" },
            { studentId: "b", classId: "m", status: "active" },
          ],
        },
  );
  render(await TeacherDashboard());
  const reviews = within(screen.getByRole("region", { name: "To review" }));
  const checkIns = within(screen.getByRole("region", { name: "Check in" }));
  expect(reviews.getByRole("link", { name: /Alex/ })).toHaveAttribute(
    "href",
    "/teacher/gradebook/a?response=work",
  );
  expect(checkIns.getByRole("link", { name: /Bo/ })).toHaveAttribute(
    "href",
    "/teacher/gradebook/b",
  );
  expect(checkIns.getByText(/Morning/)).toBeVisible();
  expect(checkIns.getByText(/7 days/)).toBeVisible();
  expect(checkIns.getByText(/2 assigned reflections.*1.2/)).toBeVisible();
  expect(checkIns.getByText(/Earlier reflections.*1\.1, 2\.2/)).toHaveTextContent(
    /new reflection/i,
  );
  expect(checkIns.queryByText(/Alex|overdue|behind/i)).toBeNull();
});

it("links the named Topic 1.1 confirmation from To review", async () => {
  mockTeacherQueries([
    {
      learnerId: "s",
      learnerName: "Student One",
      submissionId: "intro",
      acknowledgedAt: 1,
      lessonLabel: "Change in Tandem",
      classChoices: [{ classId: "c", className: "Morning" }],
    },
  ]);
  render(await TeacherDashboard());
  const reviews = within(screen.getByRole("region", { name: "To review" }));
  const link = reviews.getByRole("link", { name: /Student One/ });
  expect(link).toHaveAttribute("href", "#introduction-intro");
  expect(document.getElementById("introduction-intro")).toContainElement(
    screen.getByRole("button", { name: "Confirm that you taught this" }),
  );
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ delivery: "new" })));
  try {
    fireEvent.click(screen.getByRole("button", { name: "Confirm that you taught this" }));
    await waitFor(() => expect(reviews.queryByRole("link", { name: /Student One/ })).toBeNull());
  } finally {
    vi.unstubAllGlobals();
  }
});

it.each(["dashboard", "gradebook"])(
  "groups the %s by active class with one set of student work",
  async (route) => {
    const { default: Gradebook } = await import("@/app/teacher/gradebook/page");
    const student = {
      id: "s",
      name: "Alex",
      username: "alex1",
      pending: [{ id: "row", createdAt: 1 }],
      submissions: [],
      competencies: [],
    };
    const other = { ...student, id: "t", username: "alex2", pending: [] };
    const data = {
      classes: [
        { _id: "m", name: "Morning" },
        { _id: "a", name: "Afternoon" },
        { _id: "empty", name: "Evening" },
      ],
      students: [student, other],
      enrollments: [
        { _id: "1", classId: "m", studentId: "s", status: "active", enrolledAt: 1 },
        { _id: "2", classId: "a", studentId: "s", status: "active", enrolledAt: 1 },
        { _id: "3", classId: "a", studentId: "t", status: "active", enrolledAt: 1 },
        { _id: "4", classId: "m", studentId: "t", status: "withdrawn", enrolledAt: 1 },
      ],
      standards: [],
    };
    mocks.query.mockImplementation(async (ref) => (ref === "candidates" ? [] : data));
    const view = render(route === "dashboard" ? await TeacherDashboard() : await Gradebook());
    const morning = within(screen.getByRole("region", { name: "Morning" }));
    const afternoon = within(screen.getByRole("region", { name: "Afternoon" }));
    expect(morning.queryByText("Alex (alex2)")).toBeNull();
    expect(afternoon.getByText("Alex (alex2)")).toBeVisible();
    expect(screen.getByRole("region", { name: "Evening" })).toHaveTextContent(
      "No students are enrolled in this class.",
    );
    expect(screen.getByRole("heading", { name: "Answers to review (1)" })).toBeVisible();
    expect(screen.getAllByRole("link", { name: /alex1.*Beijing time/ })).toHaveLength(1);
    expect(
      within(screen.getByRole("navigation", { name: "Class rosters" })).getByRole("link", {
        name: "Afternoon",
      }),
    ).toHaveAttribute("href", "#roster-a");
    const panel = document.getElementById("practice-s")!;
    expect(document.querySelectorAll("#practice-s")).toHaveLength(1);
    expect(panel).not.toHaveAttribute("open");
    fireEvent.click(afternoon.getByText("Alex (alex1)"));
    const shared = afternoon.getByRole("link", { name: /Open shared practice/ });
    expect(shared).toHaveAttribute("href", "#practice-s");
    // Native fragment navigation would move keyboard focus away from the summary.
    expect(fireEvent.click(shared)).toBe(false);
    expect(panel).toHaveAttribute("open");
    expect(panel.querySelector("summary")).toHaveFocus();
    expect(
      screen
        .getAllByRole("link", { name: "Review all skill checks for Alex" })
        .filter((link) => link.getAttribute("href") === "/teacher/gradebook/s?practice=1"),
    ).toHaveLength(1);
    for (const group of [morning, afternoon]) {
      expect(
        group.getByRole("link", { name: "Review written responses for Alex (alex1)" }),
      ).toHaveAttribute("href", "/teacher/gradebook/s");
    }
    expect(morning.getByRole("link", { name: "Manage Alex (alex1) in Morning" })).toHaveAttribute(
      "href",
      "/teacher/students/s#enrollment-1",
    );
    expect(
      afternoon.getByRole("link", { name: "Manage Alex (alex1) in Afternoon" }),
    ).toHaveAttribute("href", "/teacher/students/s#enrollment-2");
    const reset = vi.fn().mockResolvedValue(new Response(null, { status: 403 }));
    vi.stubGlobal("fetch", reset);
    try {
      for (const [classId, group] of [
        ["m", morning],
        ["a", afternoon],
      ] as const) {
        fireEvent.click(group.getByRole("button", { name: "Reset password for alex1" }));
        fireEvent.click(group.getByRole("button", { name: "Confirm reset" }));
        await group.findByRole("alert");
        expect(JSON.parse(reset.mock.calls.at(-1)![1].body)).toEqual({ studentId: "s", classId });
      }
    } finally {
      vi.unstubAllGlobals();
    }
    view.unmount();
    mocks.query.mockResolvedValue({
      ...data,
      students: [student],
      enrollments: data.enrollments.slice(0, 2),
    });
    const { default: Settings } = await import("@/app/teacher/students/[student]/page");
    render(await Settings({ params: Promise.resolve({ student: "s" }) }));
    for (const enrollment of data.enrollments.slice(0, 2)) {
      const target = document.getElementById("enrollment-" + enrollment._id)!;
      expect(target.closest("form")?.querySelector('[name="enrollmentId"]')).toHaveValue(
        enrollment._id,
      );
    }
  },
);
