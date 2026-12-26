import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import CapstoneGuidelinesPage from "../../../../app/capstone/guidelines/page";

describe("CapstoneGuidelinesPage", () => {
  it("renders the page with correct content and links", async () => {
    const page = await CapstoneGuidelinesPage();
    render(page);

    expect(
      screen.getByRole("heading", { level: 1, name: /Capstone Guidelines/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Back to Capstone Overview/i })).toHaveAttribute(
      "href",
      "/capstone",
    );
    expect(screen.getByRole("heading", { level: 2, name: /Overview/i })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: /Key Deliverables/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/11 instructional days|11 days/i)).toHaveTextContent(
      /40-minute.*5-minute/,
    );
    expect(screen.getByText(/13-week capstone/i)).toHaveTextContent(/15 weeks/i);
    expect(screen.getByText(/10-slide storyboard/i)).toBeInTheDocument();
    expect(screen.getByText(/500-word final reflection/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /capstone rubrics/i })).toHaveAttribute(
      "href",
      "/capstone/rubrics",
    );
  });
});
