import type { TransferQuestion } from "./transfer-question";

type Part = TransferQuestion["parts"][number];

function segments(start: number, widths: number[], rates: number[]) {
  const points: [number, number][] = [[0, start]];
  for (const [i, width] of widths.entries()) {
    const [x, y] = points[i];
    points.push([x + width, y + width * rates[i]]);
  }
  return points;
}

function pointwise(row: number, seed: number): TransferQuestion {
  const order = row === 859;
  const scale = Math.floor(seed / (order ? 3 : 4));
  const rates = order
    ? [-2 - scale, scale % 2 ? 1.5 : -1.5, 2 + scale]
    : [-3 - scale, -1.5, 0, 2 + scale];
  if (scale % 2) rates.reverse();
  rates.push(...rates.splice(0, seed % rates.length));
  const points = segments(8 + seed, order ? [4, 2, 4] : [4, 2, 4, 2], rates);
  const inputs = rates.map((_, i) => (points[i][0] + points[i + 1][0]) / 2);
  const parts: Part[] = rates.map((answer, i) => ({
    id: `rate${i + 1}`,
    label: `Rate at x = ${inputs[i]}`,
    answer,
    feedback: `At x = ${inputs[i]}, use the segment from x = ${points[i][0]} to x = ${points[i + 1][0]}. Divide the signed output change by the input change.`,
  }));
  const ranked = inputs.slice().sort((a, b) => rates[inputs.indexOf(a)] - rates[inputs.indexOf(b)]);
  if (order) {
    parts.push({
      id: "order",
      label: "Inputs in order of increasing rate",
      answer: ranked.join(", "),
      choices: ["2, 5, 8", "2, 8, 5", "5, 2, 8", "5, 8, 2", "8, 2, 5", "8, 5, 2"],
      feedback:
        "Put the signed slopes in order from least to greatest. Keep each slope with its input.",
    });
  } else {
    parts.push({
      id: "least",
      label: "Input with the least rate",
      answer: ranked[0],
      feedback:
        "Find the most negative slope. A long segment can have a large total drop and a small drop per unit.",
    });
  }
  return {
    prompt: `The graph joins its points with straight segments. Find the pointwise rate at each listed input. ${order ? "Rank the inputs by their rates." : "Which input has the least rate?"}`,
    points,
    parts,
  };
}

function samples(row: number, seed: number): TransferQuestion {
  const model = row === 864;
  const run = 2 + Math.floor(seed / 4);
  const first = (seed % 2 ? -1 : 1) * (3 + seed);
  const change = model && seed % 3 === 0 ? 0 : seed % 4 < 2 ? 2 : -2;
  const rates = [first, first + change, first + 2 * change, first + 3 * change];
  const breaksPattern = seed % 3 === 2;
  if (breaksPattern) rates[3] -= 2 * change;
  const points = segments((model ? 10 : 30) + seed, [run, run, run, run], rates);
  const prompt = `The outputs at x = ${points.map((p) => p[0]).join(", ")} are ${points.map((p) => p[1]).join(", ")}. `;
  const parts: Part[] = rates.map((answer, i) => ({
    id: `rate${i + 1}`,
    label: `Average rate on [${points[i][0]}, ${points[i + 1][0]}]`,
    answer,
    feedback: `Subtract ${points[i][1]} from ${points[i + 1][1]}. Divide by the interval width of ${run}.`,
  }));
  if (model) {
    parts.splice(3, 0, {
      id: "prediction",
      label: `Predicted output at x = ${-run}`,
      answer: points[0][1] - (first - change) * run,
      feedback:
        "Subtract the change in rate from the first rate. Multiply this earlier rate by the interval width. Subtract the result from the first output.",
    });
    parts.push({
      id: "model",
      label: "Model that fits all five samples",
      choices: ["Linear", "Quadratic", "Neither"],
      answer: breaksPattern ? "Neither" : change === 0 ? "Linear" : "Quadratic",
      feedback:
        "Equal rates indicate a line. For equal input steps, a quadratic of degree 2 has a constant nonzero change in rates. Check the last interval too.",
    });
    return {
      prompt:
        prompt +
        "Extend the pattern of the first four samples one input step backward. Keep the same change in average rate. Then check which model fits all five samples.",
      parts,
    };
  }
  parts.push({
    id: "concavity",
    label: "Conclusion for the quadratic model",
    choices: ["Concave up", "Concave down", "No quadratic fits"],
    answer: breaksPattern ? "No quadratic fits" : change > 0 ? "Concave up" : "Concave down",
    feedback:
      "Check for a constant change in rate. A positive change gives a concave up quadratic. A negative change gives a concave down quadratic. A reversal rules out a quadratic.",
  });
  return {
    prompt:
      prompt +
      "Calculate the average rates. Decide whether a quadratic fits all samples. If it fits, identify its concavity. Without a model assumption, the samples alone cannot establish the shape between them.",
    parts,
  };
}

