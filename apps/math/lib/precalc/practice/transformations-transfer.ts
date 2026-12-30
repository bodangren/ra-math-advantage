import type { TransferQuestion } from "./transfer-question";

const show = (n: number) => String(n).replace("-", "−");
const term = (n: number) => (n < 0 ? "− " : "+ ") + Math.abs(n);

function interval(lo: number, hi: number, leftClosed: boolean) {
  return (leftClosed ? "[" : "(") + show(lo) + ", " + show(hi) + (leftClosed ? ")" : "]");
}

function imageInterval(
  lo: number,
  hi: number,
  leftClosed: boolean,
  factor: number,
  shift: number,
  axis: "input" | "output",
) {
  const scale = axis === "input" ? 1 / factor : factor;
  const start = Math.min(lo * scale, hi * scale),
    end = Math.max(lo * scale, hi * scale);
  const closed = scale < 0 ? !leftClosed : leftClosed;
  const distance = Math.abs(shift);
  const answer = interval(start + shift, end + shift, closed);
  const included = (leftClosed ? lo : hi) * scale + shift;
  const excluded = (leftClosed ? hi : lo) * scale + shift;
  const operation = axis === "input" ? "Divide each input by" : "Multiply each output by";
  const direction = axis === "input" ? (shift < 0 ? "left" : "right") : shift < 0 ? "down" : "up";
  return {
    answer,
    choices: [-distance, distance].flatMap((offset) =>
      [true, false].map((left) => interval(start + offset, end + offset, left)),
    ),
    feedback:
      `${operation} ${show(factor)}. Then move ${distance} units ${direction}. ` +
      (factor < 0 ? "The negative scale reverses the order of the endpoints. " : "") +
      `Include ${show(included)}. Exclude ${show(excluded)}. The interval is ${answer}.`,
  };
}

export function transformationsTransfer(row: number, seed: number): TransferQuestion | undefined {
  if (row !== 886 && row !== 887) return;
  // Vary each sign separately. Both translations follow the scale changes.
  const [b, h, a, k, pointOffset, poleOffset] = [
    [2, 3, -3, 4, -2, 4],
    [-3, -2, 2, -5, 3, -2],
    [-2, 4, 4, 3, 2, -1],
    [4, -5, -2, 2, -3, 2],
    [-4, -3, -3, -4, 1, 3],
    [2, 6, 3, -2, -1, -5],
    [3, -4, -4, 5, 2, 1],
    [-2, 5, -2, 6, -3, 4],
    [3, 2, 2, -3, 3, -3],
    [-3, 6, -4, -6, -2, 5],
    [4, -6, 3, 4, 1, -4],
    [-4, -5, 2, -2, -1, 2],
  ][seed];
  const t = row === 886 ? pointOffset : poleOffset;
  const p = b * t;
  if (row === 886) {
    const rational = [1, 2, 4, 7, 8, 10].includes(seed);
    const q = rational ? seed - 6 : p * p + p;
    const f = rational ? show(q * p) + "/x" : "x² + x";
    const x = t + h,
      y = a * q + k;
    return {
      prompt: `Let f(x) = ${f}. Its graph contains (${show(p)}, ${show(q)}). Multiply each x-coordinate by ${b < 0 ? "−" : ""}1/${Math.abs(b)} and each y-coordinate by ${show(a)}. Then move the graph ${Math.abs(h)} units ${h < 0 ? "left" : "right"} and ${Math.abs(k)} units ${k < 0 ? "down" : "up"}. Write this transformation as g(x) = A f(Bx + C) ${term(k)}. Let A be the given y-scale factor. Let B be the reciprocal of the given x-scale factor. Keep both signs. Do not simplify with the rule for f. Find the image of the given point.`,
      parts: [
        {
          id: "b",
          label: "B inside the function",
          answer: b,
          feedback:
            `Use the reciprocal of the signed horizontal scale. This gives B = ${show(b)}.` +
            (b < 0
              ? " The negative sign reflects the graph across the y-axis before the shift."
              : ""),
        },
        {
          id: "c",
          label: "C inside the function",
          answer: -b * h,
          feedback: `The input must be ${show(b)}(x ${term(-h)}). Distribute the factor to get C = ${show(-b * h)}.`,
        },
        {
          id: "a",
          label: "A outside the function",
          answer: a,
          feedback:
            `Use the signed vertical scale directly. This gives A = ${show(a)}.` +
            (a < 0
              ? " The negative sign reflects the graph across the x-axis before the shift."
              : ""),
        },
        {
          id: "x",
          label: "New x-coordinate",
          answer: x,
          feedback: `Scale the original input first. (${show(p)}) / (${show(b)}) = ${show(t)}. Apply the shift. ${show(t)} ${term(h)} = ${show(x)}. Check x = ${show(x)}. It must satisfy ${show(b)}(x ${term(-h)}) = ${show(p)}.`,
        },
        {
          id: "y",
          label: "New y-coordinate",
          answer: y,
          feedback: `Scale the original output before the shift. This gives ${show(a)}(${show(q)}) ${term(k)} = ${show(y)}.`,
        },
      ],
    };
  }
  const d = Math.abs(b);
  const domainClosed = [0, 1, 3, 5, 7, 11].includes(seed);
  const rangeClosed = [1, 2, 4, 5, 7, 8].includes(seed);
  const domain = interval(-2 * d, 3 * d, domainClosed);
  const range = interval(-3, 5, rangeClosed);
  return {
    prompt: `The function f has domain ${domain} and range ${range}. Find the domain and range of g(x) = ${show(a)}f(${show(b)}(x ${term(-h)})) ${term(k)}. Then replace f with r(x) = 1/(x ${term(-p)}) on its full natural domain. Which input does the new function exclude?`,
    parts: [
      {
        id: "domain",
        label: "Domain of g",
        ...imageInterval(-2 * d, 3 * d, domainClosed, b, h, "input"),
      },
      { id: "range", label: "Range of g", ...imageInterval(-3, 5, rangeClosed, a, k, "output") },
      {
        id: "excluded",
        label: "Excluded input after replacing f",
        answer: t + h,
        feedback: `Set the new denominator to zero. Solve ${show(b)}(x ${term(-h)}) = ${show(p)} to get x = ${show(t + h)}.`,
      },
    ],
  };
}
