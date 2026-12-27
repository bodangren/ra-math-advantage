import { costExtensions } from "./independent-extensions-costs";
import { asymptoteExtensions } from "./independent-extensions-asymptotes";
import { fractionExtensions } from "./independent-extensions-fractions";
import { growthExtensions } from "./independent-extensions-growth";
import { equationExtensions } from "./independent-extensions-equations";
import { identityExtensions } from "./independent-extensions-identities";
import { zeroExtensions } from "./independent-extensions-zeros";
import { angleExtensions } from "./independent-extensions-angles";
import { periodExtensions } from "./independent-extensions-periods";
import { shiftExtensions } from "./independent-extensions-shifts";
import { powerExtensions } from "./independent-extensions-powers";
import { extremaExtensions } from "./independent-extensions-extrema";
import { productExtensions } from "./independent-extensions-products";
import { studyExtensions } from "./independent-extensions-studies";
import { distributionExtensions } from "./independent-extensions-distributions";
import { estimateExtensions } from "./independent-extensions-estimates";
import { inverseExtensions } from "./independent-extensions-inverses";
import { radicalEquationExtensions } from "./independent-extensions-radical-equations";
import { radicalExtensions } from "./independent-extensions-radicals";
import { modelExtensions } from "./independent-extensions-models";
import { sequenceExtensions } from "./independent-extensions-sequences";
import { exponentExtensions } from "./independent-extensions-exponents";
import { graphExtensions } from "./independent-extensions-graphs";
import { rootExtensions } from "./independent-extensions-roots";
import type { Lesson11Example, Lesson11Practice } from "../../lib/activities/lesson-1-1-practice";
import { lesson14Examples } from "./lesson-1-4-revised";
import { equationOrders, squaredBinomials } from "./lesson-1-5-examples-1-to-6";
import { lesson15Examples } from "./lesson-1-5-revised";
import { lesson16Examples } from "./lesson-1-6-revised";

type Answer = Lesson11Practice["fields"][number]["answer"];

// Keep each response on the same step as the source example.
function extension(parent: Lesson11Example, prompt: string, answers: Record<string, Answer>) {
  return {
    after: parent.number,
    practice: {
      prompt,
      fields: parent.independent.fields.map(({ id, label }) => ({
        id,
        label,
        answer: answers[id],
      })),
    },
  };
}

function conjugateFactors(root: number) {
  const square = root * root;
  const plus = "(x+" + root + "i)";
  const minus = "(x-" + root + "i)";
  return extension(
    lesson14Examples[6],
    `Solve $x^2=-${square}$ by factoring over the complex numbers. Put zero on the right. Enter the equation before and after factoring. Give both roots and check each by squaring it.`,
    {
      "zero-form": `x^2+${square}=0`,
      factorization: [plus + minus + "=0", minus + plus + "=0"],
      "negative-root": "-" + root + "i",
      "positive-root": root + "i",
      "check-negative": -square,
      "check-positive": -square,
    },
  );
}

function vertexAnswers(...forms: string[]) {
  return forms.flatMap((form) => [form, "y=" + form, form + "=y", "f(x)=" + form, form + "=f(x)"]);
}

function classification(rows: ["negative" | "zero" | "square" | "nonsquare", string, number][]) {
  const parent = lesson16Examples[3];
  return {
    after: parent.number,
    practice: {
      prompt: `Start with ${rows[0][1]}. Use $D=b^2-4ac$ for each of the four equations below. Enter the discriminant and the number of distinct real roots. Give the classification code for all roots of each equation.

- repeated-real
- two-rational-real
- two-irrational-real
- two-nonreal-conjugate`,
      fields: rows.flatMap(([type, equation, d]) =>
        parent.independent.fields
          .filter(({ id }) => id.startsWith(type + "-"))
          .map(({ id, label, answer }) => ({
            id,
            label: "For " + equation + ": " + label.split(": ")[1],
            answer: id === type + "-d" ? d : answer,
          })),
      ),
    },
  };
}

export const independentExtensions: Readonly<
  Record<string, { after: number; practice: Lesson11Practice }>
