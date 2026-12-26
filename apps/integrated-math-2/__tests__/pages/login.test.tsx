import { it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Login from "../../app/auth/login/page";
const mocks = vi.hoisted(() => ({
  loading: false,
  signIn: vi.fn(),
  push: vi.fn(),
  refresh: vi.fn(),
}));
vi.mock("../../components/auth/AuthProvider", () => ({
  useAuth: () => ({ signIn: mocks.signIn, loading: mocks.loading }),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mocks.push, refresh: mocks.refresh }),
}));
beforeEach(() => {
  vi.clearAllMocks();
  mocks.loading = false;
  window.history.replaceState({}, "", "/auth/login");
});
it("enables the sign-in fields and button only when the session check finishes", () => {
  mocks.loading = true;
  const { rerender } = render(<Login />);
  const controls = [
    screen.getByLabelText("Username"),
    screen.getByLabelText("Password"),
    screen.getByRole("button", { name: "Sign In" }),
  ];
  for (const control of controls) expect(control).toBeDisabled();
  mocks.loading = false;
  rerender(<Login />);
  for (const control of controls) expect(control).toBeEnabled();
});
it("shows an accessible sign-in error", async () => {
  mocks.signIn.mockRejectedValueOnce(Error("Invalid credentials"));
  render(<Login />);
  fireEvent.change(screen.getByLabelText("Username"), {
    target: { value: "learner" },
  });
  fireEvent.change(screen.getByLabelText("Password"), {
    target: { value: "wrong" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Sign In" }));
  expect(screen.getByRole("button", { name: "Signing in..." })).toBeDisabled();
  expect(await screen.findByRole("alert")).toHaveTextContent("Invalid credentials");
  expect(screen.getByRole("button", { name: "Sign In" })).toBeEnabled();
  expect(mocks.push).not.toHaveBeenCalled();
});
it.each([
  ["//example.com", "/teacher/dashboard"],
  ["/settings", "/settings"],
])("checks the return path %s after sign-in", async (requested, destination) => {
  mocks.signIn.mockResolvedValueOnce(undefined);
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        authenticated: true,
        profile: { role: "teacher" },
      }),
    }),
  );
  window.history.replaceState({}, "", "/auth/login?redirect=" + requested);
  render(<Login />);
  fireEvent.change(screen.getByLabelText("Username"), {
    target: { value: "teacher" },
  });
  fireEvent.change(screen.getByLabelText("Password"), {
    target: { value: "password" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Sign In" }));
  await waitFor(() => expect(mocks.push).toHaveBeenCalledWith(destination));
  vi.unstubAllGlobals();
});

it.each([
  { ok: true, body: { authenticated: false } },
  { ok: false, body: { authenticated: true, profile: { role: "teacher" } } },
  { ok: true, body: { authenticated: true, profile: { role: "unknown" } } },
])("keeps the login form when session verification fails: %j", async ({ ok, body }) => {
  mocks.signIn.mockResolvedValueOnce(undefined);
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok, json: async () => body }));
  render(<Login />);
  fireEvent.change(screen.getByLabelText("Username"), { target: { value: "learner" } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: "password" } });
  fireEvent.click(screen.getByRole("button", { name: "Sign In" }));
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Could not verify your session. Sign in again.",
  );
  expect(mocks.push).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
});
