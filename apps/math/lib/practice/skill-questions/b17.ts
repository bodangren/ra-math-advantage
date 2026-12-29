import { choice, q, round, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
type Draw = (low: number, high: number) => number;
type Five = [least: number, q1: number, median: number, q3: number, greatest: number];

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
/** Whole numbers that depend only on the seed. */
function numbers(seed: number): Draw {
  let s = (seed + 1) * 0x9e3779b1;
  return (low, high) => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return low + (((t ^ (t >>> 14)) >>> 0) % (high - low + 1));
  };
}
/** Draws numbers until they fit the conditions of the question. */
function search<T>(seed: number, draw: (r: Draw) => T | undefined): T {
  const r = numbers(seed);
  for (;;) {
    const found = draw(r);
    if (found !== undefined) return found;
  }
}
const mixUp = <T>(list: readonly T[], r: Draw) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = r(0, i);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};
const pick = (label: string, options: readonly string[], correct: string) =>
  choice(label, correct, ...options.filter((option) => option !== correct));
const num = (x: number) => String(x).replace("-", "−");
const list = (data: readonly number[]) => data.map(num).join(", ");
const total = (data: readonly number[]) => data.reduce((a, b) => a + b, 0);
const range = (n: number, start = 1) => Array.from({ length: n }, (_, i) => start + i);
/** The rounded value does not depend on a small error before the last step. */
const clear = (x: number, places: number) =>
  Math.abs(((x * 10 ** places) % 1) - 0.5) > 0.02 && Math.abs(x) > 0;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const FRACTION = "You can enter a fraction such as 2/7.";

/** [measure, things, unit] */
const CONTEXTS = [
  ["times", "bus trips", "minutes"],
  ["heights", "plants", "centimeters"],
  ["scores", "tests", "points"],
  ["masses", "parcels", "kilograms"],
  ["lengths", "fish", "centimeters"],
  ["distances", "bike rides", "miles"],
  ["ages", "visitors", "years"],
  ["prices", "books", "dollars"],
  ["wait times", "calls", "seconds"],
  ["volumes", "bottles", "ounces"],
  ["speeds", "cars", "miles per hour"],
] as const;

// ---------- box plots ----------

const middle = (sorted: number[]) =>
  (sorted[Math.floor((sorted.length - 1) / 2)] + sorted[Math.floor(sorted.length / 2)]) / 2;
/** The five-number summary. The median is not in the two halves. */
function summary(data: number[]): Five {
  const s = [...data].sort((a, b) => a - b);
  const half = Math.floor(s.length / 2);
  return [s[0], middle(s.slice(0, half)), middle(s), middle(s.slice(-half)), s[s.length - 1]];
}
const halves = (n: number) =>
  n % 2
    ? "Use the median of each half for the quartiles. Do not include the median of the data in the halves."
    : "Use the median of each half for the quartiles.";
const marks = ([a, b, c, d, e]: Five, unit: string) =>
  `The left whisker starts at ${num(a)}. The box has vertical lines at ${num(b)}, ${num(c)} and ${num(d)}. The right whisker ends at ${num(e)}. The unit is ${unit}.`;
/** One box plot as a single line at height y. */
const box = ([a, b, c, d, e]: Five, y: number): [number, number][] => [
  [a, y - 0.2],
  [a, y + 0.2],
  [a, y],
  [b, y],
  [b, y + 0.4],
  [c, y + 0.4],
  [c, y - 0.4],
  [c, y + 0.4],
  [d, y + 0.4],
  [d, y],
  [e, y],
  [e, y + 0.2],
  [e, y - 0.2],
  [e, y],
  [d, y],
  [d, y - 0.4],
  [b, y - 0.4],
  [b, y],
];
const SCALE = "Each mark of the plot is on a grid line. The vertical scale has no meaning.";
/** The description counts grid lines, so that it does not give the values. */
const gridText = (five: Five, step: number) => {
  const [a, b, c, d, e] = five.map((x) => x / step);
  return `The left whisker starts at grid line ${a}. The box has vertical lines at grid lines ${b}, ${c} and ${d}. The right whisker ends at grid line ${e}.`;
};
const spacing = (step: number, unit: string) =>
  `Grid line 0 is at 0. The distance between two grid lines is ${step} ${unit}.`;
const boxChart = (five: Five, step: number, unit: string): Chart => ({
  kind: "curve",
  points: box(five, 1),
  description: `A box plot. ${spacing(step, unit)} ${gridText(five, step)}`,
});
const twoBoxes = (a: Five, b: Five, step: number, unit: string): Chart => ({
  kind: "curve",
  points: [...box(a, 3), ...box(b, 1)],
  split: 18,
  description: `Two box plots on one scale. ${spacing(step, unit)} Upper plot, A: ${gridText(a, step)} Lower plot, B: ${gridText(b, step)}`,
});
const STEPS = [2, 5, 4, 10, 3, 6, 8];
/** Five grid lines from 0 to 10. The last one is 10. */
const gridFive = (r: Draw, last = 10): Five => {
  const inner = mixUp(range(last), r)
    .slice(0, 4)
    .map((x) => x - 1)
    .sort((a, b) => a - b);
  return [...inner, last] as Five;
};
const scaled = (five: Five, k: number) => five.map((x) => x * k) as Five;
/** Five values from the lengths of the four parts. */
const fromParts = (start: number, [a, b, c, d]: number[]): Five => [
  start,
  start + a,
  start + a + b,
  start + a + b + c,
  start + a + b + c + d,
];

// ---------- 356: interquartile range as the spread of the middle half ----------

const NO_TIES = "All the values are different. No value is equal to a quartile or to the median.";
const middleHalf = rotate(
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i);
    const n = 4 * (4 + ((i * 3) % 7));
    const five = search(400 + i, (r) =>
      fromParts(r(3, 20), [r(5, 12), r(4, 11), r(4, 11), r(5, 19)]),
    );
    const [a, b, c, d, e] = five;
    const kind = i % 4;
    const [x, y, share] = [
      [b, d, 2],
      [a, e, 4],
      i % 8 < 4 ? [b, c, 1] : [c, d, 1],
      i % 8 < 4 ? [a, d, 3] : [b, e, 3],
    ][kind];
    const verdicts = [
      "The statement is correct",
      "Wrong: this interval contains all the values",
      "Wrong: this interval contains about 25% of the values",
      "Wrong: this interval contains about 75% of the values",
    ];
    return q(
      `The ${measure} of ${n} ${things} have the five-number summary ${list(five)}, in ${unit}. ${NO_TIES} A student says: “The middle half of the ${measure} is from ${x} to ${y} ${unit}.”`,
      [
        [`Interquartile range (${unit})`, d - b],
        [`Number of the ${n} values from ${x} to ${y} ${unit}`, (n * share) / 4],
        pick("Is the statement correct?", verdicts, verdicts[kind]),
      ],
      "The quartiles and the median divide the ordered data into four parts. Each part has the same number of values. Count the parts in the interval.",
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 3);
    const answers = ["Set A", "Set B", "The two sets are the same"];
    const kind = i % 3;
    const [a, b] = search(430 + i, (r) => {
      const one = fromParts(r(4, 18), [r(3, 15), r(3, 9), r(3, 9), r(3, 18)]);
      const two = fromParts(r(4, 18), [r(3, 15), r(3, 9), r(3, 9), r(3, 18)]);
      const gap = two[3] - two[1] - (one[3] - one[1]);
      const whole = two[4] - two[0] - (one[4] - one[0]);
      // The range must not lead to the same answer.
      const fits =
        kind === 0 ? gap > 1 && whole < 0 : kind === 1 ? gap < -1 && whole > 0 : !gap && whole;
      return fits && one[2] !== two[2] ? [one, two] : undefined;
    });
    return q(
      `Sets A and B are the ${measure} of ${things} in two groups. The five-number summary of set A is ${list(a)}, in ${unit}. The summary of set B is ${list(b)}, in ${unit}. In which set is the middle half of the data closer together around the median?`,
      [
        [`Width of the middle half of set A (${unit})`, a[3] - a[1]],
        [`Width of the middle half of set B (${unit})`, b[3] - b[1]],
        pick("Set with the middle half closer together", answers, answers[kind]),
      ],
      "The middle half goes from the first quartile to the third quartile. Compare these two widths. Do not use the ends of the data.",
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 6);
    const n = 4 * (5 + ((i * 5) % 11));
    const r = numbers(460 + i);
    const low = r(11, 40);
    const width = r(6, 29);
    const [given, value, label, key] =
      i % 2 ? ["third", low + width, "Left", low] : ["first", low, "Right", low + width];
    const parts: [string, number][] = [
      [`Number of the ${n} values that are less than ${low} ${unit}`, n / 4],
      [`Number of the ${n} values that are greater than ${low} ${unit}`, (3 * n) / 4],
      [`Number of the ${n} values that are less than ${low + width} ${unit}`, (3 * n) / 4],
      [`Number of the ${n} values that are greater than ${low + width} ${unit}`, n / 4],
    ];
    // The label must not give the quartile that the student calculates.
    const outer = i % 2 ? (i % 4 === 1 ? 2 : 3) : i % 4 === 0 ? 0 : 1;
    return q(
      `The ${measure} of ${n} ${things} have an interquartile range of ${width} ${unit}. The ${given} quartile is ${value} ${unit}. ${NO_TIES} Draw the box of the box plot on paper. Then describe the middle half of the ${measure}.`,
      [
        [`Position of the ${label.toLowerCase()} side of the box (${unit})`, key],
        [`Number of the ${n} values that the box shows`, n / 2],
        parts[outer],
      ],
      "The interquartile range is the width of the box. Each quarter of the ordered data has the same number of values.",
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 1);
    const results = ["It becomes wider", "It becomes narrower", "It does not change"];
    const kind = i % 3;
    const [data, position, value, before, after] = search(490 + i, (r) => {
      const values = mixUp(range(40, 8), r)
        .slice(0, 8)
        .sort((a, b) => a - b);
      // The changed value keeps its place in the order.
      const p = kind === 2 ? (i % 2 ? 7 : 0) : [1, 2, 5, 6][r(0, 3)];
      const low = p ? values[p - 1] + 1 : 1;
      const high = p < 7 ? values[p + 1] - 1 : 95;
      if (high <= low) return undefined;
      const next = r(low, high);
      const width = (d: number[]) => summary(d)[3] - summary(d)[1];
      const changed = values.map((x, j) => (j === p ? next : x));
      const gap = width(changed) - width(values);
      const fits =
        kind === 0 ? gap > 0 : kind === 1 ? gap < 0 : gap === 0 && Math.abs(next - values[p]) > 4;
      return fits ? ([values, values[p], next, width(values), width(changed)] as const) : undefined;
    });
    return q(
      `The ${measure} of eight ${things}, in ${unit}, are ${list(data)}. ${halves(8)} Then the value ${position} changes to ${value}. The other values stay the same. What happens to the spread of the middle half?`,
      [
        [`Interquartile range before the change (${unit})`, before],
        [`Interquartile range after the change (${unit})`, after],
        pick("Middle half of the data", results, results[kind]),
      ],
      "Divide the ordered values into two halves of four values. Find the median of each half. Do this again after the change.",
    );
  },
);

// ---------- 357: standard deviation in context ----------

/** Whole numbers with a mean of 0 and a standard deviation that is a whole number. */
const exactDeviations = (seed: number, n: number, low: number, high: number) =>
  search(seed, (r) => {
    const d = range(n - 1).map(() => r(-12, 12));
    d.push(-total(d));
    const deviation = Math.sqrt(total(d.map((x) => x * x)) / n);
    return Number.isInteger(deviation) &&
      deviation >= low &&
      deviation <= high &&
      Math.abs(d[n - 1]) <= 14 &&
      new Set(d.map(Math.abs)).size > 2
      ? { d, deviation }
      : undefined;
  });
const ALL = "These are all the values, so divide by the number of values.";
const POSITIONS = [
  "Less than 1 standard deviation from the mean",
  "Between 1 and 2 standard deviations from the mean",
  "More than 2 standard deviations from the mean",
];
const MEASURES = [
  "Standard deviation",
  "Mean of the squared distances from the mean",
  "Greatest distance from the mean",
  "Mean",
];

