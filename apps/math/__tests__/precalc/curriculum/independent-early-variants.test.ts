import { expect, it } from "vitest";
import {
  generateTopic11IntervalGraph,
  generateTopic11PhysicalContextGraphChoice,
  generateTopic12TableAverageRateChoice,
  generateTopic12GraphAverageRateChoice,
  generateTopic12NegativeRateContextChoice,
  generateTopic12PointwiseLeastRateChoice,
  generateTopic12PointwiseRateOrdering,
  generateTopic12QuadraticNegativeRateIntervalChoice,
} from "@math-platform/math-content/knowledge-space";
import {
  PRECALCULUS_PILOT_NODE_ID,
  PRECALCULUS_PHYSICAL_CONTEXT_INDEPENDENT_ACTIVITY_ID,
  PRECALCULUS_TOPIC_12_INDEPENDENT_ACTIVITY_ID,
  PRECALCULUS_TOPIC_12_GRAPH_AVERAGE_RATE_INDEPENDENT_ACTIVITY_ID,
  PRECALCULUS_TOPIC_12_NEGATIVE_RATE_CONTEXT_INDEPENDENT_ACTIVITY_ID,
  PRECALCULUS_TOPIC_12_POINTWISE_LEAST_RATE_INDEPENDENT_ACTIVITY_ID,
  PRECALCULUS_TOPIC_12_POINTWISE_RATE_ORDERING_INDEPENDENT_ACTIVITY_ID,
  PRECALCULUS_TOPIC_12_QUADRATIC_NEGATIVE_RATE_INTERVAL_INDEPENDENT_ACTIVITY_ID,
} from "@/lib/precalc/learning-evidence/precalc-pilot";
import { practiceSeed } from "@/lib/precalc/practice/independent-form";
import { gradeTopic11IntervalGraph } from "@/lib/precalc/practice/topic11-interval-graph";
import { gradeTopic11PhysicalContextGraphChoice } from "@/lib/precalc/practice/topic11-physical-context-graph-choice";
import { gradeTopic12TableAverageRateChoice } from "@/lib/precalc/practice/topic12-table-average-rate-choice";
import { gradeTopic12GraphAverageRateChoice } from "@/lib/precalc/practice/topic12-graph-average-rate-choice";
import { gradeTopic12NegativeRateContextChoice } from "@/lib/precalc/practice/topic12-negative-rate-context-choice";
import { gradeTopic12PointwiseLeastRateChoice } from "@/lib/precalc/practice/topic12-pointwise-least-rate-choice";
import { gradeTopic12PointwiseRateOrdering } from "@/lib/precalc/practice/topic12-pointwise-rate-ordering";
import { gradeTopic12QuadraticNegativeRateIntervalChoice } from "@/lib/precalc/practice/topic12-quadratic-negative-rate-interval-choice";

function verifyChoice(
  grade: (seed: number, answers: { selectedOptionId: string }) => { score: number },
  seed: number,
  correct: string,
) {
  for (const selectedOptionId of ["A", "B", "C", "D"]) {
    expect(grade(seed, { selectedOptionId }).score).toBe(selectedOptionId === correct ? 1 : 0);
  }
  for (const previous of [0, 1, 2]) {
    expect(grade(previous, { selectedOptionId: correct }).score).toBe(0);
  }
}

it("checks the two rising segments and the falling segment on the second graph", () => {
  const seed = practiceSeed(`${PRECALCULUS_PILOT_NODE_ID}.independent_practice`, 2, true);
  const graph = generateTopic11IntervalGraph(seed);
  expect(graph.points.map(({ x, y }) => [x, y])).toEqual([
    [0, 5],
    [3, 10],
    [6, 8],
    [9, 12],
  ]);
  const answers = {
    increasingIntervals: "(6,9) U (0,3)",
    decreasingIntervals: "[3,6]",
    constantIntervals: "none",
  };
  expect(gradeTopic11IntervalGraph(seed, answers).score).toBe(3);
  expect(gradeTopic11IntervalGraph(2, answers).score).toBe(0);
});

it("requires a straight rising line for a constant cross section and constant inflow", () => {
  const seed = practiceSeed(PRECALCULUS_PHYSICAL_CONTEXT_INDEPENDENT_ACTIVITY_ID, 2, true);
  const graph = generateTopic11PhysicalContextGraphChoice(seed);
  expect(graph.containerProfile).toBe("constant-width");
  expect(graph.options.filter((o) => o.shape === "linear-increasing").map((o) => o.id)).toEqual([
    "A",
  ]);
  verifyChoice(gradeTopic11PhysicalContextGraphChoice, seed, "A");
});

