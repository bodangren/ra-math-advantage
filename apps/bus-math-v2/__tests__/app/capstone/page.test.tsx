import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";

import CapstonePage from "../../../app/capstone/page";

const mockQuery = vi.fn();
vi.mock("convex/browser", () => ({
  ConvexHttpClient: class {
    constructor() {}
    query = mockQuery;
  },
}));

vi.mock("@/convex/_generated/api", () => ({
  api: {
    public: {
      getCapstonePageData: "api.public.getCapstonePageData",
    },
  },
}));

const mockCapstoneData = {
  publishedWeeks: [
    ...Array.from({ length: 12 }, (_, i) => "capstone-week-" + (i + 1)),
    "capstone-investor-ready-plan",
  ],
  instructionalUnits: [
    {
      unitNumber: 1,
      title: "Balance by Design",
      drivingQuestion: "How do we keep the books balanced?",
      scenario: "Students set up a chart of accounts for a startup.",
      deliverable: "Chart of Accounts workbook",
      accountingFocus: "Accounting equation, account types",
      excelFocus: "Cell formatting, basic formulas",
      audience: "Peer review",
    },
    {
      unitNumber: 8,
      title: "Financing the Future",
      drivingQuestion: "How do we fund long-term growth?",
      scenario: "Students build a loan amortization model.",
      deliverable: "Amortization schedule",
      accountingFocus: "Time value of money",
      excelFocus: "PMT, FV, PV functions",
      audience: "Mock loan officer",
    },
  ],
  capstone: {
    unitNumber: 9,
    title: "Investor-Ready Capstone Project",
    drivingQuestion: "Can you defend a complete business plan?",
    scenario: "Build the linked investor workbook.",
    deliverable: "Linked business plan, pitch deck, and 3-minute model tour",
    accountingFocus: null,
    excelFocus: null,
    audience: "Demo Day judges",
  },
};

describe("CapstonePage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders hero content and navigation links", async () => {
    mockQuery.mockResolvedValueOnce(mockCapstoneData);
    const page = await CapstonePage();
    render(page);

    expect(
      screen.getByRole("heading", { level: 1, name: /Investor-Ready Capstone Project/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /capstone guidelines/i })).toHaveAttribute(
      "href",
      "/capstone/guidelines",
    );
    expect(screen.getByRole("link", { name: /rubrics/i })).toHaveAttribute(
      "href",
      "/capstone/rubrics",
    );
  });

  it("lists the second semester and all thirteen in-app milestones", async () => {
    mockQuery.mockResolvedValueOnce(mockCapstoneData);
    render(await CapstonePage());
    const weeks = screen.getByRole("list", { name: "Capstone weeks" });
    expect(weeks.querySelectorAll("li")).toHaveLength(13);
    expect(weeks.querySelector("a")).toHaveAttribute("href", "/student/lesson/capstone-week-1");
    expect(weeks.querySelector("li:last-child a")).toHaveAttribute(
      "href",
      "/student/lesson/capstone-investor-ready-plan",
    );
    expect(weeks).toHaveTextContent("Demo Day");
    expect(weeks).toHaveTextContent(/peer checklist 4/i);
    expect(screen.getByRole("link", { name: /Week 1.*Concept Proposal/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /download/i })).not.toBeInTheDocument();
  });
  it("keeps the unit summaries visible before the capstone is published", async () => {
    mockQuery.mockResolvedValueOnce({ ...mockCapstoneData, capstone: null });
    render(await CapstonePage());
    expect(screen.getByText("Chart of Accounts workbook")).toBeInTheDocument();
    expect(document.querySelector('a[href^="/student/lesson/"]')).toBeNull();
  });
  it("links only the available lessons during publication", async () => {
    mockQuery.mockResolvedValueOnce({ ...mockCapstoneData, publishedWeeks: ["capstone-week-2"] });
    render(await CapstonePage());
    expect(document.querySelectorAll('a[href^="/student/lesson/"]')).toHaveLength(1);
    expect(screen.getByRole("link", { name: /Week 2.*Market Research/ })).toBeVisible();
  });
  it("lists curriculum bridges for core units", async () => {
    mockQuery.mockResolvedValueOnce(mockCapstoneData);
    const page = await CapstonePage();
    render(page);

    expect(screen.getByText("Chart of Accounts workbook")).toBeInTheDocument();
    expect(screen.getByText(/Accounting equation, account types/i)).toBeInTheDocument();
    expect(screen.getByText("Amortization schedule")).toBeInTheDocument();
  });

  it("shows the unit title and scenario when a deliverable is missing", async () => {
    mockQuery.mockResolvedValueOnce({
      instructionalUnits: [{ ...mockCapstoneData.instructionalUnits[1], deliverable: null }],
      capstone: null,
    });
    render(await CapstonePage());
    expect(screen.getByRole("heading", { name: "Financing the Future" })).toBeInTheDocument();
    expect(screen.getByText("Students build a loan amortization model.")).toBeInTheDocument();
  });

  it("shows empty state when Convex data is unavailable", async () => {
    mockQuery.mockRejectedValueOnce(new Error("connection refused"));
    const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const page = await CapstonePage();
    render(page);

    expect(screen.getByText(/Curriculum data isn't available yet/i)).toBeInTheDocument();

    consoleErrorSpy.mockRestore();
  });
});
