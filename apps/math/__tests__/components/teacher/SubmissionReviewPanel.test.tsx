import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { practiceSubmissionEnvelopeSchema } from "@math-platform/practice-core";
import { SubmissionReviewPanel } from "@/components/teacher/SubmissionReviewPanel";
import { reviewChecks } from "@/lib/activities/lesson-review";
import { gradeCheckpoint, type Stage } from "@/lib/courses/checkpoints";
import type {
  SubmissionEvidence,
  DeterministicErrorSummary,
} from "@math-platform/practice-core/error-analysis";

vi.mock("@/components/lesson/ActivityRenderer", () => ({
  ActivityRenderer: ({ componentKey, mode }: { componentKey: string; mode: string }) => (
    <div data-testid="activity-renderer" data-component={componentKey} data-mode={mode}>
      Mock Activity: {componentKey} (mode: {mode})
    </div>
  ),
}));

const mockSubmissionData = {
  contractVersion: "practice.v1",
  activityId: "activity-1",
  mode: "independent_practice",
  status: "submitted",
  attemptNumber: 1,
  submittedAt: "2026-04-14T10:00:00Z",
  answers: { q1: "2x + 1", q2: "5" },
  parts: [
    {
      partId: "part-1",
      rawAnswer: "2x + 1",
      isCorrect: false,
      score: 0,
      maxScore: 1,
      misconceptionTags: ["sign-error"],
      hintsUsed: 1,
    },
    {
      partId: "part-2",
      rawAnswer: "5",
      isCorrect: true,
      score: 1,
      maxScore: 1,
      misconceptionTags: [],
      hintsUsed: 0,
    },
  ],
};

const mockPracticeEvidence: SubmissionEvidence = {
  kind: "practice",
  activityId: "activity-1",
  activityTitle: "Quadratic Practice",
  componentKey: "step-by-step-solver",
  submittedAt: "2026-04-14T10:00:00Z",
  attemptNumber: 1,
  score: 1,
  maxScore: 2,
  feedback: null,
  submissionData: mockSubmissionData,
};

const mockErrorSummary: DeterministicErrorSummary = {
  type: "deterministic",
  lessonId: "lesson-1",
  generatedAt: Date.now(),
  partSummaries: [
    {
      partId: "part-1",
      totalAttempts: 3,
      correctCount: 1,
      incorrectCount: 2,
      accuracyRate: 0.33,
      commonMisconceptions: [
        { tag: "sign-error", count: 2, affectedParts: ["part-1"], affectedStudents: ["student-1"] },
      ],
    },
    {
      partId: "part-2",
      totalAttempts: 3,
      correctCount: 3,
      incorrectCount: 0,
      accuracyRate: 1.0,
      commonMisconceptions: [],
    },
  ],
  topMisconceptions: [
    {
      tag: "sign-error",
      count: 5,
      affectedParts: ["part-1"],
      affectedStudents: ["student-1", "student-2"],
    },
  ],
  studentCount: 2,
  averageAccuracy: 0.67,
};

