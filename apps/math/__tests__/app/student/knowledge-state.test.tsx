import { afterEach, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { fetchInternalQuery } from "@/lib/convex/server";
import KnowledgeStatePage from "@/app/student/[course]/knowledge-state/page";
import { im3SkillSets } from "@/lib/practice/im3-skills";

vi.mock("@/lib/auth/server", () => ({
  requireStudentSessionClaims: vi.fn().mockResolvedValue({ sub: "p1", username: "student" }),
}));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: vi.fn(),
  internal: {
    study: { getPrerequisiteReview: "misses", getIm3SkillAttempts: "skillAttempts" },
    student: { getDashboardData: "lessons" },
  },
}));

const objective = {
  name: "graph quadratic functions",
  lessons: ["1.2"],
  state: "not enough evidence",
  results: 3,
  needed: 12,
};
const dashboardLesson = {
  id: "graphing",
  unitNumber: 1,
  title: "Graphing",
  slug: "module-1-lesson-2",
  totalPhases: 5,
  completedPhases: 0,
  progressPercentage: 0,
};
async function page(
  objectives: unknown = [],
  lessonsAvailable = true,
  steps: unknown = [],
  next: unknown = [],
  lessons = [dashboardLesson],
  attempts: unknown = [],
) {
  vi.mocked(fetchInternalQuery).mockClear();
  vi.mocked(fetchInternalQuery).mockImplementation(async (ref) => {
    if (ref === "student/knowledge_state:getNextIndependent") {
      if (next instanceof Error) throw next;
      return next;
    }
    if (ref === "student/knowledge_state:getPracticeSteps") {
      if (steps instanceof Error) throw steps;
      return steps;
    }
    if (ref === "mastery:getObjectives") {
      if (objectives instanceof Error) throw objectives;
      return objectives;
    }
    if (ref === "misses") return [];
    if (ref === "skillAttempts") {
      if (attempts instanceof Error) throw attempts;
      return attempts;
    }
    if (ref === "lessons") {
      if (!lessonsAvailable) throw new Error("Lessons unavailable");
      return [
        {
          unitNumber: 1,
          unitTitle: "Quadratics",
          lessons,
        },
      ];
    }
    throw new Error("Unexpected request " + String(ref));
  });
  const { container } = render(
    await KnowledgeStatePage({ params: Promise.resolve({ course: "im3" }) }),
  );
  expect(container.firstElementChild).toHaveClass("px-4", "sm:px-6");
  expect(screen.getByRole("link", { name: "Back to Dashboard" })).toHaveAttribute(
    "href",
    "/student/dashboard?course=im3",
  );
}
afterEach(() => vi.restoreAllMocks());

it("shows each objective with its evidence", async () => {
  await page([objective]);
  expect(fetchInternalQuery).toHaveBeenCalledWith("mastery:getObjectives", {
    studentId: "p1",
    courseKey: "im3",
    now: expect.any(Number),
  });
  expect(
    screen.getByText(/^The app reports an objective after at least 12 independent answers/),
  ).toBeVisible();
  const region = screen.getByRole("region", { name: "Objectives" });
  expect(region).toHaveTextContent(objective.name);
  expect(region).toHaveTextContent("Lesson 1.2 · 3 independent answers of at least 12");
  expect(region).toHaveTextContent("Not enough evidence");
  expect(screen.queryByText(/grade|score/i)).toBeNull();
});

it("distinguishes a student without work from an error and offers no placement", async () => {
  await page([]);
  expect(screen.queryByText(/could not load/i)).toBeNull();
  expect(screen.queryByRole("link", { name: /placement/i })).toBeNull();
  expect(screen.getByText("Go back to the dashboard to continue your lessons.")).toBeVisible();
  expect(screen.getByRole("link", { name: "Practice a specific skill" })).toHaveAttribute(
    "href",
    "/student/im3/practice/skills",
  );
  expect(screen.queryByRole("region", { name: "Review skill practice" })).toBeNull();
});

const profit = im3SkillSets[0];
const skillMiss = { id: profit.id, form: 2, correct: [true, false, true] };
const skillReview = { name: "Review skill practice" };

