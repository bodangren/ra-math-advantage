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
const show = (x: number) =>
  x.toLocaleString("en-US", { maximumFractionDigits: 4 }).replace("-", "−");
const list = (xs: readonly (number | string)[]) =>
  xs.map((x) => (typeof x === "number" ? show(x) : x)).join(", ");
const joined = (xs: readonly string[], word = "and") =>
  `${xs.slice(0, -1).join(", ")} ${word} ${xs[xs.length - 1]}`;
const total = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
/** A choice field. The options have a fixed order. */
const pick = (label: string, options: readonly string[], correct: string): Field => [
  label,
  correct,
  [...options].sort(),
];
const upper = (text: string) => text[0].toUpperCase() + text.slice(1);
const range = (first: number, last: number) =>
  Array.from({ length: last - first + 1 }, (_, k) => first + k);
const differ = (xs: readonly unknown[]) => new Set(xs).size === xs.length;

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

/** One dot for each data value. */
const dots = (first: number, counts: readonly number[]): Chart => ({
  kind: "scatter",
  points: counts.flatMap((count, j) =>
    Array.from({ length: count }, (_, k): [number, number] => [first + j, k + 1]),
  ),
  description: `Dot plot. There is one dot for each of these numbers: ${counts
    .flatMap((count, j) => Array<number>(count).fill(first + j))
    .map(show)
    .join(", ")}.`,
});
/** The grid draws the bars from the first answers of the student. */
const studentBars = (n: number): Chart => ({
  kind: "histogram",
  points: Array.from({ length: n }, (_, j): [number, number] => [j + 1, 0]),
  description: "This grid shows the bars that you enter, from left to right.",
  inputStart: 0,
});

// ---------- 312 and 316: categorical dot displays ----------

/** [title, name of one data value, categories] */
const TOPICS: [string, string, string[]][] = [
  ["Pets of the students", "pets", ["Rabbit", "Dog", "Cat", "Horse", "Bird", "Mouse", "Fish"]],
  ["Trees in a park", "trees", ["Oak", "Maple", "Pine", "Elm", "Birch", "Cedar", "Ash"]],
  ["Colors of the cars", "cars", ["Red", "Blue", "White", "Black", "Gray", "Green", "Brown"]],
  ["Fruit in the lunches", "fruits", ["Apple", "Pear", "Plum", "Kiwi", "Peach", "Mango", "Fig"]],
  [
    "Instruments in a band",
    "players",
    ["Flute", "Drum", "Trumpet", "Violin", "Guitar", "Piano", "Cello"],
  ],
  [
    "Sports of the members",
    "members",
    ["Tennis", "Golf", "Soccer", "Judo", "Rugby", "Polo", "Yoga"],
  ],
  ["Drinks sold", "drinks", ["Tea", "Coffee", "Juice", "Milk", "Water", "Cocoa", "Soda"]],
  ["Birds in a garden", "birds", ["Robin", "Crow", "Finch", "Jay", "Dove", "Owl", "Wren"]],
  ["Shapes in a box", "shapes", ["Cube", "Cone", "Ball", "Star", "Ring", "Disk", "Rod"]],
];
const rows = (names: readonly string[], counts: readonly number[]) =>
  names.map((name, j) => `${name.toLowerCase()} ${show(counts[j])}`).join(", ");

const categoricalDots = rotate(
  (i) => {
    const [title, unit, names] = at(TOPICS, i);
    const s = source(100 + i);
    const counts = s.mix([1, 2, 3, 4, 5, 6]).slice(0, 4);
    const four = s.mix(names).slice(0, 4);
    const raw = s.mix(four.flatMap((name, j) => Array<string>(counts[j]).fill(name.toLowerCase())));
    return q(
      `${title}. These are the raw data: ${list(raw)}. Make a dot plot with one dot for each of the ${unit}. How many dots are above each label? The grid below shows a bar that is as high as each of your stacks. Bar 1 is ${four[0]}.`,
      four.map((name, j): Field => [`Dots above ${name}`, counts[j]]),
      "Go through the raw data one time. Make one mark above the correct label for each entry.",
      studentBars(4),
    );
  },
  (i) => {
    const [title, unit, names] = at(TOPICS, i + 2);
    const s = source(200 + i);
    const key = at([2, 5, 3, 10, 4], i);
    const five = s.mix(names).slice(0, 5);
    const stacks = s.mix([1, 2, 3, 4, 5, 6, 7]).slice(0, 5);
    const [a, b] = s.mix(range(0, 4));
    return q(
      `${title}: ${rows(
        five,
        stacks.map((n) => n * key),
      )}. You make a dot plot. The key says that each dot stands for ${key} ${unit}. Give the number of dots that you draw.`,
      [
        [`Dots above ${five[a]}`, stacks[a]],
        [`Dots above ${five[b]}`, stacks[b]],
        ["Dots in the full plot", total(stacks)],
      ],
      "One dot is a group. Find how many of these groups are in each frequency.",
    );
  },
  (i) => {
    const [title, unit, names] = at(TOPICS, i + 4);
    const s = source(300 + i);
    const five = s.mix(names).slice(0, 5);
    const counts = s.mix([2, 3, 4, 5, 6, 7]).slice(0, 5);
    const wrong = i % 5;
    const change = at([1, -1, 2, -2], i);
    const drawn = counts.map((n, j) => n + (j === wrong ? change : 0));
    return q(
      `${title}: ${rows(five, counts)}. A student makes the dot plot below with one dot for each of the ${unit}. On the plot, 1 is ${five[0].toLowerCase()}, 2 is ${five[1].toLowerCase()}, 3 is ${five[2].toLowerCase()}, 4 is ${five[3].toLowerCase()} and 5 is ${five[4].toLowerCase()}. One stack is wrong. Find it and correct it.`,
      [
        pick("Category with the wrong stack", five, five[wrong]),
        ["Dots that the student drew for this category", drawn[wrong]],
        ["Dots in the full plot after the correction", total(counts)],
      ],
      "Compare each stack with its frequency. Start with the first label.",
      dots(1, drawn),
    );
  },
  (i) => {
    const [title, unit, names] = at(TOPICS, i + 6);
    const s = source(400 + i);
    const five = s.mix(names).slice(0, 5);
    const counts = s.mix([1, 2, 3, 4, 5, 6, 7]).slice(0, 5);
    const gap = at([2, 3, 2.5], i);
    const rise = at([1, 0.5, 0.8, 0.6], i);
    const j = 2 + (i % 3);
    return q(
      `${title}: ${rows(five, counts)}. You draw a dot plot with one dot for each of the ${unit}. The labels have the same order as the data. The first label is at the left end of the line. Labels next to each other are ${gap} cm apart. In each stack, the first dot is ${rise} cm above the line and each next dot is ${rise} cm higher. Give the measurements for your drawing.`,
      [
        [`Distance from the first label to the label for ${five[j]} (cm)`, round(j * gap, 4)],
        [`Height of the top dot for ${five[j]} (cm)`, round(counts[j] * rise, 4)],
        ["Height of the highest dot in the full plot (cm)", round(Math.max(...counts) * rise, 4)],
      ],
      "Make a sketch with all the labels. Count the spaces between the labels and the dots in the stack.",
    );
  },
  (i) => {
    const [title, unit, names] = at(TOPICS, i + 8);
    const s = source(500 + i);
    const four = s.mix(names).slice(0, 4);
    const counts = s.mix([1, 2, 3, 4, 5, 6]).slice(0, 4);
    const other = 1 + ((i * 3) % 8);
    const all = total(counts) + other;
    return q(
      `${title}. The full data set has ${all} ${unit}: ${rows(four, counts)}. All the others are in one category with the name "Other". You make a dot plot with one dot for each of the ${unit}. Finish the plot.`,
      [
        ["Dots above Other", other],
        ["Dots in the highest stack", Math.max(...counts, other)],
        [`Dots above ${four[0]} and Other together`, counts[0] + other],
      ],
      "The full plot must have one dot for each data value. First add the frequencies that you know.",
    );
  },
);

const categoryCount = rotate(
  (i) => {
    const [title, unit, names] = at(TOPICS, i);
    const s = source(1100 + i);
    const zeros = i % 4;
    const labels = names.slice(0, 5 + (i % 3));
    const counts = s.mix(labels.map((_, j) => (j < zeros ? 0 : s.int(1, 6))));
    return q(
      `${title}. A dot plot has these labels below the line: ${list(labels.map((x) => x.toLowerCase()))}. In the same order, the stacks have ${list(counts)} dots. Each dot is one of the ${unit}. A category is represented if it has one dot or more.`,
      [
        ["Number of categories that the dot plot represents", labels.length - zeros],
        [`Number of ${unit} in the data set`, total(counts)],
      ],
      "One number is a count of stacks. The other number is a count of dots.",
    );
  },
  (i) => {
    const [title, , names] = at(TOPICS, i + 3);
    const s = source(1200 + i);
    const kinds = 3 + ((i * 2) % 5);
    const used = s.mix(names).slice(0, kinds);
    const raw = s.mix([
      ...used,
      ...Array.from({ length: 13 - kinds }, () => at(used, s.int(0, 9))),
    ]);
    const once = used.filter((x) => raw.filter((y) => y === x).length === 1).length;
    return q(
      `${title}. These are the raw data: ${list(raw.map((x) => x.toLowerCase()))}. You make a dot plot of the data.`,
      [
        ["Number of categories that the dot plot represents", kinds],
        ["Number of categories with only one dot", once],
      ],
      "Write each name only one time in a new list. Then count the names of the new list.",
    );
  },
  (i) => {
    const [title, unit, names] = at(TOPICS, i + 5);
    const s = source(1300 + i);
    const zeros = 1 + (i % 4);
    const counts = until(
      1300 + i,
      (r) => [
        r.int(1, 6),
        ...r.mix(range(1, 5).map((k) => (k <= zeros ? 0 : r.int(1, 6)))),
        r.int(1, 6),
      ],
      () => true,
    );
    const order = s.mix(names);
    const limit = 2 + (i % 2);
    return q(
      `${title}. Each dot in the plot below is one of the ${unit}. The labels are ${joined(order.map((name, j) => `${j + 1}: ${name.toLowerCase()}`))}. A category is represented if it has one dot or more.`,
      [
        ["Number of categories that the dot plot represents", 7 - zeros],
        [
          `Number of categories with more than ${limit} dots`,
          counts.filter((n) => n > limit).length,
        ],
      ],
      "Look for a stack of dots above each number from 1 to 7. Some labels can have no dots.",
      dots(1, counts),
    );
  },
  (i) => {
    const [title, , names] = at(TOPICS, i + 7);
    const s = source(1400 + i);
    const order = s.mix(names);
    const shared = i % 4;
    const onlyA = 1 + (i % 2);
    const onlyB = 1 + ((i >> 1) % 2);
    const both = order.slice(0, shared);
    const a = s.mix([...both, ...order.slice(shared, shared + onlyA)]);
    const b = s.mix([...both, ...order.slice(shared + onlyA, shared + onlyA + onlyB)]);
    const data = (xs: string[]) =>
      rows(
        xs,
        xs.map(() => s.int(1, 6)),
      );
    return q(
      `${title}. Group A has ${data(a)}. Group B has ${data(b)}. You put the data of the two groups together in one dot plot.`,
      [
        ["Number of categories that the new dot plot represents", shared + onlyA + onlyB],
        ["Number of categories that have data from the two groups", shared],
      ],
      "A category that is in the two groups gets only one stack in the new plot.",
    );
  },
);

// ---------- 314: quantitative dot plot ----------

/** [name of the data, unit of one data value, least value] */
const COUNTS: [string, string, number][] = [
  ["the number of books that each student read", "books", 2],
  ["the number of goals in each game", "goals", 0],
  ["the number of people in each car", "people", 1],
  ["the age of each camper in years", "years", 9],
  ["the number of eggs in each nest", "eggs", 1],
  ["the shoe size of each player", "size", 5],
  ["the number of letters in each name", "letters", 3],
  ["the points in each round of a game", "points", 10],
  ["the temperature each night in °C", "°C", -4],
];
/** Counts for consecutive numbers. The two ends have a dot and one number inside has no dot. */
const stacks = (key: number, n = 7) =>
  until(
    key,
    (s) => range(1, n).map((j) => (j === 1 || j === n ? s.int(1, 3) : s.int(0, 5))),
    (c) =>
      c.filter((x) => x === 0).length === 1 &&
      c.filter((x) => x === Math.max(...c)).length === 1 &&
      total(c) > 11 &&
      total(c) < 18,
  );
const spread = (first: number, counts: readonly number[]) =>
  counts.flatMap((n, j) => Array<number>(n).fill(first + j));

