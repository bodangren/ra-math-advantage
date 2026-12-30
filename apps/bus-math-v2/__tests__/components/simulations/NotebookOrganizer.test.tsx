import { triggerDrag } from "@/lib/test-utils/mock-dnd";
import { render, screen, within } from "@testing-library/react";
import { act } from "react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { DropResult } from "@hello-pangea/dnd";

import type { NotebookOrganizerActivity } from "@/components/activities/simulations/NotebookOrganizer";
import {
  getNotebookFolderDroppableId,
  NotebookOrganizer,
  NOTEBOOK_QUEUE_DROPPABLE,
} from "@/components/activities/simulations/NotebookOrganizer";

const activity: NotebookOrganizerActivity = {
  id: "notebook-test",
  displayName: "Notebook Organizer Practice",
  description: "Sort the notebook notes",
  componentKey: "notebook-organizer",
  props: {
    mode: "guided_practice",
    title: "Notebook Organizer Practice",
    description: "Sort the notebook notes",
    items: [
      {
        id: "cash-note",
        label: "Cash on hand",
        amount: 100,
        category: "asset" as const,
        description: "Money available now",
        icon: "cash" as const,
      },
      {
        id: "owner-note",
        label: "Owner contribution",
        amount: 100,
        category: "equity" as const,
        description: "Sarah put money in",
        icon: "owner" as const,
      },
    ],
    initialMessage: "Sort the notes into the right folders.",
    successMessage: "Balanced and sorted.",
  },
  gradingConfig: null,
  standardId: null,
  createdAt: new Date("2026-01-01"),
  updatedAt: new Date("2026-01-01"),
};

