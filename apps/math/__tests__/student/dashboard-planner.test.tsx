import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { studentVisualizationV1Schema } from "@math-platform/knowledge-space-practice";
import * as graph from "@/lib/curriculum/skill-graph-loader";
import { fetchInternalQuery } from "@/lib/convex/server";
import DashboardPage from "@/app/student/dashboard/page";

vi.mock("@/lib/auth/server", () => ({
  requireStudentSessionClaims: vi.fn().mockResolvedValue({ sub: "p1", username: "student" }),
}));

vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: vi.fn(),
  internal: {
    student: { getDashboardData: "lessons" },
    srs: { dashboard: { getPracticeStats: "practice" } },
  },
}));

const skill = {
  nodeId: "graph",
  title: "Graph a function",
  description: "Identify the intercepts.",
  state: "ready",
  difficulty: 0.45,
} as const;
const visualization = {
  schemaVersion: "v1",
  mastered: [],
  ready: [skill],
  nearlyReady: [],
  blocked: [],
  reviewDue: [],
  recommendedNext: [skill],
  edges: [],
  activeMisconceptionCount: 2,
};
const first = {
  id: "first",
  unitNumber: 1,
  title: "Introduction",
  slug: "module-1-lesson-1",
  totalPhases: 3,
  completedPhases: 0,
  progressPercentage: 0,
};

async function dashboard(lesson: object, result: unknown = visualization) {
  vi.spyOn(graph, "loadFullCurriculumGraph").mockReturnValue({
    nodes: [
      {
        id: skill.nodeId,
        kind: "skill",
        title: skill.title,
        domain: "math.im3",
        reviewStatus: "approved",
        metadata: { course: "im3", module: "1", lesson: "3" },
      },
    ],
    edges: [],
  });
  vi.mocked(fetchInternalQuery).mockImplementation(async (ref) => {
    if (ref === "lessons")
      return [
        {
          unitNumber: 1,
          unitTitle: "Functions",
          lessons: [
            first,
            { ...first, id: "third", title: "Graphs", slug: "module-1-lesson-3", ...lesson },
          ],
        },
      ];
    if (ref === "practice") return { dueCount: 0, streak: 0, lastPracticedAt: null };
    if (result instanceof Error) throw result;
    return result;
  });
  render(await DashboardPage());
}

afterEach(() => vi.restoreAllMocks());

describe("Student dashboard recommendations", () => {
  it("links to My skills and shows an approved skill without a link while its lesson is locked", async () => {
    expect(studentVisualizationV1Schema.safeParse(visualization).success).toBe(true);
    await dashboard({});
    expect(screen.getByRole("link", { name: "My skills" })).toHaveAttribute(
      "href",
      "/student/im3/knowledge-state",
    );
    const panel = within(screen.getByTestId("recommended-next-panel"));
    expect(panel.getByText(skill.title)).toBeVisible();
    expect(panel.getByText(skill.description)).toBeVisible();
    expect(panel.queryByRole("link")).toBeNull();
    expect(panel.queryByText(/difficulty|misconceptions/i)).toBeNull();
  });

  it.each([{ isAssigned: true }, { hasSavedWork: true }])(
    "links to an accessible lesson with %o without giving credit",
    async (access) => {
      await dashboard(access);
      const panel = within(screen.getByTestId("recommended-next-panel"));
      expect(panel.getByRole("link", { name: /Graph a function/ })).toHaveAttribute(
        "href",
        "/student/im3/lesson/module-1-lesson-3",
      );
      expect(screen.getByText("0 of 2 lessons complete")).toBeVisible();
    },
  );

  it("never offers an unpublished lesson even when assigned", async () => {
    await dashboard({ totalPhases: 0, isAssigned: true });
    const panel = within(screen.getByTestId("recommended-next-panel"));
    expect(panel.getByText(skill.title)).toBeVisible();
    expect(panel.queryByRole("link")).toBeNull();
  });

  it.each([null, { ...visualization, recommendedNext: [] }, new Error("Planner unavailable")])(
    "keeps course navigation and hides the panel without recommendations (%#)",
    async (result) => {
      await dashboard({}, result);
      expect(screen.queryByTestId("recommended-next-panel")).toBeNull();
      expect(screen.queryByText("No recommendations yet")).toBeNull();
      expect(screen.getByRole("link", { name: /Continue/ })).toBeVisible();
      expect(screen.getByRole("link", { name: "My skills" })).toBeVisible();
    },
  );
});

vi.mock("@/lib/courses/catalog", () => import("@/__tests__/fixtures/course-catalog"));
