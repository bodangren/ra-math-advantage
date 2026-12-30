import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

// Keep the binomial squared. Reordering or negating both terms preserves the square.
export function squaredBinomials(...constants: string[]) {
  return constants.flatMap((term) => {
    if (term.startsWith("-")) {
      const value = term.slice(1);
      return [`(x-${value})^2`, `(-${value}+x)^2`, `(${value}-x)^2`, `(-x+${value})^2`];
    }
    return [`(x+${term})^2`, `(${term}+x)^2`, `(-${term}-x)^2`, `(-x-${term})^2`];
  });
}

export function equationOrders(expressions: string[], ...values: string[]) {
  return expressions.flatMap((expression) =>
    values.flatMap((value) => [`${expression}=${value}`, `${value}=${expression}`]),
  );
}

// Both branches must use the same shifted expression and opposite signs.
function bothBranches(left: string, terms: string[]) {
  return terms.flatMap((term) => [
    `${left}=±${term}`,
    `${left}=+/-${term}`,
    `${left}=${term} or -${term}`,
    `${left}=-${term} or ${term}`,
    `${left}=${term} or ${left}=-${term}`,
    `${left}=-${term} or ${left}=${term}`,
    `${left}=${term},${left}=-${term}`,
    `${left}=-${term},${left}=${term}`,
  ]);
}

const twiceRootFive = ["2sqrt(5)", "2√5", "2√(5)", "2*sqrt(5)", "2*√5", "2*√(5)"];
const rootThirty = ["sqrt(30)", "√30", "√(30)"];

