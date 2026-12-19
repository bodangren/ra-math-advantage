import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import Dashboard from "@/app/student/dashboard/page";
import { requireStudentSessionClaims } from "@/lib/auth/server";

const verify = vi.hoisted(() => vi.fn());
vi.mock("@math-platform/core-auth", () => ({
  SESSION_COOKIE_NAME: "session",
  getAuthJwtSecret: vi.fn(),
  verifySessionToken: verify,
}));
function session(role: string) {
  vi.mocked(cookies).mockResolvedValue({ get: () => ({ value: "fixture" }) } as never);
  verify.mockResolvedValue({ role, sub: "user" });
  vi.mocked(redirect).mockImplementation((path) => {
    throw new Error(path);
  });
}
it("connects a signed-in student to daily practice and the course outline", async () => {
  session("student");
  render(await Dashboard());
  expect(screen.getByRole("link", { name: /daily practice/i })).toHaveAttribute(
    "href",
    "/student/practice",
  );
  expect(screen.getByRole("link", { name: /curriculum/i })).toHaveAttribute("href", "/curriculum");
  expect(screen.queryByText(/coming soon/i)).toBeNull();
});
it.each(["teacher", "admin"])("routes the %s to the existing confirmation page", async (role) => {
  session(role);
  await expect(async () => Dashboard()).rejects.toThrow("/teacher/dashboard");
  await expect(requireStudentSessionClaims("/student/practice")).rejects.toThrow(
    "/teacher/dashboard",
  );
});
it("requires a signed-in student", async () => {
  session("student");
  verify.mockResolvedValue(null);
  await expect(async () => Dashboard()).rejects.toThrow("/auth/login?redirect=/student/dashboard");
});
