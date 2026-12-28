import { createElement } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Lesson11PracticeActivity } from "@/components/activities/lesson-1-1/Lesson11PracticeActivity";
import { asymptoteExtensions } from "@/curriculum/im3/independent-extensions-asymptotes";
import { lesson73Examples } from "@/curriculum/im3/lesson-7-3-revised";
import { lesson74Examples } from "@/curriculum/im3/lesson-7-4-revised";
import { laterChecks } from "@/lib/activities/later-checks";
import {
  gradeLesson11Practice,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";
import { parseRationalFunction } from "@/lib/activities/rational-function";

function check(
  key: string,
  parent: number,
  entries: (string | number)[],
  pole: number,
  inputs?: number[],
) {
  const { after, practice } = asymptoteExtensions[key];
  expect(after).toBe(parent);
  const lesson = key.split("-")[0];
  const source = (lesson === "7.3" ? lesson73Examples : lesson74Examples)[parent - 1].independent;
  expect(practice.fields.map((f) => [f.id, f.answerFormat])).toEqual(
    source.fields.map((f) => [f.id, f.answerFormat]),
  );
  const props = publicLesson11Practice(practice);
  if (inputs) {
    expect(props.table?.rows).toEqual(
      source.table!.rows.map((row, i) => ({ ...row, input: String(inputs[i]) })),
    );
    for (const { input, fieldId } of props.table!.rows) {
      expect(props.fields!.find((f) => f.id === fieldId)?.label).toBe("Function value at x=" + input);
    }
  } else {
    expect(practice.table).toEqual(source.table);
  }
  const graph = props.graph!;
  expect(JSON.stringify(props)).not.toMatch(/"(answer|expectedPoints)"\s*:|Worksheet|#\d+ /);
  expect(graph.rationalFunctions).toEqual(source.graph!.rationalFunctions);
  expect(graph.rationalAsymptotes).toEqual(source.graph!.rationalAsymptotes);
  const ruleId = graph.rationalFunctions![0].fieldId;
  const ids = practice.fields.map((f) => f.id);
  const answers = Object.fromEntries(ids.map((id, i) => [id, String(entries[i])]));
  const rule = parseRationalFunction(answers[ruleId])!;
  expect(rule.excludedInputs).toEqual([pole]);
  const plot = (practice.table?.rows ?? []).map(({ input }) => ({
    x: Number(input),
    y: rule.evaluate(Number(input)),
  }));
  expect([...(plot.length ? ["plot"] : []), ...ids].sort()).toEqual(
    Object.keys(laterChecks[lesson + "-" + parent]).sort(),
  );
  const missed = (patch: Record<string, unknown>) =>
    gradeLesson11Practice(
      practice,
      { ...answers, ...(plot.length ? { plot } : {}), ...patch },
      true,
    )
      .filter((p) => !p.isCorrect)
      .map((p) => p.partId);
  expect(missed({})).toEqual([]);
  for (const id of ids) expect(missed({ [id]: "99999" })).toEqual([id]);
  expect(missed({ [ruleId]: "x=" + answers[ruleId] })).toEqual([ruleId]);
  if (plot.length) {
    expect(props.pointCount).toBe(plot.length);
    expect(graph.functions).toBeUndefined();
    expect(graph.points).toBeUndefined();
    expect(missed({ plot: [...plot.slice(1), plot[1]] })).toEqual(["plot"]);
    expect(plot.filter(({ x }) => x < pole).length).toBeGreaterThanOrEqual(2);
    expect(plot.filter(({ x }) => x > pole).length).toBeGreaterThanOrEqual(2);
  } else {
    expect(props.plot).toBeUndefined();
    expect(graph.functions).toHaveLength(2);
    expect(graph.functions?.every((line) => line.dashed)).toBe(true);
    expect(graph.points).toHaveLength(1);
  }
  render(createElement(Lesson11PracticeActivity, { activityId: key, mode: "practice", ...props }));
  const svg = screen.getByRole(plot.length ? "application" : "img", {
    name: plot.length ? "Coordinate plane for graphing" : "Completed coordinate plane graph",
  });
  const curves = () => svg.querySelectorAll(".function-curve:not([stroke-dasharray])");
  const dashed = () => svg.querySelectorAll(".function-curve[stroke-dasharray]");
  expect(curves()).toHaveLength(0);
  expect(dashed()).toHaveLength(plot.length ? 0 : 2);
  const enter = (label: string, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  for (const { id, label } of practice.fields) {
    if (id === ruleId || graph.rationalAsymptotes!.some((a) => a.fieldId === id))
      enter(label, answers[id]);
  }
  expect(curves()).toHaveLength(2);
  for (const path of curves()) expect(path.getAttribute("d")).toMatch(/^M .+L /);
  expect(dashed()).toHaveLength(graph.rationalAsymptotes!.length + (graph.functions?.length ?? 0));
  for (const { x, y } of plot) {
    enter("x-coordinate", String(x));
    enter("y-coordinate", String(y));
    fireEvent.click(screen.getByText("Plot point"));
  }
  expect(svg.querySelectorAll(".point-marker")).toHaveLength(plot.length || 1);
  return { graph, missed, ruleId };
}

it.each([
  ["7.3-6", -2, 1, 1, 5, "12/(x+2)+1", "(x+14)/(x+2)"],
  ["7.3-7", 5, -2, -1, 1, "-18/(x-5)-2", "(-2x-8)/(x-5)"],
] as const)(
  "uses only the two given lines and the marked point to find the rule in %s",
  (key, h, k, x, y, rule, alternate) => {
    const { graph, missed, ruleId } = check(
      key,
      5,
      [h, k, x - h, y - k, (x - h) * (y - k), rule],
      h,
    );
    expect(graph.functions?.map((f) => [f.expression, f.orientation])).toEqual([
      [String(h), "horizontal"],
      [String(k), undefined],
    ]);
    expect(graph.points).toEqual([{ x, y, label: true }]);
    expect(asymptoteExtensions[key].practice.prompt).toContain("(" + x + "," + y + ")");
    expect(missed({ [ruleId]: alternate })).toEqual([]);
  },
);

it("separates the real zero from the excluded input in 7.4-6", () => {
  const { missed, ruleId } = check(
    "7.4-6",
    1,
    ["(x^3+8)/(4x-8)", -2, "x=2", "x≠2", 3, 1, "none", "7/3", -1, 9, "133/12"],
    2,
  );
  expect(missed({ [ruleId]: "(2x^3+16)/(8x-16)", "independent-4-domain": "(-∞,2)∪(2,∞)" })).toEqual(
    [],
  );
  expect(missed({ "independent-4-horizontal-asymptote": "y=0" })).toEqual([
    "independent-4-horizontal-asymptote",
  ]);
});

it("graphs worksheet item 12 with a double zero and two branches in 7.4-11", () => {
  const { missed, ruleId } = check(
    "7.4-11",
    4,
    ["(x+3)^2/(x-5)", "-3", "x=5", "y=x+11", 64, "x≠5", 0, "-9/5", -4, 36, 32],
    5,
    [-3, 0, 1, 9, 13],
  );
  const { prompt } = asymptoteExtensions["7.4-11"].practice;
  expect(prompt).toContain(String.raw`\frac{(x+3)^2}{x-5}`);
  expect(prompt).not.toMatch(/both zeros/i);
  expect(missed({ [ruleId]: "x+11+64/(x-5)" })).toEqual([]);
  expect(missed({ [ruleId]: "(x^2+6x+9)/(x-5)" })).toEqual([]);
  expect(missed({ "independent-14-zeros": "0,-3", "independent-14-restrictions": "x=5" })).toEqual(
    ["independent-14-zeros", "independent-14-restrictions"],
  );
});

it.each([
  ["7.4-9", "(x^2+3x)/(x-2)", "0,-3", 2, "y=x+5", 10, ["2/3", 0, -4, 18, 14]],
  ["7.4-10", "(2x^2-5x)/(x-1.5)", "5/2,0", 1.5, "y=2x-2", -3, ["-14/5", 0, 6, 2, "24/5"]],
] as const)(
  "checks both roots, the original restriction and the quotient in %s",
  (key, rule, zeros, pole, line, remainder, values) => {
    const { missed, ruleId } = check(
      key,
      4,
      [rule, zeros, "x=" + pole, line, remainder, "x≠" + pole, ...values],
      pole,
    );
    expect(
      missed({
        [ruleId]: line.slice(2) + (remainder > 0 ? "+" : "") + remainder + "/(x-" + pole + ")",
      }),
    ).toEqual([]);
    expect(
      missed({ "independent-14-zeros": "0", "independent-14-restrictions": "x=" + pole }),
    ).toEqual(["independent-14-zeros", "independent-14-restrictions"]);
  },
);
