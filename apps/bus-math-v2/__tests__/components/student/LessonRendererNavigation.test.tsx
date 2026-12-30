import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { LessonRenderer, type Phase } from "@/components/student/LessonRenderer";

const mockRefetch = vi.fn();
let mockPhaseProgressData: { phases: Array<{ phaseId: string; status: string }> } = { phases: [] };

vi.mock("@/hooks/usePhaseProgress", () => ({
  usePhaseProgress: () => ({
    data: mockPhaseProgressData,
    isLoading: false,
    refetch: mockRefetch,
  }),
}));

vi.mock("@/hooks/usePhaseCompletion", () => ({
  usePhaseCompletion: () => ({
    completePhase: vi.fn(),
    isCompleting: false,
  }),
}));

vi.mock("@/components/auth/AuthProvider", () => ({
  useAuth: () => ({
    user: { id: "user-1" },
    profile: { role: "student" },
    loading: false,
  }),
}));

const mockLesson = {
  id: "lesson-1",
  unitNumber: 1,
  title: "Introduction to Accounting",
  slug: "intro-to-accounting",
  description: "Learn the basics of accounting",
  learningObjectives: ["Understand double-entry bookkeeping", "Learn the accounting equation"],
  orderIndex: 1,
  metadata: null,
};

const mockPhases: Phase[] = [
  {
    id: "phase-1",
    phaseNumber: 1,
    title: "Phase 1: Getting Started",
    contentBlocks: [
      {
        type: "markdown",
        id: "block-1",
        content: "Welcome to the lesson",
      },
    ],
    estimatedMinutes: 10,
    metadata: { phaseType: "intro" },
  },
  {
    id: "phase-2",
    phaseNumber: 2,
    title: "Phase 2: Practice",
    contentBlocks: [
      {
        type: "activity",
        id: "block-2",
        activityId: "test-activity",
        required: true,
      },
    ],
    estimatedMinutes: 20,
    metadata: { phaseType: "practice" },
  },
];

