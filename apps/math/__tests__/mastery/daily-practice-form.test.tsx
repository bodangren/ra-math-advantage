import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { DailyPractice } from "@/components/student/DailyPractice";

afterEach(() => {
  vi.unstubAllGlobals();
});

it("sends the displayed version and shows only submitted work after a student skips a repair", async () => {
  const save = vi.fn(async (_url: string, _init: RequestInit) =>
    Response.json({ correct: [false], hints: ["Try adding."] }),
  );
  vi.stubGlobal("fetch", save);
  render(
    <DailyPractice
      courseKey="im1"
      studentId="ana"
      question={{
        skillId: "add",
        title: "Addition",
        version: 9,
        form: 2,
        reason: "repair",
        prompt: "Find 3 + 4.",
        fields: [{ label: "Sum", options: undefined }],
        chart: undefined,
      }}
    />,
  );
  expect(screen.queryByText(/undefined/)).toBeNull();
  const entry = screen.getByLabelText("Sum");
  fireEvent.change(entry, { target: { value: "7" } });
  fireEvent.click(screen.getByRole("button", { name: "I do not know this yet" }));
  await screen.findByText("Try adding.");
  expect(JSON.parse(String(save.mock.calls[0][1].body))).toEqual({
    courseKey: "im1",
    skillId: "add",
    version: 9,
    form: 2,
    answers: [],
  });
  expect(entry).toHaveValue("");
});
