import type { Lesson11Example, Lesson11Practice } from "../../lib/activities/lesson-1-1-practice";
import { lesson92Examples } from "./lesson-9-2-revised";
import { lesson93Examples } from "./lesson-9-3-revised";

function exercise(
  parent: Lesson11Example,
  prompt: string,
  answers: Record<string, string | number>,
  graph?: Lesson11Practice["graph"],
) {
  return {
    after: parent.number,
    practice: {
      prompt,
      fields: parent.independent.fields.map(({ id, label, answerFormat, options }) => ({
        id,
        label,
        answer: answers[id],
        ...(answerFormat ? { answerFormat } : {}),
        ...(options ? { options } : {}),
      })),
      ...(graph ? { graph } : {}),
    },
  };
}

function cosine(
  angle: string,
  coterminal: string,
  quadrant: string,
  reference: string,
  value: string,
) {
  return exercise(
    lesson92Examples[5],
    String.raw`Find a coterminal angle for $${angle}$ in $[0,2\pi)$. Identify the quadrant. Give the reference angle in radians. Then find the exact value of $\cos\left(${angle}\right)$.`,
    { "coterminal-angle": coterminal, quadrant, "reference-angle": reference, "trig-value": value },
  );
}

export const angleExtensions: Readonly<
  Record<string, { after: number; practice: Lesson11Practice }>
> = {
  "9.2-8": exercise(
    lesson92Examples[0],
    String.raw`A right triangle has a hypotenuse of length $13$. The leg opposite angle $\theta$ has length $8$. Find the adjacent leg. Give the exact values of all six trigonometric functions of $\theta$.`,
    {
      adjacent: "√105",
      sine: "8/13",
      cosine: "√105/13",
      tangent: "8/√105",
      cosecant: "13/8",
      secant: "13/√105",
      cotangent: "√105/8",
    },
  ),
  "9.2-9": exercise(
    lesson92Examples[2],
    String.raw`The terminal side of $\theta$ in standard position passes through $(21,-20)$. Plot this point. Find its distance $r$ from the origin. Give the exact values of all six trigonometric functions of $\theta$.`,
    {
      radius: 29,
      sine: "-20/29",
      cosine: "21/29",
      tangent: "-20/21",
      cosecant: "-29/20",
      secant: "29/21",
      cotangent: "-21/20",
    },
    {
      ...lesson92Examples[2].independent.graph,
      domain: [-24, 24],
      axisLabels: ["x", "y"],
      range: [-24, 24],
      expectedPoints: [{ x: 21, y: -20 }],
    },
  ),
  "9.2-10": cosine(String.raw`-\frac{10\pi}{3}`, "2π/3", "II", "π/3", "-1/2"),
  "9.2-11": cosine(String.raw`-\frac{25\pi}{6}`, "11π/6", "IV", "π/6", "√3/2"),
  "9.3-6": exercise(
    lesson93Examples[0],
    String.raw`The terminal side of $\theta$ in standard position meets the unit circle at $P\left(\frac{\sqrt{2}}{2},-\frac{\sqrt{2}}{2}\right)$. Give the exact values of $\cos\theta$ and $\sin\theta$.`,
    { cosine: "√2/2", sine: "-√2/2" },
    {
      ...lesson93Examples[0].independent.graph,
      domain: [-1, 1],
      range: [-1, 1],
      points: [{ x: Math.SQRT1_2, y: -Math.SQRT1_2, label: true }],
    },
  ),
};
