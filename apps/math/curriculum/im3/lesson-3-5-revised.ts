import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

const polynomial = (expression: string) => ({ polynomial: expression });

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

type DescartesPractice = {
  prefix: string;
  positiveChanges: number;
  negativeChanges: number;
  positiveOptions: string;
  negativeOptions: string;
  rows: { positive: number; negative: number; nonreal: number }[];
  positiveHint?: string;
};

function descartesPractice(problem: DescartesPractice) {
  const fields = [
    { id: `${problem.prefix}-positive-changes`, label: "Sign changes in f(x): possible positive real zeros", answer: problem.positiveChanges },
    { id: `${problem.prefix}-negative-changes`, label: "Sign changes in f(−x): possible negative real zeros", answer: problem.negativeChanges },
    textField(`${problem.prefix}-positive-options`, "Possible numbers of positive real zeros", [problem.positiveOptions], problem.positiveHint),
    textField(`${problem.prefix}-negative-options`, "Possible numbers of negative real zeros", [problem.negativeOptions]),
    ...problem.rows.flatMap((row, index) => [
      { id: `${problem.prefix}-row-${index + 1}-positive`, label: `Row ${index + 1}: positive real zeros`, answer: row.positive },
      { id: `${problem.prefix}-row-${index + 1}-negative`, label: `Row ${index + 1}: negative real zeros`, answer: row.negative },
      { id: `${problem.prefix}-row-${index + 1}-nonreal`, label: `Row ${index + 1}: nonreal zeros`, answer: row.nonreal },
    ]),
  ];
  return {
    fields,
    table: {
      rows: problem.rows.flatMap((_, index) =>
        ["positive", "negative", "nonreal"].map((kind) => ({
          input: `Case ${index + 1}: ${kind} zeros`,
          fieldId: `${problem.prefix}-row-${index + 1}-${kind}`,
        })),
      ),
    },
  };
}

const checkDescartes = descartesPractice({
  prefix: "check",
  positiveChanges: 4,
  negativeChanges: 2,
  positiveOptions: "4,2,0",
  negativeOptions: "2,0",
  positiveHint: "For f(x), compare each pair of consecutive nonzero coefficients. Skip no terms unless the coefficient is zero.",
  rows: [
    { positive: 0, negative: 0, nonreal: 6 },
    { positive: 0, negative: 2, nonreal: 4 },
    { positive: 2, negative: 0, nonreal: 4 },
    { positive: 2, negative: 2, nonreal: 2 },
    { positive: 4, negative: 0, nonreal: 2 },
    { positive: 4, negative: 2, nonreal: 0 },
  ],
});

const independentDescartes = descartesPractice({
  prefix: "independent",
  positiveChanges: 2,
  negativeChanges: 2,
  positiveOptions: "2,0",
  negativeOptions: "2,0",
  rows: [
    { positive: 0, negative: 0, nonreal: 4 },
    { positive: 0, negative: 2, nonreal: 2 },
    { positive: 2, negative: 0, nonreal: 2 },
    { positive: 2, negative: 2, nonreal: 0 },
  ],
});

const near = (value: number) => ({ value, tolerance: 0.01 });

export function syntheticFields(prefix: string, value: number, coefficients: number[], products: number[], bottom: number[]) {
  const degree = coefficients.length - 1;
  const names = coefficients.map((_, index) => {
    const power = degree - index;
    return power === 0 ? "constant" : power === 1 ? "x" : `x^${power}`;
  });
  const fields = [
    { id: `${prefix}-value`, label: "Synthetic value", answer: near(value) },
    ...coefficients.map((answer, index) => ({ id: `${prefix}-coefficient-${index}`, label: `Coefficient of ${names[index]}`, answer: near(answer) })),
    ...products.map((answer, index) => ({ id: `${prefix}-product-${index}`, label: `Product ${index + 1}: synthetic value times the previous bottom entry`, answer: near(answer) })),
    ...bottom.map((answer, index) => ({ id: `${prefix}-bottom-${index}`, label: index === 0 ? "First bottom entry (bring down)" : `Bottom entry ${index + 1}`, answer: near(answer) })),
  ];
  const table = {
    rows: [
      { input: "Synthetic value", fieldId: `${prefix}-value` },
      ...coefficients.map((_, index) => ({ input: `Input coefficient ${index + 1}`, fieldId: `${prefix}-coefficient-${index}` })),
      ...products.map((_, index) => ({ input: `Multiply step ${index + 1}`, fieldId: `${prefix}-product-${index}` })),
      ...bottom.map((_, index) => ({ input: index === 0 ? "Bring down" : `Add step ${index}`, fieldId: `${prefix}-bottom-${index}` })),
    ],
  };
  return { fields, table };
}