it("reopens the most recent unresolved skill question with no statement about grades or mastery", async () => {
  await page(
    [],
    false,
    [],
    [],
    [],
    [
      { ...skillMiss, id: "earlier:" + profit.id },
      { ...skillMiss, form: 4 },
      { ...skillMiss, form: 0, correct: [true, true, true] },
      { ...skillMiss, form: 0 },
      { ...skillMiss, form: 1, correct: [false] },
      skillMiss,
      { ...skillMiss, correct: [true, true, true] },
    ],
  );
  expect(fetchInternalQuery).toHaveBeenCalledWith("skillAttempts", { userId: "p1" });
  const area = screen.getByRole("region", skillReview);
  const link = within(area).getByRole("link", { name: profit.title + " · Question 3" });
  expect(link).toHaveAttribute(
    "href",
    "/student/im3/practice/skills?skill=" + profit.id + "&form=2",
  );
  expect(area).toHaveTextContent("Check b.");
  expect(area).not.toHaveTextContent(/grade|mastery/i);
});

it("clears a corrected question and keeps a different skill separate", async () => {
  await page(
    [],
    true,
    [],
    [],
    [],
    [{ ...skillMiss, correct: [true, true, true] }, skillMiss, { ...skillMiss, id: "unknown" }],
  );
  expect(screen.queryByRole("region", skillReview)).toBeNull();
  expect(screen.getByRole("heading", { level: 1, name: "My skills" })).toBeVisible();
});

it("keeps direct practice if recent skill answers are unavailable", async () => {
  await page([], true, [], [], [], new Error("Unavailable"));
  expect(screen.getByText(/could not load recent skill answers/i)).toBeVisible();
  expect(screen.getByRole("link", { name: "Practice a specific skill" })).toBeVisible();
  expect(screen.getByRole("heading", { level: 1, name: "My skills" })).toBeVisible();
});

it("keeps practice and the dashboard link if the objectives cannot load", async () => {
  await page(new Error("Unavailable"), true, [], [next]);
  expect(
    screen.getByText("We could not load your objectives. Reload this page to try again."),
  ).toBeVisible();
  expect(screen.getByRole("link", { name: "Daily Practice" })).toBeVisible();
  expect(screen.getByRole("region", scored)).toBeVisible();
});

const openStep = { lesson: "1.2", title: "Read the zeros", example: 4, correct: 1, nextExample: 5 };
const next = { lesson: "1.2", skill: "Find the roots by graphing", example: 5, ready: true };
const scored = { name: "Next question" };

it("opens the unused question even when there are no steps", async () => {
  await page([], true, [], [next]);
  expect(fetchInternalQuery).toHaveBeenCalledWith("student/knowledge_state:getNextIndependent", {
    studentId: "p1",
  });
  expect(fetchInternalQuery).toHaveBeenCalledWith("lessons", { courseKey: "im3", userId: "p1" });
  const panel = within(screen.getByRole("region", scored));
  expect(panel.getByText(next.skill)).toBeVisible();
  expect(panel.getAllByRole("link")).toHaveLength(1);
  expect(panel.getByRole("link", { name: "Try Lesson 1.2 · Example 5" })).toHaveAttribute(
    "href",
    "/student/im3/lesson/module-1-lesson-2?review=5",
  );
  expect(panel.queryByText(/master|score|grade/i)).toBeNull();
});

it.each([false, true])(
  "skips locked Lesson 5.3 and offers assigned Lesson 6.1 (ready %s)",
  async (ready) => {
    const task = { skill: "Solve exponential equations", lesson: "5.3", example: 4, ready };
    const assigned = {
      ...dashboardLesson,
      id: "assigned",
      unitNumber: 6,
      slug: "module-6-lesson-1",
      isAssigned: true,
    };
    await page(
      [],
      true,
      [],
      [task, { ...task, lesson: "6.1", example: 3 }],
      [
        {
          ...dashboardLesson,
          id: "started",
          unitNumber: 5,
          slug: "module-5-lesson-2",
          completedPhases: 2,
        },
        { ...dashboardLesson, id: "locked", unitNumber: 5, slug: "module-5-lesson-3" },
        assigned,
      ],
    );
    const panel = within(screen.getByRole("region", scored));
    expect(panel.getAllByRole("link")).toHaveLength(1);
    expect(
      panel.getByRole("link", {
        name: ready ? "Try Lesson 6.1 · Example 3" : "Continue Lesson 6.1",
      }),
    ).toHaveAttribute("href", "/student/im3/lesson/module-6-lesson-1" + (ready ? "?review=3" : ""));
  },
);

