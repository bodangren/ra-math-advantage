import type { Lesson11Example, Lesson11Practice } from "../../lib/activities/lesson-1-1-practice";
import { lesson31Examples } from "./lesson-3-1-revised";
import { lesson32Examples } from "./lesson-3-2-revised";

function exercise(
  parent: Lesson11Example,
  prompt: string,
  answers: Record<string, number | { polynomial: string }>,
  graph?: Lesson11Practice["graph"],
) {
  return {
    after: parent.number,
    practice: {
      prompt,
      fields: parent.independent.fields.map(({ id, label }) => ({
        id,
        label,
        answer: answers[id],
      })),
      ...(graph ? { graph } : {}),
    },
  };
}

function quadraticForm(equation: string, quadratic: string, negative: number, positive: number) {
  return exercise(
    lesson32Examples[6],
    String.raw`Solve $${equation}$ in quadratic form. Choose a power of $x$ for $u$. Enter the expanded polynomial in $u$ on the left side. Give each linear factor with a leading coefficient of 1. Solve for $u$. Then give the positive radicands in the real roots $\pm\sqrt r$ and the imaginary roots $\pm i\sqrt s$.`,
    {
      substitution: { polynomial: "x^2" },
      "quadratic-form": { polynomial: quadratic },
      "negative-factor": { polynomial: "u+" + -negative },
      "positive-factor": { polynomial: "u-" + positive },
      "negative-u": negative,
      "positive-u": positive,
      "real-root-radicand": positive,
      "imaginary-root-radicand": -negative,
    },
  );
}

export const equationExtensions: Readonly<
  Record<string, { after: number; practice: Lesson11Practice }>
> = {
  "3.1-3": exercise(
    lesson31Examples[1],
    String.raw`A cylinder has radius $x$ inches and height $x+5$ inches. Its volume is $4710\text{ in}^3$. Use $3.14$ for $\pi$. Enter the expanded polynomial for the volume. Graph the polynomial and the required volume. Mark their intersection. Use its horizontal coordinate to find the radius and height.`,
    {
      "volume-function": { polynomial: "3.14x^3+15.7x^2" },
      "target-volume": 4710,
      "solution-x": 10,
      radius: 10,
      height: 15,
    },
    {
      ...lesson31Examples[1].independent.graph,
      domain: [0, 12],
      range: [0, 8000],
      expectedPoints: [{ x: 10, y: 4710 }],
    },
  ),
  "3.2-8": exercise(
    lesson32Examples[3],
    String.raw`Solve $t^5+3t^4-54t^3=0$ by factoring. Enter the greatest common power of $t$. Give each linear factor of the remaining quadratic with a leading coefficient of 1. List the distinct real solutions in increasing order. Give the multiplicity of zero.`,
    {
      "common-power": { polynomial: "t^3" },
      "negative-root-factor": { polynomial: "t+9" },
      "positive-root-factor": { polynomial: "t-6" },
      "negative-root": -9,
      "zero-root": 0,
      "positive-root": 6,
      "zero-multiplicity": 3,
    },
  ),
  "3.2-9": quadraticForm("x^4+4x^2-60=0", "u^2+4u-60", -10, 6),
  "3.2-10": quadraticForm("x^4-5x^2-66=0", "u^2-5u-66", -6, 11),
};
