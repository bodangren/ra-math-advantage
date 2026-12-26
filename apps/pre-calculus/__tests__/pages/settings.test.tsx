import { expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import Settings from "@/app/settings/page";
const session = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/server", () => ({ requireServerSessionClaims: session }));
const fetchAccount = vi.hoisted(() => vi.fn());
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: fetchAccount,
  internal: { auth: { getAccountSettingsContext: "account" } },
}));
it("shows settings for the signed-in account and returns to the dashboard", async () => {
  session.mockResolvedValue({ sub: "person", username: "learner", role: "student" });
  fetchAccount.mockResolvedValue({
    username: "learner",
    role: "student",
    organizationName: "School",
  });
  render(await Settings());
  expect(session).toHaveBeenCalledWith("/settings");
  expect(screen.getByRole("link", { name: "Back to dashboard" })).toHaveAttribute(
    "href",
    "/student/dashboard",
  );
  expect(screen.getByText("learner")).toBeVisible();
  expect(screen.getByLabelText("Current password")).toBeVisible();
  expect(screen.getByLabelText("Select theme")).toBeVisible();
  expect(fetchAccount).toHaveBeenCalledWith("account", { profileId: "person" });
  expect(screen.getByText("School")).toBeVisible();
  expect(screen.getByLabelText("New password")).toHaveAttribute("maxlength", "255");
});
