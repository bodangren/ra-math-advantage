import { render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { HeaderSimple } from "@/components/header-simple";
import { Footer } from "@/components/footer";

vi.mock("@math-platform/app-shell/components", () => ({
  UserMenu: () => null,
}));

it("pairs the light header labels with the course's dark surface", () => {
  render(<HeaderSimple />);
  const header = screen.getByRole("banner");
  expect(header).toHaveClass("bg-text-primary", "text-white");
  expect(within(header).getByRole("link", { name: "Curriculum" })).toHaveAttribute(
    "href",
    "/curriculum",
  );
});

it("pairs footer text and links with the same dark course surface", () => {
  render(<Footer />);
  const footer = screen.getByRole("contentinfo");
  expect(footer).toHaveClass("bg-text-primary");
  expect(within(footer).getByRole("link", { name: "Curriculum" })).toHaveAttribute(
    "href",
    "/curriculum",
  );
});
