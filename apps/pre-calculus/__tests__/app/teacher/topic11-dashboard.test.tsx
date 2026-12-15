import { render, screen, within } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ auth: vi.fn(), query: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireTeacherSessionClaims: mocks.auth }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: mocks.query,
  internal: {
    course: { getTeacherData: "teacher-data", getTopic11TeacherCandidates: "candidates" },
  },
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
import TeacherDashboard from "@/app/teacher/dashboard/page";

function mockTeacherQueries(candidates: unknown[]) {
  mocks.query.mockImplementation(async (reference: string) => {
    if (reference === "candidates") return candidates;
    if (reference === "teacher-data")
      return {
        classes: [{ _id: "class", name: "Period 1" }],
        assignments: [],
        enrollments: [],
        lessons: [],
        standards: [],
        students: [],
      };
    throw new Error("Unexpected teacher query");
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.auth.mockResolvedValue({ sub: "teacher" });
});

it("requires a teacher session and renders the exact candidate choices", async () => {
  mockTeacherQueries([
    {
      learnerId: "student",
      learnerName: "Student One",
      submissionId: "submission",
      acknowledgedAt: Date.UTC(2026, 8, 7),
      lessonLabel: "Change in Tandem",
      classChoices: [{ classId: "class", className: "Period 1" }],
    },
  ]);
  render(await TeacherDashboard());
  expect(mocks.auth).toHaveBeenCalledWith("/teacher/dashboard");
  expect(mocks.query).toHaveBeenCalledWith("candidates", { teacherId: "teacher" });
  expect(mocks.query).toHaveBeenCalledWith("teacher-data", { teacherId: "teacher" });
  const form = within(
    screen.getByRole("button", { name: "Confirm classroom introduction" }).closest("form")!,
  );
  expect(screen.getByText("Student One")).toBeInTheDocument();
  expect(form.getByRole("combobox", { name: "Class" })).toHaveValue("class");
  expect(form.getByRole("option", { name: "Period 1" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Open gradebook" })).toHaveAttribute(
    "href",
    "/teacher/gradebook",
  );
});

it("renders the empty candidate state", async () => {
  mockTeacherQueries([]);
  render(await TeacherDashboard());
  expect(
    screen.getByText("No Topic 1.1 classroom introductions are waiting for confirmation."),
  ).toBeInTheDocument();
});
