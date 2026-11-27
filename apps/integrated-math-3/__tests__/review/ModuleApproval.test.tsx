import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { ModuleApproval } from "../../review/ModuleApproval";
import { phaseDecisions } from "../../review/types";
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
          { id: "guided-2", label: "Alternate seed", markdown: "Alternate preview" },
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
  await waitFor(() => expect(save).toHaveBeenCalledWith("quadratic", "worked", "approved", ""));

  fireEvent.click(screen.getByRole("tab", { name: /Guided/ }));
  expect(screen.getByText("guided component mounted")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("radio", { name: "Do not approve" }));
  fireEvent.click(screen.getByRole("button", { name: "Save decision" }));
  expect(screen.getByRole("alert")).toHaveTextContent(/Enter feedback/);
  expect(save).toHaveBeenCalledTimes(1);
  fireEvent.change(screen.getByRole("textbox", { name: "Feedback" }), {
    target: { value: "Keep the vertex hidden." },
  });
  fireEvent.change(screen.getByLabelText("Version"), { target: { value: "1" } });
  expect(screen.getByText("Alternate preview")).toBeInTheDocument();
  expect(screen.getByRole("textbox", { name: "Feedback" })).toHaveValue("Keep the vertex hidden.");
  fireEvent.click(screen.getByRole("button", { name: "Save decision" }));
  await waitFor(() =>
    expect(save).toHaveBeenCalledWith("quadratic", "guided", "rejected", "Keep the vertex hidden."),
  );
  await waitFor(() => expect(screen.getByRole("progressbar")).toHaveValue(2));
  expect(screen.getByRole("progressbar")).toHaveAttribute("max", "6");
  fireEvent.change(screen.getByLabelText("Version"), { target: { value: "0" } });
  expect(screen.getByRole("radio", { name: "Do not approve" })).toBeChecked();

  fireEvent.click(screen.getByRole("tab", { name: /Independent/ }));
  expect(screen.getByText("This mode has no authored preview.")).toBeInTheDocument();
  expect(screen.getByRole("radio", { name: "Approve" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "Next example" }));
  expect(screen.getByRole("heading", { name: "Find the roots" })).toBeInTheDocument();
});

it("restores feedback for its phase on any version", () => {
  render(
    <ModuleApproval
      catalog={catalog}
      initialDecisions={{
        "quadratic:guided": { status: "rejected", feedback: "Add a labeled axis." },
      }}
      saveDecision={vi.fn()}
    />,
  );
  fireEvent.click(screen.getByRole("tab", { name: /Guided/ }));
  fireEvent.change(screen.getByLabelText("Version"), { target: { value: "1" } });
  const panel = screen.getByRole("tabpanel");
  expect(within(panel).getByRole("radio", { name: "Do not approve" })).toBeChecked();
  expect(within(panel).getByRole("textbox", { name: "Feedback" })).toHaveValue(
    "Add a labeled axis.",
  );
});

it("uses the latest legacy decision for each phase, then gives phase decisions priority", () => {
  const first = { status: "approved", feedback: "", savedAt: "2026-11-27T10:00:00.000Z" } as const;
  const latest = {
    status: "rejected",
    feedback: "Add a labeled axis.",
    savedAt: "2026-11-27T10:01:00.000Z",
  } as const;
  const old = {
    "test:quadratic:guided:guided-1": first,
    "test:quadratic:guided:guided-2": latest,
    "test:roots:independent:missing": latest,
    "another:quadratic:worked:worked-1": first,
  };
  expect(phaseDecisions(catalog, old)).toEqual({
    "quadratic:guided": latest,
    "roots:independent": latest,
  });
  expect(
    phaseDecisions(catalog, { ...old, "test:quadratic:guided": first })["quadratic:guided"],
  ).toEqual(first);
});
