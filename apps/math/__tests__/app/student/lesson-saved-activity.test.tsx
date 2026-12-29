import { outcomeText } from "@/lib/practice/outcome";
import type { ReactNode } from "react";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import StudentLayout from "@/app/student/layout";
import StudentLessonPage from "@/app/student/[course]/lesson/[lessonSlug]/page";
import { lessonChecks } from "@/lib/lesson-checks";
import { submitActivity } from "@/lib/activities/submission";
import { completePhaseRequest } from "@/lib/phase-completion/client";
import { buildLessonPhaseProgress } from "@/lib/progress/published-curriculum";

vi.mock("@/components/textbook/LessonPageLayout", () => ({
  LessonPageLayout: ({
    children,
    onPhaseSelect,
  }: {
    children: ReactNode;
    onPhaseSelect: (number: number) => void;
  }) => (
    <main>
      <button onClick={() => onPhaseSelect(4)}>Phase 4: Learn</button>
      {children}
    </main>
  ),
}));
vi.mock("@/components/student/LessonChatbot", () => ({ LessonChatbot: () => null }));
vi.mock("@/lib/auth/server", () => ({
  requireStudentSessionClaims: vi.fn().mockResolvedValue({ sub: "profiles:learner" }),
}));
vi.mock("@/lib/phase-completion/client", () => ({
  completePhaseRequest: vi.fn(),
  skipPhaseRequest: vi.fn(),
}));
vi.mock("@/lib/activities/submission", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/activities/submission")>()),
  submitActivity: vi.fn(),
}));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: vi.fn(),
  internal: { student: { getLessonProgress: "getLessonProgress", getNextLesson: "getNextLesson" } },
}));

async function renderReload(componentKey: "step-by-step-solver" | "comprehension-quiz", score = 2) {
  const { fetchInternalQuery } = await import("@/lib/convex/server");
  const lessonSlug =
    componentKey === "step-by-step-solver" ? "module-1-lesson-4" : "module-7-lesson-3";
  const phaseType = componentKey === "step-by-step-solver" ? "explore" : "discourse";
  const sections = [
    {
      id: "source",
      sequenceOrder: 1,
      sectionType: "callout",
      content: { variant: "tip", text: "Read the lesson example." },
    },
    {
      id: "activity",
      sequenceOrder: 2,
      sectionType: "activity",
      content: {
        activityId: "activities:saved",
        componentKey,
        ...(componentKey === "comprehension-quiz"
          ? {
              activityProps: {
                questions: [
                  {
                    id: "q1",
                    type: "multiple_choice",
                    prompt: "Vertical asymptote for 1/(x-3)",
                    options: ["x = 3", "y = 3"],
                    correctAnswer: "x = 3",
                  },
                  {
                    id: "q2",
                    type: "multiple_choice",
                    prompt: "Shape of the graph of 1/x",
                    options: ["Parabola", "Hyperbola"],
                    correctAnswer: "Hyperbola",
                  },
                ],
              },
            }
          : {}),
      },
    },
  ];
  vi.mocked(fetchInternalQuery).mockResolvedValue({
    lessonTitle: "Lesson",
    unitNumber: 1,
    lessonNumber: 4,
    phases: [
      {
        phaseId: "first",
        phaseNumber: 1,
        phaseType,
        status: "available",
        savedActivity: { activityId: "activities:saved", score, maxScore: 2 },
        sections,
      },
      { phaseId: "second", phaseNumber: 2, phaseType, status: "locked", sections },
    ],
  });
  const lesson = await StudentLessonPage({
    params: Promise.resolve({ course: "im3", lessonSlug }),
  });
  render(await StudentLayout({ children: lesson }));
  return { lessonSlug, componentKey };
}

