import { render, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import Register from "@/app/auth/register/page";
import Login from "@/app/auth/login/page";

const auth = vi.hoisted(() => ({
  signIn: vi.fn(),
  replace: vi.fn(),
  profile: { id: "account", role: "student" },
}));
vi.mock("@/components/auth/AuthProvider", () => ({
  useAuth: () => ({
    signIn: auth.signIn,
    user: { id: "account" },
    profile: auth.profile,
    loading: false,
  }),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: auth.replace, push: auth.replace, refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams(window.location.search),
}));

function visit(path: string) {
  window.history.replaceState(null, "", path);
}
beforeEach(() => {
  vi.resetAllMocks();
  auth.profile = { id: "account", role: "student" };
  auth.signIn.mockResolvedValue(undefined);
});
afterEach(() => {
  vi.unstubAllGlobals();
  visit("/");
});

const lesson = "/student/lessons/1.2";
it("retains a lesson through registration and confirms the new account only after creation", async () => {
  visit("/auth/login?redirect=" + encodeURIComponent(lesson));
  const login = render(<Login />);
  expect(screen.queryByText("Account created. Sign in.")).toBeNull();
  const href = screen.getByRole("link", { name: "Register" }).getAttribute("href")!;
  expect(new URL(href, window.location.origin).searchParams.get("redirect")).toBe(lesson);
  login.unmount();
  visit(href);
  const register = render(<Register />);
  const password = screen.getByLabelText("Password");
  expect(password).toHaveAccessibleDescription("Use 6 to 255 characters.");
  expect(password).toHaveAttribute("minlength", "6");
  expect(password).toHaveAttribute("maxlength", "255");
  const value = String(Date.now());
  fireEvent.change(screen.getByLabelText("Username"), { target: { value: "student" } });
  for (const input of [password, screen.getByLabelText("Confirm Password")])
    fireEvent.change(input, { target: { value } });
  const submit = screen.getByRole("button", { name: "Create Account" });
  const create = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ error: "Unavailable" }, { status: 409 }))
    .mockResolvedValueOnce(Response.json({ success: true }));
  vi.stubGlobal("fetch", create);
  fireEvent.click(submit);
  expect(await screen.findByRole("alert")).toHaveTextContent("Unavailable");
  expect(auth.replace).not.toHaveBeenCalled();
  fireEvent.click(submit);
  await waitFor(() => expect(auth.replace).toHaveBeenCalledOnce());
  const destination = auth.replace.mock.calls[0][0];
  expect(destination).toMatch(/^\/auth\/login\?/);
  expect(destination).not.toContain(value);
  expect(new URL(destination, window.location.origin).searchParams.get("redirect")).toBe(lesson);
  register.unmount();
  visit(destination);
  render(<Login />);
  expect(screen.getByRole("status")).toHaveTextContent("Account created. Sign in.");
  fireEvent.change(screen.getByLabelText("Username"), { target: { value: "student" } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value } });
  fireEvent.submit(screen.getByRole("button", { name: "Sign In" }).closest("form")!);
  await waitFor(() => expect(auth.replace).toHaveBeenLastCalledWith(lesson));
});

it("checks the confirmation and stays on registration without a successful response", async () => {
  visit("/auth/register");
  const create = vi.fn().mockResolvedValue(Response.json({}));
  vi.stubGlobal("fetch", create);
  render(<Register />);
  const value = String(Date.now());
  const submit = screen.getByRole("button", { name: "Create Account" });
  fireEvent.change(screen.getByLabelText("Username"), { target: { value: "student" } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value } });
  fireEvent.change(screen.getByLabelText("Confirm Password"), { target: { value: value + "x" } });
  fireEvent.click(submit);
  expect(await screen.findByRole("alert")).toHaveTextContent("Passwords do not match");
  expect(create).not.toHaveBeenCalled();
  fireEvent.change(screen.getByLabelText("Confirm Password"), { target: { value } });
  fireEvent.click(submit);
  expect(await screen.findByRole("alert")).toHaveTextContent("Registration failed.");
  expect(auth.replace).not.toHaveBeenCalled();
});

it.each([
  ["student", "", "/student/dashboard"],
  ["teacher", "", "/teacher/dashboard"],
  ["admin", "", "/teacher/dashboard"],
  ["student", "/teacher/dashboard", "/student/dashboard"],
  ["teacher", "/student/dashboard", "/teacher/dashboard"],
  ["student", "//example.org", "/student/dashboard"],
  ["student", "/student/../../teacher/dashboard", "/student/dashboard"],
  ["student", "/student/%2e%2e/teacher/dashboard", "/student/dashboard"],
  ["student", "/student/\\example.org", "/student/dashboard"],
  ["student", lesson, lesson],
  ["admin", lesson, "/teacher/dashboard"],
  ["teacher", "/teacher/classes", "/teacher/classes"],
  ["student", "/student/lessons/2.4/checks/1", "/student/lessons/2.4/checks/1"],
  ["student", "/student/lessons?view=history", "/student/lessons?view=history"],
  ["teacher", "/settings", "/settings"],
])(
  "uses a local destination for the %s role after sign-in (%s)",
  async (role, path, destination) => {
    auth.profile.role = role;
    visit("/auth/login?redirect=" + encodeURIComponent(path));
    render(<Login />);
    expect(auth.replace).not.toHaveBeenCalled();
    fireEvent.submit(screen.getByRole("button", { name: "Sign In" }).closest("form")!);
    await waitFor(() => expect(auth.replace).toHaveBeenCalledWith(destination));
  },
);

it("waits for the matching account after sign-in and stays on the form if sign-in fails", async () => {
  auth.signIn.mockRejectedValueOnce(new Error("Sign-in failed."));
  auth.profile = { id: "other", role: "teacher" };
  const view = render(<Login />);
  fireEvent.submit(screen.getByRole("button", { name: "Sign In" }).closest("form")!);
  expect(await screen.findByRole("alert")).toHaveTextContent("Sign-in failed.");
  fireEvent.submit(screen.getByRole("button", { name: "Sign In" }).closest("form")!);
  await waitFor(() => expect(auth.signIn).toHaveBeenCalledTimes(2));
  expect(auth.replace).not.toHaveBeenCalled();
  auth.profile = { id: "account", role: "student" };
  view.rerender(<Login />);
  await waitFor(() => expect(auth.replace).toHaveBeenCalledWith("/student/dashboard"));
});
