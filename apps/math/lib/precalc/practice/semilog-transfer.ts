import type { TransferQuestion } from "./transfer-question";
const show = (n: number) => String(n).replace("-", "−");

export function semilogTransfer(row: number, seed: number): TransferQuestion | undefined {
  if (row === 908) {
    const logBase = [2, 4, 10][Math.floor(seed / 4)];
    const pattern = seed % 4;
    const levels = [
      [0, 1, 2, 3, 4],
      [4, 3, 2, 1, 0],
      [0, 1, 2, 4, 5],
      [3, 3, 3, 3, 3],
    ][pattern];
    const gap = 1 + (seed % 3);
    const points = levels.map((v, i) => [i * gap, logBase ** v]);
    const shapes = ["Rises in a straight line", "Falls in a straight line", "Bends", "Horizontal"];
    const factors = points.slice(1).map(([, v], i) => v / points[i][1]);
    return {
      prompt: `Read the five points on the semi-log plot from x = 0 through x = ${4 * gap}. Use the original output values. Check whether one model y = a·b^x with a > 0, b > 0 and b ≠ 1 fits every point exactly. Justify your decision on paper.`,
      semiLog: { logBase, xLabel: "Input x", yLabel: "Output y", points },
      parts: [
        {
          id: "tick",
          label: "Factor between adjacent vertical labels from bottom to top",
          answer: logBase,
          feedback: `Divide consecutive labels. The first two are 1 and ${logBase}. Each upward step multiplies by ${logBase}.`,
        },
        {
          id: "middle",
          label: `Original output at x = ${2 * gap}`,
          answer: points[2][1],
          feedback: `Read the label at the same height as the middle point. It gives ${points[2][1]}. The label already shows the original value.`,
        },
        {
          id: "shape",
          label: "Pattern of the plotted points from left to right",
          choices: shapes,
          answer: shapes[pattern],
          feedback: [
            "Equal steps move up one grid interval each time.",
            "Equal steps move down one grid interval each time.",
            "The third step rises two grid intervals. The others rise one each.",
            "The points all have the same height.",
          ][pattern],
        },
        {
          id: "fit",
          label: "Does the specified model fit exactly?",
          choices: ["Yes", "No"],
          answer: pattern < 2 ? "Yes" : "No",
          feedback: `For equal input steps the successive factors are ${factors.join(", ")}. ${pattern === 3 ? "A factor of 1 gives constant outputs. The question excludes that base." : pattern === 2 ? "They differ, so one exponential rule cannot fit all five points." : "One fixed factor other than 1 fits every step."}`,
        },
      ],
    };
  }
  if (row === 909) {
    const base = seed < 6 ? 4 : 16;
    const m = seed % 2 === 0 ? 0.5 : -0.5;
    const c = Math.floor((seed % 6) / 2) + (m > 0 ? -1 : 3);
    const a = base ** c,
      b = base ** m;
    const values = [2, 4, 6].map((x) => a * b ** x);
    return {
      prompt: `Use logarithms with base ${base} for the data (2, ${values[0]}), (4, ${values[1]}) and (6, ${values[2]}). Let z be the logarithm of the output. Plot (x, z) on paper. Write z = mx + c and y = a·b^x. Verify the last point in both forms.`,
      parts: [
        {
          id: "first",
          label: "Value of z at x = 2",
          answer: c + 2 * m,
          feedback: `Find the exponent that gives ${values[0]}. Use ${base}^(${show(c + 2 * m)}) = ${values[0]}.`,
        },
        {
          id: "slope",
          label: "Slope m of the line in transformed coordinates",
          answer: m,
          feedback: `The first two transformed heights are ${c + 2 * m} and ${c + 4 * m}. Divide the change of ${show(2 * m)} by the input step of 2.`,
        },
        {
          id: "intercept",
          label: "Intercept c on the z axis",
          answer: c,
          feedback: `Subtract twice the slope from the first transformed height. Use ${c + 2 * m} − 2 × (${show(m)}) = ${show(c)}.`,
        },
        {
          id: "initial",
          label: "Starting value a on the original scale",
          answer: a,
          feedback: `At input zero the logarithm is ${show(c)}. Undo it with ${base}^(${show(c)}) = ${a}.`,
        },
        {
          id: "base",
          label: "Factor b for one input unit",
          answer: b,
          feedback: `Raise the logarithm base to the slope. This gives ${base}^(${show(m)}) = ${b}. Check that its square gives the two-unit factor.`,
        },
      ],
    };
  }
  return undefined;
}
