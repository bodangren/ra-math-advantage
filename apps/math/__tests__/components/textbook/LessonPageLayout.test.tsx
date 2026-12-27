import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { LessonPageLayout, type PhaseNavItem } from "@/components/textbook/LessonPageLayout";

// Client navigation bypasses the browser warning for an unsaved graph.
vi.mock("next/link", () => ({ default: () => null }));

const samplePhases: PhaseNavItem[] = [
  { phaseType: "explore", label: "Explore", completed: true, isCurrent: false },
  { phaseType: "learn", label: "Learn", completed: false, isCurrent: true },
  { phaseType: "worked_example", label: "Example", completed: false, isCurrent: false },
];

describe("LessonPageLayout", () => {
  describe("header rendering", () => {
    it("renders the lesson title and a Dashboard link that triggers document navigation", () => {
      render(
        <LessonPageLayout
          lessonTitle="Introduction to Linear Functions"
          moduleLabel="Module 1"
          lessonNumber={1}
          phases={samplePhases}
        >
          <div>content</div>
        </LessonPageLayout>,
      );
      expect(screen.getByText("Introduction to Linear Functions")).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "Dashboard" })).toHaveAttribute(
        "href",
        "/student/dashboard",
      );
    });

    it("renders the module label", () => {
      render(
        <LessonPageLayout
          lessonTitle="Introduction to Linear Functions"
          moduleLabel="Module 1"
          lessonNumber={1}
          phases={samplePhases}
        >
          <div>content</div>
        </LessonPageLayout>,
      );
      expect(screen.getByText("Module 1")).toBeInTheDocument();
    });

    it("renders the lesson number", () => {
      render(
        <LessonPageLayout
          lessonTitle="Introduction to Linear Functions"
          moduleLabel="Module 1"
          lessonNumber={3}
          phases={samplePhases}
        >
          <div>content</div>
        </LessonPageLayout>,
      );
      expect(screen.getByText(/Lesson 3/)).toBeInTheDocument();
    });

    it("renders optional goals when provided", () => {
      render(
        <LessonPageLayout
          lessonTitle="Linear Functions"
          moduleLabel="Module 1"
          lessonNumber={1}
          goals="Understand slope and intercept"
          phases={samplePhases}
        >
          <div>content</div>
        </LessonPageLayout>,
      );
      expect(screen.getByText("Understand slope and intercept")).toBeInTheDocument();
    });

    it("does not render goals section when not provided", () => {
      render(
        <LessonPageLayout
          lessonTitle="Linear Functions"
          moduleLabel="Module 1"
          lessonNumber={1}
          phases={samplePhases}
        >
          <div>content</div>
        </LessonPageLayout>,
      );
      expect(screen.queryByText(/Goals/i)).not.toBeInTheDocument();
    });
  });

  describe("sidebar navigation", () => {
    it("renders all phase nav items", () => {
      render(
        <LessonPageLayout
          lessonTitle="Linear Functions"
          moduleLabel="Module 1"
          lessonNumber={1}
          phases={samplePhases}
        >
          <div>content</div>
        </LessonPageLayout>,
      );
      expect(screen.getByText("Explore")).toBeInTheDocument();
      expect(screen.getByText("Learn")).toBeInTheDocument();
      expect(screen.getByText("Example")).toBeInTheDocument();
    });

    it("visually distinguishes the current phase", () => {
      const { container } = render(
        <LessonPageLayout
          lessonTitle="Linear Functions"
          moduleLabel="Module 1"
          lessonNumber={1}
          phases={samplePhases}
        >
          <div>content</div>
        </LessonPageLayout>,
      );
      // The current phase item should have a distinct class
      const currentItem = container.querySelector('[data-current="true"]');
      expect(currentItem).toBeInTheDocument();
    });

    it("marks completed phases", () => {
      const { container } = render(
        <LessonPageLayout
          lessonTitle="Linear Functions"
          moduleLabel="Module 1"
          lessonNumber={1}
          phases={samplePhases}
        >
          <div>content</div>
        </LessonPageLayout>,
      );
      const completedItems = container.querySelectorAll('[data-completed="true"]');
      expect(completedItems.length).toBe(1);
    });
  });

  describe("mobile sidebar toggle", () => {
    it("renders a menu toggle button", () => {
      render(
        <LessonPageLayout
          lessonTitle="Linear Functions"
          moduleLabel="Module 1"
          lessonNumber={1}
          phases={samplePhases}
        >
          <div>content</div>
        </LessonPageLayout>,
      );
      const toggle = screen.getByRole("button", { name: /menu|navigation|phases/i });
      expect(toggle).toBeInTheDocument();
    });

    it("opens a long outline at the current phase and preserves the original phase title", () => {
      const phases = Array.from({ length: 24 }, (_, index) => ({
        ...samplePhases[1],
        isCurrent: index === 19,
        label: index === 19 ? "Learn: Graphing power functions" : "Learn",
      }));
      render(
        <LessonPageLayout
          lessonTitle="Linear Functions"
          moduleLabel="Module 1"
          lessonNumber={1}
          phases={phases}
        >
          <div>content</div>
        </LessonPageLayout>,
      );
      const toggle = screen.getByRole("button", { name: /menu|navigation|phases/i });
      const sidebar = screen.getByRole("navigation", { name: "Lesson outline" });
      const current = screen.getByRole("button", { current: "step" });
      Object.defineProperty(sidebar, "clientHeight", { value: 300 });
      Object.defineProperty(current, "offsetTop", { value: 850 });
      expect(toggle).toHaveAttribute("aria-controls", sidebar.id);
      expect(toggle).toHaveAttribute("aria-expanded", "false");
      fireEvent.click(toggle);
      expect(toggle).toHaveAttribute("aria-expanded", "true");
      expect(sidebar.scrollTop).toBeGreaterThan(550);
      expect(sidebar.scrollTop).toBeLessThan(850);
      expect(screen.getByText("Phase 20 of 24")).toBeVisible();
      expect(current).toHaveTextContent("Learn: Graphing power functions");
    });
  });

  describe("progress bar", () => {
    it("renders a progress bar", () => {
      const { container } = render(
        <LessonPageLayout
          lessonTitle="Linear Functions"
          moduleLabel="Module 1"
          lessonNumber={1}
          phases={samplePhases}
        >
          <div>content</div>
        </LessonPageLayout>,
      );
      const progressBar = container.querySelector('[role="progressbar"]');
      expect(progressBar).toBeInTheDocument();
    });

    it("progress bar reflects completed phase count", () => {
      const { container } = render(
        <LessonPageLayout
          lessonTitle="Linear Functions"
          moduleLabel="Module 1"
          lessonNumber={1}
          phases={samplePhases}
        >
          <div>content</div>
        </LessonPageLayout>,
      );
      const progressBar = container.querySelector('[role="progressbar"]');
      // 1 of 3 phases complete → 33%
      expect(progressBar).toHaveAttribute("aria-valuenow", "33");
    });

    it("shows 100% when all phases are completed", () => {
      const allComplete: PhaseNavItem[] = [
        { phaseType: "explore", label: "Explore", completed: true, isCurrent: false },
        { phaseType: "learn", label: "Learn", completed: true, isCurrent: false },
      ];
      const { container } = render(
        <LessonPageLayout
          lessonTitle="Linear Functions"
          moduleLabel="Module 1"
          lessonNumber={1}
          phases={allComplete}
        >
          <div>content</div>
        </LessonPageLayout>,
      );
      const progressBar = container.querySelector('[role="progressbar"]');
      expect(progressBar).toHaveAttribute("aria-valuenow", "100");
    });
  });

  describe("main content", () => {
    it("renders children in the main content area", () => {
      render(
        <LessonPageLayout
          lessonTitle="Linear Functions"
          moduleLabel="Module 1"
          lessonNumber={1}
          phases={samplePhases}
        >
          <p>Main lesson content</p>
        </LessonPageLayout>,
      );
      expect(screen.getByText("Main lesson content")).toBeInTheDocument();
    });

    it("has a constrained max-width for readability", () => {
      const { container } = render(
        <LessonPageLayout
          lessonTitle="Linear Functions"
          moduleLabel="Module 1"
          lessonNumber={1}
          phases={samplePhases}
        >
          <div>content</div>
        </LessonPageLayout>,
      );
      const main = container.querySelector("#main");
      expect(main).toBeInTheDocument();
      expect(main?.className).toMatch(/max-w-/);
    });
  });

  describe("accessibility", () => {
    it("names the lesson content inside the app layout", () => {
      render(
        <LessonPageLayout
          lessonTitle="Linear Functions"
          moduleLabel="Module 1"
          lessonNumber={1}
          phases={samplePhases}
        >
          <div>content</div>
        </LessonPageLayout>,
      );
      expect(screen.getByRole("region", { name: "Lesson content" })).toBeInTheDocument();
    });

    it("has a navigation landmark for phases", () => {
      render(
        <LessonPageLayout
          lessonTitle="Linear Functions"
          moduleLabel="Module 1"
          lessonNumber={1}
          phases={samplePhases}
        >
          <div>content</div>
        </LessonPageLayout>,
      );
      expect(screen.getByRole("navigation")).toBeInTheDocument();
    });

    it("has a skip-to-content link targeting main content", () => {
      render(
        <LessonPageLayout
          lessonTitle="Linear Functions"
          moduleLabel="Module 1"
          lessonNumber={1}
          phases={samplePhases}
        >
          <div>content</div>
        </LessonPageLayout>,
      );
      const skipLink = screen.getByRole("link", { name: /skip to main content/i });
      expect(skipLink).toHaveAttribute("href", "#main");
    });

    it("lesson main content has id matching skip link target", () => {
      const { container } = render(
        <LessonPageLayout
          lessonTitle="Linear Functions"
          moduleLabel="Module 1"
          lessonNumber={1}
          phases={samplePhases}
        >
          <div>content</div>
        </LessonPageLayout>,
      );
      const main = container.querySelector("#main");
      expect(main).toBeInTheDocument();
      expect(main).toHaveAttribute("tabIndex", "-1");
    });
  });
});
