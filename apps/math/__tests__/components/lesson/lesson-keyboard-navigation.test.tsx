import { describe, it, expect, vi } from "vitest";
import { render, screen, within, fireEvent } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import userEvent from "@testing-library/user-event";
import { LessonRenderer, type LessonRendererProps } from "@/components/lesson/LessonRenderer";
import { completePhaseRequest, skipPhaseRequest } from "@/lib/phase-completion/client";
import { lessonChecks } from "@/lib/lesson-checks";
import { LessonCompleteScreen } from "@/components/lesson/LessonCompleteScreen";
import type { PhaseSection } from "@/components/lesson/PhaseRenderer";

// Mock heavy sub-components that would otherwise require dynamic imports
vi.mock("@/components/lesson/PhaseRenderer", () => ({
  PhaseRenderer: ({ phaseType, sections }: { phaseType: string; sections: unknown[] }) => (
    <div
      data-testid="phase-renderer"
      data-phase-type={phaseType}
      data-section-count={sections.length}
    />
  ),
}));

vi.mock("@/components/student/LessonChatbot", () => ({
  LessonChatbot: () => null,
}));

vi.mock("@/lib/phase-completion/client", () => ({
  completePhaseRequest: vi.fn(),
  skipPhaseRequest: vi.fn(),
}));

const textSection: PhaseSection = {
  id: "s1",
  sequenceOrder: 1,
  sectionType: "text",
  content: { markdown: "Content" },
};

const defaultProps: LessonRendererProps = {
  lessonId: "lesson-1",
  lessonTitle: "Introduction to Linear Functions",
  moduleLabel: "Module 1",
  lessonNumber: 1,
  phases: [
    {
      phaseId: "p1",
      phaseNumber: 1,
      phaseType: "explore",
      title: "Explore",
      sections: [textSection],
      status: "current",
      completed: false,
    },
    {
      phaseId: "p2",
      phaseNumber: 2,
      phaseType: "learn",
      title: "Learn",
      sections: [],
      status: "available",
      completed: false,
    },
    {
      phaseId: "p3",
      phaseNumber: 3,
      phaseType: "worked_example",
      title: "Example",
      sections: [],
      status: "locked",
      completed: false,
    },
  ],
  mode: "practice",
};

