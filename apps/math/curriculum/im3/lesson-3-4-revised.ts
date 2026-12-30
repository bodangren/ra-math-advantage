import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

const polynomial = (expression: string) => ({ polynomial: expression });
const near = (value: number) => ({ value, tolerance: 1e-8 });

const polyField = (id: string, label: string, expression: string, hint?: string) => ({
  id,
  label,
  answer: polynomial(expression),
  ...(hint ? { hint } : {}),
});

const textField = (id: string, label: string, answer: string[], hint?: string) => ({
  id,
  label,
  answer,
  ...(hint ? { hint } : {}),
});

type SyntheticTable = {
  prefix: string;
  context?: string;
  value: number;
  coefficients: number[];
  products: number[];
  bottom: number[];
  inputLabels: string[];
  hint?: string;
};

function syntheticTable(problem: SyntheticTable) {
  const { prefix, context, value, coefficients, products, bottom, inputLabels, hint } = problem;
  const label = (name: string) => (context ? `${context}: ${name}` : name);
  const coefficientFields = coefficients.map((answer, index) => ({
    id: `${prefix}-coefficient-${index}`,
    label: label(`${inputLabels[index]} coefficient`),
    answer: near(answer),
  }));
  const productFields = products.map((answer, index) => ({
    id: `${prefix}-product-${index}`,
    label: label(`Product ${index + 1}`),
    answer: near(answer),
  }));
  const bottomFields = bottom.map((answer, index) => ({
    id: `${prefix}-bottom-${index}`,
    label: label(index === 0 ? "First bottom entry (bring down)" : `Bottom entry ${index + 1}`),
    answer: near(answer),
  }));
  const rootField = {
    id: `${prefix}-synthetic-value`,
    label: label("Synthetic value a"),
    answer: near(value),
    ...(hint ? { hint } : {}),
  };
  return {
    fields: [rootField, ...coefficientFields, ...productFields, ...bottomFields],
    table: {
      rows: [
        { input: label("Synthetic value"), fieldId: rootField.id },
        ...coefficientFields.map((field, index) => ({
          input: label(`${inputLabels[index]} coefficient`),
          fieldId: field.id,
        })),
        ...productFields.map((field, index) => ({
          input: label(`Multiply step ${index + 1}`),
          fieldId: field.id,
        })),
        ...bottomFields.map((field, index) => ({
          input: label(index === 0 ? "Bring down" : `Add step ${index}`),
          fieldId: field.id,
        })),
      ],
    },
  };
}

const labels = (variable: string, degree: number) =>
  Array.from({ length: degree + 1 }, (_, index) => {
    const power = degree - index;
    return power === 0 ? "constant" : power === 1 ? variable : `${variable}^${power}`;
  });

const kittenSteps = syntheticTable({
  prefix: "kitten",
  value: 9,
  coefficients: [0.009, 0.127, 0.377],
  products: [0.081, 1.872],
  bottom: [0.009, 0.208, 2.249],
  inputLabels: labels("x", 2),
  hint: "Use the kitten's age as the synthetic value. Bring down the leading coefficient first.",
});

const ad2008Steps = syntheticTable({
  prefix: "ad-2008",
  context: "2008",
  value: 8,
  coefficients: [0.01, 0.02, 1, 6],
  products: [0.08, 0.8, 14.4],
  bottom: [0.01, 0.1, 1.8, 20.4],
  inputLabels: labels("x", 3),
});

const ad2022Steps = syntheticTable({
  prefix: "ad-2022",
  context: "2022",
  value: 22,
  coefficients: [0.01, 0.02, 1, 6],
  products: [0.22, 5.28, 138.16],
  bottom: [0.01, 0.24, 6.28, 144.16],
  inputLabels: labels("x", 3),
});

const factorGuidedSteps = syntheticTable({
  prefix: "factor-guided",
  value: -2,
  coefficients: [1, 0, -3, 2],
  products: [-2, 4, -2],
  bottom: [1, -2, 1, 0],
  inputLabels: labels("x", 3),
  hint: "For the divisor x+2, use its zero as the synthetic value.",
});

const factorIndependentSteps = syntheticTable({
  prefix: "factor-independent",
  value: 1,
  coefficients: [2, 17, 23, -42],
  products: [2, 19, 42],
  bottom: [2, 19, 42, 0],
  inputLabels: labels("x", 3),
});

const checkSteps = syntheticTable({
  prefix: "check",
  value: 8,
  coefficients: [-6, 52, -27, -31],
  products: [-48, 32, 40],
  bottom: [-6, 4, 5, 9],
  inputLabels: labels("x", 3),
  hint: "Bring down −6. Multiply each new bottom entry by 8 before you add the next coefficient.",
});