const deviationInContext = rotate(
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i);
    const kind = i % 3;
    const { data, mean, deviation, near, value } = search(700 + i, (r) => {
      const n = r(5, 7);
      const values = range(n).map(() => r(2, 28));
      const m = total(values) / n;
      const s = Math.sqrt(total(values.map((x) => (x - m) ** 2)) / n);
      if (!Number.isInteger(m) || Number.isInteger(s) || s < 2 || !clear(s, 1)) return undefined;
      if (values.some((x) => Math.abs(Math.abs(x - m) - s) < 0.1)) return undefined;
      const x = r(1, 45);
      const z = Math.abs(x - m) / s;
      const fits = [z > 0.1 && z < 0.85, z > 1.15 && z < 1.85, z > 2.15 && z < 3.5][kind];
      return fits && !values.includes(x)
        ? {
            data: values,
            mean: m,
            deviation: round(s, 1),
            near: values.filter((v) => Math.abs(v - m) < s).length,
            value: x,
          }
        : undefined;
    });
    return q(
      `The ${measure} of ${data.length} ${things}, in ${unit}, are ${list(data)}. ${ALL} Find the standard deviation. Then use it to describe the ${measure}. A new value is ${value} ${unit}. Compare it with the mean and the standard deviation of the ${data.length} values.`,
      [
        [`Mean (${unit})`, mean],
        [`Standard deviation, to the nearest tenth (${unit})`, deviation],
        [
          `Number of the ${data.length} values that are less than 1 standard deviation from the mean`,
          near,
        ],
        pick(`Position of the new value, ${value} ${unit}`, POSITIONS, POSITIONS[kind]),
      ],
      "Find the mean of the squared distances from the mean. Then take the square root. The result is a typical distance from the mean.",
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 4);
    const kind = (i * 3 + 1) % 4;
    const deviation = 3 + ((i * 2) % 7);
    const n = 10 + 2 * ((i * 3) % 8);
    const mean = 32 + ((i * 7) % 19);
    const statement = [
      `The ${measure} are typically about ${deviation} ${unit} from the mean.`,
      `Square each distance from the mean. Add the squares and divide by ${n}. The result is ${deviation}.`,
      `No value is more than ${deviation} ${unit} from the mean, and one value is exactly that far from it.`,
      `The sum of the ${measure} divided by ${n} is ${deviation} ${unit}.`,
    ][kind];
    return q(
      `The mean of the ${measure} of ${n} ${things} is ${mean} ${unit}. The squared distances from the mean have a sum of ${n * deviation ** 2}. ${ALL} Find the standard deviation. A student explains it with this statement: “${statement}” Which statistic does this statement describe?`,
      [
        [`Standard deviation (${unit})`, deviation],
        [`Value that is 1 standard deviation above the mean (${unit})`, mean + deviation],
        pick("Statistic that the statement describes", MEASURES, MEASURES[kind]),
      ],
      "Divide the sum by the number of values. Then take the square root. Compare the statement with the meaning of each statistic.",
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 7);
    const n = 5 + (i % 4);
    const { d, deviation } = exactDeviations(760 + i, n, 2, 8);
    const mean = 16 + ((i * 5) % 23);
    const data = d.map((x) => mean + x);
    return q(
      `The ${measure} of ${n} ${things}, in ${unit}, are ${list(data)}. ${ALL} Find the mean and the standard deviation. Then find the interval from 1 standard deviation below the mean to 1 standard deviation above the mean.`,
      [
        [`Standard deviation (${unit})`, deviation],
        [`Lower end of the interval (${unit})`, mean - deviation],
        [`Upper end of the interval (${unit})`, mean + deviation],
        [
          "Number of values that are outside the interval",
          d.filter((x) => Math.abs(x) > deviation).length,
        ],
      ],
      "Find the mean first. Then find the typical distance from the mean. A value at an end of the interval is not outside it.",
    );
  },
);

// ---------- 359: comparison of centers ----------

const CENTER = ["A", "B", "The centers are equal"];
const BOTH = [
  "The center of A is greater by both measures",
  "The center of B is greater by both measures",
  "The two measures do not agree",
];
const compareCenters = rotate(
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i);
    const step = at(STEPS, i);
    const kind = i % 3;
    const [a, b] = search(1000 + i, (r) => {
      const one = gridFive(r);
      const two = gridFive(r, r(7, 10));
      const gap = one[2] - two[2];
      // The middle of the range must not lead to the same answer.
      const ends = one[0] + one[4] - two[0] - two[4];
      const fits =
        kind === 0 ? gap > 0 && ends <= 1 : kind === 1 ? gap < 0 && ends >= 0 : !gap && ends;
      return fits ? [scaled(one, step), scaled(two, step)] : undefined;
    });
    return q(
      `Two box plots show the ${measure} of ${things} in groups A and B, in ${unit}. Plot A is above plot B. ${SCALE} Compare the centers of the two groups.`,
      [
        [`Median of A (${unit})`, a[2]],
        [`Median of B (${unit})`, b[2]],
        pick("Group with the greater center", CENTER, CENTER[kind]),
      ],
      "The line inside each box shows the median. Compare the positions of these two lines. Do not use the whiskers.",
      twoBoxes(a, b, step, unit),
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 2);
    const kind = (i + 1) % 3;
    const [ma, mb, da, db, sa, sb] = search(1030 + i, (r) => {
      const [x, y, u, v] = [r(300, 700) / 10, r(300, 700) / 10, r(30, 70), r(30, 70)];
      const [g, h] = [x - y, u - v];
      if (Math.abs(g) < 2 || Math.abs(h) < 2 || Math.abs(g) > 15 || Math.abs(h) > 15) return;
      if (Math.abs(x - u) > 8 || Math.abs(y - v) > 8) return;
      const fits = [g > 0 && h > 0, g < 0 && h < 0, g * h < 0][kind];
      return fits ? [x, y, u, v, r(21, 98) / 10, r(21, 98) / 10] : undefined;
    });
    return q(
      `These are statistics for the ${measure} of ${things} in groups A and B, in ${unit}. Group A: mean ${ma}, median ${da}, standard deviation ${sa}. Group B: mean ${mb}, median ${db}, standard deviation ${sb}. Compare the centers. Give each difference as a positive number.`,
      [
        [`Difference between the two means (${unit})`, round(Math.abs(ma - mb), 1)],
        [`Difference between the two medians (${unit})`, Math.abs(da - db)],
        pick("Conclusion about the centers", BOTH, BOTH[kind]),
      ],
      "First select the statistics that measure the center. One of the three statistics measures the spread.",
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 5);
    const kind = (i + 2) % 3;
    const n = i % 2 ? 6 : 5;
    const [a, b] = search(1060 + i, (r) => {
      const one = range(n).map(() => r(3, 40));
      const two = range(n).map(() => r(3, 40));
      if (total(one) % n || total(two) % n) return undefined;
      const g = total(one) - total(two);
      const h = summary(one)[2] - summary(two)[2];
      const fits = [g > 0 && h > 0, g < 0 && h < 0, g * h < 0][kind];
      return fits ? [one, two] : undefined;
    });
    return q(
      `The ${measure} of ${things}, in ${unit}, are ${list(a)} in group A and ${list(b)} in group B. Compare the centers of the two groups with the mean and with the median.`,
      [
        [`Mean of A (${unit})`, total(a) / n],
        [`Mean of B (${unit})`, total(b) / n],
        [`Median of A (${unit})`, summary(a)[2]],
        [`Median of B (${unit})`, summary(b)[2]],
        pick("Conclusion about the centers", BOTH, BOTH[kind]),
      ],
      "Put the values of each group in order before you find the median. Then compare the two means and the two medians.",
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 8);
    const { x, y, k, wide } = search(1090 + i, (r) => {
      const [p, s] = [r(2, 9), r(2, 9)];
      return p === s ? undefined : { x: p, y: s, k: r(2, 12), wide: r(0, 2) };
    });
    const first = i % 2 ? -1 : 1;
    const second = i % 4 < 2 ? -1 : 1;
    const names = ["A", "B", "C"];
    const place = [0, first * x, first * x + second * y];
    const side = (s: number) => (s > 0 ? "right" : "left");
    return q(
      `Three box plots show the ${measure} of ${things} in groups A, B and C. They are on the same horizontal scale. The scale has no numbers, but its values increase to the right. The width of one grid space is ${k} ${unit}. The line inside box B is ${x} grid spaces to the ${side(first)} of the line inside box A. The line inside box C is ${y} grid spaces to the ${side(second)} of the line inside box B. Box ${names[wide]} is the widest box. Compare the centers.`,
      [
        pick("Group with the greatest median", names, names[place.indexOf(Math.max(...place))]),
        pick("Group with the least median", names, names[place.indexOf(Math.min(...place))]),
        [`Positive difference between the medians of A and C (${unit})`, Math.abs(place[2]) * k],
      ],
      "Draw a line for the scale. Mark the median of A at any point. Then mark the medians of B and C.",
    );
  },
);

// ---------- 360: comparison of spreads ----------

const SPREAD = [
  "A has more spread by both measures",
  "B has more spread by both measures",
  "A has the greater interquartile range, but B has the greater range",
  "B has the greater interquartile range, but A has the greater range",
];
const spreadKind = (iqr: number, whole: number) =>
  !iqr || !whole ? -1 : iqr > 0 ? (whole > 0 ? 0 : 2) : whole < 0 ? 1 : 3;
const compareSpreads = rotate(
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 1);
    const step = at(STEPS, i + 2);
    const kind = i % 4;
    const [a, b] = search(1200 + i, (r) => {
      let [one, two] = [gridFive(r), gridFive(r, r(6, 10))];
      if (i % 3 === 1) [one, two] = [two, one];
      const fits =
        spreadKind(one[3] - one[1] - two[3] + two[1], one[4] - one[0] - two[4] + two[0]) === kind;
      return fits ? [scaled(one, step), scaled(two, step)] : undefined;
    });
    return q(
      `Two box plots show the ${measure} of ${things} in groups A and B, in ${unit}. Plot A is above plot B. ${SCALE} Compare the spreads of the two groups.`,
      [
        [`Interquartile range of A (${unit})`, a[3] - a[1]],
        [`Interquartile range of B (${unit})`, b[3] - b[1]],
        [`Range of A (${unit})`, a[4] - a[0]],
        [`Range of B (${unit})`, b[4] - b[0]],
        pick("Conclusion about the spreads", SPREAD, SPREAD[kind]),
      ],
      "The width of the box shows the interquartile range. The distance between the ends of the whiskers shows the range.",
      twoBoxes(a, b, step, unit),
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 6);
    const names = ["A", "B", "C"];
    const { means, spreads } = search(1230 + i, (r) => {
      const m = names.map(() => r(300, 900) / 10);
      const s = names.map(() => r(15, 99) / 10);
      const most = s.indexOf(Math.max(...s));
      const least = s.indexOf(Math.min(...s));
      const gaps = [s[0] - s[1], s[1] - s[2], s[0] - s[2]].map(Math.abs);
      const fits =
        most === i % 3 &&
        least === (i + 1 + (Math.floor(i / 3) % 2)) % 3 &&
        Math.min(...gaps) > 0.5 &&
        m.indexOf(Math.max(...m)) !== most;
      return fits ? { means: m, spreads: s } : undefined;
    });
    const groups = names
      .map((g, j) => `Group ${g}: mean ${means[j]}, standard deviation ${spreads[j]}.`)
      .join(" ");
    return q(
      `Three groups of ${things} have these statistics for their ${measure}, in ${unit}. ${groups} Compare the spreads of the three groups.`,
      [
        pick("Group with the most spread", names, names[spreads.indexOf(Math.max(...spreads))]),
        pick(
          "Group with values closest to their own mean",
          names,
          names[spreads.indexOf(Math.min(...spreads))],
        ),
        [
          `Difference between the greatest and the least spread (${unit})`,
          round(Math.max(...spreads) - Math.min(...spreads), 1),
        ],
      ],
      "Decide which statistic measures a typical distance from the mean. Use only this statistic.",
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 9);
    const kind = i % 3;
    const answers = ["A has more spread", "B has more spread", "The spreads are equal"];
    const { a, b, sa, sb } = search(1260 + i, (r) => {
      const n = 5 + (i % 2);
      const one = exactDeviations(r(1, 1e6), n, 2, 7);
      const two = kind === 2 ? one : exactDeviations(r(1, 1e6), n, 2, 7);
      const gap = one.deviation - two.deviation;
      if (kind === 0 ? gap <= 0 : kind === 1 && gap >= 0) return undefined;
      const [m, k] = [r(15, 30), r(15, 30)];
      // Equal spreads: the same distances from another mean, in another order.
      const others = kind === 2 ? mixUp(two.d, r).map((x) => -x) : two.d;
      return m === k
        ? undefined
        : {
            a: one.d.map((x) => m + x),
            b: others.map((x) => k + x),
            sa: one.deviation,
            sb: two.deviation,
          };
    });
    return q(
      `The ${measure} of ${things}, in ${unit}, are ${list(a)} in group A and ${list(b)} in group B. ${ALL} Compare the spreads with the standard deviation.`,
      [
        [`Standard deviation of A (${unit})`, sa],
        [`Standard deviation of B (${unit})`, sb],
        pick("Conclusion about the spreads", answers, answers[kind]),
      ],
      "Find the mean of each group first. Then find the mean of the squared distances from it. Take the square root.",
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 4);
    const kind = (i + 1) % 4;
    const { a, b, k } = search(1290 + i, (r) => {
      const one = [r(1, 7), r(2, 9), r(1, 7)];
      const two = [r(1, 7), r(2, 9), r(1, 7)];
      return spreadKind(one[1] - two[1], total(one) - total(two)) === kind
        ? { a: one, b: two, k: r(2, 9) }
        : undefined;
    });
    const plot = (name: string, [left, wide, right]: number[]) =>
      `Plot ${name} has these widths in grid spaces: left whisker ${left}, box ${wide}, right whisker ${right}.`;
    return q(
      `Two box plots show the ${measure} of ${things} in groups A and B. They are on the same horizontal scale. The scale has no numbers, but the width of one grid space is ${k} ${unit}. ${plot("A", a)} ${plot("B", b)} Compare the spreads.`,
      [
        [`Interquartile range of A (${unit})`, a[1] * k],
        [`Interquartile range of B (${unit})`, b[1] * k],
        [`Range of A (${unit})`, total(a) * k],
        [`Range of B (${unit})`, total(b) * k],
        pick("Conclusion about the spreads", SPREAD, SPREAD[kind]),
      ],
      "One statistic is the width of the box. The other statistic is the full width of the plot. Change each width from grid spaces to the unit of the data.",
    );
  },
);

