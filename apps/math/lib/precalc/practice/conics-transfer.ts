import type { TransferQuestion } from "./transfer-question";

function term(c: number, variable: string) {
  return (c < 0 ? " − " : " + ") + (Math.abs(c) === 1 && variable ? "" : Math.abs(c)) + variable;
}
export function conicsTransfer(row: number, seed: number): TransferQuestion | undefined {
  const h = seed - 6 || 7,
    k = 5 - seed || -7;
  const yes = ["Yes", "No"];
  if (row === 931) {
    const d = (seed % 2) + 1,
      m = 2 * seed + 2,
      r = 5 * m,
      side = seed % 4 < 2 ? 1 : -1;
    const a = side * 3 * m,
      b = side * 4 * m,
      high = (4 * m) / d,
      low = (3 * m) / d;
    const upper = seed % 3 === 0 || seed % 3 === 1,
      branch = upper ? "upper" : "lower";
    const member = seed % 5 < 3;
    const py = (upper ? 1 : -1) * (low + (member ? 0 : 1));
    const slope = (upper ? -side : side) / d;
    return {
      prompt: `Sketch both branches of x² + ${d * d === 1 ? "" : d * d}y² = ${r * r}. Give explicit rules, the domain and all intercepts. Test P = (${b}, ${py}). Use the points from x = ${a} to x = ${b} on the ${branch} branch for a secant. Mark the secant on your graph.`,
      parts: [
        {
          id: "point",
          label: "Is P on the curve?",
          choices: yes,
          answer: member ? "Yes" : "No",
          feedback: `Substitute both coordinates. Compare ${b * b} + ${d * d * py * py} with ${r * r}.`,
        },
        {
          id: "upper",
          label: `Upper output at x = ${a}`,
          answer: high,
          feedback: `Isolate y². Use the positive root of ${high * high}.`,
        },
        {
          id: "lower",
          label: `Lower output at x = ${a}`,
          answer: -high,
          feedback: `The negative root of ${high * high} also satisfies the equation.`,
        },
        {
          id: "function",
          label: "Does the entire graph give y as a function of x?",
          choices: yes,
          answer: "No",
          feedback: "At x = 0 a vertical line meets the graph twice.",
        },
        {
          id: "maximum",
          label: "Greatest x on the curve",
          answer: r,
          feedback: `The square of y cannot be negative. Set y = 0 to get x² = ${r * r}.`,
        },
        {
          id: "trend",
          label: `Change in y as x increases between the two secant inputs on the ${branch} branch`,
          choices: ["Increasing", "Decreasing"],
          answer: slope > 0 ? "Increasing" : "Decreasing",
          feedback: `Read the ${branch} arc from left to right. It stays on the ${side > 0 ? "right" : "left"} of the vertical axis between these points.`,
        },
        {
          id: "slope",
          label: "Secant slope",
          answer: slope,
          feedback: `Divide the change from ${upper ? high : -high} to ${upper ? low : -low} by ${b} − (${a}). Use the same branch twice.`,
        },
      ],
    };
  }
  if (row === 932) {
    const i = seed % 4,
      b = [1, 4, 0, -4][i];
    const families = ["Circle", "Ellipse", "Parabola", "Hyperbola"];
    const m = b ? 36 - h * h - b * k * k : -k - h * h;
    return {
      prompt: `Complete the square for x²${b ? term(b, "y²") : ""}${term(-2 * h, "x")}${term(b ? -2 * b * k : -1, "y")} = ${m}. Write the standard form. Sketch the curve. Label the center or vertex (h, k) and the axes of symmetry. For a second graph keep only the degree two terms of the original equation and set their sum equal to zero.`,
      parts: [
        {
          id: "family",
          label: "Family of the original curve",
          choices: families,
          answer: families[i],
          feedback: b
            ? `The coefficients of x² and y² are 1 and ${b}. The right side after completing both squares is 36.`
            : "Only x is squared. The coefficient of y is nonzero.",
        },
        {
          id: "h",
          label: "Horizontal coordinate h",
          answer: h,
          feedback: `Take half the coefficient of x. Change the sign of ${-h}.`,
        },
        {
          id: "k",
          label: "Vertical coordinate k",
          answer: k,
          feedback: b
            ? `Factor out ${b} from the y terms before completing the square. The new linear coefficient inside is ${-2 * k}.`
            : `Write y in vertex form. Subtract ${h * h} from ${-m}.`,
        },
        {
          id: "constant",
          label: "Constant to add to the x terms to make a perfect square",
          answer: h * h,
          feedback: `Square half the coefficient of x. The half is ${-h}.`,
        },
        {
          id: "zero",
          label: "Graph after keeping only degree two terms and setting their sum to zero",
          choices: ["One point", "One line", "Two lines", "No points"],
          answer: b < 0 ? "Two lines" : b ? "One point" : "One line",
          feedback:
            b < 0
              ? "Factor x² − 4y². Either linear factor can be zero."
              : b
                ? "Both squares must vanish at the same point."
                : "The equation x² = 0 allows every y when x = 0.",
        },
      ],
    };
  }
  if (row === 964) {
    const sideways = seed % 2 === 0,
      a = ((seed * 5 + 3) % 13) - 6 || 7,
      u = seed % 3 === 2 ? -3 : 2;
    const v = u > 0 ? -1 : 2,
      valid = seed % 4 < 2;
    const p = (s: number, t: number) =>
      sideways ? `(${h + t}, ${k + s})` : `(${h + s}, ${k + t})`;
    const s = sideways ? "y" : "x",
      l = sideways ? "x" : "y",
      base = sideways ? k : h;
    return {
      prompt: `A parabola with vertex V = (${h}, ${k}) has a ${sideways ? "horizontal" : "vertical"} axis. It passes through P = ${p(u, a * u * u)}. Write the equation with the linear displacement alone on the left and a times the squared displacement on the right. Sketch the curve. Test Q = ${p(v, a * v * v + (valid ? 0 : 1))}.`,
      parts: [
        {
          id: "square",
          label: "Coordinate whose displacement is squared",
          answer: s,
          choices: ["x", "y"],
          feedback: `Use the displacement along the axis, in ${l}, as the linear term.`,
        },
        {
          id: "offset",
          label: "Signed displacement of P from V along the coordinate to be squared",
          answer: u,
          feedback: `Subtract the vertex coordinate ${base} from ${base + u}.`,
        },
        {
          id: "distance",
          label: "Square of that displacement",
          answer: u * u,
          feedback: `Multiply ${u} by itself. Square the complete difference.`,
        },
        {
          id: "factor",
          label: "Coefficient a",
          answer: a,
          feedback: `The displacement along the axis is ${a * u * u}. Divide it by ${u * u}.`,
        },
        {
          id: "check",
          label: "Is Q on this parabola?",
          choices: yes,
          answer: valid ? "Yes" : "No",
          feedback: `Use Q in your equation. Compare the linear displacement with ${a} times (${v})².`,
        },
      ],
    };
  }
  if (row === 933) {
    const hyp = seed % 3 !== 0,
      left = seed % 3 === 2;
    const a = seed + 2,
      b = seed % 2 === 0 ? 3 : 4;
    const fx = hyp ? "sec" : "cos",
      fy = hyp ? "tan" : "sin";
    const interval = hyp ? "(−π/2, π/2)" : "[0, 2π)";
    const start = hyp
      ? left
        ? "left branch of the hyperbola"
        : "right branch of the hyperbola"
      : "ellipse";
    const t = (seed % 3) + 1;
    return {
      prompt: `Parametrize the ${start} (x${term(-h, "")})²/${a * a} ${hyp ? "−" : "+"} (y${term(-k, "")})²/${b * b} = 1.${hyp ? "" : " Move counterclockwise from the rightmost point."} Use x = ${h} + A ${fx}(t) and y = ${k} + B ${fy}(t) with B positive. Use an interval containing t = 0. Verify by substitution. Sketch the path and label its direction. Separately, parametrize y = x² + ${a} for x ≥ 0 and its inverse. Reflect the point of the original parabola at x = ${t}.`,
      parts: [
        {
          id: "horizontal",
          label: "Signed coefficient A",
          answer: left ? -a : a,
          feedback: `Require A² = ${a * a}. Use the position at t = 0 to select the sign.`,
        },
        {
          id: "vertical",
          label: "Coefficient B",
          answer: b,
          feedback: `Match the square of B to the denominator ${b * b}.`,
        },
        {
          id: "identity",
          label: "Identity after substitution",
          choices: ["cos² t + sin² t = 1", "sec² t − tan² t = 1", "tan² t − sec² t = 1"],
          answer: hyp ? "sec² t − tan² t = 1" : "cos² t + sin² t = 1",
          feedback: `Cancel the translations and scales. Combine the squares of ${fx}(t) and ${fy}(t) in that order.`,
        },
        {
          id: "interval",
          label: "Interval that traces the requested path exactly once",
          choices: ["[0, π]", "(−π/2, π/2)", "[0, 2π)", "[−π/2, π/2]"],
          answer: interval,
          feedback: hyp
            ? "Use the interval around zero where cosine is positive. Exclude both zeros of cosine."
            : "Use one full turn. Include the starting point only once.",
        },
        {
          id: "other",
          label: hyp
            ? "Which coefficient should change sign alone to trace the opposite branch?"
            : "Which coefficient should change sign alone to reverse direction with the same start at zero?",
          choices: ["A", "B"],
          answer: hyp ? "A" : "B",
          feedback: hyp
            ? "Reflect in the vertical line through the center. Keep the height."
            : "Reflect across the horizontal axis through the center to move downward first.",
        },
        {
          id: "inverse",
          label: "Horizontal coordinate of the reflected parabola point on the inverse",
          answer: t * t + a,
          feedback: `Exchange the two coordinates. The original height is ${t}² + ${a}.`,
        },
      ],
    };
  }
  return undefined;
}
