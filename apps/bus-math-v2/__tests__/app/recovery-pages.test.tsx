import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import NotFound from "@/app/not-found";
import Search from "@/app/search/page";
import SignInError from "@/app/auth/error/page";

it("links a wrong address to the home route that opens the signed-in dashboard", () => {
  render(<NotFound />);
  expect(screen.getByRole("link", { name: "Curriculum" })).toHaveAttribute("href", "/curriculum");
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

it("locates a published lesson and counts a single search result", async () => {
  render(await Search({ searchParams: Promise.resolve({ q: "Launch Unit: A = L + E" }) }));
  expect(screen.getByText(/1 result for/)).toBeVisible();
  expect(screen.getByRole("link", { name: /Unit 1.*Lesson 0?1.*Launch Unit/ })).toHaveAttribute(
    "href",
    "/student/lesson/unit-1-lesson-1",
  );
});

it("labels capstone weeks and glossary terms", async () => {
  render(await Search({ searchParams: Promise.resolve({ q: "Demo Day and Final Reflection" }) }));
  expect(screen.getByRole("link", { name: /Capstone.*Week 13/ })).toBeVisible();
  render(await Search({ searchParams: Promise.resolve({ q: "Accounting Equation" }) }));
  expect(screen.getByRole("link", { name: /Glossary.*Accounting Equation/ })).toHaveAttribute(
    "href",
    "/backmatter/glossary#accounting-equation",
  );
});

it("provides both browse paths when no results match", async () => {
  render(await Search({ searchParams: Promise.resolve({ q: "no-such-term-12345" }) }));
  expect(screen.getByText(/0 results for/)).toBeVisible();
  expect(screen.getByRole("link", { name: "Curriculum" })).toHaveAttribute("href", "/curriculum");
  expect(screen.getByRole("link", { name: "Glossary" })).toHaveAttribute(
    "href",
    "/backmatter/glossary",
  );
});
