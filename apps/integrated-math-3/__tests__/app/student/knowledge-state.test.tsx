import { afterEach, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { fetchInternalQuery } from "@/lib/convex/server";
import * as graph from "@/lib/curriculum/skill-graph-loader";
import KnowledgeStatePage from "@/app/student/knowledge-state/page";

vi.mock("@/lib/auth/server", () => ({
  requireStudentSessionClaims: vi.fn().mockResolvedValue({ sub: "p1", username: "student" }),
}));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: vi.fn(),
  internal: { student: { getDashboardData: "lessons" } },
}));

const skill = { nodeId: "quadratic", title: "Solve quadratics by graphing", state: "ready" };
const progress = {
  schemaVersion: "v1",
  mastered: [{ nodeId: "graph", title: "Graph quadratic functions", state: "mastered" }],
  ready: [skill],
  nearlyReady: [],
  blocked: [{ nodeId: "later", title: "Later topic", state: "blocked" }],
  reviewDue: [{ nodeId: "complex", title: "Complex numbers", state: "review_due" }],
  recommendedNext: [skill],
  edges: [],
  activeMisconceptionCount: 0,
};
async function page(result: unknown, lessonsAvailable = true) {
  vi.spyOn(graph, "loadFullCurriculumGraph").mockReturnValue({
    nodes: [
      {
        id: skill.nodeId,
        kind: "skill",
        title: skill.title,
        domain: "math.im3",
        reviewStatus: "approved",
        metadata: { course: "im3", module: "1", lesson: "2" },
      },
    ],
    edges: [],
  });
  vi.mocked(fetchInternalQuery).mockImplementation(async (ref) => {
    if (ref === "lessons") {
      if (!lessonsAvailable) throw new Error("Lessons unavailable");
      return [
        {
          unitNumber: 1,
          unitTitle: "Quadratics",
          lessons: [
            {
              id: "graphing",
              unitNumber: 1,
              title: "Graphing",
              slug: "module-1-lesson-2",
              totalPhases: 5,
              completedPhases: 0,
              progressPercentage: 0,
            },
          ],
        },
      ];
    }
    if (result instanceof Error) throw result;
    return result;
  });
  const { container } = render(await KnowledgeStatePage());
  expect(container.firstElementChild).toHaveClass("px-4", "sm:px-6");
  expect(screen.getByRole("link", { name: "Back to Dashboard" })).toHaveAttribute(
    "href",
    "/student/dashboard",
  );
}
afterEach(() => vi.restoreAllMocks());

it("puts recommended lessons before progress and links only to accessible lessons", async () => {
  await page(progress);
  expect(fetchInternalQuery).toHaveBeenCalledWith(
    "student/knowledge_state:getStudentKnowledgeState",
    { studentId: "p1" },
  );
  expect(fetchInternalQuery).toHaveBeenCalledWith("lessons", { userId: "p1" });
  expect(screen.getAllByRole("heading", { level: 2 })[0]).toHaveTextContent(/Recommended next/i);
  const panel = within(screen.getByTestId("recommended-next-panel"));
  expect(panel.getByRole("link", { name: /Solve quadratics/ })).toHaveAttribute(
    "href",
    "/student/lesson/module-1-lesson-2",
  );
  expect(screen.queryByText(/blocked/i)).toBeNull();
  expect(screen.getByText("Graph quadratic functions")).toBeVisible();
  expect(screen.getByText("Complex numbers")).toBeVisible();
  expect(screen.getByText(/Mastered skills/i)).toBeVisible();
  expect(screen.getByText(/Ready to learn/i)).toBeVisible();
  expect(screen.getByText(/Review due/i)).toBeVisible();
});

it("preserves progress as text if lesson availability cannot be checked", async () => {
  await page(progress, false);
  expect(screen.getByText("Graph quadratic functions")).toBeVisible();
  const panel = within(screen.getByTestId("recommended-next-panel"));
  expect(panel.getByText(skill.title)).toBeVisible();
  expect(panel.queryByRole("link")).toBeNull();
});

it("collapses long history lists without hiding counts", async () => {
  const mastered = Array.from({ length: 10 }, (_, i) => ({
    ...progress.mastered[0],
    nodeId: String(i),
    title: "Skill " + i,
  }));
  await page({ ...progress, mastered });
  const list = screen.getByText("Skill 9").closest("details")!;
  expect(list).not.toHaveAttribute("open");
  expect(list.querySelector("summary")).toHaveTextContent("10");
});

it("distinguishes empty progress from an error and offers no placement or unearned skill", async () => {
  await page({
    ...progress,
    ready: [],
    mastered: [],
    reviewDue: [],
    recommendedNext: [{ ...skill, state: "unknown" }],
  });
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.queryByTestId("recommended-next-panel")).toBeNull();
  expect(screen.queryByText(skill.title)).toBeNull();
  expect(screen.queryByRole("link", { name: /placement/i })).toBeNull();
});

it.each([null, new Error("Progress unavailable")])(
  "offers retry and dashboard navigation if progress fails (%#)",
  async (result) => {
    await page(result);
    expect(screen.getByRole("alert")).toHaveTextContent("Progress is unavailable");
    expect(screen.getByRole("link", { name: "Retry" })).toHaveAttribute(
      "href",
      "/student/knowledge-state",
    );
    expect(screen.queryByTestId("recommended-next-panel")).toBeNull();
  },
);
