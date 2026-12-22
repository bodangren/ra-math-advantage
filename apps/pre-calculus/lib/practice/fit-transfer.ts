import type { TransferQuestion } from "./transfer-question";

const show = (n: number) => String(n).replace("-", "−");

export function fitTransfer(row: number, seed: number): TransferQuestion | undefined {
  if (row === 271) {
    const start = 64 * (seed + 2);
    const base = [0.5, 1.5, 0.75, 1.25][seed % 4];
    const minutes = seed % 3 === 1 ? 3 : 2;
    const seconds = 60 * minutes;
    const value = start * base ** minutes;
    const meaning = [
      "Volume in the tank in liters",
      "Change in volume in liters",
      "Time elapsed in minutes",
    ];
    const factors = [base + "^(1/60)", base + "^60", base + "/60"];
    const rotate = (items: string[], position: number) =>
      items.slice(position).concat(items.slice(0, position));
    return {
      prompt: `A tank has volume V(t) = ${start}(${base})^t liters after t minutes. Apply the model at ${seconds} seconds. Assume it remains valid during this time.`,
      parts: [
        {
          id: "amount",
          label: "Numerical value of V at that time",
          answer: value,
          feedback: `Convert ${seconds} seconds to ${minutes} minutes. Use ${start} × ${base}^${minutes} = ${value}.`,
        },
        {
          id: "meaning",
          label: "Meaning of the result",
          choices: rotate(meaning, seed % 3),
          answer: meaning[0],
          feedback:
            "The input measures elapsed time. The output gives the volume in liters at that instant.",
        },
        {
          id: "seconds",
          label: "Factor per second",
          choices: rotate(factors, (seed + 1) % 3),
          answer: factors[0],
          feedback: `The factor must give ${base} after 60 multiplications. Use the positive sixtieth root of ${base}.`,
        },
      ],
    };
  }
  if (row === 897) {
    const c = seed + 4;
    const b = seed % 2 === 0 ? 2 : 0.5;
    const a = (seed + 3) * (b > 1 ? 1 : 64);
    const value = (t: number) => c + a * b ** t;
    const time = [2, 4, 6][seed % 3];
    const target = [6, 2, 4][seed % 3];
    const ratio = b * b;
    return {
      prompt: `A meter gives readings in watts after t hours. The model is P(t) = c + a·b^t with a and b positive. It passes through (1, ${value(1)}), (3, ${value(3)}) and (5, ${value(5)}). Predict the reading after ${target} hours. Find the time when the reading is ${value(time)} watts.`,
      parts: [
        {
          id: "offset",
          label: "Constant offset c in watts",
          answer: c,
          feedback: `Divide the second change by the first to get ${ratio}. Solve ${value(3)} − c = ${ratio}(${value(1)} − c). This gives c = ${c}.`,
        },
        {
          id: "factor",
          label: "Hourly factor b",
          answer: b,
          feedback: `After removing the offset, the two-hour ratio is ${value(3) - c}/${value(1) - c} = ${ratio}. The positive square root gives ${b}.`,
        },
        {
          id: "initial",
          label: "Initial amount above the offset, a in watts",
          answer: a,
          feedback: `At hour 1 the reading above the offset is ${value(1) - c}. Divide by the hourly factor ${b} to obtain ${a}.`,
        },
        {
          id: "output",
          label: `Reading at hour ${target} in watts`,
          answer: value(target),
          feedback: `Use ${c} + ${a} × ${b}^${target} = ${value(target)}. Include the offset.`,
        },
        {
          id: "time",
          label: "Time in hours for the specified reading",
          answer: time,
          feedback: `Subtract ${c} from ${value(time)}. Divide by ${a}. This gives ${b}^t = ${b ** time}, so t = ${time}.`,
        },
      ],
    };
  }
  if (row === 898) {
    const a = seed + 5;
    const cap = (seed === 2 || seed === 10 ? 6.5 : seed === 4 || seed === 9 ? 70 : 36) * a;
    const l = (t: number) => a + a * t;
    const e = (t: number) => a * 2 ** t;
    const line = seed % 2 === 0;
    const data = [2, 3, 4, 5].map(
      (t, i) => (line ? l : e)(t) + [1, -2, 2, -1][i] * (seed % 4 < 2 ? 1 : -1),
    );
    const residuals = (fn: (t: number) => number) => data.map((v, i) => v - fn(i + 2));
    const left = residuals(l),
      right = residuals(e);
    const max = (values: number[]) => Math.max(...values.map(Math.abs));
    const best = line ? "L" : "E";
    const named = seed % 4 < 2 ? "E" : "L";
    const atSix = named === "L" ? l(6) : e(6);
    return {
      prompt: `A pond has ${cap} square meters of surface. Two models predict the area of algae in square meters after t weeks. L(t) = ${a} + ${a}t and E(t) = ${a} × 2^t. At weeks 2, 3, 4 and 5, new measurements are ${data.join(", ")} square meters, respectively. Plot both sets of residuals on paper. Label the axes. Your teacher checks the plots.`,
      parts: [
        {
          id: "linear",
          label: "Signed residual for L at week 3 in square meters",
          answer: left[1],
          feedback: `Subtract the linear prediction from the observation. Use ${data[1]} − ${l(3)} = ${show(left[1])}.`,
        },
        {
          id: "exponential",
          label: "Signed residual for E at week 3 in square meters",
          answer: right[1],
          feedback: `Subtract the exponential prediction from the observation. Use ${data[1]} − ${e(3)} = ${show(right[1])}.`,
        },
        {
          id: "pattern",
          label: "Pattern in the four signed residuals for L",
          answer: line ? "Signs alternate" : "Positive and increasing",
          choices: ["Positive and increasing", "Signs alternate", "Negative and decreasing"],
          feedback: `In time order, the residuals are ${left.map(show).join(", ")}. Compare their signs and sizes.`,
        },
        {
          id: "fit",
          label: "Model with the smaller maximum absolute error on these four weeks",
          answer: best,
          choices: ["L", "E", "Equal errors"],
          feedback: `The largest absolute errors are ${max(left)} for L and ${max(right)} for E. Choose ${best} on these weeks.`,
        },
        {
          id: "limit",
          label: `Compare model ${named} at week 6 with the pond area`,
          answer: atSix > cap ? "Exceeds capacity" : "Within capacity",
          choices: ["Exceeds capacity", "Within capacity"],
          feedback: `${named}(6) = ${atSix}. Compare it with ${cap} square meters. A prediction within capacity can still be inaccurate.`,
        },
      ],
    };
  }
  if (row === 963) {
    const start = 8 * (seed + 2);
    const b = [1.5, 0.5, 2][seed % 3];
    const end = start * b * b;
    const slope = (end - start) / 2;
    const q = seed % 2 === 0 ? -2 : 1;
    const r = slope - 2 * q;
    const mid = start + q + r;
    return {
      prompt: `A patch of moss covers the following areas. The pairs give weeks and square centimeters. Use (0, ${start}), (1, ${mid}) and (2, ${end}). Fit L(t) = c + mt and E(t) = c·b^t with positive b to the endpoints. Fit Q(t) = c + rt + qt² to all three points. Write the equations on paper and verify them. Your teacher checks this work.`,
      parts: [
        {
          id: "slope",
          label: "Linear slope m",
          answer: slope,
          feedback: `Divide the area change ${show(end - start)} by the time change 2. The slope is ${show(slope)}.`,
        },
        {
          id: "square",
          label: "Quadratic coefficient q",
          answer: q,
          feedback: `The second difference is ${end} − 2 × ${mid} + ${start} = ${show(2 * q)}. For unit steps, divide by 2 to get ${show(q)}.`,
        },
        {
          id: "first",
          label: "Coefficient r of t in Q",
          answer: r,
          feedback: `Use Q(1) = ${mid}. Subtract ${start} and then subtract ${show(q)} to get r = ${show(r)}.`,
        },
        {
          id: "base",
          label: "Weekly factor b for E",
          answer: b,
          feedback: `The two-week ratio is ${end}/${start} = ${b * b}. Take the positive square root to obtain ${b}.`,
        },
        {
          id: "middle",
          label: "E(1) in square centimeters",
          answer: start * b,
          feedback: `The starting value is ${start}. Apply the factor once to get ${start * b}. Only Q must match the middle point.`,
        },
      ],
    };
  }
  return undefined;
}
