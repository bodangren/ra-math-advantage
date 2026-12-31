import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HeaderSimple } from "@/components/header-simple";
import { UserMenu } from "@/components/user-menu";

// Mock Next.js navigation
const mockPush = vi.fn();
const mockReplace = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: mockReplace,
  }),
  usePathname: () => "/",
}));

// UserMenu lives inside @math-platform/app-shell and imports `../auth/AuthProvider`
// via a package-relative path, so the mocked specifier must resolve to that exact
// module file. Mocking only `@math-platform/app-shell/auth` does not intercept the
// internal relative import and leaves the real AuthProvider in place. The path is
// computed inside `vi.hoisted` so it is available when vi.mock runs (which is
// hoisted above all other imports).
const { authProviderPath } = vi.hoisted(() => {
  // Repo layout: apps/bus-math-v2/__tests__/components/user-menu.test.tsx
  // Target:     packages/app-shell/src/auth/AuthProvider.tsx
  // Use the workspace path (process.cwd is the bus-math-v2 app when tests run).
  const fromCwd = (rel: string) => `${process.cwd()}/${rel}`;
  return {
    authProviderPath: fromCwd("../../packages/app-shell/src/auth/AuthProvider.tsx"),
  };
});

const mockSignOut = vi.fn();

type MockProfile = {
  id: string;
  username: string;
  role: "student" | "teacher" | "admin";
  organization_id: string;
  display_name: string | null;
  avatar_url: string | null;
  metadata: unknown;
  created_at: string;
  updated_at: string;
};

const mockAuthContext: {
  signIn: ReturnType<typeof vi.fn>;
  profile: MockProfile | null;
  user: { id: string; email?: string } | null;
  loading: boolean;
  signOut: typeof mockSignOut;
} = {
  signIn: vi.fn(),
  profile: null,
  user: null,
  loading: false,
  signOut: mockSignOut,
};

vi.mock(authProviderPath, () => ({
  useAuth: () => mockAuthContext,
  AuthProvider: ({ children }: { children: React.ReactNode }) => children,
}));

// Also mock the package subpath in case any code path imports through it.
vi.mock("@math-platform/app-shell/auth", () => ({
  useAuth: () => mockAuthContext,
  AuthProvider: ({ children }: { children: React.ReactNode }) => children,
}));

