import { q, choice, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Options = [correct: string, ...others: string[]];
type Point = [number, number];

/** One row for each form. */
function set<Row>(
  id: string,
  rows: Row[],
  ask: (row: Row, form: number) => ReturnType<typeof q>,
): SkillQuestions {
  return { id: `math.us-hs.skill.${id}`, make: (form) => ask(rows[form], form) };
}
const pick = (label: string, [correct, ...others]: Options) => choice(label, correct, ...others);
const signed = (n: number) => String(n).replace("-", "−");
const uniqueSorted = (ns: number[]) => [...new Set(ns)].sort((a, b) => a - b);
const braces = (ns: number[]) => `{${ns.map(signed).join(", ")}}`;

type Shape = "pairs" | "table" | "mapping" | "graph";
const shapeName = { pairs: "set of ordered pairs", table: "table", mapping: "mapping" };
function show(shape: Shape, points: Point[]) {
  if (shape === "mapping") return points.map(([x, y]) => `${signed(x)} → ${signed(y)}`).join(", ");
  if (shape === "table")
    return `x: ${points.map(([x]) => signed(x)).join(", ")}; y: ${points.map(([, y]) => signed(y)).join(", ")}`;
  return `{${points.map(([x, y]) => `(${signed(x)}, ${signed(y)})`).join(", ")}}`;
}
/** The wrong sets are the other variable, a set with one value missing, and both variables together. */
function valueSet(label: string, own: number[], other: number[]): Field {
  const values = uniqueSorted(own);
  return choice(
    label,
    braces(values),
    braces(uniqueSorted(other)),
    braces(values.slice(0, -1)),
    braces(uniqueSorted([...own, ...other])),
  );
}

export const set01: SkillQuestions[] = [
  set<[string, number]>(
    "evaluate-numerical-expressions-accurately-using-the-order-of",
    [
      ["6 × (13 − 8) + 4²", 46],
      ["50 − 2 × 3³", -4],
      ["48 ÷ 6 × 2 − 7", 9],
      ["(7 + 5)² ÷ 9 − 18", -2],
      ["3 × [20 − (9 − 4) × 2] + 1", 31],
      ["(4² + 8) ÷ (10 − 2)", 3],
      ["100 ÷ 5² + 6 × 3", 22],
      ["18 − 10 + 2 × 2³", 24],
      ["[6² − (5 + 7)] ÷ 4 × 5", 30],
      ["(2 + 3 × 6) ÷ (3² − 1)", 5 / 2],
      ["72 ÷ (15 − 3 × 2) − 5 × 4", -12],
      ["2 × (11 − 4)² − 60 ÷ 12 × 3", 83],
    ],
    ([expression, value]) =>
      q(
        `Evaluate ${expression}.`,
        [["Value", value]],
        "Work inside grouping symbols first. Then do powers. Then multiply and divide from left to right.",
      ),
  ),
  set<[string, Options, string, Options]>(
    "translate-verbal-descriptions-into-correct-numerical-express",
    [
      [
        "6 less than the product of 4 and 9",
        ["4 × 9 − 6", "6 − 4 × 9", "4 × (9 − 6)", "6 × 4 − 9"],
        "three times the sum of 8 and 5",
        ["3 × (8 + 5)", "3 × 8 + 5", "3 + 8 × 5", "3 + (8 + 5)"],
      ],
      [
        "the quotient of 40 and the sum of 3 and 5",
        ["40 ÷ (3 + 5)", "40 ÷ 3 + 5", "(3 + 5) ÷ 40", "40 ÷ 5 + 3"],
        "the square of the difference of 15 and 6",
        ["(15 − 6)²", "15² − 6²", "15 − 6²", "15² − 6"],
      ],
      [
        "twice the difference of 17 and 9, increased by 4",
        ["2 × (17 − 9) + 4", "2 × 17 − 9 + 4", "2 × (17 − 9 + 4)", "2 × (9 − 17) + 4"],
        "10 decreased by the quotient of 18 and 3",
        ["10 − 18 ÷ 3", "(10 − 18) ÷ 3", "18 ÷ 3 − 10", "10 − 3 ÷ 18"],
      ],
      [
        "five times the sum of 7 and 4, divided by 6",
        ["5 × (7 + 4) ÷ 6", "5 × 7 + 4 ÷ 6", "5 × [7 + 4 ÷ 6]", "6 ÷ [5 × (7 + 4)]"],
        "the sum of 2 cubed and 9",
        ["2³ + 9", "(2 + 9)³", "2 + 9³", "2 × 3 + 9"],
      ],
      [
        "Luis buys 3 notebooks for $4 each and 2 pens for $5 each. He pays with $50. How many dollars of change does he get?",
        [
          "50 − (3 × 4 + 2 × 5)",
          "50 − 3 × 4 + 2 × 5",
          "(3 × 4 + 2 × 5) − 50",
          "50 − (3 + 4) × (2 + 5)",
        ],
        "the product of 6 and the difference of 12 and 7",
        ["6 × (12 − 7)", "6 × 12 − 7", "6 + (12 − 7)", "6 × (7 − 12)"],
      ],
      [
        "the sum of 14 and 10, divided by the difference of 9 and 3",
        ["(14 + 10) ÷ (9 − 3)", "14 + 10 ÷ 9 − 3", "(14 + 10) ÷ 9 − 3", "14 + 10 ÷ (9 − 3)"],
        "7 more than half of 26",
        ["26 ÷ 2 + 7", "(26 + 7) ÷ 2", "26 × 2 + 7", "26 ÷ (2 + 7)"],
      ],
      [
        "30 decreased by four times the sum of 2 and 3",
        ["30 − 4 × (2 + 3)", "(30 − 4) × (2 + 3)", "30 − 4 × 2 + 3", "4 × (2 + 3) − 30"],
        "A club fills 6 trays. Each tray has 8 apples and 5 pears. The club serves 14 pieces of fruit. How many pieces are left?",
        ["6 × (8 + 5) − 14", "6 × 8 + 5 − 14", "6 × (8 + 5 − 14)", "6 + 8 + 5 − 14"],
      ],
      [
        "11 less than the square of the sum of 5 and 3",
        ["(5 + 3)² − 11", "5² + 3² − 11", "5 + 3² − 11", "(5 + 3 − 11)²"],
        "the quotient of 36 and 4, multiplied by the sum of 1 and 6",
        ["36 ÷ 4 × (1 + 6)", "36 ÷ [4 × (1 + 6)]", "36 ÷ 4 × 1 + 6", "4 ÷ 36 × (1 + 6)"],
      ],
      [
        "Subtract the product of 3 and 8 from 45.",
        ["45 − 3 × 8", "3 × 8 − 45", "(45 − 3) × 8", "45 × 3 − 8"],
        "one third of the difference of 20 and 5",
        ["(20 − 5) ÷ 3", "20 − 5 ÷ 3", "20 ÷ 3 − 5", "3 × (20 − 5)"],
      ],
      [
        "9 more than 4 times the quotient of 28 and 7",
        ["4 × (28 ÷ 7) + 9", "4 × (28 ÷ 7 + 9)", "4 × 28 ÷ (7 + 9)", "4 × (7 ÷ 28) + 9"],
        "the cube of the difference of 10 and 8",
        ["(10 − 8)³", "10³ − 8³", "10 − 8³", "3 × (10 − 8)"],
      ],
      [
        "A ticket costs $12 and a snack costs $5. Four friends each buy one ticket and one snack. The group uses one $10 coupon. How many dollars does the group pay?",
        ["4 × (12 + 5) − 10", "4 × 12 + 5 − 10", "4 × (12 + 5 − 10)", "10 − 4 × (12 + 5)"],
        "1 less than the quotient of 16 and the sum of 5 and 3",
        ["16 ÷ (5 + 3) − 1", "16 ÷ (5 + 3 − 1)", "16 ÷ 5 + 3 − 1", "1 − 16 ÷ (5 + 3)"],
      ],
      [
        "the sum of 6 and 2, multiplied by the difference of 9 and 4",
        ["(6 + 2) × (9 − 4)", "6 + 2 × 9 − 4", "(6 + 2) × 9 − 4", "6 + 2 × (9 − 4)"],
        "twice 7, subtracted from the square of 5",
        ["5² − 2 × 7", "(5 − 2 × 7)²", "2 × 7 − 5²", "5² − 2 + 7"],
      ],
    ],
    ([a, optionsA, b, optionsB]) =>
      q(
        `Choose the numerical expression for each description. Description A: “${a}” Description B: “${b}”`,
        [pick("Expression for A", optionsA), pick("Expression for B", optionsB)],
        "Find the last operation in the words. Put grouping symbols around a sum or difference that you use as one number.",
      ),
  ),
  set<[string, string, number]>(
    "evaluate-algebraic-expressions-by-substituting-given-values",
    [
      ["3a² − b", "a = −2 and b = 7", 5],
      ["(x + 9) ÷ y", "x = 6 and y = −5", -3],
      ["4m − n³", "m = −1 and n = 2", -12],
      ["c(d − 6) + 4", "c = −3 and d = 2", 16],
      ["−x² + 5x", "x = −3", -24],
      ["(p − q)² ÷ 8", "p = 3 and q = −5", 8],
      ["2r² − 3rs", "r = 2 and s = −1", 14],
      ["(a + b) ÷ (a − b)", "a = 5 and b = −3", 1 / 4],
      ["10 − 3(k + 4)²", "k = −6", -2],
      ["xy − z ÷ 2", "x = −4, y = −2.5 and z = 6", 7],
      ["5t − (u − t)", "t = −2 and u = 4", -16],
      ["(1/2)h² + g", "h = −6 and g = −9", 9],
    ],
    ([expression, values, value]) =>
      q(
        `Evaluate ${expression} when ${values}.`,
        [["Value", value]],
        "Put each value in parentheses when you substitute it. Then follow the order of operations.",
      ),
  ),
  set<[string, Options, string, Options]>(
    "translate-between-algebraic-expressions-and-verbal-expressio",
    [
      [
        "7 less than 5 times n",
        ["5n − 7", "7 − 5n", "5(n − 7)", "5n + 7"],
        "3(x + 4)",
        [
          "three times the sum of x and 4",
          "the sum of three times x and 4",
          "three more than the product of x and 4",
          "three times the product of x and 4",
        ],
      ],
      [
        "2 more than the quotient of y and 6",
        ["y/6 + 2", "(y + 2)/6", "6/y + 2", "6y + 2"],
        "2k²",
        [
          "twice the square of k",
          "the square of twice k",
          "the square of the sum of k and 2",
          "the sum of 2 and the square of k",
        ],
      ],
      [
        "the square of the sum of a and 3",
        ["(a + 3)²", "a² + 3", "a + 3²", "a² + 3²"],
        "10 − 4w",
        [
          "10 decreased by the product of 4 and w",
          "10 less than the product of 4 and w",
          "4 times the difference of 10 and w",
          "the product of w and the difference of 10 and 4",
        ],
      ],
      [
        "half of the difference of p and 8",
        ["(p − 8)/2", "p/2 − 8", "(8 − p)/2", "2(p − 8)"],
        "x³ + y",
        [
          "y more than the cube of x",
          "the cube of the sum of x and y",
          "the sum of three times x and y",
          "the product of y and the cube of x",
        ],
      ],
      [
        "A gym costs $25 to join and $4 for each visit. What is the cost, in dollars, of v visits?",
        ["4v + 25", "25v + 4", "29v", "25 − 4v"],
        "(m − 9)/5",
        [
          "one fifth of the difference of m and 9",
          "m decreased by the quotient of 9 and 5",
          "one fifth of the difference of 9 and m",
          "5 divided by the difference of m and 9",
        ],
      ],
      [
        "12 more than the product of 3 and the square of t",
        ["3t² + 12", "(3t)² + 12", "3(t² + 12)", "12t² + 3"],
        "6(a − b)",
        [
          "6 times the difference of a and b",
          "b less than the product of 6 and a",
          "6 less than the difference of a and b",
          "6 times the difference of b and a",
        ],
      ],
      [
        "Subtract 4 times c from 15.",
        ["15 − 4c", "4c − 15", "15c − 4", "4(15 − c)"],
        "n² − 7",
        [
          "7 less than the square of n",
          "the square of the difference of n and 7",
          "7 decreased by the square of n",
          "7 less than twice n",
        ],
      ],
      [
        "the product of 8 and the sum of x and y",
        ["8(x + y)", "8x + y", "8 + xy", "8xy"],
        "r/3 + 1",
        [
          "1 more than the quotient of r and 3",
          "1 more than the quotient of 3 and r",
          "the quotient of r and the sum of 3 and 1",
          "1 more than the product of r and 3",
        ],
      ],
      [
        "A rope is L meters long. A worker cuts it into 6 equal pieces. The worker then cuts 2 meters off one piece. How long is that piece now, in meters?",
        ["L/6 − 2", "(L − 2)/6", "6L − 2", "L/(6 − 2)"],
        "(2z)²",
        [
          "the square of twice z",
          "twice the square of z",
          "the sum of 2 and the square of z",
          "the square of the sum of z and 2",
        ],
      ],
      [
        "the cube of x, divided by the sum of y and 1",
        ["x³/(y + 1)", "x³/y + 1", "3x/(y + 1)", "(y + 1)/x³"],
        "5 + 2h",
        [
          "5 more than twice h",
          "twice the sum of 5 and h",
          "2 more than 5 times h",
          "the product of 5 and twice h",
        ],
      ],
      [
        "10 times the difference of 6 and s",
        ["10(6 − s)", "10(s − 6)", "60 − s", "10 − 6s"],
        "c/(d + 2)",
        [
          "the quotient of c and the sum of d and 2",
          "2 more than the quotient of c and d",
          "the quotient of the sum of d and 2 and the number c",
          "the quotient of c and the product of d and 2",
        ],
      ],
      [
        "A shop packs b boxes with 12 tiles in each box. It then sets aside 5 tiles from the total. How many tiles are left?",
        ["12b − 5", "12(b − 5)", "5 − 12b", "12 + b − 5"],
        "9 − x²",
        [
          "9 decreased by the square of x",
          "the square of the difference of 9 and x",
          "9 less than the square of x",
          "9 decreased by twice x",
        ],
      ],
    ],
    ([words, expressions, expression, phrases]) =>
      q(
        `Part A: “${words}” Choose the expression with this meaning. Part B: Choose the words that mean ${expression}.`,
        [pick("Part A: expression", expressions), pick("Part B: words", phrases)],
        "Find the operation that you do last. Then find the quantities that it joins.",
      ),
  ),
  // [factor, near whole number, sign, part, the other factor, product, context]
  set<[string, string, "+" | "−", string, string, number, string?]>(
    "apply-the-distributive-property-to-rewrite-and-evaluate-nume",
    [
      [
        "6",
        "3",
        "+",
        "½",
        "3½",
        21,
        "One costume needs 3½ yards of cloth. Find the yards for 6 costumes.",
      ],
      ["7", "100", "+", "4", "104", 728],
      [
        "5",
        "100",
        "−",
        "2",
        "98",
        490,
        "One ticket costs $98. Find the cost of 5 tickets, in dollars.",
      ],
      ["12", "2", "+", "⅓", "2⅓", 28],
      [
        "4",
        "6",
        "+",
        "0.25",
        "6.25",
        25,
        "One lunch costs $6.25. Find the cost of 4 lunches, in dollars.",
      ],
      ["8", "3", "−", "0.1", "2.9", 23.2],
      ["15", "2", "+", "⅖", "2⅖", 36, "One lap is 2⅖ miles. Find the miles in 15 laps."],
      ["6", "200", "−", "1", "199", 1194],
      ["3", "7", "+", "¾", "7¾", 93 / 4],
      [
        "20",
        "2",
        "−",
        "0.05",
        "1.95",
        39,
        "One pen costs $1.95. Find the cost of 20 pens, in dollars.",
      ],
      ["16", "4", "−", "⅛", "3⅞", 62],
      ["9", "8", "+", "0.3", "8.3", 74.7],
    ],
    ([factor, whole, op, part, other, product, context]) =>
      q(
        `${context ? context + " Use" : "Use"} the Distributive Property to find ${factor} × ${other}.`,
        [
          choice(
            "Correct first step",
            `${factor} × ${whole} ${op} ${factor} × ${part}`,
            `${factor} × ${whole} ${op} ${part}`,
            `${whole} ${op} ${factor} × ${part}`,
            `${factor} × ${whole} ${op === "+" ? "−" : "+"} ${factor} × ${part}`,
          ),
          ["Product", product],
        ],
        "Write the second factor as a sum or a difference of two easy numbers. Multiply each of them by the first factor.",
      ),
  ),
  set<[string, string, number, number]>(
    "use-the-distributive-property-to-simplify-algebraic-expressi",
    [
      ["5p − 2(3p − 4) + 6", "p", -1, 14],
      ["−3(y − 5) + 7y", "y", 4, 15],
      ["4(2x − 3) − 5x", "x", 3, -12],
      ["(1/2)(6n − 8) + 2n", "n", 5, -4],
      ["8 − (3k + 10)", "k", -3, -2],
      ["2(5m − 1) − 3(m + 4)", "m", 7, -14],
      ["−(2/3)(9c + 12) + c", "c", -5, -8],
      ["3(4 − 2t) + 6t − 5", "t", 0, 7],
      ["(3/4)(8w − 4) − (1/2)w", "w", 11 / 2, -3],
      ["−5(2 − r) − 3(r + 4)", "r", 2, -22],
      ["7d − 4(d + 2) − 9d + 3", "d", -6, -5],
      ["0.5(10g + 6) − 0.2(5g − 10)", "g", 4, 5],
    ],
    ([expression, v, a, b]) =>
      q(
        `Simplify ${expression}. Write the result as A${v} + B. Give the values of A and B. A value can be negative or 0.`,
        [
          [`A, the coefficient of ${v}`, a],
          ["B, the constant", b],
        ],
        "Multiply each term in the parentheses by the factor and its sign. Then combine like terms.",
      ),
  ),
  set<[string, string, number]>(
    "evaluate-absolute-value-expressions-by-substituting-given-va",
    [
      ["15 − 3|a − 4|", "a = 2", 9],
      ["|x + 6| − 9", "x = −13", -2],
      ["2|3y + 5|", "y = −4", 14],
      ["−|n − 8| + 3", "n = −1", -6],
      ["|5 − k²|", "k = 3", 4],
      ["|c| + |d − c|", "c = −2 and d = 6", 10],
      ["4|2m + 1| − |m|", "m = −3", 17],
      ["|7 − 2t| ÷ 3", "t = 8", 3],
      ["10 − |p − q|", "p = −6 and q = 9", -5],
      ["6 + (1/2)|w − 3|", "w = −8", 23 / 2],
      ["|4 − r| − 5|r|", "r = −1", 0],
      ["−2|x + y| + 1", "x = −9 and y = 3", -11],
    ],
    ([expression, values, value]) =>
      q(
        `Evaluate ${expression} when ${values}.`,
        [["Value", value]],
        "Substitute first. Simplify inside the absolute value bars. Then take the distance from 0.",
      ),
  ),
  set<[string, Field[]]>(
    "use-ratios-and-percentages-as-metrics-to-model-real-world-si",
    [
      [
        "Machine A makes 4 faulty parts in 32. Machine B makes 7 faulty parts in 50. A factory wants the machine with the lower rate of faulty parts.",
        [
          ["Machine A: faulty parts (%)", 12.5],
          ["Machine B: faulty parts (%)", 14],
          choice("Best choice", "Machine A", "Machine B", "The rates are equal"),
        ],
      ],
      [
        "In practice, Ana makes 18 of 25 shots. Bea makes 13 of 18 shots. A coach wants the player with the higher success rate. Give each percent to the nearest tenth.",
        [
          ["Ana: shots made (%)", 72],
          ["Bea: shots made (%)", 72.2],
          choice("Best choice", "Bea", "Ana", "The rates are equal"),
        ],
      ],
      [
        "A family earns $4,500 each month and pays $1,350 each month for debt. A bank gives a new loan only if all debt payments are at most 36% of income. The new loan would add a payment of $315 each month.",
        [
          ["Debt payments now (% of income)", 30],
          ["Debt payments with the new loan (% of income)", 37],
          choice(
            "Bank decision",
            "Refuse the loan",
            "Give the loan",
            "The data are not sufficient to decide",
          ),
        ],
      ],
      [
        "Box A has 12 ounces of cereal and costs $4.20. Box B has 18 ounces of the same cereal and costs $5.40. A shopper wants the lower price for each ounce.",
        [
          ["Box A: dollars per ounce", 0.35],
          ["Box B: dollars per ounce", 0.3],
          choice("Best choice", "Box B", "Box A", "The prices per ounce are equal"),
        ],
      ],
      [
        "Clinic A gives a vaccine to 45 of its 60 patients. Clinic B gives it to 57 of its 76 patients. A nurse wants to know which clinic has the higher vaccine rate.",
        [
          ["Clinic A: vaccine rate (%)", 75],
          ["Clinic B: vaccine rate (%)", 75],
          choice("Clinic with the higher rate", "The rates are equal", "Clinic A", "Clinic B"),
        ],
      ],
      [
        "Car A goes 270 miles on 9 gallons of fuel. Car B goes 392 miles on 14 gallons. A driver wants the car that uses less fuel for the same trip.",
        [
          ["Car A: miles per gallon", 30],
          ["Car B: miles per gallon", 28],
          choice("Best choice", "Car A", "Car B", "The cars use equal fuel"),
        ],
      ],
      [
        "School A has 540 students and 36 teachers. School B has 684 students and 38 teachers. The district sends one new teacher to the school with more students for each teacher.",
        [
          ["School A: students per teacher", 15],
          ["School B: students per teacher", 18],
          choice("School that gets the teacher", "School B", "School A", "The ratios are equal"),
        ],
      ],
      [
        "Rosa earns $2,800 each month. Her rent is $980 each month. She wants to follow this rule: rent is at most 30% of income.",
        [
          ["Rent now (% of income)", 35],
          ["Greatest rent that follows the rule ($)", 840],
          ["Decrease in rent that Rosa needs ($)", 140],
        ],
      ],
      [
        "In a test, 171 of 190 seeds of type A grow. For type B, 148 of 165 seeds grow. A farmer wants the type with the higher growth rate. Give each percent to the nearest tenth.",
        [
          ["Type A: seeds that grow (%)", 90],
          ["Type B: seeds that grow (%)", 89.7],
          choice("Best choice", "Type A", "Type B", "The rates are equal"),
        ],
      ],
      [
        "A jacket costs $80. Its sale price is $60. A pair of shoes costs $120. Its sale price is $84. Find each discount as a percent of the first price.",
        [
          ["Jacket: discount (%)", 25],
          ["Shoes: discount (%)", 30],
          choice(
            "Item with the greater percent discount",
            "Shoes",
            "Jacket",
            "The discounts are equal",
          ),
        ],
      ],
      [
        "Drink A mixes 3 cups of syrup with 9 cups of water. Drink B mixes 4 cups of syrup with 14 cups of water. Find the percent of each full mixture that is syrup. Give each percent to the nearest tenth.",
        [
          ["Drink A: syrup (%)", 25],
          ["Drink B: syrup (%)", 22.2],
          choice("Drink with the stronger taste of syrup", "Drink A", "Drink B", "Equal taste"),
        ],
      ],
      [
        "Bus route A is late on 14 of 175 trips. Route B is late on 9 of 120 trips. A rider wants the route with the lower rate of late trips.",
        [
          ["Route A: late trips (%)", 8],
          ["Route B: late trips (%)", 7.5],
          choice("Best choice", "Route B", "Route A", "The rates are equal"),
        ],
      ],
    ],
    ([prompt, fields]) =>
      q(
        prompt,
        fields,
        "Divide the part by the whole, or one quantity by the other. Use the same metric for each option before you compare.",
      ),
  ),
  // [sentence, equations, situation, a, b] with the situation modeled by y = ax + b
  set<[string, Options, string, number, number]>(
    "translate-verbal-sentences-and-real-world-situations-into-al",
    [
      [
        "4 more than three times a number x is 19.",
        ["3x + 4 = 19", "3(x + 4) = 19", "4x + 3 = 19", "3x = 19 + 4"],
        "A pool has 80 liters of water. A hose adds 12 liters each minute. The pool has y liters after x minutes.",
        12,
        80,
      ],
      [
        "Five times the difference of a number x and 6 is 20.",
        ["5(x − 6) = 20", "5x − 6 = 20", "5(6 − x) = 20", "x − 6 = 5 × 20"],
        "A tank has 500 liters of water. A pump removes 25 liters each minute. The tank has y liters after x minutes.",
        -25,
        500,
      ],
      [
        "The quotient of a number x and 4 is 3 less than x.",
        ["x/4 = x − 3", "x/4 = 3 − x", "4/x = x − 3", "x/4 − 3 = x"],
        "A taxi charges $3 to start and $2 for each mile. A ride of x miles costs y dollars.",
        2,
        3,
      ],
      [
        "The sum of a number x and 9 is equal to twice the number.",
        ["x + 9 = 2x", "2(x + 9) = x", "x + 9 = x + 2", "9x = 2x"],
        "A candle is 30 centimeters tall. It burns down 2 centimeters each hour. The candle is y centimeters tall after x hours.",
        -2,
        30,
      ],
      [
        "7 less than the square of a number x is 18.",
        ["x² − 7 = 18", "(x − 7)² = 18", "7 − x² = 18", "2x − 7 = 18"],
        "A shop spends $240 to start. It then earns $16 for each lamp that it sells. The profit is y dollars after x lamps. A loss is a negative profit.",
        16,
        -240,
      ],
      [
        "8 more than half of a number x is 3.",
        ["(1/2)x + 8 = 3", "(1/2)(x + 8) = 3", "2x + 8 = 3", "(1/2)x = 3 + 8"],
        "The temperature is 14 °C at sunset. It falls 3 °C each hour. The temperature is y °C at x hours after sunset.",
        -3,
        14,
      ],
      [
        "The product of 6 and the sum of a number x and 1 is 42.",
        ["6(x + 1) = 42", "6x + 1 = 42", "6 + x + 1 = 42", "x + 6 = 42"],
        "A print card starts with $5. Each page costs $0.10. The card has y dollars after x pages.",
        -0.1,
        5,
      ],
      [
        "15 decreased by twice a number x is equal to the number.",
        ["15 − 2x = x", "2x − 15 = x", "2(15 − x) = x", "15 − x² = x"],
        "A shirt company charges $35 for the design and $9 for each shirt. An order of x shirts costs y dollars.",
        9,
        35,
      ],
      [
        "A number x is 11 more than the quotient of x and 3.",
        ["x = x/3 + 11", "x + 11 = x/3", "x = (x + 11)/3", "x = 3x + 11"],
        "A plane flies at 9,000 meters. It goes down 400 meters each minute. Its altitude is y meters after x minutes.",
        -400,
        9000,
      ],
      [
        "Three times the sum of a number x and 5 is 2 less than x.",
        ["3(x + 5) = x − 2", "3x + 5 = x − 2", "3(x + 5) = 2 − x", "3(x + 5) − 2 = x"],
        "A band pays $50 for a hall. It then sells tickets for $7 each. The profit is y dollars after x tickets. A loss is a negative profit.",
        7,
        -50,
      ],
      [
        "The sum of a number x and its square is 30.",
        ["x + x² = 30", "(x + x)² = 30", "x + 2x = 30", "x² = 30 + x"],
        "A rectangle is x centimeters wide. Its length is 6 centimeters more than its width. Its perimeter is y centimeters.",
        4,
        12,
      ],
      [
        "The quotient of 24 and a number x is 5 less than x.",
        ["24/x = x − 5", "x/24 = x − 5", "24/x = 5 − x", "24/x − 5 = x"],
        "A boat costs $30 to rent and $12 for each half hour of use. A trip of x hours costs y dollars.",
        24,
        30,
      ],
    ],
    ([sentence, equations, situation, a, b]) =>
      q(
        `Part A: Write an equation for this sentence. “${sentence}” Part B: ${situation} Write the equation y = ax + b for this situation. Give a and b. A value can be negative.`,
        [pick("Part A: equation", equations), ["Part B: a", a], ["Part B: b", b]],
        "In a sentence, “is” shows the position of the equals sign. In a situation, find the starting amount and the change for each unit of x.",
      ),
  ),
  set<[string, number, string, number]>(
    "solve-one-step-equations-involving-addition-subtraction-mult",
    [
      ["x − 14 = −23", -9, "(3/4)y = −18", -24],
      ["x + 8 = 3", -5, "y/6 = −7", -42],
      ["−4x = 52", -13, "y − 2.5 = 4", 6.5],
      ["31 = x + 45", -14, "−(2/3)y = 10", -15],
      ["x/(−5) = 8", -40, "7y = 4", 4 / 7],
      ["−x = 16", -16, "y + 1/2 = 3/4", 1 / 4],
      ["−9 + x = −2", 7, "12 = (4/5)y", 15],
      ["6x = −45", -7.5, "y − (−3) = 11", 8],
      ["−12 = x − 32", 20, "y/3 = 5/6", 5 / 2],
      ["−8x = −88", 11, "y + 6.2 = 1.7", -4.5],
      ["x/9 = 0", 0, "−15 = −(5/2)y", 6],
      ["0.4x = 10", 25, "y − 3/4 = −1", -1 / 4],
    ],
    ([first, x, second, y]) =>
      q(
        `Solve ${first}. Solve ${second}. Give exact values.`,
        [
          ["x", x],
          ["y", y],
        ],
        "Find the operation on the variable. Do the inverse operation on each side.",
      ),
  ),
  // [equation, x, literal equation, condition, solutions for x or the named variable]
  set<[string, number, string, string, string, Options]>(
    "solve-literal-equations-for-a-specified-variable-and-solve-e",
    [
      ["−3(x + 4) + 5 = 14", -7, "ax + 6 = 20", "x", "a ≠ 0", ["14/a", "14 − a", "26/a", "a/14"]],
      ["4(2x − 1) = 28", 4, "y = 5x + c", "c", "", ["y − 5x", "5x − y", "y + 5x", "y/(5x)"]],
      ["5 − 2(x − 6) = 1", 8, "bx − 9 = 12", "x", "b ≠ 0", ["21/b", "3/b", "21 − b", "12/b + 9"]],
      [
        "(1/2)(6x + 8) = −5",
        -3,
        "k(x + 2) = 10",
        "x",
        "k ≠ 0",
        ["10/k − 2", "8/k", "10/k + 2", "8k"],
      ],
      [
        "6(x + 1) − 2x = 3",
        -3 / 4,
        "m − px = 4",
        "x",
        "p ≠ 0",
        ["(m − 4)/p", "(4 − m)/p", "m − 4 + p", "p(m − 4)"],
      ],
      [
        "−(3x − 7) + 2 = 24",
        -5,
        "cx + dx = 8",
        "x",
        "c + d ≠ 0",
        ["8/(c + d)", "8/(cd)", "8 − c − d", "8/c + 8/d"],
      ],
      ["3(x − 2) + 4(x + 1) = 33", 5, "x/a + 3 = 7", "x", "a ≠ 0", ["4a", "10a", "7a − 3", "a/4"]],
      ["−5(2 − x) = 20", 6, "ax + b = 0", "x", "a ≠ 0", ["−b/a", "b/a", "−a/b", "−b − a"]],
      [
        "2(3x + 5) − 8x = 10",
        0,
        "r(x − s) = t",
        "x",
        "r ≠ 0",
        ["t/r + s", "t/r − s", "(t + s)/r", "tr + s"],
      ],
      [
        "0.5(4x − 10) + 1 = 9",
        6.5,
        "−nx + 5 = 17",
        "x",
        "n ≠ 0",
        ["−12/n", "12/n", "−22/n", "n − 12"],
      ],
      [
        "7 = 1 − 3(2x − 6)",
        2,
        "(x + g)/4 = h",
        "x",
        "",
        ["4h − g", "4(h − g)", "h/4 − g", "4h + g"],
      ],
      [
        "(2/3)(9x − 6) − x = 11",
        3,
        "ax = bx + 5",
        "x",
        "a ≠ b",
        ["5/(a − b)", "5/(a + b)", "(b + 5)/a", "5/(b − a)"],
      ],
    ],
    ([equation, x, literal, target, condition, solutions]) =>
      q(
        `Part A: Solve ${equation} for x. Part B: Solve ${literal} for ${target}${condition ? `, where ${condition}` : ""}.`,
        [["Part A: x", x], pick(`Part B: ${target} =`, solutions)],
        "Distribute the factor and its sign first. In a literal equation, treat the other letters as numbers.",
      ),
  ),
  // [equation, solution, value to test, left side at that value]
  set<[string, number, number, number]>(
    "solve-multi-step-linear-equations-using-properties-of-equali",
    [
      ["5x − 8 = 27", 7, 4, 12],
      ["7 − 2x = 19", -6, 6, -5],
      ["x/3 + 5 = 1", -12, 12, 9],
      ["(x + 6)/4 = −2", -14, 2, 2],
      ["−3x + 11 = 5", 2, -2, 17],
      ["6x + 2x − 5 = 15", 5 / 2, 5, 35],
      ["(2/3)x − 4 = 6", 15, 3, -2],
      ["10x − 3x + 12 = −9", -3, 3, 33],
      ["(5x − 1)/2 = 7", 3, -1, -3],
      ["0.4x + 1.6 = 6", 11, 1, 2],
      ["−x/2 + 3 = 8", -10, 10, -2],
      ["8 − (3/4)x = 8", 0, 4, 5],
    ],
    ([equation, x, test, left]) =>
      q(
        `Solve ${equation}. Then use substitution to test the value x = ${signed(test)} in the same equation.`,
        [
          ["Solution, x", x],
          [`Value of the left side when x = ${signed(test)}`, left],
        ],
        "Combine like terms if you can. Then undo the operations in reverse order on each side.",
      ),
  ),
  set<[string, number]>(
    "solve-linear-equations-that-have-the-variable-on-both-sides",
    [
      ["4(x − 1) = (1/2)x + 10", 4],
      ["9x − 4 = 5x − 28", -6],
      ["2(3x + 1) = 4x − 7", -9 / 2],
      ["(2/3)x + 5 = x − 1", 18],
      ["−(x − 8) = 3x + 20", -3],
      ["(1/4)(8x − 12) = 5x + 9", -4],
      ["6 − 2(x + 3) = 5x", 0],
      ["3(2x − 5) = 4(x + 1) − 7", 6],
      ["(3/4)x − 2 = (1/2)x + 1", 12],
      ["7 − x = 5(x + 2) + 3", -1],
      ["(x + 5)/2 = 2x − 5", 5],
      ["0.3x + 1.2 = 0.8x − 2.3", 7],
    ],
    ([equation, x]) =>
      q(
        `Solve ${equation}.`,
        [["x", x]],
        "Remove the grouping symbols. Then collect the variable terms on one side and the constants on the other side.",
      ),
  ),
  set<[string, number]>(
    "solve-proportions-algebraically-including-those-with-variabl",
    [
      ["(x + 5)/6 = (x − 1)/3", 7],
      ["8/x = 12/27", 18],
      ["(2x − 1)/5 = (x + 4)/3", 23],
      ["6/(x + 2) = 3/7", 12],
      ["(x − 3)/4 = −5/2", -7],
      ["5/(x − 1) = 2/(x + 2)", -4],
      ["3x/8 = 9/4", 6],
      ["(x + 1)/(x − 5) = 3/2", 17],
      ["(4 − x)/3 = x/9", 3],
      ["7/2 = (x + 6)/(−4)", -20],
      ["4/(3x + 2) = 2/(x − 5)", -12],
      ["(2x + 3)/6 = 5/9", 1 / 6],
    ],
    ([proportion, x]) =>
      q(
        `Solve the proportion ${proportion}. Give the exact value.`,
        [["x", x]],
        "Set the cross products equal. Keep each expression with more than one term in parentheses.",
      ),
  ),
  // [formula, variable, condition, solutions, linear equation, p, q] with y = px + q
  set<[string, string, string, Options, string, number, number]>(
    "solve-literal-equations-and-formulas-for-a-specified-variabl",
    [
      [
        "V = kt + 9",
        "t",
        "k ≠ 0",
        ["(V − 9)/k", "V/k − 9", "(V + 9)/k", "k(V − 9)"],
        "3x + 4y = 12",
        -3 / 4,
        3,
      ],
      ["A = (1/2)bh", "h", "b ≠ 0", ["2A/b", "A/(2b)", "Ab/2", "2A − b"], "5x − y = 7", 5, -7],
      [
        "P = 2l + 2w",
        "w",
        "",
        ["(P − 2l)/2", "P − l", "(P − l)/2", "P/2 − 2l"],
        "x + 2y = −10",
        -1 / 2,
        -5,
      ],
      [
        "F = (9/5)C + 32",
        "C",
        "",
        ["(5/9)(F − 32)", "(9/5)(F − 32)", "(5/9)F − 32", "(5/9)(F + 32)"],
        "6x + 3y = 15",
        -2,
        5,
      ],
      [
        "v = u + at",
        "a",
        "t ≠ 0",
        ["(v − u)/t", "v/t − u", "(u − v)/t", "t(v − u)"],
        "−2x + 5y = 20",
        2 / 5,
        4,
      ],
      [
        "V = (1/3)Bh",
        "B",
        "h ≠ 0",
        ["3V/h", "V/(3h)", "Vh/3", "3V − h"],
        "4x − 8y = 24",
        1 / 2,
        -3,
      ],
      [
        "y = m(x − c)",
        "x",
        "m ≠ 0",
        ["y/m + c", "y/m − c", "(y + c)/m", "my + c"],
        "7x − 2y = 12",
        7 / 2,
        -6,
      ],
      [
        "A = (1/2)h(a + b)",
        "a",
        "h ≠ 0",
        ["2A/h − b", "2A/h + b", "(2A − b)/h", "A/(2h) − b"],
        "x − 3y = 12",
        1 / 3,
        -4,
      ],
      [
        "I = Prt",
        "P",
        "r ≠ 0 and t ≠ 0",
        ["I/(rt)", "Irt", "I/r − t", "rt/I"],
        "9x + 3y = −27",
        -3,
        -9,
      ],
      ["S = 2πrh", "h", "r ≠ 0", ["S/(2πr)", "2πr/S", "S − 2πr", "Sr/(2π)"], "−x − y = 8", -1, -8],
      ["D = m/V", "V", "D ≠ 0", ["m/D", "D/m", "mD", "m − D"], "4x = 10 − 5y", -4 / 5, 2],
      [
        "Q = (a − b)/c",
        "a",
        "c ≠ 0",
        ["Qc + b", "Qc − b", "c(Q + b)", "(Q + b)/c"],
        "3(2x + y) = 21",
        -2,
        7,
      ],
    ],
    ([formula, target, condition, solutions, equation, a, b]) =>
      q(
        `Part A: Solve ${formula} for ${target}${condition ? `, where ${condition}` : ""}. Part B: Solve ${equation} for y. Write the result as y = px + q. Give the exact values of p and q.`,
        [pick(`Part A: ${target} =`, solutions), ["Part B: p", a], ["Part B: q", b]],
        "Treat the other letters as numbers. Undo the operations on the variable in reverse order.",
      ),
  ),
  set<[string, Field, string, Field]>(
    "use-dimensional-analysis-to-convert-between-units-of-measure",
    [
      [
        "A car moves 15 meters each second. Find its speed in kilometers per hour. Use 1 km = 1,000 m and 1 h = 3,600 s.",
        ["Speed (km/h)", 54],
        "Leo saves $500 at a yearly rate of 0.04. He gets $80 in simple interest. Use I = Prt to find the time t in years.",
        ["Time (years)", 4],
      ],
      [
        "A train moves 90 kilometers each hour. Find its speed in meters per second. Use 1 km = 1,000 m and 1 h = 3,600 s.",
        ["Speed (m/s)", 25],
        "A truck goes 210 miles at 60 miles per hour. Use d = rt to find the time t in hours.",
        ["Time (hours)", 3.5],
      ],
      [
        "A car moves 60 miles each hour. Find its speed in feet per second. Use 1 mi = 5,280 ft and 1 h = 3,600 s.",
        ["Speed (ft/s)", 88],
        "The temperature is 14 °F. Use C = (5/9)(F − 32) to find the temperature in degrees Celsius.",
        ["Temperature (°C)", -10],
      ],
      [
        "A pump moves 3 gallons each minute. Find its rate in quarts per hour. Use 1 gal = 4 qt and 1 h = 60 min.",
        ["Rate (qt/h)", 720],
        "Mia saves $800 for 3 years. She gets $120 in simple interest. Use I = Prt to find the yearly rate r as a decimal.",
        ["Yearly rate, as a decimal", 0.05],
      ],
      [
        "A snail moves 2 centimeters each minute. Find its speed in meters per hour. Use 1 m = 100 cm and 1 h = 60 min.",
        ["Speed (m/h)", 1.2],
        "A triangle has an area of 42 cm² and a base of 12 cm. Use A = (1/2)bh to find its height h.",
        ["Height (cm)", 7],
      ],
      [
        "A film lasts 2.5 hours. Find its length in seconds. Use 1 h = 60 min and 1 min = 60 s.",
        ["Length (s)", 9000],
        "A rectangle has a perimeter of 46 m and a length of 15 m. Use P = 2l + 2w to find its width w.",
        ["Width (m)", 8],
      ],
      [
        "A heart beats 72 times each minute. Find the number of beats in one day. Use 1 h = 60 min and 1 day = 24 h.",
        ["Beats per day", 103680],
        "A box has a volume of 360 in³, a length of 12 in and a width of 5 in. Use V = lwh to find its height h.",
        ["Height (in)", 6],
      ],
      [
        "A tap gives 0.5 liters each second. Find its rate in milliliters per minute. Use 1 L = 1,000 mL and 1 min = 60 s.",
        ["Rate (mL/min)", 30000],
        "A bus goes 156 km in 3 hours. Use d = rt to find its average speed r.",
        ["Average speed (km/h)", 52],
      ],
      [
        "Carpet costs $27 for each square yard. Find the cost for each square foot. Use 1 yd = 3 ft.",
        ["Cost for each square foot ($)", 3],
        "The temperature is 86 °F. Use F = (9/5)C + 32 to find the temperature in degrees Celsius.",
        ["Temperature (°C)", 30],
      ],
      [
        "Aluminum has a density of 2.7 grams per cubic centimeter. Find its density in kilograms per cubic meter. Use 1 kg = 1,000 g and 1 m = 100 cm.",
        ["Density (kg/m³)", 2700],
        "A piece of iron has a mass of 156 g and a density of 7.8 g/cm³. Use D = m/V to find its volume V.",
        ["Volume (cm³)", 20],
      ],
      [
        "A runner goes 440 yards in 1 minute. Find the speed in miles per hour. Use 1 mi = 1,760 yd and 1 h = 60 min.",
        ["Speed (mi/h)", 15],
        "An account pays a yearly rate of 0.06. After 2 years, it gives $90 in simple interest. Use I = Prt to find the money saved P.",
        ["Money saved ($)", 750],
      ],
      [
        "A pipe leaks 5 milliliters each minute. Find the rate in liters per day. Use 1 L = 1,000 mL, 1 h = 60 min and 1 day = 24 h.",
        ["Rate (L/day)", 7.2],
        "A cart speeds up from u = 10 m/s to v = 34 m/s. Its acceleration is a = 4 m/s². Use v = u + at to find the time t in seconds.",
        ["Time (s)", 6],
      ],
    ],
    ([conversion, first, problem, second]) =>
      q(
        `Part A: ${conversion} Part B: ${problem}`,
        [
          [`Part A: ${first[0]}`, first[1]],
          [`Part B: ${second[0]}`, second[1]],
        ],
        "Write each conversion fact as a fraction so that the old unit cancels. In a formula, substitute the known values with their units.",
      ),
  ),
  // [story, question, choices, axis question, unit, axis value, point, meanings]
  set<[string, "dependent" | "independent", Options, string, string, number, string, Options]>(
    "distinguish-independent-and-dependent-variables-in-real-worl",
    [
      [
        "Ken walks at the same speed each day. He records the minutes that he walks and the calories that he burns.",
        "dependent",
        ["Calories burned", "Minutes walked", "Walking speed"],
        "The vertical axis starts at 0. Each grid line shows 25 calories more than the line below it. A point is 5 grid lines above the horizontal axis.",
        "calories",
        125,
        "(0, 0)",
        [
          "Ken burns 0 calories in 0 minutes of walking.",
          "Ken burns 0 calories in each minute of walking.",
          "Ken starts to walk after 0 calories are left.",
        ],
      ],
      [
        "A shop sells apples at a fixed price for each kilogram. A clerk records the mass and the cost of each bag.",
        "independent",
        ["Mass of the bag", "Cost of the bag", "Price of one kilogram"],
        "The vertical axis starts at 0. Each grid line shows $4 more than the line below it. A point is 7 grid lines above the horizontal axis.",
        "dollars",
        28,
        "(3, 12)",
        ["A bag of 3 kg costs $12.", "A bag of 12 kg costs $3.", "Each kilogram costs $12."],
      ],
      [
        "Water drains from a pool through a pipe. A worker records the time in hours and the depth of the water in centimeters.",
        "dependent",
        ["Depth of the water", "Time", "Width of the pipe"],
        "The vertical axis starts at 0. Each grid line shows 15 cm more than the line below it. A point is halfway between the 4th and the 5th grid lines above the horizontal axis.",
        "cm",
        67.5,
        "(0, 90)",
        [
          "The water is 90 cm deep at the start.",
          "The pool is empty after 90 hours.",
          "The depth falls 90 cm each hour.",
        ],
      ],
      [
        "A taxi charges a starting fee and a fixed amount for each mile. A driver records the distance in miles and the fare in dollars of each ride.",
        "independent",
        ["Distance of the ride", "Fare for the ride", "Starting fee"],
        "The horizontal axis starts at 0. Each grid line shows 2 miles more than the line to its left. A point is 6 grid lines to the right of the vertical axis.",
        "miles",
        12,
        "(0, 3)",
        [
          "The fare is $3 before the taxi moves.",
          "The fare increases by $3 for each mile.",
          "The first 3 miles are free.",
        ],
      ],
      [
        "A student gives each plant a different amount of water. After 30 days, she measures how tall each plant is. She records the water in mL per day and the height in centimeters.",
        "dependent",
        ["Height of the plant", "Amount of water", "Number of days in the test"],
        "The vertical axis starts at 0. Each grid line shows 5 cm more than the line below it. A point is 9 grid lines above the horizontal axis.",
        "cm",
        45,
        "(40, 18)",
        [
          "A plant that gets 40 mL of water each day is 18 cm tall.",
          "A plant that gets 18 mL of water each day is 40 cm tall.",
          "A plant grows 18 cm in 40 days.",
        ],
      ],
      [
        "A candle burns until it is gone. Omar records the time in hours and the height of the candle in centimeters.",
        "independent",
        ["Time", "Height of the candle", "Width of the candle"],
        "The vertical axis starts at 0. Each grid line shows 3 cm more than the line below it. A point is 6 grid lines above the horizontal axis.",
        "cm",
        18,
        "(8, 0)",
        [
          "The candle is gone after 8 hours.",
          "The candle is 8 cm tall at the start.",
          "The candle burns down 8 cm each hour.",
        ],
      ],
      [
        "A worker gets the same pay for each hour. She records the hours that she works and her total pay in dollars.",
        "dependent",
        ["Total pay", "Hours worked", "Pay for one hour"],
        "The vertical axis starts at 0. Each grid line shows $50 more than the line below it. A point is 8 grid lines above the horizontal axis.",
        "dollars",
        400,
        "(10, 180)",
        [
          "The worker gets $180 for 10 hours of work.",
          "The worker gets $10 for 180 hours of work.",
          "The worker gets $180 for each hour of work.",
        ],
      ],
      [
        "A diver goes down in the sea. An instrument records the depth in meters and the water pressure in atmospheres.",
        "independent",
        ["Depth", "Water pressure", "Mass of the diver"],
        "The horizontal axis starts at 0. Each grid line shows 10 meters more than the line to its left. A point is halfway between the 3rd and the 4th grid lines to the right of the vertical axis.",
        "meters",
        35,
        "(0, 1)",
        [
          "The pressure is 1 atmosphere at the surface.",
          "The pressure is 0 atmospheres at a depth of 1 meter.",
          "The pressure increases by 1 atmosphere each meter.",
        ],
      ],
      [
        "Maya prints many copies of one poster. She records the number of posters and the ink that she uses in milliliters.",
        "dependent",
        ["Ink used", "Number of posters", "Size of one poster"],
        "The vertical axis starts at 0. Each grid line shows 12 mL more than the line below it. A point is 11 grid lines above the horizontal axis.",
        "mL",
        132,
        "(0, 0)",
        [
          "Maya uses 0 mL of ink for 0 posters.",
          "One poster uses 0 mL of ink.",
          "The printer has 0 mL of ink left.",
        ],
      ],
      [
        "A balloon goes up. A sensor records the altitude in meters and the air temperature in degrees Celsius.",
        "independent",
        ["Altitude", "Air temperature", "Mass of the balloon"],
        "The horizontal axis crosses the vertical axis at 0 °C. Each grid line shows 5 °C more than the line below it. A point is 3 grid lines below the horizontal axis.",
        "°C",
        -15,
        "(2000, 0)",
        [
          "The air temperature is 0 °C at an altitude of 2,000 m.",
          "The air temperature is 2,000 °C at ground level.",
          "The air temperature does not change for 2,000 m.",
        ],
      ],
      [
        "A driver starts a long trip. She records the distance in kilometers and the fuel left in the tank in liters.",
        "dependent",
        ["Fuel left", "Distance", "Size of the fuel tank"],
        "The horizontal axis starts at 0. Each grid line shows 40 km more than the line to its left. A point is 6 grid lines to the right of the vertical axis.",
        "km",
        240,
        "(0, 50)",
        [
          "The tank has 50 L of fuel at the start of the trip.",
          "The tank is empty after 50 km.",
          "The car uses 50 L of fuel for each kilometer.",
        ],
      ],
      [
        "A class sells tickets at one price. The class records the number of tickets that it sells and the money that it collects in dollars.",
        "independent",
        ["Number of tickets sold", "Money collected", "Price of one ticket"],
        "The vertical axis starts at $100, not at $0. Each grid line shows $20 more than the line below it. A point is 4 grid lines above the horizontal axis.",
        "dollars",
        180,
        "(25, 200)",
        [
          "The class collects $200 when it sells 25 tickets.",
          "The class collects $25 when it sells 200 tickets.",
          "The class collects $200 for each ticket.",
        ],
      ],
    ],
    ([story, ask, variables, axis, unit, value, point, meanings]) =>
      q(
        `${story} A graph shows the independent variable on the horizontal axis and the dependent variable on the vertical axis. ${axis} A different point on the graph is ${point}.`,
        [
          pick(ask === "dependent" ? "Dependent variable" : "Independent variable", variables),
          [`Value that the first point shows on that axis (${unit})`, value],
          pick(`Meaning of ${point}`, meanings),
        ],
        "The dependent variable changes because the other variable changes. For the axis, count from the value where the axes cross.",
      ),
  ),
  // [points, given form, form to choose, context]
  set<[Point[], Shape, Exclude<Shape, "graph">, string?]>(
    "express-a-relation-as-a-table-a-graph-a-mapping-and-a-set-of",
    [
      [
        [
          [3, 1],
          [-2, 4],
          [0, 1],
          [3, 7],
        ],
        "pairs",
        "mapping",
      ],
      [
        [
          [1, 2],
          [2, 5],
          [4, 2],
          [5, 6],
        ],
        "graph",
        "pairs",
      ],
      [
        [
          [5, 2],
          [6, 2],
          [8, 9],
        ],
        "mapping",
        "table",
      ],
      [
        [
          [-1, 4],
          [0, 0],
          [1, 4],
          [2, 8],
        ],
        "table",
        "pairs",
      ],
      [
        [
          [-3, 1],
          [-1, 3],
          [2, 3],
          [4, 0],
        ],
        "graph",
        "table",
      ],
      [
        [
          [7, -5],
          [2, -5],
          [7, 0],
        ],
        "pairs",
        "table",
      ],
      [
        [
          [2, 14],
          [4, 11],
          [6, 14],
          [8, 9],
        ],
        "pairs",
        "pairs",
        "A log shows 14 °C at 2 hours, 11 °C at 4 hours, 14 °C at 6 hours and 9 °C at 8 hours. The input x is the time in hours. The output y is the temperature in °C.",
      ],
      [
        [
          [-4, -4],
          [-4, 2],
          [0, 3],
        ],
        "mapping",
        "pairs",
      ],
      [
        [
          [-2, -1],
          [0, 3],
          [0, 5],
          [3, -1],
        ],
        "graph",
        "mapping",
      ],
      [
        [
          [10, 1],
          [20, 2],
          [30, 1],
          [40, 3],
        ],
        "table",
        "mapping",
      ],
      [
        [
          [1, 5],
          [2, 9],
          [3, 9],
          [4, 12],
        ],
        "pairs",
        "table",
        "A park charges $5 for 1 person, $9 for 2 people, $9 for 3 people and $12 for 4 people. The input x is the number of people. The output y is the price in dollars.",
      ],
      [
        [
          [-4, 2],
          [-1, -3],
          [3, -3],
          [5, 4],
        ],
        "graph",
        "pairs",
      ],
    ],
    ([points, given, wanted, context]) => {
      const n = points.length;
      const start =
        context ??
        (given === "graph"
          ? "The graph shows a relation. Each point has integer coordinates."
          : `A ${shapeName[given]} shows a relation. ${given === "table" ? "The x-values and y-values are in matching order. " : ""}${show(given, points)}.`);
      return q(
        `${start} Choose the ${shapeName[wanted]} that shows the same relation. Then give the domain and the range.`,
        [
          choice(
            `Same relation as a ${shapeName[wanted]}`,
            show(wanted, points),
            show(
              wanted,
              points.map(([x, y]): Point => [y, x]),
            ),
            show(
              wanted,
              points.map(([x], i): Point => [x, points[(i + 1) % n][1]]),
            ),
            show(
              wanted,
              points.map(([x, y], i): Point => [x, i === n - 1 ? y + 1 : y]),
            ),
          ),
          valueSet(
            "Domain",
            points.map(([x]) => x),
            points.map(([, y]) => y),
          ),
          valueSet(
            "Range",
            points.map(([, y]) => y),
            points.map(([x]) => x),
          ),
        ],
        "Match each input with its output. List each value only one time in the domain and in the range.",
        given === "graph"
          ? {
              kind: "scatter",
              points,
              description: `A coordinate graph with ${n} separate points.`,
            }
          : undefined,
      );
    },
  ),
  // [which relation to find, relations, equations, relation with (k, y) and k, or graph points]
  set<["a" | "not a", Options, Options, [string, number] | Point[]]>(
    "determine-whether-a-relation-represented-as-a-graph-table-ma",
    [
      [
        "a",
        [
          "{(1, 4), (2, 4), (3, 7)}",
          "{(1, 4), (1, 6), (2, 7)}",
          "{(5, 0), (6, 1), (5, 3)}",
          "{(2, 3), (4, 3), (2, −3)}",
        ],
        ["y = x² − 3", "x = y²", "x² + y² = 25", "x = 4"],
        ["{(3, 8), (5, 1), (k, 8)}", 5],
      ],
      [
        "not a",
        [
          "1 → 2, 1 → 5, 3 → 6",
          "1 → 2, 2 → 2, 3 → 2",
          "4 → 0, 5 → 1, 6 → 0",
          "0 → 7, 7 → 0, 8 → 8",
        ],
        ["x = |y|", "y = |x|", "y = 5", "y = 2x − 1"],
        ["{(−2, 6), (4, 9), (k, 9)}", -2],
      ],
      [
        "a",
        [
          "x: 2, 3, 4; y: 5, 5, 5",
          "x: 2, 2, 4; y: 5, 6, 7",
          "x: 1, 3, 1; y: 0, 2, 4",
          "x: 6, 7, 6; y: 1, 1, 9",
        ],
        ["2x + y = 6", "x = −3", "y² = x + 1", "x² + y² = 9"],
        [
          [-2, 1],
          [0, 3],
          [1, 2],
          [1, 5],
          [4, 3],
        ],
      ],
      [
        "not a",
        [
          "{(0, 1), (3, 2), (0, −1)}",
          "{(1, 0), (2, 0), (−1, 0)}",
          "{(4, 4), (5, 5), (6, 6)}",
          "{(−3, 9), (3, 9), (2, 4)}",
        ],
        ["x = y² + 2", "y = x² + 2", "y = x³", "y = −4"],
        ["{(7, 0), (−1, 3), (2, 3), (k, 3)}", 7],
      ],
      [
        "a",
        [
          "9 → 3, 4 → 2, 1 → 1",
          "9 → 3, 9 → −3, 1 → 1",
          "4 → 2, 1 → 1, 4 → −2",
          "6 → 0, 5 → 0, 6 → 1",
        ],
        ["y = |x| + 1", "|y| = x", "x = y² − 5", "x = 0"],
        ["{(6, −2), (10, 5), (k, 5)}", 6],
      ],
      [
        "not a",
        [
          "x: 0, 3, 0; y: 1, 2, 3",
          "x: 1, 2, 3; y: 8, 9, 8",
          "x: 0, 5, 10; y: 4, 4, 4",
          "x: −1, 0, 1; y: 1, 0, 1",
        ],
        ["x² + y² = 16", "y = 16 − x²", "x + y = 16", "y = x/16"],
        [
          [-3, 2],
          [-1, 0],
          [0, 2],
          [2, 4],
          [4, 0],
        ],
      ],
      [
        "a",
        [
          "{(−5, 2), (5, 2), (0, 2)}",
          "{(2, −5), (2, 5), (0, 2)}",
          "{(−5, 2), (−5, 3), (1, 0)}",
          "{(0, 0), (1, 1), (0, 4)}",
        ],
        ["x − 3y = 9", "x = 9", "x = 3y²", "x² + y² = 1"],
        ["{(12, 1), (15, 4), (18, 1), (k, 1)}", 15],
      ],
      [
        "not a",
        [
          "0 → 4, 2 → 4, 2 → 6",
          "−2 → 4, 2 → 4, 3 → 9",
          "5 → 5, 6 → 5, 7 → 5",
          "1 → 3, 3 → 1, 2 → 2",
        ],
        ["x = 7", "y = 7", "y = 7x", "y = x + 7"],
        ["{(−8, 0), (−3, 2), (k, 0)}", -3],
      ],
      [
        "a",
        [
          "x: −1, 1, 2; y: 3, 3, 6",
          "x: −1, 1, −1; y: 3, 3, 6",
          "x: 4, 4, 4; y: 1, 2, 3",
          "x: 0, 2, 2; y: 5, 0, 5",
        ],
        ["y = √x", "y² = x", "x = |y| − 2", "x = 1"],
        [
          [-1, 1],
          [-1, 4],
          [2, 0],
          [2, 3],
          [5, 2],
        ],
      ],
      [
        "not a",
        [
          "{(4, 1), (7, 2), (4, 3)}",
          "{(8, 10), (2, 20), (3, 10)}",
          "{(0, 0), (5, 0), (9, 0)}",
          "{(−1, −1), (1, 1), (2, −1)}",
        ],
        ["y² = 4x", "y = 4x²", "y = 4", "y = 4/x"],
        ["{(11, −4), (0, 6), (k, −4)}", 0],
      ],
      [
        "a",
        [
          "3 → 8, 4 → 8, 5 → 1",
          "3 → 8, 3 → 4, 5 → 1",
          "8 → 3, 8 → 4, 1 → 5",
          "0 → 2, 1 → 3, 0 → 5",
        ],
        ["y = −2", "x = −2", "x = y² − 2", "|y| = |x|"],
        ["{(−6, 7), (9, 7), (−10, 3), (k, 7)}", -10],
      ],
      [
        "not a",
        [
          "x: 5, 7, 5; y: 2, 2, 6",
          "x: 6, 4, 2; y: 5, 7, 5",
          "x: −4, 0, 4; y: 0, 0, 0",
          "x: 1, 2, 3; y: 3, 2, 1",
        ],
        ["x + y² = 10", "x + y = 10", "x² + y = 10", "y = 10"],
        [
          [0, 1],
          [0, 3],
          [0, 5],
          [3, 2],
          [3, 4],
          [4, 1],
        ],
      ],
    ],
    ([kind, relations, equations, last], form) => {
      const listed = ["set of ordered pairs", "mapping", "table"][
        relations[0].startsWith("{") ? 0 : relations[0].includes("→") ? 1 : 2
      ];
      const start = `The input is x and the output is y. Part A: Find the ${listed} that is ${kind} function. Part B: Find the equation for which y is ${kind} function of x. Part C:`;
      const fields = [
        pick(`Part A: ${kind === "a" ? "function" : "not a function"}`, relations),
        pick(`Part B: ${kind === "a" ? "function" : "not a function"}`, equations),
      ];
      const hint =
        "A function gives each input exactly one output. Look for one x-value that has two different y-values.";
      if (typeof last[0] === "string") {
        return q(
          `${start} A relation is ${last[0]}. Only one value of k makes this relation not a function. Find k.`,
          [...fields, ["Part C: k", last[1] as number]],
          hint,
        );
      }
      const points = last as Point[];
      return q(
        `${start} The graph shows a relation as separate points. Find the smallest number of points to remove so that the graph shows a function. Enter 0 if it shows a function now.`,
        [
          ...fields,
          ["Part C: points to remove", points.length - new Set(points.map(([x]) => x)).size],
        ],
        hint,
        {
          kind: "scatter",
          points,
          description: `Relation graph ${form + 1}, with ${points.length} separate points.`,
        },
      );
    },
  ),
  // [name(input), rule, algebraic input, its letter, coefficients from the highest power]
  set<[string, string, string, string, number[]]>(
    "evaluate-functions-at-algebraic-inputs",
    [
      ["f", "3x − 7", "n + 4", "n", [3, 5]],
      ["g", "5 − 2x", "k − 3", "k", [-2, 11]],
      ["f", "x² + 1", "n + 3", "n", [1, 6, 10]],
      ["h", "6x + 2", "2m", "m", [12, 2]],
      ["f", "4x − 3", "3 − t", "t", [-4, 9]],
      ["p", "x² − 5x", "r − 1", "r", [1, -7, 6]],
      ["f", "(1/2)x + 8", "6n − 4", "n", [3, 6]],
      ["g", "9 − x", "2c + 5", "c", [-2, 4]],
      ["f", "2x²", "n − 2", "n", [2, -8, 8]],
      ["h", "10 − 3x", "4 − w", "w", [3, -2]],
      ["f", "x² − 4", "3n", "n", [9, 0, -4]],
      ["q", "7x + 3", "1 − 2z", "z", [-14, 10]],
    ],
    ([name, rule, input, v, keys]) => {
      const quadratic = keys.length === 3;
      return q(
        `Let ${name}(x) = ${rule}. Find ${name}(${input}). Simplify the result and write it as ${quadratic ? `A${v}² + B${v} + C` : `A${v} + B`}. A value can be negative or 0.`,
        keys.map((key, i): Field => {
          const part = quadratic
            ? [`coefficient of ${v}²`, `coefficient of ${v}`, "constant"]
            : [`coefficient of ${v}`, "constant"];
          return [`${"ABC"[i]}, the ${part[i]}`, key];
        }),
        "Replace each x with the full input in parentheses. Then expand and combine like terms.",
      );
    },
  ),
  set<[string, string, string, number, string, number]>(
    "evaluate-functions-at-numerical-inputs",
    [
      ["f(x)", "x² − 4x", "f(−3)", 21, "2f(1) + 5", -1],
      ["g(x)", "7 − 3x", "g(−2)", 13, "g(4) − 6", -11],
      ["h(t)", "2t² + t − 1", "h(−2)", 5, "3h(1)", 6],
      ["f(x)", "(x + 5)/2", "f(−9)", -2, "10 − f(4)", 11 / 2],
      ["p(n)", "−n² + 6", "p(−4)", -10, "p(2) + p(0)", 8],
      ["g(x)", "|x − 3|", "g(−7)", 10, "4g(5) − 1", 7],
      ["f(x)", "5x + 2", "f(−0.2)", 1, "f(4) − f(1)", 15],
      ["h(x)", "x³ − x", "h(−2)", -6, "h(3)/2", 12],
      ["f(x)", "12/x", "f(−8)", -3 / 2, "5 − 2f(3)", -3],
      ["k(x)", "4(x − 1)²", "k(−1)", 16, "k(3)/8", 2],
      ["f(x)", "0.5x − 4", "f(−6)", -7, "−3f(2)", 9],
      ["g(t)", "3t² − 10", "g(−3)", 17, "g(1) + 2g(2)", -3],
    ],
    ([name, rule, first, a, second, b]) =>
      q(
        `Let ${name} = ${rule}. Find ${first}. Then find ${second}.`,
        [
          [first, a],
          [second, b],
        ],
        "Replace the variable with the input in parentheses. Find each function value before you use it in a longer expression.",
      ),
  ),
  // [situation, rule, numerical input and value, algebraic input, letter powers, coefficients, statement, meanings]
  set<[string, string, string, string, number, string, number[], string, Options]>(
    "evaluate-functions-using-function-notation-for-numerical-and",
    [
      [
        "gives the liters of water in a tank after t minutes",
        "V(t) = 12 + 5t",
        "V(4)",
        "liters",
        32,
        "V(k + 2)",
        [5, 22],
        "V(8) = 52",
        [
          "The tank has 52 liters after 8 minutes.",
          "The tank has 8 liters after 52 minutes.",
          "The tank gains 52 liters each minute.",
        ],
      ],
      [
        "gives the cost, in dollars, of an order of n shirts",
        "C(n) = 15n + 40",
        "C(6)",
        "dollars",
        130,
        "C(k − 1)",
        [15, 25],
        "C(10) = 190",
        [
          "An order of 10 shirts costs $190.",
          "An order of 190 shirts costs $10.",
          "Each of the 10 shirts costs $190.",
        ],
      ],
      [
        "gives the height of a ball, in meters, after t seconds",
        "h(t) = 20t − 5t²",
        "h(3)",
        "meters",
        15,
        "h(k + 1)",
        [-5, 10, 15],
        "h(4) = 0",
        [
          "The ball is at height 0 meters after 4 seconds.",
          "The ball is at height 4 meters after 0 seconds.",
          "The ball does not move for 4 seconds.",
        ],
      ],
      [
        "gives the battery level of a phone, in percent, after t hours",
        "P(t) = 84 − 6t",
        "P(5)",
        "percent",
        54,
        "P(k + 3)",
        [-6, 66],
        "P(14) = 0",
        [
          "The battery is empty after 14 hours.",
          "The battery level is 14% at the start.",
          "The battery loses 14% each hour.",
        ],
      ],
      [
        "gives the temperature, in °C, h hours after noon",
        "T(h) = 18 − 2h",
        "T(12)",
        "°C",
        -6,
        "T(2k)",
        [-4, 18],
        "T(9) = 0",
        [
          "The temperature is 0 °C at 9 hours after noon.",
          "The temperature is 9 °C at noon.",
          "The temperature does not change for 9 hours.",
        ],
      ],
      [
        "gives the profit of a show, in dollars, when it sells x tickets",
        "P(x) = 8x − 120",
        "P(10)",
        "dollars",
        -40,
        "P(k + 20)",
        [8, 40],
        "P(15) = 0",
        [
          "The show makes no profit and no loss when it sells 15 tickets.",
          "The show loses $15 when it sells no tickets.",
          "The show makes a profit of $15 on each ticket.",
        ],
      ],
      [
        "gives the area, in square meters, of a garden that is w meters wide",
        "G(w) = w² + 4w",
        "G(5)",
        "square meters",
        45,
        "G(k + 1)",
        [1, 6, 5],
        "G(3) = 21",
        [
          "A garden that is 3 m wide has an area of 21 m².",
          "A garden that is 21 m wide has an area of 3 m².",
          "A garden that is 3 m wide is 21 m long.",
        ],
      ],
      [
        "gives the distance of a car from home, in kilometers, after t hours",
        "d(t) = 60t + 15",
        "d(0.5)",
        "kilometers",
        45,
        "d(3k)",
        [180, 15],
        "d(2) = 135",
        [
          "The car is 135 km from home after 2 hours.",
          "The car is 2 km from home after 135 hours.",
          "The car moves at 135 km per hour.",
        ],
      ],
      [
        "gives the height of a candle, in centimeters, after h hours",
        "L(h) = 30 − 1.5h",
        "L(6)",
        "centimeters",
        21,
        "L(2k + 4)",
        [-3, 24],
        "L(20) = 0",
        [
          "The candle is gone after 20 hours.",
          "The candle is 20 cm tall at the start.",
          "The candle burns down 20 cm each hour.",
        ],
      ],
      [
        "gives the height of a plant, in centimeters, after d days",
        "H(d) = 2.5d + 10",
        "H(8)",
        "centimeters",
        30,
        "H(k + 4)",
        [2.5, 20],
        "H(0) = 10",
        [
          "The plant is 10 cm tall at the start.",
          "The plant is 0 cm tall after 10 days.",
          "The plant grows 10 cm each day.",
        ],
      ],
      [
        "gives the total number of games in a league of n teams",
        "S(n) = n² − n",
        "S(7)",
        "games",
        42,
        "S(k + 1)",
        [1, 1, 0],
        "S(5) = 20",
        [
          "A league of 5 teams has 20 games in total.",
          "A league of 20 teams has 5 games in total.",
          "Each team in a league of 5 teams plays 20 games.",
        ],
      ],
      [
        "gives the liters of water left in a pool after x minutes",
        "W(x) = 500 − 25x",
        "W(12)",
        "liters",
        200,
        "W(k + 6)",
        [-25, 350],
        "W(4) = 400",
        [
          "The pool has 400 liters left after 4 minutes.",
          "The pool has 4 liters left after 400 minutes.",
          "The pool loses 400 liters in 4 minutes.",
        ],
      ],
    ],
    ([situation, rule, input, unit, value, algebraic, keys, statement, meanings]) => {
      const quadratic = keys.length === 3;
      return q(
        `The function ${rule} ${situation}. Find ${input}. Simplify ${algebraic} and write it as ${quadratic ? "Ak² + Bk + C" : "Ak + B"}. A value can be negative or 0. Then interpret ${statement}.`,
        [
          [`${input} (${unit})`, value],
          ...keys.map((key, i): Field => [`${algebraic}: ${"ABC"[i]}`, key]),
          pick(`Meaning of ${statement}`, meanings),
        ],
        "The number in parentheses is the input. The function value is the output. Replace the variable with the full input.",
      );
    },
  ),
];