const quantitativeDots = rotate(
  (i) => {
    const [name, , low] = at(COUNTS, i);
    const first = low + (i % 3);
    const counts = stacks(2100 + i);
    const s = source(2150 + i);
    const gap = counts.indexOf(0);
    const others = s.mix(range(0, 6).filter((j) => j !== gap)).slice(0, 2);
    const asked = [...others, gap].sort((a, b) => a - b);
    return q(
      `The data are ${name}: ${list(s.mix(spread(first, counts)))}. Make a dot plot. The number line has a mark for each whole number from ${show(first)} to ${show(first + 6)}. How many dots are above each of these numbers? Enter 0 if there is no dot.`,
      [
        ...asked.map((j): Field => [`Dots above ${show(first + j)}`, counts[j]]),
        ["Dots in the full plot", total(counts)],
      ],
      "Go through the data one time. Draw one dot above the correct number for each value.",
    );
  },
  (i) => {
    const [name, , low] = at(COUNTS, i + 2);
    const first = low + (i % 2);
    const s = source(2200 + i);
    const counts = stacks(2200 + i);
    // One value has its dot above the wrong number.
    const from = s.mix(range(0, 6).filter((j) => counts[j] > 0))[0];
    const to = s.mix(range(0, 6).filter((j) => j !== from))[0];
    const drawn = counts.map((n, j) => n + (j === to ? 1 : 0) - (j === from ? 1 : 0));
    return q(
      `The data are ${name}: ${list(s.mix(spread(first, counts)))}. A student makes the dot plot below. One dot is above the wrong number. Find this dot and move it.`,
      [
        ["Number that has one dot too many", first + to],
        ["Number that has one dot too few", first + from],
        [`Dots above ${show(first + from)} in the correct plot`, counts[from]],
      ],
      "Count how many times each value is in the data. Compare the count with the stack above that number.",
      dots(first, drawn),
    );
  },
  (i) => {
    const step = at([5, 10, 2], i);
    const start = step * at([4, 1, 6, 3], i);
    const what = at(
      [
        "quiz scores in points",
        "ages of runners in years",
        "waiting times in minutes",
        "masses of dogs in kilograms",
      ],
      i,
    );
    const s = source(2300 + i);
    // There is one value in the first space and one value in the last space.
    const data = until(
      2300 + i,
      (r) => [
        start + r.int(1, step - 1),
        start + 6 * step - r.int(1, step - 1),
        ...range(1, 9).map(() => r.int(start + 1, start + 6 * step - 1)),
      ],
      (xs) => new Set(xs).size === 10,
    );
    const twice = data.find((x, j) => data.indexOf(x) !== j) ?? 0;
    return q(
      `The ${what} are ${list(s.mix(data))}. You make a dot plot. The number line has a mark at each multiple of ${step}. The first mark is the greatest multiple that is not more than the least value. The last mark is the least multiple that is not less than the greatest value. The marks are ${step} mm apart, so 1 mm is 1 unit.`,
      [
        ["First mark", start],
        ["Last mark", start + 6 * step],
        ["Number that has two dots", twice],
        ["Distance from the first mark to these two dots (mm)", twice - start],
      ],
      "Find the least and the greatest value first. Then draw the marks and add one dot for each value.",
    );
  },
  (i) => {
    const [name, , low] = at(COUNTS, i + 4);
    const first = low + 1 + (i % 3);
    const counts = stacks(2400 + i, 6 + (i % 2));
    const s = source(2450 + i);
    const top = Math.max(...counts);
    return q(
      `The data are ${name}: ${list(s.mix(spread(first, counts)))}. Make a dot plot. Use only the part of the number line that has data. Mark each whole number. Then describe your plot.`,
      [
        ["First number on the line", first],
        ["Last number on the line", first + counts.length - 1],
        ["Number with the highest stack", first + counts.indexOf(top)],
        ["Dots in the highest stack", top],
      ],
      "The least and the greatest value give the ends of the line. Then draw one dot for each value.",
    );
  },
  (i) => {
    const [name, , low] = at(COUNTS, i + 6);
    const first = low + (i % 4);
    const s = source(2500 + i);
    const counts = stacks(2500 + i);
    const { present, added } = until(
      2550 + i,
      (r) => {
        const all = r.mix(spread(first, counts));
        return { present: all.slice(5), added: all.slice(0, 5) };
      },
      ({ added: xs }) => new Set(xs).size === 3,
    );
    const seen = counts.map((_, j) => present.filter((x) => x === first + j).length);
    const asked = [...new Set(added)].sort((a, b) => a - b);
    return q(
      `A student makes a dot plot. The data are ${name}. The plot below shows only the first ${present.length} values. The last five values are ${list(s.mix(added))}. Add these values to the plot. How many dots are then above each number?`,
      asked.map((x): Field => [`Dots above ${show(x)}`, counts[x - first]]),
      "Each new value adds one dot. Start with the dots that are in the plot now.",
      dots(first, seen),
    );
  },
);

// ---------- 324, 319 and 315: selection of a display ----------

/** Each option says what the display shows, so that only one display fits a data set. */
const DISPLAYS = [
  "Bar graph: one bar for each name or year",
  "Dot plot: one dot for each value above a number line",
  "Histogram: one bar for each interval of numbers",
];
const WHY = [
  "The groups are names or separate years, not intervals on a number line",
  "There are few different whole numbers, and each value can get its own dot",
  "There are many different measured values, so they need intervals",
];
/** Descriptions of data: names, a few whole numbers, and many measurements. */
const SETS: [string[], string[], string[]] = [
  [
    "The favorite sport of each of 90 people",
    "The number of new movies in each year from 2010 to 2016, to compare the years",
    "The votes of 60 students for four field trips",
    "The instrument of each of the 45 members of a band",
    "The mass of paper that each of five classes collected, to compare the classes",
    "The country of birth of each of 80 visitors",
    "The number of cars that each of six factories made, to compare the factories",
    "The type of each of the 120 trees in a park",
    "The number of storms in each year from 2015 to 2021, to compare the years",
    "The color of each of 75 cars",
  ],
  [
    "The number of brothers and sisters of each of 20 students, from 0 to 5",
    "The number of books that each of 15 students read, from 3 to 8",
    "The number of goals in each of 18 games, from 0 to 6",
    "The number of miles that Lisa ran each day for 10 days, in whole miles from 2 to 8",
    "The number of pets in each of 16 homes, from 0 to 4",
    "The number of prizes on each of 12 days, from 1 to 7",
    "The rating of a movie by each of 25 people, in whole stars from 1 to 5",
    "The number of eggs in each of 14 nests, from 2 to 6",
  ],
  [
    "The finish times of 150 runners, from 38.2 to 97.6 minutes",
    "The heights of 85 plants, from 11.3 to 48.9 centimeters",
    "The lengths of 200 fish, from 6.5 to 41.2 centimeters",
    "The masses of 95 packages, from 0.4 to 24.7 kilograms",
    "The waiting times of 130 patients, from 2.5 to 71.0 minutes",
    "The growth of 60 insects, from 1.10 to 2.45 millimeters",
    "The daily rain of 90 storms, from 0.3 to 58.6 millimeters",
  ],
];
const CHECKS = [
  "It is a good choice",
  "It is wrong because the data are names or separate years",
  "It is wrong because the plot cannot show many measured values clearly",
  "It is wrong because the data are a few different whole numbers",
];

const selectDisplay = rotate(
  (i) => {
    const kind = (i * 2) % 3;
    const text = at(SETS[kind], Math.floor(i / 3) + 2);
    return q(
      `Data set: ${text[0].toLowerCase()}${text.slice(1)}. Select the most appropriate display and the reason for your choice.`,
      [pick("Display", DISPLAYS, DISPLAYS[kind]), pick("Reason", WHY, WHY[kind])],
      "Is each data value a name, a count or a measurement? Is a number line useful for the groups?",
    );
  },
  (i) => {
    const kinds = at(
      [
        [0, 1, 2],
        [2, 2, 0],
        [1, 0, 1],
        [2, 0, 1],
        [0, 2, 2],
        [1, 2, 0],
        [1, 1, 2],
        [0, 0, 1],
        [2, 1, 0],
        [0, 2, 1],
      ],
      i,
    );
    const names = kinds.map((k, j) => at(SETS[k], i * 2 + j * 3 + 1));
    return q(
      `Three students must each make a display. ${names.map((text, j) => `Set ${j + 1}: ${text[0].toLowerCase()}${text.slice(1)}.`).join(" ")} Select the most appropriate display for each set. A display can be correct for more than one set.`,
      kinds.map((k, j) => pick(`Set ${j + 1}`, DISPLAYS, DISPLAYS[k])),
      "First look for the sets with names. Then decide if the numbers are a few counts or many measurements.",
    );
  },
  (i) => {
    const kind = i % 3;
    const verdict = [0, 1, 0, 1, 1][i % 5];
    // For names and for measurements, the wrong choice is a dot plot or the other type of bars.
    const chosen = verdict ? [2, 0, 1][kind] : kind;
    const text = at(SETS[kind], i + 3);
    return q(
      `Data set: ${text[0].toLowerCase()}${text.slice(1)}. A student selects ${["a bar graph with one bar for each name or year", "a dot plot with one dot for each value", "a histogram with one bar for each interval"][chosen]}. Check the choice.`,
      [
        pick("Result of the check", CHECKS, CHECKS[verdict ? [1, 3, 2][kind] : 0]),
        pick("Most appropriate display", DISPLAYS, DISPLAYS[kind]),
      ],
      "Decide which display you would make. Then compare it with the choice of the student.",
    );
  },
  (i) => {
    const kind = (i + 1) % 3;
    const s = source(3100 + i);
    if (kind === 0) {
      const [title, , names] = at(TOPICS, i);
      const n = 3 + (i % 4);
      const used = s.mix(names).slice(0, n);
      const raw = s.mix([...used, ...range(1, 12 - n).map(() => at(used, s.int(0, 9)))]);
      return q(
        `${title}: ${list(raw.map((x) => x.toLowerCase()))}. Select the most appropriate display for these ${raw.length} data values: a bar graph, a dot plot, or a histogram with intervals of width 10. Then plan it.`,
        [
          pick("Display", DISPLAYS, DISPLAYS[0]),
          ["Number of bars, stacks or intervals that contain data", n],
        ],
        "Look at one data value. Can you put it on a number line?",
      );
    }
    if (kind === 1) {
      const [name, , low] = at(COUNTS, i);
      const counts = stacks(3200 + i, 6);
      return q(
        `The data are ${name}: ${list(s.mix(spread(low, counts)))}. Select the most appropriate display: a bar graph, a dot plot, or a histogram with intervals of width 10. Then plan it.`,
        [
          pick("Display", DISPLAYS, DISPLAYS[1]),
          [
            "Number of bars, stacks or intervals that contain data",
            counts.filter((n) => n > 0).length,
          ],
        ],
        "Count how many different values there are. Is it easy to give each of them its own place?",
      );
    }
    const data = until(
      3300 + i,
      (r) => range(1, 16).map(() => round(r.int(5, 595) / 10, 1)),
      (xs) => differ(xs) && xs.every((x) => x % 10 !== 0),
    );
    const used = new Set(data.map((x) => Math.floor(x / 10))).size;
    return q(
      `The data are the ${at(["heights of plants in centimeters", "times of phone calls in minutes", "lengths of trips in kilometers"], i)}: ${list(data)}. Select the most appropriate display: a bar graph, a dot plot, or a histogram with intervals of width 10 that start at 0. Then plan it.`,
      [
        pick("Display", DISPLAYS, DISPLAYS[2]),
        ["Number of bars, stacks or intervals that contain data", used],
      ],
      "Count how many different values there are. Is it easy to give each of them its own place?",
    );
  },
);

const FITS = [
  "Yes. Many numbers can go into intervals",
  "No. The groups are names or separate years",
  "No. A few whole numbers can each have a stack of dots",
];
const MEASURED: [string, number, number][] = [
  ["heights of plants in centimeters", 10, 5],
  ["ages of the members of an orchestra in years", 20, 10],
  ["finish times in minutes", 30, 5],
  ["masses of packages in kilograms", 0, 4],
  ["speeds of cars in miles per hour", 20, 10],
  ["waiting times in minutes", 0, 15],
  ["test scores in points", 40, 10],
];
/** Values for k intervals. No value is at the end of an interval. */
const grouped = (key: number, start: number, width: number, k: number, n: number) =>
  until(
    key,
    (s) => range(1, n).map(() => start + s.int(1, width * k - 1)),
    (xs) =>
      xs.every((x) => (x - start) % width !== 0) &&
      Math.min(...xs) < start + width &&
      Math.max(...xs) > start + (k - 1) * width &&
      new Set(xs).size > n / 2,
  );
const inside = (xs: readonly number[], low: number, high: number) =>
  xs.filter((x) => x >= low && x < high).length;
const STEPS = [
  "Find the least and the greatest value",
  "Select intervals with equal widths that include all the values",
  "Count the values in each interval",
  "Draw a bar for each interval, with bars that touch",
];

const TRUE_TEXT = [
  "The bars touch because one interval ends where the next interval starts",
  "The height of a bar is the number of values in its interval",
  "A histogram is good here because many measured values can go into intervals",
  "All bars have the same width because all intervals have the same length",
  "The sum of the heights is the number of data values",
  "The bars must stay in the order of the number line",
  "You cannot read the exact data values from the bars",
];
const FALSE_TEXT = [
  "The height of a bar is the greatest value in its interval",
  "A space between the bars is necessary because the groups are names",
  "You can put the bars in any order",
  "Each bar shows only one data value",
  "The number of bars is the number of data values",
  "The height of a bar is the mean of the values in its interval",
  "The tallest bar must be in the middle",
  "A histogram is good here because each value is a name",
];

const explainHistogram = rotate(
  (i) => {
    const kinds = at(
      [
        [2, 0, 1],
        [0, 2, 2],
        [1, 1, 2],
        [2, 1, 0],
        [1, 2, 0],
        [0, 0, 2],
        [2, 2, 1],
      ],
      i,
    );
    const texts = kinds.map((k, j) => at(SETS[k], i * 3 + j));
    return q(
      `Is a histogram the best model for each data set? Select the answer and the reason. ${texts.map((t, j) => `Set ${j + 1}: ${t[0].toLowerCase()}${t.slice(1)}.`).join(" ")}`,
      kinds.map((k, j) => pick(`Set ${j + 1}`, FITS, FITS[[1, 2, 0][k]])),
      "A histogram shows how many values are in each interval of a number line. Can you make useful intervals for the data?",
    );
  },
  (i) => {
    const [name, start, width] = at(MEASURED, i);
    const k = 4 + (i % 2);
    const data = grouped(4100 + i, start, width, k, 11);
    const wrong = i % 4;
    const least = Math.min(...data);
    const most = Math.max(...data);
    const ends = range(0, k).map((j) => start + j * width);
    if (wrong === 1) ends.pop();
    const j = (i * 2 + 1) % (k - 1);
    const count = inside(data, ends[j], ends[j + 1]);
    const intervals = ends.slice(1).map((e, m) => `${ends[m]}–${e}`);
    const text = [
      `Step 1: The least value is ${wrong === 0 ? data.find((x) => x > least && x < most) : least} and the greatest value is ${most}.`,
      `Step 2: The equal intervals ${list(intervals)} include all the values.`,
      `Step 3: The interval ${intervals[j]} has a frequency of ${wrong === 2 ? count + 2 : count}.`,
      `Step 4: ${wrong === 3 ? "I draw one bar for each interval and leave a space between the bars" : "I draw one bar for each interval, and the bars touch"}.`,
    ];
    return q(
      `The data are the ${name}: ${list(data)}. A student explains how to make a histogram. ${text.join(" ")} One step has an error. Find it.`,
      [
        pick("Step with the error", ["Step 1", "Step 2", "Step 3", "Step 4"], `Step ${wrong + 1}`),
        ["Correct least value", least],
        [`Correct frequency of the interval ${intervals[j]}`, count],
      ],
      "Do each step yourself with the data. Then compare your result with the text of the student.",
    );
  },
  (i) => {
    const [name, start, width] = at(MEASURED, i + 2);
    const k = 4 + (i % 4);
    const data = grouped(4200 + i, start, width, k, 12);
    const done = i % 4;
    const least = Math.min(...data);
    const most = Math.max(...data);
    const notes = [
      `The least value is ${least} and the greatest value is ${most}.`,
      `The intervals start at ${start} and each interval is ${width} wide.`,
      "Each interval has its frequency.",
    ].slice(0, done);
    const plan =
      done < 2
        ? ` Later, the student will use intervals of width ${width} that start at ${start}.`
        : "";
    return q(
      `A student makes a histogram of the ${name}: ${list(data)}. ${done ? `The work so far is: ${notes.join(" ")}` : "The student has not started."}${plan} What must the student do next?`,
      [
        pick("Next step", STEPS, STEPS[done]),
        ["Number of intervals that are necessary for all the values", k],
        ["Upper end of the last interval", start + k * width],
      ],
      "The steps go from the data to the drawing. For the intervals, count by the width until you pass the greatest value.",
    );
  },
  (i) => {
    const [name, start, width] = at(MEASURED, i + 4);
    const k = 4 + (i % 3);
    const s = source(4300 + i);
    const heights = range(1, k).map(() => s.int(2, 14));
    const j = i % (k - 1);
    const text = heights
      .map((h, m) => `${start + m * width}–${start + (m + 1) * width}: ${h}`)
      .join(", ");
    const right = i % 3;
    const wrongs = s.mix(FALSE_TEXT);
    const texts = range(0, 2).map((m) => (m === right ? at(TRUE_TEXT, i) : wrongs[m]));
    return q(
      `A histogram shows the ${name}. The bars have these heights: ${text}. Three students explain the histogram. ${texts.map((x, m) => `Student ${m + 1}: "${x}."`).join(" ")} Only one explanation is correct.`,
      [
        pick(
          "Student with the correct explanation",
          ["Student 1", "Student 2", "Student 3"],
          `Student ${right + 1}`,
        ),
        ["Number of values in the full data set", total(heights)],
        [
          `Height of the bar if you join ${start + j * width}–${start + (j + 1) * width} and ${start + (j + 1) * width}–${start + (j + 2) * width} into one interval`,
          heights[j] + heights[j + 1],
        ],
      ],
      "Each data value is in exactly one interval. Think about what you count for one bar.",
    );
  },
);

