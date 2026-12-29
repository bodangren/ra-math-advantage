import { q, round, type Field } from "../im3-questions";
import { later, type SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
type Point = [x: number, y: number];

const id = (name: string) => `math.us-hs.skill.${name}`;
const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
const num = (x: number) => String(round(x, 6)).replace("-", "−");
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const ratio = (top: number, bottom: number) => {
  const g = gcd(top, bottom);
  return bottom === g ? num(top / g) : `${num(top / g)}/${bottom / g}`;
};
const signed = (x: number) => (x < 0 ? ` − ${num(-x)}` : ` + ${num(x)}`);
/** The slope as text in front of x. */
const slopeText = (top: number, bottom = 1, name = "x") => {
  const text = bottom === 1 ? num(top) : ratio(top, bottom);
  if (text === "1") return name;
  if (text === "−1") return `−${name}`;
  return text.includes("/")
    ? `${top < 0 ? "−" : ""}(${ratio(Math.abs(top), bottom)})${name}`
    : `${text}${name}`;
};
const line = (m: number, b: number, bottom = 1, name = "x") =>
  slopeText(m, bottom, name) + (b === 0 ? "" : signed(b));
const point = ([x, y]: Point) => `(${num(x)}, ${num(y)})`;
const points = (list: Point[]) => list.map(point).join(", ");
const listed = (list: number[]) => list.map(num).join(", ");
const capital = (s: string) => s[0].toUpperCase() + s.slice(1);
const small = (s: string) => s[0].toLowerCase() + s.slice(1);
/** A choice with a fixed order of the options. */
const oneOf = (label: string, key: string, options: readonly string[]): Field => [
  label,
  key,
  [...options],
];
/** A choice that puts the correct option in a position that changes with the turn. */
const pick = (label: string, key: string, others: string[], turn: number): Field => {
  const options = [...others];
  options.splice(turn % (others.length + 1), 0, key);
  return [label, key, options];
};
const FRACTION_NOTE = "You can enter a fraction such as −3/4.";
const TOOL = "Use a graphing calculator, a spreadsheet or another regression tool.";

const sumOf = (list: number[]) => list.reduce((a, b) => a + b, 0);
/** The least-squares line y = ax + b and the correlation coefficient r. */
const fit = (xs: number[], ys: number[]) => {
  const n = xs.length;
  const [mx, my] = [sumOf(xs) / n, sumOf(ys) / n];
  const xy = sumOf(xs.map((x, i) => (x - mx) * (ys[i] - my)));
  const xx = sumOf(xs.map((x) => (x - mx) ** 2));
  const yy = sumOf(ys.map((y) => (y - my) ** 2));
  return { a: xy / xx, b: my - (xy / xx) * mx, r: xy / Math.sqrt(xx * yy) };
};
/** False if a value is close to a tie when a student rounds it to hundredths. */
const clear = (x: number) => Math.abs(((Math.abs(x) * 100) % 1) - 0.5) > 0.04;
const zip = (xs: number[], ys: number[]) => xs.map((x, i): Point => [x, ys[i]]);

/** Quantities in real situations: x, y and the unit of y. */
const RISING: [string, string, string][] = [
  ["hours of practice", "points in a game", "points"],
  ["hours of sunlight each day", "height of a plant in centimeters", "centimeters"],
  ["weeks of training", "number of push-ups", "push-ups"],
  ["length of a taxi trip in kilometers", "price of the trip in dollars", "dollars"],
  ["number of pages in a report", "time to read the report in minutes", "minutes"],
  ["age of a tree in years", "height of the tree in decimeters", "decimeters"],
  ["number of advertisements", "number of visitors in tens", "tens of visitors"],
];
const FALLING: [string, string, string][] = [
  ["age of a car in years", "price of the car in thousands of dollars", "thousands of dollars"],
  ["hours of use", "charge of a battery in percent", "percent"],
  ["weeks of training", "time for a race in minutes", "minutes"],
  ["price of a ticket in dollars", "number of buyers", "buyers"],
  ["number of missed classes", "score in a test", "points"],
  ["height on a mountain in hundreds of meters", "temperature in °C", "°C"],
];
const context = (slope: number, i: number) => at(slope > 0 ? RISING : FALLING, i);

// ---------- 128: lines of fit through selected points ----------

/**
 * Inputs, distances from the line in units, and three pairs of positions. The first pair gives the
 * smallest squared distances. Each other pair gives a sum that is at least three times as large.
 */
type FitRow = [number[], number[], [number, number], [number, number], [number, number]];
const fitRows: FitRow[] = [
  [
    [1, 2, 3, 5, 6, 8],
    [0, 2, -2, -1, 1, 0],
    [0, 5],
    [2, 5],
    [1, 3],
  ],
  [
    [0, 1, 3, 4, 6, 7],
    [-2, 0, 2, 2, 0, -1],
    [1, 4],
    [2, 5],
    [0, 3],
  ],
  [
    [2, 3, 4, 6, 8, 10],
    [0, -1, 2, -2, 1, 0],
    [0, 5],
    [1, 3],
    [4, 5],
  ],
  [
    [1, 2, 3, 5, 6, 8],
    [3, -1, 0, -2, 2, 0],
    [2, 5],
    [0, 3],
    [1, 2],
  ],
  [
    [0, 2, 3, 5, 6, 8],
    [0, 3, -2, 1, -1, 0],
    [0, 5],
    [1, 4],
    [0, 2],
  ],
  [
    [1, 2, 4, 5, 7, 8],
    [0, -2, 2, 0, -2, 1],
    [0, 3],
    [2, 5],
    [3, 4],
  ],
  [
    [1, 3, 4, 5, 7, 9],
    [0, 2, 2, -2, -1, 0],
    [0, 5],
    [0, 3],
    [2, 4],
  ],
  [
    [2, 3, 4, 6, 8, 10],
    [1, 0, -1, 3, -3, 0],
    [1, 5],
    [0, 3],
    [1, 2],
  ],
  [
    [1, 2, 3, 5, 6, 8],
    [0, -1, 3, 1, -1, 0],
    [0, 5],
    [2, 5],
    [0, 1],
  ],
  [
    [1, 3, 4, 5, 7, 9],
    [1, -2, 0, -2, 2, 0],
    [2, 5],
    [3, 5],
    [1, 4],
  ],
  [
    [0, 2, 3, 5, 6, 8],
    [0, 2, -3, 1, -3, 0],
    [0, 5],
    [1, 4],
    [0, 2],
  ],
  [
    [2, 3, 4, 6, 8, 10],
    [1, -3, 0, 3, -3, 0],
    [2, 5],
    [0, 3],
    [4, 5],
  ],
  [
    [1, 2, 4, 5, 7, 8],
    [0, -1, 2, -2, 0, 1],
    [0, 4],
    [2, 5],
    [1, 3],
  ],
];
/** Slope, y-intercept and size of one unit of distance. */
const fitLines: [number, number, number][] = [
  [2, 7, 1],
  [-3, 41, 1.5],
  [1.5, 6, 0.5],
  [-2, 35, 1],
  [4, 11, 2],
  [-1.5, 28, 1],
  [2.5, 9, 1],
  [-4, 52, 2],
  [3, 8, 1],
  [-2.5, 37, 1],
  [3.5, 12, 1.5],
];
const pairText = (a: Point, b: Point) => `${point(a)} and ${point(b)}`;
const CHOICE_LABEL = "Pair of points for the line that follows the trend of all the data";
const fitData = (i: number) => {
  const row = at(fitRows, i);
  const [m, b, u] = at(fitLines, i);
  const data = row[0].map((x, k): Point => [x, round(m * x + b + u * row[1][k], 4)]);
  return { row, m, b, u, data, next: Math.max(...row[0]) + 1 + (i % 3) };
};
const selectedPoints = rotate(
  (i) => {
    const { row, m, b, data, next } = fitData(i);
    const [good, ...bad] = [row[2], row[3], row[4]].map(([s, t]) => pairText(data[s], data[t]));
    return q(
      `Plot these data: ${points(data)}. Draw a line of fit. Then choose two points for your line from the three pairs. Use the pair that you choose to write the equation in the form y = mx + b. Predict y at x = ${next}.`,
      [
        pick(CHOICE_LABEL, good, bad, i),
        ["m", m],
        ["b", b],
        [`Predicted y at x = ${next}`, round(m * next + b, 4)],
      ],
      "Draw the line through each pair. A good line follows the direction of all the data. It has data points on both sides at a small distance.",
    );
  },
  (i) => {
    const { row, m, b, data, next } = fitData(i + 15);
    const [xName, yName, unit] = context(m, i);
    const [good, bad] = [row[2], row[3]].map(([s, t]) => pairText(data[s], data[t]));
    const [p, p2] = row[3].map((k) => data[k]);
    const slope = (p2[1] - p[1]) / (p2[0] - p[0]);
    const above = data.filter(([x, y]) => y - (p[1] + slope * (x - p[0])) > 1e-9).length;
    return q(
      `Data show the ${xName} (x) and the ${yName} (y): ${points(data)}. Kim draws a line through ${i % 2 ? good : bad}. Lena draws a line through ${i % 2 ? bad : good}. Plot the data and draw both lines. Then choose the better line of fit and write its equation in the form y = mx + b.`,
      [
        [`Number of data points above ${i % 2 ? "Lena" : "Kim"}'s line`, above],
        oneOf("Line that follows the trend of all the data", i % 2 ? "Kim's line" : "Lena's line", [
          "Kim's line",
          "Lena's line",
          "Both lines equally",
        ]),
        ["m", m],
        ["b", b],
        [`Prediction of the better line for x = ${next} (${unit})`, round(m * next + b, 4)],
      ],
      "Count the points above and below each line. Compare the distances from the points to the lines. Then use the two points of the better line to find the slope.",
    );
  },
  (i) => {
    const { row, m, b, u, data, next } = fitData(i + 6);
    const free = Array.from({ length: 11 }, (_, x) => x).filter((x) => !row[0].includes(x));
    const [x1, x2] = [free[0], free[free.length - 1]];
    const ends = (d1: number, d2: number) =>
      pairText([x1, round(m * x1 + b + d1 * u, 4)], [x2, round(m * x2 + b + d2 * u, 4)]);
    const s = i % 2 ? 1 : -1;
    return q(
      `Plot these data: ${points(data)}. The points on a line of fit do not have to be data points. Choose the pair of points for a line that goes through the middle of the data. Write the equation of this line in the form y = mx + b. Then predict y at x = ${next}.`,
      [
        pick(CHOICE_LABEL, ends(0, 0), [ends(5 * s, 5 * s), ends(-6 * s, 6 * s)], i + 1),
        ["m", m],
        ["b", b],
        [`Predicted y at x = ${next}`, round(m * next + b, 4)],
      ],
      "Draw the three lines on your scatter plot. A good line has some data points above it and some below it along its full length.",
    );
  },
  (i) => {
    const { row, m, b, data } = fitData(i + 22);
    const first = 2008 + (i % 7);
    const year = first + Math.max(...row[0]) + 2 + (i % 2);
    const [good, ...bad] = [row[2], row[3], row[4]].map(
      ([s, t]) => `${first + data[s][0]} and ${first + data[t][0]}`,
    );
    return q(
      `A town records the ${m > 0 ? "glass that people recycle" : "paper that its offices use"} in tonnes. ${data.map(([x, y]) => `${first + x}: ${num(y)}`).join("; ")}. Let x be the number of years since ${first}. Plot the data. Choose two years whose data points give a good line of fit. Write the equation in the form y = mx + b. Then make a prediction for ${year}.`,
      [
        pick("Two years for a line that follows the trend of all the data", good, bad, i + 2),
        ["m", m],
        ["b", b],
        [`Prediction for ${year} (tonnes)`, round(m * (year - first) + b, 4)],
      ],
      "Change each year to a value of x. Draw the line through each pair of points. Then compare each line with all the points.",
    );
  },
);

// ---------- 130 to 132: correlation and causation ----------

/** A relationship that a common cause explains. */
type Common = {
  report: string;
  x: string;
  y: string;
  /** 1 if y increases with x, −1 if y decreases. */
  d: 1 | -1;
  cause: string;
  /** Factors that can change only one of the two quantities. */
  other: [string, string];
  claim: string;
};
const common = (
  report: string,
  x: string,
  y: string,
  d: 1 | -1,
  cause: string,
  other: [string, string],
  claim: string,
): Common => ({ report, x, y, d, cause, other, claim });
const COMMON: Common[] = [
  common(
    "In months with more coat sales, homes have higher heating costs.",
    "coat sales",
    "heating costs",
    1,
    "the outdoor temperature",
    ["the color of the coats", "the thickness of the house walls"],
    "To reduce heating costs, shops should sell fewer coats.",
  ),
  common(
    "In weeks with more sales of sandals, a shop sells fewer snow boots.",
    "sandal sales",
    "snow boot sales",
    -1,
    "the season of the year",
    ["the price of the sandals", "the number of colors of the boots"],
    "To sell more snow boots, the shop should stop its sandal sales.",
  ),
  common(
    "In a primary school, children with larger shoes have a higher reading level.",
    "shoe size",
    "reading level",
    1,
    "the age of the child",
    ["the brand of the shoes", "the number of books in the classroom"],
    "To improve the reading level, children should wear larger shoes.",
  ),
  common(
    "On days when shops sell more umbrellas, an outdoor pool has fewer visitors.",
    "umbrella sales",
    "number of pool visitors",
    -1,
    "the amount of rain",
    ["the price of an umbrella", "the size of the pool"],
    "To get more pool visitors, shops should sell fewer umbrellas.",
  ),
  common(
    "In months with more swimsuit sales, a town uses more electricity for air conditioning.",
    "swimsuit sales",
    "electricity for air conditioning",
    1,
    "the outdoor temperature",
    ["the colors of the swimsuits", "the age of the air conditioners"],
    "To use less electricity, people should buy fewer swimsuits.",
  ),
  common(
    "In weeks with more sales of hot chocolate, fewer people swim in a lake.",
    "hot chocolate sales",
    "number of swimmers",
    -1,
    "the air temperature",
    ["the price of hot chocolate", "the depth of the lake"],
    "To get more swimmers, the café should sell less hot chocolate.",
  ),
  common(
    "Children with more baby teeth read more slowly.",
    "number of baby teeth",
    "reading speed",
    -1,
    "the age of the child",
    ["the color of the toothbrush", "the size of the letters in the book"],
    "To read faster, children should lose their baby teeth sooner.",
  ),
  common(
    "Cities with more schools have more traffic accidents.",
    "number of schools",
    "number of accidents",
    1,
    "the number of people in the city",
    ["the size of the classrooms", "the width of the roads"],
    "To reduce the number of accidents, cities should close schools.",
  ),
  common(
    "In months with more sales of beach towels, a clinic sees fewer people with the flu.",
    "beach towel sales",
    "number of people with the flu",
    -1,
    "the season of the year",
    ["the size of the towels", "the number of nurses in the clinic"],
    "To prevent the flu, people should buy more beach towels.",
  ),
  common(
    "In weeks with more sales of garden seeds, a ski area has fewer visitors.",
    "garden seed sales",
    "number of ski visitors",
    -1,
    "the season of the year",
    ["the size of the seed bags", "the number of ski lifts"],
    "To get more ski visitors, shops should sell fewer garden seeds.",
  ),
  common(
    "Fires with more fire trucks at the scene have a higher cost of damage.",
    "number of fire trucks",
    "cost of the damage",
    1,
    "the size of the fire",
    ["the number of seats in a truck", "the price of the furniture"],
    "To reduce the damage, the city should send fewer fire trucks.",
  ),
  common(
    "Countries with more televisions for each home have longer lives.",
    "number of televisions",
    "length of life",
    1,
    "the income of the people",
    ["the size of the televisions", "the names of the hospitals"],
    "To live longer, people should buy more televisions.",
  ),
  common(
    "In months when people use more leaf blowers, homes use more heating fuel.",
    "use of leaf blowers",
    "use of heating fuel",
    1,
    "the season of the year",
    ["the noise of the leaf blowers", "the size of the fuel tanks"],
    "To save heating fuel, people should not use leaf blowers.",
  ),
  common(
    "On days with more sales of raincoats, fewer people play tennis in a park.",
    "raincoat sales",
    "number of tennis players",
    -1,
    "the amount of rain",
    ["the color of the raincoats", "the number of tennis courts"],
    "To get more tennis players, shops should sell fewer raincoats.",
  ),
  common(
    "Towns with more dentists have more coffee shops.",
    "number of dentists",
    "number of coffee shops",
    1,
    "the number of people in the town",
    ["the price of a visit to the dentist", "the price of a cup of coffee"],
    "To get more coffee shops, a town should invite more dentists.",
  ),
  common(
    "In weeks with more sales of snow shovels, a road has more car accidents.",
    "snow shovel sales",
    "number of accidents",
    1,
    "the amount of snow",
    ["the length of the shovels", "the number of road signs"],
    "To prevent accidents, shops should stop the sale of snow shovels.",
  ),
  common(
    "On days when a park rents more boats, a museum in the city has fewer visitors.",
    "number of rented boats",
    "number of museum visitors",
    -1,
    "the hours of sunshine",
    ["the color of the boats", "the number of rooms in the museum"],
    "To get more museum visitors, the park should rent fewer boats.",
  ),
  common(
    "In months with more visitors at an outdoor pool, a school has fewer students with a cold.",
    "number of pool visitors",
    "number of students with a cold",
    -1,
    "the season of the year",
    ["the depth of the pool", "the number of rooms in the school"],
    "To prevent colds, the town should bring more visitors to the pool.",
  ),
  common(
    "In a group of children, taller children know more words.",
    "height of a child",
    "number of known words",
    1,
    "the age of the child",
    ["the height of the parents", "the number of books at home"],
    "To know more words, children should do exercises that make them taller.",
  ),
  common(
    "On days with more sales of sunglasses, shops sell more cold drinks.",
    "sunglasses sales",
    "cold drink sales",
    1,
    "the hours of sunshine",
    ["the shape of the sunglasses", "the size of the bottles"],
    "To sell more cold drinks, shops should reduce the price of sunglasses.",
  ),
];

/** A fixed rate, so that x directly determines y. */
type Direct = {
  rule: (rate: number) => string;
  x: string;
  y: string;
  d: 1 | -1;
  rate: number;
  unit: string;
  xUnit: string;
  advice: string;
  fact: string;
};
const direct = (
  rule: (rate: number) => string,
  x: string,
  y: string,
  d: 1 | -1,
  rate: number,
  unit: string,
  xUnit: string,
  advice: string,
  fact: string,
): Direct => ({ rule, x, y, d, rate, unit, xUnit, advice, fact });
const DIRECT: Direct[] = [
  direct(
    (r) => `A lamp uses ${r} watt-hours of energy in each hour when it is on.`,
    "time when the lamp is on",
    "energy that the lamp uses",
    1,
    40,
    "watt-hours",
    "hours",
    "To use less energy, switch off the lamp earlier.",
    "The lamp uses the same energy in each hour",
  ),
  direct(
    (r) => `A shop puts ${r} grams of cheese on each pizza.`,
    "number of pizzas",
    "cheese that the shop uses",
    1,
    90,
    "grams",
    "pizzas",
    "To use less cheese, make fewer pizzas.",
    "Each pizza gets the same amount of cheese",
  ),
  direct(
    (r) => `A pump removes ${r} liters of water from a full tank in each minute.`,
    "time when the pump is on",
    "water in the tank",
    -1,
    25,
    "liters",
    "minutes",
    "To keep more water in the tank, stop the pump earlier.",
    "The pump removes the same amount of water in each minute",
  ),
  direct(
    (r) => `A worker gets ${r} dollars for each hour of work.`,
    "hours of work",
    "pay of the worker",
    1,
    16,
    "dollars",
    "hours",
    "To get more pay, work more hours.",
    "The worker gets a fixed amount for each hour",
  ),
  direct(
    (r) => `A gift card starts with 400 dollars. Each film costs ${r} dollars.`,
    "number of films",
    "money on the card",
    -1,
    12,
    "dollars",
    "films",
    "To keep more money on the card, buy fewer films.",
    "Each film takes the same amount of money from the card",
  ),
  direct(
    (r) => `A book has ${r} words on each page.`,
    "number of pages",
    "number of words",
    1,
    250,
    "words",
    "pages",
    "To get a book with fewer words, write fewer pages.",
    "Each page holds the same number of words",
  ),
  direct(
    (r) => `A candle gets ${r} millimeters shorter in each hour when it burns.`,
    "time when the candle burns",
    "length of the candle",
    -1,
    8,
    "millimeters",
    "hours",
    "To keep a longer candle, let it burn for less time.",
    "The flame uses the same length of the candle in each hour",
  ),
  direct(
    (r) => `A train travels ${r} kilometers in each hour at a constant speed.`,
    "travel time",
    "distance of the train",
    1,
    85,
    "kilometers",
    "hours",
    "To go farther, travel for more hours.",
    "The train has the same speed at all times",
  ),
  direct(
    (r) => `A baker takes ${r} grams of flour from a full bag for each cake.`,
    "number of cakes",
    "flour in the bag",
    -1,
    120,
    "grams",
    "cakes",
    "To keep more flour in the bag, make fewer cakes.",
    "Each cake needs the same amount of flour",
  ),
  direct(
    (r) => `A printer uses ${r} milliliters of ink for each poster.`,
    "number of posters",
    "ink that the printer uses",
    1,
    14,
    "milliliters",
    "posters",
    "To use less ink, print fewer posters.",
    "Each poster needs the same amount of ink",
  ),
];

/** Relationship where a direct effect is possible, but the report does not test it. */
const UNTESTED: string[] = [
  "A shop sees that it sells fewer boxes of a cereal in weeks when the price is higher.",
  "A survey finds that people spend more time outside on warmer days.",
  "A survey finds that students who sleep longer have higher grades.",
  "A survey finds that adults who walk more have lower blood pressure.",
  "A report compares shops of the same size. Shops with more advertisements have more customers.",
  "A survey finds that children who watch more television read for less time.",
  "A gardener sees that gardens with more plant food have taller plants. The owners choose the amount.",
  "A report compares cities with equal numbers of people. Cities with more bicycle lanes have more cyclists.",
  "A company sees that workers with more training sell more. The workers choose their training.",
  "A survey finds that students who eat breakfast more often miss fewer school days.",
  "A report finds that teams with more practice time win more games.",
];
const VERDICTS = [
  "Causation: the first quantity directly determines the second one",
  "Correlation: another factor changes both quantities",
  "Correlation: a direct effect is possible, but the report does not test it",
];
const VERDICT_NOTE =
  "Find out if the first quantity directly determines the second one, if one other factor changes both, or if a direct effect is possible but not tested.";
/** Kinds of the three reports: 0 causation, 1 common cause, 2 not tested. */
const kindRows = [
  [1, 0, 2],
  [2, 1, 0],
  [0, 2, 1],
  [1, 2, 2],
  [0, 1, 1],
  [2, 0, 1],
  [1, 0, 0],
  [0, 2, 2],
];
const directReport = (c: Direct, rate: number) =>
  `${c.rule(rate)} The report compares the ${c.x} (first) and the ${c.y} (second).`;
const reportOf = (kind: number, i: number) =>
  kind === 0
    ? directReport(at(DIRECT, i), at(DIRECT, i).rate)
    : kind === 1
      ? at(COMMON, i).report
      : at(UNTESTED, i);
/** Researcher action, outcome, unit, a factor that people bring. */
const STUDIES: [string, string, string, string][] = [
  ["a short walk before class", "memory score", "points", "interest in sport"],
  ["a vocabulary game", "word test score", "points", "interest in reading"],
  ["a new running plan", "increase in running distance", "meters", "earlier training"],
  ["a quiet room", "puzzle score", "points", "patience"],
  ["a new drawing course", "drawing score", "points", "talent for art"],
  ["a sleep plan", "increase in sleep time", "minutes", "daily stress"],
  ["a typing program", "typing speed", "words per minute", "computer use at home"],
];
const WHICH_STUDY = ["Only study 1", "Only study 2", "Both studies", "Neither study"];

const assessCause = rotate(
  (i) => {
    const kinds = at(kindRows, i);
    return q(
      `Classify the relationship in each report. ${kinds.map((k, j) => `Report ${j + 1}: ${reportOf(k, i + 3 * j)}`).join(" ")}`,
      kinds.map((k, j) => oneOf(`Report ${j + 1}`, VERDICTS[k], VERDICTS)),
      VERDICT_NOTE,
    );
  },
  (i) => {
    // Each situation is causal (true) or has a common cause (false).
    const causal = [
      [true, false],
      [true, true],
      [false, false],
      [false, true],
    ][i % 4];
    const parts = causal.map((yes, k) => {
      if (yes) {
        const c = at(DIRECT, i + 5 * k);
        const r = c.rate + 2 * (i % 4);
        const extra = 3 + ((i + k) % 5);
        return {
          text: `${c.rule(r)} The ${c.x} ${c.x.startsWith("hours") ? "increase" : "increases"} by ${extra}.`,
          y: c.y,
          size: `${r * extra} ${c.unit}`,
          key: c.d > 0 ? 0 : 1,
        };
      }
      const c = at(COMMON, 3 * i + 7 * k + 1);
      const change = 4 + 3 * ((i + k) % 6);
      return {
        text: `${c.report} In the data, a value of the ${c.x} that is 10% higher goes together with a value of the ${c.y} that is ${change}% ${c.d > 0 ? "higher" : "lower"}. A person now increases only the ${c.x} by 10%. Nothing else changes.`,
        y: c.y,
        size: `${change}%`,
        key: 2,
      };
    });
    const which = ["Only situation 1", "Only situation 2", "Both situations", "Neither situation"];
    return q(
      `${parts.map((p, k) => `Situation ${k + 1}: ${p.text}`).join(" ")} Decide what each situation tells you about the second quantity after the change.`,
      [
        ...parts.map((p, k): Field => {
          const options = [
            `It will increase by ${p.size}`,
            `It will decrease by ${p.size}`,
            "The information does not show that it will change",
            "It will become two times as large",
          ];
          return oneOf(`Situation ${k + 1}: ${p.y}`, options[p.key], options);
        }),
        oneOf(
          "Situation that describes causation",
          which[causal[0] ? (causal[1] ? 2 : 0) : causal[1] ? 1 : 3],
          which,
        ),
      ],
      "In a causal relationship, a change in the first quantity directly makes the second quantity change. Ask if this is true in each situation.",
    );
  },
  (i) => {
    const cause = at(DIRECT, 3 * i + 2);
    const others = [0, 5, 9].map((k) => at(COMMON, i + k));
    const texts = others.map(
      (c) => `${c.report} The report compares the ${c.x} (first) and the ${c.y} (second).`,
    );
    const target = others[i % 3];
    return q(
      `Choose the statement that describes causation. Statements: ${[...texts.slice(0, i % 4), directReport(cause, cause.rate + 5), ...texts.slice(i % 4)].map((t, k) => `${"ABCD"[k]}) ${t}`).join(" ")} Then examine the relationship between the ${target.x} and the ${target.y}.`,
      [
        oneOf("Statement that describes causation", "ABCD"[i % 4], ["A", "B", "C", "D"]),
        oneOf(
          "In that statement, what happens to the second quantity when the first one increases?",
          cause.d > 0 ? "It increases" : "It decreases",
          ["It increases", "It decreases", "It does not change"],
        ),
        pick(
          `Factor that best explains the relationship between the ${target.x} and the ${target.y}`,
          capital(target.cause),
          [...target.other.map(capital), `Only the ${target.x}`],
          i + 1,
        ),
      ],
      "In causation, one quantity directly determines the other. For the other statements, look for one factor that changes both quantities.",
    );
  },
  (i) => {
    const [action, outcome, unit, factor] = at(STUDIES, i);
    const random = [i % 4 === 0 || i % 4 === 2, i % 4 === 1 || i % 4 === 2];
    const key = WHICH_STUDY[[0, 1, 2, 3][i % 4]];
    const means = [
      [52 + ((i * 3) % 11), 41 + (i % 7)],
      [58 + ((i * 5) % 9), 44 + ((i * 2) % 9)],
    ];
    const study = (k: number) =>
      `Study ${k + 1}: ${
        random[k]
          ? `A computer puts ${60 + 20 * ((i + k) % 5)} people into two groups at random. Only one group gets ${action}. All other conditions are the same.`
          : `Researchers ask ${60 + 20 * ((i + k) % 5)} people. Some of them already chose ${action}. The others did not.`
      } The mean ${outcome} is ${means[k][0]} ${unit} with ${action} and ${means[k][1]} ${unit} without it.`;
    return q(
      `${study(0)} ${study(1)} In each study, the difference is too large to be a likely result of chance. Decide if the studies show that ${action} causes the difference.`,
      [
        [`Difference between the means in study 1 (${unit})`, means[0][0] - means[0][1]],
        [`Difference between the means in study 2 (${unit})`, means[1][0] - means[1][1]],
        oneOf("Study that supports a causal conclusion", key, WHICH_STUDY),
        oneOf(
          `Study where ${factor} can easily explain the difference`,
          WHICH_STUDY[[1, 0, 3, 2][i % 4]],
          WHICH_STUDY,
        ),
      ],
      "Ask who decides which person is in each group. Random groups are similar in all other factors. Groups that people choose can differ in many ways.",
    );
  },
);

