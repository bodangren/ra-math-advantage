import { fireEvent, render, screen } from "@testing-library/react";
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
