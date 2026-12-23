import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import TeacherLayout from "@/app/teacher/layout";

const mock = vi.hoisted(() => ({ path: vi.fn(), session: vi.fn() }));
vi.mock("next/navigation", () => ({ usePathname: mock.path }));
vi.mock("@/lib/auth/server", () => ({ requireTeacherSessionClaims: mock.session }));

const links = [
  ["Dashboard", "/teacher/dashboard"],
  ["Classes", "/teacher/classes"],
  ["Students", "/teacher/students"],
  ["Gradebook", "/teacher/gradebook"],
  ["Scores by standard", "/teacher/competency"],
  ["Lessons", "/teacher/lessons"],
  ["Practice review", "/teacher/dashboard/srs"],
  ["Tests", "/teacher/assessments"],
  ["Units", "/teacher/units"],
  ["Settings", "/settings"],
] as const;

describe("Teacher navigation", () => {
  it("checks the session before showing any teacher links", async () => {
    mock.session.mockRejectedValueOnce(new Error("redirect"));
    await expect(TeacherLayout({ children: "Private" })).rejects.toThrow("redirect");
    expect(mock.session).toHaveBeenCalledWith("/auth/login", "/student/dashboard");
  });

  it.each([
    ...links.slice(0, -1),
    ["Students", "/teacher/students/one/competency"],
    ["Units", "/teacher/lesson/intro"],
  ] as const)("shows one current section for %s at %s", async (current, path) => {
    mock.path.mockReturnValue(path);
    render(await TeacherLayout({ children: "Teacher content" }));
    const nav = screen.getByRole("navigation", { name: "Teacher navigation" });
    expect(nav).not.toHaveClass("fixed");
    expect(screen.getByText("Teacher content")).toBeVisible();
    const menu = within(nav);
    for (const [name, href] of links) {
      const link = menu.getByRole("link", { name });
      expect(link).toBeVisible();
      expect(link).toHaveAttribute("href", href);
    }
    expect(menu.getByRole("link", { current: "page" })).toHaveAccessibleName(current);
  });
});
