import type { TransferQuestion } from "./transfer-question";

const show = (n: number) => String(n).replace("-", "−");
const term = (n: number) => (n < 0 ? "− " : "+ ") + Math.abs(n);

export function unmatchedZero(seed: number): TransferQuestion {
  const a = (4 + seed) * ([0, 3].includes(seed % 4) ? -1 : 1);
  const b = (3 + (seed % 6)) * ([0, 2, 5].includes(seed % 6) ? -1 : 1);
  const c = seed % 2 === 0 ? a : -a;
  const d = seed % 2 === 0 ? Math.abs(b) + 2 : b;
  const zero = `${show(a)} ${term(b)}i`;
  const pair = [`${show(c)} ${term(d)}i`, `${show(c)} ${term(-d)}i`];
  const choices = [...pair];
  choices.splice(seed % 3, 0, zero);
  return {
    prompt: `A polynomial with real coefficients has zeros ${choices[0]}, ${choices[1]} and ${choices[2]}. Which zero has no conjugate in this list? Find its missing conjugate u + vi.`,
    parts: [
      {
        id: "unmatched",
        label: "Zero without a partner in the list",
        choices,
        answer: zero,
        feedback: `${pair[0]} and ${pair[1]} have equal real parts and opposite imaginary parts. Only ${zero} has no partner in the list.`,
      },
      {
        id: "partnerReal",
        label: "Real part u of the missing conjugate",
        answer: a,
        feedback: `The conjugate of ${zero} has the same real part, ${show(a)}.`,
      },
      {
        id: "partnerImaginary",
        label: "Coefficient v of i in the missing conjugate",
        answer: -b,
        feedback: `Reverse the sign of the coefficient of i in ${zero}. The missing zero is ${show(a)} ${term(-b)}i.`,
      },
    ],
  };
}

