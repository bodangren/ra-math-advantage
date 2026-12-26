import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { TeacherPriorities } from "../components/TeacherPriorities";

it("keeps the two lists separate and preserves each class link and action", () => {
  const view = render(
    <TeacherPriorities
      review={<a href="/gradebook/1">Ari · Review a response</a>}
      checkIn={<a href="/students/2">Bo · Check assigned lessons</a>}
    />,
  );
  const review = within(screen.getByRole("region", { name: "To review" }));
  const followUp = within(screen.getByRole("region", { name: "Check in" }));
  expect(review.getByRole("heading", { level: 2 }).textContent).toBe("To review");
  expect(review.getByRole("link").getAttribute("href")).toBe("/gradebook/1");
  expect(followUp.getByRole("heading", { level: 2 }).textContent).toBe("Check in");
  expect(followUp.getByRole("link").getAttribute("href")).toBe("/students/2");
  view.rerender(<TeacherPriorities review="No answers yet." checkIn="Select a class." />);
  expect(screen.queryAllByRole("link")).toHaveLength(0);
  expect(review.getByText("No answers yet.")).toBeTruthy();
  expect(followUp.getByText("Select a class.")).toBeTruthy();
});
