import { render, screen, within, fireEvent } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { HeaderSimple } from "@/components/header-simple";
import { Footer } from "@/components/footer";

afterEach(() => vi.unstubAllGlobals());
function signedIn() {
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
}
it("pairs the light header labels with the course's dark surface", async () => {
  signedIn();
  render(
    <AuthProvider>
      <HeaderSimple />
    </AuthProvider>,
  );
  const menu = await screen.findByLabelText(/^Account menu, /);
  expect(menu).toHaveAttribute("aria-label", "Account menu, TE");
  fireEvent.click(menu);
  expect(menu).toHaveClass("min-h-11", "min-w-11");
  const settings = screen.getByRole("link", { name: "Settings" });
  expect(settings).toHaveAttribute("href", "/settings");
  expect(settings).toHaveClass("min-h-11");
  const header = screen.getByRole("banner");
  expect(header).toHaveClass("bg-text-primary", "text-white");
  expect(
    within(screen.getByRole("navigation", { name: "Main navigation" })).getByRole("link", {
      name: "Curriculum",
    }),
  ).toHaveAttribute("href", "/curriculum");
});

it("pairs footer text and links with the same dark course surface", async () => {
  signedIn();
  render(
    <AuthProvider>
      <HeaderSimple />
      <Footer />
    </AuthProvider>,
  );
  await screen.findByLabelText(/^Account menu, /);
  const footer = screen.getByRole("contentinfo");
  expect(within(footer).queryByText("Preface")).toBeNull();
  expect(within(footer).queryByText("Gradebook")).toBeNull();
  expect(footer).toHaveClass("bg-text-primary");
  expect(within(footer).getByRole("link", { name: "Curriculum" })).toHaveAttribute(
    "href",
    "/curriculum",
  );
});