// ---------- 361: histogram and box plot from raw data ----------

const SHAPES = ["Symmetric", "Skewed left (longer left tail)", "Skewed right (longer right tail)"];
const RIGHT_COUNTS = [
  [6, 4, 2, 1],
  [5, 4, 2, 1],
  [5, 3, 2, 1, 1],
  [6, 3, 2, 1],
  [6, 4, 2, 1, 1],
  [7, 4, 2, 1],
  [5, 4, 3, 1, 1],
];
const EVEN_COUNTS = [
  [1, 3, 4, 3, 1],
  [1, 3, 5, 3, 1],
  [2, 3, 4, 3, 2],
  [2, 4, 4, 2],
  [1, 3, 6, 3, 1],
  [1, 5, 5, 1],
];
/** Raw values with a clear shape in both displays. kind 0: symmetric, 1: left tail, 2: right tail. */
const shapedData = (seed: number, kind: number, i: number) =>
  search(seed, (r) => {
    const width = [10, 5, 4, 20, 6][r(0, 4)];
    const start = width * r(0, 5);
    const base = at(kind ? RIGHT_COUNTS : EVEN_COUNTS, i);
    const counts = kind === 1 ? [...base].reverse() : base;
    if (start + counts.length * width > 100) return undefined;
    const end = 2 * start + counts.length * width;
    let data = counts.flatMap((n, j) => range(n).map(() => start + j * width + r(0, width - 1)));
    if (!kind) {
      const half = data.filter((x) => 2 * x < end);
      const n = total(counts);
      if (half.length < Math.floor(n / 2)) return undefined;
      data = [...half.slice(0, Math.floor(n / 2))];
      data = [...data, ...(n % 2 ? [end / 2] : []), ...data.map((x) => end - x)];
      if (!Number.isInteger(end / 2)) return undefined;
    }
    const inside = counts.map(
      (_, j) => data.filter((x) => x >= start + j * width && x < start + (j + 1) * width).length,
    );
    if (inside.join() !== counts.join()) return undefined;
    const five = summary(data);
    const [a, b, c, d, e] = five;
    const whiskers = e - d - (b - a);
    const parts = d - c - (c - b);
    const fits = kind
      ? (kind === 2 ? 1 : -1) * whiskers >= width / 2 && (kind === 2 ? 1 : -1) * parts > 0
      : true;
    return fits ? { data: mixUp(data, r), counts, five, start, width } : undefined;
  });
const interval = (low: number, high: number, name = "x", upper = false) =>
  upper ? `${num(low)} < ${name} ≤ ${num(high)}` : `${num(low)} ≤ ${name} < ${num(high)}`;

const histogramAndBox = rotate(
  ...[0, 1, 2].map((form) => (i: number) => {
    const [measure, things, unit] = at(CONTEXTS, i * 3 + form);
    const kind = (i + form) % 3;
    const { data, counts, five, start, width } = shapedData(
      1500 + 40 * form + i,
      kind,
      Math.floor(i / 3) + 2 * form,
    );
    const bar = (j: number): Field => [
      `Frequency of ${interval(start + j * width, start + (j + 1) * width)}`,
      counts[j],
    ];
    const last = counts.length - 1;
    const [a, b, c, d, e] = five;
    const boxFields: Field[] = [
      [
        [`First quartile (${unit})`, b],
        [`Third quartile (${unit})`, d],
      ],
      [
        [`Length of the left whisker (${unit})`, b - a],
        [`Length of the right whisker (${unit})`, e - d],
      ],
      [
        [`Median (${unit})`, c],
        [`Third quartile (${unit})`, d],
      ],
    ][form] as Field[];
    return q(
      `The ${measure} of ${data.length} ${things}, in ${unit}, are ${list(data)}. Construct a histogram and a box plot on paper. Use ${counts.length} intervals of width ${width}. The first interval is ${interval(start, start + width)}. ${halves(data.length)} The whiskers go to the least and the greatest value. Give these parts of your displays and the shape of the distribution.`,
      [
        ...[form === 1 ? 0 : 1, form === 0 ? last - 1 : last].map(bar),
        ...boxFields,
        pick("Shape of the distribution", SHAPES, SHAPES[kind]),
      ],
      "Put the values in order first. Count the values in each interval. Then find the median and the median of each half.",
    );
  }),
);

// ---------- 367: shape from a box plot ----------

const SKEWS = [
  "Skewed left: the left whisker and the left part of the box are longer",
  "Skewed right: the right whisker and the right part of the box are longer",
  "Symmetric: the matching parts on the two sides have equal lengths",
  "No clear direction: the whiskers and the parts of the box disagree",
];
const partsOf = ([a, b, c, d, e]: number[]) => [b - a, c - b, d - c, e - d];
const skewKind = (five: Five) => {
  const [w, x, y, z] = partsOf(five);
  const [outer, inner] = [z - w, y - x];
  if (!outer && !inner) return 2;
  if (!outer || !inner) return -1;
  return outer * inner < 0 ? 3 : outer < 0 ? 0 : 1;
};
const PARTS = [
  "Minimum to first quartile",
  "First quartile to median",
  "Median to third quartile",
  "Third quartile to maximum",
];
const partFields = (five: Five, unit: string): Field[] => {
  const [w, x, y, z] = partsOf(five);
  return [
    [`Length of the left whisker (${unit})`, w],
    [`Length of the right whisker (${unit})`, z],
    [`Length of the left part of the box (${unit})`, x],
    [`Length of the right part of the box (${unit})`, y],
  ];
};
const boxShape = rotate(
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i);
    const kind = i % 4;
    const five = search(1700 + i, (r) => {
      const f = fromParts(r(2, 20), [r(2, 25), r(2, 14), r(2, 14), r(2, 25)]);
      if (kind === 2) {
        const [w, x] = partsOf(f);
        return w === x ? undefined : fromParts(f[0], [w, x, x, w]);
      }
      const [w, x, y, z] = partsOf(f);
      return skewKind(f) === kind && Math.abs(z - w) > 3 && Math.abs(x - y) > 1 ? f : undefined;
    });
    return q(
      `A box plot shows the ${measure} of ${things}. ${marks(five, unit)} The whiskers go to the extreme values. Describe the shape of the distribution.`,
      [...partFields(five, unit), pick("Shape", SKEWS, SKEWS[kind])],
      "The box has a left part and a right part. Compare the two whiskers. Then compare the two parts of the box.",
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 4);
    const kind = (i + 2) % 4;
    const step = at(STEPS, i);
    const five = search(1730 + i, (r) => {
      const f = gridFive(r);
      return skewKind(f) === kind ? scaled(f, step) : undefined;
    });
    const [w, x, y, z] = partsOf(five);
    return q(
      `The box plot shows the ${measure} of ${things}, in ${unit}. ${SCALE} Describe the shape of the distribution. Give each difference as a positive number or 0.`,
      [
        [`Difference between the lengths of the two whiskers (${unit})`, Math.abs(z - w)],
        [`Difference between the lengths of the two parts of the box (${unit})`, Math.abs(y - x)],
        pick("Shape", SKEWS, SKEWS[kind]),
      ],
      "Find the distance between each pair of adjacent marks. Compare the left side with the right side.",
      boxChart(five, step, unit),
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 7);
    const kind = (i * 3) % 4;
    const five = search(1760 + i, (r) => {
      const f = fromParts(r(1, 12), [r(2, 22), r(2, 22), r(2, 22), r(2, 22)]);
      const lengths = partsOf(f);
      const least = Math.min(...lengths);
      return lengths.indexOf(least) === kind && lengths.filter((l) => l < least + 2).length === 1
        ? f
        : undefined;
    });
    const spans: [number, number, number][] = [
      [1, 4, 75],
      [0, 2, 50],
      [0, 3, 75],
      [2, 3, 25],
      [2, 4, 50],
      [0, 1, 25],
    ];
    const [from, to, percent] = at(spans, i);
    const lengths = partsOf(five);
    return q(
      `A box plot shows the ${measure} of many ${things}. ${marks(five, unit)} The four parts are the two whiskers and the two parts of the box. Describe where the data are close together.`,
      [
        [
          `Approximate percent of the ${measure} from ${five[from]} to ${five[to]} ${unit}`,
          percent,
        ],
        pick("Part where the data are closest together", PARTS, PARTS[kind]),
        [`Length of the longest part (${unit})`, Math.max(...lengths)],
      ],
      "Each of the four parts contains about the same number of values. Think about the values in a short part and in a long part.",
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 2);
    const r = numbers(1790 + i);
    const [w, x] = [r(4, 21), r(3, 14)];
    const five = fromParts(r(3, 28), [w, x, x, w]);
    const [a, b, c, d, e] = five;
    const right = i % 2 === 1;
    return q(
      `The box plot of the ${measure} of ${things} is symmetric about its median. The ${right ? "right whisker ends" : "left whisker starts"} at ${right ? e : a}. The ${right ? "right" : "left"} side of the box is at ${right ? d : b}. The line inside the box is at ${c}. The unit is ${unit}. Find the marks on the other side.`,
      right
        ? [
            [`First quartile (${unit})`, b],
            [`Minimum (${unit})`, a],
            [`Length of the left whisker (${unit})`, w],
          ]
        : [
            [`Third quartile (${unit})`, d],
            [`Maximum (${unit})`, e],
            [`Length of the right whisker (${unit})`, w],
          ],
      "In a symmetric box plot, the matching parts on the two sides have the same length. Start at the median.",
    );
  },
);

// ---------- 369: center from a box plot ----------

const NEARER = ["Nearer to the left side", "Nearer to the right side", "In the middle"];
const MISTAKES = [
  "It is the median",
  "It is halfway between the two sides of the box",
  "It is halfway between the ends of the whiskers",
  "It is a quartile",
];
const boxCenter = rotate(
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 2);
    const step = at(STEPS, i + 1);
    const kind = i % 3;
    const n = 20 + 2 * ((i * 7) % 23);
    const five = search(1900 + i, (r) => {
      const f = gridFive(r);
      const gap = f[2] - f[1] - (f[3] - f[2]);
      const ends = 2 * f[2] - f[0] - f[4];
      return ends && [gap < 0, gap > 0, gap === 0][kind] ? scaled(f, step) : undefined;
    });
    return q(
      `The box plot shows the ${measure} of ${n} ${things}, in ${unit}. ${SCALE} No value is equal to the median. Describe the center of the distribution.`,
      [
        [`Median (${unit})`, five[2]],
        [`Number of the ${n} values that are greater than the median`, n / 2],
        pick("Position of the median in the box", NEARER, NEARER[kind]),
      ],
      "The line inside the box shows the median. The median divides the ordered data into two halves.",
      boxChart(five, step, unit),
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 5);
    const kind = (i + 1) % 4;
    const five = search(1930 + i, (r) => {
      const f = fromParts(r(2, 25), [r(3, 17), r(3, 17), r(3, 17), r(3, 24)]);
      const values = [f[2], (f[1] + f[3]) / 2, (f[0] + f[4]) / 2, f[1], f[3]];
      return new Set(values).size === 5 && values.every(Number.isInteger) ? f : undefined;
    });
    const [a, b, c, d, e] = five;
    const value = [c, (b + d) / 2, (a + e) / 2, i % 8 < 4 ? b : d][kind];
    return q(
      `A box plot shows the ${measure} of ${things}. ${marks(five, unit)} A student says that the center of the distribution is ${value} ${unit}. Check the number of the student.`,
      [
        [`Median (${unit})`, c],
        [`Number that is halfway between the two sides of the box (${unit})`, (b + d) / 2],
        pick(`What is ${value} ${unit}?`, MISTAKES, MISTAKES[kind]),
      ],
      "Name each of the five marks. Then decide which mark describes the center.",
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 9);
    const five = search(1960 + i, (r) =>
      fromParts(r(2, 25), [r(3, 20), r(3, 15), r(3, 15), r(3, 25)]),
    );
    const [a, b, c, d, e] = five;
    const n = 4 * (5 + ((i * 3) % 13));
    const left = i % 2 === 0;
    return q(
      `A box plot shows the ${measure} of ${n} ${things}, in ${unit}. The ${left ? "left whisker starts" : "right whisker ends"} at ${left ? a : e} and is ${left ? b - a : e - d} ${unit} long. The line inside the box is ${left ? c - b : d - c} ${unit} from the ${left ? "left" : "right"} side of the box. No value is equal to the median or to a quartile. Find the center and explain it.`,
      [
        [`${left ? "First" : "Third"} quartile (${unit})`, left ? b : d],
        [`Median (${unit})`, c],
        [`Number of the ${n} values that are ${left ? "less" : "greater"} than the median`, n / 2],
        [
          `Number of the ${n} values between the median and the ${left ? "first" : "third"} quartile`,
          n / 4,
        ],
      ],
      `Start at the end of the ${left ? "left" : "right"} whisker. Move to the side of the box. Then move to the line inside the box.`,
    );
  },
);

