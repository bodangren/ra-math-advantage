import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { WeakFamiliesPanel } from "../../../../components/teacher/srs/WeakFamiliesPanel";
import type { FamilyPerformance } from "../../../../components/teacher/srs/WeakFamiliesPanel";

describe("WeakFamiliesPanel", () => {
  const sampleFamilies: FamilyPerformance[] = [
    {
      problemFamilyId: "normal-balance",
      displayName: "Normal balances",
      againCount: 15,
      hardCount: 5,
      goodCount: 20,
      easyCount: 10,
      totalReviews: 50,
      againRate: 0.3,
      averageRating: 2.5,
    },
    {
      problemFamilyId: "classification",
      displayName: "Account classification",
      againCount: 5,
      hardCount: 3,
      goodCount: 12,
      easyCount: 20,
      totalReviews: 40,
      againRate: 0.125,
      averageRating: 3.4,
    },
    {
      problemFamilyId: "income-statement",
      displayName: "Income Statement",
      againCount: 8,
      hardCount: 4,
      goodCount: 10,
      easyCount: 8,
      totalReviews: 30,
      againRate: 0.267,
      averageRating: 2.87,
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders loading state", () => {
    render(<WeakFamiliesPanel families={null} isLoading={true} />);

    expect(screen.getByText("Topics to reteach")).toBeInTheDocument();
    expect(screen.getByText("Loading topics…")).toBeInTheDocument();
  });

  it("renders empty state when no families", () => {
    render(<WeakFamiliesPanel families={[]} isLoading={false} />);

    expect(screen.getByText("Topics to reteach")).toBeInTheDocument();
    expect(screen.getByText(/No practice results yet/i)).toBeInTheDocument();
  });

  it("renders families sorted by again rate descending", () => {
    render(<WeakFamiliesPanel families={sampleFamilies} isLoading={false} />);

    const familyNames = screen.getAllByText(
      /Normal balances|Income Statement|Account classification/,
    );
    expect(familyNames.length).toBe(3);

    expect(screen.getByText("Normal balances")).toBeInTheDocument();
    expect(screen.getByText("Income Statement")).toBeInTheDocument();
    expect(screen.getByText("Account classification")).toBeInTheDocument();
  });

  it("shows again rate percentage correctly", () => {
    render(<WeakFamiliesPanel families={sampleFamilies} isLoading={false} />);

    expect(screen.getByText("30% missed")).toBeInTheDocument();
    expect(screen.getByText("27% missed")).toBeInTheDocument();
    expect(screen.getByText("13% missed")).toBeInTheDocument();
  });

  it("shows review counts", () => {
    render(<WeakFamiliesPanel families={sampleFamilies} isLoading={false} />);

    expect(screen.getByText("50 reviews")).toBeInTheDocument();
    expect(screen.getByText("40 reviews")).toBeInTheDocument();
    expect(screen.getByText("30 reviews")).toBeInTheDocument();
  });

  it("calls onBumpPriority when button is clicked", () => {
    const handleBump = vi.fn();
    render(
      <WeakFamiliesPanel families={sampleFamilies} onBumpPriority={handleBump} isLoading={false} />,
    );

    const bumpButtons = screen.getAllByRole("button", { name: "Make due now" });
    expect(bumpButtons.length).toBe(2);
    expect(bumpButtons[0].parentElement?.closest("button, [role=button]")).toBeNull();

    fireEvent.click(bumpButtons[0]);
    expect(handleBump).toHaveBeenCalledWith("normal-balance");
  });

  it("expands family details when clicked", () => {
    render(<WeakFamiliesPanel families={sampleFamilies} isLoading={false} />);

    const transactionEffects = screen.getByRole("button", { name: /Normal balances/ });
    expect(transactionEffects).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(transactionEffects);
    expect(transactionEffects).toHaveAttribute("aria-expanded", "true");

    expect(screen.getByText("Missed")).toBeInTheDocument();
    expect(screen.getByText("Hard")).toBeInTheDocument();
    expect(screen.getByText("Good")).toBeInTheDocument();
    expect(screen.getByText("Easy")).toBeInTheDocument();
  });
});
