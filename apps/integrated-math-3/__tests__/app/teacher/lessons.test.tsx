import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import TeacherLessonsPage from "@/app/teacher/lessons/page";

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
  usePathname: () => "/teacher/lessons",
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
  render(await TeacherLessonsPage({ searchParams: Promise.resolve({ classId }) }));

describe("teacher lesson assignments", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.session.mockResolvedValue({ sub: "owner" });
    mocks.query.mockImplementation(async (ref) => (ref === "classes" ? classes : [lesson]));
  });

  it("checks the teacher before requesting classes or lessons", async () => {
    mocks.session.mockRejectedValueOnce(new Error("redirect"));
    await expect(open()).rejects.toThrow("redirect");
    expect(mocks.query).not.toHaveBeenCalled();
  });

  it("accepts the array returned by Convex and switches between owned classes", async () => {
    await open();
    expect(mocks.query).toHaveBeenCalledWith("classes", { userId: "owner" });
    expect(mocks.query).toHaveBeenCalledWith("catalog", { userId: "owner" });
    expect(screen.getByRole("combobox")).toHaveValue("a");
    expect(screen.getByRole("button", { name: "Assign" })).toBeVisible();
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "b" } });
    expect(mocks.push).toHaveBeenCalledWith("/teacher/lessons?classId=b");
  });

  it("does not offer a write for an unknown class or silently use a different class", async () => {
    await open("other");
    expect(screen.getByRole("combobox")).toHaveValue("");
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
      }),
    );
    expect(mocks.session).toHaveBeenCalledTimes(2);
    expect(mocks.refresh).toHaveBeenCalledWith("/teacher/lessons");
  });

  it("lets the owner remove an old assignment without offering the lesson to assign", async () => {
    mocks.query
      .mockResolvedValueOnce([{ ...classes[1], assignedLessonIds: ["withdrawn"] }])
      .mockResolvedValueOnce([]);
    await open("b");
    expect(screen.getByText(/unavailable lesson/i)).toBeVisible();
    expect(screen.queryByRole("button", { name: "Assign" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Unassign" }));
    await waitFor(() =>
      expect(mocks.mutation).toHaveBeenCalledWith("unassign", {
        classId: "b",
        lessonId: "withdrawn",
        userId: "owner",
      }),
    );
  });
});
