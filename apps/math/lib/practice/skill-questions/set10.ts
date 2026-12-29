import { q, choice, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Pt = [x: number, y: number];
const num = (x: number) => String(x).replace("-", "−");
const pt = ([x, y]: Pt) => `(${num(x)}, ${num(y)})`;
const oneOf = (label: string, correct: string, all: string[]): Field =>
  choice(label, correct, ...all.filter((c) => c !== correct));
const FRACTION = "Give exact values. You can type a fraction such as 2/7.";

const COUNT = {
  one: "Exactly one solution",
  none: "No solution",
  all: "Every real number is a solution (identity)",
};
type Count = keyof typeof COUNT;
const count = (label: string, key: Count) => oneOf(label, COUNT[key], Object.values(COUNT));

// Equation A, its type, equation B, its type, geometry problem, label, answer.
const equationRows: [string, Count, string, Count, string, string, number][] = [
  [
    "4x + 9 = 4(x + 3) − 1",
    "none",
    "6x − 8 = 2(3x − 4)",
    "all",
    "The supplement of an angle is 5 times its complement.",
    "Measure of the angle (degrees)",
    67.5,
  ],
  [
    "3(x − 5) = 5x − 15",
    "one",
    "7 − 2x = −2(x + 3)",
    "none",
    "A rectangle has a width of x cm and a length of (x + 6) cm. An equilateral triangle has sides of (x + 8) cm. The two perimeters are equal.",
    "Value of x in the geometry problem",
    12,
  ],
  [
    "5(2x − 1) + 3 = 10x − 2",
    "all",
    "8x + 6 = 3x − 14",
    "one",
    "The supplement of an angle is 3 times its complement.",
    "Measure of the angle (degrees)",
    45,
  ],
  [
    "2(x + 7) = 5 − x",
    "one",
    "9x − 4 = 4(2x − 1)",
    "one",
    "The supplement of an angle is 20° more than twice its complement.",
    "Measure of the angle (degrees)",
    20,
  ],
  [
    "3x + 2x − 6 = 5(x + 1)",
    "none",
    "(1/2)(8x − 2) = 4x + 1",
    "none",
    "An equilateral triangle has sides of (2x + 1) cm. A square has sides of (x + 5) cm. The two perimeters are equal.",
    "Value of x in the geometry problem",
    8.5,
  ],
  [
    "−3(x − 4) = 12 − 3x",
    "all",
    "6(x + 2) − 2x = 4x + 10",
    "none",
    "Two angles of a triangle have equal measures. The measures are (5x − 8)° and (3x + 20)°.",
    "Measure of one of the two equal angles (degrees)",
    62,
  ],
  [
    "7x − 3 = −7x + 3",
    "one",
    "8 − (x − 5) = 13 − x",
    "all",
    "The complement of an angle is 30° less than half of its supplement.",
    "Measure of the angle (degrees)",
    60,
  ],
  [
    "2(3x + 4) − x = 5x + 8",
    "all",
    "(1/3)(9x − 12) = 3x − 4",
    "all",
    "Two opposite sides of a rectangle have lengths of (4x − 7) cm and (2x + 9) cm.",
    "Length of one of these sides (cm)",
    25,
  ],
  [
    "10 − 6x = 2(4 − 3x)",
    "none",
    "5(x + 1) = 5 − 5x",
    "one",
    "The supplement of an angle is 7 times its complement.",
    "Measure of the angle (degrees)",
    75,
  ],
  [
    "4(x − 2) + 3 = 2x + 9",
    "one",
    "9 − 4x + 1 = −4x",
    "none",
    "The length of a rectangle is 3 times its width. If the width increases by 5 cm and the length does not change, the rectangle becomes a square.",
    "Original width of the rectangle (cm)",
    2.5,
  ],
  [
    "7x − 2(x + 3) = 5x − 6",
    "all",
    "(1/2)(6x + 4) = 2x + 2",
    "one",
    "The supplement of an angle is 30° less than 4 times its complement.",
    "Measure of the angle (degrees)",
    50,
  ],
  [
    "3(2x + 5) − 1 = 6x + 15",
    "none",
    "−(4 − 9x) = 9x − 4",
    "all",
    "A pentagon has five equal sides of (x + 2) cm. A rectangle has a length of (x + 3) cm and a width of 2x cm. The two perimeters are equal.",
    "Value of x in the geometry problem",
    4,
  ],
];

const NO_MEANING = "No meaning, because x cannot have this value here";
// Text, x-intercept, y-intercept, meaning of each intercept, two other statements.
const interceptRows: [string, number, number, string, string, string, string][] = [
  [
    "The equation y = 180 − 22.5x gives the money in a lunch account, in dollars, after x weeks (x ≥ 0).",
    8,
    180,
    "The number of weeks until the account is empty",
    "The money in the account at the start",
    "The money that leaves the account each week",
    "The money in the account after one week",
  ],
  [
    "The equation y = 12x + 60 gives the water in a tank, in liters, x minutes after a worker opens a valve (x ≥ 0).",
    -5,
    60,
    NO_MEANING,
    "The water in the tank when the worker opens the valve",
    "The water that flows into the tank each minute",
    "The number of minutes until the tank is full",
  ],
  [
    "A student spends exactly $60 on x pens and y notebooks. A pen costs $3 and a notebook costs $5. The equation is 3x + 5y = 60 (x ≥ 0, y ≥ 0).",
    20,
    12,
    "The number of pens if the student buys no notebooks",
    "The number of notebooks if the student buys no pens",
    "The cost of one pen in dollars",
    "The total number of pens and notebooks",
  ],
  [
    "A diver swims up from below the sea surface. The equation y = 4x − 36 gives the position of the diver, in meters relative to sea level, after x minutes (x ≥ 0).",
    9,
    -36,
    "The number of minutes until the diver is at the surface",
    "The position of the diver at the start",
    "The distance that the diver rises each minute",
    "The position of the diver after one minute",
  ],
  [
    "The equation y = −3x + 12 gives the temperature in °C, x hours after 6 p.m. (x ≥ 0).",
    4,
    12,
    "The number of hours after 6 p.m. when the temperature is 0 °C",
    "The temperature at 6 p.m.",
    "The change in temperature each hour",
    "The lowest temperature of the night",
  ],
  [
    "A club makes and sells shirts. The equation y = 8x − 200 gives the profit in dollars when the club sells x shirts (x ≥ 0).",
    25,
    -200,
    "The number of shirts that the club must sell to have a profit of $0",
    "The profit if the club sells no shirts",
    "The profit from each additional shirt",
    "The price of one shirt",
  ],
  [
    "The equation y = 2.5x + 10 gives the cost of a taxi ride, in dollars, for a distance of x kilometers (x ≥ 0).",
    -4,
    10,
    NO_MEANING,
    "The cost before the taxi moves",
    "The cost of each kilometer",
    "The distance of the ride for one dollar",
  ],
  [
    "The equation y = 9000 − 450x gives the height of an airplane, in meters, x minutes after it starts to descend (x ≥ 0).",
    20,
    9000,
    "The number of minutes until the airplane is on the ground",
    "The height when the airplane starts to descend",
    "The height that the airplane loses each minute",
    "The number of minutes until the airplane starts to descend",
  ],
  [
    "A student plants a young tree. The equation y = 1.5x + 6 gives the height of the tree, in centimeters, after x weeks (x ≥ 0).",
    -4,
    6,
    NO_MEANING,
    "The height of the tree when the student plants it",
    "The growth of the tree each week",
    "The number of weeks until the tree stops growing",
  ],
  [
    "A theater finds that y = 480 − 6x gives the number of tickets it sells when the price is x dollars (x ≥ 0).",
    80,
    480,
    "The price at which the theater sells no tickets",
    "The number of tickets if the tickets are free",
    "The number of tickets that the theater loses for each $1 increase in price",
    "The price that gives the most money",
  ],
  [
    "A worker opens a bank account today. The equation y = 35x + 140 gives the money in the account, in dollars, after x weeks (x ≥ 0).",
    -4,
    140,
    NO_MEANING,
    "The money that the worker puts in the account today",
    "The money that the worker adds each week",
    "The number of weeks until the account is empty",
  ],
  [
    "An athlete runs for x hours at 8 km/h and walks for y hours at 5 km/h. The total distance is 20 km. The equation is 8x + 5y = 20 (x ≥ 0, y ≥ 0).",
    2.5,
    4,
    "The number of hours if the athlete only runs",
    "The number of hours if the athlete only walks",
    "The running speed of the athlete",
    "The number of hours if the running time and the walking time are equal",
  ],
];

// Equation, then A, B and C of the same line as Ax + By = C.
const rewriteRows: [string, number, number, number][] = [
  ["2x − 3 = 4y + 7", 2, -4, 10],
  ["5x + 2y = 20", 5, 2, 20],
  ["3(x − 2) = −y + 9", 3, 1, 15],
  ["y − 4 = (2/3)(x + 3)", 2, -3, -18],
  ["x/4 + y/6 = 1", 3, 2, 12],
  ["8y − 3x = 5x − 24", 8, -8, 24],
  ["0.5x − 0.25y = 3", 2, -1, 12],
  ["−4x = 10 − 5y", -4, 5, 10],
  ["6x + 9y + 18 = 0", 6, 9, -18],
  ["2(y + 5) = 7x − 4", 7, -2, 14],
  ["(1/2)y − 4 = −2x", 4, 1, 8],
  ["x = 3y − 6", 1, -3, -6],
];

const NO_START = "No meaning, because x = 0 is not possible here";
// Text, quantity, unit of x, slope is positive, meaning at x = 0 (or a wrong statement if the next to last value is false),
// value of the y-intercept, y-intercept has a meaning, question about the slope, answer.
const slopeRows: [string, string, string, boolean, string, number, boolean, string, number][] = [
  [
    "A farmer records the weight of a young pig. At ages x = 2, 4, 6 and 8 months, the weights are 13, 23, 33 and 43 pounds. The model is y = 5x + 3 (x ≥ 0).",
    "weight",
    "month",
    true,
    "The weight at birth",
    3,
    true,
    "Change in weight from month 3 to month 7 (pounds)",
    20,
  ],
  [
    "The model y = 30 − 2.5x gives the height of a candle, in centimeters, x hours after a person lights it (x ≥ 0).",
    "height",
    "hour",
    false,
    "The height when the person lights the candle",
    30,
    true,
    "Change in height during any 6 hours (cm)",
    -15,
  ],
  [
    "The model y = 1.75x + 4 gives the cost of a taxi ride, in dollars, for x kilometers (x ≥ 0).",
    "cost",
    "kilometer",
    true,
    "The cost before the taxi moves",
    4,
    true,
    "Change in cost if a ride is 8 kilometers longer (dollars)",
    14,
  ],
  [
    "The model y = 1.5x + 40 gives the price of a house, in thousands of dollars. The floor area is x square meters. All the houses have areas from 80 to 200 square meters.",
    "price",
    "square meter",
    true,
    "The price of the smallest house",
    40,
    false,
    "Change in price if the area is 20 square meters larger (thousands of dollars)",
    30,
  ],
  [
    "The model y = 48 − 3x gives the height of an elevator, in meters above the ground, x seconds after it leaves the top floor (0 ≤ x ≤ 16).",
    "height",
    "second",
    false,
    "The height of the top floor",
    48,
    true,
    "Change in height during any 5 seconds of the trip (m)",
    -15,
  ],
  [
    "Water flows out of a tank. At x = 2, 4, 6 and 8 minutes, the volumes are 86, 72, 58 and 44 liters. The model is y = −7x + 100 (0 ≤ x ≤ 14).",
    "volume",
    "minute",
    false,
    "The volume when the water starts to flow out",
    100,
    true,
    "Change in volume from minute 5 to minute 8 (liters)",
    -21,
  ],
  [
    "The model y = 250 + 12x gives the number of members of a gym, x months after the gym opens (x ≥ 0).",
    "number of members",
    "month",
    true,
    "The number of members when the gym opens",
    250,
    true,
    "Change in the number of members in one year",
    144,
  ],
  [
    "The model y = 90 − 6x gives the battery charge of a laptop, in percent, x hours after a student unplugs it (0 ≤ x ≤ 15).",
    "charge",
    "hour",
    false,
    "The charge when the student unplugs the laptop",
    90,
    true,
    "Change in charge during any 2.5 hours (percentage points)",
    -15,
  ],
  [
    "A balloon rises from the ground. At heights x = 1, 2, 3 and 4 kilometers, the air temperatures are 13.5, 7, 0.5 and −6 °C. The model is y = 20 − 6.5x (x ≥ 0).",
    "temperature",
    "kilometer",
    false,
    "The temperature at the ground",
    20,
    true,
    "Change in temperature when the balloon rises 4 kilometers (°C)",
    -26,
  ],
  [
    "The model y = 4x + 70 gives the height of an adult, in centimeters. The length of the foot is x centimeters. All the adults have feet from 22 to 30 centimeters long.",
    "height",
    "centimeter of foot length",
    true,
    "The height of the shortest adult",
    70,
    false,
    "Change in height if the foot is 3 centimeters longer (cm)",
    12,
  ],
  [
    "Snow melts after a storm. The model y = 12 − 0.75x gives the depth of the snow, in centimeters, x hours after midnight (0 ≤ x ≤ 16).",
    "depth",
    "hour",
    false,
    "The depth at midnight",
    12,
    true,
    "Change in depth from 1 a.m. to 9 a.m. (cm)",
    -6,
  ],
  [
    "A student starts a small business. The model y = 20x − 70 gives the profit, in dollars, after x weeks (x ≥ 0). A negative profit is a loss.",
    "profit",
    "week",
    true,
    "The profit at the start, before any sales",
    -70,
    true,
    "Change in profit from week 3 to week 7 (dollars)",
    80,
  ],
];

// Text, m, b, label for the prediction, prediction.
const rateRows: [string, number, number, string, number][] = [
  [
    "In 2010, a museum ticket cost $48.50. Since then, the cost has increased by $1.75 each year. Let y be the cost in dollars, x years after 2010.",
    1.75,
    48.5,
    "Cost in 2018 (dollars)",
    62.5,
  ],
  [
    "A pool holds 9000 liters of water. A pump removes 150 liters each minute. Let y be the water in the pool, in liters, after x minutes.",
    -150,
    9000,
    "Water after 24 minutes (liters)",
    5400,
  ],
  [
    "A plumber charges $60 for each hour of work. The plumber also charges $45 for the visit. Let y be the total cost in dollars for x hours of work.",
    60,
    45,
    "Total cost for 3.5 hours (dollars)",
    255,
  ],
  [
    "The population of a town decreases by 230 people each year. In 2015, the population was 12400. Let y be the population x years after 2015.",
    -230,
    12400,
    "Population in 2025",
    10100,
  ],
  [
    "A submarine is 35 meters below sea level. It goes down 12 more meters each minute. Let y be its position in meters after x minutes. Positions below sea level are negative.",
    -12,
    -35,
    "Position after 5 minutes (m)",
    -95,
  ],
  [
    "A gift card has a value of $75. A student uses it to buy coffee. Each coffee costs $4.50. Let y be the value left on the card, in dollars, after x coffees.",
    -4.5,
    75,
    "Value left after 8 coffees (dollars)",
    39,
  ],
  [
    "At 6 a.m., the temperature is −8 °C. It rises 2.5 °C each hour. Let y be the temperature in °C, x hours after 6 a.m.",
    2.5,
    -8,
    "Temperature at noon (°C)",
    7,
  ],
  [
    "A hiker is 14 kilometers from a camp. The hiker walks toward the camp at 4 kilometers per hour. Let y be the distance from the camp, in kilometers, after x hours.",
    -4,
    14,
    "Distance after 2.5 hours (km)",
    4,
  ],
  [
    "A musician pays $35 each month to rent a piano. The musician also pays $200 one time for the delivery. Let y be the total cost in dollars after x months.",
    35,
    200,
    "Total cost for one year (dollars)",
    620,
  ],
  [
    "A candle is 24 centimeters tall. It burns down 3 centimeters every 2 hours. Let y be the height in centimeters after x hours.",
    -1.5,
    24,
    "Height after 5 hours (cm)",
    16.5,
  ],
  [
    "A worker owes a friend $320. The worker pays back $40 each week. Let y be the balance in dollars after x weeks. A debt is a negative balance.",
    40,
    -320,
    "Balance after 5 weeks (dollars)",
    -120,
  ],
  [
    "A plant grows 6 centimeters every 4 weeks. It is 18 centimeters tall now. Let y be the height in centimeters, x weeks from now.",
    1.5,
    18,
    "Height after 10 weeks (cm)",
    33,
  ],
];

// Text, m, b, label for the prediction, prediction.
const dataRows: [string, number, number, string, number][] = [
  [
    "A music school charges $130 for 5 lessons and $214 for 9 lessons. Let y be the total cost in dollars for x lessons.",
    21,
    25,
    "Cost of 12 lessons (dollars)",
    277,
  ],
  [
    "A candle is 17 centimeters tall after it burns for 2 hours. It is 9 centimeters tall after it burns for 6 hours. Let y be the height in centimeters after x hours.",
    -2,
    21,
    "Height after 8 hours (cm)",
    5,
  ],
  [
    "A town had 3400 people in 2008 and 4120 people in 2014. Let y be the population x years after 2000.",
    120,
    2440,
    "Population in 2020",
    4840,
  ],
  [
    "A phone company charges $31 for 3 gigabytes of data and $43.50 for 8 gigabytes. Let y be the cost in dollars for x gigabytes.",
    2.5,
    23.5,
    "Cost of 10 gigabytes (dollars)",
    48.5,
  ],
  [
    "Water flows out of a tank. The tank has 130 liters after 4 minutes and 85 liters after 10 minutes. Let y be the volume in liters after x minutes.",
    -7.5,
    160,
    "Volume after 16 minutes (liters)",
    40,
  ],
  [
    "Two hours after sunrise, the temperature is −5 °C. Seven hours after sunrise, it is 10 °C. Let y be the temperature in °C, x hours after sunrise.",
    3,
    -11,
    "Temperature 9 hours after sunrise (°C)",
    16,
  ],
  [
    "A print shop charges $28 for 40 cards and $55 for 100 cards. Let y be the cost in dollars for x cards.",
    0.45,
    10,
    "Cost of 160 cards (dollars)",
    82,
  ],
  [
    "An airplane descends. Its height is 8400 meters after 5 minutes and 5600 meters after 12 minutes. Let y be the height in meters after x minutes.",
    -400,
    10400,
    "Height after 20 minutes (m)",
    2400,
  ],
  [
    "A school play has a loss of $60 if it sells 20 tickets. It has a profit of $90 if it sells 50 tickets. Let y be the profit in dollars for x tickets. A loss is a negative profit.",
    5,
    -160,
    "Profit for 64 tickets (dollars)",
    160,
  ],
  [
    "A spring is 14 centimeters long when it holds 3 kilograms. It is 16.5 centimeters long when it holds 8 kilograms. Let y be the length in centimeters for x kilograms.",
    0.5,
    12.5,
    "Length for 11 kilograms (cm)",
    18,
  ],
  [
    "A cyclist rides toward home. The cyclist is 19 kilometers from home after 1.5 hours and 9 kilometers from home after 4 hours. Let y be the distance from home, in kilometers, after x hours.",
    -4,
    25,
    "Distance from home after 5 hours (km)",
    5,
  ],
  [
    "A taxi ride of 6 kilometers costs $17. A ride of 15 kilometers costs $35. Let y be the cost in dollars for x kilometers.",
    2,
    5,
    "Cost of a 24-kilometer ride (dollars)",
    53,
  ],
];

type GraphLine = [x: number, y: number, rise: number, run: number];
const atX = ([a, b, p, d]: GraphLine, x: number) => (b * d + p * (x - a)) / d;
/** The part of the line in the window from −8 to 8 on both axes. */
function inWindow(l: GraphLine): Pt[] {
  const [a, b, p, d] = l;
  if (p === 0) {
    return [
      [-8, b],
      [8, b],
    ];
  }
  const ends = [-8, 8].map((y) => a + ((y - b) * d) / p).sort((m, n) => m - n);
  return [Math.max(-8, ends[0]), Math.min(8, ends[1])].map((x) => [x, atX(l, x)]);
}
const twoPoints = ([a, b, p, d]: GraphLine) => `${pt([a, b])} and ${pt([a + d, b + p])}`;
// Common errors: the opposite slope, the reciprocal slope, the opposite point and the exchanged coordinates.
const drawn = {
  right: ([a, b, p, d]) => [a, b, p, d],
  slopeSign: ([a, b, p, d]) => [a, b, -p, d],
  reciprocal: ([a, b, p, d]) => [a, b, p < 0 ? -d : d, Math.abs(p)],
  pointSign: ([a, b, p, d]) => [0 - a, 0 - b, p, d],
  exchanged: ([a, b, p, d]) => [b, a, p, d],
} satisfies Record<string, (l: GraphLine) => GraphLine>;
type Drawn = keyof typeof drawn;
// Line, information, two x-values, solid line, dashed line.
const graphRows: [GraphLine, string, number, number, Drawn, Drawn][] = [
  [[-5, -2, -1, 1], "passes through (−5, −2) with slope −1", -2, -7, "right", "slopeSign"],
  [[-2, 5, 4, 3], "has the equation y − 5 = (4/3)(x + 2)", 4, -8, "pointSign", "right"],
  [[3, -4, 2, 1], "passes through (3, −4) with slope 2", 5, 0, "slopeSign", "pointSign"],
  [[4, 1, -1, 2], "has the equation y − 1 = −(1/2)(x − 4)", 8, -2, "right", "reciprocal"],
  [[-1, 6, -3, 1], "passes through (−1, 6) with slope −3", 2, -2, "reciprocal", "right"],
  [[-6, -1, 2, 3], "has the equation y + 1 = (2/3)(x + 6)", 3, -9, "slopeSign", "reciprocal"],
  [[5, -3, 0, 1], "passes through (5, −3) with slope 0", 0, -4, "pointSign", "right"],
  [[-3, -4, 5, 2], "has the equation y + 4 = (5/2)(x + 3)", 1, -5, "right", "slopeSign"],
  [[2, 3, -4, 1], "has the equation y − 3 = −4(x − 2)", 4, 1, "exchanged", "slopeSign"],
  [[6, -2, 1, 3], "passes through (6, −2) with slope 1/3", 9, -3, "pointSign", "slopeSign"],
  [[-4, 3, -3, 2], "has the equation y − 3 = −(3/2)(x + 4)", 2, -6, "right", "pointSign"],
  [[1, -6, 1, 1], "has the equation y + 6 = x − 1", 8, -1, "slopeSign", "right"],
];

const WHY = {
  third: "One other factor changes both quantities",
  reverse: "The claim has the cause and the effect in the wrong order",
  chance: "The two quantities match by coincidence",
};
// Report, claim, true statement, three false or unproved statements, fact against the claim, three other facts, kind.
const causeRows: [string, string, string[], string[], keyof typeof WHY][] = [
  [
    "A beach town records data each month. In months with more ice cream sales, more people have sunburn.",
    "Ice cream causes sunburn.",
    [
      "Sunburn is more common in months with more ice cream sales.",
      "Ice cream sales make sunburn more common.",
      "If the shops sell less ice cream, fewer people will have sunburn.",
      "Sunburn is less common in months with more ice cream sales.",
    ],
    [
      "On sunny days, people buy more ice cream and stay longer in the sun.",
      "Sunscreen helps to prevent sunburn.",
      "Many people prefer chocolate ice cream.",
      "The shops sell ice cream in every month.",
    ],
    "third",
  ],
  [
    "A survey finds that homes with more mouse traps have more mice.",
    "Mouse traps bring mice into homes.",
    [
      "Homes with more traps tend to have more mice.",
      "Each new trap brings more mice into a home.",
      "If a family removes its traps, it will have fewer mice.",
      "Homes with more traps tend to have fewer mice.",
    ],
    [
      "People buy more traps after they see mice in the home.",
      "Some traps are made of wood and some are made of plastic.",
      "Mice can enter a home through small holes.",
      "The survey includes homes in many towns.",
    ],
    "reverse",
  ],
  [
    "For five years, a town records the number of new films and the number of beehives. In years with more new films, the town has more beehives.",
    "New films cause people to keep bees.",
    [
      "In these five years, the number of beehives was higher when there were more new films.",
      "New films increased the number of beehives.",
      "If studios make more films next year, the town will have more beehives.",
      "In these five years, the number of beehives was lower when there were more new films.",
    ],
    [
      "A person compared the films with thousands of unrelated lists and reported only the best match.",
      "Bees make honey from the nectar of flowers.",
      "Some of the new films are longer than two hours.",
      "The town counts its beehives each spring.",
    ],
    "chance",
  ],
  [
    "In a primary school, children with larger shoes read more difficult books.",
    "Large feet make children better readers.",
    [
      "Children with larger shoes tend to read more difficult books.",
      "Larger feet improve the reading of a child.",
      "If a child gets larger shoes, the child will read better.",
      "Children with larger shoes tend to read easier books.",
    ],
    [
      "Older children have larger feet and more years of reading lessons.",
      "Some children read on a tablet.",
      "Shoes are sold in many colors.",
      "The school library has books for each level.",
    ],
    "third",
  ],
  [
    "A clinic finds that people who use a walking stick have more knee pain than other people.",
    "Walking sticks cause knee pain.",
    [
      "Knee pain is more common among people who use a walking stick.",
      "Walking sticks increase knee pain.",
      "If people stop using walking sticks, they will have less knee pain.",
      "Knee pain is less common among people who use a walking stick.",
    ],
    [
      "Most of these people started to use a stick because their knees hurt.",
      "Some walking sticks are made of metal.",
      "The clinic also treats back pain.",
      "The clinic asked each person the same questions.",
    ],
    "reverse",
  ],
  [
    "A café sells hot soup near a lake. On days with more soup sales, fewer people swim in the lake.",
    "Hot soup stops people from swimming.",
    [
      "Fewer people tend to swim on days with more soup sales.",
      "Soup sales reduce the number of swimmers.",
      "If the café stops its soup sales, more people will swim.",
      "More people tend to swim on days with more soup sales.",
    ],
    [
      "On cold days, more people want soup and fewer people want to swim.",
      "The café sells three kinds of soup.",
      "Some people swim to stay healthy.",
      "The café is open on each day of the week.",
    ],
    "third",
  ],
  [
    "A website compares two numbers for six years. In years when the winning word of a spelling contest was longer, fewer people had spider bites.",
    "Long words prevent spider bites.",
    [
      "In these six years, spider bites were fewer when the winning word was longer.",
      "Longer winning words reduced the number of spider bites.",
      "If the next winning word is long, fewer people will have spider bites.",
      "In these six years, spider bites were more frequent when the winning word was longer.",
    ],
    [
      "The website searched a very large number of pairs of lists until it found two that match.",
      "Most spiders do not bite people.",
      "Students prepare for the contest for many months.",
      "The contest takes place once each year.",
    ],
    "chance",
  ],
  [
    "A school finds that students who get more hours of tutoring have lower math grades.",
    "Tutoring lowers math grades.",
    [
      "Students with more hours of tutoring tend to have lower math grades.",
      "Tutoring makes math grades go down.",
      "If a student stops the tutoring, the grade of the student will go up.",
      "Students with more hours of tutoring tend to have higher math grades.",
    ],
    [
      "Teachers give more tutoring to students after the students get low grades.",
      "Some tutors are college students.",
      "The school also teaches science.",
      "The tutoring takes place in the library.",
    ],
    "reverse",
  ],
  [
    "A report on 80 cities finds that cities with more buses have more libraries.",
    "Buses cause cities to build libraries.",
    [
      "Cities with more buses tend to have more libraries.",
      "New buses increase the number of libraries.",
      "If a city buys 50 buses, the city will get more libraries.",
      "Cities with more buses tend to have fewer libraries.",
    ],
    [
      "Cities with more people need more buses and more libraries.",
      "Some buses use electricity.",
      "Many libraries lend films and music.",
      "The report uses the data of one year.",
    ],
    "third",
  ],
  [
    "At a public race, runners with more gray hair are slower.",
    "Gray hair makes people slow.",
    [
      "Runners with more gray hair tend to be slower.",
      "Gray hair reduces the speed of a runner.",
      "If a runner colors the gray hair, the runner will be faster.",
      "Runners with more gray hair tend to be faster.",
    ],
    [
      "As people get older, their hair becomes gray and they run more slowly.",
      "Some runners wear hats.",
      "Good shoes help a runner to run faster.",
      "The race is 10 kilometers long.",
    ],
    "third",
  ],
  [
    "Ladybugs eat aphids, which are small insects. A gardener finds that gardens with more ladybugs have more aphids.",
    "Ladybugs cause aphids to come to a garden.",
    [
      "Gardens with more ladybugs tend to have more aphids.",
      "Ladybugs increase the number of aphids.",
      "If a gardener removes the ladybugs, the garden will have fewer aphids.",
      "Gardens with more ladybugs tend to have fewer aphids.",
    ],
    [
      "Ladybugs move to gardens where there are already many aphids to eat.",
      "Many ladybugs are red with black spots.",
      "Aphids damage the leaves of roses.",
      "The gardener counts the insects in the morning.",
    ],
    "reverse",
  ],
  [
    "A fan writes down the color of her socks for five games. Her team scored more points in the games when she wore green socks.",
    "Her green socks help the team to score.",
    [
      "In these five games, the team scored more points when she wore green socks.",
      "Her green socks increased the number of points.",
      "If she wears green socks to the next game, the team will score more points.",
      "In these five games, the team scored fewer points when she wore green socks.",
    ],
    [
      "The fan tested many colors and habits, and in only five games one of them can fit the scores by luck.",
      "The team has green and white shirts.",
      "The fan sits near the front at each game.",
      "The team practices on four days each week.",
    ],
    "chance",
  ],
];

const EFFECT = ["Increases", "Decreases", "Does not change"];
// Relationship, common cause, three other factors, first quantity, its change, second quantity, its change.
const lurkingRows: [string, string, string[], string, number, string, number][] = [
  [
    "Cities with more hospitals have more pizza shops.",
    "The number of people in the city",
    ["The price of a pizza", "The number of beds in one hospital", "The number of pizza flavors"],
    "number of hospitals",
    0,
    "number of pizza shops",
    0,
  ],
  [
    "In weeks when a town uses more heating fuel, fewer people ride bicycles.",
    "The outdoor temperature",
    ["The size of the fuel tanks", "The number of gears on a bicycle", "The color of the bicycles"],
    "use of heating fuel",
    1,
    "number of bicycle riders",
    0,
  ],
  [
    "In a primary school, taller students solve more difficult puzzles.",
    "The age of the student",
    [
      "The number of pieces in a puzzle",
      "The height of the classroom desks",
      "The day of the week",
    ],
    "height of the student",
    0,
    "difficulty of the puzzles that the student can solve",
    0,
  ],
  [
    "Fires with more fire trucks at the scene cause more damage to buildings.",
    "The size of the fire",
    [
      "The color of the fire trucks",
      "The number of doors on a fire truck",
      "The number of fires last year",
    ],
    "number of fire trucks at the scene",
    0,
    "damage to the buildings",
    0,
  ],
  [
    "On days when shops sell more umbrellas, fewer people sit at outdoor cafés.",
    "The amount of rain",
    ["The price of a coffee", "The number of colors of umbrellas", "The number of indoor cafés"],
    "number of umbrellas sold",
    0,
    "number of people at outdoor cafés",
    1,
  ],
  [
    "Students who have longer bus rides visit the school building less often on weekends.",
    "The distance from the student's home to the school",
    [
      "The number of seats on the bus",
      "The number of rooms in the school",
      "The number of school days in a year",
    ],
    "length of the bus ride",
    0,
    "number of weekend visits",
    1,
  ],
  [
    "During the hours when more streetlights are on, more bats fly in a park.",
    "The amount of daylight",
    [
      "The height of the streetlights",
      "The number of benches in the park",
      "The cost of a streetlight",
    ],
    "number of streetlights that are on",
    1,
    "number of bats that fly",
    1,
  ],
  [
    "Houses with more bathrooms need more paint for the outside walls.",
    "The size of the house",
    ["The color of the paint", "The price of the paint", "The number of towels in a bathroom"],
    "number of bathrooms",
    0,
    "amount of paint for the outside walls",
    0,
  ],
  [
    "On days when a store sells more hot chocolate, it also sells more winter gloves.",
    "The outdoor temperature",
    [
      "The number of cups in a package",
      "The number of doors in the store",
      "The size of the gloves",
    ],
    "sales of hot chocolate",
    1,
    "sales of winter gloves",
    1,
  ],
  [
    "Adults who know more of the newest songs have fewer gray hairs.",
    "The age of the adult",
    ["The length of the songs", "The number of radio stations", "The price of a haircut"],
    "number of the newest songs that the adult knows",
    1,
    "number of gray hairs",
    0,
  ],
  [
    "On days with more people who fish through the ice of a lake, more cars in the town have snow tires.",
    "The air temperature during the season",
    [
      "The number of fish in one bucket",
      "The number of seats in a car",
      "The length of the fishing rods",
    ],
    "number of people who fish through the ice",
    1,
    "number of cars with snow tires",
    1,
  ],
  [
    "The homes in a town have no air conditioning. In months when these homes keep more windows closed, people wear more sweaters.",
    "The outdoor temperature",
    [
      "The number of windows in a home",
      "The number of buttons on a sweater",
      "The price of window glass",
    ],
    "number of closed windows",
    1,
    "number of people who wear sweaters",
    1,
  ],
];

const SUPPORT = {
  yes: "Yes. The sample is random, large enough and from the correct population.",
  biased: "No. The sample is not random, so the method favors some members of the population.",
  other: "No. The sample is random, but it is from a different population.",
  small: "No. The sample is random and from the correct population, but it is much too small.",
};
// Study and prediction, support, best plan, three weaker plans.
const sampleRows: [string, keyof typeof SUPPORT, string, string[]][] = [
  [
    "A city wants to predict the fraction of all its adults who want a new sports center. A worker asks 300 adults who leave a gym. 85% of them want the center. The worker predicts that 85% of all adults in the city want the center.",
    "biased",
    "Ask 300 adults, selected at random from a list of all adults in the city",
    [
      "Ask 900 adults who leave a gym",
      "Ask 300 students, selected at random from a list of all students in the city",
      "Ask 5 adults, selected at random from a list of all adults in the city",
    ],
  ],
  [
    "A high school has 1800 students. A computer selects 200 of them at random, and all 200 answer. 120 of the 200 walk to school. The principal predicts that about 60% of all students at the school walk.",
    "yes",
    "Ask 250 students, selected at random from all students at the school",
    [
      "Ask 400 students who stand at the bus stop",
      "Ask 6 students, selected at random from all students at the school",
      "Ask 250 students, selected at random from the ninth grade",
    ],
  ],
  [
    "A factory makes 50000 light bulbs each week. A worker selects 3 of these bulbs at random and tests them. All 3 work. The worker predicts that all of the 50000 bulbs work.",
    "small",
    "Test 400 bulbs, selected at random from all bulbs of the week",
    [
      "Test the first 400 bulbs on Monday morning",
      "Test 400 bulbs, selected at random from the bulbs of a different factory",
      "Test 5 bulbs, selected at random from all bulbs of the week",
    ],
  ],
  [
    "A teacher selects 120 ninth-grade students at random from a list of all ninth-grade students in a city. The teacher fits a line to their hours of study and their test scores. The teacher uses the line to predict the scores of college students.",
    "other",
    "Use data from 120 college students, selected at random from all the college students",
    [
      "Use data from 500 ninth-grade students, selected at random",
      "Use data from 200 college students who volunteer",
      "Use data from 3 college students, selected at random from all the college students",
    ],
  ],
  [
    "A farm has 4000 apple trees. A computer selects 150 of these trees at random. A worker counts the apples on each of the 150 trees. The farmer uses the mean to predict the mean number of apples on all 4000 trees.",
    "yes",
    "Count the apples on 200 trees, selected at random from all trees on the farm",
    [
      "Count the apples on the 300 trees that are nearest to the road",
      "Count the apples on 200 trees, selected at random from a farm in another country",
      "Count the apples on 2 trees, selected at random from all trees on the farm",
    ],
  ],
  [
    "A store selects 250 customers at random from the list of people who shopped in its Boston store. 70% of them want longer hours. The owner predicts that 70% of the customers of its Miami store want longer hours.",
    "other",
    "Ask 250 customers, selected at random from the list of the Miami store",
    [
      "Ask 800 customers, selected at random from the list of the Boston store",
      "Ask 4 customers, selected at random from the list of the Miami store",
      "Ask the first 250 customers who come to the Miami store on a Monday",
    ],
  ],
  [
    "A news website asks its readers to vote on a tax. 5000 readers choose to vote, and 78% of them are against the tax. The website predicts that 78% of all adults in the country are against the tax.",
    "biased",
    "Ask 1000 adults, selected at random from all adults in the country",
    [
      "Ask 20000 readers who choose to vote on the website",
      "Ask 1000 adults, selected at random from one small town",
      "Ask 8 adults, selected at random from all adults in the country",
    ],
  ],
  [
    "A coach wants a line that predicts jump height from leg length for the 2000 athletes of a league. The coach selects 4 of these athletes at random, measures them and fits a line. The coach uses the line for the other athletes.",
    "small",
    "Measure 150 athletes, selected at random from all athletes of the league",
    [
      "Measure 150 athletes who ask the coach for a test",
      "Measure 150 people, selected at random from a hospital list",
      "Measure 6 athletes, selected at random from all athletes of the league",
    ],
  ],
  [
    "A lake has about 9000 fish. A scientist catches 300 fish at random places and random times, and each fish has the same chance to be caught. The scientist uses the mean length of the 300 fish to predict the mean length of all the fish in the lake.",
    "yes",
    "Measure 400 fish, selected at random from all fish in the lake",
    [
      "Measure the 400 largest fish that visitors bring to a contest",
      "Measure 400 fish, selected at random from a different lake",
      "Measure 3 fish, selected at random from all fish in the lake",
    ],
  ],
  [
    "A school district has 12000 families. An office worker selects 5 of these families at random, and all 5 answer. 4 of the 5 families have a dog. The worker predicts that 80% of all families in the district have a dog.",
    "small",
    "Ask 300 families, selected at random from all families in the district",
    [
      "Ask 300 families at a dog park in the district",
      "Ask 7 families, selected at random from all families in the district",
      "Ask 300 families, selected at random from a district in another state",
    ],
  ],
  [
    "A band wants to know the favorite type of music of all students at a school. The band asks the 160 students who come to its rock concert. It predicts that rock is the favorite type for most students at the school.",
    "biased",
    "Ask 160 students, selected at random from all students at the school",
    [
      "Ask 400 students at the next rock concert",
      "Ask 160 students, selected at random from the school band",
      "Ask 3 students, selected at random from all students at the school",
    ],
  ],
  [
    "A doctor selects 500 children at random from all children in a state. The doctor fits a line to their ages and heights. The doctor uses the line to predict the heights of adults in the state.",
    "other",
    "Use data from 500 adults, selected at random from all adults in the state",
    [
      "Use data from 2000 children, selected at random from all children in the state",
      "Use data from 500 adults who play basketball in the state",
      "Use data from 4 adults, selected at random from all adults in the state",
    ],
  ],
];

const CIRCLES = [
  "Both circles are open",
  "Both circles are closed",
  "Left circle open, right circle closed",
  "Left circle closed, right circle open",
];
const circles = (left: boolean, right: boolean) =>
  CIRCLES[left === right ? (left ? 1 : 0) : left ? 3 : 2];
const SHADING = [
  "Only the part between the circles",
  "Only the two parts outside the circles",
  "Only the part to the right of the right circle",
  "The whole number line",
];
// Inequality, left boundary, closed, right boundary, closed, shading between the circles.
const compoundRows: [string, number, boolean, number, boolean, boolean][] = [
  ["x + 4 ≥ 1 and x + 4 < 9", -3, true, 5, false, true],
  ["y − 2 > 4 or y + 5 ≤ 3", -2, true, 6, false, false],
  ["−7 < 2n + 1 ≤ 9", -4, false, 4, true, true],
  ["3k < −15 or k − 1 > −1", -5, false, 0, false, false],
  ["−4w ≥ 8 or w + 6 ≥ 7", -2, true, 1, true, false],
  ["−2 ≤ 4 − p ≤ 5", -1, true, 6, true, true],
  ["5 − t > 8 or 2t ≥ 7", -3, false, 3.5, true, false],
  ["−3a > 6 and a + 9 > 2", -7, false, -2, false, true],
  ["c/2 ≤ −4 or c/3 > −1", -8, true, -3, false, false],
  ["8 > z + 3 ≥ −1", -4, true, 5, false, true],
  ["2b + 5 < 5 or −b ≤ −9", 0, false, 9, true, false],
  ["−x < 10 and 4x − 1 ≤ −9", -10, false, -2, true, true],
];

type Part = [text: string, symbol: "<" | "≤" | ">" | "≥", boundary: number];
const holds = ([, s, k]: Part, x: number) =>
  s === "<" ? x < k : s === "≤" ? x <= k : s === ">" ? x > k : x >= k;
const FORM = [
  "Only the numbers between the two boundaries",
  "Only the numbers less than the smaller boundary, and the numbers greater than the larger boundary",
  "All numbers on the left side of one boundary",
  "All numbers on the right side of one boundary",
  "No solution",
  "All real numbers",
];
/** The boundaries, the form of the solution set and the boundaries that belong to it. */
function compound(a: Part, b: Part, word: "and" | "or"): Field[] {
  const inSet = (x: number) =>
    word === "and" ? holds(a, x) && holds(b, x) : holds(a, x) || holds(b, x);
  const low = Math.min(a[2], b[2]),
    high = Math.max(a[2], b[2]);
  const [l, m, r] = [low - 1, (low + high) / 2, high + 1].map(inSet);
  const form = l ? (r ? (m ? 5 : 1) : 2) : r ? 3 : m ? 0 : 4;
  const all = ["Both", "Neither", "Only the first number", "Only the second number"];
  const first = inSet(a[2]),
    second = inSet(b[2]);
  return [
    ["Boundary number of the first inequality", a[2]],
    ["Boundary number of the second inequality", b[2]],
    oneOf("Solution set of the compound inequality", FORM[form], FORM),
    oneOf(
      "Which boundary numbers are in the solution set of the compound inequality?",
      all[first ? (second ? 0 : 2) : second ? 3 : 1],
      all,
    ),
  ];
}
const andRows: [Part, Part][] = [
  [
    ["5h − 4 ≥ 11", "≥", 3],
    ["7h + 11 < 60", "<", 7],
  ],
  [
    ["3 − 2x < 9", ">", -3],
    ["4x + 1 ≥ 21", "≥", 5],
  ],
  [
    ["2(n + 1) ≤ 14", "≤", 6],
    ["−3n − 4 ≤ 8", "≥", -4],
  ],
  [
    ["6y − 5 > 19", ">", 4],
    ["8 − y ≥ 6", "≤", 2],
  ],
  [
    ["9 + 2a < 1", "<", -4],
    ["5a − 7 ≤ 8", "≤", 3],
  ],
  [
    ["−4k + 3 > −5", "<", 2],
    ["3k + 10 ≥ −8", "≥", -6],
  ],
  [
    ["7 − 5p ≥ 22", "≤", -3],
    ["2p + 1 > 3p + 2", "<", -1],
  ],
  [
    ["10w − 3 > 2w + 5", ">", 1],
    ["w/2 + 3 ≤ 8", "≤", 10],
  ],
  [
    ["4(c − 2) < 10", "<", 4.5],
    ["1 − c < 6", ">", -5],
  ],
  [
    ["3m + 8 ≥ 2", "≥", -2],
    ["−2m + 9 < 9", ">", 0],
  ],
  [
    ["5t + 4 ≤ −26", "≤", -6],
    ["2t − 3 ≥ −9", "≥", -3],
  ],
  [
    ["8 − 3z ≤ 5", "≥", 1],
    ["4z − 7 ≤ 2z + 5", "≤", 6],
  ],
];
const orRows: [Part, Part][] = [
  [
    ["2x + 5 < −3", "<", -4],
    ["3x − 4 ≥ 5", "≥", 3],
  ],
  [
    ["4y − 1 < 11", "<", 3],
    ["6 − y ≤ 7", "≥", -1],
  ],
  [
    ["5 − 2n ≥ 13", "≤", -4],
    ["n + 8 > 10", ">", 2],
  ],
  [
    ["3a + 2 > −10", ">", -4],
    ["2a − 7 ≥ 3", "≥", 5],
  ],
  [
    ["−6k > 12", "<", -2],
    ["5k + 3 > 2k + 3", ">", 0],
  ],
  [
    ["7 + 3w ≤ 1", "≤", -2],
    ["4 − w > 1", "<", 3],
  ],
  [
    ["2(p + 3) ≥ 16", "≥", 5],
    ["−3p ≥ 21", "≤", -7],
  ],
  [
    ["8 − 5t < 23", ">", -3],
    ["2t + 9 < 17", "<", 4],
  ],
  [
    ["c/3 − 2 > 1", ">", 9],
    ["4c + 5 ≤ 7", "≤", 1 / 2],
  ],
  [
    ["6m − 4 ≤ 2m + 20", "≤", 6],
    ["9 − m ≥ 8", "≤", 1],
  ],
  [
    ["−z + 2 < −5", ">", 7],
    ["3z + 14 < 2", "<", -4],
  ],
  [
    ["10b − 1 ≥ 19", "≥", 2],
    ["−2b < 12", ">", -6],
  ],
];

// Situation, form of the system, numbers in the system.
const systemRows: [string, string, [string, number][]][] = [
  [
    "A round table seats 6 people and a rectangular table seats 9 people. The tables must seat 138 people. There are 3 more round tables than rectangular tables. Let r be the number of round tables and t the number of rectangular tables.",
    "ar + bt = 138 and r = mt + k",
    [
      ["a", 6],
      ["b", 9],
      ["m", 1],
      ["k", 3],
    ],
  ],
  [
    "A theater sells 90 tickets for a total of $880. A child ticket costs $7 and an adult ticket costs $12. Let a be the number of adult tickets and c the number of child tickets.",
    "a + c = p (tickets) and ma + nc = q (dollars)",
    [
      ["p", 90],
      ["m", 12],
      ["n", 7],
      ["q", 880],
    ],
  ],
  [
    "The perimeter of a rectangle is 64 meters. The length is 4 meters less than 3 times the width. Let L be the length and w the width, in meters.",
    "aL + bw = 64 and L = mw + k",
    [
      ["a", 2],
      ["b", 2],
      ["m", 3],
      ["k", -4],
    ],
  ],
  [
    "Gym A charges $25 each month and $40 one time to join. Gym B charges $16 each month and $85 one time to join. Let y be the total cost in dollars after x months.",
    "y = ax + b (gym A) and y = cx + d (gym B)",
    [
      ["a", 25],
      ["b", 40],
      ["c", 16],
      ["d", 85],
    ],
  ],
  [
    "A jar has 34 coins with a total value of $5.80. Each coin is a dime (10 cents) or a quarter (25 cents). Let d be the number of dimes and q the number of quarters.",
    "d + q = p (coins) and md + nq = r (cents)",
    [
      ["p", 34],
      ["m", 10],
      ["n", 25],
      ["r", 580],
    ],
  ],
  [
    "A boat goes 36 kilometers with the current in 2 hours. The return trip of 36 kilometers against the current takes 3 hours. Let b be the speed of the boat in still water and c the speed of the current, in kilometers per hour.",
    "b + c = p (speed with the current) and mb + nc = r (speed against the current)",
    [
      ["p", 18],
      ["m", 1],
      ["n", -1],
      ["r", 12],
    ],
  ],
  [
    "Tank A has 120 liters of water and loses 8 liters each minute. Tank B has 30 liters of water and gains 7 liters each minute. Let y be the volume in liters after x minutes.",
    "y = ax + b (tank A) and y = cx + d (tank B)",
    [
      ["a", -8],
      ["b", 120],
      ["c", 7],
      ["d", 30],
    ],
  ],
  [
    "A father is 2 years older than 4 times the age of his daughter. In 6 years, the sum of their ages will be 64. Let f be the age of the father now and d the age of the daughter now.",
    "f = md + k and f + d = p",
    [
      ["m", 4],
      ["k", 2],
      ["p", 52],
    ],
  ],
  [
    "A chemist mixes a 20% acid solution with a 50% acid solution. The mixture is 30 liters of a 30% acid solution. Let x be the liters of the 20% solution and y the liters of the 50% solution.",
    "x + y = p (liters of solution) and mx + ny = r (liters of acid)",
    [
      ["p", 30],
      ["m", 0.2],
      ["n", 0.5],
      ["r", 9],
    ],
  ],
  [
    "Two pens and 3 notebooks cost $13. Four pens and 5 notebooks cost $23. Let n be the cost of a notebook and p the cost of a pen, in dollars.",
    "an + bp = 13 and cn + dp = 23",
    [
      ["a", 3],
      ["b", 2],
      ["c", 5],
      ["d", 4],
    ],
  ],
  [
    "A farm has chickens with 2 legs and cows with 4 legs. The animals have 150 legs in total. The number of chickens is 5 less than twice the number of cows. Let c be the number of chickens and w the number of cows.",
    "ac + bw = 150 and c = mw + k",
    [
      ["a", 2],
      ["b", 4],
      ["m", 2],
      ["k", -5],
    ],
  ],
  [
    "Two angles are supplementary. The measure of the first angle is 30° less than twice the measure of the second angle. Let x be the measure of the first angle and y the measure of the second angle, in degrees.",
    "x + y = p and x = my + k",
    [
      ["p", 180],
      ["m", 2],
      ["k", -30],
    ],
  ],
];

const SYSTEM = {
  one: "Exactly one solution",
  none: "No solution",
  all: "Infinitely many solutions",
};
// System A, x, y, system B, number of solutions of system B.
const substitutionRows: [string, number, number, string, Count][] = [
  ["y = 2x − 5 and 3x + 4y = 13", 3, 1, "y = 2x + 1 and 6x − 3y = 5", "none"],
  ["x + 3y = −2 and 2x − 5y = 18", 4, -2, "x = 3y − 4 and 2x − 6y = −8", "all"],
  ["4x − y = 1 and 6x + 2y = −9", -0.5, -3, "y = x + 4 and 3x − 2y = −8", "one"],
  ["x = −4y + 7 and −2x + 3y = 8", -1, 2, "5x + y = 2 and 10x + 2y = 4", "all"],
  ["5x + y = 0 and 3x − 2y = −26", -2, 10, "x − 4y = 3 and −3x + 12y = 9", "none"],
  ["y = (1/2)x + 3 and 5x − 6y = −10", 4, 5, "y = −2x and 2x − y = 0", "one"],
  ["x − 2y = 9 and 7x + 4y = −9", 1, -4, "y = (1/3)x − 2 and x − 3y = 6", "all"],
  ["y = −3x + 6 and y = 5x − 10", 2, 0, "x + y = 5 and 4x + 4y = 5", "none"],
  ["2x + y = −11 and −x + 5y = −11", -4, -3, "x = 2y + 1 and 2x − y = 2", "one"],
  ["3x − 6y = −12 and 4x + 3y = 6", 0, 2, "8x − 2y = 6 and y = 4x − 3", "all"],
  ["−x + y = 8 and 9x + 2y = 5", -1, 7, "y = −x + 7 and 3x + 3y = −21", "none"],
  ["y − 3x = −4 and 2x − 5y = −45", 5, 11, "x = 5 − y and x − y = 5", "one"],
];

// Text, values.
const meanRows: [string, number[]][] = [
  ["Find the mean of {14, 21, 17, 30, 9, 21, 28}.", [14, 21, 17, 30, 9, 21, 28]],
  [
    "Five students read 16, 9, 23, 14 and 11 pages. Find the mean number of pages.",
    [16, 9, 23, 14, 11],
  ],
  [
    "The temperatures at noon on six days were −4, 3, −7, 0, 5 and −6 °C. Find the mean temperature in °C.",
    [-4, 3, -7, 0, 5, -6],
  ],
  [
    "A soccer team scored 2, 0, 3, 1, 0, 4, 1 and 3 goals in eight games. Find the mean number of goals.",
    [2, 0, 3, 1, 0, 4, 1, 3],
  ],
  [
    "Four packages have masses of 2.4, 3.1, 1.8 and 4.7 kilograms. Find the mean mass in kilograms.",
    [2.4, 3.1, 1.8, 4.7],
  ],
  [
    "On a quiz, 3 students scored 6 points, 5 students scored 8 points and 2 students scored 10 points. Find the mean score.",
    [6, 6, 6, 8, 8, 8, 8, 8, 10, 10],
  ],
  [
    "Five apartments rent for 950, 1100, 1025, 980 and 2445 dollars each month. Find the mean rent in dollars.",
    [950, 1100, 1025, 980, 2445],
  ],
  ["Find the mean of {−12, 8, −3, 15, −20, 6, −8}.", [-12, 8, -3, 15, -20, 6, -8]],
  [
    "In a survey, 4 families have no pets, 6 families have 1 pet, 7 families have 2 pets and 3 families have 4 pets. Find the mean number of pets.",
    [0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 4, 4, 4],
  ],
  [
    "Eight swimmers finished a race in 52, 58, 61, 49, 55, 58, 63 and 54 seconds. Find the mean time in seconds.",
    [52, 58, 61, 49, 55, 58, 63, 54],
  ],
  [
    "The profits of a shop in five months were 340, −120, 85, −60 and 410 dollars. Find the mean profit in dollars.",
    [340, -120, 85, -60, 410],
  ],
  [
    "The daily rainfall in one week was 0, 12.5, 3, 0, 7.5, 0 and 5 millimeters. Find the mean daily rainfall in millimeters.",
    [0, 12.5, 3, 0, 7.5, 0, 5],
  ],
];

// Text with the values, values, sentence with one more value, value.
const medianRows: [string, number[], string, number][] = [
  [
    "The lengths of six ribbons are 13, 4, 17, 6, 9 and 5 centimeters.",
    [13, 4, 17, 6, 9, 5],
    "ribbon of 20 centimeters",
    20,
  ],
  [
    "Seven students have 8, 3, 12, 5, 3, 10 and 15 stickers.",
    [8, 3, 12, 5, 3, 10, 15],
    "student with 2 stickers",
    2,
  ],
  [
    "The temperatures on five days were −6, 2, −9, 4 and −1 °C.",
    [-6, 2, -9, 4, -1],
    "day with −4 °C",
    -4,
  ],
  [
    "Eight games had 41, 36, 52, 47, 36, 60, 45 and 39 points.",
    [41, 36, 52, 47, 36, 60, 45, 39],
    "game with 44 points",
    44,
  ],
  [
    "Six packages have masses of 2.5, 7.1, 3.8, 1.9, 4.6 and 3.2 kilograms.",
    [2.5, 7.1, 3.8, 1.9, 4.6, 3.2],
    "package of 0.7 kilograms",
    0.7,
  ],
  [
    "Five houses sold for 210, 185, 940, 230 and 198 thousand dollars.",
    [210, 185, 940, 230, 198],
    "house that sold for 250 thousand dollars",
    250,
  ],
  [
    "Nine quiz scores are 7, 10, 6, 9, 7, 4, 10, 8 and 9.",
    [7, 10, 6, 9, 7, 4, 10, 8, 9],
    "score of 5",
    5,
  ],
  [
    "The changes in the price of a stock on six days were 3, −5, 8, −2, 0 and −7 dollars.",
    [3, -5, 8, -2, 0, -7],
    "change of 6 dollars",
    6,
  ],
  ["Four trees are 11, 26, 14 and 19 meters tall.", [11, 26, 14, 19], "tree of 12 meters", 12],
  [
    "Ten buses were 0, 4, 1, 12, 0, 3, 7, 1, 5 and 9 minutes late.",
    [0, 4, 1, 12, 0, 3, 7, 1, 5, 9],
    "bus that was 25 minutes late",
    25,
  ],
  [
    "Seven runners finished in 64, 71, 58, 80, 66, 75 and 69 seconds.",
    [64, 71, 58, 80, 66, 75, 69],
    "runner with a time of 68 seconds",
    68,
  ],
  [
    "Eight families spent 120, 95, 160, 105, 140, 95, 210 and 130 dollars on food.",
    [120, 95, 160, 105, 140, 95, 210, 130],
    "family that spent 100 dollars",
    100,
  ],
];
const median = (values: number[]) => {
  const v = [...values].sort((a, b) => a - b),
    half = v.length / 2;
  return v.length % 2 ? v[Math.floor(half)] : (v[half - 1] * 10 + v[half] * 10) / 20;
};

export const set10: SkillQuestions[] = [
  {
    id: "math.us-hs.skill.determine-whether-an-equation-has-one-solution-no-solution-o",
    make: (form) => {
      const [a, typeA, b, typeB, geometry, label, answer] = equationRows[form];
      return q(
        `Find the number of solutions of each equation. Equation A: ${a}. Equation B: ${b}. Then write and solve an equation for this geometry problem. ${geometry}`,
        [
          count("Solutions of equation A", typeA),
          count("Solutions of equation B", typeB),
          [label, answer],
        ],
        "Simplify each side of an equation. If the variable terms cancel, decide whether the statement that is left is true or false. For an angle of x°, the complement is (90 − x)° and the supplement is (180 − x)°.",
      );
    },
  },
  {
    id: "math.us-hs.skill.interpret-intercepts-in-the-context-of-real-world-situations",
    make: (form) => {
      const [text, x, y, xMeans, yMeans, ...others] = interceptRows[form];
      const all = [...new Set([xMeans, yMeans, ...others, NO_MEANING])];
      return q(
        `${text} Find both intercepts of the graph and interpret them.`,
        [
          ["x-intercept (x-value)", x],
          oneOf("Meaning of the x-intercept", xMeans, all),
          ["y-intercept (y-value)", y],
          oneOf("Meaning of the y-intercept", yMeans, all),
        ],
        "Put 0 in place of y to find the x-intercept. Put 0 in place of x to find the y-intercept. Then check that the value of x is possible in the situation.",
      );
    },
  },
  {
    id: "math.us-hs.skill.rewrite-linear-equations-in-equivalent-forms-to-identify-int",
    make: (form) => {
      const [equation, a, b, c] = rewriteRows[form];
      return q(
        `Rewrite ${equation} in equivalent forms. Identify the slope and both intercepts of its graph. ${FRACTION}`,
        [
          ["Slope", -a / b],
          ["x-intercept (x-value)", c / a],
          ["y-intercept (y-value)", c / b],
        ],
        "Collect the terms and get y alone on one side to see the slope. Use the form Ax + By = C to find the intercepts quickly.",
      );
    },
  },
  {
    id: "math.us-hs.skill.interpret-slope-and-y-intercept-in-context",
    make: (form) => {
      const [text, name, unit, up, start, b, hasMeaning, label, change] = slopeRows[form];
      const slopes = [
        `The increase in the ${name} for each additional ${unit}`,
        `The decrease in the ${name} for each additional ${unit}`,
        `The ${name} when x = 1`,
        `The value of x when the ${name} is 0`,
      ];
      return q(
        `${text} Interpret the slope and the y-intercept.`,
        [
          oneOf("Meaning of the size of the slope", slopes[up ? 0 : 1], slopes),
          [`${label}. Use a negative number for a decrease`, change],
          ["y-intercept (y-value)", b],
          oneOf("Meaning of the y-intercept", hasMeaning ? start : NO_START, [
            start,
            NO_START,
            slopes[2],
            slopes[3],
          ]),
        ],
        "The slope is the change in y when x increases by 1. The y-intercept is the value of y when x = 0. Check that x = 0 is possible in the situation.",
      );
    },
  },
  {
    id: "math.us-hs.skill.model-contexts-from-a-rate-and-initial-value",
    make: (form) => {
      const [text, m, b, label, answer] = rateRows[form];
      return q(
        `${text} Write a linear equation in the form y = mx + b. Then use it to make a prediction.`,
        [
          ["m", m],
          ["b", b],
          [label, answer],
        ],
        "Find the value of y when x = 0. Then find the change in y when x increases by 1. Use a negative rate for a decrease.",
      );
    },
  },
  {
    id: "math.us-hs.skill.model-contexts-from-two-data-points",
    make: (form) => {
      const [text, m, b, label, answer] = dataRows[form];
      return q(
        `${text} The relationship is linear. Write an equation in the form y = mx + b. Then use it to make a prediction.`,
        [
          ["m", m],
          ["b", b],
          [label, answer],
        ],
        "Write the data as two points (x, y). Find the slope from the two points. Then use one point to find b.",
      );
    },
  },
  {
    id: "math.us-hs.skill.graph-lines-from-point-slope-information",
    make: (form) => {
      const [line, text, x1, x2, solid, dashed] = graphRows[form];
      const [s, d] = [drawn[solid](line), drawn[dashed](line)] as GraphLine[];
      const chart: Chart = {
        kind: "curve",
        points: inWindow(s),
        comparison: inWindow(d),
        description: `The solid line passes through ${twoPoints(s)}. The dashed line passes through ${twoPoints(d)}.`,
      };
      return q(
        `You graph the line that ${text}. Find two more points on the line. Then compare your graph with the two lines in the diagram.`,
        [
          [`y when x = ${num(x1)}`, atX(line, x1)],
          [`y when x = ${num(x2)}`, atX(line, x2)],
          oneOf(
            "Which line in the diagram is your line?",
            solid === "right" ? "Solid line" : dashed === "right" ? "Dashed line" : "Neither line",
            ["Solid line", "Dashed line", "Neither line"],
          ),
        ],
        "Plot the known point first. Then use the slope as rise over run to move to the next point. Move in the opposite direction to find a point on the other side.",
        chart,
      );
    },
  },
  {
    id: "math.us-hs.skill.explain-why-correlation-alone-does-not-establish-causation",
    make: (form) => {
      const [report, claim, [says, ...notShown], [fact, ...others], kind] = causeRows[form];
      return q(
        `${report} A reporter writes, "${claim}" Explain why the data do not prove this claim.`,
        [
          choice("Which statement do the data support?", says, ...notShown),
          choice(
            "If each of these facts is true, which one gives the best reason to doubt the claim?",
            fact,
            ...others,
          ),
          oneOf("How does that fact explain the data?", WHY[kind], Object.values(WHY)),
        ],
        "Data like these show only that two things happen together. Look for another way to get the same pattern without the claim.",
      );
    },
  },
  {
    id: "math.us-hs.skill.identify-lurking-variables-or-common-causes",
    make: (form) => {
      const [text, cause, others, a, effectA, b, effectB] = lurkingRows[form];
      return q(
        `${text} One quantity does not cause the other. Find the lurking variable that best explains this relationship.`,
        [
          choice("Lurking variable", cause, ...others),
          oneOf(
            `When this variable increases, what usually happens to the ${a}?`,
            EFFECT[effectA],
            EFFECT,
          ),
          oneOf(
            `When this variable increases, what usually happens to the ${b}?`,
            EFFECT[effectB],
            EFFECT,
          ),
        ],
        "Test each variable. Ask whether a change in this variable would change both quantities, not only one.",
      );
    },
  },
  {
    id: "math.us-hs.skill.evaluate-sample-support-for-population-predictions",
    make: (form) => {
      const [text, support, best, others] = sampleRows[form];
      return q(
        `${text} Evaluate this prediction.`,
        [
          oneOf(
            "Do the sample data support the prediction?",
            SUPPORT[support],
            Object.values(SUPPORT),
          ),
          choice("Which new plan gives the best evidence for this prediction?", best, ...others),
        ],
        "Name the population in the prediction. Then check how the sample was selected, which population it is from and how large it is.",
      );
    },
  },
  {
    id: "math.us-hs.skill.graph-compound-inequality-solution-sets",
    make: (form) => {
      const [text, left, leftClosed, right, rightClosed, between] = compoundRows[form];
      return q(
        `Solve ${text}. Then draw the graph of the solution set on a number line. Your graph has two circles. Describe it.`,
        [
          ["Position of the left circle", left],
          ["Position of the right circle", right],
          oneOf("Types of circles", circles(leftClosed, rightClosed), CIRCLES),
          oneOf("Shaded part", SHADING[between ? 0 : 1], SHADING),
        ],
        "Solve each inequality separately. For “and”, shade the numbers that make both inequalities true. For “or”, shade the numbers that make at least one inequality true.",
      );
    },
  },
  {
    id: "math.us-hs.skill.solve-and-compound-inequalities-as-intersections",
    make: (form) => {
      const [a, b] = andRows[form];
      return q(
        `Solve the compound inequality ${a[0]} and ${b[0]}. The boundary number is the number next to the symbol after you solve an inequality.`,
        compound(a, b, "and"),
        "Solve each inequality separately. Reverse the symbol when you divide by a negative number. Then keep only the numbers that make both inequalities true.",
      );
    },
  },
  {
    id: "math.us-hs.skill.solve-or-compound-inequalities-as-unions",
    make: (form) => {
      const [a, b] = orRows[form];
      return q(
        `Solve the compound inequality ${a[0]} or ${b[0]}. The boundary number is the number next to the symbol after you solve an inequality.`,
        compound(a, b, "or"),
        "Solve each inequality separately. Reverse the symbol when you divide by a negative number. Then keep each number that makes at least one inequality true.",
      );
    },
  },
  {
    id: "math.us-hs.skill.write-a-two-equation-system-from-a-context",
    make: (form) => {
      const [text, system, numbers] = systemRows[form];
      return q(
        `${text} Write a system in the form ${system}. Do not solve it.`,
        numbers,
        "Write one sentence in words for each equation. Then replace each quantity with its variable or number. Use a negative number for a subtraction.",
      );
    },
  },
  {
    id: "math.us-hs.skill.solve-systems-of-linear-equations-using-the-substitution-met",
    make: (form) => {
      const [a, x, y, b, type] = substitutionRows[form];
      return q(
        `Use substitution to solve each system. System A: ${a}. System B: ${b}. Give the solution of system A and the number of solutions of system B.`,
        [
          ["System A: x", x],
          ["System A: y", y],
          oneOf("System B: number of solutions", SYSTEM[type], Object.values(SYSTEM)),
        ],
        "Get one variable alone in one equation. Put that expression in place of the variable in the other equation. If the variables cancel, decide whether the statement that is left is true or false.",
      );
    },
  },
  {
    id: "math.us-hs.skill.calculate-the-arithmetic-mean-of-a-data-set",
    make: (form) => {
      const [text, values] = meanRows[form];
      const tenths = values.reduce((sum, v) => sum + Math.round(v * 10), 0);
      return q(
        `${text} Count each value, also a zero or a repeated value.`,
        [
          ["Sum of all the values", tenths / 10],
          ["Number of values", values.length],
          ["Mean", tenths / (10 * values.length)],
        ],
        "Add all the values. Then divide the sum by the number of values.",
      );
    },
  },
  {
    id: "math.us-hs.skill.determine-the-median-of-a-data-set",
    make: (form) => {
      const [text, values, extra, more] = medianRows[form];
      return q(
        `${text} Find the median. Then include one more ${extra} in the data and find the new median.`,
        [
          ["Median of the original data", median(values)],
          ["Median after you include the new value", median([...values, more])],
        ],
        "Write the values in order from least to greatest. For an even number of values, find the mean of the two middle values.",
      );
    },
  },
];
