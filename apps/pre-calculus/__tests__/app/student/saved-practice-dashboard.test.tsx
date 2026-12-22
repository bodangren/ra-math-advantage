import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({
  auth: vi.fn(async () => ({ sub: "learner", role: "student" })),
  query: vi.fn(async (ref: string) =>
    ref === "dashboard"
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
              alternate: true,
            },
          ],
        }
      : ref === "pilot"
        ? []
        : ref === "lessons"
          ? [{ id: "l1", topic: "1.1", title: "Change in Tandem" }]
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
    learningEvidence: {},
    course: { getLessons: "lessons" },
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
    expect(history.getByText("Saved score: 2/3")).toBeInTheDocument();
    expect(history.getByRole("heading", { name: "Guided practice" })).toBeInTheDocument();
    expect(history.getByText("Attempt 4")).toBeInTheDocument();
    expect(history.getByText("Stored feedback.")).toBeInTheDocument();
    expect(history.getByText(/retry evidence delivery/i)).toBeInTheDocument();
    expect(history.getByText("Saved score: 1/3")).toBeInTheDocument();
    expect(
      history.getByText("Evidence delivery is unavailable for this saved attempt."),
    ).toBeInTheDocument();
    expect(document.body).not.toHaveTextContent(/mastered|completed/i);
  });
  it("restores the earlier check and returns to independent practice without granting credit", async () => {
    const Page = (await import("@/app/student/dashboard/page")).default;
    render(await Page());
    const review = within(screen.getByRole("region", { name: "Independent practice to review" }));
    expect(review.getByText("Saved table result.")).toBeInTheDocument();
    expect(review.getByText(/Attempt 2.*0\/1/)).toBeInTheDocument();
    expect(review.getByText(/Form B/i)).toBeInTheDocument();
    expect(review.getByRole("link", { name: /Optional practice/ })).toHaveAttribute(
      "href",
      "/student/lessons/1.2#optional-practice-1",
    );
    expect(review.getByRole("link", { name: /Return to independent practice/i })).toHaveAttribute(
      "href",
      "#math.precalc.skill.1.2.compare-rates-of-change-across-intervals-independent_practice",
    );
  });
  it("does not query dashboard data when authentication fails", async () => {
    mocks.query.mockClear();
    mocks.auth.mockRejectedValueOnce(new Error("redirect:/auth/login"));
    const Page = (await import("@/app/student/dashboard/page")).default;
    await expect(Page()).rejects.toThrow("redirect:/auth/login");
    expect(mocks.query).not.toHaveBeenCalled();
  });
});