const missed = { ...next, example: 4, reviewStep: "Check the constant" };
const reviewRegion = { name: "Review a recent answer" };

it("returns to a missed step without replacing a separate new question", async () => {
  await page([], true, [], [missed, next]);
  const review = within(screen.getByRole("region", reviewRegion));
  expect(review.getByText(missed.reviewStep)).toBeVisible();
  expect(review.getByRole("link", { name: "Review Lesson 1.2 · Example 4" })).toHaveAttribute(
    "href",
    "/student/im3/lesson/module-1-lesson-2?review=4",
  );
  expect(within(screen.getByRole("region", scored)).getByRole("link")).toHaveAttribute(
    "href",
    "/student/im3/lesson/module-1-lesson-2?review=5",
  );
});

it("offers the review by itself without calling it new practice", async () => {
  await page([], true, [], [missed]);
  expect(screen.getByRole("region", reviewRegion)).toBeVisible();
  expect(screen.queryByRole("region", scored)).toBeNull();
});

it("shows the new binomial error beside the original practice goal after a correction", async () => {
  const step = { ...openStep, lesson: "1.5", title: "Complete the square", correct: 0 };
  const review = { ...missed, lesson: "1.5", reviewStep: "Expand a squared binomial" };
  await page([], true, [step], [review], [{ ...dashboardLesson, slug: "module-1-lesson-5" }]);
  const panel = within(screen.getByRole("region", { name: "Continue practice" }));
  expect(panel.getByText(step.title)).toBeVisible();
  expect(panel.getByText(/needs 3 more correct answers/)).toBeVisible();
  expect(panel.getByText("Check your latest answer · Expand a squared binomial")).toBeVisible();
  expect(panel.getByText(/Try Example 5/)).toBeVisible();
  expect(screen.getAllByRole("link", { name: "Review Lesson 1.5 · Example 4" })).toHaveLength(1);
});

it("shows the step only once if both recommendations name it", async () => {
  await page([], true, [openStep], [{ ...missed, reviewStep: openStep.title }]);
  expect(screen.getAllByText(/Read the zeros/)).toHaveLength(1);
});

it("keeps a different example separate from the open practice step", async () => {
  await page([], true, [openStep], [{ ...missed, example: 3 }]);
  const review = within(screen.getByRole("region", reviewRegion));
  expect(review.getByText(missed.reviewStep)).toBeVisible();
  expect(review.getByRole("link", { name: "Review Lesson 1.2 · Example 3" })).toBeVisible();
  const panel = within(screen.getByRole("region", { name: "Continue practice" }));
  expect(panel.queryByText(/Check the constant/)).toBeNull();
});

it("keeps one way back when the same question already has an open practice step", async () => {
  await page([], true, [openStep], [missed]);
  expect(screen.getAllByRole("link", { name: "Review Lesson 1.2 · Example 4" })).toHaveLength(1);
  expect(screen.queryByRole("region", scored)).toBeNull();
});

it.each([
  { ...missed, ready: false },
  { ...missed, reviewStep: " " },
  { ...missed, reviewStep: 3 },
])("never offers an invalid review as new work (%#)", async (item) => {
  await page([], true, [], [item]);
  expect(screen.queryByRole("region", reviewRegion)).toBeNull();
  expect(screen.queryByRole("region", scored)).toBeNull();
});