describe("Lesson Page Keyboard Navigation", () => {
  it("names each example once and keeps the lesson work before optional practice", async () => {
    const user = userEvent.setup();
    const phases: LessonRendererProps["phases"] = [
      {
        ...defaultProps.phases[0],
        title: "Explore power functions",
        status: "completed",
        completed: true,
      },
      {
        ...defaultProps.phases[1],
        phaseType: "worked_example",
        exampleNumber: 3,
        title: "Worked Example 3",
        status: "completed",
        completed: true,
      },
      {
        ...defaultProps.phases[2],
        phaseType: "guided_practice",
        exampleNumber: 3,
        title: "Guided Example 3",
        status: "current",
      },
      {
        ...defaultProps.phases[2],
        phaseId: "p4",
        phaseNumber: 4,
        phaseType: "independent_practice",
        exampleNumber: 3,
        title: "Independent Example 3",
      },
      {
        ...defaultProps.phases[2],
        phaseId: "p5",
        phaseNumber: 5,
        exampleNumber: 4,
        title: "Worked Example 4",
      },
    ];
    render(<LessonRenderer {...defaultProps} phases={phases} checks={lessonChecks["1.5"]} />);
    const outline = within(screen.getByRole("navigation", { name: "Lesson outline" }));
    expect(outline.getAllByRole("button")).toHaveLength(5);
    expect(outline.getByText("Explore power functions")).toBeVisible();
    expect(outline.getByRole("heading", { name: "Example 3" })).toBeVisible();
    expect(outline.getByRole("heading", { name: "Example 4" })).toBeVisible();
    expect(outline.getByRole("button", { current: "step" })).toHaveAccessibleName(
      "Phase 3: Example 3, Try together (current)",
    );
    expect(outline.getByRole("button", { name: "Phase 4: Example 3, Try alone" })).toBeDisabled();
    expect(screen.getByText("Phase 3 of 5")).toBeVisible();
    const optional = screen.getByRole("region", { name: "Optional practice" });
    expect(document.getElementById("lesson-work")?.compareDocumentPosition(optional)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    const toggle = screen.getByRole("button", { name: "Toggle phases navigation" });
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    await user.click(outline.getByRole("button", { name: "Phase 2: Example 3, See (completed)" }));
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("region", { name: "Lesson content" })).toHaveFocus();
    expect(screen.getByText("Phase 2 of 5")).toBeVisible();
    expect(screen.getByRole("region", { name: "Optional practice" })).toBe(optional);
  });

  describe("Tab order through lesson shell", () => {
    it("reaches the skip link, dashboard and mobile sidebar toggle in order", async () => {
      const user = userEvent.setup();
      render(<LessonRenderer {...defaultProps} courseKey="im3" />);

      await user.tab();
      const skipLink = screen.getByRole("link", { name: /skip to main content/i });
      expect(skipLink).toHaveFocus();

      await user.tab();
      expect(screen.getByRole("link", { name: "Dashboard" })).toHaveFocus();
      expect(document.activeElement).toHaveAttribute("href", "/student/dashboard?course=im3");
      await user.tab();
      const toggle = screen.getByRole("button", { name: /toggle phases navigation/i });
      expect(toggle).toHaveFocus();
    });

    it("cycles through outline buttons and reaches Mark Complete", async () => {
      const user = userEvent.setup();
      render(<LessonRenderer {...defaultProps} />);

      // Tab past skip link
      await user.tab();
      expect(document.activeElement).toHaveAttribute("href", "#main");

      await user.tab();
      expect(document.activeElement).toHaveAttribute("href", "/student/dashboard");

      // Tab to toggle
      await user.tab();
      expect(document.activeElement).toHaveAttribute("aria-label", "Toggle phases navigation");

      // The sidebar has two available phases.
      await user.tab();
      expect(document.activeElement).toHaveAttribute("aria-current", "step");
      await user.tab();
      expect(document.activeElement).toHaveAttribute("aria-label", "Phase 2: Learn");

      // Mark Complete button
      await user.tab();
      expect(document.activeElement).toHaveTextContent(/mark complete/i);
    });

    it("reaches Skip button when phase is skippable", async () => {
      const user = userEvent.setup();
      render(<LessonRenderer {...defaultProps} />);

      // Tab past the header, outline, and Mark Complete
      await user.tab(); // skip link
      await user.tab(); // dashboard
      await user.tab(); // toggle
      await user.tab(); // sidebar P1
      await user.tab(); // sidebar P2
      await user.tab(); // Mark Complete
      await user.tab(); // Skip

      expect(document.activeElement).toHaveTextContent(/skip/i);
    });

    it("does not show Skip button for non-skippable phases", () => {
      const props: LessonRendererProps = {
        ...defaultProps,
        phases: [
          {
            phaseId: "p1",
            phaseNumber: 1,
            phaseType: "learn",
            title: "Learn",
            sections: [],
            status: "current",
            completed: false,
          },
        ],
      };
      render(<LessonRenderer {...props} />);

      const skipButton = screen.queryByRole("button", { name: /^skip$/i });
      expect(skipButton).not.toBeInTheDocument();
    });
  });

  describe("Shift+Tab reverse navigation", () => {
    it("reverses through interactive elements in reverse order", async () => {
      const user = userEvent.setup();
      render(<LessonRenderer {...defaultProps} />);

      // Tab forward to Skip (last interactive element in normal flow)
      await user.tab(); // skip link
      await user.tab(); // dashboard
      await user.tab(); // toggle
      await user.tab(); // sidebar P1
      await user.tab(); // sidebar P2
      await user.tab(); // Mark Complete
      await user.tab(); // Skip

      expect(document.activeElement).toHaveTextContent(/skip/i);

      // Shift+Tab backwards
      await user.tab({ shift: true });
      expect(document.activeElement).toHaveTextContent(/mark complete/i);

      await user.tab({ shift: true });
      expect(document.activeElement).toHaveAttribute("aria-label", "Phase 2: Learn");

      await user.tab({ shift: true });
      expect(document.activeElement).toHaveAttribute("aria-current", "step");
      await user.tab({ shift: true });
      expect(document.activeElement).toHaveAttribute("aria-label", "Toggle phases navigation");

      await user.tab({ shift: true });
      expect(document.activeElement).toHaveAttribute("href", "/student/dashboard");
      await user.tab({ shift: true });
      expect(document.activeElement).toHaveAttribute("href", "#main");
    });
  });

  describe("lesson complete screen keyboard access", () => {
    it("reaches the next lesson and dashboard when a lesson is complete", async () => {
      const user = userEvent.setup();
      render(
        <LessonCompleteScreen
          lessonTitle="Test Lesson"
          lessonNumber={1}
          phasesCompleted={3}
          totalPhases={3}
          nextLesson={{ number: "1.2", title: "Rates", slug: "module-1-lesson-2" }}
        />,
      );

      await user.tab();
      expect(screen.getByRole("link", { name: /next lesson/i })).toHaveFocus();
      await user.tab();
      expect(screen.getByRole("link", { name: "Back to dashboard" })).toHaveFocus();
    });
  });

  describe("focus indicators", () => {
    it("mobile toggle button has visible focus indicator classes", () => {
      render(<LessonRenderer {...defaultProps} />);
      const toggle = screen.getByRole("button", { name: /toggle phases navigation/i });
      // Should have focus-visible ring styles for keyboard accessibility
      expect(toggle.className).toMatch(/focus-visible:/);
    });

    it("outline buttons have visible focus indicator classes", () => {
      render(<LessonRenderer {...defaultProps} />);
      const buttons = screen.getAllByRole("button", { name: /phase 1: explore/i });
      expect(buttons).toHaveLength(1);
      // Should use focus-visible (not focus) so indicator only shows for keyboard
      expect(buttons[0].className).toMatch(/focus-visible:/);
    });
  });
});

