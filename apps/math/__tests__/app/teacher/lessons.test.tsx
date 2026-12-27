import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import TeacherLessonsPage from "@/app/teacher/[course]/lessons/page";

const mocks = vi.hoisted(() => ({
  session: vi.fn(),
  query: vi.fn(),
  mutation: vi.fn(),
  refresh: vi.fn(),
  push: vi.fn(),
}));
vi.mock("@/lib/auth/server", () => ({ requireTeacherSessionClaims: mocks.session }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: mocks.query,
  fetchInternalMutation: mocks.mutation,
  internal: {
    teacher: {
      lessonAssignment: {
        getTeacherClassesWithLessons: "classes",
        getAvailableLessons: "catalog",
        assignLessonToClass: "assign",
        unassignLessonFromClass: "unassign",
      },
    },
  },
}));
vi.mock("next/navigation", () => ({
  usePathname: () => "/teacher/im3/lessons",
  useRouter: () => ({ push: mocks.push }),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("next/cache", () => ({ revalidatePath: mocks.refresh }));

const classes = [
  { classId: "a", className: "Morning", assignedLessonIds: [] },
  { classId: "b", className: "Afternoon", assignedLessonIds: ["published"] },
];
const lesson = {
  lessonId: "published",
  unitNumber: 1,
  orderIndex: 1,
  title: "Quadratics",
  slug: "quadratics",
};
const open = async (classId?: string) =>
  render(
    await TeacherLessonsPage({
      params: Promise.resolve({ course: "im3" }),
      searchParams: Promise.resolve({ classId }),
    }),
  );

describe("teacher lesson assignments", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.session.mockResolvedValue({ sub: "owner" });
    mocks.mutation.mockResolvedValue({ success: true });
    mocks.query.mockImplementation(async (ref) => (ref === "classes" ? classes : [lesson]));
  });

  it("checks the teacher before requesting classes or lessons", async () => {
    mocks.session.mockRejectedValueOnce(new Error("redirect"));
    await expect(open()).rejects.toThrow("redirect");
    expect(mocks.query).not.toHaveBeenCalled();
  });

  it("accepts the array returned by Convex and switches between owned classes", async () => {
    await open();
    expect(screen.getByRole("heading", { level: 1, name: "Lesson assignments" })).toBeVisible();
    expect(mocks.query).toHaveBeenCalledWith("classes", {
      courseKey: "im3",
      userId: "owner",
      titlesForClassId: null,
    });
    expect(mocks.query).toHaveBeenCalledWith("catalog", { courseKey: "im3", userId: "owner" });
    expect(screen.getByRole("combobox")).toHaveValue("a");
    expect(screen.getByRole("button", { name: "Assign" })).toBeVisible();
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "b" } });
    expect(mocks.push).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Show class" }));
    expect(mocks.push).toHaveBeenCalledWith("/teacher/im3/lessons?classId=b");
  });

  it("does not offer a write for an unknown class or silently use a different class", async () => {
    await open("other");
    expect(screen.getByRole("combobox")).toHaveValue("");
    expect(screen.queryByTestId("teacher-assign-toggle")).toBeNull();
  });

  it("removes stale assignments until the requested class loads", async () => {
    const view = await open("a");
    const selector = screen.getByRole("combobox");
    fireEvent.change(selector, { target: { value: "b" } });
    expect(screen.queryByTestId("teacher-assign-toggle")).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent(/Show class/);
    fireEvent.change(selector, { target: { value: "a" } });
    expect(screen.getByText("Current class · Morning")).toBeVisible();
    expect(screen.getByRole("button", { name: "Assign" })).toBeVisible();
    expect(mocks.push).not.toHaveBeenCalled();

    const navigation = Promise.withResolvers<void>();
    mocks.push.mockReturnValueOnce(navigation.promise);
    fireEvent.change(selector, { target: { value: "b" } });
    fireEvent.click(screen.getByRole("button", { name: "Show class" }));
    expect(mocks.push).toHaveBeenCalledWith("/teacher/im3/lessons?classId=b");
    expect(selector).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("Loading class");
    expect(screen.queryByTestId("teacher-assign-toggle")).toBeNull();
    await act(async () => navigation.resolve());
    expect(screen.queryByTestId("teacher-assign-toggle")).toBeNull();
    expect(mocks.mutation).not.toHaveBeenCalled();
    view.rerender(
      await TeacherLessonsPage({
        params: Promise.resolve({ course: "im3" }),
        searchParams: Promise.resolve({ classId: "b" }),
      }),
    );
    expect(screen.getByText("Current class · Afternoon")).toBeVisible();
    expect(screen.getByRole("combobox")).toHaveValue("b");
    fireEvent.click(screen.getByRole("button", { name: "Unassign" }));
    await waitFor(() =>
      expect(mocks.mutation).toHaveBeenCalledWith("unassign", {
        classId: "b",
        lessonId: "published",
        userId: "owner",
        courseKey: "im3",
      }),
    );
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "a" } });
    expect(screen.queryByTestId("teacher-assign-toggle")).toBeNull();
  });

  it("shows the empty class state without fetching lesson details", async () => {
    mocks.query.mockResolvedValueOnce([]);
    await open();
    expect(screen.getByText(/no classes|any classes/i)).toBeVisible();
    expect(screen.getByRole("link", { name: /create a class/i })).toHaveAttribute(
      "href",
      "/teacher/classes",
    );
    expect(mocks.query).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId("teacher-assign-toggle")).toBeNull();
  });

  it.each([
    ["a", "Assign", "assign"],
    ["b", "Unassign", "unassign"],
  ])("sends the selected class %s with the signed-in teacher", async (classId, label, ref) => {
    await open(classId);
    fireEvent.click(screen.getByRole("button", { name: label }));
    await waitFor(() =>
      expect(mocks.mutation).toHaveBeenCalledWith(ref, {
        classId,
        lessonId: "published",
        userId: "owner",
        courseKey: "im3",
      }),
    );
    expect(mocks.session).toHaveBeenCalledTimes(2);
    expect(mocks.refresh).toHaveBeenCalledWith("/teacher/im3/lessons");
  });

  it("lets the owner remove an old assignment without offering the lesson to assign", async () => {
    mocks.query
      .mockResolvedValueOnce([
        {
          ...classes[1],
          assignedLessonIds: ["withdrawn"],
          assignedLessonTitles: { withdrawn: "Linear review" },
        },
      ])
      .mockResolvedValueOnce([]);
    await open("b");
    expect(screen.getByText(/unavailable lesson/i)).toBeVisible();
    expect(screen.getByText(/Linear review/)).toBeVisible();
    expect(screen.getByText("Assigned")).toBeVisible();
    expect(screen.queryByText(/withdrawn/)).toBeNull();
    expect(screen.queryByRole("link", { name: /Preview/ })).toBeNull();
    expect(screen.queryByRole("button", { name: "Assign" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Unassign" }));
    await waitFor(() =>
      expect(mocks.mutation).toHaveBeenCalledWith("unassign", {
        classId: "b",
        lessonId: "withdrawn",
        userId: "owner",
        courseKey: "im3",
      }),
    );
  });

  it("shows a real preview link and a distinct assignment state", async () => {
    await open("b");
    expect(mocks.query).toHaveBeenCalledWith("classes", {
      courseKey: "im3",
      userId: "owner",
      titlesForClassId: "b",
    });
    expect(screen.getByRole("heading", { name: "Module 1" })).toBeVisible();
    expect(screen.getByRole("link", { name: /preview/i })).toHaveAttribute(
      "href",
      "/teacher/im3/lesson/quadratics",
    );
    expect(screen.queryByText(/\/teacher\/im3\/lesson/)).toBeNull();
    expect(screen.getByText("Assigned")).toBeVisible();
    expect(screen.getByRole("button", { name: "Unassign" }).className).not.toMatch(
      /red-|destructive/,
    );
  });

  it("does not print internal identifiers for a removed lesson without a title", async () => {
    mocks.query.mockResolvedValueOnce([{ ...classes[1], assignedLessonIds: ["missing-id"] }]);
    await open("b");
    expect(screen.getByText(/unavailable lesson/i)).toBeVisible();
    expect(screen.queryByText(/missing-id/)).toBeNull();
  });

  it.each([
    ["a", "Assign"],
    ["b", "Unassign"],
  ])(
    "keeps the current state and shows a retryable inline failure for class %s",
    async (id, action) => {
      mocks.mutation.mockRejectedValueOnce(new Error("private details"));
      await open(id);
      fireEvent.click(screen.getByRole("button", { name: action }));
      const alert = await screen.findByRole("alert");
      expect(alert).toHaveTextContent(new RegExp("could not " + action, "i"));
      expect(alert).not.toHaveTextContent("private details");
      expect(mocks.refresh).not.toHaveBeenCalled();
      expect(!!screen.queryByText("Assigned")).toBe(action === "Unassign");
      fireEvent.click(screen.getByRole("button", { name: action }));
      await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
      expect(mocks.refresh).toHaveBeenCalledOnce();
    },
  );

  it("orders the preview links by module and lesson", async () => {
    mocks.query
      .mockResolvedValueOnce(classes)
      .mockResolvedValueOnce([
        { ...lesson, lessonId: "later", unitNumber: 5, orderIndex: 2, slug: "later" },
        { ...lesson, lessonId: "earlier", unitNumber: 5, slug: "earlier" },
        lesson,
      ]);
    await open("a");
    expect(
      screen.getAllByRole("link", { name: "Preview" }).map((link) => link.getAttribute("href")),
    ).toEqual([
      "/teacher/im3/lesson/quadratics",
      "/teacher/im3/lesson/earlier",
      "/teacher/im3/lesson/later",
    ]);
  });

  it("does not submit a missing assignment state", async () => {
    const view = await open("b");
    view.container.querySelector('input[name="isAssigned"]')?.remove();
    fireEvent.click(screen.getByRole("button", { name: "Unassign" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Reload");
    expect(mocks.mutation).not.toHaveBeenCalled();
    expect(mocks.refresh).not.toHaveBeenCalled();
  });

  it("clears a failed update on class change", async () => {
    mocks.mutation.mockResolvedValueOnce({ success: false });
    const view = await open("a");
    fireEvent.click(screen.getByRole("button", { name: "Assign" }));
    expect(await screen.findByRole("alert")).toBeVisible();
    mocks.query.mockResolvedValueOnce([{ ...classes[1], assignedLessonIds: [] }]);
    view.rerender(
      await TeacherLessonsPage({
        params: Promise.resolve({ course: "im3" }),
        searchParams: Promise.resolve({ classId: "b" }),
      }),
    );
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByRole("button", { name: "Assign" })).toBeVisible();
  });
});

vi.mock("@/lib/courses/catalog", () => import("@/__tests__/fixtures/course-catalog"));
