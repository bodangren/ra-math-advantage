import { normalizeSeedProps } from "../../lib/activities/seed-props";
import type { Doc } from "../_generated/dataModel";

// Match the original Learn section exactly when updating published Lesson 4.3.
export const priorRationalExponents43 =
  "## Rational Exponents\n\nYou can translate between radical and exponential form using exponent properties.\n\nFor any real number $b$ and positive integer $n$:\n\n- $b^{1/n} = \\sqrt[n]{b}$\n\nexcept when $b < 0$ and $n$ is even.\n\n### Key Concept: Rational Exponents\n\nFor nonzero $b$ and integers $x$, $y$ with $y > 1$:\n\n$$b^{x/y} = \\sqrt[y]{b^x} = (\\sqrt[y]{b})^x$$\n\nExamples:\n\n- $125^{2/3} = (\\sqrt[3]{125})^2 = 25$\n- $(-49)^{3/2} = (\\sqrt{-49})^3 = (7i)^3 = -343i$\n\n### Key Concept: Simplest Form of Expressions with Rational Exponents\n\nAn expression is in simplest form when:\n\n- it has no negative exponents\n- it has no non-integer exponents in the denominator\n- it is not a complex fraction\n- any remaining radical has the least possible index";
export const rationalExponents43 =
  "## Rational Exponents\n\nYou can translate between radical and exponential form using exponent properties.\n\nFor any real number $b$ and positive integer $n$:\n\n- $b^{1/n} = \\sqrt[n]{b}$\n\nexcept when $b < 0$ and $n$ is even.\n\n### Key Concept: Rational Exponents\n\nFor $b > 0$ and integers $x$, $y$ with $y > 1$:\n\n$$b^{x/y} = \\sqrt[y]{b^x} = (\\sqrt[y]{b})^x$$\n\nExamples:\n\n- $125^{2/3} = (\\sqrt[3]{125})^2 = 25$\n- $49^{3/2} = (\\sqrt{49})^3 = 7^3 = 343$\n\n### Key Concept: Simplest Form of Expressions with Rational Exponents\n\nAn expression is in simplest form when:\n\n- it has no negative exponents\n- it has no non-integer exponents in the denominator\n- it is not a complex fraction\n- any remaining radical has the least possible index";

export const graph46 =
  "## Solving Radical Equations by Graphing\n\nTo solve a radical equation using a graph:\n\n- rewrite the equation with $0$ on one side and graph the related function\n- or write a system by setting each side equal to $y$\n\nThe zeros or intersections give the solution.\n\nExample:\n\nEquation: $\\sqrt{2x + 5} + 1 = 4$\n\nRelated function: $f(x) = \\sqrt{2x + 5} - 3$\n\nSystem:\n\n- $y = \\sqrt{2x + 5} + 1$\n- $y = 4$";
export const reflection46 =
  "## Reflection\n\n1. In $\\sqrt{3x - 5} + 2 = 6$, how do you isolate the square root before you square both sides?\n2. In $\\sqrt{3x + 1} = \\sqrt{x + 9}$, why can you square both sides immediately? Check that both radicands are nonnegative.\n3. Solve each equation. Check each candidate in the original equation. How can a graph confirm each solution?";
const priorReflection =
  "## Reflection\n\nToday you learned about solving radical equations. Consider the following:\n\n- Why must you check all results when solving radical equations?\n- How does graphing help you verify or find solutions to radical equations?\n- What questions do you still have about solving radical equations algebraically or by graphing?\n\n**Tip**: Always isolate the radical before raising both sides to a power, and always check your answers in the original equation to catch extraneous solutions.";

export function revisedRadicalText(phaseTitle: string | undefined, markdown: string) {
  if (phaseTitle === "Reflection" && markdown === priorReflection) return reflection46;
  if (
    phaseTitle === "Learn: Solving Radical Equations by Graphing" &&
    markdown === graph46.replaceAll("\\sqrt", "sqrt")
  )
    return graph46;
  return markdown;
}

function quiz(...questions: { question: string; options: string[]; correctIndex: number }[]) {
  return normalizeSeedProps("comprehension-quiz", { questions }) as Extract<
    Doc<"activities">["props"],
    { questions: unknown }
  >;
}

export const radicalQuiz = quiz(
  {
    question: "In √(3x − 5) + 2 = 6, which step leaves the square root alone on the left?",
    options: ["Square both sides", "Subtract 2 from both sides", "Add 2 to both sides"],
    correctIndex: 1,
  },
  {
    question: "Squaring both sides of √x = −3 gives x = 9. Which equations does 9 satisfy?",
    options: ["Both equations", "Only the squared equation", "Neither equation"],
    correctIndex: 1,
  },
);

