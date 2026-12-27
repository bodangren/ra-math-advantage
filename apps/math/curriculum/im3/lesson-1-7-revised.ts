import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

/** Source examples from Reveal IM3 printed pages 51–54 and Int3_0107 practice. */
export const lesson17Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Graph an inclusive quadratic inequality in two variables",
    worked: String.raw`Graph $y\le x^2-2x+8$.

### Step 1. Draw the related parabola.

The boundary is $y=x^2-2x+8=(x-1)^2+7$. Its vertex is $(1,7)$. It opens upward. Plot $(-1,11)$, $(0,8)$, $(1,7)$, $(2,8)$, and $(3,11)$. Draw a smooth parabola through the points.

### Step 2. Choose a boundary style.

The inequality includes equality because it uses $\le$. Draw a solid parabola.

### Step 3. Test a point that is not on the parabola.

The point $(0,0)$ is not on the boundary. Substitute $x=0$ and $y=0$.

$$0\le (0)^2-2(0)+8$$

$$0\le8$$

The statement is true. Therefore, $(0,0)$ is in the solution region.

### Step 4. Shade the solution region.

Shade the side of the parabola that contains $(0,0)$. This is the region below the parabola. Include the solid boundary in the solution set.`,
    workedGraph: {
      domain: [-2, 4],
      range: [-2, 16],
      functions: [{ expression: "x^2 - 2x + 8", shade: "below" }],
      points: [
        { x: -1, y: 11 },
        { x: 0, y: 8 },
        { x: 1, y: 7 },
        { x: 2, y: 8 },
        { x: 3, y: 11 },
        { x: 0, y: 0, type: "test", label: true },
      ],
      instruction: "The solid curve is the boundary. The shade below it includes the origin.",
    },
    guided: {
      prompt: String.raw`Graph $y\le x^2-4$. Plot the boundary points at $x=-2,-1,0,1,2$. Choose the boundary style. Mark $(0,0)$ as the test point and evaluate the right side there. Decide if the inequality is true and shade the solution region.`,
      fields: [
        { id: "boundary-style", label: "Boundary style", answer: "solid", hint: "The symbol includes equality." },
        { id: "test-x", label: "Test point x-coordinate", answer: 0 },
        { id: "test-y", label: "Test point y-coordinate", answer: 0 },
        { id: "test-value", label: "Right side at the test point", answer: -4, hint: "Substitute the test point's x-coordinate into x² − 4." },
        { id: "test-satisfies", label: "Is the inequality true at the test point?", answer: "false" },
        { id: "shade-side", label: "Side to shade", answer: "below" },
      ],
      graph: {
        domain: [-4, 4],
        range: [-6, 12],
        plotInequality: true,
        expectedPoints: [
          { x: -2, y: 0 },
          { x: -1, y: -3 },
          { x: 0, y: -4 },
          { x: 1, y: -3 },
          { x: 2, y: 0 },
        ],
      },
    },
    independent: {
      prompt: String.raw`Graph $y\ge x^2+2x-3$. Plot the boundary points at $x=-3,-2,-1,0,1$. Choose the boundary style. Select any test point on the grid with integer coordinates that does not lie on the boundary. Test that point and shade the solution region.`,
      testPoint: { a: 1, b: 2, c: -3, relation: "at-least" },
      fields: [
        { id: "boundary-style", label: "Boundary style", answer: "solid" },
        { id: "test-x", label: "Test point x-coordinate", answer: 0 },
        { id: "test-y", label: "Test point y-coordinate", answer: 0 },
        { id: "test-value", label: "Right side at the test point", answer: -3 },
        { id: "test-satisfies", label: "Is the inequality true at the test point?", answer: "true" },
        { id: "shade-side", label: "Side to shade", answer: "above" },
      ],
      graph: {
        domain: [-4, 4],
        range: [-6, 12],
        plotInequality: true,
        expectedPoints: [
          { x: -3, y: 0 },
          { x: -2, y: -3 },
          { x: -1, y: -4 },
          { x: 0, y: -3 },
          { x: 1, y: 0 },
        ],
      },
    },
  },
  {
    number: 2,
    title: "Graph a strict quadratic inequality in two variables",
    worked: String.raw`Graph $y>-5x^2+10x$.

### Step 1. Draw the related parabola.

The boundary is $y=-5x^2+10x=-5(x-1)^2+5$. Its vertex is $(1,5)$. It opens downward. Plot $(-1,-15)$, $(0,0)$, $(1,5)$, $(2,0)$, and $(3,-15)$. Draw a smooth parabola through the points.

### Step 2. Choose a boundary style.

The inequality is strict because it uses $>$. Draw a dashed parabola. The boundary is not part of the solution set.

### Step 3. Test a point that is not on the parabola.

The origin lies on the boundary because $-5(0)^2+10(0)=0$. Do not use it as the test point. Use $(1,0)$.

$$0>-5(1)^2+10(1)$$

$$0>5$$

The statement is false. Therefore, $(1,0)$ is not in the solution region.

### Step 4. Shade the solution region.

Shade the side that does not contain $(1,0)$. This is the region above the parabola. Do not include the dashed boundary.`,
    workedGraph: {
      domain: [-1, 3],
      range: [-18, 8],
      functions: [{ expression: "-5x^2 + 10x", dashed: true, shade: "above" }],
      points: [
        { x: -1, y: -15 },
        { x: 0, y: 0 },
        { x: 1, y: 5 },
        { x: 2, y: 0 },
        { x: 3, y: -15 },
        { x: 1, y: 0, type: "test", label: true },
      ],
      instruction: "The dashed curve is the boundary. The shaded region is above the curve. The test point (1, 0) lies below it.",
    },
    guided: {
      prompt: String.raw`Graph $y>x^2-4$. Plot the boundary points at $x=-2,-1,0,1,2$. Choose the boundary style. Select a test point on the grid with integer coordinates that does not lie on the boundary. Evaluate the right side there. Decide if the inequality is true and shade its solution region.`,
      testPoint: { a: 1, b: 0, c: -4, relation: "greater-than" },
      fields: [
        { id: "boundary-style", label: "Boundary style", answer: "dashed", hint: "The symbol does not include equality." },
        { id: "test-x", label: "Test point x-coordinate", answer: 0, hint: "You can use the origin if the boundary value at x = 0 is different from 0." },
        { id: "test-y", label: "Test point y-coordinate", answer: 0 },
        { id: "test-value", label: "Right side at the test point", answer: -4 },
        { id: "test-satisfies", label: "Is the inequality true at the test point?", answer: "true" },
        { id: "shade-side", label: "Side to shade", answer: "above" },
      ],
      graph: {
        domain: [-4, 4],
        range: [-6, 12],
        plotInequality: true,
        expectedPoints: [
          { x: -2, y: 0 },
          { x: -1, y: -3 },
          { x: 0, y: -4 },
          { x: 1, y: -3 },
          { x: 2, y: 0 },
        ],
      },
    },
    independent: {
      prompt: String.raw`Graph $y<-x^2+4x$. Plot the boundary points at $x=0,1,2,3,4$. Choose the boundary style. Evaluate the boundary at $x=0$ to see if the origin lies on it. Select a test point on the grid with integer coordinates that does not lie on the boundary. Test that point and shade the solution region.`,
      testPoint: { a: -1, b: 4, c: 0, relation: "less-than" },
      fields: [
        { id: "boundary-style", label: "Boundary style", answer: "dashed" },
        { id: "origin-boundary", label: "Boundary value at x = 0", answer: 0 },
        { id: "test-x", label: "Test point x-coordinate", answer: 2 },
        { id: "test-y", label: "Test point y-coordinate", answer: 0 },
        { id: "test-value", label: "Right side at the test point", answer: 4 },
        { id: "test-satisfies", label: "Is the inequality true at the test point?", answer: "true" },
        { id: "shade-side", label: "Side to shade", answer: "below" },
      ],
      graph: {
        domain: [-2, 6],
        range: [-8, 6],
        plotInequality: true,
        expectedPoints: [
          { x: 0, y: 0 },
          { x: 1, y: 3 },
          { x: 2, y: 4 },
          { x: 3, y: 3 },
          { x: 4, y: 0 },
        ],
      },
    },
  },
  {
    number: 3,
    title: "Solve a quadratic inequality by graphing below the x-axis",
    worked: String.raw`Solve $x^2+x-6<0$ by graphing.

### Step 1. Graph the related function and find its zeros.

Graph the related function.

$$y=x^2+x-6=(x+3)(x-2)$$

The x-intercepts are $(-3,0)$ and $(2,0)$. The parabola opens upward. Its vertex is $(-\frac12,-\frac{25}{4})$.

### Step 2. Find where the graph is below the x-axis.

The graph is above the x-axis for $x<-3$ and $x>2$. It is below the x-axis for $-3<x<2$.

### Step 3. Mark and state the solution on a number line.

The inequality is strict. Use open endpoints at $-3$ and $2$. Shade between them.

$$\boxed{(-3,2)}$$`,
    workedGraph: {
      domain: [-5, 4],
      range: [-9, 8],
      functions: [{ expression: "x^2 + x - 6", color: "blue" }],
      points: [
        { x: -3, y: 0 },
        { x: 2, y: 0 },
        { x: -0.5, y: -6.25 },
      ],
      instruction: "The curve is below the x-axis between x = −3 and x = 2.",
      interval: { domain: [-5, 4], endpoints: [-3, 2], region: "between", closed: false },
    },
    guided: {
      prompt: String.raw`Solve $x^2-x-6\le0$ by graphing. Mark the zeros of the related function on the graph. Shade the solution on the number line. Choose open or closed endpoints, then enter the solution interval.`,
      fields: [
        { id: "region", label: "Solution region", answer: "between", hint: "Look for where the curve is at or below the x-axis." },
        { id: "endpoints", label: "Endpoint style", answer: "closed", hint: "The inequality includes equality." },
        { id: "solution", label: "Solution in interval notation", answer: "[-2,3]" },
      ],
      graph: {
        domain: [-4, 5],
        range: [-8, 12],
        functions: [{ expression: "x^2-x-6" }],
        interval: { domain: [-4, 5] },
        expectedPoints: [
          { x: -2, y: 0 },
          { x: 3, y: 0 },
        ],
      },
    },
    independent: {
      prompt: String.raw`Solve $-x^2+4x-3>0$ by graphing. Mark the zeros on the graph, show the solution on the number line, and state the solution in interval notation.`,
      fields: [
        { id: "region", label: "Solution region", answer: "between" },
        { id: "endpoints", label: "Endpoint style", answer: "open" },
        { id: "solution", label: "Solution in interval notation", answer: "(1,3)" },
      ],
      graph: {
        domain: [-1, 5],
        range: [-5, 5],
        functions: [{ expression: "-x^2+4x-3" }],
        interval: { domain: [-1, 5] },
        expectedPoints: [
          { x: 1, y: 0 },
          { x: 3, y: 0 },
        ],
      },
    },
  },
  {
    number: 4,
    title: "Solve an inclusive quadratic inequality above the x-axis",
    worked: String.raw`Solve $x^2-3x-4\ge0$ by graphing.

### Step 1. Graph the related function and find its zeros.

Graph the related function.

$$y=x^2-3x-4=(x-4)(x+1)$$

The x-intercepts are $(-1,0)$ and $(4,0)$. The parabola opens upward. Its vertex is $(\frac32,-\frac{25}{4})$.

### Step 2. Find where the graph is on or above the x-axis.

The graph is on or above the x-axis for $x\le-1$ and $x\ge4$. It is below the x-axis between the zeros.

### Step 3. Mark and state the solution on a number line.

The inequality includes equality. Use closed endpoints at $-1$ and $4$. Shade the two outside rays.

$$\boxed{(-\infty,-1]\cup[4,\infty)}$$`,
    workedGraph: {
      domain: [-4, 7],
      range: [-9, 12],
      functions: [{ expression: "x^2 - 3x - 4", color: "blue" }],
      points: [
        { x: -1, y: 0 },
        { x: 4, y: 0 },
        { x: 1.5, y: -6.25 },
      ],
      instruction: "The graph is on or above the x-axis on the two outside rays.",
      interval: { domain: [-4, 7], endpoints: [-1, 4], region: "outside", closed: true },
    },
    guided: {
      prompt: String.raw`Solve $x^2+2x-8\ge0$ by graphing. Mark the zeros on the graph. Show the solution and endpoints on the number line. Enter the full solution set. Type infinity or use the infinity symbol, and use U for a union.`,
      fields: [
        { id: "region", label: "Solution region", answer: "outside", hint: "Find where the curve is on or above the x-axis." },
        { id: "endpoints", label: "Endpoint style", answer: "closed" },
        { id: "solution", label: "Solution in interval notation", answer: ["(-infinity,-4] U [2,infinity)", "[2,infinity) U (-infinity,-4]", "(-infinity,-4] ∪ [2,infinity)", "[2,infinity) ∪ (-infinity,-4]"] },
      ],
      graph: {
        domain: [-6, 4],
        range: [-12, 16],
        functions: [{ expression: "x^2+2x-8" }],
        interval: { domain: [-6, 4] },
        expectedPoints: [
          { x: -4, y: 0 },
          { x: 2, y: 0 },
        ],
      },
    },
    independent: {
      prompt: String.raw`Solve $-x^2+6x-8\ge0$ by graphing. Mark the zeros on the graph. Show the solution on the number line and state the full solution set in interval notation.`,
      fields: [
        { id: "region", label: "Solution region", answer: "between" },
        { id: "endpoints", label: "Endpoint style", answer: "closed" },
        { id: "solution", label: "Solution in interval notation", answer: "[2,4]" },
      ],
      graph: {
        domain: [-1, 7],
        range: [-12, 8],
        functions: [{ expression: "-x^2+6x-8" }],
        interval: { domain: [-1, 7] },
        expectedPoints: [
          { x: 2, y: 0 },
          { x: 4, y: 0 },
        ],
      },
    },
  },
  {
    number: 5,
    title: "Model and solve a quadratic inequality in context",
    worked: String.raw`A garden is $10$ feet by $5$ feet. Marcus has enough soil for $104$ square feet. He increases the length and width by the same positive amount, $x$ feet. Find the greatest increase that stays within the soil limit. Solve algebraically.

### Step 1. Write the area inequality.

The new dimensions are $x+10$ feet and $x+5$ feet. The area cannot exceed $104$ square feet.

$$ (x+10)(x+5)\le104 $$

$$ x^2+15x+50\le104 $$

$$ x^2+15x-54\le0 $$

### Step 2. Solve the related equation.

$$x^2+15x-54=0$$

$$ (x+18)(x-3)=0 $$

The boundary values are $x=-18$ and $x=3$.

### Step 3. Test one value in each interval.

Use $(x+18)(x-3)$ to test the sign. The product can change sign only at a zero.

| Interval | Test value | Product | Is the product at most zero? |
| --- | ---: | ---: | --- |
| $x<-18$ | $-20$ | $(-2)(-23)=46$ | No |
| $-18<x<3$ | $0$ | $(18)(-3)=-54$ | Yes |
| $x>3$ | $5$ | $(23)(2)=46$ | No |

Both zeros make the product equal to zero. Use closed endpoints. The algebraic solution is $[-18,3]$.

### Step 4. Apply the context domain.

Marcus wants to increase both dimensions. Thus $x>0$. The feasible interval is $(0,3]$ feet. The greatest increase is $3$ feet.`,
    workedGraph: {
      domain: [-20, 6],
      range: [-130, 90],
      interval: { domain: [-20, 6], endpoints: [-18, 3], region: "between", closed: true },
    },
    guided: {
      prompt: String.raw`A rectangular garden is $12$ feet by $7$ feet. Increase both dimensions by the same positive amount, $x$ feet. The soil limit is $126$ square feet. Write the area inequality. Factor the expression in standard form and plot its two zeros. Use one test value in each interval. Show the algebraic solution on the number line. Find the feasible interval and greatest increase.`,
      fields: [
        { id: "model", label: "Area inequality with the product on the left", answer: ["(x+12)(x+7)<=126", "(x+7)(x+12)<=126"], hint: "Multiply the new length and width. The area must not exceed the limit." },
        { id: "standard-form", label: "Inequality in standard form", answer: "x^2+19x-42<=0" },
        { id: "factored-form", label: "Factored expression", answer: ["(x+21)(x-2)", "(x-2)(x+21)"], hint: "Find two integers whose product is −42 and whose sum is 19." },
        { id: "left-sign", label: "Sign of the product at x = −22", answer: ["positive", "+"] },
        { id: "middle-sign", label: "Sign of the product at x = 0", answer: ["negative", "-"] },
        { id: "right-sign", label: "Sign of the product at x = 3", answer: ["positive", "+"] },
        { id: "region", label: "Algebraic solution region", answer: "between" },
        { id: "endpoints", label: "Endpoint style", answer: "closed" },
        { id: "algebraic-interval", label: "Algebraic solution interval", answer: "[-21,2]" },
        { id: "domain", label: "Context domain", answer: ["x>0", "0<x"] },
        { id: "feasible-interval", label: "Feasible interval, in feet", answer: "(0,2]" },
        { id: "maximum", label: "Greatest increase, in feet", answer: 2 },
      ],
      graph: {
        domain: [-24, 5],
        range: [-160, 90],
        interval: { domain: [-24, 5] },
        expectedPoints: [{ x: -21, y: 0 }, { x: 2, y: 0 }],
      },
    },
    independent: {
      prompt: String.raw`A garden is $8$ feet by $4$ feet. Increase both dimensions by the same positive amount, $x$ feet. The gardener has enough soil for at most $96$ square feet. Model and solve the inequality algebraically. Plot the zeros and show the algebraic solution on the number line. Give the feasible interval and the greatest increase.`,
      fields: [
        { id: "model", label: "Area inequality with the product on the left", answer: ["(x+8)(x+4)<=96", "(x+4)(x+8)<=96"] },
        { id: "standard-form", label: "Inequality in standard form", answer: "x^2+12x-64<=0" },
        { id: "factored-form", label: "Factored expression", answer: ["(x+16)(x-4)", "(x-4)(x+16)"] },
        { id: "left-sign", label: "Sign of the product at x = −17", answer: ["positive", "+"] },
        { id: "middle-sign", label: "Sign of the product at x = 0", answer: ["negative", "-"] },
        { id: "right-sign", label: "Sign of the product at x = 5", answer: ["positive", "+"] },
        { id: "region", label: "Algebraic solution region", answer: "between" },
        { id: "endpoints", label: "Endpoint style", answer: "closed" },
        { id: "algebraic-interval", label: "Algebraic solution interval", answer: "[-16,4]" },
        { id: "domain", label: "Context domain", answer: ["x>0", "0<x"] },
        { id: "feasible-interval", label: "Feasible interval, in feet", answer: "(0,4]" },
        { id: "maximum", label: "Greatest increase, in feet", answer: 4 },
      ],
      graph: {
        domain: [-19, 7],
        range: [-120, 90],
        interval: { domain: [-19, 7] },
        expectedPoints: [{ x: -16, y: 0 }, { x: 4, y: 0 }],
      },
    },
  },
];