describe("NotebookOrganizer", () => {
  const dragNoteTo = (itemId: string, category: "asset" | "liability" | "equity") =>
    act(() => {
      triggerDrag({
        draggableId: itemId,
        type: "DEFAULT",
        source: { droppableId: NOTEBOOK_QUEUE_DROPPABLE, index: 0 },
        destination: { droppableId: getNotebookFolderDroppableId(category), index: 0 },
        reason: "DROP",
        mode: "FLUID",
        combine: null,
      } as DropResult);
    });

  const submit = () => screen.getByRole("button", { name: "Submit" });

  it("waits for Submit after the last drop and sends only the student's placements", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(true);
    const onComplete = vi.fn();
    render(<NotebookOrganizer activity={activity} onSubmit={onSubmit} onComplete={onComplete} />);
    expect(screen.queryByText(/Drag items here/i)).toBeNull();
    for (const title of ["Assets", "Liabilities", "Equity"])
      expect(screen.getAllByText(title).length).toBeGreaterThan(0);
    dragNoteTo("cash-note", "asset");
    expect(submit()).toBeDisabled();
    dragNoteTo("owner-note", "equity");
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText("Balanced")).toBeVisible();
    expect(submit()).toBeEnabled();
    await user.click(submit());
    expect(onSubmit).toHaveBeenCalledTimes(1);
    const envelope = onSubmit.mock.calls[0][0];
    expect(envelope).toMatchObject({
      contractVersion: "practice.v1",
      activityId: "notebook-test",
      mode: "guided_practice",
      status: "submitted",
      answers: { "cash-note": "asset", "owner-note": "equity" },
      artifact: { kind: "notebook_organizer" },
    });
    expect(envelope.parts).toHaveLength(2);
    expect(envelope.parts[0]).not.toHaveProperty("isCorrect");
    expect(envelope.artifact.items[0]).not.toHaveProperty("category");
    expect(onComplete).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Submitted" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  });

  it("ignores canceled moves and lets a student drag a note back to the queue", () => {
    const onSubmit = vi.fn();
    render(<NotebookOrganizer activity={activity} onSubmit={onSubmit} />);
    dragNoteTo("cash-note", "asset");
    dragNoteTo("owner-note", "equity");
    const folder = getNotebookFolderDroppableId("asset");
    const move = (target: string | null) =>
      act(() => {
        triggerDrag({
          draggableId: "cash-note",
          type: "DEFAULT",
          source: { droppableId: folder, index: 0 },
          destination: target ? { droppableId: target, index: 0 } : null,
          reason: target ? "DROP" : "CANCEL",
          mode: "FLUID",
          combine: null,
        });
      });
    move(null);
    move(folder);
    move("unrelated-list");
    expect(submit()).toBeEnabled();
    move(NOTEBOOK_QUEUE_DROPPABLE);
    expect(submit()).toBeDisabled();
    expect(screen.getByRole("group", { name: "Place Cash on hand" })).toBeVisible();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("lets a keyboard user change a placement before submitting", async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    render(<NotebookOrganizer activity={activity} onComplete={onComplete} />);
    const place = async (name: string) => {
      screen.getAllByRole("button", { name })[0].focus();
      await user.keyboard("{Enter}");
    };
    await place("liability");
    await place("equity");
    expect(onComplete).not.toHaveBeenCalled();
    await place("Remove Cash on hand");
    expect(submit()).toBeDisabled();
    await place("asset");
    expect(onComplete).not.toHaveBeenCalled();
    await place("Submit");
    const saved = screen.getByRole("button", { name: "Submitted" });
    expect(saved).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onComplete).toHaveBeenCalledOnce();
    expect(onComplete).toHaveBeenCalledWith({
      totals: { asset: 100, equity: 100, liability: 0 },
      items: { "cash-note": "asset", "owner-note": "equity" },
    });
  });

  it("prevents changes and duplicate submissions during a save", async () => {
    const user = userEvent.setup();
    let finish!: (saved: boolean) => void;
    const onSubmit = vi.fn(
      () =>
        new Promise<boolean>((resolve) => {
          finish = resolve;
        }),
    );
    render(<NotebookOrganizer activity={activity} onSubmit={onSubmit} />);
    dragNoteTo("cash-note", "asset");
    dragNoteTo("owner-note", "equity");
    await user.dblClick(submit());
    expect(screen.getByRole("button", { name: "Saving" })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("button", { name: "Reset" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Remove Cash on hand" })).toBeDisabled();
    await act(async () => finish(true));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Submitted" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(submit()).toBeDisabled();
  });

  it("preserves the request on a failed save and permits a retry", async () => {
    const user = userEvent.setup();
    const onSubmit = vi
      .fn()
      .mockResolvedValueOnce(false)
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValue(true);
    render(<NotebookOrganizer activity={activity} onSubmit={onSubmit} />);
    dragNoteTo("cash-note", "asset");
    dragNoteTo("owner-note", "equity");
    await user.click(submit());
    expect(screen.getByRole("alert")).toHaveTextContent(/could not save/i);
    await user.click(submit());
    expect(submit()).toBeEnabled();
    await user.click(submit());
    expect(onSubmit.mock.calls[2]).toEqual(onSubmit.mock.calls[0]);
    expect(screen.getByRole("button", { name: "Submitted" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  });

  it("shows saved marks on separate lines and clears them on correction", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(true);
    render(
      <NotebookOrganizer activity={activity} onSubmit={onSubmit} missedNoteIds={["cash-note"]} />,
    );
    dragNoteTo("cash-note", "liability");
    dragNoteTo("owner-note", "equity");
    expect(screen.queryByText("Incorrect")).toBeNull();
    await user.click(submit());
    const note = within(screen.getByTestId("draggable-cash-note"));
    expect(note.getByText("Incorrect")).toBeVisible();
    expect(screen.getAllByText("Incorrect")).toHaveLength(1);
    expect(note.getByText("$100")).toHaveClass("block");
    expect(note.getByText("Cash on hand").closest(".bg-card")).toHaveClass("text-card-foreground");
    await user.click(note.getByRole("button", { name: "Remove Cash on hand" }));
    expect(screen.queryByText("Incorrect")).toBeNull();
    expect(submit()).toBeDisabled();
  });

  it("keeps marks on other missed notes while the student corrects one", async () => {
    const user = userEvent.setup();
    render(
      <NotebookOrganizer
        activity={activity}
        onSubmit={() => true}
        missedNoteIds={["cash-note", "owner-note"]}
      />,
    );
    dragNoteTo("cash-note", "liability");
    dragNoteTo("owner-note", "asset");
    await user.click(submit());
    expect(screen.queryByText(/select submit to save/i)).toBeNull();
    await user.click(screen.getByRole("button", { name: "Remove Cash on hand" }));
    expect(screen.getAllByText("Incorrect")).toHaveLength(1);
    expect(within(screen.getByTestId("draggable-owner-note")).getByText("Incorrect")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.queryByText("Incorrect")).toBeNull();
  });

  it("keeps Submit disabled when an activity has no notes", () => {
    const onSubmit = vi.fn();
    render(
      <NotebookOrganizer
        activity={{ ...activity, description: null, props: { ...activity.props, items: [] } }}
        onSubmit={onSubmit}
      />,
    );
    expect(submit()).toBeDisabled();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("does not prompt for submission in a teacher preview", () => {
    render(<NotebookOrganizer activity={activity} preview />);
    dragNoteTo("cash-note", "asset");
    dragNoteTo("owner-note", "equity");
    expect(screen.queryByRole("button", { name: "Submit" })).toBeNull();
    expect(screen.queryByText(/select submit to save/i)).toBeNull();
  });

  it("hides the guided sorting examples when independent practice starts", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<NotebookOrganizer activity={activity} />);
    await user.click(screen.getByRole("button", { name: /how to sort/i }));
    expect(screen.getByText(/assets: cash, equipment/i)).toBeInTheDocument();

    rerender(
      <NotebookOrganizer
        activity={{ ...activity, props: { ...activity.props, mode: "independent_practice" } }}
      />,
    );
    expect(screen.queryByText(/^independent practice$/i)).toBeNull();
    expect(screen.queryByRole("button", { name: /how to sort/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/assets: cash, equipment/i)).not.toBeInTheDocument();
  });

  it("preserves the authored Independent mode in the submission envelope", async () => {
    const onSubmit = vi.fn().mockResolvedValue(true);
    render(
      <NotebookOrganizer
        activity={{ ...activity, props: { ...activity.props, mode: "independent_practice" } }}
        onSubmit={onSubmit}
      />,
    );

    dragNoteTo("cash-note", "asset");
    dragNoteTo("owner-note", "equity");

    expect(screen.queryByText(/^(not )?balanced$|^[=≠]$/i)).toBeNull();
    await userEvent.setup().click(submit());
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ mode: "independent_practice" }),
    );
  });
});