// ---------- 370: shape from a histogram ----------

const NORMAL = [
  "Yes. The data are symmetric with one peak in the center",
  "No. The data are skewed left",
  "No. The data are skewed right",
  "No. The data are symmetric, but the least bar is in the center",
];
/** Five frequencies. kind 0: symmetric, 1: left tail, 2: right tail, 3: two peaks at the ends. */
const barsFor = (seed: number, kind: number, most: number) =>
  search(seed, (r) => {
    if (kind === 0 || kind === 3) {
      const [a, b, c] = [r(1, most - 3), r(2, most - 1), r(5, most)];
      if (!(a + 1 < b && b + 1 < c)) return undefined;
      return kind ? [c, b, a, b, c] : [a, b, c, b, a];
    }
    const peak = r(5, most);
    const b = r(3, peak - 2);
    const c = r(2, b);
    const d = r(1, c);
    const first = r(2, peak - 1);
    const tail = r(0, 1)
      ? [peak, b, c, d, r(1, d)]
      : first > c && c >= d + 1
        ? [first, peak, c, d, r(1, d)]
        : undefined;
    if (!tail || tail[4] > 2 || tail[3] >= tail[1]) return undefined;
    return kind === 2 ? tail : tail.reverse();
  });
const barStart = (i: number) => {
  const width = [10, 5, 4, 20, 2][i % 5];
  return { width, start: width * ((i * 3) % Math.min(7, 100 / width - 4)) };
};
const barFacts = (counts: number[], start: number, width: number, unit: string): Field[] => {
  const peak = counts.indexOf(Math.max(...counts));
  return [
    [`Lower end of the interval with the tallest bar (${unit})`, start + peak * width],
    ["Number of values to the left of this interval", total(counts.slice(0, peak))],
    ["Number of values to the right of this interval", total(counts.slice(peak + 1))],
  ];
};
const histogramShape = rotate(
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i);
    const kind = i % 3;
    const counts = barsFor(2100 + i, kind, 10);
    const { width, start } = barStart(i);
    return q(
      `The histogram shows the ${measure} of ${things}, in ${unit}. Bar 1 is for ${interval(start, start + width)}. The other bars continue with the same width. The height of each bar is its frequency. Describe the shape of the distribution.`,
      [...barFacts(counts, start, width, unit), pick("Shape", SHAPES, SHAPES[kind])],
      "Find the tallest bar. Then look for the side where the bars continue farther and become short. This side has the tail.",
      {
        kind: "histogram",
        points: counts.map((n, j) => [j + 1, n]),
        description: `A histogram with bars 1 to 5. The heights of the bars, from left to right, are ${list(counts)}.`,
      },
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 4);
    const kind = (i + 1) % 3;
    const counts = barsFor(2140 + i, kind, 24);
    const { width, start } = barStart(i + 2);
    return q(
      `A histogram of the ${measure} of ${things}, in ${unit}, has five intervals of equal width. The first interval is ${interval(start, start + width)}. From low to high, the frequencies are ${list(counts)}. Sketch the bars. Then describe the shape of the distribution.`,
      [
        ["Number of values in the two lowest intervals", counts[0] + counts[1]],
        ["Number of values in the two highest intervals", counts[3] + counts[4]],
        pick("Shape", SHAPES, SHAPES[kind]),
      ],
      "Compare the bars on the two sides. The name of the skew comes from the side with the long tail, not from the side with the tall bars.",
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 8);
    const kind = (i + 2) % 4;
    const counts = barsFor(2180 + i, kind, 30);
    const { width, start } = barStart(i + 4);
    return q(
      `A histogram of the ${measure} of ${things}, in ${unit}, has five intervals of width ${width} that start at ${start}. From low to high, the frequencies are ${list(counts)}. A normal distribution is symmetric and has the shape of a bell. Decide if a normal distribution can approximate these data.`,
      [
        [
          "Number of values in the two intervals to the left of the middle interval",
          counts[0] + counts[1],
        ],
        [
          "Number of values in the two intervals to the right of the middle interval",
          counts[3] + counts[4],
        ],
        ["Frequency of the middle interval", counts[2]],
        pick("Can a normal distribution approximate the data?", NORMAL, NORMAL[kind]),
      ],
      "Compare the two sides first. Then find the position of the tallest bar or bars.",
    );
  },
);

// ---------- 371: spread from a box plot ----------

const boxSpread = rotate(
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 3);
    const step = at(STEPS, i + 3);
    const kind = i % 4;
    const five = search(2300 + i, (r) => {
      const f = gridFive(r);
      const lengths = partsOf(f);
      const most = Math.max(...lengths);
      return lengths.indexOf(most) === kind && lengths.filter((l) => l === most).length === 1
        ? scaled(f, step)
        : undefined;
    });
    return q(
      `The box plot shows the ${measure} of ${things}, in ${unit}. ${SCALE} Describe the spread of the distribution.`,
      [
        [`Range (${unit})`, five[4] - five[0]],
        [`Interquartile range (${unit})`, five[3] - five[1]],
        pick("Quarter of the data with the most spread", PARTS, PARTS[kind]),
      ],
      "One statistic uses the ends of the whiskers. The other statistic uses the two sides of the box.",
      boxChart(five, step, unit),
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 6);
    const kind = (i * 3 + 2) % 4;
    const five = search(2330 + i, (r) => {
      const f = fromParts(r(2, 25), [r(3, 16), r(3, 16), r(3, 16), r(3, 27)]);
      const lengths = partsOf(f);
      const least = Math.min(...lengths);
      return lengths.indexOf(least) === kind && lengths.filter((l) => l < least + 2).length === 1
        ? f
        : undefined;
    });
    return q(
      `A box plot shows the ${measure} of ${things}. ${marks(five, unit)} Describe the spread of the distribution.`,
      [
        [`Range (${unit})`, five[4] - five[0]],
        [`Width of the middle half of the data (${unit})`, five[3] - five[1]],
        pick("Quarter of the data with the least spread", PARTS, PARTS[kind]),
      ],
      "Subtract the ends of the whiskers. Subtract the sides of the box. Then find the length of each of the four parts.",
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 10);
    const five = search(2360 + i, (r) =>
      fromParts(r(2, 25), [r(3, 20), r(3, 15), r(3, 15), r(3, 25)]),
    );
    const [a, b, , d, e] = five;
    const left = i % 2 === 0;
    return q(
      `A box plot shows the ${measure} of ${things}, in ${unit}. The range is ${e - a} and the interquartile range is ${d - b}. ${left ? `The left whisker starts at ${a}. The left side of the box is at ${b}.` : `The right whisker ends at ${e}. The right side of the box is at ${d}.`} Find the missing marks and the length of the other whisker.`,
      left
        ? [
            [`Right side of the box (${unit})`, d],
            [`End of the right whisker (${unit})`, e],
            [`Length of the right whisker (${unit})`, e - d],
          ]
        : [
            [`Left side of the box (${unit})`, b],
            [`Start of the left whisker (${unit})`, a],
            [`Length of the left whisker (${unit})`, b - a],
          ],
      "Use the range for the full width of the plot. Use the interquartile range for the width of the box.",
    );
  },
);

// ---------- 375: raw values in histogram intervals ----------

const RAW: [name: string, letter: string, unit: string, negative: boolean][] = [
  ["masses of stones", "m", "grams", false],
  ["wait times", "t", "minutes", false],
  ["test scores", "s", "points", false],
  ["low temperatures", "T", "°C", true],
  ["heights of plants", "h", "centimeters", false],
  ["volumes of cups", "v", "ounces", false],
  ["distances of runs", "d", "miles", false],
  ["score differences", "x", "points", true],
];
const rawValues = (seed: number, i: number, bins: number, upper: boolean, empty = false) =>
  search(seed, (r) => {
    const [, , , negative] = at(RAW, i);
    const unit = !negative && i % 5 === 1 ? 0.5 : 1;
    const steps = [5, 4, 10, 6, 8, 3][i % 6];
    const low = (negative ? -r(1, bins - 1) : r(0, 5)) * steps;
    const data = range(r(10, 13)).map(() => low + r(upper ? 1 : 0, bins * steps - (upper ? 0 : 1)));
    const edges = range(bins + 1, 0).map((j) => low + j * steps);
    const onEdge = data.filter((x) => edges.slice(1, -1).includes(x));
    const counts = edges
      .slice(1)
      .map(
        (e, j) =>
          data.filter((x) => (upper ? x > edges[j] && x <= e : x >= edges[j] && x < e)).length,
      );
    return onEdge.length >= 2 && new Set(onEdge).size >= 2 && counts.includes(0) === empty
      ? {
          data: data.map((x) => x * unit),
          edges: edges.map((x) => x * unit),
          counts,
          once: onEdge.filter((x) => data.filter((v) => v === x).length === 1).map((x) => x * unit),
        }
      : undefined;
  });
const groupValues = rotate(
  ...[false, true].map((upper) => (i: number) => {
    const [name, letter, unit] = at(RAW, i + (upper ? 3 : 0));
    const j = i + (upper ? 3 : 0);
    const bins = 4 + (i % 2);
    const { data, edges, counts } = rawValues(
      2500 + (upper ? 50 : 0) + i,
      j,
      bins,
      upper,
      i % 3 === 1,
    );
    return q(
      `The ${name}, in ${unit}, are ${list(data)}. Group the values into ${bins} histogram intervals of equal width from ${num(edges[0])} to ${num(edges[bins])}. Each interval includes its ${upper ? "upper" : "lower"} end only. Find each frequency. Enter 0 for an empty interval.`,
      counts.map((c, k): Field => [
        `Frequency of ${interval(edges[k], edges[k + 1], letter, upper)}`,
        c,
      ]),
      "Put each value in one interval only. For a value at the end of an interval, read the inequality symbols.",
    );
  }),
  (i) => {
    const [name, letter, unit] = at(RAW, i + 5);
    const upper = i % 2 === 1;
    const { data, edges, counts, value, right, wrong } = search(2600 + i, (r) => {
      const set = rawValues(r(1, 1e6), i + 5, 4, upper);
      if (!set.once.length) return undefined;
      const v = set.once[0];
      const k = set.edges.indexOf(v);
      // The interval that has the value v, and the interval that the student used.
      return { ...set, value: v, right: upper ? k - 1 : k, wrong: upper ? k : k - 1 };
    });
    const written = counts.map((c, k) => c + (k === wrong ? 1 : 0) - (k === right ? 1 : 0));
    const row = written
      .map((c, k) => `${interval(edges[k], edges[k + 1], letter, upper)}: ${c}`)
      .join("; ");
    return q(
      `The ${name}, in ${unit}, are ${list(data)}. A student makes this frequency table. ${row}. One value is on the boundary between two intervals. The student put it in the wrong interval. Find this value and correct the table.`,
      [
        [`Value in the wrong interval (${unit})`, value],
        [
          `Correct frequency of ${interval(edges[right], edges[right + 1], letter, upper)}`,
          counts[right],
        ],
        [
          `Correct frequency of ${interval(edges[wrong], edges[wrong + 1], letter, upper)}`,
          counts[wrong],
        ],
      ],
      "Make your own table from the raw values. Look carefully at the values on the ends of the intervals.",
    );
  },
);

// ---------- 497: triangle angle sum ----------

const linear = (a: number, b: number) =>
  `${a === 1 ? "" : a}x${b ? (b > 0 ? " + " : " − ") + Math.abs(b) : ""}`;
const angleText = (a: number, b: number) => (a ? `(${linear(a, b)})°` : `${b}°`);
const ANGLES = [
  ["A", "B", "C"],
  ["P", "Q", "R"],
  ["D", "E", "F"],
  ["J", "K", "L"],
  ["X", "Y", "Z"],
];
const SUM_HINT =
  "The interior angles of a triangle add to 180°. Write one equation for the sum. Solve it. Then find each angle.";
/** Three angles ax + b with whole-number measures and different sizes. */
const algebraicAngles = (seed: number, fixed?: number) =>
  search(seed, (r) => {
    const x = r(6, 34);
    const a = [r(1, 6), r(1, 6), fixed ? 0 : r(1, 4)];
    const b = [r(-25, 30), r(-25, 30)];
    const last = 180 - total(a) * x - b[0] - b[1];
    if (fixed ? last !== fixed : Math.abs(last) > 40 || !last) return undefined;
    const rule = [...b, last];
    const sizes = a.map((k, j) => k * x + rule[j]);
    return sizes.every((s) => s >= 15) &&
      new Set(sizes).size === 3 &&
      b.every((k) => k !== 0) &&
      (fixed || a[0] !== a[1])
      ? { x, a, rule, sizes }
      : undefined;
  });
