import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { DailyPracticeCard } from "@/components/student/DailyPracticeCard";

it.each(["im3", "precalc"])("opens Daily Practice for %s", (courseKey) => {
  render(<DailyPracticeCard courseKey={courseKey} daily={{ today: 0, question: {} }} />);
  expect(screen.getByRole("link", { name: "Start practice" })).toHaveAttribute(
    "href",
    `/student/${courseKey}/practice`,
  );
});

it("shows the work of today, and says when the practice is finished", () => {
  const { rerender } = render(
    <DailyPracticeCard courseKey="im3" daily={{ today: 3, question: {} }} />,
  );
  expect(screen.getByRole("link", { name: "Continue practice" })).toBeVisible();
  expect(screen.getByText("Questions answered today: 3")).toBeVisible();
  rerender(<DailyPracticeCard courseKey="im3" daily={{ today: 9, question: null }} />);
  expect(screen.queryByTestId("practice-link")).toBeNull();
  expect(screen.getByText(/Come back tomorrow/)).toBeVisible();
});

it("keeps the link if the practice state cannot be loaded", () => {
  render(<DailyPracticeCard courseKey="im3" daily={null} />);
  expect(screen.getByRole("link", { name: "Start practice" })).toBeVisible();
});
