import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

const mockClaims = {
  sub: "p1",
  username: "user1",
  role: "student" as const,
  organizationId: "org1",
  iat: 0,
  exp: 9999999999,
};

vi.mock("@/lib/auth/server", () => ({
  requireServerSessionClaims: vi.fn().mockResolvedValue(mockClaims),
}));

vi.mock("next/navigation", () => ({
  useRouter: vi.fn().mockReturnValue({ push: vi.fn() }),
  useSearchParams: vi.fn().mockReturnValue({ get: vi.fn().mockReturnValue(null) }),
}));

vi.mock("@/components/auth/AuthProvider", () => ({
  useAuth: vi.fn().mockReturnValue({
    user: { id: "p1" },
    profile: { role: "student" },
    loading: false,
    signIn: vi.fn(),
    signOut: vi.fn(),
  }),
}));

describe("SettingsPage", () => {
  it("renders settings heading", async () => {
    const { default: SettingsPage } = await import("@/app/settings/page");
    const jsx = await SettingsPage();
    render(jsx);
    const { requireServerSessionClaims } = await import("@/lib/auth/server");
    expect(requireServerSessionClaims).toHaveBeenCalledWith("/settings");
    expect(screen.getByLabelText("Select theme")).toBeVisible();
    expect(screen.getByLabelText("New password")).toHaveAttribute("maxlength", "255");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/settings/i);
  });

  it("renders change password section", async () => {
    const { default: SettingsPage } = await import("@/app/settings/page");
    const jsx = await SettingsPage();
    render(jsx);
    expect(screen.getByText(/change password/i)).toBeInTheDocument();
  });
});

it.each([
  ["student", "/student/dashboard"],
  ["teacher", "/teacher/dashboard"],
  ["admin", "/teacher/dashboard"],
  ["parent", "/parent"],
] as const)("returns the %s to their own dashboard with phone margins", async (role, path) => {
  const { requireServerSessionClaims } = await import("@/lib/auth/server");
  vi.mocked(requireServerSessionClaims).mockResolvedValueOnce({ ...mockClaims, role });
  const { default: SettingsPage } = await import("@/app/settings/page");
  const { container } = render(await SettingsPage());
  expect(screen.getByRole("link", { name: /back to dashboard/i })).toHaveAttribute("href", path);
  expect(container.firstElementChild).toHaveClass("px-4", "sm:px-6");
});

it.each([
  ["student", 1],
  ["teacher", 0],
] as const)("shows the class code field only to a student: %s", async (role, count) => {
  const { requireServerSessionClaims } = await import("@/lib/auth/server");
  vi.mocked(requireServerSessionClaims).mockResolvedValueOnce({ ...mockClaims, role });
  const { default: SettingsPage } = await import("@/app/settings/page");
  render(await SettingsPage());
  expect(screen.queryAllByLabelText("Class code")).toHaveLength(count);
});
