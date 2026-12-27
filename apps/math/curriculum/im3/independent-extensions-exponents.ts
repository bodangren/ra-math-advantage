import type { Lesson11Practice } from "../../lib/activities/lesson-1-1-practice";
import { lesson52Examples } from "./lesson-5-2-revised";

type Field = Lesson11Practice["fields"][number];
const field = (id: string, label: string, answer: Field["answer"]): Field => ({
  id,
  label,
  answer,
});

function battery(start: number, loss: number, target: number) {
  const factor = (100 - loss) / 100;
  const crossing = Math.log(target / start) / Math.log(factor);
  const x = Number(crossing.toFixed(2));
  return {
    after: 2,
    practice: {
      prompt: `A sensor runs for ${start} hours on a full charge when new. Its run time decreases by ${loss}% each year. Use exponential decay for all real times x ≥ 0. Enter the model as an expression in x. Graph it with the target of ${target} hours. Mark the intersection. Give its coordinates to the nearest hundredth. Check the run times after 3 and 4 years to the nearest hundredth. Give the time to reach the target to the nearest tenth of a year.`,
      fields: [
        field("model", "Run time in hours after x years", [
          `${start}(${factor})^x`,
          `${start}*${factor}^x`,
        ]),
        field("target", "Target run time in hours", target),
        field("crossing-x", "Intersection time in years", x),
        field("crossing-y", "Intersection run time in hours", target),
        field("b3", "Run time after 3 years in hours", {
          value: start * factor ** 3,
          tolerance: 0.005,
        }),
        field("b4", "Run time after 4 years in hours", {
          value: start * factor ** 4,
          tolerance: 0.005,
        }),
        field("years", "Time to the nearest tenth of a year", Number(crossing.toFixed(1))),
      ],
      table: lesson52Examples[1].independent.table,
      graph: {
        domain: [0, 8] as [number, number],
        range: [0, start + 2] as [number, number],
        axisLabels: ["Time (years)", "Run time (hours)"] as [string, string],
        exponentialFunctions: [{ fieldId: "model", variable: "x" as const }],
        horizontalTargetField: "target",
        findIntersections: true,
        expectedPoints: [{ x, y: target }],
        instruction: "Graph the model and the horizontal target. Mark their intersection.",
      },
    },
  };
}

function deposit(p: number, r: number, frequency: string, n: number, t: number) {
  const percent = Number((100 * r).toFixed(2));
  const rate = r / n;
  const amount = Number((p * (1 + r / n) ** (n * t)).toFixed(2));
  const substitution = [
    `${p}(1+${r}/${n})^(${n}*${t})`,
    `${p}(1+${r}/${n})^${n * t}`,
    `${p}(1+${rate})^${n * t}`,
    `${p}(${1 + rate})^${n * t}`,
  ];
  return {
    after: 3,
    practice: {
      prompt: `A deposit of ${p} dollars earns ${percent}% annual interest compounded ${frequency} for ${t} years. There are no other transactions. Identify the principal, annual rate, periods per year and time. Calculate the rate per period and total number of periods. Enter the expression for the balance before you evaluate it. Round only the final balance to the nearest cent.`,
      fields: [
        field("independent-P", "Principal P in dollars", p),
        field("independent-r", "Annual rate r as a decimal", r),
        field("independent-n", "Compounding periods per year n", n),
        field("independent-t", "Time t in years", t),
        field("independent-periodic-rate", "Rate per period as a decimal", rate),
        field("independent-total-periods", "Total number of periods", n * t),
        field(
          "independent-substitution",
          "Balance expression",
          substitution.flatMap((expr) => [expr, "A=" + expr]),
        ),
        field("independent-balance", "Balance to the nearest cent", amount),
      ],
    },
  };
}

export const exponentExtensions: Readonly<
  Record<string, { after: number; practice: Lesson11Practice }>
