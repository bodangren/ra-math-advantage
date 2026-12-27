import type { TransferQuestion } from "./transfer-question";
const show = (n: number) => String(n).replace("-", "−");

export function logsolveTransfer(row: number, seed: number): TransferQuestion | undefined {
  const options = (items: string[], offset = 0) => {
    const start = (seed + offset) % items.length;
    return [...items.slice(start), ...items.slice(0, start)];
  };
  if (row === 904) {
    const a = 2 + (seed % 3),
      h = 1 + (seed % 5),
      k = seed + 2,
      m = 2 + (seed % 4),
      c = 3 + (seed % 7),
      d = 2 + (seed % 5);
    const f = h + " + log₂((x − " + k + ")/" + a + ")";
    const g = c + " + 2^((x − " + d + ")/" + m + ")";
    return {
      prompt: `Let f(x) = ${a}·2^(x − ${h}) + ${k} and g(x) = ${m}·log₂(x − ${c}) + ${d}. Use their full real domains. Construct both inverses on paper. Show both compositions for each inverse. Your teacher checks this work.`,
      parts: [
        {
          id: "inverseF",
          label: "Rule for the inverse of f",
          choices: options([
            f,
            h + " + log₂((x + " + k + ")/" + a + ")",
            "log₂((x − " + k + ")/" + a + ") − " + h,
          ]),
          answer: f,
          feedback: `Subtract ${k} and divide by ${a} before taking the logarithm. Add ${h} to undo the shift. This gives ${f}.`,
        },
        {
          id: "domain",
          label: "Value of t for the inverse of f to have domain x > t",
          answer: k,
          feedback: `The power is positive. The range of f is (${k}, +∞). This is the domain of its inverse.`,
        },
        {
          id: "inverseG",
          label: "Rule for the inverse of g",
          choices: options(
            [g, c + " + 2^((" + d + " − x)/" + m + ")", "2^((x − " + d + ")/" + m + ") − " + c],
            1,
          ),
          answer: g,
          feedback: `Subtract ${d} and divide by ${m}. Use that result as the exponent of 2. Add ${c} to obtain ${g}.`,
        },
        {
          id: "range",
          label: "Value of u for the inverse of g to have range y > u",
          answer: c,
          feedback: `The logarithm requires x − ${c} > 0. The domain of g becomes the range of its inverse.`,
        },
      ],
    };
  }
  if (row === 905) {
    const a = 1 + (seed % 5),
      n = (seed % 4) + 1,
      base = seed % 2 ? 3 : 2,
      rhs = base ** n;
    const shift = (seed % 3) + 2,
      value = 5 + 2 * seed;
    const exact = shift + " + ln(" + value + ")/ln(2)";
    const p = seed + 1,
      q = p + 2 + (seed % 4),
      d = 1 + (seed % 3),
      product = (q + d - p) * d;
    const law = "(x − " + p + ")(x − " + q + ")";
    return {
      prompt: `Solve each equation separately. A is ${base}^(x − ${a}) = ${rhs}. B is 2^(x − ${shift}) = ${value}. C is ln(x − ${p}) + ln(x − ${q}) = ln(${product}). Show all candidates and check the original arguments on paper.`,
      parts: [
        {
          id: "power",
          label: "Solution of A",
          answer: a + n,
          feedback: `Write ${rhs} as ${base}^${n}. Then x − ${a} = ${n}, so x = ${a + n}.`,
        },
        {
          id: "exact",
          label: "Exact solution of B",
          choices: options([
            exact,
            shift + " + ln(2)/ln(" + value + ")",
            "ln(" + value + ")/ln(2) − " + shift,
          ]),
          answer: exact,
          feedback: `Taking natural logarithms gives (x − ${shift})ln(2) = ln(${value}). Divide by ln(2) and add ${shift}.`,
        },
        {
          id: "boundary",
          label: "Boundary t of the original domain x > t for C",
          answer: q,
          feedback: `Require both x > ${p} and x > ${q}. The larger boundary is ${q}.`,
        },
        {
          id: "product",
          label: "Argument of the single logarithm after combining the left side of C",
          choices: options(
            [law, "(x − " + p + ") + (x − " + q + ")", "(x − " + p + ")/(x − " + q + ")"],
            1,
          ),
          answer: law,
          feedback: `The sum of two logarithms of positive numbers is the logarithm of their product. Use ${law}.`,
        },
        {
          id: "solution",
          label: "Real solution of C",
          answer: q + d,
          feedback: `Solve ${law} = ${product}. Reject ${show(p - d)}. Its original arguments are ${show(-d)} and ${show(p - d - q)}. Each must be positive. For x = ${q + d}, both are positive. Check ${q + d - p} × ${d} = ${product}.`,
        },
      ],
    };
  }
  if (row === 906) {
    const b = seed % 2 ? 2 : 0.5,
      h = 1 + (seed % 4),
      n = (seed % 3) + 1,
      v = b ** n;
    const c = seed % 4 < 2 ? 0.5 : 2,
      p = seed + 1,
      d = c === 2 ? n : -n,
      y = p + c ** d;
    const expEqual = seed % 3 !== 0,
      logEqual = seed % 3 !== 1;
    const sign = b > 1 ? (expEqual ? "≥" : ">") : expEqual ? "≤" : "<";
    const bounded = "(t, u",
      upper = "u, +∞)";
    const interval = c < 1 ? (logEqual ? "[" : "(") + upper : bounded + (logEqual ? "]" : ")");
    return {
      prompt: `Solve both inequalities over the real numbers. A is ${b}^(x − ${h}) ${expEqual ? "≥" : ">"} ${v}. B is log base ${c} of (x − ${p}) ${logEqual ? "≤" : "<"} ${show(d)}. Test the boundaries and an interior point on paper.`,
      parts: [
        {
          id: "threshold",
          label: "Value of x at equality in A",
          answer: h + n,
          feedback: `The right side is ${b}^${n}. Equate exponents to get x − ${h} = ${n}. Thus x = ${h + n}.`,
        },
        {
          id: "exponential",
          label: "Comparison sign between x and the equality value in the solution of A",
          choices: ["<", "≤", ">", "≥"],
          answer: sign,
          feedback: `Base ${b} gives ${b > 1 ? "an increasing" : "a decreasing"} function. ${b > 1 ? "Keep" : "Reverse"} the sign. The answer is x ${sign} ${h + n}.`,
        },
        {
          id: "boundary",
          label: "Value of t for the domain x > t of B",
          answer: p,
          feedback: `The argument x − ${p} must be positive. The boundary ${p} is excluded.`,
        },
        {
          id: "endpoint",
          label: "Value of u where B has equality at x = u",
          answer: y,
          feedback: `At equality, x − ${p} = ${c}^(${show(d)}) = ${c ** d}. Add ${p} to get ${y}.`,
        },
        {
          id: "logarithmic",
          label: "Solution interval for B with domain x > t and equality at u",
          choices: [bounded + ")", bounded + "]", "(" + upper, "[" + upper],
          answer: interval,
          feedback: `The logarithm ${c < 1 ? "decreases, so reverse" : "increases, so keep"} the sign. ${logEqual ? "Include" : "Exclude"} the point of equality. Restrict to x > ${p}. The solution is ${interval.replace("t", String(p)).replace("u", String(y))}.`,
        },
      ],
    };
  }
  if (row === 907) {
    const a = 30 + seed,
      b = (seed % 2 ? 1 : -1) * ((seed % 4) + 2),
      index = 4 + (seed % 3);
    const intercept = 40 + (seed % 5),
      slope = (seed % 3 ? 1 : -1) * ((seed % 5) + 2),
      delta = 1 + (seed % 2);
    const obs = [delta, -delta, -delta, delta].map((e, i) => intercept + slope * i + e);
    const mean = intercept + slope * 1.5;
    return {
      prompt: `Two sensors assign scores to positive distances x in meters. For the first, fit F(x) = a + b·log₂(x) through (2, ${a + b}) and (8, ${a + 3 * b}). Predict the score at 4 meters and the distance for score ${a + b * index}. For the second, the distances are 1, 2, 4 and 8 meters. Its scores are ${obs.join(", ")} in order. Use least squares to fit G(x) = A + B·log₂(x) to all four measurements. Show the equations and calculator work on paper. Identify any extrapolation.`,
      parts: [
        {
          id: "rate",
          label: "Coefficient b for F",
          answer: b,
          feedback: `Subtract the scores and divide by log₂(8/2) = 2. Thus b = ${show(2 * b)}/2 = ${show(b)}.`,
        },
        {
          id: "initial",
          label: "Constant a for F",
          answer: a,
          feedback: `Since log₂(2) = 1, use a = ${a + b} − (${show(b)}) = ${a}.`,
        },
        {
          id: "output",
          label: "Predicted score from F",
          answer: a + 2 * b,
          feedback: `Use log₂(4) = 2. The score is ${a} + 2(${show(b)}) = ${a + 2 * b}.`,
        },
        {
          id: "input",
          label: "Predicted distance from F in meters",
          answer: 2 ** index,
          feedback: `Subtract ${a} from the target and divide by ${show(b)} to get log₂(x) = ${index}. Thus x = ${2 ** index} meters. This is beyond the observed distances.`,
        },
        {
          id: "fitA",
          label: "Least squares intercept A for G",
          answer: intercept,
          feedback: `Use the mean log input 1.5 and mean score ${mean}. Subtract 1.5 times the fitted slope ${show(slope)} from ${mean} to get ${intercept}.`,
        },
        {
          id: "fitB",
          label: "Least squares slope B for G",
          answer: slope,
          feedback: `Fit a line using log inputs 0, 1, 2 and 3. The sum of the products of deviations is ${show(5 * slope)}. Divide by the sum of squared input deviations, 5, to get ${show(slope)}.`,
        },
      ],
    };
  }
  return undefined;
}
