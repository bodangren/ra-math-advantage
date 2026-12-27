import type { TransferQuestion } from "./transfer-question";

const show = (n: number) => String(n).replace("-", "−");

export function logarithmsTransfer(row: number, seed: number): TransferQuestion | undefined {
  const rotate = (options: string[]) => {
    const offset = seed % options.length;
    return options.slice(offset).concat(options.slice(0, offset));
  };
  if (row === 805) {
    const b = seed + 2,
      p = (seed % 3) + 2,
      r = seed % 2 ? 2 : 4;
    const t = b ** p,
      z = b ** r;
    return {
      prompt: `Use base ${b} for both conversions. For each real logarithm, the argument must be positive. Show your work on paper. Use a calculator only to check the final expression.`,
      parts: [
        {
          id: "power",
          label: `Exponential form of log_${b}(q) = p`,
          choices: rotate([`${b}^q = p`, `${b}^p = q`, `q^p = ${b}`]),
          answer: `${b}^p = q`,
          feedback: `The value p is the exponent on base ${b}. The power gives q.`,
        },
        {
          id: "log",
          label: `Logarithmic form of ${b}^u = v`,
          choices: rotate([`log_${b}(v) = u`, `log_${b}(u) = v`, `log_v(${b}) = u`]),
          answer: `log_${b}(v) = u`,
          feedback: `Use ${b} as the base, v as the argument and u as the value.`,
        },
        {
          id: "reciprocal",
          label: `Value of log_(1/${b})(${t})`,
          answer: -p,
          feedback: `The power ${b}^${p} equals ${t}. Use the reciprocal base with exponent −${p} to get the same result.`,
        },
        {
          id: "root",
          label: `Value of log_${z}(${b})`,
          answer: 1 / r,
          feedback: `The base equals ${b}^${r}. Raise it to 1/${r} to get ${b}.`,
        },
        {
          id: "calculator",
          label: `Calculator expression for log_${b}(${b + 1})`,
          choices: rotate([
            `ln(${b}) / ln(${b + 1})`,
            `ln(${b + 1}) − ln(${b})`,
            `ln(${b + 1}) / ln(${b})`,
          ]),
          answer: `ln(${b + 1}) / ln(${b})`,
          feedback: `Take natural logarithms of ${b}^x = ${b + 1}. Divide ln(${b + 1}) by ln(${b}).`,
        },
      ],
    };
  }
  if (row === 902) {
    const b = 2 + (seed % 6),
      reciprocal = seed >= 6;
    const base = reciprocal ? "(1/" + b + ")" : String(b);
    const n = reciprocal ? -3 : 2;
    const reflected = b ** Math.abs(n);
    return {
      prompt: `Draw f(x) = ${base}^x and its inverse g on paper. Reflect the curve. Mark the intercepts and at least two other matching pairs of points. Show both asymptotes. Your teacher checks the graphs.`,
      parts: [
        {
          id: "reflection",
          label: "Line of reflection",
          choices: rotate(["y = −x", "y = x", "x = 0"]),
          answer: "y = x",
          feedback: "Exchanging the coordinates of each point reflects the graph across y = x.",
        },
        {
          id: "point",
          label: `Input x where g(x) = ${show(n)}`,
          answer: reflected,
          feedback: `Evaluate f(${show(n)}) = ${reflected}. Exchange the coordinates to get (${reflected}, ${show(n)}) on g.`,
        },
        {
          id: "anchor",
          label: "Input at the horizontal intercept of g",
          answer: 1,
          feedback: "The point (0, 1) on f gives (1, 0) on g. The input is 1.",
        },
        {
          id: "asymptote",
          label: "Asymptote of g",
          choices: rotate(["y = 0", "x = 1", "x = 0"]),
          answer: "x = 0",
          feedback: "The horizontal line y = 0 for f reflects to the vertical line x = 0 for g.",
        },
        {
          id: "domain",
          label: "Domain of g",
          choices: rotate(["x > 0", "x ≥ 0", "All real numbers"]),
          answer: "x > 0",
          feedback:
            "The exponential takes every positive value and never reaches zero. Those outputs become inputs of g.",
        },
      ],
    };
  }
  if (row === 903) {
    const b = 2 + (seed % 3);
    const j = (2 + (Math.floor(seed / 3) % 2)) * (seed >= 6 ? -1 : 1);
    const p = b ** Math.abs(j);
    const base = j > 0 ? String(b) : "1/" + b;
    return {
      prompt: `An exponential function f has initial value one. Its table gives (input, output) pairs (${show(-j)}, 1/${p}), (0, 1) and (${show(j)}, ${p}). Let g be its inverse. Sketch both graphs on paper and label the reflected points.`,
      parts: [
        {
          id: "output",
          label: `Value of g(${p})`,
          answer: j,
          feedback: `Read f(${show(j)}) = ${p} from the table. This gives g(${p}) = ${show(j)}.`,
        },
        {
          id: "input",
          label: `Input where g has output ${show(-j)}`,
          answer: "1/" + p,
          choices: rotate([String(p), "1/" + p, show(-j)]),
          feedback: `The pair (${show(-j)}, 1/${p}) on f gives (1/${p}, ${show(-j)}) on g.`,
        },
        {
          id: "rule",
          label: "Base of the logarithm that gives g",
          choices: rotate([String(b), "1/" + b, String(p), "1/" + p]),
          answer: base,
          feedback: `Solve for the positive base whose power ${show(j)} is ${p}. The base is ${base}. The inverse keeps that base.`,
        },
        {
          id: "check",
          label: `Use the same model to find g(${b ** 4})`,
          answer: Math.sign(j) * 4,
          feedback: `Raise ${base} to ${show(Math.sign(j) * 4)} to obtain ${b ** 4}. This exponent gives the value of g.`,
        },
      ],
    };
  }
  if (row === 801) {
    const d = seed + 1,
      a = seed % 2 ? -3 : 2,
      b = seed % 4 < 2 ? 2 : 0.5;
    const grows = a > 0 === b > 1;
    const direction = grows ? "Increasing" : "Decreasing";
    const left = grows ? "−∞" : "+∞",
      right = grows ? "+∞" : "−∞";
    return {
      prompt: `Analyze f(x) = ${show(a)}·log_${b}(x − ${d}). Sketch the graph on paper. Give the domain and label the asymptote. Write both limits. Your teacher checks the sketch and notation.`,
      parts: [
        {
          id: "boundary",
          label: "Left boundary of the domain",
          answer: d,
          feedback: `The argument x − ${d} must be positive. The domain starts to the right of ${d}. The boundary is excluded.`,
        },
        {
          id: "range",
          label: "Range of f",
          answer: "All real numbers",
          choices: rotate(["Positive numbers", "Nonnegative numbers", "All real numbers"]),
          feedback:
            "The logarithm takes all real values. A nonzero multiplier preserves that range.",
        },
        {
          id: "direction",
          label: "Direction throughout the domain",
          choices: rotate(["Increasing", "Decreasing"]),
          answer: direction,
          feedback: `The logarithm with base ${b} ${b > 1 ? "increases" : "decreases"}. The multiplier ${show(a)} ${a > 0 ? "preserves" : "reverses"} this direction. The function is ${direction.toLowerCase()}.`,
        },
        {
          id: "curve",
          label: "Concavity throughout the domain",
          choices: rotate(["Concave up", "Concave down"]),
          answer: grows ? "Concave down" : "Concave up",
          feedback: `The graph flattens as x increases. Its slopes ${grows ? "decrease toward zero, giving downward" : "increase toward zero, giving upward"} concavity.`,
        },
        {
          id: "near",
          label: "Limit at the domain boundary from the right",
          choices: rotate(["−∞", "0", "+∞"]),
          answer: left,
          feedback: `The positive argument approaches zero. The logarithm tends to ${b > 1 ? "−∞" : "+∞"}. With the multiplier ${show(a)}, the limit is ${left}.`,
        },
        {
          id: "far",
          label: "Limit as x → +∞",
          choices: rotate(["−∞", "0", "+∞"]),
          answer: right,
          feedback: `The logarithm tends to ${b > 1 ? "+∞" : "−∞"} as its argument grows without bound. With the multiplier ${show(a)}, the limit is ${right}.`,
        },
      ],
    };
  }
  if (row === 803) {
    const m = seed + 2,
      n = (seed % 4) + 2,
      r = 2 * ((seed % 3) + 1),
      b = (seed % 5) + 2;
    return {
      prompt: `For x and y positive, expand ln(x^${m}/y^${n}). Next, condense ${r} ln(u) + ln(v) − ln(w) for real variables on its original domain. Finally, change log_${b}(x) to natural logarithms. Show all steps on paper.`,
      parts: [
        {
          id: "power",
          label: "Coefficient of ln(x) in the expansion",
          answer: m,
          feedback: `The power rule gives ln(x^${m}) = ${m} ln(x).`,
        },
        {
          id: "denominator",
          label: "Signed coefficient of ln(y) in the expansion",
          answer: -n,
          feedback: `Subtract the logarithm of the denominator. The term is −${n} ln(y).`,
        },
        {
          id: "product",
          label: "Argument of the single natural logarithm after combining terms",
          choices: rotate([`(${r}u + v)/w`, `u^${r}·v/w`, `u^${r}/(v·w)`]),
          answer: `u^${r}·v/w`,
          feedback: `Use ${r} as the exponent of u. Multiply by v and divide by w.`,
        },
        {
          id: "domain",
          label: "Full domain of the original expression in u, v and w",
          choices: rotate(["u ≠ 0, v > 0, w > 0", "u > 0, v/w > 0", "u > 0, v > 0, w > 0"]),
          answer: "u > 0, v > 0, w > 0",
          feedback:
            "Each original logarithm needs its own positive argument. An even power can hide an invalid negative input.",
        },
        {
          id: "base",
          label: "Equivalent expression for the last logarithm",
          choices: rotate([`ln(x) / ln(${b})`, `ln(${b}) / ln(x)`, `ln(x/${b})`]),
          answer: `ln(x) / ln(${b})`,
          feedback: `Divide the natural logarithm of x by the natural logarithm of the base ${b}.`,
        },
      ],
    };
  }
}
