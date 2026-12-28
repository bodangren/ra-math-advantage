import { addedTerm, leadingTerm, type TransferQuestion } from "./transfer-question";
const minus = (n: number) => String(n).replace("-", "−");
const names = ["sin", "cos", "tan"];
const branches = ["[−π/2, π/2]", "[0, π]", "(−π/2, π/2)"];
export function inverseTransfer(row: number, seed: number): TransferQuestion | undefined {
  const i = seed % 3;
  const j = Math.floor(seed / 3);
  const kind = names[i];
  const sign = seed % 2 === 0 ? 1 : -1;
  if (row === 918) {
    const a = sign * (seed + 2),
      b = (j < 2 ? 1 : -1) * 2 ** i,
      c = j - 2 || 3,
      d = seed - 6;
    const h = -c / b,
      period = 1 / Math.abs(b);
    const rising = a * b > 0;
    return {
      prompt: `Sketch y = ${leadingTerm(a, " tan")}(${leadingTerm(b, "θ")}${addedTerm(c, "π")})${addedTerm(d)}. Use the branch where the argument passes through zero. Label the center, the two asymptotes and the point halfway from the center to the right asymptote in the horizontal direction. Describe the range. For angles enter only the coefficient of π.`,
      parts: [
        {
          id: "shift",
          label: "Center angle",
          answer: h,
          feedback: `Set the argument equal to zero. Divide ${leadingTerm(-c, "π")} by ${b}.`,
        },
        {
          id: "period",
          label: "Least positive period",
          answer: period,
          feedback: `The parent period is π. Divide by the magnitude ${Math.abs(b)} of the inner multiplier.`,
        },
        {
          id: "left",
          label: "Angle at the left asymptote",
          answer: h - period / 2,
          feedback:
            "Subtract half the period from the center angle. The cosine of the argument vanishes there.",
        },
        {
          id: "right",
          label: "Angle at the right asymptote",
          answer: h + period / 2,
          feedback:
            "Add half the period to the center angle. The cosine of the argument vanishes there.",
        },
        {
          id: "direction",
          label: "Direction along this branch as the angle increases",
          choices: ["Increasing", "Decreasing"],
          answer: rising ? "Increasing" : "Decreasing",
          feedback: `The parent increases. The product of the two multipliers is ${a * b}. A negative product reverses the direction.`,
        },
        {
          id: "bend",
          label: "Direction of concavity between the center and the right asymptote",
          choices: ["Up", "Down", "Neither"],
          answer: rising ? "Up" : "Down",
          feedback: rising
            ? "The positive slope increases to the right of the center."
            : "The slope becomes more negative to the right of the center.",
        },
        {
          id: "height",
          label: "Output at the marked halfway point",
          answer: d + a * Math.sign(b),
          feedback: `The argument is ${b < 0 ? "−" : ""}π/4. Multiply its tangent ${Math.sign(b)} by ${a} and add ${d}.`,
        },
      ],
    };
  }
  if (row === 920) {
    const n = [3, 5, -7, -9][j] + (i - 1) * 8;
    const coeff =
      [
        [1, -1, 1, -1],
        [3, 3, 1, 1],
        [-1, 1, 1, -1],
      ][i][j] / 4;
    const [u, v, r] = [
      [3, 4, 5],
      [5, 12, 13],
      [8, 15, 17],
      [7, 24, 25],
    ][j];
    const inner = seed % 2 ? "cos" : "sin";
    const outer = i === 2 ? "tan" : inner === "sin" ? "cos" : "sin";
    const p = j < 2 ? u : -u;
    const ratio =
      i !== 2 ? v + "/" + r : (p < 0 ? "−" : "") + (inner === "sin" ? u + "/" + v : v + "/" + u);
    const value = [2, -1, -2, 1][j];
    return {
      prompt: `Evaluate arc${kind}(${kind}(${leadingTerm(n, "π")}/4)). Explain the branch choice. Separately, evaluate ${outer}(arc${inner}(${minus(p)}/${r})). Draw the reference triangle with hypotenuse ${r} and one leg of length ${u}. Justify the coordinate signs.`,
      parts: [
        {
          id: "interval",
          label: `Principal range of arc${kind}`,
          choices: branches,
          answer: branches[i],
          feedback: `Choose one full one-to-one branch. Use ${branches[i]} for arc${kind}.`,
        },
        {
          id: "principal",
          label: "First expression as a coefficient of π",
          answer: coeff,
          feedback: `Keep the same ${kind === "tan" ? "slope" : kind === "sin" ? "height" : "horizontal coordinate"}. In the principal interval the angle is ${leadingTerm(coeff * 4, "π")}/4.`,
        },
        {
          id: "leg",
          label: "Length of the missing leg in the second problem",
          answer: v,
          feedback: `Take the positive square root of ${r}² − ${u}².`,
        },
        {
          id: "composite",
          label: "Value of the second expression",
          choices: [
            u + "/" + r,
            "−" + u + "/" + r,
            v + "/" + r,
            "−" + v + "/" + r,
            u + "/" + v,
            "−" + u + "/" + v,
            v + "/" + u,
            "−" + v + "/" + u,
          ],
          answer: ratio,
          feedback: `The principal angle has unit coordinates ${inner === "sin" ? "(" + v + "/" + r + ", " + minus(p) + "/" + r + ")" : "(" + minus(p) + "/" + r + ", " + v + "/" + r + ")"}. Apply ${outer} to that angle.`,
        },
        {
          id: "valid",
          label: `Does arc${kind}(${minus(value)}) have a real value?`,
          choices: ["Yes", "No"],
          answer: i === 2 || Math.abs(value) <= 1 ? "Yes" : "No",
          feedback:
            i === 2
              ? "Every real number is a possible slope."
              : "The sine and cosine outputs include both endpoints of [−1, 1] and stay in that interval.",
        },
      ],
    };
  }
  if (row === 921) {
    const a = sign * (i + 2),
      h = [-2, 1, -1, 2][j],
      d = seed + 2;
    const offset = i === 1 ? (j < 2 ? 0.5 : 1) : (j < 2 ? 1 : -1) * (i === 2 ? 0.25 : 0.5);
    const input = d + a * (i === 1 ? (j < 2 ? 0 : -1) : Math.sign(offset));
    const low = h + (i === 1 ? 0 : -0.5);
    const angle = h + offset === 0 ? "0" : leadingTerm(h + offset, "π");
    const interval = (left: number, open: boolean) =>
      (open ? "(" : "[") + left + ", " + (left + 1) + (open ? ")" : "]");
    const shift = leadingTerm(h, "π");
    // A saved attempt stores the text of its choice. Keep these texts until it stores its version.
    const rule = `${h}π + arc${kind}((x − (${d}))/(${a}))`;
    const closed = "[" + (d - Math.abs(a)) + ", " + (d + Math.abs(a)) + "]";
    return {
      prompt: `Let f(x) = ${leadingTerm(a, " " + kind)}(x${addedTerm(-h, "π")})${addedTerm(d)}. Restrict its argument to the principal branch. Sketch the restricted graph and its inverse. Label three reflected points and both endpoints or asymptotes. Explain why the restriction is necessary.`,
      parts: [
        {
          id: "branch",
          label: "Required interval for the argument",
          choices: branches,
          answer: branches[i],
          feedback: `Restrict the argument before shifting the input interval. Use ${branches[i]}.`,
        },
        {
          id: "rule",
          label: "Inverse rule",
          choices: [
            rule,
            `${-h}π + arc${kind}((x − (${d}))/(${a}))`,
            `${h}π + arc${kind}((x + (${d}))/(${a}))`,
            `${h}π + arc${kind}(${a}(x − (${d})))`,
          ].map((_, k, arr) => arr[(seed + k) % 4]),
          answer: rule,
          feedback: `Subtract ${d}, divide by ${minus(a)}, apply arc${kind} and add ${shift}.`,
        },
        {
          id: "domain",
          label: "Inverse domain",
          choices: [closed, "All real numbers", "[−1, 1]", "(" + closed.slice(1, -1) + ")"],
          answer: i === 2 ? "All real numbers" : closed,
          feedback:
            i === 2
              ? "Each tangent branch covers all real values."
              : "The inverse accepts the original outputs. Shift the interval from the negative amplitude to the positive amplitude by the vertical translation.",
        },
        {
          id: "range",
          label: "Inverse range as an interval of coefficients of π",
          choices: [
            interval(h, false),
            interval(h, true),
            interval(h - 0.5, false),
            interval(h - 0.5, true),
          ],
          answer: interval(low, i === 2),
          feedback: `Shift ${branches[i]} by ${shift}. The original inputs become the inverse outputs. In multiples of π, the range is ${interval(low, i === 2)}.`,
        },
        {
          id: "point",
          label: `Inverse value at ${minus(input)} as a coefficient of π`,
          answer: h + offset,
          feedback: `The argument ${leadingTerm(offset, "π")} lies in ${branches[i]}. Check f(${angle}) = ${minus(input)}. Exchange the coordinates to get (${minus(input)}, ${angle}) on the inverse graph.`,
        },
        {
          id: "boundary",
          label: "Boundary features of the inverse graph",
          choices: ["Horizontal asymptotes", "Vertical asymptotes", "Included endpoints"],
          answer: i === 2 ? "Horizontal asymptotes" : "Included endpoints",
          feedback:
            i === 2
              ? "Reflect the original vertical asymptotes across y = x."
              : "The original extreme values are attained. Reflection retains both endpoints.",
        },
      ],
    };
  }
  return undefined;
}
