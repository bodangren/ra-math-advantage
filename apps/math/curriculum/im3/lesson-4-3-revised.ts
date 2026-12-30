import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

const textField = (id: string, label: string, answers: string[], hint?: string) => ({
  id,
  label,
  answer: answers,
  ...(hint ? { hint } : {}),
});

const polyField = (id: string, label: string, polynomial: string, hint?: string) => ({
  id,
  label,
  answer: { polynomial },
  ...(hint ? { hint } : {}),
});

const numberField = (id: string, label: string, answer: number) => ({ id, label, answer });

export const lesson43Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Simplify square roots and other roots",
    worked: String.raw`Simplify each expression. Use the principal root when the radical symbol has no ± sign.

### Step 1. Simplify $\pm\sqrt{25x^4}$.

$$\begin{aligned}
\pm\sqrt{25x^4}&=\pm\sqrt{(5x^2)^2}\\
&=\pm5x^2
\end{aligned}$$

The ± sign asks for both square roots. Since $x^2\ge0$, no absolute value is needed.

### Step 2. Simplify $-\sqrt{(y^2+7)^{12}}$.

$$-\sqrt{(y^2+7)^{12}}=-(y^2+7)^6$$

The negative sign is outside the principal root. Also, $y^2+7$ is positive.

### Step 3. Simplify $\sqrt[3]{343a^{18}b^6}$.

$$\sqrt[3]{343a^{18}b^6}=\sqrt[3]{(7a^6b^2)^3}=7a^6b^2$$

An odd root preserves the sign of its radicand.

### Step 4. Simplify $\sqrt{-289c^8d^4}$.

$$\sqrt{-289c^8d^4}=i\sqrt{289c^8d^4}=17ic^4d^2$$

This is the principal square root. It is imaginary because the radicand is negative unless a variable factor is zero.`,
    guided: {
      prompt: String.raw`Simplify each expression. Use the principal root when there is no sign outside the radical. Type ^ for powers. Type ± or +/- when the expression asks for both roots.

$$\begin{aligned}
\text{a. }&\pm\sqrt{196x^4} & \text{b. }&-\sqrt{196x^4}\\
\text{c. }&\sqrt{-196x^4} & \text{d. }&\sqrt[3]{a^{12}}
\end{aligned}$$`,
      fields: [
        textField("guided-both-roots", "a. Both square roots", ["±14x^2", "±14x²", "+/-14x^2", "14x^2,-14x^2", "-14x^2,14x^2"], "Write both square roots because the expression starts with ±."),
        polyField("guided-negative-principal", "b. Simplified expression", "-14x^2", "Simplify the principal square root first. Then apply the negative sign."),
        polyField("guided-imaginary-principal", "c. Principal square root", "14ix^2", "Write the principal square root of −1 as i."),
        polyField("guided-odd-root", "d. Cube root", "a^4", "An odd root does not need absolute value bars."),
      ],
    },
    independent: {
      prompt: String.raw`Simplify each expression. Type ^ for powers and abs(...) or |...| for absolute value. Type ± or +/- when the expression asks for both roots. Use i for the principal square root of a negative real number.

$$\begin{aligned}
\text{a. }&\pm\sqrt{225a^{16}b^{36}}\\
\text{b. }&-\sqrt{400x^{32}y^{40}}\\
\text{c. }&\sqrt[3]{-27a^{15}b^9}\\
\text{d. }&\sqrt{-64y^8z^6}
\end{aligned}$$`,
      fields: [
        textField("independent-both-roots", "a. Both square roots", ["±15a^8b^18", "±15a⁸b¹⁸", "+/-15a^8b^18", "15a^8b^18,-15a^8b^18", "-15a^8b^18,15a^8b^18"]),
        polyField("independent-negative-root", "b. Simplified expression", "-20x^16y^20"),
        polyField("independent-odd-root", "c. Cube root", "-3a^5b^3"),
        textField("independent-imaginary-root", "d. Principal square root", ["8iy^4|z^3|", "8iy⁴|z³|", "8iy^4abs(z^3)", "8iy^4|z|^3", "8y^4i|z^3|", "8iy^4abs(z)^3", "8i|y^4z^3|"]),
      ],
    },
  },
  {
    number: 2,
    title: "Use absolute value with even roots",
    worked: String.raw`Simplify each expression. An even root must be nonnegative, so use absolute value when an extracted factor can be negative.

### Step 1. Simplify $\sqrt[4]{81x^4}$.

$$\begin{aligned}
\sqrt[4]{81x^4}&=\sqrt[4]{(3x)^4}\\
&=|3x|=3|x|
\end{aligned}$$

### Step 2. Simplify $\sqrt[8]{256(y^2-2)^{24}}$.

$$\begin{aligned}
&\sqrt[8]{256(y^2-2)^{24}}\\
&=\sqrt[8]{\left(2(y^2-2)^3\right)^8}\\
&=|2(y^2-2)^3|=2|(y^2-2)^3|
\end{aligned}$$

The exponent after extraction is odd, so the factor inside the absolute value can be negative.`,
    guided: {
      prompt: String.raw`Simplify each expression. State a nonnegative principal root. Keep absolute value bars when the extracted factor can have either sign. You can type an absolute value as abs(...).

$$\text{a. }\sqrt[8]{256(x-3)^{24}}\qquad\text{b. }\sqrt[4]{x^8y^4}$$`,
      fields: [
        textField("guided-eighth-root", "a. Eighth root", ["2|(x-3)^3|", "2|x-3|^3", "2abs((x-3)^3)", "2abs(x-3)^3", "2|x-3|³", "2abs(x-3)³"], "The eighth root of a factor raised to the eighth power is its absolute value."),
        textField("guided-fourth-root", "b. Fourth root", ["x^2|y|", "x²|y|", "|x^2y|", "abs(x^2y)", "x^2abs(y)"], "Take the fourth root of each fourth power, then keep the principal value nonnegative."),
      ],
    },
    independent: {
      prompt: String.raw`Simplify each expression. Type ^ for powers. Use abs(...) or |...| for absolute value.

$$\text{a. }\sqrt[6]{729(x-4)^6}\qquad\text{b. }\sqrt[4]{x^{12}}$$`,
      fields: [
        textField("independent-sixth-root", "a. Sixth root", ["3|x-4|", "3|x−4|", "3abs(x-4)", "|3(x-4)|", "|3x-12|", "3|4-x|"]),
        textField("independent-fourth-root", "b. Fourth root", ["|x^3|", "|x³|", "abs(x^3)", "abs(x³)", "|x|^3", "|x|³", "abs(x)^3", "abs(x)³"]),
      ],
    },
  },
  {
    number: 3,
    title: "Convert between rational exponents and radicals",
    worked: String.raw`Write each expression in the other form.

### Step 1. Write $x^{4/3}$ in radical form.

$$x^{4/3}=\sqrt[3]{x^4}$$

The denominator of the exponent is the root index. The numerator is the power.

### Step 2. Write $\sqrt[5]{x^2}$ in exponential form.

$$\sqrt[5]{x^2}=x^{2/5}$$

The fifth root is an odd root, so this expression is defined for every real $x$.`,
    guided: {
      prompt: String.raw`Write each expression in the other form. Keep the complete index, radicand, numerator, and denominator. Use ^ for exponents, sqrt(...) for a square root, and root(index,radicand) for another root.

$$\text{a. }8^{1/5}\qquad\text{b. }\sqrt{17}$$`,
      fields: [
        textField("guided-radical-form", "a. Radical form", ["⁵√8", "root(5,8)", "5throot(8)", "sqrt[5](8)"], "The denominator 5 is the radical index."),
        textField("guided-exponential-form", "b. Exponential form", ["17^(1/2)", "17^0.5", "17⁽¹⁄²⁾"], "A square root has exponent 1/2."),
      ],
    },
    independent: {
      prompt: String.raw`Write each expression in the requested form. Type root(index,radicand) for an indexed radical and ^ for a power. Use parentheses around a base or exponent that has several parts.

$$\text{a. }4^{2/7}\qquad\text{b. }\sqrt[3]{5xy^2}$$ Write b as a single power.`,
      fields: [
        textField("independent-radical-form", "a. Radical form", ["⁷√16", "7throot(4^2)", "root(7,16)", "root(7,4^2)", "root(7,4)^2", "sqrt[7](16)"]),
        textField("independent-exponential-form", "b. Exponential form", ["(5xy^2)^(1/3)", "(5xy²)^(1/3)", "(5y^2x)^(1/3)"]),
      ],
    },
  },
  {
    number: 4,
    title: "Write rational exponents in radical form",
    worked: String.raw`The expression $c(1+r)^t$ estimates an item's future cost. Here, $c$ is the current cost, $r$ is the annual inflation rate, and $t$ is time in years. Write the expression for an item three months from now when inflation is $4.7\%$ in radical form.

### Step 1. Write the rate as a decimal and the time in years.

$$r=0.047,\qquad t=\frac14$$

### Step 2. Substitute the values.

$$c(1+r)^t=c(1+0.047)^{1/4}=c(1.047)^{1/4}$$

### Step 3. Write the rational exponent as a radical.

$$c(1.047)^{1/4}=c\sqrt[4]{1.047}$$

The future cost is $c\sqrt[4]{1.047}$.`,
    guided: {
      prompt: String.raw`The distance from a planet to the Sun, in millions of miles, is modeled by $\sqrt[3]{6t^2}$. The variable $t$ is the number of Earth days in the planet's orbit. Write the model in exponential form. Use ^ for the power. State the units of $t$ and of the model output.`,
      fields: [
        textField("exponential-form", "Model in exponential form", ["(6t^2)^(1/3)", "(6t²)^(1/3)"], "The index of the root becomes the denominator of the exponent."),
        textField("time-unit", "Unit for t", ["Earth days", "days", "number of Earth days"]),
        textField("output-unit", "Unit for the distance", ["millions of miles", "million miles"]),
      ],
    },
    independent: {
      prompt: String.raw`An item's depreciation rate after $n$ years is modeled by $1-\left(\frac{T}{P}\right)^{1/n}$, where $T$ is the resale price and $P$ is the original price. Write the rate in radical form for an eight-year-old car that cost 52,425 dollars. Keep $T$ as a variable. Use root(index,radicand) for an indexed radical and ^ for a power.`,
      fields: [
        textField("substituted-exponent", "Expression after substituting n and P", ["1-(T/52425)^(1/8)", "1−(T/52425)^(1/8)"]),
        textField("radical-form", "Depreciation rate in radical form", ["1-root(8,T/52425)", "1-⁸√(T/52425)", "1-eighthroot(T/52425)"]),
        textField("age-unit", "Unit for the age 8", ["years", "8 years"]),
        numberField("purchase-price", "Original purchase price P in dollars", 52425),
      ],
    },
  },
  {
    number: 5,
    title: "Evaluate expressions with negative rational exponents",
    worked: String.raw`Evaluate $32^{-2/5}$.

### Step 1. Use the negative-exponent rule.

$$32^{-2/5}=\frac{1}{32^{2/5}}$$

### Step 2. Write the positive rational exponent with a radical.

$$\frac{1}{32^{2/5}}=\frac{1}{(\sqrt[5]{32})^2}$$

### Step 3. Evaluate the root and the positive power.

$$\frac{1}{(\sqrt[5]{32})^2}=\frac{1}{2^2}=\frac14$$`,
    guided: {
      prompt: String.raw`Evaluate $16^{-3/2}$. Show the reciprocal, rewrite the positive rational exponent as a radical, evaluate the root, and give the exact fraction. Type sqrt(...) for a square root and ^ for a power.`,
      fields: [
        textField("reciprocal", "Reciprocal form", ["1/(16^(3/2))", "1/16^(3/2)", "(1/16)^(3/2)"], "Move the power to the denominator and make its exponent positive."),
        textField("radical-form", "Positive exponent written with a radical", ["1/(sqrt(16)^3)", "1/(√16)^3", "1/(√(16)^3)", "1/sqrt(16^3)"]),
        textField("positive-power", "After evaluating the square root", ["1/(4^3)", "1/4^3"]),
        textField("exact-value", "Exact value as a fraction", ["1/64"]),
      ],
    },
    independent: {
      prompt: String.raw`Evaluate $16^{-5/4}$. Show the reciprocal, rewrite the positive rational exponent as a radical, evaluate the root, and give the exact fraction. Use root(index,radicand) for an indexed radical and ^ for a power.`,
      fields: [
        textField("reciprocal", "Reciprocal form", ["1/(16^(5/4))", "1/16^(5/4)", "(1/16)^(5/4)"]),
        textField("radical-form", "Positive exponent written with a radical", ["1/(root(4,16)^5)", "1/root(4,16)^5", "1/root(4,16^5)", "1/(sqrt[4](16)^5)", "1/(⁴√16)^5", "1/(⁴√(16))^5"]),
        textField("positive-power", "After evaluating the fourth root", ["1/(2^5)", "1/2^5"]),
        textField("exact-value", "Exact value as a fraction", ["1/32"]),
      ],
    },
  },
  {
    number: 6,
    title: "Simplify expressions with rational exponents",
    worked: String.raw`Simplify each expression. State its real domain.

### Step 1. Multiply powers with the same base.

$$\begin{aligned}x^{2/3}\cdot x^{1/6}&=x^{2/3+1/6}\\&=x^{4/6+1/6}=x^{5/6},\quad x\ge0\end{aligned}$$

The denominator 6 is even, so the real powers require $x\ge0$.

### Step 2. Rewrite the negative exponent without a fractional exponent in the denominator.

$$y^{-2/3}=\frac{1}{y^{2/3}}$$

Multiply the numerator and denominator by $y^{1/3}$:

$$\frac{1}{y^{2/3}}\cdot\frac{y^{1/3}}{y^{1/3}}=\frac{y^{1/3}}{y},\qquad y\ne0$$

### Step 3. Add the exponents and state the shared domain.

$$\begin{aligned}z^{-1/3}\cdot z^{3/4}&=z^{-1/3+3/4}\\&=z^{-4/12+9/12}=z^{5/12},\quad z>0\end{aligned}$$

The factor $z^{3/4}$ requires $z\ge0$. The negative exponent requires $z\ne0$. Therefore, $z>0$.`,
    guided: {
      prompt: String.raw`Simplify each expression. In part a show the common-denominator step. In part b use positive exponents and remove fractional exponents from the denominator. State the real domain for each expression. Type ^ for powers.

$$\text{a. }x^{1/3}\cdot x^{2/5}\qquad\text{b. }b^{-3/4}$$`,
      fields: [
        { id: "common-denominator-sum", label: "Exponent sum with a common denominator", answer: "5/15+6/15", answerFormat: "commonDenominatorSum", hint: "Use 15 as the common denominator." },
        textField("exponent-sum", "Simplified exponent", ["11/15"]),
        textField("simplified-expression", "Simplified expression", ["x^(11/15)", "x^{11/15}"]),
        textField("real-domain", "Real domain", ["all real numbers", "all reals", "ℝ", "(-∞,∞)", "(-inf,inf)"]),
        textField("b-rewrite", "b. Expression without a fractional exponent in the denominator", ["b^(1/4)/b", "b^{1/4}/b", "root(4,b)/b"], "Use the reciprocal, then multiply its numerator and denominator by the same power of b."),
        textField("b-real-domain", "b. Real domain", ["b>0", "(0,∞)", "(0,inf)"]),
      ],
    },
    independent: {
      prompt: String.raw`Simplify both expressions. For each one, state the real domain. Do not leave a fractional exponent in a denominator.

### a.
$$a^{4/9}\cdot a^{1/4}$$

### b.
$$y^{-4/5}$$`,
      fields: [
        { id: "a-common-denominator-sum", label: "a. Exponent sum with a common denominator", answer: "16/36+9/36", answerFormat: "commonDenominatorSum" },
        textField("a-exponent-sum", "a. Simplified exponent", ["25/36"]),
        textField("a-simplified-expression", "a. Simplified expression", ["a^(25/36)", "a^{25/36}"]),
        textField("a-real-domain", "a. Real domain", ["a>=0", "a≥0", "[0,∞)", "[0,inf)"]),
        textField("b-rewrite", "b. Rewrite without a fractional exponent in the denominator", ["y^(1/5)/y", "y^{1/5}/y", "root(5,y)/y"]),
        textField("b-real-domain", "b. Real domain", ["y!=0", "y≠0", "(-∞,0)∪(0,∞)", "(-inf,0)U(0,inf)"]),
      ],
    },
  },
];
