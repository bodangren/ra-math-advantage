import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  PEER_CRITIQUE_SUPPORTED_MODES,
  PeerCritiqueForm,
  type PeerCritiqueActivity,
} from "../../../components/activities/quiz/PeerCritiqueForm";
import type { PeerCritiqueActivityProps } from "@/types/activities";

const buildActivity = (
  overrides: Partial<PeerCritiqueActivityProps> = {},
): PeerCritiqueActivity => ({
  id: "activity-peer",
  componentKey: "peer-critique-form",
  displayName: "Peer Feedback",
  description: "Provide critique",
  props: {
    projectTitle: "Pitch Review",
    peerName: "Partner group",
    description: "Review the partner workbook.",
    unitNumber: 5,
    reviewerNameLabel: "Reviewer",
    overallPrompt: "Final thoughts",
    categories: [
      {
        id: "strengths",
        title: "Highlights",
        description: "What stood out?",
        prompt: "Celebrate the best moments.",
        placeholder: "Share specific wins...",
      },
    ],
    ...overrides,
  },
  gradingConfig: null,
  standardId: null,
  createdAt: new Date(),
  updatedAt: new Date(),
});

describe("PeerCritiqueForm", () => {
  function completeFeedback() {
    fireEvent.change(screen.getByLabelText("Group you review"), { target: { value: "Team 2" } });
    fireEvent.click(screen.getByRole("button", { name: /rating 4/i }));
    fireEvent.change(screen.getByPlaceholderText(/share specific wins/i), {
      target: { value: "B22 matches the total." },
    });
    return screen.getByRole("button", { name: "Submit feedback" });
  }

  it("keeps a student's edits when the same categories load again", () => {
    const view = render(<PeerCritiqueForm activity={buildActivity()} onSubmit={vi.fn()} />);
    completeFeedback();
    view.rerender(<PeerCritiqueForm activity={buildActivity()} onSubmit={vi.fn()} />);
    expect(screen.getByRole("button", { name: /rating 4/i, pressed: true })).toBeEnabled();
    expect(screen.getByPlaceholderText(/share specific wins/i)).toHaveValue(
      "B22 matches the total.",
    );
  });

  it("requires ratings/comments before submission and forwards payload", async () => {
    const onSubmit = vi.fn();
    render(<PeerCritiqueForm activity={buildActivity()} onSubmit={onSubmit} />);

    const submitButton = screen.getByRole("button", { name: /submit feedback/i });
    expect(submitButton).toBeDisabled();

    const categorySection = screen.getByText("Highlights").closest("section") as HTMLElement;
    expect(categorySection).toHaveClass("bg-muted", "text-foreground");
    expect(screen.getByText("Celebrate the best moments.")).toHaveClass("text-foreground");
    const ratingButton = within(categorySection).getByRole("button", { name: /rating 4/i });
    fireEvent.click(ratingButton);
    fireEvent.change(screen.getByPlaceholderText(/share specific wins/i), {
      target: { value: "Excellent structure and visuals." },
    });
    fireEvent.change(screen.getByLabelText(/final thoughts/i), {
      target: { value: "Great peer coaching!" },
    });
    fireEvent.change(screen.getByPlaceholderText(/add your name/i), { target: { value: "Casey" } });

    expect(screen.getByText("Review the partner workbook.")).toBeVisible();
    expect(screen.getByText(/1 = not yet.*5 = complete/i)).toBeVisible();
    expect(
      screen.queryByText(/independent practice|TechStart|Purpose:|Save Progress:|Time:/i),
    ).toBeNull();
    const group = screen.getByLabelText("Group you review");
    for (const value of ["  ", "Partner group"]) {
      fireEvent.change(group, { target: { value } });
      expect(submitButton).toBeDisabled();
    }
    fireEvent.change(group, { target: { value: " Team 2 " } });
    expect(submitButton).not.toBeDisabled();
    fireEvent.click(submitButton);

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        contractVersion: "practice.v1",
        activityId: "activity-peer",
        mode: "independent_practice",
        status: "submitted",
        answers: expect.objectContaining({
          peerName: "Team 2",
          reviewerName: "Casey",
        }),
        parts: expect.arrayContaining([
          expect.objectContaining({ partId: "peerName", rawAnswer: "Team 2" }),
        ]),
        artifact: expect.objectContaining({
          kind: "peer_critique",
        }),
      }),
    );
    expect(await screen.findByRole("button", { name: "Feedback saved" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  });

  it("waits for confirmation and prevents changes and duplicate submissions", async () => {
    let finish!: (ok: boolean) => void;
    const save = vi.fn(
      () =>
        new Promise<boolean>((resolve) => {
          finish = resolve;
        }),
    );
    render(<PeerCritiqueForm activity={buildActivity()} onSubmit={save} />);
    const submit = completeFeedback();
    submit.focus();
    fireEvent.click(submit);
    expect(submit).toHaveTextContent("Saving feedback");
    expect(submit).toHaveFocus();
    expect(submit).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("button", { name: /rating 4/i })).toBeDisabled();
    expect(screen.getByLabelText("Final thoughts")).toHaveAttribute("readonly");
    fireEvent.click(submit);
    await act(async () => {
      finish(true);
    });
    expect(submit).toHaveTextContent("Feedback saved");
    expect(submit).toHaveFocus();
    expect(submit).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(submit);
    expect(save).toHaveBeenCalledTimes(1);
  });

  it("retains the answers and retry key after a failed save, until the student edits", async () => {
    const save = vi
      .fn()
      .mockResolvedValueOnce(false)
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValue(true);
    render(<PeerCritiqueForm activity={buildActivity()} onSubmit={save} />);
    fireEvent.click(completeFeedback());
    expect(await screen.findByRole("alert")).toHaveTextContent(/could not save/i);
    const comment = screen.getByPlaceholderText(/share specific wins/i);
    expect(comment).toHaveValue("B22 matches the total.");
    expect(comment).not.toHaveAttribute("readonly");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await screen.findByRole("alert");
    expect(save.mock.calls[1][0]).toEqual(save.mock.calls[0][0]);
    fireEvent.change(comment, { target: { value: "Check B17." } });
    expect(screen.queryByRole("alert")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Submit feedback" }));
    expect(await screen.findByRole("button", { name: "Feedback saved" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    expect(save.mock.calls[2][0].answers.comments.strengths).toBe("Check B17.");
    expect(save.mock.calls[2][0].submittedAt).not.toBe(save.mock.calls[1][0].submittedAt);
  });

  it("restores saved feedback without submitting it again", () => {
    const activity = {
      ...buildActivity(),
      peerReview: {
        peerName: "Team 2",
        ratings: { strengths: 4 },
        comments: { strengths: "B22 matches the total." },
        overallComments: "Check B17.",
        reviewerName: "Casey",
      },
    };
    const save = vi.fn();
    render(<PeerCritiqueForm activity={activity} onSubmit={save} />);
    expect(screen.getByRole("button", { name: /rating 4/i, pressed: true })).toBeDisabled();
    expect(screen.getByDisplayValue("B22 matches the total.")).toHaveAttribute("readonly");
    expect(screen.getByDisplayValue("Check B17.")).toHaveAttribute("readonly");
    expect(screen.getByDisplayValue("Team 2")).toHaveAttribute("readonly");
    expect(screen.getByDisplayValue("Casey")).toHaveAttribute("readonly");
    expect(screen.getByRole("button", { name: "Feedback saved" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    expect(save).not.toHaveBeenCalled();
  });

  it("does not request a second submission when old feedback has no details", () => {
    const activity = { ...buildActivity(), peerReview: {} };
    render(<PeerCritiqueForm activity={activity} onSubmit={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Feedback saved" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    expect(screen.queryByText(/Enter the group name/i)).toBeNull();
    expect(screen.getByText("Saved for your teacher.")).toBeVisible();
  });

  it("declares the supported practice modes for the family", () => {
    expect(PEER_CRITIQUE_SUPPORTED_MODES).toEqual(["guided_practice", "independent_practice"]);
  });
});