export const lesson15Examples1To6: Lesson11Example[] = [
  {
    number: 1,
    title: "Solve a quadratic with rational roots by using square roots",
    worked: String.raw`Solve $x^2-4x+4=25$ by using the Square Root Property.

### Step 1. Write the original equation.
$$x^2-4x+4=25$$

### Step 2. Factor the perfect square trinomial.
$$ (x-2)^2=25$$

### Step 3. Apply the Square Root Property.
$$x-2=\pm\sqrt{25}=\pm5$$

### Step 4. Solve for $x$.
$$x=2\pm5$$
$$x=7\quad\text{or}\quad x=-3$$
The solution set is $\{-3,7\}$.

### Step 5. Check both roots in the original equation.
For $x=7$, $49-28+4=25$. For $x=-3$, $9+12+4=25$.`,
    guided: {
      prompt: String.raw`Solve $x^2+6x+9=49$ by using the Square Root Property. Enter the perfect-square form, both roots, and the original left side at each root.`,
      fields: [
        {
          id: "square-form",
          label: "Perfect-square form",
          answer: equationOrders(squaredBinomials("3"), "49"),
          hint: "Factor the left side as a binomial squared.",
        },
        {
          id: "root-equation",
          label: "Simplified equation after taking square roots",
          answer: bothBranches("x+3", ["7"]),
        },
        { id: "root-positive", label: "Larger root", answer: 4 },
        { id: "root-negative", label: "Smaller root", answer: -10 },
        { id: "check-positive", label: "Original left side at the larger root", answer: 49 },
        { id: "check-negative", label: "Original left side at the smaller root", answer: 49 },
      ],
    },
    independent: {
      prompt: String.raw`Solve $x^2-10x+25=36$ by using the Square Root Property. Enter the perfect-square form, both roots, and the original left side at each root.`,
      fields: [
        { id: "square-form", label: "Perfect-square form", answer: equationOrders(squaredBinomials("-5"), "36") },
        {
          id: "root-equation",
          label: "Simplified equation after taking square roots",
          answer: [...bothBranches("x-5", ["6"]), ...bothBranches("5-x", ["6"])],
        },
        { id: "root-positive", label: "Larger root", answer: 11 },
        { id: "root-negative", label: "Smaller root", answer: -1 },
        { id: "check-positive", label: "Original left side at the larger root", answer: 36 },
        { id: "check-negative", label: "Original left side at the smaller root", answer: 36 },
      ],
    },
  },
  {
    number: 2,
    title: "Solve a quadratic with irrational roots by using square roots",
    worked: String.raw`Solve $x^2+24x+144=192$ by using the Square Root Property.

### Step 1. Write the original equation.
$$x^2+24x+144=192$$

### Step 2. Factor the perfect square trinomial.
$$ (x+12)^2=192$$

### Step 3. Apply the Square Root Property.
$$x+12=\pm\sqrt{192}=\pm8\sqrt3$$

### Step 4. Solve for $x$.
$$x=-12\pm8\sqrt3$$
The exact roots are $-12+8\sqrt3$ and $-12-8\sqrt3$. They are irrational because $192$ is not a perfect square.

### Step 5. Check both roots.
For either root, $(x+12)^2=(\pm8\sqrt3)^2=192$.`,
    guided: {
      prompt: String.raw`Solve $x^2-8x+16=20$ by using the Square Root Property. Enter the perfect-square form, the simplified radical equation, both exact roots, and the square of the shifted expression at either root.`,
      fields: [
        {
          id: "square-form",
          label: "Perfect-square form",
          answer: equationOrders(squaredBinomials("-4"), "20"),
          hint: "The trinomial on the left is a square. Simplify √20 after taking square roots.",
        },
        {
          id: "radical",
          label: "Simplified equation after taking square roots",
          answer: bothBranches("x-4", twiceRootFive),
        },
        { id: "root-positive", label: "Root with the plus sign", answer: twiceRootFive.flatMap((term) => [`4+${term}`, `${term}+4`]) },
        { id: "root-negative", label: "Root with the minus sign", answer: twiceRootFive.flatMap((term) => [`4-${term}`, `-${term}+4`]) },
        { id: "check", label: "Value of (x − 4)² at either root", answer: 20 },
      ],
    },
    independent: {
      prompt: String.raw`Solve $x^2+14x+49=30$ by using the Square Root Property. Enter the perfect-square form, the simplified radical equation, both exact roots, and the square of the shifted expression at either root.`,
      fields: [
        { id: "square-form", label: "Perfect-square form", answer: equationOrders(squaredBinomials("7"), "30") },
        {
          id: "radical",
          label: "Simplified equation after taking square roots",
          answer: bothBranches("x+7", rootThirty),
        },
        {
          id: "root-positive",
          label: "Root with the plus sign",
          answer: rootThirty.flatMap((term) => [`-7+${term}`, `${term}-7`]),
        },
        {
          id: "root-negative",
          label: "Root with the minus sign",
          answer: rootThirty.flatMap((term) => [`-7-${term}`, `-${term}-7`]),
        },
        { id: "check", label: "Value of (x + 7)² at either root", answer: 30 },
      ],
    },
  },
  {
    number: 3,
    title: "Solve a quadratic with complex roots by using square roots",
    worked: String.raw`Solve $2x^2-92x+1058=-72$ by using the Square Root Property.

### Step 1. Write the original equation.
$$2x^2-92x+1058=-72$$

### Step 2. Divide each side by $2$.
$$x^2-46x+529=-36$$

### Step 3. Factor the perfect square trinomial.
$$ (x-23)^2=-36$$

### Step 4. Apply the Square Root Property.
$$x-23=\pm\sqrt{-36}=\pm6i$$

### Step 5. Solve for $x$.
$$x=23\pm6i$$
The two roots are $23+6i$ and $23-6i$.

### Step 6. Check both roots.
For either root, $(x-23)^2=(\pm6i)^2=-36$.`,
    guided: {
      prompt: String.raw`Solve $2x^2+20x+50=-32$ by using the Square Root Property. Give the normalized equation, the perfect-square form, the equation after taking square roots, both roots, and the square of the shifted expression at either root.`,
      fields: [
        {
          id: "normalized",
          label: "Equation with leading coefficient 1",
          answer: "x^2+10x+25=-16",
          hint: "Apply the same division to all three terms on the left and the number on the right.",
        },
        { id: "square-form", label: "Perfect-square form", answer: equationOrders(squaredBinomials("5"), "-16") },
        {
          id: "radical",
          label: "Simplified equation after taking square roots",
          answer: bothBranches("x+5", ["4i"]),
        },
        { id: "root-positive", label: "Root with the plus imaginary term", answer: ["-5+4i", "4i-5"] },
        { id: "root-negative", label: "Root with the minus imaginary term", answer: ["-5-4i", "-4i-5"] },
        { id: "check", label: "Value of (x + 5)² at either root", answer: -16 },
      ],
    },
    independent: {
      prompt: String.raw`Solve $3x^2-36x+108=-75$ by using the Square Root Property. Give the normalized equation, the perfect-square form, the equation after taking square roots, both roots, and the square of the shifted expression at either root.`,
      fields: [
        {
          id: "normalized",
          label: "Equation with leading coefficient 1",
          answer: "x^2-12x+36=-25",
        },
        { id: "square-form", label: "Perfect-square form", answer: equationOrders(squaredBinomials("-6"), "-25") },
        {
          id: "radical",
          label: "Simplified equation after taking square roots",
          answer: [...bothBranches("x-6", ["5i"]), ...bothBranches("6-x", ["5i"])],
        },
        { id: "root-positive", label: "Root with the plus imaginary term", answer: ["6+5i", "5i+6"] },
        { id: "root-negative", label: "Root with the minus imaginary term", answer: ["6-5i", "-5i+6"] },
        { id: "check", label: "Value of (x − 6)² at either root", answer: -25 },
      ],
    },
  },
  {
    number: 4,
    title: "Complete the square in a quadratic expression",
    worked: String.raw`Find $c$ so that $x^2-7x+c$ is a perfect square trinomial. Then write it as a square.

### Step 1. Take one half of the coefficient of $x$.
$$\frac{-7}{2}=-3.5$$

### Step 2. Square that value.
$$(-3.5)^2=12.25=\frac{49}{4}$$

### Step 3. Use the value as $c$.
$$c=\frac{49}{4}$$

### Step 4. Write the perfect square.
$$x^2-7x+\frac{49}{4}=\left(x-\frac72\right)^2$$`,
    guided: {
      prompt: String.raw`Find $c$ so that $x^2+11x+c$ is a perfect square trinomial. Enter half the coefficient of $x$, the value of $c$, and the squared binomial.`,
      fields: [
        {
          id: "half",
          label: "Half of the x-coefficient",
          answer: 11 / 2,
          hint: "Take half of 11, then square that value.",
        },
        { id: "constant", label: "Value of c", answer: 121 / 4 },
        {
          id: "binomial",
          label: "Equivalent squared binomial",
          answer: squaredBinomials("11/2", "5.5", "(11/2)"),
        },
      ],
    },
    independent: {
      prompt: String.raw`Find $c$ so that $x^2-9x+c$ is a perfect square trinomial. Enter half the coefficient of $x$, the value of $c$, and the squared binomial.`,
      fields: [
        { id: "half", label: "Half of the x-coefficient", answer: -9 / 2 },
        { id: "constant", label: "Value of c", answer: 81 / 4 },
        {
          id: "binomial",
          label: "Equivalent squared binomial",
          answer: squaredBinomials("-9/2", "-4.5", "-(9/2)", "(-9/2)"),
        },
      ],
    },
  },
  {
    number: 5,
    title: "Solve a quadratic by completing the square",
    worked: String.raw`Solve $x^2+18x-4=0$ by completing the square.

### Step 1. Write the original equation.
$$x^2+18x-4=0$$

### Step 2. Move the constant term to the other side.
$$x^2+18x=4$$

### Step 3. Add the square of half the x-coefficient to both sides.
Half of $18$ is $9$, and $9^2=81$.
$$x^2+18x+81=4+81$$

### Step 4. Factor and simplify.
$$ (x+9)^2=85$$

### Step 5. Apply the Square Root Property and solve.
$$x+9=\pm\sqrt{85}$$
$$x=-9\pm\sqrt{85}$$
The solutions are $-9+\sqrt{85}$ and $-9-\sqrt{85}$.

### Step 6. Check both solutions.
For either root, $(x+9)^2-85=0$, so the original left side is $0$.`,
    guided: {
      prompt: String.raw`Solve $x^2+6x-7=0$ by completing the square. Enter the equation after moving the constant, the value added to both sides, the perfect-square equation, both roots, and the original left side at either root.`,
      fields: [
        {
          id: "normalized",
          label: "Equation after moving the constant",
          answer: equationOrders(["x^2+6x", "6x+x^2", "x^2+6*x", "6*x+x^2"], "7"),
          hint: "Move −7 to the right. Add the square of half of 6 to both sides.",
        },
        { id: "add", label: "Value added to each side", answer: 9 },
        { id: "square-form", label: "Perfect-square equation", answer: equationOrders(squaredBinomials("3"), "16") },
        { id: "root-positive", label: "Root with the plus sign", answer: 1 },
        { id: "root-negative", label: "Root with the minus sign", answer: -7 },
        { id: "check", label: "Original left side at either root", answer: 0 },
      ],
    },
    independent: {
      prompt: String.raw`Solve $x^2-4x-12=0$ by completing the square. Enter the equation after moving the constant, the value added to both sides, the perfect-square equation, both roots, and the original left side at either root.`,
      fields: [
        { id: "normalized", label: "Equation after moving the constant", answer: equationOrders(["x^2-4x", "-4x+x^2", "x^2-4*x", "-4*x+x^2"], "12") },
        { id: "add", label: "Value added to each side", answer: 4 },
        { id: "square-form", label: "Perfect-square equation", answer: equationOrders(squaredBinomials("-2"), "16") },
        { id: "root-positive", label: "Root with the plus sign", answer: 6 },
        { id: "root-negative", label: "Root with the minus sign", answer: -2 },
        { id: "check", label: "Original left side at either root", answer: 0 },
      ],
    },
  },
  {
    number: 6,
    title: "Model a cube dimension problem with the Square Root Property",
    worked: String.raw`Worksheet substitute for the unavailable online Example 6: When each side of a cube is reduced by $4$ inches, the new cube has surface area $864$ square inches. Find the original side length.

### Step 1. Define the original side length.
Let $s$ be the original side length in inches. The new side length is $s-4$.

### Step 2. Write the surface-area equation.
A cube has six square faces.
$$6(s-4)^2=864$$

### Step 3. Divide each side by $6$.
$$ (s-4)^2=144$$

### Step 4. Apply the Square Root Property.
$$s-4=\pm12$$

### Step 5. Solve both candidate equations.
$$s=16\quad\text{or}\quad s=-8$$

### Step 6. Select the feasible dimension and check it.
A side length must be positive and must exceed $4$ inches. The original side length is $16$ inches. The reduced side is $12$ inches, and $6(12)^2=864$ square inches.`,
    guided: {
      prompt: String.raw`A cube's side length is reduced by $3$ inches. The new cube has a surface area of $384$ square inches. Let $s$ be the original side length. Write the surface-area equation and solve both branches. Use the restriction on $s$ to select the original side length. Check the reduced side and its surface area.`,
      fields: [
        {
          id: "model",
          label: "Surface-area equation",
          answer: ["6(s-3)^2=384", "384=6(s-3)^2"],
          hint: "The new side is s − 3. A cube has six square faces.",
        },
        {
          id: "square-form",
          label: "Squared equation after dividing by 6",
          answer: ["(s-3)^2=64", "64=(s-3)^2"],
        },
        { id: "candidate-positive", label: "Positive candidate side length in inches", answer: 11 },
        { id: "candidate-negative", label: "Negative candidate side length in inches", answer: -5 },
        { id: "restriction", label: "Value s must be greater than (inches)", answer: 3 },
        { id: "feasible", label: "Feasible original side length in inches", answer: 11 },
        { id: "reduced-side", label: "Reduced side length in inches", answer: 8 },
        { id: "check", label: "Surface area for the reduced cube in square inches", answer: 384 },
      ],
    },
    independent: {
      prompt: String.raw`A cube's side length is reduced by $5$ inches. The new cube has a surface area of $600$ square inches. Let $s$ be the original side length. Write the surface-area equation and solve both branches. Use the restriction on $s$ to select the original side length. Check the reduced side and its surface area.`,
      fields: [
        { id: "model", label: "Surface-area equation", answer: ["6(s-5)^2=600", "600=6(s-5)^2"] },
        {
          id: "square-form",
          label: "Squared equation after dividing by 6",
          answer: ["(s-5)^2=100", "100=(s-5)^2"],
        },
        { id: "candidate-positive", label: "Positive candidate side length in inches", answer: 15 },
        { id: "candidate-negative", label: "Negative candidate side length in inches", answer: -5 },
        { id: "restriction", label: "Value s must be greater than (inches)", answer: 5 },
        { id: "feasible", label: "Feasible original side length in inches", answer: 15 },
        { id: "reduced-side", label: "Reduced side length in inches", answer: 10 },
        { id: "check", label: "Surface area for the reduced cube in square inches", answer: 600 },
      ],
    },
  },
];