const allDisplays = rotate(
  (i) => {
    const [name, , low] = at(COUNTS, i);
    const first = low + (i % 2);
    const counts = stacks(5100 + i, 6);
    const s = source(5150 + i);
    const [title, , names] = at(TOPICS, i + 1);
    const four = s.mix(names).slice(0, 4);
    const u = at([2, 4, 5, 10], i);
    const bars = s.mix([2, 3, 4, 5, 6, 7, 8]).slice(0, 4);
    const [measure, start, width] = at(MEASURED, i + 2);
    const v = at([10, 5, 20], i);
    const hist = s.mix([1, 2, 3, 4, 5, 6, 7]).slice(0, 4);
    const [j, k, m] = [counts.indexOf(Math.max(...counts)), s.int(0, 3), s.int(0, 3)];
    return q(
      `Make three displays. (1) A dot plot of ${name}: ${list(s.mix(spread(first, counts)))}. (2) A bar graph. ${title}: ${rows(
        four,
        bars.map((h) => h * u),
      )}. Each grid space is ${u}. (3) A histogram of the ${measure}: ${hist.map((h, n) => `${start + n * width}–${start + (n + 1) * width}: ${h * v}`).join(", ")}. Each grid space is ${v}. The vertical axes start at 0.`,
      [
        [`Dot plot: dots above ${show(first + j)}`, counts[j]],
        [`Bar graph: height of the ${four[k]} bar in grid spaces`, bars[k]],
        [
          `Histogram: height of the bar for ${start + m * width}–${start + (m + 1) * width} in grid spaces`,
          hist[m],
        ],
      ],
      "Count equal values for the dots. For the bars, divide each frequency by the value of one grid space.",
    );
  },
  (i) => {
    const kind = i % 3;
    const s = source(5200 + i);
    const label = "Most appropriate display";
    if (kind === 0) {
      const [title, , names] = at(TOPICS, i + 4);
      const four = s.mix(names).slice(0, 4);
      const counts = s.mix([1, 2, 3, 4, 5, 6]).slice(0, 4);
      return q(
        `${title}: ${list(s.mix(four.flatMap((x, j) => Array<string>(counts[j]).fill(x.toLowerCase()))))}. Select the most appropriate display. Then make it on paper. The bars or the stacks have this order: ${list(four)}.`,
        [
          ...four.map((x, j): Field => [`Number of values for ${x}`, counts[j]]),
          pick(label, DISPLAYS, DISPLAYS[0]),
        ],
        "Decide if the values are names, a few whole numbers or many measurements. Then count.",
      );
    }
    if (kind === 1) {
      const [name, , low] = at(COUNTS, i + 3);
      const counts = stacks(5300 + i, 6);
      const asked = s
        .mix(range(0, 5))
        .slice(0, 3)
        .sort((a, b) => a - b);
      return q(
        `The data are ${name}: ${list(s.mix(spread(low, counts)))}. Select the most appropriate display. Then make it on paper.`,
        [
          ...asked.map((j): Field => [`Number of values at ${show(low + j)}`, counts[j]]),
          pick(label, DISPLAYS, DISPLAYS[1]),
        ],
        "Decide if the values are names, a few whole numbers or many measurements. Then count.",
      );
    }
    const [name, start, width] = at(MEASURED, i);
    const data = grouped(5400 + i, start, width, 4, 16);
    return q(
      `The data are the ${name}: ${list(data)}. The values are measurements. Select the most appropriate display. Then make it on paper. Put the values in groups with the width ${width}. Each group includes its lower end but not its upper end.`,
      [
        ...range(0, 3).map((j): Field => [
          `Number of values in the group ${start + j * width}–${start + (j + 1) * width}`,
          inside(data, start + j * width, start + (j + 1) * width),
        ]),
        pick(label, DISPLAYS, DISPLAYS[2]),
      ],
      "Decide if the values are names, a few whole numbers or many measurements. Then count.",
    );
  },
  (i) => {
    const s = source(5500 + i);
    const wrong = i % 3;
    const [name, , low] = at(COUNTS, i + 5);
    const counts = stacks(5500 + i, 5);
    const [title, , names] = at(TOPICS, i + 3);
    const four = s.mix(names).slice(0, 4);
    const u = at([5, 2, 10, 4], i);
    const bars = s.mix([2, 3, 4, 5, 6, 7]).slice(0, 4);
    const [measure, start, width] = at(MEASURED, i + 5);
    const v = at([2, 10, 5], i);
    const hist = s.mix([1, 2, 3, 4, 5, 6]).slice(0, 4);
    const j = s.int(0, 3);
    const add = at([1, -1], i);
    const drawn = (xs: number[], me: number) =>
      list(xs.map((x, k) => (wrong === me && k === j ? x + (x === 1 || x === 0 ? 1 : add) : x)));
    const right = [counts, bars, hist][wrong][j];
    const seen = right + (right === 1 || right === 0 ? 1 : add);
    return q(
      `A student makes three displays. Dot plot of ${name}. Data: ${list(s.mix(spread(low, counts)))}. The stacks above ${list(range(low, low + 4))} have ${drawn(counts, 0)} dots. Bar graph, ${title.toLowerCase()}. Data: ${rows(
        four,
        bars.map((h) => h * u),
      )}. One grid space is ${u}. The bars have the heights ${drawn(bars, 1)}. Histogram of the ${measure}. Data: ${hist.map((h, k) => `${start + k * width}–${start + (k + 1) * width}: ${h * v}`).join(", ")}. One grid space is ${v}. The bars have the heights ${drawn(hist, 2)}. One stack or bar is wrong.`,
      [
        pick(
          "Display with the error",
          ["Dot plot", "Bar graph", "Histogram"],
          ["Dot plot", "Bar graph", "Histogram"][wrong],
        ),
        ["Wrong number of dots or grid spaces in this display", seen],
        ["Correct number of dots or grid spaces", right],
      ],
      "Make each display yourself. Compare your numbers with the numbers of the student from left to right.",
    );
  },
);

// ---------- 318: conclusions from a display ----------

const EVIDENCE = [
  "The data show that this is true",
  "The data show that this is false",
  "The data cannot show this",
];
const PRODUCTS = ["headset", "backpack", "lamp", "movie", "game", "bicycle", "phone", "book"];
/** Dots for the ratings 1 to 10. The kind selects many high, many low or mixed ratings. */
const ratings = (key: number, kind: number) =>
  until(
    key,
    (s) =>
      range(1, 10).map((r) => {
        const high = kind === 0 ? r >= 7 : kind === 1 ? r <= 4 : r % 2 === 1;
        return high ? s.int(2, 8) : s.int(0, 2);
      }),
    (c) =>
      total(c) % 2 === 0 &&
      total(c) > 18 &&
      total(c) < 29 &&
      c.filter((x) => x === Math.max(...c)).length === 1 &&
      Math.abs(total(c.slice(6)) - total(c) / 2) > 0.5 &&
      Math.abs(total(c.slice(0, 4)) - total(c) / 2) > 0.5,
  );

const conclusions = rotate(
  (i) => {
    const kind = i % 3;
    const c = ratings(6100 + i, kind);
    const n = total(c);
    const high = total(c.slice(6));
    const low = total(c.slice(0, 4));
    const options = [
      "Most customers gave a rating of 7 or more",
      "Most customers gave a rating of 4 or less",
      "Neither the high nor the low ratings are more than half of the total",
    ];
    return q(
      `The dot plot shows the ratings of a ${at(PRODUCTS, i)}, from 1 (bad) to 10 (excellent). Each dot is one customer. "Most" means more than half. Which conclusion about the product can you justify? Give the numbers for your justification.`,
      [
        ["Number of customers", n],
        ["Number of ratings that are 7 or more", high],
        ["Number of ratings that are 4 or less", low],
        pick("Conclusion", options, options[high > n / 2 ? 0 : low > n / 2 ? 1 : 2]),
      ],
      "Count all the dots first. Then compare the dots on each side with half of the total.",
      dots(1, c),
    );
  },
  (i) => {
    const c = ratings(6200 + i, (i + 1) % 3);
    const s = source(6250 + i);
    const n = total(c);
    const top = c.indexOf(Math.max(...c)) + 1;
    const cut = 3 + (i % 5);
    const above = total(c.slice(cut));
    const product = at(PRODUCTS, i + 3);
    const other = ((top + 3 + (i % 4)) % 10) + 1;
    const groups = [
      [
        `${top} is the most common rating`,
        `The ratings greater than ${cut} are ${above > n / 2 ? "more" : "not more"} than half of the total`,
      ],
      [
        `${other} is the most common rating`,
        `The ratings greater than ${cut} are ${above > n / 2 ? "not more" : "more"} than half of the total`,
      ],
      [
        `Customers gave low ratings because the ${product} was expensive`,
        `Next year, the ratings of the ${product} will be higher`,
        "Women gave higher ratings than men",
        `Customers who did not give a rating like the ${product}`,
      ],
    ];
    const kinds = at(
      [
        [0, 2, 1],
        [1, 0, 2],
        [2, 1, 0],
        [0, 1, 2],
        [2, 0, 1],
        [1, 2, 0],
      ],
      i,
    );
    const form = s.int(0, 1);
    const claims = kinds.map((k) => at(groups[k], k === 2 ? i : k === 0 ? form : 1 - form));
    return q(
      `The dot plot shows the ratings of a ${product}, from 1 to 10. Each dot is one customer. Check three conclusions. ${claims.map((x, j) => `Conclusion ${j + 1}: ${x}.`).join(" ")}`,
      [
        ...kinds.map((k, j) => pick(`Conclusion ${j + 1}`, EVIDENCE, EVIDENCE[k])),
        [`Number of ratings that are greater than ${cut}`, above],
      ],
      "For each conclusion, ask which dots prove it. A plot of ratings does not show reasons or other people.",
      dots(1, c),
    );
  },
  (i) => {
    const s = source(6300 + i);
    const kind = i % 3;
    const values = [4, 5, 6, 7, 8];
    const n = 20 + 2 * (i % 4);
    const make = (r: Source, high: number) => {
      const c = [r.int(1, 6), 0, 0, r.int(2, 5), 0];
      c[4] = high - c[3];
      c[1] = r.int(1, 5);
      c[2] = n - high - c[0] - c[1];
      return c;
    };
    const base = 9 + (i % 5);
    const gap = 2 + (i % 3);
    const a = until(
      6310 + i,
      (r) => make(r, base + (kind === 0 ? gap : 0)),
      (c) => c.every((x) => x >= 0),
    );
    const b = until(
      6330 + i,
      (r) => make(r, base + (kind === 1 ? gap : 0)),
      (c) => c.every((x) => x >= 0) && c.join() !== a.join(),
    );
    const [p, o] = s.mix(PRODUCTS);
    const text = (c: number[]) => values.map((v, j) => `${v}: ${c[j]}`).join(", ");
    const options = [`The ${p}`, `The ${o}`, "Neither. The numbers are equal"];
    return q(
      `Two dot plots show ratings. Each product has ${n} ratings. The numbers of dots above each rating are as follows. Ratings of the ${p}: ${text(a)}. Ratings of the ${o}: ${text(b)}. A store says that a rating of 7 or more is good. Which product has more good ratings? Justify the conclusion.`,
      [
        [`Number of good ratings of the ${p}`, a[3] + a[4]],
        [`Number of good ratings of the ${o}`, b[3] + b[4]],
        pick("Product with more good ratings", options, options[kind]),
      ],
      "Use only the stacks at 7 and 8. Add their dots for each product.",
    );
  },
  (i) => {
    const [name, start, width] = at(MEASURED, i);
    const c = until(
      6400 + i,
      (r) => range(1, 5).map(() => r.int(1, 9)),
      (x) => x.filter((y) => y === Math.max(...x)).length === 1,
    );
    const cut = 2 + (i % 2);
    const n = total(c);
    const low = total(c.slice(0, cut));
    const edge = start + cut * width;
    const top = c.indexOf(Math.max(...c));
    const intervals = c.map((_, j) => `${start + j * width}–${start + (j + 1) * width}`);
    const options = [
      `More than half of the values are less than ${edge}`,
      `More than half of the values are ${edge} or more`,
      `Exactly half of the values are less than ${edge}`,
    ];
    return q(
      `A histogram shows the ${name}. The intervals and the heights of the bars are ${intervals.map((x, j) => `${x}: ${c[j]}`).join(", ")}. Each interval includes its lower end but not its upper end. Make two conclusions and justify them.`,
      [
        ["Number of values in the data set", n],
        [`Number of values less than ${edge}`, low],
        pick("First conclusion", options, options[low * 2 > n ? 0 : low * 2 < n ? 1 : 2]),
        ["Second conclusion: interval with the most values", intervals[top], intervals],
      ],
      "The height of a bar is a number of values. Add the bars on the left side of the limit.",
    );
  },
);

