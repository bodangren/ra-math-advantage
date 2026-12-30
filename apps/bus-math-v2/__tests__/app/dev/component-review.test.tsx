import { render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import ComponentReviewQueuePage from "@/app/dev/component-review/page";

const getQueue = vi.hoisted(() => vi.fn());
vi.mock("convex/react", () => ({ useQuery: getQueue, useMutation: vi.fn() }));
vi.mock("@/lib/component-approval/component-ids", () => ({
  getAllReviewableComponentIds: () => [
    { componentType: "practice", componentId: "example-practice" },
  ],
}));
vi.mock("@/lib/component-approval/version-hashes", () => ({
  computeComponentVersionHash: async () => "unresolved",
}));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("Page unavailable");
  },
}));

afterEach(() => {
  vi.unstubAllEnvs();
});

it("renders unreviewed components and shows only the version returned by the queue", () => {
  vi.stubEnv("NODE_ENV", "development");
  const { rerender } = render(<ComponentReviewQueuePage />);
  expect(screen.getByText("example-practice")).toBeVisible();
  expect(screen.queryByText(/Current hash/)).toBeNull();
  getQueue.mockReturnValue([
    {
      componentType: "practice",
      componentId: "example-practice",
      currentVersionHash: "version123",
      effectiveStatus: "stale",
    },
  ]);
  rerender(<ComponentReviewQueuePage />);
  expect(screen.getByText(/Current hash: version1/)).toBeVisible();
});

it("keeps the component review page out of production", () => {
  vi.stubEnv("NODE_ENV", "production");
  expect(() => render(<ComponentReviewQueuePage />)).toThrow("Page unavailable");
});