describe("reload with a saved activity", () => {
  it("shows an unavailable activity instead of completing a section with no activity ID", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockResolvedValue({
      lessonTitle: "Lesson",
      unitNumber: 1,
      lessonNumber: 4,
      phases: [
        {
          phaseId: "first",
          phaseNumber: 1,
          phaseType: "explore",
          status: "available",
          sections: [
            {
              id: "missing",
              sequenceOrder: 2,
              sectionType: "activity",
              content: { componentKey: "step-by-step-solver" },
            },
          ],
        },
      ],
    });
    render(
      await StudentLessonPage({
        params: Promise.resolve({ course: "im3", lessonSlug: "module-1-lesson-4" }),
      }),
    );
    expect(screen.getByRole("alert")).toHaveTextContent("This activity is unavailable.");
    expect(screen.getByRole("button", { name: "Mark Complete" })).toBeDisabled();
  });
  it("shows the quiz result only after a successful retry and keeps both answers if saving fails", async () => {
    const save = vi.mocked(submitActivity).mockReset();
    save
      .mockResolvedValueOnce({ success: false, error: "offline" })
      .mockResolvedValueOnce({ success: true, submissionId: "saved", score: 2, maxScore: 2 });
    await renderReload("comprehension-quiz", 1);
    fireEvent.click(await screen.findByRole("radio", { name: "x = 3" }, { timeout: 5000 }));
    fireEvent.click(screen.getByRole("radio", { name: "Hyperbola" }));
    const submit = screen.getByRole("button", { name: "Submit All Answers" });
    fireEvent.click(submit);
    expect(submit).toBeDisabled();
    expect(await screen.findByRole("alert")).toHaveTextContent("Try again");
    expect(screen.getByText(/Saved result · Partly correct/)).toBeInTheDocument();
    expect(screen.queryByText(/100%/)).not.toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Hyperbola" })).toBeChecked();
    fireEvent.click(submit);
    expect(await screen.findByText(/All your answers are right/)).toBeVisible();
    expect(save).toHaveBeenCalledTimes(2);
    expect(save.mock.calls.map(([, student]) => student)).toEqual([
      "profiles:learner",
      "profiles:learner",
    ]);
    expect(save.mock.calls[1][0].idempotencyKey).toBe(save.mock.calls[0][0].idempotencyKey);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.queryByText(/Saved result · Partly correct/)).not.toBeInTheDocument();
  });
  it.each(["step-by-step-solver", "comprehension-quiz"] as const)(
    "enables phase completion and prevents resubmitting the restored %s",
    async (componentKey) => {
      vi.mocked(completePhaseRequest).mockReset();
      vi.mocked(completePhaseRequest).mockResolvedValue({ success: true, nextPhaseUnlocked: true });
      const { lessonSlug } = await renderReload(componentKey);
      expect(screen.getByText("Read the lesson example.")).toBeInTheDocument();
      expect(screen.getByText("Saved result · Correct.")).toBeInTheDocument();
      expect(screen.queryByTestId(componentKey)).not.toBeInTheDocument();
      const complete = screen.getByRole("button", { name: "Mark Complete" });
      expect(complete).toBeEnabled();
      fireEvent.click(complete);
      expect(completePhaseRequest).toHaveBeenCalledWith(
        expect.objectContaining({ lessonId: lessonSlug, phaseNumber: 1 }),
      );
      expect(
        await screen.findByTestId(componentKey, undefined, { timeout: 5_000 }),
      ).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Mark Complete" })).toBeDisabled();
      expect(screen.queryByText("Saved result · Correct.")).not.toBeInTheDocument();
    },
  );
  it.each(["step-by-step-solver", "comprehension-quiz"] as const)(
    "shows a saved imperfect grade and offers a new attempt for %s without submitting",
    async (componentKey) => {
      vi.mocked(submitActivity).mockReset();
      const score = componentKey === "step-by-step-solver" ? 1 : 0;
      await renderReload(componentKey, score);
      expect(
        screen.getByText(
          new RegExp("Saved result · " + (score ? "Partly correct" : "Not correct yet")),
        ),
      ).toBeInTheDocument();
      expect(
        await screen.findByTestId(componentKey, undefined, { timeout: 5_000 }),
      ).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /submit/i })).toBeDisabled();
      expect(screen.getByRole("button", { name: "Mark Complete" })).toBeEnabled();
      expect(submitActivity).not.toHaveBeenCalled();
    },
  );
});

// The curriculum test checks the placements. Check that the page renders
// each list in order and adds no practice to a lesson without checks.
it.each([...Object.keys(lessonChecks), "1.2"])(
  "uses the current lesson %s for optional practice",
  async (lesson) => {
    const [unitNumber, lessonNumber] = lesson.split(".").map(Number);
    const checks = lessonChecks[lesson];
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockResolvedValueOnce({
      lessonTitle: "Lesson",
      unitNumber,
      lessonNumber,
      phases: [
        {
          phaseId: "first",
          phaseNumber: 1,
          phaseType: "explore",
          status: "current",
          sections: [],
        },
      ],
    });
    render(
      await StudentLessonPage({
        params: Promise.resolve({ course: "im3", lessonSlug: "lesson-alias" }),
      }),
    );
    const region = screen.queryByRole("region", { name: "Optional practice" });
    if (!checks) {
      expect(region).toBeNull();
      return;
    }
    expect(Array.from(region!.querySelectorAll("summary"), (node) => node.textContent)).toEqual(
      checks.map((check) => check.title),
    );
    const link = region!.querySelector("a")!;
    expect(document.querySelector(link.hash)).toBeTruthy();
  },
);

it.each([
  ["1.7", "+, −, + and −6 ≤ x ≤ 3", "Yes", "Yes", "+, −, + and −2 ≤ x ≤ 7", "Negative"],
  ["1.7", "+, −, + and −3 < x < 6", "4 only", "−5 and 0", "−, +, − and x < −2 or x > 7", "No"],
  [
    "2.1",
    "−3x⁴, up and down",
    "Positive, negative",
    "Negative, positive",
    "−8x⁶, down and down",
    "3 and −7",
  ],
])(
  "checks the missed operation in %s for %s and follows a different error on return",
  async (lesson, first, missed, retry, second, fixed) => {
    const [unitNumber, lessonNumber] = lesson.split(".").map(Number);
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockResolvedValueOnce({
      lessonTitle: "Lesson",
      unitNumber,
      lessonNumber,
      phases: [
        { phaseId: "first", phaseNumber: 1, phaseType: "explore", status: "current", sections: [] },
      ],
    });
    vi.mocked(submitActivity).mockClear();
    render(
      await StudentLessonPage({
        params: Promise.resolve({ course: "im3", lessonSlug: "lesson-alias" }),
      }),
    );
    const panel = within(screen.getByRole("region", { name: "Optional practice" }));
    fireEvent.click(panel.getByText(lessonChecks[lesson][0].title));
    function answer(value: string, next?: string) {
      fireEvent.click(panel.getByRole("radio", { name: value }));
      fireEvent.click(panel.getByRole("button", { name: "Check answer" }));
      if (next) fireEvent.click(panel.getByRole("button", { name: next }));
    }
    answer(first, "Check an earlier step");
    answer(missed, "Try the step again");
    answer(retry, "Try a new problem");
    answer(second, "Check an earlier step");
    answer(fixed, "Check the method on a fresh problem");
    answer(lessonChecks[lesson][0].confirmation!.answer);
    expect(panel.getByText("Correct.")).toBeVisible();
    expect(panel.getByRole("link", { name: "Return to the lesson" })).toHaveAttribute(
      "href",
      "#lesson-work",
    );
    expect(submitActivity).not.toHaveBeenCalled();
  },
);

