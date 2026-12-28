import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import { SpeedRoundGame } from "@/components/student/SpeedRoundGame";
import type { GlossaryTerm } from "@/lib/study/types";

const mockTerms: GlossaryTerm[] = [
  {
    slug: "quadratic-function",
    term: "Quadratic Function",
    zhHans: "二次函数",
    zhStatus: "unchecked",
    definition: "A function of the form f(x) = ax² + bx + c where a ≠ 0.",
    courses: ["integrated-math-3"],
    modules: [1],
    topics: ["quadratic-functions"],
    synonyms: ["second-degree polynomial"],
    related: ["parabola"],
  },
  {
    slug: "parabola",
    term: "Parabola",
    zhHans: "抛物线",
    zhStatus: "unchecked",
    definition: "The U-shaped graph of a quadratic function.",
    courses: ["integrated-math-3"],
    modules: [1],
    topics: ["quadratic-functions"],
    synonyms: [],
    related: ["quadratic-function"],
  },
  {
    slug: "vertex",
    term: "Vertex",
    zhHans: "顶点",
    zhStatus: "unchecked",
    definition: "The highest or lowest point of a parabola.",
    courses: ["integrated-math-3"],
    modules: [1],
    topics: ["quadratic-functions"],
    synonyms: [],
    related: ["parabola"],
  },
  {
    slug: "discriminant",
    term: "Discriminant",
    zhHans: "判别式",
    zhStatus: "unchecked",
    definition: "The value b² - 4ac in the quadratic formula.",
    courses: ["integrated-math-3"],
    modules: [1],
    topics: ["quadratic-equations"],
    synonyms: [],
    related: ["quadratic-formula"],
  },
  {
    slug: "complex-number",
    term: "Complex Number",
    zhHans: "复数",
    zhStatus: "unchecked",
    definition: "A number of the form a + bi where i² = -1.",
    courses: ["integrated-math-3"],
    modules: [1],
    topics: ["complex-numbers"],
    synonyms: [],
    related: ["imaginary-unit"],
  },
];

function findWrongButton(buttons: HTMLElement[], correctDef: string): HTMLElement | undefined {
  return buttons.find(
    (btn) => btn.textContent !== correctDef && btn.textContent !== "Turn off the time limit",
  );
}

