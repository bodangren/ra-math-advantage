import { choice, q, round, samples, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
/** A fraction as [top, bottom]. */
type Ratio = readonly [top: number, bottom: number];

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
/** Puts a list in a mixed order. The step must have no common factor with the length. */
const mixed = <T>(list: T[], step: number) => list.map((_, i) => list[(i * step) % list.length]);
const pairs = <A, B>(as: readonly A[], bs: readonly B[]) =>
  as.flatMap((a) => bs.map((b): [A, B] => [a, b]));
const num = (x: number) => String(x).replace("-", "−");
const point = (x: number, y: number) => `(${num(x)}, ${num(y)})`;
const POWERS = ["", "", "²", "³", "⁴"];
/** Text of a polynomial. The coefficients start at the highest power. */
const poly = (cs: number[], v = "x") =>
  cs
    .map((c, i): [number, string] => {
      const power = cs.length - 1 - i;
      return [c, power ? v + POWERS[power] : ""];
    })
    .filter(([c]) => c !== 0)
    .map(([c, name], i) => {
      const size = Math.abs(c) === 1 && name ? name : `${Math.abs(c)}${name}`;
      return i === 0 ? (c < 0 ? "−" : "") + size : (c < 0 ? " − " : " + ") + size;
    })
    .join("");
/** Text of the factor x − r. */
const factor = (r: number) => (r === 0 ? "x" : `(x ${r > 0 ? "−" : "+"} ${Math.abs(r)})`);
const product = (a: number[], b: number[]) =>
  a.reduce(
    (out, x, i) => {
      b.forEach((y, j) => (out[i + j] += x * y));
      return out;
    },
    new Array<number>(a.length + b.length - 1).fill(0),
  );
const plus = (a: number[], b: number[]) => {
  const long = a.length >= b.length ? a : b;
  const short = a.length >= b.length ? b : a;
  return long.map((x, i) => x + (short[i - long.length + short.length] ?? 0));
};
/** A choice with the correct option at a different position in each question. */
const placed = (label: string, i: number, correct: string, ...others: string[]): Field => {
  const options = [...others].sort();
  options.splice([2, 0, 3, 1][i % 4], 0, correct);
  return [label, correct, options];
};
const EXACT = "Enter each exact value. You can enter a fraction such as 3/7.";
const FRACTION = "You can enter a fraction such as −3/4.";
const ORDER = "Enter the smaller value first.";

// ---------- Draws from a bag ----------

const BAGS = [
  ["bag", "red", "blue", "counters", "counter"],
  ["box", "green", "white", "balls", "ball"],
  ["jar", "yellow", "black", "beads", "bead"],
  ["drawer", "gray", "brown", "socks", "sock"],
  ["plate", "oat", "chocolate", "cookies", "cookie"],
];
const counts = mixed(
  pairs([3, 4, 5, 6, 7, 8], [4, 5, 6, 7, 9]).filter(([a, b]) => a !== b),
  7,
);
/** The colors of two draws, as positions in the pair of colors. */
const ORDERS = [
  [0, 1],
  [1, 1],
  [1, 0],
  [0, 0],
];

// ---------- 622: conditional product rule ----------

const WORDS = [
  "ALGEBRA",
  "FRACTION",
  "EQUATION",
  "TRIANGLE",
  "PARABOLA",
  "DECIMAL",
  "INTEGER",
  "VARIABLE",
  "DIAMETER",
  "FUNCTION",
  "EXPONENT",
  "RECTANGLE",
  "NUMERATOR",
  "SEQUENCE",
  "PERIMETER",
];
const cardSets = mixed(pairs([10, 11, 13, 14, 15, 17, 19], [2, 3, 4]), 5);

const conditionalProduct = rotate(
  (i) => {
    const n = at(counts, i);
    const [box, ...names] = at(BAGS, i);
    const [x, y] = at(ORDERS, i);
    const total = n[0] + n[1];
    const second = n[y] - (x === y ? 1 : 0);
    return q(
      `A ${box} has ${n[0]} ${names[0]} ${names[2]} and ${n[1]} ${names[1]} ${names[2]}. You take one ${names[3]} at random and keep it. Then you take another ${names[3]} at random. Find the probability that the first is ${names[x]} and the second is ${names[y]}. ${EXACT}`,
      [
        [`P(first is ${names[x]})`, n[x] / total],
        [`P(second is ${names[y]}, given that the first is ${names[x]})`, second / (total - 1)],
        [
          `P(first is ${names[x]} and second is ${names[y]})`,
          (n[x] * second) / (total * (total - 1)),
        ],
      ],
      `Count the ${names[2]} that are left after the first draw. Use these new counts for the second probability.`,
    );
  },
  (i) => {
    const word = at(WORDS, i);
    const vowels = word.replace(/[^AEIOU]/g, "").length;
    const counts = [vowels, word.length - vowels];
    const names = ["a vowel", "a consonant"];
    const [x, y] = at(ORDERS, i + 1);
    const [first, second] = [counts[x], counts[y] - (x === y ? 1 : 0)];
    const n = word.length;
    return q(
      `Each letter of the word ${word} is on its own tile. The vowels are A, E, I, O and U. You take one tile at random and keep it. Then you take another tile at random. Find the probability that the first letter is ${names[x]} and the second letter is ${names[y]}. ${EXACT}`,
      [
        [`P(first is ${names[x]})`, first / n],
        [`P(second is ${names[y]}, given that the first is ${names[x]})`, second / (n - 1)],
        ["P(both events occur)", (first * second) / (n * (n - 1))],
      ],
      "Count the vowels and the consonants. Remove one tile before you count for the second draw.",
    );
  },
  (i) => {
    const [a, b] = at(counts, i + 3);
    const [box, ...names] = at(BAGS, i + 2);
    const total = a + b;
    const same = i % 2 === 0;
    const last = same ? a - 2 : b;
    return q(
      `A ${box} has ${a} ${names[0]} ${names[2]} and ${b} ${names[1]} ${names[2]}. You take three ${names[2]} at random, one after the other. You do not put a ${names[3]} back. Find the probability that ${same ? `all three are ${names[0]}` : `the first two are ${names[0]} and the third is ${names[1]}`}. ${EXACT}`,
      [
        [`P(first two are ${names[0]})`, (a * (a - 1)) / (total * (total - 1))],
        [
          `P(third is ${names[same ? 0 : 1]}, given that the first two are ${names[0]})`,
          last / (total - 2),
        ],
        [
          same ? `P(all three are ${names[0]})` : `P(${names[0]}, ${names[0]}, ${names[1]})`,
          (a * (a - 1) * last) / (total * (total - 1) * (total - 2)),
        ],
      ],
      "Write one probability for each draw. The total goes down by 1 after each draw.",
    );
  },
  (i) => {
    const [n, m] = at(cardSets, i);
    const hits = Math.floor(n / m);
    const both = i % 2 === 0;
    const second = both ? hits - 1 : n - hits;
    return q(
      `A set of ${n} cards has the numbers 1 to ${n}. You take one card at random and keep it. Then you take another card at random. Find the probability that ${both ? `both numbers are multiples of ${m}` : `the first number is a multiple of ${m} and the second number is not`}. ${EXACT}`,
      [
        [`P(first number is a multiple of ${m})`, hits / n],
        [
          both
            ? `P(second is a multiple of ${m}, given that the first is a multiple of ${m})`
            : `P(second is not a multiple of ${m}, given that the first is a multiple of ${m})`,
          second / (n - 1),
        ],
        ["P(both events occur)", (hits * second) / (n * (n - 1))],
      ],
      `List the multiples of ${m} from 1 to ${n}. Remove one of them before you count for the second card.`,
    );
  },
);

// ---------- 624: independent events ----------

const dice = mixed(pairs([6, 8, 10, 12], [3, 4, 5, 7, 9]), 7);
/** [first sentence, last sentence, success, failure]. N is the number of tries. */
const TRIES: [string, string, (n: number) => string, (n: number) => string][] = [
  [
    "A player makes each free throw",
    "The player takes N free throws.",
    (n) => `the player makes free throws 1 to ${n}`,
    (n) => `misses free throw ${n}`,
  ],
  [
    "A machine fills each bottle correctly",
    "The machine fills N bottles.",
    (n) => `bottles 1 to ${n} are correct`,
    (n) => `bottle ${n} is not correct`,
  ],
  [
    "A sensor detects each car",
    "N cars go past the sensor.",
    (n) => `the sensor detects cars 1 to ${n}`,
    (n) => `does not detect car ${n}`,
  ],
];
const UNRELATED = [
  ["the kitchen light is on at noon", "the garage light is on at noon"],
  ["Ana finishes her race", "Ben finishes his race"],
  ["the printer is in use at noon", "the scanner is in use at noon"],
  ["the first seed grows", "the second seed grows"],
];
const chances = mixed(
  pairs([0.2, 0.35, 0.6, 0.75, 0.9], [0.1, 0.3, 0.45, 0.8]).filter(([a, b]) => a !== b),
  7,
);
const tryValues = mixed(
  pairs([0.2, 0.3, 0.4, 0.6, 0.7, 0.8, 0.9], [0, 1, 2]).map((t): [number, number] => [t[0], t[1]]),
  5,
);

const independentProduct = rotate(
  (i) => {
    const n = at(counts, i + 5);
    const [box, ...names] = at(BAGS, i);
    const [x, y] = at(ORDERS, i + 1);
    const total = n[0] + n[1];
    return q(
      `A ${box} has ${n[0]} ${names[0]} ${names[2]} and ${n[1]} ${names[1]} ${names[2]}. You take one ${names[3]} at random. You put it back and mix the ${names[2]}. Then you take a ${names[3]} at random again. Find the probability that the first is ${names[x]} and the second is ${names[y]}. ${EXACT}`,
      [
        [`P(first is ${names[x]})`, n[x] / total],
        [`P(second is ${names[y]})`, n[y] / total],
        [`P(first is ${names[x]} and second is ${names[y]})`, (n[x] * n[y]) / total ** 2],
      ],
      "The counts are the same for the two draws. Find the probability of each draw. Then use the multiplication rule.",
    );
  },
  (i) => {
    const [faces, sectors] = at(dice, i);
    const least = 3 + (i % 3);
    const shaded = 1 + (i % (sectors - 1));
    return q(
      `A fair die has ${faces} faces with the numbers 1 to ${faces}. A spinner has ${sectors} equal sectors, and ${shaded} of them ${shaded === 1 ? "is" : "are"} shaded. You roll the die one time and spin the spinner one time. The two results are independent. Find each probability. ${EXACT}`,
      [
        [
          `P(the die shows ${least} or more and the spinner stops on a shaded sector)`,
          ((faces - least + 1) * shaded) / (faces * sectors),
        ],
        [
          `P(the die shows less than ${least} and the spinner stops on a sector that is not shaded)`,
          ((least - 1) * (sectors - shaded)) / (faces * sectors),
        ],
      ],
      "Count the outcomes of each event on its own device. Then multiply the two probabilities.",
    );
  },
  (i) => {
    const [p, r] = at(chances, i);
    const [a, b] = at(UNRELATED, i);
    return q(
      `The probability of event A is ${p}. The probability of event B is ${r}. Event A is “${a}”. Event B is “${b}”. The two events are independent. Find the probability of each combined result.`,
      [
        ["P(A and B)", round(p * r, 6)],
        ["P(A occurs and B does not occur)", round(p * (1 - r), 6)],
        ["P(neither A nor B occurs)", round((1 - p) * (1 - r), 6)],
      ],
      "Find the probability of each complement first. Then multiply one probability for A and one probability for B.",
    );
  },
  (i) => {
    const [p, kind] = at(tryValues, i);
    const [what, tries, good, bad] = TRIES[kind];
    const n = 2 + (i % 2);
    return q(
      `${what} with probability ${p}. The results are independent. ${tries.replace("N", String(n + 1))} Find each probability.`,
      [
        [`P(${good(n)})`, round(p ** n, 6)],
        [`P(${good(n)} and ${bad(n + 1)})`, round(p ** n * (1 - p), 6)],
      ],
      "Write one factor for each try. Use the complement for the try that has the opposite result.",
    );
  },
);

// ---------- 623: independent and dependent events ----------

const PLANS = ["Plan A only", "Plan B only", "Both plans", "Neither plan"];
const lampSets = mixed(pairs([5, 6, 7, 8, 9], [2, 3, 4, 5]), 7);

const independentOrDependent = rotate(
  (i) => {
    const n = at(counts, i + 2);
    const [box, ...names] = at(BAGS, i + 1);
    const [x, y] = at(ORDERS, i);
    const total = n[0] + n[1];
    const twoBoxes = i % 3 === 2;
    const extra = i % 5 === 4;
    const steady = twoBoxes
      ? `You take one ${names[3]} at random. Then you take one ${names[3]} at random from a second ${box} with the same contents.`
      : `You take one ${names[3]} at random. You put it back and mix. Then you take another at random.`;
    const changed = extra
      ? `You take one ${names[3]} at random. You put it back and add one more ${names[3]} of the same type. You mix. Then you take another at random.`
      : `You take one ${names[3]} at random and keep it. Then you take another at random.`;
    const same = x === y ? 1 : 0;
    const free = (n[x] * n[y]) / total ** 2;
    const tied = extra
      ? (n[x] * (n[y] + same)) / (total * (total + 1))
      : (n[x] * (n[y] - same)) / (total * (total - 1));
    const first = Math.floor(i / 2) % 2 === 0;
    return q(
      `A ${box} has ${n[0]} ${names[0]} ${names[2]} and ${n[1]} ${names[1]} ${names[2]}. There are two plans. Plan A: ${first ? steady : changed} Plan B: ${first ? changed : steady} For each plan, find the probability that the first ${names[3]} is ${names[x]} and the second is ${names[y]}. ${EXACT}`,
      [
        ["The two draws are independent in", PLANS[first ? 0 : 1], PLANS],
        [`P(${names[x]}, then ${names[y]}) with Plan A`, first ? free : tied],
        [`P(${names[x]}, then ${names[y]}) with Plan B`, first ? tied : free],
      ],
      "Ask if the first result changes the contents for the second draw. If it does, use the new counts for the second probability.",
    );
  },
  (i) => {
    const [good, broken] = at(lampSets, i);
    const [r, b] = at(counts, i + 9);
    const sectors = 3 + (i % 4);
    const all = good + broken;
    const texts = [
      `A box has ${good} good lamps and ${broken} broken lamps. You take one lamp at random and do not put it back. Then you take another. Event: both lamps are good.`,
      `You roll a fair die with the numbers 1 to 6 and spin a spinner with ${sectors} equal sectors. One sector is red. Event: the die shows more than ${1 + (i % 4)} and the spinner stops on red.`,
      `A bag has ${r} red tiles and ${b} blue tiles. You take one tile at random, put it back and mix. Then you take another. Event: both tiles are red.`,
    ];
    const keys = [
      (good * (good - 1)) / (all * (all - 1)),
      (5 - (i % 4)) / (6 * sectors),
      r ** 2 / (r + b) ** 2,
    ];
    const order = [0, 1, 2].map((k) => (k + i) % 3);
    const names = ["Situation 1", "Situation 2", "Situation 3"];
    return q(
      `${order.map((k, j) => `${names[j]}. ${texts[k]}`).join(" ")} Find the situation in which the first result changes the probability of the second result. Then find the probability of each event. ${EXACT}`,
      [
        ["Situation with dependent results", names[order.indexOf(0)], names],
        ...order.map((k, j): Field => [`P(event) in ${names[j].toLowerCase()}`, keys[k]]),
      ],
      "Look for the situation in which the total number of objects changes. Use the new counts there. Multiply the original probabilities in the others.",
    );
  },
  (i) => {
    const [a, b] = at(counts, i + 13);
    const [box, ...names] = at(BAGS, i + 3);
    const total = a + b;
    const same = i % 2 === 0;
    const last = same ? a : b;
    const goal = same
      ? `all three ${names[2]} are ${names[0]}`
      : `the first two ${names[2]} are ${names[0]} and the third is ${names[1]}`;
    const keep = "you keep each one";
    const back = "you put each one back and mix before the next draw";
    return q(
      `A ${box} has ${a} ${names[0]} ${names[2]} and ${b} ${names[1]} ${names[2]}. You take three ${names[2]} at random, one after the other. In one method, ${i % 4 < 2 ? keep : back}. In the other method, ${i % 4 < 2 ? back : keep}. Decide which method has independent draws. For each method, find the probability that ${goal}. ${EXACT}`,
      [
        ["Probability for the method with independent draws", (a * a * last) / total ** 3],
        [
          "Probability for the method with dependent draws",
          (a * (a - 1) * (same ? a - 2 : b)) / (total * (total - 1) * (total - 2)),
        ],
      ],
      "Draws are independent when the contents are the same for each draw. Write three factors for each method.",
    );
  },
);

// ---------- 626: expected value ----------

const PRIZES = [
  [5, 50, 100, 1000],
  [0, 2, 10, 40],
  [1, 5, 20, 100],
  [0, 1, 5, 20],
  [2, 10, 25, 50],
];
const TAGS = [
  [200, 150, 40, 9, 1],
  [500, 400, 60, 30, 10],
  [100, 70, 20, 8, 2],
  [50, 30, 12, 6, 2],
];
const tagGames = mixed(pairs(PRIZES, TAGS), 7);
const SCORES = [
  "goals in one game",
  "late buses in one day",
  "faults in one part",
  "phone calls in one hour",
];
const distributions = mixed(
  pairs(
    [
      [0.1, 0.3, 0.4],
      [0.25, 0.35, 0.15],
      [0.5, 0.2, 0.2],
      [0.05, 0.45, 0.3],
      [0.3, 0.25, 0.35],
    ],
    [0, 1, 2],
  ),
  7,
);
const wheels = mixed(pairs([16, 20, 25, 40], [1, 2, 3, 4]), 5);
const deals = mixed(pairs([0.2, 0.3, 0.45, 0.6], [0.1, 0.15, 0.25, 0.35]), 7);

const expectedValue = rotate(
  (i) => {
    const [prizes, [total, ...tags]] = at(tagGames, i);
    const shown = 1 + (i % 3);
    return q(
      `A box has ${total} tickets. ${tags.map((n, k) => `${n} ${n === 1 ? "ticket pays" : "tickets pay"} $${prizes[k].toLocaleString("en-US")}`).join(". ")}. You take one ticket at random. Let X be the prize in dollars. Find the expected value of X. ${EXACT}`,
      [
        [
          `P(the ticket does not pay $${prizes[shown].toLocaleString("en-US")})`,
          (total - tags[shown]) / total,
        ],
        [
          "Expected value E(X), in dollars",
          round(tags.reduce((s, n, k) => s + n * prizes[k], 0) / total, 6),
        ],
      ],
      "Find the probability of each prize. Multiply each prize by its probability. Then add the products.",
    );
  },
  (i) => {
    const [ps, start] = at(distributions, i);
    const hidden = i % 4;
    const last = round(1 - ps[0] - ps[1] - ps[2], 4);
    const four = [...ps];
    four.splice(i % 3, 0, last);
    return q(
      `X is the number of ${at(SCORES, i)}. The only possible values are ${[0, 1, 2, 3].map((k) => k + start).join(", ")}. The known probabilities are ${four
        .map((p, k) => (k === hidden ? "" : `P(X = ${k + start}) = ${p}`))
        .filter(Boolean)
        .join(
          ", ",
        )}. The probability of ${hidden + start} is not given. Find it. Then find the expected value.`,
      [
        [`P(X = ${hidden + start})`, four[hidden]],
        [
          "Expected value E(X)",
          round(
            four.reduce((s, p, k) => s + p * (k + start), 0),
            6,
          ),
        ],
      ],
      "The sum of all the probabilities is 1. After you find the missing value, multiply each value of X by its probability.",
    );
  },
  (i) => {
    const [sectors, big] = at(wheels, i);
    const small = big + 1 + (i % 2);
    const [top, low, price] = at(
      [
        [10, 4, 3],
        [20, 5, 4],
        [12, 2, 2],
        [40, 8, 10],
        [15, 6, 5],
      ],
      i,
    );
    const mean = (big * top + small * low) / sectors;
    return q(
      `A wheel has ${sectors} equal sectors. A win on ${big} ${big === 1 ? "sector" : "sectors"} pays $${top}. A win on ${small} other sectors pays $${low}. The other sectors pay nothing. One spin costs $${price}. Find the expected prize for one spin. Then find the expected net gain. The net gain is the prize minus the cost. It can be negative. ${EXACT}`,
      [
        ["P(no prize)", (sectors - big - small) / sectors],
        ["Expected prize, in dollars", round(mean, 6)],
        ["Expected net gain, in dollars", round(mean - price, 6)],
      ],
      "Write the probability of each prize as a number of sectors divided by the total. The prize $0 adds nothing to the sum.",
    );
  },
  (i) => {
    const [win, lose] = at(deals, i);
    const gain = 40 + 20 * (i % 6);
    const loss = 100 + 50 * (i % 4);
    const runs = 20 * (1 + (i % 3));
    const mean = win * gain - lose * loss;
    return q(
      `A shop repairs old phones. For each phone, there is a profit of $${gain} with probability ${win}. There is a loss of $${loss} with probability ${lose}. In all other cases the result is $0. Let X be the result for one phone in dollars. Write a loss as a negative number.`,
      [
        ["P(X = 0)", round(1 - win - lose, 6)],
        ["Expected value E(X), in dollars", round(mean, 6)],
        [`Expected total result for ${runs} phones, in dollars`, round(mean * runs, 6)],
      ],
      "Use a negative value of X for the loss. Multiply each value by its probability and add. Then use the mean for each phone to find the total.",
    );
  },
);

// ---------- Vertex form ----------

const value = ([t, b]: Ratio) => t / b;
const ratioText = ([t, b]: Ratio) =>
  b === 1 ? num(t) : `${t < 0 ? "−" : ""}(${Math.abs(t)}/${b})`;
const lead = (a: Ratio) =>
  a[1] === 1 && Math.abs(a[0]) === 1 ? num(a[0]).slice(0, -1) : ratioText(a);
const tail = (k: number) => (k === 0 ? "" : ` ${k > 0 ? "+" : "−"} ${Math.abs(k)}`);
const vertexForm = (a: Ratio, h: number, k: number) =>
  `${lead(a)}${h === 0 ? "x" : factor(h)}²${tail(k)}`;
const flip = ([t, b]: Ratio): Ratio => [-t, b];
const SCALES: Ratio[] = [
  [3, 1],
  [-1, 2],
  [-4, 1],
  [2, 3],
  [-5, 3],
  [1, 4],
  [2, 1],
  [-3, 4],
  [5, 2],
  [-2, 1],
];
const vertices = mixed(
  pairs([-7, -5, -4, -2, 1, 3, 6, 8], [-8, -6, -3, 2, 5, 7]).filter(
    ([h, k]) => Math.abs(h) !== Math.abs(k),
  ),
  11,
);

// ---------- 705: compare with y = x² ----------

const WIDTHS = ["Narrower", "Wider", "The same width"];
const width = (a: Ratio) => WIDTHS[Math.abs(value(a)) > 1 ? 0 : Math.abs(value(a)) < 1 ? 1 : 2];
const shift = (n: number, minus: string, more: string) => `${n < 0 ? minus : more} ${Math.abs(n)}`;
const RULES = ["Rule P", "Rule Q", "Rule R"];
const shiftOptions = (h: number, k: number, minus: string, more: string) => [
  shift(h, minus, more),
  shift(-h, minus, more),
  shift(k, minus, more),
  shift(-k, minus, more),
];

const compareParent = rotate(
  (i) => {
    const a = i % 5 === 4 ? ([i % 2 ? 1 : -1, 1] as Ratio) : at(SCALES, i);
    const [h, k] = at(vertices, i);
    return q(
      `Compare the graph of g(x) = ${vertexForm(a, h, k)} with the graph of y = x². Describe the width, the horizontal shift and the vertical shift. Then find the x-coordinate of the new vertex.`,
      [
        ["Width of the graph of g compared with y = x²", width(a), WIDTHS],
        [
          "Horizontal shift, in units",
          shift(h, "Left", "Right"),
          shiftOptions(h, k, "Left", "Right").sort(),
        ],
        [
          "Vertical shift, in units",
          shift(k, "Down", "Up"),
          shiftOptions(k, h, "Down", "Up").sort(),
        ],
        ["x-coordinate of the new vertex", h],
      ],
      "The factor in front of the square changes the width. Find the input that makes the square equal to 0. The number that is added outside gives the vertical shift.",
    );
  },
  (i) => {
    const a = at(SCALES, i + 3);
    const [h0, k] = at(vertices, i + 15);
    const h = i % 2 ? h0 : 0;
    const x = at([2, -3, 1, 4, -2], i);
    const rule =
      h === 0
        ? `${num(k)} ${a[0] < 0 ? "−" : "+"} ${lead([Math.abs(a[0]), a[1]])}x²`
        : vertexForm(a, h, k);
    return q(
      `The graph of y = x² becomes the graph of g(x) = ${rule}. The point ${point(x, x * x)} is on y = x². Find the point on the graph of g that corresponds to it. ${FRACTION}`,
      [
        ["Factor of the vertical stretch or compression (a positive number)", Math.abs(value(a))],
        ["The graph of g opens", a[0] < 0 ? "Down" : "Up", ["Up", "Down"]],
        ["x-coordinate of the new point", x + h],
        ["y-coordinate of the new point", (a[0] * x * x) / a[1] + k],
      ],
      "Apply the changes in order. Multiply the height by the factor in front of the square. Then shift the point left or right, and up or down.",
    );
  },
  (i) => {
    const a = at(SCALES, i + 7);
    const [h, k] = at(vertices, i + 27);
    const size = Math.abs(value(a));
    const text = Math.abs(a[0]) + (a[1] === 1 ? "" : `/${a[1]}`);
    return q(
      `You change the graph of y = x² in this order. ${a[0] < 0 ? "Reflect it across the x-axis. " : ""}${size > 1 ? "Stretch" : "Compress"} it vertically by a factor of ${text}. Move it ${shift(h, "left", "right")} ${Math.abs(h) === 1 ? "unit" : "units"} and ${shift(k, "down", "up")} units. Write the new rule as g(x) = a(x − h)² + k. ${FRACTION}`,
      [
        ["a", value(a)],
        ["h", h],
        ["k", k],
      ],
      "Decide which number each change controls. Look at the sign in x − h before you enter h.",
    );
  },
  (i) => {
    const list = [0, 1, 2].map((k): [Ratio, number, number] => {
      const [h, v] = at(vertices, i + 5 * k + 9);
      return [at(SCALES, i + k), h, v];
    });
    const order = [0, 1, 2].map((k) => (k + i) % 3).map((k) => list[k]);
    const sizes = order.map(([a]) => Math.abs(value(a)));
    const chosen = i % 3;
    return q(
      `Three rules change the graph of y = x². ${order.map(([a, h, k], j) => `${RULES[j]}: y = ${vertexForm(a, h, k)}.`).join(" ")} All the graphs use the same scale. Compare them with y = x² and with each other.`,
      [
        ["The narrowest graph", RULES[sizes.indexOf(Math.max(...sizes))], RULES],
        ["The widest graph", RULES[sizes.indexOf(Math.min(...sizes))], RULES],
        [`x-coordinate of the vertex for ${RULES[chosen]}`, order[chosen][1]],
        [`y-coordinate of the vertex for ${RULES[chosen]}`, order[chosen][2]],
      ],
      "Compare the factors without their signs. A sign tells only if the graph opens up or down.",
    );
  },
);

// ---------- 706: write the rule from a graph ----------

const curve = (
  f: (x: number) => number,
  h: number,
  half: number,
  up: boolean,
  text: string,
): Chart => ({
  kind: "curve",
  points: samples(h - half, h + half, 80, f),
  description: `A parabola that opens ${up ? "up" : "down"}. ${text} Both arms continue beyond the window.`,
});
/** [a, half of the window, k]. The heights stay in a range of 10, so that each grid line is 1. */
const drawn: [Ratio, number, number][] = [
  [[1, 1], 3, -4],
  [[-2, 1], 2, 3],
  [[1, 2], 4, -3],
  [[-1, 1], 3, 5],
  [[2, 1], 2, -5],
  [[-1, 2], 4, 2],
  [[1, 1], 3, 1],
];
const drawnCases = mixed(pairs(drawn, [-4, 3, -2, 5, -6, 1, 4, -3]), 9);
/** [a, horizontal distance from the vertex to the second point] */
const reach: [Ratio, number][] = [
  [[2, 1], 2],
  [[-3, 1], 1],
  [[1, 2], 4],
  [[-2, 3], 3],
  [[3, 1], -2],
  [[-1, 2], -2],
  [[-4, 1], -1],
  [[3, 4], 4],
  [[-1, 3], -3],
  [[5, 1], 2],
];
const equationField = (a: Ratio, h: number, k: number, i: number): Field => {
  const rules: [Ratio, number, number][] = [
    [a, h, k],
    [a, -h, k],
    [flip(a), h, k],
    [a, h, -k],
  ];
  const [correct, ...others] = rules.map(([c, x, y]) => `y = ${vertexForm(c, x, y)}`);
  return placed("Equation of the graph", i, correct, ...others);
};

const writeEquation = rotate(
  (i) => {
    const [[a, half, k], h] = at(drawnCases, i);
    const f = (x: number) => value(a) * (x - h) ** 2 + k;
    const ends = [h - half, h + half];
    return q(
      `Use the graph of the parabola. Read the vertex and one more point with whole-number coordinates. Write the equation as y = a(x − h)² + k. ${FRACTION}`,
      [
        ["h", h],
        ["k", k],
        ["a", value(a)],
      ],
      "Find the turning point first. Then put the coordinates of a second point into the equation and solve for a.",
      curve(
        f,
        h,
        half,
        a[0] > 0,
        `It passes through ${ends.map((x) => point(x, f(x))).join(" and ")}, and through ${point(h + half / 2, f(h + half / 2))}.`,
      ),
    );
  },
  (i) => {
    const [[a, half, k], h] = at(drawnCases, i + 15);
    const f = (x: number) => value(a) * (x - h) ** 2 + k;
    const ends = [h - half, h + half];
    return q(
      `The graph shows a parabola. Write its equation as a transformation of y = x². ${FRACTION}`,
      [["a in y = a(x − h)² + k", value(a)], equationField(a, h, k, i)],
      "Read the vertex and put its coordinates into the vertex form. Then use a second point of the graph to find a.",
      curve(
        f,
        h,
        half,
        a[0] > 0,
        `It passes through ${ends.map((x) => point(x, f(x))).join(" and ")}, and through ${point(h + half / 2, f(h + half / 2))}.`,
      ),
    );
  },
  (i) => {
    const [[a, half, k], h] = at(drawnCases, i + 30);
    const f = (x: number) => value(a) * (x - h) ** 2 + k;
    const ends = [h - half, h + half];
    return q(
      `Use the graph of the parabola. Find its axis of symmetry and its ${a[0] > 0 ? "least" : "greatest"} value. Then write its equation as y = a(x − h)² + k. ${FRACTION}`,
      [
        ["The axis of symmetry is x =", h],
        [`${a[0] > 0 ? "Least" : "Greatest"} value of y`, k],
        ["a", value(a)],
      ],
      "The axis of symmetry goes through the turning point. Use one more point with whole-number coordinates to find a.",
      curve(
        f,
        h,
        half,
        a[0] > 0,
        `It passes through ${ends.map((x) => point(x, f(x))).join(" and ")}, and through ${point(h + half / 2, f(h + half / 2))}.`,
      ),
    );
  },
  (i) => {
    const [a, d] = at(reach, i + 3);
    const [h, k] = at(vertices, i + 33);
    const y = (a[0] * d * d) / a[1] + k;
    const s = Math.abs(d);
    return q(
      `A parabola passes through ${point(h - s, y)} and ${point(h + s, y)}. Its ${a[0] > 0 ? "lowest" : "highest"} point has the y-coordinate ${num(k)}. Find the numbers in the equation y = a(x − h)² + k. ${FRACTION}`,
      [
        ["h", h],
        ["k", k],
        ["a", value(a)],
      ],
      "The two points have the same height. The axis of symmetry is halfway between them.",
    );
  },
);

// ---------- 708: solve by graphing ----------

/** [smaller zero, larger zero], with an even distance. */
const zeroPairs = mixed(
  pairs([-7, -5, -4, -3, -1, 0, 2], [4, 6, 2]).map(([p, d]): [number, number] => [p, p + d]),
  8,
);
const wideZeros = mixed(
  pairs([-7, -6, -5, -4, -3, -1, 1, 2], [4, 6]).map(([p, d]): [number, number] => [p, p + d]),
  7,
);
const quadratic = (a: number, p: number, r: number) => [a, -a * (p + r), a * p * r];
const evaluate = (cs: number[], x: number) => cs.reduce((sum, c) => sum * x + c, 0);
const ROOTS = ["No real solution", "One real solution", "Two real solutions"];
const estimates = mixed(pairs([0, 1, -2, 3, -4], [2, 3, 5, 7, 11, 13]), 7).filter(
  ([h, n]) => h * h !== n,
);
const tangents = mixed(pairs([-6, -4, -3, -1, 2, 5, 7], [1, 2, 3]), 5);
/** Text of ax² + bx + c = 0 with some terms on the right side. */
const moved = ([a, b, c]: number[], both: boolean) =>
  both && b !== 0 ? `${poly([a, 0, c])} = ${poly([-b, 0])}` : `${poly([a, b, 0])} = ${num(-c)}`;

const solveByGraphing = rotate(
  (i) => {
    const [p, r] = at(zeroPairs, i);
    const a = i % 3 === 2 ? -1 : 1;
    const cs = quadratic(a, p, r);
    const m = (p + r) / 2;
    const f = (x: number) => evaluate(cs, x);
    return q(
      `Make a table for y = ${poly(cs)}. Use integer x-values from ${num(p - 1)} to ${num(r + 1)}. Plot the points and draw the graph. Use the graph to solve ${poly(cs)} = 0. ${ORDER}`,
      [
        [`y when x = ${num(p - 1)}`, f(p - 1)],
        [`y when x = ${num(m)}`, f(m)],
        ["Smaller solution", p],
        ["Larger solution", r],
      ],
      "Put each x-value into the rule. The solutions are the x-values at which the graph meets the x-axis.",
    );
  },
  (i) => {
    const [h, size] = at(tangents, i);
    const a = Math.floor(i / 3) % 2 ? -1 : 1;
    const kind = i % 3;
    const k = [a * size, 0, -a * size * size][kind];
    const cs = [a, -2 * a * h, a * h * h + k];
    return q(
      `Solve ${moved(cs, i % 2 === 1)} by graphing. Move all the terms to the left side first. Then graph y = ${a === 1 ? "x² + bx + c" : "−x² + bx + c"} with your values of b and c.`,
      [
        ["x-coordinate of the vertex", h],
        ["y-coordinate of the vertex", k],
        ["Number of real solutions", ROOTS[kind], ROOTS],
        ...(kind === 2
          ? ([
              ["Smaller solution", h - size],
              ["Larger solution", h + size],
            ] as Field[])
          : ([
              kind === 1 ? ["The solution", h] : ["y-coordinate of the point at x = 0", cs[2]],
            ] as Field[])),
      ],
      "Find the vertex and the direction of opening. Then count the points at which the graph meets the x-axis.",
    );
  },
  (i) => {
    const [h, n] = at(estimates, i);
    const a = i % 2 ? -1 : 1;
    const cs = [a, -2 * a * h, a * (h * h - n)];
    const root = Math.floor(Math.sqrt(n));
    return q(
      `Make a table for y = ${poly(cs)} with integer x-values. Draw the graph. Use it to estimate the two solutions of ${poly(cs)} = 0. Each solution is between two consecutive integers.`,
      [
        ["y-coordinate of the vertex", -a * n],
        ["The smaller solution is between this integer and the next greater integer", h - root - 1],
        ["The larger solution is between this integer and the next greater integer", h + root],
      ],
      "Look for two consecutive x-values with y-values of different signs. The graph crosses the x-axis between them.",
    );
  },
  (i) => {
    const [p, r] = at(wideZeros, i);
    const a = i % 2 ? -2 : 2;
    const cs = quadratic(a, p, r);
    return q(
      `Solve ${moved(cs, false)} by graphing. Subtract the right side from both sides of the equation. Keep the original coefficient of x². Graph y equal to the new left side. ${ORDER}`,
      [
        ["y-intercept of the graph", cs[2]],
        ["y-coordinate of the vertex", evaluate(cs, (p + r) / 2)],
        ["Smaller solution", p],
        ["Larger solution", r],
      ],
      "Make a table of points for the graph. The solutions are the x-intercepts of the graph.",
    );
  },
);

// ---------- 713: vertex by completing the square ----------

const EXTREMES = ["Maximum", "Minimum"];
const evenSquares = mixed(pairs([-9, -8, -6, -5, -3, 2, 4, 7], [-11, -4, 3, 6, 13]), 11);
const scaledSquares = mixed(pairs([2, -2, 3, -3, -1, 4, -4], [-5, -3, -2, 1, 3, 4]), 11);
const oddSquares = mixed(pairs([-9, -7, -5, -3, -1, 1, 3, 5, 7], [-1, 2, -2, 4]), 7);

const vertexBySquare = rotate(
  (i) => {
    const [h, k] = at(evenSquares, i);
    const a = at([2, -1, 3, -2, 5, -3, 4], i);
    return q(
      `Complete the square to write y = ${poly([a, -2 * a * h, a * h * h + k])} in the form y = a(x − h)² + k. Then find the axis of symmetry and the ${a > 0 ? "minimum" : "maximum"} value of y.`,
      [
        ["Number that completes the square inside the parentheses", h * h],
        ["The axis of symmetry is x =", h],
        [`${a > 0 ? "Minimum" : "Maximum"} value of y`, k],
      ],
      `Factor ${num(a)} out of the first two terms. Take half of the coefficient of x inside the parentheses and square it. Keep the rule equal.`,
    );
  },
  (i) => {
    const [a, h] = at(scaledSquares, i);
    const k = [5, -7, 9, -4, 11, -10, 2, 6][i % 8];
    return q(
      `Complete the square to write y = ${poly([a, -2 * a * h, a * h * h + k])} in the form y = a(x − h)² + k. Then describe the extreme value.`,
      [
        ["Number that completes the square inside the parentheses", h * h],
        ["h", h],
        ["k", k],
        ["The value k is the", EXTREMES[a < 0 ? 0 : 1], EXTREMES],
      ],
      `Factor ${num(a)} out of the first two terms. Complete the square inside the parentheses. Remember that the number you add inside is multiplied by ${num(a)}.`,
    );
  },
  (i) => {
    const [b, a] = at(oddSquares, i);
    const c = [2, 5, -3, 7, -6, 4, -1, 8][i % 8];
    return q(
      `Write f(x) = ${poly([a, a * b, c])} in vertex form. Complete the square. Then find the axis of symmetry and the ${a > 0 ? "minimum" : "maximum"} value. Enter exact values. ${FRACTION}`,
      [
        ["Number that completes the square inside the parentheses", (b * b) / 4],
        ["The axis of symmetry is x =", -b / 2],
        [`${a > 0 ? "Minimum" : "Maximum"} value of f`, c - (a * b * b) / 4],
      ],
      `Factor ${num(a)} out of the first two terms. Half of an odd number is a fraction. Square this fraction. Keep exact fractions in each step.`,
    );
  },
  (i) => {
    const [a, h] = at(scaledSquares, i + 17);
    const c = [3, -8, 12, 7, -5, 10, 1][i % 7];
    return q(
      `Find the ${a < 0 ? "highest" : "lowest"} point of the graph of f(x) = ${poly([a, -2 * a * h, c])}. Factor out the first coefficient. Complete the square.`,
      [
        ["Number that completes the square inside the parentheses", h * h],
        ["x-coordinate of this point", h],
        [`${a > 0 ? "Minimum" : "Maximum"} value of f`, c - a * h * h],
      ],
      "Factor the first coefficient out of the two terms with x only. After you complete the square, move the extra number out of the parentheses with its factor.",
    );
  },
);

// ---------- 741 and 748: price models ----------

const GOODS = [
  ["A museum", "passes", "pass"],
  ["A theater", "tickets", "ticket"],
  ["A shop", "lamps", "lamp"],
  ["A club", "shirts", "shirt"],
  ["A park", "permits", "permit"],
];
const dollars = (n: number) => `$${n.toLocaleString("en-US")}`;
/** [start price, price step, start sales, sales step] */
const priceRows = mixed(
  pairs(
    [
      [18, 3],
      [40, 2],
      [25, 5],
      [80, 4],
      [36, 6],
    ],
    [
      [400, 20],
      [480, 16],
      [150, 5],
      [260, 10],
    ],
  ).map(([[p, m], [s, n]]) => [p, m, s, n]),
  7,
);
const raise = ([who, many]: string[], [p, m, s, n]: number[]) =>
  `${who} sells ${s} ${many} at ${dollars(p)} each. For each ${dollars(m)} increase in the price, it sells ${n} fewer ${many}. Let x be the number of ${dollars(m)} increases.`;
const lower = ([who, many]: string[], [p, m, s, n]: number[]) =>
  `${who} sells ${s} ${many} at ${dollars(p)} each. For each ${dollars(m)} decrease in the price, it sells ${n} more ${many}. Let x be the number of ${dollars(m)} decreases.`;
const modelFields = (
  letter: string,
  priceStep: number,
  salesStep: number,
  cs: number[],
): Field[] => [
  ["Coefficient of x in the rule for the price", priceStep],
  ["Coefficient of x in the rule for the number sold", salesStep],
  [`a in ${letter}(x) = ax² + bx + c`, cs[0]],
  [`b in ${letter}(x) = ax² + bx + c`, cs[1]],
  [`c in ${letter}(x) = ax² + bx + c`, cs[2]],
];
const SIGNED = "A coefficient can be negative.";

const buildModel = rotate(
  (i) => {
    const row = at(priceRows, i);
    const [p, m, s, n] = row;
    return q(
      `${raise(at(GOODS, i), row)} Write a rule for the price and a rule for the number sold. Then write the revenue R(x) in expanded form. Revenue is the price times the number sold. ${SIGNED}`,
      modelFields("R", m, -n, product([m, p], [-n, s])),
      "Start each rule with the present number. Then add or subtract the change for each step. Multiply the two rules.",
    );
  },
  (i) => {
    const row = at(priceRows, i + 6);
    const [p, m, s, n] = row;
    return q(
      `${lower(at(GOODS, i + 2), row)} Write a rule for the price and a rule for the number sold. Then write the revenue R(x) in expanded form. Revenue is the price times the number sold. ${SIGNED}`,
      modelFields("R", -m, n, product([-m, p], [n, s])),
      "One rule goes down when x increases. The other rule goes up. Multiply the two rules and combine like terms.",
    );
  },
  (i) => {
    const row = at(priceRows, i + 11);
    const [p, m, s, n] = row;
    const cost = [6, 10, 12, 8][i % 4];
    const goods = at(GOODS, i + 1);
    return q(
      `${raise(goods, row)} Each ${goods[2]} costs the seller ${dollars(cost)}. The profit is the number sold times the difference between the price and the cost. Write a rule for the price, a rule for the number sold and the profit P(x) in expanded form. ${SIGNED}`,
      modelFields("P", m, -n, product([m, p - cost], [-n, s])),
      "Write the price rule and subtract the cost of one item. Multiply the result by the rule for the number sold.",
    );
  },
  (i) => {
    const row = at(priceRows, i + 16);
    const [p, m, s, n] = row;
    const fixed = [500, 1200, 900, 2000][i % 4];
    return q(
      `${lower(at(GOODS, i + 3), row)} The seller also pays ${dollars(fixed)} for rent. The rent does not change with x. The profit is the revenue minus the rent. Write a rule for the price, a rule for the number sold and the profit P(x) in expanded form. ${SIGNED}`,
      modelFields("P", -m, n, plus(product([-m, p], [n, s]), [-fixed])),
      "Multiply the price rule by the rule for the number sold. Then subtract the rent from the constant term.",
    );
  },
);

/** [price / price step, sales / sales step], with an even positive difference. */
const peaks = mixed(
  pairs([4, 6, 7, 9, 10], [2, 4, 5, 7]).map(([a, x]) => [a, a + 2 * x]),
  7,
);
const steps = mixed(pairs([2, 3, 4, 5], [5, 8, 10, 12, 20]), 7);

const bestPrice = rotate(
  (i) => {
    const [a, b] = at(peaks, i);
    const [m, n] = at(steps, i);
    const goods = at(GOODS, i);
    const x = (b - a) / 2;
    return q(
      `${raise(goods, [a * m, m, b * n, n])} Write the revenue as a quadratic function of x. Find its maximum. Then find the price and the sales at the maximum.`,
      [
        ["Value of x that gives the maximum revenue", x],
        [`Best price for one ${goods[2]}, in dollars`, m * (a + x)],
        [`Number of ${goods[1]} sold at this price`, n * (b - x)],
        ["Maximum revenue, in dollars", m * n * (a + x) * (b - x)],
      ],
      "Multiply the price rule by the rule for the number sold. The parabola opens down, so the maximum is at the vertex.",
    );
  },
  (i) => {
    const [b, a] = at(peaks, i + 4);
    const [m, n] = at(steps, i + 6);
    const goods = at(GOODS, i + 2);
    const x = (a - b) / 2;
    return q(
      `${lower(goods, [a * m, m, b * n, n])} Write the revenue as a quadratic function of x. Find its maximum. Then find the price and the sales at the maximum.`,
      [
        ["Value of x that gives the maximum revenue", x],
        [`Best price for one ${goods[2]}, in dollars`, m * (a - x)],
        [`Number of ${goods[1]} sold at this price`, n * (b + x)],
        ["Maximum revenue, in dollars", m * n * (a - x) * (b + x)],
      ],
      "The price rule goes down and the sales rule goes up. Multiply them. Then find the vertex of the parabola.",
    );
  },
  (i) => {
    const [a, b] = at(peaks, i + 9);
    const [m, n] = at(steps, i + 11);
    const goods = at(GOODS, i + 4);
    const cost = [5, 9, 14, 20][i % 4];
    const x = (b - a) / 2;
    return q(
      `${raise(goods, [a * m + cost, m, b * n, n])} Each ${goods[2]} costs the seller ${dollars(cost)}. The profit is the number sold times the difference between the price and the cost. Find the maximum profit.`,
      [
        ["Value of x that gives the maximum profit", x],
        [`Best price for one ${goods[2]}, in dollars`, m * (a + x) + cost],
        ["Maximum profit, in dollars", m * n * (a + x) * (b - x)],
      ],
      "Subtract the cost of one item from the price rule. Multiply by the rule for the number sold. Then find the vertex.",
    );
  },
  (i) => {
    const [b, a] = at(peaks, i + 13);
    const [m, n] = at(steps, i + 3);
    const goods = at(GOODS, i + 1);
    const cost = [6, 11, 3, 15][i % 4];
    const x = (a - b) / 2;
    const top = m * n * (a - x) * (b + x);
    return q(
      `${lower(goods, [a * m + cost, m, b * n, n])} Each ${goods[2]} costs the seller ${dollars(cost)}. The profit is the number sold times the difference between the price and the cost. The present price is the price at x = 0. Find the maximum profit and compare it with the present profit.`,
      [
        ["Value of x that gives the maximum profit", x],
        [`Best price for one ${goods[2]}, in dollars`, m * (a - x) + cost],
        ["Maximum profit, in dollars", top],
        ["Increase of the profit from x = 0 to the maximum, in dollars", top - m * n * a * b],
      ],
      "Subtract the cost of one item from the price rule. Multiply by the rule for the number sold. Find the vertex. Then compare with the profit at x = 0.",
    );
  },
);

// ---------- 767: quadratic inequalities by graphing ----------

const SIGNS = ["<", "≥", ">", "≤"];
/** The solution set for the zeros p and r. */
const solutionField = (p: number, r: number, up: boolean, sign: string): Field => {
  const [a, b] = [num(p), num(r)];
  const closed = sign === "≥" || sign === "≤";
  const inside = up === (sign === "<" || sign === "≤");
  const sets = [
    `${a} < x < ${b}`,
    `${a} ≤ x ≤ ${b}`,
    `x < ${a} or x > ${b}`,
    `x ≤ ${a} or x ≥ ${b}`,
  ];
  return ["Solution set", sets[(inside ? 0 : 2) + (closed ? 1 : 0)], sets];
};
const SPECIAL = (h: number) => [
  "All real numbers",
  "No real number",
  `Only x = ${num(h)}`,
  `All real numbers except ${num(h)}`,
];
/** Each case has the direction, the height of the vertex and the sign. The answers are balanced. */
const touching: [up: boolean, k: number, sign: number, answer: number][] = [
  [true, 0, 3, 2],
  [true, 4, 0, 1],
  [false, 0, 0, 3],
  [false, -3, 3, 0],
  [false, 0, 1, 2],
  [true, 0, 0, 1],
  [true, 0, 2, 3],
  [true, 5, 2, 0],
  [false, -2, 1, 1],
  [true, 0, 1, 0],
  [false, 0, 1, 2],
  [true, 0, 2, 3],
];

const inequalityByGraph = rotate(
  (i) => {
    const [p, r] = at(zeroPairs, i + 2);
    const a = Math.floor(i / 4) % 2 ? -1 : 1;
    const sign = SIGNS[i % 4];
    const cs = quadratic(a, p, r);
    return q(
      `Solve ${poly(cs)} ${sign} 0 by graphing the left side. Find the zeros of the graph. Then decide which part of the graph gives the solution. ${ORDER}`,
      [["Smaller zero", p], ["Larger zero", r], solutionField(p, r, a > 0, sign)],
      "Sketch the parabola through its zeros. For an inequality with > or ≥, use the part above the x-axis. For < or ≤, use the part below it.",
    );
  },
  (i) => {
    const [h, size] = at(tangents, i + 4);
    const n = size + 1;
    const up = Math.floor(i / 2) % 2 === 0;
    const sign = SIGNS[(i + 1) % 4];
    const left = up ? `${factor(h)}² − ${n * n}` : `${n * n} − ${factor(h)}²`;
    return q(
      `Solve ${left} ${sign} 0 by graphing the left side. Mark the vertex and both x-intercepts. ${ORDER}`,
      [
        ["y-coordinate of the vertex", up ? -n * n : n * n],
        ["Smaller x-intercept", h - n],
        ["Larger x-intercept", h + n],
        solutionField(h - n, h + n, up, sign),
      ],
      "Read the vertex from the rule. Find the x-values at which the squared part is equal to the other number.",
    );
  },
  (i) => {
    const [up, k, sign, answer] = touching[i % 12];
    const h = [-7, 4, -3, 6, 2, -5, 8, -2, 3, 5, -8, 7][i % 12];
    const cs = [up ? 1 : -1, up ? -2 * h : 2 * h, (up ? h * h : -h * h) + k];
    const sets = SPECIAL(h);
    return q(
      `Solve ${poly(cs)} ${SIGNS[sign]} 0 by graphing the left side. Find the vertex. Then compare the graph with the x-axis.`,
      [
        ["x-coordinate of the vertex", h],
        ["y-coordinate of the vertex", k],
        ["Solution set", sets[answer], sets],
      ],
      "Find how many points the graph shares with the x-axis. Check if the graph is above or below the axis on each side of the vertex.",
    );
  },
  (i) => {
    const [p, r] = at(wideZeros, i + 3);
    const up = Math.floor(i / 2) % 2 === 1;
    const cs = quadratic(up ? 1 : -1, p, r);
    const sign = SIGNS[(i + 2) % 4];
    const f = (x: number) => (up ? 1 : -1) * (x - p) * (x - r);
    const [low, high] = [p - 3, r + 2 + (i % 3)];
    const test = (x: number) =>
      ({ "<": f(x) < 0, "≤": f(x) <= 0, ">": f(x) > 0, "≥": f(x) >= 0 })[sign];
    const hits = Array.from({ length: high - low + 1 }, (_, j) => low + j).filter(test).length;
    return q(
      `Draw the graph of f(x) = ${poly(cs)}. Use it to solve f(x) ${sign} 0. Then count the integers in the solution set from x = ${num(low)} to x = ${num(high)}. Include the two ends if they are solutions.`,
      [solutionField(p, r, up, sign), ["Number of integer solutions in this range", hits]],
      "Find the x-intercepts. Mark the part of the graph above or below the x-axis. Check if the intercepts are solutions.",
    );
  },
  (i) => {
    const [p, r] = at(zeroPairs, i + 11);
    const a = Math.floor(i / 4) % 2 ? 1 : -1;
    const sign = SIGNS[(i + 3) % 4];
    const [x2, x1, c] = quadratic(a, p, r);
    const right = c === 0 && x1 !== 0;
    return q(
      `Solve ${right ? `${poly([x2, 0, 0])} ${sign} ${poly([-x1, 0])}` : `${poly([x2, x1, 0])} ${sign} ${num(-c)}`} by graphing. First write the inequality with 0 on the right side. Then graph the left side. ${ORDER}`,
      [
        ["Smaller zero of the graph", p],
        ["Larger zero of the graph", r],
        solutionField(p, r, a > 0, sign),
      ],
      "Move all the terms to the left side. The direction of the inequality sign does not change when you add or subtract.",
    );
  },
);

// ---------- 778: long division ----------

const divisionRows = mixed(pairs([-7, -5, -3, -2, 2, 4, 6], [1, 2, 3]), 8);
const LETTERS = ["x", "t", "n", "y"];
const remainders = [5, -4, 0, 9, -11, 7, 3, 0, -6, 13];
const quadraticDivisors = [
  [1, 1, -2],
  [1, -3, 1],
  [1, 2, 3],
  [1, 0, -4],
  [1, -1, 5],
  [1, 4, 0],
  [2, 1, -1],
];
const slopes = mixed(pairs([2, 3, 4, 5], [-3, -1, 1, 2, 5]), 7).filter(([m, r]) => m !== r);

function firstDivisionStep(top: number[], divisor: number[], v = "x"): Field[] {
  const power = v + POWERS[top.length - 2];
  const firstTerm = "A" + v + POWERS[top.length - divisor.length];
  const coefficient = (top[0] / divisor[0]) * divisor[1];
  return [
    [`Coefficient of ${power} in the first product (${firstTerm} times the divisor)`, coefficient],
    [
      `Coefficient of ${power} after you subtract this product from the dividend`,
      top[1] - coefficient,
    ],
  ];
}

const longDivision = rotate(
  (i) => {
    const [r, a] = at(divisionRows, i);
    const b = [4, -3, 7, -5, 1, -8, 6][i % 7];
    const rest = at(remainders, i);
    const v = at(LETTERS, i);
    const top = plus(product([1, -r], [a, b]), [rest]);
    return q(
      `Use long division to find (${poly(top, v)}) ÷ (${poly([1, -r], v)}). Write the quotient as A${v} + B. If there is no remainder, enter 0 for it.`,
      [...firstDivisionStep(top, [1, -r], v), ["A", a], ["B", b], ["Remainder", rest]],
      "Divide the first term of the dividend by the first term of the divisor. Multiply back and subtract. Then repeat.",
    );
  },
  (i) => {
    const [r, a] = at(divisionRows, i + 5);
    // The product b = a·r removes the square term. The product c = b·r removes the linear term.
    const square = i % 2 === 0;
    const b = square ? a * r : [3, -2, 5, -4][i % 4];
    const c = square ? [2, -5, 4, -3, 6][i % 5] : b * r;
    const rest = at(remainders, i + 3);
    const v = at(LETTERS, i + 1);
    const top = plus(product([1, -r], [a, b, c]), [rest]);
    return q(
      `Use long division to find (${poly(top, v)}) ÷ (${poly([1, -r], v)}). Write the quotient as A${v}² + B${v} + C. If there is no remainder, enter 0 for it.`,
      [...firstDivisionStep(top, [1, -r], v), ["A", a], ["B", b], ["C", c], ["Remainder", rest]],
      `One power of ${v} is missing in the dividend. Write it with the coefficient 0 before you divide. Then subtract like terms in columns.`,
    );
  },
  (i) => {
    const [m, r] = at(slopes, i);
    const a = [3, 2, 1, 4, -2][i % 5];
    const b = [-1, 5, -4, 2, 3, -6, 7][i % 7];
    const rest = at(remainders, i + 6);
    const top = plus(product([m, -r], [a, b]), [rest]);
    return q(
      `Use long division to find (${poly(top)}) ÷ (${poly([m, -r])}). Write the result as Ax + B + R/(${poly([m, -r])}). If there is no remainder, enter 0 for R.`,
      [...firstDivisionStep(top, [m, -r]), ["A", a], ["B", b], ["R", rest]],
      `Divide each first term by ${m}x. Multiply the complete divisor by the result before you subtract.`,
    );
  },
  (i) => {
    const d = at(quadraticDivisors, i);
    const a = [2, 1, 3, -1, 4][i % 5];
    const b = [-3, 5, 1, -2, 4, 2][i % 6];
    const rest = [
      [3, -1],
      [-2, 5],
      [1, 4],
      [0, 7],
      [-4, -3],
      [5, 0],
      [2, -6],
      [-1, 8],
    ][i % 8];
    const top = plus(product(d, [a, b]), rest);
    return q(
      `Use long division to find (${poly(top)}) ÷ (${poly(d)}). Write the quotient as Ax + B and the remainder as Cx + D. Enter 0 for a coefficient that is missing.`,
      [...firstDivisionStep(top, d), ["A", a], ["B", b], ["C", rest[0]], ["D", rest[1]]],
      "Divide by the first term of the divisor. Multiply all the terms of the divisor. Stop when the degree of the rest is less than the degree of the divisor.",
    );
  },
);

// ---------- 798: domain and range of a square root function ----------

const COMPARE = ["≥", "≤", ">", "<"];
const roots = mixed(pairs([2, 3, 4, 5], [-7, 6, 10, -4, 3, -9, 8]), 5);
/** The rule of a square root function. The coefficient of x is b. */
const rootRule = (b: number, c: number, a: number, d: number, up: boolean) => {
  const radicand = b < 0 && c > 0 ? `${c} − ${-b}x` : poly([b, c]);
  const root = `${a === 1 ? "" : a}√(${radicand})`;
  return `${up ? "" : "−"}${root}${tail(d)}`;
};
const rootRange = (label: string, d: number, up: boolean): Field => [
  label,
  `y ${up ? "≥" : "≤"} ${num(d)}`,
  [`y ≥ ${num(d)}`, `y ≤ ${num(d)}`, `y ≥ ${num(-d)}`, `y ≤ ${num(-d)}`],
];

/** One radicand has a positive coefficient of x. The other has a negative coefficient. */
const rootDomain = (seed: number) => {
  const [m, c] = at(roots, seed);
  const [n, e] = at(roots, seed + 9 + Math.floor(seed / 28));
  const up = [seed % 2 === 0, seed % 4 < 2];
  const d = [at([4, -3, 7, -6, 2, -1, 5], seed), at([3, 8, -5, 1, -2, 6], seed)];
  const a = [at([1, 2, 3], seed), at([2, 1, 5, 1], seed)];
  // The function with the negative coefficient is not always the second one.
  const names = Math.floor(seed / 2) % 2 ? ["g", "f"] : ["f", "g"];
  const rules = [rootRule(m, c, a[0], d[0], up[0]), rootRule(-n, e, a[1], d[1], up[1])];
  const fields = [-c / m, e / n].map((end, j): Field[] => [
    [`Domain of ${names[j]}: the end value of x`, end],
    [`Domain of ${names[j]}: the symbol between x and its end value`, j ? "≤" : "≥", COMPARE],
    rootRange(`Range of ${names[j]}`, d[j], up[j]),
  ]);
  const first = names.indexOf("f");
  return q(
    `Find the domain and range of f(x) = ${rules[first]} and g(x) = ${rules[1 - first]} without a graph. Write and solve an inequality for each expression under a root sign. ${FRACTION}`,
    [...fields[first], ...fields[1 - first]],
    "The expression under the root sign must be 0 or more. If you divide by a negative number, reverse the inequality symbol. The square root itself is never negative.",
  );
};

// ---------- 844: holes and vertical asymptotes ----------

/** [hole, zero, asymptote], all different. */
const features = mixed(
  [
    [2, -3, 5],
    [-4, 1, 3],
    [1, 6, -2],
    [-3, 2, -5],
    [5, -1, 2],
    [-1, 4, 6],
    [3, -5, -1],
    [-2, 3, 4],
    [4, 7, 1],
    [-5, -2, 3],
    [6, 2, -3],
    [-6, -1, 2],
    [7, 3, 4],
    [1, -4, -6],
    [-7, 5, -3],
    [2, 8, -1],
  ],
  5,
);
const TYPES = ["A hole", "A vertical asymptote", "No hole and no asymptote"];
const holeY = (h: number, z: number, v: number) => (h - z) / (h - v);
const HOLE_FIELDS = (h: number, z: number, v: number): Field[] => [
  ["x-coordinate of the hole", h],
  ["y-coordinate of the hole", holeY(h, z, v)],
  ["The vertical asymptote is x =", v],
];

const holesOrAsymptotes = rotate(
  (i) => {
    const [h, z, v] = at(features, i);
    const k = [1, 2, 3, -2][i % 4];
    const top = i % 2 ? [factor(h), factor(z)] : [factor(z), factor(h)];
    const bottom = i % 3 ? [factor(v), factor(h)] : [factor(h), factor(v)];
    return q(
      `Look at f(x) = ${k === 1 ? "" : num(k)}${top.join("")}/[${bottom.join("")}]. Two inputs make the denominator 0. Find which input gives a hole and which input gives a vertical asymptote. ${FRACTION}`,
      [
        ["x-coordinate of the hole", h],
        ["y-coordinate of the hole", k * holeY(h, z, v)],
        ["The vertical asymptote is x =", v],
      ],
      "Cancel the common factor. Put the input of the hole into the simplified rule. A factor that stays in the denominator gives an asymptote.",
    );
  },
  (i) => {
    const [h, z, v] = at(features, i + 6);
    return q(
      `Factor the numerator and the denominator of f(x) = (${poly(product([1, -h], [1, -z]))})/(${poly(product([1, -h], [1, -v]))}). Find the hole and the vertical asymptote of the graph. ${FRACTION}`,
      HOLE_FIELDS(h, z, v),
      "Factor each trinomial. Find the values that make the original denominator 0 before you cancel.",
    );
  },
  (i) => {
    const [h, z, v] = at(features, i + 11);
    const double = i % 2 === 0;
    // With "double", the factor of v is also in the numerator, but one copy stays in the denominator.
    const top = double ? `${factor(z)}${factor(v)}${factor(h)}` : `${factor(h)}²${factor(z)}`;
    const bottom = double ? `${factor(v)}²${factor(h)}` : `${factor(h)}${factor(v)}`;
    const asked = [0, 1, 2].map((k) => (k + i) % 3);
    const inputs = [h, v, z];
    return q(
      `Classify three inputs of f(x) = ${top}/[${bottom}]. Compare the number of times that each factor appears in the numerator and in the denominator. ${FRACTION}`,
      [
        ...asked.map((k): Field => [`At x = ${num(inputs[k])}, the graph has`, TYPES[k], TYPES]),
        ["y-coordinate of the hole", double ? holeY(h, z, v) : 0],
      ],
      "Simplify the rule. If a factor is still in the denominator after you cancel, the outputs increase or decrease without bound near that input.",
    );
  },
  (i) => {
    const [h, h2, v] = at(features, i + 3);
    const k = [6, -4, 12, 10, -9][i % 5];
    const [low, high] = [Math.min(h, h2), Math.max(h, h2)];
    const order = [factor(h), factor(v), factor(h2)];
    return q(
      `The graph of f(x) = ${num(k)}${factor(h2)}${factor(h)}/[${[0, 1, 2].map((j) => order[(j + i) % 3]).join("")}] has three excluded inputs. Find the vertical asymptote. Then find the heights of the two holes. ${FRACTION}`,
      [
        ["The vertical asymptote is x =", v],
        ["y-coordinate of the hole with the smaller x-coordinate", k / (low - v)],
        ["y-coordinate of the hole with the larger x-coordinate", k / (high - v)],
      ],
      "Cancel each factor that is in the numerator and in the denominator. Use the simplified rule for the heights.",
    );
  },
);

// ---------- 846: slant asymptotes ----------

const FUNCTIONS = ["f", "g", "h"];
const slantDivisors = mixed(pairs([2, 3, 4], [-5, -3, -1, 1, 3, 5, 7]), 8).filter(
  ([m, r]) => r % m !== 0,
);

const slantAsymptote = rotate(
  (i) => {
    const [r, a] = at(divisionRows, i + 9);
    const b = [5, -4, 7, -1, 3, -6, 2, -9][i % 8];
    const c = [0, 8, -3, 1, 10, 6][i % 6] + (a * r * r + b * r === 0 ? 1 : 0);
    const over = a * r * r + b * r + c === 0 ? 1 : 0;
    return q(
      `Use long division to find the oblique asymptote of f(x) = (${poly([a, b, c + over])})/(${poly([1, -r])}). Write it as y = mx + b.`,
      [
        ["m", a],
        ["b", a * r + b],
      ],
      "Divide the numerator by the denominator. The remainder part goes to 0 when x is far from 0. Use the quotient only.",
    );
  },
  (i) => {
    const [m, r] = at(slantDivisors, i);
    const a = [1, 5, 2, 3, 7][i % 5];
    const b = [6, -5, 4, 1, -2, 3][i % 6];
    const c = [5, 1, 7, -4, 2, 9, -1][i % 7];
    return q(
      `Use long division to find the oblique asymptote of r(x) = (${poly([a, b, c])})/(${poly([m, -r])}). Write it as y = mx + b. Enter exact values. ${FRACTION}`,
      [
        ["m", a / m],
        ["b", (b + (a * r) / m) / m],
      ],
      `Divide ${poly([a, 0, 0])} by ${m}x first. The result can have fractions. Keep exact fractions in the subtraction.`,
    );
  },
  (i) => {
    const d = at(quadraticDivisors, i + 2).map((x, j) => (j === 0 ? 1 : x));
    const a = [2, 1, -3, 4, -1][i % 5];
    const b = [-5, 3, 1, -2, 6, 4][i % 6];
    const rest = [
      [2, 3],
      [-1, 4],
      [3, -2],
      [1, 6],
    ][i % 4];
    return q(
      `Use long division to find the oblique asymptote of f(x) = (${poly(plus(product(d, [a, b]), rest))})/(${poly(d)}). Write it as y = mx + b.`,
      [
        ["m", a],
        ["b", b],
      ],
      "Divide until the degree of the rest is less than 2. The quotient is the line that the graph approaches.",
    );
  },
  (i) => {
    const [r, a] = at(divisionRows, i + 13);
    const b = [3, -7, 4, -2, 6, 1, -5, 8][i % 8];
    const rest = [7, -2, 5, -8, 3][i % 5];
    const slant = `(${poly(plus(product([1, -r], [a, b]), [rest]))})/(${poly([1, -r])})`;
    const others = [
      `(${poly([3 + (i % 4), 0, b])})/(${poly([1, 0, 5 + (i % 3)])})`,
      i % 2
        ? `(${poly([a, 0, 0, 1 + (i % 5)])})/(${poly([1, 2 + (i % 3)])})`
        : `(${poly([a, 1 + (i % 5)])})/(${poly([1, 0, 3 + (i % 4)])})`,
    ];
    const rules = [slant, ...others];
    const order = [0, 1, 2].map((k) => (k + i) % 3);
    return q(
      `Only one of these functions has an oblique asymptote. ${order.map((k, j) => `${FUNCTIONS[j]}(x) = ${rules[k]}.`).join(" ")} Find this function. Then use long division to find its asymptote y = mx + b.`,
      [
        ["Function with an oblique asymptote", FUNCTIONS[order.indexOf(0)], FUNCTIONS],
        ["m", a],
        ["b", b],
      ],
      "Compare the degree of each numerator with the degree of its denominator. For an oblique asymptote, the difference is 1.",
    );
  },
);

// ---------- 847: graphs with oblique asymptotes ----------

/** [zero, zero, vertical asymptote] */
const slantGraphs = mixed(
  [
    [-4, 1, 3],
    [-2, 5, 2],
    [1, 6, -3],
    [-5, -1, 2],
    [-3, 4, 1],
    [2, 7, 4],
    [-6, 3, -2],
    [-1, 2, -4],
    [-7, -2, 1],
    [3, 5, -1],
    [-3, 2, 6],
    [-5, 4, -1],
    [1, 4, 2],
    [-2, 8, 5],
    [-6, -3, 4],
  ],
  4,
);
/** [zero, zero, vertical asymptote] for the questions with one point of the graph */
const slantPoints = [
  [-1, 1, -4],
  [-6, -4, 6],
  [-4, 3, -6],
  [4, 7, 1],
  [-2, 1, -1],
  [-6, 6, 2],
  [-7, 6, 1],
  [-2, 8, 3],
  [3, 5, -2],
  [-7, 8, 6],
  [-1, 3, 2],
  [-1, 5, -6],
  [-8, -2, -7],
  [-3, 7, 4],
  [-4, 4, 3],
];
/** [given zero, other zero, vertical asymptote] */
const slantSides = [
  [-7, 3, 7],
  [5, -6, 8],
  [-8, -5, -6],
  [8, -2, 2],
  [4, 8, -2],
  [4, -4, 7],
  [-3, 5, -4],
  [8, 1, -3],
  [1, 4, -3],
  [1, -7, 3],
  [-6, 4, 2],
  [-2, -7, 4],
  [-3, 4, 7],
  [7, 2, 3],
  [-5, 2, 6],
];
const SIDES = [
  "Right branch above it, left branch below it",
  "Right branch below it, left branch above it",
  "Both branches above it",
  "Both branches below it",
];
const side = (rest: number) => SIDES[rest > 0 ? 0 : 1];

const slantAnalysis = rotate(
  (i) => {
    const [p, r, v] = at(slantPoints, i);
    const cs = quadratic(1, p, r);
    const x = v + [1, -1, 2, -2][i % 4];
    return q(
      `Analyze f(x) = (${poly(cs)})/(${poly([1, -v])}) before you draw its graph. Find the zeros, the vertical asymptote and the oblique asymptote y = x + b. Then find one point of the graph. ${ORDER} ${FRACTION}`,
      [
        ["Smaller zero", p],
        ["Larger zero", r],
        ["The vertical asymptote is x =", v],
        ["b", v + cs[1]],
        [`f(${num(x)})`, evaluate(cs, x) / (x - v) + 0],
      ],
      "Factor the numerator to find the zeros. Set the denominator equal to 0. Then divide to find the line.",
    );
  },
  (i) => {
    const [p, , v] = at(slantGraphs, i + 4);
    const none = i % 2 === 1;
    // A perfect square touches the axis one time. x² plus a positive number has no zero.
    const cs = none ? [1, 0, [4, 9, 6, 12, 3, 16, 10][i % 7]] : [1, -2 * p, p * p];
    // The sum with 0 prevents a key of −0.
    const f = (x: number) => evaluate(cs, x) / (x - v) + 0;
    const [left, right] = [v - 1 - (i % 2), v + 1 + (i % 3)];
    const zero = none ? 2 + (i % 4) : p;
    return q(
      `Analyze f(x) = (${poly(cs)})/(${poly([1, -v])}). Find the x-intercepts and the asymptotes. Then find one point on each branch. ${FRACTION}`,
      [
        choice(
          "x-intercepts",
          none ? "No x-intercept" : `Only x = ${num(zero)}`,
          none ? `Only x = ${num(zero)}` : "No x-intercept",
          `Only x = ${num(zero === 0 ? v : -zero)}`,
          zero === 0
            ? `x = 0 and x = ${num(v)}`
            : `x = ${num(-Math.abs(zero))} and x = ${Math.abs(zero)}`,
        ),
        ["The vertical asymptote is x =", v],
        ["y-intercept of the oblique asymptote", v + cs[1]],
        [`f(${num(left)})`, f(left)],
        [`f(${num(right)})`, f(right)],
      ],
      "The graph meets the x-axis only where the numerator is 0. Use the quotient of the division for the oblique asymptote.",
    );
  },
  (i) => {
    const [p, r, v] = at(slantSides, i);
    const cs = quadratic(1, p, r);
    const x = v + [-1, 1, -2, 2][i % 4];
    return q(
      `Analyze f(x) = (${poly(cs)})/(${poly([1, -v])}). One zero is x = ${num(p)}. Find the other zero, the vertical asymptote and the oblique asymptote y = x + b. Then find on which side of this line each branch lies. ${FRACTION}`,
      [
        ["The other zero", r],
        ["The vertical asymptote is x =", v],
        ["b", v + cs[1]],
        [`f(${num(x)})`, evaluate(cs, x) / (x - v) + 0],
        [
          "Position of the graph compared with the oblique asymptote",
          side((v - p) * (v - r)),
          SIDES,
        ],
      ],
      "Factor the numerator. For the last answer, use the sign of the remainder divided by the denominator on each side.",
    );
  },
  (i) => {
    const [p, r, v] = at(slantGraphs, i + 9);
    const cs = quadratic(1, p, r);
    // The sum with 0 prevents a key of −0.
    const f = (x: number) => evaluate(cs, x) / (x - v) + 0;
    const [left, right] = [v - 1 - (i % 3), v + 1 + (i % 2)];
    return q(
      `You draw the graph of f(x) = (${poly(cs)})/(${poly([1, -v])}). Find the zeros and the two asymptotes. Plot the point at x = ${num(i % 2 ? left : right)}. Then compare the graph with the oblique asymptote. ${ORDER} ${FRACTION}`,
      [
        ["Smaller zero", p],
        ["Larger zero", r],
        ["The vertical asymptote is x =", v],
        [`f(${num(i % 2 ? left : right)})`, f(i % 2 ? left : right)],
        ["y-intercept of the oblique asymptote", v - p - r],
        [
          "Position of the graph compared with the oblique asymptote",
          side((v - p) * (v - r)),
          SIDES,
        ],
      ],
      "Find the height of the function and the height of the line at the same input. Do this on the left and on the right of the vertical asymptote.",
    );
  },
);

// ---------- 851: combined variation ----------

/** [name of the result, name of the direct variable, name of the inverse variable] */
const TRIPLES = [
  ["a", "b", "c"],
  ["x", "z", "y"],
  ["p", "r", "q"],
  ["w", "v", "u"],
  ["m", "t", "n"],
  ["y", "x", "w"],
];
const varies = ([a, b, c]: string[], i: number) =>
  i % 2
    ? `${a} varies inversely as ${c} and directly as ${b}`
    : `${a} varies directly as ${b} and inversely as ${c}`;
const formField = ([a, b, c]: string[], i: number): Field => {
  const alphabetical = [b, c].sort().join("");
  return placed(
    "Equation with the constant k",
    i,
    `${a} = k${b}/${c}`,
    `${a} = k${c}/${b}`,
    `${a} = k${alphabetical}`,
    `${a} = k/(${alphabetical})`,
  );
};
/** [k, first b, first c, second b, second c] */
const combined = mixed(
  [
    [6, 4, 3, -5, 2],
    [-4, 6, 8, 9, 3],
    [10, 3, 5, 7, -4],
    [2, 9, 6, -8, 5],
    [-3, 8, 4, 10, 6],
    [12, 5, -10, 3, 8],
    [5, -6, 3, 4, 10],
    [-8, 7, 2, -3, 6],
    [9, 2, 6, 11, 3],
    [4, 10, -8, 6, 9],
    [-6, -5, 10, 7, 4],
    [15, 4, 6, -2, 5],
    [8, 3, 12, 5, -6],
  ],
  5,
);
const scalings = mixed(pairs([2, 3, 4, 5, 6], [2, 3, 5, 8]), 7).filter(([x, y]) => x !== y);
const known = (names: string[], numbers: number[]) =>
  names
    .map((name, j) => `${name} = ${num(numbers[j])}`)
    .join(", ")
    .replace(/, ([^,]*)$/, " and $1");
/** The two known values in the same order as the variables in the sentence of "varies". */
const inOrder = ([, b, c]: string[], x: number, y: number, i: number) =>
  i % 2 ? known([c, b], [y, x]) : known([b, c], [x, y]);

const combinedVariation = rotate(
  (i) => {
    const names = at(TRIPLES, i);
    const [k, b, c, b2, c2] = at(combined, i);
    return q(
      `${varies(names, i)}. When ${inOrder(names, b, c, i)}, ${names[0]} = ${num((k * b) / c)}. Find ${names[0]} when ${inOrder(names, b2, c2, i)}. ${FRACTION}`,
      [formField(names, i), ["k", k], [names[0], (k * b2) / c2]],
      "Write one equation with k for the two relations. Use the first set of values to find k.",
    );
  },
  (i) => {
    const names = at(TRIPLES, i + 2);
    const [k, b, c, b2, c2] = at(combined, i + 4);
    const finds = i % 2;
    const a2 = [5, 10, -4, 16, 9, -20][i % 6];
    const given = finds ? [a2, b2] : [a2, c2];
    const key = finds ? (k * b2) / a2 : (a2 * c2) / k;
    return q(
      `${varies(names, i + 1)}. When ${inOrder(names, b, c, i + 1)}, ${names[0]} = ${num((k * b) / c)}. Find ${names[finds ? 2 : 1]} when ${known([names[0], names[finds ? 1 : 2]], given)}. ${FRACTION}`,
      [
        ["Constant of variation k", k],
        [names[finds ? 2 : 1], key],
      ],
      "Find k from the first set of values. Then put k and the new values into the same equation and solve for the unknown.",
    );
  },
  (i) => {
    const names = at(TRIPLES, i + 4);
    const [x, y] = at(scalings, i);
    const kind = i % 3;
    const factorKey = [x / y, x * y, 1 / (x * y)][kind];
    const text = [
      `${names[1]} is multiplied by ${x} and ${names[2]} is multiplied by ${y}`,
      `${names[1]} is multiplied by ${x} and ${names[2]} is divided by ${y}`,
      `${names[1]} is divided by ${x} and ${names[2]} is multiplied by ${y}`,
    ][kind];
    const start = 30 * x;
    return q(
      `${varies(names, i)}. At first, ${names[0]} = ${start}. Then ${text}. Find how ${names[0]} changes. ${FRACTION}`,
      [
        formField(names, i),
        [`Number by which ${names[0]} is multiplied`, factorKey],
        [`New value of ${names[0]}`, start * factorKey],
      ],
      `Write the equation with k. Then replace ${names[1]} and ${names[2]} with their new values. Compare the new expression with the first one.`,
    );
  },
  (i) => {
    const row = Math.floor(i / 3);
    if (i % 3 === 0) {
      const [v, t, p] = at(
        [
          [15, 300, 1],
          [12, 280, 2],
          [20, 320, 3],
          [9, 270, 4],
          [18, 360, 2],
        ],
        row,
      );
      const [t2, p2] = at(
        [
          [350, 2],
          [350, 5],
          [400, 5],
          [330, 2],
          [300, 3],
        ],
        row,
      );
      return q(
        `The volume V of a gas varies directly as its temperature T and inversely as its pressure P. A gas has a volume of ${v} L at a temperature of ${t} K and a pressure of ${p} atm. Find the constant k in V = kT/P. Then find the volume at ${t2} K and ${p2} atm. ${FRACTION}`,
        [
          ["Constant k", (v * p) / t],
          ["New volume, in liters", (v * p * t2) / (t * p2)],
        ],
        "Put the first volume, temperature and pressure into the equation. Solve for k before you use the new values.",
      );
    }
    if (i % 3 === 1) {
      const [r, l, a] = at(
        [
          [6, 30, 2],
          [9, 45, 5],
          [4, 50, 3],
          [8, 20, 4],
          [5, 25, 6],
        ],
        row,
      );
      const [l2, r2] = at(
        [
          [40, 4],
          [60, 3],
          [75, 6],
          [35, 7],
          [90, 9],
        ],
        row,
      );
      return q(
        `The resistance R of a wire varies directly as its length L and inversely as its cross-sectional area A. A wire with a length of ${l} m and an area of ${a} mm² has a resistance of ${r} ohms. Another wire of the same material has a length of ${l2} m and a resistance of ${r2} ohms. Find its area. ${FRACTION}`,
        [
          ["Constant k in R = kL/A", (r * a) / l],
          ["Area of the second wire, in mm²", (r * a * l2) / (l * r2)],
        ],
        "Find k with the first wire. The unknown area is in the denominator, so multiply both sides by it.",
      );
    }
    const [d, w, t] = at(
      [
        [120, 6, 4],
        [150, 5, 6],
        [240, 8, 5],
        [180, 9, 4],
        [200, 4, 10],
      ],
      row,
    );
    const [d2, t2] = at(
      [
        [400, 8],
        [360, 8],
        [360, 10],
        [420, 12],
        [540, 9],
      ],
      row,
    );
    return q(
      `The number of workers W for a road varies directly as the length D of the road and inversely as the time T. For ${d} m of road in ${t} days, a company needs ${w} workers. Find the constant k in W = kD/T. Then find the number of workers for ${d2} m in ${t2} days. ${FRACTION}`,
      [
        ["Constant k", (w * t) / d],
        ["Number of workers from the model", (w * t * d2) / (d * t2)],
      ],
      "Write the equation with the first set of numbers. Solve for k. Then use the same k for the second road.",
    );
  },
);

// ---------- 852: direct variation ----------

const DIRECT = [
  ["x", "y"],
  ["y", "x"],
  ["p", "t"],
  ["m", "n"],
  ["r", "s"],
];
/** [output, input, new input] for a direct variation. */
const directRows = mixed(pairs([11, -14, 6, 35, -9, 20], [-3, 4, 8]), 7);
const EARNINGS = [
  ["The pay P of a worker varies directly as the number of hours h", "pay", "hours", "dollars"],
  ["The mass M of a cable varies directly as its length L", "mass", "meters", "grams"],
  ["The cost C of fuel varies directly as the volume V", "cost", "liters", "dollars"],
  ["The stretch S of a spring varies directly as the force F", "stretch", "newtons", "millimeters"],
];
const workRates = mixed(pairs([12, 15, 18, 8, 25], [6, 9, 14, 20]), 7);
const NOT_DIRECT = [
  ["y = 4/x", "xy = −6", "y = 5x − 2"],
  ["y = 3x + 1", "y = 7/x", "x + y = 9"],
  ["xy = 12", "y = x² + x", "y = −2/x"],
];
const TABLES = ["Table P", "Table Q", "Table R"];
const tableRows = mixed(pairs([3, -4, 2.5, 6, -1.5], [2, 3, 4]), 7);

const directVariation = rotate(
  (i) => {
    const [out, input] = at(DIRECT, i);
    const [a, b] = at(directRows, i);
    const next = [8, 12, -6, 5, 10, -9, 16][i % 7];
    return q(
      `${out} varies directly as ${input}. When ${input} = ${num(b)}, ${out} = ${num(a)}. Find ${out} when ${input} = ${num(next)}. ${FRACTION}`,
      [
        [`Constant k in ${out} = k${input}`, a / b],
        [`${out} when ${input} = ${num(next)}`, (a * next) / b],
      ],
      "Divide the two known values to find k. Check which variable is the output.",
    );
  },
  (i) => {
    const [out, input] = at(DIRECT, i + 2);
    const [a, b] = at(directRows, i + 8);
    const goal = [540, 9, -12, 45, 28, -30, 7][i % 7];
    return q(
      `${out} varies directly as ${input}. When ${input} = ${num(b)}, ${out} = ${num(a)}. Find ${input} when ${out} = ${num(goal)}. ${FRACTION}`,
      [
        [`Constant k in ${out} = k${input}`, a / b],
        [`${input} when ${out} = ${num(goal)}`, (goal * b) / a],
      ],
      "Find k first. Then put the new output into the equation and solve for the input.",
    );
  },
  (i) => {
    const [text, output, unit, outUnit] = at(EARNINGS, i);
    const [rate, n] = at(workRates, i);
    const more = n + [3, 6, 10][i % 3];
    const total = rate * [30, 24, 50, 42][i % 4];
    return q(
      `${text}. For ${n} ${unit}, the ${output} is ${rate * n} ${outUnit}. Find the constant of variation. Then use it for two other cases.`,
      [
        [`Constant of variation, in ${outUnit} for each ${unit.slice(0, -1)}`, rate],
        [`The ${output} for ${more} ${unit}, in ${outUnit}`, rate * more],
        [
          `Number of ${unit} for a ${output} of ${total.toLocaleString("en-US")} ${outUnit}`,
          total / rate,
        ],
      ],
      `Divide the ${output} by the number of ${unit}. The same constant is correct for each case.`,
    );
  },
  (i) => {
    const wrong = at(NOT_DIRECT, i);
    const [t, b] = at(mixed(pairs([5, -7, 9, 11], [2, 3, 4]), 5), i);
    const correct = [
      `${b}y = ${num(t)}x`,
      `y/x = ${num(t / b === Math.round(t / b) ? t / b : t)}`,
      `y − ${b}x = 0`,
      `y + ${Math.abs(t)}x = 0`,
    ][i % 4];
    const k = [t / b, t / b === Math.round(t / b) ? t / b : t, b, -Math.abs(t)][i % 4];
    const x = [6, -4, 10, 12][Math.floor(i / 2) % 4];
    return q(
      `One of these equations shows that y varies directly as x: ${mixed([...wrong, correct], i % 2 ? 1 : 3).join("; ")}. Find this equation and write it as y = kx. ${FRACTION}`,
      [
        placed("Equation that shows direct variation", i, correct, ...wrong),
        ["Constant of variation k", k],
        [`y when x = ${num(x)}`, k * x],
      ],
      "Solve each equation for y. In a direct variation, y is a constant times x, and no number is added.",
    );
  },
  (i) => {
    const [k, start] = at(tableRows, i);
    const xs = [start, start + 2, start + 5];
    const row = (f: (x: number) => number) => xs.map((x) => point(x, round(f(x), 4))).join(", ");
    const size = xs[0] * xs[1] * xs[2];
    const texts = [row((x) => k * x), row((x) => k * x + (i % 2 ? 4 : -3)), row((x) => size / x)];
    const order = [0, 1, 2].map((j) => (j + i) % 3);
    const next = start + 9;
    return q(
      `Each table gives three pairs (x, y). ${order.map((j, n) => `${TABLES[n]}: ${texts[j]}.`).join(" ")} In only one table, y varies directly as x. Find this table. Then find the constant k and one more value of y for this table.`,
      [
        ["Table that shows direct variation", TABLES[order.indexOf(0)], TABLES],
        ["Constant of variation k", k],
        [`y when x = ${next}`, k * next],
      ],
      "Find y divided by x for each pair. In a direct variation, this quotient is the same for all the pairs.",
    );
  },
);

const skill = (name: string, make: SkillQuestions["make"]): SkillQuestions => ({
  id: `math.us-hs.skill.${name}`,
  make,
});

export const b18: SkillQuestions[] = [
  skill("apply-the-conditional-product-rule", conditionalProduct),
  skill("find-probabilities-of-independent-and-dependent-events", independentOrDependent),
  skill("multiply-independent-event-probabilities", independentProduct),
  skill("calculate-expected-value-to-evaluate-outcomes-of-random-proc", expectedValue),
  skill("describe-how-the-graph-of-a-quadratic-relates-to-y-x-based-o", compareParent),
  skill("write-quadratic-equations-given-a-graph-using-transformation", writeEquation),
  skill("solve-quadratic-equations-by-finding-x-intercepts-of-the-rel", solveByGraphing),
  skill("connect-completing-the-square-to-vertex-form", vertexBySquare),
  skill("build-and-simplify-a-quadratic-profit-model-from-context", buildModel),
  skill("find-and-interpret-the-maximum-of-a-quadratic-profit-model", bestPrice),
  skill("solve-quadratic-inequalities-in-one-variable-by-graphing", inequalityByGraph),
  skill("divide-polynomials-by-using-long-division", longDivision),
  skill("find-domain-and-range-of-a-square-root-function-algebraically", rootDomain),
  skill("distinguish-holes-from-vertical-asymptotes", holesOrAsymptotes),
  skill("find-slant-asymptotes-by-long-division", slantAsymptote),
  skill("graph-and-analyze-rational-functions-with-oblique-asymptotes", slantAnalysis),
  skill("identify-and-solve-combined-variation", combinedVariation),
  skill("identify-and-solve-direct-variation", directVariation),
];