it.each(
  [
    [],
    [{ phaseId: "hidden", phaseNumber: 1, phaseType: "explore", status: "locked", sections: [] }],
  ].map((phases) => ({ phases })),
)("hides checks if the lesson has no accessible phase", async ({ phases }) => {
  const { fetchInternalQuery } = await import("@/lib/convex/server");
  vi.mocked(fetchInternalQuery).mockResolvedValueOnce({
    lessonTitle: "Lesson",
    unitNumber: 1,
    lessonNumber: 1,
    phases,
  });
  render(
    await StudentLessonPage({
      params: Promise.resolve({ course: "im3", lessonSlug: "module-1-lesson-1" }),
    }),
  );
  expect(screen.queryByRole("region", { name: "Optional practice" })).toBeNull();
});

it("keeps graph work through sign-in, server errors and incomplete replies", async () => {
  const { fetchInternalQuery } = await import("@/lib/convex/server");
  const actual = await vi.importActual<typeof import("@/lib/activities/submission")>(
    "@/lib/activities/submission",
  );
  const save = vi.mocked(submitActivity).mockReset().mockImplementation(actual.submitActivity);
  vi.mocked(fetchInternalQuery).mockResolvedValueOnce({
    lessonTitle: "Graph a function",
    unitNumber: 1,
    lessonNumber: 1,
    phases: [
      { phaseId: "earlier", phaseNumber: 4, phaseType: "learn", status: "completed", sections: [] },
      {
        phaseId: "guided",
        phaseNumber: 5,
        phaseType: "guided_practice",
        status: "current",
        sections: [
          {
            id: "graph",
            sequenceOrder: 1,
            sectionType: "activity",
            content: {
              activityId: "activities:graph",
              componentKey: "lesson-1-1-practice",
              stableActivityId: "math.im3.lesson.1.1.example-1.guided",
              activityProps: {
                fields: [{ id: "vertex", label: "Vertex" }],
                graph: { domain: [-2, 6], range: [-5, 15], coordinateEntry: true },
                plot: true,
                pointCount: 1,
              },
            },
          },
        ],
      },
    ],
  });
  const answers = { vertex: "(2,-3)", plot: [{ x: 2, y: -3 }] };
  const calls = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(new Response(null, { status: 401 }))
    .mockResolvedValueOnce(Response.json({}))
    .mockResolvedValueOnce(Response.json({ receipt: null }))
    .mockResolvedValueOnce(new Response(null, { status: 401 }))
    .mockResolvedValueOnce(Response.json({ error: "Forbidden" }, { status: 403 }))
    .mockResolvedValueOnce(Response.json({ error: "Server error" }, { status: 500 }))
    .mockResolvedValueOnce(Response.json({}))
    .mockResolvedValueOnce(Response.json({ success: true, submissionId: "saved" }))
    .mockResolvedValueOnce(
      Response.json({
        success: true,
        submissionId: "saved",
        receipt: { score: 2, maxScore: 2, answers, parts: [] },
      }),
    );
  const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
  const canLeave = () => window.dispatchEvent(new Event("beforeunload", { cancelable: true }));
  const earlier = () => fireEvent.click(screen.getByRole("button", { name: /^Phase 4:/ }));
  const login = { name: "Sign in with the same account" };
  try {
    render(
      await StudentLessonPage({
        params: Promise.resolve({ course: "im3", lessonSlug: "module-1-lesson-1" }),
      }),
    );
    const load = await screen.findByRole("button", { name: "Retry loading" }, { timeout: 10000 });
    expect(screen.getByRole("link", login)).toHaveAttribute("href", "/auth/login");
    fireEvent.click(load);
    expect(await screen.findByText("We could not load your saved responses.")).toBeVisible();
    expect(screen.getByLabelText("Vertex")).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Retry loading" }));
    await waitFor(() => expect(screen.getByLabelText("Vertex")).toBeEnabled());
    expect(canLeave()).toBe(true);
    const change = (label: string, value: string) =>
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    change("Vertex", answers.vertex);
    earlier();
    expect(confirm).toHaveBeenCalledOnce();
    expect(screen.getByLabelText("Vertex")).toHaveValue(answers.vertex);
    expect(canLeave()).toBe(false);
    change("Vertex", "");
    expect(canLeave()).toBe(true);
    change("x-coordinate", "2");
    expect(canLeave()).toBe(false);
    change("y-coordinate", "-3");
    fireEvent.click(screen.getByRole("button", { name: "Plot point" }));
    expect(screen.getByLabelText("x-coordinate")).toHaveValue("");
    expect(canLeave()).toBe(false);
    earlier();
    expect(confirm).toHaveBeenCalledTimes(2);
    expect(screen.getByText("1 of 1 points plotted")).toBeVisible();
    change("Vertex", answers.vertex);
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    const link = await screen.findByRole("link", login);
    expect(canLeave()).toBe(false);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noreferrer");
    expect(screen.getByLabelText("Vertex")).toHaveValue(answers.vertex);
    expect(screen.getByLabelText("Vertex")).toBeDisabled();
    expect(screen.getByText("1 of 1 points plotted")).toBeVisible();
    for (const reply of ["forbidden", "server error", "empty reply", "missing grade"]) {
      fireEvent.click(screen.getByRole("button", { name: "Retry submission" }));
      expect(await screen.findByText("We could not save your responses. Try again.")).toBeVisible();
      expect(screen.queryByRole("link", login), reply).toBeNull();
      expect(screen.getByText("1 of 1 points plotted")).toBeVisible();
      expect(screen.getByLabelText("Vertex")).toHaveValue(answers.vertex);
    }
    fireEvent.click(screen.getByRole("button", { name: "Retry submission" }));
    expect(await screen.findByText("Result · Correct")).toBeVisible();
    expect(calls).toHaveBeenCalledTimes(9);
    expect(canLeave()).toBe(true);
    earlier();
    expect(confirm).toHaveBeenCalledTimes(2);
    for (const [, options] of calls.mock.calls)
      expect(new Headers(options?.headers).get("x-lesson-user")).toBe("profiles:learner");
    const first = calls.mock.calls[3][1];
    expect(JSON.parse(String(first?.body)).answers).toEqual(answers);
    expect(first?.body).not.toContain("profiles:learner");
    expect(new Headers(first?.headers).get("Idempotency-Key")).toBeTruthy();
    for (const [, options] of calls.mock.calls.slice(4)) {
      expect(options?.signal).not.toBe(first?.signal);
      expect(options).toEqual({ ...first, signal: expect.any(AbortSignal) });
    }
  } finally {
    confirm.mockRestore();
    save.mockReset();
    calls.mockRestore();
  }
});