// ---------- 320: reason for a scale ----------

const SCALE_REASON = [
  "Mark each whole number. All the marks fit and each value has a mark",
  "Use an interval greater than 1. The marks for each whole number do not fit",
  "Use an interval less than 1. Different values are between two whole numbers",
];
const DOT_PLACE = [
  "All the dots are close together in a small part of the line",
  "Some dots are not on the line",
  "The dots use most of the line, so it is a good line",
];
const FIT = ["Only line A", "Only line B", "The two lines", "Neither line"];

const whyScale = rotate(
  (i) => {
    const kind = i % 3;
    const s = source(7100 + i);
    const most = 10 + (i % 5);
    const low = s.int(2, 30);
    const span = kind === 0 ? s.int(5, most - 2) : kind === 1 ? s.int(24, 48) : 2;
    const data =
      kind === 2
        ? s.mix([
            low,
            low + 2,
            ...s
              .mix(range(1, 9))
              .slice(0, 7)
              .map((k) => round(low + k / 5, 1)),
          ])
        : s.mix([low, low + span, ...range(1, 8).map(() => low + s.int(0, span))]);
    const what = at(
      kind === 2
        ? [
            "lengths of insects in millimeters",
            "masses of birds in grams",
            "widths of leaves in centimeters",
          ]
        : [
            "quiz scores in points",
            "ages of players in years",
            "numbers of tickets",
            "numbers of pages",
          ],
      i,
    );
    return q(
      `You make a dot plot of the ${what}: ${list(data)}. Your paper has space for at most ${most} marks on the number line. First, plan one mark for each whole number from the least value to the greatest value. Then decide if you must change the scale, and why.`,
      [
        ["Marks for each whole number, with both ends", span + 1],
        [
          "Number of values that are not at one of these marks",
          data.filter((x) => x % 1 !== 0).length,
        ],
        pick("Best plan", SCALE_REASON, SCALE_REASON[kind]),
      ],
      `Count the whole numbers from the least to the greatest value. Compare the count with ${most} marks.`,
    );
  },
  (i) => {
    const kind = i % 4;
    // Line A has a mark for each whole number. Line B has a mark for each multiple of the step.
    const step = at([5, 10, 4], i);
    const cm = at([1, 1.5, 0.5, 2], Math.floor(i / 2));
    const start = step * (2 + (i % 5));
    const spaces = 4 + (i % 4);
    const need = [spaces * step * cm, spaces * cm];
    const [a, b] = i % 2 ? [step, 1] : [1, step];
    const [needA, needB] = i % 2 ? [need[1], need[0]] : need;
    const paper = [need[1] + 3 * cm, need[0] + 2, need[1] - cm, need[1] + cm][kind];
    const fits = [needA <= paper, needB <= paper];
    return q(
      `The data are whole numbers from ${start} to ${start + spaces * step}. Two students draw a number line for a dot plot. Line A has a mark for each multiple of ${a}. Line B has a mark for each multiple of ${b}. The marks must be ${cm} cm apart, because the labels need space. The paper is ${show(paper)} cm wide. Which line fits on the paper?`,
      [
        ["Length of line A (cm)", needA],
        ["Length of line B (cm)", needB],
        pick("Line that fits", FIT, FIT[fits[0] ? (fits[1] ? 2 : 0) : fits[1] ? 1 : 3]),
      ],
      "Count the spaces between the marks, not the marks. Then multiply by the length of one space.",
    );
  },
  (i) => {
    const kind = (i + Math.floor(i / 3)) % 3;
    const s = source(7300 + i);
    const unit = at([10, 5, 20, 50], i);
    const mm = at([10, 8, 12], i);
    // The line has 10 spaces. The data use the positions from p to p + w in spaces.
    const p = kind === 0 ? 8 : kind === 1 ? 6 : 1;
    const w = kind === 0 ? 1 : kind === 1 ? 6 : 8;
    const start = kind === 0 ? 0 : unit * s.int(1, 9);
    const low = start + p * unit;
    const high = low + w * unit;
    const what = at(
      ["scores", "masses in grams", "prices in dollars", "numbers of visitors", "times in seconds"],
      i,
    );
    return q(
      `The ${what} of a data set go from ${show(low)} to ${show(high)}. A student uses a number line from ${show(start)} to ${show(start + 10 * unit)} for the dot plot. The interval between two marks is ${unit}, and the marks are ${mm} mm apart. Decide if the scale is good for the data.`,
      [
        ["Length of the full number line (mm)", 10 * mm],
        [
          "Length that the data need with this scale, from the least to the greatest value (mm)",
          w * mm,
        ],
        pick("Result", DOT_PLACE, DOT_PLACE[kind]),
      ],
      "Change the distance between the least and the greatest value to spaces. Then change the spaces to millimeters.",
    );
  },
);

// ---------- 325, 327 and 328: samples with bias ----------

type Frame = { frame: string; missing: string };
type Study = {
  who: string;
  /** What the study finds. */
  goal: string;
  population: string;
  /** A full group that is not the population. */
  other: string;
  members: string;
  size: number;
  /** The first frame gives a result that is too high. The second gives a result that is too low. */
  high: Frame;
  low: Frame;
  fair: string;
};
const STUDIES: Study[] = [
  {
    who: "A school",
    goal: "the percent of its students who like physics more than the other sciences",
    population: "All students in the school",
    other: "All students who like science",
    members: "students",
    size: 900,
    high: {
      frame: "students in an elective physics class",
      missing: "Students who do not select physics",
    },
    low: {
      frame: "students in an elective biology class",
      missing: "Students who do not select biology",
    },
    fair: "students in the English classes that all students must take",
  },
  {
    who: "A city",
    goal: "the percent of its residents who take the bus",
    population: "All residents of the city",
    other: "All bus drivers of the city",
    members: "residents",
    size: 48000,
    high: {
      frame: "residents who wait at a bus stop",
      missing: "Residents who never take the bus",
    },
    low: { frame: "residents who buy fuel for a car", missing: "Residents without a car" },
    fair: "residents on the full list of addresses",
  },
  {
    who: "A town",
    goal: "the percent of its adults who own a dog",
    population: "All adults in the town",
    other: "All dogs in the town",
    members: "adults",
    size: 7200,
    high: { frame: "adults who buy pet food at a store", missing: "Adults without a pet" },
    low: {
      frame: "adults in apartments that do not permit dogs",
      missing: "Adults in homes that permit dogs",
    },
    fair: "adults on the full list of residents",
  },
  {
    who: "A hospital",
    goal: "the percent of its workers who work at night",
    population: "All workers of the hospital",
    other: "All patients of the hospital",
    members: "workers",
    size: 1600,
    high: { frame: "workers in the building at midnight", missing: "Workers who work only by day" },
    low: { frame: "workers in the cafeteria at noon", missing: "Workers who work only at night" },
    fair: "workers on the full list for salaries",
  },
  {
    who: "A library",
    goal: "the mean number of hours that the students of a school read each week",
    population: "All students in the school",
    other: "All members of the library",
    members: "students",
    size: 1200,
    high: { frame: "students in the book club", missing: "Students who are not in the book club" },
    low: {
      frame: "students who play video games in a club after school",
      missing: "Students who are not in the video game club",
    },
    fair: "students in the health classes that all students must take",
  },
  {
    who: "A store",
    goal: "the percent of its customers who are happy with the service",
    population: "All customers of the store",
    other: "All people who live near the store",
    members: "customers",
    size: 5000,
    high: {
      frame: "customers who come back each week",
      missing: "Customers who do not come back",
    },
    low: {
      frame: "customers who wait to return a product",
      missing: "Customers who keep their products",
    },
    fair: "customers on the full list of sales",
  },
  {
    who: "A county",
    goal: "the percent of its families that grow vegetables",
    population: "All families in the county",
    other: "All farms in the county",
    members: "families",
    size: 15000,
    high: { frame: "families at a garden show", missing: "Families that do not like gardens" },
    low: {
      frame: "families in tall apartment buildings",
      missing: "Families in homes with a yard",
    },
    fair: "families on the full list of homes",
  },
  {
    who: "A state",
    goal: "the percent of its drivers who want a lower speed limit",
    population: "All drivers in the state",
    other: "All cars in the state",
    members: "drivers",
    size: 80000,
    high: {
      frame: "drivers who walk with small children near a busy road",
      missing: "Drivers without small children",
    },
    low: { frame: "drivers in a car racing club", missing: "Drivers who do not like races" },
    fair: "drivers on the full list of licenses",
  },
  {
    who: "A hotel",
    goal: "the percent of its guests who use the pool",
    population: "All guests of the hotel",
    other: "All workers of the hotel",
    members: "guests",
    size: 640,
    high: { frame: "guests who rent a towel for the pool", missing: "Guests who do not swim" },
    low: { frame: "guests who work in the meeting rooms all day", missing: "Guests on vacation" },
    fair: "guests on the full list of rooms",
  },
  {
    who: "A gym",
    goal: "the mean number of visits of its members each month",
    population: "All members of the gym",
    other: "All people who exercise",
    members: "members",
    size: 2400,
    high: {
      frame: "members who are in the gym early on five days",
      missing: "Members who come only a few times",
    },
    low: {
      frame: "members who did not come to the gym last week",
      missing: "Members who come each week",
    },
    fair: "members on the full list of the gym",
  },
];
const NO_GROUP = "No group. Each member has a chance";
const EFFECTS = ["Probably too high", "Probably too low", "No bias in one direction"];
/** The six orders of three things. */
const ORDERS = [
  [0, 1, 2],
  [2, 0, 1],
  [1, 2, 0],
  [2, 1, 0],
  [0, 2, 1],
  [1, 0, 2],
];

/**
 * [question of the school, part that says yes, classes with a special interest, other classes].
 * Each pair has an elective class and a required class.
 */
const CLASSES: [string, string, [string, string], [string, string]][] = [
  [
    "which science is most interesting",
    "physics",
    ["an elective physics class", "a required physics class"],
    ["an elective cooking class", "a required English class"],
  ],
  [
    "which art is most popular",
    "music",
    ["an elective band class", "a required music class"],
    ["an elective computer class", "a required history class"],
  ],
  [
    "which language to teach next",
    "Italian",
    ["an elective class about Italy", "a required class about the history of Italy"],
    ["an elective art class", "a required health class"],
  ],
  [
    "which club to start",
    "a robot club",
    ["an elective robot class", "a required class about robots"],
    ["an elective dance class", "a required English class"],
  ],
  [
    "which sport to add",
    "tennis",
    ["an elective tennis class", "a required sports class with tennis"],
    ["an elective drama class", "a required math class"],
  ],
];

const compareFrames = rotate(
  (i) => {
    const study = at(STUDIES, i);
    const order = at(ORDERS, i + Math.floor(i / 10));
    const frames = [study.high.frame, study.low.frame, study.fair];
    const n = 40 + 10 * (i % 5);
    const b = order.indexOf(i % 3);
    const a = order.indexOf((i + 1 + (Math.floor(i / 3) % 2)) % 3);
    return q(
      `${study.who} wants to find ${study.goal}. There are three plans for a random sample of ${n}. ${order.map((k, j) => `Plan ${j + 1}: select only ${frames[k]}.`).join(" ")} Compare the bias of the plans.`,
      [
        pick(
          "Plan with the least bias",
          ["Plan 1", "Plan 2", "Plan 3"],
          `Plan ${order.indexOf(2) + 1}`,
        ),
        pick(
          `Group with little or no chance in plan ${a + 1}`,
          [study.high.missing, study.low.missing, NO_GROUP],
          [study.high.missing, study.low.missing, NO_GROUP][order[a]],
        ),
        pick(`Result of plan ${b + 1}`, EFFECTS, EFFECTS[order[b]]),
      ],
      "For each plan, think about the people who cannot be in the sample. Do they probably have a different answer?",
    );
  },
  (i) => {
    const [goal, part, special, normal] = at(CLASSES, i);
    const p = at([20, 30, 15, 25, 40, 10], i);
    const better = i % 2 === 1;
    // The words elective and required do not decide the result. The student must compare the percents.
    const [elective, required] = better ? [normal[0], special[1]] : [special[0], normal[1]];
    const far = p + at([35, 45, 50], i);
    const near = p + at([5, -5], i);
    const nE = at([20, 40, 60], i);
    const nR = at([100, 80, 120, 200], i);
    const [pE, pR] = better ? [near, far] : [far, near];
    const size = at([600, 800, 1200, 1000], i);
    return q(
      `A school wants to know ${goal}. It can ask only the students in one class. Last year, the school asked all ${show(size)} students, and ${(size * p) / 100} selected ${part}. In ${elective}, ${(nE * pE) / 100} of the ${nE} students selected ${part}. In ${required}, ${(nR * pR) / 100} of the ${nR} students selected ${part}. Compare each class with the full school. Enter each percent without the % sign.`,
      [
        ["Percent of all the students", p],
        ["Percent of the elective class", pE],
        ["Percent of the required class", pR],
        pick(
          "Class that represents the school better",
          ["The elective class", "The required class", "The two classes are equal"],
          better ? "The elective class" : "The required class",
        ),
      ],
      "Divide the part by the total for each group. The class with less bias has a percent near the percent of the school.",
    );
  },
  (i) => {
    const s = source(8100 + i);
    const kind = i % 4;
    const g = range(1, 4).map(() => 10 * s.int(12, 34));
    const pairs = s.mix([
      ["the required health class for grade 9", [0]],
      ["the elective art class for grades 11 and 12", [2, 3]],
      ["the driver class for grades 10 and 11", [1, 2]],
      ["the graduation meeting for grade 12", [3]],
    ] as [string, number[]][]);
    const full: [string, number[]][] = s.mix([
      ["the homerooms, which all students must have", [0, 1, 2, 3]],
      ["the full list of the school", [0, 1, 2, 3]],
      ["the required English classes of all grades", [0, 1, 2, 3]],
    ]);
    const [a, b] = [
      [pairs[0], full[0]],
      [full[0], pairs[0]],
      [pairs[0], pairs[1]],
      [full[0], full[1]],
    ][kind];
    const missing = (f: [string, number[]]) => total(g.filter((_, k) => !f[1].includes(k)));
    const good = [missing(a) === 0, missing(b) === 0];
    const options = ["Only plan A", "Only plan B", "The two plans", "Neither plan"];
    return q(
      `A school has ${g[0]} students in grade 9, ${g[1]} in grade 10, ${g[2]} in grade 11 and ${g[3]} in grade 12. It wants to know the opinion of all its students. Plan A selects random students from ${a[0]}. Plan B selects random students from ${b[0]}. Compare the students that each plan can select.`,
      [
        ["Students with no chance in plan A", missing(a)],
        ["Students with no chance in plan B", missing(b)],
        pick(
          "Plan that can select each student of the school",
          options,
          options[good[0] ? (good[1] ? 2 : 0) : good[1] ? 1 : 3],
        ),
      ],
      "For each plan, find the grades that it leaves out. Add the students in these grades.",
    );
  },
);