const evaluateAtNegativeFive = syntheticTable({
  prefix: "at-negative-five",
  context: "f(−5)",
  value: -5,
  coefficients: [1, 0, -5, 2],
  products: [-5, 25, -100],
  bottom: [1, -5, 20, -98],
  inputLabels: labels("x", 3),
});

const evaluateAtTwo = syntheticTable({
  prefix: "at-two",
  context: "f(2)",
  value: 2,
  coefficients: [1, 0, -5, 2],
  products: [2, 4, -2],
  bottom: [1, 2, -1, 0],
  inputLabels: labels("x", 3),
});

export const lesson34Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Evaluate a polynomial by synthetic substitution",
    worked: String.raw`Use synthetic substitution to find $f(-3)$ for $f(x)=-2x^4+3x^2-15x+9$.

### Step 1. Write every coefficient, including a zero for the missing $x^3$ term.

The coefficients are $-2,0,3,-15,9$. Use $a=-3$.

### Step 2. Bring down the first coefficient, then multiply and add across the row.

$$
\begin{array}{r|rrrrr}
-3 & -2 & 0 & 3 & -15 & 9 \\
   &    & 6 & -18 & 45 & -90 \\
\hline
   & -2 & 6 & -15 & 30 & -81
\end{array}
$$

The last bottom entry is the remainder, $-81$. By the Remainder Theorem, $f(-3)=-81$.

### Step 3. Check by direct substitution.

$$\begin{aligned}
f(-3)&=-2(-3)^4+3(-3)^2-15(-3)+9\\
&=-162+27+45+9\\
&=-81
\end{aligned}$$

Both methods give $-81$.`,
    guided: {
      prompt: String.raw`Use synthetic substitution to find $f(8)$ for $f(x)=-6x^3+52x^2-27x-31$. Enter the synthetic value, all coefficients, each product, and each bottom entry. Identify the function value that equals the remainder. Check it by evaluating the three variable terms directly.`,
      fields: [
        ...checkSteps.fields,
        { id: "remainder-value", label: "Remainder and value of f(8)", answer: 9 },
        textField("remainder-meaning", "Function notation for the value equal to the remainder", ["f(8)"]),
        { id: "direct-cubic", label: "Cubic term at x = 8", answer: -3072 },
        { id: "direct-quadratic", label: "Quadratic term at x = 8", answer: 3328 },
        { id: "direct-linear", label: "Linear term at x = 8", answer: -216 },
      ],
      table: checkSteps.table,
    },
    independent: {
      prompt: String.raw`Use synthetic substitution to find $f(-5)$ and $f(2)$ for $f(x)=x^3-5x+2$. Include a coefficient for each power from 3 to 0. Check both results by evaluating the variable terms directly. For a synthetic input $a$, state the function value that equals the last bottom entry.`,
      fields: [
        ...evaluateAtNegativeFive.fields,
        { id: "f-negative-five", label: "Function value f(−5)", answer: -98 },
        { id: "direct-negative-cubic", label: "Cubic term at x = −5", answer: -125 },
        { id: "direct-negative-linear", label: "Linear term at x = −5", answer: 25 },
        ...evaluateAtTwo.fields,
        { id: "f-two", label: "Function value f(2)", answer: 0 },
        { id: "direct-two-cubic", label: "Cubic term at x = 2", answer: 8 },
        { id: "direct-two-linear", label: "Linear term at x = 2", answer: -10 },
        textField("remainder-rule", "Function notation for the last bottom entry at a", ["f(a)"]),
      ],
      table: {
        rows: [
          ...evaluateAtNegativeFive.table.rows,
          ...evaluateAtTwo.table.rows,
        ],
      },
    },
  },
  {
    number: 2,
    title: "Use a polynomial model to make a prediction",
    worked: String.raw`The total production of eggs in billions in the United States is modeled by $f(x)=0.007x^3-0.149x^2+1.534x+84.755$, where $x$ is years since 2000. Predict the production in 2025.

### Step 1. Find the input for 2025.

$$2025-2000=25$$

### Step 2. Use synthetic substitution with $a=25$.

$$
\begin{array}{r|rrrr}
25 & 0.007 & -0.149 & 1.534 & 84.755 \\
   &       & 0.175 & 0.65 & 54.6 \\
\hline
   & 0.007 & 0.026 & 2.184 & 139.355
\end{array}
$$

The last bottom entry is $f(25)$.

### Step 3. Interpret the value.

The model predicts approximately $139.355$ billion eggs in 2025.

To estimate the production in 1990, use $x=-10$. The model gives $f(-10)=47.515$ billion. This estimate extrapolates the model to a year before its starting year, so it assumes the same model remains valid there.`,
    guided: {
      prompt: String.raw`The ideal weight of a kitten in pounds is modeled by $f(x)=0.009x^2+0.127x+0.377$, where $x$ is age in weeks. Use synthetic substitution to find the ideal weight at 9 weeks. Enter the coefficients, products, and bottom row. Then report the value to the nearest tenth of a pound.`,
      fields: [
        ...kittenSteps.fields,
        { id: "kitten-exact", label: "Exact model value f(9), in pounds", answer: near(2.249) },
        { id: "kitten-rounded", label: "Ideal weight rounded to the nearest tenth, in pounds", answer: near(2.2) },
      ],
      table: kittenSteps.table,
    },
    independent: {
      prompt: String.raw`Online advertising revenue in the United States from 2000 to 2015 is modeled in billions of U.S. dollars by $y=0.01x^3+0.02x^2+x+6$, where $x$ is years since 2000. Use synthetic substitution to estimate the revenue in 2008 and predict the revenue in 2022. Enter both sets of calculations. Identify which prediction lies outside the model's fit period and give the name for that kind of prediction.`,
      fields: [
        ...ad2008Steps.fields,
        { id: "ad-revenue-2008", label: "Estimated 2008 revenue, in billions of dollars", answer: near(20.4) },
        ...ad2022Steps.fields,
        { id: "ad-revenue-2022", label: "Predicted 2022 revenue, in billions of dollars", answer: near(144.16) },
        { id: "ad-outside", label: "Year outside the model’s fit period", answer: 2022 },
        textField("ad-extrapolation", "Prediction type for the year outside the fit period", ["extrapolation", "extrapolated"]),
      ],
      table: {
        rows: [...ad2008Steps.table.rows, ...ad2022Steps.table.rows],
      },
    },
  },
  {
    number: 3,
    title: "Use the Factor Theorem to find remaining factors",
    worked: String.raw`Show that $x+8$ is a factor of $2x^3+15x^2-11x-24$. Then find the remaining factors.

### Step 1. Use the zero of the divisor as the synthetic value.

For $x+8=x-(-8)$, use $a=-8$. The coefficients are $2,15,-11,-24$.

### Step 2. Complete synthetic division.

$$
\begin{array}{r|rrrr}
-8 & 2 & 15 & -11 & -24 \\
   &   & -16 & 8 & 24 \\
\hline
   & 2 & -1 & -3 & 0
\end{array}
$$

The quotient is $2x^2-x-3$ and the remainder is $0$. By the Factor Theorem, $x+8$ is a factor.

### Step 3. Factor the quotient.

$$2x^2-x-3=(2x-3)(x+1)$$

Therefore,

$$\begin{aligned}
&2x^3+15x^2-11x-24\\
&=(x+8)(2x-3)(x+1)
\end{aligned}$$`,
    guided: {
      prompt: String.raw`Use synthetic division to test whether $x+2$ is a factor of $x^3-3x+2$. Enter the quotient and remainder. State if the divisor is a factor. If it is, factor the quotient and identify the multiplicity of its linear factor.`,
      fields: [
        ...factorGuidedSteps.fields,
        polyField("guided-quotient", "Expanded quotient", "x^2-2x+1", "Read the quotient from the bottom row without the final remainder."),
        { id: "guided-remainder", label: "Remainder", answer: 0 },
        textField("guided-factor-theorem", "Is x+2 a factor? Enter yes or no.", ["yes"]),
        polyField("guided-quotient-factor", "Linear factor of the quotient", "x-1"),
        { id: "guided-multiplicity", label: "Multiplicity of that factor", answer: 2 },
      ],
      table: factorGuidedSteps.table,
    },
    independent: {
      prompt: String.raw`Use synthetic division to test whether $x-1$ is a factor of $2x^3+17x^2+23x-42$. Enter the quotient and remainder. State if the divisor is a factor. If it is, factor the quotient into two linear factors with integer coefficients and positive leading coefficients.`,
      fields: [
        ...factorIndependentSteps.fields,
        polyField("independent-quotient", "Expanded quotient", "2x^2+19x+42"),
        { id: "independent-remainder", label: "Remainder", answer: 0 },
        textField("independent-factor-theorem", "Is x−1 a factor? Enter yes or no.", ["yes"]),
        polyField("independent-monic-factor", "Linear factor of the quotient with leading coefficient 1", "x+6"),
        polyField("independent-other-factor", "Other linear factor of the quotient", "2x+7"),
      ],
      table: factorIndependentSteps.table,
    },
  },
];
