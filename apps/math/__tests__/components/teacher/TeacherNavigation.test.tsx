import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { LessonPageLayout } from "@/components/textbook/LessonPageLayout";
import TeacherLayout from "@/app/teacher/layout";

const mock = vi.hoisted(() => ({
  path: vi.fn(),
  search: vi.fn(() => new URLSearchParams()),
  session: vi.fn().mockResolvedValue({ sub: "teacher" }),
}));
vi.mock("next/navigation", () => ({ usePathname: mock.path, useSearchParams: mock.search }));
vi.mock("@/lib/auth/server", () => ({ requireTeacherSessionClaims: mock.session }));

const links = [
  ["Teacher dashboard", "/teacher/dashboard"],
  ["Classes", "/teacher/classes"],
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
      "href",
      "/teacher/im3/units",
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
        : ["Classes", "Practice review", "Lesson assignments"].includes(name)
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
    for (const [name, href] of links.slice(0, 7)) {
      expect(screen.getByRole("link", { name })).toHaveAttribute("href", href + "?classId=c2");
    }
  },
);

vi.mock("@/lib/courses/catalog", () => import("@/__tests__/fixtures/course-catalog"));