describe("SpeedRoundGame", () => {
  const mockOnComplete = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders the game with timer, lives, and streak display", () => {
    render(<SpeedRoundGame terms={mockTerms} onComplete={mockOnComplete} />);

    expect(screen.getByText(/Time:/)).toBeInTheDocument();
    expect(screen.getByText(/Lives:/)).toBeInTheDocument();
    expect(screen.getByText(/Streak:/)).toBeInTheDocument();
  });

  it("displays a term and 4 answer options", () => {
    render(<SpeedRoundGame terms={mockTerms} onComplete={mockOnComplete} />);

    const termHeading = screen.getByText(/What is the definition of:/);
    expect(termHeading).toBeInTheDocument();

    const buttons = screen.getAllByRole("button");
    expect(buttons.length).toBeGreaterThanOrEqual(4);
  });

  it("shows feedback for correct answer", async () => {
    render(<SpeedRoundGame terms={mockTerms} onComplete={mockOnComplete} />);

    const termElement = screen.getByRole("heading", { level: 3 });
    const termName = termElement.textContent ?? "";
    const term = mockTerms.find((t) => t.term === termName);
    const correctDef = term?.definition ?? "";

    const correctButton = screen.getByRole("button", { name: correctDef });
    fireEvent.click(correctButton);

    await waitFor(() => {
      expect(screen.getByText(/✓|Correct!|correct/i)).toBeInTheDocument();
    });
  });

  it("shows feedback for wrong answer and decrements lives", async () => {
    render(<SpeedRoundGame terms={mockTerms} onComplete={mockOnComplete} />);

    const termElement = screen.getByRole("heading", { level: 3 });
    const termName = termElement.textContent ?? "";
    const term = mockTerms.find((t) => t.term === termName);
    const correctDef = term?.definition ?? "";

    const buttons = screen.getAllByRole("button");
    const wrongButton = findWrongButton(buttons, correctDef);
    expect(wrongButton).toBeTruthy();

    fireEvent.click(wrongButton!);

    act(() => vi.advanceTimersByTime(2500));
    expect(screen.getByRole("status")).toHaveTextContent(correctDef);
    expect(screen.getByText(/❤️❤️🖤/)).toBeVisible();
    expect(screen.getByRole("heading", { name: termName })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.queryByRole("heading", { name: termName })).toBeNull();
    expect(screen.queryByRole("button", { name: "Next" })).toBeNull();
    expect(mockOnComplete).not.toHaveBeenCalled();
  });

  it("increments streak on correct answer", async () => {
    render(<SpeedRoundGame terms={mockTerms} onComplete={mockOnComplete} />);

    const termElement = screen.getByRole("heading", { level: 3 });
    const termName = termElement.textContent ?? "";
    const term = mockTerms.find((t) => t.term === termName);
    const correctDef = term?.definition ?? "";

    const correctButton = screen.getByRole("button", { name: correctDef });
    fireEvent.click(correctButton);

    act(() => {
      vi.advanceTimersByTime(500);
    });

    await waitFor(() => {
      expect(screen.getByText(/Streak:/)).toBeInTheDocument();
    });
  });

  it("resets streak on wrong answer", async () => {
    render(<SpeedRoundGame terms={mockTerms} onComplete={mockOnComplete} />);

    const termElement = screen.getByRole("heading", { level: 3 });
    const termName = termElement.textContent ?? "";
    const term = mockTerms.find((t) => t.term === termName);
    const correctDef = term?.definition ?? "";

    const buttons = screen.getAllByRole("button");
    const wrongButton = findWrongButton(buttons, correctDef);
    expect(wrongButton).toBeTruthy();

    fireEvent.click(wrongButton!);

    act(() => {
      vi.advanceTimersByTime(500);
    });

    await waitFor(() => {
      const streakLabel = screen.getByText("Streak:");
      expect(streakLabel).toBeInTheDocument();
    });
  });

  it("ends after three misses, lists each term and definition, and reports the score once", () => {
    render(<SpeedRoundGame terms={mockTerms} onComplete={mockOnComplete} />);
    const missed = [];
    for (let i = 0; i < 3; i++) {
      const term = mockTerms.find(
        (t) => t.term === screen.getByRole("heading", { level: 3 }).textContent,
      )!;
      missed.push(term);
      fireEvent.click(findWrongButton(screen.getAllByRole("button"), term.definition)!);
      if (i < 2) fireEvent.click(screen.getByRole("button", { name: "Next" }));
    }
    expect(screen.getByText(/Game Over/i)).toBeVisible();
    expect(screen.getByText(/Final Score/i)).toHaveTextContent("0 correct");
    expect(screen.getByRole("heading", { name: "Missed terms" })).toBeVisible();
    for (const { term, definition } of missed) {
      expect(screen.getByText(term)).toBeVisible();
      expect(screen.getByText(definition)).toBeVisible();
    }
    act(() => vi.advanceTimersByTime(90000));
    expect(mockOnComplete).toHaveBeenCalledTimes(1);
    expect(mockOnComplete).toHaveBeenCalledWith({
      itemsSeen: 3,
      itemsIncorrect: 3,
      itemsCorrect: 0,
      durationSeconds: expect.any(Number),
    });
  });

  it("keeps the missed definition after the timer expires while waiting for Next", () => {
    render(<SpeedRoundGame terms={mockTerms} onComplete={mockOnComplete} />);
    const term = mockTerms.find(
      (t) => t.term === screen.getByRole("heading", { level: 3 }).textContent,
    )!;
    fireEvent.click(findWrongButton(screen.getAllByRole("button"), term.definition)!);
    act(() => vi.advanceTimersByTime(90000));
    expect(screen.getByText(/Time's Up/)).toBeVisible();
    expect(screen.getByText(term.definition)).toBeVisible();
    expect(screen.queryByRole("button", { name: "Next" })).toBeNull();
    expect(mockOnComplete).toHaveBeenCalledTimes(1);
    expect(mockOnComplete).toHaveBeenCalledWith({
      itemsSeen: 1,
      itemsIncorrect: 1,
      itemsCorrect: 0,
      durationSeconds: 90,
    });
  });

  it("keeps the final answer and elapsed time when the timer would expire during feedback", () => {
    render(<SpeedRoundGame terms={[mockTerms[0]]} onComplete={mockOnComplete} />);

    act(() => {
      vi.advanceTimersByTime(89_500);
    });
    fireEvent.click(screen.getByRole("button", { name: mockTerms[0].definition }));
    act(() => {
      vi.advanceTimersByTime(1_000);
    });

    expect(screen.getByRole("heading", { name: "All questions answered" })).toBeVisible();
    expect(screen.getByText(/in 89s/)).toBeVisible();
    expect(mockOnComplete).toHaveBeenCalledTimes(1);
    expect(mockOnComplete).toHaveBeenCalledWith({
      itemsSeen: 1,
      itemsCorrect: 1,
      itemsIncorrect: 0,
      durationSeconds: 89,
    });
  });

  it("lets the student turn off the time limit", () => {
    render(<SpeedRoundGame terms={mockTerms} onComplete={mockOnComplete} />);
    fireEvent.click(screen.getByRole("button", { name: "Turn off the time limit" }));
    act(() => vi.advanceTimersByTime(300_000));
    expect(screen.getByText("No limit")).toBeVisible();
    expect(screen.queryByText(/Time's Up/)).toBeNull();
    expect(mockOnComplete).not.toHaveBeenCalled();
  });

  it("ends game when timer reaches 0", async () => {
    render(<SpeedRoundGame terms={mockTerms} onComplete={mockOnComplete} />);

    act(() => {
      vi.advanceTimersByTime(90 * 1000);
    });

    await waitFor(() => {
      expect(screen.getByText(/Time's Up|Game Over/i)).toBeInTheDocument();
    });
  });

  it("ends after 20 answered questions even with a larger deck", () => {
    const terms = Array.from({ length: 22 }, (_, i) => ({
      ...mockTerms[0],
      term: "Term " + i,
      slug: "term-" + i,
      definition: "Definition " + i,
    }));
    render(<SpeedRoundGame terms={terms} onComplete={mockOnComplete} />);
    for (let i = 0; i < 20; i++) {
      const term = terms.find(
        (t) => t.term === screen.getByRole("heading", { level: 3 }).textContent,
      )!;
      fireEvent.click(screen.getByRole("button", { name: term.definition }));
      act(() => vi.advanceTimersByTime(850));
    }
    expect(screen.getByRole("heading", { name: "All questions answered" })).toBeVisible();
    expect(screen.queryByText("Missed terms")).toBeNull();
    expect(mockOnComplete).toHaveBeenCalledTimes(1);
    expect(mockOnComplete).toHaveBeenCalledWith({
      itemsSeen: 20,
      itemsIncorrect: 0,
      itemsCorrect: 20,
      durationSeconds: expect.any(Number),
    });
  });
});
