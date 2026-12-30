import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { DailyPractice } from "@/components/student/DailyPractice";
import { checkQuestion, publicQuestion } from "@/lib/practice/skill-questions";

afterEach(() => {
  vi.unstubAllGlobals();
});

it("keeps the complete IM1 3.1 choices visible after marking a wrong temperature", async () => {
  const skillId = "math.us-hs.skill.distinguish-independent-and-dependent-variables-in-real-worl";
  const item = publicQuestion(skillId, 1)!;
  const save = vi.fn(async (_url: string, init: RequestInit) =>
    Response.json(checkQuestion(skillId, 1, JSON.parse(String(init.body)).answers)),
  );
  vi.stubGlobal("fetch", save);
  render(
    <DailyPractice
      courseKey="im1"
      studentId="ana"
      question={{
        ...item,
        skillId,
        form: 1,
        version: 11,
        reason: "class",
        title: "Variables",
      }}
    />,
  );
  const wrong = "Not on the graph. At 0 kilometers, the vertical value is 0 °C";
  const right = "Not on the graph. At 0 kilometers, the vertical value is 24 °C";
  const answers = [item.fields[0].options![1], wrong, "Height on the mountain"];
  const origin = screen.getByRole("group", { name: "Origin" });
  const selected = screen.getByRole("radio", { name: wrong });
  expect(selected).toBeRequired();
  expect(screen.getByRole("radio", { name: right })).not.toBeChecked();
  for (const name of answers) fireEvent.click(screen.getByRole("radio", { name }));
  fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
  expect(await screen.findByText(/Partly correct/)).toBeVisible();
  expect(selected).toBeChecked();
  expect(selected).toBeDisabled();
  expect(origin).toHaveAccessibleDescription("Not correct");
  expect(JSON.parse(String(save.mock.calls[0][1].body)).answers).toEqual(answers);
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
        version: 11,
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
    version: 11,
    form: 2,
    answers: [],
  });
  expect(entry).toHaveValue("");
});
