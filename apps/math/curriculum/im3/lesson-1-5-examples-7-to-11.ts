import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";
import { equationOrders, squaredBinomials } from "./lesson-1-5-examples-1-to-6";

function vertexForms(expressions: string[]) {
  return expressions.flatMap((form) => [`y=${form}`, form, `${form}=y`, `f(x)=${form}`, `${form}=f(x)`]);
}

export const lesson15Examples7To11: Lesson11Example[] = [
  {
    number: 7,
    title: "Solve a nonmonic quadratic by completing the square",
    worked: String.raw`Solve $4x^2-12x-27=0$ by completing the square.

### Step 1. Divide each side by $4$.

$$x^2-3x-\frac{27}{4}=0$$

### Step 2. Move the constant term.

$$x^2-3x=\frac{27}{4}$$

### Step 3. Add the square of half the linear coefficient to each side.

Half of $-3$ is $-\frac32$. Its square is $\frac94$.

$$x^2-3x+\frac94=\frac{27}{4}+\frac94$$

### Step 4. Factor and simplify.

$$(x-\frac32)^2=9$$

### Step 5. Use the Square Root Property and solve.

$$x-\frac32=\pm3$$

$$x=\frac92\quad\text{or}\quad x=-\frac32$$

### Step 6. Check in the original equation.

For $x=\frac92$, $4x^2-12x-27=81-54-27=0$.

For $x=-\frac32$, $4x^2-12x-27=9+18-27=0$.`,
    guided: {
      prompt: String.raw`Solve $6x^2-21x+9=0$ by completing the square. Divide to make the coefficient of $x^2$ equal to 1. Enter the normalized equation, the number added to each side, the squared equation, both exact roots, and the original left side at each root.`,
      fields: [
        {
          id: "normalized",
          label: "Equation after division",
          answer: equationOrders(
            ["7/2x", "(7/2)x", "(7/2)*x", "7/2*x", "7x/2", "(7x)/2", "(7x/2)", "7*x/2", "3.5x", "3.5*x"]
              .flatMap((term) => [`x^2-${term}+3/2`, `x^2-${term}+1.5`])
              .concat("x^2+(3-7x)/2", "x^2-(7x-3)/2"),
            "0",
          ),
          hint: "Divide every term by 6.",
        },
        { id: "square-term", label: "Number added to each side", answer: 49 / 16 },
        {
          id: "squared-form",
          label: "Equation after completing the square",
          answer: equationOrders(squaredBinomials("-7/4", "-1.75", "-(7/4)", "(-7/4)"), "25/16", "1.5625"),
        },
        { id: "root-one", label: "Smaller root", answer: 1 / 2 },
        { id: "root-two", label: "Larger root", answer: 3 },
        { id: "check-one", label: "Original left side at the smaller root", answer: 0 },
        { id: "check-two", label: "Original left side at the larger root", answer: 0 },
      ],
    },
    independent: {
      prompt: String.raw`Solve $3x^2+5x-2=0$ by completing the square. Show the normalized equation and the number added to each side. Then enter the squared equation, both exact roots, and the original left side at each root.`,
      fields: [
        {
          id: "normalized",
          label: "Equation after division",
          answer: equationOrders(
            ["5/3x", "(5/3)x", "(5/3)*x", "5/3*x", "5x/3", "(5x)/3", "(5x/3)", "5*x/3"]
              .map((term) => `x^2+${term}-2/3`)
              .concat("x^2+(5x-2)/3"),
            "0",
          ),
        },
        { id: "square-term", label: "Number added to each side", answer: 25 / 36 },
        {
          id: "squared-form",
          label: "Equation after completing the square",
          answer: equationOrders(squaredBinomials("5/6", "(5/6)"), "49/36"),
        },
        { id: "root-one", label: "Smaller root", answer: -2 },
        { id: "root-two", label: "Larger root", answer: 1 / 3 },
        { id: "check-one", label: "Original left side at the smaller root", answer: 0 },
        { id: "check-two", label: "Original left side at the larger root", answer: 0 },
      ],
    },
  },
  {
    number: 8,
    title: "Solve a quadratic with imaginary solutions",
    worked: String.raw`Solve $3x^2-72x+465=0$ by completing the square.

### Step 1. Divide each side by $3$ and move the constant.

$$x^2-24x+155=0$$

$$x^2-24x=-155$$

### Step 2. Add the square of half the linear coefficient to each side.

Half of $-24$ is $-12$, and $(-12)^2=144$.

$$x^2-24x+144=-155+144$$

### Step 3. Factor and simplify.

$$(x-12)^2=-11$$

### Step 4. Use the Square Root Property.

$$x-12=\pm\sqrt{-11}=\pm i\sqrt{11}$$

### Step 5. Give both solutions.

$$x=12+i\sqrt{11}\quad\text{or}\quad x=12-i\sqrt{11}$$

The solutions are a conjugate pair. Substitution gives $3(12\pm i\sqrt{11})^2-72(12\pm i\sqrt{11})+465=0$.`,
    guided: {
      prompt: String.raw`Solve $2x^2+8x+12=0$ by completing the square. Enter the normalized equation, the number added to each side, and the squared equation. Give both roots in the form $a+ki\sqrt{r}$. Enter each signed $k$ and the positive square-free radicand $r$.`,
      fields: [
        {
          id: "normalized",
          label: "Equation after division with zero on the right",
          answer: "x^2+4x+6=0",
          hint: "Divide each term by 2.",
        },
        { id: "square-term", label: "Number added to each side", answer: 4 },
        { id: "squared-form", label: "Equation after completing the square", answer: equationOrders(squaredBinomials("2"), "-2") },
        { id: "real-part", label: "Real part of both roots", answer: -2 },
        { id: "radicand", label: "Square-free radicand r", answer: 2 },
        { id: "positive-branch", label: "Value of k for the positive imaginary branch", answer: 1 },
        {
          id: "negative-branch",
          label: "Value of k for the negative imaginary branch",
          answer: -1,
        },
      ],
    },
    independent: {
      prompt: String.raw`Solve $3x^2+18x+57=0$ by completing the square. Enter the normalized equation, the number added to each side, and the squared equation. Give both roots in the form $a+ki\sqrt{r}$. Enter each signed $k$ and the positive square-free radicand $r$.`,
      fields: [
        {
          id: "normalized",
          label: "Equation after division with zero on the right",
          answer: "x^2+6x+19=0",
        },
        { id: "square-term", label: "Number added to each side", answer: 9 },
        {
          id: "squared-form",
          label: "Equation after completing the square",
          answer: equationOrders(squaredBinomials("3"), "-10"),
        },
        { id: "real-part", label: "Real part of both roots", answer: -3 },
        { id: "radicand", label: "Square-free radicand r", answer: 10 },
        { id: "positive-branch", label: "Value of k for the positive imaginary branch", answer: 1 },
        {
          id: "negative-branch",
          label: "Value of k for the negative imaginary branch",
          answer: -1,
        },
      ],
    },
  },
  {
    number: 9,
    title: "Write a quadratic function in vertex form",
    worked: String.raw`Write $y=-x^2-12x-9$ in vertex form.

### Step 1. Group the terms that contain $x$ and factor out $-1$.

$$y=-(x^2+12x)-9$$

### Step 2. Add $36$ inside the parentheses and compensate outside.

$$y=-(x^2+12x+36)-9+36$$

### Step 3. Factor the perfect square and simplify.

$$y=-(x+6)^2+27$$

The vertex form is $y=-(x+6)^2+27$.`,
    guided: {
      prompt: String.raw`Write $y=-2x^2-12x+5$ in vertex form. Enter the term added inside the parentheses, the constant adjustment outside the parentheses, and the vertex form.`,
      fields: [
        {
          id: "square-term",
          label: "Number added inside the parentheses",
          answer: 9,
          hint: "Factor −2 out of the variable terms before taking half of the new linear coefficient.",
        },
        {
          id: "outside-adjustment",
          label: "Signed number added outside the parentheses",
          answer: 18,
        },
        { id: "vertex-form", label: "Vertex form", answer: ["y=-2(x+3)^2+23", "-2(x+3)^2+23"] },
      ],
    },
    independent: {
      prompt: String.raw`Write $y=-3x^2-6x-5$ in vertex form. Enter the term added inside the parentheses, the constant adjustment outside the parentheses, and the vertex form.`,
      fields: [
        { id: "square-term", label: "Number added inside the square", answer: 1 },
        {
          id: "outside-adjustment",
          label: "Signed number added outside the parentheses",
          answer: 3,
        },
        { id: "vertex-form", label: "Vertex form", answer: ["y=-3(x+1)^2-2", "-3(x+1)^2-2"] },
      ],
    },
  },
  {
    number: 10,
    title: "Find the vertex, axis, and minimum or maximum",
    worked: String.raw`Consider $y=3x^2-12x+5$.

### Step 1. Group the variable terms and factor out the leading coefficient.

$$y=3(x^2-4x)+5$$

### Step 2. Complete the square and write the function in vertex form.

Add $4$ inside the parentheses. Subtract $3(4)$ outside to keep the value unchanged.

$$y=3(x^2-4x+4)+5-12$$

$$y=3(x-2)^2-7$$

### Step 3. Find the axis of symmetry.

The vertex form is $y=a(x-h)^2+k$. Here, $h=2$, so the axis is $x=2$.

### Step 4. Find the vertex and extremum.

The vertex is $(2,-7)$. Since $a=3>0$, the parabola opens upward. Its minimum value is $-7$.`,
    guided: {
      prompt: String.raw`For $y=2x^2+8x+1$, complete the square. Enter the square-completing term, vertex form, axis of symmetry, vertex, and the type and value of the extremum.`,
      fields: [
        {
          id: "square-term",
          label: "Term added inside the parentheses",
          answer: 4,
          hint: "Factor out 2 from the variable terms first.",
        },
        { id: "vertex-form", label: "Vertex form", answer: vertexForms(squaredBinomials("2").flatMap((square) => [`2${square}-7`, `-7+2${square}`])) },
        { id: "axis", label: "Axis of symmetry", answer: ["x=-2", "-2=x"] },
        { id: "vertex", label: "Vertex as (h, k)", answer: ["(-2,-7)", "(-2, -7)"] },
        { id: "extremum", label: "Extremum type", answer: ["minimum", "min"] },
        { id: "extremum-value", label: "Extremum value", answer: -7 },
      ],
    },
    independent: {
      prompt: String.raw`For $y=-2x^2+12x-11$, complete the square. Enter the square-completing term, vertex form, axis of symmetry, vertex, and the type and value of the extremum.`,
      fields: [
        { id: "square-term", label: "Term added inside the parentheses", answer: 9 },
        { id: "vertex-form", label: "Vertex form", answer: vertexForms(squaredBinomials("-3").flatMap((square) => [`-2${square}+7`, `7-2${square}`])) },
        { id: "axis", label: "Axis of symmetry", answer: ["x=3", "3=x"] },
        { id: "vertex", label: "Vertex as (h, k)", answer: ["(3,7)", "(3, 7)"] },
        { id: "extremum", label: "Extremum type", answer: ["maximum", "max"] },
        { id: "extremum-value", label: "Extremum value", answer: 7 },
      ],
    },
  },
  {
    number: 11,
    title: "Model a firework with a quadratic function",
    worked: String.raw`A firework is launched from a platform $1$ foot above the ground at $128$ feet per second. Write its height function. Find and interpret its axis of symmetry and vertex. Use $h(t)=-\frac12gt^2+v_0t+h_0$ with $g=32$ feet per second squared.

### Step 1. Substitute the initial height, velocity, and gravity.

$$h(t)=-\frac12(32)t^2+128t+1$$

### Step 2. Simplify the function.

$$h(t)=-16t^2+128t+1$$

### Step 3. Complete the square.

$$h(t)=-16(t^2-8t)+1$$

$$h(t)=-16(t^2-8t+16)+1+256$$

$$h(t)=-16(t-4)^2+257$$

### Step 4. Interpret the axis of symmetry.

The axis is $t=4$. Times $2$ and $6$ are both $2$ seconds from the axis, so the firework reaches the same height at both times.

$$h(2)=-16(2-4)^2+257=193=h(6)$$

### Step 5. Interpret the vertex.

The vertex is $(4,257)$. The coefficient $-16$ is negative, so the firework reaches its maximum height of $257$ feet after $4$ seconds.`,
    guided: {
      prompt: String.raw`A firework launches from $3$ feet above the ground at $80$ feet per second. Use $h(t)=-\frac12gt^2+v_0t+h_0$, where $g=32$ feet per second squared. Write the model in standard form and vertex form. Use the axis of symmetry to find when the firework returns to its height at $1$ second. Give the time and height at its peak.`,
      fields: [
        {
          id: "standard-form",
          label: "Height function in standard form",
          answer: "h(t)=-16t^2+80t+3",
          hint: "Substitute g = 32, v₀ = 80, and h₀ = 3.",
        },
        { id: "square-term", label: "Term added inside the parentheses", answer: 25 / 4 },
        {
          id: "vertex-form",
          label: "Height function in vertex form",
          answer: ["h(t)=-16(t-5/2)^2+103", "h(t)=-16(t-2.5)^2+103", "-16(t-5/2)^2+103", "-16(t-2.5)^2+103"],
        },
        { id: "axis", label: "Axis of symmetry (t equals)", answer: 5 / 2 },
        {
          id: "symmetric-time",
          label: "Other time at the height reached at 1 second (seconds)",
          answer: 4,
        },
        { id: "peak-time", label: "Time at maximum height (seconds)", answer: 5 / 2 },
        { id: "maximum-height", label: "Maximum height (feet)", answer: 103 },
      ],
    },
    independent: {
      prompt: String.raw`A firework launches from $6$ feet above the ground at $112$ feet per second. Use $h(t)=-\frac12gt^2+v_0t+h_0$, where $g=32$ feet per second squared. Write the model in standard form and vertex form. Use the axis of symmetry to find when the firework returns to its height at $2$ seconds. Give the time and height at its peak.`,
      fields: [
        {
          id: "standard-form",
          label: "Height function in standard form",
          answer: "h(t)=-16t^2+112t+6",
        },
        { id: "square-term", label: "Term added inside the parentheses", answer: 49 / 4 },
        {
          id: "vertex-form",
          label: "Height function in vertex form",
          answer: ["h(t)=-16(t-7/2)^2+202", "h(t)=-16(t-3.5)^2+202", "-16(t-7/2)^2+202", "-16(t-3.5)^2+202"],
        },
        { id: "axis", label: "Axis of symmetry (t equals)", answer: 7 / 2 },
        {
          id: "symmetric-time",
          label: "Other time at the height reached at 2 seconds (seconds)",
          answer: 5,
        },
        { id: "peak-time", label: "Time at maximum height (seconds)", answer: 7 / 2 },
        { id: "maximum-height", label: "Maximum height (feet)", answer: 202 },
      ],
    },
  },
];