const angleSum = rotate(
  (i) => {
    const names = at(ANGLES, i);
    const r = numbers(2800 + i);
    const tenths = i % 3 === 2;
    const [a, b] = tenths ? [r(210, 790) / 10, r(210, 790) / 10] : [r(21, 79), r(21, 79)];
    const c = round(180 - a - b, 1);
    const [first, second, third] = [0, 1, 2].map((j) => names[(j + i) % 3]);
    return q(
      `In triangle ${names.join("")}, angle ${first} measures ${a}° and angle ${second} measures ${b}°. Find the measure of the third angle. Then find how much larger the largest angle is than the smallest angle.`,
      [
        [`Angle ${third} (degrees)`, c],
        [
          "Largest angle minus smallest angle (degrees)",
          round(Math.max(a, b, c) - Math.min(a, b, c), 1),
        ],
      ],
      "The interior angles of a triangle add to 180°. Subtract the two known angles from this sum.",
    );
  },
  (i) => {
    const { x, a, rule, sizes } = algebraicAngles(2830 + i);
    const large = i % 2 === 0;
    return q(
      `The angles of a triangle measure ${angleText(a[0], rule[0])}, ${angleText(a[1], rule[1])} and ${angleText(a[2], rule[2])}. Find x and the measure of the ${large ? "largest" : "smallest"} angle.`,
      [
        ["x", x],
        [
          `${large ? "Largest" : "Smallest"} angle (degrees)`,
          large ? Math.max(...sizes) : Math.min(...sizes),
        ],
      ],
      SUM_HINT,
    );
  },
  (i) => {
    const names = at(ANGLES, i + 2);
    const known = i % 3 ? [38, 52, 64, 47, 71, 105, 33, 118, 56, 44][i % 10] : 90;
    const { x, a, rule, sizes } = algebraicAngles(2860 + i, known);
    return q(
      `In triangle ${names.join("")}, angle ${names[2]} ${known === 90 ? "is a right angle" : `measures ${known}°`}. Angle ${names[0]} measures ${angleText(a[0], rule[0])} and angle ${names[1]} measures ${angleText(a[1], rule[1])}. Find the unknown angles.`,
      [
        ["x", x],
        [`Angle ${names[0]} (degrees)`, sizes[0]],
        [`Angle ${names[1]} (degrees)`, sizes[1]],
      ],
      SUM_HINT,
    );
  },
  (i) => {
    const names = at(ANGLES, i + 4);
    const { a, k, d, m } = search(2890 + i, (r) => {
      const [times, more, small] = [r(2, 5), r(5, 40), r(15, 45)];
      const minus = i % 2 === 1;
      return small + times * small + small + (minus ? -more : more) === 180 ||
        small + times * small + (times * small + (minus ? -more : more)) === 180
        ? {
            a: small,
            k: times,
            d: minus ? -more : more,
            m: small + times * small + small + (minus ? -more : more) === 180 ? 0 : 1,
          }
        : undefined;
    });
    const [first, second, third] = names;
    const times = ["", "", "two", "three", "four", "five"][k];
    const c = (m ? k * a : a) + d;
    return q(
      `In triangle ${names.join("")}, angle ${second} is ${times} times as large as angle ${first}. Angle ${third} is ${Math.abs(d)}° ${d > 0 ? "larger" : "smaller"} than angle ${m ? second : first}. Find all three angles.`,
      [
        [`Angle ${first} (degrees)`, a],
        [`Angle ${second} (degrees)`, k * a],
        [`Angle ${third} (degrees)`, c],
      ],
      `Let x be the measure of angle ${first}. Write the other two angles with x. The interior angles add to 180°.`,
    );
  },
);

// ---------- 569: sides and angles of right triangles ----------

const rad = (angle: number) => (angle * Math.PI) / 180;
const deg = (angle: number) => (angle * 180) / Math.PI;
const tenth = (x: number) => round(x, 1);
const TENTH = "Round lengths and angles to the nearest tenth. Do not round before the last step.";
/** [unit, letters] for a right triangle with the right angle at the last letter. */
const RIGHT = [
  ["cm", "A", "B", "C"],
  ["m", "P", "Q", "R"],
  ["in.", "D", "E", "F"],
  ["ft", "J", "K", "L"],
  ["mm", "X", "Y", "Z"],
];
const cleared = (seed: number, draw: (r: Draw) => { given: number[]; keys: number[] }) =>
  search(seed, (r) => {
    const found = draw(r);
    return found.keys.every((x) => clear(x, 1) && x > 0) ? found : undefined;
  });
type Story = [
  text: (a: number, b: number) => string,
  label: string,
  key: (a: number, b: number) => number,
  a: [number, number],
  b: [number, number],
];
const SIDE_STORIES: Story[] = [
  [
    (a, b) =>
      `A straight ladder is ${a} ft long. It leans against a vertical wall and makes an angle of ${b}° with the level ground. Find the height of its top end.`,
    "Height (ft)",
    (a, b) => a * Math.sin(rad(b)),
    [12, 30],
    [58, 76],
  ],
  [
    (a, b) =>
      `A ramp makes an angle of ${b}° with the level ground. Its top end is ${a} in. above the ground. Find the length of the sloped surface of the ramp.`,
    "Length of the ramp (in.)",
    (a, b) => a / Math.sin(rad(b)),
    [14, 40],
    [5, 14],
  ],
  [
    (a, b) =>
      `A tree stands on level ground. Its shadow is ${a} ft long. A line from the end of the shadow to the top of the tree makes an angle of ${b}° with the ground. Find the height of the tree.`,
    "Height (ft)",
    (a, b) => a * Math.tan(rad(b)),
    [18, 60],
    [28, 61],
  ],
];
const ANGLE_STORIES: Story[] = [
  [
    (a, b) =>
      `A straight road goes up ${b} m for each ${a} m of horizontal distance. Find the angle that the road makes with the horizontal.`,
    "Angle (degrees)",
    (a, b) => deg(Math.atan(b / a)),
    [12, 40],
    [2, 7],
  ],
  [
    (a, b) =>
      `A straight cable is ${a} m long. It goes from the top of a vertical pole to a point on level ground. This point is ${b} m from the base of the pole. Find the angle between the cable and the ground.`,
    "Angle (degrees)",
    (a, b) => deg(Math.acos(b / a)),
    [15, 30],
    [5, 13],
  ],
  [
    (a, b) =>
      `A straight ramp is ${a} ft long. Its top end is ${b} ft above the level ground. Find the angle between the ramp and the ground.`,
    "Angle (degrees)",
    (a, b) => deg(Math.asin(b / a)),
    [14, 36],
    [2, 9],
  ],
];
const story = (list: Story[], first: number) => (i: number) => {
  const [text, label, key, a, b] = at(list, i);
  const { given, keys } = cleared(first + i, (r) => {
    const pair = [r(...a), r(...b)];
    return { given: pair, keys: [key(pair[0], pair[1])] };
  });
  return q(
    `${text(given[0], given[1])} Round to the nearest tenth. Do not round before the last step.`,
    [[label, tenth(keys[0])]],
    "Draw a right triangle. Write the known measures on it. Decide which two sides are in the ratio.",
  );
};
const rightTriangles = rotate(
  (i) => {
    const [unit, A, B, C] = at(RIGHT, i);
    const { given, keys } = cleared(3000 + i, (r) => {
      const [h, a] = [r(8, 48), r(18, 72)];
      return { given: [h, a], keys: [h * Math.sin(rad(a)), h * Math.cos(rad(a))] };
    });
    return q(
      `Right triangle ${A}${B}${C} has ${C} = 90° and ${A} = ${given[1]}°. The hypotenuse ${A}${B} is ${given[0]} ${unit} long. Solve the triangle. ${TENTH}`,
      [
        [`Angle ${B} (degrees)`, 90 - given[1]],
        [`Length of ${B}${C} (${unit})`, tenth(keys[0])],
        [`Length of ${A}${C} (${unit})`, tenth(keys[1])],
      ],
      `Decide which leg is opposite angle ${A}. Decide which leg is adjacent to it. Then write one ratio for each leg.`,
    );
  },
  (i) => {
    const [unit, A, B, C] = at(RIGHT, i + 1);
    const opposite = i % 2 === 0;
    const { given, keys } = cleared(3030 + i, (r) => {
      const [leg, a] = [r(5, 38), r(18, 72)];
      return {
        given: [leg, a],
        keys: opposite
          ? [leg / Math.sin(rad(a)), leg / Math.tan(rad(a))]
          : [leg / Math.cos(rad(a)), leg * Math.tan(rad(a))],
      };
    });
    const [known, other] = opposite ? [B + C, A + C] : [A + C, B + C];
    return q(
      `Right triangle ${A}${B}${C} has ${C} = 90° and ${A} = ${given[1]}°. The leg ${known} is ${given[0]} ${unit} long. Solve the triangle. ${TENTH}`,
      [
        [`Angle ${B} (degrees)`, 90 - given[1]],
        [`Length of the hypotenuse ${A}${B} (${unit})`, tenth(keys[0])],
        [`Length of ${other} (${unit})`, tenth(keys[1])],
      ],
      `Decide if leg ${known} is opposite angle ${A} or adjacent to it. Write a ratio that contains one unknown side.`,
    );
  },
  story(SIDE_STORIES, 3120),
);
const acuteAngles = rotate(
  (i) => {
    const [unit, A, B, C] = at(RIGHT, i + 2);
    const { given, keys } = cleared(3060 + i, (r) => {
      const [a, b] = [r(4, 30), r(4, 30)];
      return {
        given: [a, b],
        keys: a === b ? [0] : [deg(Math.atan2(a, b)), deg(Math.atan2(b, a))],
      };
    });
    return q(
      `Right triangle ${A}${B}${C} has ${C} = 90°. Leg ${B}${C} is ${given[0]} ${unit} long and leg ${A}${C} is ${given[1]} ${unit} long. Find the two acute angles. ${TENTH}`,
      [
        [`Angle ${A} (degrees)`, tenth(keys[0])],
        [`Angle ${B} (degrees)`, tenth(keys[1])],
      ],
      "Two legs are known. Select the ratio that uses the opposite leg and the adjacent leg. Then use the inverse of this ratio.",
    );
  },
  (i) => {
    const [unit, A, B, C] = at(RIGHT, i + 3);
    const opposite = i % 2 === 1;
    const { given, keys } = cleared(3090 + i, (r) => {
      const [leg, h] = [r(4, 28), r(9, 40)];
      if (leg > 0.93 * h) return { given: [leg, h], keys: [0] };
      const angle = deg(opposite ? Math.asin(leg / h) : Math.acos(leg / h));
      return { given: [leg, h], keys: [angle, 90 - angle] };
    });
    return q(
      `Right triangle ${A}${B}${C} has ${C} = 90°. The hypotenuse ${A}${B} is ${given[1]} ${unit} long. Leg ${opposite ? B + C : A + C} is ${given[0]} ${unit} long. Find the two acute angles. ${TENTH}`,
      [
        [`Angle ${A} (degrees)`, tenth(keys[0])],
        [`Angle ${B} (degrees)`, tenth(keys[1])],
      ],
      `Decide if the known leg is opposite angle ${A} or adjacent to it. The hypotenuse is also known. Select the ratio and use its inverse.`,
    );
  },
  story(ANGLE_STORIES, 3150),
);

// ---------- 574: Law of Cosines ----------

const across = (angle: number, a: number, b: number) =>
  Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(rad(angle)));
const cosine = (a: number, b: number, c: number) => (b * b + c * c - a * a) / (2 * b * c);
const facing = (a: number, b: number, c: number) => deg(Math.acos(cosine(a, b, c)));
const sides = (seed: number) =>
  search(seed, (r) => {
    const s = [r(4, 24), r(4, 24), r(4, 24)];
    const [a, b, c] = s;
    const top = Math.max(a, b, c);
    if (new Set(s).size < 3 || total(s) - top < top + 2) return undefined;
    const angles = [facing(a, b, c), facing(b, a, c), facing(c, a, b)];
    return angles.every((x) => clear(x, 1) && Math.abs(x - 90) > 1) ? { s, angles } : undefined;
  });
