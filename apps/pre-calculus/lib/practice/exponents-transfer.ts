import type { TransferQuestion } from "./transfer-question";

const show = (n: number) => String(n).replace("-", "−");

export function exponentsTransfer(row: number, seed: number): TransferQuestion | undefined {
  if (row === 895) {
    const [a, b] = [
      [-3, 2],
      [4, 0.5],
      [-6, 0.25],
      [5, 1.5],
      [8, 0.75],
      [-7, 3],
      [10, 4],
      [-12, 0.8],
      [9, 2.5],
      [-4, 0.5],
      [-8, 1.25],
      [6, 0.2],
    ][seed];
    const grows = b > 1;
    const rising = a > 0 ? grows : !grows;
    const unbounded = a > 0 ? "+∞" : "−∞";
    const sign = a > 0 ? "positive" : "negative";
    const limits = ["−∞", "0", "+∞"];
    return {
      prompt: `Consider f(x) = ${show(a)}·${b}^x on all real inputs. Sketch the graph on paper. Label the horizontal asymptote. Compare the size |f(x)| with the signed output f(x). Explain both limits to your teacher.`,
      parts: [
        {
          id: "initial",
          label: "Value of f(0)",
          answer: a,
          feedback: `The base is positive, so ${b}^0 = 1. The output at zero is ${show(a)}.`,
        },
        {
          id: "magnitude",
          label: "Behavior of |f(x)| as x increases",
          choices: ["Growth", "Decay"],
          answer: grows ? "Growth" : "Decay",
          feedback: `Each unit step multiplies the magnitude by ${b}. This factor is ${grows ? "greater than 1, so the magnitude grows" : "between 0 and 1, so the magnitude decays"}.`,
        },
        {
          id: "direction",
          label: "Direction of f as x increases",
          choices: ["Increasing", "Decreasing"],
          answer: rising ? "Increasing" : "Decreasing",
          feedback: `The power ${b}^x ${grows ? "increases" : "decreases"}. The ${sign} coefficient ${a > 0 ? "keeps" : "reverses"} that direction. The function ${rising ? "increases" : "decreases"}.`,
        },
        {
          id: "curve",
          label: "Concavity of f",
          choices: ["Concave up", "Concave down"],
          answer: a > 0 ? "Concave up" : "Concave down",
          feedback: `The graph of ${b}^x is concave up. The ${sign} multiplier ${a > 0 ? "preserves this shape" : "reflects it across the horizontal axis, so f is concave down"}.`,
        },
        {
          id: "range",
          label: "Range of f",
          choices: ["(−∞, 0)", "[0, +∞)", "(−∞, 0]", "(0, +∞)"],
          answer: a > 0 ? "(0, +∞)" : "(−∞, 0)",
          feedback: `The power takes all strictly positive values. Multiplying by ${show(a)} gives every ${sign} value. There is no vertical shift, so zero is excluded.`,
        },
        {
          id: "left",
          label: "Limit of f(x) as x → −∞",
          choices: limits,
          answer: grows ? "0" : unbounded,
          feedback: `Moving one unit left divides the output by ${b}. The ${sign} output ${grows ? "approaches zero" : "moves away from zero toward " + unbounded}.`,
        },
        {
          id: "right",
          label: "Limit of f(x) as x → +∞",
          choices: limits,
          answer: grows ? unbounded : "0",
          feedback: `Moving one unit right multiplies the output by ${b}. The ${sign} output ${grows ? "moves away from zero toward " + unbounded : "approaches zero"}.`,
        },
      ],
    };
  }
  if (row === 896) {
    // Each transformed base has an exact, terminating square root.
    const [scale, base, k, d] = [
      [3, 2, 2, 3],
      [-4, 16, -0.5, 1],
      [6, 3, 2, -1],
      [7, 2, -2, -2],
      [-5, 16, 0.5, -1],
      [8, 4, -2, 2],
      [-3, 2, 4, -2],
      [6, 9, 2, 1],
      [5, 2, -4, 1],
      [4, 81, 0.5, 1],
      [-8, 4, -2, -1],
      [10, 5, 2, -1],
    ][seed];
    const a = scale * base ** d;
    const b = base ** k;
    return {
      prompt: `Rewrite g(x) = ${show(scale)}·${base}^(${show(k)}x ${d > 0 ? "+" : "−"} ${Math.abs(d)}) as a·b^x for all real x. Show the exponent laws on paper. For each input step, enter the factor that multiplies the output.`,
      parts: [
        {
          id: "coefficient",
          label: "Coefficient a",
          answer: a,
          feedback: `Split off the constant exponent. The coefficient is ${show(scale)}·${base}^(${show(d)}) = ${show(a)}. This equals g(0).`,
        },
        {
          id: "base",
          label: "Base b",
          answer: b,
          feedback: `Raise the original base to the coefficient of x. The unit factor is ${base}^(${show(k)}) = ${b}.`,
        },
        {
          id: "half",
          label: "Output factor for an increase of 0.5 in x",
          answer: Math.sqrt(b),
          feedback: `Two half steps make a unit step. Use the positive square root of ${b}, which is ${Math.sqrt(b)}.`,
        },
        {
          id: "double",
          label: "Output factor for an increase of 2 in x",
          answer: b * b,
          feedback: `Multiply by the unit factor twice. The ratio g(x + 2)/g(x) is ${b}² = ${b * b}.`,
        },
      ],
    };
  }
}
