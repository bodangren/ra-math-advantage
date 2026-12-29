import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { DailyPractice } from "@/components/student/DailyPractice";
import { objectivesOf } from "@/lib/mastery/graph";
import { checkQuestion, formsOf, publicQuestion, question } from "@/lib/practice/skill-questions";
import { at, world } from "./world";

afterEach(() => void vi.useRealTimers());

const name = "Sketch and compare graphs of functions";
const id = objectivesOf("im2").find((row) => row.name === name)!.skills[0].id;

it("requires two new points of f on every IM2 graph comparison and shows only g at first", () => {
  for (let form = 0; form < formsOf(id); form++) {
    const item = publicQuestion(id, form)!;
    expect(item.chart).toMatchObject({
      kind: "curve",
      inputStart: 0,
      points: [
        [-1, 0],
        [1, 0],
      ],
    });
    expect(item.chart?.comparison).toHaveLength(2);
    expect(item.fields.slice(0, 2).map((f) => f.label)).toEqual([
      "Plot f at x = −1",
      "Plot f at x = 1",
    ]);
    // Compute both heights from the given table or equation, independently of the answer key.
    const text = item.prompt.replaceAll("−", "-").replaceAll(" ", "");
    const table = /f\(0\)=(-?\d+),f\(2\)=(-?\d+)/.exec(text);
    const rule = /f\(x\)=(-?[\d.]*)x([+-]\d+)/.exec(text);
    const intercept = Number(table ? table[1] : rule![2]);
    const slope = table
      ? (Number(table[2]) - intercept) / 2
      : Number(rule![1].replace(/^-?$/, (s) => s + "1"));
    const comparison = question(id, form)!
      .fields.slice(-5)
      .map(([, key]) => String(key));
    expect(checkQuestion(id, form, comparison)).toBeNull();
    const plots = [intercept - slope, intercept + slope].map(String);
    expect(checkQuestion(id, form, [...plots, ...comparison])?.correct).toEqual(
      Array(7).fill(true),
    );
    expect(checkQuestion(id, form, [...plots.reverse(), ...comparison])?.correct).toEqual([
      false,
      false,
      true,
      true,
      true,
      true,
      true,
    ]);
  }
});

it("draws the entered line in Daily Practice and keeps the given line dashed", () => {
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
        title: name,
      }}
    />,
  );
  const diagram = screen.getByRole("img");
  const solid = diagram.querySelector("polyline:not([stroke-dasharray])")!;
  expect(solid.getAttribute("points")).toBe("");
  fireEvent.change(screen.getByLabelText("Plot f at x = −1"), { target: { value: "-2" } });
  fireEvent.change(screen.getByLabelText("Plot f at x = 1"), { target: { value: "3/2" } });
  expect(solid.getAttribute("points")!.split(" ")).toHaveLength(2);
  expect(diagram.getAttribute("aria-label")).toContain("-1, -2. 1, 1.5");
  expect(diagram.querySelector("polyline[stroke-dasharray]")).toBeInTheDocument();
});

it("counts only complete graph comparisons in Lesson 8.4", { timeout: 60_000 }, async () => {
  at(0);
  const w = await world();
  await w.lesson("im2", "8.4");
  await w.ctx.db.patch(w.classes.im2, { startUnit: 8 });
  const scope = { studentId: w.students.Ana, courseKey: "im2" };
  const report = async () =>
    (await w.run("mastery:getObjectives", { ...scope, now: Date.now() })).find(
      (row: { name: string }) => row.name === name,
    );
  // The second Independent question asks only for a comparison. It supplies no sketch.
  const work = await w.answer("Ana", "im2", "8.4");
  expect(work.score).toBe(work.maxScore);
  expect((await report()).results).toBe(0);
  let graphed = 0;
  for (let day = 0; day < 12 && graphed < 12; day++) {
    for (let i = 0; i < 12 && graphed < 12; i++) {
      at(day, i);
      const { question: item } = await w.run("dailyPractice:getNext", {
        ...scope,
        now: Date.now(),
      });
      if (!item) break;
      const { skillId, form, version } = item;
      const answers = question(skillId, form)!.fields.map(([, value]) => String(value));
      const submit = (work: string[]) =>
        w.run("dailyPractice:saveAnswer", { ...scope, skillId, form, version, answers: work });
      if (skillId === id) {
        expect(await submit(answers.slice(-5))).toBeNull();
        expect((await report()).results).toBe(graphed);
        graphed++;
      }
      expect((await submit(answers)).correct.every(Boolean)).toBe(true);
    }
  }
  expect(await report()).toMatchObject({ results: 12, state: "mastered" });
});
