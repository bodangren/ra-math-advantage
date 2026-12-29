import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";

const replace = vi.fn();
const mockSignIn = vi.fn();
const mockUseAuth = vi.fn();

vi.mock("@/components/auth/AuthProvider", () => ({
  useAuth: () => mockUseAuth(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
}));

describe("LoginPage", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    window.history.replaceState(null, "", "/auth/login");
    mockUseAuth.mockReturnValue({
      signIn: mockSignIn,
      loading: false,
      user: null,
      profile: null,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    window.history.replaceState(null, "", "/");
  });

  it("navigates using the session that signIn already verified", async () => {
    const { AuthProvider, useAuth } = await vi.importActual<
      typeof import("@/components/auth/AuthProvider")
    >("@/components/auth/AuthProvider");
    mockUseAuth.mockImplementation(useAuth);
    const request = vi
      .fn()
      .mockResolvedValueOnce(Response.json({ authenticated: false }))
      .mockResolvedValueOnce(Response.json({ ok: true }))
      .mockResolvedValueOnce(
        Response.json({
          authenticated: true,
          user: { id: "u" },
          profile: { id: "u", role: "student" },
        }),
      );
    vi.stubGlobal("fetch", request);
    const { default: LoginPage } = await import("@/app/auth/login/page");
    const user = userEvent.setup();
    render(
      <AuthProvider>
        <LoginPage />
      </AuthProvider>,
    );
    await waitFor(() => expect(screen.getByLabelText(/username/i)).toBeEnabled());
    await user.type(screen.getByLabelText(/username/i), "alice");
    await user.type(screen.getByLabelText(/password/i), "example");
    await user.click(screen.getByRole("button", { name: /sign in/i }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/student/dashboard"));
    expect(replace).toHaveBeenCalledTimes(1);
    expect(request.mock.calls.map(([url]) => url)).toEqual([
      "/api/auth/session",
      "/api/auth/login",
      "/api/auth/session",
    ]);
  });

  it("returns a signed-out learner to the AP check with its original topic after sign-in", async () => {
    const { NextRequest } = await import("next/server");
    const { middleware } = await import("@/middleware");
    const target = "/student/precalc/lesson/3.3/checks/912?from=3.13";
    const response = await middleware(new NextRequest(new URL(target, window.location.origin)));
    const location = response.headers.get("location");
    expect(location).toBeTruthy();
    const login = new URL(location!);
    expect(login.pathname).toBe("/auth/login");
    window.history.replaceState(null, "", login.pathname + login.search);
    const { default: LoginPage } = await import("@/app/auth/login/page");
    mockSignIn.mockImplementationOnce(async () => {
      mockUseAuth.mockReturnValue({
        loading: false,
        user: { id: "student" },
        profile: { id: "student", role: "student" },
        signIn: mockSignIn,
      });
    });
    render(<LoginPage />);
    fireEvent.submit(screen.getByTestId("login-form"));
    await waitFor(() => expect(replace).toHaveBeenCalledWith(target));
  });

  it.each([
    ["teacher", "", "/teacher/dashboard"],
    ["parent", "", "/parent"],
    ["parent", "/parent", "/parent"],
    ["parent", "/settings", "/settings"],
    ["parent", "/student/dashboard", "/parent"],
    ["admin", "", "/teacher/dashboard"],
    [
      "student",
      "/student/im3/lesson/module-3-lesson-4?phase=2#practice",
      "/student/im3/lesson/module-3-lesson-4?phase=2#practice",
    ],
    ["teacher", "/teacher/im3/lessons?class=1", "/teacher/im3/lessons?class=1"],
    ["admin", "/teacher/gradebook", "/teacher/gradebook"],
    ["admin", "/dev/component-approval", "/dev/component-approval"],
    ["student", "/student/im3/study/matching?module=4", "/student/im3/study/matching?module=4"],
    ["student", "/student/im3/study/practice-tests/3", "/student/im3/study/practice-tests/3"],
    ["student", "/settings", "/settings"],
    ["student", "/teacher/gradebook", "/student/dashboard"],
    [
      "teacher",
      "/student/im3/lesson/module-2-lesson-1?phase=2",
      "/teacher/im3/lesson/module-2-lesson-1",
    ],
    ["admin", "/student/im3/lesson/1.2", "/teacher/im3/lesson/1.2"],
    ["admin", "/student/im3/practice", "/teacher/dashboard"],
    ["admin", "/admin/dashboard", "/teacher/dashboard"],
    ["student", "/admin/dashboard", "/student/dashboard"],
    ["teacher", "/student/im3/lesson/one/two", "/teacher/dashboard"],
    ["teacher", "/student/im3/practice", "/teacher/dashboard"],
    ["teacher", "/dev/component-approval", "/teacher/dashboard"],
    ["student", "/auth/login", "/student/dashboard"],
    ["admin", "/auth/confirm", "/teacher/dashboard"],
    ["student", "/api/auth/logout", "/student/dashboard"],
    ["student", "https://example.org", "/student/dashboard"],
    ["student", "//example.org", "/student/dashboard"],
    ["student", "/\\example.org", "/student/dashboard"],
    ["student", "javascript:void(0)", "/student/dashboard"],
    ["student", "/student/../auth/login", "/student/dashboard"],
    ["student", "/student/%2e%2e/auth/login", "/student/dashboard"],
    ["student", "/student/im3/lesson/../../..//example.org", "/student/dashboard"],
  ])("routes a signed-in %s with redirect %s", async (role, requested, destination) => {
    window.history.replaceState(
      null,
      "",
      "/auth/login?" + new URLSearchParams({ redirect: requested }),
    );
    const { default: LoginPage } = await import("@/app/auth/login/page");
    mockSignIn.mockImplementationOnce(async () => {
      mockUseAuth.mockReturnValue({
        loading: false,
        user: { id: "u" },
        profile: { id: "u", role },
        signIn: mockSignIn,
      });
    });
    render(<LoginPage />);
    fireEvent.submit(screen.getByTestId("login-form"));
    await waitFor(() => expect(replace).toHaveBeenCalledWith(destination));
    expect(replace).toHaveBeenCalledTimes(1);
  });

  it("waits for the matching profile and does not navigate on session restoration alone", async () => {
    const { default: LoginPage } = await import("@/app/auth/login/page");
    const session = {
      loading: false,
      user: { id: "u" },
      profile: { id: "u", role: "teacher" },
      signIn: mockSignIn,
    };
    mockUseAuth.mockReturnValue(session);
    const { rerender } = render(<LoginPage />);
    expect(replace).not.toHaveBeenCalled();
    mockSignIn.mockImplementationOnce(async () => {
      mockUseAuth.mockReturnValue({ ...session, loading: true });
    });
    fireEvent.submit(screen.getByTestId("login-form"));
    await waitFor(() => expect(mockSignIn).toHaveBeenCalled());
    expect(replace).not.toHaveBeenCalled();
    mockUseAuth.mockReturnValue({ ...session, profile: { id: "other", role: "teacher" } });
    rerender(<LoginPage />);
    expect(replace).not.toHaveBeenCalled();
    mockUseAuth.mockReturnValue({ ...session, profile: { id: "u", role: "unknown" } });
    rerender(<LoginPage />);
    expect(replace).not.toHaveBeenCalled();
    mockUseAuth.mockReturnValue(session);
    rerender(<LoginPage />);
    expect(replace).toHaveBeenCalledWith("/teacher/dashboard");
  });

  it("waits until the sign-in form is ready before accepting input", async () => {
    const { default: LoginPage } = await import("@/app/auth/login/page");
    mockUseAuth.mockReturnValueOnce({ signIn: mockSignIn, loading: true });
    const { rerender } = render(<LoginPage />);
    const controls = [
      screen.getByLabelText("Username"),
      screen.getByLabelText("Password"),
      screen.getByRole("button", { name: "Sign In" }),
    ];
    for (const control of controls) expect(control).toBeDisabled();
    rerender(<LoginPage />);
    for (const control of controls) expect(control).toBeEnabled();
  });

  it("renders username and password fields", async () => {
    const { default: LoginPage } = await import("@/app/auth/login/page");
    render(React.createElement(LoginPage));
    expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  });

  it("renders submit button", async () => {
    const { default: LoginPage } = await import("@/app/auth/login/page");
    render(React.createElement(LoginPage));
    expect(screen.getByRole("button", { name: /sign in/i })).toBeInTheDocument();
  });

  it("calls signIn on form submission", async () => {
    const user = userEvent.setup();
    mockSignIn.mockResolvedValue(undefined);
    const { default: LoginPage } = await import("@/app/auth/login/page");
    render(React.createElement(LoginPage));

    await user.type(screen.getByLabelText(/username/i), "alice");
    await user.type(screen.getByLabelText(/password/i), "password123");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith("alice", "password123");
    });
  });

  it("focuses a failed sign-in message and lets the student tab to the username", async () => {
    const user = userEvent.setup();
    mockSignIn.mockRejectedValue(new Error("Invalid credentials"));
    const { default: LoginPage } = await import("@/app/auth/login/page");
    render(React.createElement(LoginPage));

    await user.type(screen.getByLabelText(/username/i), "alice");
    await user.type(screen.getByLabelText(/password/i), "wrong");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/invalid credentials/i);
      expect(screen.getByRole("alert")).toHaveFocus();
      expect(replace).not.toHaveBeenCalled();
    });
    await user.tab();
    expect(screen.getByLabelText(/username/i)).toHaveFocus();
    await user.type(screen.getByLabelText(/username/i), "b");
    expect(screen.getByLabelText(/username/i)).toHaveFocus();
  });
});
