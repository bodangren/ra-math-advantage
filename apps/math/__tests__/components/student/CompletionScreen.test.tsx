import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { CompletionScreen } from "@/components/student/CompletionScreen";
import { EmptyPracticeState } from "@/components/student/EmptyPracticeState";

describe("CompletionScreen", () => {
  it("renders completion message with card count", () => {
    render(<CompletionScreen completedCount={5} totalCount={10} />);

    expect(
      screen.getByText("All done for today! Come back tomorrow for your next review."),
    ).toBeInTheDocument();
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("renders dashboard link", () => {
    render(<CompletionScreen completedCount={3} totalCount={3} />);

    const link = screen.getByTestId("dashboard-link");
    expect(link).toHaveAttribute("href", "/student/dashboard");
  });

  it("renders check icon", () => {
    render(<CompletionScreen completedCount={2} totalCount={2} />);

    expect(screen.getByTestId("completion-check")).toBeInTheDocument();
  });

  it("uses correct heading", () => {
    render(<CompletionScreen completedCount={1} totalCount={1} />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Session complete");
  });
});

describe("EmptyPracticeState", () => {
  it("shows one statement and one lesson link without praise or a decorative control", () => {
    const { container } = render(
      <EmptyPracticeState continueUrl="/student/im3/lesson/module-1-lesson-1?phase=3" />,
    );
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Daily Practice");
    expect(screen.getByText("No practice is due today.")).toBeVisible();
    expect(screen.queryByText(/great work|tomorrow|ready soon/i)).toBeNull();
    expect(container.querySelector("svg")).toBeNull();
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Continue lesson" })).toHaveAttribute(
      "href",
      "/student/im3/lesson/module-1-lesson-1?phase=3",
    );
  });

  it("offers the dashboard when there is no available lesson", () => {
    render(<EmptyPracticeState />);
    expect(screen.getByRole("link", { name: "Dashboard" })).toHaveAttribute(
      "href",
      "/student/dashboard",
    );
  });
});