it("can finish with optional first drafts but warns before leaving either answer", async () => {
  const { fetchInternalQuery } = await import("@/lib/convex/server");
  vi.mocked(fetchInternalQuery).mockResolvedValueOnce({
    lessonTitle: "Graphs",
    unitNumber: 1,
    lessonNumber: 1,
    phases: [
      {
        phaseId: "independent",
        phaseNumber: 6,
        phaseType: "independent_practice",
        exampleNumber: 1,
        status: "current",
        sections: [7, 8].map((example, index) => ({
          id: "question-" + example,
          sequenceOrder: index + 2,
          sectionType: "activity",
          content: {
            activityId: "activities:" + example,
            stableActivityId: `math.im3.lesson.1.1.example-${example}.independent`,
            componentKey: "lesson-1-1-practice",
            activityProps: { fields: [{ id: "answer", label: "Answer " + example }] },
          },
        })),
      },
    ],
  });
  const read = vi
    .spyOn(globalThis, "fetch")
    .mockImplementation(async () => Response.json({ receipt: null }));
  vi.mocked(completePhaseRequest).mockReset().mockResolvedValue({ success: true });
  const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
  const canLeave = () => window.dispatchEvent(new Event("beforeunload", { cancelable: true }));
  try {
    render(
      await StudentLessonPage({
        params: Promise.resolve({ course: "im3", lessonSlug: "module-1-lesson-1" }),
      }),
    );
    for (const example of [7, 8]) {
      fireEvent.click(screen.getByText("Optional question · Example " + example));
      const field = screen.getByLabelText("Answer " + example);
      await waitFor(() => expect(field).toBeEnabled());
      fireEvent.change(field, { target: { value: "0" } });
    }
    fireEvent.change(screen.getByLabelText("Answer 7"), { target: { value: "" } });
    fireEvent.click(screen.getByText("Optional question · Example 8"));
    expect(canLeave()).toBe(false);
    const complete = screen.getByRole("button", { name: "Mark Complete" });
    expect(complete).toBeEnabled();
    fireEvent.click(complete);
    await waitFor(() => expect(confirm).toHaveBeenCalledOnce());
    expect(screen.getByLabelText("Answer 8")).toHaveValue("0");
    const summary = screen.getByRole("button", { name: "Lesson summary" });
    fireEvent.click(summary);
    expect(confirm).toHaveBeenCalledTimes(2);
    expect(canLeave()).toBe(false);
    confirm.mockReturnValueOnce(true);
    fireEvent.click(summary);
    expect(screen.queryByLabelText("Answer 8")).toBeNull();
    expect(canLeave()).toBe(true);
  } finally {
    confirm.mockRestore();
    read.mockRestore();
    vi.mocked(completePhaseRequest).mockReset();
  }
});

