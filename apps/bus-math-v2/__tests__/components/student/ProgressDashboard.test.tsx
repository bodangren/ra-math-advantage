import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, Mock } from "vitest";
import { ProgressDashboard } from "@/components/student/ProgressDashboard";
import * as useStudyHooks from "@/hooks/useStudy";
import * as glossary from "@/lib/study/glossary";

vi.mock("@/hooks/useStudy");
vi.mock("@/lib/study/glossary");

describe("ProgressDashboard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (useStudyHooks.useStudyPreferences as Mock).mockReturnValue({
      preferences: { languageMode: "en_to_en" },
      languageMode: "en_to_en",
      updatePreferences: vi.fn(),
    });
    (useStudyHooks.useTermMastery as Mock).mockReturnValue([]);
    (useStudyHooks.useRecentSessions as Mock).mockReturnValue([]);
    (glossary.getAllGlossaryUnits as Mock).mockReturnValue([1, 3, 4, 5, 6]);
    (glossary.getGlossaryTermsByUnit as Mock).mockReturnValue([
      { slug: "term-1" },
      { slug: "term-2" },
    ]);
  });

  it("renders the progress dashboard page", () => {
    render(<ProgressDashboard />);
    expect(screen.getByRole("heading", { name: /study progress/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /study hub/i })).toHaveAttribute(
      "href",
      "/student/study",
    );
    expect(screen.getByText(/course mastery/i)).toBeInTheDocument();
    expect(screen.getByText("No study sessions yet.")).toBeInTheDocument();
    expect(screen.queryByText(/current streak|overall accuracy|great job/i)).toBeNull();
    expect(screen.queryByText("0%")).toBeNull();
  });

  it("labels coverage by unit and counts only terms in the glossary", () => {
    (useStudyHooks.useTermMastery as Mock).mockReturnValue([
      { termSlug: "term-1", seenCount: 1, correctCount: 1 },
      { termSlug: "retired", seenCount: 2, correctCount: 0 },
    ]);
    render(<ProgressDashboard />);
    expect(screen.getByRole("progressbar", { name: /unit 1/i })).toHaveAttribute(
      "aria-valuenow",
      "50",
    );
    expect(useStudyHooks.useTermMastery).toHaveBeenCalledTimes(1);
  });

  it("counts game answers separately from flashcard ratings and practice tests", () => {
    (useStudyHooks.useRecentSessions as Mock).mockReturnValue(
      [
        ["speed_round", 4, 1],
        ["matching", 6, 3],
        ["flashcards", 5, 4],
        ["srs_review", 3, 2],
        ["practice_test", 10, 10],
      ].map(([activityType, itemsSeen, itemsCorrect], i) => ({
        _id: String(i),
        activityType,
        endedAt: Date.now(),
        results: {
          itemsSeen,
          itemsCorrect,
          itemsIncorrect: Number(itemsSeen) - Number(itemsCorrect),
        },
      })),
    );
    render(<ProgressDashboard />);
    expect(useStudyHooks.useRecentSessions).toHaveBeenCalledWith(10);
    expect(screen.getByText("5 sessions shown")).toBeInTheDocument();
    expect(screen.getByText("4 of 10 correct (40%)")).toBeInTheDocument();
    expect(screen.getByText("6 of 8 recalled (75%)")).toBeInTheDocument();
    expect(screen.getByText(/Again.*missed/)).toBeInTheDocument();
    expect(screen.getByText("Due review")).toBeInTheDocument();
    expect(screen.getByText("10 of 10 correct")).toBeInTheDocument();
    expect(screen.queryByText(/srs review/i)).toBeNull();
  });

  it("keeps old count-only sessions out of accuracy calculations", () => {
    (useStudyHooks.useRecentSessions as Mock).mockReturnValue([
      {
        _id: "session-1",
        activityType: "flashcards",
        endedAt: Date.now(),
        results: { itemsSeen: 4, itemsCorrect: 0, itemsIncorrect: 0 },
      },
      {
        _id: "session-2",
        activityType: "matching",
        endedAt: Date.now(),
        results: { itemsSeen: 7, itemsCorrect: 0, itemsIncorrect: 0 },
      },
    ]);
    render(<ProgressDashboard />);
    expect(screen.getByText(/session history/i)).toBeInTheDocument();
    expect(screen.getByText("4 terms reviewed")).toBeInTheDocument();
    expect(screen.getByText("7 terms reviewed")).toBeInTheDocument();
    expect(screen.queryByText(/0%|0 of/)).toBeNull();
  });

  it("shows real zero scores without combining them with missing results", () => {
    (useStudyHooks.useRecentSessions as Mock).mockReturnValue([
      {
        _id: "missed",
        activityType: "speed_round",
        endedAt: Date.now(),
        results: { itemsSeen: 4, itemsCorrect: 0, itemsIncorrect: 4 },
      },
    ]);
    render(<ProgressDashboard />);
    expect(screen.getByText("0 of 4 correct (0%)")).toBeInTheDocument();
  });
});