describe("Lesson progress after a save", () => {
  const locked = defaultProps.phases.map((p, i) => (i ? { ...p, status: "locked" as const } : p));
  const phase = (n: number) =>
    within(screen.getByRole("navigation", { name: "Lesson outline" })).getByRole("button", {
      name: new RegExp("Phase " + n + ":"),
    });

  it("shows saved progress on reload and enables the outline only after hydration", () => {
    const lesson = (
      <LessonRenderer
        {...defaultProps}
        phases={[
          { ...locked[0], status: "completed", completed: true },
          { ...locked[1], status: "current" },
          locked[2],
        ]}
      />
    );
    const container = document.createElement("div");
    container.innerHTML = renderToString(lesson);
    const view = within(container);
    const toggle = view.getByRole("button", { name: "Toggle phases navigation" });
    const [first, current, lockedPhase] = within(
      view.getByRole("navigation", { name: "Lesson outline" }),
    ).getAllByRole("button");
    expect(view.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "33");
    expect(first).toHaveAttribute("data-completed", "true");
    expect(current).toHaveAttribute("aria-current", "step");
    expect(first).toBeDisabled();
    expect(current).toBeDisabled();
    expect(toggle).toBeDisabled();

    render(lesson, { container, hydrate: true });
    expect(toggle).toBeEnabled();
    expect(first).toBeEnabled();
    expect(current).toBeEnabled();
    expect(lockedPhase).toBeDisabled();
    fireEvent.click(first);
    expect(view.getByTestId("phase-complete-status")).toHaveAttribute("data-status", "completed");
  });

  it("enables review navigation and the lesson summary only after hydration", () => {
    const lesson = (
      <LessonRenderer
        {...defaultProps}
        reviewPhaseId="p2"
        phases={[
          { ...locked[0], status: "completed", completed: true },
          { ...locked[1], phaseType: "independent_practice", status: "completed", completed: true },
          { ...locked[2], status: "completed", completed: true },
        ]}
      />
    );
    const container = document.createElement("div");
    container.innerHTML = renderToString(lesson);
    const review = within(container).getByRole("navigation", { name: "Review phases" });
    const controls = within(review).getAllByRole("button");
    expect(controls).toHaveLength(3);
    for (const button of controls) expect(button).toBeDisabled();
    render(lesson, { container, hydrate: true });
    for (const button of controls) expect(button).toBeEnabled();
  });

  it.each(["Mark Complete", "Skip"])(
    "keeps the next phase accessible after %s without a reload",
    async (action) => {
      vi.mocked(completePhaseRequest).mockResolvedValue({ success: true, nextPhaseUnlocked: true });
      vi.mocked(skipPhaseRequest).mockResolvedValue({ success: true, nextPhaseUnlocked: true });
      render(<LessonRenderer {...defaultProps} phases={locked} checks={lessonChecks["1.5"]} />);
      expect(phase(2)).toBeDisabled();
      const work = document.getElementById("lesson-work")!;
      work.scrollIntoView = vi.fn();
      const save = screen.getByRole("button", { name: action });
      save.focus();
      await userEvent.keyboard("{Enter}");
      await screen.findByRole("button", { name: "Phase 2: Learn (current)" });
      expect(work).toHaveFocus();
      expect(work.scrollIntoView).toHaveBeenCalledWith({ block: "start" });
      expect(screen.getByRole("progressbar")).toHaveAttribute(
        "aria-valuenow",
        action === "Skip" ? "0" : "33",
      );
      expect(screen.getByRole("progressbar")).toHaveAttribute(
        "aria-valuetext",
        action === "Skip" ? "0 of 3 phases completed. 1 skipped." : "1 of 3 phases completed.",
      );
      expect(phase(1)).toHaveAccessibleName(action === "Skip" ? /skipped/ : /completed/);
      expect(phase(3)).toBeDisabled();
      expect(screen.getByRole("region", { name: "Optional practice" })).toBeVisible();
      fireEvent.click(phase(1));
      expect(screen.getByTestId("phase-complete-status")).toHaveAttribute(
        "data-status",
        action === "Skip" ? "skipped" : "completed",
      );
      const buttons = screen.getAllByRole("button", { name: "Phase 2: Learn" });
      expect(buttons).toHaveLength(1);
      for (const button of buttons) expect(button).toBeEnabled();
      fireEvent.click(buttons[0]);
      expect(phase(2)).toHaveAttribute("aria-current", "step");
      const user = userEvent.setup();
      phase(1).focus();
      await user.keyboard("{Enter}");
      expect(phase(1)).toHaveAttribute("aria-current", "step");
      phase(2).focus();
      await user.keyboard("{Enter}");
      expect(phase(2)).toHaveAttribute("aria-current", "step");
      fireEvent.keyDown(document.body, { key: "ArrowRight" });
      expect(phase(3)).toBeDisabled();
    },
  );

  it("uses arrows after a save and from the outline without moving past a locked phase", async () => {
    vi.mocked(completePhaseRequest).mockResolvedValue({ success: true, nextPhaseUnlocked: true });
    render(<LessonRenderer {...defaultProps} phases={locked} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Mark Complete" }));
    await screen.findByRole("button", { name: "Phase 2: Learn (current)" });
    expect(document.getElementById("lesson-work")).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(phase(1)).toHaveAttribute("aria-current", "step");
    expect(document.getElementById("main")).toHaveFocus();
    await user.keyboard("{Alt>}{ArrowRight}{/Alt}");
    expect(phase(1)).toHaveAttribute("aria-current", "step");
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(phase(2)).toHaveAttribute("aria-current", "step");
    expect(phase(3)).toBeDisabled();
    phase(2).focus();
    await user.keyboard("{ArrowLeft}");
    expect(phase(1)).toHaveAttribute("aria-current", "step");
    expect(document.getElementById("main")).toHaveFocus();
  });

  it("shows a server completion after a local skip while reviewing the same phase", async () => {
    vi.mocked(skipPhaseRequest).mockResolvedValue({ success: true, nextPhaseUnlocked: true });
    const { rerender } = render(<LessonRenderer {...defaultProps} phases={locked} />);
    await userEvent.click(screen.getByRole("button", { name: "Skip" }));
    await screen.findByRole("button", { name: "Phase 2: Learn (current)" });
    fireEvent.click(phase(1));
    expect(screen.getByTestId("phase-complete-status")).toHaveAttribute("data-status", "skipped");
    rerender(
      <LessonRenderer
        {...defaultProps}
        phases={[{ ...locked[0], status: "completed", completed: true }, ...locked.slice(1)]}
      />,
    );
    expect(screen.getByTestId("phase-complete-status")).toHaveAttribute("data-status", "completed");
    fireEvent.click(phase(2));
    expect(phase(1)).toHaveAccessibleName(/completed/);
    expect(phase(3)).toBeDisabled();
  });

  it("reviews a skipped phase and returns to the lesson summary without awarding credit", async () => {
    vi.clearAllMocks();
    const user = userEvent.setup();
    const onLessonComplete = vi.fn();
    render(
      <LessonRenderer
        {...defaultProps}
        onLessonComplete={onLessonComplete}
        nextLesson={{ number: "1.2", title: "Rates", slug: "module-1-lesson-2" }}
        phases={[
          { ...locked[0], status: "skipped" },
          { ...locked[1], status: "completed", completed: true },
          { ...locked[2], status: "completed", completed: true },
        ]}
      />,
    );
    const review = () => within(screen.getByRole("navigation", { name: "Review phases" }));
    expect(phase(1)).toHaveAccessibleName(/skipped/);
    expect(review().getByRole("button", { name: "Previous" })).toBeDisabled();
    await user.click(review().getByRole("button", { name: "Next" }));
    expect(phase(2)).toHaveAttribute("aria-current", "step");
    await user.click(review().getByRole("button", { name: "Previous" }));
    expect(document.getElementById("lesson-work")).toHaveFocus();
    expect(screen.getByTestId("phase-complete-status")).toHaveAttribute("data-status", "skipped");
    await user.click(review().getByRole("button", { name: "Lesson summary" }));
    expect(screen.getByTestId("lesson-complete-screen")).toHaveFocus();
    expect(screen.getByText("2 / 3 phases completed")).toBeVisible();
    expect(screen.getByText("1 optional phase skipped")).toBeVisible();
    expect(screen.getByRole("link", { name: /Next lesson/ })).toHaveAttribute(
      "href",
      "/student/im3/lesson/module-1-lesson-2",
    );
    await user.click(phase(3));
    await user.click(review().getByRole("button", { name: "Lesson summary" }));
    expect(screen.getByTestId("lesson-complete-screen")).toHaveFocus();
    expect(onLessonComplete).not.toHaveBeenCalled();
    expect(completePhaseRequest).not.toHaveBeenCalled();
    expect(skipPhaseRequest).not.toHaveBeenCalled();
  });

  it("reviews adjacent completed phases from the bottom without saving or opening locked work", async () => {
    const user = userEvent.setup();
    vi.clearAllMocks();
    render(
      <LessonRenderer
        {...defaultProps}
        phases={[
          { ...locked[0], status: "completed", completed: true },
          { ...locked[1], status: "completed", completed: true },
          locked[2],
        ]}
      />,
    );
    const review = within(screen.getByRole("navigation", { name: "Review phases" }));
    expect(review.getByRole("button", { name: "Previous" })).toBeDisabled();
    await user.click(review.getByRole("button", { name: "Next" }));
    expect(phase(2)).toHaveAttribute("aria-current", "step");
    expect(document.getElementById("lesson-work")).toHaveFocus();
    expect(review.getByRole("button", { name: "Next" })).toBeDisabled();
    await user.click(review.getByRole("button", { name: "Previous" }));
    expect(phase(1)).toHaveAttribute("aria-current", "step");
    expect(phase(3)).toBeDisabled();
    expect(screen.queryByRole("button", { name: "Lesson summary" })).toBeNull();
    expect(completePhaseRequest).not.toHaveBeenCalled();
    expect(skipPhaseRequest).not.toHaveBeenCalled();
  });

  it("returns from a completed phase to unfinished work without offering a shortcut past it", async () => {
    const user = userEvent.setup();
    render(
      <LessonRenderer
        {...defaultProps}
        phases={[
          { ...locked[0], status: "completed", completed: true },
          defaultProps.phases[1],
          locked[2],
        ]}
      />,
    );
    await user.click(phase(1));
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(phase(2)).toHaveAttribute("aria-current", "step");
    expect(screen.queryByRole("navigation", { name: "Review phases" })).toBeNull();
    expect(phase(3)).toBeDisabled();
  });

  it.each([true, false])(
    "closes a gap before saved work with later work remaining: %s",
    async (more) => {
      vi.mocked(completePhaseRequest).mockResolvedValue({ success: true, nextPhaseUnlocked: true });
      const onLessonComplete = vi.fn();
      render(
        <LessonRenderer
          {...defaultProps}
          nextLesson={{ number: "1.2", title: "Rates", slug: "module-1-lesson-2" }}
          onLessonComplete={onLessonComplete}
          phases={[
            { ...locked[0], status: "skipped" },
            { ...locked[1], status: "available" },
            { ...locked[2], status: "completed", completed: true },
            ...(more ? [{ ...locked[2], phaseNumber: 4, phaseId: "p4" }] : []),
          ]}
        />,
      );
      expect(phase(2)).toHaveAttribute("aria-current", "step");
      await userEvent.click(screen.getByRole("button", { name: "Mark Complete" }));
      expect(phase(3)).toHaveAccessibleName(/completed/);
      if (more) {
        expect(phase(4)).toBeEnabled();
        expect(phase(4)).toHaveAttribute("aria-current", "step");
        expect(document.getElementById("lesson-work")).toHaveFocus();
        expect(onLessonComplete).not.toHaveBeenCalled();
      } else {
        expect(screen.getByTestId("lesson-complete-screen")).toHaveFocus();
        expect(screen.getByText("1 optional phase skipped")).toBeVisible();
        const next = screen.getByRole("link", { name: "Next lesson: 1.2 Rates" });
        expect(next).toHaveAttribute("href", "/student/im3/lesson/module-1-lesson-2");
        expect(next).toHaveAttribute("data-testid", "lesson-complete-continue-btn");
        expect(onLessonComplete).toHaveBeenCalledExactlyOnceWith(defaultProps.lessonId);
      }
    },
  );

  it("keeps the next phase locked after a failed save", async () => {
    vi.mocked(completePhaseRequest).mockRejectedValueOnce(new Error("Try again"));
    render(<LessonRenderer {...defaultProps} phases={locked} />);
    fireEvent.click(screen.getByRole("button", { name: "Mark Complete" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Try again");
    expect(document.getElementById("lesson-work")).not.toHaveFocus();
    expect(phase(2)).toBeDisabled();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
  });

  it.each([1, 3])(
    "counts prior work and reopens phase %i from the completion screen",
    async (selected) => {
      vi.mocked(completePhaseRequest).mockResolvedValue({ success: true, nextPhaseUnlocked: true });
      render(
        <LessonRenderer
          {...defaultProps}
          phases={[
            { ...locked[0], status: "skipped" },
            { ...locked[1], status: "completed", completed: true },
            { ...locked[2], status: "available" },
          ]}
        />,
      );
      fireEvent.click(screen.getByRole("button", { name: "Mark Complete" }));
      expect(await screen.findByTestId("lesson-complete-screen")).toHaveTextContent(
        "2 / 3 phases completed",
      );
      expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "67");
      expect(screen.getByRole("progressbar")).toHaveAttribute(
        "aria-valuetext",
        "2 of 3 phases completed. 1 skipped.",
      );
      expect(screen.getByText("1 optional phase skipped")).toBeVisible();
      expect(phase(3)).toHaveAttribute("aria-current", "step");
      fireEvent.click(phase(selected));
      expect(screen.queryByTestId("lesson-complete-screen")).toBeNull();
      expect(phase(selected)).toHaveAttribute("aria-current", "step");
    },
  );
});
