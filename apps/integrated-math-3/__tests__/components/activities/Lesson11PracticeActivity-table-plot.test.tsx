import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { Lesson11PracticeActivity } from "@/components/activities/lesson-1-1/Lesson11PracticeActivity";
import { lesson11Examples } from "@/curriculum/lesson-1-1-revised";
import { lesson51Examples } from "@/curriculum/lesson-5-1-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

vi.mock("@math-platform/activity-components/graphing", () => ({ GraphingCanvas: () => null }));

it("grades the student's rounded coordinates without replacing the submitted values", async () => {
  const props = publicLesson11Practice(lesson51Examples[5].independent);
  const submit = vi.fn();
  render(
    <Lesson11PracticeActivity
      activityId="lesson-5-1-6"
      mode="practice"
      {...props}
      onSubmit={submit}
    />,
  );
  function enter(label: string, value: string) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  }
  const outputs = ["2.25", "1.5", "1", "0.67", "0.44"];
  const values = [
    "(2/3)^x",
    ...outputs,
    "all real numbers",
    "y>0",
    "(0,1)",
    "y=0",
    "increases without bound",
    "approaches 0",
  ];
  props.fields!.forEach((field, i) => enter(field.label, values[i]));
  outputs.forEach((value, i) => {
    enter("x-coordinate", String(i - 2));
    enter("y-coordinate", value);
    fireEvent.click(screen.getByRole("button", { name: "Plot point" }));
  });
  fireEvent.click(screen.getByRole("button", { name: "Submit responses" }));
  expect(await screen.findByText("Responses submitted.")).toBeVisible();
  const payload = submit.mock.calls[0][0];
  expect(payload.answers.plot.slice(-2)).toEqual([
    { x: 1, y: 0.67 },
    { x: 2, y: 0.44 },
  ]);
  const grade = gradeServerOwnedSubmission(
    {
      id: "lesson-5-1-6",
      stableActivityId: "math.im3.lesson.5.1.example-6.independent",
      componentKey: LESSON11_COMPONENT,
      props: { ...props },
    },
    payload,
  );
  expect(grade).toMatchObject({ score: 13, maxScore: 13 });
  expect(grade.submissionData.answers.plot).toEqual(payload.answers.plot);
});

it("explains the whole number restriction before the student enters offsets", () => {
  render(
    <Lesson11PracticeActivity
      activityId="graph"
      mode="guided"
      {...publicLesson11Practice(lesson11Examples[0].guided)}
    />,
  );
  expect(
    screen.getByRole("group", { name: /two different integer offsets from 1 to 3/i }),
  ).toBeVisible();
});
