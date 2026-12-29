import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LessonRenderer, type LessonPhase } from "@/components/lesson/LessonRenderer";
import { lesson21Examples } from "@/curriculum/im3/lesson-2-1-revised";
import { publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { completePhaseRequest, skipPhaseRequest } from "@/lib/phase-completion/client";

vi.mock("@/components/student/LessonChatbot", () => ({ LessonChatbot: () => null }));
vi.mock("@/lib/phase-completion/client", () => ({
  completePhaseRequest: vi.fn(),
  skipPhaseRequest: vi.fn(),
}));

const explore: LessonPhase = {
  phaseId: "explore",
  phaseNumber: 1,
  phaseType: "explore",
  title: "Explore",
  sections: [
    {
      id: "graph",
      sequenceOrder: 1,
      sectionType: "activity",
      content: {
        activityId: "power-graph",
        componentKey: "graphing-explorer",
        activityProps: { equation: "y = x^3" },
      },
    },
  ],
  status: "available",
  completed: false,
};

const vocabulary: LessonPhase = {
  phaseId: "vocabulary",
  phaseNumber: 2,
  phaseType: "vocabulary",
  title: "Vocabulary",
  sections: [
    {
      id: "terms",
      sequenceOrder: 1,
      sectionType: "text",
      content: { markdown: "Power function and degree" },
    },
  ],
  status: "locked",
  completed: false,
};

function lesson(phases: LessonPhase[]) {
  return (
    <LessonRenderer
      lessonId="module-2-lesson-1"
      lessonTitle="Polynomial Functions"
      moduleLabel="Unit 2"
      lessonNumber={1}
      phases={phases}
      mode="practice"
    />
  );
}

it.each(["guided", "independent"] as const)(
  "opens the matching example from a saved %s mistake and restores the answer on return",
  async (mode) => {
    const example = lesson21Examples[0];
    const worked: LessonPhase = {
      phaseId: "worked",
      phaseNumber: 1,
      phaseType: "worked_example",
      exampleNumber: example.number,
      title: "Worked Example 1",
      sections: [
        {
          id: "method",
          sequenceOrder: 1,
          sectionType: "text",
          content: { markdown: example.worked },
        },
      ],
      status: "completed",
      completed: true,
    };
    const practice: LessonPhase = {
      ...worked,
      phaseId: mode,
      title: mode === "guided" ? "Guided Example 1" : "Independent Example 1",
      phaseNumber: 2,
      phaseType: mode === "guided" ? "guided_practice" : "independent_practice",
      status: "current",
      completed: false,
      sections: [
        {
          id: "power",
          sequenceOrder: 1,
          sectionType: "activity",
          content: {
            activityId: mode,
            componentKey: "lesson-1-1-practice",
            activityProps: publicLesson11Practice(example[mode]),
          },
        },
      ],
    };
    const load = vi.spyOn(globalThis, "fetch").mockImplementation(async () =>
      Response.json({
        receipt: {
          answers: { degree: "7" },
          parts: [{ partId: "degree", isCorrect: false }],
          score: 0,
          maxScore: 1,
        },
      }),
    );
    try {
      const { rerender } = render(lesson([worked, practice]));
      const action = { name: "See the matching worked example" };
      await screen.findByRole("button", { name: "Correct my answers" }, { timeout: 4000 });
      expect(screen.queryByRole("button", action)).toBeVisible();
      fireEvent.click(screen.getByRole("button", action));
      expect(document.getElementById("lesson-work")).toHaveFocus();
      expect(screen.getByRole("button", { name: /^Phase 1:/ })).toHaveAttribute(
        "aria-current",
        "step",
      );
      fireEvent.click(screen.getByRole("button", { name: /^Phase 2:/ }));
      expect(await screen.findByDisplayValue("7")).toBeVisible();
      expect(load.mock.calls).toEqual(Array(2).fill(["/api/activities/submit?activityId=" + mode]));
      rerender(lesson([{ ...worked, exampleNumber: 2 }, practice]));
      expect(screen.queryByRole("button", action)).toBeNull();
      rerender(lesson([{ ...worked, status: "locked", completed: false }, practice]));
      expect(screen.queryByRole("button", action)).toBeNull();
      if (mode === "independent") {
        // The optional question numbered 7 shares a phase with Example 1.
        rerender(
          lesson([
            worked,
            {
              ...practice,
              sections: practice.sections.map((section) => ({
                ...section,
                optionalExample: 7,
                openExample: true,
              })),
            },
          ]),
        );
        await screen.findByRole("button", { name: "Correct my answers" });
        expect(screen.queryByRole("button", action)).toBeNull();
      }
    } finally {
      load.mockRestore();
    }
  },
);

describe("Explore phase progress", () => {
  beforeEach(() => {
    vi.mocked(completePhaseRequest).mockReset();
    vi.mocked(skipPhaseRequest).mockReset();
  });

  it("completes an ungraded graph exploration and opens the next phase", async () => {
    vi.mocked(completePhaseRequest).mockResolvedValue({ success: true, nextPhaseUnlocked: true });
    render(lesson([explore, vocabulary]));

    await screen.findByRole("heading", { name: "Parameter Controls" }, { timeout: 3000 });
    expect(screen.queryByRole("button", { name: /submit/i })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /vocabulary/i })).toBeDisabled();

    const complete = screen.getByRole("button", { name: "Mark Complete" });
    expect(complete).toBeEnabled();
    fireEvent.click(complete);
    expect(completePhaseRequest).toHaveBeenCalledOnce();
    expect(completePhaseRequest).toHaveBeenCalledWith(
      expect.objectContaining({ lessonId: "module-2-lesson-1", phaseNumber: 1 }),
    );
    expect(await screen.findByText("Power function and degree")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Mark Complete" })).toBeEnabled();
  });

  it.each(["Mark Complete", "Skip"])(
    "opens the next unfinished phase past a completed phase after %s",
    async (action) => {
      vi.mocked(completePhaseRequest).mockResolvedValue({ success: true, nextPhaseUnlocked: true });
      vi.mocked(skipPhaseRequest).mockResolvedValue({ success: true, nextPhaseUnlocked: true });
      render(
        lesson([
          explore,
          { ...vocabulary, status: "completed", completed: true },
          { ...vocabulary, phaseId: "learn", phaseNumber: 3, phaseType: "learn", title: "Learn" },
          { ...vocabulary, phaseId: "later", phaseNumber: 4, title: "Later" },
        ]),
      );
      const learn = screen.getByRole("button", { name: /^Phase 3:/ });
      expect(learn).toBeDisabled();
      fireEvent.click(screen.getByRole("button", { name: action }));
      await waitFor(() => expect(learn).toHaveAttribute("aria-current", "step"));
      expect(learn).toBeEnabled();
      expect(document.getElementById("lesson-work")).toHaveFocus();
      fireEvent.click(screen.getByRole("button", { name: /^Phase 2:/ }));
      const next = screen.getByRole("button", { name: "Next" });
      expect(next).toBeEnabled();
      fireEvent.click(next);
      expect(learn).toHaveAttribute("aria-current", "step");
      expect(screen.getByRole("button", { name: /^Phase 4:/ })).toBeDisabled();
      expect(completePhaseRequest).toHaveBeenCalledTimes(action === "Skip" ? 0 : 1);
      expect(skipPhaseRequest).toHaveBeenCalledTimes(action === "Skip" ? 1 : 0);
    },
  );

  it("allows skip with unfinished activity and restores the next phase after reload", async () => {
    vi.mocked(skipPhaseRequest).mockResolvedValue({ success: true, nextPhaseUnlocked: true });
    const discussion: LessonPhase = {
      ...explore,
      phaseType: "discourse",
      title: "Discourse",
    };
    const { unmount } = render(lesson([discussion, vocabulary]));

    expect(screen.getByRole("button", { name: "Mark Complete" })).toBeDisabled();
    const skip = screen.getByRole("button", { name: "Skip" });
    expect(skip).toBeEnabled();
    fireEvent.click(skip);
    expect(skipPhaseRequest).toHaveBeenCalledOnce();
    expect(completePhaseRequest).not.toHaveBeenCalled();
    expect(await screen.findByText("Power function and degree")).toBeInTheDocument();

    unmount();
    render(
      lesson([
        { ...discussion, status: "skipped" },
        { ...vocabulary, status: "available" },
      ]),
    );
    await waitFor(() => expect(screen.getByText("Power function and degree")).toBeInTheDocument());
    expect(screen.getByRole("button", { name: "Mark Complete" })).toBeEnabled();
  });

  it("keeps both actions disabled if the server reports no available phase", () => {
    render(lesson([{ ...explore, status: "locked" }]));

    expect(screen.getByRole("button", { name: "Mark Complete" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Skip" })).toBeDisabled();
  });
});