const createBias = rotate(
  (i) => {
    const study = at(STUDIES, i);
    const target = i % 3;
    const n = 30 + 10 * ((i * 3) % 7);
    const groups = [study.high, study.low].map((f) => f.missing);
    const options = [`Ask ${study.high.frame}`, `Ask ${study.low.frame}`, `Ask ${study.fair}`];
    const other = (target + 1 + (Math.floor(i / 3) % 2)) % 3;
    return q(
      `You write a scenario. ${study.who} wants to find ${study.goal}. The sample has ${n} random members of one group. In your scenario, the result must ${["probably be too high", "probably be too low", "have no clear sample bias"][target]}. A classmate then changes your scenario so that the result ${["is probably too high", "is probably too low", "has no clear sample bias"][other]}. Complete the two scenarios.`,
      [
        pick("Your sample", options, options[target]),
        pick(
          "Group with little or no chance in your sample",
          [...groups, NO_GROUP],
          [...groups, NO_GROUP][target],
        ),
        pick("Sample of your classmate", options, options[other]),
      ],
      "Think about the answers that each group probably gives. Then compare them with the answers of the full population.",
    );
  },
  (i) => {
    const study = at(STUDIES, i + 3);
    const order = source(8300 + i).mix([0, 1, 2, 3]);
    const n = 25 + 5 * (i % 8);
    const part = i % 2 ? study.high : study.low;
    const plans = [
      `${n} ${study.members} who decide to answer an open message`,
      `${n} random ${part.frame}`,
      `${n} random ${study.fair}`,
      `${n > 40 ? 2 : 3} random ${study.members} from the full list`,
    ];
    const name = (k: number) => `Sample ${order.indexOf(k) + 1}`;
    const names = [1, 2, 3, 4].map((k) => `Sample ${k}`);
    return q(
      `You write scenarios about this study: ${study.who.toLowerCase()} wants to find ${study.goal}. You have four samples. ${order.map((k, j) => `Sample ${j + 1}: ${plans[k]}.`).join(" ")} Select the sample for each scenario.`,
      [
        pick("Scenario in which people choose themselves for the sample", names, name(0)),
        pick("Scenario in which the sample leaves out one part of the population", names, name(1)),
        pick("Scenario in which the sample is much too small", names, name(3)),
      ],
      "For each sample, ask three questions. Who decides? Who can be selected? How many people are there?",
    );
  },
  (i) => {
    const [yes, no, topic] = at(
      [
        ["athletes", "other students", "more time for sports"],
        ["bus riders", "other students", "more school buses"],
        ["members with children", "members without children", "a playground"],
        ["night workers", "day workers", "higher pay at night"],
        ["dog owners", "people without a dog", "a park for dogs"],
        ["musicians", "other students", "a new music room"],
      ],
      i,
    );
    const n = at([40, 60, 100, 80, 20], i);
    const p = at([25, 30, 40, 20], i);
    const size = at([400, 800, 600, 1200], Math.floor(i / 2));
    const fair = round((n * p) / 100, 4);
    const other = n - fair;
    const target = i % 3;
    const extra = Math.max(2, Math.round(n / 8));
    const mixes = [fair + extra * 2, fair - extra, fair];
    const order = at(ORDERS, i + 1);
    const names = ["Sample 1", "Sample 2", "Sample 3"];
    return q(
      `A population has ${show((size * p) / 100)} ${yes} and ${show((size * (100 - p)) / 100)} ${no}. A survey asks about ${topic}. You make a scenario with a sample of ${n} people. ${order.map((k, j) => `Sample ${j + 1} has ${mixes[k]} ${yes} and ${n - mixes[k]} ${no}.`).join(" ")} A sample represents the population if it has the same percent of each group.`,
      [
        [`Percent of the population: ${yes}. Do not enter the % sign`, p],
        [`Number of ${yes} in a sample of ${n} that represents the population`, fair],
        [`Number of ${no} in a sample of ${n} that represents the population`, other],
        pick(
          [
            `Sample that is biased because it has too many ${yes}`,
            `Sample that is biased because it has too few ${yes}`,
            "Sample without this bias",
          ][target],
          names,
          names[order.indexOf(target)],
        ),
      ],
      "Find the percent of each group in the population first. Then find the same percent of the sample.",
    );
  },
);

const QUESTIONS = [
  "Which full group does the study want to describe?",
  "How are the members of the sample selected?",
  "Which members have little or no chance to be selected?",
  "How can the group that is not in the sample change the result?",
];
const LINES = ["Line 1", "Line 2", "Line 3", "No line. The check is correct"];

const assessBias = rotate(
  (i) => {
    const study = at(STUDIES, i);
    const high = i % 2 === 0;
    const part = high ? study.high : study.low;
    const missingStep = (i + Math.floor(i / 10)) % 4;
    const notes = [
      `The group is ${study.population[0].toLowerCase()}${study.population.slice(1)}.`,
      `The study asks the first ${30 + 5 * (i % 6)} ${part.frame}.`,
      `This part is not in the sample: ${part.missing[0].toLowerCase()}${part.missing.slice(1)}.`,
      `The result is probably too ${high ? "high" : "low"}.`,
    ];
    const kept = source(8600 + i).mix(range(0, 3).filter((k) => k !== missingStep));
    return q(
      `To check a sample for bias, you answer four questions. A student makes notes for this study: ${study.who.toLowerCase()} wants to find ${study.goal}. ${kept.map((k, j) => `Note ${j + 1}: "${notes[k]}"`).join(" ")} The notes are not in order, and the answer to one question is missing. Which question does each note answer?`,
      [
        ...kept.slice(0, 2).map((k, j) => pick(`Note ${j + 1}`, QUESTIONS, QUESTIONS[k])),
        pick("Question without an answer", QUESTIONS, QUESTIONS[missingStep]),
      ],
      "Read each question as if it is about this study. Then look for the note that gives the answer.",
    );
  },
  (i) => {
    const study = at(STUDIES, i + 5);
    const high = Math.floor(i / 2) % 2 === 0;
    const [part, wrongPart] = high ? [study.high, study.low] : [study.low, study.high];
    const wrong = i % 4;
    const lower = (x: string) => `${x[0].toLowerCase()}${x.slice(1)}`;
    return q(
      `${study.who} wants to find ${study.goal}. The sample is ${20 + 5 * (i % 7)} random ${part.frame}. A student checks the sample for bias. Line 1: the population is ${lower(wrong === 0 ? study.other : study.population)}. Line 2: ${lower((wrong === 1 ? wrongPart : part).missing)} have little or no chance to be in the sample. Line 3: the result is probably too ${high === (wrong !== 2) ? "high" : "low"}. Check the work.`,
      [
        pick("Line with an error", LINES, LINES[wrong]),
        pick(
          "Correct group with little or no chance",
          [study.high.missing, study.low.missing, NO_GROUP],
          part.missing,
        ),
        pick("Correct effect on the result", EFFECTS, EFFECTS[high ? 0 : 1]),
      ],
      "Do the check yourself. Start with the full group in the goal. Then find the group that is not in the sample.",
    );
  },
  (i) => {
    const s = source(8700 + i);
    const kind = i % 3;
    const [place, groups] = at(
      [
        ["school", ["grade 9", "grade 10", "grades 11 and 12"]],
        ["town", ["the north", "the center", "the south"]],
        ["company", ["the office", "the factory", "the stores"]],
        ["club", ["children", "adults", "seniors"]],
      ] as [string, string[]][],
      i,
    );
    const size = at([400, 1000, 600, 2000, 800], i);
    const n = at([40, 100, 60, 80, 20], i);
    const [a, b] = until(
      8750 + i,
      (r) => [5 * r.int(3, 8), 5 * r.int(3, 8)],
      ([x, y]) => x !== y && 100 - x - y >= 15 && 100 - x - y !== x && 100 - x - y !== y,
    );
    const p = [a, b, 100 - a - b];
    const fair = p.map((x) => (n * x) / 100);
    const most = s.int(0, 2);
    const move = Math.max(2, Math.round(n / 10));
    const counts = fair.map((x, k) => (kind === 0 ? x : k === most ? x + 2 * move : x - move));
    const options = [...groups.map(upper), "No group. The sample has the correct parts"];
    return q(
      `To check a sample for bias, compare its parts with the parts of the population. A ${place} has ${show(size)} people: ${groups.map((g, k) => `${show((size * p[k]) / 100)} in ${g}`).join(", ")}. A sample has ${n} people: ${groups.map((g, k) => `${counts[k]} in ${g}`).join(", ")}. Find how many people of each group a sample of ${n} must have to match the population.`.replaceAll(
        /in (children|adults|seniors)/g,
        "$1",
      ),
      [
        ...groups.map((g, k): Field => [`Expected number in the sample: ${g}`, fair[k]]),
        pick("Group with too many people in the sample", options, options[kind === 0 ? 3 : most]),
      ],
      "Find what part of the population each group is. Take the same part of the sample.",
    );
  },
);

// ---------- 333: valid use of a biased sample ----------

type Special = {
  sample: string;
  /** Goals about the group of the sample, or about something that the bias does not change. */
  valid: [string, string, string];
  invalid: [string, string];
};
const SPECIAL: Special[] = [
  {
    sample: "random members of the school swim team",
    valid: [
      "the mean number of training hours of the swim team",
      "the percent of the swim team that has a morning practice",
      "the percent of all students who were born on a Monday",
    ],
    invalid: [
      "the percent of all students who can swim 1 kilometer",
      "the mean number of hours that all students do sports",
    ],
  },
  {
    sample: "random customers of a vegetarian restaurant",
    valid: [
      "the percent of the customers who like the new menu of the restaurant",
      "the mean amount that a customer pays in the restaurant",
      "the percent of all adults in the city who were born in an even month",
    ],
    invalid: [
      "the percent of all adults in the city who eat meat",
      "the mean number of vegetables that all adults in the city eat each day",
    ],
  },
  {
    sample: "random owners of an electric car in a state",
    valid: [
      "the mean time that owners of an electric car need to charge it",
      "the percent of electric car owners who charge the car at home",
      "the percent of all drivers whose birthday is on a Sunday this year",
    ],
    invalid: [
      "the percent of all drivers who think that fuel is important",
      "the percent of all drivers who will buy an electric car",
    ],
  },
  {
    sample: "random members of a chess club in a town",
    valid: [
      "the best day for the meeting of the chess club",
      "the mean number of games that a club member plays each week",
      "the percent of all people in the town who were born in the first half of a month",
    ],
    invalid: [
      "the percent of all people in the town who know the rules of chess",
      "the favorite hobby of the people in the town",
    ],
  },
  {
    sample: "random patients of an eye doctor",
    valid: [
      "the percent of the patients who wait longer than 20 minutes",
      "the percent of the patients who are happy with the doctor",
      "the percent of all people in the county who were born on a Friday",
    ],
    invalid: [
      "the percent of all people in the county who need glasses",
      "the mean number of doctor visits of all people in the county",
    ],
  },
  {
    sample: "random passengers of a night train",
    valid: [
      "the percent of the passengers of the night train who sleep well",
      "the number of breakfasts that the night train needs for each 100 passengers",
      "the percent of all train passengers who were born in an odd month",
    ],
    invalid: [
      "the mean length of all train trips",
      "the percent of all train passengers who want a bed in the train",
    ],
  },
];
const VALID_WHY = [
  "Valid: the goal is only about the special group of the sample",
  "Valid: about a larger group, but the answer is not related to the special group",
  "Not valid: the special group probably has a different answer than the larger group",
];
const GOALS = ["Only goal 1", "Only goal 2", "The two goals", "Neither goal"];
const CLAIMS = ["Only claim A", "Only claim B", "The two claims", "Neither claim"];
const answerFor = (a: boolean, b: boolean) => (a ? (b ? 2 : 0) : b ? 1 : 3);

