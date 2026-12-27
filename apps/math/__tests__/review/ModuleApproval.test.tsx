import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { ModuleApproval } from "../../review/ModuleApproval";
import { lesson11Examples } from "../../curriculum/im3/lesson-1-1-revised";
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

it("shows each phase's rubric score and unverified checks without recording an approval", () => {
  const { cases } = catalog;
  render(
    <ModuleApproval
      catalog={{
        ...catalog,
        cases: [
          {
            ...cases[0],
            rubricScores: {
              worked: {
                marks: ["P", "P", "P", "P", "—"],
                note: "The graph was checked.",
                critical: [],
              },
              guided: {
                marks: ["P", "P", "P", "P", "U"],
                note: "A signed-in submission still needs verification.",
                critical: [],
              },
            },
          },
        ],
      }}
      initialDecisions={{}}
      saveDecision={vi.fn()}
    />,
  );
  expect(screen.getByRole("heading", { name: /Luna rubric score · 4\/4/ })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("tab", { name: /^Guided/ }));
  expect(screen.getByRole("heading", { name: /Luna rubric score · 4\/5/ })).toBeInTheDocument();
  expect(screen.getByText("A signed-in submission still needs verification.")).toBeInTheDocument();
  expect(screen.getByText("Response and grading · Unverified")).toBeInTheDocument();
  for (const choice of screen.getAllByRole("radio")) expect(choice).not.toBeChecked();
});

it("shows Worked 1 as math steps with the table before the plot and the range after the plot", () => {
  const [first] = lesson11Examples;
  const { container } = render(
    <ModuleApproval
      catalog={{
        ...catalog,
        cases: [
          {
            ...catalog.cases[0],
            workedSequence: true,
            modes: {
              ...catalog.cases[0].modes,
              worked: [
                { id: "steps", label: "Steps", markdown: first.worked },
                { id: "plot", label: "Graph", componentKey: "lesson-1-1-practice" },
                { id: "conclusion", label: "Conclusion", markdown: first.workedAfterGraph },
              ],
            },
          },
        ],
      }}
      initialDecisions={{}}
      saveDecision={vi.fn()}
    />,
  );
  const section = within(screen.getByRole("tabpanel"));
  expect(section.getAllByRole("heading", { name: /^Step [1-5]\./ })).toHaveLength(5);
  const table = section.getByRole("table");
  expect(within(table).getAllByRole("row")).toHaveLength(6);
  const plot = section.getByText("teaching component mounted");
  const range = section.getByRole("heading", { name: /^Step 5\./ });
  expect(table.compareDocumentPosition(plot) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(plot.compareDocumentPosition(range) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(container.querySelectorAll(".katex").length).toBeGreaterThan(8);
});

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

it("keeps the earlier review available without applying it to the revised phase", () => {
  const [first, second] = catalog.cases;
  const currentCatalog = { ...catalog, cases: [{ ...first, reviewRevision: "new" }, second] };
  const stored = {
    "test:quadratic:worked": { status: "rejected", feedback: "Show all steps." },
    "test:roots:worked": { status: "rejected", feedback: "Retain this review." },
  } as const;
  expect(phaseDecisions(currentCatalog, stored)).toEqual({
    "roots:worked": stored["test:roots:worked"],
  });
  expect(phaseDecisions(currentCatalog, stored, true)).toEqual({
    "quadratic:worked": stored["test:quadratic:worked"],
  });
});

it("gives a new revision only to Worked while keeping the practice decision", () => {
  const [first] = catalog.cases;
  const entry = { ...first, reviewRevision: "v2", phaseReviewRevisions: { worked: "steps" } };
  const current = { ...catalog, cases: [entry] };
  const rejection = { status: "rejected", feedback: "Show the table." } as const;
  const approval = { status: "approved", feedback: "" } as const;
  const stored = { "v2:quadratic:worked": rejection, "v2:quadratic:guided": approval };
  expect(phaseDecisions(current, stored)).toEqual({ "quadratic:guided": approval });
  expect(phaseDecisions(current, stored, true)).toEqual({ "quadratic:worked": rejection });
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
    "test:roots:worked:unplaced-1": first,
    "another:quadratic:worked:worked-1": first,
  };
  expect(phaseDecisions(catalog, old)).toEqual({
    "quadratic:guided": latest,
    "roots:independent": latest,
    "roots:worked": first,
  });
  expect(
    phaseDecisions(catalog, { ...old, "test:quadratic:guided": first })["quadratic:guided"],
  ).toEqual(first);
});

it("shows the complete attached Worked sequence and counts missing lesson practice", () => {
  const [example] = catalog.cases;
  render(
    <ModuleApproval
      catalog={{
        ...catalog,
        cases: [
          {
            ...example,
            workedSequence: true,
            modes: {
              worked: [
                { id: "text", label: "Explanation", markdown: "Read the given function." },
                ...example.modes.worked,
                { id: "range", label: "Range", markdown: "State the range." },
              ],
              guided: [],
              independent: [],
            },
          },
        ],
      }}
      initialDecisions={{ "quadratic:guided": { status: "rejected", feedback: "Missing" } }}
      saveDecision={vi.fn()}
    />,
  );
  const preview = screen.getByRole("tabpanel");
  expect(preview.textContent).toMatch(
    /Read the given function\.[\s\S]*teaching component mounted[\s\S]*State the range\./,
  );
  expect(screen.queryByLabelText("Version")).not.toBeInTheDocument();
  expect(screen.getByText("Guided 0/1 · Independent 0/1")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("tab", { name: /Guided.*Missing/ }));
  expect(
    screen.getByText("No Guided activity is attached to this lesson example."),
  ).toBeInTheDocument();
});

it("shows the objective, current phase outcome, and its evidence next to the preview", () => {
  const [example] = catalog.cases;
  render(
    <ModuleApproval
      catalog={{
        ...catalog,
        cases: [
          {
            ...example,
            phaseAudit: {
              objective: "Find the axis and choose symmetric inputs.",
              worked: { status: "partial", finding: "Show how to find the axis." },
              guided: { status: "fails", finding: "Require the student to enter the axis." },
              independent: { status: "missing", finding: "Add a new equation." },
              sources: ["Reveal IM3, printed p. 4, Example 1"],
            },
          },
        ],
      }}
      initialDecisions={{ "quadratic:worked": { status: "approved", feedback: "" } }}
      saveDecision={vi.fn()}
    />,
  );
  const audit = within(screen.getByRole("region", { name: "Phase audit" }));
  expect(audit.getByText("Find the axis and choose symmetric inputs.")).toBeInTheDocument();
  expect(audit.getByText("Show how to find the axis.")).toBeInTheDocument();
  expect(audit.getByText("Reveal IM3, printed p. 4, Example 1")).toBeInTheDocument();
  expect(screen.getByRole("radio", { name: "Approve" })).toBeChecked();
  fireEvent.click(screen.getByRole("tab", { name: /^Guided/ }));
  expect(audit.getByText("Require the student to enter the axis.")).toBeInTheDocument();
  expect(audit.queryByText("Show how to find the axis.")).not.toBeInTheDocument();
});