/** The second quantity causes the first. Report, claim, explanation, three facts, first quantity, second quantity. */
const REVERSED: [string, string, string, string[], string, string][] = [
  [
    "People who take more cold medicine have a cold on more days.",
    "To have a cold less often, people should stop the medicine.",
    "People take the medicine because they already have a cold",
    [
      "Each tablet makes the cold longer",
      "The medicine tastes like lemon",
      "The number of people in a town changes both",
    ],
    "cold medicine",
    "days with a cold",
  ],
  [
    "Roads with more warning signs have more accidents.",
    "To prevent accidents, a city should remove the signs.",
    "The city puts more signs on roads after accidents occur there",
    [
      "Each sign makes drivers have accidents",
      "Some of the signs are yellow",
      "The price of the signs changes both",
    ],
    "warning signs",
    "accidents",
  ],
  [
    "Rooms with more electric fans in use are hotter.",
    "To make a room cooler, people should switch off the fans.",
    "People switch on more fans when a room is already hot",
    [
      "Fans blow hot air from the street",
      "Some fans have three speeds",
      "The color of the room changes both",
    ],
    "fans in use",
    "room temperature",
  ],
  [
    "Parts of a lake with more fishing boats have more fish.",
    "To get more fish, the town should bring more boats.",
    "The boats go to the parts of the lake where there are many fish",
    [
      "Boats make fish grow faster",
      "Some boats have two seats",
      "The price of the boats changes both",
    ],
    "fishing boats",
    "fish",
  ],
  [
    "Shops with more security guards have more theft.",
    "To reduce theft, shops should have fewer guards.",
    "Shops hire more guards after they lose goods to theft",
    [
      "Guards make people steal goods",
      "Guards work in the day and at night",
      "The color of the shop changes both",
    ],
    "security guards",
    "theft",
  ],
];
const CRITIQUES = [
  "Not supported: another factor can change both quantities",
  "Not supported: the second quantity can cause the first one",
  "Supported: the first quantity directly determines the second one",
  "Not supported: the report shows no relationship between the quantities",
];
/** Three kinds of claims in one list, so that the critique changes with each question. */
const claimRow = (i: number) => {
  const kind = i % 3;
  const k = Math.floor(i / 3);
  if (kind === 1) {
    const [report, claim, fact, facts] = at(REVERSED, k);
    return { kind, report, claim, fact, facts };
  }
  if (kind === 2) {
    const c = at(DIRECT, 3 * k);
    return {
      kind,
      report: `${c.rule(c.rate + k)} The data show the ${c.x} and the ${c.y}.`,
      claim: c.advice,
      fact: c.fact,
      facts: [
        `The ${c.y} changes first and then changes the ${c.x}`,
        "The season of the year changes both quantities",
        "The two quantities match by chance",
      ],
    };
  }
  const c = at(COMMON, 3 * k + 1);
  return {
    kind,
    report: c.report,
    claim: c.claim,
    fact: `A change in ${c.cause} changes both quantities`,
    facts: [
      ...c.other.map((o) => `A change in ${o} changes both quantities`),
      `The ${c.x} directly change the ${c.y}`.replace(
        /^The (.*) directly change /,
        (_, x: string) => `A change in the ${x} directly changes `,
      ),
    ],
  };
};
/** Actions that a town can test: x, y, unit of y, common cause, levels of the cause. */
const TESTS: [string, string, string, string, string, string][] = [
  [
    "swimsuit sales",
    "electricity use for air conditioning",
    "megawatt-hours",
    "temperature",
    "warm",
    "cool",
  ],
  ["umbrella sales", "number of bus passengers", "passengers", "rain", "rainy", "dry"],
  ["ice cream sales", "number of people with sunburn", "people", "sunshine", "sunny", "cloudy"],
  ["snow shovel sales", "number of car accidents", "accidents", "snow", "snowy", "dry"],
  ["coat sales", "heating fuel use", "cubic meters", "temperature", "cold", "mild"],
];
const critiqueCause = rotate(
  (i) => {
    const c = claimRow(i);
    return q(
      `Report: ${c.report} Conclusion: “${c.claim}” Choose the best critique. Then choose the most reasonable explanation of the data. The two answers must agree.`,
      [
        oneOf("Best critique of the conclusion", CRITIQUES[c.kind], CRITIQUES),
        pick("Most reasonable explanation", c.fact, c.facts, i + 2),
      ],
      "First ask if a change in the first quantity directly makes the second quantity change. If it does not, look for another factor or for an effect in the other direction.",
    );
  },
  (i) => {
    const [x, y, unit, , high, low] = at(TESTS, i);
    const same = i % 2 === 0;
    const effect = same ? 0 : 6 + (i % 5);
    const top = 180 + 10 * ((i * 3) % 8);
    const gap = 60 + 10 * (i % 5);
    const [s1, s2, s3, s4] = [90 + i, 60 + i, 30 + i, 12 + i];
    const results = [
      "With the same weather, the second quantity did not change with the sales",
      "With the same weather, the second quantity still changed with the sales",
      "The weather had no relationship with the second quantity",
    ];
    return q(
      `A person says: “If the ${x} decrease, the ${y} will decrease.” A town has data for four weeks. Week 1 (${high}): sales ${s1}, ${y} ${top}. Week 2 (${high}): sales ${s2}, ${y} ${top - effect}. Week 3 (${low}): sales ${s3}, ${y} ${top - gap}. Week 4 (${low}): sales ${s4}, ${y} ${top - gap - effect}. Compare weeks with the same weather. Then compare weeks with different weather.`,
      [
        [
          `Decrease in ${y} from week 1 to week 2 (${unit})`.replace(
            "Decrease in number",
            "Decrease in the number",
          ),
          effect,
        ],
        [
          `Decrease in ${y} from week 1 to week 3 (${unit})`.replace(
            "Decrease in number",
            "Decrease in the number",
          ),
          gap,
        ],
        oneOf("What do these data show?", results[same ? 0 : 1], results),
        oneOf(
          "Strongest critique of the statement",
          same
            ? "These data give no evidence for an effect of the sales. The weather explains the pattern"
            : "An effect is possible, but the weather explains most of the pattern",
          [
            "These data give no evidence for an effect of the sales. The weather explains the pattern",
            "An effect is possible, but the weather explains most of the pattern",
            "The statement is proved, because the sales and the second quantity both decrease",
          ],
        ),
      ],
      "Two weeks with the same weather show what happens when only the sales change. Two weeks with different weather show the influence of the other factor.",
    );
  },
  (i) => {
    const c = at(COMMON, 3 * i + 1);
    const askCause = i % 2 === 1;
    const tests = [
      `Cases that differ in the ${c.x} but not in ${c.cause}`,
      `Cases that differ in ${c.cause} but not in the ${c.x}`,
      `Cases that differ in the ${c.x} and in ${c.cause}`,
      "More cases of the same kind as in the report",
    ];
    const supported = [
      "The two quantities tend to increase together",
      "When one quantity increases, the other one tends to decrease",
      "A change in the first quantity causes the change in the second one",
      "The two quantities have no relationship",
    ];
    return q(
      `${c.report} A student concludes: “${c.claim}” Correct this conclusion. Then plan a comparison that shows if ${askCause ? `a change in ${c.cause}` : `a change in the ${c.x}`} has an effect on the ${c.y}.`,
      [
        oneOf("Conclusion that the report supports", supported[c.d > 0 ? 0 : 1], supported),
        pick(
          "Cases to compare in this plan",
          tests[askCause ? 1 : 0],
          tests.filter((_, k) => k !== (askCause ? 1 : 0)),
          i + 1,
        ),
      ],
      "A report about two quantities supports only a statement about what goes together. To test one factor, change this factor and keep the other factors the same.",
    );
  },
  (i) => {
    const [x, y, unit] = at(TESTS, i + 2);
    const start = [210 + 10 * (i % 6), 190 + 10 * ((i * 2) % 7)];
    const drop = 20 + 4 * (i % 4);
    const effect = [0, 15 + (i % 3), 0, -(9 + (i % 4))][i % 4];
    const ends = [start[0] - drop - effect, start[1] - drop];
    const options = [
      `The data show no effect of the action on the ${y}`,
      `The data suggest that the action made the ${y} lower`,
      `The data suggest that the action made the ${y} higher`,
    ];
    return q(
      `The ${x} and the ${y} have a strong positive correlation. A person concludes: “Fewer ${x} will make the ${y} lower.” Two similar towns with the same weather test this. In town A, the shops stop these sales for one month. In town B, nothing changes. Values of the ${y}: town A, ${start[0]} before and ${ends[0]} after. Town B, ${start[1]} before and ${ends[1]} after.`,
      [
        [`Decrease in town A (${unit})`, start[0] - ends[0]],
        [`Decrease in town B (${unit})`, start[1] - ends[1]],
        oneOf(
          "Comparison of the two towns",
          options[effect === 0 ? 0 : effect > 0 ? 1 : 2],
          options,
        ),
      ],
      "Town B shows what happens without the action. Compare the decrease in town A with the decrease in town B.",
    );
  },
);

