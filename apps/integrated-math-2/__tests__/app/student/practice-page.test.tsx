import { fireEvent, render, screen } from "@testing-library/react";
import { it, expect, vi } from "vitest";
const q = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/server", () => ({ requireStudentSessionClaims: async () => ({ sub: "s" }) }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: q,
  internal: {
    activities: {
      getApprovedPerpendicularBisectorPilot: "p",
      getApprovedTriangleOrderingPractice: "t",
    },
  },
}));
vi.mock("@/components/student/PerpendicularBisectorPilot", () => ({
  PerpendicularBisectorPilot: ({ items }: { items: unknown[] }) =>
    items.length ? <input aria-label="Pilot answer" /> : <p>This practice is not available.</p>,
}));
vi.mock("@/components/student/TriangleOrderingPractice", () => ({
  TriangleOrderingPractice: () => <input aria-label="Triangle answer" />,
}));
import Page from "@/app/student/practice/page";
it("loads both bounded practices", async () => {
  q.mockResolvedValue([]);
  render(await Page());
  expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  expect(screen.getByRole("heading", { level: 1, name: "Practice" })).toBeVisible();
  for (const name of ["Perpendicular bisector practice", "Triangle ordering practice"]) {
    expect(screen.getByRole("region", { name })).toContainElement(
      screen.getByRole("heading", { level: 2, name }),
    );
  }
  expect(screen.getByRole("link", { name: "Back to My lessons" })).toHaveAttribute(
    "href",
    "/student/dashboard",
  );
  expect(q).toHaveBeenCalledTimes(2);
});
it("shows confirmed triangle completion after reload without replacing the bisector", async () => {
  q.mockImplementation(async (key) => (key === "t" ? "complete" : []));
  render(await Page());
  const section = screen.getByRole("region", { name: "Triangle ordering practice" });
  expect(section).toContainElement(screen.getByRole("status"));
  expect(screen.getByRole("status")).toHaveTextContent("Practice complete.");
  expect(screen.queryByLabelText("Triangle answer")).toBeNull();
  expect(screen.getByText("This practice is not available.")).toBeVisible();
});

it("shows only confirmed bisector completion on reload and keeps triangle work", async () => {
  q.mockResolvedValue([]);
  const page = render(await Page());
  expect(screen.getByText("This practice is not available.")).toBeInTheDocument();
  expect(screen.queryByText("Practice complete.")).not.toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Triangle answer"), { target: { value: "keep" } });
  q.mockImplementation(async (key) => (key === "p" ? "complete" : []));
  page.rerender(await Page());
  expect(q).toHaveBeenCalledWith("p", { userId: "s" });
  expect(screen.getByRole("status")).toHaveTextContent("Practice complete.");
  expect(screen.queryByText("This practice is not available.")).not.toBeInTheDocument();
  expect(screen.queryByLabelText("Pilot answer")).not.toBeInTheDocument();
  expect(screen.getByLabelText("Triangle answer")).toHaveValue("keep");
});
it("remounts only the pilot when its Independent question changes", async () => {
  const independent = {
    mode: "independent_practice",
    attemptNumber: 3,
    prompt: "Original",
    correctionPrompt: "Missed equation",
    activityId: "i",
  };
  q.mockImplementation(async (key) => (key === "p" ? [{ ...independent }] : []));
  const page = render(await Page());
  const fill = (label: string, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  fill("Triangle answer", "keep");
  fill("Pilot answer", "keep this question");
  page.rerender(await Page());
  expect(screen.getByLabelText("Pilot answer")).toHaveValue("keep this question");
  independent.correctionPrompt = "A different missed equation";
  page.rerender(await Page());
  expect(screen.getByLabelText("Pilot answer")).toHaveValue("");
  fill("Pilot answer", "keep this question");
  independent.attemptNumber++;
  page.rerender(await Page());
  expect(screen.getByLabelText("Pilot answer")).toHaveValue("");
  fill("Pilot answer", "on another tab");
  independent.prompt = "Updated question";
  page.rerender(await Page());
  expect(screen.getByLabelText("Pilot answer")).toHaveValue("");
  expect(screen.getByLabelText("Triangle answer")).toHaveValue("keep");
});
