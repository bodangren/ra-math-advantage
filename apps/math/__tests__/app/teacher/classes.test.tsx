import { expect, it, vi, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Classes from "@/app/teacher/classes/page";
const session = vi.hoisted(() => vi.fn().mockResolvedValue({ sub: "owner" }));
const query = vi.hoisted(() =>
  vi
    .fn()
    .mockImplementation((name: string) =>
      Promise.resolve(name === "active" ? ["im3", "precalc"] : []),
    ),
);
vi.mock("@/lib/auth/server", () => ({ requireTeacherSessionClaims: session }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: query,
  internal: {
    auth: { listActiveCourses: "active" },
    teacher: { lessonAssignment: { getTeacherClassesWithLessons: "classes" } },
  },
}));
afterEach(() => {
  vi.unstubAllGlobals();
  history.replaceState(null, "", "/");
});
const classes = [
  { classId: "a", courseKey: "im3", className: "Period 1" },
  { classId: "b", courseKey: "im3", className: "Period 2" },
];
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
  render(await Classes({ searchParams: Promise.resolve({}) }));
  expect(query).toHaveBeenCalledWith("classes", { userId: "owner", allCourses: true });
  expect(screen.queryByRole("button", { name: "Create account" })).toBeNull();
  fill("Class name", "Period 1");
  fill("Course", "precalc");
  fill("Academic year", "2026-2027");
  click("Create class");
  expect(JSON.parse(send.mock.calls[0][1].body)).toEqual({
    action: "create",
    name: "Period 1",
    courseKey: "precalc",
    academicYear: "2026-2027",
  });
  expect(await screen.findByRole("link", { name: "Assign lessons" })).toHaveAttribute(
    "href",
    "/teacher/precalc/lessons?classId=a",
  );
  await waitFor(() => expect(location.search).toBe("?classId=a&course=precalc"));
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
  query.mockResolvedValueOnce(classes);
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
  render(await Classes({ searchParams: Promise.resolve({}) }));
  expect(screen.getByLabelText("Class")).toHaveValue("b");
  fill("Class", "a");
  expect(location.search).toBe("?classId=a");
  expect(screen.getByRole("link", { name: "Assign lessons" })).toHaveAttribute(
    "href",
    "/teacher/im3/lessons?classId=a",
  );
  fill("Existing username", "river");
  click("Add student");
  expect(await screen.findByRole("alert")).toBeVisible();
  expect(screen.getByLabelText("Existing username")).toHaveValue("river");
});

it.each(classes)(
  "uses $className from the link for enrollment and lesson assignments",
  async ({ classId, className }) => {
    query.mockResolvedValueOnce(classes);
    const send = vi.fn().mockResolvedValue(Response.json({ ok: true }));
    vi.stubGlobal("fetch", send);
    render(await Classes({ searchParams: Promise.resolve({ classId }) }));
    expect(screen.getByLabelText("Class")).toHaveValue(classId);
    expect(screen.getByRole("link", { name: "Assign lessons" })).toHaveAttribute(
      "href",
      "/teacher/im3/lessons?classId=" + classId,
    );
    fill("Existing username", "river");
    click("Add student");
    expect(await screen.findByText("Added river to " + className + ".")).toBeVisible();
    expect(JSON.parse(send.mock.calls[0][1].body)).toEqual({
      action: "add",
      classId,
      username: "river",
    });
  },
);
it.each([{ classId: "unavailable" }, { classId: "" }, { classId: ["a", "b"] }])(
  "requires an explicit class choice for an invalid link (%j)",
  async ({ classId }) => {
    query.mockResolvedValueOnce(classes);
    render(await Classes({ searchParams: Promise.resolve({ classId }) }));
    expect(screen.getByLabelText("Class")).toHaveValue("");
    expect(screen.queryByRole("button", { name: "Create account" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Add student" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Assign lessons" })).toBeNull();
    fill("Class", "a");
    expect(screen.getByRole("button", { name: "Add student" })).toBeVisible();
    expect(location.search).toBe("?classId=a");
  },
);

