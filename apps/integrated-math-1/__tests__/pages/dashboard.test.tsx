import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import Dashboard from "@/app/student/dashboard/page";
import { requireStudentSessionClaims } from "@/lib/auth/server";

import { fetchInternalQuery } from "@/lib/convex/server";
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: vi.fn().mockResolvedValue([]),
  internal: { teacher: { getAssignments: "assignments" } },
}));
vi.mock("@/app/student/dashboard/actions", () => ({ joinClass: vi.fn() }));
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
  expect(screen.getByRole("heading", { name: "Dashboard", level: 1 })).toBeVisible();
  expect(screen.queryByText(/If you need help/)).toBeNull();
  expect(screen.getByLabelText("Class code")).toBeVisible();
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

it("opens a class checkpoint separately from personal practice", async () => {
  session("student");
  vi.mocked(fetchInternalQuery).mockResolvedValueOnce([
    {
      id: "class",
      name: "Algebra",
      assignments: [
        { id: "task", slug: "module-3-lesson-2", title: "Equations", checkpoint: "not_started" },
        {
          id: "started",
          slug: "module-4-lesson-2",
          title: "Rate of Change",
          checkpoint: "in_progress",
        },
        { id: "done", slug: "module-4-lesson-3", title: "Slope", checkpoint: "solved" },
      ],
    },
  ]);
  render(await Dashboard({ searchParams: Promise.resolve({ join: "joined" }) }));
  const [next, practice] = screen.getAllByRole("link");
  expect(next).toHaveAttribute(
    "href",
    "/curriculum/module-4-lesson-2?assignment=started#checkpoint",
  );
  expect(next).toHaveAccessibleName(/Continue.*Algebra/);
  expect(practice).toHaveAttribute("href", "/student/practice");
  expect(screen.getByLabelText("Class code")).not.toBeVisible();
  expect(screen.getByText("You are enrolled in the class.")).toBeVisible();
  expect(screen.getByRole("link", { name: /3\.2 Equations/ })).toHaveAttribute(
    "href",
    "/curriculum/module-3-lesson-2?assignment=task#practice",
  );
  expect(fetchInternalQuery).toHaveBeenCalledWith("assignments", {
    studentId: "user",
    asOf: expect.any(Number),
  });
  expect(screen.getByText("Checkpoint not started")).toBeVisible();
  expect(screen.getByText("Checkpoint in progress")).toBeVisible();
  expect(screen.getByText("Checkpoint solved")).toBeVisible();
  expect(screen.getByRole("link", { name: "4.2 Rate of Change" })).toHaveAttribute(
    "href",
    "/curriculum/module-4-lesson-2?assignment=started#checkpoint",
  );
  expect(screen.getByRole("link", { name: /4\.3 Slope/ })).toHaveAttribute(
    "href",
    "/curriculum/module-4-lesson-3?assignment=done#practice",
  );
});

it("accepts eight characters and reports a temporary join limit", async () => {
  session("student");
  render(await Dashboard({ searchParams: Promise.resolve({ join: "limited" }) }));
  expect(screen.getByLabelText("Class code")).toHaveAttribute("minlength", "8");
  expect(screen.getByRole("alert")).toHaveTextContent(/Wait one minute/);
});
