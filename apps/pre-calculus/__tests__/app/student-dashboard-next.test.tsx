import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import Dashboard from "@/app/student/dashboard/page";
import {
  PRECALCULUS_PILOT_NODE_ID as intervals,
  PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_NODE_ID as endBehavior,
} from "@/lib/learning-evidence/precalc-pilot";

const query = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/server", () => ({ requireStudentSessionClaims: async () => ({ sub: "me" }) }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: query,
  internal: {
    student: { getDashboardData: "dashboard" },
    activities: {
      getApprovedPrecalculusPilot: "approved",
      getTopic11LearnerDeliveryState: "status",
      getSavedTopic11Practice: "saved",
    },
    learningEvidence: {},
  },
}));

const lesson = { topic: "1.2", title: "Rates" };
const assignment = { id: "a", className: "Period A", topic: "2.1", title: "Sequences" };
const review = {
  id: "r",
  topic: "1.6",
  title: "End behavior",
  nodeId: endBehavior,
  mode: "independent_practice",
  canUpdate: false,
};
const selected = {
  ...review,
  id: "s",
  topic: "1.1",
  nodeId: intervals,
  title: "Intervals",
  canUpdate: true,
};

beforeEach(() => query.mockReset());

async function show(data: object, status = "ready_for_practice", approved: string[] = []) {
  query.mockImplementation(async (key: string) => {
    if (key === "dashboard")
      return { assignments: [], dueReviews: [], firstUnfinished: lesson, ...data };
    if (key === "saved") return { guidedPractice: null, independentPractice: null };
    if (key === "status") return status;
    if (key === "approved") return approved.map((mode) => ({ mode }));
    return null;
  });
  const { container } = render(await Dashboard());
  expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  expect(screen.getByRole("heading", { level: 1, name: "Dashboard" })).toBeVisible();
  expect(screen.getAllByRole("link")[0]).toBe(container.querySelector("a.btn-primary"));
  expect(container.querySelectorAll("a.btn-primary")).toHaveLength(1);
  expect(container.querySelector("form")).toBeNull();
  return container.querySelector("a.btn-primary");
}

