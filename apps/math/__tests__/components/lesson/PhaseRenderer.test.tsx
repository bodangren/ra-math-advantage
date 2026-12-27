import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { lesson12Examples } from "@/curriculum/im3/lesson-1-2-revised";
import { PhaseRenderer, type PhaseSection } from "@/components/lesson/PhaseRenderer";
import type { PhaseType } from "@math-platform/activity-runtime/phase-types";

import React from "react";

const { MockLessonMarkdownRenderer } = vi.hoisted(() => ({
  MockLessonMarkdownRenderer: ({ content }: { content: string }) => (
    <div data-testid="markdown-renderer">{content}</div>
  ),
}));

// Mock next/dynamic to return component synchronously for tests
type DynamicComponentProps = Record<string, unknown>;

vi.mock("next/dynamic", () => ({
  default: (fn: () => Promise<{ default: React.ComponentType<DynamicComponentProps> }>) => {
    // Resolve the import eagerly; the mock intercepts import() so it resolves in a microtask.
    // We lazily cache the resolved module on first render.
    let cached: { default: React.ComponentType<DynamicComponentProps> } | undefined;
    const pending = fn().then((m) => {
      cached = m;
    });

    const Component = (props: DynamicComponentProps) => {
      // Hooks must be called unconditionally (lint: react-hooks/rules-of-hooks)
      const [, setTick] = React.useState(0);
      React.useEffect(() => {
        if (!cached) {
          pending.then(() => setTick((t) => t + 1));
        }
      }, []);

      if (!cached) {
        return <div data-testid="dynamic-loading">Loading...</div>;
      }
      const LoadedComponent = cached.default;
      return <LoadedComponent {...props} />;
    };

    Component.displayName = "DynamicMock";
    return Component;
  },
}));

// Mock sub-components to isolate PhaseRenderer logic
vi.mock("@/components/lesson/MarkdownRenderer", () => ({
  LessonMarkdownRenderer: MockLessonMarkdownRenderer,
  default: MockLessonMarkdownRenderer,
}));

vi.mock("@/components/lesson/VideoPlayer", () => ({
  VideoPlayer: ({ videoUrl }: { videoUrl: string }) => (
    <div data-testid="video-player">{videoUrl}</div>
  ),
}));

vi.mock("@/components/lesson/ActivityRenderer", () => ({
  ActivityRenderer: ({
    componentKey,
    activityId,
    activityProps,
    mode,
  }: {
    componentKey: string;
    activityId: string;
    activityProps?: unknown;
    mode: string;
  }) => (
    <div
      data-testid="activity-renderer"
      data-component-key={componentKey}
      data-activity-id={activityId}
      data-activity-props={JSON.stringify(activityProps)}
      data-mode={mode}
    >
      {componentKey}
    </div>
  ),
}));

vi.mock("@/components/textbook/CalloutBox", () => ({
  CalloutBox: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="callout-box">{children}</div>
  ),
}));

vi.mock("@/components/textbook/PhaseContainer", () => ({
  PhaseContainer: ({ children, phaseType }: { children: React.ReactNode; phaseType: string }) => (
    <div data-testid="phase-container" data-phase-type={phaseType}>
      {children}
    </div>
  ),
}));

const makeSection = (overrides: Partial<PhaseSection>): PhaseSection =>
  ({
    id: "sec-1",
    sequenceOrder: 1,
    ...overrides,
  }) as PhaseSection;