const DIRECTIONS = ["Positive correlation", "Negative correlation", "No correlation"];
const CONCLUSIONS = [
  "The data show only a correlation. They do not prove a cause",
  "The correlation comes from a causal relationship",
  "The data show no correlation",
];
/** Mixed orders of the inputs, so that the student must sort or plot the data. */
const orders = [
  [3, 0, 5, 1, 4, 2],
  [2, 5, 1, 4, 0, 3],
  [4, 1, 3, 0, 2, 5],
  [1, 4, 2, 5, 3, 0],
  [5, 2, 0, 3, 1, 4],
];
const steps = [
  [0, 2, 5, 7, 9, 12],
  [0, 3, 4, 8, 10, 13],
  [0, 1, 4, 6, 9, 11],
  [0, 3, 6, 7, 11, 14],
];
const wobble = [
  [1, -1, 1, 0, -2, 1],
  [-1, 2, -1, 1, 0, -1],
  [0, -2, 1, 1, -1, 1],
];
const flat = [
  [4, -3, -5, 5, 3, -4],
  [-5, 4, 3, -4, 5, -3],
  [3, 5, -6, -5, 4, 2],
];
/** Two unrelated quantities. */
const UNRELATED: [string, string][] = [
  ["house number of a student", "test score of the student"],
  ["seat number in a cinema", "height of the person in inches"],
  ["locker number of a student", "number of text messages of the student in a day"],
  ["number on a bus ticket", "running time of the person in seconds"],
  ["number on a sports shirt", "score of the person in a spelling test"],
];
/** A table in mixed order. The slope has the sign of d. */
const mixedTable = (i: number, d: number) => {
  const order = at(orders, i);
  const xs = at(steps, i).map((x) => 6 + (i % 5) + 2 * x);
  const m = d * (2 + (i % 3));
  const ys = xs.map((x, k) =>
    d === 0
      ? 60 + (i % 9) + 3 * at(flat, i)[k]
      : m * (x - xs[0]) + 2 * at(wobble, i)[k] + (d > 0 ? 25 : 155) + (i % 7),
  );
  const last = xs.length - 1;
  return {
    data: order.map((k): Point => [xs[k], ys[k]]),
    difference: ys[last] - ys[0],
  };
};
const DIFFERENCE = "Value of y at the largest x minus value of y at the smallest x";
const tablePrompt = "The list gives pairs (x, y) in no special order";
const commonData = (i: number) => {
  const c = at(COMMON, i);
  const { data, difference } = mixedTable(i, c.d);
  return q(
    `${c.report} ${tablePrompt}: ${points(data)}. Here, x is a measure of the ${c.x} and y is a measure of the ${c.y}. Plot the points. Classify the correlation. Then decide if the data prove a cause.`,
    [
      [DIFFERENCE, difference],
      oneOf("Type of correlation", DIRECTIONS[c.d > 0 ? 0 : 1], DIRECTIONS),
      oneOf("Conclusion about the cause", CONCLUSIONS[0], CONCLUSIONS),
      pick(
        "Best explanation of the pattern",
        `A lurking variable: ${c.cause}`,
        [
          ...c.other.map((o) => `A lurking variable: ${o}`),
          `No other factor is necessary. The first quantity determines the second one`,
        ],
        i,
      ),
    ],
    "Put the points in order of x and look at the direction. Then look for a third factor that changes both quantities.",
  );
};
const directData = (i: number) => {
  const c = at(DIRECT, i);
  const rate = c.rate + (i % 4);
  const order = at(orders, i + 1);
  const xs = at(steps, i + 1).map((x) => x + 1 + (i % 3));
  const start = c.d > 0 ? 0 : c.x === "number of films" ? 400 : 20 * rate;
  const ys = xs.map((x) => start + c.d * rate * x);
  const other = at(COMMON, 3 * i + 5);
  return q(
    `${c.rule(rate)} ${tablePrompt}: ${points(order.map((k): Point => [xs[k], ys[k]]))}. Here, x is the ${c.x} in ${c.xUnit} and y is the ${c.y} in ${c.unit}. Plot the points. Classify the correlation. Then decide if the relationship is causal.`.replace(
      /is the (number of (\w+)|(hours) of work) in (\2|\3)(?= |\.)/g,
      "is the $1",
    ),
    [
      [DIFFERENCE, ys[5] - ys[0]],
      oneOf("Type of correlation", DIRECTIONS[c.d > 0 ? 0 : 1], DIRECTIONS),
      oneOf("Conclusion about the cause", CONCLUSIONS[1], CONCLUSIONS),
      pick(
        "Best explanation of the pattern",
        "No other factor is necessary. The first quantity determines the second one",
        [
          `A lurking variable: ${other.cause}`,
          `A lurking variable: ${other.other[0]}`,
          "The points match only by chance",
        ],
        i,
      ),
    ],
    "Put the points in order of x and look at the direction. Then use the fixed rule in the first sentence to decide what makes y change.",
  );
};
const correlationOrCause = rotate(
  (i) => commonData(2 * i),
  (i) => directData(2 * i),
  (i) => commonData(2 * i + 1),
  (i) => {
    const kind = i % 3;
    if (kind === 2) {
      const [x, y] = at(UNRELATED, Math.floor(i / 3));
      const { data, difference } = mixedTable(i, 0);
      return q(
        `${tablePrompt} for six people: ${points(data)}. Here, x is the ${x} and y is the ${y}. A person says that a larger x causes a larger y. Plot the points and check this statement.`,
        [
          [DIFFERENCE, difference],
          oneOf("Type of correlation", DIRECTIONS[2], DIRECTIONS),
          oneOf("Conclusion about the cause", CONCLUSIONS[2], CONCLUSIONS),
          pick(
            "Best explanation of the pattern",
            "The points have no trend, so there is no relationship to explain",
            [
              "A lurking variable changes both quantities in the same direction",
              "A lurking variable changes the quantities in opposite directions",
              "No other factor is necessary. The first quantity determines the second one",
            ],
            i,
          ),
        ],
        "Put the points in order of x. Look at all six values of y, not only at the first and the last one.",
      );
    }
    const random = kind === 0;
    const d = i % 2 ? -1 : 1;
    const { data, difference } = mixedTable(i + 3, d);
    const [x, y] =
      d > 0 ? ["minutes of music", "score in a mood test"] : ["minutes of noise", "puzzle score"];
    return q(
      `${random ? `A researcher uses a random method to decide the number of ${x} for each person. All other conditions are the same. The pattern is too clear to be a likely result of chance.` : `A survey asks people about their usual number of ${x} in a day. The people choose it themselves.`} ${tablePrompt}: ${points(data)}. Here, x is the number of ${x} and y is the ${y}. Plot the points. Classify the correlation. Then decide what the study shows about the cause.`,
      [
        [DIFFERENCE, difference],
        oneOf("Type of correlation", DIRECTIONS[d > 0 ? 0 : 1], DIRECTIONS),
        oneOf("Conclusion about the cause", random ? CONCLUSIONS[1] : CONCLUSIONS[0], CONCLUSIONS),
        pick(
          "Role of other factors, such as free time",
          random
            ? "The random method makes them similar at all values of x"
            : "One of them can be a lurking variable, because people chose x",
          [
            random
              ? "One of them can be a lurking variable, because people chose x"
              : "The random method makes them similar at all values of x",
            "They are not possible, because the points have a clear trend",
          ],
          i,
        ),
      ],
      "Put the points in order of x and look at the direction. Then ask who decided the value of x for each person.",
    );
  },
  (i) => directData(2 * i + 1),
);

// ---------- 135 and 140: residual plots ----------

