import { afterEach, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { HeaderSimple } from "@/components/header-simple";

const router = vi.hoisted(() => ({ replace: vi.fn(), push: vi.fn() }));
vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => router }));
vi.mock("next/link", () => ({
  default: (props: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a {...props} onClick={(event) => event.preventDefault()} />
  ),
}));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});
async function openPage(role?: string) {
  const session = role
    ? { authenticated: true, user: { id: "a" }, profile: { role, displayName: "Demo User" } }
    : { authenticated: false };
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json(session)),
  );
  render(
    <AuthProvider>
      <HeaderSimple />
    </AuthProvider>,
  );
  if (role) await screen.findByLabelText(/^Account menu, /);
  else await screen.findByRole("link", { name: "Sign in" });
  return screen.getByRole("banner");
}
it("shows signed-out links on phones and keeps the sign-in label readable", async () => {
  const header = await openPage();
  expect(header).toHaveClass("text-white");
  expect(router.replace).not.toHaveBeenCalled();
  const toggle = screen.getByLabelText("Course menu");
  fireEvent.click(toggle);
  fireEvent.keyDown(toggle, { key: "Escape" });
  expect(toggle.closest("details")).not.toHaveAttribute("open");
  expect(toggle).toHaveFocus();
  fireEvent.click(toggle);
  const mobile = within(screen.getByRole("navigation", { name: "Course navigation" }));
  for (const name of ["Home", "Preface", "Curriculum"])
    expect(mobile.getByRole("link", { name })).toBeVisible();
  fireEvent.click(mobile.getByRole("link", { name: "Curriculum" }));
  expect(toggle.closest("details")).not.toHaveAttribute("open");
});
it.each([
  ["student", "/student/dashboard"],
  ["teacher", "/teacher/dashboard"],
  ["admin", "/teacher/dashboard"],
  ["parent", "/parent"],
])("links the %s dashboard in the brand and both menus", async (role, url) => {
  const header = await openPage(role);
  await waitFor(() => expect(router.replace).toHaveBeenCalledWith(url));
  expect(header.querySelector("a")).toHaveAttribute("href", url);
  const menu = screen.getByLabelText("Course menu");
  fireEvent.click(menu);
  for (const name of ["Course navigation", "Main navigation"]) {
    const nav = within(screen.getByRole("navigation", { name }));
    expect(nav.getByRole("link", { name: "Dashboard" })).toHaveAttribute("href", url);
    expect(nav.queryByRole("link", { name: "Home" })).toBeNull();
    if (role === "student")
      expect(nav.getByRole("link", { name: "My courses" })).toHaveAttribute(
        "href",
        "/student/dashboard",
      );
    else expect(nav.queryByRole("link", { name: "My courses" })).toBeNull();
  }
  const account = screen.getByLabelText(/^Account menu, /);
  expect(account).toHaveAttribute("aria-label", "Account menu, DU");
  fireEvent.click(account);
  expect(menu.closest("details")).not.toHaveAttribute("open");
  const panel = account.closest("details")!;
  expect(within(panel).getByRole("link", { name: "Dashboard" })).toHaveAttribute("href", url);
  expect(panel.querySelector(".bg-popover")).toHaveClass("text-popover-foreground");
  fireEvent.click(within(panel).getByRole("link", { name: "Settings" }));
  expect(panel).not.toHaveAttribute("open");
  fireEvent.click(account);
  fireEvent.keyDown(account, { key: "Escape" });
  expect(panel).not.toHaveAttribute("open");
  expect(account).toHaveFocus();
  fireEvent.click(account);
  fireEvent.click(document.body);
  expect(panel).not.toHaveAttribute("open");
});
