import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { ModuleApproval } from "../../review/ModuleApproval";
import type { ApprovalCatalog } from "../../review/types";

vi.mock("@/components/lesson/ActivityRenderer", () => ({
  ActivityRenderer: ({ mode }: { mode: string }) => <p>{mode} component mounted</p>,
}));

const catalog: ApprovalCatalog = {
  module: 1,
  title: "Quadratic Functions",
  revision: "test",
  lessons: [{ number: 1, title: "Graphing Quadratic Functions" }],
  cases: [
    {
      id: "quadratic",
      lesson: 1,
      title: "Graph a quadratic",
      modes: {
        worked: [
          { id: "worked-1", label: "Lesson seed", componentKey: "graphing-explorer", props: {} },
        ],
        guided: [
          { id: "guided-1", label: "Graph draft", componentKey: "graphing-explorer", props: {} },
        ],
        independent: [],
      },
    },
    {
      id: "roots",
      lesson: 1,
      title: "Find the roots",
      modes: { worked: [], guided: [], independent: [] },
    },
  ],
};

it("opens one example, saves separate decisions, and requires rejection feedback", async () => {
  const save = vi.fn(async () => undefined);
  render(<ModuleApproval catalog={catalog} initialDecisions={{}} saveDecision={save} />);
  expect(screen.getByRole("heading", { name: "Graph a quadratic" })).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Find the roots" })).toBeNull();
  expect(screen.getByText("teaching component mounted")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("radio", { name: "Approve" }));
  fireEvent.click(screen.getByRole("button", { name: "Save decision" }));
  await waitFor(() =>
    expect(save).toHaveBeenCalledWith("quadratic", "worked", "worked-1", "approved", ""),
  );

  fireEvent.click(screen.getByRole("tab", { name: /Guided/ }));
  expect(screen.getByText("guided component mounted")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("radio", { name: "Do not approve" }));
  fireEvent.click(screen.getByRole("button", { name: "Save decision" }));
  expect(screen.getByRole("alert")).toHaveTextContent(/Enter feedback/);
  expect(save).toHaveBeenCalledTimes(1);
  fireEvent.change(screen.getByRole("textbox", { name: "Feedback" }), {
    target: { value: "Keep the vertex hidden." },
  });
  fireEvent.click(screen.getByRole("button", { name: "Save decision" }));
  await waitFor(() =>
    expect(save).toHaveBeenCalledWith(
      "quadratic",
      "guided",
      "guided-1",
      "rejected",
      "Keep the vertex hidden.",
    ),
  );

  fireEvent.click(screen.getByRole("tab", { name: /Independent/ }));
  expect(screen.getByText("This mode has no authored preview.")).toBeInTheDocument();
  expect(screen.getByRole("radio", { name: "Approve" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "Next example" }));
  expect(screen.getByRole("heading", { name: "Find the roots" })).toBeInTheDocument();
});

it("restores feedback for its exact mode and variant", () => {
  render(
    <ModuleApproval
      catalog={catalog}
      initialDecisions={{
        "quadratic:worked:worked-1": { status: "rejected", feedback: "Add a labeled axis." },
      }}
      saveDecision={vi.fn()}
    />,
  );
  const panel = screen.getByRole("tabpanel");
  expect(within(panel).getByRole("radio", { name: "Do not approve" })).toBeChecked();
  expect(within(panel).getByRole("textbox", { name: "Feedback" })).toHaveValue(
    "Add a labeled axis.",
  );
});
