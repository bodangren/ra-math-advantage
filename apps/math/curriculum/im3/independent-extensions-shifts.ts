import type { Lesson11Practice } from "../../lib/activities/lesson-1-1-practice";
import { landmarkGraph, lesson96Examples, sineCosinePoints } from "./lesson-9-6-revised";
import { lesson97Examples } from "./lesson-9-7-revised";

function cycle(after: 1 | 3, rule: string, amplitude: number, start: number, midline: number) {
  const low = midline - amplitude;
  const high = midline + amplitude;
  const answers = [
    amplitude,
    360,
    start,
    midline,
    undefined,
    [`[${low}, ${high}]`, `${low} ≤ y ≤ ${high}`],
  ];
  return {
    after,
    practice: {
      prompt: `Graph $${rule}$. Give the amplitude, period, phase shift, midline, domain and range. Use the signed shift in the given rule. A right shift is positive. Start at that shift. Plot the five quarter-cycle points in degrees.`,
      fields: lesson96Examples[after - 1].independent.fields.map((field, i) => ({
        ...field,
        answer: answers[i] ?? field.answer,
      })),
      graph: landmarkGraph(
        [start - 60, start + 420],
        [low - 1, high + 1],
        sineCosinePoints(after === 1 ? "cos" : "sin", amplitude, 360, start, midline),
        "θ (degrees)",
        "Enter the start point and four more points at 90° intervals.",
        { sinusoidMidlineFieldId: after === 1 ? "i1-midline" : "i3-shift" },
      ),
    },
  };
}

function model(
  image: number,
  description: string,
  midline: number,
  amplitude: number,
  phase: string,
  period: string,
  equation: string,
  end: number,
) {
  const original = lesson96Examples[4].independent;
  const answers = [midline, amplitude, phase, period, equation];
  return {
    after: 5,
    practice: {
      prompt: `Read the graph. Find the midline, amplitude, phase shift and period. Write a sine equation with positive amplitude and positive input coefficient. Use a shift $0 \\le h < T$, where $T$ is the period. Give both angles in radians. Type pi for π.

![One cycle in radians. ${description}](/im3-lesson-9-6-cycle-${image}.svg)`,
      fields: original.fields.map((field, i) => ({
        ...field,
        answer: answers[i],
        ...(field.id === "i5-phase" ? { answerFormat: "piMultiple" as const } : {}),
      })),
      trigonometricModel: { fieldId: "i5-model", domain: [0, end] as [number, number] },
    },
  };
}

function composite(tangent: number, cosine: number) {
  return {
    after: 2,
    practice: {
      prompt: `Evaluate $\\cos(\\arctan ${tangent})$. Round the ratio to the nearest hundredth.`,
      fields: [
        {
          ...lesson97Examples[1].independent.fields[0],
          answer: { value: cosine, tolerance: 0.005 },
        },
      ],
    },
  };
}

export const shiftExtensions: Readonly<
  Record<string, { after: number; practice: Lesson11Practice }>
> = {
  "9.6-6": cycle(1, String.raw`y=3\cos(\theta-90^\circ)`, 3, 90, 0),
  "9.6-7": cycle(3, String.raw`y=4\sin\theta+3`, 4, 0, 3),
  "9.6-8": cycle(3, String.raw`y=\sin\theta-3`, 1, 0, -3),
  "9.6-9": model(
    9,
    "The curve rises from (0, 1) through (π/2, 3) to (π, 5). It falls through (3π/2, 3) to (2π, 1).",
    3,
    2,
    "π/2",
    "2π",
    "y=2*sin(x-pi/2)+3",
    2 * Math.PI,
  ),
  "9.6-10": model(
    10,
    "The curve falls from (0, 2) through (π/4, −1) to (π/2, −4). It rises through (3π/4, −1) to (π, 2).",
    -1,
    3,
    "3π/4",
    "π",
    "y=3*sin(2*(x-3*pi/4))-1",
    Math.PI,
  ),
  "9.7-5": composite(3, 0.32),
  "9.7-6": composite(4, 0.24),
};