/** Residuals of a least-squares line for equally spaced inputs, in units. */
const CURVED = [
  [2, -1, -2, -1, 2],
  [5, -1, -4, -4, -1, 5],
  [5, 0, -3, -4, -3, 0, 5],
  [7, 1, -3, -5, -5, -3, 1, 7],
];
const RANDOM = [
  [-1, 2, 1, -3, -1, 3, -1],
  [1, -3, 2, 1, -1, -1, 2, -1],
  [-1, 3, -2, -2, 2, 1, -1],
  [1, -3, 1, 1, 2, -1, -2, 1],
  [1, -2, -1, 3, 1, -3, 1],
  [1, -2, -1, 2, 3, -3, -1, 1],
  [-1, 3, -1, -3, 1, 2, -1],
  [-1, 1, 1, -2, 1, 2, -3, 1],
];
/** Slope, y-intercept, first input, step of the inputs. */
const residualLines: [number, number, number, number][] = [
  [3, 8, 1, 1],
  [-2, 45, 0, 1],
  [5, 21, 1, 1],
  [-4, 94, 2, 1],
  [2, 13, 0, 2],
  [-3, 86, 1, 2],
  [4, 17, 0, 1],
  [1, 24, 2, 2],
  [-1, 52, 1, 2],
  [6, 19, 2, 1],
  [-5, 97, 0, 1],
];
/** Kind 0: U shape. Kind 1: upside-down U shape. Kind 2: no clear pattern. */
const residualData = (i: number, kind: number, n = i) => {
  const base = kind === 2 ? at(RANDOM, n) : at(CURVED, n);
  const size = base.length > 6 && kind < 2 ? 1 : 1 + (i % 2);
  const e = base.map((v) => (kind === 1 ? -v : v) * size);
  const [m, b, first, step] = at(residualLines, i);
  const xs = e.map((_, k) => first + step * k);
  const ys = xs.map((x, k) => m * x + b + e[k]);
  return { xs, ys, e, m, b };
};
const SHAPES = [
  "A curve: positive, then negative, then positive",
  "A curve: negative, then positive, then negative",
  "No clear pattern above and below the axis",
];
const SUITABLE = [
  "A line is not a good model, because the residuals follow a curve",
  "A line is a reasonable model, because the residuals have no clear pattern",
  "A line is not a good model, because some residuals are not 0",
];
const verdictOf = (kind: number) => SUITABLE[kind === 2 ? 1 : 0];
const residualChart = (list: Point[]) => ({
  kind: "scatter" as const,
  points: list,
  description:
    "A residual plot. The horizontal axis shows x. The vertical axis shows the residual. The question gives the points.",
});
const appropriateness = rotate(
  (i) => {
    const kind = [0, 2, 1, 2][i % 4];
    const { xs, ys, e, m, b } = residualData(i, kind);
    const gap = 1 + (i % (xs.length - 2));
    const shown = zip(xs, e).filter((_, k) => k !== gap);
    return q(
      `The least-squares line for a data set is y = ${line(m, b)}. The residual plot already has these points: ${points(shown)}. The residual for the data point (${xs[gap]}, ${num(ys[gap])}) is missing. Calculate it and complete the residual plot. Then decide if a line is a good model.`,
      [
        [`Residual at x = ${xs[gap]}`, e[gap]],
        oneOf("Pattern of the residuals from left to right", SHAPES[kind], SHAPES),
        oneOf("Conclusion", verdictOf(kind), SUITABLE),
      ],
      "Subtract the predicted value from the observed value. Then follow the residuals from left to right and look at their signs.",
      residualChart(shown),
    );
  },
  (i) => {
    const kind = [2, 0, 2, 1][i % 4];
    const { xs, ys, e } = residualData(i + 4, kind, i + 1);
    const middle = Math.floor(xs.length / 2);
    return q(
      `Fit a least-squares line to these data: ${points(zip(xs, ys))}. ${TOOL} Calculate the residual of each point. Plot the residuals against x. Then decide if a line is a good model.`,
      [
        [`Residual at x = ${xs[0]}`, e[0]],
        [`Residual at x = ${xs[middle]}`, e[middle]],
        oneOf("Pattern of the residuals from left to right", SHAPES[kind], SHAPES),
        oneOf("Conclusion", verdictOf(kind), SUITABLE),
      ],
      "Find the equation first. A residual is the observed value minus the predicted value. Look at the signs of the residuals from left to right.",
    );
  },
  (i) => {
    const kind = [1, 2, 0, 2][i % 4];
    // The value of r must be far from 0, so that the claim of the student is not absurd.
    const { xs, ys, e } =
      [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17]
        .map((k) => residualData(2 * i + k, kind, i + 2 + (i >> 2)))
        .find((d) => Math.abs(fit(d.xs, d.ys).r) > 0.9) ?? residualData(i, kind, i + 2);
    const r = fit(xs, ys).r;
    const list = zip(xs, e);
    const curve = `Not correct. The value of r is far from 0, but the residuals follow a curve`;
    const support = `A line is reasonable, but the reason is the residual plot together with r`;
    return q(
      `A data set has r = ${num(round(r, 3))} for its least-squares line. The residual plot has these points: ${points(list)}. A student says: “The value of r is enough to show that a line is a good model.” Use the residual plot to check this statement.`,
      [
        ["Number of points below the horizontal axis", e.filter((v) => v < 0).length],
        ["Greatest distance of a point from the horizontal axis", Math.max(...e.map(Math.abs))],
        oneOf("Pattern of the residuals from left to right", SHAPES[kind], SHAPES),
        pick(
          "Best answer to the student",
          kind === 2 ? support : curve,
          [
            kind === 2 ? curve : support,
            "Correct. A value of r near 1 or −1 is enough",
            "Not correct. A good model must have all residuals equal to 0",
          ],
          i,
        ),
      ],
      "The value of r describes the strength of the linear relationship. It does not show the shape that remains. Look at the residuals from left to right.",
      residualChart(list),
    );
  },
  (i) => {
    const kinds = [
      [0, 2],
      [2, 1],
      [2, 2],
      [1, 0],
      [2, 0],
      [1, 2],
    ][i % 6];
    const [a, b] = kinds.map((k, j) => residualData(i + 2 + 5 * j, k, i + 3 * j));
    const suits = kinds.map((k) => k === 2);
    const key = suits[0] ? (suits[1] ? 2 : 0) : suits[1] ? 1 : 3;
    const options = ["Only data set A", "Only data set B", "Both data sets", "Neither data set"];
    return q(
      `Two data sets each have a least-squares line. Residual plot A has the points ${points(zip(a.xs, a.e))}. Residual plot B has the points ${points(zip(b.xs, b.e))}. Draw both plots. Then compare them.`,
      [
        oneOf("Pattern in plot A from left to right", SHAPES[kinds[0]], SHAPES),
        oneOf("Pattern in plot B from left to right", SHAPES[kinds[1]], SHAPES),
        oneOf("Data set for which a line is a reasonable model", options[key], options),
        [`Sum of the squares of the residuals in plot A`, sumOf(a.e.map((v) => v * v))],
      ],
      "Follow each set of residuals from left to right. Points with no clear pattern on both sides of the axis support a line.",
    );
  },
);

const EXACT_RESIDUALS = [
  [1, 1, -2, -3, 3],
  [-1, 2, 0, -2, 1],
  [2, -1, -2, -1, 2],
  [-3, 3, 2, -1, -1],
  [3, -5, 4, -5, 3],
  [1, -3, 2, 1, -1],
  [-1, -1, 2, 3, -3],
];
const decimalSets: [number[], number[]][] = [
  [
    [0, 3, 4, 6, 8, 11],
    [2, 5, 7, 7, 12, 13],
  ],
  [
    [1, 2, 4, 7, 9, 12],
    [30, 27, 26, 19, 17, 8],
  ],
  [
    [2, 3, 5, 8, 9, 10],
    [6, 11, 12, 19, 18, 24],
  ],
  [
    [0, 1, 4, 5, 8, 10],
    [41, 40, 33, 35, 26, 19],
  ],
  [
    [1, 3, 6, 7, 10, 12],
    [9, 8, 15, 14, 21, 20],
  ],
  [
    [0, 2, 3, 7, 8, 11],
    [52, 45, 46, 35, 30, 27],
  ],
  [
    [2, 4, 5, 6, 9, 13],
    [14, 21, 20, 27, 31, 46],
  ],
  [
    [1, 4, 5, 8, 11, 12],
    [38, 33, 28, 27, 16, 17],
  ],
  [
    [0, 1, 3, 6, 7, 11],
    [5, 11, 14, 25, 26, 43],
  ],
  [
    [2, 3, 7, 8, 9, 13],
    [47, 48, 36, 37, 30, 21],
  ],
  [
    [0, 4, 5, 9, 10, 12],
    [16, 18, 24, 27, 33, 32],
  ],
  [
    [1, 2, 6, 7, 11, 13],
    [60, 53, 44, 38, 21, 15],
  ],
  [
    [3, 4, 6, 9, 10, 14],
    [8, 13, 14, 25, 23, 38],
  ],
];
const residualPlots = rotate(
  (i) => {
    const e = at(EXACT_RESIDUALS, i).map((v) => v * (1 + (i % 2)));
    const [m, b, first, step] = at(residualLines, i);
    const xs = e.map((_, k) => first + step * k);
    const ys = xs.map((x, k) => m * x + b + e[k]);
    const three = [0, 1, 2, 3, 4].filter((k) => k !== i % 5 && k !== (i + 2) % 5);
    return q(
      `Fit a least-squares line y = ax + b to these data: ${points(zip(xs, ys))}. ${TOOL} Then make the residual plot. Give the line and the heights of three points on the plot.`,
      [
        ["a", m],
        ["b", b],
        ...three.map((k): Field => [`Height on the residual plot at x = ${xs[k]}`, e[k]]),
      ],
      "Find the equation with the tool. Each point on the residual plot has the original x. Its height is the observed y minus the predicted y.",
    );
  },
  (i) => {
    const e = [3, -2, 4, -5, 1, -1, 2, -4, 5, -3, 0].map((_, k, all) => at(all, i + 3 * k));
    const [m, b] = at(residualLines, i + 3);
    const [xName, yName] = context(m, i);
    const xs = at(steps, i)
      .slice(0, 5)
      .map((x) => x + 1);
    const ys = xs.map((x, k) => m * x + b + e[k]);
    return q(
      `A best-fit line for the ${xName} (x) and the ${yName} (y) is y = ${line(m, b)}. Five of the data points are ${points(zip(xs, ys))}. Make the part of the residual plot for these points. Give the height of each point.`,
      xs.map((x, k): Field => [`Height on the residual plot at x = ${x}`, e[k]]),
      "Use the equation to predict y for each x. Subtract the predicted value from the observed value. Keep the sign.",
    );
  },
  (i) => {
    const [xs, ys] = at(decimalSets, i);
    const { a, b } = fit(xs, ys);
    const e = xs.map((x, k) => ys[k] - (a * x + b));
    const shown = [i % 3, 3 + (i % 3)].map((k) => (clear(e[k]) ? k : k === 5 ? 4 : k + 1));
    const [xName, yName] = context(a, i + 2);
    return q(
      `The data give the ${xName} (x) and the ${yName} (y). Values of x: ${listed(xs)}. Values of y in the same order: ${listed(ys)}. ${TOOL} Find the best-fit line y = ax + b. Then make a residual plot. Do not round a and b before you calculate the residuals.`,
      [
        ["a, to the nearest hundredth", round(a)],
        ["b, to the nearest hundredth", round(b)],
        ...shown.map((k): Field => [
          `Height on the residual plot at x = ${xs[k]}, to the nearest hundredth`,
          round(e[k]),
        ]),
      ],
      "Let the tool store the full equation. Subtract each predicted value from the observed value. Then plot the results against the original x.",
    );
  },
  (i) => {
    const e = at(EXACT_RESIDUALS, i + 2).map((v) => v * (1 + ((i >> 1) % 2)));
    const [m, b, first, step] = at(residualLines, i + 5);
    const xs = e.map((_, k) => first + step * k);
    const ys = xs.map((x, k) => m * x + b + e[k]);
    const wrong = [1, 3, 0, 4, 2].map((k) => (k + i) % 5).find((k) => e[k] !== 0) ?? 0;
    const drawn = e.map((v, k) => (k === wrong ? (i % 2 ? -v : v + (v > 0 ? 2 : -2)) : v));
    return q(
      `The least-squares line for the data ${points(zip(xs, ys))} is y = ${line(m, b)}. A student draws a residual plot with these points: ${points(zip(xs, drawn))}. One point is wrong. Find it and correct it. Then describe the correct plot.`,
      [
        ["Value of x at the wrong point", xs[wrong]],
        ["Correct height of this point", e[wrong]],
        [
          "Number of points above the horizontal axis in the correct plot",
          e.filter((v) => v > 0).length,
        ],
      ],
      "Calculate observed value minus predicted value for each data point. Compare each result with the height in the plot of the student.",
      residualChart(zip(xs, drawn)),
    );
  },
);

// ---------- 136, 139, 143, 144 and 145: regression and correlation ----------

const inputSets = [
  [1, 2, 3, 4, 5],
  [0, 2, 3, 5, 8, 9],
  [1, 3, 4, 6, 7, 10],
  [0, 1, 2, 3],
  [2, 3, 5, 6, 9, 11, 12],
  [0, 1, 2, 3, 4, 5],
  [1, 4, 5, 8, 10],
];
const noiseSets = [
  [1, -2, 0, 3, -1, -2, 1],
  [-2, 1, 3, -1, 0, 2, -3],
  [0, 3, -2, -1, 2, -3, 1],
  [2, 0, -3, 1, -2, 3, 0],
  [-1, -3, 2, 0, 3, -1, -2],
  [3, -1, -2, 2, -3, 1, 0],
  [-3, 2, 1, -2, 1, 0, 3],
  [1, 3, -1, -3, 0, 2, -2],
];
const slopes = [2, 1.5, 3, 1, 2.5, 4, 0.5, 3.5, 5];
type DataSet = { xs: number[]; ys: number[]; a: number; b: number; r: number };
/** Data sets with clear roundings. A larger noise gives a weaker correlation. */
const makeSets = (sign: number, noise: number[], keep: (r: number) => boolean): DataSet[] =>
  Array.from({ length: 700 }, (_, i): DataSet => {
    const xs = at(inputSets, i);
    const m = sign * at(slopes, i);
    const start = (sign > 0 ? 14 : 24) + (i % 13) + 2 * at(noise, i);
    const lift = sign > 0 ? 0 : -m * Math.max(...xs);
    const ys = xs.map((x, k) =>
      round(start + lift + m * x + at(noise, i) * at(noiseSets, i)[k], 4),
    );
    return { xs, ys, ...fit(xs, ys) };
  }).filter(
    (s) =>
      keep(Math.abs(s.r)) &&
      Math.sign(s.r) === sign &&
      Math.min(...s.ys) > 0 &&
      Math.max(...s.ys) <= 98 &&
      [s.a, s.b, s.r].every(clear),
  );
const strong = (r: number) => r >= 0.82 && r < 0.99;
const weak = (r: number) => r > 0.07 && r < 0.4;
const middle = (r: number) => r > 0.52 && r < 0.78;
const strongUp = later(() => makeSets(1, [1, 1.5, 0.5, 2, 1], strong));
const strongDown = later(() => makeSets(-1, [1, 0.5, 2, 1.5, 1], strong));
const weakUp = later(() => makeSets(1, [4, 6, 5, 7, 4.5], weak));
const weakDown = later(() => makeSets(-1, [5, 4, 7, 6, 4.5], weak));
const middleUp = later(() => makeSets(1, [2, 3, 4, 2.5, 3.5], middle));
const middleDown = later(() => makeSets(-1, [3, 2, 2.5, 4, 3.5], middle));
/** The six kinds of data in turn. */
const anySet = (i: number) =>
  at(
    at([strongUp, middleDown, weakUp, strongDown, middleUp, weakDown], i)(),
    Math.floor(i / 6) * 3 + (i % 6),
  );
const dataText = (s: DataSet) => points(zip(s.xs, s.ys));
const R_LABEL = "r, to the nearest hundredth";