function velocity(seed: number): TransferQuestion {
  const sign = seed % 2 ? -1 : 1;
  const rates = [seed + 1, seed + 3, seed + 5].map((v) => v * sign);
  if (seed % 4 >= 2) rates.reverse();
  const points = segments(0, [2, 3, 1], rates);
  const parts: Part[] = rates.map((answer, i) => ({
    id: `velocity${i + 1}`,
    label: `Average velocity from ${points[i][0]} to ${points[i + 1][0]} seconds (m/s)`,
    answer,
    feedback: `For the interval from ${points[i][0]} to ${points[i + 1][0]} seconds, divide the signed position change by the elapsed time.`,
  }));
  parts.push(
    {
      id: "sign",
      label: "Sign of the average velocities",
      choices: ["Positive", "Negative", "Zero"],
      answer: sign > 0 ? "Positive" : "Negative",
      feedback:
        "Read the position from left to right. A negative position change gives a negative velocity.",
    },
    {
      id: "trend",
      label: "Trend of the average velocities",
      choices: ["Increasing", "Decreasing", "Constant"],
      answer: rates[2] > rates[0] ? "Increasing" : "Decreasing",
      feedback: "Compare the signed rates. A negative velocity that moves toward zero increases.",
    },
    {
      id: "speed",
      label: "Trend of the average speeds",
      choices: ["Increasing", "Decreasing", "Constant"],
      answer: Math.abs(rates[2]) > Math.abs(rates[0]) ? "Increasing" : "Decreasing",
      feedback:
        "The object moves in one direction. Compare the absolute values of the velocities to find the speed trend.",
    },
  );
  return {
    prompt:
      "A robot moves along a straight rail. The graph gives its position in meters against time in seconds. The segments show its exact motion. Compare average velocity and average speed over successive segments.",
    points,
    parts,
  };
}

function extrema(seed: number): TransferQuestion {
  const bottom = 2 + seed,
    top = bottom + 9;
  const heights = [
    bottom + ((seed % 3) - 1) * 3,
    top,
    bottom,
    top + ((Math.floor(seed / 3) % 3) - 1) * 3,
  ];
  if (seed % 2) heights.reverse();
  const start = 1 + (seed % 4);
  const domain: [number, number][] = heights.map((y, i) => [start + 2 * i, y]);
  const points: [number, number][] =
    seed % 2 ? [[0, top + 4], ...domain] : [...domain, [start + 8, bottom - 1]];
  const names = domain.map(([x, y]) => `(${x}, ${y})`);
  const choices = [...names, `${names[0]} and ${names[2]}`, `${names[1]} and ${names[3]}`];
  const parts: Part[] = [];
  for (const high of [true, false]) {
    const word = high ? "maximum" : "minimum";
    const local = high ? top : bottom;
    const absolute = high ? Math.max(...heights) : Math.min(...heights);
    parts.push(
      {
        id: `local-${word}`,
        label: `Input of the local ${word}`,
        answer: domain[heights[1] === local ? 1 : 2][0],
        feedback: `Look inside the interval for a turn from ${high ? "rising to falling" : "falling to rising"}. Enter its input.`,
      },
      {
        id: `absolute-${word}`,
        label: `All points at the absolute ${word}`,
        choices,
        answer: names.filter((_, i) => heights[i] === absolute).join(" and "),
        feedback: `Compare the ${high ? "highest" : "lowest"} outputs in the given interval. Check both endpoints and include ties.`,
      },
    );
  }
  return {
    prompt: `Use only the part of the graph on [${start}, ${start + 6}]. Count only interior turns as local extrema. Include the endpoints when you find absolute extrema.`,
    points,
    parts,
  };
}

export function ratesTransfer(row: number, seed: number): TransferQuestion | undefined {
  switch (row) {
    case 859:
    case 862:
      return pointwise(row, seed);
    case 864:
    case 865:
      return samples(row, seed);
    case 866:
      return velocity(seed);
    case 640:
      return extrema(seed);
  }
}