it("checks each change in life expectancy over a 25-year interval", () => {
  const seed = practiceSeed(PRECALCULUS_TOPIC_12_INDEPENDENT_ACTIVITY_ID, 2, true);
  const { rows, options } = generateTopic12TableAverageRateChoice(seed);
  const changes = options.map(({ startInput, endInput }) => {
    const start = rows.find((r) => r.input === startInput)!;
    const end = rows.find((r) => r.input === endInput)!;
    expect(endInput - startInput).toBe(25);
    return Math.round(100 * (end.output - start.output));
  });
  expect(changes).toEqual([279, 116, 69, 167]);
  verifyChoice(gradeTopic12TableAverageRateChoice, seed, "A");
});

it("identifies the only interval with positive average rate on the second graph", () => {
  const seed = practiceSeed(
    PRECALCULUS_TOPIC_12_GRAPH_AVERAGE_RATE_INDEPENDENT_ACTIVITY_ID,
    2,
    true,
  );
  const { graphPoints, options } = generateTopic12GraphAverageRateChoice(seed);
  const y = (x: number) => graphPoints.find((p) => p.x === x)!.y;
  expect(options.filter((o) => y(o.endInput) > y(o.startInput)).map((o) => o.id)).toEqual(["D"]);
  verifyChoice(gradeTopic12GraphAverageRateChoice, seed, "D");
});

it("uses a draining tank instead of the previous countdown", () => {
  const seed = practiceSeed(
    PRECALCULUS_TOPIC_12_NEGATIVE_RATE_CONTEXT_INDEPENDENT_ACTIVITY_ID,
    2,
    true,
  );
  const { options } = generateTopic12NegativeRateContextChoice(seed);
  expect(options.map((o) => [o.id, o.xDefinition, o.yDefinition])).toEqual([
    ["A", "distance traveled", "fuel used by a vehicle"],
    ["B", "time since a toy rocket launched", "rocket height"],
    ["C", "radius of a circle", "area of the circle"],
    ["D", "quantity drained", "quantity remaining in a tank"],
  ]);
  verifyChoice(gradeTopic12NegativeRateContextChoice, seed, "D");
});

// At a labeled point the tangent of the rendered cubic runs parallel to
// the chord between its two neighboring points.
function slopes(graph: {
  graphPoints: readonly { x: number; y: number }[];
  labeledPoints: readonly { id: string; pointIndex: number }[];
}) {
  return graph.labeledPoints
    .map(({ id, pointIndex }) => {
      const before = graph.graphPoints[pointIndex - 1]!;
      const after = graph.graphPoints[pointIndex + 1]!;
      return { id, rate: (after.y - before.y) / (after.x - before.x) };
    })
    .sort((a, b) => a.rate - b.rate);
}

it("selects the steeper of the two negative pointwise rates", () => {
  const seed = practiceSeed(
    PRECALCULUS_TOPIC_12_POINTWISE_LEAST_RATE_INDEPENDENT_ACTIVITY_ID,
    2,
    true,
  );
  const rates = slopes(generateTopic12PointwiseLeastRateChoice(seed));
  expect(rates.filter((p) => p.rate < 0).map((p) => p.id)).toEqual(["B", "A"]);
  expect(rates[0]!.rate).toBeLessThan(rates[1]!.rate);
  verifyChoice(gradeTopic12PointwiseLeastRateChoice, seed, "B");
});

it("orders all three tangent slopes using the second set of labels", () => {
  const seed = practiceSeed(
    PRECALCULUS_TOPIC_12_POINTWISE_RATE_ORDERING_INDEPENDENT_ACTIVITY_ID,
    2,
    true,
  );
  const rates = slopes(generateTopic12PointwiseRateOrdering(seed));
  const orderedPointIds = rates.map((p) => p.id);
  expect(orderedPointIds).toEqual(["A", "C", "B"]);
  expect(rates[0]!.rate).toBeLessThan(rates[1]!.rate);
  expect(rates[1]!.rate).toBeLessThan(rates[2]!.rate);
  expect(gradeTopic12PointwiseRateOrdering(seed, { orderedPointIds }).score).toBe(1);
  for (const earlier of [0, 1, 2])
    expect(gradeTopic12PointwiseRateOrdering(earlier, { orderedPointIds }).score).toBe(0);
});

it("checks the rate sign over the entire interval on each side of the vertex", () => {
  const seed = practiceSeed(
    PRECALCULUS_TOPIC_12_QUADRATIC_NEGATIVE_RATE_INTERVAL_INDEPENDENT_ACTIVITY_ID,
    2,
    true,
  );
  const q = generateTopic12QuadraticNegativeRateIntervalChoice(seed);
  const rate = (x: number) => 2 * q.quadraticCoefficient * x + q.linearCoefficient;
  const valid = q.options.filter(({ startInput, endInput, rateSign }) => {
    const sign = rateSign === "negative" ? -1 : 1;
    return sign * rate(startInput) >= 0 && sign * rate(endInput) >= 0;
  });
  expect(valid.map((o) => o.id)).toEqual(["B"]);
  verifyChoice(gradeTopic12QuadraticNegativeRateIntervalChoice, seed, "B");
});
