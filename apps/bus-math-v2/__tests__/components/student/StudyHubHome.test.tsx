import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, it, expect, vi, Mock } from "vitest";
import { ExportPage } from "@/components/student/ExportPage";
import { StudyHubHome } from "@/components/student/StudyHubHome";
import * as useStudyHooks from "@/hooks/useStudy";
import * as glossary from "@/lib/study/glossary";

vi.mock("@/hooks/useStudy");
vi.mock("@/lib/study/glossary");
vi.mock("next/link", () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

describe("StudyHubHome", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise(() => {})),
    );
    (useStudyHooks.useStudyPreferences as Mock).mockReturnValue({
      preferences: { languageMode: "en_to_en" },
      languageMode: "en_to_en",
      updatePreferences: vi.fn(),
    });
    (useStudyHooks.useTermMastery as Mock).mockReturnValue([]);
    (useStudyHooks.useDueTerms as Mock).mockReturnValue([]);
    (useStudyHooks.useRecentSessions as Mock).mockReturnValue([]);
    (useStudyHooks.getGlossaryTermDisplay as Mock).mockReturnValue({
      prompt: "Test Term",
      answer: "Test Definition",
    });
    (glossary.getAllGlossaryUnits as Mock).mockReturnValue([1, 2, 3, 4, 5, 6, 7, 8]);
    (glossary.getGlossaryTermBySlug as Mock).mockReturnValue({
      slug: "term-1",
      term_en: "Test Term",
      def_en: "Test Definition",
      term_zh: "测试术语",
      def_zh: "测试定义",
      unitNumber: 1,
      topic: "Test Topic",
      synonyms: [],
      relatedTerms: [],
    });
  });

  it("renders the study hub home page", () => {
    render(<StudyHubHome />);
    expect(screen.getByRole("heading", { name: /study hub/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /export/i })).toBeNull();
    expect(screen.queryByText(/great job/i)).toBeNull();
    expect(screen.getByText(/rate a flashcard/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Due review/ })).toHaveTextContent(/new terms/i);
  });

  it("applies the selected unit to all four modes and the due count", () => {
    render(<StudyHubHome initialUnit={8} />);
    const select = screen.getByRole("combobox", { name: /unit/i });
    expect(screen.getAllByRole("option")).toHaveLength(9);
    for (const unit of ["8", "2", "all"]) {
      if (unit !== "8") fireEvent.change(select, { target: { value: unit } });
      expect(select).toHaveValue(unit);
      const suffix = unit === "all" ? "" : "?unit=" + unit;
      for (const [name, path] of [
        ["Flashcards", "flashcards"],
        ["Matching Game", "matching"],
        ["Speed Round", "speed-round"],
        ["Due review", "review"],
      ]) {
        expect(screen.getByRole("link", { name: new RegExp(name) })).toHaveAttribute(
          "href",
          "/student/study/" + path + suffix,
        );
      }
      expect(useStudyHooks.useDueTerms).toHaveBeenLastCalledWith(
        unit === "all" ? undefined : Number(unit),
      );
    }
  });

  it("uses all units for an unknown unit and distinguishes loading from zero due", () => {
    (useStudyHooks.useDueTerms as Mock).mockReturnValue(undefined);
    render(<StudyHubHome initialUnit={9} />);
    expect(screen.getByRole("combobox")).toHaveValue("all");
    expect(screen.queryByText("0 terms")).toBeNull();
    expect(screen.getByRole("link", { name: /Due review/ })).toHaveAttribute(
      "href",
      "/student/study/review",
    );
  });

  it("offers practice tests only when the teacher has approved the bank", () => {
    const { rerender } = render(<StudyHubHome />);
    expect(screen.queryByRole("link", { name: /Practice Tests/i })).toBeNull();
    rerender(<StudyHubHome practiceTestsEnabled />);
    expect(screen.getByRole("link", { name: /Practice Tests/i })).toHaveAttribute(
      "href",
      "/student/study/practice-tests",
    );
  });

  it("keeps due problems separate from the selected unit and its glossary terms", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(Response.json({ dueCount: 3 }));
    vi.mocked(useStudyHooks.useDueTerms).mockReturnValue([]);
    render(<StudyHubHome initialUnit={7} />);
    const link = await screen.findByRole("link", { name: /Daily Practice.*3 problems due/ });
    expect(link).toHaveAttribute("href", "/student/practice");
    expect(screen.getByText("0 terms")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "2" } });
    expect(link).toHaveTextContent("3 problems due");
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("shows zero only when the server confirms it", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(Response.json({ dueCount: 0 }));
    render(<StudyHubHome />);
    expect(await screen.findByText("0 problems due")).toBeInTheDocument();
  });

  it.each([
    ["server error", () => Response.json({ dueCount: 0 }, { status: 503 })],
    ["negative count", () => Response.json({ dueCount: -1 })],
    ["fractional count", () => Response.json({ dueCount: 0.5 })],
    ["missing count", () => Response.json({})],
    [
      "network error",
      () => {
        throw new Error("Offline");
      },
    ],
  ] as const)("keeps Daily Practice available after a %s", async (_, response) => {
    vi.mocked(fetch).mockImplementationOnce(async () => response());
    render(<StudyHubHome />);
    const link = await screen.findByRole("link", { name: /Daily Practice.*Count unavailable/ });
    expect(link).toHaveAttribute("href", "/student/practice");
    expect(link).not.toHaveTextContent("0 problems due");
  });

  it("shows due review count", () => {
    (useStudyHooks.useDueTerms as Mock).mockReturnValue([{ slug: "term-1" }, { slug: "term-2" }]);
    render(<StudyHubHome />);
    expect(screen.getByText("2 terms")).toBeInTheDocument();
  });

  it("shows recent study sessions", () => {
    (useStudyHooks.useRecentSessions as Mock).mockReturnValue([
      { _id: "session-1", activityType: "flashcards", endedAt: Date.now() },
    ]);
    render(<StudyHubHome />);
    expect(screen.getByText("Recent Study Sessions")).toBeInTheDocument();
  });

  it("shows weak topics with masteryScore below 0.5", () => {
    (useStudyHooks.useTermMastery as Mock).mockReturnValue([
      { termSlug: "term-1", masteryScore: 0.2, proficiencyBand: "learning" },
    ]);
    render(<StudyHubHome />);
    expect(screen.getByText("Terms to practice")).toBeInTheDocument();
    expect(screen.getByText("Test Term")).toBeInTheDocument();
  });

  it("does not show topics with masteryScore at or above 0.5 as weak", () => {
    (useStudyHooks.useTermMastery as Mock).mockReturnValue([
      { termSlug: "term-1", masteryScore: 0.6, proficiencyBand: "familiar" },
    ]);
    render(<StudyHubHome />);
    expect(screen.getByText("Terms to practice")).toBeInTheDocument();
    expect(screen.queryByText("Test Term")).not.toBeInTheDocument();
    expect(screen.getByText("No terms need extra practice.")).toBeInTheDocument();
  });
});

