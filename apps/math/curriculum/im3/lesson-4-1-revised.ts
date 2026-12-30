import { rayField } from "./ray-field";
import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

const polynomial = (expression: string) => ({ polynomial: expression });

const polyField = (id: string, label: string, expression: string, hint?: string) => ({
  id,
  label,
  answer: polynomial(expression),
  ...(hint ? { hint } : {}),
});

const textField = (id: string, label: string, answers: string[], hint?: string) => ({
  id,
  label,
  answer: answers,
  ...(hint ? { hint } : {}),
});

const near = (value: number, tolerance = 1e-8) => ({ value, tolerance });

const allReals = ["all real numbers", "all reals", "R", "ℝ", "(-infinity,infinity)", "(-infinity,+infinity)", "(-inf,inf)", "(-inf,+inf)"];

type Pair = [number, number];

function setAnswers(value: string) {
  return value === "∅" ? ["∅", "{}", "empty set"] : [value];
}

function orderedCompositionPractice(
  prefix: string,
  f: Pair[],
  g: Pair[],
  fg: Pair[],
  gf: Pair[],
  fgDomain: string,
  fgRange: string,
  gfDomain: string,
  gfRange: string,
) {
  const fgMap = new Map(fg);
  const gfMap = new Map(gf);
  const fields: { id: string; label: string; answer: number | string | string[] }[] = [];
  const rows: { input: string; fieldId: string }[] = [];

  g.forEach(([input, middle], index) => {
    const firstId = `${prefix}-fg-first-${index + 1}`;
    const secondId = `${prefix}-fg-second-${index + 1}`;
    fields.push(
      { id: firstId, label: `First lookup for f∘g at input ${input}: find g(${input})`, answer: middle },
      { id: secondId, label: `Second lookup for f∘g at input ${input}: use the result in f`, answer: fgMap.get(input) ?? "undefined" },
    );
    rows.push({ input: `First lookup: g(${input})`, fieldId: firstId }, { input: `Then find f(g(${input}))`, fieldId: secondId });
  });
  f.forEach(([input, middle], index) => {
    const firstId = `${prefix}-gf-first-${index + 1}`;
    const secondId = `${prefix}-gf-second-${index + 1}`;
    fields.push(
      { id: firstId, label: `First lookup for g∘f at input ${input}: find f(${input})`, answer: middle },
      { id: secondId, label: `Second lookup for g∘f at input ${input}: use the result in g`, answer: gfMap.get(input) ?? "undefined" },
    );
    rows.push({ input: `First lookup: f(${input})`, fieldId: firstId }, { input: `Then find g(f(${input}))`, fieldId: secondId });
  });

  fields.push(
    textField(`${prefix}-fg-pairs`, "Ordered pairs for f∘g, in increasing input order", setAnswers(fg.length ? formatPairs(fg) : "∅")),
    textField(`${prefix}-fg-domain`, "Domain of f∘g", setAnswers(fgDomain)),
    textField(`${prefix}-fg-range`, "Range of f∘g", setAnswers(fgRange)),
    textField(`${prefix}-gf-pairs`, "Ordered pairs for g∘f, in increasing input order", setAnswers(gf.length ? formatPairs(gf) : "∅")),
    textField(`${prefix}-gf-domain`, "Domain of g∘f", setAnswers(gfDomain)),
    textField(`${prefix}-gf-range`, "Range of g∘f", setAnswers(gfRange)),
  );

  return { fields, table: { rows } };
}

function formatPairs(pairs: Pair[]) {
  return `{${[...pairs].sort(([x], [y]) => x - y).map(([x, y]) => `(${x}, ${y})`).join(", ")}}`;
}

const guidedPairs = orderedCompositionPractice(
  "guided-pairs",
  [[-7, 0], [4, 5], [8, 12], [-3, 6]],
  [[6, 8], [-12, -5], [0, 5], [5, 1]],
  [[6, 12]],
  [[-7, 5], [4, 1], [-3, 8]],
  "{6}", "{12}", "{-7, -3, 4}", "{1, 5, 8}",
);

const independentPairs = orderedCompositionPractice(
  "independent-pairs",
  [[-4, -14], [0, -6], [-6, -18], [2, -2]],
  [[-6, 1], [-18, 13], [-14, 9], [-2, -3]],
  [],
  [[-4, 9], [0, 1], [-6, 13], [2, -3]],
  "∅", "∅", "{-6, -4, 0, 2}", "{-3, 1, 9, 13}",
);

