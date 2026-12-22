import type { TransferQuestion } from "./transfer-question";

const show = (n: number) => String(n).replace("-", "−");
const term = (n: number) => (n < 0 ? "− " : "+ ") + Math.abs(n);

function interval(lo: number, hi: number, leftClosed: boolean) {
  return (leftClosed ? "[" : "(") + show(lo) + ", " + show(hi) + (leftClosed ? ")" : "]");
}

function imageInterval(lo: number, hi: number, leftClosed: boolean, scale: number, shift: number) {
  const start = Math.min(lo * scale, hi * scale),
    end = Math.max(lo * scale, hi * scale);
  const closed = scale < 0 ? !leftClosed : leftClosed;
  const distance = Math.abs(shift);
  return {
    answer: interval(start + shift, end + shift, closed),
    choices: [-distance, distance].flatMap((offset) =>
      [true, false].map((left) => interval(start + offset, end + offset, left)),
    ),
    feedback: `The endpoints map to ${show(lo * scale + shift)} and ${show(hi * scale + shift)}. Keep the ${leftClosed ? "first" : "second"} of these two values included.`,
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
      prompt: `Let f(x) = ${f}. Its graph contains (${show(p)}, ${show(q)}). Multiply each x-coordinate by ${b < 0 ? "−" : ""}1/${Math.abs(b)} and each y-coordinate by ${show(a)}. Then move the graph ${Math.abs(h)} units ${h < 0 ? "left" : "right"} and ${Math.abs(k)} units ${k < 0 ? "down" : "up"}. Write this transformation as g(x) = A f(Bx + C) ${term(k)}. Find the image of the given point.`,
      parts: [
        {
          id: "b",
          label: "B inside the function",
          answer: b,
          feedback: `Use the reciprocal of the signed horizontal scale. This gives B = ${show(b)}.`,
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
          feedback: `Use the signed vertical scale directly. This gives A = ${show(a)}.`,
        },
        {
          id: "x",
          label: "New x-coordinate",
          answer: x,
          feedback: `Solve ${show(b)}(x ${term(-h)}) = ${show(p)}. Divide first to get x ${term(-h)} = ${show(t)}. Then x = ${show(x)}.`,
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
        ...imageInterval(-2 * d, 3 * d, domainClosed, 1 / b, h),
      },
      { id: "range", label: "Range of g", ...imageInterval(-3, 5, rangeClosed, a, k) },
      {
        id: "excluded",
        label: "Excluded input after replacing f",
        answer: t + h,
        feedback: `Set the new denominator to zero. Solve ${show(b)}(x ${term(-h)}) = ${show(p)} to get x = ${show(t + h)}.`,
      },
    ],
  };
}