it("links the study data page back to the Study Hub", () => {
  render(<ExportPage />);
  expect(screen.getByRole("heading", { name: "Export Study Data" })).toBeVisible();
  expect(screen.getByRole("link", { name: "Back to Study Hub" })).toHaveAttribute(
    "href",
    "/student/study",
  );
});

it("uses local dates and times for the study CSV", async () => {
  const at = new Date(2026, 0, 1, 0, 15).getTime();
  (useStudyHooks.useExportData as Mock).mockReturnValue({
    termMastery: [{ termSlug: "cash", lastReviewedAt: at }],
    studySessions: [{ activityType: "quiz", startedAt: at, endedAt: at + 60000 }],
  });
  const blob = vi.fn<(file: Blob) => string>(() => "blob:study");
  vi.stubGlobal("URL", { createObjectURL: blob, revokeObjectURL: vi.fn() });
  const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  try {
    render(<ExportPage />);
    fireEvent.click(screen.getByRole("button", { name: "Download CSV" }));
    const reader = new FileReader();
    const text = await new Promise<string>((resolve, reject) => {
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsText(blob.mock.calls[0][0]);
    });
    expect(text.match(/2026-01-01 00:15:00/g)).toHaveLength(2);
    expect(text).toContain("2026-01-01 00:16:00");
  } finally {
    vi.unstubAllGlobals();
    click.mockRestore();
  }
});
