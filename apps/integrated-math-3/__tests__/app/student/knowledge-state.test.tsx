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
async function page(result: unknown, lessonsAvailable = true, steps: unknown = []) {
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
    if (ref === "student/knowledge_state:getPracticeSteps") {
      if (steps instanceof Error) throw steps;
      return steps;
    }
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

const openStep = { lesson: "1.2", title: "Read the zeros", example: 4, correct: 1, nextExample: 5 };
it("opens the missed exercise even when there are no approved recommendations", async () => {
  await page({ ...progress, ready: [] }, true, [
    openStep,
    { ...openStep, lesson: "7.4", correct: 2, nextExample: undefined },
  ]);
  expect(fetchInternalQuery).toHaveBeenCalledWith("student/knowledge_state:getPracticeSteps", {
    studentId: "p1",
  });
  const practice = within(screen.getByRole("region", { name: "Continue practice" }));
  expect(practice.getByRole("link", { name: "Review Lesson 1.2 · Example 4" })).toHaveAttribute(
    "href",
    "/student/lesson/module-1-lesson-2?review=4",
  );
  expect(practice.getByText(/1 of 3/)).toBeVisible();
  expect(practice.getByText(/Try Example 5/)).toBeVisible();
  expect(practice.getAllByRole("link")).toHaveLength(1);
  expect(screen.queryByTestId("recommended-next-panel")).toBeNull();
});
it("keeps earned skills when step practice cannot load", async () => {
  await page(progress, true, new Error("Unavailable"));
  expect(screen.getByText(/could not load practice/i)).toBeVisible();
  expect(screen.getByText("Graph quadratic functions")).toBeVisible();
});
it("does not send a learner into a lesson when publication or access cannot be checked", async () => {
  await page({ ...progress, ready: [] }, false, [openStep]);
  expect(screen.queryByRole("link", { name: /Example 4/ })).toBeNull();
  expect(screen.getByText("Graph quadratic functions")).toBeVisible();
});
