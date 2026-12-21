import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { TransferPractice } from "@/components/student/TransferPractice";
import type { TransferTask } from "@/lib/practice/transfer-question";

const task: TransferTask = {
  title: "Intervals",
  topic: "1.1",
  nodeId: "math.precalc.skill.1.1.test",
  row: 856,

  attempt: 1,
  last: null,
  prompt: "Compare two rates.",
  points: [
    [-1, 2],
    [0, 0],
    [1, 3],
  ],
  parts: [
    { id: "rise", label: "Rise" },
    { id: "direction", label: "Direction", choices: ["Down", "Up"] },
  ],
};
afterEach(() => vi.unstubAllGlobals());
it("keeps the work after an error, submits the exact answers, and offers help after a miss", async () => {
  const post = vi
    .fn()
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce(
      Response.json({
        attempt: 1,
        score: 1,
        maxScore: 2,
        missed: ["increasing"],
        feedback: "Check the change in height.",
      }),
    );
  vi.stubGlobal("fetch", post);
  render(<TransferPractice task={task} />);
  expect(screen.getByRole("img")).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Rise"), { target: { value: "-2" } });
  fireEvent.click(screen.getByLabelText("Down"));
  const submit = screen.getByRole("button", { name: "Check my work" });
  fireEvent.click(submit);
  expect(await screen.findByRole("alert")).toBeTruthy();
  expect(screen.getByDisplayValue("-2")).toBeTruthy();
  fireEvent.click(submit);
  expect(await screen.findByText("Check the change in height.")).toBeTruthy();
  expect(document.activeElement).toBe(screen.getByRole("status"));
  expect(JSON.parse(post.mock.calls[1][1].body)).toEqual({
    row: 856,
    attempt: 1,
    answers: { rise: "-2", direction: "Down" },
  });
  expect(
    screen.getByRole("region", { name: "Earlier steps to check" }).querySelectorAll("details"),
  ).toHaveLength(1);
  expect(screen.queryByRole("button", { name: "Check my work" })).toBeNull();
});
it("shows the previous result and labels a repeated question", () => {
  render(
    <TransferPractice
      task={{
        ...task,
        attempt: 13,
        last: {
          attempt: 12,
          score: 2,
          maxScore: 2,
          missed: [],
          feedback: "All parts are correct.",
        },
      }}
    />,
  );
  expect(screen.getByText(/Previous result.*2\/2/)).toBeTruthy();
  expect(screen.getByText(/repeat/i)).toBeTruthy();
  expect(screen.queryByRole("link", { name: /Review the earlier step/ })).toBeNull();
});
it("keeps malformed numeric responses available for correction without submitting", async () => {
  const post = vi.fn();
  vi.stubGlobal("fetch", post);
  render(<TransferPractice task={task} />);
  fireEvent.change(screen.getByLabelText("Rise"), { target: { value: "3/0" } });
  fireEvent.click(screen.getByLabelText("Down"));
  fireEvent.click(screen.getByRole("button", { name: "Check my work" }));
  expect((await screen.findByRole("alert")).textContent).toMatch(/Rise.*fraction/);
  expect(post).not.toHaveBeenCalled();
});
it("keeps the zero tick readable near a small negative endpoint", () => {
  render(
    <TransferPractice
      task={{
        ...task,
        points: [
          [0, -1],
          [1, 27],
        ],
      }}
    />,
  );
  const ticks = screen.getByRole("img").querySelectorAll('text[text-anchor="end"]');
  expect(Array.from(ticks, (t) => t.textContent)).toEqual(["27", "0"]);
});

it("offers distinct checks without marking an earlier skill incorrect or recording new grades", () => {
  const post = vi.fn();
  vi.stubGlobal("fetch", post);
  const { container, rerender } = render(
    <TransferPractice
      task={{
        ...task,
        row: 874,
        topic: "1.6",
        attempt: 2,
        last: {
          attempt: 1,
          score: 1,
          maxScore: 4,
          feedback: "Check the earlier steps.",
          missed: ["degree", "left", "right"],
        },
      }}
    />,
  );
  const region = screen.getByRole("region", { name: "Earlier steps to check" });
  const cards = region.querySelectorAll("details");
  expect(cards.length).toBeGreaterThanOrEqual(2);
  expect(screen.queryByText(/Teacher recommendation/)).toBeNull();
  for (const card of cards) {
    fireEvent.click(card.querySelector("summary")!);
    const radios = card.querySelectorAll("input");
    expect(radios.length).toBeGreaterThanOrEqual(3);
    fireEvent.click(radios[0]);
    fireEvent.click(card.querySelector("button")!);
    expect(card.textContent).toContain("Return to the skill check");
  }
  expect(post).not.toHaveBeenCalled();
  expect(container.querySelector("form input:checked")).toBeNull();
  rerender(
    <TransferPractice
      task={{
        ...task,
        attempt: 3,
        last: { attempt: 2, score: 4, maxScore: 4, feedback: "All parts are correct.", missed: [] },
      }}
    />,
  );
  expect(screen.queryByRole("region", { name: "Earlier steps to check" })).toBeNull();
});