describe("AP course dashboard", () => {
  it("links unfinished earlier steps after a full score without replacing assigned work", async () => {
    const primary = await show({
      assignments: [assignment],
      transferSteps: [
        {
          row: 859,
          topic: "1.2",
          title: "Compare three local rates",
          steps: [
            {
              title: "Calculate the slope inside a straight segment",
              earlierLesson: "Integrated Math 1, Lesson 4.2",
              correct: 1,
              onNextQuestion: true,
            },
          ],
        },
      ],
    });
    expect(primary).toHaveAttribute("href", "/student/lessons/2.1");
    expect(screen.queryByRole("region", { name: "Skill checks to review" })).toBeNull();
    const area = screen.getByRole("region", { name: "Continue earlier steps" });
    expect(area).toHaveTextContent("Calculate the slope inside a straight segment");
    expect(area).toHaveTextContent("Integrated Math 1, Lesson 4.2");
    expect(area).toHaveTextContent("1 of 3");
    expect(area).toHaveTextContent("The next question checks this step.");
    expect(area).toHaveTextContent("no mastery credit");
    expect(
      screen.getByRole("link", { name: /Topic 1.2.*Compare three local rates/ }),
    ).toHaveAttribute("href", "/student/lessons/1.2/checks/859");
  });

  it("requests a new negative radius problem after the sign changes", async () => {
    await show({
      transferSteps: [
        {
          row: 925,
          topic: "3.14",
          title: "Construct a polar graph and trace its path",
          steps: [
            {
              title: "Locate a negative radius on the opposite ray",
              earlierLesson: "AP Precalculus, Topic 3.13",
              correct: 0,
              onNextQuestion: false,
            },
          ],
        },
      ],
    });
    const area = screen.getByRole("region", { name: "Continue earlier steps" });
    expect(area).toHaveTextContent("0 of 3");
    expect(area).toHaveTextContent("Ask your teacher for a new problem with a negative radius.");
    expect(area).not.toHaveTextContent("The next question checks this step.");
  });

  it("does not promise a multiplicity check on the other conjugate form", async () => {
    await show({
      transferSteps: [
        {
          row: 776,
          topic: "1.5",
          title: "Check the coefficient condition for conjugate zeros",
          steps: [
            {
              title: "Count copies of the conjugate zero",
              earlierLesson: "Integrated Math 3, Lesson 3.5",
              correct: 1,
              onNextQuestion: false,
            },
          ],
        },
      ],
    });
    const area = screen.getByRole("region", { name: "Continue earlier steps" });
    expect(area).toHaveTextContent("1 of 3");
    expect(area).toHaveTextContent("The next question does not check this step.");
    expect(area).not.toHaveTextContent("negative radius");
  });

  it("links a missed skill check from the dashboard without changing the next lesson", async () => {
    const primary = await show({
      transferMisses: [
        { row: 912, topic: "3.3", title: "Convert coordinates", score: 3, maxScore: 4, attempt: 2 },
      ],
    });
    expect(query).toHaveBeenCalledWith("dashboard", { userId: "me", includeSkillChecks: true });
    expect(primary).toHaveAttribute("href", "/student/lessons/1.2");
    const area = screen.getByRole("region", { name: "Skill checks to review" });
    expect(area).toHaveTextContent("last 100 activity submissions");
    expect(area).toHaveTextContent("Attempt 2 · 3 of 4");
    expect(area).toHaveTextContent("no mastery credit");
    expect(screen.getByRole("link", { name: /Topic 3.3.*Convert coordinates/ })).toHaveAttribute(
      "href",
      "/student/lessons/3.3/checks/912",
    );
  });

  it("keeps a practice-only review available without displacing an assignment", async () => {
    const link = await show({ assignments: [assignment], dueReviews: [review] });
    expect(link).toHaveAttribute("href", "/student/lessons/2.1");
    const optional = screen.getByRole("link", { name: /End behavior/ });
    expect(optional).toHaveAttribute(
      "href",
      `/student/lessons/1.6#${endBehavior}-independent_practice`,
    );
    expect(optional.closest("li")).toHaveTextContent("Practice only");
    expect(query.mock.calls.map(([key]) => key).sort()).toEqual(["dashboard", "saved"]);
  });

  it("continues the first unfinished topic when the only review cannot update", async () => {
    const link = await show({ dueReviews: [{ ...review, mode: "guided_practice" }] });
    expect(link).toHaveAttribute("href", "/student/lessons/1.2");
    expect(screen.getByRole("link", { name: /End behavior/ })).toHaveAttribute(
      "href",
      `/student/lessons/1.6#${endBehavior}-guided_practice`,
    );
  });

  it("explains teacher enrollment without blocking a lesson or assuming membership", async () => {
    expect(await show({})).toHaveAttribute("href", "/student/lessons/1.2");
    expect(screen.queryByRole("region", { name: "Skill checks to review" })).toBeNull();
    expect(screen.queryByRole("region", { name: "Continue earlier steps" })).toBeNull();
    expect(screen.getByText(/Ask your teacher to add you to a class/)).toHaveTextContent(
      /username/,
    );
  });
  it("continues an assigned lesson before an unassigned one", async () => {
    const link = await show({ assignments: [assignment] });
    expect(link).toHaveAttribute("href", "/student/lessons/2.1");
    expect(screen.queryByText(/Ask your teacher to add you to a class/)).toBeNull();
  });

  it("distinguishes earlier work from a submission for the selected class", async () => {
    const link = await show({
      assignments: [
        { ...assignment, hasReflection: true },
        {
          ...assignment,
          id: "b",
          className: "Period B",
          hasReflection: false,
          earlierReflection: true,
        },
      ],
    });
    expect(link).toHaveAttribute("href", "/student/lessons/2.1");
    expect(screen.getByText(/Assigned by Period B/)).toHaveTextContent(
      /ask your teacher.*new reflection/i,
    );
    expect(screen.getByRole("link", { name: /Period A/ }).closest("li")).toHaveTextContent(
      "Reflection submitted",
    );
    expect(screen.getByRole("link", { name: /Period B/ }).closest("li")).toHaveTextContent(
      "Earlier reflection",
    );
    expect(screen.queryByText(/not saved a reflection/i)).toBeNull();
  });

  it("uses a reflection only to choose a destination", async () => {
    const link = await show({ assignments: [{ ...assignment, hasReflection: true }] });
    expect(link).toHaveAttribute("href", "/student/lessons/1.2");
    expect(screen.getByRole("link", { name: /Period A/ })).toHaveAttribute(
      "href",
      "/student/lessons/2.1",
    );
    expect(document.body).not.toHaveTextContent(/mastered|completed/i);
  });

  it("opens the lesson list if there is no next topic", async () => {
    expect(await show({ firstUnfinished: null })).toHaveAttribute("href", "/student/lessons");
  });

  it.each([
    ["needs_acknowledgement", ["independent_practice"]],
    ["ready_for_practice", ["guided_practice"]],
  ] as const)("avoids unavailable practice in %s", async (status, modes) => {
    const link = await show({ dueReviews: [selected], assignments: [assignment] }, status, [
      ...modes,
    ]);
    expect(link).toHaveAttribute("href", "/student/lessons/2.1");
    expect(screen.queryByText(/Ask your teacher to add you to a class/)).toBeNull();
    expect(document.querySelector(`a[href*="${intervals}"]`)).toBeNull();
    expect(screen.getByRole("link", { name: /Topic 1.1 status/i })).toHaveAttribute(
      "href",
      "/student/lessons/1.1",
    );
  });

  it("prioritizes the first available review that can update before an assignment", async () => {
    const link = await show(
      { assignments: [assignment], dueReviews: [review, selected] },
      "ready_for_practice",
      ["independent_practice"],
    );
    expect(link).toHaveAttribute("href", `/student/lessons/1.1#${intervals}-independent_practice`);
  });

  it("keeps earlier practice separate from the target of a retry", async () => {
    await show({
      independentMisses: [
        { nodeId: endBehavior, attempt: 2, score: 0, maxScore: 1, feedback: "Review the sign." },
      ],
    });
    expect(screen.getByRole("link", { name: /Optional practice/ })).toHaveAttribute(
      "href",
      `/student/lessons/1.4?exercise=${endBehavior}-independent_practice#optional-practice-2`,
    );
    expect(screen.getByRole("link", { name: "Return to independent practice" })).toHaveAttribute(
      "href",
      `/student/lessons/1.6#${endBehavior}-independent_practice`,
    );
  });
});