describe("PhaseRenderer", () => {
  const phaseType: PhaseType = "learn";

  it.each([true, false])(
    "keeps optional questions closed unless requested with My skills (%s)",
    (open) => {
      const sections = [
        makeSection({
          sectionType: "activity",
          content: { activityId: "base", componentKey: "lesson-1-1-practice" },
        }),
        makeSection({
          id: "s2",
          sequenceOrder: 2,
          sectionType: "activity",
          optionalExample: 12,
          openExample: open,
          content: { activityId: "task", componentKey: "lesson-1-1-practice" },
        }),
      ];
      render(
        <PhaseRenderer
          phaseType="independent_practice"
          sections={sections}
          lessonId="l"
          phaseNumber={2}
        />,
      );
      const panel = screen.getByText("Optional scored question · Example 12").closest("details")!;
      expect(panel.open).toBe(open);
      expect(panel.id).toBe("optional-task");
      expect(panel.querySelector('[data-activity-id="task"]')).toBeTruthy();
      expect(panel.querySelector('[data-activity-id="base"]')).toBeNull();
      expect(screen.getAllByTestId("activity-renderer")[0]).toHaveAttribute(
        "data-activity-id",
        open ? "task" : "base",
      );
    },
  );

  describe("section type mapping", () => {
    it("renders text section via LessonMarkdownRenderer", async () => {
      render(
        <PhaseRenderer
          phaseType={phaseType}
          sections={[makeSection({ sectionType: "text", content: { markdown: "Hello world" } })]}
        />,
      );
      await waitFor(() => {
        expect(screen.getByTestId("markdown-renderer")).toBeInTheDocument();
        expect(screen.getByText("Hello world")).toBeInTheDocument();
      });
    });

    it("renders video section via VideoPlayer", () => {
      render(
        <PhaseRenderer
          phaseType={phaseType}
          sections={[
            makeSection({
              sectionType: "video",
              content: { videoUrl: "https://youtu.be/abc", duration: 5 },
            }),
          ]}
        />,
      );
      expect(screen.getByTestId("video-player")).toBeInTheDocument();
    });

    it("renders callout section via CalloutBox", () => {
      render(
        <PhaseRenderer
          phaseType={phaseType}
          sections={[
            makeSection({
              sectionType: "callout",
              content: { variant: "tip", text: "This is a tip." },
            }),
          ]}
        />,
      );
      expect(screen.getByTestId("callout-box")).toBeInTheDocument();
    });

    it("renders activity section via ActivityRenderer", () => {
      render(
        <PhaseRenderer
          phaseType={phaseType}
          sections={[
            makeSection({
              sectionType: "activity",
              content: { componentKey: "graphing-explorer", activityId: "act-1" },
            }),
          ]}
        />,
      );
      expect(screen.getByTestId("activity-renderer")).toHaveAttribute("data-mode", "practice");
    });

    it("uses teaching mode for worked-example phases", () => {
      render(
        <PhaseRenderer
          phaseType="worked_example"
          mode="practice"
          sections={[
            makeSection({
              sectionType: "activity",
              content: { componentKey: "rate-of-change-calculator", activityId: "act-worked" },
            }),
          ]}
        />,
      );
      expect(screen.getByTestId("activity-renderer")).toHaveAttribute("data-mode", "teaching");
    });

    it("forwards activity props to ActivityRenderer", () => {
      const activityProps = {
        sourceType: "function",
        data: { expression: "f(x) = -x^2 + 2x - 1" },
        interval: { start: -4, end: 4 },
      };
      render(
        <PhaseRenderer
          phaseType={phaseType}
          sections={[
            makeSection({
              sectionType: "activity",
              content: {
                componentKey: "rate-of-change-calculator",
                activityId: "activities:equation-worked",
                activityProps,
              },
            }),
          ]}
        />,
      );
      const renderer = screen.getByTestId("activity-renderer");
      expect(renderer).toHaveAttribute("data-component-key", "rate-of-change-calculator");
      expect(renderer).toHaveAttribute("data-activity-id", "activities:equation-worked");
      expect(renderer).toHaveAttribute("data-activity-props", JSON.stringify(activityProps));
      expect(JSON.parse(renderer.getAttribute("data-activity-props") ?? "")).toEqual(activityProps);
    });

    it("renders image section with img element", () => {
      render(
        <PhaseRenderer
          phaseType={phaseType}
          sections={[
            makeSection({
              sectionType: "image",
              content: { imageUrl: "/img/test.png", alt: "Test image" },
            }),
          ]}
        />,
      );
      expect(screen.getByRole("img")).toBeInTheDocument();
      expect(screen.getByAltText("Test image")).toBeInTheDocument();
    });

    it("renders image caption when provided", () => {
      render(
        <PhaseRenderer
          phaseType={phaseType}
          sections={[
            makeSection({
              sectionType: "image",
              content: { imageUrl: "/img/test.png", alt: "alt", caption: "Figure 1" },
            }),
          ]}
        />,
      );
      expect(screen.getByText("Figure 1")).toBeInTheDocument();
    });
  });

  describe("PhaseContainer wrapping", () => {
    it("wraps content in PhaseContainer with correct phaseType", () => {
      const { container } = render(
        <PhaseRenderer
          phaseType="explore"
          sections={[makeSection({ sectionType: "text", content: { markdown: "content" } })]}
        />,
      );
      const phaseContainer = container.querySelector('[data-testid="phase-container"]');
      expect(phaseContainer).toBeInTheDocument();
      expect(phaseContainer).toHaveAttribute("data-phase-type", "explore");
    });

    it("applies different phaseType to PhaseContainer", () => {
      const { container } = render(
        <PhaseRenderer
          phaseType="worked_example"
          sections={[makeSection({ sectionType: "text", content: { markdown: "x" } })]}
        />,
      );
      expect(container.querySelector('[data-phase-type="worked_example"]')).toBeInTheDocument();
    });
  });

  describe("multiple sections", () => {
    it("renders multiple sections in order", async () => {
      render(
        <PhaseRenderer
          phaseType={phaseType}
          sections={[
            makeSection({
              id: "s1",
              sequenceOrder: 1,
              sectionType: "text",
              content: { markdown: "First" },
            }),
            makeSection({
              id: "s2",
              sequenceOrder: 2,
              sectionType: "text",
              content: { markdown: "Second" },
            }),
          ]}
        />,
      );
      await waitFor(() => {
        expect(screen.getByText("First")).toBeInTheDocument();
        expect(screen.getByText("Second")).toBeInTheDocument();
      });
    });
  });

  it("reveals worked graphs and their conclusions in order and starts each example at step one", async () => {
    const display = (index: number) => {
      const example = lesson12Examples[index];
      return (
        <PhaseRenderer
          phaseType="worked_example"
          phaseNumber={index + 4}
          lessonId="module-1-lesson-2"
          sections={[
            {
              id: "before",
              sequenceOrder: 1,
              sectionType: "text",
              content: { markdown: example.worked },
            },
            {
              id: "graph",
              sequenceOrder: 2,
              sectionType: "activity",
              content: { componentKey: "lesson-1-1-practice", activityId: "graph" },
            },
            {
              id: "after",
              sequenceOrder: 3,
              sectionType: "text",
              content: { markdown: example.workedAfterGraph! },
            },
          ]}
        />
      );
    };
    const view = render(display(2));
    expect(await screen.findByText(/Step 1\. Make a table/)).toBeVisible();
    expect(screen.getByText(/Step 2\. Plot/)).not.toBeVisible();
    expect(screen.getByTestId("activity-renderer")).not.toBeVisible();
    const advance = () => fireEvent.click(screen.getByRole("button", { name: "Show next step" }));
    advance();
    expect(screen.getByTestId("activity-renderer")).toBeVisible();
    expect(screen.getByText(/Step 3\. Report/)).not.toBeVisible();
    advance();
    expect(screen.getByText(/Step 3\. Report/)).toBeVisible();
    view.rerender(display(0));
    expect(screen.getByText(/Step 1\. Write/)).toBeVisible();
    expect(screen.getByText(/Step 2\. Find/)).not.toBeVisible();
    expect(screen.getByText(/It touches/)).not.toBeVisible();
    advance();
    advance();
    expect(screen.getByTestId("activity-renderer")).not.toBeVisible();
    advance();
    expect(screen.getByTestId("activity-renderer")).toBeVisible();
    expect(screen.getByText(/It touches/)).toBeVisible();
    expect(screen.queryByRole("button", { name: "Show next step" })).toBeNull();
  });

  describe("empty state", () => {
    it("renders empty state message when no sections", () => {
      render(<PhaseRenderer phaseType={phaseType} sections={[]} />);
      expect(screen.getByText(/no content/i)).toBeInTheDocument();
    });
  });
});