const TRIPS: [text: (a: number, b: number, c: number) => string, label: string][] = [
  [
    (a, b, c) =>
      `Two boats leave the same harbor on straight routes. The angle between the routes is ${c}°. One boat travels ${a} km. The other boat travels ${b} km. Find the distance between the boats.`,
    "Distance between the boats (km)",
  ],
  [
    (a, b, c) =>
      `A person stands ${a} m from one end of a lake and ${b} m from the other end. The angle between the two lines of sight is ${c}°. Find the length of the lake.`,
    "Length of the lake (m)",
  ],
  [
    (a, b, c) =>
      `Two straight fences meet at a corner of a field. The angle between them is ${c}°. The fences are ${a} yd and ${b} yd long. A third fence connects their other ends. Find its length.`,
    "Length of the third fence (yd)",
  ],
];
const lawOfCosines = rotate(
  (i) => {
    const { a, b, C, c, A } = search(3300 + i, (r) => {
      const [p, s, angle] = [r(5, 25), r(5, 25), r(25, 145)];
      const third = across(angle, p, s);
      const other = facing(p, s, third);
      return p !== s && clear(third, 1) && clear(other, 1) && Math.abs(angle - 90) > 4
        ? { a: p, b: s, C: angle, c: third, A: other }
        : undefined;
    });
    return q(
      `In triangle ABC, a = ${a} cm, b = ${b} cm and C = ${C}°. Side a is opposite angle A, and side c is opposite angle C. Find side c and angle A. ${TENTH}`,
      [
        ["Side c (cm)", tenth(c)],
        ["Angle A (degrees)", tenth(A)],
      ],
      "Angle C is between the two known sides. Substitute into c² = a² + b² − 2ab cos C. Then use the three sides to find angle A.",
    );
  },
  (i) => {
    const { s, angles } = sides(3330 + i);
    return q(
      `A triangle has sides of ${s[0]} m, ${s[1]} m and ${s[2]} m. Find its largest angle and its smallest angle. ${TENTH}`,
      [
        ["Largest angle (degrees)", tenth(Math.max(...angles))],
        ["Smallest angle (degrees)", tenth(Math.min(...angles))],
      ],
      "The largest angle is opposite the longest side. Put the square of this side alone on one side of the Law of Cosines.",
    );
  },
  (i) => {
    const [text, label] = at(TRIPS, i);
    const { a, b, C, c } = search(3360 + i, (r) => {
      const [p, s, angle] = [r(12, 90), r(12, 90), r(28, 140)];
      const third = across(angle, p, s);
      return p !== s && clear(third, 1) && Math.abs(angle - 90) > 4
        ? { a: p, b: s, C: angle, c: third }
        : undefined;
    });
    return q(
      `${text(a, b, C)} Round to the nearest tenth. Do not round before the last step.`,
      [[label, tenth(c)]],
      "Draw the triangle. The known angle is between the two known sides. The unknown side is opposite this angle.",
    );
  },
  (i) => {
    const { s, angles } = sides(3390 + i);
    const names = [
      ["P", "QR"],
      ["Q", "PR"],
      ["R", "PQ"],
    ];
    const k = i % 3;
    const [x, y, z] = [s[k], s[(k + 1) % 3], s[(k + 2) % 3]];
    return q(
      `In triangle PQR, QR = ${s[0]} ft, PR = ${s[1]} ft and PQ = ${s[2]} ft. Use the Law of Cosines to find angle ${names[k][0]}. ${FRACTION}`,
      [
        [`Exact value of cos ${names[k][0]}`, cosine(x, y, z)],
        [`Angle ${names[k][0]}, to the nearest tenth of a degree`, tenth(angles[k])],
      ],
      `Side ${names[k][1]} is opposite angle ${names[k][0]}. Its square is alone on one side of the equation. Solve for the cosine first.`,
    );
  },
);

// ---------- 579: degrees, radians and arc length ----------

/** The angle top·π/bottom as text. */
const piText = (degrees: number) => {
  const g = gcd(degrees, 180);
  const [top, bottom] = [Math.abs(degrees) / g, 180 / g];
  return `${degrees < 0 ? "−" : ""}${top === 1 ? "" : top}π${bottom === 1 ? "" : `/${bottom}`}`;
};
const PI_NOTE =
  "Give each answer as the number that multiplies π. For example, enter 7/9 for 7π/9.";
const ARC_HINT =
  "A half turn is 180° or π radians. For the arc length, multiply the radius by the angle in radians.";
const DEGREES = [
  -100, 75, 210, -45, 330, 84, 405, -150, 126, 255, -240, 18, 315, 110, -36, 480, 225, 20, -300,
  165, 132, -75, 285, 54,
];
const arcs = rotate(
  (i) => {
    const [a, b, c, d] = [
      DEGREES[(2 * i) % 24],
      DEGREES[(2 * i + 1) % 24],
      DEGREES[(2 * i + 9) % 24],
      DEGREES[(2 * i + 14) % 24],
    ];
    return q(
      `Change ${num(a)}° and ${num(b)}° to radians. Change ${piText(c)} radians and ${piText(d)} radians to degrees. Give each radian measure as the number that multiplies π. For example, enter 7/9 for 7π/9.`,
      [
        [`${num(a)}° in radians (multiple of π)`, a / 180],
        [`${num(b)}° in radians (multiple of π)`, b / 180],
        [`${piText(c)} radians in degrees`, c],
        [`${piText(d)} radians in degrees`, d],
      ],
      "A half turn is 180° or π radians. Multiply by the ratio of these two measures that removes the old unit.",
    );
  },
  (i) => {
    const angle = at([120, 135, 75, 150, 40, 105, 72, 165, 50, 144, 100, 24], i);
    const r = at([8, 9, 12, 10, 6, 14, 15, 20], i);
    return q(
      `A circle has a radius of ${r} cm. A central angle of ${angle}° cuts off an arc. Give the angle in radians and the length of the arc. ${PI_NOTE}`,
      [
        ["Central angle in radians (multiple of π)", angle / 180],
        ["Arc length in centimeters (multiple of π)", (r * angle) / 180],
      ],
      ARC_HINT,
    );
  },
  (i) => {
    const angle = at([135, 80, 150, 45, 108, 60, 170, 96, 30, 155, 125, 72], i);
    const r = at([8, 9, 6, 16, 5, 21, 18], i);
    return q(
      `Points A and B are on a circle with center O and a radius of ${r} m. The smaller angle AOB is ${angle}°. Describe the minor arc AB and the major arc AB. ${PI_NOTE}`,
      [
        ["Minor arc in radians (multiple of π)", angle / 180],
        ["Major arc in radians (multiple of π)", (360 - angle) / 180],
        ["Length of the minor arc in meters (multiple of π)", (r * angle) / 180],
        ["Length of the major arc in meters (multiple of π)", (r * (360 - angle)) / 180],
      ],
      "The two arcs make a full circle. Find the degrees of each arc first. Then change them to radians.",
    );
  },
  (i) => {
    const j = Math.floor(i / 3);
    const minutes = at([20, 35, 50, 25], j);
    const hand = at([18, 12, 9, 15], j);
    const [part, text] = at(
      [
        [3 / 4, "three-fourths"],
        [2 / 3, "two-thirds"],
        [5 / 6, "five-sixths"],
        [3 / 8, "three-eighths"],
      ] as const,
      j,
    );
    const across2 = at([160, 90, 72, 200], j);
    const wheel = at([26, 28, 24, 20], j);
    const spin = at([150, 225, 80, 315], j);
    const [prompt, unit, turn, length] = [
      [
        `The minute hand of a clock is ${hand} cm long. It moves for ${minutes} minutes. Find the angle that it turns through and the distance that its tip moves.`,
        "centimeters",
        minutes / 30,
        (hand * minutes) / 30,
      ],
      [
        `A traffic circle has a diameter of ${across2} feet. A car goes ${text} of the way around it. Find the angle in radians and the distance that the car moves.`,
        "feet",
        2 * part,
        across2 * part,
      ],
      [
        `A wheel has a diameter of ${wheel} inches. It turns through ${spin}°. Find the angle in radians and the distance that a point on the rim moves.`,
        "inches",
        spin / 180,
        (wheel * spin) / 360,
      ],
    ][i % 3] as [string, string, number, number];
    return q(
      `${prompt} ${PI_NOTE}`,
      [
        ["Angle in radians (multiple of π)", turn],
        [`Distance in ${unit} (multiple of π)`, length],
      ],
      "Find what part of a full turn the motion makes. A full turn is 2π radians. Check if the text gives a radius or a diameter.",
    );
  },
  (i) => {
    const angle = at([150, 240, 135, 300, 100, 210, 36, 225, 160, 330, 105, 50], i);
    const { radius, length } = search(3500 + i, (r) => {
      const size = r(4, 40);
      const arc = size * rad(angle);
      return clear(arc, 1) ? { radius: size, length: tenth(arc) } : undefined;
    });
    return q(
      `A circle has a radius of ${radius} in. A central angle measures ${piText(angle)} radians. Give the angle in degrees. Then find the length of its arc to the nearest tenth of an inch.`,
      [
        ["Central angle in degrees", angle],
        ["Arc length, to the nearest tenth (in.)", length],
      ],
      ARC_HINT,
    );
  },
);

// ---------- 614 to 617: events ----------

type Rule = [text: string, test: (x: number) => boolean];
const multiple = (k: number): Rule => [`a multiple of ${k}`, (x) => x % k === 0];
const factor = (k: number): Rule => [`a factor of ${k}`, (x) => k % x === 0];
const above = (k: number): Rule => [`greater than ${k}`, (x) => x > k];
const below = (k: number): Rule => [`less than ${k}`, (x) => x < k];
const atLeast = (k: number): Rule => [`at least ${k}`, (x) => x >= k];
const even: Rule = ["an even number", (x) => x % 2 === 0];
const odd: Rule = ["an odd number", (x) => x % 2 === 1];
const prime: Rule = ["a prime number", (x) => [2, 3, 5, 7, 11, 13, 17, 19, 23].includes(x)];
const members = (n: number, test: (x: number) => boolean) => range(n).filter(test);
const spinner = (n: number) =>
  `A spinner has equal parts with the numbers 1 to ${n}. Spin it one time.`;
const SINGLE: [number, Rule][] = [
  [12, multiple(3)],
  [15, prime],
  [20, factor(20)],
  [14, odd],
  [18, multiple(4)],
  [16, atLeast(11)],
  [24, factor(24)],
  [11, prime],
  [25, multiple(6)],
  [13, below(6)],
  [10, factor(18)],
  [22, multiple(5)],
];
type Pair = [red: number, blue: number];
const dice = range(6).flatMap((a) => range(6).map((b): Pair => [a, b]));
const DICE = "Roll a red die and a blue die. Each die has the numbers 1 to 6.";
const DICE_EVENTS: [string, (p: Pair) => boolean][] = [
  ["the sum is 9", ([a, b]) => a + b === 9],
  ["the sum is less than 5", ([a, b]) => a + b < 5],
  ["the red number is 2 more than the blue number", ([a, b]) => a === b + 2],
  ["the product is 12", ([a, b]) => a * b === 12],
  ["the sum is 8", ([a, b]) => a + b === 8],
  ["the two numbers are the same", ([a, b]) => a === b],
  ["the sum is greater than 9", ([a, b]) => a + b > 9],
  ["the red number is two times the blue number", ([a, b]) => a === 2 * b],
  ["the product is less than 5", ([a, b]) => a * b < 5],
  ["the difference between the numbers is 4", ([a, b]) => Math.abs(a - b) === 4],
  ["the sum is 6", ([a, b]) => a + b === 6],
  ["the product is greater than 23", ([a, b]) => a * b > 23],
];
const RELATIONS = [
  "Every outcome of A is in B",
  "Every outcome of B is in A",
  "Each event has an outcome that is not in the other event",
];
const RELATED: [number, Rule, Rule][] = [
  [12, multiple(4), even],
  [15, odd, multiple(5)],
  [20, multiple(3), multiple(6)],
  [16, factor(8), below(9)],
  [18, prime, odd],
  [14, above(5), above(9)],
  [10, factor(9), odd],
  [13, prime, below(8)],
  [24, factor(24), factor(12)],
  [30, multiple(10), multiple(5)],
  [17, even, prime],
  [20, multiple(2), multiple(8)],
];
/** Strings of the given letters with the given length. */
const words = (letters: string[], length: number): string[] =>
  length ? words(letters, length - 1).flatMap((w) => letters.map((l) => w + l)) : [""];
const heads = (w: string, l: string) => w.split(l).length - 1;
const TOSS = "Toss a coin three times. Write H for heads and T for tails in order.";
const SPIN =
  "Spin a spinner with equal sectors A, B and C two times. Write the two letters in order.";
