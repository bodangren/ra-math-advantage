import type { TransferQuestion } from "./transfer-question";

const show = (n: number) => String(n).replace("-", "−");
const signs = (q: number) => [q === 1 || q === 2 ? -1 : 1, q >= 2 ? -1 : 1];
const signed = (v: number, s: string) => (v < 0 ? "−" : "") + s;
const both = (values: string[]) => [...values.map((s) => "−" + s), ...values];
const angles = [
  "π/6",
  "π/4",
  "π/3",
  "2π/3",
  "3π/4",
  "5π/6",
  "7π/6",
  "5π/4",
  "4π/3",
  "5π/3",
  "7π/4",
  "11π/6",
];
const legs = ["1", "√2", "√3"];
const half = ["1/2", "√2/2", "√3/2"];
const slopes = ["√3/3", "1", "√3"];

export function circleTransfer(row: number, seed: number): TransferQuestion | undefined {
  const q = Math.floor(seed / 3);
  const [h, v] = signs(q);
  const j = seed % 3;
  if (row === 911 || row === 942) {
    const n = (seed % 4 < 2 ? 1 : -1) * (seed + 2);
    const vertical = seed % 2 === 0;
    const axis = `(${vertical ? 0 : show(n)}, ${vertical ? show(n) : 0})`;
    const axisCheck = {
      id: row === 911 ? "axis" : "axes",
      label: "Tangent for the ray through B",
      answer: vertical ? "Undefined" : "0",
      choices: ["0", "1", "−1", "Undefined"],
      feedback: vertical
        ? "The ray through B is vertical. Its horizontal change is zero. Division by zero is undefined."
        : "The ray through B is horizontal. Divide zero by a nonzero horizontal change to get zero.",
    };
    const tangent = (x: number, y: number) => {
      const a = Math.abs(x),
        b = Math.abs(y);
      return { choices: both([a + "/" + b, b + "/" + a]), answer: signed(x * y, b + "/" + a) };
    };
    if (row === 911) {
      const [a, b, r] = [
        [3, 4, 5],
        [5, 12, 13],
        [8, 15, 17],
      ][j];
      const x = h * a,
        y = v * b;
      // Use two possible denominators so the choices do not supply the radius.
      const denominators = j === 1 ? [a + b, r] : [r, a + b];
      const ratios = both(denominators.flatMap((d) => [a + "/" + d, b + "/" + d]));
      const length = (seed % 2 ? 1 : -1) * (seed + 3);
      const radius = 2 ** (1 + (seed % 3));
      return {
        prompt: `A terminal ray meets a circle centered at the origin at A = (${show(x)}, ${show(y)}). Find its unit circle point on paper. Use it to evaluate the three ratios. Compare the ray through B = ${axis}. In a separate turn, the directed arc length is ${show(length)} on a circle of radius ${radius}. Show how you get the angle in radians.`,
        parts: [
          {
            id: "radius",
            label: "Radius of the circle through A",
            answer: r,
            feedback: `Use the distance from the origin. The positive square root of ${a}² + ${b}² is ${r}.`,
          },
          {
            id: "sine",
            label: "Sine for the ray through A",
            choices: ratios,
            answer: show(y) + "/" + r,
            feedback: `Divide the signed vertical coordinate by the radius. The unit circle height is ${show(y)}/${r}.`,
          },
          {
            id: "cosine",
            label: "Cosine for the ray through A",
            choices: ratios,
            answer: show(x) + "/" + r,
            feedback: `Divide the signed horizontal coordinate by the radius. The unit circle horizontal coordinate is ${show(x)}/${r}.`,
          },
          {
            id: "tangent",
            label: "Tangent for the ray through A",
            ...tangent(x, y),
            feedback: `The radius cancels. Divide the vertical coordinate ${show(y)} by the horizontal coordinate ${show(x)}.`,
          },
          axisCheck,
          {
            id: "radians",
            label: "Signed angle for the separate turn in radians",
            answer: length / radius,
            feedback: `Divide the directed length by the radius. This gives ${show(length)}/${radius} radians.`,
          },
        ],
      };
    }
    const x = h * (seed + 2),
      y = v * (seed + 3);
    const valid = seed % 4 === 0 || seed % 4 === 3;
    const reflectX = seed % 3 === 1;
    return {
      prompt: `Use rays from the origin through A = (${show(x)}, ${show(y)}) and B = ${axis}. Reflect the ray through A across the ${reflectX ? "x" : "y"}-axis. Check whether C = ${valid ? `(${show(-y)}, ${show(x)})` : "(0, 0)"} determines a ray from the origin. Explain each slope on paper.`,
      parts: [
        {
          id: "slope",
          label: "Tangent for the original ray through A",
          ...tangent(x, y),
          feedback: `From the origin the rise is ${show(y)} and the run is ${show(x)}. Divide rise by run.`,
        },
        {
          id: "reflection",
          label: "Tangent after reflection",
          ...tangent(x, -y),
          feedback: `Only the ${reflectX ? "vertical" : "horizontal"} coordinate changes sign. The reflected ray passes through (${show(reflectX ? x : -x)}, ${show(reflectX ? -y : y)}). The slope changes sign.`,
        },
        axisCheck,
        {
          id: "point",
          label: "Does C determine a ray?",
          choices: ["Yes", "No"],
          answer: valid ? "Yes" : "No",
          feedback: valid
            ? "The displacement to C is nonzero. It fixes one direction."
            : "C coincides with the origin. A zero displacement gives no direction.",
        },
      ],
    };
  }
  if (row !== 912 && row !== 913) return;
  const k = q % 2 ? 2 - j : j;
  const t = angles[seed];
  if (row === 912) {
    const m = j + 2;
    const scale = legs.map((l) => (l === "1" ? String(m) : m + l));
    const [a, b] = signs((q + j + 1) % 4);
    const d = seed + 6;
    const directions = ["π/4", "3π/4", "5π/4", "7π/4"];
    return {
      prompt: `P is on a circle centered at the origin with radius ${2 * m} at angle ${t} radians. A separate point is Q = (${show(a * d)}√2, ${show(b * d)}√2). Draw both rays. For Q use a positive radius and an angle from 0 inclusive to 2π exclusive.`,
      parts: [
        {
          id: "x",
          label: "Horizontal coordinate of P",
          choices: both(scale),
          answer: signed(h, scale[2 - k]),
          feedback: `Multiply the radius ${2 * m} by cos(${t}) = ${signed(h, half[2 - k])}. This gives ${signed(h, scale[2 - k])}.`,
        },
        {
          id: "y",
          label: "Vertical coordinate of P",
          choices: both(scale),
          answer: signed(v, scale[k]),
          feedback: `Multiply the radius ${2 * m} by sin(${t}) = ${signed(v, half[k])}. This gives ${signed(v, scale[k])}.`,
        },
        {
          id: "radius",
          label: "Distance of Q from the origin",
          answer: 2 * d,
          feedback: `Each squared coordinate is ${2 * d * d}. Take the positive square root of their sum to get ${2 * d}.`,
        },
        {
          id: "direction",
          label: "Angle for Q in radians",
          choices: directions,
          answer: directions[(q + j + 1) % 4],
          feedback: `The magnitudes are equal. The reference angle is π/4. The signs place Q in quadrant ${["I", "II", "III", "IV"][(q + j + 1) % 4]}.`,
        },
      ],
    };
  }
  return {
    prompt: `At θ = ${t} radians, draw the ray. Derive the exact values from a right triangle with hypotenuse 2. Explain the signs on the unit circle.`,
    parts: [
      {
        id: "reference",
        label: "Reference angle",
        choices: ["π/6", "π/4", "π/3"],
        answer: angles[k],
        feedback: `Measure the acute angle to the nearest horizontal ray. The difference from ${["0", "π", "π", "2π"][q]} is ${angles[k]} in magnitude.`,
      },
      {
        id: "leg",
        label: "Length of the leg opposite the reference angle",
        choices: [...legs, "2"],
        answer: legs[k],
        feedback:
          k === 1
            ? "The legs are equal. Each squared length is half of 4."
            : "In a 30°-60°-90° triangle with hypotenuse 2, the short leg is 1 and the long leg is √3. Use the leg opposite the reference angle.",
      },
      {
        id: "sine",
        label: "sin θ",
        choices: both(half),
        answer: signed(v, half[k]),
        feedback: `Use the vertical leg divided by 2. Its direction gives the sign. The sine is ${signed(v, half[k])}.`,
      },
      {
        id: "cosine",
        label: "cos θ",
        choices: both(half),
        answer: signed(h, half[2 - k]),
        feedback: `Use the horizontal leg divided by 2. Its direction gives the sign. The cosine is ${signed(h, half[2 - k])}.`,
      },
      {
        id: "tangent",
        label: "tan θ",
        choices: both(slopes),
        answer: signed(v * h, slopes[k]),
        feedback: `Divide sine by cosine. The signed ratio of vertical to horizontal displacement is ${signed(v * h, slopes[k])}. Use Integrated Math 3, Lesson 9.3, Example 2 for special angles.`,
      },
    ],
  };
}
