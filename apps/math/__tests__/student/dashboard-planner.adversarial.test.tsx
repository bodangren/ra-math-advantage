import { afterEach, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { projectStudentVisualization } from "@math-platform/knowledge-space-practice";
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

const metadata = { course: "im3", module: "1", lesson: "6" };
const skill = {
  id: "quadratic",
  kind: "skill",
  title: "Quadratics",
  domain: "math.im3",
  reviewStatus: "approved",
  metadata,
} as const;
const ready = { nodeId: skill.id, title: skill.title, state: "ready" };
async function dashboard(item: {
  nodeId: string;
  title: string;
  state: string;
  description?: string;
  difficulty?: number;
}) {
  vi.mocked(fetchInternalQuery).mockImplementation(async (ref) => {
    if (ref === "lessons")
      return [
        {
          unitNumber: 1,
          unitTitle: "Functions",
          lessons: [
            {
              id: "formula",
              unitNumber: 1,
              title: "Formula",
              slug: "module-1-lesson-6",
              totalPhases: 3,
              completedPhases: 0,
              progressPercentage: 0,
            },
          ],
        },
      ];
    if (ref === "practice") return { dueCount: 0, streak: 0 };
    return {
      ready: [{ ...item, state: "ready" }],
      recommendedNext: [item],
      activeMisconceptionCount: 3,
    };
  });
  render(await DashboardPage());
}
afterEach(() => vi.restoreAllMocks());

it("the real planner includes each ready recommendation in the ready list", () => {
  const projection = projectStudentVisualization([skill], [], { [skill.id]: "ready" });
  expect(projection.recommendedNext).toContainEqual(expect.objectContaining(ready));
  expect(projection.ready).toContainEqual(projection.recommendedNext[0]);
});

it.each(["unknown", "ready"])(
  "does not promote a real draft quadratic formula skill labelled %s",
  async (state) => {
    const nodeId = "math.im3.skill.1.6.use-the-quadratic-formula-to-solve-equations";
    const draft = graph.loadFullCurriculumGraph().nodes.find((node) => node.id === nodeId);
    expect(draft?.reviewStatus).toBe("draft");
    await dashboard({ ...ready, nodeId, state });
    expect(screen.queryByTestId("recommended-next-panel")).toBeNull();
  },
);

it.each(["unknown", "blocked", "nearly_ready", "review_due", "mastered"])(
  "never recommends a %s skill even with approved metadata",
  async (state) => {
    vi.spyOn(graph, "loadFullCurriculumGraph").mockReturnValue({ nodes: [skill], edges: [] });
    await dashboard({ ...ready, state });
    expect(screen.queryByTestId("recommended-next-panel")).toBeNull();
  },
);

it("rechecks the approved prerequisite graph before displaying a ready skill", async () => {
  vi.spyOn(graph, "loadFullCurriculumGraph").mockReturnValue({
    nodes: [skill, { ...skill, id: "earlier", reviewStatus: "draft" }],
    edges: [
      {
        id: "earlier-edge",
        sourceId: "earlier",
        targetId: skill.id,
        type: "prerequisite_for",
        reviewStatus: "draft",
        confidence: "high",
        weight: 1,
      },
    ],
  });
  await dashboard(ready);
  expect(screen.queryByTestId("recommended-next-panel")).toBeNull();
});

it.each(["math.im3.module 1/skill & functions", "中文-技能", "../lesson/module-1-lesson-6"])(
  "never uses the supplied ID %s as a URL",
  async (nodeId) => {
    await dashboard({ ...ready, nodeId });
    expect(screen.queryByTestId("recommended-next-panel")).toBeNull();
    expect(document.querySelector('a[href*="focus="]')).toBeNull();
  },
);

it("does not show a skill from another domain with a matching lesson number", async () => {
  vi.spyOn(graph, "loadFullCurriculumGraph").mockReturnValue({
    nodes: [{ ...skill, domain: "math.im2" }],
    edges: [],
  });
  await dashboard(ready);
  expect(screen.queryByTestId("recommended-next-panel")).toBeNull();
  expect(screen.queryByText(skill.title)).toBeNull();
});

it.each([{ ...metadata, course: "im2" }, { ...metadata, lesson: "../6" }, {}])(
  "renders text without a lesson link for unusable metadata (%#)",
  async (data) => {
    vi.spyOn(graph, "loadFullCurriculumGraph").mockReturnValue({
      nodes: [{ ...skill, metadata: data }],
      edges: [],
    });
    await dashboard(ready);
    const panel = within(screen.getByTestId("recommended-next-panel"));
    expect(panel.getByText(skill.title)).toBeVisible();
    expect(panel.queryByRole("link")).toBeNull();
  },
);

it.each([0, 1, Number.NaN, 0.5])(
  "escapes display text and omits difficulty %s",
  async (difficulty) => {
    vi.spyOn(graph, "loadFullCurriculumGraph").mockReturnValue({ nodes: [skill], edges: [] });
    const title = "<script>window.__pwned=true</script>";
    const description = '<img src=x onerror="window.__pwned=true">';
    await dashboard({ ...ready, title, description, difficulty });
    const item = screen.getByTestId("recommended-next-item");
    expect(item.textContent).toContain(title);
    expect(item.textContent).toContain(description);
    expect(item.querySelector("script, img")).toBeNull();
    expect(item.textContent).not.toMatch(/difficulty/i);
  },
);

vi.mock("@/lib/courses/catalog", () => import("@/__tests__/fixtures/course-catalog"));
