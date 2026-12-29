import { it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import Page from "@/app/student/[course]/knowledge-state/page";
import { COURSES } from "@/lib/courses/registry";

const mocks = vi.hoisted(() => ({ query: vi.fn(), auth: vi.fn(), courses: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireStudentSessionClaims: mocks.auth }));
vi.mock("@/lib/convex/server", () => ({
  internal: {
    study: { getPrerequisiteReview: "misses" },
    student: { getDashboardData: "lessons" },
  },
  fetchInternalQuery: mocks.query,
}));
vi.mock("@/lib/courses/catalog", async () => {
  const { COURSES } = await import("@/lib/courses/registry");
  return { availableCourses: COURSES, enrolledCourses: mocks.courses };
});
beforeEach(() => {
  vi.clearAllMocks();
  mocks.courses.mockResolvedValue(COURSES);
  mocks.auth.mockResolvedValue({ sub: "student" });
});

it.each(COURSES.filter((c) => c.courseKey !== "im3"))(
  "shows the selected course without any IM3 exercises for $courseKey",
  async ({ courseKey }) => {
    mocks.query.mockImplementation(async (ref) => {
      if (ref === "misses") return [];
      if (ref === "mastery:getObjectives")
        return [{ name: "goal", lessons: ["1.1"], state: "mastered", results: 12, needed: 12 }];
      throw Error("Unexpected request");
    });
    const { container } = render(await Page({ params: Promise.resolve({ course: courseKey }) }));
    expect(mocks.auth).toHaveBeenCalledWith(`/student/${courseKey}/knowledge-state`);
    expect(mocks.query).toHaveBeenCalledWith("mastery:getObjectives", {
      studentId: "student",
      courseKey,
      now: expect.any(Number),
    });
    expect(screen.getByRole("region", { name: "Objectives" })).toHaveTextContent(/goal.*Mastered/);
    expect(
      mocks.query.mock.calls.some(([ref]) => /getPracticeSteps|getNextIndependent/.test(ref)),
    ).toBe(false);
    expect(screen.getByRole("link", { name: "Back to Dashboard" })).toHaveAttribute(
      "href",
      `/student/dashboard?course=${courseKey}`,
    );
    expect(
      screen.getByRole("link", {
        name: "Daily Practice",
      }),
    ).toHaveAttribute("href", `/student/${courseKey}/practice`);
    expect(container.querySelector('[href^="/student/im3/"]')).toBeNull();
  },
);

it.each([
  ["im1", "173>172", "Circle and shading", "Endpoint"],
  ["im2", "230>655", "Solution y", "Solution x"],
  ["im3", "1005>840", "Sign of the tangent", "Magnitude of the tangent"],
  ["precalc", "745>860", "Direction of net motion", "Average rate (m/s)"],
])("opens the missed part of a saved %s retry", async (courseKey, pair, field, correctField) => {
  mocks.query.mockImplementation(async (ref) => {
    if (ref === "misses")
      return [
        {
          pair,
          stage: "retry",
          correct:
            courseKey === "im1" || courseKey === "im2" ? [true, false] : [true, true, true, false],
        },
      ];
    return [];
  });
  render(await Page({ params: Promise.resolve({ course: courseKey }) }));
  expect(mocks.query).toHaveBeenCalledWith("misses", { courseKey, userId: "student" });
  const review = screen.getByRole("region", { name: "Saved steps to review" });
  const id = pair.replace(">", "-");
  expect(review.querySelector("a")).toHaveAttribute(
    "href",
    "/student/" + courseKey + "/prerequisites?pair=" + id + "#retry-" + id,
  );
  expect(review).toHaveTextContent(field);
  expect(review).not.toHaveTextContent(correctField);
  expect(screen.queryByText(/There is nothing to show now/)).toBeNull();
});

it.each(COURSES)(
  "keeps $courseKey objectives without new practice after class closure",
  async ({ courseKey }) => {
    mocks.courses.mockResolvedValue([{ courseKey, completed: true }]);
    mocks.query.mockImplementation(async (ref) =>
      ref === "mastery:getObjectives"
        ? [
            {
              name: "Saved work",
              lessons: ["6.4"],
              state: "not enough evidence",
              results: 1,
              needed: 12,
            },
          ]
        : [],
    );
    render(await Page({ params: Promise.resolve({ course: courseKey }) }));
    expect(screen.getByRole("region", { name: "Objectives" })).toHaveTextContent(
      /Saved work.*Not enough evidence/,
    );
    expect(screen.queryByRole("navigation", { name: "Practice" })).toBeNull();
    expect(screen.queryByText(/continue your lessons/i)).toBeNull();
    expect(screen.getByText(/course is complete/i)).toBeVisible();
    expect(mocks.query).toHaveBeenCalledTimes(1);
  },
);
