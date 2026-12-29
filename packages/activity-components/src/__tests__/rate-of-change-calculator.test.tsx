import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { RateOfChangeCalculator } from "../components/roc/RateOfChangeCalculator";

const graph = {
  activityId: "activities:rate1",
  sourceType: "graph" as const,
  data: {
    points: [
      [-2, 3],
      [0, 0],
      [2, -5],
    ] as [number, number][],
  },
  interval: { start: -2, end: 2 },
};
function enter(name: string, value: string) {
  fireEvent.change(screen.getByRole("textbox", { name }), { target: { value } });
}
function click(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}
function fill(start: string, end: string, rate: string) {
  enter("f(-2)", start);
  enter("f(2)", end);
  enter("Average rate of change", rate);
}

describe("Rate of change", () => {
  it.each(["teaching", "guided", "practice"] as const)(
    "plots exact coordinates with accessible text in %s mode",
    (mode) => {
      render(<RateOfChangeCalculator {...graph} mode={mode} />);
      const plot = screen.getByRole("img", { name: "Completed coordinate plane graph" });
      expect(plot.querySelectorAll("circle")).toHaveLength(3);
      expect(plot.querySelector(".x-axis")).toBeTruthy();
      expect(plot.querySelector(".y-axis")).toBeTruthy();
      expect(screen.getByRole("figure").textContent).toContain("(-2, 3)");
      expect(screen.getByRole("figure").textContent).toContain("(2, -5)");
      expect(screen.queryByRole("status", { name: "Answer check" })).toBeNull();
    },
  );

  it("keeps the source in view and updates the final calculation when a student goes back", async () => {
    const onSubmit = vi.fn();
    render(<RateOfChangeCalculator {...graph} mode="guided" onSubmit={onSubmit} />);
    enter("f(-2)", "3");
    click("Next");
    enter("f(2)", "-4");
    click("Next");
    expect(screen.getByText("Step 2 of 3")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toBe("Check f(2). Find the y-value at x = 2.");
    enter("f(2)", "-5");
    expect(screen.queryByRole("alert")).toBeNull();
    click("Next");
    expect(screen.getByText("Step 3 of 3")).toBeTruthy();
    expect(screen.getByText("Change in y = -8")).toBeTruthy();
    expect(screen.getByText("Change in x = 4")).toBeTruthy();
    expect(screen.getAllByRole("textbox")).toHaveLength(1);
    expect(screen.queryByRole("button", { name: "Next" })).toBeNull();
    click("Back");
    expect((screen.getByRole("textbox", { name: "f(2)" }) as HTMLInputElement).value).toBe("-5");
    click("Next");
    expect(screen.getByText("Change in y = -8")).toBeTruthy();
    expect(screen.getByRole("img", { name: "Completed coordinate plane graph" })).toBeTruthy();
    expect(screen.queryByText(/= -2$/)).toBeNull();
    enter("Average rate of change", "-2");
    click("Submit Answer");
    const check = await screen.findByRole("status", { name: "Answer check" });
    expect(check.textContent).toContain("Correct.");
    expect(check.textContent).toContain("(-5 - 3) / (2 - (-2)) = -2");
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: "guided_practice",
        attemptNumber: 1,
        status: "submitted",
        answers: { fA: "3", fB: "-5", rate: "-2" },
        parts: [
          { partId: "f_a", rawAnswer: "3" },
          { partId: "f_b", rawAnswer: "-5" },
          { partId: "rate", rawAnswer: "-2" },
        ],
      }),
    );
  });

  it("shows a typed power as math and tells the student how to correct a guided step", () => {
    render(
      <RateOfChangeCalculator
        activityId="activities:rate1"
        sourceType="function"
        data={{ expression: "f(x) = x^2 - 3x - 4" }}
        interval={{ start: -4, end: 3 }}
        mode="guided"
      />,
    );
    expect(screen.getByText("2", { selector: "sup" })).toBeTruthy();
    enter("f(-4)", "5");
    click("Next");
    expect(screen.getByText("Step 1 of 3")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toBe(
      "Check f(-4). Replace x with -4. Then calculate.",
    );
    enter("f(-4)", "48/2");
    click("Next");
    expect(screen.getByRole("alert").textContent).toBe("Check f(-4). Type a number, such as 0.5.");
    enter("f(-4)", "24");
    click("Next");
    expect(screen.getByText("Step 2 of 3")).toBeTruthy();
  });

  it("keeps the table visible during guided work and labels each control", () => {
    render(
      <RateOfChangeCalculator
        {...graph}
        sourceType="table"
        data={{ x: [-2, 2], y: [3, -5] }}
        mode="guided"
      />,
    );
    for (const [label, value] of [
      ["f(-2)", "3"],
      ["f(2)", "-5"],
      ["Average rate of change", "-2"],
    ]) {
      expect(screen.getByRole("table")).toBeTruthy();
      expect(screen.getAllByRole("textbox")).toHaveLength(1);
      for (const control of [
        screen.getByRole("textbox", { name: label }),
        ...screen.getAllByRole("button"),
      ]) {
        expect(control.className).toMatch(/min-h-11|min-h-\[44px\]/);
      }
      enter(label, value);
      if (label !== "Average rate of change") click("Next");
    }
  });

  it.each([
    ["2", "-5", "-2"],
    ["3", "-4", "-2"],
    ["3", "-5", "-1.98"],
    ["3", "-5", "-2x"],
  ])("checks all three submitted values (%s, %s, %s)", async (start, end, rate) => {
    const onSubmit = vi.fn();
    render(<RateOfChangeCalculator {...graph} mode="practice" onSubmit={onSubmit} />);
    fill(start, end, rate);
    expect(screen.queryByRole("status", { name: "Answer check" })).toBeNull();
    click("Submit");
    const check = await screen.findByRole("status", { name: "Answer check" });
    expect(check.textContent).toContain("Not correct.");
    expect(check.textContent).toContain("f(-2) = 3");
    expect(check.textContent).toContain("f(2) = -5");
    expect(check.textContent).toContain("= -2");
    for (const control of screen.getAllByRole("textbox")) {
      expect((control as HTMLInputElement).disabled).toBe(true);
    }
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it("checks the raw numbers at the IM3 tolerance only when the write finishes", async () => {
    let resolve!: () => void;
    const onSubmit = vi.fn(
      () =>
        new Promise<void>((done) => {
          resolve = done;
        }),
    );
    render(
      <RateOfChangeCalculator
        {...graph}
        sourceType="function"
        data={{ expression: "f(x) = x^2 + 2x" }}
        mode="practice"
        onSubmit={onSubmit}
      />,
    );
    fill("0", "8", "2.01");
    click("Submit");
    expect(screen.queryByRole("status", { name: "Answer check" })).toBeNull();
    expect((screen.getByRole("button") as HTMLButtonElement).disabled).toBe(true);
    await act(async () => resolve());
    expect(screen.getByRole("status", { name: "Answer check" }).textContent).toContain("Correct.");
    expect(onSubmit.mock.calls).toHaveLength(1);
  });

  it("does not report an unconfirmed save and permits resubmission after failure", async () => {
    const onSubmit = vi
      .fn()
      .mockRejectedValueOnce(new Error("private"))
      .mockResolvedValueOnce(undefined);
    const onComplete = vi.fn();
    render(
      <RateOfChangeCalculator
        {...graph}
        mode="practice"
        onSubmit={onSubmit}
        onComplete={onComplete}
      />,
    );
    fill("3", "-5", "-2");
    click("Submit");
    expect((await screen.findByRole("alert")).textContent).toMatch(/try again/i);
    expect(screen.queryByRole("status", { name: "Answer check" })).toBeNull();
    expect(onComplete).not.toHaveBeenCalled();
    click("Submit");
    expect((await screen.findByRole("status", { name: "Answer check" })).textContent).toContain(
      "Correct.",
    );
    expect(onComplete).toHaveBeenCalledOnce();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("uses the returned grade and clears the verdict for a new activity", async () => {
    const onSubmit = vi.fn().mockResolvedValue({ score: 4, maxScore: 7 });
    const view = render(<RateOfChangeCalculator {...graph} mode="practice" onSubmit={onSubmit} />);
    fill("3", "-5", "-2");
    click("Submit");
    expect((await screen.findByRole("status", { name: "Answer check" })).textContent).toContain(
      "Not correct.",
    );
    view.rerender(
      <RateOfChangeCalculator
        {...graph}
        activityId="activities:rate2"
        mode="practice"
        onSubmit={onSubmit}
      />,
    );
    expect(screen.queryByRole("status", { name: "Answer check" })).toBeNull();
    expect((screen.getByRole("textbox", { name: "f(-2)" }) as HTMLInputElement).value).toBe("");
  });

  it("does not complete a save that requests a retry", async () => {
    const onSubmit = vi.fn().mockResolvedValue("retry");
    const onComplete = vi.fn();
    render(
      <RateOfChangeCalculator
        {...graph}
        mode="practice"
        onSubmit={onSubmit}
        onComplete={onComplete}
      />,
    );
    fill("3", "-5", "-2");
    click("Submit");
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.queryByRole("status", { name: "Answer check" })).toBeNull();
    expect(onComplete).not.toHaveBeenCalled();
  });

  it("does not present a missing endpoint as a zero change", () => {
    render(<RateOfChangeCalculator {...graph} interval={{ start: 1, end: 2 }} mode="teaching" />);
    expect(screen.getByRole("alert").textContent).toMatch(/endpoint/i);
    expect(screen.queryByText(/exact value/i)).toBeNull();
  });
});
