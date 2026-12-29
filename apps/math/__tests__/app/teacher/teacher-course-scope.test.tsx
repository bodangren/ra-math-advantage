import { beforeEach, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { TeacherNavigation } from "@/components/teacher/TeacherNavigation";
import Dashboard from "@/app/teacher/dashboard/page";
import Students from "@/app/teacher/students/page";
import Gradebook from "@/app/teacher/gradebook/page";
import Classes from "@/app/teacher/classes/page";
import Units from "@/app/teacher/[course]/units/page";
import { getCourse } from "@/lib/courses/registry";

const mocks = vi.hoisted(() => ({
  query: vi.fn(),
  courses: vi.fn(),
  path: vi.fn(),
  params: vi.fn(),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: mocks.path,
  useSearchParams: mocks.params,
  notFound: () => {
    throw new Error("missing");
  },
  redirect: () => {
    throw new Error("redirect");
  },
}));
vi.mock("@/lib/auth/server", () => ({
  requireTeacherSessionClaims: async () => ({ sub: "teacher" }),
}));
vi.mock("@/lib/courses/catalog", () => ({
  enrolledCourses: mocks.courses,
  availableCourses: [{ courseKey: "im2", unitLabel: "Module" }],
}));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: mocks.query,
  internal: {
    integrated: { getLesson: "read" },
    auth: { listActiveCourses: "active" },
    teacher: {
      getTeacherDashboardData: "dashboard",
      getTeacherGradebookData: "gradebook",
      getTeacherStudentDetail: "detail",
      getStandardsCoverage: "units",
      lessonAssignment: {
        getAvailableLessons: "available",
        getTeacherClassesWithLessons: "classes",
      },
    },
    learningEvidence: { getIm3GraphTeacherExposureCandidates: "graph" },
  },
}));
const entries = [getCourse("im1"), getCourse("im2"), getCourse("im3")];
beforeEach(() => {
  vi.clearAllMocks();
  mocks.courses.mockResolvedValue(entries);
  mocks.query.mockImplementation(async (ref: string) => {
    if (ref === "classes")
      return [
        { classId: "a", courseKey: "im2", className: "Second" },
        { classId: "b", courseKey: "im1", className: "First" },
      ];
    if (ref === "active") return ["im1", "im2", "im3"];
    if (ref === "units") return { lessons: [], standards: [] };
    if (ref === "dashboard")
      return {
        teacher: { organizationName: "School" },
        classes: [{ id: "a", name: "Second" }],
        students: [
          {
            id: "s",
            username: "sam",
            displayName: "Sam",
            reviewLessons: [],
            assignedLessons: 1,
            completedAssignments: 0,
            progressPercentage: 0,
          },
        ],
      };
    if (ref === "gradebook")
      return { classes: [{ id: "a", name: "Second" }], rows: [], lessons: [] };
    if (ref === "detail") return { status: "not_found" };
    return [];
  });
});
it.each(["/teacher/im2/checkpoints", "/teacher/dashboard"])(
  "keeps the assigned course on report and assignment links from %s",
  (path) => {
    mocks.path.mockReturnValue(path);
    mocks.params.mockReturnValue(new URLSearchParams("course=im2&classId=a&q=Sam"));
    render(<TeacherNavigation courses={entries} />);
    expect(screen.getByRole("link", { name: "Lesson assignments" })).toHaveAttribute(
      "href",
      "/teacher/im2/lessons?classId=a",
    );
    expect(screen.getByRole("link", { name: "Lesson progress" })).toHaveAttribute(
      "href",
      "/teacher/gradebook?classId=a&q=Sam&course=im2",
    );
    expect(screen.getByRole("link", { name: "Checkpoint results" })).toHaveAttribute(
      "href",
      "/teacher/im2/checkpoints?classId=a&q=Sam",
    );
    expect(screen.getByRole("link", { name: "Tests and retakes" })).toHaveAttribute(
      "href",
      "/teacher/im2/assessments",
    );
    expect(screen.queryByRole("link", { name: "Practice review" })).toBeNull();
  },
);
it.each(["im1", "im2", "im3", "precalc"] as const)(
  "links the %s dashboard to the private offline report without a student or class identifier",
  async (course) => {
    mocks.courses.mockResolvedValue([getCourse(course)]);
    render(await Dashboard({ searchParams: Promise.resolve({ course, classId: "a", q: "Sam" }) }));
    screen.getByText("Standards and MAP Growth").click();
    const link = screen.getByRole("link", { name: /Download the standards and MAP Growth report/ });
    expect(link).toHaveAttribute("href", "/api/teacher/curriculum-review");
    expect(link).toHaveAttribute("download");
    expect(screen.getByText(/answer keys/i)).toBeVisible();
  },
);
it("uses the enrolled course on the dashboard and suppresses IM3 controls", async () => {
  mocks.courses.mockResolvedValue([getCourse("im1")]);
  render(await Dashboard());
  expect(mocks.query).toHaveBeenCalledWith(
    "dashboard",
    expect.objectContaining({ courseKey: "im1" }),
  );
  expect(mocks.query).not.toHaveBeenCalledWith("graph", expect.anything());
  expect(screen.queryByText("Common Core checks")).toBeNull();
  expect(screen.getByRole("link", { name: "View checkpoint results" })).toHaveAttribute(
    "href",
    "/teacher/im1/checkpoints",
  );
  expect(screen.getByRole("link", { name: "Sam" })).toHaveAttribute(
    "href",
    "/teacher/students?id=s&course=im1",
  );
});
it("keeps IM2 on roster pages and on the requested student", async () => {
  render(
    await Students({ searchParams: Promise.resolve({ course: "im2", classId: "a", id: "s" }) }),
  );
  expect(mocks.query).toHaveBeenCalledWith(
    "dashboard",
    expect.objectContaining({ courseKey: "im2", classId: "a" }),
  );
  expect(mocks.query).toHaveBeenCalledWith(
    "detail",
    expect.objectContaining({ courseKey: "im2", classId: "a", studentId: "s" }),
  );
  expect(mocks.query).not.toHaveBeenCalledWith("graph", expect.anything());
  expect(screen.getByRole("search").querySelector('input[name="course"]')).toHaveValue("im2");
});
it("infers a class course for a prior progress link and keeps it on module 13", async () => {
  render(await Gradebook({ searchParams: Promise.resolve({ classId: "a", unit: "13" }) }));
  expect(mocks.query).toHaveBeenCalledWith(
    "gradebook",
    expect.objectContaining({ courseKey: "im2", unitNumber: 13, classId: "a" }),
  );
  expect(screen.getByRole("link", { name: "Module 13" })).toHaveAttribute(
    "href",
    "/teacher/gradebook?unit=13&classId=a&course=im2",
  );
  expect(screen.getByRole("link", { name: "Class mastery" })).toHaveAttribute(
    "href",
    "/teacher/im2/competency?classId=a",
  );
});
it("opens the same module in lesson progress", async () => {
  render(
    await Units({
      params: Promise.resolve({ course: "im2" }),
      searchParams: Promise.resolve({ unit: "13", classId: "a" }),
    }),
  );
  expect(screen.getByRole("link", { name: "Lesson progress" })).toHaveAttribute(
    "href",
    "/teacher/gradebook?unit=13&classId=a&course=im2",
  );
});
it("selects the requested course in class setup", async () => {
  render(await Classes({ searchParams: Promise.resolve({ course: "im2" }) }));
  expect(screen.getByLabelText("Class")).toHaveValue("a");
  expect(screen.getByLabelText("Course")).toHaveValue("im2");
  expect(screen.getByRole("link", { name: "Assign lessons" })).toHaveAttribute(
    "href",
    "/teacher/im2/lessons?classId=a",
  );
});
it("rejects a course that the teacher cannot open before reading the roster", async () => {
  await expect(Dashboard({ searchParams: Promise.resolve({ course: "precalc" }) })).rejects.toThrow(
    "missing",
  );
  expect(mocks.query).not.toHaveBeenCalled();
});