const correlationCoefficient = rotate(
  (i) => {
    const s = anySet(5 * i);
    return q(
      `Find the correlation coefficient r for these data: ${dataText(s)}. ${TOOL}`,
      [[R_LABEL, round(s.r)]],
      "Enter the first coordinates in one list and the second coordinates in another list. Start a linear regression and read r, not r².",
    );
  },
  (i) => {
    const s = anySet(5 * i + 1);
    const [x, y] = context(s.r, i);
    return q(
      `A table gives the ${x} (x) and the ${y} (y). Values of x: ${listed(s.xs)}. Values of y in the same order: ${listed(s.ys)}. ${TOOL} Find the correlation coefficient.`,
      [[R_LABEL, round(s.r)]],
      "Put the values of x and y in two lists with the same order. Then use linear regression to get r. Check the sign.",
    );
  },
  (i) => {
    const [s, t] = [anySet(5 * i + 2), anySet(5 * i + 28)];
    return q(
      `Find the correlation coefficient r of each data set. Data set A: ${dataText(s)}. Data set B: ${dataText(t)}. ${TOOL}`,
      [
        [`Data set A: ${R_LABEL}`, round(s.r)],
        [`Data set B: ${R_LABEL}`, round(t.r)],
      ],
      "Enter data set A and read r. Clear both lists before you enter data set B.",
    );
  },
  (i) => {
    const s = anySet(5 * i + 3);
    const first = 2006 + (i % 9);
    const reversed = [...zip(s.xs, s.ys)].reverse();
    return q(
      `The list shows a yearly value of a club. ${reversed.map(([x, y]) => `${first + x}: ${num(y)}`).join("; ")}. Let x be the number of years since ${first} and let y be the value. ${TOOL} Find the correlation coefficient of x and y.`,
      [[R_LABEL, round(s.r)]],
      `Change each year to the number of years since ${first}. Keep each value with its year. Then use linear regression to get r.`,
    );
  },
);

/** Data with an exact least-squares line. The student line goes through two of the data points. */
const studentLine = (i: number) => {
  const e = at(EXACT_RESIDUALS, i);
  const [m, b] = at(residualLines, i);
  const xs = [1, 2, 3, 4, 5].map((x) => 2 * x - (i % 2));
  const ys = xs.map((x, k) => m * x + b + 2 * e[k]);
  const [s, t] = [
    [0, 4],
    [1, 3],
    [0, 2],
    [1, 4],
    [0, 3],
  ][i % 5];
  const slope = (ys[t] - ys[s]) / (xs[t] - xs[s]);
  return { xs, ys, m, b, s, t, slope, start: ys[s] - slope * xs[s] };
};
const whole = (x: number) => Math.abs(x * 2 - Math.round(x * 2)) < 1e-9;
const studentLines = later(() =>
  Array.from({ length: 200 }, (_, i) => studentLine(i)).filter(
    (d, i, all) =>
      whole(d.slope) &&
      whole(d.start) &&
      d.slope * d.m > 0 &&
      Math.abs(d.slope - d.m) > 0.1 &&
      all.findIndex((o) => points(zip(o.xs, o.ys)) === points(zip(d.xs, d.ys)) && o.s === d.s) ===
        i,
  ),
);
/** Description of a method and the lines that it fits: 0 both, 1 only a drawn line, 2 only regression. */
const METHODS: [string, number][] = [
  ["It gives an equation that can predict values of y", 0],
  ["Two people can get different equations from the same data", 1],
  ["Each data point has an influence on the calculation of the equation", 2],
  ["It describes the linear trend of paired data", 0],
  ["A person selects two points that seem to follow the trend", 1],
  ["It has the smallest possible sum of squared residuals", 2],
  ["Its predictions far outside the data range can be wrong", 0],
  ["A person draws it by eye", 1],
  ["Correct use of a tool always gives the same equation for the same data", 2],
  ["Data points can be above it and below it", 0],
  ["It can depend on the choice of the person who draws it", 1],
];
const LINES = [
  "Both lines",
  "Only a line of fit through two selected points",
  "Only the regression line",
];
const compareLines = rotate(
  (i) => {
    const d = at(studentLines(), i);
    const next = Math.max(...d.xs) + 1 + (i % 3);
    return q(
      `The data are ${points(zip(d.xs, d.ys))}. Omar draws a line of fit through (${d.xs[d.s]}, ${num(d.ys[d.s])}) and (${d.xs[d.t]}, ${num(d.ys[d.t])}). Find his equation in the form y = mx + b. Then find the least-squares line y = ax + b. ${TOOL} Compare their predictions for x = ${next}.`,
      [
        ["Slope of Omar's line", d.slope],
        ["Slope a of the regression line", d.m],
        [`Prediction of Omar's line for x = ${next}`, d.slope * next + d.start],
        [`Prediction of the regression line for x = ${next}`, d.m * next + d.b],
      ],
      "Use Omar's two points to find his slope. Use all five points for the regression line. Then substitute the same x in both equations.",
    );
  },
  (i) => {
    const d = at(studentLines(), 2 * i + 1);
    const next = Math.max(...d.xs) + 1 + (i % 4);
    const [mine, tool] = [d.slope * next + d.start, d.m * next + d.b];
    const gap = Math.abs(mine - tool);
    const toward = tool > mine ? 1 : -1;
    const near = Math.max(0.5, Math.floor(gap / 3));
    const actual = i % 2 ? tool + toward * near : mine - toward * near;
    const [x, y] = context(d.m, i);
    return q(
      `The data give the ${x} (x) and the ${y} (y). A student selects two data points and gets the line of fit y = ${line(d.slope, d.start)}. A calculator gives the regression line y = ${line(d.m, d.b)}. A new observation is (${next}, ${num(actual)}). Use both models to predict y at x = ${next}. Compare the predictions with the new observation.`,
      [
        ["Prediction of the student line", mine],
        ["Prediction of the regression line", tool],
        oneOf(
          "Model with the prediction closer to the new observation",
          i % 2 ? "Regression line" : "Student line",
          ["Student line", "Regression line", "Both are equally close"],
        ),
        ["Distance from the closer prediction to the observed value", near],
      ],
      "Substitute the new x in both equations. Find the distance between each prediction and the observed value.",
    );
  },
  (i) => {
    const d = at(studentLines(), 3 * i + 2);
    const lines: [number, number][] =
      i % 2
        ? [
            [d.m, d.b],
            [d.slope, d.start],
          ]
        : [
            [d.slope, d.start],
            [d.m, d.b],
          ];
    const squares = lines.map(([m, b]) => sumOf(d.xs.map((x, k) => (d.ys[k] - (m * x + b)) ** 2)));
    return q(
      `The data are ${points(zip(d.xs, d.ys))}. Line P is y = ${line(...lines[0])}. Line Q is y = ${line(...lines[1])}. One line is the regression line. The other line goes through two points that a student selected. Calculate the sum of the squared residuals for each line. Then identify the regression line.`,
      [
        ["Sum of the squared residuals for line P", squares[0]],
        ["Sum of the squared residuals for line Q", squares[1]],
        oneOf("Regression line", i % 2 ? "Line P" : "Line Q", [
          "Line P",
          "Line Q",
          "The sums do not show it",
        ]),
      ],
      "For each point, find observed value minus predicted value. Square each result and add the squares. Regression makes this sum as small as possible.",
    );
  },
  (i) => {
    const d = at(studentLines(), 5 * i + 3);
    const next = Math.max(...d.xs) + 2 + (i % 3);
    const rows = [0, 4, 9].map((k) => at(METHODS, i + k));
    return q(
      `A student selects two points and gets the line of fit y = ${line(d.slope, d.start)}. Technology gives the regression line y = ${line(d.m, d.b)} for the same data. Compare the predictions of the two lines. Then decide which lines each statement describes.`,
      [
        [
          `Prediction of the student line minus prediction of the regression line at x = ${next}`,
          d.slope * next + d.start - (d.m * next + d.b),
        ],
        ...rows.map(([text, k]): Field => oneOf(text, LINES[k], LINES)),
      ],
      "Both methods give a linear model. Think about who selects the points and which points the method uses.",
    );
  },
);

const STRENGTH_RULE =
  "Use these labels: strong if r is 0.8 or more away from 0, moderate if it is from 0.5 to 0.79 away from 0, and weak if it is less than 0.5 away from 0.";
const STRENGTHS = ["Strong", "Moderate", "Weak"];
const strengthOf = (r: number) => STRENGTHS[Math.abs(r) >= 0.8 ? 0 : Math.abs(r) >= 0.5 ? 1 : 2];
/** People or things, x, y, and the sign of r that is usual for them. */
const R_CONTEXTS: [string, string, string, 1 | -1][] = [
  ["students", "daily screen time", "sleep time", -1],
  ["students", "study time", "test score", 1],
  ["cars", "age", "price", -1],
  ["adults", "daily number of steps", "resting heart rate", -1],
  ["trees", "trunk width", "height", 1],
  ["homes", "floor area", "price", 1],
  ["runners", "training distance", "race time", -1],
  ["shops", "number of advertisements", "number of customers", 1],
  ["cities", "distance from the equator", "mean temperature", -1],
  ["athletes", "leg strength", "jump height", 1],
  ["students", "number of missed classes", "final score", -1],
  ["restaurants", "number of tables", "daily income", 1],
  ["phones", "time of use", "battery charge", -1],
];
const R_VALUES = [0.91, 0.62, 0.34, 0.85, 0.57, 0.21, 0.96, 0.73, 0.42, 0.88, 0.66, 0.28];
const correlationMeaning = rotate(
  (i) => {
    const [who, x, y, d] = at(R_CONTEXTS, i);
    const r = d * at(R_VALUES, i);
    const size = num(Math.abs(r));
    const tends = (up: boolean) =>
      `${capital(who)} with a larger ${x} tend to have a ${up ? "larger" : "smaller"} ${y}`;
    return q(
      `A study of ${who} compares the ${x} and the ${y}. The correlation coefficient is r = ${num(r)}. What does this value mean? ${STRENGTH_RULE}`,
      [
        pick(
          "Meaning of r",
          tends(d > 0),
          [
            tends(d < 0),
            `If the ${x} increases by 1, the ${y} changes by ${size}`,
            `The relationship is true for ${Math.round(Math.abs(r) * 100)}% of the ${who}`,
          ],
          i,
        ),
        oneOf("Strength of the linear relationship", strengthOf(r), STRENGTHS),
      ],
      "The sign of r gives the direction. The distance of r from 0 gives the strength. The value of r is not a slope and not a percentage.",
    );
  },
  (i) => {
    const rows = [0, 4, 9].map((k, j) => ({
      c: at(R_CONTEXTS, i + k),
      size: at([0.93, 0.58, 0.31, 0.84, 0.69, 0.17, 0.89, 0.44], 3 * i + 5 * j),
    }));
    const values = rows.map(({ c, size }) => c[3] * size);
    const sizes = rows.map(({ size }) => size);
    const best = sizes.indexOf(Math.max(...sizes));
    const least = sizes.indexOf(Math.min(...sizes));
    const asked = rows[(i + 1) % 3].c;
    const names = ["Study A", "Study B", "Study C"];
    return q(
      `Three studies give these correlation coefficients. ${rows.map(({ c }, j) => `${names[j]} (${c[0]}): ${c[1]} and ${c[2]}, r = ${num(values[j])}.`).join(" ")} Compare the direction and the strength of the relationships.`,
      [
        oneOf("Study with the strongest linear relationship", names[best], names),
        oneOf("Study with the weakest linear relationship", names[least], names),
        oneOf(
          `${names[(i + 1) % 3]}: when the ${asked[1]} is larger, the ${asked[2]} tends to be`,
          asked[3] > 0 ? "Larger" : "Smaller",
          ["Larger", "Smaller", "The same"],
        ),
      ],
      "For the strength, compare the distances of the values from 0 and ignore the signs. For the direction, look only at the sign.",
    );
  },
  (i) => {
    const [who, x, y, d] = at(R_CONTEXTS, i + 6);
    const r = d * at(R_VALUES, i + 3);
    const size = num(Math.abs(r));
    const kind = i % 4;
    const errors = [
      "It uses r as a slope",
      "It uses r as a percentage of cases",
      "It has the wrong direction",
      "It has no error",
    ];
    const move = (up: boolean) => (up ? "larger" : "smaller");
    const statement = [
      `When the ${x} increases by 1 unit, the ${y} ${d > 0 ? "increases" : "decreases"} by ${size} units.`,
      `The relationship is true for ${Math.round(Math.abs(r) * 100)}% of the ${who}.`,
      `A larger ${x} tends to go together with a ${move(d < 0)} ${y}.`,
      `A larger ${x} tends to go together with a ${move(d > 0)} ${y}.`,
    ][kind];
    return q(
      `For a group of ${who}, the correlation coefficient of the ${x} and the ${y} is r = ${num(r)}. A student says: “${statement}” Check this interpretation. ${STRENGTH_RULE}`,
      [
        oneOf("Error in the interpretation", errors[kind], errors),
        oneOf("Strength of the linear relationship", strengthOf(r), STRENGTHS),
      ],
      "Ask what r can tell you: only the direction and the strength of a linear relationship. Compare the statement with the sign of r.",
    );
  },
  (i) => {
    const [who, x, y, d] = at(R_CONTEXTS, i + 3);
    const [s1, s2] = at(
      [
        [0.41, 0.86],
        [0.92, 0.55],
        [0.67, -0.67],
        [0.83, 0.94],
        [0.72, 0.29],
        [0.36, -0.36],
        [0.58, 0.81],
        [0.95, 0.64],
      ],
      i,
    );
    const [r1, r2] = [d * s1, d * s2];
    const change = Math.abs(s2) === s1 ? 2 : Math.abs(s2) > s1 ? 0 : 1;
    const options = ["It became stronger", "It became weaker", "It stayed equally strong"];
    const directions = [
      `A larger ${x} tends to go with a larger ${y}`,
      `A larger ${x} tends to go with a smaller ${y}`,
      "There is no linear trend",
    ];
    return q(
      `Two surveys of ${who} compare the ${x} and the ${y}. The first survey gives r = ${num(r1)}. The second survey gives r = ${num(r2)}. Describe the change from the first survey to the second one. ${STRENGTH_RULE}`,
      [
        oneOf("Strength of the linear relationship: what changed?", options[change], options),
        oneOf("Direction in the second survey", directions[r2 > 0 ? 0 : 1], directions),
        oneOf("Label for the strength in the second survey", strengthOf(r2), STRENGTHS),
      ],
      "Compare the distances of the two values from 0. Then use the sign of the second value to describe the direction.",
    );
  },
);

/** Slope, y-intercept, order of the terms. */
const modelRows: [number, number, boolean][] = [
  [1.43, -4.2, false],
  [-0.8, 12, true],
  [5.6, 31, true],
  [-2.75, 40, false],
  [0.09, 6.5, true],
  [-12.4, 230, false],
  [3.2, -17, false],
  [-0.35, 8.1, true],
  [18, 95, false],
  [-1.6, -3.4, true],
  [0.72, 2.9, false],
  [-7.1, 64, true],
  [2.05, 14, true],
  [-0.62, 19, false],
  [4.4, 3.5, true],
];
const modelText = ([m, b, constantFirst]: [number, number, boolean]) =>
  constantFirst ? `${num(b)}${signed(m)}x` : line(m, b);