const WORD_EVENTS: [string, string[], [string, (w: string) => boolean]][] = [
  [TOSS, words(["H", "T"], 3), ["exactly two heads", (w) => heads(w, "H") === 2]],
  [SPIN, words(["A", "B", "C"], 2), ["at least one A", (w) => w.includes("A")]],
  [TOSS, words(["H", "T"], 3), ["at most one head", (w) => heads(w, "H") <= 1]],
  [SPIN, words(["A", "B", "C"], 2), ["the two letters are the same", (w) => w[0] === w[1]]],
  [TOSS, words(["H", "T"], 3), ["the first toss is tails", (w) => w[0] === "T"]],
  [SPIN, words(["A", "B", "C"], 2), ["the first letter is C", (w) => w[0] === "C"]],
  [TOSS, words(["H", "T"], 3), ["exactly one head", (w) => heads(w, "H") === 1]],
  [SPIN, words(["A", "B", "C"], 2), ["exactly one B", (w) => heads(w, "B") === 1]],
  [TOSS, words(["H", "T"], 3), ["at least two heads", (w) => heads(w, "H") >= 2]],
  [SPIN, words(["A", "B", "C"], 2), ["no letter is A", (w) => !w.includes("A")]],
  [TOSS, words(["H", "T"], 3), ["the first and last results are the same", (w) => w[0] === w[2]]],
  [SPIN, words(["A", "B", "C"], 2), ["the second letter is B", (w) => w[1] === "B"]],
];
const eventSubsets = rotate(
  (i) => {
    const [n, [text, test]] = at(SINGLE, i);
    const event = members(n, test);
    return q(
      `${spinner(n)} The event is “the number is ${text}”. List all the outcomes in this event. Use your list to complete the fields.`,
      [
        ["Number of outcomes in the event", event.length],
        ["Sum of all the outcomes in the event", total(event)],
        ["Greatest outcome in the event", Math.max(...event)],
      ],
      "Write the full sample space first. Keep each outcome that agrees with the condition.",
    );
  },
  (i) => {
    const [text, test] = at(DICE_EVENTS, i);
    const event = dice.filter(test);
    const top = Math.max(...event.map(([a]) => a));
    return q(
      `${DICE} Write each outcome as (red, blue). The event is “${text}”. List all the outcomes in this event.`,
      [
        ["Number of outcomes in the event", event.length],
        ["Greatest red number in the event", top],
        [
          "Sum of the blue numbers of all the outcomes in the event",
          total(event.map(([, b]) => b)),
        ],
      ],
      "Start with red number 1. Find each blue number that agrees with the condition. Then do this for red numbers 2 to 6.",
    );
  },
  (i) => {
    const { n, text, event, written, extra, missing } = search(3700 + i, (r) => {
      const [size, [name, test]] = at(SINGLE, i + 5);
      const m = size + r(1, 4);
      const inside = members(m, test);
      const outside = range(m).filter((x) => !test(x));
      const gone = inside[r(0, inside.length - 1)];
      const wrong = outside[r(0, outside.length - 1)];
      return {
        n: m,
        text: name,
        event: inside,
        extra: wrong,
        missing: gone,
        written: [...inside.filter((x) => x !== gone), wrong].sort((a, b) => a - b),
      };
    });
    return q(
      `${spinner(n)} The event is “the number is ${text}”. A student writes the event as {${list(written)}}. The list has one wrong outcome, and one outcome is missing. Correct the list.`,
      [
        ["Outcome that is not in the event", extra],
        ["Missing outcome", missing],
        ["Number of outcomes in the correct event", event.length],
      ],
      "Write the full sample space. Test each number with the condition. Then compare your list with the list of the student.",
    );
  },
  (i) => {
    const [experiment, space, [text, test]] = at(WORD_EVENTS, i);
    const event = space.filter(test);
    const set = (outcomes: string[]) => `{${outcomes.join(", ")}}`;
    const rest = space.filter((w) => !test(w));
    // Other sets that move the correct set to different places in the sorted options.
    const wrong = [
      set(rest),
      set([...event.slice(1), rest[0]].sort()),
      set([...event, rest[rest.length - 1]].sort()),
      set(event.slice(1)),
      set(event.slice(0, -1)),
    ];
    const triples = [
      [1, 2, 3],
      [0, 2, 4],
      [0, 1, 3],
      [2, 3, 4],
      [0, 3, 4],
      [1, 2, 4],
    ].map((three) => three.map((k) => wrong[k]));
    const others =
      triples.find((three) => three.filter((s) => s < set(event)).length === i % 4) ?? triples[0];
    return q(
      `${experiment} The event is “${text}”. Describe the event as a subset of the sample space.`,
      [
        ["Number of outcomes in the sample space", space.length],
        ["Number of outcomes in the event", event.length],
        choice("Event", set(event), ...others),
      ],
      "Make an organized list of the sample space. Test each outcome with the condition. Keep the outcomes that agree.",
    );
  },
  (i) => {
    const [n, [textA, inA], [textB, inB]] = at(RELATED, i);
    const [a, b] = [members(n, inA), members(n, inB)];
    const kind = a.every(inB) ? 0 : b.every(inA) ? 1 : 2;
    return q(
      `${spinner(n)} Event A is “the number is ${textA}”. Event B is “the number is ${textB}”. Write each event as a set. Then compare the two sets.`,
      [
        ["Number of outcomes in event A", a.length],
        ["Number of outcomes in event B", b.length],
        pick("Relation between the two events", RELATIONS, RELATIONS[kind]),
      ],
      "List the outcomes of each event. Then look for each outcome of one list in the other list.",
    );
  },
);

// ---------- 615: sample spaces ----------

const SPACE_TYPES = [
  "Finite",
  "Infinite and discrete: you can list the outcomes one after another",
  "Infinite and continuous: the outcomes fill an interval",
];
const EXPERIMENTS = [
  [
    "Roll a die five times and record the five numbers in order.",
    "Choose one of 30 students and record the name.",
    "Toss a coin 100 times and record the number of heads.",
    "Take two cards from a pack of 52 cards and record the pair.",
    "Choose a day of the year and record the date.",
  ],
  [
    "Toss a coin until the first head and record the number of tosses.",
    "Choose any positive whole number and record it.",
    "Roll a die until the first 6 and record the number of rolls.",
    "Spin a spinner until it stops on red and record the number of spins.",
    "Shoot at a basket until the first success and record the number of shots.",
  ],
  [
    "Measure the exact height of a plant in centimeters.",
    "Record the exact time that you wait for a bus that comes in at most 10 minutes.",
    "Choose a random point on a 5 m rope and record its exact distance from the left end.",
    "Record the exact volume of water in a 2 L bottle.",
    "Record the exact temperature of a room.",
  ],
];
const LETTERS = ["A", "B", "C", "D", "E", "F", "G"];
const COLORS = ["blue", "white", "red", "black", "green"];
const countPairs = (n: number, mode: number) =>
  range(n).flatMap((a) =>
    range(n)
      .filter((b) => (mode === 0 ? true : mode === 1 ? a !== b : a < b))
      .map((b): Pair => [a, b]),
  );
