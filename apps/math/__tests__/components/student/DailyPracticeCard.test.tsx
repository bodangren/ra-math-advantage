import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { DailyPracticeCard } from "@/components/student/DailyPracticeCard";

describe("DailyPracticeCard", () => {
  it("renders due count correctly when items are due", () => {
    render(
      <DailyPracticeCard dueCount={5} streak={3} lastPracticedAt="2026-04-15T10:00:00.000Z" />,
    );

    expect(screen.getByText("Daily Practice")).toBeInTheDocument();
    expect(screen.getByText("You have 5 items to review today.")).toBeInTheDocument();
    expect(screen.getByTestId("streak-value")).toHaveTextContent("3");
  });

  it("renders singular item text when due count is 1", () => {
    render(
      <DailyPracticeCard dueCount={1} streak={3} lastPracticedAt="2026-04-15T10:00:00.000Z" />,
    );

    expect(screen.getByText("You have 1 item to review today.")).toBeInTheDocument();
  });

  it("renders zero items due message", () => {
    render(
      <DailyPracticeCard dueCount={0} streak={3} lastPracticedAt="2026-04-15T10:00:00.000Z" />,
    );

    expect(screen.getByText("No practice due today. Come back tomorrow!")).toBeInTheDocument();
  });

  it("links to practice page", () => {
    render(
      <DailyPracticeCard dueCount={5} streak={3} lastPracticedAt="2026-04-15T10:00:00.000Z" />,
    );

    const link = screen.getByTestId("practice-link");
    expect(link).toHaveAttribute("href", "/student/im3/practice");
  });

  it("shows start practice when items are due", () => {
    render(
      <DailyPracticeCard dueCount={5} streak={3} lastPracticedAt="2026-04-15T10:00:00.000Z" />,
    );

    expect(screen.getByTestId("practice-link")).toHaveTextContent("Start Practice →");
  });

  it("offers skill practice with a quiet link when no items are due", () => {
    render(
      <DailyPracticeCard dueCount={0} streak={3} lastPracticedAt="2026-04-15T10:00:00.000Z" />,
    );

    const link = screen.getByTestId("practice-link");
    expect(link).toHaveTextContent("Practice a specific skill");
    expect(link).toHaveAttribute("href", "/student/im3/practice/skills");
    expect(link).not.toHaveClass("bg-primary");
  });

  it("shows the school day in Bangkok, not the UTC day", () => {
    // 06:30 on 5 January in Bangkok is still 4 January in UTC.
    render(<DailyPracticeCard dueCount={0} streak={1} lastPracticedAt="2027-01-04T23:30:00Z" />);
    expect(screen.getByText("Last practiced 1/5/2027")).toBeVisible();
  });

  it("renders last practiced date when available", () => {
    render(
      <DailyPracticeCard dueCount={5} streak={3} lastPracticedAt="2026-04-15T10:00:00.000Z" />,
    );

    expect(screen.getByText(/Last practiced/)).toBeInTheDocument();
  });

  it("hides an empty streak without hiding practice", () => {
    render(<DailyPracticeCard dueCount={5} streak={0} lastPracticedAt={null} />);

    expect(screen.queryByText(/streak/i)).toBeNull();
    expect(screen.queryByTestId("streak-value")).toBeNull();
    expect(screen.getByTestId("practice-link")).toBeVisible();
  });

  it("explains that a saturated queue is a review day", () => {
    render(
      <DailyPracticeCard
        dueCount={20}
        streak={3}
        lastPracticedAt="2026-04-15T10:00:00.000Z"
        reviewLoadState="saturated"
      />,
    );

    expect(screen.getByTestId("review-day-message")).toHaveTextContent("Review day");
  });
});
