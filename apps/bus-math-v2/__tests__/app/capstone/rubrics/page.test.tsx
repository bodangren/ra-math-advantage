import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import CapstoneRubricsPage from "../../../../app/capstone/rubrics/page";

describe("CapstoneRubricsPage", () => {
  it("renders the page with correct content and links", async () => {
    const page = await CapstoneRubricsPage();
    render(page);

    expect(
      screen.getByRole("heading", { level: 1, name: /Capstone Rubrics/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Back to Capstone Overview/i })).toHaveAttribute(
      "href",
      "/capstone",
    );
    expect(screen.getByRole("heading", { level: 2, name: /Pitch Rubric/i })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: /Model Tour Checklist/i }),
    ).toBeInTheDocument();
  });

  it("shows the formative total and excludes the Week 12 draft score", () => {
    render(<CapstoneRubricsPage />);
    expect(screen.getByRole("heading", { name: /Formative.*60%/i })).toBeInTheDocument();
    expect(screen.getByText(/142 points/)).toBeInTheDocument();
    expect(screen.getByText(/Weeks 2, 4, 6 and 10/)).toHaveTextContent("5 points each");
    expect(screen.getByText(/0, 0.5 or 1 point/)).toHaveTextContent("150-word");
    expect(screen.getByText(/Week 12 draft/)).toHaveTextContent(/feedback only/i);
  });

  it("explains plan scoring, live evidence and teacher review", () => {
    render(<CapstoneRubricsPage />);
    expect(screen.getByRole("heading", { name: /Final.*40%/i })).toBeInTheDocument();
    expect(screen.getByText(/24 points/)).toHaveTextContent("25 points");
    expect(screen.getByText(/three earlier unit models/i)).toHaveTextContent(
      /2 points.*cells.*sources.*assistance/i,
    );
    expect(screen.getByText(/Story .*4 points/i)).toBeInTheDocument();
    expect(screen.getByText(/Visuals .*3 points/i)).toBeInTheDocument();
    expect(screen.getByText(/Delivery .*3 points/i)).toBeInTheDocument();
    expect(screen.getByText(/Walk-through .*2 points/i)).toBeInTheDocument();
    expect(screen.getByText(/Technical accuracy .*1 point/i)).toBeInTheDocument();
    expect(screen.getByText(/Peer critique .*2 points/i)).toBeInTheDocument();
    expect(screen.getByText(/preliminary/i)).toHaveTextContent(/teacher/i);
    expect(screen.queryByRole("link", { name: /pdf|download/i })).not.toBeInTheDocument();
  });
});
