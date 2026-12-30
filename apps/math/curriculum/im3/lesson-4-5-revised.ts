import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

const textField = (id: string, label: string, answers: string[], hint?: string) => ({
  id,
  label,
  answer: answers,
  ...(hint ? { hint } : {}),
});

function signedSums(terms: string[]): string[] {
  if (terms.length === 1) return terms;
  return terms.flatMap((term, index) =>
    signedSums(terms.filter((_, i) => index !== i)).map(
      (sum) => term + (sum.startsWith("-") ? "" : "+") + sum,
    ),
  );
}

// In Example 7, keep the student's order of the two terms through each product.
const guidedConjugates = ["sqrt(5)+1", "1+sqrt(5)"];
const independentConjugates = ["3+sqrt(2)", "sqrt(2)+3"];

function rootForms(forms: string[]) {
  return [...forms, ...forms.map((form) => form.replace(/sqrt\((\d+)\)/g, "√$1"))];
}

function conjugateProducts(factor: string, conjugates: string[]) {
  return rootForms(conjugates.flatMap((sum) => [
    `${factor}(${sum})`, `(${sum})${factor}`, `${factor}*(${sum})`, `(${sum})*${factor}`,
  ]));
}

const radicalInputInstructions = "Type roots as root(index,radicand), square roots as sqrt(radicand), and absolute values as abs(expression). Use ^ for powers.";

