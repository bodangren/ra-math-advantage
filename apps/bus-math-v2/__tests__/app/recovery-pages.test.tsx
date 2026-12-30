import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import NotFound from "@/app/not-found";
import SignInError from "@/app/auth/error/page";

it("links a wrong address to the home route that opens the signed-in dashboard", () => {
  render(<NotFound />);
  expect(screen.getByRole("heading", { name: "Page not found" })).toBeVisible();
  expect(screen.getByRole("link", { name: "Go to dashboard" })).toHaveAttribute("href", "/");
});

it("gives a sign-in error a link back to sign in", () => {
  render(<SignInError />);
  expect(screen.getByRole("link", { name: "Back to sign in" })).toHaveAttribute(
    "href",
    "/auth/login",
  );
});
