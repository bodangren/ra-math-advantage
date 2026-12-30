import type { Lesson11Practice } from "../../lib/activities/lesson-1-1-practice";
import { lesson64Examples } from "./lesson-6-4-revised";
import { lesson65Examples } from "./lesson-6-5-revised";

type Extension = { after: number; practice: Lesson11Practice };
type Field = Lesson11Practice["fields"][number];
const field = (id: string, label: string, answer: Field["answer"]): Field => ({
  id,
  label,
  answer,
});

function logarithms(a: number, p: number, q: number, b: number, r: number, s: number): Extension {
  const left = `${p}ln(1/${a})-${q}ln(1/${a * a})`;
  const right = `${r}ln(1/${b})+${s}ln(${b})`;
  const u = `(1/${a})^${p}`;
  const v = `(1/${a * a})^${q}`;
  const w = `(1/${b})^${r}`;
  const z = `${b}^${s}`;
  const difference = `ln(${u})-ln(${v})`;
  const sum = `ln(${w})+ln(${z})`;
  const reversed = `ln(${z})+ln(${w})`;
  const quotient = a ** (2 * q - p);
  const product = s < r ? "1/" + b ** (r - s) : String(b ** (s - r));
  return {
    after: 3,
    practice: {
      prompt: `Write each expression as one natural logarithm.

- A. $${p}\\ln(1/${a})-${q}\\ln(1/${a * a})$
- B. $${r}\\ln(1/${b})+${s}\\ln(${b})$

Move the coefficients to exponents. Combine the logarithms. Keep the original bases and powers in these two steps. Then simplify the argument to an integer or a reduced fraction. Enter the result of each step. Use ln(...), ^ for a power and * for multiplication.`,
      fields: [
        field("independent-25-power", "A. Apply the power rule", [
          difference,
          left + "=" + difference,
        ]),
        field("independent-25-quotient", "A. Apply the quotient rule", [
          `ln(${u}/${v})`,
          `ln((${u})/(${v}))`,
        ]),
        field("independent-25-single-log", "A. Simplified natural logarithm", [
          `ln(${quotient})`,
          "ln" + quotient,
        ]),
        field("independent-26-power", "B. Apply the power rule", [
          sum,
          reversed,
          right + "=" + sum,
          right + "=" + reversed,
        ]),
        field("independent-26-product", "B. Apply the product rule", [
          `ln(${w}*${z})`,
          `ln(${z}*${w})`,
        ]),
        field("independent-26-single-log", "B. Simplified natural logarithm", [
          `ln(${product})`,
          ...(s >= r ? ["ln" + product] : []),
        ]),
      ],
    },
  };
}

function scores(
  a: number,
  end: number,
  duration: number,
  b: number,
  h: number,
  target: number,
): Extension {
  const k = Math.log(end / a) / duration;
  const decimal = k.toFixed(9);
  const logs = [`ln(${end}/${a})`, `ln(${end / a})`];
  const exact = logs.map((log) => log + "/" + duration);
  const models = [
    `${a}e^(${decimal}t)`,
    `${a}e^(${decimal}*t)`,
    ...logs.flatMap((log) => [
      `${a}e^((${log}/${duration})t)`,
      `${a}e^((${log}/${duration})*t)`,
      `${a}e^(${log}*t/${duration})`,
      `${a}e^(${log}/${duration}*t)`,
    ]),
  ];
  const opponents = [`${b}e^(${h}t)`, `${b}e^(${h}*t)`];
  const thresholds = [...exact, decimal].flatMap((rate) => [
    `ln(${a}/${b})/(${h}-${rate})`,
    `ln(${a / b})/(${h}-${rate})`,
    `ln(${b}/${a})/(${rate}-${h})`,
    `ln(1/${a / b})/(${rate}-${h})`,
  ]);
  const row = lesson65Examples[0].independent.fields;
  const score = (initial: number, rate: number, t: number) =>
    Number((initial * Math.exp(rate * t)).toFixed(3));
  return {
    after: 1,
    practice: {
      prompt: `Two scores in a fictional game grow continuously. Time t is in minutes. Score A follows $A(t)=${a}e^{kt}$ and reaches ${end} points after ${duration} minutes. Score B follows $B(t)=${b}e^{${h}t}$.

1. Use the known score to write an equation for k. Solve for k exactly. Give k to nine decimal places and write the model for A.
2. Set A equal to ${target} points. Find the time it reaches this target.
3. Find the times when B exceeds A. Compare the two expressions and isolate t in a strict inequality. Give the time cutoff. Check both scores at 30.9 and 31 minutes.

Use e^(...) for powers and ln(...) for logarithms. Write coefficients next to e. Use the exact logarithm quotient or the nine-place rate in expressions. Keep full precision in calculations. Round both times to four decimal places and the four check scores to three decimal places.`,
      fields: [
        field(
          row[0].id,
          `Equation using the score at ${duration} minutes`,
          [`${a}e^(${duration}k)`, `${a}e^(${duration}*k)`].flatMap((expr) => [
            end + "=" + expr,
            expr + "=" + end,
          ]),
        ),
        field(
          row[1].id,
          "Exact rate equation, k = ...",
          exact.map((value) => "k=" + value),
        ),
        field(row[2].id, "Rate k per minute to nine decimal places", {
          value: Number(decimal),
          tolerance: 5e-10,
        }),
        field(
          row[3].id,
          "Score model, A(t) = ...",
          models.map((model) => "A(t)=" + model),
        ),
        field(
          row[4].id,
          `Equation for A to reach ${target}`,
          models.flatMap((model) => [target + "=" + model, model + "=" + target]),
        ),
        field(
          row[5].id,
          "Time to target in minutes",
          Number((Math.log(target / a) / k).toFixed(4)),
        ),
        field(
          row[6].id,
          "Strict comparison of the two score expressions",
          models.flatMap((model) =>
            opponents.flatMap((other) => [other + ">" + model, model + "<" + other]),
          ),
        ),
        field(
          row[7].id,
          "Inequality for t with a logarithm quotient",
          thresholds.flatMap((t) => ["t>" + t, t + "<t"]),
        ),
        field(
          row[8].id,
          "Time cutoff in minutes for B to exceed A",
          Number((Math.log(a / b) / (h - k)).toFixed(4)),
        ),
        field(row[9].id, "Score A at 30.9 minutes", score(a, k, 30.9)),
        field(row[10].id, "Score B at 30.9 minutes", score(b, h, 30.9)),
        field(row[11].id, "Score A at 31 minutes", score(a, k, 31)),
        field(row[12].id, "Score B at 31 minutes", score(b, h, 31)),
      ],
    },
  };
}

