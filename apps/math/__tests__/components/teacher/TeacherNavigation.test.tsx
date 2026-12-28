import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { LessonPageLayout } from "@/components/textbook/LessonPageLayout";
import TeacherLayout from "@/app/teacher/layout";
import { TeacherNavigation } from "@/components/teacher/TeacherNavigation";
import { COURSES } from "@/lib/courses/registry";

const mock = vi.hoisted(() => ({
  path: vi.fn(),
  search: vi.fn(() => new URLSearchParams()),
  session: vi.fn().mockResolvedValue({ sub: "teacher" }),
  router: { refresh: vi.fn() },
}));
vi.mock("next/navigation", () => ({
  usePathname: mock.path,
  useSearchParams: mock.search,
  useRouter: () => mock.router,
}));
vi.mock("@/lib/auth/server", () => ({ requireTeacherSessionClaims: mock.session }));

const links = [
  ["Teacher dashboard", "/teacher/dashboard"],
  ["Classes", "/teacher/classes"],
  ["Class start", "/teacher/im3/class-start"],
  ["Students", "/teacher/students"],
  ["Lesson progress", "/teacher/gradebook"],
  ["Scores by standard", "/teacher/im3/competency"],
  ["Lesson assignments", "/teacher/im3/lessons"],
  ["Practice review", "/teacher/dashboard/srs"],
  ["Tests and retakes", "/teacher/assessments"],
  ["Modules", "/teacher/im3/units"],
  ["Account settings", "/settings"],
] as const;

