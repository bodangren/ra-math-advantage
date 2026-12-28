import { it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import Page from "@/app/student/[course]/knowledge-state/page";
import {
  courseView,
  loadMathGraph,
  projectApprovedReadinessGraph,
} from "@/lib/curriculum/skill-graph-loader";
import { COURSES } from "@/lib/courses/registry";

const mocks = vi.hoisted(() => ({ query: vi.fn(), auth: vi.fn() }));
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
  return { availableCourses: COURSES, enrolledCourses: async () => COURSES };
});
beforeEach(() => {
  vi.clearAllMocks();
  mocks.auth.mockResolvedValue({ sub: "student" });
});

it.each(COURSES.filter((c) => c.courseKey !== "im3"))(
  "shows the selected course without any IM3 exercises for $courseKey",
  async ({ courseKey }) => {
    const graph = loadMathGraph();
    const members = new Set(courseView(graph, courseKey).nodes.map((n) => n.id));
    const node = projectApprovedReadinessGraph(graph).nodes.find(
      (n) => members.has(n.id) && n.metadata.course === courseKey,
    );
    if (courseKey === "im1") expect(node).toBeDefined();
    const ready = node ? [{ nodeId: node.id, title: node.title, state: "ready" }] : [];
    const slug = node && `module-${node.metadata.module}-lesson-${node.metadata.lesson}`;
    const progress = { totalPhases: 5, completedPhases: 0, progressPercentage: 0 };
    mocks.query.mockImplementation(async (ref, args) => {
      if (ref === "misses") return [];
      if (ref === "lessons" && node)
        return [
          {
            unitNumber: Number(node.metadata.module),
            unitTitle: "Unit",
            lessons: [
              {
                ...progress,
                id: "first",
                unitNumber: 1,
                title: "First",
                slug: "module-1-lesson-1",
              },
              {
                ...progress,
                id: "lesson",
                unitNumber: Number(node.metadata.module),
                title: "Title",
                slug,
                isAssigned: courseKey !== "im1",
              },
            ],
          },
        ];
      if (
        ref === "student/knowledge_state:getStudentKnowledgeState" &&
        args.courseKey === courseKey
      )
        return { ready, recommendedNext: ready, mastered: [], reviewDue: [] };
      throw Error("Unexpected request");
    });
    const { container } = render(await Page({ params: Promise.resolve({ course: courseKey }) }));
    expect(mocks.auth).toHaveBeenCalledWith(`/student/${courseKey}/knowledge-state`);
    expect(mocks.query).toHaveBeenCalledWith("student/knowledge_state:getStudentKnowledgeState", {
      studentId: "student",
      courseKey,
    });
    expect(
      mocks.query.mock.calls.some(([ref]) => /getPracticeSteps|getNextIndependent/.test(ref)),
    ).toBe(false);
    expect(screen.getByRole("link", { name: "Back to Dashboard" })).toHaveAttribute(
      "href",
      `/student/dashboard?course=${courseKey}`,
    );
    expect(
      screen.getByRole("link", {
        name: courseKey === "precalc" ? "Daily Practice" : "Open practice",
      }),
    ).toHaveAttribute("href", `/student/${courseKey}/practice`);
    if (node)
      expect(screen.getByRole("link", { name: node.title })).toHaveAttribute(
        "href",
        `/student/${courseKey}/lesson/${slug}`,
      );
    expect(container.querySelector('[href^="/student/im3/"]')).toBeNull();
  },
);

it.each([
  ["im1", "173>172", "Circle and shading", "Endpoint"],
  ["im2", "230>655", "Solution y", "Solution x"],
  ["im3", "1005>840", "Sign of the tangent", "Magnitude of the tangent"],
  ["precalc", "745>860", "Direction of net motion", "Average rate (m/s)"],
])(
  "opens the missed part of a saved %s retry without changing readiness",
  async (courseKey, pair, field, correctField) => {
    mocks.query.mockImplementation(async (ref) => {
      if (ref === "misses")
        return [
          {
            pair,
            stage: "retry",
            correct:
              courseKey === "im1" || courseKey === "im2"
                ? [true, false]
                : [true, true, true, false],
          },
        ];
      if (ref === "student/knowledge_state:getStudentKnowledgeState")
        return { ready: [], recommendedNext: [], mastered: [], reviewDue: [] };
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
  },
);
