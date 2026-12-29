import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { DailyPractice } from "@/components/student/DailyPractice";
import { checkQuestion, formsOf, publicQuestion } from "@/lib/practice/skill-questions";

const id = "math.us-hs.skill.find-the-midpoint-of-a-segment-in-three-dimensional-space-an";

it("requires the plotted midpoint and distance on every IM2 4.3 midpoint question", () => {
  expect(formsOf(id)).toBe(60);
  for (let form = 0; form < formsOf(id); form++) {
    const { prompt, chart } = publicQuestion(id, form)!;
    expect(prompt).toMatch(/plot (?:the midpoint )?M/i);
    expect(chart).toEqual({
      kind: "space",
      points: [],
      inputStart: 0,
      description: expect.stringMatching(/^[^0-9]+$/),
    });
    const [a, b, c] = Array.from(prompt.replaceAll("−", "-").matchAll(/\(([-, 0-9]+)\)/g), (m) =>
      m[1].split(",").map(Number),
    );
    const mid = a.map((v, i) => (v + b[i]) / 2);
    const from = prompt.includes("length") ? b : mid;
    const distance = Math.hypot(...from.map((v, i) => v - (c ?? a)[i]));
    const answers = [...mid.map(String), distance.toFixed(1)];
    expect(checkQuestion(id, form, answers)?.correct).toEqual([true, true, true, true]);
    expect(checkQuestion(id, form, answers.slice(0, 3))).toBeNull();
    expect(checkQuestion(id, form, answers.slice(3))).toBeNull();
    for (const index of answers.keys()) {
      const wrong = answers.map((v, i) => (i === index ? String(Number(v) + 1) : v));
      expect(checkQuestion(id, form, wrong)?.correct).toEqual(answers.map((_, i) => i !== index));
    }
  }
});

it("plots the student's signed coordinates in Daily Practice and removes an incomplete point", () => {
  render(
    <DailyPractice
      courseKey="im2"
      studentId="student"
      question={{
        ...publicQuestion(id, 0)!,
        form: 0,
        version: 4,
        reason: "class",
        skillId: id,
        title: "Space",
      }}
    />,
  );
  const plot = screen.getByRole("img");
  for (const axis of ["x", "y", "z"]) expect(screen.getByText(axis)).toBeInTheDocument();
  const enter = (axis: string, value: string) =>
    fireEvent.change(screen.getByLabelText(axis + "-coordinate of M"), { target: { value } });
  enter("x", "−3/2");
  enter("y", "1");
  expect(plot.querySelector("circle")).toBeNull();
  enter("z", "-2");
  expect(plot.getAttribute("aria-label")).toContain("M (−1.5, 1, −2)");
  const point = plot.querySelector("circle")!;
  const position = () => [Number(point.getAttribute("cx")), Number(point.getAttribute("cy"))];
  const [x, y] = position();
  enter("z", "2");
  expect(position()[0]).toBe(x);
  expect(position()[1]).toBeLessThan(y);
  const before = position();
  enter("y", "-1");
  expect(position()[0]).toBeLessThan(before[0]);
  expect(position()[1]).toBeGreaterThan(before[1]);
  enter("x", "1.5");
  expect(position()[0]).toBeGreaterThan(x);
  enter("x", "1/");
  expect(plot.querySelector("circle")).toBeNull();
  expect(plot.getAttribute("aria-label")).not.toContain("M (");
});