const solve = lesson64Examples[3].independent.fields;
const decay = lesson65Examples[2].independent.fields;
const age = Math.round((-12 * Math.log(0.19)) / Math.log(2));
export const growthExtensions: Readonly<Record<string, Extension>> = {
  "6.4-8": logarithms(2, 3, 4, 3, 5, 3),
  "6.4-9": logarithms(5, 5, 3, 4, 3, 5),
  "6.4-10": {
    after: 4,
    practice: {
      prompt:
        "Solve $e^{5x}=72$. Take the natural logarithm of both sides and simplify. Isolate x. Use ln(...) in your exact answer. Round only the final value to four decimal places.",
      fields: [
        field(solve[0].id, "Simplified equation after taking natural logarithms", [
          "5x=ln(72)",
          "ln(72)=5x",
          "5x=ln72",
          "ln72=5x",
        ]),
        field(solve[1].id, "Exact solution, x = ...", [
          "x=ln(72)/5",
          "x=(ln(72))/5",
          "x=1/5*ln(72)",
          "x=ln72/5",
          "x=0.2ln(72)",
        ]),
        field(solve[2].id, "Value of x to four decimal places", 0.8553),
      ],
    },
  },
  "6.5-4": scores(60, 120, 8, 30, 0.10906, 400),
  "6.5-5": scores(75, 225, 20, 25, 0.09039, 350),
  "6.5-6": {
    after: 3,
    practice: {
      prompt:
        "A signal in a simulation has a half-life of 12 years. Its remaining fraction after t years is $e^{-kt}$, with $k=\\ln(2)/12$. The signal now has 19% of its initial strength. Find its age.\n\nWrite the percent as a decimal. Substitute the exact value of k in the decay equation and solve for t with natural logarithms. Use e^(...), ln(...) and * for multiplication. Give the age to the nearest year. Give the adjacent whole multiples of the half-life that bound the age. Substitute the rounded age to check the percent remaining. Round the percent to the nearest tenth.",
      fields: [
        field(
          decay[0].id,
          "Decay equation with k replaced",
          [
            "e^(-ln(2)*t/12)",
            "e^(-(ln(2)/12)*t)",
            "e^(-(ln(2)/12)t)",
            "e^((-ln(2)/12)*t)",
            "e^(-ln(2)/12*t)",
          ].flatMap((model) => ["0.19=" + model, model + "=0.19"]),
        ),
        field(decay[1].id, "Exact solution, t = ...", [
          "t=-12*ln(0.19)/ln(2)",
          "t=-12ln(0.19)/ln(2)",
          "t=12*ln(0.19)/(-ln(2))",
          "t=ln(0.19)/(-ln(2)/12)",
          "t=ln(0.19)/(-(ln(2)/12))",
          "t=-ln(0.19)/(ln(2)/12)",
          "t=ln(0.19)*12/(-ln(2))",
        ]),
        field(decay[2].id, "Age to the nearest year", age),
        field(decay[3].id, "Lower half-life bound in years", 24),
        field(decay[4].id, "Upper half-life bound in years", 36),
        {
          ...field(
            decay[5].id,
            "Percent remaining at the rounded age",
            Number((100 * 2 ** (-age / 12)).toFixed(1)),
          ),
          answerFormat: "percent",
        },
      ],
    },
  },
};
