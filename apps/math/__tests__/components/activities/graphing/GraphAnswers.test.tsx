import { it, expect, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { GraphingExplorer } from "@math-platform/activity-components/graphing";
const common = { activityId: "graph", mode: "practice" as const, equation: "y=x^2-4" };
it("hides the graph and expected points until the answer saves, then rejects a wrong point", async () => {
  let save!: () => void;
  const submit = vi.fn(
    () =>
      new Promise<void>((resolve) => {
        save = resolve;
      }),
  );
  const { container } = render(
    <GraphingExplorer
      {...common}
      points={[
        [-2, 0],
        [2, 0],
      ]}
      onSubmit={submit}
    />,
  );
  expect(container.querySelector(".function-curve")).toBeNull();
  expect(screen.queryByText("2.0, 0.0")).toBeNull();
  fireEvent.keyDown(screen.getByRole("img", { name: /coordinate plane/i }), { key: "Enter" });
  fireEvent.click(screen.getByRole("button", { name: "Submit" }));
  expect(container.querySelector(".function-curve")).toBeNull();
  save();
  await waitFor(() => expect(container.querySelector(".function-curve")).not.toBeNull());
  expect(screen.getByRole("status")).toHaveTextContent(/not correct/i);
});
it("rejects an off-curve point when the card supplies no points", async () => {
  render(<GraphingExplorer {...common} onSubmit={vi.fn()} />);
  fireEvent.keyDown(screen.getByRole("img", { name: /coordinate plane/i }), { key: "Enter" });
  fireEvent.click(screen.getByRole("button", { name: "Submit" }));
  await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent(/not correct/i));
});
it.each([
  ["x^2-4", false],
  ["x^2+4", true],
] as const)("grades an explicit no-solution choice for %s", async (equation, correct) => {
  const onSubmit = vi.fn();
  render(
    <GraphingExplorer
      {...common}
      variant="find_intercepts"
      equation={equation}
      onSubmit={onSubmit}
    />,
  );
  expect(screen.queryByText(/this function has no real/i)).toBeNull();
  const none = screen.getByRole("button", { name: "No Real Solutions" });
  expect(none).toBeEnabled();
  fireEvent.click(none);
  fireEvent.click(screen.getByRole("button", { name: "Submit" }));
  await waitFor(() =>
    expect(screen.getByRole("status")).toHaveTextContent(correct ? /is correct/i : /not correct/i),
  );
  expect(onSubmit.mock.calls[0][0].answers.intercepts).toMatchObject([
    { type: "no_intercepts", data: null },
  ]);
});
it("submits two roots entered without a pointer", async () => {
  const onSubmit = vi.fn();
  render(<GraphingExplorer {...common} variant="find_intercepts" onSubmit={onSubmit} />);
  const inputs = screen.getAllByRole("spinbutton", { name: /x-intercept/i });
  expect(inputs).toHaveLength(2);
  fireEvent.change(inputs[0], { target: { value: "2" } });
  fireEvent.change(inputs[1], { target: { value: "-2" } });
  fireEvent.click(screen.getByRole("button", { name: "Add" }));
  fireEvent.click(screen.getByRole("button", { name: "Submit" }));
  await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent(/is correct/i));
  expect(onSubmit.mock.calls[0][0].parts).toMatchObject([
    { partId: "intercepts", rawAnswer: [{ data: { x: 2, y: 0 } }, { data: { x: -2, y: 0 } }] },
  ]);
});
it("keeps the graph hidden if the queue asks the student to retry", async () => {
  const submit = vi.fn().mockResolvedValue("retry");
  const { container } = render(<GraphingExplorer {...common} onSubmit={submit} />);
  fireEvent.keyDown(screen.getByRole("img", { name: /coordinate plane/i }), { key: "Enter" });
  fireEvent.click(screen.getByRole("button", { name: "Submit" }));
  await waitFor(() => expect(submit).toHaveBeenCalledOnce());
  expect(screen.queryByText(/correct solution/i)).toBeNull();
  expect(container.querySelector(".function-curve")).toBeNull();
});
it.each([
  ["x^2+4", true],
  ["x^2-4", false],
] as const)("checks no real intersections against %s", async (equation, correct) => {
  const submit = vi.fn();
  render(
    <GraphingExplorer
      {...common}
      variant="graph_system"
      equation={equation}
      linearEquation="y=0"
      onSubmit={submit}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "No real intersections" }));
  fireEvent.click(screen.getByRole("button", { name: "Submit" }));
  await waitFor(() =>
    expect(screen.getByRole("status")).toHaveTextContent(correct ? /is correct/i : /not correct/i),
  );
  expect(submit.mock.calls[0][0].answers.intersections).toBe("none");
});
