import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

/** Reveal IM3 Module 1, Lesson 8, Examples 1–7, printed pages 57–62. */
export const lesson18Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Solve a linear-quadratic system by substitution",
    worked: String.raw`Solve the system.

$$x=2y^2+3y+1$$
$$-x+y=-1$$

### Step 1. Solve the linear equation for $x$.

Add $x$ to both sides and add $1$ to both sides.

$$x=y+1$$

### Step 2. Substitute into the quadratic equation.

$$y+1=2y^2+3y+1$$

### Step 3. Write the equation in zero form and factor.

$$0=2y^2+2y$$
$$0=2y(y+1)$$

### Step 4. Solve for $y$.

$$y=0\quad\text{or}\quad y=-1$$

### Step 5. Find each corresponding $x$-value.

For $y=0$, $x=0+1=1$. For $y=-1$, $x=-1+1=0$.

### Step 6. State the solutions as ordered pairs.

$$\boxed{(1,0),\ (0,-1)}$$`,
    guided: {
      prompt: String.raw`Solve the system by substitution. First isolate $x$ in the linear equation. Then substitute, solve for $y$, find each matching $x$, enter both ordered pairs, and check both equations for each pair.

$$-x+y=-3$$
$$x=y^2+2y+1$$`,
      fields: [
        {
          id: "linear-x",
          label: "Expression for x from the linear equation",
          hint: "Use inverse operations to isolate x before you substitute.",
          answer: "y+3",
        },
        { id: "substitution", label: "Equation after substitution", answer: "y+3=y^2+2y+1" },
        { id: "zero-form", label: "Equation in zero form", answer: "y^2+y-2=0" },
        { id: "factorization", label: "Factored equation", answer: ["(y+2)(y-1)=0", "(y-1)(y+2)=0"] },
        { id: "first-y", label: "Smaller y-root", answer: -2 },
        { id: "second-y", label: "Larger y-root", answer: 1 },
        { id: "first-x", label: "x-value at the smaller y-root", answer: 1 },
        { id: "second-x", label: "x-value at the larger y-root", answer: 4 },
        { id: "linear-check-small", label: "Left side of linear equation at smaller y-root", answer: -3 },
        { id: "quadratic-check-small", label: "Right side of quadratic equation at smaller y-root", answer: 1 },
        { id: "linear-check-large", label: "Left side of linear equation at larger y-root", answer: -3 },
        { id: "quadratic-check-large", label: "Right side of quadratic equation at larger y-root", answer: 4 },
      ],
    },
    independent: {
      prompt: String.raw`Solve the system by substitution. Rearrange the linear equation to isolate $x$. Substitute into the quadratic equation. Enter the zero form, both $y$-values, each matching $x$-value, and both ordered-pair solutions.

$$x=(y-1)^2$$
$$-x+y=1$$`,
      fields: [
        { id: "linear-x", label: "Expression for x from the linear equation", answer: "y-1" },
        { id: "zero-form", label: "Equation in zero form after substitution", answer: "y^2-3y+2=0" },
        { id: "factorization", label: "Factored equation", answer: ["(y-1)(y-2)=0", "(y-2)(y-1)=0"] },
        { id: "first-y", label: "Smaller y-root", answer: 1 },
        { id: "second-y", label: "Larger y-root", answer: 2 },
        { id: "first-x", label: "x-value at the smaller y-root", answer: 0 },
        { id: "second-x", label: "x-value at the larger y-root", answer: 1 },
      ],
    },
  },
  {
    number: 2,
    title: "Solve a linear-quadratic system by elimination",
    worked: String.raw`Solve the system.

$$x^2=y+5$$
$$-x+y=7$$

### Step 1. Write both equations with matching $y$ terms.

$$x^2-y=5$$
$$-x+y=7$$

### Step 2. Add the equations to eliminate $y$.

$$x^2-x=12$$

### Step 3. Write the quadratic equation in zero form and factor.

$$x^2-x-12=0$$
$$ (x-4)(x+3)=0$$

### Step 4. Solve for $x$.

$$x=4\quad\text{or}\quad x=-3$$

### Step 5. Find each corresponding $y$-value.

From $-x+y=7$, $y=x+7$. If $x=4$, $y=11$. If $x=-3$, $y=4$.

### Step 6. State and check the solutions.

For $(4,11)$, $4^2=11+5$ and $-4+11=7$. For $(-3,4)$, $(-3)^2=4+5$ and $-(-3)+4=7$.

$$\boxed{(4,11),\ (-3,4)}$$`,
    guided: {
      prompt: String.raw`Solve the system by elimination. Write the first equation with the terms $x^2$ and $-y$ on the left. Write the second equation with the terms $-x$ and $y$ on the left. Add the equations, solve for $x$, find each matching $y$, and state both ordered-pair solutions.

$$x^2=y+2$$
$$-x+y=4$$`,
      fields: [
        {
          id: "quadratic-standard",
          label: "First equation with y on the left",
          hint: "Move y to the left side so it cancels when you add.",
          answer: "x^2-y=2",
        },
        { id: "linear-standard", label: "Second equation with y on the left", answer: "-x+y=4" },
        { id: "eliminated", label: "Equation after adding", answer: "x^2-x=6" },
        { id: "zero-form", label: "Equation in zero form", answer: "x^2-x-6=0" },
        { id: "factorization", label: "Factored equation", answer: ["(x-3)(x+2)=0", "(x+2)(x-3)=0"] },
        { id: "first-x", label: "Smaller x-root", answer: -2 },
        { id: "second-x", label: "Larger x-root", answer: 3 },
        { id: "first-y", label: "y-value at the smaller x-root", answer: 2 },
        { id: "second-y", label: "y-value at the larger x-root", answer: 7 },
      ],
    },
    independent: {
      prompt: String.raw`Solve the system by elimination. Write the first equation with the terms $x^2$ and $-y$ on the left. Write the second equation with the terms $-x$ and $y$ on the left. Add the equations. Solve for both $x$-values, find both $y$-values, and state both ordered-pair solutions.

$$x^2=y-1$$
$$-x+y=3$$`,
      fields: [
        { id: "quadratic-standard", label: "First equation with y on the left", answer: "x^2-y=-1" },
        { id: "linear-standard", label: "Second equation with y on the left", answer: "-x+y=3" },
        { id: "eliminated", label: "Equation after adding", answer: "x^2-x=2" },
        { id: "zero-form", label: "Equation in zero form", answer: "x^2-x-2=0" },
        { id: "first-x", label: "Smaller x-root", answer: -1 },
        { id: "second-x", label: "Larger x-root", answer: 2 },
        { id: "first-y", label: "y-value at the smaller x-root", answer: 2 },
        { id: "second-y", label: "y-value at the larger x-root", answer: 5 },
      ],
    },
  },
  {
    number: 3,
    title: "Use a linear-quadratic system to solve an equation by graphing",
    worked: String.raw`Solve $x^2-2x+6=4x+1$ by graphing.

### Step 1. Graph each side as a function of $x$.

$$y=x^2-2x+6$$
$$y=4x+1$$

### Step 2. Read the intersection points.

The graphs intersect at $(1,5)$ and $(5,21)$.

### Step 3. Use the intersection $x$-coordinates to solve the equation.

At each intersection, the two expressions for $y$ are equal. Therefore, the equation has roots $x=1$ and $x=5$.

$$\boxed{x=1,\ 5}$$`,
    workedGraph: {
      domain: [-1, 7],
      range: [-2, 24],
      functions: [{ expression: "x^2 - 2x + 6" }, { expression: "4x + 1" }],
      points: [{ x: 1, y: 5 }, { x: 5, y: 21 }],
      instruction: "The graphs intersect at (1, 5) and (5, 21). Their x-coordinates solve the equation.",
    },
    guided: {
      prompt: String.raw`Solve $x^2+x+2=3x+2$ by graphing. Graph both sides as functions. Select both intersection points on the graph. Then enter the x-coordinate of each intersection as a solution to the equation.`,
      fields: [
        { id: "first-function", label: "First function", answer: "y=x^2+x+2" },
        { id: "second-function", label: "Second function", answer: "y=3x+2" },
        {
          id: "first-root",
          label: "Smaller solution x-value",
          hint: "At an intersection, the two functions have the same y-value.",
          answer: 0,
        },
        {
          id: "second-root",
          label: "Larger solution x-value",
          hint: "Use the x-coordinates of the two graph intersections.",
          answer: 2,
        },
      ],
      graph: {
        domain: [-5, 4],
        range: [-5, 14],
        functionFields: ["first-function", "second-function"],
        expectedPoints: [{ x: 0, y: 2 }, { x: 2, y: 8 }],
        instruction: "Select the two intersections. Enter their x-coordinates as equation solutions.",
      },
    },
    independent: {
      prompt: String.raw`Solve $x^2+2=2x+5$ by graphing. Graph each side as a function. Select both intersection points, then enter both intersection x-coordinates as the equation solutions.`,
      fields: [
        { id: "first-function", label: "First function", answer: "y=x^2+2" },
        { id: "second-function", label: "Second function", answer: "y=2x+5" },
        { id: "first-root", label: "Smaller solution x-value", answer: -1 },
        { id: "second-root", label: "Larger solution x-value", answer: 3 },
      ],
      graph: {
        domain: [-3, 5],
        range: [-2, 18],
        functionFields: ["first-function", "second-function"],
        expectedPoints: [{ x: -1, y: 3 }, { x: 3, y: 11 }],
        instruction: "Select the two intersections. Enter their x-coordinates as equation solutions.",
      },
    },
  },
  {
    number: 4,
    title: "Interpret zero intersections in a revenue model",
    worked: String.raw`A software developer models revenue $R$ in hundreds of thousands of dollars by $R=-0.1x^2+4x$, where $x$ is the product price in dollars. Determine whether the company can earn $4.2$ million.

### Step 1. Express the target in the model's units.

$$\$4.2\text{ million}=42\text{ hundred-thousands of dollars}$$

### Step 2. Graph the revenue function and target revenue.

$$R=-0.1x^2+4x$$
$$R=42$$

The graph of the revenue function has a maximum at $x=20$.

$$R=-0.1(20)^2+4(20)=40$$

The maximum is $40$ hundred-thousands of dollars, or $4$ million dollars. It is below the target of $42$ hundred-thousands, or $4.2$ million dollars.

### Step 3. Interpret the graph.

The graphs have no intersection. The company cannot earn exactly $4.2$ million under this model.

$$\boxed{\text{No price gives revenue of }\$4.2\text{ million.}}$$`,
    workedGraph: {
      domain: [0, 40],
      range: [0, 50],
      functions: [{ expression: "-0.1x^2 + 4x" }, { expression: "42" }],
      points: [{ x: 20, y: 40 }],
      axisLabels: ["Price x (dollars)", "Revenue R (hundreds of thousands of dollars)"],
      instruction: "The revenue curve reaches 40 at x = 20. The target line R = 42 is above its maximum, so the graphs do not intersect.",
    },
    guided: {
      prompt: String.raw`Revenue $R$ is measured in hundreds of thousands of dollars. First convert the $3.2$ million target to those units. Then graph $R=-x^2+12x$ and the target line. Select both intersections. Enter the two prices and state whether each price gives the target revenue.`,
      fields: [
        {
          id: "target-units",
          label: "Target in hundreds of thousands of dollars",
          hint: "One million dollars is ten hundred-thousands of dollars.",
          answer: 32,
        },
        { id: "first-price", label: "Lower price at an intersection", answer: 4 },
        { id: "second-price", label: "Higher price at an intersection", answer: 8 },
        { id: "meets-target", label: "Does each intersection give the target revenue?", answer: "yes" },
      ],
      graph: {
        domain: [0, 12],
        range: [0, 40],
        functions: [{ expression: "-x^2 + 12x" }],
        horizontalTargetField: "target-units",
        axisLabels: ["Price x (dollars)", "Revenue R (hundreds of thousands of dollars)"],
        expectedPoints: [{ x: 4, y: 32 }, { x: 8, y: 32 }],
        instruction: "Select both intersections. Enter their x-coordinates as the prices.",
      },
    },
    independent: {
      prompt: String.raw`A company models revenue $R$, in hundreds of thousands of dollars, by $R=-0.2x^2+6x$, where $x$ is the price in dollars. The company wants revenue of $5$ million. Graph the revenue function and target line. Select every intersection, find the maximum revenue and its price, then state whether the company can meet its target and by how much the maximum is above or below it.`,
      fields: [
        { id: "target-units", label: "Target in hundreds of thousands of dollars", answer: 50 },
        { id: "maximum-price", label: "Price at the maximum revenue", answer: 15 },
        { id: "maximum-units", label: "Maximum revenue in hundreds of thousands of dollars", answer: 45 },
        { id: "difference-units", label: "Maximum revenue below the target, in hundreds of thousands", answer: 5 },
        { id: "intersection-count", label: "Number of intersections", answer: 0 },
        { id: "meets-target", label: "Can the company meet the target?", answer: "no" },
      ],
      graph: {
        domain: [0, 30],
        range: [0, 60],
        functions: [{ expression: "-0.2x^2 + 6x" }],
        horizontalTargetField: "target-units",
        axisLabels: ["Price x (dollars)", "Revenue R (hundreds of thousands of dollars)"],
        expectedPoints: [{ x: 15, y: 45 }],
        instruction: "Plot the maximum point. Use the graph to compare the revenue curve with the target line.",
      },
    },
  },
  // Source: Reveal p. 60; Word practice Exercises 18–23. CCSS: A-REI.D.10.
  {
    number: 5,
    title: "Graph a system with a sideways parabola",
    worked: String.raw`Solve the system by graphing.

$$y=x^2$$
$$x=\frac15(y-6)^2+\frac65$$

### Step 1. Make a table for $y=x^2$.

| $x$ | $y=x^2$ |
|---:|---:|
| $-2$ | $4$ |
| $-1$ | $1$ |
| $0$ | $0$ |
| $1$ | $1$ |
| $2$ | $4$ |
| $3$ | $9$ |
| $4$ | $16$ |

### Step 2. Make a table for the sideways parabola.

Use displayed $y$ as the input in the right side. The output is displayed $x$.

| Displayed $y$ | $x=\frac15(y-6)^2+\frac65$ |
|---:|---:|
| $3$ | $3$ |
| $4$ | $2$ |
| $5$ | $\frac75$ |
| $6$ | $\frac65$ |
| $7$ | $\frac75$ |
| $8$ | $2$ |
| $9$ | $3$ |

### Step 3. Graph the points and read the intersections.

The tables give the shared points $(2,4)$ and $(3,9)$. The graphs intersect at these two points.

$$\boxed{(2,4),\ (3,9)}$$`,
    workedGraph: {
      domain: [-3, 5],
      range: [0, 10],
      functions: [
        { expression: "x^2" },
        // Here x is the displayed y-coordinate, the independent value for this sideways relation.
        { expression: "(1/5)(x - 6)^2 + 6/5", orientation: "horizontal" },
      ],
      points: [
        { x: -2, y: 4 },
        { x: -1, y: 1 },
        { x: 1, y: 1 },
        { x: 2, y: 4, label: true },
        { x: 3, y: 9, label: true },
      ],
      instruction: "The horizontal function uses displayed y as its independent value. The curves intersect at (2, 4) and (3, 9).",
    },
    workedAfterGraph: String.raw`At $x=2$, the sideways parabola contains both $(2,4)$ and $(2,8)$. It defines $x$ as a function of $y$.`,
    guided: {
      prompt: String.raw`Complete both tables for the system. For the sideways relation, use displayed $y$ as the independent value and calculate $x$. For the other relation, use displayed $x$ as the independent value and calculate $y$. Plot the shared ordered pairs and enter each coordinate.

$$x=(y-2)^2$$
$$y=x^2+2$$`,
      fields: [
        {
          id: "side-y-1",
          label: "Sideways relation output when displayed y = 1",
          hint: "Substitute the displayed y-value into the right side of the sideways relation.",
          answer: 1,
        },
        { id: "side-y-2", label: "Sideways relation output when displayed y = 2", answer: 0 },
        { id: "side-y-3", label: "Sideways relation output when displayed y = 3", answer: 1 },
        { id: "vertical-x-0", label: "Vertical relation output when x = 0", answer: 2 },
        { id: "vertical-x-1", label: "Vertical relation output when x = 1", answer: 3 },
        { id: "vertical-x-2", label: "Vertical relation output when x = 2", answer: 6 },
        { id: "first-x", label: "First intersection x-coordinate", answer: 0 },
        { id: "first-y", label: "First intersection y-coordinate", answer: 2 },
        { id: "second-x", label: "Second intersection x-coordinate", answer: 1 },
        { id: "second-y", label: "Second intersection y-coordinate", answer: 3 },
      ],
      table: {
        rows: [
          { input: "Sideways relation: displayed y = 1", fieldId: "side-y-1" },
          { input: "Sideways relation: displayed y = 2", fieldId: "side-y-2" },
          { input: "Sideways relation: displayed y = 3", fieldId: "side-y-3" },
          { input: "Vertical relation: x = 0", fieldId: "vertical-x-0" },
          { input: "Vertical relation: x = 1", fieldId: "vertical-x-1" },
          { input: "Vertical relation: x = 2", fieldId: "vertical-x-2" },
        ],
      },
      graph: {
        domain: [-1, 4],
        range: [0, 5],
        functionTables: [
          {
            rows: [
              { input: 0, fieldId: "vertical-x-0" },
              { input: 1, fieldId: "vertical-x-1" },
              { input: 2, fieldId: "vertical-x-2" },
            ],
          },
          {
            orientation: "horizontal",
            rows: [
              { input: 1, fieldId: "side-y-1" },
              { input: 2, fieldId: "side-y-2" },
              { input: 3, fieldId: "side-y-3" },
            ],
          },
        ],
        expectedPoints: [{ x: 0, y: 2 }, { x: 1, y: 3 }],
        instruction: "Plot both shared points from your tables.",
      },
    },
    independent: {
      prompt: String.raw`Complete both tables for the system. Use displayed $y$ as the independent value in the sideways relation. Use displayed $x$ as the independent value in the other relation. Plot every shared ordered pair and enter each coordinate.

$$x=(y-3)^2+2$$
$$y=(x-2)^2+3$$`,
      fields: [
        { id: "side-y-2", label: "Sideways relation output when displayed y = 2", answer: 3 },
        { id: "side-y-3", label: "Sideways relation output when displayed y = 3", answer: 2 },
        { id: "side-y-4", label: "Sideways relation output when displayed y = 4", answer: 3 },
        { id: "vertical-x-1", label: "Vertical relation output when x = 1", answer: 4 },
        { id: "vertical-x-2", label: "Vertical relation output when x = 2", answer: 3 },
        { id: "vertical-x-3", label: "Vertical relation output when x = 3", answer: 4 },
        { id: "first-x", label: "First intersection x-coordinate", answer: 2 },
        { id: "first-y", label: "First intersection y-coordinate", answer: 3 },
        { id: "second-x", label: "Second intersection x-coordinate", answer: 3 },
        { id: "second-y", label: "Second intersection y-coordinate", answer: 4 },
      ],
      table: {
        rows: [
          { input: "Sideways relation: displayed y = 2", fieldId: "side-y-2" },
          { input: "Sideways relation: displayed y = 3", fieldId: "side-y-3" },
          { input: "Sideways relation: displayed y = 4", fieldId: "side-y-4" },
          { input: "Vertical relation: x = 1", fieldId: "vertical-x-1" },
          { input: "Vertical relation: x = 2", fieldId: "vertical-x-2" },
          { input: "Vertical relation: x = 3", fieldId: "vertical-x-3" },
        ],
      },
      graph: {
      domain: [-1, 4],
        range: [0, 6],
        functionTables: [
          {
            rows: [
              { input: 1, fieldId: "vertical-x-1" },
              { input: 2, fieldId: "vertical-x-2" },
              { input: 3, fieldId: "vertical-x-3" },
            ],
          },
          {
            orientation: "horizontal",
            rows: [
              { input: 2, fieldId: "side-y-2" },
              { input: 3, fieldId: "side-y-3" },
              { input: 4, fieldId: "side-y-4" },
            ],
          },
        ],
        expectedPoints: [{ x: 2, y: 3 }, { x: 3, y: 4 }],
        instruction: "Plot the shared points from your tables.",
      },
    },
  },
  // Source: Reveal p. 61; Word practice Exercises 24–29. CCSS: HSA-REI.B.4b component.
  {
    number: 6,
    title: "Solve a quadratic-quadratic system by substitution",
    worked: String.raw`Solve the system.

$$2x^2-y=4$$
$$y=-\frac12x^2+6$$

### Step 1. Solve the first equation for $y$.

$$y=2x^2-4$$

### Step 2. Set the expressions for $y$ equal.

$$2x^2-4=-\frac12x^2+6$$

### Step 3. Solve the resulting quadratic equation.

$$\frac52x^2=10$$
$$x^2=4$$
$$x=2\quad\text{or}\quad x=-2$$

### Step 4. Find the matching $y$-values.

For either $x=2$ or $x=-2$, $y=-\frac12(4)+6=4$.

### Step 5. State the solutions as ordered pairs.

$$\boxed{(2,4),\ (-2,4)}$$`,
    guided: {
      prompt: String.raw`Solve the system by substitution. Isolate $y$ in the first equation, set the expressions for $y$ equal, solve for both $x$-values, find each matching $y$-value, and state both ordered-pair solutions.

$$3x^2-y=3$$
$$y=-x^2+13$$`,
      fields: [
        {
          id: "first-y",
          label: "Expression for y from the first equation",
          hint: "Move y to the right, then move the constant to the other side.",
          answer: "3x^2-3",
        },
        { id: "equated", label: "Equation after setting the expressions equal", answer: "3x^2-3=-x^2+13" },
        { id: "zero-form", label: "Equation in zero form with leading coefficient 4", answer: "4x^2-16=0" },
        { id: "x-squared", label: "Value of x squared", answer: 4 },
        { id: "positive-x", label: "Positive x-value", answer: 2 },
        { id: "negative-x", label: "Negative x-value", answer: -2 },
        { id: "y-value", label: "Matching y-value for both solutions", answer: 9 },
      ],
    },
    independent: {
      prompt: String.raw`Solve the system by substitution. Rewrite the first equation to isolate $y$. Set the two expressions for $y$ equal. Find both $x$-values, both matching $y$-values, and state both ordered-pair solutions.

$$2x^2-y=3$$
$$y=-2x^2+33$$`,
      fields: [
        { id: "first-y", label: "Expression for y from the first equation", answer: "2x^2-3" },
        { id: "equated", label: "Equation after setting the expressions equal", answer: "2x^2-3=-2x^2+33" },
        { id: "zero-form", label: "Equation in zero form with leading coefficient 4", answer: "4x^2-36=0" },
        { id: "x-squared", label: "Value of x squared", answer: 9 },
        { id: "positive-x", label: "Positive x-value", answer: 3 },
        { id: "negative-x", label: "Negative x-value", answer: -3 },
        { id: "y-value", label: "Matching y-value for both solutions", answer: 15 },
      ],
    },
  },
  // Source: Reveal p. 62; Word practice Exercises 30–32 and 34–35. CCSS: HSA-REI.D.11.
  {
    number: 7,
    title: "Use two quadratic graphs to solve an equation",
    worked: String.raw`Solve $2x^2-3x+8=11-4x^2$ by graphing.

### Step 1. Graph each side as a function of $x$.

$$y=2x^2-3x+8$$
$$y=11-4x^2$$

### Step 2. Read the intersection points.

The graphs intersect at $(-\frac12,10)$ and $(1,7)$.

### Step 3. Use the intersection $x$-coordinates to solve the equation.

At an intersection, the two expressions for $y$ are equal. The equation's solutions are $x=-\frac12$ and $x=1$.

$$\boxed{x=-\frac12,\ 1}$$`,
    workedGraph: {
      domain: [-2, 2],
      range: [4, 22],
      functions: [{ expression: "2x^2 - 3x + 8" }, { expression: "11 - 4x^2" }],
      points: [{ x: -0.5, y: 10 }, { x: 1, y: 7 }],
      instruction: "The intersection x-coordinates, −1/2 and 1, solve the equation.",
    },
    guided: {
      prompt: String.raw`Solve $3x^2+2x+4=-2x^2+7x+14$ by graphing. Graph each side as a function. Select both intersections and enter their x-coordinates as the equation's solutions.`,
      fields: [
        {
          id: "first-function",
          label: "First function",
          hint: "Write y equal to the left side of the equation.",
          answer: "y=3x^2+2x+4",
        },
        { id: "second-function", label: "Second function", answer: "y=-2x^2+7x+14" },
        { id: "first-root", label: "Smaller solution x-value", answer: -1 },
        { id: "second-root", label: "Larger solution x-value", answer: 2 },
      ],
      graph: {
        domain: [-3, 3],
        range: [-5, 24],
        functionFields: ["first-function", "second-function"],
        expectedPoints: [{ x: -1, y: 5 }, { x: 2, y: 20 }],
        instruction: "Select both intersections. Enter their x-coordinates as equation solutions.",
      },
    },
    independent: {
      prompt: String.raw`Solve $3x^2+x+5=x^2-x+9$ by graphing. Graph each side as a function. Select both intersection points, then enter their x-coordinates as the equation's solutions.`,
      fields: [
        { id: "first-function", label: "First function", answer: "y=3x^2+x+5" },
        { id: "second-function", label: "Second function", answer: "y=x^2-x+9" },
        { id: "first-root", label: "Smaller solution x-value", answer: -2 },
        { id: "second-root", label: "Larger solution x-value", answer: 1 },
      ],
      graph: {
        domain: [-4, 3],
        range: [-4, 28],
        functionFields: ["first-function", "second-function"],
        expectedPoints: [{ x: -2, y: 15 }, { x: 1, y: 9 }],
        instruction: "Select both intersections. Enter their x-coordinates as equation solutions.",
      },
    },
  },
];