const comparison = {
  question: "If b > 1 and b^x < b^y, what can you conclude about x and y?",
  options: ["x < y", "x > y", "x = y"],
  correctIndex: 0,
};
export const exponentialQuiz = quiz(
  {
    question:
      "Consider 4^(5x+1) = 64^7. Keep the left side unchanged. Which base must you use to write 64 as a power with the same base?",
    options: ["2", "4", "8"],
    correctIndex: 1,
  },
  comparison,
);

// Only these exact old questions can be replaced. A saved answer belongs to its original quiz.
export const priorRadicalQuiz = quiz(
  {
    question: "What is the first step in solving a radical equation algebraically?",
    options: [
      "Square both sides immediately",
      "Isolate the radical on one side",
      "Check for extraneous solutions",
    ],
    correctIndex: 1,
  },
  {
    question: "If you solve sqrt(x) = -3 and get x = 9, what can you conclude?",
    options: [
      "x = 9 is the correct solution",
      "x = 9 is an extraneous solution",
      "The equation has no solution",
    ],
    correctIndex: 1,
  },
);
export const priorExponentialQuiz = quiz(
  {
    question: "To solve 4^(5x+1) = 64^7, what base should you rewrite 64 as?",
    options: ["2", "4", "8"],
    correctIndex: 1,
  },
  comparison,
);

// Published IM3 text cited a paper worksheet that the app does not give.
const worksheet = String.raw`(?:Word )?(?:Worksheet|[Mm]ixed(?: [Ee]xercise)?)`;
const item = String.raw`#\d+[a-z]?(?:–[a-z])?(?:\([a-z]\))?`;
const items = `${item}(?:(?:, and |, | and )(?:${worksheet} )?${item})*`;
const capital = (_: string, letter: string) => letter.toUpperCase();