it("keeps unsent corrections when a phase completes and discards only the selected draft", async () => {
  const { fetchInternalQuery } = await import("@/lib/convex/server");
  vi.mocked(fetchInternalQuery).mockResolvedValueOnce({
    lessonTitle: "Graphs",
    unitNumber: 1,
    lessonNumber: 1,
    phases: [
      {
        phaseId: "first",
        phaseNumber: 1,
        phaseType: "guided_practice",
        status: "current",
        sections: ["Range", "Domain"].map((label, index) => ({
          id: label,
          sequenceOrder: index + 1,
          sectionType: "activity",
          content: {
            activityId: "activities:" + label,
            componentKey: "lesson-1-1-practice",
            activityProps: { fields: [{ id: "answer", label }] },
          },
        })),
      },
      { phaseId: "second", phaseNumber: 2, phaseType: "learn", status: "available", sections: [] },
    ],
  });
  const receipt = {
    score: 0,
    maxScore: 1,
    answers: { answer: "old" },
    parts: [{ partId: "answer", isCorrect: false }],
  };
  const read = vi
    .spyOn(globalThis, "fetch")
    .mockImplementation(async () => Response.json({ receipt }));
  let finish!: () => void;
  vi.mocked(completePhaseRequest)
    .mockReset()
    .mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finish = () => resolve({ success: true, nextPhaseUnlocked: true });
        }),
    );
  const confirm = vi.spyOn(window, "confirm").mockReturnValueOnce(false).mockReturnValueOnce(true);
  const canLeave = () => window.dispatchEvent(new Event("beforeunload", { cancelable: true }));
  try {
    render(
      await StudentLessonPage({
        params: Promise.resolve({ course: "im3", lessonSlug: "module-1-lesson-1" }),
      }),
    );
    const buttons = await screen.findAllByRole("button", { name: "Correct my answers" });
    expect(buttons).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "Mark Complete" }));
    for (const button of buttons) fireEvent.click(button);
    fireEvent.change(screen.getByLabelText("Range"), { target: { value: "y >= -3" } });
    await act(async () => finish());
    expect(screen.getByLabelText("Range")).toHaveValue("y >= -3");
    expect(canLeave()).toBe(false);
    fireEvent.click(screen.getAllByRole("button", { name: "Discard correction" })[1]);
    expect(screen.getByLabelText("Domain")).toHaveValue("old");
    expect(screen.getByText("Result · Not correct yet")).toHaveFocus();
    expect(canLeave()).toBe(false);
    const next = screen.getByRole("button", { name: "Next" });
    fireEvent.click(next);
    expect(screen.getByLabelText("Range")).toHaveValue("y >= -3");
    fireEvent.click(next);
    expect(confirm).toHaveBeenCalledTimes(2);
    expect(canLeave()).toBe(true);
    expect(screen.queryByLabelText("Range")).toBeNull();
  } finally {
    read.mockRestore();
    confirm.mockRestore();
  }
});

it.each([
  [1, 3, 5, "independent", false],
  [1, 8, 5, "independent", true],
  [4, 4, 1, "independent", true],
  [6, 4, 7, "independent", false],
  [7, 4, 5, "independent", false],
  [8, 2, 1, "independent", false],
  [1, 3, 1, "independent", false],
  [8, 2, 1, "guided", false],
] as const)(
  "shows the credit limit for %i.%i-%i %s when saved, corrected and restored (%s)",
  async (unitNumber, lessonNumber, exampleNumber, mode, practiceOnly) => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    const lessonSlug = `module-${unitNumber}-lesson-${lessonNumber}`;
    const lesson = `${unitNumber}.${lessonNumber}`;
    const fields = [{ id: "sum", label: "Sum" }];
    vi.mocked(fetchInternalQuery).mockResolvedValue(null);
    vi.mocked(fetchInternalQuery).mockResolvedValueOnce({
      lessonTitle: "Practice",
      unitNumber,
      lessonNumber,
      phases: [
        {
          phaseId: "p",
          phaseNumber: 1,
          phaseType: mode + "_practice",
          exampleNumber,
          status: "current",
          sections: [
            {
              id: "s",
              sequenceOrder: 1,
              sectionType: "activity",
              content: {
                activityId: "activities:practice",
                stableActivityId: `math.im3.lesson.${lesson}.example-${exampleNumber}.${mode}`,
                componentKey: "lesson-1-1-practice",
                activityProps: { fields },
              },
            },
          ],
        },
      ],
    });
    const page = await StudentLessonPage({
      params: Promise.resolve({ course: "im3", lessonSlug }),
    });
    expect(page.props.phases[0].sections[0].content.activityProps).toEqual({
      fields,
      lessonUser: "profiles:learner",
      ...(practiceOnly && { practiceOnly: true }),
    });
    const receipt = (score: number) => ({
      score,
      maxScore: 1,
      answers: { sum: String(score) },
      parts: [{ partId: "sum", isCorrect: score === 1 }],
    });
    const read = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({ receipt: null }))
      .mockResolvedValueOnce(Response.json({ receipt: receipt(1) }));
    const save = vi
      .mocked(submitActivity)
      .mockReset()
      .mockResolvedValueOnce({ success: true, submissionId: "first", receipt: receipt(0) })
      .mockResolvedValueOnce({ success: false, error: "offline" })
      .mockResolvedValueOnce({ success: true, submissionId: "second", receipt: receipt(1) });
    const checkScore = async (score: number) => {
      const panel = await screen.findByText(
        score ? "Result · Correct" : "Result · Not correct yet",
      );
      expect(panel).toBeVisible();
      if (practiceOnly) {
        expect(panel).toHaveTextContent(/no automatic mastery credit/i);
        expect(screen.getByText(/no automatic mastery credit/i)).toBeVisible();
      } else {
        expect(screen.queryByText(/no automatic mastery credit/i)).toBeNull();
      }
    };
    try {
      const first = render(page);
      await screen.findByLabelText("Sum", {}, { timeout: 10000 });
      for (const score of [0, 1]) {
        if (score) fireEvent.click(screen.getByRole("button", { name: "Correct my answers" }));
        fireEvent.change(screen.getByLabelText("Sum"), { target: { value: String(score) } });
        if (score) {
          expect(screen.getByRole("button", { name: "Mark Complete" })).toBeDisabled();
          expect(window.dispatchEvent(new Event("beforeunload", { cancelable: true }))).toBe(false);
        }
        fireEvent.click(screen.getByRole("button", { name: "Submit" }));
        if (score) {
          expect(screen.queryByRole("button", { name: "Discard correction" })).toBeNull();
          const retry = await screen.findByRole("button", { name: "Retry submission" });
          expect(screen.getByLabelText("Sum")).toHaveValue("1");
          expect(screen.getByRole("button", { name: "Mark Complete" })).toBeDisabled();
          expect(window.dispatchEvent(new Event("beforeunload", { cancelable: true }))).toBe(false);
          fireEvent.click(retry);
        }
        await checkScore(score);
        expect(window.dispatchEvent(new Event("beforeunload", { cancelable: true }))).toBe(true);
      }
      first.unmount();
      render(page);
      await checkScore(1);
      expect(save).toHaveBeenCalledTimes(3);
      expect(save.mock.calls[1][0].lessonUser).toBe("profiles:learner");
      expect(save.mock.calls[2][0]).toEqual(save.mock.calls[1][0]);
      for (const [, options] of read.mock.calls)
        expect(new Headers(options?.headers).get("x-lesson-user")).toBe("profiles:learner");
    } finally {
      read.mockRestore();
    }
  },
);

