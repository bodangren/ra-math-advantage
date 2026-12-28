import type { Lesson11Practice } from "../../lib/activities/lesson-1-1-practice";
import { lesson94Examples } from "./lesson-9-4-revised";
import { lesson95Examples } from "./lesson-9-5-revised";

type Extension = { after: number; practice: Lesson11Practice };

function wheel(diameter: number, turns: number, minutes: number, duration: number): Extension {
  const source = lesson94Examples[5].independent;
  const radius = diameter / 2;
  const frequency = turns / minutes;
  const period = minutes / turns;
  const heights = [-radius, 0, radius, 0, -radius];
  return {
    after: 6,
    practice: {
      prompt: `A vertical wheel has a diameter of ${diameter} feet. It makes ${turns} full turns in ${minutes} minutes at a constant speed. A mark on the rim starts at the lowest point. Measure its signed height in feet from the axle. Heights above the axle are positive.

Find the amplitude, period, frequency and midline. How many cycles does the mark complete in ${duration} minutes? Write a model for the height after x minutes. Use radians in the model. Enter only the expression after the equals sign. Use pi for π and * for multiplication.

Graph one cycle from x = 0. Plot the five quarter-cycle points. Use exact times in minutes.`,
      fields: [
        { ...source.fields[0], label: "Amplitude (feet)", answer: radius },
        { ...source.fields[1], label: "Period (minutes)", answer: period },
        { ...source.fields[2], label: "Frequency (cycles per minute)", answer: frequency },
        { ...source.fields[3], label: "Midline height (feet)", answer: 0 },
        {
          ...source.fields[4],
          label: "Cycles in " + duration + " minutes",
          answer: frequency * duration,
        },
        {
          ...source.fields[5],
          label: "Height model in terms of x",
          answer: [`-${radius}*cos(${2 * frequency}*pi*x)`],
        },
      ],
      graph: {
        ...source.graph!,
        domain: [0, period * 1.2],
        range: [-radius - 5, radius + 5],
        xTickStep: period / 4,
        expectedPoints: heights.map((y, i) => ({ x: (i * period) / 4, y })),
        instruction: "Plot the height of the mark at the start and after each quarter turn.",
      },
    },
  };
}

function sine(prompt: string, amplitude: number, period: number): Extension {
  const source = lesson94Examples[2].independent;
  const step = period / 4;
  return {
    after: 3,
    practice: {
      prompt,
      fields: [
        { ...source.fields[0], label: "Amplitude", answer: amplitude },
        { ...source.fields[1], label: "Period (degrees)", answer: period },
        { ...source.fields[2], label: "Midline y-value", answer: 0 },
      ],
      graph: {
        ...source.graph!,
        domain: [0, period + step / 2],
        range: [-amplitude - 1, amplitude + 1],
        xTickStep: step,
        expectedPoints: [0, amplitude, 0, -amplitude, 0].map((y, i) => ({ x: i * step, y })),
        instruction: "Start at 0°. Plot five points one quarter of a period apart.",
      },
    },
  };
}

const cosine = lesson94Examples[3].independent;
const tangent = lesson95Examples[1].independent;
const cotangent = lesson95Examples[3].independent;

export const periodExtensions: Readonly<Record<string, Extension>> = {
  "9.4-7": {
    after: 4,
    practice: {
      prompt:
        "Find the amplitude, period and midline of $y=3\\cos(4\\theta)-1$. Use degrees. Plot five points one quarter of a period apart to graph a full cycle. Start at 0°.",
      fields: [
        { ...cosine.fields[0], label: "Amplitude", answer: 3 },
        { ...cosine.fields[1], label: "Period (degrees)", answer: 90 },
        { ...cosine.fields[2], label: "Midline y-value", answer: -1 },
      ],
      graph: {
        ...cosine.graph!,
        domain: [0, 110],
        range: [-5, 3],
        xTickStep: 22.5,
        expectedPoints: [
          { x: 0, y: 2 },
          { x: 22.5, y: -1 },
          { x: 45, y: -4 },
          { x: 67.5, y: -1 },
          { x: 90, y: 2 },
        ],
      },
    },
  },
  "9.4-8": wheel(36, 6, 3, 5),
  "9.4-9": wheel(51, 2, 4, 10),
  "9.4-10": sine(
    "Find the amplitude, period and midline of $y=\\sin(4\\theta)$. Use degrees. Graph one cycle.",
    1,
    90,
  ),
  "9.4-11": sine(
    "Graph one cycle of $y=5\\sin(\\frac{2\\theta}{3})$. Give the amplitude and midline. Find the period in degrees.",
    5,
    540,
  ),
  "9.5-6": {
    after: 2,
    practice: {
      prompt:
        "Graph the branch of $y=-4\\tan(x/5)$ through the origin. Use degrees. Find the period, midline, two vertical asymptotes and x-intercept. Give the signed vertical scale factor and the horizontal scale factor relative to tangent. Plot the three quarter-cycle points between the asymptotes.",
      fields: tangent.fields.map((field, i) => ({
        ...field,
        answer: [900, 0, -450, 450, 0, -4, 5][i],
      })),
      graph: {
        ...tangent.graph!,
        axisLabels: ["x (degrees)", "y"],
        domain: [-500, 500],
        range: [-10, 10],
        xTickStep: 225,
        expectedPoints: [
          { x: -225, y: 4 },
          { x: 0, y: 0 },
          { x: 225, y: -4 },
        ],
      },
    },
  },
  "9.5-7": {
    after: 4,
    practice: {
      prompt:
        "Graph one period of $y=-3\\cot(3x)$ in degrees. Start at the vertical asymptote x = 0. Find the period, midline, two vertical asymptotes and x-intercept. Plot the three quarter-cycle points between the asymptotes.",
      fields: cotangent.fields.map((field, i) => ({ ...field, answer: [60, 0, 0, 60, 30][i] })),
      graph: {
        ...cotangent.graph!,
        domain: [-5, 65],
        range: [-8, 8],
        xTickStep: 15,
        expectedPoints: [
          { x: 15, y: -3 },
          { x: 30, y: 0 },
          { x: 45, y: 3 },
        ],
      },
    },
  },
};
