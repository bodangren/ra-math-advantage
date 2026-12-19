import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PhaseRenderer, type ActivitySection } from "@/components/lesson/PhaseRenderer";
import { normalizeSeedProps } from "@/lib/activities/seed-props";

vi.mock("@/components/lesson/ActivityRenderer", () => ({
  ActivityRenderer: ({ componentKey, mode }: { componentKey: string; mode: string }) => (
    <div data-testid="activity">
      {componentKey} {mode}
    </div>
  ),
}));

const original = { variant: "explore", equation: "y = 1/x", title: "Sampling Explorer" };
const section: ActivitySection = {
  id: "sampling",
  sequenceOrder: 2,
  sectionType: "activity",
  content: {
    activityId: "sample",
    componentKey: "graphing-explorer",
    activityProps: normalizeSeedProps("graphing-explorer", original),
  },
};

describe("Lesson 8.1 Explore", () => {
  afterEach(() => vi.restoreAllMocks());

  it("compares a convenience sample with repeated draws of four distinct cards without submitting work", async () => {
    const user = userEvent.setup();
    const submit = vi.fn();
    const complete = vi.fn();
    const restore = vi.fn();
    render(
      <PhaseRenderer
        lessonId="module-8-lesson-1"
        phaseType="explore"
        sections={[section]}
        onActivitySubmit={submit}
        onActivityComplete={complete}
        onActivityRestore={restore}
      />,
    );
    const activity = within(screen.getByRole("region", { name: "Compare sampling methods" }));
    expect(screen.queryByTestId("activity")).not.toBeInTheDocument();
    expect(activity.getAllByRole("listitem")).toHaveLength(20);
    expect(activity.getByText("10 of 20 (50%)")).toBeVisible();
    expect(activity.getByText("4 of 4 (100%)")).toBeVisible();
    expect(activity.getByText(/convenience sample/i)).toBeVisible();
    const button = activity.getByRole("button", { name: "Draw 4 cards" });
    const result = activity.getByRole("status");
    const random = vi.spyOn(Math, "random").mockReturnValue(0.5);
    await user.click(button);
    expect(result).toHaveTextContent("2 of 4 (50%)");
    expect(result).toHaveTextContent("1, 2, 14, 18");
    expect(activity.getAllByText("Selected")).toHaveLength(4);
    random.mockReturnValue(0.25);
    await user.keyboard("{Enter}");
    expect(result).toHaveTextContent("1 of 4 (25%)");
    expect(result).toHaveTextContent("1, 8, 12, 16");
    expect(activity.getAllByText("Selected")).toHaveLength(4);
    expect(activity.getByText(/can differ by chance/i)).toBeVisible();
    expect(submit).not.toHaveBeenCalled();
    expect(complete).not.toHaveBeenCalled();
    expect(restore).not.toHaveBeenCalled();
  });

  it("also supports the original Explore props in teaching mode", () => {
    render(
      <PhaseRenderer
        lessonId="module-8-lesson-1"
        phaseType="explore"
        mode="teaching"
        sections={[{ ...section, content: { ...section.content, activityProps: original } }]}
      />,
    );
    expect(screen.getByRole("button", { name: "Draw 4 cards" })).toBeVisible();
  });

  it.each([
    ["module-7-lesson-3", "explore", section.content, "graphing-explorer explore"],
    ["module-8-lesson-1", "independent_practice", section.content, "graphing-explorer practice"],
    [
      "module-8-lesson-1",
      "explore",
      { ...section.content, activityProps: { equation: "y = x^2" } },
      "graphing-explorer explore",
    ],
    [
      "module-8-lesson-1",
      "explore",
      {
        ...section.content,
        activityProps: { equation: "y = 1/x", variant: "graph_system", linearEquation: "y = x" },
      },
      "graphing-explorer explore",
    ],
    [
      "module-8-lesson-1",
      "explore",
      { ...section.content, componentKey: "comprehension-quiz" },
      "comprehension-quiz practice",
    ],
  ] as const)(
    "keeps the existing renderer for %s %s %j",
    (lessonId, phaseType, content, expected) => {
      render(
        <PhaseRenderer
          lessonId={lessonId}
          phaseType={phaseType}
          sections={[{ ...section, content }]}
        />,
      );
      expect(screen.getByTestId("activity")).toHaveTextContent(expected);
      expect(screen.queryByRole("button", { name: "Draw 4 cards" })).not.toBeInTheDocument();
    },
  );
});