const CLOSE = [
  "Close to 1, but not more than 1",
  "Close to −1, but not less than −1",
  "Close to 0",
  "More than 1",
];
const FIT_WORDS = [
  "The points are very close to the line.",
  "The points are far from the line on both sides. The line explains almost none of the change in y.",
];
const relateFit = rotate(
  (i) => {
    const row = at(modelRows, i);
    const loose = i % 3 === 2;
    const s = Math.sign(row[0]);
    const size = 0.93 + 0.01 * (i % 6);
    const low = 0.06 + 0.02 * (i % 5);
    const key = round(s * (loose ? low : size), 2);
    const others = [round(-key, 2), round(s * (loose ? size : low), 2), round(s * (size + 0.4), 2)];
    return q(
      `The regression equation y = ${modelText(row)} models a data set. ${FIT_WORDS[loose ? 1 : 0]} Find the slope of the line. Then choose the value that can be the correlation coefficient r.`,
      [["Slope", row[0]], pick("Possible value of r", num(key), others.map(num), i)],
      "The sign of r is the same as the sign of the slope. The distance of r from 0 depends on the fit. The size of the slope does not give r.",
    );
  },
  (i) => {
    const m = [2, -3, 0.5, -1, 4, -2.5, 1.5, -6][i % 8];
    const b = m > 0 ? 5 + (i % 6) : 50 + (i % 6);
    const xs = at(inputSets, i + 1);
    const exact = xs.map((x) => m * x + b);
    const moved = exact.map((y, k) =>
      k === 1 ? y + (xs.length > 5 && xs[xs.length - 1] > 8 ? 2 : 1) * Math.abs(m) : y,
    );
    const r = round(fit(xs, moved).r);
    return q(
      `Data set A is ${points(zip(xs, exact))}. All its points are exactly on one line. Data set B is ${points(zip(xs, moved))}. It is the same, but one point is moved a little. Find r for data set A without a calculator. Then choose the value of r for data set B.`,
      [
        ["r for data set A", Math.sign(m)],
        pick(
          "r for data set B",
          num(r),
          [num(-r), num(round(Math.sign(m) * 0.14)), num(Math.sign(m))],
          i + 1,
        ),
      ],
      "Look at the direction of the points to find the sign. The value 1 or −1 is possible only when all points are on one line.",
    );
  },
  (i) => {
    const sizes = [0.98, 0.71, 0.15];
    const order = [
      [0, 1, 2],
      [2, 0, 1],
      [1, 2, 0],
      [0, 2, 1],
      [2, 1, 0],
      [1, 0, 2],
    ][i % 6];
    const rows = [0, 3, 7].map((k) => at(modelRows, i + k));
    const words = [
      "very close to the line",
      "at a medium distance from the line",
      "very far from the line",
    ];
    const keys = order.map((k, j) => num(Math.sign(rows[j][0]) * sizes[k]));
    const bank = sizes.flatMap((s) => [num(s), num(-s)]);
    return q(
      `Three data sets have the same spread of y-values. Each one has a regression line. ${rows.map((row, j) => `Data set ${"ABC"[j]}: y = ${modelText(row)}, and the points are ${words[order[j]]}.`).join(" ")} Match each data set with its correlation coefficient r.`,
      keys.map((key, j) => oneOf(`r for data set ${"ABC"[j]}`, key, bank)),
      "Use the sign of each slope to find the sign of r. Then use the distance of the points from the line. A steep line does not always have a large r.",
    );
  },
  (i) => {
    const [first, second] = [at(modelRows, i), at(modelRows, 4 * i + 4)];
    const loose = [i % 4 === 1 || i % 4 === 2, i % 4 === 0 || i % 4 === 2];
    const closeTo = (row: [number, number, boolean], far: boolean) =>
      CLOSE[far ? 2 : row[0] > 0 ? 0 : 1];
    const answer = loose[0] === loose[1] ? 2 : loose[0] ? 1 : 0;
    const options = [
      "Model A",
      "Model B",
      "The equations and the fit do not show a clear difference",
    ];
    return q(
      `Model A is y = ${modelText(first)}. ${FIT_WORDS[loose[0] ? 1 : 0]} Model B is y = ${modelText(second)}. ${FIT_WORDS[loose[1] ? 1 : 0]} What restrictions are there on the correlation coefficient r of each model?`,
      [
        oneOf("r of model A", closeTo(first, loose[0]), CLOSE),
        oneOf("r of model B", closeTo(second, loose[1]), CLOSE),
        oneOf("Model whose r is farther from 0", options[answer], options),
      ],
      "The value of r is always from −1 to 1. The slope gives only its sign. The quality of the fit gives its distance from 0.",
    );
  },
);

const DIRECTION_STRENGTH = [
  "Strong and positive",
  "Strong and negative",
  "Weak and positive",
  "Weak and negative",
];
const bestFit = (i: number): Question => {
  const kind = [0, 1, 2, 1, 0, 3][i % 6];
  const s = at([strongUp, strongDown, weakUp, weakDown][kind](), i);
  const [x, y] = context(s.r, i + Math.floor(i / 6));
  const first = 2007 + (i % 8);
  const pairs = zip(s.xs, s.ys);
  const data = [
    `The data are ${points(pairs)}. Here, x is the ${x} and y is the ${y}.`,
    `The list shows a yearly value of a club. ${pairs.map(([a, b]) => `${first + a}: ${num(b)}`).join("; ")}. Let x be the number of years since ${first}. Let y be the value.`,
    `A table gives the ${x} (x) and the ${y} (y). Values of x: ${listed(s.xs)}. Values of y in the same order: ${listed(s.ys)}.`,
    `The points of a scatter plot are ${points([...pairs].reverse())}. Here, x is the ${x} and y is the ${y}.`,
  ][i % 4];
  const years = i % 4 === 1;
  const tends = [true, false].map((up) =>
    years
      ? `The values tend to ${up ? "increase" : "decrease"} with time`
      : `When x is larger, y tends to be ${up ? "larger" : "smaller"}`,
  );
  return q(
    `${data} Find the best-fit line y = ax + b and the correlation coefficient r. ${TOOL} Then interpret r. Here, a relationship is strong if r is 0.8 or more away from 0. It is weak if r is less than 0.5 away from 0.`,
    [
      ["a, to the nearest hundredth", round(s.a)],
      ["b, to the nearest hundredth", round(s.b)],
      [R_LABEL, round(s.r)],
      oneOf("Strength and direction", DIRECTION_STRENGTH[kind], DIRECTION_STRENGTH),
      oneOf("Meaning of the sign of r", tends[s.r > 0 ? 0 : 1], [...tends, "There is no trend"]),
    ],
    "Enter x and y in two lists. Use linear regression to get a, b and r. Use the sign of r for the direction and its distance from 0 for the strength.",
  );
};

// ---------- 142: constraints on regression models ----------

const VALUE_KINDS = [
  "A percentage: decimals are possible, from 0 to 100",
  "A count: only whole numbers, not less than 0",
  "A measurement: decimals are possible, not less than 0",
];
/** Situation, y with its unit, x, slope, y-intercept, largest possible y, kind of y. */
type Limited = [string, string, string, number, number, number, 0 | 1 | 2];
const limited: Limited[] = [
  [
    "A school records the percentage of students who meet all fitness standards.",
    "percent",
    "years after 2011",
    3.2,
    61,
    100,
    0,
  ],
  [
    "A theater has 480 seats. It records the number of sold seats for each show.",
    "seats",
    "shows after the first show",
    23.5,
    212,
    480,
    1,
  ],
  [
    "A scientist measures the thickness of the ice on a lake in centimeters.",
    "centimeters",
    "days after 1 March",
    -2.4,
    34,
    Infinity,
    2,
  ],
  [
    "A student records the charge of a phone battery in percent.",
    "percent",
    "hours after the first reading",
    -7.3,
    96,
    100,
    0,
  ],
  [
    "A shop records the number of old books that remain in a sale.",
    "books",
    "days after the start",
    -28.6,
    342,
    Infinity,
    1,
  ],
  [
    "A tank holds at most 600 liters. A worker measures the water in the tank in liters.",
    "liters",
    "minutes after the start",
    42.5,
    148,
    600,
    2,
  ],
  [
    "A report gives the percentage of homes with a fast internet connection.",
    "percent",
    "years after 2015",
    4.6,
    52,
    100,
    0,
  ],
  [
    "A camp has places for 250 children. It records the number of children.",
    "children",
    "years after 2012",
    14.4,
    96,
    250,
    1,
  ],
  [
    "A student measures the length of a candle in centimeters while it burns.",
    "centimeters",
    "hours after the start",
    -1.7,
    22,
    Infinity,
    2,
  ],
  [
    "A report gives the percentage of homes that have a landline phone.",
    "percent",
    "years after 2010",
    -4.7,
    63,
    100,
    0,
  ],
  [
    "A city records the number of empty places in a car park.",
    "places",
    "hours after the car park opens",
    -31.3,
    215,
    Infinity,
    1,
  ],
];
const model = (i: number) => {
  const [text, unit, xName, m, start, top, kind] = at(limited, i);
  const b = start + (Math.floor(i / limited.length) % 5) * 1.5;
  const cross = m > 0 ? (top - b) / m : b / -m;
  return { text, unit, xName, m, b, top, kind, last: Math.floor(cross) };
};
const POSSIBLE = [
  "It is possible for this quantity",
  "It is too large for this situation",
  "It is less than 0, so it is impossible",
];
const judge = (value: number, top: number) => POSSIBLE[value < 0 ? 2 : value > top ? 1 : 0];
/** Situation, x, least x, greatest x, slope, y-intercept, y, data range. */
const inputLimits: [string, string, number, number, number, number, string, [number, number]][] = [
  [
    "A study compares the hours of light in one day with the growth of plants.",
    "hours of light in one day",
    0,
    24,
    0.6,
    2,
    "growth in millimeters",
    [4, 16],
  ],
  [
    "A teacher compares the number of correct answers in a test of 40 questions with the study time.",
    "number of correct answers",
    0,
    40,
    0.15,
    1,
    "study time in hours",
    [12, 35],
  ],
  [
    "A coach compares the number of training days in one week with the number of push-ups.",
    "training days in one week",
    0,
    7,
    4.5,
    11,
    "number of push-ups",
    [1, 5],
  ],
  [
    "A farmer compares the percentage of a field that gets water with the harvest.",
    "percentage of the field that gets water",
    0,
    100,
    0.35,
    12,
    "harvest in tonnes",
    [20, 80],
  ],
  [
    "A nurse compares the number of minutes of deep sleep in one hour with a memory score.",
    "minutes of deep sleep in one hour",
    0,
    60,
    0.8,
    21,
    "memory score",
    [10, 45],
  ],
  [
    "A scientist compares the pH of the soil with the harvest of a crop. The pH scale of the study goes from 0 to 14. This crop grows only from pH 5 to pH 8.",
    "pH at which the crop grows",
    5,
    8,
    12.5,
    -48,
    "harvest in bushels",
    [5.5, 7.5],
  ],
  [
    "A bus has 52 seats. No person can stand. A company compares the number of passengers with the fuel use.",
    "number of passengers",
    0,
    52,
    0.05,
    24,
    "fuel use in liters",
    [8, 40],
  ],
];
const constraints = rotate(
  (i) => {
    const s = model(i);
    const x0 = s.last + [-2, 2, 3][i % 3];
    const value = round(s.m * x0 + s.b, 4);
    return q(
      `${s.text} Let x be the number of ${s.xName}. The regression model is y = ${line(s.m, s.b)}. Predict y at x = ${x0}. Then decide if the prediction is possible.`,
      [
        [`Prediction at x = ${x0} (${s.unit})`, value],
        oneOf(
          `Judgment of the prediction ${s.kind === 1 ? "(before you round it)" : ""}`.trim(),
          judge(value, s.top),
          POSSIBLE,
        ),
        oneOf("Values that y can have in this situation", VALUE_KINDS[s.kind], VALUE_KINDS),
      ],
      "Substitute x in the equation. Then think about the smallest and the largest value that the real quantity can have.",
    );
  },
  (i) => {
    const s = model(i + 4);
    return q(
      `${s.text} Let x be the number of ${s.xName}. The regression model is y = ${line(s.m, s.b)}. The model cannot stay true for all values of x. Find the last whole number x for which its prediction is possible${s.kind === 1 ? " (before you round it)" : ""}.`,
      [
        ["Last whole number x with a possible prediction", s.last],
        [`Prediction for the next whole number x (${s.unit})`, round(s.m * (s.last + 1) + s.b, 4)],
        oneOf("Values that y can have in this situation", VALUE_KINDS[s.kind], VALUE_KINDS),
      ],
      "Find the limit for y: the largest or the smallest possible value. Find the x where the model reaches this limit. Then check the whole numbers next to it.",
    );
  },
  (i) => {
    const [text, xName, low, high, m, b, yName, range] = at(inputLimits, i);
    const step = Math.floor(i / inputLimits.length);
    const start = b + step;
    // The impossible input is above the greatest value or below the least value.
    const bad = i % 3 === 1 ? low - 1 - (i % 2) : high + 1 + (i % 4);
    const within = high - 1 - (i % 2);
    const inputs = i % 2 ? [bad, within] : [within, bad];
    return q(
      `${text} The data go from x = ${num(range[0])} to x = ${num(range[1])}. The regression model is y = ${line(m, start)}. Here, x is the ${xName} and y is the ${yName}. Find the constraint on x. Then use the model only for an input that is possible: x = ${num(inputs[0])} or x = ${num(inputs[1])}.`,
      [
        ["Least possible x in this situation", low],
        ["Greatest possible x in this situation", high],
        ["Prediction for the possible input", round(m * within + start, 4)],
      ],
      "Read what x measures. Ask for the smallest and the largest value that can occur. A calculator accepts each number, but the situation does not.",
    );
  },
  (i) => {
    const s = model(2 * i + 1);
    const kinds = [
      [-3, 2],
      [2, 4],
      [-3, -1],
    ][i % 3];
    const [x1, x2] = kinds.map((k) => s.last + k);
    const [v1, v2] = [x1, x2].map((x) => round(s.m * x + s.b, 4));
    const good = [v1, v2].map((v) => v >= 0 && v <= s.top);
    const options = [
      `Only the prediction for x = ${x1}`,
      `Only the prediction for x = ${x2}`,
      "Both predictions",
      "Neither prediction",
    ];
    return q(
      `${s.text} Let x be the number of ${s.xName}. The regression model is y = ${line(s.m, s.b)}. A student uses it for x = ${x1} and x = ${x2}. Check both predictions against the real situation.`,
      [
        [`Prediction at x = ${x1} (${s.unit})`, v1],
        [`Prediction at x = ${x2} (${s.unit})`, v2],
        oneOf(
          `Possible predictions${s.kind === 1 ? " (before you round them)" : ""}`,
          options[good[0] ? (good[1] ? 2 : 0) : good[1] ? 1 : 3],
          options,
        ),
        oneOf("Values that y can have in this situation", VALUE_KINDS[s.kind], VALUE_KINDS),
      ],
      "Calculate both predictions. Then compare each one with the smallest and the largest possible value of the real quantity.",
    );
  },
);

// ---------- 146 to 154: inverse functions ----------

