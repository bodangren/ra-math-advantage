import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { RecommendedNextPanel } from "@/components/student/RecommendedNextPanel";

it("shows a description only when it adds to the skill title", () => {
  render(
    <RecommendedNextPanel
      recommendedNext={[
        { nodeId: "a", title: "Factor", description: "Factor" },
        { nodeId: "b", title: "Solve", description: "Use inverse operations" },
      ]}
    />,
  );
  expect(screen.getAllByText("Factor")).toHaveLength(1);
  expect(screen.getByText("Use inverse operations")).toBeVisible();
});
