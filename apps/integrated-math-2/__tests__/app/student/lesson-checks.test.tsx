import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import StudentDashboard from "@/app/student/dashboard/page";
import LessonPage from "@/app/student/lessons/[slug]/page";

const { query, guard } = vi.hoisted(() => ({
  query: vi.fn(),
  guard: vi.fn(async () => ({ sub: "student" })),
}));
vi.mock("@/app/student/dashboard/actions", () => ({ joinClass: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({}),
  notFound: () => {
    throw Error("No lesson");
  },
}));
vi.mock("@/lib/auth/server", () => ({
  requireStudentSessionClaims: guard,
}));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: query,
  internal: { student: { getDashboardData: "dashboard" }, learning: { getLesson: "getLesson" } },
}));

it.each([
  ["module-9-lesson-4", 2],
  ["module-9-lesson-5", 1],
  ["module-9-lesson-1", 1],
  ["module-9-lesson-3", 0],
] as const)("offers the matching checks for %s", async (slug, count) => {
  query.mockResolvedValueOnce({ title: "Lesson", slug, phases: [] });
  render(await LessonPage({ params: Promise.resolve({ slug }) }));
  const region = screen.queryByRole("region", { name: "Optional practice" });
  if (!count) {
    expect(region).toBeNull();
    return;
  }
  expect(within(region!).getAllByText("Try the problem")).toHaveLength(count);
  const link = region!.querySelector("a")!;
  expect(document.querySelector(link.hash)).toBeTruthy();
});
it("starts with an empty answer when another lesson also checks substitution", async () => {
  const lesson = async (slug: string) => {
    query.mockResolvedValueOnce({ title: "Lesson", slug, phases: [] });
    return LessonPage({ params: Promise.resolve({ slug }) });
  };
  const view = render(await lesson("module-9-lesson-4"));
  fireEvent.click(screen.getByText("Solve a system by substitution"));
  const radio = screen.getAllByRole("radio").at(-1)!;
  fireEvent.click(radio);
  expect(radio).toBeChecked();
  view.rerender(await lesson("module-9-lesson-5"));
  expect(view.container.querySelector("input:checked")).toBeNull();
});
it("keeps supplementary work behind lesson access", async () => {
  query.mockResolvedValueOnce(null);
  await expect(
    LessonPage({ params: Promise.resolve({ slug: "module-9-lesson-4" }) }),
  ).rejects.toThrow("No lesson");
});

const shared = {
  id: "lesson",
  slug: "module-9-lesson-4",
  title: "Systems",
  unitNumber: 9,
  orderIndex: 4,
  total: 1,
  phases: [
    {
      id: "phase",
      number: 1,
      title: "Test",
      unlocked: true,
      completed: false,
      sections: [
        {
          kind: "question",
          id: "question",
          prompt: "Find x.",
          answerType: "numeric",
          choices: [],
          hint: "",
        },
      ],
    },
  ],
};
const first = { ...shared, className: "Morning", assignmentId: "first", completed: 1 };
const second = { ...shared, className: "Afternoon", assignmentId: "second", completed: 0 };
const params = Promise.resolve({ slug: shared.slug });
it("distinguishes the two assignments and continues the unfinished class", async () => {
  query.mockResolvedValueOnce([first, second]);
  render(await StudentDashboard({ searchParams: Promise.resolve({}) }));
  for (const row of [first, second]) {
    const links = screen.getAllByRole("link", { name: new RegExp(row.className) });
    expect(links).toHaveLength(row.completed ? 1 : 2);
    for (const link of links)
      expect(link).toHaveAttribute(
        "href",
        "/student/lessons/" + row.slug + "?assignmentId=" + row.assignmentId,
      );
    expect(screen.getByRole("progressbar", { name: new RegExp(row.className) })).toHaveAttribute(
      "value",
      String(row.completed),
    );
  }
});
it("preserves the selected class at sign in and clears drafts when the class changes", async () => {
  const open = async (row: typeof first) => {
    query.mockResolvedValueOnce(row);
    return LessonPage({
      params,
      searchParams: Promise.resolve({ assignmentId: row.assignmentId }),
    });
  };
  const view = render(await open(first));
  expect(guard).toHaveBeenLastCalledWith("/student/lessons/" + first.slug + "?assignmentId=first");
  expect(query).toHaveBeenLastCalledWith("getLesson", {
    userId: "student",
    slug: first.slug,
    assignmentId: "first",
  });
  expect(screen.getByText(/Morning/)).toBeVisible();
  fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "12" } });
  fireEvent.click(screen.getByText("Solve a system by substitution"));
  fireEvent.click(screen.getAllByRole("radio").at(-1)!);
  view.rerender(await open(second));
  expect(screen.getByText(/Afternoon/)).toBeVisible();
  expect(view.container.querySelector("input:checked")).toBeNull();
  expect(screen.getByLabelText("Your answer")).toHaveValue("");
});
it("keeps the resolved assignment on completion from an older lesson link", async () => {
  query.mockResolvedValueOnce(second);
  const send = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(Response.json({ error: "Test response" }, { status: 409 }));
  try {
    render(await LessonPage({ params }));
    expect(query).toHaveBeenLastCalledWith("getLesson", { userId: "student", slug: shared.slug });
    fireEvent.click(screen.getByRole("button", { name: "Complete this phase" }));
    expect(await screen.findByText("Test response")).toBeVisible();
    expect(JSON.parse(String(send.mock.calls[0][1]?.body))).toEqual({
      operation: "complete",
      phaseId: "phase",
      assignmentId: "second",
    });
  } finally {
    send.mockRestore();
  }
});
it("does not resolve an invalid or repeated assignment as an older link", async () => {
  query.mockClear();
  for (const assignmentId of ["", "a&other", "a".repeat(101), ["first", "second"]]) {
    await expect(
      LessonPage({ params, searchParams: Promise.resolve({ assignmentId }) }),
    ).rejects.toThrow("No lesson");
  }
  expect(query).not.toHaveBeenCalled();
});
it("directs a student with an unavailable lesson link to select a class", async () => {
  const { default: ChooseAssignment } = await import("@/app/student/lessons/[slug]/not-found");
  render(<ChooseAssignment />);
  expect(screen.getByText(/choose your class/i)).toBeVisible();
  expect(screen.getByRole("link", { name: "My lessons" })).toHaveAttribute(
    "href",
    "/student/dashboard",
  );
});