/** Slope as a fraction, and a point (p, q) on the graph of the inverse. */
const conditions: [number, number, number, number][] = [
  [4, 1, 5, 2],
  [7, 1, 13, 1],
  [2, 3, 6, -3],
  [-3, 1, 9, 4],
  [5, 1, -10, 3],
  [-1, 2, 4, 6],
  [3, 4, -6, 5],
  [-4, 1, 6, -1],
  [6, 1, 15, -2],
  [-2, 5, 8, -7],
  [8, 1, -4, 3],
  [5, 2, 10, 1],
  [-5, 1, 7, 2],
  [1, 3, -2, 8],
  [-6, 1, -9, -5],
];
const inverseFields = (top: number, bottom: number, p: number, out: number): Field[] => [
  ["Slope m of f⁻¹", bottom / top],
  ["y-intercept b of f⁻¹", out - (p * bottom) / top],
];
const conditionOf = (i: number, shift: number): [number, number, number, number] => {
  const [top, bottom, p, out] = at(conditions, i + shift);
  return [top, bottom, p + (shift % 4), out + (shift % 3)];
};
const FORM = `Write the inverse in the form f⁻¹(x) = mx + b. Give exact values. ${FRACTION_NOTE}`;
const inverseFromConditions = rotate(
  (i) => {
    const [top, bottom, p, out] = conditionOf(i, 0);
    return q(
      `The function f is linear. The slope of f(x) is ${ratio(top, bottom)}, and f⁻¹(${num(p)}) = ${num(out)}. ${FORM}`,
      inverseFields(top, bottom, p, out),
      "First use the slope of f to find the slope of the inverse. The statement about f⁻¹ gives one point on its graph.",
    );
  },
  (i) => {
    const [top, bottom, p, out] = conditionOf(i, 5);
    return q(
      `The function f is linear. The slope of f(x) is ${ratio(top, bottom)}. The graph of f⁻¹(x) contains the point (${num(p)}, ${num(out)}). ${FORM}`,
      inverseFields(top, bottom, p, out),
      "Find the slope of the inverse from the slope of f. The given point is already on the graph of the inverse.",
    );
  },
  (i) => {
    const [top, bottom, p, out] = conditionOf(i, 10);
    return q(
      `The function f is linear. The slope of f(x) is ${ratio(top, bottom)}. The graph of f(x) contains the point (${num(out)}, ${num(p)}). ${FORM}`,
      inverseFields(top, bottom, p, out),
      "The given point is on the graph of f, not on the graph of the inverse. Find the matching point on the graph of the inverse first.",
    );
  },
  (i) => {
    const [top, bottom, p, out] = conditionOf(i, 7);
    const input = p + 2 * top;
    return q(
      `The function f is linear. The slope of f(x) is ${ratio(top, bottom)}, and f(${num(out)}) = ${num(p)}. ${FORM} Then find f⁻¹(${num(input)}).`,
      [...inverseFields(top, bottom, p, out), [`f⁻¹(${num(input)})`, out + 2 * bottom]],
      "The equation about f gives an input and an output of f. For the inverse, the output of f becomes the input.",
    );
  },
);

/** Slope, constant and input for f(x) = mx + b. The value f(input) is not 0. */
const notation: [number, number, number][] = [
  [4, -3, 2],
  [5, 10, -1],
  [-2, 6, 4],
  [3, 1, 3],
  [8, -5, 1],
  [-4, 2, -2],
  [2, 9, 3],
  [10, -20, 5],
  [-5, 15, 2],
  [6, 7, -3],
  [2, -7, 6],
  [-3, 8, 5],
  [4, 14, -2],
  [5, -9, 3],
  [-8, 4, 2],
];
const NOTATIONS = [
  "The input that gives this output",
  "1 divided by the output for this input",
  "The output for this input",
];
/** Rule text, slope, constant, x, y, value for the output of the function, value for the input. */
const costs: [string, string, string, number, number][] = [
  ["the cost in dollars of a taxi trip of x kilometers", "kilometers", "dollars", 2, 6],
  ["the price in dollars of x tickets with one fee", "tickets", "dollars", 8, 4],
  ["the height in centimeters of a plant after x weeks", "weeks", "centimeters", 5, 10],
  ["the time in minutes to paint x chairs", "chairs", "minutes", 20, 20],
];
const inverseNotation = rotate(
  (i) => {
    const [m, b, x] = at(notation, i);
    return q(
      `Let f(x) = ${line(m, b)}. Find f⁻¹(${num(x)}) and 1/f(${num(x)}). Give exact values. ${FRACTION_NOTE} Then explain the meaning of the two expressions.`,
      [
        [`f⁻¹(${num(x)})`, (x - b) / m],
        [`1/f(${num(x)})`, 1 / (m * x + b)],
        oneOf(
          i % 2 ? `Meaning of 1/f(${num(x)})` : `Meaning of f⁻¹(${num(x)})`,
          NOTATIONS[i % 2],
          NOTATIONS,
        ),
      ],
      "For the inverse, find the x that makes f(x) equal to the given number. For the reciprocal, find the output first and then divide 1 by it.",
    );
  },
  (i) => {
    const xs = [2, 4, 5, 8, 10];
    const c = i % 5;
    const ys = [
      [4, 5, 8, 10, 2],
      [5, 10, 4, 2, 8],
      [8, 2, 10, 5, 4],
      [10, 8, 4, 2, 5],
    ][i % 4];
    const x = xs[c];
    const name = "fgh"[i % 3];
    return q(
      `The table gives all values of a function ${name}. ${xs.map((v, k) => `${name}(${v}) = ${ys[k]}`).join(", ")}. Find each value for the number ${x}. ${FRACTION_NOTE}`,
      [
        [`${name}(${x})`, ys[c]],
        [`${name}⁻¹(${x})`, xs[ys.indexOf(x)]],
        [`1/${name}(${x})`, 1 / ys[c]],
      ],
      "The notation with −1 exchanges inputs and outputs. The fraction uses the normal output of the function in its denominator.",
    );
  },
  (i) => {
    // In each second question, the two values are equal at x = 1 or x = −1.
    const equal = i % 2 === 1;
    const [slope, constant, input] = at(notation, i + 4);
    const x = equal ? (i % 4 === 1 ? 1 : -1) : input;
    const m = equal ? 2 + (i % 9) : slope;
    const shifted = constant + (i % 4) + 1;
    const b = equal ? x - m * x : m * x + shifted === 0 ? shifted + 1 : shifted;
    const out = m * x + b;
    const inverse = (x - b) / m;
    const same = Math.abs(inverse - 1 / out) < 1e-9;
    const results = [
      "The two values are different, so the statement is false",
      "The two values are equal here, but one input does not prove the statement",
      "The two values are equal here, so the statement is true",
    ];
    return q(
      `A student says: “For f(x) = ${line(m, b)}, f⁻¹(x) is the reciprocal of f(x).” Test this statement at x = ${num(x)}. Give exact values. ${FRACTION_NOTE}`,
      [
        [`f⁻¹(${num(x)})`, inverse],
        [`1/f(${num(x)})`, 1 / out],
        oneOf("What does this test show?", results[same ? 1 : 0], results),
      ],
      "Find the output of f first and then its reciprocal. Find the inverse value separately. One example can disprove a general statement, but it cannot prove it.",
    );
  },
  (i) => {
    const [text, inUnit, outUnit, rate, fee] = at(costs, i);
    const m = rate + (i % 5);
    const b = fee + 2 * (i % 3);
    const n = 3 + (i % 7);
    const total = m * n + b;
    const ask = i % 3;
    const meanings = [
      `The number of ${inUnit} for ${total} ${outUnit}`,
      `The number of ${outUnit} for ${total} ${inUnit}`,
      `1 divided by the number of ${outUnit} for ${total} ${inUnit}`,
    ];
    const names = [`C⁻¹(${total})`, `C(${total})`, `1/C(${total})`];
    return q(
      `Let C(x) = ${line(m, b)} be ${text}. Compare the expressions C⁻¹(${total}), C(${total}) and 1/C(${total}). ${FRACTION_NOTE}`,
      [
        [`C⁻¹(${total})`, n],
        [`C(${total})`, m * total + b],
        [`1/C(${total})`, 1 / (m * total + b)],
        oneOf(`Meaning of ${names[ask]}`, meanings[ask], meanings),
      ],
      "In C(x), the number in parentheses is an input. In the inverse, it is an output of C. A reciprocal is 1 divided by a value.",
    );
  },
);

const PROOF = [
  "The functions are inverses",
  "The functions are not inverses",
  "There is not enough information",
];
const ALWAYS = ["Always true", "Sometimes true", "Never true"];
const evidenceClaims: [string, number][] = [
  ["If f(a) = b and g(b) = a, then f and g are inverse functions", 1],
  ["If f and g are inverse functions and f(a) = b, then g(b) = a", 0],
  ["If f(a) = b and g(b) is not equal to a, then f and g are inverse functions", 2],
  ["If the graph of f contains (a, b) and the graph of g contains (b, a), they are inverses", 1],
  ["If g(f(x)) = x and f(g(x)) = x for all inputs in the domains, f and g are inverses", 0],
  ["If f and g are inverses, one point (a, b) of f has no matching point (b, a) on g", 2],
  ["If three points of f have reversed points on g, then f and g are inverse functions", 1],
  ["If (a, b) is on the graph of f, then (b, a) is on the graph of the inverse of f", 0],
  ["If one point (a, b) of f has no reversed point (b, a) on g, then f and g are inverses", 2],
  ["If g(5) = 2 and f(2) = 5, then f and g are inverse functions", 1],
  ["If f(1) = 4 and g(4) = 3, then f and g are inverse functions", 2],
];
const pointEvidence = rotate(
  (i) => {
    // The rules agree at x = a. In each second question, they are inverses.
    const m = [2, 3, 4, 5, 2, -2, 3][i % 7];
    const a = [3, 2, -1, 4, 1][i % 5];
    const constant = [1, -4, 3, -2, 7, 5, 6, -1][i % 8];
    // A pair with two equal numbers does not show the reversal.
    const b = m * a + constant === a ? constant + 2 : constant;
    const fa = m * a + b;
    const inverse = i % 2 === 1;
    // Without an inverse, g has slope 1 and still passes through (f(a), a).
    const other = a + 2 + (i % 3);
    const fc = m * other + b;
    const text = inverse ? `(x${signed(-b)})/${num(m)}` : line(1, a - fa);
    return q(
      `Let f(x) = ${line(m, b)} and g(x) = ${text}. A student finds f(${num(a)}) = ${num(fa)} and g(${num(fa)}) = ${num(a)}. The student says that this one pair proves that the functions are inverses. Test another input: x = ${num(other)}.`,
      [
        [`f(${num(other)})`, fc],
        [`g(f(${num(other)}))`, inverse ? other : fc + a - fa],
        oneOf(
          "What does the new test show?",
          inverse
            ? "It agrees with inverses, but it is not a complete proof"
            : "It proves that the functions are not inverses",
          [
            "It agrees with inverses, but it is not a complete proof",
            "It proves that the functions are not inverses",
            "It proves that the functions are inverses",
          ],
        ),
      ],
      "Find f at the new input. Put the result into g. Inverse functions must return the original input for each input, not only for one.",
    );
  },
  (i) => {
    const xs = [1, 2, 3, 4].map((x) => x * (1 + (i % 3)) - (i % 4));
    const ys = [
      [7, 12, 15, 20],
      [9, 4, 1, -6],
      [-3, 8, 5, 11],
    ][i % 3].map((y) => y + i);
    const kind = [0, 1, 2, 1, 0, 2][i % 6];
    const wrong = 1 + (i % 3);
    const back = ys.map((y, k): Point => [y, kind === 1 && k === wrong ? xs[k] + 1 : xs[k]]);
    const shown = kind === 2 ? 3 : 4;
    const known = kind === 2 ? "some of the pairs" : "all pairs";
    return q(
      `The sets give ${known} of two functions. f: {${points(zip(xs, ys).slice(0, shown))}}. g: {${points([...back.slice(0, shown)].reverse())}}. ${kind === 2 ? "Both functions also have other pairs that you cannot see. " : ""}Compare each pair of f with the pairs of g. Decide if the functions are inverses.`,
      [
        ["Number of shown pairs of f that have the reversed pair in g", kind === 1 ? 3 : shown],
        [`g(${num(ys[wrong % shown])})`, back[wrong % shown][1]],
        oneOf("Conclusion", PROOF[kind], PROOF),
      ],
      "Reverse each pair of f and look for it in g. Then ask if you see all pairs of the functions or only a part of them.",
    );
  },
  (i) => {
    const rows = [0, 4, 8].map((k) => at(evidenceClaims, i + k));
    const f = 2 + (i % 5);
    const c = 3 + (i % 4);
    const n = 8 + (i % 7);
    return q(
      `Decide if each statement is always, sometimes or never true for functions f and g. Then use this example: f(x) = ${f}x and g(x) = x − ${(f - 1) * c}. Here, f(${c}) = ${f * c} and g(${f * c}) = ${c}. Calculate g(f(${n})).`,
      [
        ...rows.map(([text, k]) => oneOf(text, ALWAYS[k], ALWAYS)),
        [`Example: g(f(${n}))`, f * n - (f - 1) * c],
      ],
      "One matching pair can occur for functions that are not inverses. One pair that does not match is enough to show that they are not inverses.",
    );
  },
  (i) => {
    // Both functions are linear. Two reversed points fix the line of the inverse.
    const m = [2, -3, 4, 5, -2][i % 5];
    const b = [3, 8, -5, 6, -1, 10, -7][i % 7];
    const [x1, x2] = [1 + (i % 3), 5 + (i % 4)];
    const kind = i % 3;
    const [y1, y2] = [m * x1 + b, m * x2 + b];
    const facts = [
      `g(${num(y1)}) = ${x1} and g(${num(y2)}) = ${x2}`,
      `g(${num(y1)}) = ${x1} and g(${num(y2)}) = ${x2 + 1}`,
      `g(${num(y1)}) = ${x1}. No other value of g is given`,
    ][kind];
    return q(
      `The functions f and g are linear, and f(x) = ${line(m, b)}. You know that ${facts}. Two points fix a line. Use the values of f to decide if g is the inverse of f.`,
      [
        [`f(${x1})`, y1],
        [`f(${x2})`, y2],
        [`Value that the inverse of f must have at ${num(y2)}`, x2],
        oneOf("Conclusion", PROOF[kind], PROOF),
      ],
      "Find two points on the graph of f and reverse them. Compare them with the known points of g. One point is on many lines.",
    );
  },
);

const tableRows = (i: number) => {
  const start = [1, -4, 0, -9, 3, -2, 5][i % 7];
  const step = [1, 2, 3, 1, 2][i % 5];
  const first = [8, -1, 13, 2, -7, 20, 5, -12][i % 8];
  const change = [-2, 3, 4, -3, 1.5, 6][i % 6];
  const xs = [0, 1, 2, 3, 4].map((k) => start + step * k);
  return { xs, ys: xs.map((_, k) => first + change * k) };
};
const row = (name: string, list: (number | string)[]) =>
  `${name}: ${list.map((v) => (typeof v === "number" ? num(v) : v)).join(", ")}`;
