import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import StudentLessonPage from "@/app/student/lesson/[lessonSlug]/page";
import { lessonChecks } from "@/lib/lesson-checks";
import { submitActivity } from "@/lib/activities/submission";
import { completePhaseRequest } from "@/lib/phase-completion/client";

vi.mock("@/components/textbook/LessonPageLayout", () => ({
  LessonPageLayout: ({ children }: { children: ReactNode }) => <main>{children}</main>,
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
  internal: {
    student: { getLessonProgress: "getLessonProgress", getNextLesson: "getNextLesson" },
  },
}));

// Each query gets its own result. The next lesson of a lesson has none.
async function mockQueryResults(progress: unknown) {
  const { fetchInternalQuery } = await import("@/lib/convex/server");
  vi.mocked(fetchInternalQuery).mockImplementation(async (query) =>
    query === "getNextLesson" ? null : progress,
  );
}

async function renderReload(componentKey: "step-by-step-solver" | "comprehension-quiz", score = 2) {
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
  await mockQueryResults({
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
  render(await StudentLessonPage({ params: Promise.resolve({ lessonSlug }) }));
  return { lessonSlug, componentKey };
}

describe("reload with a saved activity", () => {
  it("shows an unavailable activity instead of completing a section with no activity ID", async () => {
    await mockQueryResults({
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
      await StudentLessonPage({ params: Promise.resolve({ lessonSlug: "module-1-lesson-4" }) }),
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
    expect(screen.getByText(/Saved score 1 of 2/)).toBeInTheDocument();
    expect(screen.queryByText(/100%/)).not.toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Hyperbola" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    fireEvent.click(submit);
    expect(await screen.findByText(/All 2 answers are right/)).toBeVisible();
    expect(save).toHaveBeenCalledTimes(2);
    expect(save.mock.calls[1][0].idempotencyKey).toBe(save.mock.calls[0][0].idempotencyKey);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.queryByText(/Saved score 1 of 2/)).not.toBeInTheDocument();
  });
  it.each(["step-by-step-solver", "comprehension-quiz"] as const)(
    "enables phase completion and prevents resubmitting the restored %s",
    async (componentKey) => {
      vi.mocked(completePhaseRequest).mockReset();
      vi.mocked(completePhaseRequest).mockResolvedValue({ success: true, nextPhaseUnlocked: true });
      const { lessonSlug } = await renderReload(componentKey);
      expect(screen.getByText("Read the lesson example.")).toBeInTheDocument();
      expect(screen.getByText("Saved score 2 of 2.")).toBeInTheDocument();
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
      expect(screen.queryByText("Saved score 2 of 2.")).not.toBeInTheDocument();
    },
  );
  it.each(["step-by-step-solver", "comprehension-quiz"] as const)(
    "shows a saved imperfect grade and offers a new attempt for %s without submitting",
    async (componentKey) => {
      vi.mocked(submitActivity).mockReset();
      const score = componentKey === "step-by-step-solver" ? 1 : 0;
      await renderReload(componentKey, score);
      expect(screen.getByText(new RegExp("Saved score " + score + " of 2"))).toBeInTheDocument();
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
    await mockQueryResults({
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
    render(await StudentLessonPage({ params: Promise.resolve({ lessonSlug: "lesson-alias" }) }));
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

it.each(
  [
    [],
    [{ phaseId: "hidden", phaseNumber: 1, phaseType: "explore", status: "locked", sections: [] }],
  ].map((phases) => ({ phases })),
)("hides checks if the lesson has no accessible phase", async ({ phases }) => {
  await mockQueryResults({
    lessonTitle: "Lesson",
    unitNumber: 1,
    lessonNumber: 1,
    phases,
  });
  render(await StudentLessonPage({ params: Promise.resolve({ lessonSlug: "module-1-lesson-1" }) }));
  expect(screen.queryByRole("region", { name: "Optional practice" })).toBeNull();
});

it.each([
  ["5.4.example-9.independent", "independent_practice", false, true],
  ["5.4.example-9.independent", "independent_practice", true, false],
  ["5.4.example-9.guided", "guided_practice", false, false],
  ["5.4.example-8.independent", "independent_practice", false, false],
  ["5.3.example-3.independent", "independent_practice", false, false],
] as const)(
  "offers matching practice after the saved %s score (%s, stale %s)",
  async (id, phaseType, stale, matched) => {
    const activityId = "activities:series";
    await mockQueryResults({
      lessonTitle: "Geometric series",
      unitNumber: 5,
      lessonNumber: 4,
      phases: [
        {
          phaseId: "p",
          phaseNumber: 1,
          phaseType,
          status: "current",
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
        await StudentLessonPage({ params: Promise.resolve({ lessonSlug: "module-5-lesson-4" }) }),
      );
      await screen.findByText("Score 1 of 1", {}, { timeout: 10000 });
      const button = screen.queryByRole("button", { name: /Practice this step/ });
      expect(Boolean(button)).toBe(matched);
      if (!matched) return;
      const check = lessonChecks["5.4"][1];
      expect(button).toHaveTextContent(check.title);
      const summary = document.getElementById("optional-practice-2")!;
      fireEvent.click(button!);
      expect(summary).toHaveFocus();
      expect(summary.closest("details")).toHaveAttribute("open");
      expect(screen.getByText(check.entry.prompt)).toBeVisible();
      expect(screen.queryByText(/Teacher recommendation/)).toBeNull();
      expect(read).toHaveBeenCalledOnce();
      expect(screen.getByLabelText("Sum")).toHaveValue("36");
    } finally {
      read.mockRestore();
    }
  },
);

// A locked independent practice phase keeps its optional practice link.
// The page reads the props of the element that it returns.
it("gives a locked independent practice phase its optionalCheck", async () => {
  const lesson = "5.4";
  const [unitNumber, lessonNumber] = lesson.split(".").map(Number);
  const checkIndex = 1;
  const example = 9;
  await mockQueryResults({
    lessonTitle: "Geometric series",
    unitNumber,
    lessonNumber,
    phases: [
      {
        phaseId: "practice",
        phaseNumber: 1,
        phaseType: "independent_practice",
        status: "locked",
        sections: [
          {
            id: "s",
            sequenceOrder: 1,
            sectionType: "activity",
            content: {
              activityId: "activities:series",
              stableActivityId: `math.im3.lesson.${lesson}.example-${example}.independent`,
              componentKey: "lesson-1-1-practice",
              activityProps: { fields: [{ id: "sum", label: "Sum" }] },
            },
          },
        ],
      },
    ],
  });

  const element = await StudentLessonPage({
    params: Promise.resolve({ lessonSlug: "module-5-lesson-4" }),
  });
  const section = element.props.phases[0].sections[0];
  expect(section.content.activityProps.optionalCheck).toEqual({
    number: checkIndex + 1,
    title: lessonChecks[lesson][checkIndex].title,
  });
});
