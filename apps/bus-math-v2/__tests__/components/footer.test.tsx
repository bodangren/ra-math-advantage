import type { ReactNode } from "react";

import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Footer } from "../../components/footer";

let role: string | undefined;
vi.mock("../../../../packages/app-shell/src/auth/AuthProvider", () => ({
  useAuth: () => ({ profile: role ? { role } : null }),
}));

vi.mock("next/link", () => ({
  __esModule: true,
  default: ({ children, href, ...rest }: { children: ReactNode; href: string }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

describe("Footer", () => {
  it.each([undefined, "student"])("shows only public links for %s", (value) => {
    role = value;
    render(<Footer />);

    expect(
      screen.getByRole("heading", { name: /Math for Business Operations/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Curriculum" })).toHaveAttribute("href", "/curriculum");
    expect(screen.queryByText("Teacher Dashboard")).toBeNull();
    expect(screen.queryByText("Backward Design")).toBeNull();
    expect(screen.queryByText("PBL Methodology")).toBeNull();
    expect(screen.queryByText("Support")).toBeNull();
    expect(screen.getByRole("link", { name: /Getting Started/i })).toBeInTheDocument();
  });

  it.each(["teacher", "admin"])("retains the resources for %s", (value) => {
    role = value;
    render(<Footer />);
    expect(screen.getByRole("link", { name: "Teacher Dashboard" })).toHaveAttribute(
      "href",
      "/teacher/dashboard",
    );
    expect(screen.getByRole("link", { name: "Backward Design" })).toBeVisible();
    expect(screen.queryByText("Support")).toBeNull();
  });
});
