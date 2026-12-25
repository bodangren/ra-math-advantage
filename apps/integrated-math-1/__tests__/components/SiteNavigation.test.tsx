import { render, screen, within, fireEvent } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { HeaderSimple } from "@/components/header-simple";
import { Footer } from "@/components/footer";

afterEach(() => vi.unstubAllGlobals());
it("pairs the light header labels with the course's dark surface", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json({
        authenticated: true,
        user: { id: "a" },
        profile: { role: "student", display_name: "Test" },
      }),
    ),
  );
  render(
    <AuthProvider>
      <HeaderSimple />
    </AuthProvider>,
  );
  const menu = await screen.findByLabelText("Account menu");
  fireEvent.click(menu);
  expect(screen.queryByText("Settings")).toBeNull();
  const header = screen.getByRole("banner");
  expect(header).toHaveClass("bg-text-primary", "text-white");
  expect(
    within(screen.getByRole("navigation", { name: "Main navigation" })).getByRole("link", {
      name: "Curriculum",
    }),
  ).toHaveAttribute("href", "/curriculum");
});

it("pairs footer text and links with the same dark course surface", () => {
  render(<Footer />);
  const footer = screen.getByRole("contentinfo");
  expect(within(footer).queryByText("Preface")).toBeNull();
  expect(within(footer).queryByText("Gradebook")).toBeNull();
  expect(footer).toHaveClass("bg-text-primary");
  expect(within(footer).getByRole("link", { name: "Curriculum" })).toHaveAttribute(
    "href",
    "/curriculum",
  );
});
