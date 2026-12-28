import { leadingTerm, type TransferQuestion } from "./transfer-question";

const minus = (n: number) => String(n).replace("-", "−");
const turn = (n: number) => (n === 0 ? "0" : leadingTerm(n, "π"));

export function identitiesTransfer(row: number, seed: number): TransferQuestion | undefined {
  // A saved attempt stores no seed. Keep this order until each attempt stores its seed and version.
  const k = 2 * (Math.floor(seed / 2) - 3);
  const sign = seed % 2 === 0 ? 1 : -1;
  if (row === 852) {
    const greater = seed % 4 < 2,
      closed = seed % 6 < 3;
    const comparison = greater ? (closed ? "≥" : ">") : closed ? "≤" : "<";
    const start = 6 * k + (sign > 0 ? 1 : 7);
    return {
      prompt: `On [${turn(k)}, ${turn(k + 2)}), solve 2 sin x = ${minus(sign)} and 2 sin x ${comparison} ${minus(sign)}. Write the full solution sets using interval notation for the inequality. Show the general equation solutions on paper. Compare the open intervals between and outside the equation roots.`,
      parts: [
        {
          id: "isolate",
          label: "Sine value in the equation",
          answer: sign / 2,
          feedback: "Divide both sides by the positive factor 2.",
        },
        {
          id: "principal",
          label: "Principal arcsine of that value, in units of π/6",
          answer: sign,
          feedback: "Choose the angle between −π/2 and π/2. The reference angle is π/6.",
        },
        {
          id: "first",
          label: "First equation root in the interval, in units of π/6",
          answer: start,
          feedback: `Start at ${turn(k)}. Use the first angle in the cycle with height ${minus(sign)}/2.`,
        },
        {
          id: "last",
          label: "Last equation root in the interval, in units of π/6",
          answer: start + 4,
          feedback:
            "Reflect across the vertical axis to find the second point at this height. Keep the angle in the specified turn.",
        },
        {
          id: "region",
          label: "Where does the inequality hold away from the two roots?",
          choices: ["Between", "Outside", "Everywhere", "Nowhere"],
          answer: greater === sign > 0 ? "Between" : "Outside",
          feedback: `At the midpoint between the two roots, the sine equals ${minus(sign)}. At the left endpoint it equals zero. Compare these values to ${minus(sign)}/2.`,
        },
        {
          id: "boundary",
          label: "Which equation roots belong to the inequality solution?",
          choices: ["Both", "First only", "Last only", "Neither"],
          answer: closed ? "Both" : "Neither",
          feedback: closed
            ? "Equality is allowed at both roots."
            : "A strict inequality excludes equality at either root.",
        },
      ],
    };
  }
  const [u, v, r] = [
    [3, 4, 5],
    [5, 12, 13],
    [8, 15, 17],
  ][seed % 3];
  const x = seed % 6 < 3 ? u : -u,
    y = seed < 6 ? v : -v;
  if (row === 922) {
    const fraction = (a: number, b: number) =>
      (a * b < 0 ? "−" : "") + Math.abs(a) + "/" + Math.abs(b);
    const ratios = (a: number, b: number) => {
      const pair = [fraction(a, b), fraction(b, a)];
      if (seed % 2 === 0) pair.reverse();
      return pair.flatMap((v) => ["−" + v, v]);
    };
    const d = seed + 3;
    return {
      prompt: `A terminal ray at angle θ passes through (${minus(x)}, ${minus(y)}). Compare sec θ, csc θ and cot θ. Starting strictly after ${turn(k)}, locate the next cosecant asymptote and the next cotangent zero. Sketch the three parent graphs and give their domains and ranges on paper. Then give the range of g(t) = ${d} + 2 sec t.`,
      parts: [
        {
          id: "sec",
          label: "sec θ",
          choices: ratios(r, u),
          answer: fraction(r, x),
          feedback: `Use the radius ${r} divided by the signed horizontal coordinate.`,
        },
        {
          id: "csc",
          label: "csc θ",
          choices: ratios(r, v),
          answer: fraction(r, y),
          feedback: `Use the radius ${r} divided by the signed vertical coordinate.`,
        },
        {
          id: "cot",
          label: "cot θ",
          choices: ratios(u, v),
          answer: fraction(x, y),
          feedback: "Divide the horizontal coordinate by the vertical coordinate.",
        },
        {
          id: "pole",
          label: "Next vertical asymptote of cosecant (coefficient of π)",
          answer: k + 1,
          feedback: "Sine vanishes at integer multiples of π. Exclude the starting point.",
        },
        {
          id: "zero",
          label: "Next zero of cotangent (coefficient of π)",
          answer: k + 0.5,
          feedback:
            "Use cosine over sine. Cosine first vanishes half a π unit after the specified starting point.",
        },
        {
          id: "range",
          label: "Largest output on the lower part of the range of g",
          answer: d - 2,
          feedback: `On the lower branch the largest secant is −1. Apply the vertical scale and add ${d}.`,
        },
      ],
    };
  }
  if (row === 923) {
    const b = sign * 5,
      c = 12;
    const tan = seed % 4 < 2;
    return {
      prompt: `Given cos α = ${minus(x)}/${r}, the terminal ray of α lies ${y > 0 ? "above" : "below"} the horizontal axis. The unit point for β is (${minus(b)}/13, 12/13). Use identities to derive the missing sine, double angle, sum and difference. Also simplify 1 + ${tan ? "tan" : "cot"}² α for a general angle. Give its original domain.`,
      parts: [
        {
          id: "missing",
          label: `${r} sin α`,
          answer: y,
          feedback:
            "Subtract the squared horizontal leg from the squared hypotenuse. Choose the sign of the height.",
        },
        {
          id: "square",
          label: "Single squared function equal to the given sum",
          choices: ["sec² α", "csc² α", "sin² α", "cos² α"],
          answer: tan ? "sec² α" : "csc² α",
          feedback: `Divide the unit circle identity throughout by ${tan ? "cos" : "sin"}² α.`,
        },
        {
          id: "double",
          label: `${r * r} sin(2α)`,
          answer: 2 * x * y,
          feedback:
            "Use twice the product of sine and cosine. The multiplier cancels the squared denominator.",
        },
        {
          id: "sum",
          label: `${13 * r} sin(α + β)`,
          answer: y * b + x * c,
          feedback:
            "Add the two cross products of the signed coordinates. The common denominator cancels.",
        },
        {
          id: "difference",
          label: `${13 * r} cos(α − β)`,
          answer: x * b + y * c,
          feedback: "Add the products of like coordinates. Cosine of a difference uses addition.",
        },
        {
          id: "domain",
          label: "Restriction on the original squared quotient",
          choices: ["sin α ≠ 0", "cos α ≠ 0", "Both must be nonzero", "No restriction"],
          answer: tan ? "cos α ≠ 0" : "sin α ≠ 0",
          feedback: "Retain the condition that the original denominator must be nonzero.",
        },
      ],
    };
  }
  if (row === 924) {
    const cosine = seed % 4 < 2;
    const negate = seed % 3 === 1;
    const leading = negate ? "−cos(2x)" : "cos(2x)";
    const linear = negate ? -sign : sign;
    return {
      prompt: `On [${turn(k)}, ${turn(k + 2)}), solve (${leading} ${linear > 0 ? "+" : "−"} sin x) / ${cosine ? "cos" : "sin"} x = 0. Use u = sin x. Factor the numerator. List all candidate angles on paper and check each in the original quotient.`,
      parts: [
        {
          id: "rewrite",
          label: `Rewrite ${leading} in terms of u`,
          choices: ["1 − 2u²", "2u² − 1", "1 − u²", "2u"],
          answer: negate ? "2u² − 1" : "1 − 2u²",
          feedback: negate
            ? "Subtract cosine squared from sine squared. Substitute 1 − u² for cosine squared."
            : "Subtract sine squared from cosine squared. Substitute 1 − u² for cosine squared.",
        },
        {
          id: "factor",
          label: "Root of the numerator strictly between −1 and 1 in u",
          answer: -sign / 2,
          feedback: `Factor the quadratic as ${negate ? "−" : ""}${sign > 0 ? "(1 − u)(2u + 1)" : "(−1 − u)(2u − 1)"}. Set the second factor equal to zero.`,
        },
        {
          id: "extreme",
          label: "Angle for the numerator root with |u| = 1, in units of π/2",
          answer: k * 2 + (sign > 0 ? 1 : 3),
          feedback: `Use the point with height ${minus(sign)} on the unit circle. Place the angle in the indicated turn.`,
        },
        {
          id: "allowed",
          label: "Does that extreme angle solve the original equation?",
          choices: ["Yes", "No"],
          answer: cosine ? "No" : "Yes",
          feedback: "At a sine extreme the cosine is zero. Inspect the original divisor.",
        },
        {
          id: "count",
          label: "Number of distinct valid angles in the interval",
          answer: cosine ? 2 : 3,
          feedback:
            "The interior sine level occurs twice. The extreme occurs once. Remove any angle where the denominator vanishes.",
        },
      ],
    };
  }
  return undefined;
}