describe("UserMenu", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("unauthenticated state", () => {
    beforeEach(() => {
      mockAuthContext.user = null;
      mockAuthContext.profile = null;
      mockAuthContext.loading = false;
    });

    it("keeps student destinations out of public navigation", () => {
      render(<HeaderSimple />);
      expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/auth/login");
      expect(screen.queryByText("Study")).not.toBeInTheDocument();
    });

    it("shows Sign in button", () => {
      render(<UserMenu />);
      expect(screen.getByText("Sign in")).toBeInTheDocument();
    });

    it("Sign in button links to /auth/login", () => {
      render(<UserMenu />);
      const signInButton = screen.getByText("Sign in").closest("a");
      expect(signInButton).toHaveAttribute("href", "/auth/login");
    });
  });

  describe("authenticated users", () => {
    beforeEach(() => {
      mockAuthContext.user = { id: "user-1", email: "student@example.com" };
      mockAuthContext.profile = {
        id: "profile-1",
        username: "student1",
        role: "student",
        organization_id: "org-1",
        display_name: "Student Name",
        avatar_url: null,
        metadata: null,
        created_at: "2024-01-01T00:00:00Z",
        updated_at: "2024-01-01T00:00:00Z",
      };
      mockAuthContext.loading = false;
    });

    it("shows the sign-out error in the open account menu", async () => {
      mockSignOut.mockRejectedValueOnce(new Error("offline"));
      render(<HeaderSimple />);
      await userEvent.click(screen.getByLabelText("Account menu, SN"));
      await userEvent.click(screen.getByTestId("logout-button"));
      const error = await screen.findByRole("alert");
      expect(error).toHaveTextContent("Could not sign out");
      expect(error.closest("details")).toHaveAttribute("open");
      expect(mockPush).not.toHaveBeenCalled();
    });

    it("links the student dashboard and study hub in both course menus", async () => {
      const user = userEvent.setup();
      render(<HeaderSimple />);
      expect(mockReplace).toHaveBeenCalledWith("/student/dashboard");
      expect(screen.getByRole("link", { name: /Math for Business Operations/ })).toHaveAttribute(
        "href",
        "/student/dashboard",
      );
      await user.click(screen.getByLabelText("Course menu"));
      for (const name of ["Main navigation", "Course navigation"]) {
        const nav = within(screen.getByRole("navigation", { name }));
        expect(nav.getByRole("link", { name: "Dashboard" })).toHaveAttribute(
          "href",
          "/student/dashboard",
        );
        expect(nav.getByRole("link", { name: "Study" })).toHaveAttribute("href", "/student/study");
      }
    });

    it.each(["teacher", "admin"] as const)(
      "links the %s dashboard and reports in both course menus",
      async (role) => {
        mockAuthContext.profile!.role = role;
        render(<HeaderSimple />);
        expect(mockReplace).toHaveBeenCalledWith("/teacher/dashboard");
        expect(screen.getByRole("link", { name: /Math for Business Operations/ })).toHaveAttribute(
          "href",
          "/teacher/dashboard",
        );
        await userEvent.click(screen.getByLabelText("Course menu"));
        for (const name of ["Main navigation", "Course navigation"]) {
          const nav = within(screen.getByRole("navigation", { name }));
          for (const [label, href] of [
            ["Dashboard", "/teacher/dashboard"],
            ["Workbooks", "/teacher/workbooks"],
            ["Gradebook", "/teacher/gradebook"],
            ["Skills", "/teacher/skills"],
            ["Review practice", "/teacher/srs"],
            ["Curriculum", "/curriculum"],
          ]) {
            expect(nav.getByRole("link", { name: label })).toHaveAttribute("href", href);
          }
        }
        await userEvent.click(screen.getByLabelText("Account menu, SN"));
        expect(screen.getAllByRole("link", { name: "Dashboard" }).at(-1)).toHaveAttribute(
          "href",
          "/teacher/dashboard",
        );
        expect(screen.queryByText("Study")).not.toBeInTheDocument();
      },
    );

    it("shows user avatar as dropdown trigger", () => {
      render(<UserMenu />);
      const trigger = screen.getByRole("button");
      expect(trigger).toBeInTheDocument();
    });

    it("shows Settings link in dropdown menu", async () => {
      render(<UserMenu />);

      const trigger = screen.getByRole("button");
      await userEvent.click(trigger);

      expect(screen.getByText("Settings")).toBeInTheDocument();
    });

    it("shows Settings link pointing to /settings", async () => {
      render(<UserMenu />);

      const trigger = screen.getByRole("button");
      await userEvent.click(trigger);

      const settingsLink = screen.getByText("Settings").closest("a");
      expect(settingsLink).toHaveAttribute("href", "/settings");
    });

    it("shows Dashboard link for students in dropdown menu", async () => {
      mockAuthContext.profile!.role = "student";
      render(<UserMenu />);

      const trigger = screen.getByRole("button");
      await userEvent.click(trigger);

      const dashboardLink = screen.getByText("Dashboard");
      expect(dashboardLink).toBeInTheDocument();
    });

    it("adds role-aware dashboard link for students pointing to /student/dashboard", async () => {
      mockAuthContext.profile!.role = "student";
      render(<UserMenu />);

      const trigger = screen.getByRole("button");
      await userEvent.click(trigger);

      const dashboardLink = screen.getByText("Dashboard");
      expect(dashboardLink.closest("a")).toHaveAttribute("href", "/student/dashboard");
    });

    it("adds role-aware dashboard link for teachers pointing to /teacher/dashboard", async () => {
      mockAuthContext.profile!.role = "teacher";
      render(<UserMenu />);

      const trigger = screen.getByRole("button");
      await userEvent.click(trigger);

      const dashboardLink = screen.getByText("Dashboard");
      expect(dashboardLink.closest("a")).toHaveAttribute("href", "/teacher/dashboard");
    });

    it("adds role-aware dashboard link for admins pointing to /teacher/dashboard", async () => {
      mockAuthContext.profile!.role = "admin";
      render(<UserMenu />);

      const trigger = screen.getByRole("button");
      await userEvent.click(trigger);

      const dashboardLink = screen.getByText("Dashboard");
      expect(dashboardLink.closest("a")).toHaveAttribute("href", "/teacher/dashboard");
    });
  });
});