describe("SubmissionReviewPanel", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows shared answers from earlier attempts separately from the latest grade", () => {
    const step = {
      step: "balance",
      source: "IM2 Lesson 12.5",
      prompt: reviewChecks.balance.prompt,
      labels: ["Value of a", "Value of b"],
      first: ["8", "-21"],
      firstCorrect: false,
      retry: ["4", "-5"],
      retryCorrect: true,
    };
    render(
      <SubmissionReviewPanel
        evidence={{
          ...mockPracticeEvidence,
          attemptNumber: 8,
          score: 2,
          sharedChecks: {
            hasOlder: true,
            attempts: [
              { attempt: 7, steps: [step] },
              { attempt: 6, steps: [{ ...step, retry: ["4", "-21"], retryCorrect: false }] },
              {
                attempt: 5,
                steps: [
                  {
                    ...step,
                    first: ["4", "-5"],
                    firstCorrect: true,
                    retry: undefined,
                    retryCorrect: undefined,
                  },
                ],
              },
              { attempt: 4, steps: [step] },
              { attempt: 3, steps: [step] },
            ],
          },
        }}
        errorSummary={null}
        isOpen
      />,
    );
    expect(screen.getByText("Result · Correct")).toBeVisible();
    expect(screen.getByText(/Only the five most recent shared attempts/)).toBeVisible();
    const latest = screen.getByText("Shared checks · Attempt 7").closest("details")!;
    expect(latest).toHaveTextContent("IM2 Lesson 12.5");
    expect(latest).toHaveTextContent(step.prompt);
    expect(latest).toHaveTextContent("First answer · Incorrect");
    expect(latest).toHaveTextContent("Value of a · 8");
    expect(latest).toHaveTextContent("Value of b · -21");
    expect(latest).toHaveTextContent("Retry after help · Correct");
    expect(latest).toHaveTextContent("Value of b · -5");
    expect(screen.getByText("Shared checks · Attempt 6").closest("details")).toHaveTextContent(
      "Check this step with the student.",
    );
    expect(screen.getByText("Shared checks · Attempt 5").closest("details")).not.toHaveTextContent(
      "Retry",
    );
    expect(screen.getByText(/independent work on a different problem/i)).toBeVisible();
    expect(screen.queryByText(/Suggested prerequisite check/)).toBeNull();
  });

  it("shows why the table and graph have no credit when a required input is wrong", () => {
    const evidence = {
      ...mockPracticeEvidence,
      componentKey: "lesson-1-1-practice",
      score: 5,
      maxScore: 8,
      submissionData: {
        ...mockSubmissionData,
        parts: ["axis", "vertex", "domain", "range", "inputs", "offsets", "table", "plot"].map(
          (partId) => {
            const isCorrect = !["inputs", "table", "plot"].includes(partId);
            return { partId, isCorrect, rawAnswer: "1", score: Number(isCorrect), maxScore: 1 };
          },
        ),
      },
    };
    const { rerender } = render(
      <SubmissionReviewPanel evidence={evidence} errorSummary={null} isOpen />,
    );
    expect(screen.getByText("Result · Partly correct")).toBeVisible();
    expect(screen.getAllByText("No credit. Check the table inputs first.")).toHaveLength(2);
    expect(screen.getAllByText("Incorrect")).toHaveLength(1);
    rerender(
      <SubmissionReviewPanel
        evidence={{ ...evidence, componentKey: "other" }}
        errorSummary={null}
        isOpen
      />,
    );
    expect(screen.getAllByText("Incorrect")).toHaveLength(3);
  });

  it("shows the saved ladder, ramp and cable questions with their own results", () => {
    const initial = "20";
    function panel(stage: Stage, attemptNumber: number) {
      const response = stage === "checkpoint" ? initial : "12";
      const { prompt, correct } = gradeCheckpoint(
        "im2",
        "module-4-lesson-6",
        stage,
        response,
        initial,
      );
      const score = Number(correct);
      const submissionData = practiceSubmissionEnvelopeSchema.parse({
        ...mockSubmissionData,
        status: "graded",
        mode: stage === "checkpoint" ? "assessment" : "guided_practice",
        attemptNumber,
        answers: { response },
        parts: [
          {
            partId: "response",
            rawAnswer: response,
            isCorrect: correct,
            score,
            maxScore: 1,
            hintsUsed: 0,
          },
        ],
        artifact: {
          stage,
          prompt,
          initial,
          next: stage === "checkpoint" ? "step" : "retry",
          hint: stage === "retry",
        },
      });
      const evidence = {
        ...mockPracticeEvidence,
        componentKey: "course-checkpoint",
        activityTitle: "Trigonometry checkpoint",
        attemptNumber,
        score,
        maxScore: 1,
        submissionData,
      };
      return <SubmissionReviewPanel evidence={evidence} errorSummary={null} isOpen />;
    }
    const view = render(panel("checkpoint", 1));
    expect(screen.getByText("Checkpoint question")).toBeVisible();
    expect(screen.getByText(/A 10 m ladder/)).toBeVisible();
    expect(screen.getByText("Result · Not correct yet")).toBeVisible();

    view.rerender(panel("step", 2));
    expect(screen.getByText("Guided step")).toBeVisible();
    expect(screen.getByText(/A ramp has length 28 m/)).toBeVisible();
    expect(screen.queryByText(/A 10 m ladder/)).toBeNull();
    expect(screen.getByText("12")).toBeVisible();
    expect(screen.getByText("Correct")).toBeVisible();
    expect(screen.queryByText(/^Result ·/)).toBeNull();

    view.rerender(panel("retry", 3));
    expect(screen.getByText("Guided retry")).toBeVisible();
    expect(screen.getByText(/A straight cable runs/)).toBeVisible();
    expect(screen.queryByText(/A ramp has length 28 m/)).toBeNull();
    expect(screen.getByText("12")).toBeVisible();
    expect(screen.getByText("Incorrect")).toBeVisible();
    expect(screen.getByText(/does not change the checkpoint result/)).toBeVisible();
    expect(screen.queryByText(/^Result ·/)).toBeNull();
  });

  it.each([
    undefined,
    { stage: "step" },
    { prompt: "Unverified question" },
    { stage: "checkpoint", prompt: "Unverified question" },
    { stage: "retry", prompt: { value: "Unverified question" } },
  ])("keeps older guided answers visible without guessing a question for %j", (artifact) => {
    const evidence = {
      ...mockPracticeEvidence,
      componentKey: "course-checkpoint",
      submissionData: { ...mockSubmissionData, mode: "guided_practice", artifact },
    };
    render(<SubmissionReviewPanel evidence={evidence} errorSummary={null} isOpen />);
    expect(screen.getByText("2x + 1")).toBeVisible();
    expect(screen.getByText(/does not change the checkpoint result/)).toBeVisible();
    expect(
      screen.queryByText(
        /Unverified question|Guided step|Guided retry|Checkpoint question|Result ·/,
      ),
    ).toBeNull();
  });

  it.each([
    { stage: "step", mode: "guided_practice", score: 1 },
    { stage: "retry", mode: "guided_practice", score: 0 },
    { stage: "checkpoint", mode: "assessment", score: 0 },
    { stage: "checkpoint", mode: "assessment", score: 1 },
  ])(
    "keeps the $stage response separate from checkpoint credit for $score of 1",
    ({ stage, mode, score }) => {
      const evidence = {
        ...mockPracticeEvidence,
        componentKey: "course-checkpoint",
        activityTitle: "Equations checkpoint",
        score,
        maxScore: 1,
        submissionData: {
          ...mockSubmissionData,
          status: "graded",
          mode,
          artifact: { stage },
          answers: { response: "12" },
          parts: [
            { partId: "response", rawAnswer: "12", isCorrect: score === 1, score, maxScore: 1 },
          ],
        },
      };
      render(<SubmissionReviewPanel evidence={evidence} errorSummary={null} isOpen />);
      expect(screen.getByText("Equations checkpoint")).toBeVisible();
      expect(screen.getByText("12")).toBeVisible();
      expect(screen.getByText(score ? "Correct" : "Incorrect")).toBeVisible();
      const note = screen.queryByText(/Guided practice.*does not change the checkpoint result/);
      if (stage === "checkpoint") {
        expect(note).toBeNull();
        expect(
          screen.getByText(score ? "Result · Correct" : "Result · Not correct yet"),
        ).toBeVisible();
      } else {
        expect(screen.queryByText(/^Result ·/)).toBeNull();
        expect(note).toBeVisible();
      }
    },
  );

  it.each(["guided_practice", "independent_practice"])(
    "identifies guided evidence separately from independent work for %s",
    (mode) => {
      render(
        <SubmissionReviewPanel
          evidence={{
            ...mockPracticeEvidence,
            componentKey: "lesson-1-1-practice",
            submissionData: { ...mockSubmissionData, mode },
          }}
          errorSummary={null}
          isOpen
        />,
      );
      const note = screen.queryByText(/Guided practice. Check independent work/);
      if (mode === "guided_practice") expect(note).toBeVisible();
      else expect(note).toBeNull();
    },
  );

  it("compares the recorded answers even when the same score hides a new error", () => {
    render(
      <SubmissionReviewPanel
        evidence={{
          ...mockPracticeEvidence,
          attemptNumber: 2,
          comparison: {
            firstScore: 1,
            currentScore: 1,
            maxScore: 2,
            attempt: 2,
            parts: [
              {
                partId: "part-1",
                label: "Rule",
                firstAnswer: "2x - 1",
                currentAnswer: "2x + 1",
                firstCorrect: true,
                currentCorrect: false,
              },
              {
                partId: "part-2",
                label: "Output",
                firstAnswer: "6",
                currentAnswer: "5",
                firstCorrect: false,
                currentCorrect: true,
              },
            ],
          },
        }}
        errorSummary={null}
        isOpen
      />,
    );
    const table = within(screen.getByRole("table", { name: "Compare attempts" }));
    expect(
      table.getByRole("row", { name: "Rule Correct 2x - 1 Not correct 2x + 1" }),
    ).toBeVisible();
    expect(table.getByRole("row", { name: "Output Not correct 6 Correct 5" })).toBeVisible();
    expect(screen.queryByText("Practice with a different problem")).toBeNull();
    expect(screen.queryByText(/Suggested prerequisite check/)).toBeNull();
  });

  it("suggests the matching prerequisite without marking an ungraded part wrong", () => {
    render(
      <SubmissionReviewPanel
        evidence={{
          ...mockPracticeEvidence,
          review: "constant",
          submissionData: { parts: [{ partId: "note", rawAnswer: "Explain this step" }] },
        }}
        errorSummary={null}
        isOpen
      />,
    );
    expect(screen.getByText(/IM2 Lesson 12.5/)).toHaveTextContent(/square half/i);
    expect(screen.getByText("Not checked")).toBeInTheDocument();
    expect(screen.queryByText("Incorrect")).not.toBeInTheDocument();
  });

  it("keeps progress with each exercise and separate from its score", () => {
    const step = {
      title: "Check the constant",
      lesson: "1.5",
      example: 4,
      correct: 1,
      nextExample: 8,
    };
    render(
      <>
        <SubmissionReviewPanel
          evidence={{ ...mockPracticeEvidence, stepProgress: [step] }}
          errorSummary={null}
        />
        <SubmissionReviewPanel
          evidence={{
            ...mockPracticeEvidence,
            activityId: "activity-2",
            stepProgress: [
              { title: "Check the discriminant", lesson: "1.6", example: 2, correct: 3 },
            ],
          }}
          errorSummary={null}
          isOpen
        />
      </>,
    );
    const [first, second] = screen
      .getAllByTestId("teacher-submission-review")
      .map((panel) => within(panel));
    const progress = { name: "Progress on earlier steps" };
    expect(first.queryByRole("region", progress)).toBeNull();
    expect(second.getByRole("region", progress)).toHaveTextContent("Practice goal met");
    fireEvent.click(first.getByRole("button", { name: "Review" }));
    const current = first.getByRole("region", progress);
    expect(current).toHaveTextContent("Lesson 1.5 · Example 4");
    expect(current).toHaveTextContent("needs 2 more correct answers");
    expect(current).toHaveTextContent("Try Example 8");
    expect(current).not.toHaveTextContent("Practice goal met");
    expect(first.getByText("Result · Partly correct")).toBeVisible();
    expect(second.getByRole("region", progress)).toHaveTextContent("Lesson 1.6 · Example 2");
  });

  it("keeps the earlier question and exact fraction apart from the scored response", () => {
    render(
      <SubmissionReviewPanel
        evidence={{
          ...mockPracticeEvidence,
          review: "graphCosineFromLengths",
          submissionData: { parts: [{ partId: "cosine", rawAnswer: "8/11", isCorrect: false }] },
        }}
        errorSummary={null}
        isOpen
      />,
    );
    const guidance = screen.getByText(/IM2 Lesson 4\.5/);
    expect(guidance).toHaveTextContent(reviewChecks.graphCosineFromLengths.prompt);
    expect(guidance).toHaveTextContent("Adjacent leg → PR");
    expect(guidance).toHaveTextContent("Cosine → 12/13");
    expect(guidance).not.toHaveTextContent("0.923");
    expect(screen.getByText("8/11")).toBeVisible();
  });

  it("does not select a check from the title or part name of a quiz", () => {
    render(
      <SubmissionReviewPanel
        evidence={{
          ...mockPracticeEvidence,
          activityTitle: "Lesson 9.2 quiz",
          submissionData: { parts: [{ partId: "cosine", rawAnswer: "8/11", isCorrect: false }] },
        }}
        errorSummary={null}
        isOpen
      />,
    );
    expect(screen.queryByText(/Suggested prerequisite check|IM2 Lesson/)).toBeNull();
  });

  it("asks the teacher to check i² before assigning review for a missed radicand", () => {
    render(
      <SubmissionReviewPanel
        evidence={{
          ...mockPracticeEvidence,
          review: "imaginary",
          otherReviews: ["branches"],
          submissionData: { parts: [{ partId: "radicand", rawAnswer: "-10", isCorrect: false }] },
        }}
        errorSummary={null}
        isOpen
      />,
    );
    const advice = screen.getByText(/IM3 Lesson 1\.3.*If i² is correct/i);
    expect(screen.getByText(reviewChecks.branches.teacher, { exact: false })).not.toBeVisible();
    expect(screen.getByText("Other steps to check")).toBeVisible();
    expect(advice).toHaveTextContent(/If i² is correct/i);
    expect(advice).toHaveTextContent(/square factor of 12/);
    expect(screen.queryByText(/IM2 Lesson 12\.5/)).toBeNull();
  });

  it("shows a written task for teacher inspection without inferring mastery", () => {
    const writtenReview = {
      partId: "plot",
      step: "Plotted points",
      question: "Find the midpoint of 2 and 8.",
      explanation: "The mean of the inputs is 5.",
      problem: "Find the axis of y = (x − 7)².",
      solution: "The square is zero at x = 7.",
    };
    render(
      <SubmissionReviewPanel
        evidence={{
          ...mockPracticeEvidence,
          writtenReview,
          submissionData: {
            parts: [
              {
                partId: "plot",
                rawAnswer: [
                  { x: -0.47, y: 0 },
                  { x: 0.54, y: 0 },
                ],
                isCorrect: false,
              },
            ],
          },
        }}
        errorSummary={null}
        isOpen
      />,
    );
    expect(screen.getByText(writtenReview.step)).toBeVisible();
    expect(screen.getByText(writtenReview.problem)).toBeVisible();
    expect(screen.getByText("Part 1 · Plotted points")).toBeVisible();
    expect(screen.getByText("(-0.47, 0), (0.54, 0)")).toBeVisible();
    expect(screen.getByText(writtenReview.solution)).not.toBeVisible();
    expect(screen.queryByText("Suggested prerequisite check")).toBeNull();
  });

  it("keeps a domain check on the inverse task", () => {
    render(
      <SubmissionReviewPanel
        evidence={{
          ...mockPracticeEvidence,
          activityTitle: "Check inverses",
          review: "fnLinearDomain",
        }}
        errorSummary={null}
        isOpen
      />,
    );
    expect(screen.getByText(/domain/i)).toBeVisible();
    expect(screen.queryByText(/quadratic/i)).toBeNull();
  });

  it("shows saved survey drafts separately from scored answers", () => {
    const question = "Would you attend prom?";
    render(
      <SubmissionReviewPanel
        evidence={{
          ...mockPracticeEvidence,
          componentKey: "lesson-1-1-practice",
          submissionData: {
            answers: { "part-2": "5", "guided-15-item1-question": question },
            parts: [mockSubmissionData.parts[1]],
          },
        }}
        errorSummary={null}
        isOpen
      />,
    );

    const writing = screen.getByRole("region", { name: "Written responses" });
    expect(writing).toHaveTextContent(question);
    expect(writing).not.toHaveTextContent(/correct|incorrect/i);
    expect(screen.getByText("5")).toBeInTheDocument();
  });

  it("labels the survey responses without turning a worksheet field into an example number", () => {
    render(
      <SubmissionReviewPanel
        evidence={{
          ...mockPracticeEvidence,
          activityTitle: "Independent Example 11",
          componentKey: "lesson-1-1-practice",
          score: 2,
          maxScore: 2,
          submissionData: {
            answers: {
              "independent-10-bias": "Leading",
              "independent-10-reason": "The word wasteful encourages a vote against paper maps.",
              "independent-10-rewrite": "Should the exhibition print paper maps?",
              "independent-10-options": "Yes, no or unsure",
            },
            parts: [
              { partId: "independent-10-bias", rawAnswer: "Leading", isCorrect: true },
              {
                partId: "independent-10-reason",
                rawAnswer: "The word wasteful encourages a vote against paper maps.",
                isCorrect: true,
              },
            ],
          },
        }}
        errorSummary={null}
        isOpen
      />,
    );
    const writing = screen.getByRole("region", { name: "Written responses" });
    expect(writing).toHaveTextContent("Neutral question");
    expect(writing).toHaveTextContent("Should the exhibition print paper maps?");
    expect(writing).toHaveTextContent("Response choices");
    expect(writing).toHaveTextContent("Yes, no or unsure");
    expect(writing).not.toHaveTextContent(/Exercise 10|Leading|Correct/i);
    expect(screen.getByText("Result · Correct")).toBeVisible();
  });

  describe("Review button", () => {
    it("appears for completed activity phases", () => {
      const onOpenReview = vi.fn();
      render(
        <SubmissionReviewPanel
          evidence={mockPracticeEvidence}
          errorSummary={null}
          onOpenReview={onOpenReview}
        />,
      );

      const review = screen.getByRole("button", { name: "Review" });
      expect(screen.queryByText("2x + 1")).toBeNull();
      fireEvent.click(review);
      expect(onOpenReview).toHaveBeenCalledWith(mockPracticeEvidence);
      expect(screen.getByText("2x + 1")).toBeVisible();
      expect(screen.queryByRole("button", { name: "Review" })).toBeNull();
    });

    it("is not rendered when no evidence is available", () => {
      const onOpenReview = vi.fn();
      render(
        <SubmissionReviewPanel evidence={null} errorSummary={null} onOpenReview={onOpenReview} />,
      );

      expect(screen.queryByRole("button", { name: /review/i })).not.toBeInTheDocument();
    });
  });

  describe("Panel rendering when open", () => {
    it("shows the student answers first without a redundant button or a substitute solution", () => {
      const onOpenReview = vi.fn();
      render(
        <SubmissionReviewPanel
          evidence={mockPracticeEvidence}
          errorSummary={null}
          onOpenReview={onOpenReview}
          isOpen={true}
        />,
      );

      expect(screen.queryByRole("button", { name: "Review" })).toBeNull();
      expect(screen.queryByTestId("activity-renderer")).toBeNull();
      expect(screen.queryByText(/solution/i)).toBeNull();
      const title = screen.getByRole("heading", { name: mockPracticeEvidence.activityTitle });
      expect(title.nextElementSibling).toHaveTextContent("2x + 1");
      expect(title.nextElementSibling).not.toHaveTextContent("Attempt 1");
      expect(onOpenReview).not.toHaveBeenCalled();
    });

    it("shows student submission answers", () => {
      const onOpenReview = vi.fn();
      render(
        <SubmissionReviewPanel
          evidence={mockPracticeEvidence}
          errorSummary={null}
          onOpenReview={onOpenReview}
          isOpen={true}
        />,
      );

      expect(screen.getByText(/Student Answer/i)).toBeInTheDocument();
    });

    it("shows score and attempt info", () => {
      const onOpenReview = vi.fn();
      render(
        <SubmissionReviewPanel
          evidence={mockPracticeEvidence}
          errorSummary={null}
          onOpenReview={onOpenReview}
          isOpen={true}
        />,
      );

      expect(screen.getByText("Result · Partly correct")).toBeInTheDocument();
      expect(screen.getByText(/Attempt 1/i)).toBeInTheDocument();
    });

    it("uses the school date across midnight and preserves the exact submission timestamp", () => {
      render(
        <SubmissionReviewPanel
          evidence={{ ...mockPracticeEvidence, submittedAt: "2026-04-15T01:30:00+08:00" }}
          errorSummary={null}
          isOpen
        />,
      );
      expect(screen.getByText("15 Apr 2026, 01:30:00 Beijing time")).toHaveAttribute(
        "datetime",
        "2026-04-14T17:30:00.000Z",
      );
    });
  });

  describe("Error analysis display", () => {
    it("shows buildDeterministicSummary output as readable summary", () => {
      const onOpenReview = vi.fn();
      render(
        <SubmissionReviewPanel
          evidence={mockPracticeEvidence}
          errorSummary={mockErrorSummary}
          onOpenReview={onOpenReview}
          isOpen={true}
        />,
      );

      expect(screen.getByText("Error Analysis")).toBeInTheDocument();
      expect(screen.queryByText(/%|average/i)).toBeNull();
    });

    it("shows misconception tags per part", () => {
      const onOpenReview = vi.fn();
      render(
        <SubmissionReviewPanel
          evidence={mockPracticeEvidence}
          errorSummary={mockErrorSummary}
          onOpenReview={onOpenReview}
          isOpen={true}
        />,
      );

      expect(screen.getAllByText(/Sign error/i)).toHaveLength(2);
      expect(screen.queryByText(/sign-error/i)).toBeNull();
    });

    it("shows hints used count", () => {
      const onOpenReview = vi.fn();
      render(
        <SubmissionReviewPanel
          evidence={mockPracticeEvidence}
          errorSummary={mockErrorSummary}
          onOpenReview={onOpenReview}
          isOpen={true}
        />,
      );

      expect(screen.getByText(/Hints used: 1/i)).toBeInTheDocument();
    });
  });

  it("uses the IM3 misconception label and separates the answer from prerequisite advice", () => {
    const evidence = {
      ...mockPracticeEvidence,
      review: "balance" as const,
      submissionData: {
        parts: [
          {
            partId: "factors",
            rawAnswer: "(x+4)(x-3)",
            misconceptionTags: ["sign-error-in-factored-form", "missing_negative"],
          },
        ],
      },
    };
    render(<SubmissionReviewPanel evidence={evidence} errorSummary={null} isOpen />);
    expect(screen.getByText("Sign Error in Factored Form")).toBeVisible();
    expect(screen.getByText("Missing negative")).toBeVisible();
    const answer = screen.getByText("(x+4)(x-3)");
    const advice = screen.getByText("Suggested prerequisite check");
    expect(answer.compareDocumentPosition(advice) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  it("shows graph answers as submitted coordinates, intervals and inequalities", () => {
    render(
      <SubmissionReviewPanel
        evidence={{
          ...mockPracticeEvidence,
          componentKey: "graphing-explorer",
          submissionData: {
            parts: [
              {
                partId: "table_values",
                rawAnswer: [
                  { x: 0, y: -2.25 },
                  { x: 1, y: -1.25 },
                ],
              },
              { partId: "placed_points", rawAnswer: [{ x: 1.2, y: 0 }] },
              {
                partId: "root_intervals",
                rawAnswer: [
                  [-2, -1],
                  [1, 2],
                ],
              },
              { partId: "intercepts", rawAnswer: [{ type: "intercept", data: { x: -1.5, y: 0 } }] },
              { partId: "range", rawAnswer: { relation: "lte", boundary: 0 } },
              { partId: "domain", rawAnswer: "all_real_numbers" },
              { partId: "greater_maximum", rawAnswer: "second" },
            ],
          },
        }}
        errorSummary={null}
        isOpen
      />,
    );
    for (const answer of [
      "(0, -2.25), (1, -1.25)",
      "(1.2, 0)",
      "[-2, -1], [1, 2]",
      "(-1.5, 0)",
      "y ≤ 0",
      "All real numbers",
      "g(x)",
    ])
      expect(screen.getByText(answer)).toBeVisible();
    expect(screen.queryByText(/object Object|all_real_numbers/)).toBeNull();
  });

  it("preserves exact free responses and unchecked values without fabricating a score", () => {
    render(
      <SubmissionReviewPanel
        evidence={{
          ...mockPracticeEvidence,
          componentKey: "comprehension-quiz",
          submittedAt: "invalid",
          score: undefined,
          maxScore: undefined,
          attemptNumber: undefined,
          submissionData: {
            parts: [
              { partId: "domain", rawAnswer: "all_real_numbers" },
              { partId: "selected", rawAnswer: ["0", "-1"] },
              { partId: "blank", rawAnswer: null },
              { partId: "unknown", rawAnswer: { answerKey: "hidden" } },
            ],
          },
        }}
        errorSummary={null}
        isOpen
      />,
    );
    expect(screen.getByText("all_real_numbers")).toBeVisible();
    expect(screen.getByText("0, -1")).toBeVisible();
    expect(screen.getByText("No answer recorded.")).toBeVisible();
    expect(
      screen.queryByText(/object Object|hidden|Score:|Invalid Date|Attempt 1|undefined/),
    ).toBeNull();
    expect(screen.getAllByText("Not checked")).toHaveLength(4);
  });

  it("shows only active time without system labels, reasons or idle time", () => {
    const timing = {
      wallClockMs: 120000,
      activeMs: 90000,
      idleMs: 30000,
      confidence: "low",
      confidenceReasons: ["long_idle", "focus_loss"],
    };
    render(
      <SubmissionReviewPanel
        evidence={{ ...mockPracticeEvidence, submissionData: { ...mockSubmissionData, timing } }}
        errorSummary={null}
        isOpen
      />,
    );
    expect(screen.getByText("Time spent: 1 min 30 s")).toBeVisible();
    expect(
      screen.queryByText(
        /Timing Evidence|Wall Clock|Active Time|Idle Time|confidence|focus.loss|long.idle/i,
      ),
    ).toBeNull();
  });
  it.each([
    undefined,
    {},
    { activeMs: -1 },
    { activeMs: NaN },
    { activeMs: 2000, wallClockMs: 1000 },
  ])("omits missing or inconsistent time %o", (timing) => {
    render(
      <SubmissionReviewPanel
        evidence={{ ...mockPracticeEvidence, submissionData: { ...mockSubmissionData, timing } }}
        errorSummary={null}
        isOpen
      />,
    );
    expect(screen.queryByText(/Time spent|NaN/)).toBeNull();
  });
  it("shows short durations without treating zero as a missing time", () => {
    render(
      <SubmissionReviewPanel
        evidence={{
          ...mockPracticeEvidence,
          submissionData: { ...mockSubmissionData, timing: { activeMs: 0, wallClockMs: 1000 } },
        }}
        errorSummary={null}
        isOpen
      />,
    );
    expect(screen.getByText("Time spent: 0 s")).toBeVisible();
  });
});

it("links to a separate exercise check only from teacher evidence, even after a full score", () => {
  const evidence = {
    ...mockPracticeEvidence,
    score: 2,
    submissionData: { ...mockSubmissionData, exerciseCheck: "1.2-4" },
  };
  const { rerender } = render(
    <SubmissionReviewPanel evidence={evidence} errorSummary={null} isOpen />,
  );
  expect(screen.queryByRole("link", { name: /exercise check/i })).toBeNull();
  rerender(
    <SubmissionReviewPanel
      evidence={{ ...evidence, exerciseCheck: "8.2-1" }}
      errorSummary={null}
      isOpen
    />,
  );
  const link = screen.getByRole("link", { name: /exercise check 8.2-1/i });
  expect(link).toHaveAttribute("href", "/teacher/assessments?standard=8.2-1");
  expect(screen.getByText("Result · Correct")).toBeVisible();
  expect(link.closest("p")).toHaveTextContent("This written check is for practice only.");
  expect(link.closest("p")).toHaveTextContent(
    "It does not change the score or mastery evidence from the original Independent submission.",
  );
  expect(screen.queryByText(/this exercise gives no/i)).toBeNull();
});

it.each([undefined, []])("shows a saved written answer without any scored parts (%o)", (parts) => {
  const evidence = {
    ...mockPracticeEvidence,
    componentKey: "lesson-1-1-practice",
    score: null,
    maxScore: null,
    submissionData: {
      answers: { "independent-10-rewrite": "What do you think about this survey?" },
      parts,
    },
  };
  render(<SubmissionReviewPanel evidence={evidence} errorSummary={null} isOpen />);
  const written = screen.getByRole("region", { name: "Written responses" });
  expect(within(written).getByText("What do you think about this survey?")).toBeVisible();
  expect(screen.queryByText(/Score:|Incorrect|Correct/)).toBeNull();
});

it("displays submitted responses without part grades and omits system fields", () => {
  const evidence = {
    ...mockPracticeEvidence,
    componentKey: "comprehension-quiz",
    score: null,
    maxScore: null,
    submissionData: {
      answers: { q1: { answer: "B", isCorrect: true }, q2: "I added the values.", q3: 0 },
      parts: [],
    },
  };
  render(<SubmissionReviewPanel evidence={evidence} errorSummary={null} isOpen />);
  for (const value of ["B", "I added the values.", "0"])
    expect(screen.getByText(value)).toBeVisible();
  expect(screen.queryByText(/Score:|Correct|q1|object Object|true/)).toBeNull();
});

it("keeps an empty response separate from a recorded no-intersections answer", () => {
  const evidence = {
    ...mockPracticeEvidence,
    componentKey: "graphing-explorer",
    submissionData: {
      parts: [
        { partId: "intercepts", rawAnswer: [{ type: "no_intercepts", data: null }] },
        { partId: "intersections", rawAnswer: "none" },
        { partId: "comparison", rawAnswer: "first" },
        { partId: "placed_points", rawAnswer: [] },
      ],
    },
  };
  const { rerender } = render(
    <SubmissionReviewPanel evidence={evidence} errorSummary={null} isOpen />,
  );
  for (const value of [
    "No x-intercepts",
    "No intersections",
    "First function",
    "No answer recorded.",
  ])
    expect(screen.getByText(value)).toBeVisible();
  rerender(
    <SubmissionReviewPanel
      evidence={{ ...mockPracticeEvidence, submissionData: undefined }}
      errorSummary={null}
      isOpen
    />,
  );
  expect(screen.getByText("No individual answers are available.")).toBeVisible();
});