it("imports aliases into the selected class and clears all temporary passwords together", async () => {
  query.mockResolvedValueOnce(classes);
  const send = vi.fn().mockResolvedValue(
    Response.json({
      students: [
        { username: "alice", password: "sample-1" },
        { username: "bob", password: "sample-2" },
      ],
    }),
  );
  vi.stubGlobal("fetch", send);
  render(await Classes({ searchParams: Promise.resolve({ classId: "b" }) }));
  fill("Student aliases", "alice\nbob");
  click("Create and enroll students");
  expect(await screen.findByText("sample-1")).toBeVisible();
  expect(screen.getByText("sample-2")).toBeVisible();
  expect(screen.getByLabelText("Class")).toBeDisabled();
  expect(JSON.parse(send.mock.calls[0][1].body)).toEqual({
    action: "bulk",
    courseKey: "im3",
    classId: "b",
    format: "lines",
    roster: "alice\nbob",
  });
  click("Hide passwords");
  expect(screen.queryByText("sample-1")).toBeNull();
  expect(screen.queryByText("sample-2")).toBeNull();
  expect(screen.getByLabelText("Student aliases")).toHaveValue("");
});

it("reads a CSV file and keeps the form after a duplicate", async () => {
  query.mockResolvedValueOnce(classes);
  const send = vi
    .fn()
    .mockResolvedValue(Response.json({ error: "Choose different aliases." }, { status: 409 }));
  vi.stubGlobal("fetch", send);
  render(await Classes({ searchParams: Promise.resolve({ classId: "a" }) }));
  const file = Object.assign(new File(["alias\na\nb"], "aliases.csv"), {
    text: async () => "alias\na\nb",
  });
  const field = screen.getByLabelText("CSV file");
  fireEvent.change(field, { target: { files: [file] } });
  click("Create and enroll students");
  expect(await screen.findByRole("alert")).toHaveTextContent("Choose different aliases.");
  expect(JSON.parse(send.mock.calls[0][1].body)).toEqual({
    action: "bulk",
    courseKey: "im3",
    classId: "a",
    format: "csv",
    roster: "alias\na\nb",
  });
  expect(screen.queryByText("Sign-in details")).toBeNull();
  expect(screen.getByLabelText("CSV file")).toBe(field);
});

it("confirms withdrawal, restores the same enrollment and clears the roster on class changes", async () => {
  query.mockResolvedValueOnce([
    ...classes,
    { classId: "p", courseKey: "precalc", className: "Calculus" },
  ]);
  const ids = { studentId: "s", enrollmentId: "e" };
  const scope = { classId: "p", courseKey: "precalc" };
  const send = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({ students: [{ ...ids, username: "river", status: "active" }] }),
    )
    .mockResolvedValueOnce(Response.json({ ok: true }))
    .mockResolvedValueOnce(Response.json({ ok: true }));
  const confirm = vi.fn().mockReturnValueOnce(false).mockReturnValueOnce(true);
  vi.stubGlobal("fetch", send);
  vi.stubGlobal("confirm", confirm);
  render(await Classes({ searchParams: Promise.resolve({ classId: "p" }) }));
  click("Manage enrollment");
  const withdraw = await screen.findByRole("button", { name: "Withdraw river" });
  expect(JSON.parse(send.mock.calls[0][1].body)).toEqual({ action: "roster", ...scope });
  fireEvent.click(withdraw);
  expect(confirm).toHaveBeenCalledWith(expect.stringMatching(/river.*Calculus/));
  expect(send).toHaveBeenCalledTimes(1);
  fireEvent.click(withdraw);
  fireEvent.click(await screen.findByRole("button", { name: "Reactivate river" }));
  expect(await screen.findByRole("button", { name: "Withdraw river" })).toBeVisible();
  for (const [i, status] of ["withdrawn", "active"].entries())
    expect(JSON.parse(send.mock.calls[i + 1][1].body)).toEqual({
      action: "enrollment",
      ...scope,
      ...ids,
      status,
    });
  expect(confirm).toHaveBeenCalledTimes(2);
  fill("Class", "a");
  expect(screen.queryByText("river")).toBeNull();
  expect(screen.queryByRole("button", { name: "Withdraw river" })).toBeNull();
});
