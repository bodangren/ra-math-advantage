import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import React from "react";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => ({ get: () => null }),
}));

describe("ForgotPasswordPage", () => {
  it("directs students to a current teacher and staff to the school app operator", async () => {
    const { default: ForgotPasswordPage } = await import("@/app/auth/forgot-password/page");
    render(React.createElement(ForgotPasswordPage));
    expect(screen.getByRole("heading", { name: "Students" })).toBeInTheDocument();
    expect(
      screen.getByText(/ask your current teacher to reset your password/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Teachers and administrators" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/manages the school app to restore your existing account/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/change your temporary password in settings/i)).toBeInTheDocument();
  });

  it("has a link back to login", async () => {
    const { default: ForgotPasswordPage } = await import("@/app/auth/forgot-password/page");
    render(React.createElement(ForgotPasswordPage));
    expect(screen.getByRole("link", { name: /back to sign in/i })).toHaveAttribute(
      "href",
      "/auth/login",
    );
  });
});
