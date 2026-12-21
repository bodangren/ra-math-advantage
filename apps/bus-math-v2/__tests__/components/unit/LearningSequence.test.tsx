import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LearningSequence } from "../../../components/unit/LearningSequence";
import { buildUnitContent } from "@/lib/test-utils/mock-factories";

describe("LearningSequence", () => {
  it("renders unit parts, lessons, activities, and milestones", () => {
    const unitContent = buildUnitContent({
      learningSequence: {
        weeks: [
          {
            weekNumber: 1,
            title: "Foundations",
            description: "Kickoff and baseline skills",
            days: [
              {
                day: 1,
                focus: "Launch",
                activities: ["Watch Sarah's story"],
                resources: ["Overview page"],
                milestone: "Define challenge",
              },
            ],
          },
        ],
      },
    });

    render(<LearningSequence learningSequence={unitContent.learningSequence} />);

    expect(screen.getByText(/Part 1/)).toBeInTheDocument();
    expect(screen.getByText("Lesson 1")).toBeInTheDocument();
    expect(screen.queryByText("Week 1")).not.toBeInTheDocument();
    expect(screen.getByText(/Launch/)).toBeInTheDocument();
    expect(screen.getByText(/Watch Sarah's story/)).toBeInTheDocument();
    expect(screen.getByText(/Define challenge/)).toBeInTheDocument();
  });
});