export const lesson45Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Simplify radical expressions with the product property",
    worked: String.raw`Simplify each expression.

### Step 1. Simplify $\sqrt[3]{-27a^6b^{14}}$.

$$\begin{aligned}
\sqrt[3]{-27a^6b^{14}}&=\sqrt[3]{(-3)^3(a^2)^3(b^4)^3b^2}\\
&=-3a^2b^4\sqrt[3]{b^2}
\end{aligned}$$

This is an odd root. The extracted powers do not need absolute value symbols.

### Step 2. Simplify $\sqrt{75x^{12}y^7}$, assuming $y\ge0$.

$$\begin{aligned}
\sqrt{75x^{12}y^7}&=\sqrt{25\cdot3\cdot(x^6)^2\cdot(y^3)^2\cdot y}\\
&=5x^6y^3\sqrt{3y}
\end{aligned}$$

The condition $y\ge0$ keeps the remaining radicand nonnegative and gives $|y^3|=y^3$. Also, $x^6\ge0$, so $|x^6|=x^6$.`,
    guided: {
      prompt: String.raw`Simplify $\sqrt[4]{64a^4b^4}$. Assume $a$ and $b$ are real. Show how you factor out fourth powers. Keep absolute values when the principal root requires them. ${radicalInputInstructions}`,
      fields: [
        textField("guided-factorization", "Factored form inside the fourth root", ["16*4*a^4*b^4", "4*(2ab)^4", "(2^4)*4*(a)^4*(b)^4"], "Separate each variable raised to the fourth power. Then look for a fourth power that divides 64."),
        textField("guided-simplified", "Simplified expression", ["2sqrt(2)*abs(a)*abs(b)", "2abs(a*b)*sqrt(2)", "2√2|a||b|", "2√2|ab|"]),
      ],
    },
    independent: {
      prompt: String.raw`Simplify $\sqrt[3]{-8d^2f^5}$. Factor out perfect cubes. Use complete radical notation. ${radicalInputInstructions}`,
      fields: [
        textField("independent-factored", "Factored form inside the cube root", ["(-2)^3*d^2*f^3*f^2", "-8d^2f^3f^2", "(-2f)^3*d^2*f^2"]),
        textField("independent-simplified", "Simplified expression", ["-2f*root(3,d^2*f^2)", "-2f∛(d²f²)", "-2f*cbrt(d^2*f^2)"]),
      ],
    },
  },
  {
    number: 2,
    title: "Simplify quotients of radicals",
    worked: String.raw`Simplify each quotient. State any restrictions from the original denominator.

### Step 1. Simplify $\sqrt[3]{\frac{24a^6}{125}}$.

$$\begin{aligned}
\sqrt[3]{\frac{24a^6}{125}}&=\sqrt[3]{\frac{8(a^2)^3\cdot3}{5^3}}\\
&=\frac{2a^2\sqrt[3]{3}}{5}
\end{aligned}$$

### Step 2. Simplify $\sqrt[4]{\frac{80y^{14}}{256z^4}}$, where $z\ne0$.

$$\begin{aligned}
\sqrt[4]{\frac{80y^{14}}{256z^4}}
&=\frac{\sqrt[4]{16\cdot5\cdot(y^3)^4\cdot y^2}}{\sqrt[4]{4^4z^4}}\\
&=\frac{2|y^3|\sqrt[4]{5y^2}}{4|z|}\\
&=\frac{|y^3|\sqrt[4]{5y^2}}{2|z|}
\end{aligned}$$

The denominator is $2|z|$. The absolute value is required because $\sqrt[4]{z^4}=|z|$.`,
    guided: {
      prompt: String.raw`Simplify $\sqrt{\frac{192k^4}{64}}$. Reduce the quotient first. Then simplify the principal square root. ${radicalInputInstructions}`,
      fields: [
        textField("guided-reduced-radicand", "Reduced radicand", ["3k^4", "3*k^4"], "Divide 192 by 64 and keep the variable factor."),
        textField("guided-simplified", "Simplified expression", ["k^2sqrt(3)", "k²√3"]),
      ],
    },
    independent: {
      prompt: String.raw`Simplify $\sqrt[3]{\frac{432n^{12}}{64q^6}}$. State the restriction from the denominator. Write the final expression with no radical in the denominator. ${radicalInputInstructions}`,
      fields: [
        textField("independent-restriction", "Restriction on q", ["q!=0", "q≠0"]),
        textField("independent-simplified", "Simplified quotient", ["3n^4*root(3,2)/(2q^2)", "(3n^4∛2)/(2q²)", "3n^4*cbrt(2)/(2q^2)"]),
      ],
    },
  },
  {
    number: 3,
    title: "Add and subtract like radicals",
    worked: String.raw`Simplify $6\sqrt{45x}+\sqrt{12}-3\sqrt{20x}$, assuming $x\ge0$.

### Step 1. Factor perfect squares from each radicand.

$$6\sqrt{9\cdot5x}+\sqrt{4\cdot3}-3\sqrt{4\cdot5x}$$

### Step 2. Simplify each radical.

$$6(3\sqrt{5x})+2\sqrt3-3(2\sqrt{5x})$$

### Step 3. Combine like radicals.

$$18\sqrt{5x}+2\sqrt3-6\sqrt{5x}=12\sqrt{5x}+2\sqrt3$$

The radicals $\sqrt{5x}$ and $\sqrt3$ are not like radicals, so they stay separate.`,
    guided: {
      prompt: String.raw`Simplify $\sqrt{28x}-\sqrt{14}+\sqrt{63x}$, assuming $x\ge0$. First simplify each radical. Then combine only like radicals. ${radicalInputInstructions}`,
      fields: [
        textField("guided-simplified-terms", "Simplified terms before combining", [
          ...signedSums(["2sqrt(7x)", "-sqrt(14)", "3sqrt(7x)"]),
          ...signedSums(["2√(7x)", "-√14", "3√(7x)"]),
        ], "Factor a perfect square from 28x and from 63x."),
        textField("guided-answer", "Simplified expression", [
          ...signedSums(["5sqrt(7x)", "-sqrt(14)"]),
          ...signedSums(["5√(7x)", "-√14"]),
        ]),
      ],
    },
    independent: {
      prompt: String.raw`Simplify $\sqrt{135}+5\sqrt{10d}-3\sqrt{60}$, assuming $d\ge0$. Simplify each radical, then combine like radicals. ${radicalInputInstructions}`,
      fields: [
        textField("independent-simplified-terms", "Simplified terms before combining", [
          ...signedSums(["3sqrt(15)", "5sqrt(10d)", "-6sqrt(15)"]),
          ...signedSums(["3√15", "5√(10d)", "-6√15"]),
        ]),
        textField("independent-answer", "Simplified expression", [
          ...signedSums(["5sqrt(10d)", "-3sqrt(15)"]),
          ...signedSums(["5√(10d)", "-3√15"]),
        ]),
      ],
    },
  },
  {
    number: 4,
    title: "Multiply radical expressions",
    worked: String.raw`Simplify $4\sqrt[5]{-10x^2y^6}\cdot3\sqrt[5]{16x^4y^4}$.

### Step 1. Multiply the coefficients and combine the fifth roots.

$$12\sqrt[5]{-160x^6y^{10}}$$

### Step 2. Factor the radicand into fifth powers.

$$12\sqrt[5]{(-2)^5x^5(y^2)^5\cdot5x}$$

The coefficient factorization is $-160=(-2)^5\cdot5$.

### Step 3. Simplify and multiply.

$$12(-2)xy^2\sqrt[5]{5x}=-24xy^2\sqrt[5]{5x}$$

Because the index is odd, the fifth root of $x^5$ is $x$, including when $x$ is negative.`,
    guided: {
      prompt: String.raw`Simplify $6\sqrt{3ab}\cdot4\sqrt{24ab^3}$. State the real domain of the original radicals. Multiply the coefficients, combine the radicals, and simplify. ${radicalInputInstructions}`,
      fields: [
        textField("guided-domain", "Condition for both original radicals to be real", ["ab>=0", "ab≥0"], "Write the second radicand as a positive constant times ab times a square."),
        textField("guided-combined", "Expression after multiplying coefficients and radicands", ["24sqrt(72a^2b^4)", "24√(72a²b⁴)" ]),
        textField("guided-answer", "Simplified product", ["144abs(a)b^2sqrt(2)", "144|a|b²√2", "144abs(a)*b^2*sqrt(2)"]),
      ],
    },
    independent: {
      prompt: String.raw`Simplify $(2\sqrt[5]{-3x^2y^6})(5\sqrt[5]{32x^4y^4})$. Show the product of the coefficients and radicands. Factor out all fifth powers, then give the simplified result. ${radicalInputInstructions}`,
      fields: [
        textField("independent-combined", "Expression after multiplying coefficients and radicands", ["10root(5,-96x^6y^10)", "10⁵√(−96x⁶y¹⁰)"]),
        textField("independent-factorization", "Radicand factored into fifth powers", ["(-2)^5*x^5*y^10*3x", "(-2)^5*x^5*(y^2)^5*3x", "(-2xy^2)^5*3x", "-32x^5*y^10*3x", "-2^5*x^5*y^10*3x"]),
        textField("independent-answer", "Simplified product", ["-20xy^2*root(5,3x)", "-20xy^2*5throot(3x)", "20xy^2*root(5,-3x)"]),
      ],
    },
  },
  {
    number: 5,
    title: "Multiply radical expressions",
    worked: String.raw`A sports pennant is a triangle. Its vertical side is $3\sqrt8+4$ inches. The perpendicular distance from that side to the opposite vertex is $7\sqrt8+6\sqrt3$ inches. Find the area.

![Triangle pennant with a vertical side of 3√8 + 4 inches and a perpendicular height of 7√8 + 6√3 inches.](/im3-pennant-area.png)

The triangle formula is $A=\frac12bh$.

### Step 1. Substitute the side length and perpendicular height.

$$A=\frac12(3\sqrt8+4)(7\sqrt8+6\sqrt3)$$

### Step 2. Distribute each term.

$$A=\frac12(21\sqrt{64}+18\sqrt{24}+28\sqrt8+24\sqrt3)$$

### Step 3. Simplify each radical.

$$A=\frac12(168+36\sqrt6+56\sqrt2+24\sqrt3)$$

### Step 4. Multiply each term by $\frac12$.

$$A=84+18\sqrt6+28\sqrt2+12\sqrt3$$

The exact area is $84+18\sqrt6+28\sqrt2+12\sqrt3$ square inches.`,
    guided: {
      prompt: String.raw`There are two rectangular trampoline runways. Each runway is $\sqrt3$ meters wide. Their lengths are $6\sqrt3$ meters and $5\sqrt2$ meters. Find the total area. Show each product and simplify the radicals. Type square roots with sqrt(...).`,
      fields: [
        textField("first-product", "Area of the first runway before simplifying", ["sqrt(3)*6sqrt(3)", "6sqrt(3)*sqrt(3)", "6√3*√3", "6sqrt(9)"], "Multiply the width by the length for each runway."),
        textField("first-area", "Simplified area of the first runway", ["18"]),
        textField("second-product", "Area of the second runway before simplifying", ["sqrt(3)*5sqrt(2)", "5sqrt(2)*sqrt(3)", "5√2*√3", "5sqrt(6)"]),
        textField("second-area", "Simplified area of the second runway", ["5sqrt(6)", "5√6"]),
        textField("total-area", "Total area in square meters", ["18+5sqrt(6)", "5sqrt(6)+18", "18+5√6", "5√6+18"]),
      ],
    },
    independent: {
      prompt: String.raw`A triangle has a base of $6\sqrt3+5\sqrt2$ centimeters and a perpendicular height of $2\sqrt6+3\sqrt8$ centimeters. Find its exact area. Enter the area setup. Multiply the base by the height. Enter and simplify the four products before dividing by 2. Multiply the first base term by each height term in order. Repeat with the second base term. Divide the sum by 2 for the area. Type square roots with sqrt(...).`,
      fields: [
        textField("setup", "Area expression before distributing", ["(6sqrt(3)+5sqrt(2))*(2sqrt(6)+3sqrt(8))/2", "(1/2)(6sqrt(3)+5sqrt(2))(2sqrt(6)+3sqrt(8))", "(1/2)*(6sqrt(3)+5sqrt(2))*(2sqrt(6)+3sqrt(8))", "(6sqrt(3)+5sqrt(2))(2sqrt(6)+3sqrt(8))/2", "0.5(6sqrt(3)+5sqrt(2))(2sqrt(6)+3sqrt(8))"]),
        textField("product-1", "First product before simplifying", ["12sqrt(18)", "12√18"]),
        textField("simplified-1", "First product in simplest form", ["36sqrt(2)", "36√2"]),
        textField("product-2", "Second product before simplifying", ["18sqrt(24)", "18√24"]),
        textField("simplified-2", "Second product in simplest form", ["36sqrt(6)", "36√6"]),
        textField("product-3", "Third product before simplifying", ["10sqrt(12)", "10√12"]),
        textField("simplified-3", "Third product in simplest form", ["20sqrt(3)", "20√3"]),
        textField("product-4", "Fourth product before simplifying", ["15sqrt(16)", "15√16"]),
        textField("simplified-4", "Fourth product in simplest form", ["60"]),
        textField("exact-area", "Exact area in square centimeters", signedSums(["30","18sqrt(2)","10sqrt(3)","18sqrt(6)"])),
      ],
    },
  },
  {
    number: 6,
    title: "Rationalize a radical denominator",
    worked: String.raw`Simplify the entire cube root $\sqrt[3]{\frac{250a^6}{7a}}$. The original expression requires $a\ne0$.

### Step 1. Separate the numerator and denominator radicals.

$$\sqrt[3]{\frac{250a^6}{7a}}=\frac{\sqrt[3]{250a^6}}{\sqrt[3]{7a}}$$

### Step 2. Factor out perfect cubes.

$$\frac{\sqrt[3]{5^3\cdot2\cdot(a^2)^3}}{\sqrt[3]{7a}}=\frac{5a^2\sqrt[3]{2}}{\sqrt[3]{7a}}$$

### Step 3. Multiply the numerator and denominator by the radical that makes the denominator a perfect cube.

Multiply by $\sqrt[3]{49a^2}$ in both parts of the quotient. The product in the denominator is a perfect cube.

$$\frac{5a^2\sqrt[3]{2\cdot49a^2}}{\sqrt[3]{343a^3}}
=\frac{5a^2\sqrt[3]{98a^2}}{7a}$$

### Step 4. Simplify the denominator and cancel the common factor.

$$\frac{5a^2\sqrt[3]{98a^2}}{7a}=\frac{5a\sqrt[3]{98a^2}}7,\qquad a\ne0$$

The denominator is rational. The exact simplified form is $\frac{5a\sqrt[3]{98a^2}}7$.`,
    guided: {
      prompt: String.raw`Simplify $\frac{3\sqrt[3]{6x^2}}{3\sqrt[3]{5y}}$. Cancel the common coefficient. Rationalize the denominator. Show the radical multiplier, the product under the cube root, the rational denominator, the exact final form, and the restriction on $y$. Type a cube root with root(3,radicand).`,
      fields: [
        textField("multiplier", "Radical multiplier for numerator and denominator", ["root(3,25y^2)", "cbrt(25y^2)", "∛(25y²)"], "Make the exponent of each factor in the denominator radicand a multiple of 3."),
        textField("product", "Combined numerator after multiplication", ["root(3,150x^2y^2)", "cbrt(150x^2y^2)", "∛(150x²y²)"]),
        textField("denominator", "Rational denominator after multiplication", ["5y"]),
        textField("exact-form", "Simplified form with a rational denominator", ["root(3,150x^2y^2)/(5y)", "cbrt(150x^2y^2)/(5y)", "∛(150x²y²)/(5y)"]),
        textField("domain", "Restriction on y", ["y!=0", "y≠0", "y!=0; x is any real number"]),
      ],
    },
    independent: {
      prompt: String.raw`Simplify $\frac{\sqrt{7x}}{\sqrt{10x^3}}$. Rationalize the denominator. Multiply by the full denominator or by its remaining radical factor after you extract all square factors. Use the same multiplier in each step. Show the product, denominator, cancellation, exact final form and real domain. Type square roots with sqrt(...).`,
      alternateRationalization: {
        multiplier: ["sqrt(10x)", "sqrt(10*x)", "√(10x)"],
        product: ["sqrt(70x^2)", "sqrt(70*x^2)", "√(70x²)", "√(70x^2)"],
        denominator: ["10x^2", "10*x^2"],
        "simplified-numerator": ["xsqrt(70)", "x*sqrt(70)", "x√70"],
      },
      fields: [
        textField("domain", "Real domain of the original expression", ["x>0", "x>0 because x>=0 and denominator is nonzero"]),
        textField("multiplier", "Radical multiplier for numerator and denominator", ["sqrt(10x^3)", "sqrt(10*x^3)", "√(10x³)", "√(10x^3)"]),
        textField("product", "Numerator after multiplication", ["sqrt(70x^4)", "sqrt(70*x^4)", "√(70x⁴)", "√(70x^4)"]),
        textField("denominator", "Rational denominator after multiplication", ["10x^3", "10*x^3", "10x³"]),
        textField("simplified-numerator", "Simplify the numerator", ["x^2sqrt(70)", "x^2*sqrt(70)", "x²√70"]),
        textField("exact-form", "Exact simplified form", ["sqrt(70)/(10x)", "√70/(10x)"]),
      ],
    },
  },
  {
    number: 7,
    title: "Use conjugates to rationalize a denominator",
    worked: String.raw`Simplify $\frac{4x}{2\sqrt7-5}$.

### Step 1. Identify the conjugate.

The conjugate of $2\sqrt7-5$ is $2\sqrt7+5$.

### Step 2. Multiply the numerator and denominator by the conjugate.

$$\frac{4x}{2\sqrt7-5}\cdot\frac{2\sqrt7+5}{2\sqrt7+5}$$

### Step 3. Expand the numerator and denominator.

The numerator expands to $8x\sqrt7+20x$. The cross terms in the denominator cancel.

$$(2\sqrt7-5)(2\sqrt7+5)=28-25$$

### Step 4. Simplify the denominator.

$$\frac{8x\sqrt7+20x}{3}$$

The denominator is rational.`,
    guided: {
      prompt: String.raw`Simplify $\frac{3\sqrt7}{\sqrt5-1}$. Multiply by the conjugate. Show the product in the numerator, the difference of squares in the denominator, and the exact simplified form. Type square roots with sqrt(...).`,
      fields: [
        textField("multiplier", "Conjugate multiplier", rootForms(guidedConjugates), "Change the sign between the denominator terms."),
        textField("numerator-product", "Numerator product before combining terms", conjugateProducts("3sqrt(7)", guidedConjugates)),
        textField("expanded-numerator", "Expanded numerator", rootForms(signedSums(["3sqrt(35)", "3sqrt(7)"]))),
        textField("denominator-product", "Denominator product or difference of squares", [...conjugateProducts("(sqrt(5)-1)", guidedConjugates), ...rootForms(["(sqrt(5))^2-1^2", "5-1", "5-1^2", "(sqrt(5))^2-1"])]),
        textField("rational-denominator", "Rational denominator", ["4"]),
        textField("exact-form", "Exact simplified form", rootForms(["(3sqrt(35)+3sqrt(7))/4", "(3sqrt(7)+3sqrt(35))/4", "3(sqrt(35)+sqrt(7))/4", "3(sqrt(7)+sqrt(35))/4"])),
      ],
    },
    independent: {
      prompt: String.raw`Simplify $\frac{7x}{3-\sqrt2}$. Multiply by the conjugate. Show the product in the numerator, the difference of squares in the denominator, and the exact simplified form. Type square roots with sqrt(...).`,
      fields: [
        textField("multiplier", "Conjugate multiplier", rootForms(independentConjugates)),
        textField("numerator-product", "Numerator product before combining terms", conjugateProducts("7x", independentConjugates)),
        textField("expanded-numerator", "Expanded numerator", rootForms(signedSums(["21x", "7xsqrt(2)"]))),
        textField("denominator-product", "Denominator product or difference of squares", [...conjugateProducts("(3-sqrt(2))", independentConjugates), ...rootForms(["3^2-(sqrt(2))^2", "9-2", "3^2-2", "9-(sqrt(2))^2"])]),
        textField("rational-denominator", "Rational denominator", ["7"]),
        textField("exact-form", "Exact simplified form", rootForms(["3x+xsqrt(2)", "xsqrt(2)+3x", "x(3+sqrt(2))", "x(sqrt(2)+3)"])),
      ],
    },
  },
];
