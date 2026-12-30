import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { ComprehensionCheck } from "@/components/activities/quiz/ComprehensionCheck";
import { FillInTheBlank } from "@/components/activities/quiz/FillInTheBlank";
import { NotebookOrganizer } from "@/components/activities/simulations/NotebookOrganizer";
import { PeerCritiqueForm } from "@/components/activities/quiz/PeerCritiqueForm";
import { PhaseCompletionError } from "@/lib/phase-completion/client";
import { ActivityRenderer } from "../../../components/lesson/ActivityRenderer";
import type { Activity } from "@/lib/schemas/validators";
import { buildPracticeSubmissionEnvelope } from "@/lib/practice/contract";
import { BM2_PILOT_SOURCE_ACTIVITY_ID } from "@/lib/learning-evidence/bm2-pilot";

const mockFetch = vi.fn();
global.fetch = mockFetch as unknown as typeof fetch;
const mockCompletePhase = vi.fn();
const mockUsePhaseCompletion = vi.fn();

const { mockGetActivityComponent } = vi.hoisted(() => ({
  mockGetActivityComponent: vi.fn(),
}));

vi.mock("@/lib/activities/registry", () => {
  return {
    getActivityComponent: mockGetActivityComponent,
  };
});

vi.mock("@/hooks/usePhaseCompletion", () => ({
  usePhaseCompletion: (options: unknown) => mockUsePhaseCompletion(options),
}));

const MockActivityComponent = ({
  activity,
  onSubmit,
  onComplete,
}: {
  activity: Activity;
  onSubmit?: (payload: Record<string, unknown>) => void;
  onComplete?: (payload?: Record<string, unknown>) => void;
}) => {
  const props = activity.props as { title?: string; description?: string };

  return (
    <div data-testid="mock-activity">
      <h2>{props.title ?? activity.displayName}</h2>
      {props.description && <p>{props.description}</p>}
      {onSubmit && (
        <button
          onClick={() =>
            onSubmit(
              buildPracticeSubmissionEnvelope({
                activityId: activity.id,
                mode: "assessment",
                status: "submitted",
                attemptNumber: 1,
                submittedAt: new Date(),
                answers: { q1: "4" },
              }),
            )
          }
        >
          Submit answers
        </button>
      )}
      {onComplete && (
        <button onClick={() => onComplete({ completed: true })}>Complete activity</button>
      )}
    </div>
  );
};

const buildActivity = (overrides?: Partial<Activity>): Activity => ({
  id: "test-activity-id",
  componentKey: "comprehension-quiz",
  displayName: "Test Quiz",
  description: "A test comprehension quiz",
  props: {
    title: "Sample Quiz",
    description: "Test your understanding",
    showExplanations: true,
    allowRetry: true,
    questions: [
      {
        id: "q1",
        text: "What is 2+2?",
        type: "multiple-choice",
        options: ["3", "4", "5"],
        correctAnswer: "4",
        explanation: "Two plus two equals four",
      },
    ],
  },
  gradingConfig: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
  standardId: overrides?.standardId ?? null,
});

