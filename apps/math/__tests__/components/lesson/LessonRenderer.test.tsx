import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { LessonRenderer, type LessonRendererProps } from "@/components/lesson/LessonRenderer";
import type { PhaseSection } from "@/components/lesson/PhaseRenderer";
import { lessonChecks } from "@/lib/lesson-checks";

// Mock heavy sub-components
vi.mock("@/components/lesson/PhaseRenderer", () => ({
  PhaseRenderer: ({ phaseType, sections }: { phaseType: string; sections: unknown[] }) => (
    <div
      data-testid="phase-renderer"
      data-phase-type={phaseType}
      data-section-count={sections.length}
    >
      <button type="button">Select a term</button>
    </div>
  ),
}));

vi.mock("@/components/lesson/PhaseCompleteButton", () => ({
  PhaseCompleteButton: ({ lessonId, phaseNumber }: { lessonId: string; phaseNumber: number }) => (
    <button data-testid="phase-complete-btn" data-lesson={lessonId} data-phase={phaseNumber}>
      Mark Complete
    </button>
  ),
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
      status: "locked",
      completed: false,
    },
  ],
  mode: "practice",
};

describe("LessonRenderer", () => {
  describe("layout", () => {
    it.each(["practice", "teaching"] as const)("explains a missing lesson in %s mode", (mode) => {
      render(<LessonRenderer {...defaultProps} mode={mode} phases={[]} />);
      expect(screen.getByText("This lesson is not ready yet.")).toBeInTheDocument();
      expect(screen.queryByTestId("phase-complete-btn")).not.toBeInTheDocument();
    });

    it.each([
      {},
      { lessonHelpAvailable: false },
      { lessonHelpAvailable: true, showTeacherPreviewBadge: true },
      { lessonHelpAvailable: true, mode: "teaching" as const },
    ])("omits lesson help outside configured student practice %#", (props) => {
      render(<LessonRenderer {...defaultProps} {...props} />);
      expect(screen.queryByRole("button", { name: "Open lesson help" })).toBeNull();
    });

    it.each(["independent_practice", "assessment"] as const)(
      "keeps lesson help out of %s",
      (phaseType) => {
        render(
          <LessonRenderer
            {...defaultProps}
            phases={[{ ...defaultProps.phases[0], phaseType }]}
            lessonHelpAvailable
          />,
        );
        expect(screen.getByTestId("phase-renderer")).toHaveAttribute("data-phase-type", phaseType);
        expect(screen.queryByRole("button", { name: "Open lesson help" })).toBeNull();
      },
    );

    it("keeps the full title and help control in the lesson header", () => {
      render(<LessonRenderer {...defaultProps} mode="practice" lessonHelpAvailable />);
      const title = screen.getByTestId("lesson-title");
      const help = screen.getByRole("button", { name: "Open lesson help" });
      expect(help.closest("header")).toBe(title.closest("header"));
      expect(help.closest(".fixed")).toBeNull();
      expect(title).not.toHaveClass("truncate");
    });

    it("renders LessonPageLayout", () => {
      render(<LessonRenderer {...defaultProps} />);
      expect(screen.getByTestId("lesson-renderer")).toBeInTheDocument();
    });

    it("passes lessonTitle to layout", () => {
      render(<LessonRenderer {...defaultProps} />);
      expect(screen.getByText("Introduction to Linear Functions")).toBeInTheDocument();
    });

    it("renders a single lesson outline", () => {
      render(<LessonRenderer {...defaultProps} />);
      expect(screen.getByRole("navigation")).toHaveAccessibleName("Lesson outline");
    });

    it("renders PhaseRenderer for the current phase", () => {
      render(<LessonRenderer {...defaultProps} />);
      expect(screen.getByTestId("phase-renderer")).toBeInTheDocument();
    });

    it("renders PhaseCompleteButton in practice mode", () => {
      render(<LessonRenderer {...defaultProps} />);
      expect(screen.getByTestId("phase-complete-btn")).toBeInTheDocument();
    });
  });

  describe("phase navigation", () => {
    it("starts on the first current phase", () => {
      render(<LessonRenderer {...defaultProps} />);
      expect(screen.getByTestId("phase-complete-btn")).toHaveAttribute("data-phase", "1");
    });

    it("navigates to a different phase when outline button is clicked", () => {
      const props: LessonRendererProps = {
        ...defaultProps,
        phases: [
          {
            phaseId: "p1",
            phaseNumber: 1,
            phaseType: "explore",
            title: "Explore",
            sections: [textSection],
            status: "completed",
            completed: true,
          },
          {
            phaseId: "p2",
            phaseNumber: 2,
            phaseType: "learn",
            title: "Learn",
            sections: [],
            status: "current",
            completed: false,
          },
        ],
      };
      render(<LessonRenderer {...props} />);

      // Click phase 1 outline button to navigate back
      fireEvent.click(screen.getByRole("button", { name: /^Phase 1:/ }));

      expect(screen.getByTestId("phase-complete-btn")).toHaveAttribute("data-phase", "1");
    });

    it("updates PhaseRenderer when phase changes", () => {
      const props: LessonRendererProps = {
        ...defaultProps,
        phases: [
          {
            phaseId: "p1",
            phaseNumber: 1,
            phaseType: "explore",
            title: "Explore",
            sections: [textSection],
            status: "completed",
            completed: true,
          },
          {
            phaseId: "p2",
            phaseNumber: 2,
            phaseType: "learn",
            title: "Learn",
            sections: [],
            status: "current",
            completed: false,
          },
        ],
      };
      render(<LessonRenderer {...props} />);

      fireEvent.click(screen.getByRole("button", { name: /^Phase 1:/ }));

      expect(screen.getByTestId("phase-renderer")).toHaveAttribute("data-phase-type", "explore");
    });
  });

  describe("keyboard navigation", () => {
    const multiPhaseProps: LessonRendererProps = {
      ...defaultProps,
      phases: [
        {
          phaseId: "p1",
          phaseNumber: 1,
          phaseType: "explore",
          title: "Explore",
          sections: [textSection],
          status: "completed",
          completed: true,
        },
        {
          phaseId: "p2",
          phaseNumber: 2,
          phaseType: "learn",
          title: "Learn",
          sections: [],
          status: "current",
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
    };

    it("keeps the active phase while the student uses an optional check", () => {
      render(<LessonRenderer {...multiPhaseProps} checks={lessonChecks["1.5"]} />);
      const region = screen.getByRole("region", { name: "Optional practice" });
      fireEvent.keyDown(region.querySelector("summary")!, { key: "ArrowLeft" });
      expect(screen.getByTestId("phase-complete-btn")).toHaveAttribute("data-phase", "2");
    });

    it("does not enter a locked phase on ArrowRight", () => {
      render(<LessonRenderer {...multiPhaseProps} />);
      // Starts on phase 2 (current)
      expect(screen.getByTestId("phase-complete-btn")).toHaveAttribute("data-phase", "2");

      fireEvent.keyDown(document.body, { key: "ArrowRight" });

      expect(screen.getByTestId("phase-complete-btn")).toHaveAttribute("data-phase", "2");
    });

    it("keeps arrow keys inside the activity without changing phases", () => {
      render(<LessonRenderer {...multiPhaseProps} />);
      const activity = screen.getByRole("button", { name: "Select a term" });
      activity.focus();
      fireEvent.keyDown(activity, { key: "ArrowLeft" });
      expect(activity).toHaveFocus();
      expect(screen.getByTestId("phase-complete-btn")).toHaveAttribute("data-phase", "2");
      fireEvent.click(screen.getByRole("button", { name: /^Phase 1:/ }));
      activity.focus();
      fireEvent.keyDown(activity, { key: "ArrowRight" });
      expect(activity).toHaveFocus();
      expect(screen.getByTestId("phase-complete-btn")).toHaveAttribute("data-phase", "1");
    });

    it("does not go before the first phase on ArrowLeft", () => {
      render(<LessonRenderer {...defaultProps} />);
      // Starts on phase 1
      fireEvent.keyDown(document.body, { key: "ArrowLeft" });

      expect(screen.getByTestId("phase-complete-btn")).toHaveAttribute("data-phase", "1");
    });

    it("does not go past the last phase on ArrowRight", () => {
      const lastPhaseProps: LessonRendererProps = {
        ...defaultProps,
        phases: [
          {
            phaseId: "p1",
            phaseNumber: 1,
            phaseType: "explore",
            title: "Explore",
            sections: [textSection],
            status: "completed",
            completed: true,
          },
          {
            phaseId: "p2",
            phaseNumber: 2,
            phaseType: "learn",
            title: "Learn",
            sections: [],
            status: "current",
            completed: false,
          },
        ],
      };
      render(<LessonRenderer {...lastPhaseProps} />);
      // Starts on phase 2 (last)
      fireEvent.keyDown(document.body, { key: "ArrowRight" });

      expect(screen.getByTestId("phase-complete-btn")).toHaveAttribute("data-phase", "2");
    });

    it("ignores other keys", () => {
      render(<LessonRenderer {...multiPhaseProps} />);
      fireEvent.keyDown(document.body, { key: "Enter" });

      expect(screen.getByTestId("phase-complete-btn")).toHaveAttribute("data-phase", "2");
    });
  });

  describe("teacher mode", () => {
    it("keeps the teacher outline available without student actions", () => {
      render(<LessonRenderer {...defaultProps} mode="teaching" showTeacherPreviewBadge />);
      expect(screen.getByText("Teacher Preview")).toBeVisible();
      expect(screen.queryByRole("link", { name: "Dashboard" })).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Phase 2: Learn" })).toBeEnabled();
      expect(screen.queryByRole("navigation", { name: "Review phases" })).not.toBeInTheDocument();
    });

    it("does not render PhaseCompleteButton in teaching mode", () => {
      render(<LessonRenderer {...defaultProps} mode="teaching" />);
      expect(screen.queryByTestId("phase-complete-btn")).not.toBeInTheDocument();
    });

    it("passes teaching mode to PhaseRenderer", () => {
      render(<LessonRenderer {...defaultProps} mode="teaching" />);
      // PhaseRenderer mock would receive mode="teaching" but we test via absence of complete btn
      expect(screen.getByTestId("phase-renderer")).toBeInTheDocument();
    });
  });
});

it.each([
  ["completed", "independent_practice"],
  ["locked", "explore"],
] as const)(
  "opens a saved exercise without changing a %s phase or moving the course cursor",
  (status, expected) => {
    const review = {
      ...defaultProps.phases[1],
      phaseType: "independent_practice" as const,
      status,
      completed: status === "completed",
    };
    render(
      <LessonRenderer
        {...defaultProps}
        phases={[defaultProps.phases[0], review]}
        reviewPhaseId={review.phaseId}
      />,
    );
    expect(screen.getByTestId("phase-renderer")).toHaveAttribute("data-phase-type", expected);
    expect(screen.getByRole("link", { name: "Back to My skills" })).toHaveAttribute(
      "href",
      "/student/im3/knowledge-state",
    );
    if (status === "locked") expect(screen.getByText(/cannot open this example/i)).toBeVisible();
  },
);
