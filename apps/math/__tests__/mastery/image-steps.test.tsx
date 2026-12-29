import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { DailyPractice } from "@/components/student/DailyPractice";
import { publicQuestion } from "@/lib/practice/skill-questions";

const image = "math.us-hs.skill.graph-dilated-images-and-find-perimeter-relationships";
const steps = "math.us-hs.skill.graph-piecewise-defined-functions-and-step-functions-greates";

function draw(skillId: string, form = 0) {
  const item = publicQuestion(skillId, form)!;
  render(
    <DailyPractice
      courseKey="im2"
      studentId="student"
      question={{ ...item, form, version: 4, reason: "class", skillId, title: "Graph" }}
    />,
  );
  const plot = screen.getAllByRole("img")[0];
  const enter = (index: number, value: string) =>
    fireEvent.change(screen.getByLabelText(item.fields[index].label), { target: { value } });
  return { plot, enter };
}

it("shows each complete pair and closes the image only after the last vertex", () => {
  const { plot, enter } = draw(image);
  expect(plot.querySelector("polyline[stroke-dasharray]")).toBeInTheDocument();
  expect(plot.querySelector("polygon")).toBeNull();
  expect(plot.querySelectorAll("circle")).toHaveLength(0);
  enter(0, "3/2");
  expect(plot.querySelectorAll("circle")).toHaveLength(0);
  enter(1, "-2");
  expect(plot.querySelectorAll("circle")).toHaveLength(1);
  expect(plot.getAttribute("aria-label")).toContain("1.5, -2");
  enter(2, "-10");
  enter(3, "0");
  enter(4, "12");
  expect(plot.querySelector("polygon")).toBeNull();
  enter(5, "6");
  const points = plot.querySelector("polygon")!.getAttribute("points")!.split(" ");
  expect(points).toHaveLength(3);
  expect(
    points.every((pair) => {
      const [x, y] = pair.split(",").map(Number);
      return x >= 0 && x < 380 && y >= 0 && y < 218;
    }),
  ).toBe(true);
  enter(2, "");
  expect(plot.querySelector("polygon")).toBeNull();
});

it("draws the two absolute value rays from the entered rules", () => {
  const { plot, enter } = draw("math.us-hs.skill.graph-an-absolute-value-function-as-two-rays");
  expect(plot.querySelectorAll("line")).toHaveLength(0);
  enter(0, "2");
  enter(1, "-2");
  expect(plot.querySelectorAll("line")).toHaveLength(1);
  enter(2, "-2");
  enter(3, "10");
  const [left, right] = plot.querySelectorAll("line");
  expect(left.getAttribute("y1")).toBe(right.getAttribute("y1"));
  expect(plot.getAttribute("aria-label")).toContain("3, 4");
  expect(plot.getAttribute("aria-label")).toContain("2, 6");
  expect(plot.getAttribute("aria-label")).toContain("4, 6");
  enter(3, "7");
  expect(left.getAttribute("y1")).not.toBe(right.getAttribute("y1"));
  expect(plot.getAttribute("aria-label")).toContain("3, 1");
});

it("shows separate steps and waits for the student's endpoint choice", () => {
  const { plot, enter } = draw(steps);
  expect(plot.querySelectorAll("line")).toHaveLength(0);
  enter(1, "-5");
  expect(plot.querySelectorAll("line")).toHaveLength(1);
  enter(0, "-8");
  const [left, right] = plot.querySelectorAll("line");
  expect(left.getAttribute("x2")).toBe(right.getAttribute("x1"));
  expect(left.getAttribute("y1")).not.toBe(right.getAttribute("y1"));
  expect(plot.querySelectorAll("circle")).toHaveLength(0);
  enter(2, "Right");
  const marks = () =>
    Array.from(plot.querySelectorAll("circle")).map(
      (e) => e.getAttribute("fill") === "currentColor",
    );
  expect(marks()).toEqual([true, false, true, false]);
  expect(plot.getAttribute("aria-label")).toContain("Right step includes x = -2");
  enter(2, "Left");
  expect(marks()).toEqual([false, true, false, true]);
  expect(plot.getAttribute("aria-label")).toContain("Left step includes x = -2");
  const rays = screen.getByRole("img", { name: /pieces of f/ });
  expect(rays.querySelectorAll("line")).toHaveLength(0);
  enter(3, "Neither");
  enter(4, "1");
  enter(5, "3");
  enter(7, "4");
  expect(rays.querySelectorAll("line")).toHaveLength(1);
  enter(6, "0");
  expect(rays.querySelectorAll("line")).toHaveLength(2);
  expect(rays.getAttribute("aria-label")).toContain("Neither piece includes x = 1");
  expect(rays.querySelectorAll('circle[fill="currentColor"]')).toHaveLength(0);
  enter(3, "Left");
  expect(rays.querySelectorAll('circle[fill="currentColor"]')).toHaveLength(1);
});