const validBias = rotate(
  (i) => {
    const x = at(SPECIAL, i);
    const kind = (i + Math.floor(i / 4)) % 4;
    const good = [kind === 0 || kind === 2, kind === 1 || kind === 2];
    const turn = Math.floor(i / 6);
    const goals = good.map((ok, j) => (ok ? at(x.valid, turn + 2 * j) : at(x.invalid, turn + j)));
    const n = 40 + 10 * (i % 6);
    return q(
      `A study has a sample of ${n} ${x.sample}. Goal 1 is to find ${goals[0]}. Goal 2 is to find ${goals[1]}. Decide for each goal if the sample can give a valid result, and why.`,
      [
        ...goals.map((goal, j) =>
          pick(`Goal ${j + 1}`, VALID_WHY, VALID_WHY[good[j] ? (goal === x.valid[2] ? 1 : 0) : 2]),
        ),
      ],
      "For each goal, find the group in the question. If the group is larger than the group of the sample, ask if the difference can change the answer.",
    );
  },
  (i) => {
    const x = at(
      [
        ["school", "students", "basketball team", "exercise each day", "are left-handed"],
        ["city", "adults", "library club", "read each day", "were born in winter"],
        [
          "company",
          "workers",
          "night shift",
          "sleep in the morning",
          "have a birthday in June or July",
        ],
        [
          "town",
          "teenagers",
          "music school",
          "play an instrument",
          "have a phone with a black case",
        ],
        ["club", "members", "beginner class", "started this year", "live north of the river"],
      ],
      i,
    );
    const kind = (i + Math.floor(i / 5)) % 4;
    const good = [kind === 1 || kind === 2, kind === 0 || kind === 2];
    const size = at([500, 800, 1200, 2000], i);
    const n = at([40, 50, 60, 80, 20], i);
    const p = [at([30, 20, 40], i), at([10, 25, 15, 20], i + 2)];
    const shift = [at([50, 40, 45], i), at([30, 35], i)];
    const sample = p.map((v, j) => (good[j] ? v : v + shift[j]));
    // Each count must be a whole number.
    const m = sample.every((v) => (v * n) % 100 === 0) ? n : 100;
    return q(
      `A ${x[0]} has ${show(size)} ${x[1]}. A sample has ${m} random members of the ${x[2]} only, so the sample can be biased. In the sample, ${(sample[0] * m) / 100} ${x[3]} and ${(sample[1] * m) / 100} ${x[4]}. A full count of all the ${x[1]} then shows that ${show((p[0] * size) / 100)} ${x[3]} and ${show((p[1] * size) / 100)} ${x[4]}. Goal 1 is the percent of all the ${x[1]} who ${x[3]}. Goal 2 is the percent of all the ${x[1]} who ${x[4]}. Compare the sample with the full count. Enter each percent without the % sign.`,
      [
        ["Goal 1: percent in the sample", sample[0]],
        ["Goal 1: percent in the full count", p[0]],
        ["Goal 2: percent in the sample", sample[1]],
        ["Goal 2: percent in the full count", p[1]],
        pick(
          "Goal for which this sample gives the correct percent",
          GOALS,
          GOALS[answerFor(good[0], good[1])],
        ),
      ],
      "Divide each part by its total. A biased sample can still give the correct percent for one question.",
    );
  },
  (i) => {
    const kind = i % 4;
    const [x, y] = [at(SPECIAL, i), at(SPECIAL, i + 1 + (Math.floor(i / 6) % 4))];
    const turn = Math.floor(i / 6);
    // An example with a valid result shows that "never" is false. The opposite shows that "always" is false.
    const valid = [
      [true, false],
      [true, true],
      [false, false],
      [false, true],
    ][kind];
    const texts = [x, y].map(
      (e, j) =>
        `a sample of ${30 + 10 * ((i + j) % 5)} ${e.sample} for this goal: find ${valid[j] ? at(e.valid, turn + j) : at(e.invalid, turn + j)}`,
    );
    return q(
      `Claim A: "A sample from only one special group is never valid." Claim B: "A sample from only one special group is always valid." Two examples test the claims. Example 1 is ${texts[0]}. Example 2 is ${texts[1]}. One example that does not agree with a claim proves that the claim is false.`,
      [
        pick(
          "Example with a valid result",
          ["Only example 1", "Only example 2", "The two examples", "Neither example"],
          ["Only example 1", "Only example 2", "The two examples", "Neither example"][
            answerFor(valid[0], valid[1])
          ],
        ),
        pick(
          "Claim that these examples prove false",
          CLAIMS,
          CLAIMS[answerFor(valid[0] || valid[1], !valid[0] || !valid[1])],
        ),
      ],
      "First decide for each example if the sample can give a valid result. Then test each claim with the two examples.",
    );
  },
);

// ---------- 334: selected facts before a survey ----------

/** [proposal, facts that support it, facts against it, fact for neither side] */
const PROPOSALS: [string, string[], string[], string][] = [
  [
    "a tax for better roads",
    [
      "Road repairs reduce accidents",
      "Good roads reduce the cost of car repairs",
      "The tax pays for 200 new jobs",
    ],
    [
      "The tax costs each family $180 each year",
      "Taxes in the town increased last year",
      "The repairs close three roads for a year",
    ],
    "The vote about the tax is in May",
  ],
  [
    "a new stadium",
    [
      "The stadium brings visitors who spend money",
      "Schools can use the stadium for free",
      "The builder hires 300 local workers",
    ],
    [
      "The stadium costs the city $90 million",
      "The site is a park now",
      "Traffic increases on days with a game",
    ],
    "The stadium has a round shape",
  ],
  [
    "a later start of the school day",
    [
      "Teenagers get more sleep with a later start",
      "Fewer students are late with a later start",
      "Test scores increased in schools with a later start",
    ],
    [
      "Sports practice ends after dark with a later start",
      "Buses cost more with a later start",
      "Some parents must go to work before the later start",
    ],
    "School starts at 7:45 now",
  ],
  [
    "a ban on plastic bags",
    [
      "Plastic bags kill sea animals",
      "Plastic bags stay in the ground for many years",
      "The city pays to remove plastic bags from drains",
    ],
    [
      "Paper bags cost stores more than plastic bags",
      "Many families use plastic bags again for garbage",
      "A factory for plastic bags has 80 local workers",
    ],
    "Stores first used plastic bags many years ago",
  ],
  [
    "a wind farm near the town",
    [
      "Wind energy does not make smoke",
      "The wind farm pays rent to local farmers",
      "The price of wind energy decreased",
    ],
    [
      "The wind farm makes noise at night",
      "Birds can hit the turbines",
      "The turbines do not work without wind",
    ],
    "Each turbine has three blades",
  ],
  [
    "a school week with four days",
    [
      "The school saves money for buses and heat",
      "Teachers get more time to prepare lessons",
      "Students get one more free day each week",
    ],
    [
      "Each school day is 90 minutes longer",
      "Parents must pay for child care on one more day",
      "Some students lose a free lunch on one day",
    ],
    "The free day is Friday",
  ],
  [
    "a new bus line",
    [
      "The bus line decreases traffic",
      "Older people can get to the hospital by bus",
      "A bus trip costs less than a car trip",
    ],
    [
      "The bus line costs $2 million each year",
      "The new bus stops remove 60 parking spaces",
      "Many buses are almost empty in the evening",
    ],
    "The buses are blue",
  ],
];
const SIDES = ["Support", "Opposition", "No clear side"];
const FACT_CHECKS = [
  "Potential bias: more true facts for one side than for the other side",
  "Potential bias: one sentence gives an opinion, not a fact",
  "No clear bias: the two sides have the same number of true facts",
];
const OPINIONS = [
  ["This is a wonderful idea", "Only a selfish person can be against this"],
  ["This is a terrible idea", "Only a silly person can want this"],
];

const selectedFacts = rotate(
  (i) => {
    const [name, pro, con, neutral] = at(PROPOSALS, i);
    const [a, b, c] = at(
      [
        [2, 1, 0],
        [1, 2, 0],
        [1, 1, 1],
        [2, 0, 1],
        [0, 2, 1],
        [2, 2, 0],
        [3, 1, 0],
        [1, 3, 0],
        [0, 3, 0],
        [1, 0, 1],
      ],
      i,
    );
    const s = source(9100 + i);
    const facts = s.mix([
      ...s.mix(pro).slice(0, a),
      ...s.mix(con).slice(0, b),
      ...(c ? [neutral] : []),
    ]);
    return q(
      `Surveyors want to ask people about ${name}. Before the question, they give only these facts: ${facts.map((f, j) => `(${j + 1}) ${f}.`).join(" ")} All the facts are true. The surveyors do not give an opinion. How can the selection of the facts introduce bias?`,
      [
        ["Number of facts that are a reason to support the proposal", a],
        ["Number of facts that are a reason to oppose the proposal", b],
        pick("Side that the selection favors", SIDES, SIDES[a > b ? 0 : a < b ? 1 : 2]),
      ],
      "Read one fact at a time. Does it make you want the proposal more, or less, or does it not matter?",
    );
  },
  (i) => {
    const [name, pro, con] = at(PROPOSALS, i + 2);
    const kind = i % 3;
    const s = source(9200 + i);
    const n = at([80, 50, 200, 40, 120], i);
    const p = at([45, 50, 40, 55, 35], Math.floor(i / 2) + i);
    const change = kind === 2 ? 0 : (kind === 0 ? 1 : -1) * at([20, 15, 25, 10], i);
    const m = (n * (p + change)) % 100 || (n * p) % 100 ? 100 : n;
    const facts =
      kind === 2 ? s.mix([at(pro, i), at(con, i)]) : s.mix(kind ? con : pro).slice(0, 2);
    const verdict = [
      "The facts increased the support",
      "The facts decreased the support",
      "The facts did not change the support",
    ];
    return q(
      `A city tests a survey about ${name}. Two random groups get the same neutral question. Group 1 has ${m} people and gets no facts. Group 2 has ${2 * m} people. Before the question, group 2 gets these true facts: ${facts.join(". ")}. In group 1, ${(m * p) / 100} people support the proposal. In group 2, ${(2 * m * (p + change)) / 100} people support it. Enter each percent without the % sign.`,
      [
        ["Percent of group 1 that supports the proposal", p],
        ["Percent of group 2 that supports the proposal", p + change],
        pick("Effect of the facts in this test", verdict, verdict[kind]),
        pick("Side that the selected facts favor", SIDES, SIDES[kind]),
      ],
      "The groups have different sizes, so compare percents and not numbers of people.",
    );
  },
  (i) => {
    const [name, pro, con] = at(PROPOSALS, i + 4);
    const kind = i % 3;
    const s = source(9300 + i);
    const forIt = Math.floor(i / 3) % 2 === 0;
    const [mine, theirs] = forIt ? [pro, con] : [con, pro];
    const sentences =
      kind === 0
        ? s.mix([...s.mix(mine).slice(0, 2), ...s.mix(theirs).slice(0, i % 2)])
        : kind === 1
          ? s.mix([at(mine, i), at(theirs, i + 1), at(OPINIONS[forIt ? 0 : 1], i)])
          : s.mix([...s.mix(mine).slice(0, 1 + (i % 2)), ...s.mix(theirs).slice(0, 1 + (i % 2))]);
    const reasons = sentences.filter((x) => con.includes(x)).length;
    return q(
      `A survey about ${name} starts with these sentences: ${sentences.map((x) => `${x}.`).join(" ")} Then it asks: "Are you for or against ${name}?" Explain if the sentences before the question can introduce bias.`,
      [
        pick("Result of your check", FACT_CHECKS, FACT_CHECKS[kind]),
        pick("Side that the sentences favor", SIDES, kind === 2 ? SIDES[2] : SIDES[forIt ? 0 : 1]),
        ["Number of facts against the proposal", reasons],
      ],
      "First look for a sentence that nobody can prove. Then count the facts for each side.",
    );
  },
);

// ---------- 337: bias from the surroundings of a survey ----------

/** [survey, choices] */
const POLLS: [string, string[]][] = [
  ["which of three candidates for mayor they support", ["Rivera", "Chen", "Okafor"]],
  ["which animal must be the new symbol of the school", ["the tiger", "the hawk", "the bear"]],
  ["which place is best for the class trip", ["the museum", "the lake", "the zoo"]],
  ["which project must get the money of the city", ["the bridge", "the library", "the pool"]],
  ["which language the school must teach next", ["French", "Arabic", "Japanese"]],
  ["which dish must be on the new menu", ["the curry", "the pasta", "the soup"]],
];
/** Places near the question: in favor of the choice X, against X, and neutral. */
const PLACES: [string, string, string, string][] = [
  [
    "a newspaper",
    "next to an opinion article in favor of X",
    "next to an opinion article against X",
    "on a page with only the weather",
  ],
  [
    "a website",
    "below a large advertisement for X",
    "below a video that shows only problems with X",
    "on a page with no other content",
  ],
  [
    "a sports club",
    "in a room with large posters for X",
    "in a room with posters that make jokes about X",
    "in a room with empty walls",
  ],
  [
    "a radio program",
    "directly after a talk with a friendly fan of X",
    "directly after a talk that blames X for many problems",
    "directly after the news about the traffic",
  ],
  [
    "a magazine",
    "on the same page as a happy story about X",
    "on the same page as a letter that complains about X",
    "on the same page as a crossword puzzle",
  ],
];
const NEAR = [
  "The content near the question is in favor of one choice",
  "The content near the question is against one choice",
  "There is no clear bias in the content near the question",
];
const VOTES = ["Too many votes", "Too few votes", "No clear effect"];

const contextBias = rotate(
  (i) => {
    const [poll, choices] = at(POLLS, i);
    const [medium, ...places] = at(PLACES, i);
    const kind = (i + Math.floor(i / 6)) % 3;
    const me = (i * 2 + Math.floor(i / 3)) % 3;
    const names = source(9400 + i).mix(choices);
    return q(
      `${upper(medium)} asks people ${poll}. The three choices are ${list(names)}. The question has neutral words. The survey is ${places[kind].replace("X", choices[me])}. Identify the potential bias from the surroundings of the question.`,
      [
        pick("Potential bias", NEAR, NEAR[kind]),
        pick(
          "Choice that this content is about",
          [...choices, "None of the choices"],
          kind === 2 ? "None of the choices" : choices[me],
        ),
        pick("Probable effect of this content on the votes for a choice", VOTES, VOTES[kind]),
      ],
      "The question itself is neutral. What do people see or hear immediately before they answer?",
    );
  },
  (i) => {
    const [poll, choices] = at(POLLS, i + 1);
    const place = at(PLACES, i + 3);
    const s = source(9500 + i);
    const order = at(ORDERS, i);
    const me = i % 3;
    const n = at([200, 150, 300, 120, 240], i);
    const base = s.int(40, 60);
    const seen = i % 2;
    const votes = base + (seen ? -1 : 1) * s.int(9, 28);
    const names = ["Version 1", "Version 2", "Version 3"];
    const which = (k: number) => names[order.indexOf(k)];
    return q(
      `${upper(place[0])} asks people ${poll}. There are three versions with the same neutral question. ${order.map((k, j) => `Version ${j + 1} is ${place[k + 1].replace("X", choices[me])}.`).join(" ")} Random groups of ${n} people get the versions. ${upper(choices[me])} gets ${base} votes in ${which(2).toLowerCase()} and ${votes} votes in ${which(seen).toLowerCase()}.`,
      [
        pick("Version without clear bias from the surroundings", names, which(2)),
        pick(`Version that probably increases the votes for ${choices[me]}`, names, which(0)),
        [
          `Change in the votes for ${choices[me]}, from the version without bias to the other tested version (negative for a decrease)`,
          votes - base,
        ],
      ],
      "Look at the content near each version. Is it for one choice, against one choice, or about a different subject?",
    );
  },
  (i) => {
    const [poll, choices] = at(POLLS, i + 2);
    const x = at(choices, i);
    const y = at(choices, i + 1);
    // Content for x, against x, for y, and neutral. Too many votes for y are too few votes for x.
    const kinds = at(
      [
        [0, 2, 3],
        [1, 0, 0],
        [3, 1, 0],
        [2, 3, 0],
        [0, 1, 3],
        [3, 0, 2],
        [1, 3, 3],
        [0, 0, 1],
        [2, 0, 3],
        [3, 2, 1],
      ],
      i,
    );
    const used = kinds.map((k, j) => {
      const place = at(PLACES, i + j);
      return `${place[0]} asks it ${place[[1, 2, 1, 3][k]].replace("X", k === 2 ? y : x)}`;
    });
    return q(
      `Three surveys ask people ${poll}. The choices are ${joined(choices)}. The question is the same in each survey and has neutral words. Survey A: ${used[0]}. Survey B: ${used[1]}. Survey C: ${used[2]}. Each person selects one choice. Find the probable effect of the surroundings on the votes for ${x}.`,
      [
        ...["A", "B", "C"].map((name, j) =>
          pick(`Votes for ${x} in survey ${name}`, VOTES, VOTES[[0, 1, 1, 2][kinds[j]]]),
        ),
        [
          "Number of surveys with potential bias from the surroundings",
          kinds.filter((k) => k !== 3).length,
        ],
      ],
      `Look at the content near each survey. Content in favor of a different choice can also change the votes for ${x}.`,
    );
  },
);