export const lesson41Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Add and subtract polynomial functions",
    worked: String.raw`Given $f(x)=-x^2+3x+1$ and $g(x)=2x^2-5$, find $(f+g)(x)$ and $(f-g)(x)$.

### Step 1. Add the functions.

$$\begin{aligned}
(f+g)(x)&=f(x)+g(x)\\
&=(-x^2+3x+1)+(2x^2-5)\\
&=-x^2+3x+1+2x^2-5\\
&=x^2+3x-4
\end{aligned}$$

### Step 2. Subtract the functions.

Keep the parentheses around $g(x)$ when subtracting.

$$\begin{aligned}
(f-g)(x)&=f(x)-g(x)\\
&=(-x^2+3x+1)-(2x^2-5)\\
&=-x^2+3x+1-2x^2+5\\
&=-3x^2+3x+6
\end{aligned}$$`,
    guided: {
      prompt: String.raw`For $f(x)=-x^2+6$ and $g(x)=2x^2+3x-5$, find and simplify $(f+g)(x)$ and $(f-g)(x)$. Write the expression that results from distributing the subtraction sign to $g(x)$.`,
      fields: [
        polyField("guided-sum", "Simplified sum (f+g)(x)", "x^2+3x+1", "Add the like terms. Keep both constants."),
        polyField("guided-negated-g", "Expanded expression for −g(x)", "-2x^2-3x+5"),
        polyField("guided-difference", "Simplified difference (f−g)(x)", "-3x^2-3x+11", "Distribute the subtraction sign to every term in g(x)."),
      ],
    },
    independent: {
      prompt: String.raw`For $f(x)=3x^2-4$ and $g(x)=x^2-8x+4$, find and simplify $(f+g)(x)$ and $(f-g)(x)$. Write the expression that results from distributing the subtraction sign to $g(x)$.`,
      fields: [
        polyField("independent-sum", "Simplified sum (f+g)(x)", "4x^2-8x"),
        polyField("independent-negated-g", "Expanded expression for −g(x)", "-x^2+8x-4"),
        polyField("independent-difference", "Simplified difference (f−g)(x)", "2x^2+8x-8"),
      ],
    },
  },
  {
    number: 2,
    title: "Multiply and divide polynomial functions",
    worked: String.raw`Given $f(x)=4x^2-2x+3$ and $g(x)=-x+5$, find $(f\cdot g)(x)$ and $\left(\frac{f}{g}\right)(x)$.

### Step 1. Multiply the functions.

$$\begin{aligned}
(f\cdot g)(x)&=f(x)g(x)\\
&=(4x^2-2x+3)(-x+5)\\
&=-4x^3+20x^2+2x^2\\
&\quad-10x-3x+15\\
&=-4x^3+22x^2-13x+15
\end{aligned}$$

### Step 2. Divide the functions.

$$\left(\frac{f}{g}\right)(x)=\frac{f(x)}{g(x)}=\frac{4x^2-2x+3}{-x+5}$$

The denominator cannot equal zero. Solve $-x+5=0$ to get $x=5$. Thus,

$$\left(\frac{f}{g}\right)(x)=\frac{4x^2-2x+3}{-x+5},\qquad x\ne5.$$`,
    guided: {
      prompt: String.raw`Given $f(x)=-x^2+1$ and $g(x)=x+1$, find $(f\cdot g)(x)$ and $\left(\frac{f}{g}\right)(x)$. Expand the product. For the quotient, state the numerator, denominator, simplified quotient, and excluded input.`,
      fields: [
        polyField("guided-product", "Expanded product (f·g)(x)", "-x^3-x^2+x+1", "Multiply each term in f(x) by each term in g(x)."),
        polyField("guided-numerator", "Numerator f(x)", "-x^2+1"),
        polyField("guided-denominator", "Denominator g(x)", "x+1"),
        polyField("guided-quotient", "Simplified quotient (f/g)(x)", "1-x", "Factor the numerator. Keep the restriction from the original denominator."),
        { id: "guided-excluded-input", label: "Input excluded from the quotient domain", answer: -1 },
      ],
    },
    independent: {
      prompt: String.raw`Given $f(x)=x^2$ and $g(x)=x-5$, find $(f\cdot g)(x)$ and $\left(\frac{f}{g}\right)(x)$. Expand the product. Enter the numerator and denominator of the quotient separately. Give the input that the denominator excludes.`,
      fields: [
        polyField("independent-product", "Expanded product (f·g)(x)", "x^3-5x^2"),
        polyField("independent-numerator", "Numerator f(x)", "x^2"),
        polyField("independent-denominator", "Denominator g(x)", "x-5"),
        { id: "independent-excluded-input", label: "Input excluded from the quotient domain", answer: 5 },
      ],
    },
  },
  {
    number: 3,
    title: "Combine functions in a context and graph the result",
    worked: String.raw`This worked example uses Word exercise 7. The original online example is unavailable. Trevon's account balance is modeled by $a(x)=1750+925x$, and his fixed bills are modeled by $b(x)=840x$. The input $x$ is the number of months since the account opened. Find and graph the balance after he pays the bills.

### Step 1. Subtract the bill function from the account balance function.

$$\begin{aligned}
h(x)&=a(x)-b(x)\\
&=(1750+925x)-840x\\
&=1750+85x
\end{aligned}$$

The combined function is $h(x)=1750+85x$ dollars. Its domain is the nonnegative whole numbers because $x$ counts months.

### Step 2. Find points to graph.

At $x=0$, $h(0)=1750$. At $x=1$, $h(1)=1835$. Plot $(0,1750)$ and $(1,1835)$. Repeat for each whole-number month shown. Keep the graph points separate because the input counts whole months.`,
    workedGraph: {
      domain: [0, 6], range: [1600, 2300],
      axisLabels: ["Months", "Balance (dollars)"],
      coordinateEntry: true,
      points: [
        { x: 0, y: 1750, label: true }, { x: 1, y: 1835, label: true },
        { x: 2, y: 1920 }, { x: 3, y: 2005 }, { x: 4, y: 2090 },
        { x: 5, y: 2175 }, { x: 6, y: 2260 },
      ],
      instruction: "The input is a nonnegative whole number of months.",
    },
    guided: {
      prompt: String.raw`A coach buys practice T-shirts and game jerseys. The T-shirt cost is $t(x)=7.5x+35$ dollars. The jersey cost is $j(x)=18x+20$ dollars. Here, $x$ is the number of team members. Find the combined cost function. Calculate its values at 0 and 2 team members, then graph the function and plot both points.`,
      fields: [
        polyField("guided-combined-function", "Combined cost function C(x)", "25.5x+55", "Add the two cost functions, including each fixed fee."),
        { id: "guided-point-1-x", label: "First point: x-coordinate", answer: 0 },
        { id: "guided-point-1-y", label: "First point: total cost in dollars", answer: 55 },
        { id: "guided-point-2-x", label: "Second point: x-coordinate", answer: 2 },
        { id: "guided-point-2-y", label: "Second point: total cost in dollars", answer: 106 },
      ],
      graph: {
        domain: [0, 12], range: [0, 360],
        axisLabels: ["Team members", "Total cost (dollars)"],
        coordinateEntry: true,
        expectedPoints: [{ x: 0, y: 55 }, { x: 2, y: 106 }],
        instruction: "Use nonnegative whole-number inputs. Enter your model and plot the two calculated points.",
      },
    },
    independent: {
      prompt: String.raw`Since 2006, men's college enrollment (in thousands) is modeled by $f(x)=389x+7500$. Women's enrollment (in thousands) is modeled by $g(x)=480x+10075$. The input $x$ is the number of years since 2006. Find the combined enrollment function. Calculate the total enrollment at $x=0$ and $x=1$, then graph the function and plot both points. State what the combined function represents.`,
      fields: [
        polyField("independent-combined-function", "Combined enrollment function E(x), in thousands", "869x+17575"),
        { id: "independent-point-1-x", label: "First point: x-coordinate", answer: 0 },
        { id: "independent-point-1-y", label: "First point: enrollment in thousands", answer: 17575 },
        { id: "independent-point-2-x", label: "Second point: x-coordinate", answer: 1 },
        { id: "independent-point-2-y", label: "Second point: enrollment in thousands", answer: 18444 },
        { id: "independent-meaning", label: "Meaning of the combined function", options: ["Women's enrollment minus men's enrollment, in thousands", "Total enrollment of men and women, in thousands", "Average enrollment of men and women, in thousands"], answer: ["Total enrollment of men and women, in thousands", "total college enrollment for men and women in thousands", "the total enrollment for men and women in thousands"] },
      ],
      graph: {
        domain: [0, 10], range: [16000, 27000],
        axisLabels: ["Years since 2006", "Enrollment (thousands)"],
        coordinateEntry: true,
        expectedPoints: [{ x: 0, y: 17575 }, { x: 1, y: 18444 }],
        instruction: "Use nonnegative whole-number inputs. Enter your model and plot the two calculated points.",
      },
    },
  },
  {
    number: 4,
    title: "Compose functions from ordered pairs",
    worked: String.raw`Given $f=\{(1,12),(10,11),(0,13),(9,7)\}$ and $g=\{(4,1),(5,0),(13,9),(12,10)\}$, find $f\circ g$ and $g\circ f$. State the domain and range of each composition.

### Step 1. Find $f\circ g$.

Evaluate $g$ first. Then use each output as an input to $f$.

$$\begin{aligned}
f(g(4))&=f(1)=12\\
f(g(5))&=f(0)=13\\
f(g(13))&=f(9)=7\\
f(g(12))&=f(10)=11
\end{aligned}$$

In increasing input order, $f\circ g=\{(4,12),(5,13),(12,11),(13,7)\}$. Its domain is $\{4,5,12,13\}$ and its range is $\{7,11,12,13\}$.

### Step 2. Find $g\circ f$.

Evaluate $f$ first. The outputs $11$ and $7$ are not inputs in the domain of $g$, so the original inputs $10$ and $9$ are excluded.

$$\begin{aligned}
g(f(1))&=g(12)=10\\
g(f(0))&=g(13)=9
\end{aligned}$$

Thus, $g\circ f=\{(0,9),(1,10)\}$. Its domain is $\{0,1\}$ and its range is $\{9,10\}$.`,
    guided: {
      prompt: String.raw`For the two functions below, find $f\circ g$ and $g\circ f$. Show the lookup from the first function to the second. Enter undefined if a lookup has no output. Use braces for each set. List pairs by increasing input. List domain and range values from least to greatest.

$$f=\{(-7,0),(4,5),(8,12),(-3,6)\}$$

$$g=\{(6,8),(-12,-5),(0,5),(5,1)\}$$`,
      fields: [
        { ...guidedPairs.fields[0], hint: "For f∘g, apply g first. Its output is the input for f." },
        ...guidedPairs.fields.slice(1),
      ],
      table: guidedPairs.table,
    },
    independent: {
      prompt: String.raw`For the two functions below, find $f\circ g$ and $g\circ f$. Show each lookup in order. Enter undefined if a lookup has no output. Use braces for each set. List pairs by increasing input. List domain and range values from least to greatest. Use $\varnothing$ or empty braces for an empty set.

$$f=\{(-4,-14),(0,-6),(-6,-18),(2,-2)\}$$

$$g=\{(-6,1),(-18,13),(-14,9),(-2,-3)\}$$`,
      fields: independentPairs.fields,
      table: independentPairs.table,
    },
  },
  {
    number: 5,
    title: "Compose polynomial functions",
    worked: String.raw`Given $f(x)=2x-5$ and $g(x)=3x$, find $f\circ g$ and $g\circ f$. State the domain and range of each.

### Step 1. Find $f\circ g$.

$$\begin{aligned}
(f\circ g)(x)&=f(g(x))\\
&=f(3x)\\
&=2(3x)-5\\
&=6x-5
\end{aligned}$$

### Step 2. Find $g\circ f$.

$$\begin{aligned}
(g\circ f)(x)&=g(f(x))\\
&=g(2x-5)\\
&=3(2x-5)\\
&=6x-15
\end{aligned}$$

Both compositions are linear functions with nonzero slopes. Each has domain $\mathbb{R}$ and range $\mathbb{R}$.`,
    guided: {
      prompt: String.raw`Given $f(x)=-x+1$ and $g(x)=2x^3-x$, find $f\circ g$ and $g\circ f$. State the domain and range of each composition.`,
      fields: [
        polyField("guided-f-after-g", "(f∘g)(x)", "-2x^3+x+1", "Substitute the full expression g(x) into f."),
        polyField("guided-g-after-f", "(g∘f)(x)", "-2x^3+6x^2-5x+1", "Substitute the full expression f(x) into g, then expand."),
        textField("guided-domain-fg", "Domain of f∘g", allReals),
        textField("guided-range-fg", "Range of f∘g", allReals),
        textField("guided-domain-gf", "Domain of g∘f", allReals),
        textField("guided-range-gf", "Range of g∘f", allReals),
      ],
    },
    independent: {
      prompt: String.raw`Given $f(x)=2x^2-x+1$ and $g(x)=4x+3$, find $f\circ g$ and $g\circ f$. State the domain and range of each. For each quadratic composition, find its vertex and use it to state the range.`,
      fields: [
        polyField("independent-f-after-g", "(f∘g)(x)", "32x^2+44x+16"),
        { id: "independent-fg-vertex-x", label: "x-coordinate of vertex of f∘g", answer: "-11/16", answerFormat: "exactX" },
        { id: "independent-fg-minimum", label: "Minimum value of f∘g", answer: "7/8", answerFormat: "exactY" },
        textField("independent-domain-fg", "Domain of f∘g", allReals),
        rayField("independent-range-fg", "Range of f∘g", "y", ">=", "7/8"),
        polyField("independent-g-after-f", "(g∘f)(x)", "8x^2-4x+7"),
        { id: "independent-gf-vertex-x", label: "x-coordinate of vertex of g∘f", answer: "1/4", answerFormat: "exactX" },
        { id: "independent-gf-minimum", label: "Minimum value of g∘f", answer: "13/2", answerFormat: "exactY" },
        textField("independent-domain-gf", "Domain of g∘f", allReals),
        rayField("independent-range-gf", "Range of g∘f", "y", ">=", "13/2"),
      ],
    },
  },
  {
    number: 6,
    title: "Apply a composition in context",
    worked: String.raw`A theater charges 8.50 dollars per ticket. It keeps 25% of the ticket revenue and gives 75% to the movie studios. Find a composition for the amount the theater keeps. Then calculate the amount it keeps from 1,000 tickets.

### Step 1. Define the ticket revenue function.

For $n$ tickets, the revenue is $t(n)=8.50n$ dollars.

### Step 2. Define the amount-kept function.

For revenue $r$ dollars, the theater keeps $k(r)=0.25r$ dollars.

### Step 3. Apply the functions in the correct order.

First find total ticket revenue. Then find 25% of that revenue.

$$\begin{aligned}
(k\circ t)(n)&=k(t(n))\\
&=0.25(8.50n)\\
&=2.125n
\end{aligned}$$

For 1,000 tickets, $t(1000)=8500$ dollars and $k(8500)=2125$ dollars. The theater keeps 2,125 dollars.`,
    guided: {
      prompt: String.raw`A riding lawn mower has an original price $x$ dollars. The mower is 15% off, then sales tax of 6.5% applies to the discounted price. Define the discount and tax functions. Compose them in the correct order and use the composition to find the final price for an original price of 1,350 dollars. Round the final price to the nearest cent.`,
      fields: [
        polyField("guided-discount-function", "Price after the 15% discount p(x)", "0.85x", "A 15% discount leaves 85% of the original price."),
        polyField("guided-tax-function", "Price after 6.5% tax t(r)", "1.065r", "Add 6.5% of the discounted price."),
        polyField("guided-final-composition", "Final price function (t∘p)(x)", "0.90525x"),
        { id: "guided-discounted-price", label: "Price after discount, before tax", answer: near(1147.5) },
        { id: "guided-final-price", label: "Final price after tax, to the nearest cent", answer: near(1222.09) },
      ],
    },
    independent: {
      prompt: String.raw`Mariana buys shoes with an original price of 89 dollars. The store offers a 20% discount. She also has a 5-dollar coupon. Let $x$ be the original price. For both possible orders, enter the simplified composition and the price after each step. State which order gives the lower final price and by how much.`,
      fields: [
        polyField("independent-discount-first-model", "Composition when the discount comes first", "0.8x-5"),
        { id: "independent-discount-first-after-percent", label: "Price after 20% discount", answer: near(71.2) },
        { id: "independent-discount-first-final", label: "Price after discount, then coupon", answer: near(66.2) },
        polyField("independent-coupon-first-model", "Composition when the coupon comes first", "0.8x-4"),
        { id: "independent-coupon-first-after-coupon", label: "Price after the coupon", answer: near(84) },
        { id: "independent-coupon-first-final", label: "Price after coupon, then 20% discount", answer: near(67.2) },
        { id: "independent-difference", label: "Difference between the final prices in dollars", answer: near(1) },
        textField("independent-decision", "Which step comes first in the lower-price order? Enter discount or coupon.", ["discount", "discount first"]),
      ],
    },
  },
];
