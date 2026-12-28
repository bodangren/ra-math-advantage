import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { coursePath } from "@/lib/courses/paths";
import { COURSES } from "@/lib/courses/registry";
import StudentLayout from "@/app/student/[course]/layout";
import TeacherLayout from "@/app/teacher/[course]/layout";
import CurriculumLayout from "@/app/curriculum/[course]/layout";
import Practice from "@/app/student/[course]/practice/page";
import Curriculum from "@/app/curriculum/page";
import { TeacherNavigation } from "@/components/teacher/TeacherNavigation";

const mocks = vi.hoisted(() => ({ query: vi.fn(), active: vi.fn(), start: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error("redirect " + url);
  },
  notFound: () => {
    throw new Error("missing");
  },
  useRouter: () => ({ refresh: vi.fn() }),
  usePathname: () => "/teacher/dashboard",
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/lib/auth/server", () => ({
  requireTeacherSessionClaims: async () => ({ sub: "teacher" }),
  requireStudentSessionClaims: async () => ({ sub: "student" }),
}));
vi.mock("@/lib/convex/server", () => ({
  api: { public: { listActiveCourses: "active" } },
  internal: {
    auth: { listCourseAccess: "courses" },
    queue: { sessions: { getActiveSession: "sessions", startDailySession: "start" } },
  },
  fetchQuery: mocks.active,
  fetchInternalQuery: mocks.query,
  fetchInternalMutation: mocks.start,
}));
vi.mock("@/components/student/PracticeSessionProvider", () => ({
  PracticeSessionProvider: () => null,
}));

function route(course: string) {
  return { params: Promise.resolve({ course }), children: "Course content" };
}
beforeEach(() => {
  vi.resetAllMocks();
  mocks.active.mockResolvedValue(["im3"]);
  mocks.query.mockResolvedValue([{ courseKey: "im3", status: "active" }]);
});

it("uses distinct registered paths for the same lesson slug", () => {
  expect(coursePath("student", "im3", "lesson/module-1-lesson-1")).toBe(
    "/student/im3/lesson/module-1-lesson-1",
  );
  expect(coursePath("teacher", "im1", "lesson/module-1-lesson-1")).toBe(
    "/teacher/im1/lesson/module-1-lesson-1",
  );
  expect(() => coursePath("student", "xyz", "practice")).toThrow();
});
it.each([StudentLayout, TeacherLayout, CurriculumLayout])(
  "rejects unknown or unavailable course routes",
  async (layout) => {
    await expect(layout(route("xyz"))).rejects.toThrow("missing");
    await expect(layout(route("im2"))).rejects.toThrow(
      layout === CurriculumLayout ? "missing" : "redirect",
    );
    render(await layout(route("im3")));
    expect(screen.getByText("Course content")).toHaveAttribute("data-course", "im3");
  },
);
it("withholds the public catalog when no course is active", async () => {
  mocks.active.mockResolvedValue([]);
  await expect(CurriculumLayout(route("im3"))).rejects.toThrow("missing");
  render(await Curriculum());
  expect(screen.queryByRole("link")).toBeNull();
});
it("lists only active published courses", async () => {
  mocks.active.mockResolvedValue(["xyz", "im3", "im3"]);
  render(await Curriculum());
  expect(screen.getAllByRole("link")).toHaveLength(1);
  expect(screen.getByRole("link", { name: "Integrated Math 3" })).toHaveAttribute(
    "href",
    "/curriculum/im3",
  );
});
it("checks the signed-in profile before allowing completed course access", async () => {
  mocks.query.mockResolvedValue([{ courseKey: "im3", status: "completed" }]);
  render(await StudentLayout(route("im3")));
  expect(mocks.query).toHaveBeenCalledWith("courses", { profileId: "student" });
  expect(screen.getByText("Course content")).toBeVisible();
});
it("does not start practice before verifying access, including on a direct page request", async () => {
  mocks.query.mockResolvedValue([
    { courseKey: "im3", status: "withdrawn" },
    { courseKey: "im1", status: "active" },
  ]);
  await expect(StudentLayout(route("im3"))).rejects.toThrow("redirect /student/dashboard");
  await expect(Practice(route("im3"))).rejects.toThrow("redirect /student/dashboard");
  expect(mocks.query.mock.calls.map(([method]) => method)).toEqual(["courses", "courses"]);
  expect(mocks.start).not.toHaveBeenCalled();
});
it("denies teacher access without a class and hides unavailable course links", async () => {
  mocks.query.mockResolvedValue([]);
  await expect(TeacherLayout(route("im3"))).rejects.toThrow("redirect /teacher/dashboard");
  expect(mocks.query).toHaveBeenCalledWith("courses", { profileId: "teacher" });
  render(<TeacherNavigation courses={[]} />);
  expect(screen.queryByRole("link", { name: "Lesson assignments" })).toBeNull();
  expect(screen.getByRole("link", { name: "Classes" })).toBeVisible();
});
it("sets a theme for each course", () => {
  const css = readFileSync("app/themes/courses.css", "utf8");
  for (const { courseKey } of COURSES) expect(css).toContain(`[data-course="${courseKey}"]`);
});

it("includes the Common Core source notice with the teacher course reports", async () => {
  render(await TeacherLayout(route("im3")));
  expect(
    screen.getByText(/National Governors Association Center for Best Practices/),
  ).toHaveTextContent("Council of Chief State School Officers. All rights reserved.");
});
