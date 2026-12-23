import { expect, it, vi, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import Classes from "@/app/teacher/classes/page";
const session = vi.hoisted(() => vi.fn().mockResolvedValue({ sub: "owner" }));
const query = vi.hoisted(() => vi.fn().mockResolvedValue([]));
vi.mock("@/lib/auth/server", () => ({ requireTeacherSessionClaims: session }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: query,
  internal: { teacher: { lessonAssignment: { getTeacherClassesWithLessons: "classes" } } },
}));
afterEach(() => vi.unstubAllGlobals());
const fill = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
it("starts with an empty roster, creates a class, enrolls a student and offers assignment", async () => {
  const send = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ classId: "a" }))
    .mockResolvedValueOnce(Response.json({ username: "river", password: "sample-only" }))
    .mockResolvedValueOnce(Response.json({ ok: true }));
  vi.stubGlobal("fetch", send);
  render(await Classes());
  expect(query).toHaveBeenCalledWith("classes", { userId: "owner" });
  expect(screen.queryByRole("button", { name: "Create account" })).toBeNull();
  fill("Class name", "Period 1");
  click("Create class");
  expect(await screen.findByRole("link", { name: "Assign lessons" })).toHaveAttribute(
    "href",
    "/teacher/lessons?classId=a",
  );
  fill("Student name", "River");
  fill("New username", "river");
  click("Create account");
  expect(await screen.findByText("sample-only")).toBeVisible();
  expect(JSON.parse(send.mock.calls[1][1].body)).toEqual({
    action: "account",
    displayName: "River",
    username: "river",
    classId: "a",
  });
  click("Hide password");
  expect(screen.queryByText("sample-only")).toBeNull();
  fill("Existing username", "brook");
  click("Add student");
  expect(await screen.findByText(/Added brook to Period 1/)).toBeVisible();
});
it("shows the selected class and keeps input after a failed request", async () => {
  query.mockResolvedValueOnce([
    { classId: "a", className: "Period 1" },
    { classId: "b", className: "Period 2" },
  ]);
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
  render(await Classes());
  fill("Class", "b");
  expect(screen.getByRole("link", { name: "Assign lessons" })).toHaveAttribute(
    "href",
    "/teacher/lessons?classId=b",
  );
  fill("Existing username", "river");
  click("Add student");
  expect(await screen.findByRole("alert")).toBeVisible();
  expect(screen.getByLabelText("Existing username")).toHaveValue("river");
});