it("keeps practice first and opens only the lesson when the question is locked", async () => {
  await page([], true, [openStep], [{ ...next, ready: false }]);
  const headings = screen.getAllByRole("heading", { level: 2 });
  expect(headings[0]).toHaveTextContent("Continue practice");
  expect(headings[1]).toHaveTextContent(scored.name);
  expect(headings[2]).toHaveTextContent("Objectives");
  expect(headings).toHaveLength(3);
  const panel = within(screen.getByRole("region", scored));
  expect(panel.getByText("Complete the earlier steps to reach Example 5.")).toBeVisible();
  expect(panel.getAllByRole("link")).toHaveLength(1);
  expect(panel.getByRole("link", { name: "Continue Lesson 1.2" })).toHaveAttribute(
    "href",
    "/student/im3/lesson/module-1-lesson-2",
  );
});

it.each([
  null,
  new Error("Unavailable"),
  { ...next, skill: "  " },
  { ...next, skill: 42 },
  { ...next, lesson: "1.02" },
  { ...next, ready: "false" },
  { ...next, example: 0 },
  { ...next, example: 100 },
  { ...next, example: 1.2 },
  { ...next, example: "5" },
])("keeps the page without a valid question (%#)", async (suggestion) => {
  await page([], true, [], suggestion instanceof Error ? suggestion : [suggestion]);
  expect(screen.queryByRole("region", scored)).toBeNull();
  expect(screen.getByRole("heading", { level: 1, name: "My skills" })).toBeVisible();
  expect(fetchInternalQuery).not.toHaveBeenCalledWith("lessons", {
    courseKey: "im3",
    userId: "p1",
  });
});

it.each(
  [
    [],
    [{ ...dashboardLesson, slug: "module-1-lesson-3" }],
    [{ ...dashboardLesson, unitNumber: 2 }],
    [{ ...dashboardLesson, totalPhases: 0 }],
    [{ ...dashboardLesson, id: "first", slug: "module-1-lesson-1" }, dashboardLesson],
    [dashboardLesson, { ...dashboardLesson, id: "duplicate" }],
  ].map((lessons) => ({ lessons })),
)("omits an inaccessible or ambiguous question (%#)", async ({ lessons }) => {
  await page([], true, [], [missed, next], lessons);
  expect(screen.queryByRole("region", reviewRegion)).toBeNull();
  expect(screen.queryByRole("region", scored)).toBeNull();
});

it("omits the question if the dashboard cannot confirm access", async () => {
  await page([], false, [], [next]);
  expect(screen.queryByRole("region", scored)).toBeNull();
  expect(screen.getByText(/could not load your next work/i)).toBeVisible();
  expect(screen.queryByText(/Go back to the dashboard to continue/)).toBeNull();
  expect(screen.getByRole("heading", { level: 1, name: "My skills" })).toBeVisible();
});

it("opens the missed exercise even when there is no next question", async () => {
  await page([], true, [
    openStep,
    { ...openStep, lesson: "7.4", correct: 2, nextExample: undefined },
  ]);
  expect(fetchInternalQuery).toHaveBeenCalledWith("student/knowledge_state:getPracticeSteps", {
    studentId: "p1",
  });
  const practice = within(screen.getByRole("region", { name: "Continue practice" }));
  expect(practice.getByRole("link", { name: "Review Lesson 1.2 · Example 4" })).toHaveAttribute(
    "href",
    "/student/im3/lesson/module-1-lesson-2?review=4",
  );
  expect(practice.getByText(/needs 2 more correct answers/)).toBeVisible();
  expect(practice.getByText(/Try Example 5/)).toBeVisible();
  expect(practice.getAllByRole("link")).toHaveLength(1);
});
it("keeps the page when step practice cannot load", async () => {
  await page([], true, new Error("Unavailable"));
  expect(screen.getByText(/could not load practice/i)).toBeVisible();
  expect(screen.getByRole("heading", { level: 1, name: "My skills" })).toBeVisible();
});
it("does not send a learner into a lesson when publication or access cannot be checked", async () => {
  await page([], false, [openStep]);
  expect(screen.queryByRole("link", { name: /Example 4/ })).toBeNull();
  expect(screen.getByRole("heading", { level: 1, name: "My skills" })).toBeVisible();
});

vi.mock("@/lib/courses/catalog", () => import("@/__tests__/fixtures/course-catalog"));
