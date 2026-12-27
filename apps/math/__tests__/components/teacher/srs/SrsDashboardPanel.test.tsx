import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  SrsDashboardPanel,
  type ClassHealth,
  type OverdueLoad,
  type PracticeStreak,
} from "@/components/teacher/srs/SrsDashboardPanel";

const defaultClassHealth: ClassHealth = {
  totalActiveStudents: 20,
  practicedToday: 15,
  avgStabilityDays: 0.85,
  totalCards: 500,
};

const defaultOverdueLoad: OverdueLoad = {
  totalOverdue: 30,
  perStudent: [
    { studentId: "s1", overdueCount: 10 },
    { studentId: "s2", overdueCount: 8 },
    { studentId: "s3", overdueCount: 7 },
    { studentId: "s4", overdueCount: 5 },
  ],
};

const defaultStreaks: PracticeStreak[] = [
  { studentId: "s1", displayName: "Alice Chen", streak: 14 },
  { studentId: "s2", displayName: "Bob Smith", streak: 10 },
  { studentId: "s3", displayName: "Carol Davis", streak: 7 },
];

describe("SrsDashboardPanel", () => {
  describe("layout", () => {
    it("renders section title", () => {
      render(
        <SrsDashboardPanel
          classHealth={defaultClassHealth}
          overdueLoad={defaultOverdueLoad}
          streaks={defaultStreaks}
        />,
      );

      expect(screen.getByText("Class practice")).toBeInTheDocument();
    });

    it("renders four stat cards", () => {
      render(
        <SrsDashboardPanel
          classHealth={defaultClassHealth}
          overdueLoad={defaultOverdueLoad}
          streaks={defaultStreaks}
        />,
      );

      const articles = screen.getAllByRole("article");
      expect(articles).toHaveLength(4);
    });
  });

  describe("active students card", () => {
    it("displays total active students", () => {
      render(
        <SrsDashboardPanel
          classHealth={defaultClassHealth}
          overdueLoad={defaultOverdueLoad}
          streaks={defaultStreaks}
        />,
      );

      expect(screen.getByText("20")).toBeInTheDocument();
      expect(screen.getByText("Students with cards")).toBeInTheDocument();
    });

    it("displays practiced today count", () => {
      render(
        <SrsDashboardPanel
          classHealth={defaultClassHealth}
          overdueLoad={defaultOverdueLoad}
          streaks={defaultStreaks}
        />,
      );

      expect(screen.getByText("15 practiced today")).toBeInTheDocument();
    });
  });

  describe("memory strength card", () => {
    it("displays mean stability in days", () => {
      render(
        <SrsDashboardPanel
          classHealth={defaultClassHealth}
          overdueLoad={defaultOverdueLoad}
          streaks={defaultStreaks}
        />,
      );

      expect(screen.getByText("0.85 days")).toBeInTheDocument();
      expect(screen.getByText("Memory strength")).toBeInTheDocument();
    });

    it("displays total cards count", () => {
      render(
        <SrsDashboardPanel
          classHealth={defaultClassHealth}
          overdueLoad={defaultOverdueLoad}
          streaks={defaultStreaks}
        />,
      );

      expect(screen.getByText("across 500 cards")).toBeInTheDocument();
    });
  });

  describe("overdue cards card", () => {
    it("displays total overdue count", () => {
      render(
        <SrsDashboardPanel
          classHealth={defaultClassHealth}
          overdueLoad={defaultOverdueLoad}
          streaks={defaultStreaks}
        />,
      );

      expect(screen.getByText("30")).toBeInTheDocument();
      expect(screen.getByText("Overdue Cards")).toBeInTheDocument();
    });

    it("displays students with overdue cards", () => {
      render(
        <SrsDashboardPanel
          classHealth={defaultClassHealth}
          overdueLoad={defaultOverdueLoad}
          streaks={defaultStreaks}
        />,
      );

      expect(screen.getByText(/4 students/)).toBeInTheDocument();
    });
  });

  describe("top streak card", () => {
    it("displays top streak value", () => {
      render(
        <SrsDashboardPanel
          classHealth={defaultClassHealth}
          overdueLoad={defaultOverdueLoad}
          streaks={defaultStreaks}
        />,
      );

      expect(screen.getByText("14")).toBeInTheDocument();
      expect(screen.getByText("Top Streak")).toBeInTheDocument();
    });

    it("displays top streaker name", () => {
      render(
        <SrsDashboardPanel
          classHealth={defaultClassHealth}
          overdueLoad={defaultOverdueLoad}
          streaks={defaultStreaks}
        />,
      );

      const topStreakCard = screen.getByText("Top Streak").closest("article");
      expect(topStreakCard?.textContent).toContain("Alice Chen");
    });
  });

  describe("practice streaks section", () => {
    it("shows additional streaks when more than one exists", () => {
      render(
        <SrsDashboardPanel
          classHealth={defaultClassHealth}
          overdueLoad={defaultOverdueLoad}
          streaks={defaultStreaks}
        />,
      );

      expect(screen.getByText("Practice Streaks")).toBeInTheDocument();
    });

    it("hides practice streaks section when only one or none", () => {
      render(
        <SrsDashboardPanel
          classHealth={defaultClassHealth}
          overdueLoad={defaultOverdueLoad}
          streaks={[defaultStreaks[0]]}
        />,
      );

      expect(screen.queryByText("Practice Streaks")).not.toBeInTheDocument();
    });

    it("displays up to 5 streak badges in practice streaks section", () => {
      const manyStreaks: PracticeStreak[] = [
        { studentId: "s1", displayName: "Alice", streak: 14 },
        { studentId: "s2", displayName: "Bob", streak: 10 },
        { studentId: "s3", displayName: "Carol", streak: 7 },
        { studentId: "s4", displayName: "Dave", streak: 5 },
        { studentId: "s5", displayName: "Eve", streak: 3 },
        { studentId: "s6", displayName: "Frank", streak: 2 },
      ];

      render(
        <SrsDashboardPanel
          classHealth={defaultClassHealth}
          overdueLoad={defaultOverdueLoad}
          streaks={manyStreaks}
        />,
      );

      const streaksSection = screen.getByText("Practice Streaks").nextElementSibling;
      expect(streaksSection?.textContent).toContain("Alice");
      expect(streaksSection?.textContent).toContain("Bob");
      expect(streaksSection?.textContent).toContain("Carol");
      expect(streaksSection?.textContent).toContain("Dave");
      expect(streaksSection?.textContent).toContain("Eve");
      expect(streaksSection?.textContent).not.toContain("Frank");
    });
  });

  describe("loading state", () => {
    it("shows skeleton when loading", () => {
      render(
        <SrsDashboardPanel
          classHealth={defaultClassHealth}
          overdueLoad={defaultOverdueLoad}
          streaks={defaultStreaks}
          isLoading={true}
        />,
      );

      const skeletons = screen
        .getAllByText("")
        .filter((el) => el.classList.contains("animate-pulse"));
      expect(skeletons.length).toBeGreaterThan(0);
    });
  });

  describe("empty state", () => {
    it("reports a failed class query", () => {
      render(<SrsDashboardPanel classHealth={null} overdueLoad={null} streaks={[]} />);

      expect(screen.getByText("Could not load.")).toBeInTheDocument();
    });
  });

  describe("edge cases", () => {
    it("handles zero overdue cards", () => {
      const noOverdue: OverdueLoad = {
        totalOverdue: 0,
        perStudent: [],
      };

      render(
        <SrsDashboardPanel classHealth={defaultClassHealth} overdueLoad={noOverdue} streaks={[]} />,
      );

      const overdueCard = screen.getByText("Overdue Cards").closest("article");
      expect(overdueCard?.textContent).toContain("0");
    });

    it("handles zero stability", () => {
      const zeroStability: ClassHealth = {
        ...defaultClassHealth,
        avgStabilityDays: 0,
      };

      render(
        <SrsDashboardPanel
          classHealth={zeroStability}
          overdueLoad={defaultOverdueLoad}
          streaks={defaultStreaks}
        />,
      );

      expect(screen.getByText("0 days")).toBeInTheDocument();
    });

    it("handles no streaks", () => {
      render(
        <SrsDashboardPanel
          classHealth={defaultClassHealth}
          overdueLoad={defaultOverdueLoad}
          streaks={[]}
        />,
      );

      expect(screen.getByText("No active streaks")).toBeInTheDocument();
    });

    it.each([
      [3.5, "3.5 days"],
      [1, "1 day"],
      [0.2, "0.2 days"],
    ] as const)("uses neutral units for %s", (days, label) => {
      render(
        <SrsDashboardPanel
          classHealth={{ ...defaultClassHealth, avgStabilityDays: days }}
          overdueLoad={defaultOverdueLoad}
          streaks={[]}
        />,
      );
      expect(screen.getByText(label)).toHaveClass("text-foreground");
    });

    it("retains card counts when sessions fail", () => {
      render(
        <SrsDashboardPanel
          classHealth={{ ...defaultClassHealth, practicedToday: null }}
          overdueLoad={defaultOverdueLoad}
          streaks={null}
        />,
      );
      expect(screen.getByText("Could not load.")).toBeVisible();
      expect(screen.getByText("0.85 days")).toBeVisible();
      expect(screen.queryByText(/practiced today|No active streaks/i)).toBeNull();
    });

    it("retains streaks when cards fail", () => {
      render(<SrsDashboardPanel classHealth={null} overdueLoad={null} streaks={defaultStreaks} />);
      expect(screen.getByText("Could not load.")).toBeVisible();
      expect(screen.getByText("14")).toBeVisible();
      expect(screen.queryByText("No practice data yet.")).toBeNull();
    });
  });
});