> = {
  ...inverseExtensions,
  ...radicalEquationExtensions,
  ...studyExtensions,
  ...distributionExtensions,
  ...powerExtensions,
  ...extremaExtensions,
  ...radicalExtensions,
  ...estimateExtensions,
  ...angleExtensions,
  ...periodExtensions,
  ...shiftExtensions,
  ...productExtensions,
  ...equationExtensions,
  ...identityExtensions,
  ...zeroExtensions,
  ...graphExtensions,
  ...rootExtensions,
  ...exponentExtensions,
  ...sequenceExtensions,
  ...modelExtensions,
  ...growthExtensions,
  ...costExtensions,
  ...asymptoteExtensions,
  ...fractionExtensions,
  "1.4-8": conjugateFactors(17),
  "1.4-9": conjugateFactors(23),
  "1.5-12": extension(
    lesson15Examples[3],
    "Find $c$ so that $x^2+23x+c$ is a perfect square. Give half the coefficient of $x$, the missing constant and the square of the binomial.",
    {
      half: 23 / 2,
      constant: 529 / 4,
      binomial: squaredBinomials("23/2", "(23/2)", "11.5"),
    },
  ),
  "1.5-13": extension(
    lesson15Examples[3],
    "Complete $x^2-31x+c$ to make a perfect square. Enter half the coefficient of $x$, then $c$. Write the result as a squared binomial.",
    {
      half: -31 / 2,
      constant: 961 / 4,
      binomial: squaredBinomials("-31/2", "-(31/2)", "(-31/2)", "-15.5"),
    },
  ),
  "1.5-14": extension(
    lesson15Examples[6],
    "Solve $4x^2-36x+65=0$ by completing the square. Divide to make the leading coefficient 1. Keep zero on the right for this first equation. Then move the constant and show what you add to both sides. Give the squared equation and check both roots in the original equation.",
    {
      normalized: equationOrders(
        ["x^2-9x+65/4", "x^2-9*x+65/4", "x^2-9x+16.25", "x^2-9*x+16.25"],
        "0",
      ),
      "square-term": 81 / 4,
      "squared-form": equationOrders(
        squaredBinomials("-9/2", "-(9/2)", "(-9/2)", "-4.5"),
        "4",
        "16/4",
      ),
      "root-one": 5 / 2,
      "root-two": 13 / 2,
      "check-one": 0,
      "check-two": 0,
    },
  ),
  "1.5-15": extension(
    lesson15Examples[7],
    "Solve $2x^2-28x+134=0$ by completing the square. Divide to make the leading coefficient 1. Move the constant, add the same term to both sides and write the squared equation. Express both roots as $a+ki\\sqrt{r}$ with $r$ positive and square-free. Give both signed values of $k$.",
    {
      normalized: ["x^2-14x+67=0", "x^2-14*x+67=0"],
      "square-term": 49,
      "squared-form": equationOrders(squaredBinomials("-7"), "-18"),
      "real-part": 7,
      radicand: 2,
      "positive-branch": 3,
      "negative-branch": -3,
    },
  ),
  "1.5-16": extension(
    lesson15Examples[7],
    "Solve $3x^2+48x+336=0$ by completing the square. First divide by the leading coefficient. Then move the constant and complete the square. Show the number added and the squared equation. Use $a+ki\\sqrt{r}$ for both roots. Give the square-free radicand and each signed $k$.",
    {
      normalized: ["x^2+16x+112=0", "x^2+16*x+112=0"],
      "square-term": 64,
      "squared-form": equationOrders(squaredBinomials("8"), "-48"),
      "real-part": -8,
      radicand: 3,
      "positive-branch": 4,
      "negative-branch": -4,
    },
  ),
  "1.5-17": extension(
    lesson15Examples[9],
    "Complete the square for $y=3x^2+42x+135$. Give the term added inside the parentheses. Write the equation in vertex form. State the axis and vertex. Identify the extremum as a minimum or maximum and give its value.",
    {
      "square-term": 49,
      "vertex-form": vertexAnswers(
        ...squaredBinomials("7").flatMap((s) => ["3" + s + "-12", "-12+3" + s]),
      ),
      axis: ["x=-7", "-7=x"],
      vertex: "(-7,-12)",
      extremum: ["minimum", "min"],
      "extremum-value": -12,
    },
  ),
  "1.5-18": extension(
    lesson15Examples[9],
    "For $y=-5x^2+60x-157$, complete the square. Show the term added inside the parentheses and write the vertex form. Give the axis of symmetry and vertex. State whether the function has a maximum or a minimum. Give that value.",
    {
      "square-term": 36,
      "vertex-form": vertexAnswers(
        ...squaredBinomials("-6").flatMap((s) => ["-5" + s + "+23", "23-5" + s]),
      ),
      axis: ["x=6", "6=x"],
      vertex: "(6,23)",
      extremum: ["maximum", "max"],
      "extremum-value": 23,
    },
  ),
  "1.6-6": extension(
    lesson16Examples[1],
    "Use the quadratic formula to solve $3x^2-14x+7=0$. Find the discriminant $D$, $-b$ and $2a$. Simplify $\\sqrt{D}=m\\sqrt{r}$ with $r$ square-free. Write the roots as $p+k\\sqrt{r}$. Enter $p$ and both signed values of $k$.",
    {
      discriminant: 112,
      "negated-b": 14,
      "radical-factor": 4,
      radicand: 7,
      denominator: 6,
      center: 7 / 3,
      "root-1": -2 / 3,
      "root-2": 2 / 3,
    },
  ),
  "1.6-7": extension(
    lesson16Examples[1],
    "Solve $5x^2+18x-3=0$ with the quadratic formula. Show $-b$, $2a$ and the discriminant $D$. Write $\\sqrt{D}$ as $m\\sqrt{r}$ with $r$ square-free. Enter the common value $p$ and both signed coefficients $k$ in $p+k\\sqrt{r}$.",
    {
      discriminant: 384,
      "negated-b": -18,
      "radical-factor": 8,
      radicand: 6,
      denominator: 10,
      center: -9 / 5,
      "root-1": -4 / 5,
      "root-2": 4 / 5,
    },
  ),
  "1.6-8": extension(
    lesson16Examples[2],
    "Use the quadratic formula to solve $4x^2+14x+29=0$. Give $-b$, $2a$ and the discriminant $D$. Write the principal square root of $D$ as $mi\\sqrt{r}$ with $r$ square-free. For the two roots $p+ki\\sqrt{r}$, enter the real part and both signed coefficients $k$.",
    {
      discriminant: -268,
      "negated-b": -14,
      "radical-factor": 2,
      radicand: 67,
      denominator: 8,
      "real-part": -7 / 4,
      "positive-imaginary-root": 1 / 4,
      "negative-imaginary-root": -1 / 4,
    },
  ),
  "1.6-9": extension(
    lesson16Examples[2],
    "Solve $3x^2-22x+59=0$ with the quadratic formula. Compute the discriminant $D$ and give $-b$ and $2a$. Simplify the principal square root of $D$ to $mi\\sqrt{r}$ with $r$ square-free. Use $p+ki\\sqrt{r}$ for the roots. Give $p$ and each signed $k$.",
    {
      discriminant: -224,
      "negated-b": 22,
      "radical-factor": 4,
      radicand: 14,
      denominator: 6,
      "real-part": 11 / 3,
      "positive-imaginary-root": 2 / 3,
      "negative-imaginary-root": -2 / 3,
    },
  ),
  "1.6-10": classification([
    ["negative", "7x² − 12x + 8 = 0", -80],
    ["square", "6x² − 13x + 6 = 0", 25],
    ["zero", "4x² − 28x + 49 = 0", 0],
    ["nonsquare", "3x² + 16x − 7 = 0", 340],
  ]),
  "1.6-11": classification([
    ["nonsquare", "5x² + 24x + 4 = 0", 496],
    ["zero", "9x² + 42x + 49 = 0", 0],
    ["negative", "4x² + 18x + 27 = 0", -108],
    ["square", "4x² − 17x − 15 = 0", 529],
  ]),
};