// ---------- 330: rounded statistics ----------

const ROUND_CHECKS = [
  "Correct rounding, but the report is greater than all the values",
  "Correct rounding, but the report is less than all the values",
  "Correct rounding, and the report is in the range of the data",
  "The rounding is not correct",
];
/** [data, unit, least value, greatest value, median, rounding unit, report] */
const REPORTS: [string, string, number, number, number, number, number][] = [
  ["heights of 8 tomato plants", "m", 0.4, 0.9, 0.7, 1, 1],
  ["finish times of 9 runners", "s", 10.8, 12.9, 11.6, 1, 12],
  ["thicknesses of 12 coins", "mm", 1.2, 1.45, 1.35, 1, 1],
  ["waiting times of 15 patients", "min", 3.2, 9.6, 6.4, 1, 7],
  ["masses of 10 puppies", "kg", 0.6, 0.95, 0.8, 1, 1],
  ["masses of 20 eggs", "g", 48, 63, 56, 10, 60],
  ["lengths of 14 insects", "cm", 0.1, 0.4, 0.3, 1, 0],
  ["lengths of 11 ropes", "m", 2.2, 5.8, 3.7, 1, 3],
  ["ages of 13 players", "years", 13, 18, 16, 10, 20],
  ["distances of 16 trips", "km", 12, 38, 26, 10, 30],
  ["widths of 9 leaves", "cm", 2.1, 2.45, 2.3, 1, 2],
  ["test scores of 24 students", "points", 62, 97, 84, 10, 90],
  ["prices of 10 snacks", "dollars", 1.6, 1.95, 1.8, 1, 2],
  ["heights of 8 doors", "m", 1.9, 2.4, 2.2, 1, 2],
  ["temperatures on 12 days", "°F", 61, 64, 63, 10, 60],
  ["masses of 18 packages", "g", 120, 480, 263, 100, 200],
];
const UNIT_NAMES: Record<string, string> = {
  0.1: "tenth",
  1: "whole number",
  10: "10",
  100: "100",
};
const nearest = (x: number, step: number) => round(Math.round(round(x / step, 6)) * step, 4);

const roundedStatistic = rotate(
  (i) => {
    const [name, unit, low, high, median, step, report] = at(REPORTS, i);
    const right = nearest(median, step);
    const kind = right !== report ? 3 : report > high ? 0 : report < low ? 1 : 2;
    return q(
      `The ${name} go from ${low} to ${high} ${unit}. The median is ${median} ${unit}. A student rounds the median to the nearest ${UNIT_NAMES[step]} and reports ${report} ${unit}. Is the report accurate for these data?`,
      [
        [`Correct rounded median, to the nearest ${UNIT_NAMES[step]} (${unit})`, right],
        [
          `Difference between the report of the student and the median (${unit}). Enter a positive number`,
          round(Math.abs(report - median), 4),
        ],
        pick("Result of the check", ROUND_CHECKS, ROUND_CHECKS[kind]),
      ],
      "Round the median yourself. Then find the place of the report between the least and the greatest value.",
    );
  },
  (i) => {
    const what = at(
      [
        ["lengths of fish", "cm"],
        ["masses of goats", "kg"],
        ["times of phone calls", "min"],
        ["lengths of ships", "m"],
        ["prices of shirts", "dollars"],
        ["heights of tables", "cm"],
      ],
      i,
    );
    const want = 1 + (i % 3);
    const { m, low, high, reports } = until(
      9700 + i,
      (s) => {
        const mean = s.int(1100, 9400) / 100;
        const near = round(mean - s.int(3, 700) / 100, 1);
        const far = round(mean + s.int(3, 700) / 100, 1);
        return {
          m: mean,
          low: near,
          high: far,
          reports: [0.1, 1, 10].map((step) => nearest(mean, step)),
        };
      },
      ({ m: x, low: a, high: b, reports: r }) =>
        a > 0 &&
        a < x &&
        x < b &&
        r.filter((y) => y >= a && y <= b).length === want &&
        differ(r) &&
        r.every((y) => y !== a && y !== b) &&
        // No tie in any rounding.
        Math.round(x * 100) % 10 !== 5 &&
        Math.round(x * 100) % 10 !== 0 &&
        Math.round(x * 100) % 100 !== 50 &&
        Math.abs((Math.round(x * 100) % 1000) - 500) > 20,
    );
    return q(
      `The ${what[0]} go from ${low} to ${high} ${what[1]}. The mean is ${m} ${what[1]}. Three students round the mean in different ways. A report outside the range of the data is not reasonable. Find the three reports and check them.`,
      [
        [`Mean to the nearest tenth (${what[1]})`, reports[0]],
        [`Mean to the nearest whole number (${what[1]})`, reports[1]],
        [`Mean to the nearest 10 (${what[1]})`, reports[2]],
        ["Number of these reports that are in the range of the data", want],
      ],
      "Round the original mean each time. Do not round a number that is already rounded.",
    );
  },
  (i) => {
    const [name, unit, median, step] = at(
      [
        ["mean mass of a medicine tablet", "g", 0.6, 1],
        ["median height of a class", "cm", 164, 10],
        ["mean length of a film", "min", 118, 10],
        ["mean number of children in a family", "children", 1.8, 1],
        ["median price of a home", "thousand dollars", 312, 100],
        ["mean life of a battery", "hours", 47, 10],
        ["median width of a phone", "cm", 7.4, 1],
        ["mean distance to school", "km", 2.6, 1],
        ["median age of a team", "years", 24, 10],
        ["mean mass of a cat", "kg", 4.2, 1],
        ["mean number of visitors on one day", "visitors", 880, 100],
        ["median time of a race", "min", 52, 10],
        ["mean height of a table", "cm", 73, 10],
        ["median mass of a letter", "g", 21, 10],
        ["mean cost of a repair", "dollars", 1260, 100],
      ] as [string, string, number, number][],
      i,
    );
    const p = at([5, 10, 2], i + Math.floor(i / 3));
    const report = nearest(median, step);
    const limit = round((median * p) / 100, 4);
    const off = round(Math.abs(report - median), 4);
    return q(
      `The ${name} is ${show(median)} ${unit}. A report rounds it to the nearest ${UNIT_NAMES[step]}. The reader needs a number that differs from the original statistic by not more than ${p}% of the original statistic. Is the rounded number accurate enough?`,
      [
        [`Rounded number (${unit})`, report],
        [`Difference from the original statistic (${unit}). Enter a positive number`, off],
        [`Largest difference that the reader permits (${unit})`, limit],
        ["Accurate enough for this reader?", off <= limit ? "Yes" : "No", ["No", "Yes"]],
      ],
      "Round first. Then compare the difference with the given percent of the original statistic.",
    );
  },
  (i) => {
    const [text, unit, mean, n] = at(
      [
        ["Each person in a group drinks a mean of # liters of water in one day", "liters", 1.4, 50],
        ["Each room needs a mean of # liters of paint", "liters", 7.6, 20],
        ["Each guest eats a mean of # slices of pizza", "slices", 2.3, 80],
        ["Each family has a mean of # children", "children", 1.7, 200],
        ["Each dress needs a mean of # meters of cloth", "meters", 2.8, 60],
        ["Each trip uses a mean of # gallons of fuel", "gallons", 3.4, 90],
        ["Each student uses a mean of # notebooks", "notebooks", 4.6, 150],
        ["Each cake needs a mean of # cups of flour", "cups", 3.25, 40],
        ["Each car has a mean of # passengers", "passengers", 1.2, 300],
        ["Each patient waits a mean of # hours", "hours", 0.8, 70],
        ["Each package has a mean mass of # kilograms", "kilograms", 5.3, 120],
        ["Each shelf holds a mean of # meters of books", "meters", 0.9, 110],
        ["Each player scores a mean of # goals", "goals", 0.6, 30],
        ["Each tree makes a mean of # baskets of apples", "baskets", 6.7, 45],
        ["Each pipe has a mean length of # meters", "meters", 2.1, 130],
      ] as [string, string, number, number][],
      i,
    );
    const report = Math.round(mean);
    const real = round(mean * n, 4);
    const options = [
      "The report gives a total that is too large",
      "The report gives a total that is too small",
      "The report gives the correct total",
    ];
    return q(
      `${text.replace("#", String(mean))}. A report rounds the mean to the nearest whole number. A planner multiplies this rounded mean by ${n} to find the total for ${n} of them. Compare this total with the total from the original mean.`,
      [
        [`Total from the original mean (${unit})`, real],
        [`Total from the rounded mean (${unit})`, report * n],
        [`Size of the error in the total (${unit})`, round(Math.abs(report * n - real), 4)],
        pick("Effect of the rounding", options, options[report > mean ? 0 : 1]),
      ],
      "Multiply two times: one time with the original mean and one time with the rounded mean.",
    );
  },
);

// ---------- 326 and 331: displays with a misleading scale ----------

/** [data, unit, first name, second name] */
const RIVALS: [string, string, string, string][] = [
  ["T-shirts sold", "shirts", "Vendor A", "Vendor B"],
  ["visitors", "visitors", "North Zoo", "South Zoo"],
  ["votes", "votes", "Team Red", "Team Blue"],
  ["tickets sold", "tickets", "Cinema One", "Cinema Two"],
  ["books lent", "books", "Main Library", "West Library"],
  ["meals served", "meals", "Cafe One", "Cafe Two"],
  ["members", "members", "Chess Club", "Drama Club"],
];
const LOOK = ["Too large", "Too small", "Correct"];

const biasedDisplay = rotate(
  (i) => {
    const [data, unit, x, y] = at(RIVALS, i);
    const u = at([10, 5, 20, 2], i);
    const k = at([3, 2, 4, 5], i + Math.floor(i / 4));
    // Each number of the data must be a whole number.
    const low = u === 5 ? 3 : at([2, 3, 1.5], i);
    const cells = at([4, 6, 9, 5, 7], i);
    const start = cells * u;
    const a = start + low * u;
    const b = start + low * k * u;
    const starts = [0, start, Math.floor(cells / 2) * u, start + u].sort((m, n) => m - n);
    const flip = i % 2 === 1;
    const [first, second] = flip ? [b, a] : [a, b];
    const favored = flip ? x : y;
    return q(
      `Two data sets give the numbers of ${data}: ${x} ${show(first)} and ${y} ${show(second)}. You make a bar graph that is biased in favor of the greater number. On the vertical axis, 1 cm is ${u} ${unit}. The axis can start at ${joined(starts.map(show), "or")}. Select the start that makes the taller bar look exactly ${k} times as tall as the shorter bar.`,
      [
        ["Start of the axis", start],
        [`Height of the bar for ${x} (cm)`, round((first - start) / u, 4)],
        [`Height of the bar for ${y} (cm)`, round((second - start) / u, 4)],
        pick("Data set that the graph favors", [x, y, "Neither"], favored),
      ],
      "Test each start. Subtract it from the two numbers and compare the results.",
    );
  },
  (i) => {
    const [data, unit, x, y] = at(RIVALS, i + 2);
    const kind = i % 3;
    const u = at([10, 20, 50, 4], i);
    const s = source(10000 + i);
    const cm = 10;
    // Axes: from 0 with a normal length, from near the data, and from 0 to a very large number.
    const { a, b } = until(
      10000 + i,
      (r) => ({ a: 5 * u + u * r.int(1, 9) * 0.5, b: 5 * u + u * r.int(1, 9) * 0.5 }),
      (v) => Math.abs(v.a - v.b) >= u,
    );
    const axes: [number, number][] = [
      [5 * u, 10 * u],
      [0, 100 * u],
      [0, 10 * u],
    ];
    const order = s.mix([0, 1, 2]);
    const names = ["Graph 1", "Graph 2", "Graph 3"];
    const height = (v: number, [m, n]: [number, number]) => round(((v - m) * cm) / (n - m), 4);
    const purpose = [
      "make the difference look as large as possible",
      "make the difference look as small as possible",
      "show the correct ratio of the data, with bars that are as tall as possible",
    ];
    return q(
      `Two data sets give the numbers of ${data}: ${x} ${show(a)} and ${y} ${show(b)}. You can make three bar graphs. Each vertical axis is ${cm} cm long. ${order.map((k, j) => `Graph ${j + 1} has an axis from ${show(axes[k][0])} to ${show(axes[k][1])} ${unit}.`).join(" ")} You want to ${purpose[kind]}. Select the graph. Then find the heights of its bars.`,
      [
        pick("Graph for this purpose", names, names[order.indexOf(kind)]),
        [`Height of the bar for ${x} in this graph (cm)`, height(a, axes[kind])],
        [`Height of the bar for ${y} in this graph (cm)`, height(b, axes[kind])],
      ],
      "For each graph, find how much 1 cm of the axis is. Remember the first number on the axis.",
    );
  },
  (i) => {
    const [data, unit, x, y] = at(RIVALS, i + 4);
    const [small, big] = at(
      [
        [10, 25],
        [20, 50],
        [5, 20],
        [10, 40],
        [4, 10],
        [50, 100],
      ],
      i,
    );
    const s = source(10100 + i);
    // The favored data set looks taller because its own graph has a different scale.
    const { a, b } = until(
      10150 + i,
      (r) => ({ a: big * r.int(2, 8), b: big * r.int(2, 8) }),
      (v) =>
        [v.a === v.b, v.a < v.b, v.a > v.b][i % 3] &&
        v.a / small > v.b / big &&
        (v.a / small) % 0.5 === 0,
    );
    const flip = s.int(0, 1) === 1;
    const rows2 = flip
      ? `${y} ${show(b)} and ${x} ${show(a)}`
      : `${x} ${show(a)} and ${y} ${show(b)}`;
    const options = [x, y, "Neither. The numbers are equal"];
    return q(
      `Two data sets give the numbers of ${data}: ${rows2}. You make a separate bar graph for each data set. The axes start at 0. On one graph, 1 cm is ${small} ${unit}. On the other graph, 1 cm is ${big} ${unit}. You want a display that is biased in favor of ${x}. Select the scale for each graph so that the bar for ${x} looks as tall as possible compared with the other bar.`,
      [
        [`Value of 1 cm on the graph for ${x} (${unit})`, small],
        [`Height of the bar for ${x} (cm)`, a / small],
        [`Height of the bar for ${y} (cm)`, b / big],
        pick(
          "Data set that really has the greater number",
          options,
          options[a === b ? 2 : a > b ? 0 : 1],
        ),
      ],
      "One bar must become taller and the other bar must become shorter. Find the effect of each scale on a bar.",
    );
  },
);

