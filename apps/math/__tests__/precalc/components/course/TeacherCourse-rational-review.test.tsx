import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ResponseGradeForm } from "@/components/precalc/course/TeacherCourse";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
afterEach(() => vi.unstubAllGlobals());

function grading(canReviewRationalZeros?: boolean, rationalReview?: "cancellation") {
  const fetchMock = vi.fn().mockResolvedValue(Response.json({ ok: true }));
  vi.stubGlobal("fetch", fetchMock);
  const response = {
    _id: "response",
    response: "My work on the three problems.",
    lessonTitle: "Zeros of rational functions",
    phaseTitle: "Independent Practice",
    feedback: "Check your factors.",
    score: 2,
    maxScore: 4,
    canReviewRationalZeros,
    rationalReview,
  };
  render(
    <article>
      <ResponseGradeForm response={response} />
    </article>,
  );
  const form = within(screen.getByRole("article"));
  const send = async () => {
    fireEvent.click(form.getByRole("button", { name: "Save grade" }));
    await waitFor(() => expect(form.getByRole("status")).toHaveTextContent("Grade saved."));
    return JSON.parse(fetchMock.mock.lastCall![1].body);
  };
  return { form, send };
}

const grade = {
  action: "gradeResponse",
  responseId: "response",
  score: 2,
  maxScore: 4,
  feedback: "Check your factors.",
};

it("shows the Problem 2 key and its matching IM3 examples to the teacher", () => {
  const { form } = grading(true);
  expect(form.getByRole("combobox", { name: /Problem 2/i })).toHaveAccessibleDescription(
    /check the student's work before selecting/i,
  );
  expect(form.getByText(/exclude x = −3 and x = 5/i)).toHaveTextContent(/only zero is x = 3/i);
  expect(form.getByText(/Integrated Math 3 \(IM3\) Lesson 7\.1 Example 1/i)).toHaveTextContent(
    /cancellation and original exclusions/i,
  );
  expect(form.getByText(/IM3 Lesson 7\.4 Example 2/i)).toHaveTextContent(/algebraic zeros/i);
});

it.each(["restrictions", "cancellation", "zeros"])(
  "sends the teacher's selected %s step with the grade",
  async (step) => {
    const { form, send } = grading(true);
    const select = form.getByRole("combobox", { name: /Problem 2/i });
    expect(select).toHaveValue("");
    fireEvent.change(select, { target: { value: step } });
    expect(await send()).toEqual({ ...grade, rationalReview: step });
  },
);

it.each([false, undefined])(
  "omits the field for an ineligible response with the same title",
  async (flag) => {
    const { form, send } = grading(flag);
    expect(form.queryByRole("combobox")).not.toBeInTheDocument();
    expect(form.queryByText(/only zero is x = 3/i)).not.toBeInTheDocument();
    expect(form.queryByText(/IM3 Lesson 7\./i)).not.toBeInTheDocument();
    expect(await send()).toEqual(grade);
  },
);

it("omits a cleared review on a partial regrade and preserves feedback", async () => {
  const { form, send } = grading(true, "cancellation");
  const select = form.getByRole("combobox", { name: /Problem 2/i });
  expect(select).toHaveValue("cancellation");
  fireEvent.change(select, { target: { value: "" } });
  expect(await send()).toEqual(grade);
});

it("accepts written feedback alone when a partial grade has no selected step", async () => {
  const { form, send } = grading(true);
  fireEvent.change(form.getByLabelText("Feedback"), {
    target: { value: "Show your work for Problem 1." },
  });
  expect(await send()).toEqual({ ...grade, feedback: "Show your work for Problem 1." });
});

it.each([
  ["Score", "4", 4, 4],
  ["Maximum score", "2", 2, 2],
] as const)(
  "clears the selection when editing %s produces a full grade",
  async (label, value, score, maxScore) => {
    const { form, send } = grading(true, "cancellation");
    expect(form.getByRole("combobox", { name: /Problem 2/i })).toHaveValue("cancellation");
    fireEvent.change(form.getByLabelText(label), { target: { value } });
    expect(form.getByRole("combobox", { name: /Problem 2/i })).toHaveValue("");
    expect(form.getByRole("combobox", { name: /Problem 2/i })).toBeDisabled();
    expect(await send()).toEqual({ ...grade, score, maxScore });
  },
);

it("requires an explicit choice and clears it at full credit", async () => {
  const send = vi.fn().mockResolvedValue(Response.json({ ok: true }));
  vi.stubGlobal("fetch", send);
  const view = render(
    <ResponseGradeForm
      response={{ _id: "new", score: 1, maxScore: 4 }}
      practice={{ topic: "4.1", target: "exit ticket", title: "Restrict the domain" }}
    />,
  );
  const box = within(view.container).getByRole("checkbox", { name: /exit ticket/ });
  expect(box).not.toBeChecked();
  fireEvent.click(box);
  fireEvent.click(within(view.container).getByRole("button", { name: "Save grade" }));
  await waitFor(() => expect(send).toHaveBeenCalled());
  expect(JSON.parse(send.mock.lastCall![1].body).writtenReview).toEqual("4.1");
  fireEvent.change(within(view.container).getByLabelText("Score"), { target: { value: "4" } });
  expect(box).toBeDisabled();
  expect(box).not.toBeChecked();
});
