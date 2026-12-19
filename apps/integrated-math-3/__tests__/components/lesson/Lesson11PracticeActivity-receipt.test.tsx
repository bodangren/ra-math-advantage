import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Lesson11PracticeActivity } from "@/components/activities/lesson-1-1/Lesson11PracticeActivity";

const receipt = {
  answers: { first: "7", second: "4" },
  parts: [
    { partId: "first", isCorrect: true },
    { partId: "second", isCorrect: false },
  ],
  score: 1,
  maxScore: 2,
};

const fields = [
  { id: "first", label: "First answer" },
  { id: "second", label: "Second answer" },
];

describe("lesson practice receipt", () => {
  it("displays the grade from the submission response", async () => {
    const submit = vi.fn().mockResolvedValue(receipt);
    render(
      <Lesson11PracticeActivity
        activityId="one"
        mode="practice"
        fields={fields}
        onSubmit={submit}
      />,
    );
    fireEvent.change(screen.getByLabelText("First answer"), { target: { value: "7" } });
    fireEvent.change(screen.getByLabelText("Second answer"), { target: { value: "4" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit responses" }));

    expect(await screen.findByText("Score 1 of 2")).toBeVisible();
    expect(screen.getByText("Correct")).toBeVisible();
    expect(screen.getByText("Incorrect")).toBeVisible();
  });

  it("checks the specific prerequisite and returns to a fresh problem without new credit", async () => {
    const submit = vi.fn().mockResolvedValue({ ...receipt, review: "constant" });
    render(
      <Lesson11PracticeActivity
        activityId="one"
        mode="practice"
        fields={fields}
        onSubmit={submit}
      />,
    );
    expect(screen.queryByText("Check the constant")).toBeNull();
    fireEvent.change(screen.getByLabelText("First answer"), { target: { value: "7" } });
    fireEvent.change(screen.getByLabelText("Second answer"), { target: { value: "4" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit responses" }));
    expect(await screen.findByText("Check the constant")).toBeVisible();
    const input = screen.getByLabelText("Value of c");
    const check = screen.getByRole("button", { name: "Check step" });
    fireEvent.change(input, { target: { value: "5" } });
    fireEvent.click(check);
    expect(screen.getByText(/Square half/)).toBeVisible();
    fireEvent.change(input, { target: { value: "25" } });
    fireEvent.click(check);
    expect(screen.getByText("Try another quadratic")).toBeVisible();
    for (const [label, value] of [
      ["Number added to both sides", "4"],
      ["Right side of the squared equation", "-7"],
      ["Real part", "2"],
      ["Positive radicand", "7"],
      ["Positive imaginary coefficient", "1"],
      ["Negative imaginary coefficient", "-1"],
    ]) {
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    }
    fireEvent.click(screen.getByRole("button", { name: "Check solution" }));
    expect(screen.getByText(/Both roots are correct/)).toBeVisible();
    expect(screen.getByText("Score 1 of 2")).toBeVisible();
    expect(submit).toHaveBeenCalledOnce();
  });

  it("preserves the first submission when the save fails", async () => {
    const submit = vi
      .fn()
      .mockRejectedValueOnce(new Error("Save failed"))
      .mockResolvedValue(receipt);
    const complete = vi.fn();
    render(
      <Lesson11PracticeActivity
        activityId="one"
        mode="practice"
        fields={fields}
        onSubmit={submit}
        onComplete={complete}
      />,
    );
    fireEvent.change(screen.getByLabelText("First answer"), { target: { value: "7" } });
    fireEvent.change(screen.getByLabelText("Second answer"), { target: { value: "4" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit responses" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("We could not save your responses.");
    expect(complete).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Retry submission" }));
    expect(await screen.findByText("Score 1 of 2")).toBeVisible();
    expect(submit.mock.calls[1]?.[0]).toBe(submit.mock.calls[0]?.[0]);
    expect(complete).toHaveBeenCalledOnce();
  });

  it("collects a selected answer and a required written response", async () => {
    const answer = "Would you use the exercise room?";
    const submit = vi.fn().mockResolvedValue({
      answers: { method: "Systematic", question: answer },
      parts: [{ partId: "method", isCorrect: true }],
      score: 1,
      maxScore: 1,
    });
    render(
      <Lesson11PracticeActivity
        activityId="survey-design"
        mode="guided"
        fields={[
          { id: "method", label: "Sampling method", options: ["Cluster", "Systematic"] },
          { id: "question", label: "Write a question", reviewText: true },
        ]}
        onSubmit={submit}
      />,
    );

    const button = screen.getByRole("button", { name: "Submit responses" });
    fireEvent.change(screen.getByRole("combobox", { name: "Sampling method" }), {
      target: { value: "Systematic" },
    });
    expect(button).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Write a question"), { target: { value: answer } });
    fireEvent.click(button);

    expect(await screen.findByText("Score 1 of 1")).toBeVisible();
    expect(screen.getByLabelText("Write a question")).toHaveValue(answer);
    expect(screen.getByText("Written response saved.")).toBeVisible();
    expect(screen.queryByText("Incorrect")).not.toBeInTheDocument();
  });

  it("loads and restores the learner's responses for the same activity", async () => {
    const fetchReceipt = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(JSON.stringify({ receipt })));
    try {
      const restored = vi.fn();
      render(
        <Lesson11PracticeActivity
          activityId="one"
          mode="practice"
          fields={fields}
          onSubmissionRestored={restored}
        />,
      );
      expect(await screen.findByText("Score 1 of 2")).toBeVisible();
      expect(screen.getByLabelText("First answer")).toHaveValue("7");
      expect(screen.getByLabelText("Second answer")).toHaveValue("4");
      expect(screen.getByLabelText("First answer")).toBeDisabled();
      expect(restored).toHaveBeenCalledOnce();
      expect(fetchReceipt).toHaveBeenCalledWith("/api/activities/submit?activityId=one");
    } finally {
      fetchReceipt.mockRestore();
    }
  });
});

describe("Lesson 1.6 extra practice", () => {
  const cases = [
    [
      "discriminant",
      "center",
      "Check the discriminant",
      [
        ["b²", "4"],
        ["4ac", "-48"],
        ["Discriminant D", "52"],
      ],
    ],
    ["negate", "center", "Check the sign of −b", [["Value of −b", "7"]]],
    [
      "denominator",
      "positive-imaginary-root",
      "Check the denominator",
      [
        ["Coefficient a", "-3"],
        ["Value of 2a", "-6"],
      ],
    ],
    [
      "radical",
      "center",
      "Simplify the radical",
      [
        ["Largest square factor", "36"],
        ["Factor m", "6"],
        ["Radicand r", "5"],
      ],
    ],
    [
      "radical",
      "positive-imaginary-root",
      "Simplify the radical",
      [
        ["Largest square factor", "36"],
        ["Factor m", "6"],
        ["Radicand r", "5"],
      ],
    ],
    ["quotient", "positive-imaginary-root", "Divide the first term", [["Value of p", "-7/4"]]],
    [
      "rootCoefficients",
      "center",
      "Check both coefficients",
      [
        ["Positive k", "3/4"],
        ["Negative k", "-3/4"],
      ],
    ],
    [
      "rootCoefficients",
      "positive-imaginary-root",
      "Check both coefficients",
      [
        ["Positive k", "3/4"],
        ["Negative k", "-3/4"],
      ],
    ],
    [
      "realCount",
      "square-count",
      "Count the distinct real roots",
      [
        ["D = 0", "1"],
        ["D = −12", "0"],
        ["D = 25", "2"],
        ["D = 13", "2"],
      ],
    ],
    [
      "rootType",
      "square-count",
      "Classify the roots",
      [
        ["D = 0", "One repeated rational root"],
        ["D = −12", "Two nonreal conjugates"],
        ["D = 25", "Two distinct rational roots"],
        ["D = 13", "Two irrational real roots"],
      ],
    ],
  ] as const;
  it.each(cases)(
    "checks %s and returns to %s without additional credit",
    async (review, marker, title, answers) => {
      const submit = vi.fn().mockResolvedValue({
        ...receipt,
        review,
        parts: [
          { partId: marker, isCorrect: true },
          { partId: "second", isCorrect: false },
        ],
      });
      const complete = vi.fn();
      render(
        <Lesson11PracticeActivity
          activityId="one"
          mode="practice"
          fields={fields}
          onSubmit={submit}
          onComplete={complete}
        />,
      );
      fireEvent.change(screen.getByLabelText("First answer"), { target: { value: "7" } });
      fireEvent.change(screen.getByLabelText("Second answer"), { target: { value: "4" } });
      fireEvent.click(screen.getByRole("button", { name: "Submit responses" }));
      const panel = within(await screen.findByRole("region", { name: "Extra practice" }));
      expect(panel.getByText(title)).toBeVisible();
      if (review === "radical") {
        expect(panel.getByText(marker === "center" ? /√180/ : /√\(−180\)/)).toBeVisible();
      }
      const check = panel.getByRole("button", { name: "Check step" });
      expect(check).toBeDisabled();
      const enter = (label: string, value: string) =>
        fireEvent.change(panel.getByLabelText(label), { target: { value } });
      for (const [label, value] of answers) enter(label, value);
      for (const [label, value] of answers) {
        const incorrect =
          review === "rootType"
            ? value === "Two nonreal conjugates"
              ? "Two distinct rational roots"
              : "Two nonreal conjugates"
            : "9";
        enter(label, incorrect);
        fireEvent.click(check);
        expect(panel.getByRole("status")).toBeVisible();
        expect(panel.getByText(title)).toBeVisible();
        enter(label, value);
      }
      fireEvent.click(check);
      const nonreal = marker === "positive-imaginary-root";
      const classify = marker === "square-count";
      const solve = panel.getByRole("button", { name: "Check solution" });
      expect(solve).toBeDisabled();
      if (classify) {
        expect(panel.getByText(/2x² − 6x \+ 1 = 0/)).toBeVisible();
        enter("Discriminant D", "28");
        enter("Number of distinct real roots", "2");
        enter("Root type", "Two distinct rational roots");
      } else {
        expect(panel.getByText(nonreal ? /4x² \+ 6x \+ 5 = 0/ : /2x² − 6x − 5 = 0/)).toBeVisible();
        enter("Discriminant D", nonreal ? "-44" : "76");
        enter("Value of −b", nonreal ? "-6" : "6");
        enter("Value of 2a", nonreal ? "8" : "4");
        enter("Factor m", "2");
        enter("Radicand r", nonreal ? "11" : "19");
        enter("Value of p", nonreal ? "-3/4" : "3/2");
        enter("Positive k", nonreal ? "1/4" : "1/2");
        enter("Negative k", nonreal ? "1/4" : "1/2");
      }
      fireEvent.click(solve);
      expect(panel.getByRole("status")).toBeVisible();
      if (classify) enter("Root type", "Two irrational real roots");
      else enter("Negative k", nonreal ? "-1/4" : "-1/2");
      fireEvent.click(solve);
      expect(
        panel.getByText(
          classify
            ? /28.*two irrational real roots/
            : nonreal
              ? /−3\/4 ± i√11\/4/
              : /3\/2 ± √19\/2/,
        ),
      ).toBeVisible();
      expect(screen.getByText("Score 1 of 2")).toBeVisible();
      expect(submit).toHaveBeenCalledOnce();
      expect(complete).toHaveBeenCalledOnce();
    },
  );

  it("restores the classification review and resets the optional check on a mode change", async () => {
    const restored = vi.fn();
    const fetchReceipt = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          receipt: {
            ...receipt,
            review: "discriminant",
            parts: [
              { partId: "square-count", isCorrect: true },
              { partId: "zero-d", isCorrect: false },
            ],
          },
        }),
      ),
    );
    try {
      const props = { activityId: "one", fields, onSubmissionRestored: restored };
      const view = render(<Lesson11PracticeActivity {...props} mode="practice" />);
      expect(await screen.findByText("Check the discriminant")).toBeVisible();
      for (const [label, value] of [
        ["b²", "4"],
        ["4ac", "-48"],
        ["Discriminant D", "52"],
      ]) {
        fireEvent.change(screen.getByLabelText(label), { target: { value } });
      }
      fireEvent.keyDown(screen.getByLabelText("Discriminant D"), { key: "Enter" });
      expect(screen.getByText(/2x² − 6x \+ 1 = 0/)).toBeVisible();
      view.rerender(<Lesson11PracticeActivity {...props} mode="guided" />);
      expect(screen.queryByRole("region", { name: "Extra practice" })).toBeNull();
      expect(screen.queryByText(/2x² − 6x \+ 1 = 0/)).toBeNull();
      expect(restored).toHaveBeenCalledOnce();
      expect(fetchReceipt).toHaveBeenCalledOnce();
    } finally {
      fetchReceipt.mockRestore();
    }
  });
});