describe("Teacher navigation", () => {
  it("checks the session before showing any teacher links", async () => {
    mock.session.mockRejectedValueOnce(new Error("redirect"));
    await expect(TeacherLayout({ children: "Private" })).rejects.toThrow("redirect");
    expect(mock.session).toHaveBeenCalledWith("/auth/login", "/student/dashboard");
  });

  it("offers one dashboard exit in a lesson preview and keeps the teacher route", async () => {
    mock.path.mockReturnValue("/teacher/im3/lesson/intro");
    const preview = (
      <LessonPageLayout
        lessonTitle="Linear Functions"
        moduleLabel="Module 1"
        lessonNumber={1}
        phases={[]}
        showTeacherPreviewBadge
      >
        Teacher content
      </LessonPageLayout>
    );
    render(await TeacherLayout({ children: preview }));
    expect(screen.getByText("Teacher Preview")).toBeVisible();
    expect(screen.getByRole("link", { name: /dashboard/i })).toHaveAttribute(
      "href",
      "/teacher/dashboard",
    );
  });

  it.each([
    ...links.slice(0, -1),
    ["Students", "/teacher/im3/students/one/competency"],
    ["Modules", "/teacher/im3/lesson/intro"],
  ] as const)("shows one current section for %s at %s", async (current, path) => {
    mock.path.mockReturnValue(path);
    render(await TeacherLayout({ children: "Teacher content" }));
    const nav = screen.getByRole("navigation", { name: "Teacher navigation" });
    expect(nav).not.toHaveClass("fixed");
    expect(screen.getByText("Teacher content")).toBeVisible();
    const menu = within(nav);
    expect(menu.getByRole("link", { name: "Integrated Math 3" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    for (const [name, href] of links) {
      const link = menu.getByRole("link", { name });
      expect(link).toBeVisible();
      expect(link).toHaveAttribute("href", href);
    }
    expect(menu.getByRole("link", { current: "page" })).toHaveAccessibleName(current);
  });
});

it("keeps filters only between roster pages and drops a student ID and answer link", async () => {
  mock.path.mockReturnValue("/teacher/students");
  mock.search.mockReturnValue(new URLSearchParams("id=one&reviewLesson=l1&classId=c1&q=Al+Smith"));
  render(await TeacherLayout({ children: "Roster" }));
  for (const [name, path] of links) {
    const scoped = [
      "Students",
      "Teacher dashboard",
      "Lesson progress",
      "Scores by standard",
    ].includes(name);
    expect(screen.getByRole("link", { name })).toHaveAttribute(
      "href",
      scoped
        ? path + "?classId=c1&q=Al+Smith"
        : ["Classes", "Class start", "Practice review", "Lesson assignments"].includes(name)
          ? path + "?classId=c1"
          : path,
    );
  }
});

it.each(["/teacher/im3/lessons", "/teacher/dashboard/srs", "/teacher/classes"])(
  "keeps the selected class from %s without student details",
  async (path) => {
    mock.path.mockReturnValue(path);
    mock.search.mockReturnValue(new URLSearchParams("classId=c2&q=Lee&id=one"));
    render(await TeacherLayout({ children: "Class" }));
    for (const [name, href] of links.slice(0, 8)) {
      expect(screen.getByRole("link", { name })).toHaveAttribute("href", href + "?classId=c2");
    }
  },
);

it.each([
  ["/teacher/im3/lessons", "/teacher/precalc/lessons", "/teacher/im1/lessons"],
  ["/teacher/gradebook", "/teacher/gradebook?course=precalc", "/teacher/gradebook?course=im1"],
  ["/teacher/dashboard/srs", "/teacher/precalc/review", "/teacher/im1/units"],
  ["/teacher/assessments", "/teacher/precalc/assessments", "/teacher/im1/assessments"],
  ["/teacher/im3/lesson/intro", "/teacher/precalc/units", "/teacher/im1/units"],
])("keeps the page and drops the class when the course changes from %s", (path, ap, first) => {
  mock.path.mockReturnValue(path);
  mock.search.mockReturnValue(new URLSearchParams("classId=c1&q=Lee"));
  render(<TeacherNavigation courses={COURSES} />);
  const courses = within(screen.getByRole("list", { name: "Courses" }));
  expect(courses.getByRole("link", { current: true })).toHaveAccessibleName("Integrated Math 3");
  expect(courses.getByRole("link", { name: "AP Precalculus" })).toHaveAttribute("href", ap);
  expect(courses.getByRole("link", { name: "Integrated Math 1" })).toHaveAttribute("href", first);
});

it("names Integrated Math 3 in the link from a different course", () => {
  mock.path.mockReturnValue("/teacher/classes");
  mock.search.mockReturnValue(new URLSearchParams("course=precalc&classId=c1"));
  render(<TeacherNavigation courses={COURSES} />);
  expect(screen.getByRole("link", { name: "Integrated Math 3" })).toHaveAttribute(
    "href",
    "/teacher/classes?course=im3",
  );
});

it("opens and closes the page list with one button on a phone", () => {
  mock.path.mockReturnValue("/teacher/students");
  mock.search.mockReturnValue(new URLSearchParams());
  render(<TeacherNavigation courses={COURSES} />);
  const menu = screen.getByRole("button", { name: "Menu · Students" });
  const list = document.getElementById(menu.getAttribute("aria-controls")!);
  expect(menu).toHaveAttribute("aria-expanded", "false");
  expect(list).toHaveClass("hidden", "sm:flex");
  fireEvent.click(menu);
  expect(menu).toHaveAttribute("aria-expanded", "true");
  expect(list).not.toHaveClass("hidden");
  fireEvent.click(screen.getByRole("link", { name: "Lesson progress" }));
  expect(menu).toHaveAttribute("aria-expanded", "false");
});

it("reads the courses again after the teacher leaves Classes", () => {
  mock.search.mockReturnValue(new URLSearchParams());
  mock.path.mockReturnValue("/teacher/classes");
  const view = render(<TeacherNavigation courses={[]} />);
  expect(mock.router.refresh).not.toHaveBeenCalled();
  mock.path.mockReturnValue("/teacher/dashboard");
  view.rerender(<TeacherNavigation courses={[]} />);
  expect(mock.router.refresh).toHaveBeenCalledOnce();
  mock.path.mockReturnValue("/teacher/students");
  view.rerender(<TeacherNavigation courses={COURSES} />);
  expect(mock.router.refresh).toHaveBeenCalledOnce();
});

it("marks Practice review on the AP gradebook", () => {
  mock.path.mockReturnValue("/teacher/precalc/review/gradebook");
  mock.search.mockReturnValue(new URLSearchParams());
  render(<TeacherNavigation courses={COURSES} />);
  expect(screen.getByRole("link", { current: "page" })).toHaveAccessibleName("Practice review");
});

vi.mock("@/lib/courses/catalog", () => import("@/__tests__/fixtures/course-catalog"));