const cubicGuided = syntheticFields("guided-cubic", -4, [1, -1, -16, -4, -80], [-4, 20, -16, 80], [1, -5, 4, -20, 0]);
const cubicIndependent = syntheticFields("independent-cubic", 2, [1, -6, 13, -10], [2, -8, 10], [1, -4, 5, 0]);

export const lesson35Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Find the number and type of roots",
    worked: String.raw`Solve $x^4+49x^2=0$. State the number and type of roots.

### Step 1. Factor out the greatest common factor.

$$x^4+49x^2=x^2(x^2+49)=0$$

### Step 2. Use the Zero Product Property.

$$x^2=0\quad\text{or}\quad x^2+49=0$$

From $x^2=0$, $x=0$ with multiplicity 2. From $x^2+49=0$:

$$x^2=-49\qquad x=\pm\sqrt{-49}=\pm7i$$

### Step 3. Count the roots and state their types.

The degree is 4, so the equation has 4 roots counting multiplicity. The distinct roots are $0$, $7i$, and $-7i$. The root $0$ is real with multiplicity 2. The roots $7i$ and $-7i$ are nonreal, each with multiplicity 1.`,
    guided: {
      prompt: String.raw`Solve $x^5+4x^3=0$. Factor the polynomial, find each real and nonreal root, and state each multiplicity. Report the number of distinct roots and the total number of roots counting multiplicity.`,
      fields: [
        polyField("guided-common-factor", "Greatest common factor", "x^3", "Find the smaller power of x that appears in both terms."),
        polyField("guided-quadratic-factor", "Remaining quadratic factor", "x^2+4"),
        { id: "guided-real-root", label: "Real root", answer: 0 },
        { id: "guided-imaginary-magnitude", label: "Positive coefficient of i in the nonreal pair", answer: 2 },
        { id: "guided-zero-multiplicity", label: "Multiplicity of the real root", answer: 3 },
        { id: "guided-imaginary-multiplicity", label: "Multiplicity of each nonreal root", answer: 1 },
        { id: "guided-distinct-count", label: "Number of distinct roots", answer: 3 },
        { id: "guided-total-count", label: "Number of roots counting multiplicity", answer: 5 },
        { id: "guided-real-count", label: "Number of real roots counting multiplicity", answer: 3 },
        { id: "guided-nonreal-count", label: "Number of nonreal roots counting multiplicity", answer: 2 },
      ],
    },
    independent: {
      prompt: String.raw`Solve $x^5+2x^3+x=0$. Factor the polynomial completely over the real numbers. Enter each real and nonreal root and its multiplicity. Report the number of distinct roots and count the real and nonreal roots with multiplicity.`,
      fields: [
        polyField("independent-linear", "Linear factor", "x"),
        polyField("independent-quadratic", "Quadratic factor", "x^2+1"),
        { id: "independent-quadratic-multiplicity", label: "Number of times the quadratic factor occurs", answer: 2 },
        { id: "independent-real-root", label: "Real root", answer: 0 },
        { id: "independent-imaginary-magnitude", label: "Positive coefficient of i in the nonreal pair", answer: 1 },
        { id: "independent-zero-multiplicity", label: "Multiplicity of the real root", answer: 1 },
        { id: "independent-imaginary-multiplicity", label: "Multiplicity of each nonreal root", answer: 2 },
        { id: "independent-distinct-count", label: "Number of distinct roots", answer: 3 },
        { id: "independent-total-count", label: "Number of roots counting multiplicity", answer: 5 },
        { id: "independent-real-count", label: "Number of real roots counting multiplicity", answer: 1 },
        { id: "independent-nonreal-count", label: "Number of nonreal roots counting multiplicity", answer: 4 },
      ],
    },
  },
  {
    number: 2,
    title: "Use Descartes’ Rule of Signs to count possible roots",
    worked: String.raw`State the possible numbers of positive real zeros, negative real zeros, and nonreal zeros of $f(x)=x^5-2x^4-x^3+6x^2-5x+10$.

### Step 1. Count sign changes in f(x).

The coefficient signs are $+,-,-,+,-,+$. The changes are $+\to-$, $-\to+$, $+\to-$, and $-\to+$. There are 4 changes, so the possible positive real zero counts are 4, 2, or 0.

### Step 2. Count sign changes in f(−x).

$$f(-x)=-x^5-2x^4+x^3+6x^2+5x+10$$

The coefficient signs are $-,-,+,+,+,+$. There is 1 change, so there is exactly 1 negative real zero.

### Step 3. Use the degree to find possible nonreal zero counts.

The polynomial has degree 5, so the positive, negative, and nonreal zero counts must total 5.

| Positive | Negative | Nonreal |
| ---: | ---: | ---: |
| 0 | 1 | 4 |
| 2 | 1 | 2 |
| 4 | 1 | 0 |

These are the possible counts.`,
    guided: {
      prompt: String.raw`Use Descartes’ Rule of Signs for $f(x)=3x^6-x^5+2x^4+x^3-3x^2+13x+1$. Enter the signs, with commas between them, and the sign-change counts for $f(x)$ and $f(-x)$. List possible counts of positive or negative roots from largest to smallest, with commas between numbers. Fill the table with all combinations. Order its rows by positive roots, then by negative roots, from smallest to largest.`,
      fields: [
        textField("check-f-signs", "Signs of the nonzero coefficients in f(x)", ["+,-,+,+,-,+,+"], "Ignore zero coefficients, if any."),
        textField("check-negative-signs", "Signs of the nonzero coefficients in f(−x)", ["+,+,+,-,-,-,+"], "Substitute −x for x before counting signs."),
        ...checkDescartes.fields,
      ],
      table: checkDescartes.table,
    },
    independent: {
      prompt: String.raw`Use Descartes’ Rule of Signs for $f(x)=x^4-x^3-5x^2+6x+1$. Enter the signs, with commas between them, and the sign-change counts for $f(x)$ and $f(-x)$. List possible counts of positive or negative roots from largest to smallest, with commas between numbers. Fill the table with all combinations. Order its rows by positive roots, then by negative roots, from smallest to largest.`,
      fields: [
        textField("independent-f-signs", "Signs of the nonzero coefficients in f(x)", ["+,-,-,+,+"]),
        textField("independent-negative-signs", "Signs of the nonzero coefficients in f(−x)", ["+,+,-,-,+"]),
        ...independentDescartes.fields,
      ],
      table: independentDescartes.table,
    },
  },
  {
    number: 3,
    title: "Find polynomial zeros and sketch the graph",
    worked: String.raw`Find all zeros of $f(x)=x^3+x^2-7x-15$. Use synthetic substitution. Then use the zeros and the table values to sketch a rough graph.

### Step 1. Use Descartes’ Rule of Signs to identify possible real zeros.

The signs in $f(x)$ are $+,+,-,-$, so there is one positive real zero. The signs in $f(-x)=-x^3+x^2+7x-15$ are $-,+,+,-$, so there are two or zero negative real zeros. The polynomial has degree 3.

### Step 2. Test possible rational zeros.

Use $x=3$:

$$
\begin{array}{r|rrrr}
3&1&1&-7&-15\\
 & &3&12&15\\ \hline
 &1&4&5&0
\end{array}
$$

The remainder is 0. Thus, $x=3$ is a zero and the quotient is $x^2+4x+5$.

### Step 3. Find the remaining zeros.

$$x^2+4x+5=0$$

$$x=\frac{-4\pm\sqrt{16-20}}{2}=-2\pm i$$

The zeros are $3$, $-2+i$, and $-2-i$. Only $3$ is real, so the graph crosses the x-axis only at $(3,0)$.

### Step 4. Use the degree and leading coefficient for end behavior.

This is an odd-degree polynomial with a positive leading coefficient. As $x\to-\infty$, $f(x)\to-\infty$. As $x\to\infty$, $f(x)\to\infty$.

### Step 5. Evaluate the polynomial at selected inputs and plot the points.

| $x$ | $f(x)$ |
| ---: | ---: |
| −3 | −12 |
| −2 | −5 |
| −1 | −8 |
| 0 | −15 |
| 1 | −20 |
| 2 | −17 |
| 3 | 0 |
| 4 | 37 |

Use these points, the real x-intercept, and the end behavior to sketch the graph.`,
    workedGraph: {
      domain: [-4, 5],
      range: [-24, 44],
      coordinateEntry: true,
      functions: [{ expression: "x^3+x^2-7*x-15", color: "#12665a" }],
      points: [
        { x: -3, y: -12, label: true }, { x: -2, y: -5, label: true },
        { x: -1, y: -8, label: true }, { x: 0, y: -15, label: true },
        { x: 1, y: -20, label: true }, { x: 2, y: -17, label: true },
        { x: 3, y: 0, label: true }, { x: 4, y: 37, label: true },
      ],
      instruction: "Use the table points, x-intercept, and end behavior to sketch the curve.",
    },
    guided: {
      prompt: String.raw`Find all zeros of $f(x)=x^4-x^3-16x^2-4x-80$. Use synthetic substitution to test $-4$. Factor the resulting quotient. Find the remaining zeros and state the end behavior. Then graph the function and mark every real x-intercept.`,
      fields: [
        ...cubicGuided.fields,
        polyField("guided-function", "Polynomial function to graph", "x^4-x^3-16x^2-4x-80", "Use the original function for the graph. The quotient gives the remaining zeros."),
        polyField("guided-quotient", "Quotient after synthetic substitution", "x^3-5x^2+4x-20"),
        polyField("guided-linear-factor", "Linear factor of the quotient", "x-5"),
        polyField("guided-quadratic-factor", "Quadratic factor of the quotient", "x^2+4"),
        textField("guided-real-roots", "Real zeros", ["-4,5", "5,-4"]),
        textField("guided-nonreal-roots", "Nonreal zeros", ["2i,-2i", "-2i,2i"]),
        textField("guided-left-end", "Left end behavior. Enter positive infinity or negative infinity.", ["positive infinity", "+∞", "∞"]),
        textField("guided-right-end", "Right end behavior. Enter positive infinity or negative infinity.", ["positive infinity", "+∞", "∞"]),
      ],
      table: cubicGuided.table,
      graph: {
        domain: [-7, 7], range: [-180, 180],
        functionFields: ["guided-function"], findIntersections: true,
        expectedPoints: [{ x: -4, y: 0 }, { x: 5, y: 0 }],
        instruction: "Graph the function you entered. Mark both real x-intercepts.",
      },
    },
    independent: {
      prompt: String.raw`Find all zeros of $f(x)=x^3-6x^2+13x-10$. Use synthetic substitution to find a rational zero. Use the resulting quotient to find the remaining zeros. Graph the function, mark every real x-intercept, and state the end behavior.`,
      fields: [
        ...cubicIndependent.fields,
        polyField("independent-function", "Polynomial function to graph", "x^3-6x^2+13x-10"),
        polyField("independent-quotient", "Quotient after synthetic substitution", "x^2-4x+5"),
        polyField("independent-linear-factor", "Linear factor from the rational zero", "x-2"),
        { id: "independent-real", label: "Real zero", answer: 2 },
        { id: "independent-complex-real", label: "Real part of each nonreal zero", answer: 2 },
        { id: "independent-complex-imaginary", label: "Positive coefficient of i in the nonreal pair", answer: 1 },
        textField("independent-left-end", "Left end behavior. Enter positive infinity or negative infinity.", ["negative infinity", "-∞"]),
        textField("independent-right-end", "Right end behavior. Enter positive infinity or negative infinity.", ["positive infinity", "+∞", "∞"]),
      ],
      table: cubicIndependent.table,
      graph: {
        domain: [-1, 7], range: [-48, 48],
        functionFields: ["independent-function"], findIntersections: true,
        expectedPoints: [{ x: 2, y: 0 }],
        instruction: "Graph the function you entered. Mark its real x-intercept.",
      },
    },
  },
  {
    number: 4,
    title: "Write a polynomial from a graph",
    worked: String.raw`Write a polynomial function represented by a graph with x-intercepts at $-4$, $-2$, and $1$, and y-intercept $-8$.

### Step 1. Use the x-intercepts to write the factors.

$$y=a(x+4)(x+2)(x-1)$$

### Step 2. Use the y-intercept to find the scale factor.

Substitute $x=0$ and $y=-8$:

$$-8=a(4)(2)(-1)=-8a$$

Thus, $a=1$.

### Step 3. Expand the factors.

$$\begin{aligned}
y&=(x+4)(x+2)(x-1)\\
 &=(x^2+6x+8)(x-1)\\
 &=x^3+5x^2+2x-8
\end{aligned}$$

One polynomial represented by the graph is $y=x^3+5x^2+2x-8$.`,
    workedGraph: {
      domain: [-6, 4], range: [-90, 90], coordinateEntry: true,
      functions: [{ expression: "x^3+5*x^2+2*x-8", color: "#12665a" }],
      points: [{ x: -4, y: 0, label: true }, { x: -2, y: 0, label: true }, { x: 1, y: 0, label: true }, { x: 0, y: -8, label: true }],
      instruction: "Read the x-intercepts and y-intercept from the graph.",
    },
    guided: {
      prompt: String.raw`Use the supplied graph to write a polynomial of least degree that fits it. Read the x-intercepts and y-intercept. Write the factored model with a scale factor, use the y-intercept to find that factor, and expand your result.`,
      fields: [
        textField("guided-intercepts", "x-intercepts in increasing order, separated by commas", ["-8,-2,4"], "Each crossing at x=r gives a factor x−r."),
        { id: "guided-y-intercept", label: "y-intercept", answer: -64 },
        { id: "guided-scale", label: "Scale factor a", answer: 1 },
        polyField("guided-first-factor", "Linear factor for the smallest zero", "x+8"),
        polyField("guided-second-factor", "Linear factor for the middle zero", "x+2"),
        polyField("guided-third-factor", "Linear factor for the largest zero", "x-4"),
        polyField("guided-expanded", "Expanded polynomial", "x^3+6x^2-24x-64"),
      ],
      graph: {
        domain: [-10, 7], range: [-90, 90], coordinateEntry: true,
        functions: [{ expression: "x^3+6*x^2-24*x-64", color: "#12665a" }],
        points: [{ x: 0, y: -64, label: true }],
        instruction: "Read the intercepts from the supplied curve. Build the polynomial from those intercepts.",
      },
    },
    independent: {
      prompt: String.raw`Use the supplied graph to write a polynomial of least degree that fits it. Read all three x-intercepts and the y-intercept. Write the factored model with a scale factor, find the factor, and expand the polynomial.`,
      fields: [
        textField("independent-intercepts", "x-intercepts in increasing order, separated by commas", ["-2,1,3"]),
        { id: "independent-y-intercept", label: "y-intercept", answer: 6 },
        { id: "independent-scale", label: "Scale factor a", answer: 1 },
        polyField("independent-first-factor", "Linear factor for the smallest zero", "x+2"),
        polyField("independent-second-factor", "Linear factor for the middle zero", "x-1"),
        polyField("independent-third-factor", "Linear factor for the largest zero", "x-3"),
        polyField("independent-expanded", "Expanded polynomial", "x^3-2x^2-5x+6"),
      ],
      graph: {
        domain: [-4, 5], range: [-25, 25], coordinateEntry: true,
        functions: [{ expression: "x^3-2*x^2-5*x+6", color: "#12665a" }],
        points: [{ x: 0, y: 6, label: true }],
        instruction: "Read the intercepts from the supplied curve. Build the polynomial from those intercepts.",
      },
    },
  },
  {
    number: 5,
    title: "Choose a reasonable model from its zeros",
    worked: String.raw`A publisher plans to sell a special book. The profit is zero when the price is 5 or 40 dollars. Write a polynomial model. Compare it with its reflection across the x-axis and use the graphs to choose a reasonable profit model.

### Step 1. Use the break-even prices to write both models.

$$y_1=(x-5)(x-40)=x^2-45x+200$$

$$y_2=-(x-5)(x-40)=-x^2+45x-200$$

### Step 2. Graph each model and compare its sign between the zeros.`,
    workedGraph: {
      domain: [0, 45], range: [-400, 300], axisLabels: ["Book price (dollars)", "Profit (thousands of dollars)"], coordinateEntry: true,
      functions: [
        { expression: "x^2-45*x+200", color: "#12665a" },
        { expression: "-x^2+45*x-200", color: "#b54708" },
      ],
      points: [{ x: 5, y: 0, label: true }, { x: 40, y: 0, label: true }],
      instruction: "Compare the upward-opening graph with its downward-opening reflection.",
    },
    workedAfterGraph: String.raw`For $5<x<40$, $(x-5)$ is positive and $(x-40)$ is negative. Thus, $y_1$ is negative and $y_2$ is positive between the break-even prices.

### Step 3. Choose the model that fits the context.

The reflected model $y=-x^2+45x-200$ gives positive profit between the break-even prices. The original model predicts profit at a price of zero dollars, even though the publisher collects no revenue. This makes the reflected model more reasonable.`,
    guided: {
      prompt: String.raw`A company's profit is zero in 2012 and 2017. Assume it makes a profit in 2014. Let $x$ be years since 2010. Enter both quadratic models in expanded form and graph them. Use leading coefficient 1 for the first model and reflect it across the x-axis for the second. Mark both break-even points. Compare the model values in 2014 and give the interval that predicts positive profit.`,
      fields: [
        polyField("guided-original-model", "Model with positive leading coefficient", "x^2-9x+14", "Use the two years as zeros. Multiply the factors for one model, then reflect it across the x-axis."),
        polyField("guided-reflected-model", "Reflected model", "-x^2+9x-14"),
        { id: "guided-break-even-first", label: "First break-even year since 2010", answer: 2 },
        { id: "guided-break-even-second", label: "Second break-even year since 2010", answer: 7 },
        { id: "guided-original-check", label: "Value of the first model in 2014", answer: -6 },
        { id: "guided-reflected-check", label: "Value of the reflected model in 2014", answer: 6 },
        textField("guided-positive-interval", "Years since 2010 with positive profit, as an inequality or interval", ["2<x<7", "(2,7)"]),
        textField("guided-reason", "Which model fits the positive profit? Enter first or reflected.", ["reflected"]),
      ],
      graph: {
        domain: [-1, 10], range: [-25, 25], axisLabels: ["Years since 2010", "Profit (thousands of dollars)"],
        functionFields: ["guided-original-model", "guided-reflected-model"], findIntersections: true,
        expectedPoints: [{ x: 2, y: 0 }, { x: 7, y: 0 }],
        instruction: "Compare the upward-opening and downward-opening graphs between the break-even years.",
      },
    },
    independent: {
      prompt: String.raw`A small shop's profit is zero when it charges 6 or 30 dollars for an item. The shop loses money at a price of zero dollars. Enter and graph a quadratic with leading coefficient 1 and its reflection across the x-axis. Use expanded form for both. Mark the break-even points. Use the graphs and their values at zero to choose a model. Give the interval of prices with positive profit.`,
      fields: [
        polyField("independent-original-model", "Model with positive leading coefficient", "x^2-36x+180"),
        polyField("independent-reflected-model", "Reflected model", "-x^2+36x-180"),
        { id: "independent-original-check", label: "Amount from the first model at a price of zero dollars", answer: 180 },
        { id: "independent-reflected-check", label: "Amount from the reflected model at a price of zero dollars", answer: -180 },
        textField("independent-positive-interval", "Price interval with positive profit, as an inequality or interval", ["6<x<30", "(6,30)"]),
        textField("independent-reason", "Which model fits the loss at zero? Enter first or reflected.", ["reflected"]),
      ],
      graph: {
        domain: [0, 36], range: [-400, 400], axisLabels: ["Price (dollars)", "Profit (dollars)"],
        functionFields: ["independent-original-model", "independent-reflected-model"], findIntersections: true,
        expectedPoints: [{ x: 6, y: 0 }, { x: 30, y: 0 }],
        instruction: "Compare the upward-opening and downward-opening graphs between the break-even prices.",
      },
    },
  },
];