const inverseTables = rotate(
  (i) => {
    const { xs, ys } = tableRows(i);
    const order = [0, 1, 2, 3, 4].map((k) => (2 * k + i) % 5);
    const inputs = order.map((k) => ys[k]);
    return q(
      `A table gives a relation. ${row("x", xs)}. ${row("y", ys)}. Make the table of the inverse relation. Its first row is ${row("x", inputs)}. Find the values A, B, C, D and E of its second row, in this order.`,
      order.map((k, j): Field => ["ABCDE"[j], xs[k]]),
      "Each column of the first table is one pair. Reverse each pair. Then find the pair for each value in the new first row.",
    );
  },
  (i) => {
    const { xs, ys } = tableRows(i + 9);
    const [g1, g2, g3] = [i % 5, (i + 1) % 5, (i + 3) % 5];
    const top = xs.map((v, k) => (k === g1 ? "A" : v));
    const bottom = ys.map((v, k) => (k === g2 ? "B" : v));
    const newTop = ys.map((v, k) => (k === g3 ? "C" : v));
    const newBottom = xs.map((v, k) => (k === g3 ? "D" : v));
    return q(
      `Table R. ${row("x", top)}. ${row("y", bottom)}. The table of the inverse relation has the columns in the same order. ${row("x", newTop)}. ${row("y", newBottom)}. Use both tables to find the missing values.`,
      [
        ["A", xs[g1]],
        ["B", ys[g2]],
        ["C", ys[g3]],
        ["D", xs[g3]],
      ],
      "The first row of one table is the second row of the other table. Find the matching column for each missing value.",
    );
  },
  (i) => {
    const base = [4, 7, -2, 9, 0, 12][i % 6] + (i % 4);
    const xs = [-3, -1, 2, 5, 6, 8].map((x) => x + (i % 5));
    const pattern = [
      [0, 1, 0, 2, 3, 1],
      [1, 0, 2, 0, 1, 3],
      [2, 3, 0, 1, 0, 2],
    ][i % 3];
    const ys = pattern.map((k) => base + 3 * k);
    const y0 = ys.find((y, k) => ys.indexOf(y) !== k) ?? ys[0];
    const matches = xs.filter((_, k) => ys[k] === y0);
    const single = pattern.findIndex((k) => pattern.filter((v) => v === k).length === 1);
    return q(
      `A table gives a relation. ${row("x", xs)}. ${row("y", ys)}. Write the table of the inverse relation. Two columns of the inverse have x = ${num(y0)}.`,
      [
        [`Smaller y in the inverse for x = ${num(y0)}`, Math.min(...matches)],
        [`Larger y in the inverse for x = ${num(y0)}`, Math.max(...matches)],
        [`y in the inverse for x = ${num(ys[single])}`, xs[single]],
        ["Number of pairs in the inverse relation", xs.length],
      ],
      "Exchange the two rows of the table. Then look for each required number in the new first row. The inverse keeps all pairs.",
    );
  },
  (i) => {
    const { xs, ys } = tableRows(i + 17);
    const good = (k: number) => `(${num(ys[k])}, ${num(xs[k])})`;
    const k = i % 5;
    const j = (i + 2) % 5;
    const n = (i + 3) % 5;
    return q(
      `A table gives a relation S. ${row("x", xs)}. ${row("y", ys)}. Find the inverse relation. Then answer the questions about its pairs.`,
      [
        pick(
          "Pair that is in the inverse relation",
          good(k),
          [
            `(${num(xs[k])}, ${num(ys[k])})`,
            `(${num(ys[k])}, ${num(xs[(k + 1) % 5])})`,
            `(${num(-xs[k])}, ${num(-ys[k])})`,
          ],
          i,
        ),
        [`Second coordinate of the inverse pair (${num(ys[j])}, ?)`, xs[j]],
        [`First coordinate of the inverse pair (?, ${num(xs[n])})`, ys[n]],
      ],
      "Read each column of the table as a pair (x, y). In the inverse relation, y is the first coordinate.",
    );
  },
);

/** Numerator and denominator of the slope, and constant. */
const linearRules: [number, number, number][] = [
  [1, 2, -3],
  [8, 1, -5],
  [-3, 1, 12],
  [3, 4, 9],
  [5, 1, 10],
  [-2, 1, 3],
  [2, 5, -16],
  [-1, 3, 4],
  [4, 1, -14],
  [-5, 2, 10],
  [6, 1, 21],
];
const rule = ([top, bottom, b]: [number, number, number]) => line(top, b, bottom);
const inverseRule = ([top, bottom, b]: [number, number, number], name = "f"): Field[] => [
  [`Slope m of ${name}⁻¹`, bottom / top],
  [`y-intercept b of ${name}⁻¹`, (-b * bottom) / top],
];
const relationSets: Point[][] = [
  [
    [-2, 5],
    [0, 1],
    [3, -5],
  ],
  [
    [-3, 2],
    [-1, 8],
    [1, 14],
    [3, 20],
  ],
  [
    [4, 6],
    [3, 1],
    [2, -4],
    [1, -9],
  ],
  [
    [5, -3],
    [2, -9],
    [-1, -15],
  ],
  [
    [-5, 13],
    [6, 10.8],
    [3, 11.4],
    [-10, 14],
  ],
  [
    [-1, 16],
    [-2, 12],
    [-3, 8],
    [-4, 4],
  ],
  [
    [-4, -49],
    [8, 35],
    [-1, -28],
    [4, 7],
  ],
];
const inverseWide = rotate(
  (i) => {
    const set = at(relationSets, i);
    const r = at(linearRules, i);
    const [s, t] = [set[i % set.length], set[(i + 1) % set.length]];
    return q(
      `a. Find the inverse of the relation {${points(set)}}. b. Find the inverse of f(x) = ${rule(r)} in the form f⁻¹(x) = mx + b. ${FRACTION_NOTE}`,
      [
        [`a. Second coordinate of the inverse pair (${num(s[1])}, ?)`, s[0]],
        [`a. First coordinate of the inverse pair (?, ${num(t[0])})`, t[1]],
        ...inverseRule(r).map(([l, k]): Field => [`b. ${l}`, k]),
      ],
      "In part a, reverse each pair. In part b, write y for f(x). Exchange x and y. Then solve for y.",
    );
  },
  (i) => {
    const { xs, ys } = tableRows(i + 4);
    const r = at(linearRules, i + 3);
    const [j, k] = [(i + 1) % 5, (i + 4) % 5];
    return q(
      `a. A table gives a relation. ${row("x", xs)}. ${row("y", ys)}. Find its inverse. b. Find the inverse of g(x) = ${rule(r)} in the form g⁻¹(x) = mx + b. ${FRACTION_NOTE}`,
      [
        [`a. y in the inverse for x = ${num(ys[j])}`, xs[j]],
        [`a. x in the inverse for y = ${num(xs[k])}`, ys[k]],
        ...inverseRule(r, "g").map(([l, key]): Field => [`b. ${l}`, key]),
      ],
      "In part a, exchange the two rows of the table. In part b, exchange x and y in the equation and solve for y.",
    );
  },
  (i) => {
    const r = at(linearRules, i + 6);
    const [top, bottom, b] = r;
    const k = 1 + (i % 2);
    const p: Point = [0, b];
    const end: Point = [bottom * k * 2, b + top * k * 2];
    return q(
      `The graph of a linear function f contains the points ${point(p)} and ${point(end)}. Reflect these points across the line y = x. Draw the graph of the inverse. Then write the inverse in the form f⁻¹(x) = mx + b. ${FRACTION_NOTE}`,
      [
        [`x-coordinate of the reflection of ${point(p)}`, b],
        [`y-coordinate of the reflection of ${point(end)}`, end[0]],
        ...inverseRule(r),
      ],
      "A reflection across y = x exchanges the two coordinates. Use the two reflected points to find the slope of the inverse.",
    );
  },
  (i) => {
    const [top, bottom, b] = at(linearRules, i + 8);
    const set = at(relationSets, i + 2);
    const s = set[(i + 2) % set.length];
    const m = 2 + (i % 5);
    const c = [3, -4, 7, -1, 5, -6][i % 6];
    const kind = i % 2;
    // Part b is c(x + d) or (mx + c)/n.
    const text = kind ? `${m}(x${signed(c)})` : `(${m}x${signed(c)})/${m + 1}`;
    const keys: [number, number] = kind ? [1 / m, -c] : [(m + 1) / m, -c / m];
    const x0 = bottom * (i % 2 ? 2 : -2);
    const y0 = b + (top * x0) / bottom;
    return q(
      `a. A relation contains the pair ${point(s)}. b. Find the inverse of f(x) = ${text} in the form f⁻¹(x) = mx + b. c. The graph of a function h contains the point (${num(x0)}, ${num(y0)}). ${FRACTION_NOTE}`,
      [
        [`a. Second coordinate of the inverse pair (${num(s[1])}, ?)`, s[0]],
        ["b. Slope m of f⁻¹", keys[0]],
        ["b. y-intercept b of f⁻¹", keys[1]],
        ["c. x-coordinate of the matching point on the graph of h⁻¹", y0],
        ["c. y-coordinate of the matching point on the graph of h⁻¹", x0],
      ],
      "An inverse exchanges the coordinates of each pair and each point. In part b, exchange x and y. Then undo the operations one after the other.",
    );
  },
);

/** Function text, input with unit, output with unit, slope, constant, two quantities that are not a variable. */
type Story = [string, string, string, string, string, number, number, [string, string]];
const stories: Story[] = [
  [
    "P",
    "the profit in dollars from x glasses of lemonade",
    "Number of glasses",
    "Profit in dollars",
    "dollars of profit",
    1.25,
    -15,
    ["Price of one glass in dollars", "Fixed cost in dollars"],
  ],
  [
    "C",
    "the cost in dollars of a season pass for x family members",
    "Number of family members",
    "Total cost in dollars",
    "dollars of cost",
    70,
    50,
    ["Cost for one more member in dollars", "Fixed fee in dollars"],
  ],
  [
    "V",
    "the volume in liters of the water in a tank after x minutes",
    "Time in minutes",
    "Volume in liters",
    "liters of water",
    12,
    30,
    ["Volume added in one minute in liters", "Volume at the start in liters"],
  ],
  [
    "H",
    "the height in centimeters of a plant after x weeks",
    "Time in weeks",
    "Height in centimeters",
    "centimeters of height",
    2.5,
    8,
    ["Growth in one week in centimeters", "Height at the start in centimeters"],
  ],
  [
    "B",
    "the charge in percent of a battery after x hours",
    "Time in hours",
    "Charge in percent",
    "percent of charge",
    -8,
    100,
    ["Charge lost in one hour in percent", "Charge at the start in percent"],
  ],
  [
    "W",
    "the pay in dollars for x hours of work",
    "Number of hours",
    "Pay in dollars",
    "dollars of pay",
    18,
    25,
    ["Pay for one hour in dollars", "Fixed payment in dollars"],
  ],
  [
    "D",
    "the distance in kilometers to the city after x minutes",
    "Time in minutes",
    "Distance to the city in kilometers",
    "kilometers of distance",
    -1.5,
    90,
    ["Speed in kilometers per minute", "Distance at the start in kilometers"],
  ],
  [
    "T",
    "the temperature in °C at a height of x kilometers",
    "Height in kilometers",
    "Temperature in °C",
    "°C",
    -6,
    21,
    ["Change of the temperature for each kilometer", "Temperature at the ground in °C"],
  ],
];
const storyValues = (i: number, x: number) => {
  const s = at(stories, i);
  const y = (input: number) => round(s[5] * input + s[6], 4);
  // Equal numbers would hide the exchange of input and output.
  const input = y(x) === x ? x + 1 : x;
  return { s, name: s[0], x: input, y: y(input) };
};
const inverseMeaning = rotate(
  (i) => {
    const { s, name, x, y } = storyValues(i, 4 + 2 * (i % 5) + (i >> 3));
    const options = [s[2], s[3], ...s[7]];
    return q(
      `${name}(x) = ${line(s[5], s[6])} gives ${s[1]}. The point (${x}, ${num(y)}) is on the graph of ${name}. Now use the inverse function ${name}⁻¹(x). Say what its input and its output represent.`,
      [
        pick(
          `In ${name}⁻¹(x), the input x represents`,
          s[3],
          options.filter((o) => o !== s[3]),
          i,
        ),
        pick(
          `${name}⁻¹(x) represents`,
          s[2],
          options.filter((o) => o !== s[2]),
          i + 2,
        ),
        [`${name}⁻¹(${num(y)})`, x],
      ],
      "Say first what goes into the original function and what comes out. The inverse exchanges these two roles.",
    );
  },
  (i) => {
    const { s, name, x, y } = storyValues(i + 3, 2 + 2 * (i % 4) + (i >> 2));
    const [inName, outName, outUnit] = [small(s[2]), small(s[3]), s[4]];
    const forms = [
      `${name}⁻¹(${num(y)}) = ${x}`,
      `${name}⁻¹(${x}) = ${num(y)}`,
      `${name}(${num(y)}) = ${x}`,
    ];
    return q(
      `${name}(x) gives ${s[1]}. You know that ${name}(${x}) = ${num(y)}. Write the same fact with the inverse function. Then explain it.`,
      [
        pick("The same fact with the inverse function", forms[0], forms.slice(1), i),
        ["Output of the inverse function in this fact", x],
        pick(
          `Question that ${name}⁻¹ answers`,
          `You know the ${outName}. What is the ${inName}?`,
          [
            `You know the ${inName}. What is the ${outName}?`,
            `What is 1 divided by the ${outName}?`,
          ],
          i + 1,
        ),
        oneOf(`Unit of the number ${num(y)} in this fact`, outUnit, [
          outUnit,
          unitOf(s[2]),
          "It has no unit",
        ]),
      ],
      "The number in parentheses after the inverse is an output of the original function. The result is an input of the original function.",
    );
  },
  (i) => {
    const s = at(stories, i + 5);
    const name = s[0];
    const xs = [0, 2, 4, 6, 8].map((x) => x + (i >> 3) + (i % 2));
    const ys = xs.map((x) => round(s[5] * x + s[6], 4));
    const [j, k, l] = [0, 1 + (i % 2), 3 + (i % 2)].map((step) => (i + step) % 5);
    const forward = i % 2 === 0;
    const both = [
      `${s[2]}: ${xs[j]}. ${s[3]}: ${num(ys[j])}`,
      `${s[2]}: ${num(ys[j])}. ${s[3]}: ${xs[j]}`,
      `${s[2]}: ${xs[k]}. ${s[3]}: ${num(ys[j])}`,
    ];
    return q(
      `${name}(x) gives ${s[1]}. A table shows ${row("x", xs)} and ${row(`${name}(x)`, ys)}. Use the table to find and explain values of the inverse function.`,
      [
        [`${name}⁻¹(${num(ys[l])})`, xs[l]],
        [`${name}⁻¹(${num(ys[k])})`, xs[k]],
        pick(`Correct pair for ${name}⁻¹(${num(ys[j])})`, both[0], both.slice(1), i),
        oneOf(forward ? `Input of ${name}⁻¹` : `Output of ${name}⁻¹`, forward ? s[3] : s[2], [
          s[2],
          s[3],
          s[7][0],
        ]),
      ],
      "Look for the input of the inverse in the row of the outputs. Then read the value in the other row of the same column.",
    );
  },
);
function unitOf(input: string) {
  const text = small(input);
  return text.startsWith("number of ") ? text.slice(10) : text.replace(/^(time|height) in /, "");
}

export const b26: SkillQuestions[] = [
  { id: id("write-equations-from-student-selected-fit-points"), make: selectedPoints },
  { id: id("assess-causal-interpretations-of-described-relationships"), make: assessCause },
  { id: id("critique-causal-conclusions-from-correlational-evidence"), make: critiqueCause },
  {
    id: id("distinguish-between-correlation-and-causation-in-real-world"),
    make: correlationOrCause,
  },
  { id: id("assess-linear-model-appropriateness-from-residual-plots"), make: appropriateness },
  { id: id("calculate-correlation-coefficients-with-technology"), make: correlationCoefficient },
  { id: id("compare-student-selected-lines-of-fit-with-regression-models"), make: compareLines },
  { id: id("construct-residual-plots"), make: residualPlots },
  { id: id("identify-contextual-constraints-on-regression-models"), make: constraints },
  {
    id: id("interpret-correlation-direction-and-strength-in-context"),
    make: correlationMeaning,
  },
  {
    id: id("relate-correlation-sign-and-magnitude-to-linear-model-fit"),
    make: relateFit,
  },
  { id: id("use-technology-to-calculate-the-equation-of-a-best-fit-line"), make: bestFit },
  {
    id: id("construct-inverse-linear-equations-from-slope-and-point-conditions"),
    make: inverseFromConditions,
  },
  {
    id: id("distinguish-inverse-function-notation-from-reciprocal-notation"),
    make: inverseNotation,
  },
  {
    id: id("evaluate-whether-point-evidence-proves-functions-are-inverses"),
    make: pointEvidence,
  },
  { id: id("find-inverse-relations-from-tables"), make: inverseTables },
  { id: id("find-the-inverse-of-a-relation-given-its-graph-table-or-set"), make: inverseWide },
  { id: id("interpret-inverse-function-inputs-and-outputs-in-context"), make: inverseMeaning },
];