function withoutWorksheet(text: string) {
  return text
    .replace(/^Use Word Communication item #\d+\.\s+/, "")
    .replace("Use a reflected variant of Worksheet Mixed Exercise 18: ", "Use ")
    .replace(/^Use Worksheet Example \d+, problem \d+\. /, "")
    .replace(/^Worksheet Example \d+, #\d+: (?=\$)/, "Use ")
    .replace(/^Worksheet Example \d+, #\d+: /, "")
    .replace(new RegExp(`^Use ${worksheet} ${items}: (?=\\$)`), "Use ")
    .replace(new RegExp(`^(?:(?:Solve|Use|Adapted from) )?${worksheet} ${items}[.:]\\s+`), "")
    .replace(new RegExp(`^(Use|Graph|Solve) ${worksheet} ${items}, `), "$1 ")
    .replace(new RegExp(`^In ${worksheet} ${items}, (\\w)`), capital)
    .replace("Use Worksheet #1 and its graph.", "Use the graph.")
    .replace(/(first six terms of) Worksheet #\d+, /, "$1 ")
    .replace("Use the functions from Worksheet #40. Let", "Let")
    .replace("covers Worksheet #24 only", "covers the exercise above only")
    .replace("covers the original worksheet question only", "covers the exercise above only")
    .replace(/ (?:from|in) Worksheet #\d+(?: and #\d+)?(?=[.:]| only)/, "")
    .replace(
      /^Worksheet (#\d+) and (#\d+) give (\$[^$]+\$) and (\$[^$]+\$)\./,
      "$1 gives $3. $2 gives $4.",
    )
    .replace(/ for Word exercise \d+(?=\]\()/, "")
    .replace(/(?<=!\[)Worksheet #?\d+ (\w)/, capital)
    .replace(new RegExp(`${worksheet} (?=#\\d)`, "g"), "");
}

// [earlier text, current text]. The current text must not contain the earlier text.
const currentWording: Record<string, readonly (readonly [string, string])[]> = {
  "1.2": [
    [
      "How does the discriminant (from the quadratic formula) relate to the number of x-intercepts?",
      "How does the number of x-intercepts show the number of real roots?",
    ],
  ],
  "1.3": [
    ["the subtraction sign in the textbook example.", "the subtraction sign."],
    ["Group like terms in the source sum.", "Group like terms in the sum."],
    ["substitute the source values.", "substitute the values."],
    ["Simplify the textbook difference $", "Simplify the difference $"],
    [" and the source worksheet sum $", " and the sum $"],
  ],
  "1.8": [
    [
      "A quadratic-quadratic system contains two quadratic equations. To solve algebraically, set the two expressions equal to each other, move all terms to one side, and solve the resulting quadratic equation.\n\nThe solutions are the points where the parabolas intersect. A system may have two, one, or no real solutions.",
      "Start with two different equations of the form $y = ax^2 + bx + c$. Set the two expressions equal to each other. Move all terms to one side. Then solve the new equation.\n\nThe solutions are the points where the parabolas intersect. These two parabolas can meet at two points, one point, or no points.\n\nOther systems of two quadratic equations can have up to four real solutions. A circle and a parabola are one example. Solve one equation for a variable or for its square. Then substitute into the other equation.",
    ],
  ],
  "2.2": [
    ["Make the source table and graph", "Make a table and graph"],
    [
      "Evaluate the fit with the stored coefficients.",
      "Evaluate the fit with the full coefficients.",
    ],
    [
      "The printed equation rounds each coefficient to one decimal place. If you substitute $x=15$ into that rounded equation, you get $3388.4$ million dollars. Keep the stored coefficients",
      "Suppose you round each coefficient to one decimal place first. If you then substitute $x=15$, you get $3388.4$ million dollars. Keep the full coefficients",
    ],
  ],
  "2.5": [
    [
      "You can check your work by substituting simple values like $x = 1, y = 1$ to verify the sum of coefficients equals $2^n$.",
      "Substitute $1$ for each variable in the original power. The result must equal the sum of the coefficients in your expansion.",
    ],
  ],
  "4.2": [["reflect across $y=x.", "reflect across $y=x$."]],
  "5.1": [
    ["### Print Check. Model", "### Check. Model"],
    ["Classify the functions from Example 5.", "Classify each function."],
    ["graph of g from Reveal Example 8]", "graph of g]"],
    ["invests $50 million at 5% annual", "invests 50 million dollars at 5% annual"],
    [
      "Why is the range of an exponential function always positive real numbers?",
      "In $y = b^x$, let $b$ be positive and not equal to $1$. Why is the range all positive real numbers?",
    ],
  ],
  "5.2": [
    [
      "Why is it important to check the sign of the base when solving exponential inequalities?",
      "Why must you compare the base with $1$ when you solve an exponential inequality?",
    ],
    [
      "If $b > 1$, then:\n\n- $b^x > b^y$ if and only if $x > y$\n- $b^x < b^y$ if and only if $x < y$",
      "If $b > 1$, the inequality direction stays the same:\n\n- $b^x > b^y$ if and only if $x > y$\n- $b^x < b^y$ if and only if $x < y$\n\nIf $0 < b < 1$, the inequality direction reverses:\n\n- $b^x > b^y$ if and only if $x < y$\n- $b^x < b^y$ if and only if $x > y$",
    ],
  ],
  "7.6": [
    ["![Reveal number line", "![Number line"],
    ["Jamila spends $378$ on", "Jamila spends $378$ dollars on"],
    ["It costs $1.85$ to make", "It costs $1.85$ dollars to make"],
  ],
  "8.4": [
    ["earn at least $40,000 each year", "earn at least 40,000 dollars each year"],
    ["have a width of $10,000, but", "have a width of 10,000 dollars, but"],
    ["who earn exactly $40,000.", "who earn exactly 40,000 dollars."],
    ["earn more than $30,000. Check", "earn more than 30,000 dollars. Check"],
  ],
  "1.5": [
    [
      " Find the original side length. This uses checked-in worksheet exercise 31.",
      " Find the original side length.",
    ],
  ],
  "3.4": [["For the sidebar question about 1990, use", "To estimate the production in 1990, use"]],
  "5.4": [
    ["CHOCOLATE Javier", "Javier"],
    ["Complete the Word table for", "Complete the table for"],
  ],
  "5.5": [
    [
      "Reveal selects the exponential model after comparing the two statistics shown by the calculator. The quadratic",
      "A calculator shows a higher $R^2$ for the exponential model, but the two statistics use different scales. The quadratic",
    ],
    [
      "Make the predictions in the print example.\n\nUse the unrounded exponential model to follow the printed calculations.",
      "Make predictions with the exponential model.\n\nUse the unrounded exponential model.",
    ],
    [
      "The rounded model in the book gives",
      "If you round the model to $y=0.655(1.317)^x$, it gives",
    ],
  ],
  "6.1": [
    ["![Reveal Example 7 source graph of j.", "![Graph of j."],
    ["![Reveal Example 8 source graph.", "![Graph of g."],
  ],
  "6.4": [
    [
      "The source marks values for 2016 and later as projected.",
      "The values for 2016 and later are projections.",
    ],
  ],
  "6.5": [
    [
      "The textbook rounds $k$ to $0.0159$ and prints $y=15.98e^{0.0159t}$.",
      "If you round $k$ to $0.0159$, the model is $y=15.98e^{0.0159t}$.",
    ],
    ["The rounded printed model gives", "The rounded model gives"],
    ["round the ratio to 1.564 as printed, the", "round the ratio to 1.564, the"],
    ["Using the printed rounded rate $0.0159$ gives", "The rounded rate $0.0159$ gives"],
    [
      "The printed rate is rounded. State whether a result uses the full rate or the printed rate.",
      "State whether a result uses the full rate or the rounded rate.",
    ],
    ["Reveal rounds the rate to", "You can round the rate to"],
  ],
  "7.2": [["Simplify the printed Check expression.", "Simplify the complex fraction."]],
  "7.3": [
    ["![Reveal Example 4 graph of", "![Graph of"],
    ["The source graph also shows", "The graph also shows"],
    ["shown in the Reveal Example 5 graph.", "shown in the graph."],
    ["![Reveal Example 5 reciprocal graph", "![Reciprocal graph"],
  ],
  "7.4": [
    ["![Reveal Example 1 table", "![Table"],
    [
      "This historical textbook example uses Young's Rule as an algebraic model.",
      "Young's Rule is an old rule for a child's dosage. Use it only as an algebraic model.",
    ],
    ["![Reveal Example 2 graph", "![Graph"],
    ["in the Reveal graph.", "in the given graph."],
    ["![Reveal Example 3 graph", "![Graph"],
    ["with the Reveal graph of h above.", "with the given graph of h above."],
  ],
  "8.2": [["In the printed simulation, one run", "In one simulation, one run"]],
  "8.5": [
    [
      "The source uses the course's proportion formula",
      "This calculation uses the course's proportion formula",
    ],
  ],
  "9.6": [["equivalent to the source model $y=54", "equivalent to $y=54"]],
};

/** Bring earlier published text to the current wording. Current text does not change. */
export function currentText(lessonKey: string, text: string) {
  return withoutWorksheet(
    (currentWording[lessonKey] ?? []).reduce(
      (result, [earlier, current]) => result.replace(earlier, () => current),
      text,
    ),
  );
}

type Labelled = { label: string };

/** Apply currentText to the text that a practice shows. IDs, answers and order do not change. */
export function currentPractice(lessonKey: string, props: Record<string, unknown>) {
  const prompt =
    typeof props.prompt === "string" ? currentText(lessonKey, props.prompt) : undefined;
  const fields = props.fields as Labelled[] | undefined;
  const statistics = props.populationStatistics as Labelled[] | undefined;
  const labels = [...(fields ?? []), ...(statistics ?? [])].map(({ label }) => label);
  const number = labels.find((label) => /^#\d/.test(label))?.match(/^#\d+/)?.[0];
  const withoutNumber = (label: string) => label.replace(/^#\d+[a-z]?(?:\([a-z]\))? /, "");
  const firstWord = /^(?!(?:ln|log|sin|cos|tan|csc|sec|cot)\b)([a-z])(?=[a-z]+(?:[ ,-]|$))/;
  // Keep the numbers when they tell two exercises apart.
  const same =
    number !== undefined &&
    !prompt?.includes(number) &&
    labels.every((label) => !label.startsWith("#") || label.match(/^#\d+/)?.[0] === number) &&
    new Set((fields ?? []).map(({ label }) => withoutNumber(label))).size === fields?.length;
  const relabel = <T extends Labelled>(list: T[]) =>
    list.map((entry) => ({
      ...entry,
      label: (same ? withoutNumber(entry.label) : entry.label).replace(firstWord, capital),
    }));
  return {
    ...props,
    ...(prompt === undefined ? {} : { prompt }),
    ...(fields ? { fields: relabel(fields) } : {}),
    ...(statistics ? { populationStatistics: relabel(statistics) } : {}),
  };
}

/** Correct one explanation in the Lesson 1.5 Explore task. The steps and answers stay the same. */
export function currentSolver<Props>(props: Props): Props {
  const earlier = "Add 9 after completing the square.";
  const current = "Add 5 to both sides. Then add 4 to both sides to complete the square.";
  return JSON.parse(JSON.stringify(props).replaceAll(earlier, current));
}
