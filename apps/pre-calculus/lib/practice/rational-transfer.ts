import type { TransferQuestion } from "./transfer-question";

const show = (n: number) => String(n).replace("-", "−");
const term = (n: number) => (n < 0 ? "− " : "+ ") + Math.abs(n);
const factor = (n: number) => `(x ${term(-n)})`;
const end = (value: number) => (value < 0 ? "−∞" : "+∞");

export function rationalTransfer(row: number, seed: number): TransferQuestion | undefined {
  const n = 2 + Math.floor(seed / 2);
  const sign = seed % 2 ? -1 : 1;
  if (row === 878) {
    const k = n * sign;
    const power = seed % 4 < 2 ? "³" : "⁴";
    const growth = (seed % 3 === 1 ? -1 : 1) * (seed + 3);
    const label = show(k);
    const cases = [
      {
        expr: `(${seed + 2}x + 1)`,
        answer: "0, 0",
        feedback: "The denominator has higher degree. Both limits are zero.",
      },
      {
        expr: `(${show(2 * k)}x² + 1)`,
        answer: `${label}, ${label}`,
        feedback: `The degrees match. Divide the leading coefficients to get ${show(2 * k)}/2 = ${label}.`,
      },
      {
        expr: `(${show(growth)}x${power} + 1)`,
        answer: `${end(power === "³" ? -growth : growth)}, ${end(growth)}`,
        feedback: `The quotient of the leading terms is ${show(growth / 2)}x${power === "³" ? "" : "²"}. Check its sign at each end.`,
      },
    ];
    const order = cases.map((_, i) => cases[(i + seed) % 3]);
    return {
      prompt:
        order.map(({ expr }, i) => "ABC"[i] + "(x) = " + expr + "/(2x² + 3).").join(" ") +
        " Give both limits of each function as x → −∞ and x → +∞, in that order.",
      parts: order.map(({ answer, feedback }, i) => ({
        id: "abc"[i],
        label: `Limits of ${"ABC"[i]}(x)`,
        answer,
        choices: ["0, 0", `−${n}, −${n}`, `${n}, ${n}`, "−∞, +∞", "+∞, −∞", "+∞, +∞", "−∞, −∞"],
        feedback,
      })),
    };
  }
  if (row === 879) {
    const h = sign * n;
    const p = sign * (n + 3);
    const den = seed % 4 < 2 ? factor(h) + factor(p) : factor(p) + factor(h);
    const feedback = `The original denominator vanishes at ${show(h)} and ${show(p)}. Keep both exclusions after cancellation.`;
    return {
      prompt: `Find all real zeros and excluded inputs of f(x) = (x² − ${n * n})/[${den}].`,
      parts: [
        {
          id: "zero",
          label: "Real zero",
          answer: -h,
          feedback: `Factor the numerator as ${factor(-n)}${factor(n)}. The original denominator excludes ${show(h)}.`,
        },
        {
          id: "lower",
          label: "Smaller excluded input",
          answer: Math.min(h, p),
          feedback: feedback + " Take the lesser input.",
        },
        {
          id: "upper",
          label: "Larger excluded input",
          answer: Math.max(h, p),
          feedback: feedback + " Take the greater input.",
        },
      ],
    };
  }
  if (row === 880) {
    const bounds = [-n - 2, sign, n + 1];
    const index = seed % 3;
    const p = bounds[index];
    const z = bounds[(index + (seed % 6 < 3 ? 1 : 2)) % 3];
    const h = bounds[(index + (seed % 6 < 3 ? 2 : 1)) % 3];
    const direction = seed % 4 < 2 ? 1 : -1;
    const rotate = (options: string[], offset: number) =>
      options.map((_, j) => options[(j + offset) % options.length]);
    // Start with the positive side of the pole. Split it at excluded inputs.
    function region(side: number, pole = p, hole = h, omitZero = false) {
      const cuts = [hole, ...(omitZero ? [z] : [])]
        .filter((x) => side * (x - pole) > 0)
        .sort((a, b) => a - b)
        .map(show);
      const edges = side > 0 ? [show(pole), ...cuts, "∞"] : ["−∞", ...cuts, show(pole)];
      const pieces = edges.slice(1).map((end, i) => `(${edges[i]}, ${end})`);
      if (!omitZero && side * (z - pole) < 0) {
        if (side > 0) pieces.unshift(`{${show(z)}}`);
        else pieces.push(`{${show(z)}}`);
      }
      return pieces.join(" ∪ ");
    }
    const solution = region(direction);
    const choices = [
      "Exclude the hole",
      "Include the zero",
      "Exclude the vertical asymptote",
      "Exclude the zero",
    ];
    return {
      prompt: `Use a sign chart to solve ${direction < 0 ? "−" : ""}${factor(z)}²${factor(h)}/[${factor(h)}${factor(p)}] ≥ 0. Give a reason for each boundary decision.`,
      parts: [
        ...bounds.map((x, i) => ({
          id: ["first", "middle", "last"][i],
          label: `Decision at x = ${show(x)}`,
          choices: rotate(choices, seed + i),
          answer:
            x === z
              ? "Include the zero"
              : x === h
                ? "Exclude the hole"
                : "Exclude the vertical asymptote",
          feedback:
            x === z
              ? "The squared factor gives zero at this input. Equality is allowed."
              : x === h
                ? "The common factor cancels. Its zero stays outside the domain."
                : "A denominator factor remains. The function has no value at this input.",
        })),
        {
          id: "signs",
          label: "Signs on the four open intervals from left to right",
          answer: [0, 1, 2, 3]
            .map((j) => {
              const intervalSign = j > index ? direction : -direction;
              return intervalSign > 0 ? "+" : "−";
            })
            .join(", "),
          choices: [
            "+, −, −, −",
            "+, +, −, −",
            "+, +, +, −",
            "−, +, +, +",
            "−, −, +, +",
            "−, −, −, +",
          ],
          feedback: `Away from the boundaries, the square stays positive. Only the factor ${factor(p)} changes the sign of the quotient.`,
        },
        {
          id: "solution",
          label: "Solution set",
          answer: solution,
          choices: rotate(
            [solution, region(-direction), region(direction, h, p), region(direction, p, h, true)],
            seed + n,
          ),
          feedback: `Take the positive intervals and the zero at ${show(z)}. Omit the hole at ${show(h)} and the vertical asymptote at ${show(p)}.`,
        },
      ],
    };
  }
  if (row === 881) {
    // Each denominator supports two numerators that exchange the hole and the pole.
    const a = n % 2 ? n : -n;
    const b = n % 3 === 0 ? -a - 2 : a + 2 * Math.sign(a);
    const bothSquared = n % 3 === 1;
    const h = seed % 4 === 0 || seed % 4 === 3 ? a : b;
    const p = h === a ? b : a;
    const other = h === a || bothSquared ? h : n % 3 === 0 ? a : a + Math.sign(a);
    const copies = p === a || bothSquared ? 2 : 1;
    const canceled = other === p ? 1 : 0;
    const first = factor(a) + "²";
    const second = factor(b) + (bothSquared ? "²" : "");
    const den = n % 2 ? first + second : second + first;
    return {
      prompt: `Factor the numerator of f(x) = (x² ${term(-h - other)}x ${term(h * other)})/[${den}]. Classify the excluded inputs after cancellation.`,
      parts: [
        {
          id: "hole",
          label: "x-coordinate of the hole",
          answer: h,
          feedback: `The numerator factors as ${factor(h)}${factor(other)}. No copy of ${factor(h)} remains below the fraction bar.`,
        },
        {
          id: "pole",
          label: "Vertical asymptote x =",
          answer: p,
          feedback: `A factor ${factor(p)} remains in the denominator. Its zero gives the vertical asymptote.`,
        },
        {
          id: "count",
          label: "Exponent of the remaining denominator factor",
          answer: copies - canceled,
          feedback: `Count the copies of ${factor(p)} above and below the fraction bar. The remaining exponent is ${copies} − ${canceled} = ${copies - canceled}.`,
        },
      ],
    };
  }
  if (row === 882) {
    const functions = [seed % 4, (Math.floor(seed / 4) + (seed % 4)) % 4].map((code, i) => {
      const c = i ? -n : n;
      const k = (code % 2 ? -1 : 1) * (i ? n + 2 : n + 1);
      const square = code >= 2;
      const name = i ? "g" : "f";
      const expr = `${name}(x) = ${show(k)}/${factor(c)}${square ? "²" : ""}`;
      return {
        expr,
        pole: show(c),
        parts: ["left", "right"].map((side, j) => {
          const negative = !square && j === 0;
          return {
            id: (i ? "second-" : "") + side,
            label: `lim as x → ${show(c)}${j ? "⁺" : "⁻"} of ${name}(x)`,
            answer: end(negative ? -k : k),
            choices: ["+∞", "−∞", "0"],
            feedback: `From the ${side}, the denominator approaches zero through ${negative ? "negative" : "positive"} values. Divide ${show(k)} by those values to find the direction of growth.`,
          };
        }),
      };
    });
    return {
      prompt: `Let ${functions[0].expr} and ${functions[1].expr}. Their vertical asymptotes are x = ${functions[0].pole} and x = ${functions[1].pole}, respectively. Complete each one-sided limit.`,
      parts: functions.flatMap((f) => f.parts),
    };
  }
  return undefined;
}