export function zerosTransfer(row: number, seed: number): TransferQuestion | undefined {
  if (row === 753) {
    const b = (2 * seed + 3) * (seed % 3 === 1 || seed % 4 === 0 ? 1 : -1);
    const d = (2 * ((seed * 5) % 9) + 1) * (seed % 4 < 2 ? -1 : 1);
    const k = 2 + (seed % 5);
    const e = [1, 2, 4, 7, 9, 10].includes(seed) ? -k * k : k * k;
    return {
      prompt: `Find the distinct real zeros of p(x) = (2x ${term(b)})²(4x ${term(d)})(x² ${term(e)}). On paper, list the zeros and check each by substitution.`,
      parts: [
        {
          id: "first",
          label: "Zero of the squared linear factor",
          answer: -b / 2,
          feedback: `Solve 2x ${term(b)} = 0. Divide ${show(-b)} by 2 to get ${show(-b / 2)}. The outer square repeats the zero.`,
        },
        {
          id: "second",
          label: "Zero of the other linear factor",
          answer: -d / 4,
          feedback: `Solve 4x ${term(d)} = 0. The solution is ${show(-d)}/4.`,
        },
        {
          id: "quadratic",
          label: "Number of distinct real zeros of the last factor",
          answer: e > 0 ? 0 : 2,
          feedback:
            e > 0
              ? `The equation x² = −${e} has no real solution. Every real square is nonnegative.`
              : `The equation x² = ${-e} has two real solutions, −${k} and ${k}.`,
        },
        {
          id: "total",
          label: "Number of distinct real zeros of p",
          answer: e > 0 ? 2 : 4,
          feedback: `Count each input once. The linear factors give two different fractions. The last factor adds ${e > 0 ? "no real zeros" : "two distinct integers"}.`,
        },
      ],
    };
  }
  if (row === 776) {
    const a = (seed + 2) * (seed % 4 < 2 ? -1 : 1);
    const b = (2 + (seed % 5)) * (seed % 3 === 0 || seed % 4 === 3 ? -1 : 1);
    const n = 1 + ((seed * 3 + Math.floor(seed / 3)) % 4);
    const real = [0, 2, 5, 7, 8, 11].includes(seed);
    const hypothesis = real
      ? "All coefficients of q are real."
      : "Only the leading coefficient of q is known to be real.";
    return {
      prompt: `A nonzero polynomial p with real coefficients has the zero z = ${show(a)} ${term(b)}i of multiplicity ${n}. Find its conjugate u + vi and the multiplicity of this conjugate in p. A second polynomial q also has zero z. ${hypothesis} Decide whether the conjugate must also be a zero of q. Give a reason or counterexample on paper.`,
      parts: [
        {
          id: "real",
          label: "Real part u",
          answer: a,
          feedback: `Conjugation preserves the real part ${show(a)}.`,
        },
        {
          id: "imaginary",
          label: "Coefficient v of i",
          answer: -b,
          feedback: `Reverse the sign of the imaginary part. The new coefficient is ${show(-b)}.`,
        },
        {
          id: "multiplicity",
          label: "Multiplicity of the conjugate in p",
          answer: n,
          feedback: `Real coefficients force the two nonreal zeros to have equal multiplicities. Each has multiplicity ${n}.`,
        },
        {
          id: "guaranteed",
          label: "Must q have the conjugate zero?",
          answer: real ? "Yes" : "No",
          choices: ["Yes", "No"],
          feedback: real
            ? "All coefficients of q are real. The conjugate zeros theorem applies."
            : "The leading coefficient alone is insufficient. For example, q(x) = x − z has leading coefficient 1 and only the zero z.",
        },
      ],
    };
  }
  if (row === 869) {
    const [n, m] = [
      [6, 2],
      [5, 2],
      [7, 3],
      [4, 3],
      [5, 1],
      [4, 2],
      [6, 3],
      [3, 1],
      [8, 4],
      [5, 3],
      [6, 4],
      [7, 2],
    ][seed];
    const a = (seed + 2) * (seed % 4 < 2 ? 1 : -1);
    const b = (3 + (seed % 5)) * (seed % 3 === 0 || seed % 4 === 3 ? -1 : 1);
    const leading = a * (-1) ** n,
      lower = b * (-1) ** m;
    const even = leading === a && lower === b,
      odd = leading === -a && lower === -b;
    return {
      prompt: `Let f(x) = ${show(a)}x^${n} ${term(b)}x^${m}. Expand f(−x) on paper. Compare all terms with those of f(x) and −f(x). Classify f and identify its symmetry with respect to the y-axis or the origin.`,
      parts: [
        {
          id: "leading",
          label: `Coefficient of x^${n} in f(−x)`,
          answer: leading,
          feedback: `Multiply ${show(a)} by (−1)^${n} to get ${show(leading)}.`,
        },
        {
          id: "lower",
          label: `Coefficient of x^${m} in f(−x)`,
          answer: lower,
          feedback: `Multiply ${show(b)} by (−1)^${m} to get ${show(lower)}.`,
        },
        {
          id: "parity",
          label: "Classification of f",
          answer: even ? "Even" : odd ? "Odd" : "Neither",
          choices: ["Even", "Odd", "Neither"],
          feedback: even
            ? "Both coefficients stay the same. Thus f(−x) = f(x) for all x."
            : odd
              ? "Both coefficients change sign. Thus f(−x) = −f(x) for all x."
              : "Exactly one coefficient changes sign. Neither identity holds for all x.",
        },
        {
          id: "symmetry",
          label: "Symmetry of the graph",
          answer: even ? "y-axis" : odd ? "Origin" : "Neither",
          choices: ["Origin", "Neither", "y-axis"],
          feedback: even
            ? "The points (x, y) and (−x, y) are reflections across the y-axis."
            : odd
              ? "The points (x, y) and (−x, −y) correspond under a half turn about the origin."
              : "Opposite inputs give neither equal nor opposite outputs in general. Both proposed symmetries fail.",
        },
      ],
    };
  }
  if (row !== 871) return;
  const a = (seed % 2 ? 1 : -1) * (2 + (seed % 4));
  const b = 2 + seed;
  const e = -(2 + ((seed * 5) % 7));
  const m = [2, 3, 4, 2, 3, 2, 3, 4, 4, 3, 2, 3][seed];
  const n = [3, 2, 2, 3, 2, 3, 3, 2, 2, 3, 3, 2][seed];
  const behavior = (id: string, label: string, count: number, rightSign: number) => {
    const crosses = count % 2 === 1;
    const answer = crosses
      ? rightSign > 0
        ? "Crosses upward"
        : "Crosses downward"
      : rightSign > 0
        ? "Touches from above"
        : "Touches from below";
    return {
      id,
      label,
      answer,
      choices: ["Touches from above", "Crosses upward", "Touches from below", "Crosses downward"],
      feedback: `Multiplicity ${count} gives ${crosses ? "a sign change" : "the same sign on both sides"}. Just to the right of this zero, the product is ${rightSign > 0 ? "positive" : "negative"}. Read the graph from left to right.`,
    };
  };
  return {
    prompt: `Sketch the graph near each real zero of p(x) = ${show(a)}(x + ${b})^${m}(2x + ${2 * b})(x − ${-e})^${n}. Mark each multiplicity. Use the signs on both sides to describe the motion as x increases.`,
    parts: [
      {
        id: "left",
        label: "Smaller zero",
        answer: -b,
        feedback: `Both x + ${b} and 2x + ${2 * b} vanish at −${b}.`,
      },
      {
        id: "right",
        label: "Larger zero",
        answer: -e,
        feedback: `The factor x − ${-e} vanishes at ${-e}.`,
      },
      {
        id: "leftCount",
        label: "Multiplicity of the smaller zero",
        answer: m + 1,
        feedback: `Write 2x + ${2 * b} as 2(x + ${b}). Add its copy to the other ${m} to get ${m + 1}.`,
      },
      {
        id: "rightCount",
        label: "Multiplicity of the larger zero",
        answer: n,
        feedback: `Only the last factor vanishes at ${-e}. Its exponent is ${n}.`,
      },
      behavior("leftBehavior", "Behavior at the smaller zero", m + 1, a * (-1) ** n),
      behavior("rightBehavior", "Behavior at the larger zero", n, a),
    ],
  };
}
