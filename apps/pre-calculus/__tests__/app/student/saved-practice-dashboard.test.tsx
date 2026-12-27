import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({
  auth: vi.fn(async () => ({ sub: "learner", role: "student" })),
  formB: true,
  practiceOnly: true,
  query: vi.fn(async (ref: string): Promise<unknown> =>
    ref === "lesson"
      ? { title: "Rates", phases: [] }
      : ref === "tableState" || ref === "graphState"
        ? {
            nodeId:
              ref === "tableState"
                ? "math.precalc.skill.1.2.compare-rates-of-change-across-intervals"
                : "graph-without-a-miss",
            status: "in_progress",
            readiness: "ready",
            practiceOnly: mocks.practiceOnly,
            title: "Rates",
          }
        : ref === "dashboard"
          ? {
              assignments: [],
              dueReviews: [],
              independentMisses: [
                {
                  nodeId: "math.precalc.skill.1.2.compare-rates-of-change-across-intervals",
                  attempt: 2,
                  score: 0,
                  maxScore: 1,
                  feedback: "Saved table result.",
                  alternate: mocks.formB,
                },
              ],
            }
          : ref === "pilot"
            ? []
            : ref === "lessons"
              ? [
                  { id: "l1", topic: "1.1", title: "Change in Tandem" },
                  ...["1.2", "1.4", "1.5"].map((topic) => ({ id: topic, topic, title: "Lesson" })),
                ]
              : ref === "saved"
                ? {
                    guidedPractice: {
                      mode: "guided_practice",
                      submissionId: "saved",
                      attemptOrdinal: 4,
                      submittedAt: 10,
                      score: 2,
                      maxScore: 3,
                      feedback: "Stored feedback.",
                      deliveryState: "needs_delivery",
                    },
                    independentPractice: {
                      mode: "independent_practice",
                      submissionId: "saved-independent",
                      attemptOrdinal: 2,
                      submittedAt: 12,
                      score: 1,
                      maxScore: 3,
                      feedback: "Independent feedback.",
                      deliveryState: "delivery_unavailable",
                    },
                  }
                : null,
  ),
}));
vi.mock("@/lib/auth/server", () => ({ requireStudentSessionClaims: mocks.auth }));
vi.mock("@/lib/convex/server", () => ({
  internal: {
    student: { getDashboardData: "dashboard" },
    learningEvidence: {
      getPrecalculusTopic12KnowledgeState: "tableState",
      getPrecalculusTopic12GraphAverageRateKnowledgeState: "graphState",
    },
    course: { getLesson: "lesson", getLessons: "lessons" },
    activities: { getApprovedPrecalculusPilot: "pilot", getSavedTopic11Practice: "saved" },
  },
  fetchInternalQuery: mocks.query,
}));
describe("student saved-practice dashboard", () => {
  it("authenticates, links lessons, and labels stored results without a completion claim", async () => {
    const Page = (await import("@/app/student/dashboard/page")).default;
    render(await Page());
    expect(mocks.auth).toHaveBeenCalledWith("/student/dashboard");
    const history = within(screen.getByRole("region", { name: "Saved Topic 1.1 practice" }));
    expect(history.getByRole("link", { name: "1.1 Change in Tandem" })).toHaveAttribute(
      "href",
      "/student/lessons/1.1",
    );
    expect(mocks.query).toHaveBeenCalledWith("saved", { learnerId: "learner" });
    expect(mocks.query).toHaveBeenCalledWith("lessons", {
      learnerId: "learner",
      asOf: expect.any(Number),
    });
    expect(history.getByText("Score: 2 of 3")).toBeInTheDocument();
    expect(history.getByRole("heading", { name: "Guided practice" })).toBeInTheDocument();
    expect(history.getByText("Attempt 4")).toBeInTheDocument();
    expect(history.getByText("Stored feedback.")).toBeInTheDocument();
    expect(
      history.getByRole("link", { name: "Open Topic 1.1 to update your progress" }),
    ).toBeInTheDocument();
    expect(history.getByText("Score: 1 of 3")).toBeInTheDocument();
    expect(
      history.getByText("Your work is saved but not counted. Tell your teacher."),
    ).toBeInTheDocument();
    expect(document.body).not.toHaveTextContent(
      /mastered|completed|evidence|receipt|readiness|last 100 submissions/i,
    );
  });
  it("restores the earlier check and returns to independent practice without granting credit", async () => {
    const Page = (await import("@/app/student/dashboard/page")).default;
    render(await Page());
    const review = within(screen.getByRole("region", { name: "Independent practice to review" }));
    expect(review.getByText("Saved table result.")).toBeInTheDocument();
    expect(review.getByText(/Attempt 2.*Score: 0 of 1/)).toBeInTheDocument();
    expect(review.getByText(/Form B/i)).toBeInTheDocument();
    expect(review.getByRole("link", { name: /Optional practice/ })).toHaveAttribute(
      "href",
      "/student/lessons/1.2?exercise=math.precalc.skill.1.2.compare-rates-of-change-across-intervals-independent_practice#optional-practice-1",
    );
    expect(review.getByRole("link", { name: /Return to independent practice/i })).toHaveAttribute(
      "href",
      "/student/lessons/1.2#math.precalc.skill.1.2.compare-rates-of-change-across-intervals-independent_practice",
    );
  });
  it("restores separate prerequisite checks for the three matching saved misses", async () => {
    const Page = (await import("@/app/student/dashboard/page")).default;
    const {
      PRECALCULUS_TOPIC_12_POINTWISE_LEAST_RATE_NODE_ID,
      PRECALCULUS_TOPIC_14_POLYNOMIAL_END_BEHAVIOR_NODE_ID,
      PRECALCULUS_TOPIC_15_LEAST_POLYNOMIAL_DEGREE_NODE_ID,
    } = await import("@/lib/learning-evidence/precalc-pilot");
    const cases = [
      [PRECALCULUS_TOPIC_12_POINTWISE_LEAST_RATE_NODE_ID, 1, "1.2/checks/859"],
      [PRECALCULUS_TOPIC_14_POLYNOMIAL_END_BEHAVIOR_NODE_ID, 2, "1.4/checks/868"],
      [PRECALCULUS_TOPIC_15_LEAST_POLYNOMIAL_DEGREE_NODE_ID, 1, "1.5/checks/776"],
    ] as const;
    const saved = {
      assignments: [],
      dueReviews: [],
      independentMisses: cases.map(([nodeId, maxScore]) => ({
        nodeId,
        score: 0,
        maxScore,
        attempt: 2,
        feedback: "Saved score.",
        alternate: true,
      })),
    };
    mocks.query.mockResolvedValueOnce({ ...saved, earlierCheckRows: [] });
    const first = render(await Page());
    const limited = within(screen.getByRole("region", { name: "Independent practice to review" }));
    expect(limited.queryByRole("link", { name: /Independent check/ })).toBeNull();
    expect(limited.getAllByRole("link", { name: /Optional practice/ })).toHaveLength(3);
    first.unmount();
    mocks.query.mockResolvedValueOnce({ ...saved, earlierCheckRows: [776, 859, 868] });
    render(await Page());
    const review = within(screen.getByRole("region", { name: "Independent practice to review" }));
    const articles = review.getAllByRole("article");
    expect(articles).toHaveLength(3);
    cases.forEach(([id, , path], i) => {
      const card = within(articles[i]);
      expect(card.getByRole("link", { name: /Independent check/ })).toHaveAttribute(
        "href",
        "/student/lessons/" + path + "?exercise=" + id + "-independent_practice",
      );
      expect(card.getByRole("link", { name: /Return to independent practice/ })).toHaveAttribute(
        "href",
        "/student/lessons/" + path.split("/")[0] + "#" + id + "-independent_practice",
      );
    });
  });
  it.each([false, true])(
    "switches only the missed independent table after Form B = %s",
    async (alternate) => {
      mocks.formB = alternate;
      const Page = (await import("@/app/student/dashboard/page")).default;
      render(await Page());
      const review = screen.getByRole("region", { name: "Independent practice to review" });
      const link = within(review).getByRole("link", { name: /Return to independent practice/ });
      const [path, hash] = link.getAttribute("href")!.split("#");
      expect(path).toBe("/student/lessons/1.2");
      const Lesson = (await import("@/app/student/lessons/[topic]/page")).default;
      const view = render(await Lesson({ params: Promise.resolve({ topic: "1.2" }) }));
      const section = document.getElementById(hash)!;
      expect(section).toBeVisible();
      expect(!!within(section).queryByText("Form B · Practice only")).toBe(!alternate);
      expect(within(view.container).queryAllByText("Form B · Practice only")).toHaveLength(
        alternate ? 0 : 1,
      );
      mocks.formB = true;
    },
  );
  it("preserves the original form for a skill that can earn credit", async () => {
    mocks.formB = false;
    mocks.practiceOnly = false;
    const Lesson = (await import("@/app/student/lessons/[topic]/page")).default;
    render(await Lesson({ params: Promise.resolve({ topic: "1.2" }) }));
    expect(screen.queryByText("Form B · Practice only")).toBeNull();
    mocks.formB = true;
    mocks.practiceOnly = true;
  });
  it("does not query dashboard data when authentication fails", async () => {
    mocks.query.mockClear();
    mocks.auth.mockRejectedValueOnce(new Error("redirect:/auth/login"));
    const Page = (await import("@/app/student/dashboard/page")).default;
    await expect(Page()).rejects.toThrow("redirect:/auth/login");
    expect(mocks.query).not.toHaveBeenCalled();
  });
});