it.each([
  ["5.4.example-9.independent", "independent_practice", false, true, false],
  ["5.4.example-9.independent", "independent_practice", false, true, true],
  ["5.4.example-9.independent", "independent_practice", true, false, false],
  ["5.4.example-9.guided", "guided_practice", false, false, false],
  ["5.4.example-8.independent", "independent_practice", false, false, false],
  ["5.3.example-3.independent", "independent_practice", false, false, false],
] as const)(
  "offers matching practice after the saved %s score (%s, stale %s, match %s, unlock %s)",
  async (id, phaseType, stale, matched, unlock) => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    const activityId = "activities:series";
    vi.mocked(fetchInternalQuery).mockResolvedValue(null);
    vi.mocked(fetchInternalQuery).mockResolvedValueOnce({
      lessonTitle: "Geometric series",
      unitNumber: 5,
      lessonNumber: 4,
      phases: [
        ...(unlock
          ? [
              {
                phaseId: "first",
                phaseNumber: 1,
                phaseType: "learn",
                status: "current",
                sections: [],
              },
            ]
          : []),
        {
          phaseId: "p",
          phaseNumber: unlock ? 2 : 1,
          phaseType,
          status: unlock ? "locked" : "current",
          sections: [
            {
              id: "s",
              sequenceOrder: 1,
              sectionType: "activity",
              content: {
                activityId,
                stableActivityId: "math.im3.lesson." + id,
                componentKey: "lesson-1-1-practice",
                activityProps: {
                  fields: [{ id: "sum", label: "Sum" }],
                },
              },
            },
          ],
        },
        ...(unlock
          ? [
              {
                phaseId: "third",
                phaseNumber: 3,
                phaseType: "learn",
                status: "locked",
                sections: [],
              },
            ]
          : []),
      ],
    });
    const read = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      Response.json({
        receipt: {
          score: 1,
          maxScore: 1,
          parts: [{ partId: "sum", isCorrect: true }],
          answers: { sum: "36" },
          ...(stale ? { readOnly: true } : {}),
        },
      }),
    );
    try {
      render(
        await StudentLessonPage({
          params: Promise.resolve({ course: "im3", lessonSlug: "module-5-lesson-4" }),
        }),
      );
      if (unlock) {
        expect(read).not.toHaveBeenCalled();
        vi.mocked(completePhaseRequest).mockResolvedValueOnce({
          success: true,
          nextPhaseUnlocked: true,
        });
        fireEvent.click(screen.getByRole("button", { name: "Mark Complete" }));
      }
      await screen.findByText("Result · Correct", {}, { timeout: 10000 });
      const button = screen.queryByRole("button", { name: /Practice this step/ });
      expect(Boolean(button)).toBe(matched);
      if (!matched) return;
      const check = lessonChecks["5.4"][1];
      expect(button).toHaveTextContent(check.title);
      const summary = document.getElementById("optional-practice-2")!;
      fireEvent.click(button!);
      expect(summary).toHaveFocus();
      const link = screen.getByRole("link", { name: "Return to the exercise" });
      const target = document.getElementById(link.getAttribute("href")!.slice(1));
      expect(target).toBe(screen.getByText("Result · Correct").closest("form"));
      expect(target).toHaveAttribute("tabindex", "-1");
      expect(summary.closest("details")).toHaveAttribute("open");
      const prompt = screen.getByText(/for integers k = 3 through 6/, { selector: "legend" });
      expect(prompt).toBeVisible();
      expect(prompt).toHaveTextContent("Sum 3 ×");
      expect(prompt.querySelector("annotation")).toHaveTextContent("2^{k − 1}");
      expect(screen.queryByText(/Teacher recommendation/)).toBeNull();
      expect(read).toHaveBeenCalledOnce();
      expect(screen.getByLabelText("Sum")).toHaveValue("36");
      if (unlock) {
        vi.mocked(completePhaseRequest).mockResolvedValueOnce({
          success: true,
          nextPhaseUnlocked: true,
        });
        fireEvent.click(screen.getByRole("button", { name: "Mark Complete" }));
        await waitFor(() =>
          expect(screen.queryByRole("link", { name: "Return to the exercise" })).toBeNull(),
        );
        expect(document.getElementById(target!.id)).toBeNull();
      }
    } finally {
      read.mockRestore();
    }
  },
);

