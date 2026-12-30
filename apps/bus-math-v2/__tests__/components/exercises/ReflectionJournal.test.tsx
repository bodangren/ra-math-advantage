import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import {
  REFLECTION_JOURNAL_SUPPORTED_MODES,
  ReflectionJournal,
} from "../../../components/activities/quiz/ReflectionJournal";
import type { ReflectionJournalActivityProps } from "@/types/activities";
import type { Activity } from "@/lib/schemas/validators";

type ReflectionJournalActivity = Omit<Activity, "componentKey" | "props"> & {
  componentKey: "reflection-journal";
  props: ReflectionJournalActivityProps;
};

const buildActivity = (
  overrides: Partial<ReflectionJournalActivityProps> = {},
): ReflectionJournalActivity => ({
  id: "activity-reflection",
  componentKey: "reflection-journal",
  displayName: "Reflection",
  description: "Think deeply",
  props: {
    unitTitle: "Unit Reflection",
    prompts: [
      {
        id: "courage-1",
        category: "courage",
        prompt: "Share a courageous moment.",
        placeholder: "Describe the risk you took...",
      },
    ],
    ...overrides,
  },
  gradingConfig: null,
  standardId: null,
  createdAt: new Date(),
  updatedAt: new Date(),
});

describe("ReflectionJournal", () => {
  it("collects responses and calls onSubmit on save", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<ReflectionJournal activity={buildActivity()} onSubmit={onSubmit} />);

    await user.type(screen.getByPlaceholderText(/Describe the risk/i), "I led the presentation.");
    await user.click(screen.getByRole("button", { name: /save reflection/i }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        contractVersion: "practice.v1",
        activityId: "activity-reflection",
        mode: "independent_practice",
        status: "submitted",
        answers: expect.objectContaining({ "courage-1": "I led the presentation." }),
        artifact: expect.objectContaining({
          kind: "reflection_journal",
        }),
      }),
    );
  });

  it("labels the answer with the actual project question", () => {
    const prompt = "What is the main claim in your presentation?";
    const activity = buildActivity({
      prompts: [{ id: "p1", category: "courage", prompt, placeholder: "Our claim" }],
    });
    render(<ReflectionJournal activity={activity} onSubmit={vi.fn()} />);
    expect(screen.getByRole("textbox", { name: prompt })).toBeVisible();
    expect(
      screen.queryByText(/courage|characters|independent practice|Time:|Save Progress:|Purpose:/i),
    ).toBeNull();
  });

  it("saves incomplete prompts as a draft", async () => {
    const onSubmit = vi.fn();
    render(
      <ReflectionJournal
        activity={buildActivity({
          prompts: [
            {
              id: "a",
              category: "persistence",
              prompt: "First check",
              placeholder: "First answer",
            },
            {
              id: "b",
              category: "persistence",
              prompt: "Second check",
              placeholder: "Second answer",
            },
          ],
        })}
        onSubmit={onSubmit}
      />,
    );
    await userEvent.type(screen.getByPlaceholderText("First answer"), "A result");
    await userEvent.click(screen.getByRole("button", { name: /save reflection/i }));
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ status: "draft" }));
    expect(await screen.findByRole("button", { name: "Draft saved" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(await screen.findByRole("button", { name: "Draft saved" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  });

  it("declares the supported practice modes for the family", () => {
    expect(REFLECTION_JOURNAL_SUPPORTED_MODES).toEqual(["guided_practice", "independent_practice"]);
  });
});

it("restores submitted responses without creating another attempt", () => {
  const onSubmit = vi.fn();
  const activity = {
    ...buildActivity(),
    journalReview: { answers: { "courage-1": "I checked both sides." }, submitted: true },
  };
  render(<ReflectionJournal activity={activity} onSubmit={onSubmit} />);
  expect(screen.getByPlaceholderText(/Describe the risk/i)).toHaveValue("I checked both sides.");
  expect(screen.getByRole("button", { name: "Saved" })).toHaveAttribute("aria-disabled", "true");
  expect(onSubmit).not.toHaveBeenCalled();
});

it("submits a complete restored draft without requiring another edit", async () => {
  const onSubmit = vi.fn();
  const answers = { "courage-1": "I checked both sides." };
  const activity = { ...buildActivity(), journalReview: { answers, submitted: false } };
  render(<ReflectionJournal activity={activity} onSubmit={onSubmit} />);
  expect(screen.getByRole("textbox")).toHaveValue(answers["courage-1"]);
  await userEvent.click(screen.getByRole("button", { name: "Save Reflection" }));
  expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ status: "submitted", answers }));
  expect(await screen.findByRole("button", { name: "Saved" })).toHaveAttribute(
    "aria-disabled",
    "true",
  );
});
