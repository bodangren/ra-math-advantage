import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

export const lesson12Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Solve a quadratic equation with one real root by graphing",
    worked: String.raw`Solve $10-x^2=4x+14$ by graphing its related function.

### Step 1. Write the related function.

Subtract $10$ from both sides and add $x^2$ to both sides.

$$0=x^2+4x+4$$

Use the polynomial to define the related function.

$$y=x^2+4x+4$$

### Step 2. Find the axis of symmetry.

For $y=ax^2+bx+c$, the axis is $x=-\frac{b}{2a}$. Here, $a=1$ and $b=4$.

$$x=-\frac{4}{2(1)}=-2$$

### Step 3. Make a value table.

| $x$ | $y=x^2+4x+4$ | $y$ |
|---:|:---|---:|
| $-4$ | $16-16+4$ | $4$ |
| $-3$ | $9-12+4$ | $1$ |
| $-2$ | $4-8+4$ | $0$ |
| $-1$ | $1-4+4$ | $1$ |
| $0$ | $0+0+4$ | $4$ |

### Step 4. Plot the points and identify the root.

Plot $(-4,4)$, $(-3,1)$, $(-2,0)$, $(-1,1)$, and $(0,4)$. Draw the upward-opening parabola through them.`,
    workedGraph: {
      domain: [-6, 4],
      range: [-3, 7],
      functions: [
        {
          expression: "x^2 + 4x + 4",
        },
      ],
      points: [
        {
          x: -4,
          y: 4,
        },
        {
          x: -3,
          y: 1,
        },
        {
          x: -2,
          y: 0,
        },
        {
          x: -1,
          y: 1,
        },
        {
          x: 0,
          y: 4,
        },
      ],
      instruction:
        "The horizontal axis is x. The vertical axis is y. The curve touches the x-axis at its repeated root.",
    },
    guided: {
      prompt:
        "Solve $10-2x^2=8x+18$ by graphing. First rewrite the equation with zero on one side and leading coefficient 2. Then write the related function. Complete the table and plot its points. State the root. Use the number of intercepts and the shape of the curve at the intercept to explain the result.",
      fields: [
        {
          id: "zero-form",
          label: "Equation in zero form",
          answer: "0=2x^2+8x+8",
          hint: "Move the variable terms and constants to the same side.",
        },
        {
          id: "related-function",
          label: "Related function",
          hint: "Set the left side of the equation equal to y.",
          answer: "y=2x^2+8x+8",
        },
        {
          id: "axis",
          label: "Axis of symmetry (enter its x-coordinate)",
          hint: "Use x = −b/(2a).",
          answer: -2,
        },
        {
          id: "table-1",
          label: "y-value when x = -4",
          answer: 8,
        },
        {
          id: "table-2",
          label: "y-value when x = -3",
          answer: 2,
        },
        {
          id: "table-3",
          label: "y-value when x = -2",
          answer: 0,
        },
        {
          id: "table-4",
          label: "y-value when x = -1",
          answer: 2,
        },
        {
          id: "table-5",
          label: "y-value when x = 0",
          answer: 8,
        },
        {
          id: "root",
          label: "Single real root",
          answer: -2,
        },
        {
          id: "reason",
          label: "Number of x-intercepts that explains the result",
          hint: "Describe how the graph meets the x-axis.",
          answer: 1,
        },
        {
          id: "contact",
          label: "At the intercept, enter touches or crosses",
          answer: ["touches", "touch"],
        },
      ],
      graph: {
        domain: [-6, 4],
        range: [-1, 10],
        expectedPoints: [
          {
            x: -4,
            y: 8,
          },
          {
            x: -3,
            y: 2,
          },
          {
            x: -2,
            y: 0,
          },
          {
            x: -1,
            y: 2,
          },
          {
            x: 0,
            y: 8,
          },
        ],
        instruction:
          "The horizontal axis is x. The vertical axis is y. Plot the table points and sketch the related parabola.",
      },
      table: {
        rows: [
          {
            input: "-4",
            fieldId: "table-1",
          },
          {
            input: "-3",
            fieldId: "table-2",
          },
          {
            input: "-2",
            fieldId: "table-3",
          },
          {
            input: "-1",
            fieldId: "table-4",
          },
          {
            input: "0",
            fieldId: "table-5",
          },
        ],
      },
    },
    independent: {
      prompt:
        "Solve $5-3x^2=-12x+17$ by graphing. First rewrite the equation with zero on one side and leading coefficient 3. Then write the related function. Complete the table and plot its points. State the root. Use the number of intercepts and the shape of the curve at the intercept to explain the result.",
      fields: [
        {
          id: "zero-form",
          label: "Equation in zero form",
          answer: "0=3x^2-12x+12",
        },
        {
          id: "related-function",
          label: "Related function",
          answer: "y=3x^2-12x+12",
        },
        {
          id: "axis",
          label: "Axis of symmetry (enter its x-coordinate)",
          answer: 2,
        },
        {
          id: "table-1",
          label: "y-value when x = 0",
          answer: 12,
        },
        {
          id: "table-2",
          label: "y-value when x = 1",
          answer: 3,
        },
        {
          id: "table-3",
          label: "y-value when x = 2",
          answer: 0,
        },
        {
          id: "table-4",
          label: "y-value when x = 3",
          answer: 3,
        },
        {
          id: "table-5",
          label: "y-value when x = 4",
          answer: 12,
        },
        {
          id: "root",
          label: "Single real root",
          answer: 2,
        },
        {
          id: "reason",
          label: "Number of x-intercepts that explains the result",
          answer: 1,
        },
        {
          id: "contact",
          label: "At the intercept, enter touches or crosses",
          answer: ["touches", "touch"],
        },
      ],
      graph: {
        domain: [-3, 7],
        range: [-1, 14],
        expectedPoints: [
          {
            x: 0,
            y: 12,
          },
          {
            x: 1,
            y: 3,
          },
          {
            x: 2,
            y: 0,
          },
          {
            x: 3,
            y: 3,
          },
          {
            x: 4,
            y: 12,
          },
        ],
        instruction:
          "The horizontal axis is x. The vertical axis is y. Plot the table points and sketch the related parabola.",
      },
      table: {
        rows: [
          {
            input: "0",
            fieldId: "table-1",
          },
          {
            input: "1",
            fieldId: "table-2",
          },
          {
            input: "2",
            fieldId: "table-3",
          },
          {
            input: "3",
            fieldId: "table-4",
          },
          {
            input: "4",
            fieldId: "table-5",
          },
        ],
      },
    },
    workedAfterGraph: String.raw`It touches the $x$-axis at $(-2,0)$. The equation has one real root, $x=-2$, because the graph has one $x$-intercept.`,
  },
  {
    number: 2,
    title: "Model two numbers with a quadratic equation",
    worked: String.raw`Find two real numbers with a sum of $24$ and a product of $143$.

### Step 1. Represent the numbers.

Let one number be $x$. Since their sum is $24$, the other number is $24-x$.

### Step 2. Write the product equation and zero form.

$$x(24-x)=143$$

$$24x-x^2=143$$

$$x^2-24x+143=0$$

The related function is $y=x^2-24x+143$.

### Step 3. Use a table and graph to find the roots.

| $x$ | $y=x^2-24x+143$ | $y$ |
|---:|:---|---:|
| $9$ | $81-216+143$ | $8$ |
| $10$ | $100-240+143$ | $3$ |
| $11$ | $121-264+143$ | $0$ |
| $12$ | $144-288+143$ | $-1$ |
| $13$ | $169-312+143$ | $0$ |
| $14$ | $196-336+143$ | $3$ |
| $15$ | $225-360+143$ | $8$ |`,
    workedGraph: {
      domain: [-1, 19],
      range: [-3, 14],
      functions: [
        {
          expression: "x^2 - 24x + 143",
        },
      ],
      points: [
        {
          x: 9,
          y: 8,
        },
        {
          x: 10,
          y: 3,
        },
        {
          x: 11,
          y: 0,
        },
        {
          x: 12,
          y: -1,
        },
        {
          x: 13,
          y: 0,
        },
        {
          x: 14,
          y: 3,
        },
        {
          x: 15,
          y: 8,
        },
      ],
      instruction:
        "The horizontal axis is the number x. The vertical axis is y. The curve crosses the x-axis at the two roots.",
    },
    guided: {
      prompt:
        "Two real numbers have a sum of 20 and a product of 96. Let one number be x. Write the other number, write the product equation with 96 on the right, then put the equation in zero form with a positive x² coefficient. Complete the table, plot the points, and use the graph to find the roots. State the pair and check its sum and product.",
      fields: [
        {
          id: "second-number",
          label: "Other number in terms of x",
          hint: "The two numbers must add to 20.",
          answer: "20-x",
        },
        {
          id: "product-equation",
          label: "Product equation",
          hint: "Multiply x by the other number and set the product equal to 96.",
          answer: "x(20-x)=96",
        },
        {
          id: "zero-form",
          label: "Equation in zero form",
          hint: "Move every term to one side and make the leading coefficient positive.",
          answer: "x^2-20x+96=0",
        },
        {
          id: "table-1",
          label: "y-value when x = 6",
          answer: 12,
        },
        {
          id: "table-2",
          label: "y-value when x = 8",
          answer: 0,
        },
        {
          id: "table-3",
          label: "y-value when x = 10",
          answer: -4,
        },
        {
          id: "table-4",
          label: "y-value when x = 12",
          answer: 0,
        },
        {
          id: "table-5",
          label: "y-value when x = 14",
          answer: 12,
        },
        {
          id: "roots",
          label: "Roots of the related function (separate the two numbers with a comma)",
          answer: ["8,12", "12,8", "(8,12)", "(12,8)", "{8,12}", "{12,8}"],
        },
        {
          id: "pair",
          label: "The two numbers (separate the two numbers with a comma)",
          answer: ["8,12", "12,8", "(8,12)", "(12,8)", "{8,12}", "{12,8}"],
        },
        {
          id: "sum-check",
          label: "Sum of your two numbers",
          answer: 20,
        },
        {
          id: "product-check",
          label: "Product of your two numbers",
          answer: 96,
        },
      ],
      graph: {
        domain: [0, 20],
        range: [-6, 18],
        instruction:
          "The horizontal axis is x. The vertical axis is y. Plot the table points and sketch the related parabola.",
        expectedPoints: [
          {
            x: 6,
            y: 12,
          },
          {
            x: 8,
            y: 0,
          },
          {
            x: 10,
            y: -4,
          },
          {
            x: 12,
            y: 0,
          },
          {
            x: 14,
            y: 12,
          },
        ],
      },
      table: {
        rows: [
          {
            input: "6",
            fieldId: "table-1",
          },
          {
            input: "8",
            fieldId: "table-2",
          },
          {
            input: "10",
            fieldId: "table-3",
          },
          {
            input: "12",
            fieldId: "table-4",
          },
          {
            input: "14",
            fieldId: "table-5",
          },
        ],
      },
    },
    independent: {
      prompt:
        "Two real numbers have a sum of 9 and a product of −36. Let one number be x. Write the other number, write the product equation with -36 on the right, then put the equation in zero form with a positive x² coefficient. Complete the table, plot the points, and use the graph to find the roots. State the pair and check its sum and product.",
      fields: [
        {
          id: "second-number",
          label: "Other number in terms of x",
          answer: "9-x",
        },
        {
          id: "product-equation",
          label: "Product equation",
          answer: "x(9-x)=-36",
        },
        {
          id: "zero-form",
          label: "Equation in zero form",
          answer: "x^2-9x-36=0",
        },
        {
          id: "table-1",
          label: "y-value when x = -4",
          answer: 16,
        },
        {
          id: "table-2",
          label: "y-value when x = -3",
          answer: 0,
        },
        {
          id: "table-3",
          label: "y-value when x = 0",
          answer: -36,
        },
        {
          id: "table-4",
          label: "y-value when x = 9",
          answer: -36,
        },
        {
          id: "table-5",
          label: "y-value when x = 12",
          answer: 0,
        },
        {
          id: "roots",
          label: "Roots of the related function (separate the two numbers with a comma)",
          answer: ["-3,12", "12,-3", "(-3,12)", "(12,-3)", "{-3,12}", "{12,-3}"],
        },
        {
          id: "pair",
          label: "The two numbers (separate the two numbers with a comma)",
          answer: ["-3,12", "12,-3", "(-3,12)", "(12,-3)", "{-3,12}", "{12,-3}"],
        },
        {
          id: "sum-check",
          label: "Sum of your two numbers",
          answer: 9,
        },
        {
          id: "product-check",
          label: "Product of your two numbers",
          answer: -36,
        },
      ],
      graph: {
        domain: [-5, 15],
        range: [-60, 30],
        instruction:
          "The horizontal axis is x. The vertical axis is y. Plot the table points and sketch the related parabola.",
        expectedPoints: [
          {
            x: -4,
            y: 16,
          },
          {
            x: -3,
            y: 0,
          },
          {
            x: 0,
            y: -36,
          },
          {
            x: 9,
            y: -36,
          },
          {
            x: 12,
            y: 0,
          },
        ],
      },
      table: {
        rows: [
          {
            input: "-4",
            fieldId: "table-1",
          },
          {
            input: "-3",
            fieldId: "table-2",
          },
          {
            input: "0",
            fieldId: "table-3",
          },
          {
            input: "9",
            fieldId: "table-4",
          },
          {
            input: "12",
            fieldId: "table-5",
          },
        ],
      },
    },
    workedAfterGraph: String.raw`The graph crosses the x-axis at $x=11$ and $x=13$.

### Step 4. State and check the pair.

The numbers are $11$ and $13$. Their sum is $11+13=24$. Their product is $11(13)=143$. Both conditions are true.`,
  },
  {
    number: 3,
    title: "Locate noninteger roots between consecutive integers",
    worked: String.raw`Solve $-x^2+3x+7=0$ by using a table and graph. Report the consecutive integers that bracket each root.

### Step 1. Make a table near each x-intercept.

| $x$ | $y=-x^2+3x+7$ | $y$ |
|---:|:---|---:|
| $-3$ | $-9-9+7$ | $-11$ |
| $-2$ | $-4-6+7$ | $-3$ |
| $-1$ | $-1-3+7$ | $3$ |
| $0$ | $0+0+7$ | $7$ |
| $3$ | $-9+9+7$ | $7$ |
| $4$ | $-16+12+7$ | $3$ |
| $5$ | $-25+15+7$ | $-3$ |

### Step 2. Plot the points and locate sign changes.

Plot $(-3,-11)$, $(-2,-3)$, $(-1,3)$, $(0,7)$, $(3,7)$, $(4,3)$, and $(5,-3)$. The left values change sign between $x=-2$ and $x=-1$. The right values change sign between $x=4$ and $x=5$.`,
    workedGraph: {
      domain: [-4, 6],
      range: [-14, 10],
      functions: [
        {
          expression: "-x^2 + 3x + 7",
        },
      ],
      points: [
        {
          x: -3,
          y: -11,
        },
        {
          x: -2,
          y: -3,
        },
        {
          x: -1,
          y: 3,
        },
        {
          x: 0,
          y: 7,
        },
        {
          x: 3,
          y: 7,
        },
        {
          x: 4,
          y: 3,
        },
        {
          x: 5,
          y: -3,
        },
      ],
      instruction:
        "The horizontal axis is x. The vertical axis is y. The curve crosses once in each sign-change interval.",
    },
    guided: {
      prompt:
        "Make a table and graph for $y=x^2-4x-1$ to locate its two roots. Complete the table, plot its points, then state the consecutive integers that bracket each root. Enter the smaller integer first.",
      fields: [
        {
          id: "table-1",
          label: "y-value when x = -1",
          answer: 4,
        },
        {
          id: "table-2",
          label: "y-value when x = 0",
          answer: -1,
        },
        {
          id: "table-3",
          label: "y-value when x = 4",
          answer: -1,
        },
        {
          id: "table-4",
          label: "y-value when x = 5",
          answer: 4,
        },
        {
          id: "left-bracket",
          label: "Consecutive integers that bracket the left root",
          hint: "Find where the table values change sign on the left side.",
          answer: ["(-1,0)", "-1,0", "-1<x<0", "0>x>-1"],
        },
        {
          id: "right-bracket",
          label: "Consecutive integers that bracket the right root",
          hint: "Find where the table values change sign on the right side.",
          answer: ["(4,5)", "4,5", "4<x<5", "5>x>4"],
        },
      ],
      graph: {
        domain: [-3, 7],
        range: [-3, 12],
        instruction:
          "The horizontal axis is x. The vertical axis is y. Plot the four table points and sketch the related parabola. Use the table and graph to locate each crossing.",
        expectedPoints: [
          {
            x: -1,
            y: 4,
          },
          {
            x: 0,
            y: -1,
          },
          {
            x: 4,
            y: -1,
          },
          {
            x: 5,
            y: 4,
          },
        ],
      },
      table: {
        rows: [
          {
            input: "-1",
            fieldId: "table-1",
          },
          {
            input: "0",
            fieldId: "table-2",
          },
          {
            input: "4",
            fieldId: "table-3",
          },
          {
            input: "5",
            fieldId: "table-4",
          },
        ],
      },
    },
    independent: {
      prompt:
        "Make a table and graph for $y=x^2+2x-4$ to locate its two roots. Complete the table, plot its points, then state the consecutive integers that bracket each root. Enter the smaller integer first.",
      fields: [
        {
          id: "table-1",
          label: "y-value when x = -4",
          answer: 4,
        },
        {
          id: "table-2",
          label: "y-value when x = -3",
          answer: -1,
        },
        {
          id: "table-3",
          label: "y-value when x = 1",
          answer: -1,
        },
        {
          id: "table-4",
          label: "y-value when x = 2",
          answer: 4,
        },
        {
          id: "left-bracket",
          label: "Consecutive integers that bracket the left root",
          answer: ["(-4,-3)", "-4,-3", "-4<x<-3", "-3>x>-4"],
        },
        {
          id: "right-bracket",
          label: "Consecutive integers that bracket the right root",
          answer: ["(1,2)", "1,2", "1<x<2", "2>x>1"],
        },
      ],
      graph: {
        domain: [-6, 4],
        range: [-6, 10],
        instruction:
          "The horizontal axis is x. The vertical axis is y. Plot the four table points and sketch the related parabola. Use the table and graph to locate each crossing.",
        expectedPoints: [
          {
            x: -4,
            y: 4,
          },
          {
            x: -3,
            y: -1,
          },
          {
            x: 1,
            y: -1,
          },
          {
            x: 2,
            y: 4,
          },
        ],
      },
      table: {
        rows: [
          {
            input: "-4",
            fieldId: "table-1",
          },
          {
            input: "-3",
            fieldId: "table-2",
          },
          {
            input: "1",
            fieldId: "table-3",
          },
          {
            input: "2",
            fieldId: "table-4",
          },
        ],
      },
    },
    workedAfterGraph: String.raw`### Step 3. Report the root intervals.

The roots are not integers. The left root is between $-2$ and $-1$. The right root is between $4$ and $5$.`,
  },
  {
    number: 4,
    title: "Refine table intervals to approximate roots",
    worked: String.raw`Approximate the roots of $-x^2+5x-1=0$ to the nearest thousandth.

### Step 1. Use integer inputs to find sign changes.

| $x$ | $y=-x^2+5x-1$ | $y$ |
|---:|:---|---:|
| $0$ | $0+0-1$ | $-1$ |
| $1$ | $-1+5-1$ | $3$ |
| $4$ | $-16+20-1$ | $3$ |
| $5$ | $-25+25-1$ | $-1$ |

There is one root in $(0,1)$ and one root in $(4,5)$.

### Step 2. Refine the table to tenths.

| Left input $x$ | $y$ | Right input $x$ | $y$ |
|---:|---:|---:|---:|
| $0.2$ | $-0.04$ | $4.7$ | $0.41$ |
| $0.3$ | $0.41$ | $4.8$ | $-0.04$ |

The roots are in $(0.2,0.3)$ and $(4.7,4.8)$.

### Step 3. Refine the table to hundredths.

| Left input $x$ | $y$ | Right input $x$ | $y$ |
|---:|---:|---:|---:|
| $0.20$ | $-0.0400$ | $4.79$ | $0.0059$ |
| $0.21$ | $0.0059$ | $4.80$ | $-0.0400$ |

The roots are in $(0.20,0.21)$ and $(4.79,4.80)$.

### Step 4. Refine the table to thousandths.

| Left input $x$ | $y$ | Right input $x$ | $y$ |
|---:|---:|---:|---:|
| $0.208$ | $-0.003264$ | $4.791$ | $0.001319$ |
| $0.209$ | $0.001319$ | $4.792$ | $-0.003264$ |

The roots are in $(0.208,0.209)$ and $(4.791,4.792)$.

### Step 5. Round to the nearest thousandth.

Check the midpoint of each interval. At $x=0.2085$ and $x=4.7915$, $y=-0.00097225<0$. The left root is above $0.2085$, and the right root is below $4.7915$. The roots round to $0.209$ and $4.791$.`,
    workedGraph: {
      domain: [-2, 8],
      range: [-3, 7],
      functions: [
        {
          expression: "-x^2 + 5x - 1",
        },
      ],
      points: [
        {
          x: 0,
          y: -1,
        },
        {
          x: 1,
          y: 3,
        },
        {
          x: 4,
          y: 3,
        },
        {
          x: 5,
          y: -1,
        },
      ],
      instruction:
        "The horizontal axis is x. The vertical axis is y. The table refines each graph crossing to the nearest thousandth.",
    },
    guided: {
      prompt:
        "Use a sign-change table to approximate both roots of $-x^2+4x-2=0$ to the nearest hundredth. First find integer brackets. Enter the smaller integer first. Then refine the table to hundredths and report both roots. Use the midpoint rows to decide which hundredth is closer.",
      fields: [
        {
          id: "left-coarse",
          label: "Integer bracket for the left root",
          hint: "Compare the values at x = 0 and x = 1.",
          answer: ["(0,1)", "0,1", "0<x<1", "1>x>0"],
        },
        {
          id: "right-coarse",
          label: "Integer bracket for the right root",
          hint: "Compare the values at x = 3 and x = 4.",
          answer: ["(3,4)", "3,4", "3<x<4", "4>x>3"],
        },
        {
          id: "left-y-058",
          label: "Function value at x = 0.58",
          hint: "Evaluate −x² + 4x − 2.",
          answer: -0.0164,
        },
        {
          id: "left-y-059",
          label: "Function value at x = 0.59",
          answer: 0.0119,
        },
        {
          id: "right-y-341",
          label: "Function value at x = 3.41",
          answer: 0.0119,
        },
        {
          id: "right-y-342",
          label: "Function value at x = 3.42",
          answer: -0.0164,
        },
        {
          id: "left-int-y0",
          label: "Function value at x = 0",
          answer: -2,
        },
        {
          id: "left-int-y1",
          label: "Function value at x = 1",
          answer: 1,
        },
        {
          id: "right-int-y3",
          label: "Function value at x = 3",
          answer: 1,
        },
        {
          id: "right-int-y4",
          label: "Function value at x = 4",
          answer: -2,
        },
        {
          id: "midpoint-1",
          label: "Exact function value at x = 0.585",
          answer: -0.002225,
        },
        {
          id: "midpoint-2",
          label: "Exact function value at x = 3.415",
          answer: -0.002225,
        },
        {
          id: "left-root",
          label: "Left root to the nearest hundredth",
          answer: {
            value: 0.59,
            tolerance: 0.0001,
          },
        },
        {
          id: "right-root",
          label: "Right root to the nearest hundredth",
          answer: {
            value: 3.41,
            tolerance: 0.0001,
          },
        },
      ],
      graph: {
        domain: [-1, 5],
        range: [-5, 3],
        functions: [
          {
            expression: "-x^2 + 4x - 2",
          },
        ],
        instruction:
          "The horizontal axis is x. The vertical axis is y. Use the graph to see the two crossings, then use smaller table increments.",
      },
      table: {
        rows: [
          {
            input: "0",
            fieldId: "left-int-y0",
          },
          {
            input: "1",
            fieldId: "left-int-y1",
          },
          {
            input: "3",
            fieldId: "right-int-y3",
          },
          {
            input: "4",
            fieldId: "right-int-y4",
          },
          {
            input: "0.58",
            fieldId: "left-y-058",
          },
          {
            input: "0.585",
            fieldId: "midpoint-1",
          },
          {
            input: "0.59",
            fieldId: "left-y-059",
          },
          {
            input: "3.41",
            fieldId: "right-y-341",
          },
          {
            input: "3.415",
            fieldId: "midpoint-2",
          },
          {
            input: "3.42",
            fieldId: "right-y-342",
          },
        ],
      },
    },
    independent: {
      prompt:
        "Use a sign-change table to approximate both roots of $2x^2-5x+1=0$ to the nearest hundredth. First find integer brackets. Enter the smaller integer first. Then refine the table to hundredths and report both roots. Use the midpoint rows to decide which hundredth is closer.",
      fields: [
        {
          id: "left-coarse",
          label: "Integer bracket for the left root",
          answer: ["(0,1)", "0,1", "0<x<1", "1>x>0"],
        },
        {
          id: "right-coarse",
          label: "Integer bracket for the right root",
          answer: ["(2,3)", "2,3", "2<x<3", "3>x>2"],
        },
        {
          id: "left-y-021",
          label: "Function value at x = 0.21",
          answer: 0.0382,
        },
        {
          id: "left-y-022",
          label: "Function value at x = 0.22",
          answer: -0.0032,
        },
        {
          id: "right-y-228",
          label: "Function value at x = 2.28",
          answer: -0.0032,
        },
        {
          id: "right-y-229",
          label: "Function value at x = 2.29",
          answer: 0.0382,
        },
        {
          id: "left-int-y0",
          label: "Function value at x = 0",
          answer: 1,
        },
        {
          id: "left-int-y1",
          label: "Function value at x = 1",
          answer: -2,
        },
        {
          id: "right-int-y2",
          label: "Function value at x = 2",
          answer: -1,
        },
        {
          id: "right-int-y3",
          label: "Function value at x = 3",
          answer: 4,
        },
        {
          id: "midpoint-1",
          label: "Exact function value at x = 0.215",
          answer: 0.01745,
        },
        {
          id: "midpoint-2",
          label: "Exact function value at x = 2.285",
          answer: 0.01745,
        },
        {
          id: "left-root",
          label: "Left root to the nearest hundredth",
          answer: {
            value: 0.22,
            tolerance: 0.0001,
          },
        },
        {
          id: "right-root",
          label: "Right root to the nearest hundredth",
          answer: {
            value: 2.28,
            tolerance: 0.0001,
          },
        },
      ],
      graph: {
        domain: [-1, 4],
        range: [-4, 8],
        functions: [
          {
            expression: "2x^2 - 5x + 1",
          },
        ],
        instruction:
          "The horizontal axis is x. The vertical axis is y. Use the graph to see the two crossings, then use smaller table increments.",
      },
      table: {
        rows: [
          {
            input: "0",
            fieldId: "left-int-y0",
          },
          {
            input: "1",
            fieldId: "left-int-y1",
          },
          {
            input: "2",
            fieldId: "right-int-y2",
          },
          {
            input: "3",
            fieldId: "right-int-y3",
          },
          {
            input: "0.21",
            fieldId: "left-y-021",
          },
          {
            input: "0.215",
            fieldId: "midpoint-1",
          },
          {
            input: "0.22",
            fieldId: "left-y-022",
          },
          {
            input: "2.28",
            fieldId: "right-y-228",
          },
          {
            input: "2.285",
            fieldId: "midpoint-2",
          },
          {
            input: "2.29",
            fieldId: "right-y-229",
          },
        ],
      },
    },
  },
  {
    number: 5,
    title: "Find and interpret a landing time from a height model",
    worked: String.raw`A punter kicks a football upward at $60$ feet per second. The ball starts $2$ feet above the ground. Find when it hits the ground.

### Step 1. Write the height function.

Use $h(t)=-16t^2+v_0t+h_0$, where $t$ is time in seconds. Here, $v_0=60$ feet per second and $h_0=2$ feet.

$$h(t)=-16t^2+60t+2$$

The ball hits the ground when $h(t)=0$.

### Step 2. Choose calculator bounds.

At launch, $h(0)=2$ feet. Evaluate the model at consecutive whole seconds on each side of the crossing.

$$h(3)=-16(9)+60(3)+2=38$$

$$h(4)=-16(16)+60(4)+2=-14$$

The sign changes between $3$ and $4$ seconds. Use left bound $3$ and right bound $4$ in the calculator's zero feature.`,
    workedGraph: {
      domain: [-0.5, 4.5],
      range: [-30, 70],
      functions: [
        {
          expression: "-16x^2 + 60x + 2",
        },
      ],
      points: [
        {
          x: 0,
          y: 2,
        },
        {
          x: 3,
          y: 38,
        },
        {
          x: 4,
          y: -14,
        },
        {
          x: 3.783,
          y: 0,
        },
      ],
      instruction:
        "The horizontal axis is time t in seconds. The vertical axis is height h(t) in feet. The positive x-intercept is the landing time.",
    },
    guided: {
      prompt:
        "Melah throws a baseball upward at 32 feet per second from a height of 4 feet. Write the height function $h(t)=-16t^2+v_0t+h_0$. Use a graphing calculator zero feature with bounds to find when the ball hits the ground. Give the time to the nearest tenth and explain why you reject the other zero.",
      fields: [
        {
          id: "height",
          label: "Height expression in t",
          hint: "Use the given initial height, initial velocity, and −16 coefficient. Set h(t) equal to this expression.",
          answer: "h(t)=-16t^2+32t+4",
        },
        {
          id: "left-bound",
          label: "Left integer bound for the positive zero",
          hint: "Choose the integer time before the ball reaches the ground.",
          answer: 2,
        },
        {
          id: "right-bound",
          label: "Right integer bound for the positive zero",
          hint: "Choose the next integer time after the ball reaches the ground.",
          answer: 3,
        },
        {
          id: "root",
          label: "Positive zero to the nearest tenth, in seconds",
          answer: {
            value: 2.1,
            tolerance: 0.0001,
          },
        },
        {
          id: "negative-root",
          label: "Does the negative zero occur before or after launch?",
          answer: "before",
        },
        {
          id: "interpretation",
          label: "What height in feet does the positive zero represent?",
          answer: 0,
        },
        {
          id: "event",
          label: "What event does the positive zero represent? Enter launch, peak, or landing.",
          answer: ["landing", "the landing"],
        },
      ],
      graph: {
        domain: [-1, 4],
        range: [-48, 26],
        instruction:
          "The horizontal axis is time t in seconds. The vertical axis is height h(t) in feet. Use integer left and right bounds around the positive x-intercept.",
      },
      zeroTool: true,
    },
    independent: {
      prompt:
        "A volleyball is served upward at 48 feet per second from a height of 6 feet. Write the height function $h(t)=-16t^2+v_0t+h_0$. Use a graphing calculator zero feature with bounds to find when the ball hits the ground. Give the time to the nearest tenth and explain why you reject the other zero.",
      fields: [
        {
          id: "height",
          label: "Height expression in t",
          hint: "Use the given initial height, initial velocity, and −16 coefficient. Set h(t) equal to this expression.",
          answer: "h(t)=-16t^2+48t+6",
        },
        {
          id: "left-bound",
          label: "Left integer bound for the positive zero",
          hint: "Choose the integer time before the ball reaches the ground.",
          answer: 3,
        },
        {
          id: "right-bound",
          label: "Right integer bound for the positive zero",
          hint: "Choose the next integer time after the ball reaches the ground.",
          answer: 4,
        },
        {
          id: "root",
          label: "Positive zero to the nearest tenth, in seconds",
          answer: {
            value: 3.1,
            tolerance: 0.0001,
          },
        },
        {
          id: "negative-root",
          label: "Does the negative zero occur before or after launch?",
          answer: "before",
        },
        {
          id: "interpretation",
          label: "What height in feet does the positive zero represent?",
          answer: 0,
        },
        {
          id: "event",
          label: "What event does the positive zero represent? Enter launch, peak, or landing.",
          answer: ["landing", "the landing"],
        },
      ],
      graph: {
        domain: [-1, 5],
        range: [-62, 48],
        instruction:
          "The horizontal axis is time t in seconds. The vertical axis is height h(t) in feet. Use integer left and right bounds around the positive x-intercept.",
      },
      zeroTool: true,
    },
    workedAfterGraph: String.raw`### Step 3. Find the zeros and select the physical zero.

Select the zero feature and enter the left and right bounds. Select a point near the crossing when the calculator asks for a guess. The calculator returns $t\approx3.783$. A second crossing near $t=-0.033$ occurs before launch. Negative time is before the kick, so it does not describe landing after the kick.

### Step 4. Interpret the positive zero.

Rounded to the nearest tenth, the football hits the ground about $3.8$ seconds after the kick.`,
  },
];