it.each([
  ["1.4", 7, 7, 1, false],
  ["1.4", 7, 8, 1, false],
  ["1.4", 7, 9, 1, false],
  ["1.4", 6, 6, 0, false], // A repeated real root does not require imaginary factors.
  ["2.1", 1, 1, 1, false],
  ["2.1", 1, 7, 1, false],
  ["2.1", 1, 8, 1, false],
  ["2.1", 2, 9, 0, false], // The pressure model asks for domains and a graph.
  ["1.5", 8, 15, 1, false],
  ["1.5", 8, 8, 2, false, ["positive-branch"]],
  ["1.5", 8, 15, 2, false, ["negative-branch"]],
  ["1.5", 8, 16, 2, false, ["positive-branch", "negative-branch"]],
  ["1.5", 8, 15, 1, false, ["squared-form", "positive-branch"]],
  ["1.5", 8, 16, 1, false, ["radicand", "negative-branch"]],
  ["1.5", 8, 15, 0, true, ["negative-branch"]],
  ["8.1", 2, 8, 2, false],
  ["8.1", 3, 10, 1, false],
  ["7.4", 4, 11, 1, false],
  ["7.4", 4, 11, 0, true],
  ["8.1", 3, 8, 0, false], // Example 8 belongs to Example 2.
  ["1.5", 4, 12, 0, false], // No check covers the parent exercise.
] as const)(
  "matches IM3 %s phase example %i, scored Example %i, to check %i (stale %s)",
  async (lesson, parent, example, checkNumber, stale, errors?: readonly string[]) => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    const [unitNumber, lessonNumber] = lesson.split(".").map(Number);
    const ids = errors
      ? [
          "normalized",
          "square-term",
          "squared-form",
          "real-part",
          "radicand",
          "positive-branch",
          "negative-branch",
        ]
      : ["answer"];
    const missed = new Set<string>(errors ?? ids);
    const parts = ids.map((partId) => ({ partId, isCorrect: !missed.has(partId) }));
    const points = parts.filter((part) => part.isCorrect).length;
    vi.mocked(fetchInternalQuery).mockResolvedValueOnce({
      lessonTitle: "Practice",
      unitNumber,
      lessonNumber,
      phases: [
        {
          phaseId: "p",
          phaseNumber: 1,
          phaseType: "independent_practice",
          exampleNumber: parent,
          status: "completed",
          sections: [...new Set([parent, example])].map((n, i) => ({
            id: "section-" + n,
            sequenceOrder: i + 1,
            sectionType: "activity",
            content: {
              activityId: "question-" + n,
              stableActivityId: `math.im3.lesson.${lesson}.example-${n}.independent`,
              componentKey: "lesson-1-1-practice",
              activityProps: { fields: ids.map((id) => ({ id, label: id + " " + n })) },
            },
          })),
        },
      ],
    });
    vi.mocked(fetchInternalQuery).mockResolvedValueOnce(null);
    const read = vi.spyOn(globalThis, "fetch").mockImplementation(async (url) => {
      const receipt = {
        score: points,
        maxScore: ids.length,
        parts,
        answers: Object.fromEntries(ids.map((id) => [id, "17"])),
        ...(stale && { readOnly: true }),
      };
      return Response.json({
        receipt: String(url).endsWith("question-" + example) ? receipt : null,
      });
    });
    try {
      const lessonSlug = `module-${unitNumber}-lesson-${lessonNumber}`;
      render(
        await StudentLessonPage({
          params: Promise.resolve({ course: "im3", lessonSlug }),
          searchParams: Promise.resolve({ review: String(example) }),
        }),
      );
      const score = await screen.findByText(
        `Result · ${outcomeText(points, ids.length)}`,
        {},
        { timeout: 10000 },
      );
      const form = score.closest("form")!;
      const button = within(form).queryByRole("button", { name: /Practice this step/ });
      if (!checkNumber) {
        expect(button).toBeNull();
        return;
      }
      expect(score).toBeVisible();
      // Example 10 has an optional check, but its answers do not prove a single skill.
      if (lesson === "8.1" && example === 10)
        expect(score).toHaveTextContent(/no automatic mastery credit/i);
      expect(button).toHaveTextContent(lessonChecks[lesson][checkNumber - 1].title);
      fireEvent.click(button!);
      expect(document.getElementById("optional-practice-" + checkNumber)).toHaveFocus();
      const back = screen.getByRole("link", { name: "Return to the exercise" });
      expect(back).toHaveAttribute("href", "#exercise-question-" + example);
      expect(document.getElementById(back.getAttribute("href")!.slice(1))).toBe(form);
      for (const id of ids)
        expect(within(form).getByLabelText(id + " " + example)).toHaveValue("17");
    } finally {
      read.mockRestore();
    }
  },
);

