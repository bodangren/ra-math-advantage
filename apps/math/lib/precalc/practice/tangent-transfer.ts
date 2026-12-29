import { leadingTerm, type TransferQuestion } from "./transfer-question";

export function tangentTransfer(
  row: number,
  seed: number,
  givenPoint = false,
): TransferQuestion | undefined {
  if (row !== 919) return;
  const n = seed < 6 ? seed - 6 : seed - 5;
  const sign = seed % 2 ? 1 : -1;
  const index = Math.floor(seed / 2) % 3;
  const d = [6, 4, 3][index];
  // At nπ ± π/d the half turns change both coordinates by the same sign.
  const parity = n % 2 ? -1 : 1;
  const x = (parity < 0 ? "−" : "") + ["√3/2", "√2/2", "1/2"][index];
  const y = (parity * sign < 0 ? "−" : "") + ["1/2", "√2/2", "√3/2"][index];
  const slope = (sign < 0 ? "−" : "") + ["√3/3", "1", "√3"][index];
  const vertical = seed % 4 < 2;
  const right = seed % 3 === 1 || seed % 4 === 0;
  const next = seed % 3 === 0 || seed % 3 === 2;
  const angle = String(n * d + sign).replace("-", "−");
  const point = givenPoint
    ? `At α = ${angle}π/${d}, the unit circle point is (${x}, ${y}).`
    : `Find the point (x, y) on the unit circle at α = ${angle}π/${d}. Use its coordinates to find the slope of the ray.`;
  const choices = ["−√3/2", "−√2/2", "−1/2", "1/2", "√2/2", "√3/2"];
  return {
    prompt: `Sketch the branch of y = tan θ centered at θ = ${leadingTerm(n, "π")}. ${point} Mark the corresponding point on your sketch. Compare the vertical and horizontal rays, ${vertical ? "vertical ray first" : "horizontal ray first"}. Approach the ${right ? "right" : "left"} endpoint from inside this branch. Locate the next branch to the ${next ? "right" : "left"}. For angles, enter only the coefficient of π.`,
    parts: [
      ...(givenPoint
        ? []
        : [
            {
              id: "x",
              label: "Unit circle x-coordinate at α",
              answer: x,
              choices,
              feedback: `Use the horizontal coordinate. At this angle, cos α = ${x}.`,
            },
            {
              id: "y",
              label: "Unit circle y-coordinate at α",
              answer: y,
              choices,
              feedback: `Use the vertical coordinate. At this angle, sin α = ${y}.`,
            },
          ]),
      {
        id: "slope",
        label: "What is tan α?",
        answer: slope,
        choices: ["−√3", "−1", "−√3/3", "√3/3", "1", "√3"],
        feedback: `Divide y by x. Here (${y})/(${x}) = ${slope}.`,
      },
      {
        id: "axes",
        label: "What are the two tangent values in the given order?",
        choices: ["Undefined, then 0", "0, then undefined", "Both 0", "Both undefined"],
        answer: vertical ? "Undefined, then 0" : "0, then undefined",
        feedback:
          "A vertical ray has x = 0. Its slope is undefined. A horizontal ray has y = 0. Its slope is zero.",
      },
      {
        id: "left",
        label: "Left asymptote (coefficient of π)",
        answer: n - 0.5,
        feedback: "Subtract π/2 from the center angle to reach the first vertical ray on the left.",
      },
      {
        id: "right",
        label: "Right asymptote (coefficient of π)",
        answer: n + 0.5,
        feedback: "Add π/2 to the center angle to reach the first vertical ray on the right.",
      },
      {
        id: "limit",
        label: `Which limit describes the ${right ? "right" : "left"} end of this branch?`,
        choices: ["+∞", "−∞", "0", "1"],
        answer: right ? "+∞" : "−∞",
        feedback:
          "Inside the branch, y/x becomes unbounded as x approaches zero. Its sign is negative on the left and positive on the right.",
      },
      {
        id: "adjacent",
        label: `Center of the next branch to the ${next ? "right" : "left"} (coefficient of π)`,
        answer: n + (next ? 1 : -1),
        feedback:
          "A half turn changes the signs of both coordinates. The ratio repeats after π radians.",
      },
    ],
  };
}
