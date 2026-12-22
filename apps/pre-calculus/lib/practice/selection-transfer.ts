import type { TransferQuestion } from "./transfer-question";

const show = (value: number) => String(value).replace("-", "−");

export function selectionTransfer(row: number, seed: number): TransferQuestion | undefined {
  if (row === 888) {
    const start = 4 + seed;
    const stop = start + 10;
    const initial = 17 + seed * 3;
    const rate = 2 + (seed % 4);
    const time = start + [4, 12, -2, 7, 9, 13, 1, -1, 14, 3, 11, 5][seed];
    const inside = time > start && time < start + 8;
    const running = time <= stop;
    const value = initial + rate * time;
    return {
      prompt: `A pump starts at time zero and stops at minute ${stop}. A technician measures the volume in a tank at minutes ${start}, ${start + 2}, ${start + 6} and ${start + 8}. The line of fit is V(t) = ${initial} + ${rate}t liters. It assumes the pump stays on. Evaluate the formula at minute ${time}. Classify this estimate and check the assumption separately.`,
      parts: [
        {
          id: "prediction",
          label: "Formula value in liters",
          answer: value,
          feedback: `Use the requested time. The formula gives ${initial} + ${rate} × ${time} = ${value} liters.`,
        },
        {
          id: "location",
          label: "Estimate relative to observations",
          answer: inside ? "Interpolation" : "Extrapolation",
          choices: ["Interpolation", "Extrapolation"],
          feedback: `The time ${time} is ${inside ? "inside" : "outside"} the observed interval [${start}, ${start + 8}]. This is ${inside ? "interpolation" : "extrapolation"}. The location alone cannot establish accuracy.`,
        },
        {
          id: "validity",
          label: "Time relative to pump operation",
          answer: running ? "During operation" : "After shutdown",
          choices: ["During operation", "After shutdown"],
          feedback: running
            ? `Minute ${time} comes before shutdown at minute ${stop}. The pump is on. Check the flow rate before relying on the line.`
            : `The pump stops at minute ${stop}. Reject the estimate at minute ${time} because the line assumes continued pumping.`,
        },
      ],
    };
  }
  if (row !== 889) return undefined;
  // Each set of five inputs occurs with all three degrees.
  const [degree, omit, h, k, residual] = [
    [2, 5, 2, 2, 3],
    [1, 1, 2, -3, -4],
    [3, 5, 4, -1, 5],
    [2, 4, 4, 1, -2],
    [3, 1, 2, 1, -3],
    [1, 5, 2, 2, 4],
    [2, 1, 2, -2, 1],
    [1, 4, 4, 3, -5],
    [3, 4, 4, -1, 2],
    [2, 5, 4, -3, -1],
    [1, 5, 4, -2, 6],
    [3, 5, 2, 1, -6],
  ][seed];
  const indices = [0, 1, 2, 3, 4, 5].filter((i) => i !== omit);
  const xs = indices.map((i) => h * i);
  const c = 20 + seed;
  const ys = indices.map((i) => c + h * k * i ** degree);
  const target = (seed * 3 + 1) % 5;
  const prediction = ys[target] - residual;
  const spacing = omit === 1 ? "Last four" : omit === 4 ? "First four" : "All five";
  const families = ["Linear", "Quadratic", "Cubic"];
  const family = families[degree - 1];
  const rate = (ys[1] - ys[0]) / xs[1];
  const difference = h * k * [1, 2, 6][degree - 1];
  const order = ["first", "second", "third"][degree - 1];
  return {
    prompt: `Inputs are ${xs.join(", ")}. Outputs are ${ys.map(show).join(", ")}. A separate model predicts ${show(prediction)} at x = ${xs[target]}. Find the first average rate. Use the longest equally spaced run to check successive differences. Select the polynomial of least degree that fits all five pairs. Check the separate prediction.`,
    parts: [
      {
        id: "rate",
        label: "Average rate on the first interval",
        answer: rate,
        feedback: `Divide the change ${show(ys[1] - ys[0])} by the input step ${xs[1]} to get ${show(rate)}.`,
      },
      {
        id: "spacing",
        label: "Longest run of equally spaced inputs",
        answer: spacing,
        choices: ["All five", "First four", "Last four"],
        feedback: `The input steps are ${xs
          .slice(1)
          .map((x, i) => x - xs[i])
          .join(", ")}. ${spacing} inputs have the same spacing.`,
      },
      {
        id: "family",
        label: "Model family",
        answer: family,
        choices: families,
        feedback: `On steps of ${h}, the ${order} differences are ${show(difference)}. Lower degrees cannot fit those points. The ${family.toLowerCase()} model y = ${c} ${k < 0 ? "−" : "+"} ${Math.abs(h * k)}(x/${h})${["", "²", "³"][degree - 1]} fits all five.`,
      },
      {
        id: "residual",
        label: "Signed residual for the separate prediction",
        answer: residual,
        feedback: `Subtract the prediction from the observation. The residual is ${show(ys[target])} − (${show(prediction)}) = ${show(residual)}. This model ${residual > 0 ? "underestimates" : "overestimates"} the observation.`,
      },
    ],
  };
}
