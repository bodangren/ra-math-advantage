import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Footer } from "@/components/footer";

const auth = vi.hoisted(() => ({ role: "teacher" as string | null }));
vi.mock("@math-platform/app-shell/auth", () => ({
  useAuth: () => ({ profile: auth.role ? { role: auth.role } : null }),
}));
describe("footer accessibility", () => {
  it.each([null, "student", "parent"])("hides teacher links for %s", (role) => {
    auth.role = role;
    const { container } = render(<Footer />);
    expect(screen.queryByText("Teacher Resources")).toBeNull();
    expect(container.querySelector('a[href^="/teacher/"]')).toBeNull();
    expect(screen.getByRole("link", { name: "Glossary" })).toHaveAttribute("href", "/glossary");
    expect(screen.getByRole("link", { name: "Curriculum" })).toBeVisible();
  });
  it("uses a second-level brand heading and named navigation regions", () => {
    auth.role = "teacher";
    render(<Footer />);
    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByRole("link", { name: "Teacher dashboard" })).toHaveAttribute(
      "href",
      "/teacher/dashboard",
    );
    expect(within(footer).getByRole("link", { name: "Lesson progress" })).toHaveAttribute(
      "href",
      "/teacher/gradebook",
    );
    expect(
      within(footer).getByRole("heading", { level: 2, name: "RA Math Advantage" }),
    ).toBeInTheDocument();
    expect(within(footer).getByRole("navigation", { name: "Quick Links" })).toBeInTheDocument();
    expect(
      within(footer).getByRole("navigation", { name: "Teacher Resources" }),
    ).toBeInTheDocument();
  });
});
