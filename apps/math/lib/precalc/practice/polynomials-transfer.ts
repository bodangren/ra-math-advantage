import type { TransferQuestion } from "./transfer-question";

function limits(degree: number, coefficient: number): TransferQuestion["parts"] {
  const choices = ["−∞", "0", "+∞"];
  return [
    {
      id: "left",
      label: "Limit as x approaches −∞",
      choices,
      answer: coefficient * (-1) ** degree > 0 ? "+∞" : "−∞",
      feedback:
        "At the left end, an odd power of x is negative. An even power is positive. Multiply by the leading coefficient.",
    },
    {
      id: "right",
      label: "Limit as x approaches +∞",
      choices,
      answer: coefficient > 0 ? "+∞" : "−∞",
      feedback:
        "At the right end, the sign of the leading coefficient determines the direction. The lower powers do not change the limit.",
    },
  ];
}

export function polynomialsTransfer(row: number, seed: number): TransferQuestion | undefined {
  if (row === 867) {
    const n = 3 + (seed % 6);
    const a = (2 + seed) * (Math.floor(seed / 2) % 2 ? 1 : -1);
    const coefficient = a * (-1) ** n;
    return {
      prompt: `A polynomial p has leading term ${a}x^${n}. Define q(x) = p(−x) + 87x. Analyze q.`,
      parts: [
        {
          id: "coefficient",
          label: "Leading coefficient of q",
          answer: coefficient,
          feedback:
            "Substitute −x into the leading term. An odd power reverses the sign. The term 87x has lower degree.",
        },
        ...limits(n, coefficient),
      ],
    };
  }
  if (row === 868) {
    const n = 2 + (seed % 4);
    const a = seed + 2,
      b = 3 + (seed % 5);
    const c = a + b + ((seed % 3) - 1) * b;
    const next = c - a - b;
    return {
      prompt: `Find the leading term of p(x) = x^${n}(x − ${a})(x − ${b}) − x^${n + 2} + ${c}x^${n + 1} + 6. Combine like terms first.`,
      parts: [
        {
          id: "degree",
          label: "Degree of p",
          answer: next === 0 ? n : n + 1,
          feedback:
            "Multiply the two binomials. Check the two highest powers for cancellation. Use the greatest exponent with a nonzero coefficient.",
        },
        {
          id: "coefficient",
          label: "Leading coefficient of p",
          answer: next || a * b,
          feedback:
            "Combine the two cross terms with the added power. If the sum is zero, use the product of the two constants in the binomials.",
        },
      ],
    };
  }
  if (row === 872) {
    const r = seed + 2,
      m = 2 + (seed % 2),
      n = 2 + (Math.floor(seed / 2) % 2);
    const smaller = seed % 3 === 0;
    const low = smaller ? m + n : m,
      high = smaller ? m : m + n;
    const choices = ["Neither zero", "Smaller zero only", "Larger zero only", "Both zeros"];
    return {
      prompt: `Find the real zeros of p(x) = (x² − ${r * r})^${m}(2x ${smaller ? "+" : "−"} ${2 * r})^${n}(x² + 5). Count each factor.`,
      parts: [
        {
          id: "lower",
          label: "Smaller real zero",
          answer: -r,
          feedback: "Factor the difference of squares. Include the negative square root.",
        },
        {
          id: "lowerCount",
          label: "Multiplicity of the smaller zero",
          answer: low,
          feedback:
            "Substitute the smaller zero into each factor. Add the exponents of all factors that vanish there.",
        },
        {
          id: "upper",
          label: "Larger real zero",
          answer: r,
          feedback:
            "Use the positive square root from the difference of squares. The factor x² + 5 has no real zeros.",
        },
        {
          id: "upperCount",
          label: "Multiplicity of the larger zero",
          answer: high,
          feedback:
            "Factor 2 out of the linear term. Check if it gives another copy of the factor for the larger zero.",
        },
        {
          id: "crossings",
          label: "Where does the graph cross the x-axis?",
          answer: choices[(low % 2) + 2 * (high % 2)],
          choices,
          feedback:
            "A graph crosses at a zero of odd multiplicity. At even multiplicity, it touches the axis without crossing.",
        },
      ],
    };
  }
  if (row === 870) {
    const a = seed - 6,
      b = ((seed % 4) + 2) * (seed % 2 === 0 ? 1 : -1);
    const m = 1 + (seed % 3),
      t = 1 + Math.floor(seed / 3);
    return {
      prompt: `A nonzero polynomial with real coefficients has a zero ${a} ${b > 0 ? "+" : "−"} ${Math.abs(b)}i with multiplicity ${m}. It has a real zero 7 with multiplicity ${t}. Find the missing conjugate and the quadratic x² + Bx + C with these two nonreal roots.`,
      parts: [
        {
          id: "imaginary",
          label: "Coefficient of i in the missing conjugate",
          answer: -b,
          feedback: "Keep the real part and reverse only the sign of the imaginary part.",
        },
        {
          id: "multiplicity",
          label: "Multiplicity of the conjugate",
          answer: m,
          feedback:
            "A real polynomial has the same multiplicity at each member of a nonreal conjugate pair.",
        },
        {
          id: "linear",
          label: "Coefficient B",
          answer: -2 * a,
          feedback: "Add the two conjugates. Their imaginary parts cancel. Negate the sum.",
        },
        {
          id: "constant",
          label: "Constant C",
          answer: a * a + b * b,
          feedback:
            "Multiply the conjugates. Use i² = −1 to get the sum of the squares of the real and imaginary parts.",
        },
        {
          id: "degree",
          label: "Least possible degree of the polynomial",
          answer: 2 * m + t,
          feedback:
            "Count the real zero with its multiplicity. For the pair, take one quadratic factor for each occurrence of the given nonreal zero.",
        },
      ],
    };
  }
  if (row === 760) {
    const k = seed + 2,
      u = 2 + (seed % 5);
    const rightDouble = (seed + Math.floor(seed / 4)) % 2 === 0;
    const negate = seed % 5 < 2;
    // Negating both sides reverses the inequality and preserves the solution set.
    const op = (negate ? ["<", "≥", ">", "≤"] : [">", "≤", "<", "≥"])[seed % 4];
    const signs = rightDouble ? (negate ? "+, −, −" : "−, +, +") : negate ? "−, −, +" : "+, +, −";
    const l = -u;
    const sets = rightDouble
      ? [`(${l}, ${k}) ∪ (${k}, +∞)`, `(−∞, ${l}] ∪ {${k}}`, `(−∞, ${l})`, `[${l}, +∞)`]
      : [`(−∞, ${l}) ∪ (${l}, ${k})`, `{${l}} ∪ [${k}, +∞)`, `(${k}, +∞)`, `(−∞, ${k}]`];
    const offset = (4 - Math.floor(seed / 4)) % 4;
    return {
      prompt: `Solve ${negate ? "−" : ""}(${k} − x)${rightDouble ? "²" : ""}(x + ${u})${rightDouble ? "" : "²"} ${op} 0. Make a sign chart.`,
      parts: [
        {
          id: "lower",
          label: "Smaller root",
          answer: l,
          feedback: "Set x plus the constant equal to zero. The root is negative.",
        },
        {
          id: "upper",
          label: "Larger root",
          answer: k,
          feedback: "The first factor is zero when x equals its constant.",
        },
        {
          id: "signs",
          label: "Signs on the three open intervals from left to right",
          answer: signs,
          choices: ["+, −, −", "−, +, +", "−, −, +", "+, +, −"],
          feedback:
            "Test a point in each interval. A squared factor is positive away from its zero. Check the order of subtraction and any minus sign before the product.",
        },
        {
          id: "solution",
          label: "Complete solution set",
          answer: sets[seed % 4],
          choices: [...sets.slice(offset), ...sets.slice(0, offset)],
          feedback:
            "Use the intervals with the required sign. Include both roots only if equality is allowed. Check for an isolated point at the double root.",
        },
      ],
    };
  }
  if (row === 874) {
    const n = 3 + (seed % 4);
    const a = (2 + Math.floor(seed / 2)) * (seed % 4 < 2 ? 1 : -1);
    const coefficient = n * a;
    return {
      prompt: `Analyze p(x) = (x ${a > 0 ? "+" : "−"} ${Math.abs(a)})^${n} − x^${n} + 1. Find the leading term and both end limits.`,
      parts: [
        {
          id: "degree",
          label: "Degree of p",
          answer: n - 1,
          feedback:
            "The highest powers cancel. Use the term with one constant and all remaining factors equal to x.",
        },
        {
          id: "coefficient",
          label: "Leading coefficient of p",
          answer: coefficient,
          feedback:
            "Each copy of the binomial can supply the constant once. Multiply its signed value by the number of copies.",
        },
        ...limits(n - 1, coefficient),
      ],
    };
  }
  return undefined;
}