describe("ActivityRenderer", () => {
  beforeEach(() => {
    mockFetch.mockReset();
    mockCompletePhase.mockReset();
    mockUsePhaseCompletion.mockReset();
    mockUsePhaseCompletion.mockImplementation(() => ({
      completePhase: mockCompletePhase,
      isCompleting: false,
      error: null,
    }));
    mockGetActivityComponent.mockReset();
    mockGetActivityComponent.mockImplementation((componentKey: string) => {
      if (componentKey === "comprehension-quiz") {
        return MockActivityComponent;
      }
      return null;
    });
  });

  it("saves redacted student work before completing and retries the same failed submission", async () => {
    mockFetch
      .mockResolvedValueOnce({ ok: true, json: async () => buildActivity() })
      .mockResolvedValueOnce({ ok: false, json: async () => ({ error: "Save failed" }) })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ score: 1, maxScore: 1, percentage: 100 }),
      });
    render(<ActivityRenderer activityId="test-activity-id" lessonId="lesson" phaseNumber={1} />);
    fireEvent.click(await screen.findByText("Submit answers"));
    await screen.findByText("Save failed");
    expect(mockCompletePhase).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText("Try again"));
    await waitFor(() => expect(mockCompletePhase).toHaveBeenCalledTimes(1));
    expect(mockFetch.mock.calls[1][0]).toBe("/api/progress/assessment");
    expect(mockFetch.mock.calls[2]).toEqual(mockFetch.mock.calls[1]);
  });

  it("restores the student's submitted notes on reload and warns on changes", async () => {
    mockGetActivityComponent.mockReturnValue(NotebookOrganizer);
    const props = {
      title: "Sort accounts",
      description: "Select Asset, Liability or Equity for each account.",
      mode: "independent_practice",
      items: [
        {
          id: "cash",
          label: "Cash on hand",
          amount: 100,
          description: "Bank balance",
          icon: "cash",
        },
      ],
    };
    mockFetch.mockResolvedValueOnce(
      Response.json({
        ...buildActivity({ componentKey: "notebook-organizer", props }),
        notebookReview: { answers: { cash: "equity" }, missedNoteIds: ["cash"] },
      }),
    );
    const onActivityEdit = vi.fn();
    render(
      <ActivityRenderer
        activityId="id"
        lessonId="lesson"
        phaseNumber={4}
        onActivityEdit={onActivityEdit}
      />,
    );
    expect(await screen.findByText("Incorrect")).toBeVisible();
    expect(screen.getByText(props.description)).toBeVisible();
    expect(screen.queryByText("A test comprehension quiz")).toBeNull();
    expect(screen.getByRole("button", { name: "Submitted" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    expect(onActivityEdit).toHaveBeenLastCalledWith("id", false);
    fireEvent.click(screen.getByRole("button", { name: "Remove Cash on hand" }));
    expect(onActivityEdit).toHaveBeenLastCalledWith("id", true);
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it("marks missed notes after a save and completes only after the student passes", async () => {
    mockGetActivityComponent.mockReturnValue(NotebookOrganizer);
    const props = {
      title: "Sort accounts",
      mode: "independent_practice",
      items: [
        {
          id: "cash",
          label: "Cash on hand",
          amount: 100,
          description: "Bank balance",
          icon: "cash",
        },
      ],
    };
    mockFetch
      .mockResolvedValueOnce(
        Response.json(buildActivity({ componentKey: "notebook-organizer", props })),
      )
      .mockResolvedValueOnce(
        Response.json({
          score: 0,
          maxScore: 1,
          percentage: 0,
          missedNoteIds: ["cash"],
          notebookPassed: false,
        }),
      )
      .mockResolvedValueOnce(
        Response.json({
          score: 1,
          maxScore: 1,
          percentage: 100,
          missedNoteIds: [],
          notebookPassed: true,
        }),
      );
    const onActivitySaved = vi.fn();
    render(
      <ActivityRenderer
        activityId="test-activity-id"
        lessonId="lesson"
        phaseNumber={4}
        required
        onActivitySaved={onActivitySaved}
      />,
    );
    fireEvent.click(await screen.findByRole("button", { name: "equity" }));
    expect(mockFetch).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    expect(await screen.findByText("Incorrect")).toBeVisible();
    expect(onActivitySaved).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Remove Cash on hand" }));
    fireEvent.click(screen.getByRole("button", { name: "asset" }));
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    await waitFor(() =>
      expect(onActivitySaved).toHaveBeenCalledExactlyOnceWith("test-activity-id"),
    );
    expect(screen.queryByText("Incorrect")).toBeNull();
    expect(mockFetch).toHaveBeenCalledTimes(3);
  });

  it("offers one retry for a failed notebook save and reuses the same request", async () => {
    mockGetActivityComponent.mockReturnValue(NotebookOrganizer);
    const props = {
      mode: "guided_practice",
      items: [
        { id: "cash", label: "Cash", amount: 100, description: "Bank balance", icon: "cash" },
      ],
    };
    mockFetch
      .mockResolvedValueOnce(
        Response.json(buildActivity({ componentKey: "notebook-organizer", props })),
      )
      .mockResolvedValueOnce(Response.json({ error: "Please try later." }, { status: 503 }))
      .mockResolvedValueOnce(
        Response.json({
          score: 1,
          maxScore: 1,
          percentage: 100,
          missedNoteIds: [],
          notebookPassed: true,
        }),
      );
    render(
      <ActivityRenderer activityId="test-activity-id" lessonId="lesson" phaseNumber={3} required />,
    );
    fireEvent.click(await screen.findByRole("button", { name: "asset" }));
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    expect(await screen.findByText("Please try later.")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
    expect(mockCompletePhase).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    expect(await screen.findByRole("button", { name: "Submitted" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    expect(mockFetch.mock.calls[2]).toEqual(mockFetch.mock.calls[1]);
    expect(mockCompletePhase).toHaveBeenCalledTimes(1);
  });

  it("keeps correct blanks on retry and updates progress only after passing", async () => {
    mockGetActivityComponent.mockReturnValue(FillInTheBlank);
    const props = {
      title: "Check",
      sentences: [
        { id: "a", text: "A {blank}." },
        { id: "b", text: "B {blank}." },
      ],
    };
    const quizReview = {
      answers: { a: "one", b: "wrong" },
      correct: { a: true, b: false },
      attempts: 1,
      passed: false,
      passingScore: 80,
    };
    mockFetch
      .mockResolvedValueOnce(
        Response.json(buildActivity({ componentKey: "fill-in-the-blank", props })),
      )
      .mockResolvedValueOnce(Response.json({ quizReview }))
      .mockResolvedValueOnce(
        Response.json({
          quizReview: {
            ...quizReview,
            attempts: 2,
            passed: true,
            answers: { a: "one", b: "two" },
            correct: { a: true, b: true },
          },
        }),
      );
    render(<ActivityRenderer activityId="id" lessonId="lesson" phaseNumber={3} required />);
    fireEvent.change(await screen.findByRole("textbox", { name: "A blank." }), {
      target: { value: "one" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: "B blank." }), {
      target: { value: "wrong" },
    });
    fireEvent.click(screen.getByText("Submit answers"));
    expect(await screen.findByText("Incorrect")).toBeVisible();
    expect(screen.getByText("Correct")).toBeVisible();
    expect(screen.getByText(/You need 80% to continue/)).toHaveFocus();
    expect(mockCompletePhase).not.toHaveBeenCalled();
    expect(screen.queryByText(/remaining required/i)).toBeNull();
    fireEvent.click(screen.getByText("Try again"));
    expect(screen.getByRole("textbox", { name: "A blank." })).toHaveValue("one");
    const second = screen.getByRole("textbox", { name: "B blank." });
    expect(second).toHaveValue("");
    expect(screen.getByText("Submit answers")).toBeDisabled();
    fireEvent.change(second, { target: { value: "two" } });
    fireEvent.click(screen.getByText("Submit answers"));
    await waitFor(() => expect(mockCompletePhase).toHaveBeenCalledTimes(1));
    expect(JSON.parse(mockFetch.mock.calls[2][1].body)).toMatchObject({
      attemptNumber: 2,
      answers: { a: "one", b: "two" },
    });
    expect(screen.queryByText(/You need/)).toBeNull();
  });

  it("warns after changing a quiz choice", async () => {
    mockGetActivityComponent.mockReturnValue(ComprehensionCheck);
    const props = {
      title: "Check",
      questions: [
        { id: "q1", type: "multiple-choice", text: "Which one?", options: ["One", "Two"] },
      ],
    };
    mockFetch.mockResolvedValueOnce(Response.json(buildActivity({ props })));
    const onActivityEdit = vi.fn();
    render(
      <ActivityRenderer
        activityId="id"
        lessonId="lesson"
        phaseNumber={5}
        onActivityEdit={onActivityEdit}
      />,
    );
    fireEvent.click(await screen.findByRole("button", { name: /One/ }));
    expect(onActivityEdit).toHaveBeenLastCalledWith("id", true);
  });

  it("shows saved marks and completes only after passing the second attempt", async () => {
    mockGetActivityComponent.mockReturnValue(ComprehensionCheck);
    const props = {
      title: "Check",
      maxAttempts: 2,
      allowRetry: false,
      questions: [{ id: "q1", type: "short-answer", text: "Enter the total." }],
    };
    const quizReview = {
      answers: { q1: "4" },
      correct: { q1: false },
      attempts: 1,
      maxAttempts: 2,
      passed: false,
    };
    mockFetch
      .mockResolvedValueOnce(Response.json(buildActivity({ props })))
      .mockResolvedValueOnce(Response.json({ quizReview }))
      .mockResolvedValueOnce(
        Response.json({
          quizReview: {
            ...quizReview,
            answers: { q1: "$1,750" },
            correct: { q1: true },
            attempts: 2,
            passed: true,
          },
        }),
      );
    render(<ActivityRenderer activityId="test-activity-id" lessonId="lesson" phaseNumber={5} />);
    const answer = await screen.findByRole("textbox");
    fireEvent.change(answer, { target: { value: "4" } });
    fireEvent.click(screen.getByText("Submit answers"));
    expect(await screen.findByText("Incorrect")).toBeVisible();
    expect(screen.getByText("Below the passing score.").closest('[role="status"]')).toHaveFocus();
    expect(mockCompletePhase).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText("Try again"));
    expect(screen.getByText("Attempt 2 of 2")).toBeVisible();
    expect(screen.getByRole("textbox")).toHaveValue("");
    expect(screen.getByText("Submit answers")).toBeDisabled();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "$1,750" } });
    fireEvent.click(screen.getByText("Submit answers"));
    expect(await screen.findByText("Passed.")).toBeVisible();
    expect(screen.getByText("Correct")).toBeVisible();
    expect(screen.queryByText("Try again")).toBeNull();
    expect(mockCompletePhase).toHaveBeenCalledTimes(1);
    expect(mockFetch).toHaveBeenCalledTimes(3);
    expect(JSON.parse(mockFetch.mock.calls[2][1].body)).toMatchObject({
      answers: { q1: "$1,750" },
      attemptNumber: 2,
    });
  });

  it.each([true, false])(
    "retries the phase only after a saved response, incomplete=%s",
    async (incomplete) => {
      mockFetch
        .mockResolvedValueOnce(Response.json(buildActivity()))
        .mockResolvedValueOnce(Response.json({ score: 1, maxScore: 1, percentage: 100 }));
      mockUsePhaseCompletion.mockImplementation(({ onError }) => ({
        completePhase: async () => {
          mockCompletePhase();
          onError(
            new PhaseCompletionError("Progress failed", {
              status: incomplete ? 409 : 500,
              details: incomplete ? { code: "required_activity_incomplete" } : {},
            }),
          );
        },
        isCompleting: false,
        error: null,
      }));
      render(<ActivityRenderer activityId="id" lessonId="lesson" phaseNumber={5} />);
      fireEvent.click(await screen.findByText("Submit answers"));
      await waitFor(() => expect(mockCompletePhase).toHaveBeenCalledTimes(1));
      if (incomplete) {
        expect(await screen.findByText(/finish the remaining required/i)).toBeVisible();
        expect(screen.queryByText("Progress failed")).toBeNull();
        expect(screen.queryByText("Try again")).toBeNull();
      } else {
        expect(
          await screen.findByText("Your work is saved. We could not update your progress."),
        ).toBeVisible();
        expect(screen.queryByText("Progress failed")).toBeNull();
        fireEvent.click(screen.getByText("Update progress"));
        await waitFor(() => expect(mockCompletePhase).toHaveBeenCalledTimes(2));
      }
      expect(mockFetch).toHaveBeenCalledTimes(2);
    },
  );

  it("keeps progress after a lower retest and detects another grant without reloading", async () => {
    mockGetActivityComponent.mockReturnValue(ComprehensionCheck);
    const quizReview = {
      answers: { q1: "3" },
      correct: { q1: false },
      attempts: 3,
      maxAttempts: 3,
      passed: false,
      hasPassed: true,
    };
    mockFetch
      .mockResolvedValueOnce(Response.json({ ...buildActivity(), quizReview }))
      .mockResolvedValueOnce(
        Response.json({
          ...buildActivity(),
          quizReview: { ...quizReview, maxAttempts: 4, retestOpen: true },
        }),
      );
    const saved = vi.fn();
    render(
      <ActivityRenderer
        studentId="student"
        activityId="id"
        lessonId="lesson"
        phaseNumber={2}
        onActivitySaved={saved}
      />,
    );
    await screen.findByText("Incorrect");
    expect(saved).toHaveBeenCalledWith("id");
    fireEvent.focus(window);
    await screen.findByRole("button", { name: "Start retest" });
    expect(mockFetch.mock.calls[1][1].headers["X-Activity-Student"]).toBe("student");
  });

  it("lets a student apply a saved pass after a reload without submitting the quiz again", async () => {
    const quizReview = {
      answers: { q1: "4" },
      correct: { q1: true },
      attempts: 2,
      maxAttempts: 2,
      passed: true,
    };
    mockFetch.mockResolvedValueOnce(Response.json({ ...buildActivity(), quizReview }));
    const props = { activityId: "id", lessonId: "lesson", phaseNumber: 5, required: true };
    const { rerender } = render(<ActivityRenderer {...props} initialStatus="available" />);
    await screen.findByText("Update progress");
    expect(document.body).toHaveFocus();
    fireEvent.click(screen.getByText("Update progress"));
    expect(mockCompletePhase).toHaveBeenCalledTimes(1);
    expect(mockFetch).toHaveBeenCalledTimes(1);
    rerender(<ActivityRenderer {...props} initialStatus="completed" />);
    expect(screen.queryByText("Update progress")).toBeNull();
  });

  it("shows peer critique prompts without editable answers or a save action in preview", async () => {
    mockFetch.mockResolvedValueOnce(
      Response.json(
        buildActivity({
          componentKey: "peer-critique-form",
          props: {
            categories: [
              {
                id: "balance",
                title: "Balance Check",
                description: "Check the totals.",
                prompt: "Does the workbook balance?",
              },
            ],
          },
        }),
      ),
    );
    mockGetActivityComponent.mockReturnValue(PeerCritiqueForm);
    render(<ActivityRenderer activityId="id" lessonId="lesson" phaseNumber={3} preview />);
    expect(await screen.findByLabelText("Does the workbook balance?")).toBeVisible();
    expect(screen.getByRole("button", { name: "Balance Check rating 5" })).toBeDisabled();
    for (const field of screen.getAllByRole("textbox")) {
      expect(field).toHaveAttribute("readonly");
    }
    expect(screen.getByText(/You cannot send feedback in this preview/i)).toBeVisible();
    expect(screen.queryByRole("button", { name: "Submit feedback" })).toBeNull();
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockCompletePhase).not.toHaveBeenCalled();
  });

  it("does not mount the student workbook or submit progress in preview", async () => {
    mockFetch.mockResolvedValueOnce(
      Response.json(
        buildActivity({
          componentKey: "spreadsheet-evaluator",
          props: {
            instructions: "Build the forecast.",
            initialData: [[{ value: "Sales", readOnly: true }]],
          },
        }),
      ),
    );
    mockGetActivityComponent.mockReturnValue(MockActivityComponent);
    render(<ActivityRenderer activityId="id" lessonId="lesson" phaseNumber={4} preview />);
    expect(await screen.findByText("Build the forecast.")).toBeVisible();
    // The preview loads the workbook grid on demand.
    expect(await screen.findByText("Sales", {}, { timeout: 10000 })).toBeVisible();
    expect(screen.queryByTestId("mock-activity")).toBeNull();
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockUsePhaseCompletion).toHaveBeenCalledWith(
      expect.objectContaining({ disabled: true, replayQueue: false }),
    );
  });

  it("should show loading state initially", () => {
    mockFetch.mockImplementation(() => new Promise(() => {})); // Never resolves

    render(
      <ActivityRenderer activityId="test-activity-id" lessonId="test-lesson-id" phaseNumber={1} />,
    );

    // Check for the animated spinner icon
    const spinner = document.querySelector(".animate-spin");
    expect(spinner).toBeInTheDocument();
  });

  it("should fetch and render activity with correct props", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => buildActivity(),
    });

    render(
      <ActivityRenderer activityId="test-activity-id" lessonId="test-lesson-id" phaseNumber={1} />,
    );

    await waitFor(() => {
      expect(screen.getByText("Sample Quiz")).toBeInTheDocument();
    });

    expect(mockFetch).toHaveBeenCalledWith("/api/activities/test-activity-id", {
      cache: "no-store",
      signal: expect.any(AbortSignal),
    });
    expect(screen.getByTestId("mock-activity")).toBeInTheDocument();
    expect(screen.queryByText("Test Quiz")).toBeNull();
  });

  it.each([
    [
      "notebook-organizer",
      "Classify TechStart Month 2 Accounts",
      "Classify the accounts",
      "Classify the accounts",
    ],
    ["fill-in-the-blank", "Validation rule logic", "Data validation", "Data validation"],
    ["spreadsheet", "Balance sheet guided build", "Build a balance sheet", "Build a balance sheet"],
    [
      "comprehension-quiz",
      "Exit Ticket: Data Validation (L6)",
      "Exit Ticket: Data Validation",
      "Exit Ticket: Data Validation",
    ],
    ["notebook-organizer", "Sort notes", "Sort notes", "Sort notes"],
    ["accounting-equation-event", "Buy a laptop", "Buy a laptop", "Buy a laptop"],
    [
      "tiered-assessment",
      "Knowledge Check (ACC-1.1 to ACC-1.7)",
      "Knowledge Check",
      "Knowledge Check",
    ],
    ["comprehension-quiz", "Loan costs practice", "Loan costs", "Practice"],
    ["comprehension-quiz", "Loan costs check", "Loan costs", "Check"],
  ])("shows one task title for %s %s", async (componentKey, displayName, title, expected) => {
    mockGetActivityComponent.mockReturnValue(
      ({
        activity,
        title: eventTitle,
      }: {
        activity?: { props: { title: string } };
        title?: string;
      }) => <h2>{activity?.props.title ?? eventTitle}</h2>,
    );
    mockFetch.mockResolvedValueOnce(
      Response.json(buildActivity({ componentKey, displayName, props: { title } })),
    );
    render(<ActivityRenderer activityId="test" lessonId="lesson" phaseNumber={3} />);
    expect(await screen.findByRole("heading", { name: expected })).toBeVisible();
    expect(screen.queryAllByText(displayName)).toHaveLength(displayName === expected ? 1 : 0);
  });

  it("should render required badge when required prop is true", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () =>
        buildActivity({
          displayName: "Required Quiz",
          props: {
            title: "Important Quiz",
            description: "Must complete",
            showExplanations: true,
            allowRetry: false,
            questions: [],
          } as Activity["props"],
        }),
    });

    render(
      <ActivityRenderer
        activityId="test-activity-id"
        lessonId="test-lesson-id"
        phaseNumber={1}
        required={true}
      />,
    );

    await waitFor(() => {
      expect(screen.getByText("Important Quiz")).toBeInTheDocument();
    });

    expect(screen.getByText("Required")).not.toHaveClass("bg-destructive");
  });

  it.each([401, 403, 404])(
    "does not retry missing or restricted activities (%i)",
    async (status) => {
      mockFetch.mockResolvedValueOnce({ ok: false, status, statusText: "Private response" });
      render(<ActivityRenderer activityId="test-activity-id" lessonId="lesson" phaseNumber={1} />);
      expect(await screen.findByRole("alert")).toHaveTextContent(
        status === 401 ? /sign in/i : /ask your teacher/i,
      );
      expect(screen.queryByText(/Private response/)).toBeNull();
      expect(screen.queryByRole("button", { name: "Retry activity" })).toBeNull();
      expect(mockFetch).toHaveBeenCalledTimes(1);
    },
  );

  it.each(["server", "network", "timeout"])(
    "retries only the failed read after a %s error",
    async (cause) => {
      if (cause === "server")
        mockFetch.mockResolvedValueOnce({ ok: false, status: 500, statusText: "Private response" });
      else
        mockFetch.mockRejectedValueOnce(
          new DOMException(
            "Private response",
            cause === "timeout" ? "TimeoutError" : "NetworkError",
          ),
        );
      mockFetch.mockResolvedValueOnce({ ok: true, json: async () => buildActivity() });
      const saved = vi.fn();
      render(
        <ActivityRenderer
          activityId="test-activity-id"
          lessonId="lesson"
          phaseNumber={1}
          onActivitySaved={saved}
        />,
      );
      expect(screen.getByRole("status")).toHaveTextContent(/Loading activity/);
      expect(await screen.findByRole("alert")).toHaveTextContent(/could not load/i);
      expect(screen.queryByText(/Private response/)).toBeNull();
      expect(mockFetch).toHaveBeenCalledTimes(1);
      fireEvent.click(screen.getByRole("button", { name: "Retry activity" }));
      expect(await screen.findByRole("group", { name: "Sample Quiz" })).toHaveFocus();
      expect(mockFetch.mock.calls.map(([url, options]) => [url, options?.method ?? "GET"])).toEqual(
        [
          ["/api/activities/test-activity-id", "GET"],
          ["/api/activities/test-activity-id", "GET"],
        ],
      );
      expect(saved).not.toHaveBeenCalled();
      expect(mockCompletePhase).not.toHaveBeenCalled();
    },
  );

  it("should show error message when activity is not found", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => null,
    });

    render(
      <ActivityRenderer activityId="test-activity-id" lessonId="test-lesson-id" phaseNumber={1} />,
    );

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/ask your teacher/i);
    });

    expect(screen.queryByRole("button", { name: "Retry activity" })).toBeNull();
  });

  it("should show error message when component key is invalid", async () => {
    mockGetActivityComponent!.mockImplementation(() => null);
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () =>
        buildActivity({
          componentKey: "invalid-component" as unknown as string,
          displayName: "Invalid Activity",
        }),
    });

    render(
      <ActivityRenderer activityId="test-activity-id" lessonId="test-lesson-id" phaseNumber={1} />,
    );

    await waitFor(() => {
      expect(screen.getByText(/Activity component not found/i)).toBeInTheDocument();
    });

    expect(screen.getByText(/invalid-component/i)).toBeInTheDocument();
  });

  it("shows the specific instructions in place of the lesson description", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () =>
        buildActivity({
          displayName: "Quiz with Description",
          description: "This is a detailed description of the activity",
        }),
    });

    render(
      <ActivityRenderer activityId="test-activity-id" lessonId="test-lesson-id" phaseNumber={1} />,
    );

    await waitFor(() => {
      expect(screen.getByText("Test your understanding")).toBeInTheDocument();
    });

    expect(screen.queryByText("This is a detailed description of the activity")).toBeNull();
  });

  it("keeps the guided balance sheet editable until all checks pass", async () => {
    const { SpreadsheetActivityAdapter } =
      await import("@/components/activities/spreadsheet/SpreadsheetActivityAdapter");
    const { practiceSubmissionEnvelopeSchema } = await import("@/lib/practice/contract");
    mockGetActivityComponent.mockReturnValue(SpreadsheetActivityAdapter);
    const sheet = buildActivity({
      componentKey: "spreadsheet",
      props: {
        template: "balance-sheet",
        initialData: [[{ value: "" }]],
        targetCells: [{ cell: "A1" }],
      },
    });
    const checked: string[] = [];
    const trackEdit = vi.fn();
    mockFetch.mockImplementation(async (url: string, init: RequestInit) => {
      if (url.endsWith("/submit")) return Response.json({ draftData: [[{ value: "=1" }]] });
      if (url.endsWith("/draft")) return Response.json({ success: true });
      if (url !== "/api/progress/assessment") return Response.json(sheet);
      const work = practiceSubmissionEnvelopeSchema.parse(JSON.parse(String(init.body)));
      const data = work.answers.spreadsheetData as { value: string }[][];
      checked.push(data[0][0].value);
      return Response.json(
        checked.length === 1
          ? { score: 0, maxScore: 1, percentage: 0, feedback: "Check A1." }
          : { score: 1, maxScore: 1, percentage: 100, feedback: "Checks passed." },
      );
    });
    render(
      <ActivityRenderer
        activityId={sheet.id}
        studentId="learner"
        onActivityEdit={trackEdit}
        lessonId="lesson"
        phaseNumber={3}
      />,
    );
    const check = await screen.findByRole("button", { name: "Check my work" });
    fireEvent.click(check);
    expect((await screen.findByText("Check A1.")).closest('[role="alert"]')).toHaveFocus();
    expect(mockCompletePhase).not.toHaveBeenCalled();
    fireEvent.change(screen.getByRole("textbox", { name: "Formula for A1" }), {
      target: { value: "=2" },
    });
    fireEvent.click(check);
    await waitFor(() => expect(mockCompletePhase).toHaveBeenCalledTimes(1));
    expect(checked).toEqual(["=1", "=2"]);
    expect(trackEdit).not.toHaveBeenCalledWith(sheet.id, true);
    for (const [, init] of mockFetch.mock.calls)
      expect(init.headers["X-Activity-Student"]).toBe("learner");
  });

  it("submits answers to the assessment API and shows server score", async () => {
    const gradedActivity = buildActivity({
      gradingConfig: {
        autoGrade: true,
        passingScore: 80,
        partialCredit: false,
      },
    });

    mockFetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => gradedActivity,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          score: 3,
          maxScore: 4,
          percentage: 75,
          feedback: "Great effort!",
        }),
      });

    render(
      <ActivityRenderer activityId="test-activity-id" lessonId="test-lesson-id" phaseNumber={1} />,
    );

    await waitFor(() => {
      expect(screen.getByText("Sample Quiz")).toBeInTheDocument();
    });

    const submitButton = screen.getByRole("button", { name: /submit answers/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/Work saved/i)).toBeInTheDocument();
    });

    const submissionCall = mockFetch.mock.calls[1];
    expect(submissionCall?.[0]).toBe("/api/progress/assessment");
    const body = JSON.parse(submissionCall?.[1]?.body as string);
    expect(body).toMatchObject({
      contractVersion: "practice.v1",
      activityId: gradedActivity.id,
      mode: "assessment",
      status: "submitted",
      attemptNumber: 1,
      answers: { q1: "4" },
      parts: [
        {
          partId: "q1",
          rawAnswer: "4",
          normalizedAnswer: "4",
        },
      ],
    });
    expect(body).not.toHaveProperty("score");

    expect(screen.getByText(/3\/4/)).toBeInTheDocument();
    expect(screen.getByText(/Great effort/)).toBeInTheDocument();
  });

  it("uses the exact pilot envelope submittedAt value as its Idempotency-Key", async () => {
    const pilotActivity = buildActivity({
      id: "activities:bm2-real-unit-1-lesson-1-source",
      gradingConfig: {
        autoGrade: true,
        passingScore: 80,
        partialCredit: false,
      },
    });
    const pilotActivityRecord = {
      ...pilotActivity,
      stableActivityId: BM2_PILOT_SOURCE_ACTIVITY_ID,
    };

    mockFetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => pilotActivityRecord,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          score: 1,
          maxScore: 1,
          percentage: 100,
          feedback: "Correct.",
        }),
      });

    render(
      <ActivityRenderer
        activityId="activities:bm2-real-unit-1-lesson-1-source"
        lessonId="test-lesson-id"
        phaseNumber={1}
      />,
    );

    await waitFor(() => {
      expect(screen.getByText("Sample Quiz")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /submit answers/i }));

    await waitFor(() => {
      expect(screen.getByText(/Work saved/i)).toBeInTheDocument();
    });

    const submissionCall = mockFetch.mock.calls[1];
    expect(submissionCall?.[0]).toBe("/api/progress/assessment");
    const requestOptions = submissionCall?.[1];
    const body = JSON.parse(String(requestOptions?.body));
    expect(body.activityId).toBe("activities:bm2-real-unit-1-lesson-1-source");
    expect(body.submittedAt).toEqual(expect.any(String));
    expect(new Headers(requestOptions?.headers).get("Idempotency-Key")).toBe(body.submittedAt);
  });

  it("shows an error when assessment submission fails", async () => {
    const gradedActivity = buildActivity({
      gradingConfig: {
        autoGrade: true,
        passingScore: 80,
        partialCredit: false,
      },
    });

    mockFetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => gradedActivity,
      })
      .mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: "Unable to save submission" }),
      });

    render(
      <ActivityRenderer activityId="test-activity-id" lessonId="test-lesson-id" phaseNumber={1} />,
    );

    await waitFor(() => {
      expect(screen.getByText("Sample Quiz")).toBeInTheDocument();
    });

    const submitButton = screen.getByRole("button", { name: /submit answers/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/Unable to save submission/i)).toBeInTheDocument();
    });
  });

  it("uses phase completion hook for activity completion", async () => {
    mockUsePhaseCompletion.mockImplementation(
      (options: {
        onSuccess?: (response: {
          success: boolean;
          nextPhaseUnlocked: boolean;
          message?: string;
        }) => void;
      }) => ({
        completePhase: async () => {
          options.onSuccess?.({
            success: true,
            nextPhaseUnlocked: true,
            message: "Phase completion recorded",
          });
        },
        isCompleting: false,
        error: null,
      }),
    );

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => buildActivity(),
    });

    render(
      <ActivityRenderer
        activityId="test-activity-id"
        lessonId="123e4567-e89b-12d3-a456-426614174000"
        phaseNumber={2}
      />,
    );

    await waitFor(() => {
      expect(screen.getByText("Sample Quiz")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /complete activity/i }));

    await waitFor(() => {
      expect(screen.getByText("Work saved")).toBeVisible();
      expect(screen.queryByText(/next phase unlocked|phase completion recorded/i)).toBeNull();
    });

    expect(mockUsePhaseCompletion).toHaveBeenCalledWith(
      expect.objectContaining({
        lessonId: "123e4567-e89b-12d3-a456-426614174000",
        phaseNumber: 2,
        phaseType: "do",
        onSuccess: expect.any(Function),
        onError: expect.any(Function),
      }),
    );
  });

  it("triggers phase completion when the component signals completion directly", async () => {
    const CompletionSignalComponent = ({ onComplete }: { onComplete?: () => void }) => (
      <button onClick={() => onComplete?.()}>Complete activity</button>
    );

    mockGetActivityComponent.mockImplementation((componentKey: string) => {
      if (componentKey === "spreadsheet") {
        return CompletionSignalComponent;
      }
      return null;
    });
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () =>
        buildActivity({
          componentKey: "spreadsheet",
        }),
    });

    render(
      <ActivityRenderer activityId="test-activity-id" lessonId="test-lesson-id" phaseNumber={1} />,
    );

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /complete activity/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /complete activity/i }));

    await waitFor(() => {
      expect(mockCompletePhase).toHaveBeenCalledTimes(1);
    });
  });

  it("forwards linkedStandardId to usePhaseCompletion when provided", async () => {
    const standardId = "d6b57545-65f6-4c39-80d5-aabb00000001";

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => buildActivity(),
    });

    render(
      <ActivityRenderer
        activityId="test-activity-id"
        lessonId="test-lesson-id"
        phaseNumber={1}
        linkedStandardId={standardId}
      />,
    );

    await waitFor(() => {
      expect(screen.getByTestId("mock-activity")).toBeInTheDocument();
    });

    expect(mockUsePhaseCompletion).toHaveBeenCalledWith(
      expect.objectContaining({ linkedStandardId: standardId }),
    );
  });

  it("does not trigger phase completion when a legacy completion payload is submitted", async () => {
    const LegacyCompletionComponent = ({
      onSubmit,
    }: {
      onSubmit?: (payload: Record<string, unknown>) => void;
    }) => (
      <button
        onClick={() =>
          onSubmit?.({
            activityId: "test-activity-id",
            completedAt: new Date(),
            isComplete: true,
          })
        }
      >
        Submit legacy payload
      </button>
    );

    mockGetActivityComponent.mockImplementation((componentKey: string) => {
      if (componentKey === "spreadsheet") {
        return LegacyCompletionComponent;
      }
      return null;
    });
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () =>
        buildActivity({
          componentKey: "spreadsheet",
        }),
    });

    render(
      <ActivityRenderer activityId="test-activity-id" lessonId="test-lesson-id" phaseNumber={1} />,
    );

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /submit legacy payload/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /submit legacy payload/i }));

    await waitFor(() => {
      expect(mockCompletePhase).not.toHaveBeenCalled();
    });
  });
  it("does not announce a new save or another phase on a completed quiz", async () => {
    mockFetch.mockResolvedValueOnce(Response.json(buildActivity()));
    render(
      <ActivityRenderer
        activityId="quiz"
        lessonId="lesson"
        phaseNumber={6}
        initialStatus="completed"
      />,
    );
    expect(await screen.findByText("Sample Quiz")).toBeVisible();
    expect(
      screen.queryByText(/activity (already )?completed|next phase unlocked|work saved/i),
    ).toBeNull();
  });

  it("keeps the teacher review status separate from phase completion after reload", async () => {
    mockGetActivityComponent.mockReturnValue(() => <p>Waiting for teacher review</p>);
    mockFetch.mockResolvedValueOnce(
      Response.json(
        buildActivity({
          componentKey: "spreadsheet-evaluator",
          props: { teacherReview: true },
        }),
      ),
    );
    render(
      <ActivityRenderer
        activityId="workbook"
        lessonId="lesson"
        phaseNumber={4}
        initialStatus="completed"
      />,
    );
    expect(await screen.findByText("Waiting for teacher review")).toBeVisible();
    expect(screen.getByText("Workbook")).toBeVisible();
    expect(screen.queryByText(/activity (already )?completed/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/next phase unlocked/i)).not.toBeInTheDocument();
  });

  it("lets the spreadsheet endpoint own submission and completes only after its callback", async () => {
    mockGetActivityComponent.mockReturnValue(MockActivityComponent);
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => buildActivity({ componentKey: "spreadsheet-evaluator" }),
    });
    render(
      <ActivityRenderer activityId="test-activity-id" lessonId="test-lesson-id" phaseNumber={1} />,
    );
    await screen.findByTestId("mock-activity");
    expect(screen.queryByRole("button", { name: "Submit answers" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Complete activity" }));
    await waitFor(() => expect(mockCompletePhase).toHaveBeenCalledTimes(1));
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });
});
