import { StrictMode } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SpeedRoundGame } from "@/components/student/SpeedRoundGame";

const { record, params } = vi.hoisted(() => ({ record: vi.fn(), params: vi.fn() }));
vi.mock("next/navigation", () => ({ useSearchParams: params }));
vi.mock("@/lib/study/utils", () => ({ shuffleArray: <T,>(array: T[]) => [...array] }));
vi.mock("@/hooks/useStudy", () => ({
  useStudyPreferences: () => ({ languageMode: "en_to_en" }),
  useRecordSession: () => record,
  getGlossaryTermDisplay: (term: { slug: string }) => ({
    prompt: "Term " + term.slug,
    answer: "Definition " + term.slug,
  }),
}));
vi.mock("@/lib/study/glossary", () => {
  const terms = Array.from({ length: 6 }, (_, i) => ({ slug: String(i + 1) }));
  return {
    GLOSSARY: terms,
    getGlossaryTermsByUnit: (unit: number) => (unit === 4 ? terms.slice(0, 2) : []),
  };
});
function button(name: string | RegExp) {
  return screen.getByRole("button", { name });
}
function selectUnit(value: string) {
  params.mockReturnValue(new URLSearchParams(value));
}

describe("SpeedRoundGame", () => {
  beforeEach(() => {
    record.mockReset().mockResolvedValue({});
    selectUnit("unit=4");
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("waits for Start, then presents only the selected unit and preserves its back link", async () => {
    vi.useFakeTimers();
    render(<SpeedRoundGame />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Speed Round");
    expect(screen.getByRole("link", { name: /Study Hub/ })).toHaveAttribute(
      "href",
      "/student/study?unit=4",
    );
    await act(async () => {
      await vi.advanceTimersByTimeAsync(95000);
    });
    expect(record).not.toHaveBeenCalled();
    expect(screen.queryByText("Term 1")).toBeNull();
    fireEvent.click(button("Start"));
    expect(screen.getByText("1:30")).toBeVisible();
    expect(screen.getByText("Term 1")).toHaveFocus();
    expect(screen.getAllByRole("button", { name: /Definition/ })).toHaveLength(2);
    expect(screen.queryByText("Definition 3")).toBeNull();
    expect(button("Definition 2")).toHaveClass("whitespace-normal");
  });

  it("keeps feedback visible, identifies both options and moves keyboard focus to the next question", async () => {
    const user = userEvent.setup();
    render(<SpeedRoundGame />);
    await user.click(button("Start"));
    const wrong = button("Definition 2");
    const right = button("Definition 1");
    wrong.focus();
    await user.keyboard("{Enter}");
    expect(wrong).toBeDisabled();
    expect(wrong).toHaveClass("border-red-600");
    expect(wrong).toHaveAccessibleName(/Your answer.*incorrect/i);
    expect(right).toHaveAccessibleName(/Correct answer/);
    expect(screen.getByText("Incorrect.")).toHaveFocus();
    expect(screen.getByText("Incorrect.")).toHaveAccessibleDescription(/Definition 1/);
    await user.tab();
    expect(button("Next question")).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.getByText("Term 2")).toHaveFocus();
    await user.click(button("Definition 2"));
    expect(screen.getByText("Correct.")).toHaveFocus();
    expect(screen.getByText("1 correct in a row")).toBeVisible();
    expect(record).not.toHaveBeenCalled();
  });

  it("records all answers once on the third mistake and preserves the final correction", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(5000);
    render(
      <StrictMode>
        <SpeedRoundGame />
      </StrictMode>,
    );
    fireEvent.click(button("Start"));
    for (const [i, answer] of [1, 1, 2, 1].entries()) {
      await act(async () => {
        await vi.advanceTimersByTimeAsync(2000);
      });
      fireEvent.click(button("Definition " + answer));
      if (i < 3) fireEvent.click(button("Next question"));
    }
    await act(async () => {
      await vi.advanceTimersByTimeAsync(100000);
    });
    expect(screen.getByText("1 of 4 correct.")).toHaveFocus();
    expect(button(/Definition 2.*Correct answer/)).toBeDisabled();
    expect(record).toHaveBeenCalledTimes(1);
    expect(record).toHaveBeenCalledWith({
      activityType: "speed_round",
      curriculumScope: { type: "unit", unitNumber: 4 },
      results: { itemsSeen: 4, itemsCorrect: 1, itemsIncorrect: 3, durationSeconds: 8 },
      startedAt: 5000,
      endedAt: 13000,
    });
    fireEvent.click(button("Play Again"));
    expect(screen.getByText("1:30")).toBeVisible();
    expect(button("Definition 1")).toBeEnabled();
  });

  it("pauses on feedback and records the extended deadline and active time at timeout", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(5000);
    selectUnit("");
    record.mockRejectedValueOnce(new Error("internal"));
    render(<SpeedRoundGame />);
    fireEvent.click(button("Start"));
    expect(screen.getAllByRole("button", { name: /Definition/ })).toHaveLength(4);
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    fireEvent.click(button("Definition 1"));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(91000);
    });
    expect(screen.getByRole("timer")).toHaveTextContent("1:26");
    expect(record).not.toHaveBeenCalled();
    fireEvent.click(button("Next question"));
    act(() => {
      vi.advanceTimersByTime(85000);
    });
    expect(screen.getByRole("timer")).toHaveTextContent("0:01");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
    expect(record).toHaveBeenCalledTimes(1);
    expect(record).toHaveBeenCalledWith(
      expect.objectContaining({
        curriculumScope: { type: "all_units" },
        results: { itemsSeen: 1, itemsCorrect: 1, itemsIncorrect: 0, durationSeconds: 90 },
        startedAt: 5000,
        endedAt: 186000,
      }),
    );
    expect(screen.getByRole("alert")).toHaveTextContent("The app could not confirm the save.");
  });

  it("lets an untimed student finish every term and excludes feedback from active time", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(5000);
    render(<SpeedRoundGame />);
    fireEvent.click(button("Untimed"));
    expect(screen.queryByRole("timer")).toBeNull();
    act(() => {
      vi.advanceTimersByTime(93000);
    });
    fireEvent.click(button("Definition 1"));
    act(() => {
      vi.advanceTimersByTime(13500);
    });
    fireEvent.click(button("Next question"));
    act(() => {
      vi.advanceTimersByTime(4500);
    });
    await act(async () => {
      fireEvent.click(button("Definition 2"));
    });
    expect(screen.getByText("2 of 2 correct.")).toHaveFocus();
    expect(record).toHaveBeenCalledExactlyOnceWith({
      activityType: "speed_round",
      curriculumScope: { type: "unit", unitNumber: 4 },
      results: { itemsSeen: 2, itemsCorrect: 2, itemsIncorrect: 0, durationSeconds: 97 },
      startedAt: 5000,
      endedAt: 116000,
    });
    fireEvent.click(button("Play Again"));
    expect(screen.queryByRole("timer")).toBeNull();
    expect(button("Definition 1")).toBeEnabled();
  });

  it("uses the last fraction of a second after a feedback pause", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
    render(<SpeedRoundGame />);
    fireEvent.click(button("Start"));
    act(() => {
      vi.advanceTimersByTime(89850);
    });
    fireEvent.click(button("Definition 1"));
    act(() => {
      vi.advanceTimersByTime(21234);
    });
    fireEvent.click(button("Next question"));
    act(() => {
      vi.advanceTimersByTime(149);
    });
    expect(record).not.toHaveBeenCalled();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1);
    });
    expect(record).toHaveBeenCalledWith(
      expect.objectContaining({
        endedAt: 111234,
        results: expect.objectContaining({ durationSeconds: 90 }),
      }),
    );
  });

  it("does not save a session or offer praise for an idle round", async () => {
    vi.useFakeTimers();
    render(<SpeedRoundGame />);
    fireEvent.click(button("Start"));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(90000);
    });
    expect(screen.getByText("You did not answer any questions.")).toBeVisible();
    expect(screen.queryByText(/Great|Well done/)).toBeNull();
    expect(record).not.toHaveBeenCalled();
  });

  it("clears feedback and restarts the clock without recording an unfinished round", async () => {
    vi.useFakeTimers();
    render(<SpeedRoundGame />);
    fireEvent.click(button("Start"));
    fireEvent.click(button("Definition 2"));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000);
    });
    expect(screen.getByText("1:30")).toBeVisible();
    expect(screen.getByText("Incorrect.")).toBeVisible();
    fireEvent.click(button("Reset Game"));
    expect(screen.getByText("1:30")).toBeVisible();
    expect(screen.queryByText("Incorrect.")).toBeNull();
    expect(record).not.toHaveBeenCalled();
  });

  it("does not substitute other units when the selected unit is unavailable", () => {
    selectUnit("unit=4extra");
    render(<SpeedRoundGame />);
    expect(screen.queryByRole("button", { name: "Start" })).toBeNull();
    expect(screen.getByText("Select a unit with at least two terms.")).toBeVisible();
  });
});
