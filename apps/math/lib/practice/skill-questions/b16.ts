import { q, round, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;

const at = <T>(items: readonly T[], i: number): T => items[i % items.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
/** Shows a number with a real minus sign and commas for thousands. */
const show = (x: number, places = 0) =>
  x
    .toLocaleString("en-US", {
      minimumFractionDigits: places,
      maximumFractionDigits: Math.max(places, 4),
    })
    .replace("-", "−");
const list = (xs: readonly number[], places = 0) => xs.map((x) => show(x, places)).join(", ");
const total = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const sorted = (xs: readonly number[]) => [...xs].sort((a, b) => a - b);
const pick = (label: string, options: readonly string[], correct: string): Field => [
  label,
  correct,
  [...options].sort(),
];
const upper = (text: string) => text[0].toUpperCase() + text.slice(1);

/** Repeatable number source for one question. */
const source = (key: number) => {
  let state = (key + 1) * 2654435761;
  const next = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (low: number, high: number) => low + Math.floor(next() * (high - low + 1));
  const mix = <T>(items: readonly T[]) => {
    const out = [...items];
    for (let i = out.length - 1; i > 0; i--) {
      const j = int(0, i);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  return { int, mix };
};
type Source = ReturnType<typeof source>;
/** Makes values until they satisfy the condition. */
const until = <T>(key: number, make: (s: Source) => T, good: (value: T) => boolean): T => {
  const s = source(key);
  for (let tries = 0; tries < 20000; tries++) {
    const value = make(s);
    if (good(value)) return value;
  }
  throw new Error(`No question data for ${key}`);
};
const differ = (xs: readonly unknown[]) => new Set(xs).size === xs.length;

const median = (xs: readonly number[]) => {
  const s = sorted(xs);
  const h = Math.floor(s.length / 2);
  return round(s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2, 4);
};
/** Least value, first quartile, median, third quartile and greatest value. */
const five = (xs: readonly number[]) => {
  const s = sorted(xs);
  const h = Math.floor(s.length / 2);
  return [s[0], median(s.slice(0, h)), median(s), median(s.slice(-h)), s[s.length - 1]];
};
const HALVES = (n: number) =>
  n % 2
    ? "Use the median of each half for the quartiles. Do not include the median of the data in the two halves."
    : "Use the median of each half of the ordered data for the quartiles.";

/** [data, unit, least usual value, greatest usual value] */
const MEASURES: [string, string, number, number][] = [
  ["waiting times", "minutes", 4, 48],
  ["race times", "seconds", 52, 96],
  ["masses of dogs", "kilograms", 6, 45],
  ["ages of runners", "years", 14, 70],
  ["prices of shoes", "dollars", 25, 90],
  ["heart rates", "beats per minute", 62, 120],
  ["lengths of films", "minutes", 78, 150],
  ["test scores", "points", 48, 99],
  ["daily high temperatures", "°F", 55, 98],
  ["heights of plants", "centimeters", 9, 40],
  ["numbers of books on a shelf", "books", 12, 50],
  ["travel times", "minutes", 5, 60],
  ["prices of tickets", "dollars", 18, 75],
];

/** One dot for each data value. */
const dots = (first: number, counts: readonly number[]): Chart => ({
  kind: "scatter",
  points: counts.flatMap((count, j) =>
    Array.from({ length: count }, (_, k): [number, number] => [first + j, k + 1]),
  ),
  description: `Dot plot. There is one dot for each of these numbers: ${counts
    .flatMap((count, j) => Array<number>(count).fill(first + j))
    .join(", ")}.`,
});
/** The grid draws the bars from the first answers of the student. */
const studentBars = (n: number): Chart => ({
  kind: "histogram",
  points: Array.from({ length: n }, (_, j): [number, number] => [j + 1, 0]),
  description: "This grid shows the bars that you enter, from left to right.",
  inputStart: 0,
});
const gridNote = (first: string) =>
  `The grid below shows your bars as you enter the heights. Bar 1 is ${first}.`;

// ---------- 309: count data are discrete ----------

const DATA_TYPES = ["Discrete", "Continuous", "Categories (names, not numbers)"];
const [DISCRETE, CONTINUOUS, NAMES] = DATA_TYPES;
const TYPE_REASONS: Record<string, string> = {
  [DISCRETE]: "Each value is a count, so there are gaps between the possible values",
  [CONTINUOUS]: "Each value is a measurement, so all values in an interval are possible",
  [NAMES]: "Each entry is a name, so the entries have no number values",
};
const VARIABLES: Record<string, [string, string][]> = {
  [DISCRETE]: [
    ["prizes won each day", "37, 29, 53, 32"],
    ["goals in each game", "2, 0, 3, 1"],
    ["leaves on each plant", "14, 11, 17, 12"],
    ["books borrowed by each student", "4, 1, 2, 6"],
    ["passengers on each trip", "41, 36, 52, 29"],
    ["text messages sent each hour", "45, 12, 80, 33"],
    ["damaged bolts in each box", "0, 2, 1, 0"],
    ["storms in each month", "2, 0, 3, 1"],
    ["pets in each home", "1, 0, 4, 2"],
    ["cars at a light each minute", "9, 14, 7, 11"],
    ["eggs in each nest", "3, 5, 4, 3"],
  ],
  [CONTINUOUS]: [
    ["time to finish a race, to the nearest second", "412, 389, 405, 431"],
    ["height of each plant, to the nearest centimeter", "31, 28, 35, 30"],
    ["rain in each month in millimeters", "62, 48, 75, 51"],
    ["mass of each dog in kilograms", "4, 23, 17, 9"],
    ["fuel used on each trip in liters", "5.1, 3.9, 6.4, 4.7"],
    ["temperature at noon in °C", "18, 21, 19, 24"],
    ["length of each fish, to the nearest centimeter", "32, 21, 29, 38"],
    ["time until a battery is empty, in hours", "9, 14, 11, 8"],
    ["distance of each trip in kilometers", "12, 9, 15, 11"],
    ["width of each bolt in millimeters", "8.1, 7.9, 8.0, 8.2"],
    ["volume of water in each cup in milliliters", "240, 235, 251, 248"],
    ["speed of each car in kilometers per hour", "48, 52, 45, 61"],
    ["growth of each insect in millimeters", "1.1, 1.25, 1.3, 1.67"],
  ],
  [NAMES]: [
    ["color of each shirt", "white, black, white, blue"],
    ["kind of pet in each home", "cat, dog, dog, bird"],
    ["flavor of each cake", "lemon, plain, cocoa, lemon"],
    ["favorite sport of each student", "soccer, tennis, soccer, golf"],
    ["type of each film", "comedy, action, drama, action"],
    ["day of each visit", "Monday, Friday, Sunday, Friday"],
    ["month of each birthday", "May, July, May, March"],
  ],
};
const variable = (type: string, i: number) => at(VARIABLES[type], i);
/** [thing that is counted, how it comes, step between two next possible counts] */
const STEPS: [string, string, number][] = [
  ["eggs", "The shop sells eggs only in full boxes of 6 eggs", 6],
  ["visitors", "A museum counts the visitors one at a time", 1],
  ["batteries", "The shop sells batteries only in full packs of 4 batteries", 4],
  ["players", "A league accepts only full teams of 5 players", 5],
  ["chairs", "A school orders chairs only in full rows of 8 chairs", 8],
  ["tickets", "A theater sells tickets one at a time", 1],
  ["cans", "The shop sells cans only in full packs of 12 cans", 12],
  ["socks", "The shop sells socks only in full pairs", 2],
  ["stamps", "The office sells stamps only in full sheets of 10 stamps", 10],
  ["laps", "A coach counts only full laps, one at a time", 1],
  ["bottles", "A factory packs bottles only in full crates of 24 bottles", 24],
];
const TYPE_ORDERS = [
  [DISCRETE, CONTINUOUS, NAMES],
  [CONTINUOUS, DISCRETE, CONTINUOUS],
  [NAMES, CONTINUOUS, DISCRETE],
  [DISCRETE, NAMES, CONTINUOUS],
  [CONTINUOUS, NAMES, DISCRETE],
  [NAMES, DISCRETE, CONTINUOUS],
];
const NAMES_NOTE = "If the entries are names, select Categories.";

const countData = rotate(
  (i) => {
    const types = at(TYPE_ORDERS, i);
    const vars = types.map((type, j) => variable(type, i * 2 + j * 3));
    // The reason goes through the three types.
    const asked = at([0, 0, 0, 2, 1, 1], i);
    return q(
      `A club keeps three data sets. ${vars
        .map(([name, values], j) => `Set ${j + 1}, ${name}: ${values}.`)
        .join(" ")} Are the data discrete or continuous? ${NAMES_NOTE}`,
      [
        ...vars.map(([name], j) => pick(`Set ${j + 1}, ${name}`, DATA_TYPES, types[j])),
        pick(
          `Reason for your answer to set ${asked + 1}`,
          Object.values(TYPE_REASONS),
          TYPE_REASONS[types[asked]],
        ),
      ],
      "Ask how a person gets each value. Does the person count, measure or name something? A measurement can be rounded to a whole number.",
    );
  },
  (i) => {
    const [thing, how, step] = at(STEPS, i);
    const first = step * (3 + (i % 5));
    const spaces = 4 + ((i * 3) % 6);
    const last = first + step * spaces;
    const seen = first + step * (1 + (i % 3));
    const other = at([CONTINUOUS, NAMES, CONTINUOUS, DISCRETE], i);
    const [name, values] = variable(other, i + 4);
    return q(
      `${how}. Data set A is the number of ${thing} for each day. Data set B is the ${name}: ${values}. You make a dot plot of data set A on a number line. A dot can be only above a possible number of ${thing}. ${NAMES_NOTE}`,
      [
        ["Next possible number of " + thing + " after " + show(seen), seen + step],
        [`Possible dot positions from ${show(first)} to ${show(last)}, with both ends`, spaces + 1],
        pick("Type of data set B", DATA_TYPES, other),
      ],
      `Start at ${show(first)}. List the numbers of ${thing} that are possible. Then ask how a person gets a value of data set B.`,
    );
  },
  (i) => {
    const types = at(TYPE_ORDERS, i * 5 + 1);
    const vars = types.map((type, j) => variable(type, i * 3 + j * 4 + 1));
    // The wrong set goes through the types. If an order has no names, use its first set.
    const wrong = Math.max(
      0,
      types.indexOf(at([DISCRETE, NAMES, CONTINUOUS, DISCRETE, CONTINUOUS], i)),
    );
    const label = (type: string) => (type === NAMES ? "categories" : type.toLowerCase());
    const given = types.map((type, j) =>
      j === wrong ? (type === CONTINUOUS ? DISCRETE : CONTINUOUS) : type,
    );
    const names = [1, 2, 3].map((n) => `Set ${n}`);
    return q(
      `A student gives a type to three data sets. ${vars
        .map(
          ([name, values], j) =>
            `Set ${j + 1}, ${name}: ${values}. The student writes "${label(given[j])}".`,
        )
        .join(
          " ",
        )} One type is wrong. The type "categories" is for entries that are names. Find the error and correct it.`,
      [
        pick("Set with the wrong type", names, names[wrong]),
        pick("Correct type of this set", DATA_TYPES, types[wrong]),
        pick(
          "Reason for the correct type",
          Object.values(TYPE_REASONS),
          TYPE_REASONS[types[wrong]],
        ),
      ],
      "Test each set. A count can only have separate values. A measurement can have each value in an interval.",
    );
  },
);

// ---------- 311 and 321: categories ----------

/** [question, unit of the frequency, categories] */
const SURVEYS: [string, string, string[]][] = [
  ["Votes for a field trip", "votes", ["Zoo", "Museum", "Observatory", "State park", "Farm"]],
  ["Favorite type of movie", "students", ["Action", "Comedy", "Horror", "Drama", "Sci-fi"]],
  ["Pets of the students", "pets", ["Rabbit", "Dog", "Cat", "Bird", "Fish"]],
  ["Lunch orders", "orders", ["Pizza", "Salad", "Soup", "Pasta", "Tacos"]],
  ["Way to travel to school", "students", ["Bus", "Car", "Walk", "Bike", "Train"]],
  ["Fruit sold at a market", "bags", ["Apples", "Pears", "Plums", "Grapes", "Kiwis"]],
  ["Votes for a team name", "votes", ["Lions", "Hawks", "Bears", "Wolves", "Sharks"]],
  ["Books sold", "books", ["Novel", "Science", "Art", "History", "Travel"]],
  ["Instruments in a band", "players", ["Flute", "Drum", "Trumpet", "Violin", "Guitar"]],
  ["Shirts sold", "shirts", ["Red", "Blue", "Green", "Black", "White"]],
  ["Winter sports of the members", "members", ["Hockey", "Skiing", "Skating", "Curling", "Luge"]],
  ["Drinks sold", "drinks", ["Tea", "Coffee", "Juice", "Milk", "Water"]],
  ["Trees in a park", "trees", ["Oak", "Maple", "Pine", "Elm", "Birch"]],
];
const rowsText = (names: readonly string[], values: readonly number[]) =>
  names.map((name, j) => `${name} ${show(values[j])}`).join(", ");
const SCALES = [2, 4, 5, 10, 20, 50];

const barGraph = rotate(
  (i) => {
    const [title, unit, names] = at(SURVEYS, i);
    const scale = at([2, 4, 10, 20, 6, 50], i);
    const heights = until(
      1100 + i,
      (s) => Array.from({ length: 4 }, () => s.int(3, 19) / 2),
      (h) => differ(h) && h.some((x) => x % 1 !== 0),
    );
    const four = names.slice(0, 4);
    return q(
      `${title}: ${rowsText(
        four,
        heights.map((h) => h * scale),
      )}. You make a bar graph. The vertical axis starts at 0. Each grid space is ${scale} ${unit}. How many grid spaces high is each bar? A height can be half a space, such as 3.5. ${gridNote(four[0])}`,
      four.map((name, j): Field => [`Bar ${j + 1}, ${name}: height in grid spaces`, heights[j]]),
      "The value of one grid space goes into each frequency a number of times. Start with the first category.",
      studentBars(4),
    );
  },
  (i) => {
    const [title, unit, names] = at(SURVEYS, i + 3);
    const spaces = at([8, 10, 12], i);
    const options = [1, 2, 5, 10, 20, 50, 100];
    const k = 1 + ((i * 2) % 6);
    const scale = options[k];
    const s = source(1200 + i);
    // The greatest frequency does not fit with the next smaller option.
    const least = Math.floor((options[k - 1] * spaces) / scale) + 1;
    const top = s.int(least, spaces) * scale;
    const low = s.int(1, least - 1) * scale;
    const others = [low, s.int(1, least) * scale - Math.ceil(scale / 2), top - scale / 2];
    const values = s.mix([top, ...others.map((v) => Math.max(1, Math.floor(v)))]);
    const j = values.indexOf(top);
    const l = values.indexOf(low);
    return q(
      `${title}: ${rowsText(names.slice(0, 4), values)}. Your grid is ${spaces} spaces high. The vertical axis starts at 0. Each space can be ${list(options.slice(0, -1))} or ${show(100)} ${unit}. Select the smallest of these values that lets all the bars fit on the grid. Then find the heights of two bars.`,
      [
        [`Value of one grid space (${unit})`, scale],
        [`Height of the ${names[j]} bar in grid spaces`, top / scale],
        [`Height of the ${names[l]} bar in grid spaces`, low / scale],
      ],
      `Multiply each possible value by the ${spaces} spaces. Compare the result with the greatest frequency.`,
    );
  },
  (i) => {
    const [title, unit, names] = at(SURVEYS, i + 6);
    const scale = at(SCALES, i + 2);
    const s = source(1300 + i);
    const heights = s.mix([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
    const four = names.slice(1);
    const wrong = (i * 3) % 4;
    const drawn = heights.map((h, j) => (j === wrong ? h + (i % 2 ? 1 : -1) : h));
    return q(
      `${title}: ${rowsText(
        four,
        heights.map((h) => h * scale),
      )}. A student makes a bar graph. Each grid space is ${scale} ${unit}. The heights of the bars in grid spaces are: ${rowsText(four, drawn)}. One bar is wrong. Find it and correct it.`,
      [
        pick("Category with the wrong bar", four, four[wrong]),
        [`Frequency that the wrong bar shows (${unit})`, drawn[wrong] * scale],
        ["Correct height of this bar in grid spaces", heights[wrong]],
      ],
      "Change the height of each bar to a frequency. Compare it with the data.",
    );
  },
  (i) => {
    const [title, unit, names] = at(SURVEYS, i + 9);
    const n = 3 + (i % 3);
    const width = at([2, 3, 1.5, 2.5], i);
    const gap = at([1, 0.5, 1, 1.5, 2], i);
    const scale = at(SCALES, i + 4);
    const s = source(1400 + i);
    const heights = s.mix([2, 3, 4, 5, 6, 7, 8]).slice(0, n);
    const j = 1 + (i % (n - 1));
    return q(
      `${title}: ${rowsText(
        names.slice(0, n),
        heights.map((h) => h * scale),
      )}. You draw a bar graph with bars in this order. Each bar is ${width} cm wide. The first bar starts at the left end of the horizontal axis. There is a gap of ${gap} cm between two bars. On the vertical axis, 1 cm is ${scale} ${unit}. Give the measurements for your drawing.`,
      [
        [
          `Distance from the left end of the axis to the left side of the ${names[j]} bar (cm)`,
          j * (width + gap),
        ],
        [`Height of the ${names[j]} bar (cm)`, heights[j]],
        [
          "Distance from the left end of the axis to the right side of the last bar (cm)",
          n * width + (n - 1) * gap,
        ],
      ],
      "Make a sketch. Mark each bar and each gap on the horizontal axis. Then use the scale for the heights.",
    );
  },
  (i) => {
    const [title, unit, names] = at(SURVEYS, i + 1);
    const s = source(1500 + i);
    const counts = s.mix([1, 2, 3, 4, 5, 6]).slice(0, 4);
    const four = names.slice(0, 4);
    const answers = s.mix(four.flatMap((name, j) => Array<string>(counts[j]).fill(name)));
    return q(
      `${title}. These are the raw data: ${answers.join(", ")}. Count the ${unit} in each category. Then make a bar graph. Each grid space is 1. ${gridNote(four[0])}`,
      four.map((name, j): Field => [`Bar ${j + 1}, ${name}: height in grid spaces`, counts[j]]),
      "Go through the raw data one time. Make a mark for each entry next to its category.",
      studentBars(4),
    );
  },
);

const greatestCategory = rotate(
  (i) => {
    const [title, unit, names] = at(SURVEYS, i);
    const counts = source(2100 + i)
      .mix([1, 2, 3, 4, 5, 6, 7])
      .slice(0, 5);
    const top = Math.max(...counts);
    return q(
      `${title}. The dot plot has one dot for each answer. Number 1 is ${names[0]}, 2 is ${names[1]}, 3 is ${names[2]}, 4 is ${names[3]} and 5 is ${names[4]}. Which category has the greatest frequency?`,
      [
        pick("Category with the greatest frequency", names, names[counts.indexOf(top)]),
        [`Frequency of this category (${unit})`, top],
      ],
      "Compare the heights of the stacks of dots. Then find the category for that number.",
      dots(1, counts),
    );
  },
  (i) => {
    // The categories are numbers. The greatest number is not the most frequent number.
    const [what, first, unit] = at(
      [
        ["Ratings of a product", 6, "ratings"],
        ["Shoe sizes sold in one day", 7, "pairs"],
        ["Number of goals in each game", 0, "games"],
        ["Number of pets in each home", 0, "homes"],
        ["Size of the group at each table", 2, "tables"],
        ["Grade level of the members", 8, "members"],
      ] as [string, number, string][],
      i,
    );
    const counts = until(
      2200 + i,
      (s) => s.mix([3, 5, 7, 9, 12, 14, 16]).slice(0, 5),
      (c) => c.indexOf(Math.max(...c)) !== 4,
    );
    const top = Math.max(...counts);
    return q(
      `${what}: ${counts
        .map((c, j) => `${first + j} has frequency ${c}`)
        .join(", ")}. Which value occurs most often?`,
      [
        ["Value with the greatest frequency", first + counts.indexOf(top)],
        [`Number of ${unit} with this value`, top],
      ],
      "Each category here is a number. Look at how often each number occurs, not at the size of the number.",
    );
  },
  (i) => {
    const [title, unit, names] = at(SURVEYS, i + 5);
    const s = source(2300 + i);
    const scale = at(SCALES, i);
    const heights = s.mix([2.5, 3, 4.5, 5, 6.5, 7, 8]).slice(0, 5);
    const top = Math.max(...heights);
    return q(
      `${title}. A bar graph has a vertical axis that starts at 0. Each grid space is ${scale} ${unit}. The heights of the bars in grid spaces are: ${rowsText(names, heights)}. Find the most popular category and its frequency.`,
      [
        pick("Most popular category", names, names[heights.indexOf(top)]),
        [`Frequency of this category (${unit})`, top * scale],
      ],
      "The highest bar shows the category. Use the scale to change the height to a frequency.",
    );
  },
  (i) => {
    const [title, unit, names] = at(SURVEYS, i + 8);
    const s = source(2400 + i);
    const a = s.mix([20, 26, 31, 38, 44, 49]).slice(0, 4);
    const b = until(
      2450 + i,
      (t) => t.mix([18, 24, 33, 37, 42, 51]).slice(0, 4),
      (v) => v.indexOf(Math.max(...v)) !== a.indexOf(Math.max(...a)),
    );
    const four = names.slice(0, 4);
    return q(
      `${title} in two years. Year 1: ${rowsText(four, a)}. Year 2: ${rowsText(four, b)}. A double bar graph shows these data. Read the greatest category for each year.`,
      [
        pick(
          "Category with the greatest frequency in year 1",
          four,
          four[a.indexOf(Math.max(...a))],
        ),
        pick(
          "Category with the greatest frequency in year 2",
          four,
          four[b.indexOf(Math.max(...b))],
        ),
        [`Height of the highest bar in the graph (${unit})`, Math.max(...a, ...b)],
      ],
      "Look at the bars of one year only. Then look at the bars of the other year.",
    );
  },
  (i) => {
    const [title, unit, names] = at(SURVEYS, i + 11);
    const s = source(2500 + i);
    const top = 5 + (i % 3);
    const counts = s.mix([top, top - 1, top - 2, s.int(1, 2)]);
    const four = names.slice(0, 4);
    const answers = s.mix(four.flatMap((name, j) => Array<string>(counts[j]).fill(name)));
    return q(
      `${title}. These are the raw data: ${answers.join(", ")}. Which category has the greatest frequency?`,
      [
        pick("Category with the greatest frequency", four, four[counts.indexOf(top)]),
        [`Frequency of this category (${unit})`, top],
      ],
      "Make a list of the categories. Make one mark for each entry. Then compare the numbers of marks.",
    );
  },
);

// ---------- 313: histogram ----------

/** [data, unit of the horizontal axis, unit of the frequency, interval width, first edges] */
const GROUPED: [string, string, string, number, number[]][] = [
  ["Ages of people at a concert", "years", "people", 10, [0, 10, 20]],
  ["Waiting times at a clinic", "minutes", "patients", 5, [0, 5, 10]],
  ["Lengths of fish in a lake", "centimeters", "fish", 10, [10, 20]],
  ["Test scores", "points", "students", 10, [40]],
  ["Masses of packages", "kilograms", "packages", 2, [0, 2, 4]],
  ["Distances to school", "kilometers", "students", 2, [0, 2]],
  ["Speeds of cars", "miles per hour", "cars", 10, [20, 10]],
  ["Times of phone calls", "minutes", "calls", 5, [0, 5]],
  ["Heights of young trees", "centimeters", "trees", 20, [20, 40, 60]],
  ["Prices of used books", "dollars", "books", 4, [0, 4]],
  ["Ages of the members of an orchestra", "years", "members", 10, [10, 20]],
];
const intervalNames = (start: number, width: number, n: number) =>
  Array.from(
    { length: n },
    (_, j) => `${show(start + j * width)}–${show(start + (j + 1) * width)}`,
  );
const EDGE_NOTE = "A value on an edge belongs to the interval that starts there.";

const histogram = rotate(
  (i) => {
    const [title, unit, things, width, starts] = at(GROUPED, i);
    const start = at(starts, i);
    const scale = at([4, 20, 10, 2, 40, 6, 100], i);
    const heights = until(
      3100 + i,
      (s) => Array.from({ length: 5 }, () => s.int(1, 16) / 2),
      (h) => differ(h) && h.some((x) => x % 1 !== 0),
    );
    if (i % 3 === 1) heights[3] = 0;
    const names = intervalNames(start, width, 5);
    return q(
      `${title} (${unit}): ${names.map((name, j) => `${name}: ${show(heights[j] * scale)}`).join(", ")}. You make a histogram. The vertical axis starts at 0. Each grid space is ${scale} ${things}. How many grid spaces high is each bar? Enter 0 if an interval has no bar. ${gridNote(names[0])} In your histogram, the bars must touch.`,
      names.map((name, j): Field => [`Bar ${j + 1}, ${name}: height in grid spaces`, heights[j]]),
      "Each interval has one bar. The value of one grid space goes into each frequency a number of times.",
      studentBars(5),
    );
  },
  (i) => {
    const [title, unit, things, width, starts] = at(GROUPED, i + 3);
    const start = at(starts, i);
    const s = source(3200 + i);
    const scale = at([5, 2, 10, 20], i);
    const heights = s.mix([1, 2, 3, 4, 5, 6, 7]).slice(0, 5);
    const names = intervalNames(start, width, 5);
    const cm = at([2, 1.5, 3, 2.5], i);
    const j = 2 + (i % 3);
    return q(
      `${title} (${unit}): ${names.map((name, k) => `${name}: ${heights[k] * scale}`).join(", ")}. You draw a histogram. Each bar is ${cm} cm wide. The left side of the first bar is at the left end of the horizontal axis. On the vertical axis, 1 cm is ${scale} ${things}. Give the measurements for your drawing.`,
      [
        [`Left side of the bar for ${names[j]}: distance from the left end (cm)`, j * cm],
        [`Height of the bar for ${names[j]} (cm)`, heights[j]],
        ["Right side of the last bar: distance from the left end (cm)", 5 * cm],
        [`Number on the axis at the right side of the last bar (${unit})`, start + 5 * width],
      ],
      "The intervals are next to each other, so there is no gap between the bars. Make a sketch with five equal widths.",
    );
  },
  (i) => {
    const [title, unit, things, width, starts] = at(GROUPED, i + 6);
    const start = starts[0];
    const s = source(3300 + i);
    const values = Array.from({ length: 6 }, () => s.int(2, 19));
    const pairs = [0, 2, 4].map((j) => values[j] + values[j + 1]);
    const wide = intervalNames(start, 2 * width, 3);
    return q(
      `${title} (${unit}): ${intervalNames(start, width, 6)
        .map((name, j) => `${name}: ${values[j]}`)
        .join(
          ", ",
        )}. A histogram with these narrow intervals has too many bars. Make a histogram with intervals that are ${2 * width} ${unit} wide. The first interval is ${wide[0]}. Give the height of each new bar in ${things}. ${gridNote(wide[0])}`,
      wide.map((name, j): Field => [`Bar ${j + 1}, ${name}: height (${things})`, pairs[j]]),
      "Find the narrow intervals that are inside each wide interval. Use all their values.",
      studentBars(3),
    );
  },
  (i) => {
    const [title, unit, things, width, starts] = at(GROUPED, i + 8);
    const start = at(starts, i);
    const s = source(3400 + i);
    const scale = at([10, 4, 5, 20, 2], i);
    const heights = s.mix([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5);
    const names = intervalNames(start, width, 5);
    const wrong = (i * 2) % 5;
    const drawn = heights.map((h, j) => (j === wrong ? h + (i % 2 ? -1 : 1) : h));
    return q(
      `${title} (${unit}): ${names.map((name, j) => `${name}: ${heights[j] * scale}`).join(", ")}. A student makes a histogram with five equal bars that touch. Each grid space is ${scale} ${things}. From left to right, the heights in grid spaces are ${list(drawn)}. One bar is wrong. Find it and correct it.`,
      [
        pick("Interval with the wrong bar", names, names[wrong]),
        [`Frequency that the wrong bar shows (${things})`, drawn[wrong] * scale],
        ["Correct height of this bar in grid spaces", heights[wrong]],
      ],
      "Change the height of each bar to a frequency. Compare it with the table.",
    );
  },
);

// ---------- 317: values below a threshold ----------

/** Data in which the threshold occurs, so that "less than" matters. */
const withThreshold = (key: number, low: number, high: number, n: number, unit = 1) =>
  until(
    key,
    (s) => {
      const data = Array.from({ length: n }, () => s.int(low / unit, high / unit) * unit);
      const t = data[s.int(0, n - 1)];
      return { data: data.map((x) => round(x, 2)), t: round(t, 2) };
    },
    ({ data, t }) => {
      const below = data.filter((x) => x < t).length;
      return below >= 3 && below <= n - 4 && data.filter((x) => x === t).length < 4;
    },
  );

const belowThreshold = rotate(
  (i) => {
    const [name, unit, low, high] = at(MEASURES, i);
    const n = 15 + (i % 4);
    const { data, t } = withThreshold(4100 + i, low, high, n);
    return q(
      `The ${name} (${unit}) are ${list(data)}. How many of the ${n} values are less than ${t}? How many are ${t} or more?`,
      [
        [`Number of values less than ${t}`, data.filter((x) => x < t).length],
        [`Number of values that are ${t} or more`, data.filter((x) => x >= t).length],
      ],
      `Mark each value that is less than ${t}. Decide what to do with the value ${t}. The two answers together must include all the values.`,
    );
  },
  (i) => {
    const counts = until(
      4200 + i,
      (s) => Array.from({ length: 8 }, () => s.int(0, 5)),
      (c) => total(c.slice(0, 3)) > 2 && c.slice(2, 6).every((x) => x > 0) && c[7] > 0,
    );
    const first = i % 3;
    const cut = 3 + (i % 3);
    const [what, unit] = at(
      [
        ["the number of books that each student read", "books"],
        ["the number of goals in each game", "goals"],
        ["the number of pets in each home", "pets"],
        ["the number of miles that Lisa ran each day", "miles"],
        ["the number of eggs in each nest", "eggs"],
      ],
      i,
    );
    return q(
      `The dot plot shows ${what}. Each dot is one value. Count the dots for the values less than ${first + cut} ${unit}. Then count the dots for the values greater than ${first + cut} ${unit}.`,
      [
        [`Number of values less than ${first + cut}`, total(counts.slice(0, cut))],
        [`Number of values greater than ${first + cut}`, total(counts.slice(cut + 1))],
      ],
      `Find ${first + cut} on the number line. Look only at the stacks on the correct side of this number.`,
      dots(first, counts),
    );
  },
  (i) => {
    const [name, unit, low, high] = at(MEASURES, i + 4);
    const n = 16 + (i % 3);
    const step = high - low > 50 ? 20 : 10;
    const { data, t } = until(
      4300 + i,
      (s) => {
        const xs = Array.from({ length: n }, () => s.int(low, high));
        const edge = step * Math.floor((low + high) / 2 / step);
        xs[s.int(0, n - 1)] = edge;
        xs[s.int(0, n - 1)] = edge + step;
        return { data: xs, t: edge };
      },
      ({ data: xs, t: edge }) =>
        xs.includes(edge) &&
        xs.includes(edge + step) &&
        xs.filter((x) => x < edge).length > 2 &&
        xs.some((x) => x > edge + step),
    );
    return q(
      `The ${name} (${unit}) are ${list(data)}. You prepare a histogram. ${EDGE_NOTE} Use the number of values below each edge to find the height of the bar for ${t}–${t + step}.`,
      [
        [`Number of values less than ${t}`, data.filter((x) => x < t).length],
        [`Number of values less than ${t + step}`, data.filter((x) => x < t + step).length],
        [
          `Height of the bar for the interval ${t}–${t + step}`,
          data.filter((x) => x >= t && x < t + step).length,
        ],
      ],
      `Count the values below ${t} first. Then count the values below ${t + step}. Think about which values are in the second count only.`,
    );
  },
  (i) => {
    const cold = i % 2 === 0;
    const n = 12 + (i % 3);
    const { data, t } = cold
      ? withThreshold(4400 + i, -14, 6, n)
      : withThreshold(4400 + i, 7, 9.5, n, 0.05);
    const shown = show(t, cold ? 0 : 2);
    const wordsFor = cold
      ? "The night temperatures of a town in °C"
      : "The times of the swimmers in minutes";
    return q(
      `${wordsFor} are ${list(data, cold ? 0 : 2)}. Count the values that are less than ${shown}. Then count the values that are equal to ${shown}.`,
      [
        [`Number of values less than ${shown}`, data.filter((x) => x < t).length],
        [`Number of values equal to ${shown}`, data.filter((x) => x === t).length],
      ],
      cold
        ? "Use a number line. A value that is less than another value is on its left. Think about the negative values with care."
        : "Write each value with two decimal places. Then compare the values place by place.",
    );
  },
);

// ---------- 322: greatest value ----------

const greatestValue = rotate(
  (i) => {
    const [name, unit, low, high] = at(MEASURES, i);
    const n = 11 + (i % 4);
    const data = until(
      5100 + i,
      (s) => {
        const xs = Array.from({ length: n }, () => s.int(low, high));
        const top = Math.max(...xs);
        return s.mix([...xs, ...Array<number>(i % 3).fill(top)]);
      },
      (xs) => xs[0] !== Math.max(...xs) && xs.filter((x) => x === Math.max(...xs)).length < 5,
    );
    const top = Math.max(...data);
    return q(
      `The ${name} (${unit}) are ${list(data)}. Find the greatest value. Then find the number of dots above this value in a dot plot of the data.`,
      [
        [`Greatest value (${unit})`, top],
        ["Number of dots above the greatest value", data.filter((x) => x === top).length],
      ],
      "Go through the data. Remember the greatest value that you have found. A dot plot has one dot each time a value occurs.",
    );
  },
  (i) => {
    // The decimals have different numbers of places.
    const base = 3 + (i % 6);
    const [what, unit] = at(
      [
        ["The jumps of the athletes", "meters"],
        ["The masses of the melons", "kilograms"],
        ["The growth values of the insects", "millimeters"],
        ["The amounts of rain", "centimeters"],
        ["The lengths of the bolts", "inches"],
      ],
      i,
    );
    const d = 5 + (i % 4);
    const values = [
      base + d / 10,
      base + d / 100,
      base + (d * 10 - 5) / 100,
      base + (d * 10 + (i % 2 ? 8 : -2)) / 100,
      base - 1 + 0.99,
      base + 0.4,
      base + 0.07,
      base + 0.38,
    ].map((x) => round(x, 2));
    const data = source(5200 + i).mix(values);
    return q(
      `${what} (${unit}) are ${list(data)}. Find the greatest value and the least value. You use them for the ends of a number line.`,
      [
        [`Greatest value (${unit})`, Math.max(...data)],
        [`Least value (${unit})`, Math.min(...data)],
      ],
      "Write all the values with two decimal places. Compare the whole numbers first. Then compare the tenths and the hundredths.",
    );
  },
  (i) => {
    const mixedSigns = i % 3 === 2;
    const data = until(
      5300 + i,
      (s) => Array.from({ length: 9 }, () => s.int(-24, mixedSigns ? 3 : -2)),
      (xs) => differ(xs),
    );
    const [what, unit] = at(
      [
        ["The night temperatures of a town", "°C"],
        ["The heights of points in a cave", "meters above sea level"],
        ["The changes of a bank balance", "dollars"],
      ],
      i,
    );
    return q(
      `${what} (${unit}) are ${list(data)}. Find the greatest value and the least value of the data set.`,
      [
        [`Greatest value (${unit})`, Math.max(...data)],
        [`Least value (${unit})`, Math.min(...data)],
      ],
      "Think of a number line. The greatest value is the value that is farthest to the right.",
    );
  },
  (i) => {
    // The highest stack is not above the greatest value.
    const counts = until(
      5400 + i,
      (s) => [...Array.from({ length: 6 }, () => s.int(0, 5)), s.int(1, 3)],
      (c) => Math.max(...c.slice(0, 6)) > 3 && c[0] > 0 && c[0] !== c[6],
    );
    const first = 1 + (i % 4);
    const [what, unit] = at(
      [
        ["the number of miles that a runner ran each day", "miles"],
        ["the number of siblings and cousins of each student", "people"],
        ["the number of points of each player", "points"],
        ["the number of books on each desk", "books"],
      ],
      i,
    );
    return q(
      `The dot plot shows ${what}. What is the greatest value in the data set? How many times does it occur?`,
      [
        [`Greatest value (${unit})`, first + 6],
        ["Number of times that the greatest value occurs", counts[6]],
      ],
      "The values are the numbers on the horizontal axis. A stack of dots shows how often a value occurs.",
      dots(first, counts),
    );
  },
  (i) => {
    const [name, unit, low, high] = at(MEASURES, i + 7);
    const s = source(5500 + i);
    const a = Array.from({ length: 6 }, () => s.int(low, high));
    const b = Array.from({ length: 6 }, () => s.int(low, high));
    return q(
      `The ${name} (${unit}) of two groups are in a table. Group A: ${list(a)}. Group B: ${list(b)}. You make two dot plots on number lines with the same scale. Find the greatest value of each group. Then find the least value that the number line must include.`,
      [
        [`Greatest value of group A (${unit})`, Math.max(...a)],
        [`Greatest value of group B (${unit})`, Math.max(...b)],
        [`Least value of the two groups together (${unit})`, Math.min(...a, ...b)],
      ],
      "Look at one group at a time. Compare each value with the greatest value that you have found.",
    );
  },
);

// ---------- 323: number line of a dot plot ----------

const LINE_NOTE =
  "Each mark is a multiple of the interval. The first mark is the greatest multiple that is not more than the least value. The last mark is the least multiple that is not less than the greatest value.";
const lineFor = (data: readonly number[], step: number) => {
  const first = round(Math.floor(round(Math.min(...data) / step, 6)) * step, 4);
  const last = round(Math.ceil(round(Math.max(...data) / step, 6)) * step, 4);
  return { first, last, marks: Math.round((last - first) / step) + 1 };
};
const LINE_FAULTS = [
  "No problem",
  "Some data are not on the line",
  "The marks do not have equal steps",
];

const dotPlotScale = rotate(
  (i) => {
    const [name, unit, low, high] = at(MEASURES, i);
    const options = [1, 2, 5, 10, 20];
    const most = 7 + (i % 5);
    const span = at([1, 0.5, 0.7, 0.4], i);
    const { data, step } = until(
      6100 + i,
      (s) => {
        const xs = Array.from({ length: 11 }, () =>
          s.int(low, Math.round(low + (high - low) * span)),
        );
        return { data: xs, step: options.find((k) => lineFor(xs, k).marks <= most) ?? 0 };
      },
      ({ data: xs, step: k }) => k > 1 && Math.min(...xs) % k !== 0 && Math.max(...xs) % k !== 0,
    );
    const { first, last, marks } = lineFor(data, step);
    return q(
      `The ${name} (${unit}) are ${list(data)}. Scale a number line for a dot plot. The line can have at most ${most} marks. The interval between two marks can be ${options.slice(0, -1).join(", ")} or ${options[options.length - 1]}. Use the smallest interval that is possible. ${LINE_NOTE}`,
      [
        ["Interval between two marks", step],
        ["First mark", first],
        ["Last mark", last],
        ["Number of marks", marks],
      ],
      "Find the least value and the greatest value. Test an interval: list the marks from the first to the last and count them.",
    );
  },
  (i) => {
    const [name, unit, low, high] = at(MEASURES, i + 5);
    const step = at([5, 10, 4], i);
    const n = 9;
    const data = until(
      6200 + i,
      (s) => Array.from({ length: n }, () => s.int(low, high)),
      (xs) => differ(xs) && Math.min(...xs) % step !== 0 && Math.max(...xs) % step !== 0,
    );
    const { first, last } = lineFor(data, step);
    const [u, v] = [data[2], data[5]];
    return q(
      `The ${name} (${unit}) are ${list(data)}. The number line of your dot plot has a mark at each multiple of ${step}. Two marks next to each other are ${step} mm apart, so 1 mm is 1 unit. ${LINE_NOTE}`,
      [
        ["First mark", first],
        ["Last mark", last],
        [`Distance from the first mark to the dot for ${u} (mm)`, u - first],
        [`Distance from the first mark to the dot for ${v} (mm)`, v - first],
      ],
      `Find the least value and the greatest value. Then count by ${step} to find the two end marks.`,
    );
  },
  (i) => {
    const options = [0.1, 0.2, 0.5, 1, 2];
    const most = 6 + (i % 4);
    const base = 2 + i;
    const wide = at([0.9, 2.4, 1.6, 5.5], i);
    const [what, unit] = at(
      [
        ["The masses of the packages", "kilograms"],
        ["The amounts of soda in the cups", "ounces"],
        ["The lengths of the nails", "centimeters"],
        ["The prices of the lunches", "dollars"],
      ],
      i,
    );
    const { data, step } = until(
      6300 + i,
      (s) => {
        const xs = Array.from({ length: 9 }, () =>
          round(base + s.int(0, Math.round(wide * 20)) / 20, 2),
        );
        return { data: xs, step: options.find((k) => lineFor(xs, k).marks <= most) ?? 0 };
      },
      ({ data: xs, step: k }) =>
        k > 0 &&
        differ(xs) &&
        [Math.min(...xs), Math.max(...xs)].every((x) => round((x / k) % 1, 4) % 1 !== 0),
    );
    const { first, last, marks } = lineFor(data, step);
    return q(
      `${what} (${unit}) are ${list(data)}. Scale a number line for a dot plot. The line can have at most ${most} marks. The interval between two marks can be ${options.slice(0, -1).join(", ")} or ${options[options.length - 1]}. Use the smallest interval that is possible. ${LINE_NOTE}`,
      [
        ["Interval between two marks", step],
        ["First mark", first],
        ["Last mark", last],
        ["Number of marks", marks],
      ],
      "Find the least value and the greatest value. Count by one of the intervals from the first mark to the last mark.",
    );
  },
  (i) => {
    const step = at([2, 5, 4, 10, 2.5, 0.5], i);
    const first = step * (4 + (i % 5));
    const spaces = 8 + (i % 3);
    const s = source(6400 + i);
    const positions = Array.from({ length: 9 }, () => s.int(1, 2 * spaces - 1) / 2);
    const p = positions[4] % 1 ? positions[4] : positions[4] + 0.5;
    const all = s.mix([...positions, p, ...Array<number>(i % 3).fill(p)]);
    const v = first + p * step;
    return q(
      `A number line for a dot plot starts at ${show(first)} and ends at ${show(first + spaces * step)}. It has ${spaces} equal spaces. The data are ${list(all.map((x) => first + x * step))}. Find where the dots for the value ${show(v)} go.`,
      [
        ["Value of one space", step],
        [`Number of spaces from the left end to ${show(v)} (for example 3.5)`, p],
        [`Number of dots above ${show(v)}`, all.filter((x) => x === p).length],
      ],
      "Find the length of the full line in units. Share it equally between the spaces.",
    );
  },
  (i) => {
    const [name, unit, low, high] = at(MEASURES, i + 2);
    const step = high - low > 50 ? 10 : 5;
    const data = until(
      6500 + i,
      (s) => Array.from({ length: 10 }, () => s.int(low, high)),
      (xs) => Math.min(...xs) % step !== 0 && Math.max(...xs) - Math.min(...xs) > 3 * step,
    );
    const { first, marks } = lineFor(data, step);
    const good = Array.from({ length: marks }, (_, j) => first + j * step);
    const short = i % 2 ? good.slice(1) : good.slice(0, -1);
    const gap = 2 + (i % Math.max(1, marks - 3));
    const uneven = good.filter((_, j) => j !== gap);
    const lines: [number[], string][] = at(
      [
        [good, short, uneven],
        [uneven, good, good.map((x) => x - step)],
        [short, uneven, good],
        [uneven, short, good],
        [good, uneven, short],
        [short, good, uneven],
      ],
      i,
    ).map((marksOf) => [
      marksOf,
      marksOf.some((x, j) => j > 1 && x - marksOf[j - 1] !== marksOf[1] - marksOf[0])
        ? LINE_FAULTS[2]
        : marksOf[0] > Math.min(...data) || marksOf[marksOf.length - 1] < Math.max(...data)
          ? LINE_FAULTS[1]
          : LINE_FAULTS[0],
    ]);
    return q(
      `The ${name} (${unit}) are ${list(data)}. Three students write marks for the number line of a dot plot. The marks are equally far apart on the paper. ${lines
        .map(([marksOf], j) => `Line ${j + 1}: ${list(marksOf)}.`)
        .join(" ")} Examine each line.`,
      [
        ["Greatest value that the line must include", Math.max(...data)],
        ...lines.map(([, fault], j) => pick(`Line ${j + 1}`, LINE_FAULTS, fault)),
      ],
      "Find the least value and the greatest value of the data. Then find the differences between the marks on each line.",
    );
  },
);

// ---------- 329, 338 and 339: population and sample ----------

type Group = { sample: string; missing: string; high: boolean };
type Study = {
  who: string;
  /** What the study finds. */
  goal: string;
  result: string;
  population: string;
  members: string;
  size: number;
  /** Groups that are not the population. */
  others: [string, string];
  groups: [Group, Group];
};
const STUDIES: Study[] = [
  {
    who: "A principal",
    goal: "the percent of students in the school who play a sport",
    result: "percent who play a sport",
    population: "All students in the school",
    members: "students",
    size: 840,
    others: ["All teenagers in the city", "All students who play a sport"],
    groups: [
      {
        sample: "students who leave basketball practice",
        missing: "Students who do not play a sport",
        high: true,
      },
      {
        sample: "students in an art club that meets during basketball practice",
        missing: "Students in the basketball team",
        high: false,
      },
    ],
  },
  {
    who: "A city",
    goal: "the percent of adults in the city who use the public library",
    result: "percent who use the library",
    population: "All adults in the city",
    members: "adults",
    size: 9000,
    others: ["All adults who use the library", "All libraries in the city"],
    groups: [
      {
        sample: "adults who walk out of the library",
        missing: "Adults who do not go to the library",
        high: true,
      },
      {
        sample: "adults who live very far from the library",
        missing: "Adults who live near the library",
        high: false,
      },
    ],
  },
  {
    who: "A health group",
    goal: "the mean number of hours that the adults in a town exercise each week",
    result: "mean number of hours",
    population: "All adults in the town",
    members: "adults",
    size: 5200,
    others: ["All adults who exercise", "All people in the country"],
    groups: [
      {
        sample: "adults who leave a gym",
        missing: "Adults who do not exercise",
        high: true,
      },
      {
        sample: "adults who are patients in a hospital",
        missing: "Adults who are healthy",
        high: false,
      },
    ],
  },
  {
    who: "A company",
    goal: "the mean time that its workers travel to work",
    result: "mean travel time",
    population: "All workers of the company",
    members: "workers",
    size: 1400,
    others: ["All people who travel to work", "All workers who take a train"],
    groups: [
      {
        sample: "workers who come by train from a different city",
        missing: "Workers who live near the office",
        high: true,
      },
      {
        sample: "workers who walk to the office",
        missing: "Workers who live far from the office",
        high: false,
      },
    ],
  },
  {
    who: "A movie site",
    goal: "the percent of ticket buyers who liked a new movie",
    result: "percent who liked the movie",
    population: "All people who bought a ticket for the movie",
    members: "ticket buyers",
    size: 6400,
    others: ["All people who liked the movie", "All people who watch movies"],
    groups: [
      {
        sample: "ticket buyers who come to see the movie a second time",
        missing: "Ticket buyers who did not like the movie",
        high: true,
      },
      {
        sample: "ticket buyers who want their money back",
        missing: "Ticket buyers who enjoyed the movie",
        high: false,
      },
    ],
  },
  {
    who: "A county",
    goal: "the percent of homes in the county that have internet service",
    result: "percent of homes with internet service",
    population: "All homes in the county",
    members: "homes",
    size: 7500,
    others: ["All homes with internet service", "All computers in the county"],
    groups: [
      {
        sample: "homes on the customer list of an internet company",
        missing: "Homes without internet service",
        high: true,
      },
      {
        sample: "homes that do not have a computer",
        missing: "Homes with a computer",
        high: false,
      },
    ],
  },
  {
    who: "A teacher",
    goal: "the mean number of hours that the grade 10 students in the school sleep",
    result: "mean number of hours of sleep",
    population: "All grade 10 students in the school",
    members: "grade 10 students",
    size: 260,
    others: ["All students in the school", "All grade 10 students who sleep late"],
    groups: [
      {
        sample: "grade 10 students who have no class before 11 a.m. each day",
        missing: "Students who must be in class early",
        high: true,
      },
      {
        sample: "grade 10 students who come to a 5 a.m. swim practice",
        missing: "Students who sleep until 7 a.m.",
        high: false,
      },
    ],
  },
  {
    who: "A bus company",
    goal: "the percent of its riders who are satisfied with the service",
    result: "percent who are satisfied",
    population: "All riders of the bus company",
    members: "riders",
    size: 3600,
    others: ["All adults in the city", "All riders who are satisfied"],
    groups: [
      {
        sample: "riders on the newest and fastest bus line",
        missing: "Riders on the old and slow bus lines",
        high: true,
      },
      {
        sample: "riders who wait for a bus that is one hour late",
        missing: "Riders whose bus is on time",
        high: false,
      },
    ],
  },
  {
    who: "A farmer",
    goal: "the mean mass of the apples in a truck. During the trip, the small apples moved down",
    result: "mean mass",
    population: "All apples in the truck",
    members: "apples",
    size: 2000,
    others: ["All apples on the farm", "All small apples in the truck"],
    groups: [
      {
        sample: "apples from the top of the truck",
        missing: "Small apples that moved down",
        high: true,
      },
      {
        sample: "apples from the bottom of the truck",
        missing: "Large apples that stayed near the top",
        high: false,
      },
    ],
  },
  {
    who: "A factory",
    goal: "the percent of the lamps made this week that have a defect",
    result: "percent of lamps with a defect",
    population: "All lamps that the factory made this week",
    members: "lamps",
    size: 2400,
    others: ["All lamps with a defect", "All lamps that people buy"],
    groups: [
      {
        sample: "lamps from the box for lamps that failed a test",
        missing: "Lamps that passed the test",
        high: true,
      },
      {
        sample: "lamps that passed a test and are ready for sale",
        missing: "Lamps that failed the test",
        high: false,
      },
    ],
  },
  {
    who: "A magazine",
    goal: "the mean price of the homes sold in a state last year",
    result: "mean price",
    population: "All homes sold in the state last year",
    members: "homes",
    size: 8200,
    others: ["All homes in the state", "All homes with a high price"],
    groups: [
      {
        sample: "sold homes with a private swimming pool",
        missing: "Simple homes with a low price",
        high: true,
      },
      {
        sample: "sold homes in the poorest part of the state",
        missing: "Homes in rich areas",
        high: false,
      },
    ],
  },
  {
    who: "A librarian",
    goal: "the mean number of hours that the teenagers of a town read each week",
    result: "mean number of hours",
    population: "All teenagers in the town",
    members: "teenagers",
    size: 950,
    others: ["All people in the town who read", "All members of the library"],
    groups: [
      {
        sample: "teenagers in the library book club",
        missing: "Teenagers who do not like to read",
        high: true,
      },
      {
        sample: "teenagers who say that they never open a book",
        missing: "Teenagers who like to read",
        high: false,
      },
    ],
  },
  {
    who: "A restaurant owner",
    goal: "the percent of this month's customers who liked their meal",
    result: "percent who liked their meal",
    population: "All customers of this month",
    members: "customers",
    size: 1800,
    others: ["All customers who liked their meal", "All people who eat in restaurants"],
    groups: [
      {
        sample: "customers who come back every week",
        missing: "Customers who disliked the food and did not return",
        high: true,
      },
      {
        sample: "customers who sent their meal back to the kitchen",
        missing: "Customers who had a good experience",
        high: false,
      },
    ],
  },
  {
    who: "A counselor",
    goal: "the mean time that the students of the school use a phone each day",
    result: "mean phone time",
    population: "All students in the school",
    members: "students",
    size: 720,
    others: ["All students who own a phone", "All phones in the school"],
    groups: [
      {
        sample: "students in the phone-game club",
        missing: "Students who use a phone very little",
        high: true,
      },
      {
        sample: "students who do not own a phone",
        missing: "Students who own a phone",
        high: false,
      },
    ],
  },
  {
    who: "A town",
    goal: "the percent of adults in the town who have a job",
    result: "percent who have a job",
    population: "All adults in the town",
    members: "adults",
    size: 4300,
    others: ["All adults who have a job", "All people in the town, adults and children"],
    groups: [
      {
        sample: "adults who leave an office building at the end of the workday",
        missing: "Adults who do not have a job",
        high: true,
      },
      {
        sample: "adults who are at home at 10 a.m. on a Tuesday",
        missing: "Adults who work on Tuesday mornings",
        high: false,
      },
    ],
  },
];
/** The members of these studies can answer a message. Apples and lamps cannot. */
const PEOPLE = STUDIES.filter((s) => s.members !== "apples" && s.members !== "lamps");
const replies = (s: Study, n: number) =>
  s.members === "homes"
    ? `the first ${n} homes whose owners reply to an open message`
    : `the first ${n} ${s.members} who reply to an open message`;
const sampleSize = (i: number) => at([40, 60, 50, 80, 30, 75, 45], i);
const RANDOM_WAYS = [
  (s: Study, n: number) => `${n} random ${s.members} from the full list`,
  (s: Study, n: number) => `${n} ${s.members} selected by random numbers from the full list`,
  (s: Study, n: number) =>
    `the ${n} ${s.members} whose slips you draw from a box with all the slips`,
];
const NO_GROUP = "No group. Each member has the same chance";
const EFFECTS = ["Probably too high", "Probably too low", "No bias in one direction"];
const effectOf = (group?: Group) => EFFECTS[group ? (group.high ? 0 : 1) : 2];
/** Kind 0 and 1 are the two biased groups. Kind 2 is a random sample. */
const sampleOf = (s: Study, kind: number, n: number) =>
  kind === 2
    ? `The study uses ${n} ${s.members}. A computer selects them at random from the full list of the population`
    : `The study uses only ${n} ${s.groups[kind].sample}`;
const sampleName = (s: Study, kind: number, n: number) =>
  kind === 2
    ? `The ${n} ${s.members} that the computer selects`
    : `The ${n} ${s.groups[kind].sample}`;

const sampleBias = rotate(
  (i) => {
    const s = at(STUDIES, i);
    const kind = i % 3;
    const n = sampleSize(i);
    const group: Group | undefined = s.groups[kind];
    return q(
      `${s.who} wants to find ${s.goal}. ${sampleOf(s, kind, n)}. Identify the population. Then explain the possible bias.`,
      [
        pick("Population", [s.population, ...s.others], s.population),
        pick(
          "Group with little or no chance to be in the sample",
          [s.groups[0].missing, s.groups[1].missing, NO_GROUP],
          group ? group.missing : NO_GROUP,
        ),
        pick(`Effect of the method on the ${s.result}`, EFFECTS, effectOf(group)),
      ],
      "The population is the full group in the goal. Compare it with the sample. Who is not in the sample? How are these members different?",
    );
  },
  (i) => {
    const [place, groupA, groupB, says] = at(
      [
        ["A school", "take a bus", "do not take a bus", "want a later start"],
        ["A school", "are in a sports team", "are not in a sports team", "want a new gym"],
        ["A company", "work at night", "work in the day", "want free parking"],
        ["A club", "live in the city", "live outside the city", "want evening meetings"],
        ["A college", "live on campus", "live at home", "want a longer lunch"],
        ["A town", "own a dog", "do not own a dog", "want a dog park"],
        ["A gym", "come in the morning", "come in the evening", "want more machines"],
      ],
      i,
    );
    const effect = i % 3;
    const s = source(7200 + i);
    const a = 100 * s.int(2, 4);
    const b = 100 * s.int(5, 9);
    const share = [
      [0.8, 0.2],
      [0.2, 0.7],
      [0.6, 0.6],
    ][effect];
    const [yesA, yesB] = [Math.round(a * share[0]), Math.round(b * share[1])];
    const n = at([40, 50, 60], i + Math.floor(i / 3));
    const yes = Math.round(n * share[0]);
    return q(
      `${place} has ${show(a + b)} members. Of these, ${a} ${groupA} and ${b} ${groupB}. The leader asks ${n} of the members who ${groupA}. In this sample, ${yes} members say that they ${says}. Later, the leader asks all the members. Then ${yesA} members who ${groupA} and ${yesB} members who ${groupB} say that they ${says}. Examine how the first method affected the result.`,
      [
        ["Members with no chance to be in the first sample", b],
        [`Members of the population who ${says}`, yesA + yesB],
        pick(
          "Part of the first sample that wants this, compared with the part of the population",
          ["Much greater", "Much less", "About the same"],
          ["Much greater", "Much less", "About the same"][effect],
        ),
      ],
      "The population is all the members. Use both groups. Then write each part as a fraction and compare the two fractions.",
    );
  },
  (i) => {
    const s = at(STUDIES, i * 2 + 5);
    const n = sampleSize(i + 2);
    const order = at(
      [
        [0, 1, 2],
        [2, 0, 1],
        [1, 2, 0],
        [0, 2, 1],
        [1, 0, 2],
        [2, 1, 0],
      ],
      i,
    );
    const names = ["Method 1", "Method 2", "Method 3"];
    const named = (kind: number) => names[order.indexOf(kind)];
    const asked = i % 2;
    return q(
      `${s.who} wants to find ${s.goal}. There are three methods. ${order
        .map(
          (kind, j) =>
            `Method ${j + 1}: use ${n} ${kind === 2 ? `${s.members} that a computer selects at random from the full list` : s.groups[kind].sample}.`,
        )
        .join(" ")} Compare the methods.`,
      [
        pick("Method without sample bias", names, named(2)),
        pick(`Method with a ${s.result} that is probably too high`, names, named(0)),
        pick(
          `Who is missing in the method with a result that is probably ${asked ? "too low" : "too high"}?`,
          [s.groups[0].missing, s.groups[1].missing, "Members that a computer selects"],
          s.groups[asked].missing,
        ),
      ],
      "For each method, ask who can be in the sample. Then ask if these members are different from the full population.",
    );
  },
  (i) => {
    const s = at(PEOPLE, i * 4 + 2);
    const n = sampleSize(i + 4);
    const problems = [
      "The members choose themselves",
      "The method uses only one part of the population",
      "The sample is too small to represent the population",
    ];
    const texts = [
      `It uses ${replies(s, n)}.`,
      `It uses ${n} ${at(s.groups, i).sample}.`,
      `It uses 3 ${s.members} that a computer selects at random from the full list.`,
    ];
    const [a, b] = at(
      [
        [0, 1],
        [1, 2],
        [2, 0],
        [1, 0],
        [2, 1],
        [0, 2],
      ],
      i,
    );
    return q(
      `${s.who} wants to find ${s.goal}. There are ${show(s.size)} ${s.members}. Two methods are possible. Method 1: ${texts[a]} Method 2: ${texts[b]} Find the main problem of each method.`,
      [
        ["Number of members in the population", s.size],
        pick("Main problem of method 1", problems, problems[a]),
        pick("Main problem of method 2", problems, problems[b]),
      ],
      "Ask three questions about each method. Who selects the members? Which members can be selected? How many members are in the sample?",
    );
  },
);

/** [asker, groups, one goal for each group] */
const SETTINGS: [string, [string, string, string, string], [string, string, string, string]][] = [
  [
    "A school leader asks 40 students at the main door.",
    [
      "All students in the school",
      "All grade 10 students in the school",
      "All students in the sports teams of the school",
      "All teenagers in the city",
    ],
    [
      "decide which color to use for the new hall of the school",
      "decide where the grade 10 trip goes",
      "decide which color the sports teams wear",
      "find how much time a teenager in the city usually sleeps",
    ],
  ],
  [
    "A mall owner asks 60 people near the food area.",
    [
      "All visitors of the mall",
      "All people who eat at the mall",
      "All workers in the stores of the mall",
      "All people who park a car at the mall",
    ],
    [
      "find the most popular store of the mall",
      "decide which meals to add to the food area",
      "find the best time for the work breaks in the stores",
      "decide if the parking places are wide enough",
    ],
  ],
  [
    "A city worker asks 80 people at a bus stop.",
    [
      "All people who live in the city",
      "All people who ride the city buses",
      "All people who drive the city buses",
      "All owners of a store in the city",
    ],
    [
      "find how the residents want to celebrate the birthday of the city",
      "find how long a bus rider usually waits",
      "find if the bus drivers like their new uniforms",
      "find how the new street lights affect the sales of the stores",
    ],
  ],
  [
    "A doctor asks 50 people in the waiting room of a clinic.",
    [
      "All patients of the clinic",
      "All patients of the clinic who are children",
      "All nurses of the clinic",
      "All adults in the town",
    ],
    [
      "find if the patients like the new opening hours",
      "decide which toys to buy for the young patients",
      "find how many hours the nurses stand each day",
      "find what part of the adults in the town smoke",
    ],
  ],
  [
    "A theater manager asks 45 people after a Friday show.",
    [
      "All visitors of the theater",
      "All visitors of the Friday show",
      "All actors of the theater",
      "All people who bought a ticket on the website",
    ],
    [
      "decide which kinds of shows the theater offers next year",
      "find if the Friday visitors liked the new singer",
      "decide where the actors can keep their clothes",
      "find if it is easy to buy a ticket on the website",
    ],
  ],
  [
    "A sports club asks 35 people at a swim class.",
    [
      "All members of the club",
      "All members who take a swim class",
      "All coaches of the club",
      "All parents of members who are children",
    ],
    [
      "find how the members rate the club",
      "find if the water is too cold for the swim classes",
      "find how much training the coaches need",
      "find how the parents bring their children to the club",
    ],
  ],
];
const GOAL_PAIRS = [
  [1, 0],
  [2, 3],
  [0, 2],
  [3, 1],
  [2, 1],
  [3, 0],
  [1, 2],
];

const intendedPopulation = rotate(
  (i) => {
    const s = at(STUDIES, i);
    const kind = (i + Math.floor(i / 15)) % 3;
    const n = sampleSize(i + 1);
    const wrongKind = kind === 0 ? 1 : 0;
    return q(
      `${s.who} wants to find ${s.goal}. ${sampleOf(s, kind, n)}. Identify the intended population and the sample.`,
      [
        pick(
          "Intended population",
          [s.population, ...s.others, upper(`all ${s.groups[wrongKind].sample}`)],
          s.population,
        ),
        pick(
          "Sample",
          [
            sampleName(s, kind, n),
            `The ${n} ${s.groups[wrongKind].sample}`,
            s.population,
            kind === 2 ? s.others[0] : upper(`all ${s.groups[kind].sample}`),
          ],
          sampleName(s, kind, n),
        ),
      ],
      "Read the goal again. The result must be true for one full group. Only some members of a group give data.",
    );
  },
  (i) => {
    const s = at(STUDIES, i * 2 + 1);
    const r = source(8200 + i);
    const n = sampleSize(i);
    const size = s.size + 10 * r.int(1, 30);
    const part = n + 5 * r.int(4, 12);
    const answered = n - r.int(2, 9);
    const g = s.groups[i % 2];
    return q(
      Math.floor(i / 2) % 2
        ? `A study for ${s.who[0].toLowerCase() + s.who.slice(1)} gets data from ${answered} of ${n} selected ${s.members}. It selected these ${n} from a group of ${part}. This group has only ${g.sample}. The goal of the study is to find ${s.goal}. There are ${show(size)} ${s.members} in this full group.`
        : `${s.who} wants to find ${s.goal}. There are ${show(size)} ${s.members} in this full group. Of these, ${part} are ${g.sample}. The study selects ${n} of these ${part}. It gets data from ${answered} of the ${n}.`,
      [
        ["Number of members in the intended population", size],
        ["Number of members in the sample that gives data", answered],
        pick("Intended population", [s.population, ...s.others], s.population),
      ],
      "Find the full group that the goal names. Then find the number for this group. The other numbers are for smaller groups.",
    );
  },
  (i) => {
    const [asker, groups, goals] = at(SETTINGS, i);
    const [a, b] = at(GOAL_PAIRS, i + 2 * Math.floor(i / 6));
    return q(
      `${asker} The survey has two goals. Goal 1: ${goals[a]}. Goal 2: ${goals[b]}. Identify the intended population for each goal.`,
      [
        pick("Intended population for goal 1", groups, groups[a]),
        pick("Intended population for goal 2", groups, groups[b]),
      ],
      "Do not start with the place of the survey. Ask about which full group the leader wants to know something.",
    );
  },
);

const FAIRNESS = [
  "Each member has the same chance",
  "Part of the population has no chance",
  "The members choose themselves",
];
const CHANGES = [
  "Select from the full population, not only from one group",
  "Select the members at random, not by the first replies",
  "Select many more members in the same way",
];

const unbiasedMethod = rotate(
  (i) => {
    const s = at(PEOPLE, i);
    const n = sampleSize(i);
    const good = `Use ${at(RANDOM_WAYS, i)(s, n)}`;
    const flip = i % 2;
    return q(
      `${s.who} wants to find ${s.goal}. A full list has all ${show(s.size)} ${s.members}. Select a sampling method without bias. Then examine this other method: use ${n} ${s.groups[flip].sample}.`,
      [
        pick(
          "Method without bias",
          [
            good,
            `Use ${n * 2} random ${s.groups[1 - flip].sample}`,
            `Use ${replies(s, n)}`,
            i % 2
              ? `Use the first ${n} ${s.members} in alphabetical order on the full list`
              : `Use the ${n} ${s.members} that you can reach most easily on your way home`,
          ],
          good,
        ),
        pick(
          "Who has little or no chance in the other method?",
          [s.groups[0].missing, s.groups[1].missing, NO_GROUP],
          s.groups[flip].missing,
        ),
      ],
      "Name the full population. In a method without bias, each member has the same chance and nobody chooses to be in the sample.",
    );
  },
  (i) => {
    const s = at(PEOPLE, i * 2 + 3);
    const n = 200 + 10 * ((i * 7) % 45);
    const { members, numbers, skips } = until(
      9200 + i,
      (t) => {
        const chosen = Array.from({ length: 5 }, () => t.int(1, n));
        const out = Array.from({ length: 1 + (i % 3) }, () => t.int(n + 1, 999));
        const again = Array.from({ length: 1 + (Math.floor(i / 2) % 2) }, (_, j) => chosen[j]);
        const drawn = [...chosen];
        // A number that is too large can be anywhere before the last member.
        for (const x of out) drawn.splice(t.int(0, drawn.length - 1), 0, x);
        // A repeated number comes after its first use and before the last member.
        for (const x of again) drawn.splice(t.int(drawn.indexOf(x) + 1, drawn.length - 1), 0, x);
        return { members: chosen, numbers: drawn, skips: out.length + again.length };
      },
      (made) => differ(made.members),
    );
    return q(
      `${s.who} makes a random sample of 5 from ${n} ${s.members}. Each member of the population gets one number from 1 to ${n}. A computer gives these random numbers in this order: ${numbers.join(", ")}. Skip a number that no member has. Skip a number that you already used. Which members are in the sample?`,
      [
        ["Third member of the sample (number)", members[2]],
        ["Fifth member of the sample (number)", members[4]],
        ["Quantity of random numbers that you skip", skips],
      ],
      `Go through the list from left to right. Test if each number is from 1 to ${n} and if it is new.`,
    );
  },
  (i) => {
    const s = at(PEOPLE, i * 4 + 1);
    const kind = i % 3;
    const n = sampleSize(i + 3);
    const g = s.groups[Math.floor(i / 3) % 2];
    const part = n + 20 * (2 + (i % 7));
    const plan = [
      `The present plan selects ${n} at random from only the ${part} ${g.sample}.`,
      `The present plan sends an open message to all ${show(s.size)}. It uses the ${n} replies that come first.`,
      `The present plan selects 4 at random from all ${show(s.size)} members of the population.`,
    ][kind];
    const reach = kind === 0 ? part : s.size;
    return q(
      `${s.who} wants to find ${s.goal}. The population has ${show(s.size)} ${s.members}. ${plan} Improve the plan.`,
      [
        ["Members of the population that the present plan can never select", s.size - reach],
        ["Members in the present sample", kind === 2 ? 4 : n],
        pick("Most important change", CHANGES, CHANGES[kind]),
      ],
      "Examine the plan in three steps. Can it select each member? Is the selection random? Is the sample large enough?",
    );
  },
  (i) => {
    const s = at(PEOPLE, i * 7 + 2);
    const n = sampleSize(i + 5);
    const order = at(
      [
        [0, 1, 2],
        [1, 0, 0],
        [2, 0, 1],
        [0, 2, 1],
        [1, 2, 0],
        [1, 1, 2],
        [0, 1, 0],
      ],
      i,
    );
    const plans = order.map((kind, j) =>
      kind === 0
        ? at(RANDOM_WAYS, i + j)(s, n)
        : kind === 1
          ? `${n} random ${s.groups[(i + j) % 2].sample}`
          : replies(s, n),
    );
    return q(
      `${s.who} wants to find ${s.goal}. The population has ${show(s.size)} ${s.members}. There are three plans for the sample. ${plans.map((p, j) => `Plan ${j + 1}: ${p}.`).join(" ")} Test each plan for bias.`,
      order.map((kind, j) => pick(`Plan ${j + 1}`, FAIRNESS, FAIRNESS[kind])),
      "The word random is not sufficient. Ask which list the random choice uses. Ask also who decides if a member is in the sample.",
    );
  },
);

// ---------- 335: axis scale ----------

const LOOKS = ["Larger", "Smaller", "The same"];
/** [data, unit] with two values. */
const PAIRS_OF: [string, string][] = [
  ["The sales of a store in two weeks", "dollars"],
  ["The water use of a home in two months", "gallons"],
  ["The mass of the fruit that a farm sold in two weeks", "kilograms"],
  ["The distance that a truck drove in two weeks", "miles"],
  ["The time of all phone calls in two weeks", "minutes"],
  ["The amount of water in a tank on two days", "liters"],
];
const SMALL_PAIRS: [string, string][] = [
  ["The number of books that a class read in two weeks", "books"],
  ["The points of a player in two games", "points"],
  ["The number of birds in a garden on two days", "birds"],
  ["The distance of a runner in two weeks", "miles"],
  ["The number of pies that a shop sold on two days", "pies"],
];
const HEIGHT_EFFECTS = [
  "The bars become taller and their difference looks larger",
  "The bars become shorter and their difference looks smaller",
  "The bars stay the same because the data stay the same",
];

const axisScale = rotate(
  (i) => {
    const [title, unit] = at(PAIRS_OF, i);
    const kind = i % 3;
    const cm = at([10, 12, 8], i + Math.floor(i / 3));
    // Values and axes are multiples of the same unit, so each distance is exact.
    const u = at([5, 10, 2, 20, 50], i);
    const s = source(10100 + i);
    const a = u * cm * 2 + u * s.int(1, 3);
    const b = a + u * s.int(2, cm - 4);
    const near: [number, number] = [u * cm * 2, u * cm * 3];
    const wide: [number, number] = [0, u * cm * 4];
    const [one, two] = [
      [wide, near],
      [near, wide],
      [near, [near[0] - u, near[1] - u] as [number, number]],
    ][kind];
    const gap = ([low, high]: [number, number]) => ((b - a) * cm) / (high - low);
    return q(
      `${title}: ${show(a)} ${unit}, then ${show(b)} ${unit}. Two line graphs show these data. Each vertical axis is ${cm} cm long. The axis of graph 1 goes from ${show(one[0])} to ${show(one[1])}. The axis of graph 2 goes from ${show(two[0])} to ${show(two[1])}. How far apart, in the vertical direction, are the two points on each graph?`,
      [
        ["Vertical distance on graph 1 (cm)", gap(one)],
        ["Vertical distance on graph 2 (cm)", gap(two)],
        pick("The increase on graph 2, compared with graph 1, looks", LOOKS, LOOKS[kind]),
      ],
      `Find how many ${unit} there are for each centimeter of an axis. Then change the difference of the data to centimeters.`,
    );
  },
  (i) => {
    const [title, unit] = at(PAIRS_OF, i + 2);
    // Bar heights above the start of the axis: p for A and p·k for B.
    const [start, p, k] = at(
      [
        [40, 10, 3],
        [0, 25, 2],
        [60, 20, 4],
        [0, 20, 3],
        [190, 10, 5],
        [0, 80, 1.25],
        [70, 10, 5],
        [0, 40, 1.5],
        [150, 50, 3],
        [0, 50, 2.5],
        [45, 5, 6],
        [0, 200, 1.2],
      ],
      i,
    );
    const a = start + p;
    const b = start + p * k;
    return q(
      `${title.replace("The", "A bar graph shows the")}: bar A is ${show(a)} ${unit} and bar B is ${show(b)} ${unit}. The vertical axis starts at ${show(start)}. A reader compares only the heights of the bars. Give the first two answers as decimals or fractions.`,
      [
        ["Bar B looks this many times as tall as bar A", k],
        ["The value of B is this many times the value of A", b / a],
        pick(
          "The difference in the graph, compared with the true difference, looks",
          ["Too large", "Too small", "Correct"],
          start === 0 ? "Correct" : "Too large",
        ),
      ],
      "The height of a bar starts at the first number on the axis, not always at 0. Find both heights. Then divide.",
    );
  },
  (i) => {
    const cm = at([10, 20, 5], i);
    const grow = i % 2;
    const [title, unit] = at(SMALL_PAIRS, i + 4);
    const s = source(10300 + i);
    const top = at([10, 20, 50], i + Math.floor(i / 3));
    const a = s.int(2, 4) * (top / 10);
    const b = s.int(6, 9) * (top / 10);
    const factor = at([10, 4, 5], i + Math.floor(i / 2));
    const [first, second] = grow ? [top * factor, top] : [top, top * factor];
    const height = (v: number, t: number) => round((v * cm) / t, 4);
    const asked = i % 4 < 2 ? 0 : 1;
    return q(
      `${title}: ${a} and ${b} ${unit}. You make a bar graph with a vertical axis from 0 to ${first}. Then you make the graph again with an axis from 0 to ${second}. Each axis is ${cm} cm long. What is the effect of the new scale?`,
      [
        [`Height of the bar for ${b} ${unit} on the first graph (cm)`, height(b, first)],
        [`Height of the bar for ${b} ${unit} on the second graph (cm)`, height(b, second)],
        [
          `Difference of the two bar heights on the ${asked ? "second" : "first"} graph (cm)`,
          height(b - a, asked ? second : first),
        ],
        pick("Effect of the new scale", HEIGHT_EFFECTS, HEIGHT_EFFECTS[grow ? 0 : 1]),
      ],
      "Find what part of the full axis each bar fills. Multiply this part by the length of the axis.",
    );
  },
  (i) => {
    const [title, unit] = at(PAIRS_OF, i + 1);
    const cm = at([10, 12, 15, 20], i);
    const per = at([5, 2, 20, 10, 0.5], i);
    const low = per * at([20, 12, 0, 30, 8], i + 2);
    const s = source(10400 + i);
    const h1 = s.int(1, 4);
    const h2 = h1 + s.int(3, cm - 5);
    const values = [low + h1 * per, low + h2 * per];
    const other = per * cm * 10;
    return q(
      `${title}. The vertical axis is ${cm} cm long. It goes from ${show(low)} to ${show(low + per * cm)} ${unit}. The points on the graph are ${h1} cm and ${h2} cm above the bottom of the axis. Read the data. Then plan a new axis of ${cm} cm from 0 to ${show(other)}.`,
      [
        [`First value (${unit})`, values[0]],
        [`Second value (${unit})`, values[1]],
        ["Vertical distance between the two points on the new graph (cm)", (h2 - h1) / 10],
      ],
      "Find the value of 1 cm on the present axis. Remember the number at the bottom of the axis. Do the same for the new axis.",
    );
  },
  (i) => {
    // Relative frequencies. The axis starts above 0.
    const [title, groups] = at(
      [
        ["heights of the players", ["61–65 in", "66–70 in", "71–75 in", "76–80 in"]],
        ["earnings of the workers", ["$20,000", "$30,000", "$40,000", "$50,000"]],
        ["ages of the members", ["10–19", "20–29", "30–39", "40–49"]],
        ["sizes of the shirts", ["small", "medium", "large", "very large"]],
      ] as [string, string[]][],
      i,
    );
    const lifts = at(
      [
        [1, 2, 3, 6],
        [2, 4, 3, 1],
        [4, 1, 2, 5],
        [3, 6, 1, 2],
        [2, 1, 6, 3],
        [5, 2, 1, 4],
      ],
      i,
    );
    const startAt = (100 - total(lifts)) / 4;
    const parts = lifts.map((x) => startAt + x);
    const least = lifts.indexOf(1);
    const top = lifts.indexOf(Math.max(...lifts));
    const zero = i % 2 === 0;
    const cut = Math.floor(startAt);
    const base = zero ? 0 : cut;
    const text = (x: number) => round(x / 100, 4);
    return q(
      `A flyer shows the ${title}. The parts of the full group are: ${groups
        .map((g, j) => `${g}: ${text(parts[j])}`)
        .join(
          ", ",
        )}. The vertical axis of the bar graph starts at ${text(base)}. On this axis, 1 cm is 0.01. A reader looks only at the bars. The flyer says that most of the group is in the last two categories.`,
      [
        [`Height of the bar for ${groups[top]} (cm)`, round(parts[top] - base, 4)],
        [`Height of the bar for ${groups[least]} (cm)`, round(parts[least] - base, 4)],
        [
          "True part of the group in the last two categories together",
          round(text(parts[2]) + text(parts[3]), 4),
        ],
        pick(
          "The difference between these two bars, compared with the data, looks",
          ["Too large", "Too small", "Correct"],
          zero ? "Correct" : "Too large",
        ),
      ],
      "Subtract the start of the axis from each part. Then use the scale. Compare how many times as tall one bar is with the data.",
    );
  },
  (i) => {
    // Unequal intervals on the horizontal axis. The last interval is wider than the others.
    const [title, unit, start, width] = at(
      [
        ["earnings of one worker", "thousand dollars", 20, 10],
        ["waiting time of one patient", "minutes", 0, 5],
        ["age of one member", "years", 10, 10],
        ["mass of one package", "kilograms", 0, 2],
      ] as [string, string, number, number][],
      i,
    );
    const times = 2 + (i % 2);
    const s = source(10600 + i);
    const each = s.int(8, 11);
    const last = each * times;
    const narrow = until(
      10650 + i,
      (r) => {
        const first = [r.int(9, 30), r.int(9, 30), r.int(9, 30)];
        return [...first, 100 - last - total(first)];
      },
      (v) =>
        differ(v) && v.every((x) => x >= 5 && x <= 35 && x !== each) && v[i % 4] === Math.max(...v),
    );
    const names = [
      ...intervalNames(start, width, 4),
      `${start + 4 * width}–${start + (4 + times) * width}`,
    ];
    const parts = [...narrow, last].map((x) => round(x / 100, 2));
    return q(
      `A graph shows the probability distribution of the ${title} (${unit}): ${names.map((name, j) => `${name}: ${parts[j].toFixed(2)}`).join(", ")}. All five bars have the same width on paper. The last interval is wider than the others, so the horizontal scale is not equal. Compare the intervals fairly.`,
      [
        [`Number of ${width}-unit intervals that fit in the last interval`, times],
        [`Mean probability for each ${width} units in the last interval`, round(each / 100, 2)],
        pick(`Interval with the greatest probability for each ${width} units`, names, names[i % 4]),
      ],
      "Find the width of each interval. Share the probability of the last interval equally between parts that are as wide as the other intervals.",
    );
  },
);

// ---------- 336: wording of a survey ----------

type Topic = {
  /** [neutral, with a good word, with a bad word] */
  thing: [string, string, string];
  words: [good: string, bad: string, plain: string];
  pro: string;
  con: string;
};
const TOPICS: Topic[] = [
  {
    thing: [
      "music classes in schools",
      "valuable music classes in schools",
      "needless music classes in schools",
    ],
    words: ["valuable", "needless", "schools"],
    pro: "Music education enriches student learning.",
    con: "Music classes take time away from reading and math.",
  },
  {
    thing: ["a new city park", "a beautiful new city park", "a useless new city park"],
    words: ["beautiful", "useless", "city"],
    pro: "A park gives children a safe place to play.",
    con: "A park costs the taxpayers millions of dollars.",
  },
  {
    thing: [
      "a later start of the school day",
      "a healthy later start of the school day",
      "a lazy later start of the school day",
    ],
    words: ["healthy", "lazy", "school day"],
    pro: "Students who sleep more get better results.",
    con: "A later start leaves less time for sports and jobs.",
  },
  {
    thing: ["school uniforms", "smart school uniforms", "ugly school uniforms"],
    words: ["smart", "ugly", "school"],
    pro: "Uniforms help all students feel equal.",
    con: "Uniforms take away the freedom of students.",
  },
  {
    thing: [
      "a bike lane on Main Street",
      "a safe bike lane on Main Street",
      "an annoying bike lane on Main Street",
    ],
    words: ["safe", "annoying", "Main Street"],
    pro: "Bike lanes save lives.",
    con: "Bike lanes make traffic much slower.",
  },
  {
    thing: [
      "a fee for plastic bags",
      "a wise fee for plastic bags",
      "an unfair fee for plastic bags",
    ],
    words: ["wise", "unfair", "plastic bags"],
    pro: "Plastic bags kill many sea animals.",
    con: "A bag fee takes money from poor families.",
  },
  {
    thing: [
      "longer opening hours of the library",
      "helpful longer opening hours of the library",
      "wasteful longer opening hours of the library",
    ],
    words: ["helpful", "wasteful", "library"],
    pro: "Longer hours help students who work in the day.",
    con: "Longer hours mean higher costs for the town.",
  },
  {
    thing: ["homework on weekends", "useful homework on weekends", "boring homework on weekends"],
    words: ["useful", "boring", "weekends"],
    pro: "Weekend homework prepares students for college.",
    con: "Weekend homework takes time away from families.",
  },
  {
    thing: ["a new stadium", "an exciting new stadium", "an overpriced new stadium"],
    words: ["exciting", "overpriced", "new"],
    pro: "A stadium creates many jobs.",
    con: "A stadium brings noise and heavy traffic.",
  },
  {
    thing: [
      "phones in the classroom",
      "practical phones in the classroom",
      "distracting phones in the classroom",
    ],
    words: ["practical", "distracting", "classroom"],
    pro: "Phones give students fast access to information.",
    con: "Phones make it hard for students to listen.",
  },
  {
    thing: ["a night bus", "a convenient night bus", "a pointless night bus"],
    words: ["convenient", "pointless", "bus"],
    pro: "A night bus brings people home safely.",
    con: "A night bus is almost empty most of the time.",
  },
  {
    thing: [
      "dogs on the town beach",
      "friendly dogs on the town beach",
      "dirty dogs on the town beach",
    ],
    words: ["friendly", "dirty", "town beach"],
    pro: "Dogs need space to run and be happy.",
    con: "Dogs can scare small children.",
  },
  {
    thing: [
      "a food truck at the school",
      "a tasty food truck at the school",
      "a greasy food truck at the school",
    ],
    words: ["tasty", "greasy", "school"],
    pro: "A food truck gives students more choice.",
    con: "A food truck leaves garbage on the ground.",
  },
  {
    thing: [
      "solar panels on the town hall",
      "modern solar panels on the town hall",
      "costly solar panels on the town hall",
    ],
    words: ["modern", "costly", "town hall"],
    pro: "Solar panels keep the air clean.",
    con: "Solar panels make the old building less attractive.",
  },
  {
    thing: [
      "a four-day school week",
      "a relaxing four-day school week",
      "a risky four-day school week",
    ],
    words: ["relaxing", "risky", "school"],
    pro: "A free day gives students time to rest.",
    con: "With a free day, students learn less.",
  },
];
const ASK = [
  (thing: string) => `Do you support ${thing}?`,
  (thing: string) => `What is your opinion of ${thing}?`,
  (thing: string) => `Are you for or against ${thing}?`,
];
/** Three questions on one subject. Only the first is neutral. Its length does not show this. */
const rewrites = (thing: readonly string[], i: number) => [
  i % 2
    ? `Are you for or against ${thing[0]}, or do you have no opinion?`
    : `What is your opinion of ${thing[0]}?`,
  `${i % 2 ? "Do you support" : "What is your opinion of"} ${thing[1 + (Math.floor(i / 2) % 2)]}?`,
  i % 2
    ? `Why ${Math.floor(i / 3) % 2 ? "do you like" : "are you against"} ${thing[0]}?`
    : `Why do so many people ${Math.floor(i / 3) % 2 ? "like" : "dislike"} ${thing[0]}?`,
];
const SIDES = ["Support", "Opposition", "No side"];
const WORDING = [
  "A statement before the question supports one side",
  "A word in the question makes the subject sound good or bad",
  "The question tells what other people think",
  "No problem. The wording is neutral",
];
/** [choice A, choice B] and words that make each one sound better or worse. */
const CHOICES: [string, string, [string, string], [string, string]][] = [
  ["salad", "steak", ["fresh", "dull"], ["delicious", "greasy"]],
  ["movie", "play", ["thrilling", "silly"], ["charming", "slow"]],
  ["train", "bus", ["fast", "noisy"], ["comfortable", "crowded"]],
  ["museum", "zoo", ["fascinating", "dusty"], ["wonderful", "smelly"]],
  ["novel", "poem", ["gripping", "long-winded"], ["lovely", "confusing"]],
  ["football game", "concert", ["exciting", "endless"], ["magical", "loud"]],
  ["cake", "fruit bowl", ["rich", "heavy"], ["healthy", "boring"]],
  ["beach trip", "mountain trip", ["sunny", "sandy and hot"], ["peaceful", "exhausting"]],
];

const surveyWording = rotate(
  (i) => {
    const t = at(TOPICS, i);
    const kind = at([0, 3, 2, 1], i);
    const good = (i + Math.floor(i / 4)) % 2 === 0;
    const ask = at(ASK, i);
    const [neutral, ...biased] = rewrites(t.thing, i);
    const text = [
      `${good ? t.pro : t.con} ${ask(t.thing[0])}`,
      ask(t.thing[good ? 1 : 2]),
      `Most people in the town ${good ? "want" : "do not want"} ${t.thing[0]}. ${ask(t.thing[0])}`,
      ask(t.thing[0]),
    ][kind];
    return q(
      `A survey asks: "${text}" Identify potential bias in this wording.`,
      [
        pick("Main problem in the wording", WORDING, WORDING[kind]),
        pick("Side that the wording favors", SIDES, kind === 3 ? SIDES[2] : SIDES[good ? 0 : 1]),
        pick("Neutral question on this subject", [neutral, ...biased], neutral),
      ],
      "Read each part of the survey. Look for facts that support only one side, words of praise or blame, and pressure from other people.",
    );
  },
  (i) => {
    const t = at(TOPICS, i * 2 + 1);
    const ask = at(ASK, i * 2);
    const order = at(
      [
        [0, 1, 2],
        [2, 0, 1],
        [1, 2, 0],
        [0, 2, 1],
        [1, 0, 2],
        [2, 1, 0],
      ],
      i,
    );
    const loaded = i % 2 === 0;
    const versions = loaded
      ? [`${t.pro} ${ask(t.thing[0])}`, `${t.con} ${ask(t.thing[0])}`, ask(t.thing[0])]
      : [ask(t.thing[1]), ask(t.thing[2]), ask(t.thing[0])];
    const s = source(11200 + i);
    const n = at([50, 80, 60], i);
    const middle = s.int(20, 28);
    const yes = [middle + s.int(6, 18), middle - s.int(5, 15), middle];
    const names = ["Version 1", "Version 2", "Version 3"];
    // The numbers are for the neutral version and one other version. They do not show which is which.
    const other = i % 3 === 0 ? 1 : i % 3 === 1 ? 0 : Math.floor(i / 3) % 2;
    const tested = order.map((k, j) => ({ k, j })).filter(({ k }) => k === 2 || k === other);
    return q(
      `A town has three versions of a survey question. ${order
        .map((k, j) => `Version ${j + 1}: "${versions[k]}"`)
        .join(
          " ",
        )} The town tests only two versions, one of them neutral. Each of the two goes to ${n} random people. The numbers of people who support the subject are ${tested
        .map(({ k, j }) => `${yes[k]} for version ${j + 1}`)
        .join(" and ")}. Examine the wording and its effect.`,
      [
        pick("Version with neutral wording", names, names[order.indexOf(2)]),
        pick("Version that favors support", names, names[order.indexOf(0)]),
        [
          "Change in the number of supporters from the neutral version to the other tested version. Enter a negative number for a decrease",
          yes[other] - yes[2],
        ],
      ],
      "First compare the words of the three versions. Then start with the number for the neutral version.",
    );
  },
  (i) => {
    const t = at(TOPICS, i * 4 + 2);
    const good = i % 2;
    const ask = at(ASK, i);
    const [neutral, ...biased] = rewrites(t.thing, i + 1);
    return q(
      `A survey asks: "${ask(t.thing[good ? 1 : 2])}" Find the words that cause bias. Then select a better question.`,
      [
        pick(
          "Word or words that cause bias",
          [t.words[good ? 0 : 1], t.words[2], ["support", "opinion", "for or against"][i % 3]],
          t.words[good ? 0 : 1],
        ),
        pick("Side that these words favor", SIDES.slice(0, 2), SIDES[good ? 0 : 1]),
        pick("Neutral question on this subject", [neutral, ...biased], neutral),
      ],
      "Remove one word at a time. Does the question then give a different feeling? A neutral question also does not decide the opinion of the person.",
    );
  },
  (i) => {
    const [a, b, wordsA, wordsB] = at(CHOICES, i);
    // 0 favors A, 1 favors B, 2 is neutral.
    const favored = i % 3;
    const strong = Math.floor(i / 3) % 3;
    const phrase = (name: string, word: string) =>
      word ? `${/^[aeiou]/.test(word) ? "an" : "a"} ${word} ${name}` : `a ${name}`;
    const wordA =
      favored === 2
        ? ""
        : favored === 0
          ? strong === 1
            ? ""
            : wordsA[0]
          : strong === 0
            ? ""
            : wordsA[1];
    const wordB =
      favored === 2
        ? ""
        : favored === 1
          ? strong === 1
            ? ""
            : wordsB[0]
          : strong === 0
            ? ""
            : wordsB[1];
    const loaded = [wordA, wordB].filter(Boolean);
    const ask = (x: string, y: string) => `Do you prefer ${x} or ${y}?`;
    const neutral =
      i % 2
        ? `Which do you prefer: ${phrase(b, "")}, ${phrase(a, "")} or neither of the two?`
        : `Which do you prefer: ${phrase(b, "")} or ${phrase(a, "")}?`;
    const names = [upper(phrase(a, "")), upper(phrase(b, "")), "Neither choice"];
    const count = loaded.length;
    return q(
      `A company asks its customers: "${ask(phrase(a, wordA), phrase(b, wordB))}" Decide if the wording favors one choice.`,
      [
        pick("Choice that the wording favors", names, names[favored]),
        ["How many of the two choices have a word of praise or blame?", count],
        pick(
          "Neutral question for the next survey",
          [
            neutral,
            strong % 2
              ? `Which do you prefer: ${phrase(b, wordsB[0])} or ${phrase(a, "")}?`
              : `Which do you prefer: ${phrase(b, "")} or ${phrase(a, wordsA[0])}?`,
            `Why do you prefer ${phrase(b, "")} to ${phrase(a, "")}?`,
          ],
          neutral,
        ),
      ],
      "Look at the word before each choice. Does it make the choice sound better or worse? Neutral words only name the choice.",
    );
  },
);

// ---------- 346: standard deviation ----------

const squares = (xs: readonly number[]) => {
  const m = total(xs) / xs.length;
  return round(total(xs.map((x) => (x - m) ** 2)), 6);
};
/** True when the value is not near the middle between two hundredths. */
const clearRound = (x: number) => Math.abs(((x * 100) % 1) - 0.5) > 0.03;
/** Data with a mean of at most one decimal place and standard deviations that round safely. */
const spreadData = (key: number, low: number, high: number, n: number, wide = 12) =>
  until(
    key,
    (s) => {
      const base = s.int(low, Math.max(low, high - wide));
      return Array.from({ length: n }, () => s.int(base, base + wide));
    },
    (xs) => {
      const m = total(xs) / n;
      const ss = squares(xs);
      return (
        Math.abs(m * 10 - Math.round(m * 10)) < 1e-9 &&
        new Set(xs).size > 3 &&
        clearRound(Math.sqrt(ss / n)) &&
        clearRound(Math.sqrt(ss / (n - 1)))
      );
    },
  );
const meanOf = (xs: readonly number[]) => round(total(xs) / xs.length, 4);
const SD_HINT =
  "Find the mean. Subtract the mean from each value and square the result. Add the squares. Divide by the stated divisor. Then take the square root.";

const standardDeviation = rotate(
  (i) => {
    const [name, unit, low, high] = at(MEASURES, i);
    const n = 5 + (i % 3);
    const data = spreadData(12100 + i, low, high, n);
    return q(
      `The ${name} (${unit}) of a small group are ${list(data)}. These ${n} values are the entire population. Find the mean and the population standard deviation. Use the divisor n = ${n}.`,
      [
        [`Mean (${unit})`, meanOf(data)],
        ["Sum of the squared deviations from the mean", squares(data)],
        [
          `Population standard deviation (${unit}), to the nearest hundredth`,
          round(Math.sqrt(squares(data) / n), 2),
        ],
      ],
      SD_HINT,
    );
  },
  (i) => {
    const [name, unit, low, high] = at(MEASURES, i + 6);
    const n = 5 + ((i + 1) % 3);
    const data = spreadData(12200 + i, low, high, n);
    return q(
      `A random sample of ${name} (${unit}) from a large population is ${list(data)}. Find the mean and the sample standard deviation. For a sample of n values, use the divisor n − 1.`,
      [
        [`Mean (${unit})`, meanOf(data)],
        ["Divisor", n - 1],
        [
          `Sample standard deviation (${unit}), to the nearest hundredth`,
          round(Math.sqrt(squares(data) / (n - 1)), 2),
        ],
      ],
      SD_HINT,
    );
  },
  (i) => {
    const [name, unit, low, high] = at(MEASURES, i + 3);
    const same = i % 3 === 2;
    const a = spreadData(12300 + i, low, high, 5, 6 + (i % 2) * 8);
    // Equal spread: each value of group B is a fixed amount more than a value of group A.
    const b = same
      ? source(12340 + i).mix(a.map((x) => x + 3 + (i % 4)))
      : spreadData(12350 + i, low, high, 5, 14 - (i % 2) * 8);
    const sd = (xs: readonly number[]) => round(Math.sqrt(squares(xs) / 5), 2);
    const names = ["Group A", "Group B", "The spreads are equal"];
    return q(
      `The ${name} (${unit}) of two full groups are: group A ${list(a)}; group B ${list(b)}. Treat each group as an entire population and use the divisor 5. Compare the two distributions.`,
      [
        [`Mean of group A (${unit})`, meanOf(a)],
        [`Mean of group B (${unit})`, meanOf(b)],
        ["Standard deviation of group A, to the nearest hundredth", sd(a)],
        ["Standard deviation of group B, to the nearest hundredth", sd(b)],
        pick(
          "Group with the greater spread around its mean",
          names,
          sd(a) === sd(b) ? names[2] : sd(a) > sd(b) ? names[0] : names[1],
        ),
      ],
      `${SD_HINT} Do this for each group.`,
    );
  },
  (i) => {
    const [name, unit] = at(MEASURES, i + 9);
    const { n, ss } = until(
      12400 + i,
      (s) => ({ n: s.int(8, 20), ss: s.int(60, 900) }),
      (v) => clearRound(Math.sqrt(v.ss / v.n)) && clearRound(Math.sqrt(v.ss / (v.n - 1))),
    );
    return q(
      `A table of ${n} values shows ${name} (${unit}). The sum of the squared deviations from the mean is ${ss}. Find the population standard deviation with the divisor n. Then find the sample standard deviation with the divisor n − 1.`,
      [
        [
          `Population standard deviation (${unit}), to the nearest hundredth`,
          round(Math.sqrt(ss / n), 2),
        ],
        [
          `Sample standard deviation (${unit}), to the nearest hundredth`,
          round(Math.sqrt(ss / (n - 1)), 2),
        ],
      ],
      "The sum of the squares is ready. Divide it by the stated divisor. Then take the square root.",
    );
  },
);

// ---------- 347, 349, 350, 351 and 352: box plots ----------

const PLOT_NOTE = "The whiskers go to the least value and to the greatest value.";
/** Unordered whole-number data with five different summary values. */
const boxData = (key: number, low: number, high: number, n: number) =>
  until(
    key,
    (s) => Array.from({ length: n }, () => s.int(low, high)),
    (xs) => differ(five(xs)) && xs.join() !== sorted(xs).join(),
  );
const DECIMALS: [string, string, number, number][] = [
  ["amounts of soda in the cups", "ounces", 35, 37],
  ["shoe lengths", "inches", 9, 12],
  ["masses of the melons", "kilograms", 2, 6],
  ["prices of a gallon of fuel", "dollars", 2, 5],
  ["times of the swimmers", "minutes", 6, 10],
  ["widths of the leaves", "centimeters", 3, 9],
  ["amounts of rain", "inches", 0, 4],
];
const boxDecimals = (key: number, low: number, high: number, n: number) =>
  until(
    key,
    (s) => Array.from({ length: n }, () => s.int(low * 10, high * 10) / 10),
    (xs) => differ(five(xs)),
  );
const SUMMARY = [
  "Least value",
  "First quartile Q1",
  "Median",
  "Third quartile Q3",
  "Greatest value",
];

const interquartileRange = rotate(
  (i) => {
    const [name, unit, low, high] = at(MEASURES, i);
    const n = 8 + (i % 4);
    const data = boxData(13100 + i, low, high, n);
    const [, q1, , q3] = five(data);
    return q(
      `The ${name} (${unit}) are ${list(data)}. ${HALVES(n)} Find the interquartile range.`,
      [
        ["First quartile Q1 (left side of the box in a box plot)", q1],
        ["Third quartile Q3 (right side of the box in a box plot)", q3],
        [`Interquartile range (${unit})`, round(q3 - q1, 4)],
      ],
      "Write the data in order first. Find the middle of the lower half and the middle of the upper half.",
    );
  },
  (i) => {
    const [name, unit, low, high] = at(DECIMALS, i);
    const n = 7 + (i % 4);
    const data = boxDecimals(13200 + i, low, high, n);
    const [, q1, , q3] = five(data);
    return q(
      `The ${name} (${unit}) are ${list(data, 1)}. ${HALVES(n)} Find the interquartile range. Do not round.`,
      [
        ["First quartile Q1 (left side of the box in a box plot)", q1],
        ["Third quartile Q3 (right side of the box in a box plot)", q3],
        [`Interquartile range (${unit})`, round(q3 - q1, 4)],
      ],
      "Write the data in order first. If a half has an even number of values, its median is between two values.",
    );
  },
  (i) => {
    const [name, unit, low, high] = at(MEASURES, i + 4);
    const n = 7 + (i % 3);
    const scale = at([5, 2, 4, 10], i);
    const data = boxData(13300 + i, low, high, n);
    const [, q1, , q3] = five(data);
    return q(
      `The ${name} (${unit}) are ${list(data)}. ${HALVES(n)} You draw a box plot above a number line. On this line, 1 cm is ${scale} ${unit}. Find the interquartile range and the length of the box.`,
      [
        ["First quartile Q1", q1],
        ["Third quartile Q3", q3],
        [`Interquartile range (${unit})`, round(q3 - q1, 4)],
        ["Length of the box in the drawing (cm)", round((q3 - q1) / scale, 4)],
      ],
      "Write the data in order first. The box goes from one quartile to the other quartile.",
    );
  },
  (i) => {
    const [name, unit, low, high] = at(MEASURES, i + 8);
    const middle = Math.round((low + high) / 2);
    const kind = i % 3;
    const make = (key: number, narrow: boolean) =>
      narrow
        ? boxData(key, middle - 8, middle + 8, 8)
        : until(
            key,
            (s) => Array.from({ length: 8 }, () => s.int(low, high)),
            (xs) => differ(five(xs)) && five(xs)[3] - five(xs)[1] > 14,
          );
    const a = make(13400 + i, kind === 0);
    // Kind 2 has equal boxes: each value of group B is a fixed amount more than in group A.
    const b =
      kind === 2
        ? source(13480 + i).mix(a.map((x) => x + 2 + (i % 5)))
        : make(13450 + i, kind === 1);
    const iqr = (xs: number[]) => round(five(xs)[3] - five(xs)[1], 4);
    const names = ["Group A", "Group B", "The two boxes are equally long"];
    return q(
      `The ${name} (${unit}) of two groups are: group A ${list(a)}; group B ${list(b)}. ${HALVES(8)} You draw one box plot for each group on the same scale. Compare the two boxes.`,
      [
        [`Interquartile range of group A (${unit})`, iqr(a)],
        [`Interquartile range of group B (${unit})`, iqr(b)],
        pick(
          "Group with the longer box",
          names,
          iqr(a) === iqr(b) ? names[2] : iqr(a) > iqr(b) ? names[0] : names[1],
        ),
      ],
      "Work with one group at a time. Order the data, divide them into two halves and find the middle of each half.",
    );
  },
);

const rangeOf = (xs: readonly number[]) => round(Math.max(...xs) - Math.min(...xs), 4);
const dataRange = rotate(
  (i) => {
    const [name, unit, low, high] = at(MEASURES, i);
    const n = 8 + (i % 5);
    const s = source(14100 + i);
    const data = Array.from({ length: n }, () => s.int(low, high));
    return q(
      `The ${name} (${unit}) are ${list(data)}. Find the range of the data set. ${PLOT_NOTE.replace("The whiskers", "In a box plot, the whiskers")}`,
      [
        ["Left end of the box plot", Math.min(...data)],
        ["Right end of the box plot", Math.max(...data)],
        [`Range (${unit})`, rangeOf(data)],
      ],
      "Find the least value and the greatest value of all the data. The range is the distance between them.",
    );
  },
  (i) => {
    const [name, unit, low, high] = at(DECIMALS, i + 2);
    const n = 8 + (i % 3);
    const s = source(14200 + i);
    const hundredths = i % 2;
    const data = Array.from({ length: n }, () =>
      hundredths ? s.int(low * 20, high * 20) / 20 : s.int(low * 10, high * 10) / 10,
    );
    return q(
      `The ${name} (${unit}) are ${list(data, hundredths ? 2 : 1)}. Find the least value, the greatest value and the range. Do not round.`,
      [
        ["Least value (left end of a box plot)", Math.min(...data)],
        ["Greatest value (right end of a box plot)", Math.max(...data)],
        [`Range (${unit})`, rangeOf(data)],
      ],
      "Compare the whole numbers first. Then compare the decimal places.",
    );
  },
  (i) => {
    const data = until(
      14300 + i,
      (s) => Array.from({ length: 8 + (i % 3) }, () => s.int(-18, 14)),
      (xs) => differ(xs) && Math.min(...xs) < -3 && Math.max(...xs) > (i % 2 ? 2 : -40),
    );
    const [what, unit] = at(
      [
        ["The night temperatures of a town", "°C"],
        ["The score changes in a game", "points"],
        ["The heights of the steps of a pool, with 0 at the water,", "centimeters"],
      ],
      i,
    );
    return q(
      `${what} (${unit}) are ${list(data)}. Find the range. In a box plot, this is the distance between the two ends of the whiskers.`,
      [
        ["Least value (left end of the box plot)", Math.min(...data)],
        ["Greatest value (right end of the box plot)", Math.max(...data)],
        [`Range (${unit})`, rangeOf(data)],
      ],
      "Put the least value and the greatest value on a number line. The range is the distance between them, so it is not negative.",
    );
  },
  (i) => {
    const [name, unit, low, high] = at(MEASURES, i + 6);
    const s = source(14400 + i);
    const third = Math.round((high - low) / 3);
    const kind = i % 3;
    const group = (from: number, to: number) => Array.from({ length: 7 }, () => s.int(from, to));
    const a = kind === 0 ? group(low + third, high - 2) : group(low, high);
    // Kind 2 has equal ranges: each value of group B is a fixed amount more than in group A.
    const b =
      kind === 2
        ? s.mix(a.map((x) => x + 2 + (i % 4)))
        : kind === 0
          ? group(low, high)
          : group(low + third, high);
    const scale = at([2, 5, 4, 10], i);
    const names = ["Group A", "Group B", "The two box plots are equally long"];
    const [ra, rb] = [rangeOf(a), rangeOf(b)];
    return q(
      `The ${name} (${unit}) of two groups are: group A ${list(a)}; group B ${list(b)}. You draw a box plot for each group. ${PLOT_NOTE} On the number line, 1 cm is ${scale} ${unit}. Compare the lengths of the two plots.`,
      [
        [`Range of group A (${unit})`, ra],
        [`Range of group B (${unit})`, rb],
        ["Length of the full box plot of group A (cm)", round(ra / scale, 4)],
        pick("Longer box plot", names, ra === rb ? names[2] : ra > rb ? names[0] : names[1]),
      ],
      "Find the two ends of each plot first. Then use the scale of the number line.",
    );
  },
);

const PARTS = [
  "End of the left whisker",
  "Left side of the box",
  "Line in the box",
  "Right side of the box",
  "End of the right whisker",
];
const QUARTERS = [
  "Least value to Q1",
  "Q1 to the median",
  "Median to Q3",
  "Q3 to the greatest value",
];
/** Five ordered values. All values are inside the line, which starts at a multiple of the scale. */
const summaryFor = (key: number, low: number, high: number, good: (v: number[]) => boolean) =>
  until(
    key,
    (s) => sorted(Array.from({ length: 5 }, () => s.int(low, high))),
    (v) => v.every((x, j) => j === 0 || x - v[j - 1] > 1) && good(v),
  );
const summaryText = (v: readonly number[]) => list(v);
const gaps = (v: readonly number[]) => v.slice(1).map((x, j) => x - v[j]);
const onlyOne = (xs: readonly number[]) => xs.filter((x) => x === Math.max(...xs)).length === 1;

const boxPlot = rotate(
  (i) => {
    const [name, unit, low, high] = at(MEASURES, i);
    const scale = at([5, 4, 10, 2], i);
    const start = Math.floor(low / scale) * scale;
    const v = summaryFor(15100 + i, low, high, () => true);
    const place = (x: number) => round((x - start) / scale, 4);
    return q(
      `The five-number summary of the ${name} is ${summaryText(v)} (${unit}). Draw a box plot. The number line starts at ${start}, and 1 cm is ${scale} ${unit}. ${PLOT_NOTE} Measure each distance from the left end of the number line.`,
      [
        ["Left side of the box (cm)", place(v[1])],
        ["Line in the box (cm)", place(v[2])],
        ["Right side of the box (cm)", place(v[3])],
        ["End of the right whisker (cm)", place(v[4])],
      ],
      `The numbers are the least value, Q1, the median, Q3 and the greatest value. Subtract ${start} first. Then use the scale.`,
    );
  },
  (i) => {
    const [name, unit, low, high] = at(MEASURES, i + 3);
    const wide = i % 4;
    const v = summaryFor(
      15200 + i,
      low,
      high,
      (x) => onlyOne(gaps(x)) && gaps(x)[wide] === Math.max(...gaps(x)),
    );
    return q(
      `The five-number summary of the ${name} is ${summaryText(v)} (${unit}). You draw a box plot. ${PLOT_NOTE} Find the lengths of the parts. Then analyze the distribution. Each of the four parts has about one quarter of the data.`,
      [
        [`Length of the left whisker (${unit})`, v[1] - v[0]],
        [`Length of the box (${unit})`, v[3] - v[1]],
        [`Length of the right whisker (${unit})`, v[4] - v[3]],
        pick("Quarter of the data with the most spread", QUARTERS, QUARTERS[wide]),
      ],
      "Write the name of each number: least value, Q1, median, Q3 and greatest value. Subtract the numbers at the two ends of each part.",
    );
  },
  (i) => {
    const [name, unit, low, high] = at(MEASURES, i + 6);
    const scale = at([2, 5, 4], i);
    const start = Math.floor(low / scale) * scale;
    const v = summaryFor(15300 + i, low, high, (x) => gaps(x).every((g) => g > 2));
    const wrong = (i * 2) % 5;
    const drawn = v.map((x, j) =>
      j === wrong ? x + (j === 0 ? 2 : j === 4 ? -2 : i % 2 ? 2 : -2) : x,
    );
    return q(
      `The five-number summary of the ${name} is ${summaryText(v)} (${unit}). A student draws a box plot. ${PLOT_NOTE} The number line starts at ${start}, and 1 cm is ${scale} ${unit}. The student draws these parts: ${PARTS.map((part, j) => `${part.toLowerCase()} at ${round((drawn[j] - start) / scale, 4)} cm`).join(", ")}. One part is wrong. Find it and correct it.`,
      [
        pick("Part with the error", PARTS, PARTS[wrong]),
        [`Value that the student shows with this part (${unit})`, drawn[wrong]],
        [
          "Correct distance of this part from the left end (cm)",
          round((v[wrong] - start) / scale, 4),
        ],
      ],
      "Change each value of the summary to a distance on the number line. Compare it with the drawing.",
    );
  },
  (i) => {
    const [name, unit, low, high] = at(MEASURES, i + 9);
    const options = [1, 2, 5, 10, 20];
    const most = 8 + (i % 4);
    const small = (x: number[]) => options.find((k) => lineFor(x, k).marks <= most) ?? 0;
    const v = summaryFor(
      15400 + i,
      low,
      high,
      (x) => small(x) > 1 && x[0] % small(x) !== 0 && x[4] % small(x) !== 0,
    );
    const step = small(v);
    const { first, last } = lineFor(v, step);
    return q(
      `The five-number summary of the ${name} is ${summaryText(v)} (${unit}). Draw a number line and a box plot. The line can have at most ${most} marks. The interval between two marks can be 1, 2, 5, 10 or 20. Use the smallest interval that is possible. ${LINE_NOTE}`,
      [
        ["Interval between two marks", step],
        ["First mark", first],
        ["Last mark", last],
        [`Distance from the first mark to the left side of the box (${unit})`, v[1] - first],
        [`Length of the box (${unit})`, v[3] - v[1]],
      ],
      "The line must include the least value and the greatest value. Test the intervals from the smallest one. The box starts at Q1 and ends at Q3.",
    );
  },
);

const summaryAndPlot = rotate(
  (i) => {
    const [name, unit, low, high] = at(MEASURES, i);
    const n = 7 + (i % 5);
    const scale = at([5, 2, 10, 4], i);
    const data = boxData(16100 + i, low, high, n);
    const v = five(data);
    return q(
      `The ${name} (${unit}) are ${list(data)}. ${HALVES(n)} Find the five-number summary and draw a box plot. ${PLOT_NOTE} On your number line, 1 cm is ${scale} ${unit}.`,
      [
        ["First quartile Q1", v[1]],
        ["Median", v[2]],
        ["Third quartile Q3", v[3]],
        ["Length of the box (cm)", round((v[3] - v[1]) / scale, 4)],
        ["Length of the right whisker (cm)", round((v[4] - v[3]) / scale, 4)],
      ],
      "Write the data in order. Find the five numbers. Then find the two ends of the box and of each whisker.",
    );
  },
  (i) => {
    const [name, unit, low, high] = at(MEASURES, i + 5);
    const n = 6 + (i % 4);
    const scale = at([2, 4, 5], i);
    const start = Math.floor(low / scale) * scale;
    const data = boxData(16200 + i, low, high, n);
    return q(
      `The ${name} (${unit}) are ${list(data)}. ${HALVES(n)} Draw a box plot. ${PLOT_NOTE} The number line starts at ${start}, and 1 cm is ${scale} ${unit}. Measure each distance from the left end of the number line.`,
      five(data).map((x, j): Field => [`${PARTS[j]} (cm)`, round((x - start) / scale, 4)]),
      `Find the five-number summary first. Then subtract ${start} from each number and use the scale.`,
    );
  },
  (i) => {
    const [name, unit, low, high] = at(MEASURES, i + 9);
    const n = 7 + (i % 3);
    const wrong = (i * 3) % 5;
    const data = until(
      16300 + i,
      (s) => Array.from({ length: n }, () => s.int(low, high)),
      (xs) => gaps(five(xs)).every((g) => g > 2),
    );
    const v = five(data);
    const drawn = v.map((x, j) =>
      j === wrong ? x + (j === 0 ? 2 : j === 4 ? -1 : i % 2 ? 1 : -1) : x,
    );
    return q(
      `The ${name} (${unit}) are ${list(data)}. ${HALVES(n)} A student draws a box plot of the data. ${PLOT_NOTE} The plot has these parts: ${PARTS.map((part, j) => `${part.toLowerCase()} at ${drawn[j]}`).join(", ")}. One part is wrong. Correct the box plot.`,
      [
        pick("Part with the error", PARTS, PARTS[wrong]),
        ["Correct position of this part on the number line", v[wrong]],
        [`Correct length of the box (${unit})`, round(v[3] - v[1], 4)],
      ],
      "Do not trust the drawing. Order the data and find the five-number summary again. Then compare.",
    );
  },
  (i) => {
    const [name, unit, low, high] = at(DECIMALS, i);
    const n = 6 + (i % 5);
    const scale = high - low > 3 ? 0.5 : 0.2;
    const data = boxDecimals(16400 + i, low, high, n);
    const v = five(data);
    return q(
      `The ${name} (${unit}) are ${list(data, 1)}. ${HALVES(n)} Find the five-number summary and draw a box plot. ${PLOT_NOTE} On your number line, 1 cm is ${scale} ${unit}. Do not round.`,
      [
        ["First quartile Q1", v[1]],
        ["Median", v[2]],
        ["Third quartile Q3", v[3]],
        ["Length of the box (cm)", round((v[3] - v[1]) / scale, 4)],
        ["Length of the left whisker (cm)", round((v[1] - v[0]) / scale, 4)],
      ],
      "Write the data in order. Find the middle, and then the middle of each half. Use the scale for the drawing.",
    );
  },
);

const fiveNumbers = rotate(
  (i) => {
    const [name, unit, low, high] = at(MEASURES, i);
    const n = 7 + (i % 6);
    const data = boxData(17100 + i, low, high, n);
    const v = five(data);
    return q(
      `The ${name} (${unit}) are ${list(data)}. ${HALVES(n)} Find the five-number summary.`,
      SUMMARY.map((label, j): Field => [label, v[j]]),
      "Write the data in order. Find the median first. It divides the data into two halves.",
    );
  },
  (i) => {
    const [name, unit, low, high] = at(DECIMALS, i + 3);
    const n = 6 + (i % 6);
    const data = boxDecimals(17200 + i, low, high, n);
    const v = five(data);
    return q(
      `The ${name} (${unit}) are ${list(data, 1)}. ${HALVES(n)} Find the five-number summary. Do not round.`,
      SUMMARY.map((label, j): Field => [label, v[j]]),
      "Write the data in order. If there are two middle values, find the number that is halfway between them.",
    );
  },
  (i) => {
    // One extreme value. The student compares the summaries with it and without it.
    const [name, unit, low, high] = at(MEASURES, i + 4);
    const n = 8 + (i % 2);
    const third = Math.round((high - low) / 3);
    const above = i % 3 !== 0;
    const { data, extreme } = until(
      17300 + i,
      (s) => {
        const xs = Array.from({ length: n - 1 }, () => s.int(low + third, high - third));
        const x = above ? high + s.int(30, 60) : low - Math.min(low - 1, s.int(3, 9));
        return { data: s.mix([...xs, x]), extreme: x };
      },
      (made) =>
        differ(five(made.data)) &&
        median(made.data) !== median(made.data.filter((x) => x !== made.extreme)),
    );
    const rest = data.filter((x) => x !== extreme);
    const [v, w] = [five(data), five(rest)];
    return q(
      `The ${name} (${unit}) are ${list(data)}. The value ${extreme} is an outlier. Describe the distribution with a five-number summary. Then remove the outlier and find the new summary. Use the median of each half for the quartiles. If the number of values is odd, do not include the median in the two halves.`,
      [
        ["Median of all the data", v[2]],
        ["Third quartile Q3 of all the data", v[3]],
        ["Median without the outlier", w[2]],
        ["Third quartile Q3 without the outlier", w[3]],
        [
          above ? "Greatest value without the outlier" : "Least value without the outlier",
          above ? w[4] : w[0],
        ],
      ],
      "Write the data in order. Find the summary. Then delete one value and divide the remaining data into halves again.",
    );
  },
  (i) => {
    const first = i % 4;
    const counts = until(
      17400 + i,
      (s) => Array.from({ length: 9 }, () => s.int(0, 4)),
      (c) => {
        const xs = c.flatMap((k, j) => Array<number>(k).fill(first + j));
        return c[0] > 0 && c[8] > 0 && xs.length > 10 && xs.length < 19 && differ(five(xs));
      },
    );
    const data = counts.flatMap((k, j) => Array<number>(k).fill(first + j));
    const v = five(data);
    const what = at(
      [
        "the number of books that each student read",
        "the number of goals in each game",
        "the number of hours that each student worked",
        "the quiz points of each student",
        "the number of siblings and cousins of each child",
      ],
      i,
    );
    return q(
      `The dot plot shows ${what}. Each dot is one value. There are ${data.length} values. ${HALVES(data.length)} Find the five-number summary to describe the center and the spread of this distribution.`,
      SUMMARY.map((label, j): Field => [label, v[j]]),
      "Go from left to right and count the dots. Find the middle dot or the two middle dots. Then do the same for each half.",
      dots(first, counts),
    );
  },
);

export const b16: SkillQuestions[] = [
  { id: "math.us-hs.skill.classify-count-data-as-discrete", make: countData },
  {
    id: "math.us-hs.skill.construct-a-bar-graph-from-categorical-frequencies",
    make: barGraph,
  },
  { id: "math.us-hs.skill.construct-a-histogram-from-grouped-frequencies", make: histogram },
  { id: "math.us-hs.skill.count-values-below-a-threshold", make: belowThreshold },
  {
    id: "math.us-hs.skill.identify-the-category-with-the-greatest-frequency",
    make: greatestCategory,
  },
  { id: "math.us-hs.skill.identify-the-greatest-value-in-a-data-set", make: greatestValue },
  { id: "math.us-hs.skill.scale-a-dot-plot-number-line", make: dotPlotScale },
  { id: "math.us-hs.skill.design-an-unbiased-sampling-method", make: unbiasedMethod },
  { id: "math.us-hs.skill.explain-how-axis-scale-affects-a-data-display", make: axisScale },
  { id: "math.us-hs.skill.identify-bias-in-survey-wording", make: surveyWording },
  {
    id: "math.us-hs.skill.identify-sample-bias-in-survey-and-sampling-methods-and-expl",
    make: sampleBias,
  },
  {
    id: "math.us-hs.skill.identify-the-intended-population-for-a-survey",
    make: intendedPopulation,
  },
  {
    id: "math.us-hs.skill.calculate-standard-deviation-under-a-stated-divisor-convention",
    make: standardDeviation,
  },
  {
    id: "math.us-hs.skill.calculate-the-interquartile-range-of-a-data-set",
    make: interquartileRange,
  },
  { id: "math.us-hs.skill.calculate-the-range-of-a-data-set", make: dataRange },
  { id: "math.us-hs.skill.construct-a-box-plot-from-a-five-number-summary", make: boxPlot },
  {
    id: "math.us-hs.skill.determine-the-five-number-summary-and-construct-a-box-plot-f",
    make: summaryAndPlot,
  },
  { id: "math.us-hs.skill.determine-the-five-number-summary-of-a-data-set", make: fiveNumbers },
];
