import type { TransferQuestion } from "./transfer-question";

const show = (n: number) => String(n).replace("-", "−");
const list = (xs: number[]) => xs.map(show).join(", ");

export function sequencesTransfer(row: number, seed: number): TransferQuestion | undefined {
  if (row === 891) {
    const i = 1 + (seed % 3);
    const j = i + 2 + (seed % 2);
    const difference = [3, -2, 1.5, -0.5, 4, 2, -1, -3, 0.5, 5, -1.5, 2.5][seed];
    const ratio = [2, 0.5, 3, 2, 0.25, 0.5][seed % 6];
    const start = 24 + seed;
    const initial = (seed + 2) * (ratio < 1 ? 64 : 1);
    const a = start + difference * i;
    const g = initial * ratio ** i;
    const b = start + difference * j;
    const h = initial * ratio ** j;
    const end = j + 2;
    const day = [i + 0.5, j + 1, end + 1, 0][seed % 4];
    const allowed = Number.isInteger(day) && day <= end;
    return {
      prompt: `A lab records two masses in grams. On day ${i}, A = ${show(a)} and G = ${g}. On day ${j}, A = ${show(b)} and G = ${h}. The record includes each whole day from day 0 through day ${end}. A is arithmetic. G is geometric with positive terms. Complete A(n) = c + dn and G(n) = k · r^n.`,
      parts: [
        {
          id: "difference",
          label: "Common difference d in grams per day",
          answer: difference,
          feedback: `Divide the mass change of ${show(b - a)} grams by ${j - i} days. The difference is ${show(difference)} grams per day.`,
        },
        {
          id: "initialA",
          label: "Starting mass c in grams",
          answer: start,
          feedback: `Work back from day ${i} to day 0. Calculate ${show(a)} − ${i} × (${show(difference)}) = ${start}.`,
        },
        {
          id: "ratio",
          label: "Common ratio r for one day",
          answer: ratio,
          feedback: `The gap is ${j - i} days. Solve r^${j - i} = ${h}/${g} = ${h / g}. The positive root is ${ratio}.`,
        },
        {
          id: "initialG",
          label: "Starting mass k in grams",
          answer: initial,
          feedback: `Divide the mass on day ${i} by the total growth factor from day 0. This gives ${g} ÷ ${ratio}^${i} = ${initial}.`,
        },
        {
          id: "domain",
          label: `Is day ${day} in the domain of these records?`,
          choices: ["Yes", "No"],
          answer: allowed ? "Yes" : "No",
          feedback: `A day must be a whole number from 0 through ${end}. Day ${day} ${allowed ? "meets both conditions" : Number.isInteger(day) ? "comes after the last record" : "falls between records"}.`,
        },
      ],
    };
  }
  if (row === 892) {
    const terms = [
      [2, 6, 10, 14],
      [8, 4, 2, 1],
      [5, 10, 20, 35],
      [8, 6, 4, 2],
      [6, 12, 24, 48],
      [4, 5, 6, 8],
      [10, 15, 20, 25],
      [16, 4, 1, 0.25],
      [2, 8, 32, 127],
      [4, -2, 1, -0.5],
      [12, 9, 6, 3],
      [10, 8, 6, 2],
    ][seed];
    const differences = terms.slice(1).map((x, i) => x - terms[i]);
    const ratios = terms.slice(1).map((x, i) => x / terms[i]);
    const arithmetic = new Set(differences).size === 1;
    const geometric = new Set(ratios).size === 1;
    const [a, b, c, d] = terms;
    const quotients = [b + "/" + a, c + "/(" + show(b) + ")", show(d) + "/" + c]
      .join(", ")
      .replaceAll("-", "−");
    return {
      prompt: `Classify this finite sequence of consecutive terms. Use all the terms. The terms are ${list(terms)}.`,
      parts: [
        {
          id: "firstDiff",
          label: "Second term minus first term",
          answer: differences[0],
          feedback: `Subtract in index order. Compute ${show(b)} − ${a} = ${show(differences[0])}.`,
        },
        {
          id: "firstRatio",
          label: "Second term divided by first term",
          answer: ratios[0],
          feedback: `Divide in index order. Compute ${show(b)} ÷ ${a} = ${show(ratios[0])}.`,
        },
        {
          id: "sameDiff",
          label: "Are all consecutive differences equal?",
          choices: ["Yes", "No"],
          answer: arithmetic ? "Yes" : "No",
          feedback: `The differences are ${list(differences)}. They ${arithmetic ? "all match" : "do not all match"}.`,
        },
        {
          id: "sameRatio",
          label: "Are all consecutive ratios equal?",
          choices: ["Yes", "No"],
          answer: geometric ? "Yes" : "No",
          feedback: `Compare ${quotients}. The ratios ${geometric ? "all match" : "do not all match"}.`,
        },
        {
          id: "kind",
          label: "Type of sequence",
          choices: ["Arithmetic", "Geometric", "Neither"],
          answer: arithmetic ? "Arithmetic" : geometric ? "Geometric" : "Neither",
          feedback: arithmetic
            ? `Each step adds ${show(differences[0])}. This is arithmetic.`
            : geometric
              ? `Each step multiplies by ${show(ratios[0])}. This is geometric.`
              : "The differences vary. The ratios also vary. Neither rule fits every step.",
        },
      ],
    };
  }
  if (row === 893) {
    const gap = 2 + (seed % 2);
    const m = [-2, 3, 4, 2, -3, -1, 1, 5, -4, 6, 7, -5][seed];
    const base = [2, 0.5, 0.5, 2, 3, 0.5][seed % 6];
    const x = [0, gap, 2 * gap, 3 * gap];
    const l = x.map((v) => 43 + m * v);
    const e = x.map((v) => (base < 1 ? 512 : 2) * base ** v);
    const linear = ["G", "F", "F", "G", "F", "G"][seed % 6];
    const change = m * gap;
    const factor = base ** gap;
    return {
      prompt: `One function is linear. The other has the form a · b^x. The inputs are ${list(x)}. The F values are ${list(linear === "F" ? l : e)}. The G values are ${list(linear === "F" ? e : l)}. Compare the changes over equal intervals.`,
      parts: [
        {
          id: "linear",
          label: "Which function is linear?",
          choices: ["F", "G"],
          answer: linear,
          feedback: `Compare all three differences at the same input step. Only ${linear} has a constant difference.`,
        },
        {
          id: "change",
          label: "Signed change in the linear output per table step",
          answer: change,
          feedback: `Subtract consecutive linear values. The first change is ${l[1]} − ${l[0]} = ${show(change)}.`,
        },
        {
          id: "factor",
          label: "Exponential factor per table step",
          answer: factor,
          feedback: `Divide consecutive exponential values. Each step multiplies by ${e[1]} ÷ ${e[0]} = ${factor}.`,
        },
        {
          id: "unitRate",
          label: "Linear change per input unit",
          answer: m,
          feedback: `Each step covers ${gap} units. Divide ${show(change)} by ${gap} to get the slope ${show(m)}.`,
        },
        {
          id: "unitFactor",
          label: "Exponential factor per input unit",
          answer: base,
          feedback: `Solve b^${gap} = ${factor}. The positive base is ${base}.`,
        },
      ],
    };
  }
  if (row === 894) {
    const i = 1 + (seed % 2);
    const m = seed % 2 ? -(seed + 1) : seed + 1;
    const c = 9 + seed;
    const r = [4, 0.25, 9, 4, 0.25, 0.25][seed % 6];
    const z = (seed + 1) * (r < 1 ? 64 : 1);
    const a = c + m * i;
    const g = z * r ** i;
    const b = a + m;
    const h = g * r;
    const mid = i + 0.5;
    return {
      prompt: `At index ${i}, A = ${show(a)} and G = ${g}. At index ${i + 1}, A = ${show(b)} and G = ${h}. Extend the arithmetic sequence A and the positive geometric sequence G to real inputs. Complete L(x) = c + mx and E(x) = k · b^x.`,
      parts: [
        {
          id: "slope",
          label: "Slope m",
          answer: m,
          feedback: `The indices differ by one. Subtract ${show(b)} − (${show(a)}) = ${show(m)}.`,
        },
        {
          id: "intercept",
          label: "Intercept c",
          answer: c,
          feedback: `Set L(${i}) = ${show(a)}. Subtract ${i} × (${show(m)}) to get ${c}.`,
        },
        {
          id: "base",
          label: "Base b",
          answer: r,
          feedback: `One index step multiplies the output by ${h} ÷ ${g} = ${r}.`,
        },
        {
          id: "multiplier",
          label: "Coefficient k",
          answer: z,
          feedback: `Use E(${i}) = ${g}. Divide ${g} by ${r}^${i} to get ${z}.`,
        },
        {
          id: "linearHalf",
          label: `L(${mid})`,
          answer: a + m / 2,
          feedback: `Add half the slope to L(${i}). This gives ${show(a)} + (${show(m)})/2 = ${show(a + m / 2)}.`,
        },
        {
          id: "expHalf",
          label: `E(${mid})`,
          answer: g * Math.sqrt(r),
          feedback: `Multiply E(${i}) by the positive square root of the base. Compute ${g} × ${Math.sqrt(r)} = ${g * Math.sqrt(r)}.`,
        },
      ],
    };
  }
  return undefined;
}
