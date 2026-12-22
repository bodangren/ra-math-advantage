import type { TransferQuestion } from "./transfer-question";

function term(n: number) {
  return (n < 0 ? " − " : " + ") + Math.abs(n);
}
function factor(root: number) {
  return "(x" + term(-root) + ")";
}

export function representationsTransfer(row: number, seed: number): TransferQuestion | undefined {
  if (row === 818) {
    const h = (seed % 2 ? 1 : -1) * (7 + Math.floor(seed / 2));
    const p = h + (seed % 3 ? 2 : -2);
    const z = h + (seed % 4 < 2 ? -3 : 5);
    const numerator = seed % 3 ? factor(h) + factor(z) : factor(z) + factor(h);
    const denominator = seed % 4 < 2 ? factor(p) + factor(h) : factor(h) + factor(p);
    return {
      prompt: `Classify the discontinuities of f(x) = ${numerator}/[${denominator}]. On paper, write the reduced rule. Sketch the graph and mark the discontinuities.`,
      parts: [
        {
          id: "hole",
          label: "Input at the hole",
          answer: h,
          feedback: "The common factor cancels completely. Its zero remains excluded.",
        },
        {
          id: "pole",
          label: "Input at the vertical asymptote",
          answer: p,
          feedback: "Find the zero of the denominator after all common factors cancel.",
        },
        {
          id: "height",
          label: "Missing output at the hole",
          answer: (h - z) / (h - p),
          feedback:
            "Substitute the excluded input into the reduced rule to find the height of the open point.",
        },
      ],
    };
  }
  if (row === 883) {
    const u = -3 - seed,
      v = 2 + (seed % 4);
    const z = seed % 2 ? -2 : v + 1,
      p = seed % 2 ? v + 2 : -1;
    return {
      prompt: `Construct a rational function with holes at x = ${u} and x = ${v}, a zero at x = ${z} and a vertical asymptote at x = ${p}. Use (x² + bx + c)(x + d) / [(x² + bx + c)(x + e)]. Show your factors on paper.`,
      parts: [
        {
          id: "linear",
          label: "Coefficient b",
          answer: -u - v,
          feedback:
            "Multiply the two factors for the missing inputs. Add the coefficients of their cross terms.",
        },
        {
          id: "constant",
          label: "Constant c",
          answer: u * v,
          feedback: "Multiply the constants of the two factors that cancel.",
        },
        {
          id: "numerator",
          label: "Constant d in the numerator",
          answer: -z,
          feedback: "The numerator factor that remains must vanish at the required zero.",
        },
        {
          id: "denominator",
          label: "Constant e in the denominator",
          answer: -p,
          feedback: "The remaining denominator factor must vanish at the vertical asymptote.",
        },
      ],
    };
  }
  if (row === 767) {
    const k = 2 + (seed % 3),
      d = (seed % 2 ? 1 : -1) * (1 + Math.floor(seed / 2)),
      b = seed + 2;
    const linear = k * d,
      constant = linear * d + b;
    return {
      prompt: `Use long division to divide ${k}x³ + ${b}x + 1 by ${factor(d)}. On paper, show each subtraction. Write the full quotient and remainder.`,
      parts: [
        {
          id: "first",
          label: "Coefficient of x² in the quotient",
          answer: k,
          feedback: "Divide the leading cubic term by the leading term of the divisor.",
        },
        {
          id: "subtraction",
          label: "Coefficient of x² after the first subtraction",
          answer: linear,
          feedback: "Write zero for the missing square term. Subtract the entire first product.",
        },
        {
          id: "constant",
          label: "Constant term in the quotient",
          answer: constant,
          feedback: "After the second subtraction, divide the remaining linear term by x.",
        },
        {
          id: "remainder",
          label: "Remainder",
          answer: 1 + d * constant,
          feedback:
            "Subtract the last product. Check by evaluating the original polynomial at the zero of the divisor.",
        },
      ],
    };
  }
  if (row === 884) {
    const n = 4 + (seed % 3),
      shift = (seed % 2 ? 1 : -1) * (1 + Math.floor(seed / 3));
    const j = seed % 2 ? 1 : 3,
      k = n - j;
    const count = j === 1 ? n : (n * (n - 1) * (n - 2)) / 6;
    const alternating = seed % 4 < 2;
    return {
      prompt: `On paper, expand (2x${term(shift)})^${n} with Pascal’s triangle. Focus on the term in ${k === 1 ? "x" : "x^" + k}. ${alternating ? "Add the signed coefficients of even powers and subtract those of odd powers." : "Add all coefficients."} Justify your substitution.`,
      parts: [
        {
          id: "pascal",
          label: "Pascal entry for the selected term",
          answer: count,
          feedback:
            "Count the ways to select the factors that supply x. Start at position zero in the correct row.",
        },
        {
          id: "coefficient",
          label: "Signed coefficient of the selected term",
          answer: count * 2 ** k * shift ** j,
          feedback:
            "Multiply the Pascal entry by the power of 2 and the signed power of the constant.",
        },
        {
          id: "identity",
          label: "Which substitution gives this sum for every polynomial?",
          choices: ["x = 1", "x = −1", "x = 0"],
          answer: alternating ? "x = −1" : "x = 1",
          feedback: alternating
            ? "At −1, even powers give 1 and odd powers give −1. The constant keeps its sign."
            : "At 1, each power equals 1. Each term contributes just its coefficient.",
        },
      ],
    };
  }
  if (row === 885) {
    const h = 7 + seed,
      z = -(2 + (seed % 3)),
      p = seed % 2 ? 1 : -1;
    const expanded = (root: number) => `(x²${term(-h - root)}x${term(h * root)})`;
    return {
      prompt: `Rewrite ${expanded(z)} / ${expanded(p)} in factored form and then as 1 + r/(x − p). Preserve all original exclusions. Sketch the graph on paper. Draw the vertical and horizontal asymptotes and label the hole.`,
      parts: [
        {
          id: "hole",
          label: "Excluded input from the canceled factor",
          answer: h,
          feedback:
            "Find the common factor of both quadratics. Its zero stays outside the original domain.",
        },
        {
          id: "pole",
          label: "Other excluded input p",
          answer: p,
          feedback: "After cancellation, solve the remaining denominator equation.",
        },
        {
          id: "zero",
          label: "Zero of the function",
          answer: z,
          feedback:
            "Use the zero of the reduced numerator. Verify that the original denominator is nonzero there.",
        },
        {
          id: "remainder",
          label: "Constant r in the rewritten form",
          answer: p - z,
          feedback:
            "Subtract the reduced denominator from the reduced numerator. The x terms cancel.",
        },
      ],
    };
  }
}