const joined = (items: readonly string[]) => `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
const sampleSpace = rotate(
  (i) => {
    const mode = i % 3;
    const n = 3 + (Math.floor(i / 3) % 5);
    const letters = LETTERS.slice(0, n);
    const outcomes = countPairs(n, mode);
    const last = letters[n - 1];
    const text = [
      `A spinner has equal sectors ${joined(letters)}. Spin it two times and record the two letters in order.`,
      `A box has the letter tiles ${joined(letters)}. Take one tile and keep it. Then take a second tile. Record the two letters in order.`,
      `Choose two different tiles at the same time from the tiles ${joined(letters)}. The order does not matter. Record the pair.`,
    ][mode];
    return q(
      `${text} List the sample space in a table or a tree.`,
      [
        ["Number of outcomes in the sample space", outcomes.length],
        [
          `Number of outcomes that contain the letter ${last}`,
          outcomes.filter((p) => p.includes(n)).length,
        ],
        [
          "Number of outcomes that do not contain the letter A",
          outcomes.filter((p) => !p.includes(1)).length,
        ],
      ],
      "Start with A in the first place. Write each possible second letter. Then use the next letter in the first place.",
    );
  },
  (i) => {
    const types = [i % 3, Math.floor(i / 3) % 3, (i + 2 * Math.floor(i / 3) + 1) % 3];
    const items = types.map((t, j) => at(EXPERIMENTS[t], i + 2 * j));
    return q(
      `Describe the sample space of each experiment. ${items.map((text, j) => `Experiment ${j + 1}: ${text}`).join(" ")}`,
      types.map((t, j) => pick(`Sample space of experiment ${j + 1}`, SPACE_TYPES, SPACE_TYPES[t])),
      "Try to list all the outcomes. Does the list end? Is there a next outcome after each outcome?",
    );
  },
  (i) => {
    const j = Math.floor(i / 3);
    const n = at([5, 8, 12, 6, 10], j);
    const k = at([3, 5, 7, 4, 6], j);
    const wait = at([20, 15, 12, 30, 18], j);
    const parts = at([4, 5, 3, 6, 9], j);
    // "All" counts the last trial. The other experiments do not count it.
    const [trial, all, name] = at(
      [
        ["Toss a coin until the first head. Record the number of tosses.", true, "tosses"],
        [
          "Roll a die until the first 6. Record the number of rolls before the first 6.",
          false,
          "rolls",
        ],
        [
          "Take cards until the first ace. Put each card back. Record the number of cards.",
          true,
          "cards",
        ],
        [
          "Shoot at a basket until the first success. Record the number of shots that miss.",
          false,
          "misses",
        ],
        ["Spin a spinner until it stops on red. Record the number of spins.", true, "spins"],
      ] as const,
      j,
    );
    const odd = j % 2 === 1;
    const [text, set, others, event, label, key] = [
      [
        `Toss a coin ${n} times and record the number of heads.`,
        `{0, 1, 2, …, ${n}}`,
        [`{1, 2, 3, …, ${n}}`, odd ? `{0, ${n}}` : "{0, 1, 2, 3, …}", "{H, T}"],
        `there are more than ${n - k + 1} heads`,
        "Number of outcomes in the event",
        k - 1,
      ],
      [
        trial,
        all ? "{1, 2, 3, 4, …}" : "{0, 1, 2, 3, …}",
        [all ? "{0, 1, 2, 3, …}" : "{1, 2, 3, 4, …}", "{0, 1}", "{1, 2, 3, 4, 5, 6}"],
        `the recorded number of ${name} is less than ${k}`,
        "Number of outcomes in the event",
        all ? k - 1 : k,
      ],
      [
        `A bus comes every ${wait} minutes. You arrive at a random time. Record your exact wait t, in minutes.`,
        `{t | 0 ≤ t ≤ ${wait}}`,
        [`{0, 1, 2, …, ${wait}}`, `{t | t ≥ ${wait}}`, odd ? "{t | t > 0}" : `{0, ${wait}}`],
        `the wait is at most 1/${parts} of the longest wait`,
        "Greatest t in the event (minutes)",
        wait / parts,
      ],
    ][i % 3] as [string, string, string[], string, string, number];
    return q(
      `${text} Describe the sample space. The event is “${event}”. Describe the event.`,
      [
        choice("Sample space", set, ...others),
        pick("Type of sample space", SPACE_TYPES, SPACE_TYPES[i % 3]),
        [label, key],
      ],
      "Find the least possible outcome first. Then decide if there is a greatest outcome. Decide if the outcomes between whole numbers are possible.",
    );
  },
  (i) => {
    const [tops, bottoms] = at(
      [
        [2, 3],
        [3, 4],
        [4, 3],
        [3, 5],
        [2, 5],
      ],
      i,
    );
    const start = i % 3;
    const colors = range(5, 0).map((j) => COLORS[(j + start) % 5]);
    const [shirts, pants] = [colors.slice(0, tops), colors.slice(0, bottoms)];
    const outfits = shirts.flatMap((s) => pants.map((p) => [s, p]));
    const [banShirt, banPants] = [shirts[i % tops], pants[(i + 1) % bottoms]];
    const allowed = outfits.filter(([s, p]) => s !== banShirt || p !== banPants);
    return q(
      `A team chooses one shirt and one pair of pants. The shirt is ${shirts.join(" or ")}. The pants are ${pants.join(" or ")}. The team does not permit a ${banShirt} shirt with ${banPants} pants. List the sample space of permitted outfits.`,
      [
        ["Number of outcomes in the sample space", allowed.length],
        [
          "Number of outcomes with a shirt and pants of the same color",
          allowed.filter(([s, p]) => s === p).length,
        ],
        [
          `Number of outcomes with at least one ${pants[0]} item`,
          allowed.filter((o) => o.includes(pants[0])).length,
        ],
      ],
      "Draw a tree. Make one branch for each shirt. Then add the pants to each branch. Remove the outfit that is not permitted.",
    );
  },
);

// ---------- 616: complementary events ----------

const SIDES = ["less than", "at most", "greater than", "at least"];
/** The outcomes of a comparison with k. */
const satisfies = (side: number, k: number) => (x: number) => [x < k, x <= k, x > k, x >= k][side];
const NEITHER = [
  ["students", "play piano", "play guitar"],
  ["club members", "swim", "run"],
  ["workers", "speak Spanish", "speak French"],
  ["families", "have a dog", "have a cat"],
];
const complements = rotate(
  (i) => {
    const all = at([200, 250, 120, 300, 80, 150], i);
    const own = at([8, 10, 15, 12, 6, 18, 25], i);
    const name = at(["Leah", "Omar", "Mia", "Sam", "Ana"], i);
    const wins = i % 2 === 0;
    return q(
      `${name} has ${own} of ${all} raffle tickets. One winning ticket is chosen at random. Event A is “${name} ${wins ? "wins" : "does not win"}”. Find the probabilities of A and of its complement. ${FRACTION}`,
      [
        ["Number of tickets in the complement of A", wins ? all - own : own],
        ["P(A)", (wins ? own : all - own) / all],
        ["P(not A)", (wins ? all - own : own) / all],
      ],
      "The complement contains each ticket that is not in A. The two probabilities add to 1.",
    );
  },
  (i) => {
    const side = i % 4;
    const n = 10 + ((i * 3) % 11);
    const k = 4 + ((i * 2) % 5);
    const other = [3, 2, 1, 0][side];
    const inside = members(n, satisfies(other, k)).length;
    return q(
      `Choose a whole number from 1 to ${n} at random. Event A is “the number is ${SIDES[side]} ${k}”. Describe the complement of A and find its probability. ${FRACTION}`,
      [
        pick(
          "Complement of A",
          SIDES.map((s) => `The number is ${s} ${k}`),
          `The number is ${SIDES[other]} ${k}`,
        ),
        ["Number of outcomes in the complement", inside],
        ["P(not A)", inside / n],
      ],
      `Decide if ${k} is in event A. Each number from 1 to ${n} is in A or in its complement, but not in both.`,
    );
  },
  (i) => {
    const { red, blue, green } = search(3800 + i, (r) => {
      const [a, b, c] = [r(2, 9), r(2, 9), r(2, 9)].map((x) => 5 * x);
      return a + b + c <= 90 && new Set([a, b, c]).size === 3
        ? { red: a, blue: b, green: c }
        : undefined;
    });
    const show = (p: number) => (i % 2 ? `${p}%` : String(p / 100));
    return q(
      `A spinner has red, blue, green and yellow sectors. The probabilities are ${show(red)} for red, ${show(blue)} for blue and ${show(green)} for green. Use complements to find the other probabilities. Give each probability as a decimal or a fraction.`,
      [
        ["P(not red)", (100 - red) / 100],
        ["P(not blue)", (100 - blue) / 100],
        ["P(yellow)", (100 - red - blue - green) / 100],
      ],
      "The probabilities of an event and its complement add to 1. Yellow is the complement of “red or blue or green”.",
    );
  },
  (i) => {
    const [people, first, second] = at(NEITHER, i);
    const { n, a, b, both } = search(3870 + i, (r) => {
      const all = [24, 30, 40, 36, 50, 25, 60][r(0, 6)];
      const [x, y, z] = [r(7, 24), r(6, 20), r(2, 6)];
      return z < Math.min(x, y) - 1 && x + y - z < all - 2 && x !== y
        ? { n: all, a: x, b: y, both: z }
        : undefined;
    });
    return q(
      `A group has ${n} ${people}. In the group, ${a} ${first}, ${b} ${second}, and ${both} of these do both. Choose one of the ${n} at random. ${FRACTION}`,
      [
        [`Number that ${first} or ${second}, or do both`, a + b - both],
        ["Number that do neither", n - a - b + both],
        ["P(neither)", (n - a - b + both) / n],
        [`P(does not ${first})`, (n - a) / n],
      ],
      "Draw two circles that overlap. Write the number for both in the overlap first. “Neither” is the complement of the union.",
    );
  },
  (i) => {
    const [text, test] = at(DICE_EVENTS, i + 4);
    const count = dice.filter(test).length;
    return q(
      `${DICE} The 36 outcomes (red, blue) are equally likely. Event A is “${text}”. Find the probability that A does not happen. ${FRACTION}`,
      [
        ["Number of outcomes in A", count],
        ["Number of outcomes in the complement of A", 36 - count],
        ["P(not A)", (36 - count) / 36],
      ],
      "List the outcomes in A. This list is shorter than the list of the complement. Then use the total of 36.",
    );
  },
);

// ---------- 617: unions and intersections ----------

const PAIRS: [number, Rule, Rule][] = [
  [20, multiple(3), above(14)],
  [12, multiple(4), even],
  [15, odd, prime],
  [10, above(6), below(5)],
  [18, factor(18), even],
  [16, factor(16), below(6)],
  [8, prime, above(4)],
  [24, multiple(4), multiple(6)],
  [14, above(8), odd],
  [20, multiple(5), even],
  [12, factor(12), multiple(3)],
  [15, multiple(7), below(4)],
  [16, multiple(3), odd],
  [10, prime, odd],
  [20, factor(20), above(9)],
  [18, multiple(5), above(12)],
  [14, even, below(7)],
  [25, multiple(5), odd],
  [12, prime, even],
  [30, multiple(6), above(20)],
  [9, factor(6), odd],
  [16, multiple(4), factor(12)],
  [22, multiple(7), even],
  [13, below(5), prime],
];
const SETS = [
  "The intersection A ∩ B",
  "The union A ∪ B",
  "The outcomes in A, but not in B",
  "The outcomes in B, but not in A",
];
const DICE_PAIRS: [string, (p: Pair) => boolean, string, (p: Pair) => boolean][] = [
  ["the red number is 4", ([a]) => a === 4, "the sum is 7", ([a, b]) => a + b === 7],
  ["the red number is 1", ([a]) => a === 1, "the blue number is 1", ([, b]) => b === 1],
  ["the sum is 6", ([a, b]) => a + b === 6, "the two numbers are the same", ([a, b]) => a === b],
  ["the sum is 9", ([a, b]) => a + b === 9, "the blue number is 5", ([, b]) => b === 5],
  ["the red number is 6", ([a]) => a === 6, "the sum is less than 5", ([a, b]) => a + b < 5],
  ["the sum is 10", ([a, b]) => a + b === 10, "the red number is 5", ([a]) => a === 5],
  ["the product is 12", ([a, b]) => a * b === 12, "the sum is 7", ([a, b]) => a + b === 7],
  ["the blue number is 2", ([, b]) => b === 2, "the two numbers are the same", ([a, b]) => a === b],
  ["the sum is less than 4", ([a, b]) => a + b < 4, "the red number is 1", ([a]) => a === 1],
  ["the product is 6", ([a, b]) => a * b === 6, "the red number is 3", ([a]) => a === 3],
  ["the sum is 8", ([a, b]) => a + b === 8, "the red number is 2", ([a]) => a === 2],
  ["the sum is 11", ([a, b]) => a + b === 11, "the blue number is 6", ([, b]) => b === 6],
];
const GROUPS = [
  ["students", "in the band", "in a sport"],
  ["guests", "eating soup", "eating salad"],
  ["readers", "reading a novel", "reading a comic"],
  ["players", "wearing gloves", "wearing a hat"],
];
const unions = rotate(
  (i) => {
    const [n, [textA, inA], [textB, inB]] = PAIRS[i % 24];
    const both = members(n, (x) => inA(x) && inB(x));
    const either = members(n, (x) => inA(x) || inB(x));
    return q(
      `Choose a whole number from 1 to ${n} at random. Event A is “the number is ${textA}”. Event B is “the number is ${textB}”. Find the intersection A ∩ B and the union A ∪ B. ${FRACTION}`,
      [
        ["Number of outcomes in the intersection A ∩ B", both.length],
        ["Sum of all the outcomes in A ∩ B. Enter 0 if there are no outcomes", total(both)],
        ["Number of outcomes in the union A ∪ B", either.length],
        ["Probability of A ∪ B", either.length / n],
      ],
      "List the outcomes of A and of B. The intersection has the outcomes that are in both lists. Count each outcome one time in the union.",
    );
  },
  (i) => {
    const [n, [textA, inA], [textB, inB]] = PAIRS[(i + 12) % 24];
    const tests = [
      (x: number) => inA(x) && inB(x),
      (x: number) => inA(x) || inB(x),
      (x: number) => inA(x) && !inB(x),
      (x: number) => inB(x) && !inA(x),
    ];
    const sets = tests.map((t) => members(n, t));
    // The set in the text must agree with one name only.
    const usable = [0, 1, 2, 3].filter(
      (k) => sets[k].length && sets.filter((s) => s.join() === sets[k].join()).length === 1,
    );
    const k = usable[i % usable.length];
    const neither = n - sets[1].length;
    return q(
      `Choose a whole number from 1 to ${n}. Event A is “the number is ${textA}”. Event B is “the number is ${textB}”. Find the name of the set {${list(sets[k])}}.`,
      [
        pick("Name of the set", SETS, SETS[k]),
        ["Number of outcomes in both A and B", sets[0].length],
        ["Number of outcomes in neither A nor B", neither],
      ],
      "Test each number of the set with the two conditions. Then look for other numbers that also agree with these conditions.",
    );
  },
  (i) => {
    const [people, first, second] = at(GROUPS, i);
    const { n, onlyA, onlyB, both } = search(3900 + i, (r) => {
      const [a, b, c, d] = [r(4, 16), r(4, 16), r(2, 9), r(2, 9)];
      return a !== b && [25, 30, 40, 32, 36].includes(a + b + c + d)
        ? { n: a + b + c + d, onlyA: a, onlyB: b, both: c }
        : undefined;
    });
    const union = onlyA + onlyB + both;
    return q(
      `Of ${n} ${people}, ${onlyA + both} are ${first}, ${onlyB + both} are ${second}, and ${both} are doing both. Choose one person at random. Event A is “the person is ${first}”. Event B is “the person is ${second}”. ${FRACTION}`,
      [
        ["Number of people in the intersection A ∩ B", both],
        ["Number of people in A, but not in B", onlyA],
        ["Number of people in the union A ∪ B", union],
        ["Probability of A ∪ B", union / n],
      ],
      "Draw two circles that overlap. The people who do both are in the two totals. Count them one time in the union.",
    );
  },
  (i) => {
    const [textA, inA, textB, inB] = at(DICE_PAIRS, i);
    const both = dice.filter((p) => inA(p) && inB(p)).length;
    const either = dice.filter((p) => inA(p) || inB(p)).length;
    return q(
      `${DICE} The 36 outcomes are equally likely. Event A is “${textA}”. Event B is “${textB}”. ${FRACTION}`,
      [
        ["Number of outcomes in the intersection A ∩ B", both],
        ["Number of outcomes in the union A ∪ B", either],
        ["Probability of A ∩ B", both / 36],
        ["Probability of A ∪ B", either / 36],
      ],
      "Write each outcome as (red, blue). List the outcomes of A and of B. Mark the outcomes that are in both lists.",
    );
  },
  (i) => {
    const { space, a, b } = search(3950 + i, (r) => {
      const n = r(9, 12);
      const letters = "ABCDEFGHIJKL".slice(0, n).split("");
      const take = (k: number) => mixUp(letters, r).slice(0, k).sort();
      const [x, y] = [take(r(4, 6)), take(r(3, 5))];
      const common = x.filter((l) => y.includes(l)).length;
      return common && common < 3 && x.length + y.length - common < n
        ? { space: letters, a: x, b: y }
        : undefined;
    });
    const both = a.filter((l) => b.includes(l));
    const either = space.filter((l) => a.includes(l) || b.includes(l));
    const set = (s: string[]) => `{${s.join(", ")}}`;
    const union = i % 2 === 0;
    const single = space.filter((l) => a.includes(l) !== b.includes(l));
    const rest = space.filter((l) => !either.includes(l));
    return q(
      `A bag has the letter tiles ${space[0]} to ${space.at(-1)}, one of each. Take one tile at random. Event A is ${set(a)}. Event B is ${set(b)}. ${FRACTION}`,
      [
        union
          ? choice("The union A ∪ B", set(either), set(both), set(single), set(rest))
          : choice("The intersection A ∩ B", set(both), set(either), set(single), set(rest)),
        ["Number of tiles in A ∪ B", either.length],
        ["Number of tiles that are in neither event", rest.length],
        [
          `Probability of ${union ? "A ∩ B" : "A ∪ B"}`,
          (union ? both : either).length / space.length,
        ],
      ],
      "The symbol ∩ means that the outcome is in both events. The symbol ∪ means that the outcome is in A, in B or in both.",
    );
  },
);

export const b17: SkillQuestions[] = [
  { id: "math.us-hs.skill.explain-interquartile-range-as-middle-half-spread", make: middleHalf },
  {
    id: "math.us-hs.skill.interpret-standard-deviation-in-context",
    make: deviationInContext,
  },
  {
    id: "math.us-hs.skill.compare-distribution-centers-using-given-evidence",
    make: compareCenters,
  },
  {
    id: "math.us-hs.skill.compare-distribution-spreads-using-given-evidence",
    make: compareSpreads,
  },
  {
    id: "math.us-hs.skill.construct-and-interpret-histograms-and-box-plots-to-visualiz",
    make: histogramAndBox,
  },
  {
    id: "math.us-hs.skill.describe-bounded-shape-features-from-a-box-plot",
    make: boxShape,
  },
  { id: "math.us-hs.skill.describe-distribution-center-from-a-box-plot", make: boxCenter },
  { id: "math.us-hs.skill.describe-distribution-shape-from-a-histogram", make: histogramShape },
  { id: "math.us-hs.skill.describe-distribution-spread-from-a-box-plot", make: boxSpread },
  { id: "math.us-hs.skill.group-raw-values-into-stated-histogram-intervals", make: groupValues },
  {
    id: "math.us-hs.skill.apply-the-triangle-angle-sum-theorem-to-find-unknown-interio",
    make: angleSum,
  },
  {
    id: "math.us-hs.skill.use-trigonometric-ratios-to-find-missing-side-lengths-and-an",
    make: rightTriangles,
  },
  {
    id: "math.us-hs.skill.find-acute-angles-with-inverse-trigonometric-ratios",
    make: acuteAngles,
  },
  {
    id: "math.us-hs.skill.apply-the-law-of-cosines-to-find-missing-sides-and-angles-in",
    make: lawOfCosines,
  },
  {
    id: "math.us-hs.skill.convert-between-degree-and-radian-measures-and-find-arc-leng",
    make: arcs,
  },
  { id: "math.us-hs.skill.describe-events-as-subsets", make: eventSubsets },
  {
    id: "math.us-hs.skill.understand-experimental-vs-theoretical-probability-and-sampl",
    make: sampleSpace,
  },
  { id: "math.us-hs.skill.find-probabilities-of-complementary-events", make: complements },
  { id: "math.us-hs.skill.identify-unions-and-intersections", make: unions },
];
