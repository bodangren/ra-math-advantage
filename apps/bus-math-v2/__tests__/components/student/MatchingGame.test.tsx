import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MatchingGame } from "@/components/student/MatchingGame";

const { record, params } = vi.hoisted(() => ({ record: vi.fn(), params: vi.fn() }));
vi.mock("next/navigation", () => ({ useSearchParams: params }));
vi.mock("@/hooks/useStudy", () => ({
  useStudyPreferences: () => ({ languageMode: "en_to_en" }),
  useRecordSession: () => record,
  getGlossaryTermDisplay: (term: { slug: string }) => ({
    prompt: "Term " + term.slug,
    answer: "Definition " + term.slug,
  }),
}));
vi.mock("@/lib/study/glossary", () => {
  const terms = Array.from({ length: 8 }, (_, i) => ({ slug: String(i + 1) }));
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

describe("MatchingGame", () => {
  beforeEach(() => {
    record.mockReset().mockResolvedValue({});
    selectUnit("unit=4");
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("keeps a small unit on the board and in the Study Hub link", () => {
    render(<MatchingGame />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/Matching/);
    expect(screen.getByRole("link", { name: /Study Hub/ })).toHaveAttribute(
      "href",
      "/student/study?unit=4",
    );
    expect(screen.getAllByRole("button", { name: /^(Term|Definition) / })).toHaveLength(4);
    expect(button("Definition 1")).toHaveAttribute("aria-pressed", "false");
    expect(button("Definition 1")).toHaveClass("whitespace-normal");
    expect(screen.queryByText("Term 3")).toBeNull();
  });

  it("shows at most six pairs in all units and has stable initial markup", () => {
    selectUnit("");
    expect(renderToString(<MatchingGame />)).toEqual(renderToString(<MatchingGame />));
    render(<MatchingGame />);
    expect(screen.getAllByRole("button", { name: /^(Term|Definition) / })).toHaveLength(12);
    expect(screen.getByRole("link", { name: /Study Hub/ })).toHaveAttribute(
      "href",
      "/student/study",
    );
  });

  it("never substitutes other terms for an empty or invalid unit", () => {
    selectUnit("unit=4x");
    render(<MatchingGame />);
    expect(screen.getByText("No terms are available for this unit.")).toBeVisible();
    expect(screen.queryByRole("button", { name: /Term/ })).toBeNull();
    expect(record).not.toHaveBeenCalled();
  });

  it("allows a keyboard correction and records the actual number of attempts and duration", async () => {
    const user = userEvent.setup();
    const clock = vi.spyOn(Date, "now").mockReturnValue(5000);
    render(<MatchingGame />);
    async function choose(name: string) {
      button(name).focus();
      await user.keyboard("{Enter}");
    }
    await choose("Term 1");
    expect(button("Term 1")).toHaveAttribute("aria-pressed", "true");
    await choose("Definition 2");
    expect(screen.getByRole("status")).toHaveTextContent("These cards do not match.");
    expect(button(/Term 1/)).toHaveClass("border-red-600");
    await choose("Term 1");
    await choose("Definition 1");
    expect(button(/Term 1/)).toBeDisabled();
    expect(record).not.toHaveBeenCalled();
    clock.mockReturnValue(12500);
    await choose("Definition 2");
    await choose("Term 2");
    expect(await screen.findByText("2 matches in 3 attempts.")).toHaveFocus();
    expect(record).toHaveBeenCalledTimes(1);
    expect(record).toHaveBeenCalledWith({
      activityType: "matching",
      curriculumScope: { type: "unit", unitNumber: 4 },
      results: { itemsSeen: 3, itemsCorrect: 2, itemsIncorrect: 1, durationSeconds: 7 },
      startedAt: 5000,
      endedAt: 12500,
    });
    await user.click(button("Play Again"));
    expect(button("Term 1")).toBeEnabled();
    expect(button("Definition 2")).toHaveAttribute("aria-pressed", "false");
  });

  it("resets an unfinished game without saving partial answers and reports a failed save", async () => {
    record.mockRejectedValueOnce(new Error("server text"));
    render(<MatchingGame />);
    fireEvent.click(button("Term 1"));
    fireEvent.click(button("Definition 2"));
    fireEvent.click(button(/Reset/));
    expect(record).not.toHaveBeenCalled();
    for (const n of [1, 2]) {
      fireEvent.click(button("Term " + n));
      fireEvent.click(button("Definition " + n));
    }
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "The app could not confirm the save.",
    );
    expect(screen.getByText("2 matches in 2 attempts.")).toBeVisible();
    expect(record).toHaveBeenCalledTimes(1);
  });
});