it("returns from a preview to the class that the teacher selected", async () => {
  const { default: Lessons } = await import("@/app/teacher/[course]/lessons/page");
  const { default: Preview } = await import("@/app/teacher/[course]/lesson/[lessonSlug]/page");
  const lessonSlug = "module-1-lesson-1";
  const classId = "section 2";
  const params = Promise.resolve({ course: "im2", lessonSlug });
  const searchParams = Promise.resolve({ classId });
  mocks.params.mockReturnValue(new URLSearchParams({ classId }));
  mocks.query
    .mockResolvedValueOnce([{ classId, className: "Second", assignedLessonIds: [] }])
    .mockResolvedValueOnce([
      { lessonId: "lesson", slug: lessonSlug, title: "Geometry", unitNumber: 1, orderIndex: 1 },
    ])
    .mockResolvedValueOnce({
      unit: 1,
      number: 1,
      title: "Geometry",
      state: { prompt: "Compare lengths." },
      phases: [],
      standards: [],
      canSave: false,
    });
  const list = render(await Lessons({ params, searchParams }));
  expect(screen.getByRole("link", { name: "Preview" })).toHaveAttribute(
    "href",
    "/teacher/im2/lesson/module-1-lesson-1?classId=section+2",
  );
  list.unmount();
  render(await Preview({ params, searchParams }));
  expect(screen.getByRole("link", { name: "Lesson assignments" })).toHaveAttribute(
    "href",
    "/teacher/im2/lessons?classId=section+2",
  );
  expect(mocks.query).toHaveBeenLastCalledWith("read", {
    courseKey: "im2",
    profileId: "teacher",
    lessonSlug,
  });
});

it.each(["precalc", "im1", "im2", "im3"] as const)(
  "only links AP reflections from the AP gradebook (%s)",
  async (course) => {
    mocks.courses.mockResolvedValue([getCourse(course)]);
    mocks.query.mockResolvedValueOnce({
      classes: [],
      lessons: [],
      rows: [{ studentId: "s1", displayName: "Sam", username: "sam", cells: [] }],
    });
    render(await Gradebook({ searchParams: Promise.resolve({ course }) }));
    const gradebook = screen.queryByRole("link", { name: "AP Precalculus student responses" });
    const progress = screen.queryByRole("link", { name: "Topic progress for Sam" });
    if (course === "precalc") {
      expect(gradebook).toHaveAttribute("href", "/teacher/precalc/review/gradebook");
      expect(progress).toHaveAttribute("href", "/teacher/precalc/review/gradebook/s1?progress=1");
    } else {
      expect(gradebook).not.toBeInTheDocument();
      expect(progress).not.toBeInTheDocument();
    }
  },
);
