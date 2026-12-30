import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

export const lesson14Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Solve by factoring out the greatest common factor",
    worked: String.raw`Solve $12x^2-2x=x$. Check each solution.

### Step 1. Write the original equation.

$$12x^2-2x=x$$

### Step 2. Move all terms to one side.

Subtract $x$ from each side.

$$12x^2-3x=0$$

### Step 3. Factor out the greatest common factor.

$$3x(4x-1)=0$$

### Step 4. Apply the Zero Product Property.

$$3x=0\quad\text{or}\quad4x-1=0$$

### Step 5. Solve each equation.

$$x=0\quad\text{or}\quad x=\frac14$$

### Step 6. Check each solution in the original equation.

For $x=0$:

$$12(0)^2-2(0)=0$$

For $x=\frac14$:

$$12\left(\frac14\right)^2-2\left(\frac14\right)=\frac34-\frac12=\frac14=x$$`,
    guided: {
      prompt: String.raw`Solve $8x^2+4x=12x$ by factoring. Move all terms to the left and keep zero on the right. Enter the zero form, the greatest common factor and remaining factor, both equations from the Zero Product Property, both roots, and the left side of the original equation at each root.`,
      fields: [
        {
          id: "zero-form",
          label: "Equation in zero form",
          answer: "8x^2-8x=0",
          hint: "Subtract the full right side from both sides.",
        },
        { id: "gcf", label: "Greatest common factor", answer: "8x" },
        { id: "remaining-factor", label: "Remaining factor", answer: "x-1" },
        {
          id: "factorization",
          label: "Factored zero form",
          answer: ["8x(x-1)=0", "(x-1)8x=0", "(x-1)(8x)=0", "(8x)(x-1)=0"],
        },
        {
          id: "first-factor-equation",
          label: "Equation from the greatest common factor",
          answer: "8x=0",
        },
        {
          id: "second-factor-equation",
          label: "Equation from the binomial factor",
          answer: "x-1=0",
        },
        { id: "first-root", label: "Root from the first factor", answer: 0 },
        { id: "second-root", label: "Root from the second factor", answer: 1 },
        { id: "check-first", label: "Original left side at the first root", answer: 0 },
        { id: "check-second", label: "Original left side at the second root", answer: 12 },
      ],
    },
    independent: {
      prompt: String.raw`Solve $15x^2+10x=5x$ by factoring. Move all terms to the left and keep zero on the right. Enter the factored equation, the two zero-product equations, the roots, and the common value of both original sides at each root.`,
      fields: [
        { id: "zero-form", label: "Equation in zero form", answer: "15x^2+5x=0" },
        { id: "factorization", label: "Factored zero form", answer: ["5x(3x+1)=0", "5x(1+3x)=0"] },
        {
          id: "first-factor-equation",
          label: "Equation from the greatest common factor",
          answer: "5x=0",
        },
        {
          id: "second-factor-equation",
          label: "Equation from the binomial factor",
          answer: "3x+1=0",
        },
        { id: "first-root", label: "Root from the greatest common factor", answer: 0 },
        {
          id: "second-root",
          label: "Root from the binomial factor",
          answer: "-1/3",
          answerFormat: "exactX",
        },
        {
          id: "check-first",
          label: "Common value of both sides at the greatest common factor root",
          answer: 0,
        },
        {
          id: "check-second",
          label: "Common value of both sides at the binomial factor root",
          answer: "-5/3",
          answerFormat: "exactValue",
        },
      ],
    },
  },
  {
    number: 2,
    title: "Set a monic quadratic equal to zero and factor",
    worked: String.raw`Solve $x^2-6x-9=18$ by factoring. Check each solution.

### Step 1. Write the original equation.

$$x^2-6x-9=18$$

### Step 2. Write the equation in zero form.

Subtract $18$ from each side.

$$x^2-6x-27=0$$

### Step 3. Find a factor pair for $-27$ with a sum of $-6$.

The numbers $3$ and $-9$ have product $-27$ and sum $-6$.

### Step 4. Factor the trinomial.

$$ (x+3)(x-9)=0$$

### Step 5. Apply the Zero Product Property and solve.

$$x+3=0\quad\text{or}\quad x-9=0$$

$$x=-3\quad\text{or}\quad x=9$$

### Step 6. Check each solution in the original equation.

For $x=-3$, the left side is $9+18-9=18$.

For $x=9$, the left side is $81-54-9=18$.

Both solutions make the original equation true.`,
    guided: {
      prompt: String.raw`Solve $x^2+2x-3=5$ by factoring. Move all terms to the left and keep zero on the right. Enter the zero form, the two integers used to factor, the factors, both roots, and the original left side at each root.`,
      fields: [
        {
          id: "zero-form",
          label: "Equation in zero form",
          answer: "x^2+2x-8=0",
          hint: "Subtract 5 from both sides before factoring.",
        },
        { id: "factor-positive", label: "Positive integer in the factor pair", answer: 4 },
        { id: "factor-negative", label: "Negative integer in the factor pair", answer: -2 },
        {
          id: "factorization",
          label: "Factored zero form",
          answer: ["(x+4)(x-2)=0", "(x-2)(x+4)=0"],
        },
        { id: "first-root", label: "Negative root", answer: -4 },
        { id: "second-root", label: "Positive root", answer: 2 },
        { id: "check-first", label: "Original left side at the first root", answer: 5 },
        { id: "check-second", label: "Original left side at the second root", answer: 5 },
      ],
    },
    independent: {
      prompt: String.raw`Solve $x^2+2x-8=7$ by factoring. Move all terms to the left and keep zero on the right. Enter the zero form, complete factorization, the negative root, the positive root, and the common value of both sides at each root.`,
      fields: [
        { id: "zero-form", label: "Equation in zero form", answer: "x^2+2x-15=0" },
        {
          id: "factorization",
          label: "Factored zero form",
          answer: ["(x+5)(x-3)=0", "(x-3)(x+5)=0"],
        },
        { id: "first-root", label: "Negative root", answer: -5 },
        { id: "second-root", label: "Positive root", answer: 3 },
        { id: "check-first", label: "Common value of both sides at the first root", answer: 7 },
        { id: "check-second", label: "Common value of both sides at the second root", answer: 7 },
      ],
    },
  },
  {
    number: 3,
    title: "Model an acceleration problem with a quadratic equation",
    worked: String.raw`A car accelerates from $30$ miles per hour to $45$ miles per hour. Its acceleration is $2$ feet per second squared, and it travels $605$ feet. Find the time. Use $d=vt+\frac12at^2$.

### Step 1. Convert the initial speed to feet per second.

$$30\frac{\text{mi}}{\text{h}}\cdot\frac{5280\text{ ft}}{1\text{ mi}}\cdot\frac{1\text{ h}}{3600\text{ s}}=44\frac{\text{ft}}{\text{s}}$$

### Step 2. Substitute the distance, speed, and acceleration.

$$605=44t+\frac12(2)t^2$$

### Step 3. Write the equation in zero form.

$$t^2+44t-605=0$$

### Step 4. Factor the trinomial.

The numbers $55$ and $-11$ have product $-605$ and sum $44$.

$$ (t+55)(t-11)=0$$

### Step 5. Solve both factors.

$$t=-55\quad\text{or}\quad t=11$$

### Step 6. Select the feasible time.

Time cannot be negative. The car accelerates for $11$ seconds.

### Step 7. Check that the car reaches the target speed.

$$v=44+2(11)=66\frac{\text{ft}}{\text{s}}=45\frac{\text{mi}}{\text{h}}$$`,
    guided: {
      prompt: String.raw`A car travels $168$ feet while accelerating from an initial speed of $15$ miles per hour at $2$ feet per second squared. Use $d=vt+\frac12at^2$. Convert the initial speed to feet per second. Let $t$ be time in seconds. Move all terms to the left and keep zero on the right. Enter the substituted equation, zero form, factors, negative candidate time, positive candidate time, and feasible time. State why the negative time is not possible.`,
      fields: [
        {
          id: "speed-conversion",
          label: "Initial speed in feet per second",
          answer: 22,
          hint: "Use 1 mile = 5280 feet and 1 hour = 3600 seconds.",
        },
        {
          id: "model",
          label: "Substituted distance equation",
          answer: ["168=22t+t^2", "168=t^2+22t", "t^2+22t=168", "22t+t^2=168"],
        },
        { id: "zero-form", label: "Equation in zero form", answer: "t^2+22t-168=0" },
        {
          id: "factorization",
          label: "Factored zero form",
          answer: ["(t+28)(t-6)=0", "(t-6)(t+28)=0"],
        },
        { id: "negative-time", label: "Negative candidate time in seconds", answer: -28 },
        { id: "positive-time", label: "Positive candidate time in seconds", answer: 6 },
        { id: "feasible-time", label: "Feasible time in seconds", answer: 6 },
        {
          id: "reason",
          label: "Reason to reject the negative time",
          options: ["The car cannot move faster than its initial speed", "The time from the start cannot be negative", "The distance must be greater than the time"],
          answer: ["The time from the start cannot be negative", "time cannot be negative", "negative time", "t>=0", "0<=t", "t must be nonnegative"],
        },
      ],
    },
    independent: {
      prompt: String.raw`A car moves $355$ feet. Its initial speed is $45$ miles per hour, and its constant acceleration is $2$ feet per second squared. Use $d=vt+\frac12at^2$. Convert the initial speed to feet per second. Let $t$ be time in seconds. Move all terms to the left and keep zero on the right. Form and factor the equation. Enter the negative candidate time, positive candidate time, and feasible time. State why the negative time is not possible.`,
      fields: [
        { id: "speed-conversion", label: "Initial speed in feet per second", answer: 66 },
        {
          id: "model",
          label: "Substituted distance equation",
          answer: ["355=66t+t^2", "355=t^2+66t", "66t+t^2=355", "t^2+66t=355"],
        },
        { id: "zero-form", label: "Equation in zero form", answer: "t^2+66t-355=0" },
        {
          id: "factorization",
          label: "Factored zero form",
          answer: ["(t+71)(t-5)=0", "(t-5)(t+71)=0"],
        },
        { id: "negative-time", label: "Negative candidate time in seconds", answer: -71 },
        { id: "positive-time", label: "Positive candidate time in seconds", answer: 5 },
        { id: "feasible-time", label: "Feasible time in seconds", answer: 5 },
        {
          id: "reason",
          label: "Reason to reject the negative time",
          options: ["The car cannot move faster than its initial speed", "The time from the start cannot be negative", "The distance must be greater than the time"],
          answer: ["The time from the start cannot be negative", "negative time", "time cannot be negative", "t>=0", "0<=t", "t must be nonnegative"],
        },
      ],
    },
  },
  {
    number: 4,
    title: "Factor a nonmonic quadratic by grouping",
    worked: String.raw`Solve $3x^2+5x+15=17$ by factoring. Check each solution.

### Step 1. Write the original equation.

$$3x^2+5x+15=17$$

### Step 2. Write the equation in zero form.

Subtract $17$ from each side.

$$3x^2+5x-2=0$$

### Step 3. Find two numbers with product $3(-2)=-6$ and sum $5$.

The numbers $6$ and $-1$ have product $-6$ and sum $5$.

### Step 4. Split the middle term and factor by grouping.

$$3x^2+6x-x-2=0$$

$$3x(x+2)-1(x+2)=0$$

$$ (3x-1)(x+2)=0$$

### Step 5. Apply the Zero Product Property and solve.

$$3x-1=0\quad\text{or}\quad x+2=0$$

$$x=\frac13\quad\text{or}\quad x=-2$$

### Step 6. Check each solution in the original equation.

For $x=\frac13$, the left side is $\frac13+\frac53+15=17$.

For $x=-2$, the left side is $12-10+15=17$.`,
    guided: {
      prompt: String.raw`Solve $2x^2+7x+8=2$ by factoring. Move all terms to the left and keep zero on the right. Give the product $ac$ and the pair that splits the middle term. Group terms and take out the common binomial with positive coefficients. Enter the factored equation, each root, and the original left side at each root.`,
      fields: [
        {
          id: "zero-form",
          label: "Equation in zero form",
          answer: "2x^2+7x+6=0",
          hint: "Subtract 2 from both sides.",
        },
        { id: "ac", label: "Product of the leading and constant coefficients", answer: 12 },
        { id: "split-positive", label: "Greater number in the split pair", answer: 4 },
        { id: "split-negative", label: "Smaller number in the split pair", answer: 3 },
        { id: "grouped", label: "Common binomial after grouping", answer: ["2x+3", "x+2"] },
        {
          id: "factorization",
          label: "Factored zero form",
          answer: ["(2x+3)(x+2)=0", "(x+2)(2x+3)=0"],
        },
        { id: "first-root", label: "Smaller root", answer: -2 },
        { id: "second-root", label: "Greater root", answer: -1.5 },
        { id: "check-first", label: "Original left side at the smaller root", answer: 2 },
        { id: "check-second", label: "Original left side at the greater root", answer: 2 },
      ],
    },
    independent: {
      prompt: String.raw`Solve $4x^2+4x-3=5$ by factoring. Move all terms to the left and keep zero on the right. Give the pair that splits the middle term. Group terms and take out their common binomial with leading coefficient $1$. Enter the factorization, both roots, and the common value of both sides at each root.`,
      fields: [
        { id: "zero-form", label: "Equation in zero form", answer: "4x^2+4x-8=0" },
        { id: "split-positive", label: "Positive number in the split pair", answer: 8 },
        { id: "split-negative", label: "Negative number in the split pair", answer: -4 },
        { id: "grouped", label: "Common binomial after grouping", answer: ["x+2", "x-1"] },
        {
          id: "factorization",
          label: "Factored zero form",
          answer: ["4(x+2)(x-1)=0", "4(x-1)(x+2)=0", "(4x-4)(x+2)=0", "(x+2)(4x-4)=0"],
        },
        { id: "first-root", label: "Smaller root", answer: -2 },
        { id: "second-root", label: "Greater root", answer: 1 },
        { id: "check-first", label: "Common value of both sides at the smaller root", answer: 5 },
        { id: "check-second", label: "Common value of both sides at the greater root", answer: 5 },
      ],
    },
  },
  {
    number: 5,
    title: "Factor a difference of squares",
    worked: String.raw`Solve $81=x^2$ by factoring. Check both solutions.

### Step 1. Write the original equation.

$$81=x^2$$

### Step 2. Write the equation in zero form.

Subtract $x^2$ from each side.

$$81-x^2=0$$

### Step 3. Write the expression as a difference of squares.

$$9^2-x^2=0$$

### Step 4. Factor the difference of squares.

$$ (9+x)(9-x)=0$$

### Step 5. Apply the Zero Product Property and solve.

$$9+x=0\quad\text{or}\quad9-x=0$$

$$x=-9\quad\text{or}\quad x=9$$

### Step 6. Check both roots in the original equation.

$$81=(-9)^2=81\quad\text{and}\quad81=9^2=81$$`,
    guided: {
      prompt: String.raw`Solve $x^2=121$ by factoring. Write zero on the right. Enter zero form, the square roots in the difference of squares, both factors, the negative root, the positive root, and each squared value for the check.`,
      fields: [
        {
          id: "zero-form",
          label: "Equation in zero form",
          answer: ["x^2-121=0", "121-x^2=0"],
          hint: "Compare the two terms after putting zero on one side. Each term is a square.",
        },
        { id: "first-square-root", label: "Positive square root of 121", answer: 11 },
        {
          id: "factorization",
          label: "Factored zero form",
          answer: [
            "(x-11)(x+11)=0",
            "(x+11)(x-11)=0",
            "(11-x)(11+x)=0",
            "(11+x)(11-x)=0",
            "(x+11)(11-x)=0",
            "(11-x)(x+11)=0",
          ],
        },
        { id: "first-root", label: "Negative root", answer: -11 },
        { id: "second-root", label: "Positive root", answer: 11 },
        { id: "check-first", label: "Square of the negative root", answer: 121 },
        { id: "check-second", label: "Square of the positive root", answer: 121 },
      ],
    },
    independent: {
      prompt: String.raw`Solve $144=x^2$ by factoring. Write an equivalent equation with zero on the right. Enter the factorization, the negative root, the positive root, and the value of each original side at both roots.`,
      fields: [
        { id: "zero-form", label: "Equation in zero form", answer: ["x^2-144=0", "144-x^2=0"] },
        {
          id: "factorization",
          label: "Factored zero form",
          answer: [
            "(x-12)(x+12)=0",
            "(x+12)(x-12)=0",
            "(12-x)(12+x)=0",
            "(12+x)(12-x)=0",
            "(x+12)(12-x)=0",
            "(12-x)(x+12)=0",
          ],
        },
        { id: "first-root", label: "Negative root", answer: -12 },
        { id: "second-root", label: "Positive root", answer: 12 },
        {
          id: "check-first",
          label: "Common value of both sides at the negative root",
          answer: 144,
        },
        {
          id: "check-second",
          label: "Common value of both sides at the positive root",
          answer: 144,
        },
      ],
    },
  },
  {
    number: 6,
    title: "Factor a perfect-square trinomial",
    worked: String.raw`Solve $16y^2-22y+23=26y-13$ by factoring. Check the solution and state the number of distinct roots.

### Step 1. Write the original equation.

$$16y^2-22y+23=26y-13$$

### Step 2. Move the variable terms and constants to one side.

Subtract $26y$ and add $13$ to both sides.

$$16y^2-48y+36=0$$

### Step 3. Recognize and factor the perfect-square trinomial.

$$ (4y)^2-2(4y)(6)+6^2=0$$

$$ (4y-6)^2=0$$

### Step 4. Solve the repeated linear factor.

$$4y-6=0\quad\Longrightarrow\quad y=\frac32$$

The repeated factor gives one distinct root, $y=\frac32$.

### Step 5. Check the root in the original equation.

$$16\left(\frac32\right)^2-22\left(\frac32\right)+23=36-33+23=26$$

$$26\left(\frac32\right)-13=39-13=26$$`,
    guided: {
      prompt: String.raw`Solve $9x^2+12x+9=5$ by factoring. Move all terms to the left and keep zero on the right. Enter zero form, the repeated factor, the root, its multiplicity, and the value of the original left side at the root.`,
      fields: [
        {
          id: "zero-form",
          label: "Equation in zero form",
          answer: "9x^2+12x+4=0",
          hint: "Subtract 5 from both sides.",
        },
        {
          id: "factorization",
          label: "Factored perfect-square equation",
          answer: ["(3x+2)^2=0", "(2+3x)^2=0"],
          hint: "The first and last terms are squares. Check twice their square roots for the middle term.",
        },
        { id: "root", label: "Distinct root", answer: "-2/3", answerFormat: "exactX" },
        { id: "multiplicity", label: "Multiplicity of this root", answer: 2 },
        { id: "check", label: "Value of the original left side at the root", answer: 5 },
      ],
    },
    independent: {
      prompt: String.raw`Solve $25y^2-30y+14=5$ by factoring. Move all terms to the left and keep zero on the right. Enter zero form, the squared factor, the distinct root, its multiplicity, and the value of the original left side at the root.`,
      fields: [
        { id: "zero-form", label: "Equation in zero form", answer: "25y^2-30y+9=0" },
        {
          id: "factorization",
          label: "Factored perfect-square equation",
          answer: ["(5y-3)^2=0", "(3-5y)^2=0"],
        },
        { id: "root", label: "Distinct root", answer: "3/5", answerFormat: "exactY" },
        { id: "multiplicity", label: "Multiplicity of this root", answer: 2 },
        { id: "check", label: "Value of the original left side at the root", answer: 5 },
      ],
    },
  },
  {
    number: 7,
    title: "Factor a quadratic over the complex numbers",
    worked: String.raw`Solve $x^2=-144$ by factoring over the complex numbers. Check both roots.

### Step 1. Write the original equation.

$$x^2=-144$$

### Step 2. Write the equation in zero form.

Add $144$ to each side.

$$x^2+144=0$$

### Step 3. Express the sum as a difference of squares over the complex numbers.

Since $(12i)^2=144i^2=-144$,

$$x^2-(12i)^2=0$$

### Step 4. Factor the difference of squares.

$$ (x+12i)(x-12i)=0$$

### Step 5. Apply the Zero Product Property.

$$x+12i=0\quad\text{or}\quad x-12i=0$$

$$x=-12i\quad\text{or}\quad x=12i$$

### Step 6. Check both roots in the original equation.

$$(-12i)^2=144i^2=-144\quad\text{and}\quad(12i)^2=144i^2=-144$$`,
    guided: {
      prompt: String.raw`Solve $x^2=-100$ by factoring over the complex numbers. Move all terms to the left and keep zero on the right. Enter zero form, the imaginary square used, both factors, the negative-imaginary root, the positive-imaginary root, and each root squared.`,
      fields: [
        {
          id: "zero-form",
          label: "Equation in zero form",
          answer: "x^2+100=0",
          hint: "Add 100 to both sides first.",
        },
        {
          id: "imaginary-square",
          label: "Number with positive imaginary coefficient whose square is −100",
          answer: ["10i", "10*i"],
        },
        {
          id: "factorization",
          label: "Factored zero form",
          answer: ["(x+10i)(x-10i)=0", "(x-10i)(x+10i)=0"],
        },
        { id: "negative-root", label: "Root with negative imaginary coefficient", answer: "-10i" },
        { id: "positive-root", label: "Root with positive imaginary coefficient", answer: "10i" },
        { id: "check-negative", label: "Square of the negative-imaginary root", answer: -100 },
        { id: "check-positive", label: "Square of the positive-imaginary root", answer: -100 },
      ],
    },
    independent: {
      prompt: String.raw`Solve $x^2=-196$ by factoring over the complex numbers. Move all terms to the left and keep zero on the right. Enter zero form, the factored form, the negative-imaginary root, the positive-imaginary root, and the square of each root.`,
      fields: [
        { id: "zero-form", label: "Equation in zero form", answer: "x^2+196=0" },
        {
          id: "factorization",
          label: "Factored zero form",
          answer: ["(x+14i)(x-14i)=0", "(x-14i)(x+14i)=0"],
        },
        { id: "negative-root", label: "Root with negative imaginary coefficient", answer: "-14i" },
        { id: "positive-root", label: "Root with positive imaginary coefficient", answer: "14i" },
        { id: "check-negative", label: "Square of the negative-imaginary root", answer: -196 },
        { id: "check-positive", label: "Square of the positive-imaginary root", answer: -196 },
      ],
    },
  },
];