describe("LessonRenderer", () => {
  it("focuses the current heading on a phase link", () => {
    const original = window.location.href;
    window.history.replaceState(null, "", "?phase=2");
    try {
      render(
        <LessonRenderer
          lesson={mockLesson}
          phases={[{ ...mockPhases[0], phaseNumber: 2, title: "Check the loan" }]}
          currentPhaseNumber={2}
          lessonSlug={mockLesson.slug}
        />,
      );
      expect(screen.getByRole("heading", { name: "Check the loan" })).toHaveFocus();
    } finally {
      window.history.replaceState(null, "", original);
    }
  });

  it.each([
    [1, 5],
    [9, 5],
    [9, 12],
  ])(
    "uses the published instructions for unit %i, lesson %i without a second set of directions",
    (unitNumber, orderIndex) => {
      const lesson = { ...mockLesson, unitNumber, orderIndex };
      render(
        <LessonRenderer
          lesson={lesson}
          phases={[{ ...mockPhases[0], phaseNumber: 4, title: "Record your result" }]}
          currentPhaseNumber={4}
          lessonSlug={lesson.slug}
          preview
        />,
      );
      expect(screen.getByText("Welcome to the lesson")).toBeVisible();
      expect(screen.queryByText(/screenshot|PDF|minimum assessment performance/i)).toBeNull();
      expect(screen.queryByText(mockLesson.learningObjectives[0])).toBeNull();
      expect(screen.queryByText(mockLesson.description)).toBeNull();
    },
  );
  it("opens labelled lesson help in the page below the phase", () => {
    render(
      <LessonRenderer
        lesson={mockLesson}
        phases={mockPhases}
        currentPhaseNumber={1}
        lessonSlug={mockLesson.slug}
      />,
    );
    const help = screen.getByRole("button", { name: /lesson help/i });
    expect(help).toHaveTextContent("Lesson help");
    expect(help.closest(".fixed")).toBeNull();
    fireEvent.click(help);
    expect(screen.getByRole("textbox", { name: "Lesson question" }).closest(".fixed")).toBeNull();
  });

  it("shows a capstone review and splits the workbook across two periods", () => {
    const lesson = { ...mockLesson, unitNumber: 9, slug: "capstone-week-1" };
    render(
      <LessonRenderer
        lesson={lesson}
        phases={[{ ...mockPhases[0], estimatedMinutes: 80 }]}
        currentPhaseNumber={1}
        lessonSlug={lesson.slug}
        capstoneReview={<nav aria-label="Capstone review" />}
      />,
    );
    expect(screen.getByRole("navigation", { name: "Capstone review" })).toBeVisible();
    expect(screen.getByText("2 × 40 min")).toBeVisible();
  });

  describe("breadcrumb navigation", () => {
    it("shows breadcrumb with Dashboard link and lesson title", () => {
      render(
        <LessonRenderer
          lesson={mockLesson}
          phases={mockPhases}
          currentPhaseNumber={1}
          lessonSlug={mockLesson.slug}
        />,
      );

      expect(screen.getByText("Dashboard")).toBeInTheDocument();
      expect(screen.getAllByText(mockLesson.learningObjectives[0])).toHaveLength(1);
      expect(screen.getByText(mockLesson.description)).toBeVisible();
      const titleElements = screen.getAllByText(mockLesson.title);
      expect(titleElements.length).toBeGreaterThan(0);
    });

    it("Dashboard breadcrumb links to student dashboard", () => {
      render(
        <LessonRenderer
          lesson={mockLesson}
          phases={mockPhases}
          currentPhaseNumber={1}
          lessonSlug={mockLesson.slug}
        />,
      );

      const dashboardLink = screen.getByText("Dashboard").closest("a");
      expect(dashboardLink).toHaveAttribute("href", "/student/dashboard");
    });
  });

  describe("phase skip behavior", () => {
    it("enables Next Phase button for skippable explore phase when not completed", () => {
      mockPhaseProgressData = {
        phases: [
          { phaseId: "phase-explore", status: "available" },
          { phaseId: "phase-2", status: "locked" },
        ],
      };

      const explorePhases = [
        {
          id: "phase-explore",
          phaseNumber: 1,
          title: "Explore Phase",
          contentBlocks: [{ type: "markdown", id: "block-1", content: "Explore this concept" }],
          estimatedMinutes: 10,
          metadata: { phaseType: "explore" },
        },
        {
          id: "phase-2",
          phaseNumber: 2,
          title: "Phase 2: Practice",
          contentBlocks: [
            { type: "activity", id: "block-2", activityId: "test-activity", required: true },
          ],
          estimatedMinutes: 20,
          metadata: { phaseType: "practice" },
        },
      ];

      render(
        <LessonRenderer
          lesson={mockLesson}
          phases={explorePhases as unknown as Phase[]}
          currentPhaseNumber={1}
          lessonSlug={mockLesson.slug}
        />,
      );

      const nextButton = screen.getByRole("button", { name: /skip phase/i });
      expect(nextButton).toBeInTheDocument();
      expect(nextButton).not.toBeDisabled();
    });

    it("keeps Next Phase button disabled for non-skippable incomplete phase", () => {
      mockPhaseProgressData = {
        phases: [
          { phaseId: "phase-1", status: "available" },
          { phaseId: "phase-2", status: "locked" },
        ],
      };

      const nonSkippablePhases = [
        {
          id: "phase-1",
          phaseNumber: 1,
          title: "Phase 1: Activity",
          contentBlocks: [
            { type: "activity", id: "block-1", activityId: "test-activity", required: true },
          ],
          estimatedMinutes: 10,
          metadata: { phaseType: "intro" },
        },
        {
          id: "phase-2",
          phaseNumber: 2,
          title: "Phase 2: Practice",
          contentBlocks: [
            { type: "activity", id: "block-2", activityId: "test-activity", required: true },
          ],
          estimatedMinutes: 20,
          metadata: { phaseType: "practice" },
        },
      ];

      render(
        <LessonRenderer
          lesson={mockLesson}
          phases={nonSkippablePhases as unknown as Phase[]}
          currentPhaseNumber={1}
          lessonSlug={mockLesson.slug}
        />,
      );

      const nextButton = screen.getByRole("button", { name: /next phase/i });
      expect(nextButton).toBeInTheDocument();
      expect(nextButton).toBeDisabled();
    });

    it("shows Skip Phase button text for skippable incomplete discourse phase", () => {
      mockPhaseProgressData = {
        phases: [
          { phaseId: "phase-discourse", status: "available" },
          { phaseId: "phase-2", status: "locked" },
        ],
      };

      const discoursePhases = [
        {
          id: "phase-discourse",
          phaseNumber: 1,
          title: "Discourse Phase",
          contentBlocks: [{ type: "markdown", id: "block-1", content: "Discuss this concept" }],
          estimatedMinutes: 10,
          metadata: { phaseType: "discourse" },
        },
        {
          id: "phase-2",
          phaseNumber: 2,
          title: "Phase 2: Practice",
          contentBlocks: [
            { type: "activity", id: "block-2", activityId: "test-activity", required: true },
          ],
          estimatedMinutes: 20,
          metadata: { phaseType: "practice" },
        },
      ];

      render(
        <LessonRenderer
          lesson={mockLesson}
          phases={discoursePhases as unknown as Phase[]}
          currentPhaseNumber={1}
          lessonSlug={mockLesson.slug}
        />,
      );

      expect(screen.getByRole("button", { name: /skip phase/i })).toBeInTheDocument();
    });
  });

  describe("lesson completion state", () => {
    const lessonLinks = {
      position: 1,
      total: 11,
      previous: { slug: "prior", title: "Earlier" },
      next: { slug: "later", title: "Later" },
    };
    const props = {
      lesson: mockLesson,
      phases: mockPhases,
      currentPhaseNumber: 2,
      lessonSlug: mockLesson.slug,
      lessonLinks,
    };
    it("links the current unit and adjacent published lessons in order", () => {
      mockPhaseProgressData = { phases: [] };
      render(<LessonRenderer {...props} currentPhaseNumber={1} />);
      expect(screen.getByRole("link", { name: "Unit 1" })).toHaveAttribute(
        "href",
        "/student/dashboard#unit-1",
      );
      expect(screen.getByText("Lesson 1 of 11")).toBeVisible();
      expect(screen.getByRole("link", { name: /Previous lesson.*Earlier/i })).toHaveAttribute(
        "href",
        "/student/lesson/prior",
      );
      expect(screen.getByRole("link", { name: /Next lesson.*Later/i })).toHaveAttribute(
        "href",
        "/student/lesson/later",
      );
    });
    it("offers continuation as soon as all published phases save without a reload", () => {
      mockPhaseProgressData = {
        phases: [
          { phaseId: "phase-1", status: "completed" },
          { phaseId: "phase-2", status: "available" },
        ],
      };
      const page = () => (
        <LessonRenderer
          {...props}
          recommendedLesson={{
            slug: "resume",
            title: "Newer work",
            unitNumber: 4,
            actionLabel: "Resume Lesson",
          }}
        />
      );
      const { rerender } = render(page());
      expect(screen.queryByText(/Lesson complete/i)).toBeNull();
      expect(screen.queryByText(/Newer work/)).toBeNull();
      expect(screen.queryByRole("button", { name: "Next Phase" })).toBeNull();
      mockPhaseProgressData.phases[1].status = "completed";
      rerender(page());
      expect(screen.getByText(/Lesson complete/i)).toBeVisible();
      expect(screen.getByRole("link", { name: /Resume lesson.*Newer work/i })).toHaveAttribute(
        "href",
        "/student/lesson/resume",
      );
    });
    it("directs a student to a skipped phase when the last phase is complete", () => {
      mockPhaseProgressData = {
        phases: [
          { phaseId: "phase-1", status: "available" },
          { phaseId: "phase-2", status: "completed" },
        ],
      };
      render(<LessonRenderer {...props} />);
      expect(screen.queryByText(/Lesson complete/i)).toBeNull();
      expect(screen.getByRole("link", { name: /Return to phase 1/i })).toHaveAttribute(
        "href",
        "/student/lesson/intro-to-accounting?phase=1",
      );
    });
    it("explains why the next phase is disabled beside the action", () => {
      const phases = [...mockPhases, { ...mockPhases[0], id: "phase-3", phaseNumber: 3 }];
      mockPhaseProgressData = {
        phases: [
          { phaseId: "phase-2", status: "available" },
          { phaseId: "phase-3", status: "locked" },
        ],
      };
      render(<LessonRenderer {...props} phases={phases} />);
      const next = screen.getByRole("button", { name: "Next Phase" });
      expect(next).toBeDisabled();
      expect(next).toHaveAccessibleDescription("Submit the activity above to continue.");
    });
    it("shows Back to Dashboard link when lesson is complete", () => {
      render(
        <LessonRenderer
          lesson={mockLesson}
          phases={mockPhases}
          currentPhaseNumber={2}
          lessonSlug={mockLesson.slug}
          isLessonComplete={true}
        />,
      );

      const backToDashboardLink = screen.getByText("Back to Dashboard").closest("a");
      expect(backToDashboardLink).toHaveAttribute("href", "/student/dashboard");
    });

    it("shows recommended lesson link when available", () => {
      const recommendedLesson = {
        slug: "next-lesson",
        actionLabel: "Start Lesson" as const,
        unitNumber: 1,
        title: "Next Lesson",
      };

      render(
        <LessonRenderer
          lesson={mockLesson}
          phases={mockPhases}
          currentPhaseNumber={2}
          lessonSlug={mockLesson.slug}
          isLessonComplete={true}
          recommendedLesson={recommendedLesson}
        />,
      );

      expect(screen.getByRole("link", { name: /Next lesson.*Next Lesson/i })).toBeInTheDocument();
      const nextLessonLink = screen
        .getByRole("link", { name: /Next lesson.*Next Lesson/i })
        .closest("a");
      expect(nextLessonLink).toHaveAttribute("href", "/student/lesson/next-lesson");
    });
  });
});