const scaleMisuse = rotate(
  (i) => {
    const [data, unit, x, y] = at(RIVALS, i);
    const kind = i % 3;
    const u = at([10, 5, 20, 25], i);
    // Heights in centimeters above the start of the axis.
    const low = at([2, 1, 3, 4], i);
    const k = at([3, 4, 2, 5], i + Math.floor(i / 4));
    const cells = kind === 2 ? 0 : at([4, 8, 6, 10], i);
    // For kind 1, the taller bar has a break that removes a part of its height.
    const cut = low * (k - 1) - 1;
    const real = kind === 1 ? [low * u, low * k * u] : [low, low * k].map((n) => (cells + n) * u);
    const shown = kind === 1 ? [low, low * k - cut] : [low, low * k];
    const text = [
      `The vertical axis starts at ${show(cells * u)}, not at 0.`,
      `The vertical axis starts at 0. The graph removes a part that is ${show(cut * u)} ${unit} high from the middle of the taller bar.`,
      "The vertical axis starts at 0.",
    ][kind];
    return q(
      `A bar graph shows the numbers of ${data}: ${x} ${show(real[0])} and ${y} ${show(real[1])}. On the vertical axis, 1 cm is ${u} ${unit}. ${text} A reader compares only the heights of the bars. You can enter a fraction such as 7/3.`,
      [
        [`Height of the bar for ${y} on the graph (cm)`, shown[1]],
        [`The bar for ${y} looks this many times as tall as the bar for ${x}`, shown[1] / shown[0]],
        [`The number for ${y} is this many times the number for ${x}`, real[1] / real[0]],
        pick("The difference between the bars looks", LOOK, LOOK[[0, 1, 2][kind]]),
      ],
      "First find how tall each bar is on the paper. Then compare the ratio of the heights with the ratio of the data.",
    );
  },
  (i) => {
    const [data, , x, y] = at(RIVALS, i + 1);
    const kind = i % 3;
    const s = source(10300 + i);
    const [u1, u2] = at(
      [
        [20, 20],
        [10, 20],
        [20, 10],
        [25, 50],
        [50, 50],
      ],
      i,
    );
    const { starts, h, v } = until(
      10320 + i,
      (r) => {
        const st = [u1 * r.int(0, 4), u2 * r.int(0, 4)];
        const p = [r.int(1, 4), r.int(5, 8), r.int(1, 4), r.int(5, 8)];
        return {
          starts: st,
          h: p,
          v: [st[0] + p[0] * u1, st[0] + p[1] * u1, st[1] + p[2] * u2, st[1] + p[3] * u2],
        };
      },
      ({ starts: st, h: p, v: w }) =>
        st[0] !== st[1] &&
        [w[1] - w[0] > w[3] - w[2], w[1] - w[0] < w[3] - w[2], w[1] - w[0] === w[3] - w[2]][kind] &&
        // The heights give a different impression, or the starts of the axes are different.
        (kind === 2 || p[1] / p[0] !== p[3] / p[2]),
    );
    const options = [x, y, "Neither. The increases are equal"];
    const years = 2010 + s.int(0, 9);
    return q(
      `Two bar graphs show the numbers of ${data} for two years. The axis for ${x} starts at ${show(starts[0])}, and 1 cm is ${u1}. Its bars are ${h[0]} cm tall for ${years} and ${h[1]} cm tall for ${years + 1}. The axis for ${y} starts at ${show(starts[1])}, and 1 cm is ${u2}. Its bars are ${h[2]} cm tall for ${years} and ${h[3]} cm tall for ${years + 1}. Read the data and compare the two.`,
      [
        [`${x}: number for ${years + 1}`, v[1]],
        [`${x}: increase from ${years} to ${years + 1}`, v[1] - v[0]],
        [`${y}: number for ${years + 1}`, v[3]],
        [`${y}: increase from ${years} to ${years + 1}`, v[3] - v[2]],
        pick("Greater increase in the data", options, options[kind]),
      ],
      "Do not compare the bars directly. Change each height to a number with the start and the scale of its own axis.",
    );
  },
  (i) => {
    const [topic, unit] = at(
      [
        ["price of a bus ticket", "cents"],
        ["number of members of a gym", "members"],
        ["mean test score of a school", "points"],
        ["mass of the garbage of a town", "tons"],
        ["number of storms", "storms"],
        ["price of fuel", "cents"],
      ],
      i,
    );
    const kind = i % 3;
    const p = kind ? at([50, 60, 40, 80, 70], i) : at([5, 4, 10, 8, 2], i);
    const a = at([200, 400, 300, 600, 800], Math.floor(i / 3));
    const b = a + (a * p) / 100;
    // A short axis makes a small change look large. A very long axis hides a large change.
    const span = [2 * (b - a), 20 * (b - a), 2 * a][kind];
    const start = kind ? 0 : a - (b - a) * 0.5;
    const claims = [
      "The claim is false, because the change is small compared with the first value",
      "The claim is false, because the change is large compared with the first value",
      "The claim is true, because the graph shows the change correctly",
    ];
    return q(
      `A line graph shows the ${topic}. The value changes from ${show(a)} to ${show(b)} ${unit}. The vertical axis is 10 cm long. It goes from ${show(start)} to ${show(start + span)}. The writer says: "${kind === 1 ? "The graph is almost flat, so the value almost did not change" : "The line goes up steeply, so the value increased by more than one-third"}." Check the claim. Enter the percent without the % sign.`,
      [
        ["Rise of the line on the graph (cm)", round(((b - a) * 10) / span, 4)],
        ["Percent increase of the value", p],
        pick("Result of the check", claims, claims[kind]),
      ],
      "Find how much 1 cm of the axis is. For the percent, compare the change with the first value.",
    );
  },
  (i) => {
    const [data, unit, x, y] = at(RIVALS, i + 3);
    const s = source(10500 + i);
    const u = at([10, 20, 5, 50], i);
    const cells = 3 + (i % 6);
    const h = until(
      10520 + i,
      (r) => [r.int(1, 5), r.int(1, 9)],
      ([m, n]) => m !== n,
    );
    const v = h.map((n) => (cells + n) * u);
    const newUnit = u * at([2, 4, 5], i);
    const flip = s.int(0, 1);
    return q(
      `A graph for a newspaper is misleading. The vertical axis starts at ${show(cells * u)}, and 1 cm is ${u} ${unit}. The bars show the numbers of ${data}. The bar for ${x} is ${h[0]} cm tall. The bar for ${y} is ${h[1]} cm tall. You draw a correct graph. Its axis starts at 0, and 1 cm is ${newUnit} ${unit}. You can enter a fraction.`,
      [
        [`Real number for ${flip ? x : y}`, v[flip ? 0 : 1]],
        [`Height of the bar for ${x} on the new graph (cm)`, v[0] / newUnit],
        [`Height of the bar for ${y} on the new graph (cm)`, v[1] / newUnit],
        [
          `On the new graph, the bar for ${y} is this many times as tall as the bar for ${x}`,
          v[1] / v[0],
        ],
      ],
      "Change the old heights to data first. The first number on the old axis is part of each value.",
    );
  },
);

// ---------- 332: pictures with a misleading size ----------

/** [data, unit, picture] */
const PICTURES: [string, string, string][] = [
  ["cans in a food drive", "cans", "can"],
  ["trees that a town planted", "trees", "tree"],
  ["bottles that a club recycled", "bottles", "bottle"],
  ["books that a library bought", "books", "book"],
  ["houses that a company built", "houses", "house"],
  ["phones that a store sold", "phones", "phone"],
  ["shirts that a team sold", "shirts", "shirt"],
];

const pictures = rotate(
  (i) => {
    const [data, unit, picture] = at(PICTURES, i);
    const kind = i % 3;
    const k = at([2, 3, 4, 2.5, 1.5], i);
    // Factors for the width and the height of the second picture.
    const [w, h] = kind === 0 ? [k, k] : kind === 1 ? (i % 2 ? [1, k] : [k, 1]) : [1, (k + 1) / 2];
    const a = at([20, 40, 60, 100, 80, 120], i);
    const width = at([2, 4], i);
    const height = at([4, 8, 6], Math.floor(i / 2));
    const year = 2011 + (i % 9);
    return q(
      `A graph uses pictures to show the ${data}. In ${year}, the number is ${a} ${unit}. In ${year + 4}, it is ${show(a * k)} ${unit}. The picture of the ${picture} for ${year} is ${width} cm wide and ${height} cm tall. The picture for ${year + 4} is ${show(width * w)} cm wide and ${show(height * h)} cm tall. A reader compares the areas of the pictures. Use width × height for each area.`,
      [
        [`The number for ${year + 4} is this many times the number for ${year}`, k],
        [`The area for ${year + 4} is this many times the area for ${year}`, w * h],
        pick("The increase in the pictures looks", LOOK, LOOK[[0, 2, 1][kind]]),
      ],
      "Find the area of each picture. Then divide the second area by the first area, and do the same with the data.",
    );
  },
  (i) => {
    const [, unit, picture] = at(PICTURES, i + 2);
    const key = at([10, 50, 20, 100, 5], i);
    const kind = i % 3;
    const { na, nb, wa, wb } = until(
      10700 + i,
      (r) => ({ na: r.int(3, 9), nb: r.int(3, 9), wa: r.int(1, 4), wb: r.int(1, 4) }),
      (v) => {
        const long = Math.sign(v.na * v.wa - v.nb * v.wb);
        const more = Math.sign(v.na - v.nb);
        return (
          long !== 0 &&
          more !== 0 &&
          v.wa !== v.wb &&
          // For two of three kinds, the longer row has fewer pictures.
          (kind === 2 ? long === more : long === -more)
        );
      },
    );
    const names = ["Town A", "Town B"];
    const long = na * wa > nb * wb ? 0 : 1;
    const more = na > nb ? 0 : 1;
    const options = [
      "Town A, and the longer row is for Town A",
      "Town A, but the longer row is for Town B",
      "Town B, and the longer row is for Town B",
      "Town B, but the longer row is for Town A",
    ];
    return q(
      `A pictograph shows the numbers of ${unit} in two towns. Each picture of a ${picture} stands for ${key} ${unit}. The row for ${names[0]} has ${na} pictures, and each picture is ${wa} cm wide. The row for ${names[1]} has ${nb} pictures, and each picture is ${wb} cm wide. There is no space between the pictures. Is the graph misleading?`,
      [
        ["Length of the row for Town A (cm)", na * wa],
        ["Length of the row for Town B (cm)", nb * wb],
        [
          "Difference between the two real numbers. Enter a positive number",
          Math.abs(na - nb) * key,
        ],
        pick(
          "Town with the greater real number",
          options,
          options[more === 0 ? (long === 0 ? 0 : 1) : long === 1 ? 2 : 3],
        ),
      ],
      "The key gives the value of a picture. The width of a picture does not change this value.",
    );
  },
  (i) => {
    const [data, unit, picture] = at(PICTURES, i + 4);
    const k = at([2, 3, 4, 5, 1.5], i);
    const a = at([30, 50, 20, 200, 80, 10], i);
    const w = at([2, 3, 4], i);
    const h = at([4, 5, 6, 3], i + Math.floor(i / 4));
    return q(
      `A pictorial graph shows the ${data}. Group 1 has ${a} ${unit} and group 2 has ${show(a * k)} ${unit}. The picture of the ${picture} for group 1 is a rectangle that is ${w} cm wide and ${h} cm tall. For group 2, an artist makes the picture ${show(k)} times as wide and ${show(k)} times as tall. Correct the graph. The areas must have the same ratio as the data.`,
      [
        ["Area of the picture for group 1 (cm²)", w * h],
        ["Area of the picture of the artist for group 2 (cm²)", w * h * k * k],
        ["Correct area of the picture for group 2 (cm²)", w * h * k],
        [`Correct height for group 2 if its picture stays ${w} cm wide (cm)`, h * k],
      ],
      "Find how many times the number for group 1 is in the number for group 2. The areas must have this same relation.",
    );
  },
);

const id = (name: string) => `math.us-hs.skill.${name}`;

export const b34: SkillQuestions[] = [
  { id: id("construct-a-categorical-dot-display-from-frequencies"), make: categoricalDots },
  { id: id("construct-a-quantitative-dot-plot"), make: quantitativeDots },
  { id: id("construct-dot-plots-bar-graphs-and-histograms-to-represent-d"), make: allDisplays },
  { id: id("count-represented-categories"), make: categoryCount },
  { id: id("draw-and-justify-conclusions-from-a-data-display"), make: conclusions },
  { id: id("explain-when-and-how-to-construct-a-histogram"), make: explainHistogram },
  { id: id("explain-why-a-dot-plot-scale-may-be-needed"), make: whyScale },
  { id: id("select-an-appropriate-data-display-and-justify-the-choice"), make: selectDisplay },
  { id: id("compare-sampling-frames-for-bias"), make: compareFrames },
  { id: id("construct-a-biased-comparative-data-display"), make: biasedDisplay },
  { id: id("create-a-scenario-with-sample-bias"), make: createBias },
  { id: id("describe-a-method-for-assessing-sample-bias"), make: assessBias },
  { id: id("evaluate-contextual-accuracy-of-a-rounded-statistic"), make: roundedStatistic },
  { id: id("evaluate-graph-scale-misrepresentation"), make: scaleMisuse },
  { id: id("evaluate-pictorial-graph-misrepresentation"), make: pictures },
  { id: id("evaluate-when-a-biased-sample-can-be-valid"), make: validBias },
  { id: id("explain-bias-from-selected-survey-information"), make: selectedFacts },
  { id: id("identify-contextual-bias-around-a-survey"), make: contextBias },
];