> = {
  "5.2-5": battery(18, 25, 7),
  "5.2-6": battery(14, 20, 6),
  "5.2-7": deposit(3400, 0.048, "monthly", 12, 7),
  "5.2-8": deposit(1850, 0.056, "twice a year", 2, 9),
  "5.2-9": {
    after: 4,
    practice: {
      prompt: String.raw`Solve $\left(\frac18\right)^{2x+5}\le 4^{x-\frac12}$. Write both bases as powers of 2. Expand the exponents and compare them. Collect the variable terms on one side. Give the solution as an inequality and an interval. Use ^ for powers.`,
      fields: [
        field("independent-rewrite", "Inequality with both bases written as powers of 2", [
          "(2^-3)^(2x+5)<=(2^2)^(x-1/2)",
          "(2^(-3))^(2x+5)<=(2^2)^(x-1/2)",
          "2^(-3(2x+5))<=2^(2(x-1/2))",
          "(2^-3)^(2x+5)<=(2^2)^(x-0.5)",
        ]),
        field("independent-powers", "Inequality with expanded exponents", ["2^(-6x-15)<=2^(2x-1)"]),
        field("independent-exponents", "Comparison of the exponents", [
          "-6x-15<=2x-1",
          "2x-1>=-6x-15",
        ]),
        field("independent-negative-step", "Inequality with like terms collected", [
          "-8x<=14",
          "14>=-8x",
          "8x>=-14",
          "-14<=8x",
        ]),
        field("independent-solution", "Solution inequality", [
          "x>=-7/4",
          "x>=-1.75",
          "-7/4<=x",
          "-1.75<=x",
        ]),
        field("independent-interval", "Solution interval", [
          "[-7/4,infinity)",
          "[-1.75,infinity)",
          "[-7/4,+infinity)",
          "[-1.75,+infinity)",
        ]),
      ],
    },
  },
  "5.3-5": {
    after: 1,
    practice: {
      prompt: String.raw`Simplify $e^{14}e^{-8}$, $(-2e^{5x})^3$ and $\frac{-45e^{12}}{5e^4}$. For each expression, give the coefficient, show the exponent calculation as an equation and write the exact result. Use ^ for powers.`,
      fields: [
        field("independent-3-coefficient", "Product coefficient", 1),
        field("independent-3-exponents", "Product exponent calculation", [
          "14+(-8)=6",
          "14-8=6",
          "-8+14=6",
        ]),
        field("independent-3-answer", "Exact product", ["e^6", "e^(6)"]),
        field("independent-5-coefficient", "Coefficient after cubing", -8),
        field("independent-5-exponents", "Exponent calculation for the cube", [
          "5x*3=15x",
          "5x(3)=15x",
          "3*5x=15x",
          "3(5x)=15x",
        ]),
        field("independent-5-answer", "Exact cube", ["-8e^(15x)", "-8*e^(15x)"]),
        field("independent-9-coefficient", "Quotient coefficient", -9),
        field("independent-9-exponents", "Quotient exponent calculation", ["12-4=8"]),
        field("independent-9-answer", "Exact quotient", ["-9e^8", "-9*e^8", "-9e^(8)"]),
      ],
    },
  },
  "5.3-6": {
    after: 1,
    practice: {
      prompt: String.raw`Simplify $e^{17}e^{-6}$, $(4e^{3x})^2$ and $\frac{-42e^{14}}{7e^5}$. For each expression, give the coefficient, show the exponent calculation as an equation and write the exact result. Use ^ for powers.`,
      fields: [
        field("independent-3-coefficient", "Product coefficient", 1),
        field("independent-3-exponents", "Product exponent calculation", [
          "17+(-6)=11",
          "17-6=11",
          "-6+17=11",
        ]),
        field("independent-3-answer", "Exact product", ["e^11", "e^(11)"]),
        field("independent-5-coefficient", "Coefficient after squaring", 16),
        field("independent-5-exponents", "Exponent calculation for the square", [
          "3x*2=6x",
          "3x(2)=6x",
          "2*3x=6x",
          "2(3x)=6x",
        ]),
        field("independent-5-answer", "Exact square", ["16e^(6x)", "16*e^(6x)"]),
        field("independent-9-coefficient", "Quotient coefficient", -6),
        field("independent-9-exponents", "Quotient exponent calculation", ["14-5=9"]),
        field("independent-9-answer", "Exact quotient", ["-6e^9", "-6*e^9", "-6e^(9)"]),
      ],
    },
  },
};
