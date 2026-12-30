import { beforeEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DailyPracticeSession } from "@/components/student/DailyPracticeSession";
const fetchMock = vi.fn();
vi.mock("@/lib/practice/engine/family-registry", () => ({
  getPracticeFamily: () => ({ generate: () => ({}) }),
}));
vi.mock("@/lib/srs/answer-inputs/registry", () => ({
  dailyPracticeInputRegistry: {
    "normal-balance": function Input({
      onSubmit,
    }: {
      onSubmit: (value: unknown) => Promise<void>;
    }) {
      const [submitted, setSubmitted] = useState(false);
      return (
        <button
          disabled={submitted}
          onClick={() => {
            setSubmitted(true);
            void onSubmit({
              activityId: "normal-balance-1",
              answers: { account: "debit" },
              parts: [],
            }).catch((error: Error) => {
              expect(error.message).toBe("Unable to save this review.");
            });
          }}
        >
          Submit answer
        </button>
      );
    },
  },
}));
const card = (id: string, family = "normal-balance") => ({
  cardId: id,
  available: family === "normal-balance",
  studentId: "student",
  problemFamilyId: family,
  reps: 0,
});
const response = (value: unknown, ok = true) => ({ ok, json: async () => value });
const start = async (cards = [card("one")]) => {
  fetchMock.mockResolvedValueOnce(response(cards));
  render(<DailyPracticeSession studentId="student" />);
  await screen.findByRole("button", { name: "Submit answer" });
};
describe("DailyPracticeSession server boundary", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });
  it("shows loading while the queue request is pending", () => {
    fetchMock.mockReturnValue(new Promise(() => {}));
    render(<DailyPracticeSession studentId="student" />);
    expect(screen.getByText(/Loading your practice queue/)).toBeInTheDocument();
  });
  it("shows an empty session", async () => {
    fetchMock.mockResolvedValue(response([]));
    render(<DailyPracticeSession studentId="student" />);
    expect(await screen.findByText("No problems are due.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Daily Practice" })).toBeVisible();
    expect(screen.getByRole("link", { name: /Study Hub/ })).toHaveAttribute(
      "href",
      "/student/study",
    );
    expect(screen.getByRole("link", { name: /Skill progress/i })).toHaveAttribute(
      "href",
      "/student/skills",
    );
    expect(screen.queryByText(/Great work/)).toBeNull();
  });
  it("reports a queue failure", async () => {
    fetchMock.mockResolvedValue(response(null, false));
    render(<DailyPracticeSession studentId="student" />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Unable to load daily practice");
  });
  it("loads the current account queue without sending a client-selected user ID", async () => {
    await start();
    expect(fetchMock.mock.calls[0]).toEqual(["/api/srs", { cache: "no-store" }]);
    expect(screen.getByText("Problem 1 of 1")).toBeInTheDocument();
  });
  it("sends answers without a client grade or schedule", async () => {
    await start();
    fetchMock.mockResolvedValue(response({ success: true }));
    await userEvent.click(screen.getByText("Submit answer"));
    await screen.findByTestId("next-problem-button");
    const [url, options] = fetchMock.mock.calls[1];
    const body = JSON.parse(options.body);
    expect(url).toBe("/api/srs");
    expect(body).toEqual({
      cardId: "one",
      activityId: "normal-balance-1",
      answers: { account: "debit" },
      idempotencyKey: expect.any(String),
    });
  });
  it("resets the answer input and moves focus on the next card", async () => {
    await start([card("one"), card("two")]);
    fetchMock.mockResolvedValue(response({ success: true }));
    await userEvent.click(screen.getByText("Submit answer"));
    await userEvent.click(await screen.findByTestId("next-problem-button"));
    expect(screen.getByText("Problem 2 of 2")).toBeInTheDocument();
    expect(screen.getByText("Submit answer")).toBeEnabled();
    await waitFor(() => expect(screen.getByTestId("practice-card")).toHaveFocus());
  });
  it("finishes after the last saved card", async () => {
    await start();
    fetchMock.mockResolvedValue(response({ success: true }));
    await userEvent.click(screen.getByText("Submit answer"));
    await userEvent.click(await screen.findByTestId("next-problem-button"));
    expect(await screen.findByText("You finished 1 problem.")).toBeVisible();
    expect(screen.queryByText(/No problems are due/i)).toBeNull();
  });
  it("moves focus to the first problem after continuing practice", async () => {
    await start(Array.from({ length: 11 }, (_, i) => card(String(i))));
    fetchMock.mockResolvedValue(response({ success: true }));
    for (let i = 0; i < 10; i++) {
      await userEvent.click(screen.getByText("Submit answer"));
      await userEvent.click(await screen.findByTestId("next-problem-button"));
    }
    fetchMock.mockResolvedValueOnce(response([card("10")]));
    await userEvent.click(screen.getByRole("button", { name: "Continue practice" }));
    expect(await screen.findByTestId("practice-card")).toHaveFocus();
  });
  it("returns focus to the refresh control when no more problems are due", async () => {
    fetchMock.mockResolvedValue(response([]));
    render(<DailyPracticeSession studentId="student" />);
    await userEvent.click(await screen.findByRole("button", { name: "Refresh" }));
    expect(await screen.findByRole("button", { name: "Refresh" })).toHaveFocus();
  });
  it("explains a queue with no supported inputs", async () => {
    fetchMock.mockResolvedValue(response([card("unsupported", "missing")]));
    render(<DailyPracticeSession studentId="student" />);
    expect(await screen.findByText(/unavailable/i)).toBeVisible();
    expect(screen.queryByText("No Problems Due")).not.toBeInTheDocument();
  });
  it("filters unsupported cards without blocking later supported cards", async () => {
    await start([card("unsupported", "missing"), card("one")]);
    expect(screen.getByText("Problem 1 of 1")).toBeInTheDocument();
  });
  it("excludes unavailable cards before the ten problem limit", async () => {
    await start([
      ...Array.from({ length: 11 }, (_, i) => ({ ...card("hold" + i), available: false })),
      card("ok"),
    ]);
    expect(screen.getByText("Problem 1 of 1")).toBeVisible();
    expect(screen.getByText(/11 .*unavailable/i)).toBeVisible();
  });
  it("explains a session limit without claiming the entire queue is empty", async () => {
    await start(Array.from({ length: 12 }, (_, i) => card(String(i))));
    expect(screen.getByText("Problem 1 of 10")).toBeVisible();
    expect(screen.getByText(/2 more problems/)).toBeVisible();
  });
  it("can recover after two lost saves and keeps one request identity", async () => {
    await start();
    fetchMock
      .mockRejectedValueOnce(new Error("offline"))
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(response({ success: true }));
    await userEvent.click(screen.getByText("Submit answer"));
    await userEvent.click(await screen.findByText("Retry submission"));
    expect(await screen.findByRole("alert")).toHaveFocus();
    await userEvent.click(await screen.findByText("Retry submission"));
    expect(await screen.findByText("Review saved.")).toHaveFocus();
    expect(await screen.findByTestId("next-problem-button")).toBeVisible();
    expect(fetchMock.mock.calls[3]).toEqual(fetchMock.mock.calls[1]);
  });
  it("keeps the same request identity when a save fails", async () => {
    await start();
    fetchMock
      .mockResolvedValueOnce(response(null, false))
      .mockResolvedValueOnce(response({ success: true }));
    await userEvent.click(screen.getByText("Submit answer"));
    await userEvent.click(await screen.findByText("Retry submission"));
    await screen.findByTestId("next-problem-button");
    expect(fetchMock.mock.calls[2]).toEqual(fetchMock.mock.calls[1]);
  });
  it("shows saving state until the server confirms the review", async () => {
    await start();
    let finish: (value: unknown) => void = () => {};
    fetchMock.mockReturnValueOnce(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    await userEvent.click(screen.getByText("Submit answer"));
    expect(screen.getByText("Saving result...")).toBeInTheDocument();
    finish(response({ success: true }));
    await screen.findByTestId("next-problem-button");
  });
});
