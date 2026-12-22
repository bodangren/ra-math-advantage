import type { TransferQuestion } from "./transfer-question";

const show = (n: number) => String(n).replace("-", "−");

export function graphsTransfer(row: number, seed: number): TransferQuestion | undefined {
  if (row === 42) {
    // Signed first rate, first zero, time of the turn, return speed and return duration.
    const [rate, zero, turn, back, span] = [
      [2, 2, 5, 2, 5],
      [-3, 1, 3, 2, 3],
      [4, 3, 4, 4, 2],
      [-2, 4, 6, 2, 6],
      [-3, 3, 4, 3, 4],
      [2, 3, 7, 3, 7],
      [3, 5, 7, 3, 7],
      [-4, 2, 5, 4, 3],
      [3, 1, 4, 3, 6],
      [-2, 3, 6, 1, 6],
      [-4, 3, 7, 4, 7],
      [4, 1, 3, 4, 3],
    ][seed];
    const initial = -rate * zero;
    const high = initial + rate * turn;
    const final = high - Math.sign(rate) * back * span;
    const symmetric = back === Math.abs(rate) && turn === span;
    return {
      prompt: `A chamber starts at ${show(initial)} °C. Its temperature first ${rate > 0 ? "rises" : "falls"} by ${Math.abs(rate)} °C per minute for ${turn} minutes. It then ${rate > 0 ? "falls" : "rises"} by ${back} °C per minute for ${span} minutes. Both rates are constant. Draw the entire temperature graph on paper. Label both axes, the intercepts and the turning point. Your teacher checks the drawing. Enter the features below.`,
      parts: [
        {
          id: "turn",
          label: "Temperature at the turn in °C",
          answer: high,
          feedback: `Start at ${show(initial)}. Add the signed change ${show(rate)} × ${turn} to reach ${show(high)} °C.`,
        },
        {
          id: "zero",
          label: "First time at 0 °C in minutes",
          answer: zero,
          feedback: `The first segment covers ${Math.abs(initial)} degrees to reach zero. Divide by ${Math.abs(rate)} degrees per minute to get ${zero} minutes.`,
        },
        {
          id: "end",
          label: "Final temperature in °C",
          answer: final,
          feedback: `Start the second segment at ${show(high)} °C. Add the signed change ${show(-Math.sign(rate) * back)} × ${span} to get ${show(final)} °C.`,
        },
        {
          id: "symmetry",
          label: "Is the graph symmetric about the vertical line through the turn?",
          choices: ["Yes", "No"],
          answer: symmetric ? "Yes" : "No",
          feedback: `The durations are ${turn} and ${span} minutes. The endpoint temperatures are ${show(initial)} and ${show(final)} °C. ${symmetric ? "Each segment reflects onto the other." : "The endpoints do not reflect onto each other."}`,
        },
      ],
    };
  }
  if (row === 853) {
    const deltas = [
      [3, -4, 0, 2],
      [0, 2, -4, -3],
      [-4, 3, 2, 0],
      [2, 0, -3, 4],
      [-2, 0, 3, -4],
      [3, 2, 0, -4],
      [0, -3, 4, 2],
      [-3, 4, -2, 0],
      [3, -2, 4, 0],
      [0, 4, -2, 3],
      [-2, 3, 0, -4],
      [4, 0, -2, -3],
    ][seed];
    const start = seed - 8;
    const points: [number, number][] = [[start, seed % 4 < 2 ? -8 : 9]];
    for (const delta of deltas) {
      const [x, y] = points[points.length - 1];
      points.push([x + 2, y + delta]);
    }
    return {
      prompt: `Read the graph from x = ${show(start)} to x = ${show(start + 8)}. Give the sign of the rate of change inside each segment. Omit the endpoints.`,
      points,
      parts: ["first", "second", "third", "fourth"].map((id, i) => {
        const [x, y] = points[i],
          [u, v] = points[i + 1];
        const choices = ["Negative", "Zero", "Positive"];
        const answer = choices[Math.sign(v - y) + 1];
        return {
          id,
          label: `Rate on (${show(x)}, ${show(u)})`,
          choices,
          answer,
          feedback: `The output goes from ${show(y)} to ${show(v)}. The change is ${show(v - y)} for a positive input step. The slope is ${answer.toLowerCase()}.`,
        };
      }),
    };
  }
  if (row === 854) {
    const [a, h, k] = [
      [1, 2, -3],
      [-2, 2, 1],
      [-3, 0, 3],
      [3, 2, -4],
      [2, 0, -2],
      [-1, 0, -4],
      [1, 0, 2],
      [-3, 2, -1],
      [-1, 2, 4],
      [3, 0, -3],
      [-2, 0, 2],
      [2, 2, 3],
    ][seed];
    const [y0, y1, y2] = [0, 1, 2].map((x) => a * (x - h) ** 2 + k);
    const first = y1 - y0,
      second = y2 - y1;
    return {
      prompt: `This graph is part of a parabola through (0, ${show(y0)}), (1, ${show(y1)}) and (2, ${show(y2)}). Find the signed output change on each interval. Compare the rates from left to right. Describe the curvature of the graph.`,
      curve: { coefficients: [y0, -2 * a * h, a], min: 0, max: 2, tails: false },
      parts: [
        {
          id: "first",
          label: "Output change from 0 to 1",
          answer: first,
          feedback: `Subtract the initial output from the next output. The change is ${show(y1)} − (${show(y0)}) = ${show(first)}.`,
        },
        {
          id: "second",
          label: "Output change from 1 to 2",
          answer: second,
          feedback: `Use only the second interval. The change is ${show(y2)} − (${show(y1)}) = ${show(second)}.`,
        },
        {
          id: "trend",
          label: "Signed rate of change",
          answer: a > 0 ? "Increases" : "Decreases",
          choices: ["Increases", "Stays constant", "Decreases"],
          feedback: `Each interval has width 1. Compare ${show(first)} with ${show(second)}. The second value is ${a > 0 ? "greater" : "smaller"}.`,
        },
        {
          id: "curve",
          label: "Shape",
          answer: a > 0 ? "Concave up" : "Concave down",
          choices: ["Concave down", "Straight", "Concave up"],
          feedback: `This parabola has ${a > 0 ? "increasing slopes, so it is concave up" : "decreasing slopes, so it is concave down"}. Check how the slope changes even if both slopes have the same sign.`,
        },
      ],
    };
  }
  if (row !== 855) return undefined;
  const left = seed - 9;
  const middle = left + [4, 6, 4, 8, 6, 8][seed % 6];
  const right = middle + [6, 8, 8, 4, 4, 6][seed % 6];
  const low = (left + middle) / 2,
    high = (middle + right) / 2;
  const height = ((seed % 5) + 2) * ([1, 2, 4, 6, 9, 11].includes(seed) ? 1 : -1);
  const inside = `(${show(low)}, ${show(high)})`;
  const outside = `[${show(left)}, ${show(low)}) ∪ (${show(high)}, ${show(right)}]`;
  // Use both endpoint conventions for each candidate pair of zeros.
  const offset = seed % 2 ? 1 : -1;
  const options = [low, low + offset]
    .sort((a, b) => a - b)
    .flatMap((x) => {
      const y = high + (x === low ? 0 : seed % 3 === 1 ? 1 : -1);
      return [
        `(${show(x)}, ${show(y)})`,
        `[${show(left)}, ${show(x)}) ∪ (${show(y)}, ${show(right)}]`,
        `[${show(x)}, ${show(y)}]`,
        `[${show(left)}, ${show(x)}] ∪ [${show(y)}, ${show(right)}]`,
      ];
    });
  const choices = options.map((_, i) => options[(i + seed) % options.length]);
  return {
    prompt: `Use the full closed domain [${show(left)}, ${show(right)}]. Find both zeros. Identify all inputs with strictly positive output and all inputs with strictly negative output.`,
    points: [
      [left, -height],
      [middle, height],
      [right, -height],
    ],
    parts: [
      {
        id: "lower",
        label: "Smaller zero",
        answer: low,
        feedback: `The first segment crosses the horizontal axis halfway from ${show(left)} to ${show(middle)}, at x = ${show(low)}.`,
      },
      {
        id: "upper",
        label: "Larger zero",
        answer: high,
        feedback: `The last two heights are opposites. The second crossing is at x = (${show(middle)} + (${show(right)}))/2 = ${show(high)}.`,
      },
      {
        id: "positive",
        label: "Inputs where f(x) > 0",
        answer: height > 0 ? inside : outside,
        choices,
        feedback: `Keep points above the horizontal axis. Exclude both zeros. The middle height is ${show(height)}, so use the ${height > 0 ? "middle interval" : "two outer intervals including the domain endpoints"}.`,
      },
      {
        id: "negative",
        label: "Inputs where f(x) < 0",
        answer: height < 0 ? inside : outside,
        choices,
        feedback: `Both endpoints have output ${show(-height)}. Keep the parts below the horizontal axis and exclude both zeros. ${height < 0 ? "Use the middle interval." : "Include both domain endpoints."}`,
      },
    ],
  };
}
