import type { TransferQuestion } from "./transfer-question";
const show = (value: number) => String(value).replace("-", "−");
const infinity = (sign: number) => (sign > 0 ? "+∞" : "−∞");
const direction = (sign: number) => (sign > 0 ? "up" : "down");
function ends(left: number, right: number) {
  return [left, right].map((v, i) => {
    const side = i === 0 ? "left" : "right";
    return {
      id: side,
      label: "Output as x → " + (i === 0 ? "−∞" : "+∞"),
      choices: ["+∞", "0", "−∞"],
      answer: infinity(v),
      feedback: `Follow the ${side} arrow away from the center. It points ${direction(v)}, so the output approaches ${infinity(v)}.`,
    };
  });
}
export function tailsTransfer(row: number, seed: number): TransferQuestion | undefined {
  if (row === 873) {
    // Each vertical intercept appears with all four pairs of tail directions.
    const [a, d, b] = [
      [1, 3, -3],
      [-1, 3, 0],
      [1, 4, 3],
      [-1, 4, -3],
      [-1, 4, 3],
      [1, 3, 0],
      [1, 4, -3],
      [-1, 3, 3],
      [1, 4, 0],
      [1, 3, 3],
      [-1, 3, -3],
      [-1, 4, 0],
    ][seed];
    const n = seed + 2;
    // u = x/n. Outside |u| = 1 the derivative of 16u^d − 8u^(d−2) never changes sign on either end.
    const coefficients =
      d === 3
        ? [b, (-8 * a) / n, 0, (16 * a) / n ** 3]
        : [b, 0, (-8 * a) / n ** 2, 0, (16 * a) / n ** 4];
    return {
      prompt: `The graph shows a polynomial from x = −${n} to x = ${n}. The arrows show how the ends continue. Read each end from the graph. Check the sign of the output where the curve meets the vertical axis.`,
      curve: { coefficients, min: -n, max: n, tails: true },
      parts: [
        ...ends(d === 3 ? -a : a, a),
        {
          id: "intercept",
          label: "Sign of the output at x = 0",
          choices: ["Positive", "Zero", "Negative"],
          answer: b > 0 ? "Positive" : b < 0 ? "Negative" : "Zero",
          feedback: `The point on the vertical axis is (0, ${show(b)}). Use its height, which is separate from the behavior at either end.`,
        },
      ],
    };
  }
  if (row === 875) {
    const [a, d, k] = [
      [-1, 4, 4],
      [1, 3, 3],
      [-1, 3, 5],
      [1, 4, 3],
      [1, 4, 5],
      [-1, 4, 3],
      [1, 3, 4],
      [-1, 3, 4],
      [1, 4, 4],
      [-1, 3, 3],
      [-1, 4, 5],
      [1, 3, 5],
    ][seed];
    const n = 2 * k;
    const near = a * (1 - k * k);
    const far = a * n ** (d - 2) * (n * n - k * k);
    return {
      prompt: `Graph p(x) = ${a < 0 ? "−" : ""}x${d === 4 ? "²" : ""}(x² − ${k * k}) on a calculator. Start with inputs in [−1, 1]. Then widen the input window to [−${n}, ${n}]. Adjust the vertical scale to show both ends. Record the two windows and sketches on paper. Check the outputs and use the leading term to justify the end behavior.`,
      parts: [
        {
          id: "near",
          label: "Output at x = 1",
          answer: near,
          feedback: `At 1 the second factor is 1 − ${k * k}. The first factor is ${show(a)}. Their product is ${show(near)}.`,
        },
        {
          id: "far",
          label: "Output at x = " + n,
          answer: far,
          feedback: `At ${n} the second factor is ${n * n} − ${k * k} = ${n * n - k * k}. Multiply by ${show(a * n ** (d - 2))} to obtain ${show(far)}.`,
        },
        ...ends(d === 3 ? -a : a, a).map((part, i) => ({
          ...part,
          feedback: `The wider view suggests the ${part.id} end goes ${direction(i === 0 && d === 3 ? -a : a)}. The leading term ${a < 0 ? "−" : ""}x${d === 3 ? "³" : "⁴"} confirms this for inputs with large magnitude.`,
        })),
      ],
    };
  }
  if (row === 876) {
    const [a, d, r] = [
      [1, 2, 3],
      [-1, 3, 4],
      [-1, 2, 2],
      [1, 3, 4],
      [1, 3, 2],
      [-1, 2, 3],
      [1, 2, 4],
      [-1, 3, 2],
      [-1, 3, 3],
      [1, 2, 2],
      [1, 3, 3],
      [-1, 2, 4],
    ][seed];
    const intercept = a * r * (-2) ** (d - 1);
    return {
      prompt: `Sketch a polynomial of least possible degree on paper. Its left end goes ${direction(d === 3 ? -a : a)} and its right end goes ${direction(a)}. It crosses at x = −${r}. Its only other zero is 2. The leading coefficient has magnitude 1. Mark both ends, the behavior at each zero and the vertical intercept.`,
      parts: [
        {
          id: "degree",
          label: "Least degree",
          answer: d,
          feedback: `Two distinct zeros require degree at least 2. The ends go in ${d === 2 ? "the same direction" : "opposite directions"}, so the least possible degree is ${d}.`,
        },
        {
          id: "sign",
          label: "Leading coefficient",
          answer: a,
          feedback: `The right end goes ${direction(a)}. The leading coefficient has magnitude 1, so it equals ${show(a)}.`,
        },
        {
          id: "contact",
          label: "Behavior at x = 2",
          answer: d === 2 ? "Crosses" : "Touches and turns",
          choices: ["Touches and turns", "Crosses"],
          feedback: `The first crossing changes the sign. The second zero must ${d === 2 ? "change it again" : "preserve it"} to match the right end. Use multiplicity ${d - 1} at 2.`,
        },
        {
          id: "intercept",
          label: "Output at x = 0",
          answer: intercept,
          feedback: `Use ${a < 0 ? "−" : ""}(x + ${r})(x − 2)${d === 3 ? "²" : ""}. Substitution gives ${show(a)} × ${r} × (−2)${d === 3 ? "²" : ""} = ${show(intercept)}.`,
        },
      ],
    };
  }
  if (row !== 877) return;
  const [c, d, side, height] = [
    [2, 4, -1, 1],
    [-5, 5, -1, -1],
    [-2, 4, 1, 1],
    [4, 5, 1, -1],
    [-3, 6, 1, -1],
    [3, 7, -1, -1],
    [5, 6, 1, 1],
    [-2, 7, -1, 1],
    [3, 5, 1, 1],
    [-4, 4, -1, -1],
    [-5, 7, 1, -1],
    [4, 6, -1, 1],
  ][seed];
  const limits = [-1, 1].map((s) => ({
    id: s === -1 ? "left" : "right",
    label: `lim(x→${infinity(s)}) p(x)`,
    answer: infinity(c * s ** d),
    choices: ["0", "−∞", "+∞"],
    feedback: `As x → ${infinity(s)}, x^${d} approaches ${infinity(s ** d)}. Multiplying by ${show(c)} gives a limit of ${infinity(c * s ** d)}.`,
  }));
  const notation = (x: number, y: number) => `lim(x→${infinity(x)}) q(x) = ${infinity(y)}`;
  return {
    prompt: `For p(x) = ${seed + 6}x² ${c < 0 ? "−" : "+"} ${Math.abs(c)}x^${d} − 8, complete both limits. The arrow on a different polynomial q goes ${side < 0 ? "left" : "right"} and ${direction(height)}. Select the limit statement that describes that arrow.`,
    parts: [
      {
        id: "degree",
        label: "Degree of p",
        answer: d,
        feedback: `The highest power of x is ${d}. Check all terms before choosing the degree.`,
      },
      {
        id: "coefficient",
        label: "Leading coefficient of p",
        answer: c,
        feedback: `Read the signed multiplier of x^${d}. It is ${show(c)}.`,
      },
      ...limits,
      {
        id: "notation",
        label: "Limit statement for q",
        choices: [notation(1, -1), notation(-1, -1), notation(-1, 1), notation(1, 1)],
        answer: notation(side, height),
        feedback: `The horizontal direction gives x → ${infinity(side)}. The vertical direction gives the output limit ${infinity(height)}.`,
      },
    ],
  };
}
