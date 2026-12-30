import { choice, q, round, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
/** Puts a list in a mixed order. The step must have no common factor with the length. */
const mixed = <T>(list: readonly T[], step: number) =>
  list.map((_, i) => list[(i * step) % list.length]);
const pairs = <A, B>(as: readonly A[], bs: readonly B[]) =>
  as.flatMap((a) => bs.map((b): [A, B] => [a, b]));
const num = (x: number) => String(x).replace("-", "−");
const range = (n: number, start = 0) => Array.from({ length: n }, (_, i) => start + i);
const choose2 = (n: number) => (n * (n - 1)) / 2;
const list = (names: readonly (string | number)[], word = "and") =>
  names.length === 1
    ? String(names[0])
    : `${names.slice(0, -1).join(", ")} ${word} ${names[names.length - 1]}`;
/** A sum such as 3x − 2. A coefficient of 1 is not shown. */
const sum = (...terms: [coefficient: number, name: string][]) =>
  terms
    .filter(([c]) => c !== 0)
    .map(([c, name], i) => {
      const size = Math.abs(c) === 1 && name ? name : `${num(Math.abs(c))}${name}`;
      return i === 0 ? (c < 0 ? "−" : "") + size : (c < 0 ? " − " : " + ") + size;
    })
    .join("");
const line = (a: number, v: string, b: number) => sum([a, v], [b, ""]);
const pick = (label: string, correct: string, options: readonly string[]): Field => [
  label,
  correct,
  [...options],
];
/** A small repeatable number source. The same seed always gives the same numbers. */
const source = (seed: number) => {
  let state = (seed * 7919 + 104729) % 2147483647;
  const below = (n: number) => {
    state = (state * 48271) % 2147483647;
    return Math.floor((state / 2147483647) * n);
  };
  const shuffle = <T>(items: readonly T[]) => {
    const out = [...items];
    for (let i = out.length - 1; i > 0; i--) {
      const j = below(i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  return { below, shuffle, one: <T>(items: readonly T[]) => items[below(items.length)] };
};
type Source = ReturnType<typeof source>;
const permutations = <T>(items: readonly T[]): T[][] =>
  items.length < 2
    ? [[...items]]
    : items.flatMap((x, i) =>
        permutations([...items.slice(0, i), ...items.slice(i + 1)]).map((rest) => [x, ...rest]),
      );
const ORDERS = permutations([0, 1, 2, 3, 4]);

type Clue = { text: string; test: (place: number[]) => boolean };
/** Selects clues until only one order of the five names agrees. Then removes each clue that is not necessary. */
const orderPuzzle = (
  r: Source,
  names: readonly string[],
  clues: (a: string, b: string, c: string, i: number, j: number, k: number) => Clue[],
) => {
  const place = r.one(ORDERS);
  const agree = (set: Clue[]) => ORDERS.filter((o) => set.every((c) => c.test(o))).length;
  const used: Clue[] = [];
  while (agree(used) > 1) {
    const [i, j, k] = r.shuffle([0, 1, 2, 3, 4]);
    const next = r.one(clues(names[i], names[j], names[k], i, j, k));
    if (next.test(place) && agree([...used, next]) < agree(used)) used.push(next);
  }
  for (const c of [...used]) {
    const rest = used.filter((x) => x !== c);
    if (agree(rest) === 1) used.splice(used.indexOf(c), 1);
  }
  return { place: place.map((p) => p + 1), clues: used.map((c) => c.text) };
};

// ---------- 410: construct a model ----------

const twoLines = mixed(pairs([6, 7, 8, 9, 10], pairs([2, 3], [0, 1])), 7);
const oneLongLine = mixed(
  range(5, 4).flatMap((n) => range(n - 3, 3).map((m) => [n, m])),
  4,
);
const sheaves = mixed(pairs([2, 3, 4, 5, 6], [2, 3, 4]), 4);
const FOUR_LINES = [
  [1, 2, 3],
  [1, 4, 5],
  [2, 4, 6],
  [3, 5, 6],
];
const SEVEN_LINES = [
  [1, 2, 3],
  [1, 4, 5],
  [1, 6, 7],
  [2, 4, 6],
  [2, 5, 7],
  [3, 4, 7],
  [3, 5, 6],
];

const constructModel = rotate(
  (i) => {
    const [n, [least, shared]] = at(twoLines, i);
    return q(
      `Draw a model for these axioms. Axiom 1: There are exactly ${n} points. Axiom 2: There are exactly two lines, p and q. Axiom 3: Each point is on at least one line. Axiom 4: Each line contains at least ${least} points. Axiom 5: ${shared ? "Exactly one point is on both lines" : "No point is on both lines"}. Put as many points as possible on line p.`,
      [
        ["Number of points on line p", n - least + shared],
        ["Number of points on line q", least],
        ["Number of points on line p that are not on line q", n - least],
      ],
      "Give line q the smallest number of points that Axiom 4 permits. Then use Axioms 3 and 5 to put the other points.",
    );
  },
  (i) => {
    const [n, m] = at(oneLongLine, i);
    return q(
      `Make a model with ${n} points. Name the points 1 to ${n}. Axiom 1: Line p contains exactly the points 1 to ${m}. Axiom 2: Each two points are together on exactly one line. Axiom 3: Each line other than p contains exactly 2 points. List all lines of your model. Then count.`,
      [
        ["Number of lines in the model, with line p", 1 + choose2(n) - choose2(m)],
        ["Number of lines through point 1", 1 + n - m],
        [`Number of lines through point ${n}`, n - 1],
      ],
      `List the pairs of points that are not together on line p. Each of these pairs needs its own line.`,
    );
  },
  (i) => {
    const r = source(4100 + i);
    const seven = i % 2 === 1;
    const n = seven ? 7 : 6;
    const names = r.shuffle(range(n, 1));
    const lines = r
      .shuffle(seven ? SEVEN_LINES : FOUR_LINES)
      .map((l) => l.map((p) => names[p - 1]).sort((a, b) => a - b));
    const [last, ...given] = lines;
    return q(
      `Complete a model for these axioms. Axiom 1: There are exactly ${n} points, 1 to ${n}. Axiom 2: There are exactly ${lines.length} lines. Axiom 3: Each line contains exactly 3 points. Axiom 4: ${seven ? "Each two points are together on exactly one line" : "Each two lines share exactly one point"}. The model already has these lines: ${given.map((l) => `{${l.join(", ")}}`).join(", ")}. Find the last line.`,
      [
        ["Smallest point number on the last line", last[0]],
        ["Middle point number on the last line", last[1]],
        ["Largest point number on the last line", last[2]],
      ],
      seven
        ? "Choose one point. List the points that already share a line with it. Find the points that it does not meet."
        : "Count how many given lines contain each point. The last line must share exactly one point with each given line.",
    );
  },
  (i) => {
    const [k, s] = at(sheaves, i);
    return q(
      `Draw a model for these axioms. Axiom 1: There are exactly ${k * s + 1} points. Axiom 2: There are exactly ${k} lines. Axiom 3: Point C is on all the lines. Axiom 4: Each other point is on exactly one line. Axiom 5: All lines contain the same number of points.`,
      [
        ["Number of points on each line, with point C", s + 1],
        ["Number of pairs of points that are not together on a line", choose2(k) * s * s],
        ["Number of new points that you need if you add one more line of the same type", s],
      ],
      "Draw C first. Draw the lines through C. Then divide the other points equally between the lines.",
    );
  },
);

// ---------- 411: supported conclusions ----------

const PLAYERS = [
  ["Kylie", "Marie", "Kelsey", "Nora"],
  ["Omar", "Lena", "Paul", "Ruth"],
  ["Iris", "Sam", "Dana", "Hugo"],
  ["Tess", "Ravi", "Mona", "Eli"],
  ["Joel", "Wendy", "Cora", "Abe"],
];
const TEAM = ["Red team", "Yellow team", "The facts do not decide"];
const RUNNERS = [
  ["Ana", "Ben", "Cara", "Dev", "Eva"],
  ["Finn", "Gia", "Hal", "Ida", "Jon"],
  ["Kai", "Lola", "Max", "Nia", "Otto"],
];
const orderClues = (a: string, b: string, _c: string, i: number, j: number): Clue[] => [
  { text: `${a} finishes before ${b}.`, test: (p) => p[i] < p[j] },
  { text: `${b} finishes directly after ${a}.`, test: (p) => p[j] === p[i] + 1 },
  {
    text: `Exactly one runner finishes between ${a} and ${b}.`,
    test: (p) => Math.abs(p[i] - p[j]) === 2,
  },
  { text: `${a} does not finish first.`, test: (p) => p[i] !== 0 },
  { text: `${a} does not finish last.`, test: (p) => p[i] !== 4 },
];
const groups = [
  ["table", "tables", "guests"],
  ["van", "vans", "passengers"],
  ["team", "teams", "players"],
];

const supportedConclusion = rotate(
  (i) => {
    const [a, b, c, d] = at(PLAYERS, i);
    const size = 5 + (i % 4);
    const aRed = i % 4 < 2;
    const redWins = (i >> 1) % 3 !== 1;
    const win = 32 + ((i * 7) % 19);
    const lose = win - 3 - ((i * 5) % 8);
    const own = 5 + ((i * 3) % 8);
    const number = (aRed ? 1 : size + 1) + ((i * 2) % size);
    const team = (red: boolean) => TEAM[red ? 0 : 1];
    // In some forms, no fact tells the team of the second player.
    const loose = [3, 9, 14].includes(i);
    const last = [
      { text: `${d} scores 4 points.`, team: TEAM[2] },
      { text: `${d} and ${b} are on the same team.`, team: team(!aRed) },
      { text: `${d} and ${c} are on opposing teams.`, team: team(!redWins) },
    ][i % 3];
    return q(
      `The red team wears the numbers 1 to ${size}. The yellow team wears the numbers ${size + 1} to ${2 * size}. The ${redWins ? "red" : "yellow"} team wins ${win} to ${lose}. ${a} wears number ${number} and scores ${own} points. ${loose ? `${b} scores 6 points.` : `${b} and ${a} are on opposing teams.`} The team of ${c} wins. ${last.text} Use only these facts.`,
      [
        pick(`Team of ${b}`, loose ? TEAM[2] : team(!aRed), TEAM),
        pick(`Team of ${d}`, last.team, TEAM),
        [
          `Points that the other players on the team of ${a} score together`,
          (aRed === redWins ? win : lose) - own,
        ],
      ],
      `Use the number to find the team of ${a} first. Accept a conclusion only if it is true in every case that fits the facts.`,
    );
  },
  (i) => {
    const n = 4 + ((i * 3) % 8);
    const times = i < 8 ? 1 : 2;
    return q(
      `A chess club has ${n} players. Rule 1: Each two players play exactly ${times === 1 ? "one game" : "two games"} against each other. Rule 2: The winner of a game gets 2 points and the loser gets 0 points. Rule 3: In a draw, each player gets 1 point. Make conclusions about the complete tournament.`,
      [
        ["Total number of games", times * choose2(n)],
        ["Total number of points that all players get together", 2 * times * choose2(n)],
        ["Greatest number of points that one player can get", 2 * times * (n - 1)],
      ],
      "Find how many games one player plays. Count each game only one time. Then compare the points in a win and in a draw.",
    );
  },
  (i) => {
    const names = at(RUNNERS, i);
    const { place, clues } = orderPuzzle(source(4110 + i), names, orderClues);
    return q(
      `Five runners finish a race in places 1 to 5. No two runners have the same place. The runners are ${list(names)}. Facts: ${clues.join(" ")} Find the place of each runner.`,
      names.map((name, k): Field => [`Place of ${name}`, place[k]]),
      "Draw five places in a row. Start with the fact that leaves the fewest possibilities. Remove each order that does not fit a fact.",
    );
  },
  (i) => {
    const [one, many, people] = at(groups, i);
    const high = 5 + (i % 5);
    const low = 2 + (i % 3);
    const total = 38 + ((i * 11) % 47);
    return q(
      `Rule 1: Each ${one} has at most ${high} ${people}. Rule 2: Each ${one} has at least ${low} ${people}. Fact: There are ${total} ${people}, and each of them belongs to one ${one}. Which numbers of ${many} are possible? Give the smallest number and the largest number.`,
      [
        [`Smallest possible number of ${many}`, Math.ceil(total / high)],
        [`Largest possible number of ${many}`, Math.floor(total / low)],
      ],
      `Use Rule 1 for the smallest number and Rule 2 for the largest number. The number of ${many} must be a whole number. Check that all ${people} have a place.`,
    );
  },
);

// ---------- 412: synthetic or analytic geometry ----------

const TYPES = ["Analytic geometry", "Synthetic geometry", "The facts do not decide"];
const METHODS: string[][] = [
  [
    "uses a given formula to find the distance between two points on a graph",
    "puts a rectangle on a coordinate plane and compares the diagonals with the corner coordinates",
    "writes an equation for each of two lines and solves them to find the common point",
    "uses the points (2, 1) and (2, 8) to find the length of a side",
    "finds the slopes of two sides from their endpoints to show that the sides are parallel",
    "adds the x-coordinates of two endpoints and divides by 2 to find the middle of a segment",
    "gives each corner of a blueprint an ordered pair and calculates the wall lengths",
    "puts one corner of a triangle at (0, 0) and uses algebra to prove a statement",
    "checks that the coordinates of a point make the equation of a circle true",
    "subtracts the y-coordinates of the ends of a vertical side",
  ],
  [
    "uses a compass to copy a segment",
    "uses the fact that opposite sides of a rectangle are equal to find a side of 9 cm",
    "uses the fact that all sides of a square are equal to find a side of 6 units",
    "starts with axioms about points and lines and proves a statement without coordinates",
    "uses equal radii of a circle to show that two segments have the same length",
    "uses the fact that the angles of a triangle have a sum of 180° to find an angle",
    "constructs a perpendicular line with a compass and a straightedge",
    "shows that two angles are equal because the triangle has two equal sides",
    "uses the given lengths AB = 5 and BC = 5 and a property of triangles, without coordinates",
    "uses the fact that the diagonals of a rectangle are equal to find a length of 13 m",
  ],
  [
    "draws a square on grid paper and says that each side is 6 units long, but gives no reason",
    "says that a triangle has two equal sides, but does not show a method",
    "shows a picture of a rectangle on a grid and writes only the answer 24",
    "says that two lines are parallel, but does not say how to prove it",
    "writes that a side is 7 units long, but does not show any step",
    "draws a triangle on a grid and says that it has a right angle, but gives no reason",
  ],
];
const typeTriples = mixed(
  range(27)
    .map((k) => [Math.floor(k / 9), Math.floor(k / 3) % 3, k % 3])
    .filter(([a, b, c]) => a !== b || b !== c),
  5,
);
/** [claim, synthetic step, analytic step, two statements without a complete method] for a length n. */
const claims = (n: number): [string, string, string, string, string][] => [
  [
    `side BC of square ABCD is ${n} units long. AB = ${n}`,
    "All sides of a square have equal lengths. Thus BC = AB.",
    `Put A at (0, 0), B at (${n}, 0) and C at (${n}, ${n}). Subtract the y-coordinates of B and C.`,
    "Draw the square on grid paper. The side looks correct.",
    `Write BC = ${n}. The picture shows it.`,
  ],
  [
    `side CD of rectangle ABCD is ${n} units long. AB = ${n}`,
    "Opposite sides of a rectangle have equal lengths. Thus CD = AB.",
    `Use C(${n}, 4) and D(0, 4). Subtract the x-coordinates.`,
    "Put the rectangle on a grid and look at it.",
    `Repeat that AB = ${n}. Then write the same length for CD.`,
  ],
  [
    `M is the midpoint of segment AB. AB = ${2 * n}`,
    `M is on segment AB, and a compass shows that MA and MB are equal.`,
    `Use A(0, 3), M(${n}, 3) and B(${2 * n}, 3). Compare the differences of the x-coordinates.`,
    "M looks like the middle of the segment on the grid.",
    "A friend says that M is the midpoint.",
  ],
  [
    `lines p and q do not meet. Line p goes up ${n} units for each unit to the right`,
    "Both lines are perpendicular to the same line in their plane. Thus they are parallel.",
    `Write p as y = ${n}x + 1 and q as y = ${n}x + 5. Compare the slopes.`,
    "The lines do not meet on the part of the grid that we see.",
    "The lines look parallel in the picture.",
  ],
  [
    `segments OA and OB are equal. OA = ${n}`,
    "A and B are on one circle with center O. All radii of a circle are equal.",
    `Use O(0, 0), A(${n}, 0) and B(0, ${n}). Calculate both distances from the ordered pairs.`,
    "The two segments seem to have the same length in the picture.",
    "Draw both segments on a grid and write that they are equal.",
  ],
  [
    `triangle ABC has two equal sides. AB = ${n}`,
    "Angles B and C are equal. Thus the sides opposite these angles are equal.",
    `Use A(0, 0), B(${n}, 0) and C(0, ${n}). Find AB and AC with subtraction of coordinates.`,
    "The triangle looks the same on the left and on the right.",
    "Turn the picture and look at the sides again.",
  ],
  [
    `angle A of quadrilateral ABCD is a right angle. AB = ${n}`,
    "ABCD is a rectangle. Each angle of a rectangle is a right angle.",
    `Use A(1, 1), B(${n + 1}, 1) and D(1, 6). One side is horizontal and one side is vertical.`,
    "The corner looks like the corner of a book.",
    "The figure is on grid paper, so each angle must be a right angle.",
  ],
  [
    `the diagonals of rectangle ABCD are equal. AB = ${n}`,
    "Triangles ABC and BAD are congruent. Matching sides of congruent triangles are equal.",
    `Use A(0, 0), B(${n}, 0), C(${n}, 5) and D(0, 5). Put the pairs into the distance formula.`,
    "Draw both diagonals on a grid. They seem to be equal.",
    "Say that each rectangle in the book has equal diagonals.",
  ],
];
const WRITERS = ["Theo", "Rosa", "Ben", "Aya", "Luis", "Mei", "Jack", "Nadia"];
const classifyMethods = (i: number) => {
  const kinds = at(typeTriples, i);
  const names = source(4533 + i)
    .shuffle(WRITERS)
    .slice(0, 3);
  // Two students of the same type get different methods.
  const texts: string[] = [];
  kinds.forEach((k, p) => {
    let index = i * (p + 1) + 3 * p + Math.floor(i / 7);
    while (texts.includes(at(METHODS[k], index))) index += 1;
    texts.push(at(METHODS[k], index));
  });
  return q(
    `Three students solve different problems. ${names.map((name, k) => `${name} ${texts[k]}.`).join(" ")} Which type of geometry does each student use?`,
    names.map((name, k) => pick(`Method of ${name}`, TYPES[kinds[k]], TYPES)),
    "Look for the reason in each method. Is the reason a property of the figure, or a calculation with coordinates? A picture on a grid is not a reason.",
  );
};

const geometryTypes = rotate(
  (i) => classifyMethods(i),
  (i) => {
    const n = 5 + ((i * 3) % 8) + (i >= 8 ? 8 : 0);
    const [claim, synthetic, analytic, other1, other2] = at(claims(n), i);
    const options = [synthetic, analytic, other1, other2].sort();
    return q(
      `A class wants to give a reason for this claim: ${claim}. Which method uses synthetic geometry? Which method uses analytic geometry?`,
      [
        pick("Synthetic geometry", synthetic, options),
        pick("Analytic geometry", analytic, options),
      ],
      "A method must give a reason. Synthetic geometry uses properties of figures. Analytic geometry uses coordinates and algebra.",
    );
  },
  (i) => classifyMethods(i + 15),
  (i) => {
    const r = source(4120 + i);
    const kinds = range(6).map((k) =>
      k === 0 ? i % 2 : k === 1 ? 1 - (i % 2) : r.one([0, 0, 1, 1, 2]),
    );
    const pools = METHODS.map((m) => r.shuffle(m));
    const cards = r.shuffle(kinds.map((kind, k) => ({ kind, text: pools[kind][k] })));
    return q(
      `Each card tells what one student does. ${cards.map((c, k) => `Card ${k + 1}: The student ${c.text}.`).join(" ")} Sort the cards into analytic geometry, synthetic geometry and cards that do not give enough facts.`,
      cards.map((c, k) => pick(`Card ${k + 1}`, TYPES[c.kind], TYPES)),
      "Find the reason on each card. Mark each card that uses coordinates. Then mark each card that uses a property of a figure.",
    );
  },
);

// ---------- 413: check a supplied model ----------

const AXIOMS = ["Axiom 1", "Axiom 2", "Axiom 3", "Axiom 4", "No axiom fails"];
const failField = (fails: boolean[]) =>
  pick("Axiom that the model does not satisfy", AXIOMS[(fails.indexOf(true) + 5) % 5], AXIOMS);
/** Makes candidates until exactly the necessary axiom fails. Target 4 means that no axiom fails. */
const search = <T>(r: Source, target: number, make: () => T, check: (t: T) => boolean[]) => {
  for (;;) {
    const candidate = make();
    if (check(candidate).every((fail, k) => fail === (k === target))) return candidate;
  }
};
const STOPS = [
  "Airport",
  "Library",
  "Park",
  "Museum",
  "School",
  "Market",
  "Harbor",
  "Stadium",
  "Theater",
];
const countOf = <T>(sets: readonly T[][], x: T) => sets.filter((s) => s.includes(x)).length;
const common = <T>(a: readonly T[], b: readonly T[]) => a.filter((x) => b.includes(x)).length;
const setPairs = <T>(sets: readonly T[][]) =>
  sets.flatMap((a, i) => sets.slice(i + 1).map((b) => common(a, b)));

const routeModel = (i: number) => {
  const r = source(4130 + i);
  const target = (i * 2 + 1) % 5;
  const least = 4 + (i % 2);
  const count = least === 5 ? 3 : 3 + (Math.floor(i / 2) % 2);
  const distinct = (route: string[]) => new Set(route).size;
  const inner = (route: string[]) =>
    route.length > 1 && route[0] === route[route.length - 1] ? route.slice(1) : route;
  const busiest = (routes: string[][]) => Math.max(...STOPS.map((s) => countOf(routes, s)));
  const check = (routes: string[][]) => [
    routes.some((x) => distinct(x) < least),
    routes.some((x) => distinct(inner(x)) < inner(x).length),
    routes.some((x) => !x.includes("Downtown")),
    busiest(routes) > 2,
  ];
  const routes = search(
    r,
    target,
    () => {
      const made = range(count).map(() => {
        const stops = r.shuffle([
          "Downtown",
          ...r.shuffle(STOPS).slice(0, least - 1 + r.below(2) * (count === 3 ? 1 : 0)),
        ]);
        return r.below(3) === 0 ? [...stops, stops[0]] : stops;
      });
      const k = r.below(count);
      if (target === 0) made[k] = made[k].slice(0, least - 1);
      if (target === 1) made[k] = [...made[k], made[k][1 + r.below(2)]];
      if (target === 2)
        made[k] = made[k].map((s) => (s === "Downtown" ? "Stadium" : s === "Stadium" ? "Park" : s));
      return made;
    },
    check,
  );
  return q(
    `A city has these axioms for its bus routes. Axiom 1: Each route visits at least ${least} different stops. Axiom 2: A route visits no stop two times, but the first stop and the last stop can be the same. Axiom 3: Each route visits Downtown. Axiom 4: Each other stop is on at most 2 routes. Check this model. ${routes.map((x, k) => `Route ${k + 1}: ${x.join(", ")}.`).join(" ")}`,
    [
      ["Smallest number of different stops on one route", Math.min(...routes.map(distinct))],
      ["Greatest number of routes that visit one stop other than Downtown", busiest(routes)],
      failField(check(routes)),
    ],
    "Check one axiom at a time. Check every route for each axiom. For Axiom 4, make a tally for each stop.",
  );
};
const BASES: { lines: number[][]; most: number }[] = [
  { lines: FOUR_LINES, most: 2 },
  {
    lines: [
      [1, 2, 3, 4],
      [1, 5],
      [2, 5],
      [3, 5],
      [4, 5],
    ],
    most: 4,
  },
  { lines: SEVEN_LINES, most: 3 },
  {
    lines: [
      [1, 2, 3],
      [1, 4],
      [2, 4],
      [3, 4],
    ],
    most: 3,
  },
];
const pointLineModel = (i: number) => {
  const r = source(4230 + i);
  const target = (i * 3) % 5;
  // Only a model with a short line can fail Axiom 1. Only a point on 3 or more lines can fail Axiom 4.
  const base = target === 0 ? at([BASES[1], BASES[3]], i / 5) : at(BASES, i + Math.floor(i / 5));
  const { lines } = target === 3 && base.most === 2 ? BASES[2] : base;
  const { most } = target === 3 && base.most === 2 ? BASES[2] : base;
  const n = Math.max(...lines.flat()) + (target === 2 ? 1 : 0);
  const least = target === 0 ? 3 : Math.min(...lines.map((l) => l.length));
  const limit = target === 3 ? most - 1 : target === 1 ? most + 1 : most + (i % 2);
  const points = range(n, 1);
  const check = (sets: number[][]) => [
    sets.some((s) => s.length < least),
    setPairs(sets).some((c) => c !== 1),
    points.some((p) => countOf(sets, p) < 2),
    points.some((p) => countOf(sets, p) > limit),
  ];
  const model = search(
    r,
    target,
    () => {
      const names = r.shuffle(points);
      const sets = lines.map((l) => l.map((p) => names[p - 1]));
      const k = r.below(sets.length);
      // One more point on one line.
      if (target === 2) sets[k].push(names[n - 1]);
      if (target === 1) sets[k].push(r.one(points.filter((p) => !sets[k].includes(p))));
      return r.shuffle(sets).map((s) => [...s].sort((x, y) => x - y));
    },
    check,
  );
  return q(
    `Here are four axioms for the points 1 to ${n}. Axiom 1: Each line contains at least ${least} points. Axiom 2: Each two lines share exactly one point. Axiom 3: Each point is on at least 2 lines. Axiom 4: No point is on more than ${limit} lines. Check the model with these lines: ${model.map((l) => `{${l.join(", ")}}`).join(", ")}.`,
    [
      ["Smallest number of points on one line", Math.min(...model.map((l) => l.length))],
      [
        "Greatest number of lines through one point",
        Math.max(...points.map((p) => countOf(model, p))),
      ],
      failField(check(model)),
    ],
    "Make a tally of the lines through each point. Then compare each line with all the other lines.",
  );
};
const clubModel = (i: number) => {
  const r = source(4330 + i);
  const target = (i + 2) % 5;
  const people = [..."ABCDEFGHI"].slice(0, 7 + (i % 3));
  const check = (sets: string[][]) => [
    sets.some((s) => s.length < 3 || s.length > 4),
    people.some((p) => countOf(sets, p) < 1),
    people.some((p) => countOf(sets, p) > 2),
    setPairs(sets).some((c) => c > 1),
  ];
  const clubs = search(
    r,
    target,
    () => {
      const sets = range(4).map(() => r.shuffle(people).slice(0, 3 + (r.below(4) === 0 ? 1 : 0)));
      if (target === 0) sets[r.below(4)] = r.shuffle(people).slice(0, r.one([2, 5]));
      return sets.map((s) => s.sort());
    },
    check,
  );
  return q(
    `A school has ${people.length} students, ${people[0]} to ${people[people.length - 1]}. It has these axioms for its clubs. Axiom 1: Each club has 3 or 4 members. Axiom 2: Each student is in at least one club. Axiom 3: No student is in more than 2 clubs. Axiom 4: Two clubs share at most one member. Check this model. ${["Art", "Band", "Chess", "Drama"].map((name, k) => `${name}: ${clubs[k].join(", ")}.`).join(" ")}`,
    [
      [
        "Number of students who are in 2 or more clubs",
        people.filter((p) => countOf(clubs, p) > 1).length,
      ],
      ["Greatest number of members that two clubs share", Math.max(...setPairs(clubs))],
      failField(check(clubs)),
    ],
    "Make a table with one row for each student and one column for each club. Then check one axiom at a time.",
  );
};
const checkModel = rotate(routeModel, pointLineModel, clubModel);

// ---------- 414: invalid conclusions ----------

const STATUS = ["Must be true", "Cannot be true", "Can be true, but does not follow"];
const GAMES = [
  ["keys", "level", "levels", "Grant"],
  ["gems", "cave", "caves", "Priya"],
  ["flags", "stage", "stages", "Marco"],
];
const ITEMS = [
  ["badge", "pencil", "card", "ruler", "notebook"],
  ["tea", "juice", "roll", "soup", "salad"],
  ["bus ticket", "map", "pen", "poster", "book"],
];
const CHAINS = [
  ["is in the chess club", "is in grade 10", "has lunch at noon"],
  ["plays the drums", "is in the band", "wears a blue shirt"],
  ["lives on Oak Street", "takes Bus 4", "arrives at 8:00"],
  ["swims on Monday", "has a pool card", "pays 5 dollars"],
  ["works in the lab", "wears safety glasses", "signs the list"],
];
const NAMES = ["Mina", "Leo", "Sam", "Ana", "Omar", "Ruth", "Hugo", "Tess"];
const REASONS = [
  "The conclusion follows from the rules",
  "The student uses only Rule 1 in reverse",
  "The student uses only Rule 2 in reverse",
  "The student uses both rules in reverse",
];
/** [position of the fact in the chain, position of the conclusion, reason] */
const STEPS: [number, number, number][] = [
  [1, 0, 1],
  [0, 2, 0],
  [2, 1, 2],
  [2, 0, 3],
  [0, 1, 0],
  [2, 1, 2],
  [1, 0, 1],
  [1, 2, 0],
  [2, 0, 3],
];

const invalidConclusion = rotate(
  (i) => {
    const [things, one, many, name] = at(GAMES, i);
    const stop = 3 + (i % 4);
    const hidden = stop + 1 + (Math.floor(i / 2) % 3);
    const levels = 6 + ((i * 5) % 9);
    const [need, all] = [stop * levels, hidden * levels];
    const wrong = [2, 0, 3, 1][i % 4];
    const said = [wrong === 0 ? all : need, wrong === 1 ? need : all, wrong === 2 ? all : need];
    return q(
      `Each ${one} of a game has ${hidden} hidden ${things}. A ${one} ends immediately when the player finds ${stop} ${things}. The game has ${levels} ${many}, and each ${one} is played one time. ${name} makes three conclusions. Conclusion 1: "I need ${said[0]} ${things} to finish the game." Conclusion 2: "The game has ${said[1]} hidden ${things}." Conclusion 3: "I can collect ${said[2]} ${things}." At most one conclusion is wrong.`,
      [
        [`Number of ${things} that the player needs to finish`, need],
        [`Number of ${things} that stay hidden at the end`, all - need],
        pick(
          "Conclusion that does not follow",
          ["Conclusion 1", "Conclusion 2", "Conclusion 3", "All three conclusions follow"][wrong],
          ["Conclusion 1", "Conclusion 2", "Conclusion 3", "All three conclusions follow"],
        ),
      ],
      `Think about one ${one}. How many ${things} can the player take before it ends? Then use all ${levels} ${many}.`,
    );
  },
  (i) => {
    const r = source(4140 + i);
    const items = r.shuffle(at(ITEMS, i));
    const [x, y, z] = r.shuffle([3, 4, 5, 6, 7, 8, 9]);
    const prices = i % 2 ? [x, x, y, y, z] : [x, x, x, y, z];
    const shown = r.shuffle(items.map((item, k) => ({ item, price: prices[k] })));
    const names = [0, 1, 2].map((k) => at(NAMES, i + 3 * k));
    const same = shown.filter((s) => s.price === x);
    const other = shown.filter((s) => s.price !== x);
    const single = shown.find((s) => s.price === z) ?? shown[0];
    // Each student conclusion, with its status.
    const buy = r.one(shown);
    const claimsHere = [
      i % 3 === 0
        ? {
            text: `${names[0]} buys a ${buy.item}. Conclusion: ${names[0]} pays ${buy.price} dollars.`,
            s: 0,
          }
        : i % 3 === 1
          ? {
              text: `${names[0]} pays ${single.price} dollars. Conclusion: ${names[0]} buys a ${single.item}.`,
              s: 0,
            }
          : {
              text: `${names[0]} pays ${single.price} dollars. Conclusion: ${names[0]} buys a ${same[0].item}.`,
              s: 1,
            },
      i % 4 === 3
        ? {
            text: `${names[1]} pays ${x} dollars. Conclusion: ${names[1]} buys a ${other[0].item}.`,
            s: 1,
          }
        : {
            text: `${names[1]} pays ${x} dollars. Conclusion: ${names[1]} buys a ${same[1].item}.`,
            s: 2,
          },
    ];
    const order = i % 2 ? [1, 0] : [0, 1];
    return q(
      `A shop has these prices in dollars: ${shown.map((s) => `${s.item} ${s.price}`).join(", ")}. Rule: Each customer buys exactly one item and pays its price. ${order.map((k) => claimsHere[k].text).join(" ")} ${names[2]} does not pay ${x} dollars. Check each conclusion.`,
      [
        ...order.map((k) => pick(`Conclusion about ${names[k]}`, STATUS[claimsHere[k].s], STATUS)),
        [`Number of different items that ${names[1]} can have`, same.length],
        [`Number of different items that ${names[2]} can have`, other.length],
      ],
      "Find all items that fit the fact. A conclusion follows only if it is true for every one of these items.",
    );
  },
  (i) => {
    const [p1, p2, p3] = at(CHAINS, i);
    const parts = [p1, p2, p3];
    const names = [0, 1, 2].map((k) => at(NAMES, i + 2 + 3 * k));
    const steps = [0, 1, 2].map((k) => at(STEPS, i * [1, 2, 4][k] + 2 * k + Math.floor(i / 9)));
    return q(
      `Rule 1: Each student who ${p1} ${p2}. Rule 2: Each student who ${p2} ${p3}. Three students make conclusions. ${steps.map(([from, to], k) => `Fact ${k + 1}: ${names[k]} ${parts[from]}. Conclusion ${k + 1}: ${names[k]} ${parts[to]}.`).join(" ")} Check each conclusion. Find the mistake, if there is one.`,
      steps.map(([, , reason], k) => pick(`Conclusion ${k + 1}`, REASONS[reason], REASONS)),
      "A rule goes in one direction only. Start at the fact. See if the rules lead from the fact to the conclusion.",
    );
  },
  (i) => {
    const [thing, unit] = at(
      [
        ["box", "books"],
        ["bus", "passengers"],
        ["bag", "apples"],
        ["class", "students"],
      ],
      i,
    );
    const many =
      thing === "box" ? "boxes" : thing === "bus" ? "buses" : thing === "bag" ? "bags" : "classes";
    const low = 6 + ((i * 5) % 13);
    const high = low + 4 + (i % 5);
    const count = 3 + ((i * 2) % 7);
    const [least, most] = [low * count, high * count];
    const status = i % 3;
    const claim = [
      least - 1 - (i % 4),
      most + 2 + (i % 4),
      least + 1 + ((i * 3) % (most - least - 1)),
    ][status];
    return q(
      `Rule 1: Each ${thing} has at least ${low} ${unit}. Rule 2: Each ${thing} has at most ${high} ${unit}. Fact: There are ${count} ${many}. A student concludes: "The ${count} ${many} have at least ${claim} ${unit} together." Check the conclusion.`,
      [
        [`Smallest possible total of ${unit}`, least],
        [`Greatest possible total of ${unit}`, most],
        pick("The conclusion of the student", STATUS[status], STATUS),
      ],
      "Find the smallest total and the greatest total that the rules permit. Then see if the conclusion is true for all of these totals.",
    );
  },
);

// ---------- 415: axioms, facts and conclusions ----------

const PARTS = ["Axiom", "Given fact", "Conclusion"];
const LEVELS = ["Undefined term", "Defined term", "Axiom", "Conclusion from an axiom"];
const LEVEL_ITEMS: string[][] = [
  ["Point", "Line", "Plane"],
  [
    "Collinear points: points that are on the same line",
    "Coplanar points: points that are in the same plane",
    "Segment: two endpoints and all points of the line between them",
    "Midpoint: the point that divides a segment into two equal parts",
    "Congruent segments: segments that have the same length",
    "Ray: one endpoint and all points of the line on one side of it",
  ],
  [
    "Two different points are on exactly one line (accepted without proof)",
    "Three points that are not collinear are in exactly one plane (accepted without proof)",
    "Each line contains at least two points (accepted without proof)",
    "Two planes that meet have a line in common (accepted without proof)",
    "Each plane contains three points that are not collinear (accepted without proof)",
  ],
  [
    "Lines p and q both contain A and B. Thus p and q are the same line",
    "Points D, E and F are not collinear and are in planes K and M. Thus K and M are the same plane",
    "Planes K and M are different and meet at A. Thus they share a line",
    "A and B are different points. Thus there is a line that contains them",
    "Line m exists. Thus there are at least two points on line m",
  ],
];
const RULE_SETS = [
  ["loses", "error", "gets", "goal"],
  ["loses", "late start", "gets", "correct answer"],
  ["loses", "wrong turn", "gets", "badge"],
];
const times = (k: number, noun: string) => `${k} ${noun}${k === 1 ? "" : "s"}`;

const axiomStructure = rotate(
  (i) => {
    const name = at(NAMES, i);
    const [, bad, , good] = at(RULE_SETS, i);
    const start = 10 + 5 * (i % 4);
    const down = 2 + (i % 4);
    const up = 4 + (i % 3);
    const errors = 2 + ((i * 2) % 3);
    const goals = 3 + ((i * 3) % 5);
    const end = start - down * errors + up * goals;
    const pool: [string, number][] = [
      [`A player loses ${down} points for each ${bad}`, 0],
      [`${name} has ${times(errors, bad)}`, 1],
      [`${name} loses more than ${down} points in total`, 2],
      [`Each player starts with ${start} points`, 0],
      [`${name} has ${times(goals, good)}`, 1],
      [`${name} gets more than ${up} points in total for the ${good}s`, 2],
      [`${name} ends with more points than at the start`, 2],
    ].filter(([text]) => end > start || !String(text).includes("ends with more")) as [
      string,
      number,
    ][];
    const three = [0, 1, 2].map((k) => at(pool, i + k * (1 + (i % 2)) + Math.floor(i / 7)));
    return q(
      `A game has three rules. Each player starts with ${start} points. A player loses ${down} points for each ${bad}. A player gets ${up} points for each ${good}. ${name} has ${times(errors, bad)} and ${times(goals, good)}. The rules are the axioms. Find the points of ${name} at the end. Then classify each statement.`,
      [
        [`Points of ${name} at the end`, end],
        ...three.map(([text, kind]) => pick(text, PARTS[kind], PARTS)),
      ],
      "A rule for all players is an axiom. A detail about one player that you read is a given fact. A statement that you must work out is a conclusion.",
    );
  },
  (i) => {
    const n = 5 + ((i * 3) % 8);
    const games = i < 8 ? 1 : 2;
    const pool: [string, number][] = [
      ["Each game has exactly two teams", 0],
      [`The league has ${n} teams`, 1],
      [`Each team plays the same number of games`, 2],
      [`Each pair of teams plays exactly ${games === 1 ? "one game" : "two games"}`, 0],
      ["The Lions are one of the teams", 1],
      ["The Lions play against every other team", 2],
    ];
    const two = [at(pool, i), at(pool, i + 1 + (i % 2))];
    return q(
      `A league has two rules. Each game has exactly two teams. Each pair of teams plays exactly ${games === 1 ? "one game" : "two games"}. This year, the league has ${n} teams. The Lions are one of the teams. The rules are the axioms. Find the numbers that follow from the rules. Then classify each statement.`,
      [
        ["Number of games that the Lions play", games * (n - 1)],
        ["Number of games in the league", games * choose2(n)],
        ...two.map(([text, kind]) => pick(text, PARTS[kind], PARTS)),
      ],
      "Find how many other teams one team meets. When you add the games of all teams, you count each game two times.",
    );
  },
  (i) => {
    const r = source(4150 + i);
    // Four parts, and not always one of each type.
    const kinds = r.shuffle(i % 3 === 0 ? [0, 1, 2, 3] : [i % 4, (i + 1) % 4, (i + 2) % 4, i % 4]);
    const pools = LEVEL_ITEMS.map((x) => r.shuffle(x));
    const items = kinds.map((k) => ({ k, text: pools[k].pop() ?? "" }));
    return q(
      `These are parts of the axiomatic system of geometry. ${items.map((x, k) => `(${k + 1}) ${x.text}.`).join(" ")} Classify each part. A type can occur more than one time.`,
      items.map((x, k) => pick(`Part ${k + 1}`, LEVELS[x.k], LEVELS)),
      "The basic words have no definition. Other words get their meaning from these words. An axiom is accepted without proof. A conclusion follows from it.",
    );
  },
  (i) => {
    const adult = 9 + ((i * 2) % 7);
    const child = 4 + (i % 4);
    const fee = 2 + (i % 3);
    const off = 3 + (i % 4);
    const size = 5 + (i % 2);
    const missing = i % 3;
    const adults = missing === 0 ? 3 + (i % 2) : 2;
    const children = missing === 0 ? size - adults + (i % 2) : missing === 1 ? size - 1 : 1;
    // 0: no online order. 1: no poster. 2: the group is too small.
    const poster = 6 + (i % 5);
    const total =
      adults * adult +
      children * child +
      (missing === 0 ? 0 : fee) +
      (missing === 1 ? 0 : poster) -
      (missing === 2 ? 0 : off);
    const rules = [
      { text: `An online order costs ${fee} dollars more.`, id: 0 },
      { text: `A poster costs ${poster} dollars.`, id: 1 },
      { text: `A group of ${size} or more people pays ${off} dollars less for the order.`, id: 2 },
      {
        text: `An adult ticket costs ${adult} dollars and a child ticket costs ${child} dollars.`,
        id: 3,
      },
    ];
    const shown = source(4155 + i).shuffle(rules);
    return q(
      `A theater has four rules. ${shown.map((x, k) => `Rule ${k + 1}: ${x.text}`).join(" ")} Facts: A family with ${adults} adults and ${children} ${children === 1 ? "child" : "children"} orders one ticket for each person ${missing === 0 ? "at the ticket desk" : "online"}. The family buys ${missing === 1 ? "no poster" : "one poster"}. Draw the conclusion about the cost.`,
      [
        ["Total cost in dollars", total],
        ["Number of the rule that you do not use", shown.findIndex((x) => x.id === missing) + 1],
      ],
      "Compare the condition in each rule with the facts. Use only the rules with a condition that is true.",
    );
  },
);

// ---------- 416: postulates ----------

const POST = {
  line: "Two points determine exactly one line",
  plane: "Three noncollinear points determine exactly one plane",
  inPlane: "If two points are in a plane, the line through them is in the plane",
  lines: "If two lines intersect, they share exactly one point",
  planes: "If two planes intersect, their intersection is a line",
  two: "A line contains at least two points",
  three: "A plane contains at least three noncollinear points",
};
const POSTULATES = Object.values(POST);
type Situation = [facts: string, conclusion: string, reason: string, ...others: string[]];
const SITUATIONS: Situation[] = [
  [
    "Points E and F are different points in plane K. Line n goes through E and F.",
    "All of line n is in plane K.",
    POST.inPlane,
    "Line n meets plane K at exactly one point.",
    "Line n and plane K have no common points.",
    "Line n is perpendicular to plane K.",
  ],
  [
    "Lines p and q both go through the different points A and B.",
    "Lines p and q are the same line.",
    POST.line,
    "Lines p and q are parallel.",
    "Lines p and q share only points A and B.",
    "Lines p and q are in different planes.",
  ],
  [
    "Planes M and N are different. Point C is in both planes.",
    "Planes M and N share a line through C.",
    POST.planes,
    "Planes M and N share only point C.",
    "Planes M and N are parallel.",
    "Each line through C is in both planes.",
  ],
  [
    "Points A, B and C are not collinear. They are in plane R and also in plane S.",
    "Planes R and S are the same plane.",
    POST.plane,
    "Planes R and S share only one line.",
    "Planes R and S share only three points.",
    "Planes R and S are parallel.",
  ],
  [
    "Lines s and t are different. Both lines go through point G.",
    "No other point is on both lines.",
    POST.lines,
    "Lines s and t share a second point.",
    "Lines s and t are the same line.",
    "Lines s and t are skew.",
  ],
  [
    "A drawing shows plane W, but it shows no points in the plane.",
    "Plane W has three points that are not on one line.",
    POST.three,
    "Plane W has no points.",
    "All points of plane W are on one line.",
    "Plane W has exactly three points.",
  ],
  [
    "Line k is in a drawing. The drawing shows only point P on line k.",
    "There is a point on line k that is different from P.",
    POST.two,
    "P is the only point on line k.",
    "Line k ends at P.",
    "Line k has exactly two points.",
  ],
  [
    "Points X and Y are in plane J. Point Z is on line XY.",
    "Point Z is in plane J.",
    POST.inPlane,
    "Point Z is not in plane J.",
    "Point Z is the midpoint of segment XY.",
    "Points X, Y and Z determine only plane J.",
  ],
  [
    "A stool has three legs. The ends of the legs are three points that are not collinear.",
    "One flat floor can touch all three ends.",
    POST.plane,
    "The ends of the legs can never touch one flat floor.",
    "The three ends are on one line.",
    "The stool needs a fourth leg to touch the floor.",
  ],
  [
    "A worker puts two nails in a wall. The worker pulls a string tight between the nails.",
    "The string can follow only one straight path.",
    POST.line,
    "The string can follow two different straight paths.",
    "The string shows a plane.",
    "The worker needs a third nail for a straight path.",
  ],
  [
    "A flat wall and a flat floor meet. The wall and the floor show two different planes.",
    "The wall and the floor meet in a straight line.",
    POST.planes,
    "The wall and the floor meet at exactly one point.",
    "The wall and the floor have no common points.",
    "The wall and the floor are in the same plane.",
  ],
  [
    "Two straight roads cross at a town. The roads show two different lines.",
    "The roads do not cross again.",
    POST.lines,
    "The roads cross again at one more town.",
    "The roads are parallel.",
    "The roads share a part that is 1 kilometer long.",
  ],
  [
    "Line m and plane T are different figures. Points C and D are on line m and in plane T.",
    "Each point of line m is in plane T.",
    POST.inPlane,
    "Only C and D are on both line m and plane T.",
    "Line m crosses plane T at two points and leaves it.",
    "Line m is parallel to plane T.",
  ],
  [
    "Point H is not on line AB. A student makes a plane that contains A, B and H.",
    "No other plane contains A, B and H.",
    POST.plane,
    "Many planes contain A, B and H.",
    "No plane contains A, B and H.",
    "Exactly two planes contain A, B and H.",
  ],
  [
    "Points U and V are different points on a map. Three students draw a line through U and V.",
    "All three students draw the same line.",
    POST.line,
    "The students can draw three different lines.",
    "The students draw parallel lines.",
    "The lines share only point U.",
  ],
  [
    "Different planes O and P both contain the different points A and E.",
    "Each common point of planes O and P is on line AE.",
    POST.planes,
    "The common points of planes O and P are only A and E.",
    "Planes O and P have no other common points.",
    "Planes O and P are parallel.",
  ],
  [
    "Line CD and line EF meet at point Q. Point S is on line CD. S is different from Q. The two lines are different.",
    "Point S is not on line EF.",
    POST.lines,
    "Point S is on line EF.",
    "Point S is the midpoint of segment EF.",
    "Points C, D and S are not collinear.",
  ],
  [
    "Line r is in plane Q. A student says that all points of plane Q can be on line r.",
    "There is a point in plane Q that is not on line r.",
    POST.three,
    "The student is correct.",
    "Line r has no points.",
    "Plane Q has only two points that are not on line r.",
  ],
  [
    "Point A is on line v. A student wants to name line v with two letters.",
    "Line v has a second point that the student can label.",
    POST.two,
    "Line v has only point A.",
    "The student must first draw a plane through A.",
    "Line v has no name.",
  ],
  [
    "Different points D, E and F are in plane Q. A student draws the lines DE, EF and DF.",
    "All three lines are in plane Q.",
    POST.inPlane,
    "The lines meet plane Q only at D, E and F.",
    "The three lines meet at one point.",
    "Two of the lines are skew.",
  ],
];
const ASN = ["Always", "Sometimes", "Never"];
/** [statement, 0 always, 1 sometimes, 2 never] */
const CLAIMS: [string, number][] = [
  ["Three noncollinear points are in exactly one plane", 0],
  ["Three different points in one plane are collinear", 1],
  ["Two different planes share exactly one point", 2],
  ["Two different points are on exactly one line", 0],
  ["Two different lines share a point", 1],
  ["Two different lines share exactly two points", 2],
  ["A line through two points of a plane is in that plane", 0],
  ["Four different points are in one plane", 1],
  ["Three collinear points are in exactly one plane", 2],
  ["Two lines that intersect are in one plane", 0],
  ["Two different planes intersect", 1],
  ["A line contains exactly one point", 2],
  ["Three different points are in at least one plane", 0],
  ["A line that meets a plane is in that plane", 1],
  ["Two planes that intersect share only a segment", 2],
];
const countCases = pairs(
  [4, 5, 6, 7, 8],
  [
    {
      text: (n: number) =>
        `There are ${n} points in one plane. No three of the points are collinear. A student draws a line through each pair of points.`,
      what: "Number of different lines",
      one: "Number of these lines through one of the points",
      total: (n: number) => choose2(n),
      each: (n: number) => n - 1,
      reason: POST.line,
    },
    {
      text: (n: number) =>
        `There are ${n} points in space. No three of the points are collinear. No four of the points are coplanar. A student makes a plane through each three points.`,
      what: "Number of different planes",
      one: "Number of these planes through one of the points",
      total: (n: number) => (n * (n - 1) * (n - 2)) / 6,
      each: (n: number) => choose2(n - 1),
      reason: POST.plane,
    },
    {
      text: (n: number) =>
        `There are ${n} lines in one plane. Each two lines intersect. No three lines go through one point.`,
      what: "Number of intersection points",
      one: "Number of intersection points on one of the lines",
      total: (n: number) => choose2(n),
      each: (n: number) => n - 1,
      reason: POST.lines,
    },
    {
      text: (n: number) =>
        `There are ${n} planes. Each two planes intersect. No line is in three of the planes.`,
      what: "Number of lines where two planes meet",
      one: "Number of these lines in one of the planes",
      total: (n: number) => choose2(n),
      each: (n: number) => n - 1,
      reason: POST.planes,
    },
  ],
);

const postulates = rotate(
  (i) => {
    const [facts, conclusion, reason, ...others] = at(SITUATIONS, i);
    return q(
      `${facts} Which statement must be true? Which postulate gives the reason?`,
      [
        choice("Statement that must be true", conclusion, ...others),
        pick("Postulate", reason, POSTULATES),
      ],
      "Make a sketch of the facts. Find the postulate that starts with the same type of facts.",
    );
  },
  (i) => {
    const three = [i, i * 2 + 4 + Math.floor(i / 15), i * 4 + 8].map((k) => k % CLAIMS.length);
    const used = three.map((k, j) => {
      let index = k;
      while (three.slice(0, j).includes(index)) index = (index + 1) % CLAIMS.length;
      three[j] = index;
      return CLAIMS[index];
    });
    return q(
      `Use the postulates about points, lines and planes. Is each statement always, sometimes or never true? ${used.map(([text], k) => `(${k + 1}) ${text}.`).join(" ")}`,
      used.map(([, a], k) => pick(`Statement ${k + 1}`, ASN[a], ASN)),
      "Look for a postulate that proves the statement or that disagrees with it. If there is none, look for one example that works and one example that fails.",
    );
  },
  (i) => {
    const [n, c] = at(countCases, i);
    return q(
      `${c.text(n)} Count the results. Then select the postulate that is the main reason for your count.`,
      [[c.one, c.each(n)], [c.what, c.total(n)], pick("Postulate", c.reason, POSTULATES)],
      "Label the figures with letters. Make a list in order, so that you count each result only one time.",
    );
  },
);

// ---------- 417: greatest number of lines or planes ----------

const LETTERS = "ABCDEFGHJKLMNPQRSTUVW";
const collinearSets = mixed(
  range(6, 5).flatMap((n) => range(n - 3, 3).map((m) => [n, m])),
  8,
);
const planeSets = mixed([4, 5, 6, 7, 8], 2);

const countSubsets = rotate(
  (i) => {
    const n = 3 + ((i * 5) % 16);
    const extra = 1 + (i % 3);
    return q(
      `A drawing has ${n} points. No three points are collinear. A student draws a line through each pair of points. Then the student adds ${times(extra, "point")}. There are still no three collinear points.`,
      [
        ["Number of lines through one point in the first drawing", n - 1],
        ["Number of different lines in the first drawing", choose2(n)],
        ["Number of new lines for the new points", choose2(n + extra) - choose2(n)],
      ],
      "Connect one point to all the other points. Then think how many times you count each line when you do this for every point.",
    );
  },
  (i) => {
    if (i % 3 === 2) {
      const n = at(planeSets, Math.floor(i / 3));
      return q(
        `Points ${list([...LETTERS].slice(0, n))} are in space. No three points are collinear. No four points are coplanar. Each plane contains three of the points.`,
        [
          ["Number of planes that contain both A and B", n - 2],
          ["Number of planes that contain A", choose2(n - 1)],
          ["Greatest number of different planes", (n * (n - 1) * (n - 2)) / 6],
        ],
        "Start with A and B. Each other point gives one plane with A and B. Then list the groups of three points in order.",
      );
    }
    const m = 3 + (Math.floor(i / 3) % 5);
    const two = i % 3 === 1;
    const points = [...LETTERS].slice(0, m);
    const [e, f] = [LETTERS[m], LETTERS[m + 1]];
    return q(
      two
        ? `Points ${list(points)} are in plane P. No three of them are collinear. Points ${e} and ${f} are not in plane P. Line ${e}${f} meets plane P at none of the labeled points. A plane that is not plane P contains at most three labeled points. Each plane contains at least three labeled points.`
        : `Points ${list(points)} are in plane P. No three of them are collinear. Point ${e} is not in plane P. Each plane contains at least three of the ${m + 1} points.`,
      two
        ? [
            [`Number of planes that contain both ${e} and ${f}`, m],
            [`Number of planes that contain ${e} but not ${f}`, choose2(m)],
            ["Number of different planes, with plane P", 1 + 2 * choose2(m) + m],
          ]
        : [
            [`Number of planes that contain ${e}`, choose2(m)],
            ["Number of planes that contain A, with plane P", m],
            ["Number of different planes, with plane P", 1 + choose2(m)],
          ],
      `All groups of three points in plane P give the same plane. Then make planes with ${e} and pairs of the points in plane P.`,
    );
  },
  (i) => {
    const [n, m] = at(collinearSets, i);
    const points = [...LETTERS].slice(0, n);
    return q(
      `A drawing has the points ${list(points)}. Points ${list(points.slice(0, m))} are on line k. No other three points are collinear. A student draws all lines that go through at least two of the points.`,
      [
        ["Number of different lines through A", 1 + n - m],
        [`Number of different lines through ${points[n - 1]}`, n - 1],
        ["Number of different lines in the drawing", 1 + choose2(n) - choose2(m)],
      ],
      "All pairs of points on line k give the same line. Count the lines for the other pairs. Then add line k.",
    );
  },
  (i) => {
    const n = 5 + ((i * 7) % 15);
    const k = 3 + (i % 3);
    return q(
      `A student draws a line through each pair of points. No three points are collinear. The drawing has ${choose2(n)} different lines. In a second drawing, the student uses the same number of points, but ${k} of the points are on one line. No other three points are collinear.`,
      [
        ["Number of points in the first drawing", n],
        ["Number of different lines in the second drawing", 1 + choose2(n) - choose2(k)],
      ],
      "Test a number of points. Multiply it by the number that is one less. Divide by 2. For the second drawing, find how many pairs give the same line.",
    );
  },
);

// ---------- 418: draw and label ----------

const SHARED = ["No points", "Exactly one point", "Infinitely many points"];
/** [facts, [first figure, second figure, index in SHARED] three times] */
const SCENES: [string, ...[string, string, number][]][] = [
  [
    "Lines m and n intersect at point P. Both lines are in plane R. Line k goes through P and through a point that is not in plane R.",
    ["line m", "plane R", 2],
    ["line k", "plane R", 1],
    ["line k", "line n", 1],
  ],
  [
    "Line m is in plane R. Line n goes through plane R at point P. Point P is not on line m.",
    ["line n", "plane R", 1],
    ["line m", "line n", 0],
    ["line m", "plane R", 2],
  ],
  [
    "Planes R and S are different and intersect. Line k is their intersection. Line m is in plane R and is parallel to line k.",
    ["plane R", "plane S", 2],
    ["line m", "plane S", 0],
    ["line m", "line k", 0],
  ],
  [
    "Planes R and S are different. Line k is their intersection. Line m is in plane R. Line m is not parallel to line k and is different from line k.",
    ["line m", "plane S", 1],
    ["line m", "line k", 1],
    ["line k", "plane S", 2],
  ],
  [
    "Planes R and S are parallel. Line m goes through plane R at point P. Line n is in plane S. Line n does not go through the point where line m meets plane S.",
    ["plane R", "plane S", 0],
    ["line m", "plane S", 1],
    ["line m", "line n", 0],
  ],
  [
    "Planes R and S are parallel. Line m is in plane R. Line n is in plane S.",
    ["line m", "line n", 0],
    ["line m", "plane S", 0],
    ["line n", "plane S", 2],
  ],
  [
    "Points A, B and C are in plane R. They are not collinear. Point D is not in plane R. Draw line AD, line BC and the plane through A, B and D.",
    ["line AD", "plane R", 1],
    ["line BC", "the plane through A, B and D", 1],
    ["line AD", "line BC", 0],
  ],
  [
    "Points A, B and C are in plane R. They are not collinear. Point D is not in plane R. Draw line AB, line CD and the plane through A, B and D.",
    ["the plane through A, B and D", "plane R", 2],
    ["line AB", "the plane through A, B and D", 2],
    ["line CD", "line AB", 0],
  ],
  [
    "Planes R and S are different and intersect in line k. Plane T meets line k only at point P.",
    ["plane T", "plane R", 2],
    ["plane T", "line k", 1],
    ["line k", "plane S", 2],
  ],
  [
    "Three different planes R, S and T all contain line k. Line m is in plane T and is parallel to line k.",
    ["line m", "plane R", 0],
    ["plane S", "plane T", 2],
    ["line m", "line k", 0],
  ],
  [
    "Lines m and n are parallel lines in plane R. Line t goes through point A on line m and through point B on line n.",
    ["line t", "plane R", 2],
    ["line m", "line n", 0],
    ["line t", "line n", 1],
  ],
  [
    "Line m goes through plane R at point P. Line n goes through P and through another point Q in plane R.",
    ["line n", "plane R", 2],
    ["line m", "line n", 1],
    ["line m", "plane R", 1],
  ],
  [
    "Line m is parallel to plane R. Line n is in plane R and is parallel to line m. Line k intersects line m and line n.",
    ["line k", "plane R", 1],
    ["line m", "plane R", 0],
    ["line k", "line m", 1],
  ],
  [
    "Lines m and n intersect at point P. Point P is not in plane R. Line m goes through plane R at A. Line n goes through plane R at B. Draw line AB.",
    ["line AB", "plane R", 2],
    ["line AB", "line m", 1],
    ["line m", "plane R", 1],
  ],
  [
    "Planes R and S are different and intersect in line k. Point A is in plane R but not on line k. Point B is in plane S but not on line k. Draw line AB.",
    ["line AB", "plane R", 1],
    ["line AB", "line k", 0],
    ["plane R", "plane S", 2],
  ],
];
const outsideSets = mixed(pairs([3, 4, 5, 6, 7, 8, 9, 10], [1, 2]), 5);

const point = (x: number, y: number) => `(${num(x)}, ${num(y)})`;

const drawFigures = rotate(
  (i) => {
    const [facts, ...parts] = at(SCENES, i);
    return q(
      `Draw and label this figure. ${facts} Use your drawing to find how many points the figures share.`,
      parts.map(([a, b, k]) => pick(`Common points of ${a} and ${b}`, SHARED[k], SHARED)),
      "Draw a plane as a flat sheet. Draw a dashed part for a line behind the sheet. Remember that lines and planes continue without end.",
    );
  },
  (i) => {
    const h = [3, -2, 5, -4, 1][i % 5];
    const v = [2, -3, 4, -1, 6, -5, 1][i % 7];
    const [left, right] = [v - 2 - (i % 4), v + 3 + (i % 3)];
    const [low, high] = [h - 3 - (i % 3), h + 2 + (i % 4)];
    const move = 2 + (i % 5);
    const toRight = i % 2 === 0;
    const mx = v + (toRight ? move : -move);
    const ny = h + (i % 3 === 0 ? -move : move);
    // F is on neither line. The other three options are on line m or line n.
    const neither = point(v + 1, h + 1);
    const spots = [point(v, h + 7), point(v - 8, h), point(v, h - 9)];
    return q(
      `Draw and label this figure on a coordinate plane. Line m goes through A${point(left, h)} and B${point(right, h)}. Line n goes through C${point(v, low)} and D${point(v, high)}. Lines m and n intersect at point P. Point Q is on line m, ${move} units to the ${toRight ? "right" : "left"} of P. Point T is on line n, ${move} units ${ny > h ? "above" : "below"} P.`,
      [
        ["x-coordinate of P", v],
        ["y-coordinate of P", h],
        ["x-coordinate of Q", mx],
        ["y-coordinate of T", ny],
        choice("Point that is not on line m and not on line n", neither, ...spots),
      ],
      "Mark A, B, C and D first. Draw the two lines longer than the segments. Then label the intersection.",
    );
  },
  (i) => {
    const [n, out] = at(outsideSets, i);
    const [d, e] = ["X", "Y"];
    const names = [...LETTERS].slice(0, n);
    return q(
      out === 1
        ? `Draw line k and label the points ${list(names)} on it. Label point ${d} that is not collinear with these points. Draw all lines that go through ${d} and one of the points on line k.`
        : `Draw line k and label the points ${list(names)} on it. Label points ${d} and ${e} that are not on line k. Line ${d}${e} goes through none of the labeled points on line k. No other three points are collinear. Draw all lines that go through two labeled points.`,
      [
        ["Number of lines in the drawing, with line k", out === 1 ? n + 1 : 2 * n + 2],
        [`Number of lines through point ${d}`, out === 1 ? n : n + 1],
        ["Number of lines through point A", 1 + out],
      ],
      `Draw line k first. Put your pencil on ${d} and connect it to each point. Count each line only one time.`,
    );
  },
  (i) => {
    const h = [-1, 4, 2, -5, 3, 0, -3][i % 7];
    const v = [4, -3, 1, 6, -2, 3, -5, 2][i % 8];
    const up = i % 2 === 0;
    const pc = 2 + ((i * 3) % 7);
    const pd = 3 + ((i * 2) % 5);
    const c = h + (up ? pc : -pc);
    const [left, right] = [v - 3 - (i % 3), v + 2 + (i % 4)];
    return q(
      `Draw and label this figure on a coordinate plane. Line m goes through A${point(left, h)} and B${point(right, h)}. Point C${point(v, c)} is not on line m. Line n goes through C and is vertical. Lines m and n intersect at point P. Point D is on line n, ${pd} units from P. Point P is between C and D.`,
      [
        ["x-coordinate of P", v],
        ["y-coordinate of P", h],
        ["y-coordinate of D", h + (up ? -pd : pd)],
        choice("Three collinear points", "A, P and B", "A, P and C", "B, P and D", "A, C and D"),
        choice("Common points of ray PC and ray PD", "Only P", "P and C", "All points of line n"),
      ],
      "Mark A, B and C. Draw line m through A and B. Draw line n up and down through C. Then label P and find the other side of P.",
    );
  },
);

// ---------- 419: identify and name ----------

/** Corners of a box as [x, y, z]. The bottom corners go around in order. */
const CORNERS = [
  [0, 0, 0],
  [1, 0, 0],
  [1, 1, 0],
  [0, 1, 0],
  [0, 0, 1],
  [1, 0, 1],
  [1, 1, 1],
  [0, 1, 1],
];
/** [axis, value, corners in order around the face] */
const FACES: number[][] = [
  [0, 1, 2, 3],
  [4, 5, 6, 7],
  [0, 1, 5, 4],
  [1, 2, 6, 5],
  [2, 3, 7, 6],
  [3, 0, 4, 7],
];
const BOXES = [
  "ABCDEFGH",
  "JKLMNPQR",
  "RSTUVWXY",
  "KLMNPQRS",
  "DEFGHJKL",
  "STUVWXYZ",
  "BCDEFGHJ",
  "MNPQRSTU",
  "EFGHJKLM",
  "PQRSTUVW",
  "CDEFGHJK",
];
const TERMS = ["Point", "Line", "Plane", "Segment", "Ray"];
const OBJECTS: string[][] = [
  [
    "the tip of a needle",
    "a star in a drawing of the sky",
    "the corner where three edges of a box meet",
  ],
  [
    "a straight path that has no end in both directions",
    "the common points of two planes that intersect",
    "the full x-axis on a graph",
  ],
  [
    "the surface of a calm lake that continues in all directions",
    "a flat floor that has no edges",
    "a sheet of paper that continues without end",
  ],
  [
    "a straight support beam between two walls",
    "the edge of a table from one corner to the next",
    "a telephone pole",
    "a tight string between two nails",
  ],
  [
    "a beam of light that starts at a lamp and never ends",
    "the half of a number line that starts at 0 and goes to the right",
    "one side of an angle that starts at the vertex and has no end",
  ],
];

const boxFigure = (i: number) => {
  const r = source(4190 + i);
  const names = [...at(BOXES, i)];
  const name = (corners: readonly number[]) => corners.map((c) => names[c]).join("");
  const has = (face: number[], ...c: number[]) => c.every((x) => face.includes(x));
  const facesOf = (...c: number[]) => FACES.filter((f) => has(f, ...c));
  const edge = (a: number, b: number) =>
    CORNERS[a].filter((v, k) => v !== CORNERS[b][k]).length === 1;
  const edges = range(8).flatMap((a) =>
    range(8)
      .filter((b) => a < b && edge(a, b))
      .map((b) => [a, b]),
  );
  // Two faces that share an edge.
  const shared = r.one(edges);
  const [f1, f2] = facesOf(...shared);
  const wrongEdges = r
    .shuffle(edges.filter((e) => String(e) !== String(shared) && common(e, shared) < 2))
    .slice(0, 3);
  // Two edges that meet at a corner of one face.
  const face = r.one(FACES.filter((f) => f !== f1 && f !== f2));
  const turn = r.below(4);
  const around = range(4).map((k) => face[(turn + k) % 4]);
  const otherFaces = r.shuffle(FACES.filter((f) => f !== face)).slice(0, 3);
  // Three corners of a face, and the fourth corner.
  const face2 = r.one(FACES);
  const [w, ...three] = r.shuffle(face2);
  const outside = r.shuffle(range(8).filter((c) => !face2.includes(c))).slice(0, 3);
  // Two corners: an edge, a face diagonal or a box diagonal.
  const [s, t] = [
    r.one(edges),
    [around[0], around[2]],
    r.one([
      [0, 6],
      [1, 7],
      [2, 4],
      [3, 5],
    ]),
  ][i % 3];
  return q(
    `Draw a rectangular box. The bottom corners are ${list(names.slice(0, 4))} in order. The top corner ${names[4]} is above ${names[0]}, ${names[5]} is above ${names[1]}, ${names[6]} is above ${names[2]} and ${names[7]} is above ${names[3]}. Each face of the box is in a plane.`,
    [
      choice(
        `Intersection of plane ${name(f1)} and plane ${name(f2)}`,
        `Line ${name(shared)}`,
        ...wrongEdges.map((e) => `Line ${name(e)}`),
      ),
      choice(
        `Plane that contains line ${name([around[0], around[1]])} and line ${name([around[1], around[2]])}`,
        `Plane ${name(face)}`,
        ...otherFaces.map((f) => `Plane ${name(f)}`),
      ),
      choice(
        `Point that is coplanar with ${list(three.map((c) => names[c]))}`,
        names[w],
        ...outside.map((c) => names[c]),
      ),
      [
        `Number of planes of faces that contain both ${names[s]} and ${names[t]}`,
        facesOf(s, t).length,
      ],
    ],
    "Draw the box and write all the letters. For each plane, mark the four corners of the face.",
  );
};
const pyramidFigure = (i: number) => {
  const n = 3 + (i % 5);
  const base = [..."ABCDEFG"].slice(0, n);
  const k = (i * 2) % n;
  const [x, y, z] = [0, 1, 2].map((s) => base[(k + s) % n]);
  const useBase = i % 2 === 0;
  return q(
    `Draw a pyramid. The base has the corners ${list(base)} in order. The top point V is not in the plane of the base. V is connected to each corner of the base. Each face is in a plane.`,
    [
      ["Number of planes of faces, with the base", n + 1],
      [`Number of planes of faces that contain ${x}`, 3],
      choice(
        useBase
          ? `Intersection of plane V${x}${y} and the plane of the base`
          : `Intersection of plane V${x}${y} and plane V${y}${z}`,
        `Line ${useBase ? x + y : `V${y}`}`,
        ...(useBase ? [`V${x}`, `V${y}`, y + z] : [x + y, y + z, `V${x}`]).map((s) => `Line ${s}`),
      ),
      ["Number of lines through V and a corner of the base", n],
    ],
    "Draw the base first. Put V above it. Mark the faces one after the other.",
  );
};

const nameFigures = rotate(
  (i) => {
    const r = source(4290 + i);
    const count = 3 + (i % 3);
    const letters = r.shuffle([..."RSTUVWXYZ"]);
    const on = letters.slice(0, count);
    const cross = r.below(count);
    const [v, w, u] = letters.slice(count);
    const [a, b, c] = r.shuffle(on);
    const other = on.filter((p) => p !== on[cross]);
    const good = list([on[cross], v, w].sort());
    const bad = [
      [other[0], v, w],
      [on[cross], other[1], v],
      [other[0], other[1], w],
    ].map((s) => list(s.sort()));
    return q(
      `Points ${list(on)} are on line m. Line n intersects line m at ${on[cross]}. Points ${v} and ${w} are also on line n. Point ${u} is not on line m and not on line n.`,
      [
        choice(
          `Another name for line ${a}${b}`,
          `Line ${b}${c}`,
          `Line ${a}${v}`,
          `Line ${b}${w}`,
          `Line ${c}${u}`,
        ),
        choice("Set of collinear points", good, ...bad),
        ["Number of labeled points that are on line m or on line n", count + 2],
        ["Number of labeled points that are not on line n", count],
      ],
      "Draw both lines and label the points. Any two points of a line can name the line.",
    );
  },
  (i) => (i % 3 === 2 ? pyramidFigure(Math.floor(i / 3)) : boxFigure(i - Math.floor(i / 3))),
  (i) => {
    const r = source(4390 + i);
    const letters = r.shuffle([..."ABCDEFGHJKL"]);
    // The number of points on line t and the number of other points change.
    const size = 3 + (Math.floor(i / 3) % 3);
    const [a, b, c] = letters;
    const [d, e, ...more] = letters.slice(size, size + 2 + (i % 2));
    const [f] = r.shuffle([..."PQRST"]);
    const script = at(["W", "Z", "N"], i);
    const on = letters.slice(0, size).sort();
    const inside = [...on, d, e, ...more].sort();
    const [p1, p2] = r.shuffle(on);
    const three = [p1, p2, i % 2 ? d : e];
    const outside = i % 3;
    return q(
      `Plane ${script} contains the points ${list(inside)}. Points ${list(on)} are on line t. Points ${list([d, e, ...more])} are not on line t. Line ${d}${e} is parallel to line t. Point ${f} is not in plane ${script}. ${["", `Line ${f}${a} goes through point ${a}.`, `Line ${f}${d} goes through point ${d}.`][outside]}`.trim(),
      [
        choice(
          `Another name for plane ${script}`,
          `Plane ${three.sort().join("")}`,
          `Plane ${[a, b, c].sort().join("")}`,
          `Plane ${[p1, d, f].sort().join("")}`,
          `Plane ${[p1, p2, f].sort().join("")}`,
        ),
        choice(
          "Set of points that is not coplanar",
          list([p1, p2, d, f].sort()),
          list([a, b, c, f].sort()),
          list([a, b, d, e].sort()),
          list([p1, d, f].sort()),
        ),
        outside === 0
          ? choice(
              `Intersection of line t and plane ${script}`,
              "Line t",
              `Point ${on[1]}`,
              `Line ${d}${e}`,
              `Point ${f}`,
            )
          : choice(
              `Intersection of line ${outside === 2 ? f + d : f + a} and plane ${script}`,
              `Point ${outside === 2 ? d : a}`,
              `Point ${f}`,
              `Line ${outside === 2 ? f + d : f + a}`,
              "Line t",
            ),
        ["Number of labeled points that are not on line t", 3 + more.length],
      ],
      "Three points name a plane only if they are not collinear. One line and one point that is not on it are always in one plane.",
    );
  },
  (i) => {
    const kinds = [i % 5, (i * 2 + 1 + Math.floor(i / 5)) % 5, (i * 3 + 3) % 5];
    const used = kinds.map((k, p) => ({ k, text: at(OBJECTS[k], i + p + Math.floor(i / 5)) }));
    for (let p = 1; p < 3; p++)
      while (used.slice(0, p).some((u) => u.text === used[p].text)) {
        used[p].k = (used[p].k + 1) % 5;
        used[p].text = at(OBJECTS[used[p].k], i + p);
      }
    return q(
      `Which geometric term does each object show best? (1) ${used[0].text}. (2) ${used[1].text}. (3) ${used[2].text}.`,
      used.map((u, k) => pick(`Object ${k + 1}`, TERMS[u.k], TERMS)),
      "Ask two questions. Does the object have a length or an area? Does it have two ends, one end or no end?",
    );
  },
);

// ---------- 420: Segment Addition Postulate ----------

const TRIOS = ["XYZ", "ABC", "PQR", "JKL", "DEF", "RST"].map((s) => [...s]);
const VARS = ["n", "w", "k", "v", "t"];
const ROADS = [
  ["town A", "town B", "town C", "kilometers"],
  ["the school", "the library", "the park", "miles"],
  ["the hut", "the bridge", "the lake", "kilometers"],
];

const segmentAddition = rotate(
  (i) => {
    const [a, b, c] = at(TRIOS, i);
    const v = at(VARS, i);
    const x = 3 + ((i * 4) % 9);
    const [p, r] = [2 + (i % 4), 1 + ((i * 2) % 5)];
    const t = [7, -2, 5, -3, 9, 4][i % 6];
    const [ab, bc] = [p * x, r * x + t];
    const first = i % 2 === 0;
    const left = first ? line(p, v, 0) : line(r, v, t);
    const right = first ? line(r, v, t) : line(p, v, 0);
    return q(
      `Point ${b} is between ${a} and ${c}. ${a}${b} = ${left}, ${b}${c} = ${right} and ${a}${c} = ${ab + bc}. Find ${v} and the length of ${b}${c}.`,
      [
        [`Value of ${v}`, x],
        [`Length of ${b}${c}`, first ? bc : ab],
      ],
      `The two parts together have the length of ${a}${c}. Write an equation. Then use the value of ${v} in the expression for ${b}${c}.`,
    );
  },
  (i) => {
    const [a, b, c] = at(TRIOS, i + 2);
    const v = at(VARS, i + 1);
    const x = [4, 2.5, 6, 3, 7, 1.5, 5, 8][i % 8];
    const [p, r] = [3 + (i % 5), 2 + (i % 4)];
    const [t, s] = [2 * (1 + (i % 4)), [-3, 5, -1, 6, 3][i % 5]];
    const [ab, bc] = [p * x + t, r * x + s];
    return q(
      `Point ${b} is between ${a} and ${c}. ${a}${b} = ${line(p, v, t)}, ${b}${c} = ${line(r, v, s)} and ${a}${c} = ${num(ab + bc)}. Find ${v} and the length of each part.`,
      [
        [`Value of ${v}`, x],
        [`Length of ${a}${b}`, ab],
        [`Length of ${b}${c}`, bc],
      ],
      `Set the sum of the two parts equal to the length of ${a}${c}. Combine the like terms. Then solve the equation.`,
    );
  },
  (i) => {
    const [a, b, c, unit] = at(ROADS, i);
    const k = 2 + (i % 3);
    const d = [6, 3, 5, 8, 4][i % 5];
    const x = 4 + ((i * 5) % 11) + (i % 4 === 3 ? 0.5 : 0);
    const more = i % 2 === 0;
    const other = k * x + (more ? d : -d);
    return q(
      `On a straight road, ${b} is between ${a} and ${c}. The distance from ${b} to ${c} is d ${unit}. The distance from ${a} to ${b} is (${line(k, "d", more ? d : -d)}) ${unit}. The distance from ${a} to ${c} is ${num(other + x)} ${unit}. Find the two distances.`,
      [
        [`Distance from ${b} to ${c}, in ${unit}`, x],
        [`Distance from ${a} to ${b}, in ${unit}`, other],
      ],
      `The two distances together are the full distance from ${a} to ${c}. Write an equation with d. Combine the like terms first.`,
    );
  },
  (i) => {
    const v = at(VARS, i + 3);
    const [p, r] = [2 + (i % 3), 3 + (i % 4)];
    const x = 2 + ((i * 3) % 7);
    const [s, t] = [1 + (i % 5), 8 + ((i * 7) % 12)];
    const ad = p * x + s + t + r * x;
    return q(
      `Points A, B, C and D are on one line in this order. AB = ${line(p, v, s)}, BC = ${t}, CD = ${line(r, v, 0)} and AD = ${ad}. Find the lengths.`,
      [
        ["Length of AB", p * x + s],
        ["Length of CD", r * x],
        ["Length of AC", p * x + s + t],
      ],
      "AD has three parts. Set the sum of the three parts equal to AD. Solve this equation first.",
    );
  },
);

// ---------- 421: part and whole ----------

const WHOLE = [
  "Each part is shorter than the whole, because the other part is longer than 0",
  "The point between the endpoints can be nearer to one end or to the other end",
  "The two parts together have exactly the length of the whole",
  "The point between the endpoints is always the midpoint",
];
/** M is between C and D. [statement, index in ASN, index in WHOLE] */
const oneBetween = (c: string, m: string, d: string): [string, number, number][] => {
  const [all, left, right] = [c + d, c + m, m + d];
  return [
    [`${all} is greater than ${left}`, 0, 0],
    [`${left} is greater than ${right}`, 1, 1],
    [`${left} is equal to ${all}`, 2, 0],
    [`${left} + ${right} is equal to ${all}`, 0, 2],
    [`${left} is equal to ${right}`, 1, 1],
    [`${right} is greater than ${all}`, 2, 0],
    [`${all} − ${right} is equal to ${left}`, 0, 2],
    [`${all} is greater than 2 × ${left}`, 1, 1],
    [`${left} + ${right} is less than ${all}`, 2, 2],
    [`${all} + ${left} is greater than ${right}`, 0, 0],
    [`${right} is less than half of ${all}`, 1, 1],
    [`${all} is less than ${left} + ${right}`, 2, 2],
  ];
};
/** P, Q, R and S are in this order. [statement, index in ASN] */
const twoBetween = (p: string, q1: string, r: string, s: string): [string, number][] => [
  [`${p}${r} is greater than ${q1}${r}`, 0],
  [`${p}${r} is greater than ${q1}${s}`, 1],
  [`${q1}${s} is greater than ${p}${s}`, 2],
  [`${p}${q1} + ${r}${s} is less than ${p}${s}`, 0],
  [`${p}${q1} is equal to ${r}${s}`, 1],
  [`${q1}${r} + ${r}${s} is equal to ${p}${s}`, 2],
  [`${p}${r} + ${q1}${s} is greater than ${p}${s}`, 0],
  [`${q1}${r} is greater than ${p}${q1}`, 1],
  [`${p}${r} + ${q1}${s} is equal to ${p}${s}`, 2],
  [`${p}${r} + ${r}${s} is equal to ${p}${s}`, 0],
  [`${p}${q1} + ${q1}${r} is equal to ${q1}${s}`, 1],
  [`${q1}${r} is equal to ${p}${r}`, 2],
];
const FOURS = ["PQRS", "ABCD", "JKLM", "WXYZ", "EFGH"].map((s) => [...s]);
const MIDS = ["CMD", "ABC", "PQR", "XYZ", "JKL"].map((s) => [...s]);
/** Three different statement numbers. The answers go through many patterns. */
const threeOf = (i: number, n: number) => {
  const r = source(4451 + i);
  return r.shuffle(range(n)).slice(0, 3);
};

const partWhole = rotate(
  (i) => {
    const [c, m, d] = at(MIDS, i);
    const pool = oneBetween(c, m, d);
    const [s1, s2] = threeOf(i, pool.length).map((k) => pool[k]);
    const first = at(mixed(pool, 5), i);
    const second = s1 === first ? s2 : s1;
    return q(
      `Point ${m} is between ${c} and ${d}. Is each statement always, sometimes or never true? Statement 1: ${first[0]}. Statement 2: ${second[0]}.`,
      [
        pick("Statement 1", ASN[first[1]], ASN),
        pick("Reason for your answer to statement 1", WHOLE[first[2]], WHOLE),
        pick("Statement 2", ASN[second[1]], ASN),
      ],
      `Write the segment-addition equation. Then test the statement with ${m} near ${c}, with ${m} in the middle and with ${m} near ${d}.`,
    );
  },
  (i) => {
    const [p, q1, r, s] = at(FOURS, i);
    const pool = twoBetween(p, q1, r, s);
    const used = threeOf(i + 50, pool.length).map((k) => pool[k]);
    return q(
      `Points ${list([p, q1, r, s])} are on one line in this order. The three short parts can have any lengths greater than 0. Is each statement always, sometimes or never true? ${used.map(([text], k) => `(${k + 1}) ${text}.`).join(" ")}`,
      used.map(([, a], k) => pick(`Statement ${k + 1}`, ASN[a], ASN)),
      "Write each long segment as a sum of the short parts. Then compare the two sides. Test different lengths.",
    );
  },
  (i) => {
    const [c, m, d] = at(MIDS, i + 1);
    const t = 12 + ((i * 7) % 29);
    if (i % 2 === 0) {
      const below = Math.floor(t / 2) + 1 + (i % 3);
      const pool: [string, number][] = [
        [`${c}${m} is less than ${t}`, 0],
        [`${c}${m} is greater than ${below}`, 1],
        [`${m}${d} is greater than ${t + 1 + (i % 4)}`, 2],
      ];
      const [a, b] = [at(pool, i / 2), at(pool, i / 2 + 1 + (i % 4) / 2)];
      return q(
        `Point ${m} is between ${c} and ${d}. ${c}${d} = ${t}, and ${c}${m} is a whole number. Give the range of possible lengths. Then decide if each statement is always, sometimes or never true.`,
        [
          [`Greatest possible length of ${c}${m}`, t - 1],
          [
            `Greatest possible length of ${c}${m} when ${m} is nearer to ${c} than to ${d}`,
            Math.ceil(t / 2) - 1,
          ],
          pick(a[0], ASN[a[1]], ASN),
          pick(b[0], ASN[b[1]], ASN),
        ],
        `${c}${m} is a part of ${c}${d}, and ${m}${d} is longer than 0. Use these two facts to limit ${c}${m}.`,
      );
    }
    const k = (i - 1) / 2;
    const pool: [string, number][] = [
      [`${c}${d} is greater than ${t}`, 0],
      [`${c}${d} is greater than ${2 * t}`, 1],
      [`${c}${d} is equal to ${t - (i % 3)}`, 2],
    ];
    const [a, b] = [at(pool, k), at(pool, k + 1 + (k % 2))];
    return q(
      `Point ${m} is between ${c} and ${d}. ${c}${m} = ${t}. The length of ${m}${d} is a whole number that you do not know. Give the shortest possible length of ${c}${d}. Then decide if each statement is always, sometimes or never true.`,
      [
        [`Shortest possible length of ${c}${d}`, t + 1],
        [`Length of ${c}${d} when ${m} is the midpoint`, 2 * t],
        pick(a[0], ASN[a[1]], ASN),
        pick(b[0], ASN[b[1]], ASN),
      ],
      `${c}${d} is the whole segment. Add ${m}${d} to ${t}. Think about the shortest possible ${m}${d}.`,
    );
  },
);

// ---------- 422: number line ----------

const VERTICAL = [
  ["A bird", "a fish", "meters", "height above or below sea level"],
  ["The top of an elevator shaft", "its lowest point", "feet", "height above or below the street"],
  ["A drone", "a diver", "meters", "height above or below the water"],
];

const numberLine = rotate(
  (i) => {
    const a = -(3 + ((i * 5) % 17));
    const b = i % 3 === 0 ? a + 4 + (i % 7) : 2 + ((i * 7) % 15);
    const c = b + 3 + ((i * 2) % 9);
    const [p, r, s] = at(MIDS, i);
    const swap = i % 2 === 1;
    return q(
      `On a number line, point ${p} is at ${num(swap ? c : a)}, point ${r} is at ${num(b)} and point ${s} is at ${num(swap ? a : c)}. Find the lengths of the segments.`,
      [
        [`Length of ${p}${r}`, swap ? c - b : b - a],
        [`Length of ${r}${s}`, swap ? b - a : c - b],
        [`Length of ${p}${s}`, c - a],
      ],
      "Subtract one coordinate from the other. The length is the absolute value of this difference. Be careful with negative coordinates.",
    );
  },
  (i) => {
    const step = [5, 2, 10, 0.5, 4, 0.25, 20][i % 7];
    const left = 2 + (i % 5);
    const right = 1 + ((i * 3) % 6);
    const [p, , s] = at(MIDS, i + 2);
    const both = i % 3 === 2;
    const a = -left * step;
    const b = (both ? -(left + right) : right) * step;
    return q(
      `A number line has a tick mark every ${step} units. Point ${p} is ${left} tick marks to the left of 0. Point ${s} is ${both ? `${times(left + right, "tick mark")} to the left of 0` : `${times(right, "tick mark")} to the right of 0`}. Read the two coordinates. Then find the length of the segment.`,
      [
        [`Coordinate of ${p}`, a],
        [`Coordinate of ${s}`, b],
        [`Length of ${p}${s}`, Math.abs(b - a)],
      ],
      "Each tick mark is one step. Coordinates to the left of 0 are negative. A length is never negative.",
    );
  },
  (i) => {
    const bottom = [2, 4, 8, 3, 5][i % 5];
    const x = -(1 + ((i * 4) % (3 * bottom - 1)));
    const other = [4, 2, 4, 6, 10][i % 5];
    const y = 1 + ((i * 3) % (2 * other));
    const [p, , s] = at(MIDS, i + 3);
    const text = (t: number, b: number) => {
      const g = [10, 8, 6, 5, 4, 3, 2, 1].find((k) => t % k === 0 && b % k === 0) ?? 1;
      return b === g ? num(t / b) : `${num(t / g)}/${b / g}`;
    };
    return q(
      `On a number line, point ${p} is at ${text(x, bottom)} and point ${s} is at ${text(y, other)}. Point O is at 0. Find the lengths of the segments. You can enter a fraction such as 7/4.`,
      [
        [`Length of ${p}O`, -x / bottom],
        [`Length of ${p}${s}`, y / other - x / bottom],
      ],
      "Write both coordinates with the same denominator. Then subtract the smaller coordinate from the larger coordinate.",
    );
  },
  (i) => {
    const [up, down, unit, what] = at(VERTICAL, i);
    const high = 12 + ((i * 11) % 43) + (i % 2 ? 0.5 : 0);
    const low = -(5 + ((i * 7) % 26));
    const move = 3 + (i % 5);
    return q(
      `A vertical number line shows ${what} in ${unit}. ${up} is at ${num(high)}. Directly below, ${down} is at ${num(low)}. A camera is at ${num(low + move)}, on the same vertical line.`,
      [
        [`Distance between the highest and the lowest coordinate, in ${unit}`, high - low],
        [`Distance from the camera to the highest coordinate, in ${unit}`, high - low - move],
        [`Distance from the camera to the lowest coordinate, in ${unit}`, move],
      ],
      "Subtract the lower coordinate from the higher coordinate. This rule also works when a coordinate is negative.",
    );
  },
);

// ---------- 423: two constraints ----------

const systemRows = range(200)
  .map((k) => {
    const x = 1 + (k % 6);
    const y = 1 + ((k * 5 + 2) % 7);
    const [a, c] = [2 + ((k * 3) % 5), 2 + ((k * 7) % 4)];
    const [b, d] = [((k * 4) % 9) + 1, ((k * 2) % 7) - 2];
    const total = a * x + b + c * y + d;
    // The second expression e·x + f·y must have the same value. It must give one solution.
    const e = range(7, 1).find(
      (n) =>
        (total - n * x) % y === 0 && (total - n * x) / y > 0 && n * c !== a * ((total - n * x) / y),
    );
    return { x, y, a, b, c, d, total, e: e ?? 0, f: e ? (total - e * x) / y : 0 };
  })
  .filter((r) => r.e > 0 && r.f < 10 && r.c * r.y + r.d > 0 && r.d !== 0 && r.x !== r.y);

const segmentSystem = rotate(
  (i) => {
    const r = systemRows[i];
    const [p, m, s] = at(MIDS, i);
    return q(
      `Point ${m} is between ${p} and ${s}. ${p}${m} = ${line(r.a, "x", r.b)}, ${m}${s} = ${line(r.c, "y", r.d)} and ${p}${s} = ${r.total}. Also, ${p}${s} = ${sum([r.e, "x"], [r.f, "y"])}. Find x and y. Then find the length of ${p}${m}.`,
      [
        ["Value of x", r.x],
        ["Value of y", r.y],
        [`Length of ${p}${m}`, r.a * r.x + r.b],
      ],
      `${p}${s} is known. Write one equation with the sum of the two parts. Write a second equation with the other expression for ${p}${s}.`,
    );
  },
  (i) => {
    const [p, m, s] = at(MIDS, i + 1);
    const x = 3 + ((i * 3) % 8);
    const y = 1 + ((i * 2) % 5);
    // pm = ax + by, ms = cx − dy, and the difference is known.
    const [a, b] = [1 + (i % 3), 2 + (i % 4)];
    const [c, d] = [2 + (i % 2), 1 + (i % 2)];
    const [left, right] = [a * x + b * y, c * x - d * y];
    const cmp = left - right;
    return q(
      `Point ${m} is between ${p} and ${s}. ${p}${m} = ${sum([a, "x"], [b, "y"])}, ${m}${s} = ${sum([c, "x"], [-d, "y"])} and ${p}${s} = ${left + right}. Also, ${p}${m} = ${m}${s}${cmp === 0 ? "" : cmp > 0 ? ` + ${cmp}` : ` − ${-cmp}`}. Find x and y. Then find the length of ${m}${s}.`,
      [
        ["Value of x", x],
        ["Value of y", y],
        [`Length of ${m}${s}`, right],
      ],
      `Write one equation for the sum of the two parts. Write one equation for the comparison of the two parts. Solve the two equations together.`,
    );
  },
  (i) => {
    const x = 2 + ((i * 5) % 7);
    const y = 1 + ((i * 4) % 6) + (i % 2);
    const [a, b, c] = [1 + (i % 3), 3 + (i % 5), 2 + (i % 2)];
    // The two equations must have one solution.
    const d = 1 + (i % 4) + (a * (c + 1) === c * (1 + (i % 4)) ? 1 : 0);
    // Order A, B, C, D. Two known lengths, AC and BD.
    const [ab, bc, cd] = [a * x + b, c * y, d * x + y];
    return q(
      `Points A, B, C and D are on one line in this order. AB = ${line(a, "x", b)}, BC = ${line(c, "y", 0)} and CD = ${sum([d, "x"], [1, "y"])}. AC = ${ab + bc} and BD = ${bc + cd}. Find x and y. Then find AD.`,
      [
        ["Value of x", x],
        ["Value of y", y],
        ["Length of AD", ab + bc + cd],
      ],
      "AC is the sum of AB and BC. BD is the sum of BC and CD. Write an equation for each of these two segments.",
    );
  },
);

// ---------- 424: quadratic expressions ----------

type Quadratic = { good: number; bad: number; b: number; c: number; d: number; total: number };
/** One part is x² + bx + e and the other part is cx + d. The root "bad" makes a part negative. */
const quadraticRows = (goodSign: number, badSign: number): Quadratic[] =>
  pairs(range(8, 2), range(8, 1))
    .flatMap(([g, w]) =>
      [-4, -3, -2, -1, 1, 2, 3, 4, 5].flatMap((c) =>
        [14, 18, 21, 25, 28, 32, 36, 45].map((total) => {
          const [good, bad] = [goodSign * g, badSign * w];
          return { good, bad, b: -(good + bad) - c, c, d: total + good * bad, total };
        }),
      ),
    )
    .filter(({ good, bad, b, c, d }) => {
      const parts = (x: number) => [x * x + b * x, c * x + d];
      return (
        good !== bad &&
        b !== 0 &&
        Math.abs(b) < 10 &&
        d !== 0 &&
        Math.abs(d) < 60 &&
        good + bad !== 0 &&
        parts(good).every((l) => l > 0) &&
        parts(bad).some((l) => l < 0)
      );
    });
const spread = <T>(rows: T[], count: number) =>
  range(count).map((k) => rows[Math.floor(((k + 0.5) * rows.length) / count)]);
const usual = mixed(spread(quadraticRows(1, -1), 20), 7);
const twoPositive = mixed(spread(quadraticRows(1, 1), 20), 7);
const negativeRoot = mixed(spread(quadraticRows(-1, 1), 20), 7);
const quadraticQuestion = (rows: Quadratic[]) => (i: number) => {
  const { good, bad, b, c, d, total } = rows[i];
  const [j, k, l] = at(TRIOS, i + 3);
  const square = sum([1, "x²"], [b, "x"]);
  const other = c < 0 && d > 0 ? sum([d, ""], [c, "x"]) : line(c, "x", d);
  const swap = i % 3 === 1;
  const [first, second] = [good * good + b * good, c * good + d];
  return q(
    `Point ${k} is between ${j} and ${l}. ${j}${k} = ${swap ? other : square}, ${k}${l} = ${swap ? square : other} and ${j}${l} = ${total}. The equation for x has two solutions. One solution gives a negative length. Find the correct lengths.`,
    [
      ["Value of x that gives two positive lengths", good],
      ["Value of x that you must reject", bad],
      [`Length of ${j}${k}`, swap ? second : first],
      [`Length of ${k}${l}`, swap ? first : second],
    ],
    "Write the sum of the two parts equal to the whole. Bring all terms to one side. Graph the expression and read the two zeros. Put each zero into both lengths. Do not reject a solution only because x is negative.",
  );
};
const quadraticSegments = rotate(
  quadraticQuestion(usual),
  quadraticQuestion(twoPositive),
  quadraticQuestion(negativeRoot),
);

// ---------- 425: equal parts ----------

const ROWS = [
  ["fence posts", "post", "feet"],
  ["street lamps", "lamp", "meters"],
  ["trees", "tree", "meters"],
];
const QUEUE = [
  ["You are at the end of a line of people.", "of the line", "feet"],
  ["You are at the back of a straight parade.", "of the parade", "yards"],
];

const equationParts = rotate(
  (i) => {
    const [a, m, b] = at(TRIOS, i + 1);
    const v = at(VARS, i);
    const x = [3, 5, 2.5, 7, 4, 6, 1.5, 9][i % 8];
    const p = 2 + (i % 4);
    const r = p + 2 + 2 * (i % 2);
    const s = 1 + ((i * 3) % 7);
    const t = p * x + s - r * x;
    return q(
      `Point ${m} is the midpoint of segment ${a}${b}. ${a}${m} = ${line(p, v, s)} and ${m}${b} = ${line(r, v, t)}. Find ${v} and the lengths.`,
      [
        [`Value of ${v}`, x],
        [`Length of ${a}${m}`, p * x + s],
        [`Length of ${a}${b}`, 2 * (p * x + s)],
      ],
      "A midpoint makes two equal parts. Set the two expressions equal. The full segment has both parts.",
    );
  },
  (i) => {
    const [start, name, unit] = at(QUEUE, i);
    const person = at(NAMES, i);
    const r = 5 + ((i * 3) % 11);
    const k = 2 + (i % 3);
    const d = 4 + (i % 6);
    const front = k * r + d;
    const back = front - r;
    return q(
      `${start} ${person} is r + ${back} ${unit} in front of you. ${person} is ${line(k, "r", d)} ${unit} from the front ${name}. ${person} is exactly in the middle between you and the front.`,
      [
        ["Value of r", r],
        [`Distance from you to ${person}, in ${unit}`, front],
        [`Distance from you to the front, in ${unit}`, 2 * front],
      ],
      `The two distances are equal, because ${person} is in the middle. Write this as an equation. Then find the full distance.`,
    );
  },
  (i) => {
    const v = at(VARS, i + 2);
    const x = 2 + ((i * 3) % 8);
    const [p, r] = [1 + (i % 3), 3 + (i % 3) + (i % 2)];
    const s = 2 + (i % 5) + (r - p) * x;
    const ab = p * x + s;
    const bc = 3 + ((i * 5) % 13);
    return q(
      `Points A, B, C and D are on one line in this order. Segments AB and CD are congruent. AB = ${line(p, v, s)}, BC = ${bc} and CD = ${line(r, v, ab - r * x)}. Find ${v} and the lengths.`,
      [
        [`Value of ${v}`, x],
        ["Length of CD", ab],
        ["Length of AD", 2 * ab + bc],
      ],
      "Congruent segments have equal lengths. Set the two expressions equal. AD is the sum of three parts.",
    );
  },
  (i) => {
    const v = at(VARS, i + 2);
    const x = 2 + ((i * 3) % 8);
    const p = 2 + (i % 3);
    const s = 1 + (i % 4);
    const ab = p * x + s;
    const r = 2 * p - 1;
    return q(
      `Points A, B, C and D are on one line in this order. B is the midpoint of segment AC. C is the midpoint of segment AD. AB = ${line(p, v, s)} and CD = ${line(r, v, 2 * ab - r * x)}. Find ${v} and the lengths.`,
      [
        [`Value of ${v}`, x],
        ["Length of AC", 2 * ab],
        ["Length of AD", 4 * ab],
      ],
      "AC is two times AB. CD has the same length as AC. Use these two facts to write one equation.",
    );
  },
);

const equalParts = rotate(
  (i) => {
    const [a, m, b] = at(TRIOS, i + 1);
    const n = at(["N", "T", "H", "G", "W"], i);
    const whole = 4 * [7, 5, 9, 6.5, 11, 4, 13, 8, 5.5, 12, 3, 10, 15, 7.5, 14][i % 15];
    return q(
      `Point ${m} is the midpoint of segment ${a}${b}. Point ${n} is the midpoint of segment ${a}${m}. The length of ${a}${b} is ${whole}. Find the lengths.`,
      [
        [`Length of ${m}${b}`, whole / 2],
        [`Length of ${n}${m}`, whole / 4],
        [`Length of ${n}${b}`, (3 * whole) / 4],
      ],
      `Make a sketch. A midpoint makes two equal parts. ${n}${b} is the sum of ${n}${m} and ${m}${b}.`,
    );
  },
  (i) => {
    const [start, name, unit] = at(QUEUE, i);
    const [first, second] = [at(NAMES, i), at(NAMES, i + 3)];
    const d = 2 * (6 + ((i * 4) % 15));
    return q(
      `${start} ${first} is ${d} ${unit} in front of you. ${first} is exactly in the middle between you and the front ${name}. ${second} is exactly in the middle between ${first} and the front.`,
      [
        [`Distance from you to the front, in ${unit}`, 2 * d],
        [`Distance from ${second} to the front, in ${unit}`, d / 2],
        [`Distance from you to ${second}, in ${unit}`, 1.5 * d],
      ],
      `Make a sketch. ${first} makes two equal parts. ${second} makes two equal parts of the part that is in front of ${first}.`,
    );
  },
  (i) => {
    const [things, one, unit] = at(ROWS, i);
    const gap = [6, 8, 7.5, 12, 9, 4.5, 15][i % 7];
    const k = 3 + (i % 4);
    const n = k + 4 + ((i * 3) % 7);
    return q(
      `A straight path has ${n} ${things}. The spaces between them are equal. The distance from the first ${one} to ${one} number ${k} is ${gap * (k - 1)} ${unit}.`,
      [
        [`Distance between one ${one} and the next ${one}, in ${unit}`, gap],
        [`Distance from the first ${one} to the last ${one}, in ${unit}`, gap * (n - 1)],
        [`Distance from ${one} number 2 to ${one} number ${k + 2}, in ${unit}`, gap * k],
      ],
      `Make a sketch. Count the spaces, not the ${things}. The number of spaces is one less than the number of ${things}.`,
    );
  },
  (i) => {
    const ab = 4 + ((i * 7) % 15) + (i % 3 === 2 ? 0.5 : 0);
    const bc = 3 + ((i * 5) % 13);
    return q(
      `Points A, B, C and D are on one line in this order. Segments AB and CD are congruent. BC = ${bc} and AD = ${2 * ab + bc}. Find the lengths.`,
      [
        ["Length of CD", ab],
        ["Length of AC", ab + bc],
        ["Length of BD", ab + bc],
      ],
      "AD is the sum of three parts. Subtract BC first. The other two parts are equal.",
    );
  },
);

// ---------- 426: write the statement ----------

const NONE = "None of the three points";

const writeStatement = rotate(
  (i) => {
    const [a, b, c] = source(4260 + i).shuffle(at(TRIOS, i));
    const v = at(VARS, i);
    const value = 3 + ((i * 3) % 7);
    const [p, s, r, u] = [2 + (i % 5), 1 + ((i * 2) % 7), 1 + (i % 4), 2 + (i % 6)];
    const seg = (x: string, y: string) => [x, y].sort().join("");
    // The number belongs to the whole in one case and to a part in the other two cases.
    const known = i % 3;
    const first = line(p, v, s);
    const n = known === 0 ? (p + r) * value + s + u : r * value + u;
    const [left, right, all] = [
      [first, line(r, v, u), String(n)],
      [first, String(n), line(p + r, v, s + u)],
      [String(n), first, line(p + r, v, s + u)],
    ][known];
    const [x, inner, y] = [a, b, c];
    const group = (e: string) => (e.includes(v) ? `(${e})` : e);
    const equation = (e1: string, e2: string, e3: string) =>
      `${group(e1)} + ${group(e2)} = ${group(e3)}`;
    return q(
      `Point ${inner} is between ${x} and ${y}. ${seg(x, inner)} = ${left}, ${seg(inner, y)} = ${right} and ${seg(x, y)} = ${all}. Write a true statement about the segments. Then write the equation for ${v}.`,
      [
        choice(
          "True statement",
          `${seg(x, inner)} + ${seg(inner, y)} = ${seg(x, y)}`,
          `${seg(x, inner)} + ${seg(x, y)} = ${seg(inner, y)}`,
          `${seg(x, y)} + ${seg(inner, y)} = ${seg(x, inner)}`,
          `${seg(x, inner)} = ${seg(inner, y)}`,
        ),
        choice(
          `Equation for ${v}`,
          equation(left, right, all),
          equation(left, all, right),
          equation(all, right, left),
          `${left} = ${right}`,
        ),
      ],
      "Draw the segment. Put the point that is between the others inside it. The two short parts make the whole segment.",
    );
  },
  (i) => {
    const names = at(FOURS, i);
    // In the second half of each ten, the whole is known and a part is missing.
    const partMissing = i % 10 >= 5;
    let [ab, bc] = [2 + ((i * 3) % 9), 4 + ((i * 5) % 11)];
    const cd = 3 + ((i * 7) % 8);
    // Two parts with the same length would make two segments correct.
    if (!partMissing) {
      if (bc === cd) bc++;
      while (ab === bc || ab === cd || ab + bc === cd || bc + cd === ab) ab++;
    }
    const [p, q1, r, s] = names;
    const [whole, one, rest, value, restLength] = [
      [p + s, p + r, r + s, ab + bc + cd, cd],
      [q1 + s, q1 + r, r + s, bc + cd, cd],
      [p + s, p + q1, q1 + s, ab + bc + cd, bc + cd],
      [p + r, p + q1, q1 + r, ab + bc, bc],
      [p + s, q1 + s, p + q1, ab + bc + cd, ab],
    ][i % 5] as [string, string, string, number, number];
    const all = [p + q1, q1 + r, r + s, p + r, q1 + s, p + s];
    const others = all.filter((x) => x !== rest && x !== whole && x !== one);
    const statement = `Points ${list(names)} are on one line in this order. Complete the statement ${whole} = ${one} + ___.`;
    return q(
      partMissing
        ? `${statement} Then use ${whole} = ${value} and ${one} = ${value - restLength} to write the number for the missing segment.`
        : `${statement} The lengths are ${p}${q1} = ${ab}, ${q1}${r} = ${bc} and ${r}${s} = ${cd}. Then write the number for ${whole}.`,
      [
        choice("Segment that completes the statement", rest, ...others),
        partMissing ? ["Length of the missing segment", restLength] : [`Length of ${whole}`, value],
      ],
      `Draw the four points. Shade ${whole}. Then shade ${one} in a different color. Name the part that is left.`,
    );
  },
  (i) => {
    const r = source(4265 + i);
    const [a, b, c] = r.shuffle(at(TRIOS, i + 4));
    const [short, long] = [3 + ((i * 5) % 14), 6 + ((i * 3) % 16)];
    const seg = (u: string, w: string) => [u, w].sort().join("");
    const middle = i % 4;
    // Middle 3: the numbers do not fit, so no point is between the others.
    const [m, x, y] = [
      [a, b, c],
      [b, a, c],
      [c, a, b],
      [b, a, c],
    ][middle];
    const whole = middle === 3 ? short + long - 1 - (i % 2) : short + long;
    const lengths = [
      [seg(x, m), short],
      [seg(m, y), long],
      [seg(x, y), whole],
    ].sort((p, s) => String(p[0]).localeCompare(String(s[0])));
    return q(
      `Three points ${list([a, b, c].sort())} have these distances: ${lengths.map(([n, l]) => `${n} = ${l}`).join(", ")}. Use the numbers to decide if one point is between the other two points.`,
      [
        pick("Point between the other two points", middle === 3 ? NONE : `Point ${m}`, [
          ...[a, b, c].sort().map((p) => `Point ${p}`),
          NONE,
        ]),
        ["Sum of the two shorter distances", short + long],
      ],
      "Add the two shorter distances. Compare the sum with the longest distance.",
    );
  },
);

// ---------- 427: Distance Formula in context ----------

const TRIPLES = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [20, 21, 29],
  [6, 8, 10],
  [9, 12, 15],
  [12, 16, 20],
];
const PLACES = [
  ["a school", "a park", "kilometers"],
  ["a harbor", "an island", "miles"],
  ["a camp", "a lookout", "kilometers"],
  ["a station", "a museum", "miles"],
];
const SHAPES = ["garden", "sports field", "playground", "sheep pen"];
const flat = (x: number, y: number) => `(${num(x)}, ${num(y)})`;

const distanceProblems = rotate(
  (i) => {
    const [from, to, unit] = at(PLACES, i);
    const [a, b, c] = at(TRIPLES, i * 3);
    const [dx, dy] = i % 2 ? [b, -a] : [a, b];
    const scale = [0.5, 2, 1.5, 3, 0.2, 4, 2.5][i % 7];
    const [x, y] = [-(2 + ((i * 5) % 9)), ((i * 4) % 11) - 6];
    return q(
      `A map has ${from} at ${flat(x, y)} and ${to} at ${flat(x + dx, y + dy)}. Each unit on the map is ${scale} ${unit}. Find the straight distance.`,
      [
        ["Distance on the map, in units", c],
        [`Real distance, in ${unit}`, round(c * scale, 4)],
      ],
      "Subtract the x-coordinates. Subtract the y-coordinates. Use the Distance Formula first and the scale after that.",
    );
  },
  (i) => {
    const [from, to, unit] = at(PLACES, i + 1);
    const [dx, dy] = [2 + ((i * 3) % 8), 3 + ((i * 5) % 7)];
    const [x, y] = [((i * 3) % 9) - 4, 5 - ((i * 2) % 9)];
    const scale = [10, 3, 75, 5, 20][i % 5];
    const d = scale * Math.hypot(dx, dy);
    const limit = Math.round(d) + [2, -2, 3, -3][i % 4];
    return q(
      `A plan has ${from} at ${flat(x, y)} and ${to} at ${flat(x - dx, y + dy)}. Each unit is ${scale} ${unit}. A drone can fly ${limit} ${unit} in one direction. Find the straight distance between the two places. Can the drone reach ${to.replace(/^an? /, "the ")}?`,
      [
        [`Straight distance in ${unit}, rounded to the nearest tenth`, round(d, 1)],
        ["Can the drone reach the place?", limit > d ? "Yes" : "No", ["Yes", "No"]],
      ],
      "Find the distance in units with the Distance Formula. Multiply by the scale before you round. Then compare.",
    );
  },
  (i) => {
    const shape = at(SHAPES, i);
    const [a, b, c] = at(TRIPLES, i * 5 + 1);
    const [x, y] = [((i * 2) % 7) - 3, ((i * 3) % 8) - 2];
    const cost = 3 + (i % 6);
    const turn = i % 2 === 1;
    const third = turn ? flat(x, y + b) : flat(x + a, y + b);
    return q(
      `A ${shape} is a triangle with corners at ${flat(x, y)}, ${flat(x + a, y)} and ${third}. Each unit is 1 meter. A fence goes around the full ${shape}. One meter of fence costs ${cost} dollars.`,
      [
        ["Length of the longest side, in meters", c],
        ["Length of the fence, in meters", a + b + c],
        ["Cost of the fence, in dollars", cost * (a + b + c)],
      ],
      "Two sides are horizontal or vertical. Use the Distance Formula for the side that is not horizontal and not vertical.",
    );
  },
  (i) => {
    const [a1, b1, c1] = at(TRIPLES, i);
    const [a2, b2, c2] = at(TRIPLES, i * 3 + 2 + Math.floor(i / 8));
    const [x, y] = [((i * 4) % 9) - 5, ((i * 5) % 7) - 3];
    const p2 = [x + a1, y + b1];
    const p3 = [p2[0] + b2, p2[1] - a2];
    const unit = i % 2 ? "miles" : "kilometers";
    const longer = c1 > c2 ? "From A to B" : c2 > c1 ? "From B to C" : "Both parts are equal";
    return q(
      `A hiker walks in a straight line from A${flat(x, y)} to B${flat(p2[0], p2[1])}. Then the hiker walks in a straight line from B to C${flat(p3[0], p3[1])}. Each unit is 0.5 ${unit}.`,
      [
        [`Length of the full walk, in ${unit}`, (c1 + c2) / 2],
        pick("Longer part of the walk", longer, [
          "Both parts are equal",
          "From A to B",
          "From B to C",
        ]),
        [`Difference between the two parts, in ${unit}`, Math.abs(c1 - c2) / 2],
      ],
      "Use the Distance Formula two times. Find the distance for each part. Then use the scale.",
    );
  },
);

const skill = (id: string, make: SkillQuestions["make"]): SkillQuestions => ({
  id: `math.us-hs.skill.${id}`,
  make,
});

export const b38: SkillQuestions[] = [
  skill("construct-a-model-that-satisfies-stated-incidence-constraints", constructModel),
  skill("derive-a-supported-conclusion-from-stated-axioms-and-facts", supportedConclusion),
  skill("differentiate-between-synthetic-geometry-and-analytic-geomet", geometryTypes),
  skill("evaluate-whether-a-supplied-candidate-model-satisfies-every-stated-axiom", checkModel),
  skill(
    "evaluate-whether-stated-conclusions-follow-from-axioms-and-diagnose-an-invalid-inference",
    invalidConclusion,
  ),
  skill("understand-the-structure-of-an-axiomatic-system-and-distingu", axiomStructure),
  skill("apply-geometric-postulates-about-points-lines-and-planes-to", postulates),
  skill(
    "determine-the-maximum-number-of-distinct-lines-or-planes-formed-by-point-subsets",
    countSubsets,
  ),
  skill("draw-and-label-figures-that-accurately-represent-given-geome", drawFigures),
  skill("identify-and-name-points-lines-and-planes-from-geometric-fig", nameFigures),
  skill("apply-the-segment-addition-postulate-to-find-missing-segment", segmentAddition),
  skill("classify-and-justify-a-part-whole-segment-inequality-from-betweenness", partWhole),
  skill("find-the-length-of-a-segment-by-reading-coordinates-from-a-n", numberLine),
  skill("model-two-segment-constraints-as-a-linear-system", segmentSystem),
  skill(
    "solve-a-segment-addition-equation-with-quadratic-expressions-and-reject-a-negative-length-root",
    quadraticSegments,
  ),
  skill(
    "use-congruent-subsegments-equal-spacing-or-a-midpoint-to-determine-segment-measures",
    equalParts,
  ),
  skill("solve-an-equation-from-a-midpoint-or-congruent-segments", equationParts),
  skill("write-a-segment-addition-equation-or-statement-from-betweenness", writeStatement),
  skill("apply-the-distance-formula-to-solve-real-world-problems", distanceProblems),
];