it("restores optional skips after closing a gap without skipping required work", async () => {
  const { fetchInternalQuery } = await import("@/lib/convex/server");
  const phases = ["explore", "assessment", "learn", "discourse", "reflection"].map(
    (phaseType, index) => ({ _id: String(index), phaseType, phaseNumber: index + 1 }),
  );
  const progressRows = phases.map(({ _id, phaseType }) => ({
    phaseId: _id,
    status: phaseType === "learn" ? ("completed" as const) : ("skipped" as const),
  }));
  const saved = buildLessonPhaseProgress({ phases, progressRows });
  expect(saved.map((p) => p.status)).toEqual([
    "skipped",
    "available",
    "completed",
    "locked",
    "locked",
  ]);
  vi.mocked(fetchInternalQuery)
    .mockResolvedValueOnce({
      lessonTitle: "Lesson",
      unitNumber: 1,
      lessonNumber: 4,
      phases: saved.map((p) => ({ ...p, sections: [] })),
    })
    .mockResolvedValueOnce(null);
  vi.mocked(completePhaseRequest)
    .mockResolvedValueOnce({ success: true, nextPhaseUnlocked: true })
    .mockResolvedValueOnce({ success: true, nextPhaseUnlocked: true });
  render(
    await StudentLessonPage({
      params: Promise.resolve({ course: "im3", lessonSlug: "module-1-lesson-4" }),
    }),
  );
  for (const phaseNumber of [2, 5]) {
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Mark Complete" }));
    });
    expect(completePhaseRequest).toHaveBeenLastCalledWith(expect.objectContaining({ phaseNumber }));
  }
  expect(screen.getByText("3 / 5 phases completed")).toBeVisible();
  expect(screen.getByText("2 optional phases skipped")).toBeVisible();
});

it("links the completed lesson to the next published unit using the returned slug", async () => {
  const { fetchInternalQuery } = await import("@/lib/convex/server");
  vi.mocked(fetchInternalQuery)
    .mockResolvedValueOnce({
      lessonTitle: "Last in Unit 1",
      unitNumber: 1,
      lessonNumber: 8,
      phases: [
        { phaseId: "last", phaseNumber: 1, phaseType: "learn", status: "available", sections: [] },
      ],
    })
    .mockResolvedValueOnce({ slug: "new-unit", number: "2.1", title: "Polynomial Functions" });
  vi.mocked(completePhaseRequest).mockResolvedValueOnce({ success: true, nextPhaseUnlocked: true });
  render(
    await StudentLessonPage({
      params: Promise.resolve({ course: "im3", lessonSlug: "final-lesson" }),
    }),
  );
  fireEvent.click(screen.getByRole("button", { name: "Mark Complete" }));
  expect(
    await screen.findByRole("link", { name: "Next lesson: 2.1 Polynomial Functions" }),
  ).toHaveAttribute("href", "/student/im3/lesson/new-unit");
  expect(fetchInternalQuery).toHaveBeenCalledWith("getNextLesson", {
    courseKey: "im3",
    userId: "profiles:learner",
    unitNumber: 1,
    lessonNumber: 8,
  });
});

it("keeps the saved lesson and dashboard exit if the next lesson cannot load", async () => {
  const { fetchInternalQuery } = await import("@/lib/convex/server");
  const params = Promise.resolve({ course: "im3", lessonSlug: "module-1-lesson-4" });
  vi.mocked(fetchInternalQuery)
    .mockReset()
    .mockResolvedValueOnce({
      lessonTitle: "Solving equations",
      unitNumber: 1,
      lessonNumber: 4,
      phases: [
        { phaseId: "last", phaseNumber: 1, phaseType: "learn", status: "completed", sections: [] },
      ],
    })
    .mockRejectedValueOnce(new Error("Next lesson unavailable"));
  render(await StudentLessonPage({ params }));
  fireEvent.click(screen.getByRole("button", { name: "Lesson summary" }));
  expect(screen.getByText("1 / 1 phases completed")).toBeVisible();
  expect(screen.getByRole("link", { name: "Back to dashboard" })).toHaveAttribute(
    "href",
    "/student/dashboard?course=im3",
  );
  expect(screen.queryByRole("link", { name: /next lesson/i })).toBeNull();
  expect(fetchInternalQuery).toHaveBeenCalledTimes(2);
});

it("still reports a failure to load the current lesson", async () => {
  const { fetchInternalQuery } = await import("@/lib/convex/server");
  vi.mocked(fetchInternalQuery)
    .mockReset()
    .mockRejectedValueOnce(new Error("Current lesson unavailable"));
  await expect(
    StudentLessonPage({
      params: Promise.resolve({ course: "im3", lessonSlug: "module-1-lesson-4" }),
    }),
  ).rejects.toThrow("Current lesson unavailable");
  expect(fetchInternalQuery).toHaveBeenCalledTimes(1);
});

vi.mock("@/lib/courses/catalog", () => import("@/__tests__/fixtures/course-catalog"));
