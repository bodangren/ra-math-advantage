import { q, choice, yes, samples, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

/** A choice field from one shared list of options. */
const pick = (label: string, options: string[], correct: string) =>
  choice(label, correct, ...options.filter((option) => option !== correct));

const show = (n: number) => String(n).replace("-", "−");
const pair = (x: number, y: number) => `(${show(x)}, ${show(y)})`;

/** Text for ax² + bx + c. */
function quadratic(a: number, b: number, c: number) {
  const terms: [number, string][] = [
    [a, "x²"],
    [b, "x"],
    [c, ""],
  ];
  return terms
    .filter(([n]) => n !== 0)
    .map(([n, power], j) => {
      const size = Math.abs(n);
      const number = size === 0.5 ? "(1/2)" : size === 1 && power ? "" : String(size);
      return (j ? (n < 0 ? " − " : " + ") : n < 0 ? "−" : "") + number + power;
    })
    .join("");
}

/** The graph of ax² + bx + c from h − width to h + width. The text names only the listed inputs. */
function graph(a: number, b: number, c: number, width: number, named: number[]): Chart {
  const f = (x: number) => a * x * x + b * x + c;
  const h = -b / (2 * a);
  return {
    kind: "curve",
    points: samples(h - width, h + width, 80, f),
    description: `A parabola that opens ${a > 0 ? "up" : "down"}. It passes through ${named
      .map((x) => pair(x, f(x)))
      .join(", ")}. Both arms continue beyond the window.`,
  };
}

const spaces = ["Finite", "Infinite and discrete", "Infinite and continuous"];
const space = (correct: string) => pick("Type of sample space", spaces, correct);

const sampleSpaces: [string, Field[]][] = [
  [
    "A spinner has the sectors A, B and C. Spin it twice. Record the two letters in order.",
    [
      ["Number of outcomes in the sample space", 9],
      ["Number of outcomes with two different letters", 6],
      space(spaces[0]),
    ],
  ],
  [
    "Toss a coin until the first head. Record the number of tosses.",
    [
      choice("Sample space", "{1, 2, 3, 4, …}", "{0, 1, 2, 3, …}", "{1, 2}", "{H, T}"),
      ["Number of outcomes with fewer than 6 tosses", 5],
      space(spaces[1]),
    ],
  ],
  [
    "A team chooses one shirt and one pair of pants. The shirt is blue, white or red. The pants are blue, white, red or black. Record the colors of the shirt and the pants.",
    [
      ["Number of outcomes in the sample space", 12],
      ["Number of outcomes with two different colors", 9],
      space(spaces[0]),
    ],
  ],
  [
    "A point lands at random on a line segment that is 10 m long. Record its exact distance x from the left end, in meters.",
    [
      choice("Sample space", "{x | 0 ≤ x ≤ 10}", "{0, 1, 2, …, 10}", "{x | x ≥ 0}", "{0, 10}"),
      ["Event: the point is closer to the right end. Greatest x that is not in the event", 5],
      space(spaces[2]),
    ],
  ],
  [
    "A box has the letter tiles A, B, C, D and E. Take one tile. Keep it. Take a second tile. Record the two letters in order.",
    [
      ["Number of outcomes in the sample space", 20],
      ["Number of outcomes that contain the letter A", 8],
      space(spaces[0]),
    ],
  ],
  [
    "Roll a die until the first 6. Record the number of rolls before the first 6. Do not count the roll that shows 6.",
    [
      choice(
        "Sample space",
        "{0, 1, 2, 3, …}",
        "{1, 2, 3, 4, …}",
        "{1, 2, 3, 4, 5, 6}",
        "{0, 1, 2, 3, 4, 5}",
      ),
      ["Number of outcomes less than 4", 4],
      space(spaces[1]),
    ],
  ],
  [
    "Choose a pair of students from Ana, Ben, Cho, Dev and Eva. The order of the two students does not matter. Record the pair.",
    [
      ["Number of outcomes in the sample space", 10],
      ["Number of outcomes that include Ana", 4],
      space(spaces[0]),
    ],
  ],
  [
    "A bus comes every 15 minutes. You arrive at a random time. Record your exact wait t, in minutes.",
    [
      choice(
        "Sample space",
        "{t | 0 ≤ t ≤ 15}",
        "{0, 1, 2, …, 15}",
        "{t | t ≥ 15}",
        "{15, 30, 45, …}",
      ),
      ["Event: you wait at most one third of the longest wait. Greatest t in the event", 5],
      space(spaces[2]),
    ],
  ],
  [
    "Toss a coin three times. Record the results in order, for example HTH.",
    [
      ["Number of outcomes in the sample space", 8],
      ["Number of outcomes with exactly two heads", 3],
      space(spaces[0]),
    ],
  ],
  [
    "A machine puts at least 2 L and at most 8 L of water into a tank. Record the exact volume v, in liters.",
    [
      choice("Sample space", "{v | 2 ≤ v ≤ 8}", "{2, 3, 4, 5, 6, 7, 8}", "{v | v ≥ 2}", "{2, 8}"),
      ["Event: v is in the lowest quarter of the possible volumes. Greatest v in the event", 3.5],
      space(spaces[2]),
    ],
  ],
  [
    "Teams A and B play until one team wins two games. There are no ties. Record the winner of each game in order, for example ABA.",
    [
      ["Number of outcomes in the sample space", 6],
      ["Number of outcomes with exactly three games", 4],
      space(spaces[0]),
    ],
  ],
  [
    "Toss a coin until the first tail. Record all the results in order.",
    [
      choice(
        "Sample space",
        "{T, HT, HHT, HHHT, …}",
        "{H, TH, TTH, TTTH, …}",
        "{T, HT, HHT}",
        "{H, T}",
      ),
      ["Number of outcomes with fewer than 4 tosses", 3],
      space(spaces[1]),
    ],
  ],
];

const complements: [string, Field[]][] = [
  [
    "Leah owns 8 of 200 raffle tickets. One winning ticket is selected at random. Event A is “Leah wins”.",
    [
      choice(
        "Complement of A",
        "The winning ticket is not one of Leah’s tickets",
        "The winning ticket is one of Leah’s tickets",
        "Nobody wins",
      ),
      ["P(A)", 8 / 200],
      ["P(not A)", 192 / 200],
    ],
  ],
  [
    "Roll a fair six-sided die. Event A is “the number is greater than 4”.",
    [
      choice(
        "Complement of A",
        "The number is 4 or less",
        "The number is less than 4",
        "The number is 5 or less",
      ),
      ["P(A)", 2 / 6],
      ["P(not A)", 4 / 6],
    ],
  ],
  [
    "The probability of rain on Friday is 0.35. Event A is “it rains on Friday”.",
    [
      choice(
        "Complement of A",
        "It does not rain on Friday",
        "It rains on a different day",
        "It rains on Friday and Saturday",
      ),
      ["P(not A)", 65 / 100],
    ],
  ],
  [
    "A bag has 12 blue tiles, 9 red tiles and 9 green tiles. Choose one tile at random. Event A is “the tile is blue”.",
    [
      choice(
        "Complement of A",
        "The tile is red or green",
        "The tile is red",
        "The tile is blue or green",
      ),
      ["P(A)", 12 / 30],
      ["P(not A)", 18 / 30],
    ],
  ],
  [
    "The probability that a player does not win a game is 7/12. A tie counts as “does not win”. Event A is “the player does not win”.",
    [
      choice("Complement of A", "The player wins", "The player loses", "The game is a tie"),
      ["P(not A)", 5 / 12],
    ],
  ],
  [
    "Toss a fair coin three times. Event A is “there is at least one head”.",
    [
      choice(
        "Complement of A",
        "All three tosses are tails",
        "There is at least one tail",
        "There is exactly one head",
      ),
      ["P(not A)", 1 / 8],
      ["P(A)", 7 / 8],
    ],
  ],
  [
    "A class has 28 students. 7 walk to school, 16 take the bus and 5 come by car. Choose one student at random. Event A is “the student takes the bus”.",
    [
      choice(
        "Complement of A",
        "The student walks or comes by car",
        "The student walks",
        "The student does not come by car",
      ),
      ["P(A)", 16 / 28],
      ["P(not A)", 12 / 28],
    ],
  ],
  [
    "Roll two fair six-sided dice. Event A is “the two dice show the same number”.",
    [
      choice(
        "Complement of A",
        "The two dice show different numbers",
        "Neither die shows 6",
        "Both dice show 6",
      ),
      ["P(A)", 6 / 36],
      ["P(not A)", 30 / 36],
    ],
  ],
  [
    "Choose a whole number from 1 to 20 at random. Event A is “the number is a multiple of 3”.",
    [
      choice(
        "Complement of A",
        "The number is not a multiple of 3",
        "The number is even",
        "The number is less than 3",
      ),
      ["P(A)", 6 / 20],
      ["P(not A)", 14 / 20],
    ],
  ],
  [
    "1.6% of the parts from a machine have a fault. Choose one part at random. Event A is “the part has a fault”.",
    [
      choice(
        "Complement of A",
        "The part has no fault",
        "All the parts have a fault",
        "The part has two faults",
      ),
      ["P(not A), as a decimal", 984 / 1000],
    ],
  ],
  [
    "A spinner has 8 equal sectors. 3 are red, 2 are green and 3 are blue. Spin it once. Event A is “the sector is red or green”.",
    [
      choice(
        "Complement of A",
        "The sector is blue",
        "The sector is red and green",
        "The sector is not red",
      ),
      ["P(A)", 5 / 8],
      ["P(not A)", 3 / 8],
    ],
  ],
  [
    "A standard deck has 52 cards. 4 of them are kings. Draw one card at random. Event A is “the card is a king”.",
    [
      choice(
        "Complement of A",
        "The card is any card that is not a king",
        "The card is a queen",
        "The card is a red king",
      ),
      ["P(A)", 4 / 52],
      ["P(not A)", 48 / 52],
    ],
  ],
];

type Rule = [text: string, test: (n: number) => boolean];
const multiple = (k: number): Rule => [`a multiple of ${k}`, (n) => n % k === 0];
const factor = (k: number): Rule => [`a factor of ${k}`, (n) => k % n === 0];
const above = (k: number): Rule => [`greater than ${k}`, (n) => n > k];
const below = (k: number): Rule => [`less than ${k}`, (n) => n < k];
const even: Rule = ["an even number", (n) => n % 2 === 0];
const odd: Rule = ["an odd number", (n) => n % 2 === 1];
const prime: Rule = ["a prime number", (n) => [2, 3, 5, 7, 11, 13, 17, 19].includes(n)];
const eventPairs: [number, Rule, Rule][] = [
  [20, multiple(3), above(14)],
  [12, multiple(4), even],
  [15, odd, prime],
  [10, above(6), below(5)],
  [18, factor(18), even],
  [16, factor(16), below(6)],
  [8, prime, above(4)],
  [20, multiple(4), multiple(6)],
  [14, above(8), odd],
  [20, multiple(5), even],
  [12, factor(12), multiple(3)],
  [15, multiple(7), below(4)],
];

const conditional: [string, Field[]][] = [
  [
    "A plate has 5 oat cookies and 7 chocolate cookies. You eat one at random. Then you take another at random.",
    [
      ["P(the first is chocolate)", 7 / 12],
      ["P(the second is chocolate, given that the first is chocolate)", 6 / 11],
      ["P(both are chocolate)", 42 / 132],
    ],
  ],
  [
    "A bag has 4 red and 6 green counters. Take one at random and keep it. Then take another at random.",
    [
      ["P(the first is red)", 4 / 10],
      ["P(the second is green, given that the first is red)", 6 / 9],
      ["P(red first and green second)", 24 / 90],
    ],
  ],
  [
    "The probability of rain is 0.4. If it rains, the probability that the bus is late is 0.25.",
    [
      ["P(it rains and the bus is late)", 10 / 100],
      ["P(it rains and the bus is not late)", 30 / 100],
    ],
  ],
  [
    "A standard deck has 52 cards. 4 of them are aces. Draw one card at random and keep it. Then draw another.",
    [
      ["P(the first is an ace)", 4 / 52],
      ["P(the second is an ace, given that the first is an ace)", 3 / 51],
      ["P(both are aces)", 12 / 2652],
    ],
  ],
  [
    "A drawer has 8 black, 4 white and 3 gray socks. Take one sock at random and keep it. Then take another at random.",
    [
      ["P(the first is white)", 4 / 15],
      ["P(the second is gray, given that the first is white)", 3 / 14],
      ["P(white first and gray second)", 12 / 210],
    ],
  ],
  [
    "Six letter tiles spell BANANA. Take one tile at random and keep it. Then take another at random.",
    [
      ["P(the first is A)", 3 / 6],
      ["P(the second is A, given that the first is A)", 2 / 5],
      ["P(both are A)", 6 / 30],
    ],
  ],
  [
    "A box has 10 phones. 3 of them do not work. Test one at random. Do not put it back. Then test another at random.",
    [
      ["P(the first works)", 7 / 10],
      ["P(the second works, given that the first works)", 6 / 9],
      ["P(both work)", 42 / 90],
    ],
  ],
  [
    "A bag has 5 red balls and some blue balls. Take one ball at random and keep it. Then take another. P(the first is red) = 1/2 and P(both are red) = 2/9.",
    [
      ["P(the second is red, given that the first is red)", 4 / 9],
      ["Number of blue balls in the full bag", 5],
    ],
  ],
  [
    "Cards have the numbers 1 to 9. Take one card at random and keep it. Then take another at random.",
    [
      ["P(the first is even)", 4 / 9],
      ["P(the second is odd, given that the first is even)", 5 / 8],
      ["P(even first and odd second)", 20 / 72],
    ],
  ],
  [
    "2/3 of the seeds in a box are bean seeds. 9/10 of the bean seeds grow. Choose one seed at random.",
    [
      ["P(it is a bean seed and it grows)", 18 / 30],
      ["P(it is a bean seed and it does not grow)", 2 / 30],
    ],
  ],
  [
    "Kim has 4 of the 16 raffle tickets. One winning ticket is drawn at random and is not put back. Then a second winning ticket is drawn.",
    [
      ["P(the first is not Kim’s)", 12 / 16],
      ["P(the second is not Kim’s, given that the first is not Kim’s)", 11 / 15],
      ["P(Kim wins neither prize)", 132 / 240],
    ],
  ],
  [
    "A club has 9 girls and 6 boys. Choose a leader at random. Then choose a different student as the assistant at random.",
    [
      ["P(the leader is a boy)", 6 / 15],
      ["P(the assistant is a girl, given that the leader is a boy)", 9 / 14],
      ["P(the leader is a boy and the assistant is a girl)", 54 / 210],
    ],
  ],
];

const relation = (correct: string) =>
  choice("The two events are", correct, correct === "Independent" ? "Dependent" : "Independent");
const draws = ["With replacement", "Without replacement", "Both ways", "Neither way"];
const bothWays = (prompt: string, one: string, two: string) =>
  `${prompt} Draw one at random, then draw another at random. Find the probability of ${one} first and ${two} second in two cases: the first is put back before the second draw (with replacement), and the first is not put back (without replacement).`;

const independence: [string, Field[]][] = [
  [
    bothWays("A bag has 3 blue and 5 green counters.", "blue", "green"),
    [
      ["Probability with replacement", 15 / 64],
      ["Probability without replacement", 15 / 56],
      pick("In which case are the draws independent?", draws, draws[0]),
    ],
  ],
  [
    "Roll a fair six-sided die and toss a fair coin. Event A is “the die shows more than 4”. Event B is “the coin shows heads”.",
    [relation("Independent"), ["P(B, given A)", 1 / 2], ["P(A and B)", 2 / 12]],
  ],
  [
    "Cards have the numbers 1 to 10. Take one at random and keep it. Then take another at random. Event A is “the first number is greater than 7”. Event B is “the second number is greater than 7”.",
    [relation("Dependent"), ["P(B, given A)", 2 / 9], ["P(A and B)", 6 / 90]],
  ],
  [
    bothWays("A bag has 6 red and 4 yellow counters.", "red", "red"),
    [
      ["Probability with replacement", 36 / 100],
      ["Probability without replacement", 30 / 90],
      pick("In which case are the draws dependent?", draws, draws[1]),
    ],
  ],
  [
    "A spinner has 5 equal sectors. 2 of them are blue. Spin it twice. Event A is “the first spin is blue”. Event B is “the second spin is blue”.",
    [relation("Independent"), ["P(B, given A)", 2 / 5], ["P(A and B)", 4 / 25]],
  ],
  [
    "A group has 8 boys and 4 girls. Choose one helper at random. Then choose a different helper at random. Event A is “the first helper is a girl”. Event B is “the second helper is a girl”.",
    [relation("Dependent"), ["P(B, given A)", 3 / 11], ["P(A and B)", 12 / 132]],
  ],
  [
    bothWays("A bag has 2 red, 5 white and 3 black balls.", "white", "black"),
    [
      ["Probability with replacement", 15 / 100],
      ["Probability without replacement", 15 / 90],
      pick("In which case are the draws dependent?", draws, draws[1]),
    ],
  ],
  [
    "For two events, P(A) = 1/2, P(B) = 1/3 and P(A and B) = 1/5.",
    [relation("Dependent"), ["P(A) · P(B)", 1 / 6], ["P(B, given A)", 2 / 5]],
  ],
  [
    "For two events, P(A) = 3/5, P(B) = 1/4 and P(A and B) = 3/20.",
    [relation("Independent"), ["P(A) · P(B)", 3 / 20], ["P(B, given A)", 1 / 4]],
  ],
  [
    bothWays("A shelf has 5 math books and 4 art books.", "a math book", "a math book"),
    [
      ["Probability with replacement", 25 / 81],
      ["Probability without replacement", 20 / 72],
      pick("In which case are the draws independent?", draws, draws[0]),
    ],
  ],
  [
    "Box 1 has 2 red and 3 blue pens. Box 2 has 4 red and 5 blue pens. Take one pen at random from each box. Event A is “the pen from box 1 is red”. Event B is “the pen from box 2 is red”.",
    [relation("Independent"), ["P(B, given A)", 4 / 9], ["P(A and B)", 8 / 45]],
  ],
  [
    "A bowl has 9 green and 3 purple grapes. Mia eats one at random. Then she eats another at random. Event A is “the first grape is green”. Event B is “the second grape is purple”.",
    [relation("Dependent"), ["P(B, given A)", 3 / 11], ["P(A and B)", 27 / 132]],
  ],
];

const products: [string, Field[]][] = [
  [
    "A bag has 4 green and 6 white balls. Take one at random. Put it back and mix the bag. Take a ball again.",
    [
      ["Total number of balls in the bag at the second draw", 10],
      ["P(green first)", 4 / 10],
      ["P(white second)", 6 / 10],
      ["P(green first and white second)", 24 / 100],
    ],
  ],
  [
    "Roll a fair six-sided die twice.",
    [
      ["P(the first roll is 6)", 1 / 6],
      ["P(the second roll is even)", 3 / 6],
      ["P(6 first and an even number second)", 3 / 36],
    ],
  ],
  [
    "A player makes each free throw with probability 0.7. The throws are independent. The player throws twice.",
    [
      ["P(the player makes both)", 49 / 100],
      ["P(the player misses both)", 9 / 100],
      ["P(the player makes the first and misses the second)", 21 / 100],
    ],
  ],
  [
    "A spinner has 8 equal sectors. 3 of them are red. Spin it twice.",
    [
      ["P(the first spin is red)", 3 / 8],
      ["P(the second spin is not red)", 5 / 8],
      ["P(red first and not red second)", 15 / 64],
    ],
  ],
  [
    "A bag has 5 red, 2 blue and 8 yellow counters. Take one at random. Put it back and mix the bag. Take a counter again.",
    [
      ["Number of blue counters in the bag at the second draw", 2],
      ["P(blue second)", 2 / 15],
      ["P(blue both times)", 4 / 225],
    ],
  ],
  [
    "Machine A works on a given day with probability 9/10. Machine B works with probability 4/5. The machines are independent.",
    [
      ["P(both machines work)", 36 / 50],
      ["P(neither machine works)", 1 / 50],
    ],
  ],
  [
    "A standard deck has 52 cards, with 4 aces and 13 hearts. Draw one card at random. Put it back and mix the deck. Draw a card again.",
    [
      ["P(the first card is an ace)", 4 / 52],
      ["P(the second card is a heart)", 13 / 52],
      ["P(ace first and heart second)", 1 / 52],
    ],
  ],
  [
    "Events A and B are independent. P(A) = 3/8 and P(A and B) = 1/6.",
    [
      ["P(B)", 4 / 9],
      ["P(B, given A)", 4 / 9],
    ],
  ],
  [
    "A computer makes a two-digit code. It chooses each digit at random from 0 to 9. The digits can repeat.",
    [
      ["P(the first digit is odd)", 5 / 10],
      ["P(the second digit is 7)", 1 / 10],
      ["P(odd first and 7 second)", 5 / 100],
    ],
  ],
  [
    "A bag has 7 black and 5 white balls. Take one at random. Put it back and mix the bag. Take a ball again.",
    [
      ["P(black first and white second)", 35 / 144],
      ["P(white first and black second)", 35 / 144],
      ["P(white both times)", 25 / 144],
    ],
  ],
  [
    "Toss a fair coin. Then roll a fair six-sided die.",
    [
      ["P(the coin shows tails)", 1 / 2],
      ["P(the die shows less than 3)", 2 / 6],
      ["P(tails and a number less than 3)", 2 / 12],
    ],
  ],
  [
    "Cards have the numbers 1 to 12. Take one at random. Put it back and mix the cards. Take a card again.",
    [
      ["P(the first number is a multiple of 5)", 2 / 12],
      ["P(the second number is greater than 8)", 4 / 12],
      ["P(a multiple of 5 first and a number greater than 8 second)", 8 / 144],
    ],
  ],
];

const averages = ["The player gains", "The player loses", "The player breaks even"];
const average = (correct: string) => pick("Average result over many games", averages, correct);
const expected: [string, Field[]][] = [
  [
    "100 plates have prize tags. 60 pay $5, 30 pay $20, 9 pay $50 and 1 pays $500. Select one plate at random.",
    [
      ["Probability of the $20 prize", 30 / 100],
      ["Expected value of the prize ($)", 1850 / 100],
    ],
  ],
  [
    "X is the number of goals in a game. X = 0, 1, 2, 3 with probabilities 0.1, 0.3, 0.4, 0.2.",
    [["Expected value E(X)", 17 / 10]],
  ],
  [
    "A game costs $4. You win a $10 prize with probability 1/5 and a $5 prize with probability 1/5. If not, you get no prize.",
    [
      ["Expected prize ($)", 3],
      ["Expected net result: expected prize minus cost ($)", -1],
      average(averages[1]),
    ],
  ],
  [
    "A spinner has 4 equal sectors. The sectors score 2, −3, 6 and 1 points. Spin it once.",
    [["Expected score (points)", 6 / 4], average(averages[0])],
  ],
  [
    "X can be 2, 5 or 8. P(X = 2) = 0.5 and P(X = 8) = 0.2.",
    [
      ["P(X = 5)", 3 / 10],
      ["Expected value E(X)", 41 / 10],
    ],
  ],
  [
    "In game A, you win $12 with probability 1/4. If not, you lose $2. In game B, you win $5 with probability 1/2. If not, you lose $1.",
    [
      ["Expected value of game A ($)", 6 / 4],
      ["Expected value of game B ($)", 2],
      choice("Game with the better expected value", "Game B", "Game A", "They are equal"),
    ],
  ],
  [
    "A company sells an insurance policy for $35. It pays $10,000 on a policy with probability 1/500. If not, it pays nothing.",
    [
      ["Expected payment per policy ($)", 20],
      ["Expected profit of the company per policy ($)", 15],
    ],
  ],
  [
    "Roll a fair six-sided die. You get $3 for each dot on the top face. The game costs $12.",
    [
      ["Expected prize ($)", 63 / 6],
      ["Expected net result: expected prize minus cost ($)", -9 / 6],
      average(averages[1]),
    ],
  ],
  [
    "A test question has 5 choices. A correct answer scores 4 points. A wrong answer scores −1 point. A player guesses at random.",
    [
      ["Probability of a correct answer", 1 / 5],
      ["Expected score (points)", 0],
      average(averages[2]),
    ],
  ],
  [
    "Plan A gains $50,000 with probability 0.6 and loses $30,000 with probability 0.4. Plan B gains $100,000 with probability 0.3 and loses $20,000 with probability 0.7.",
    [
      ["Expected value of plan A ($)", 18000],
      ["Expected value of plan B ($)", 16000],
      choice("Plan with the better expected value", "Plan A", "Plan B", "They are equal"),
    ],
  ],
  [
    "A raffle sells 500 tickets for $2 each. One ticket wins $400 and four tickets win $50 each. You buy one ticket.",
    [
      ["Expected prize ($)", 600 / 500],
      ["Expected net result: expected prize minus ticket price ($)", -400 / 500],
    ],
  ],
  [
    "A game pays $2 with probability 0.7 and a larger prize of w dollars with probability 0.3. The expected value of the prize is $5.",
    [["w ($)", 12]],
  ],
];

/** Equation text, scale factor without sign, reflection, units right, units up. */
const transformations: [string, number, boolean, number, number][] = [
  ["y = −3(x + 2)² + 1", 3, true, -2, 1],
  ["y = (1/2)(x − 4)² − 6", 1 / 2, false, 4, -6],
  ["y = −7 − (5/3)x²", 5 / 3, true, 0, -7],
  ["y = (x + 5)² − 3", 1, false, -5, -3],
  ["y = 4(x − 1)²", 4, false, 1, 0],
  ["y = −(1/4)(x + 3)² + 8", 1 / 4, true, -3, 8],
  ["y = 6 − (x − 2)²", 1, true, 2, 6],
  ["y = 9 + (2/3)x²", 2 / 3, false, 0, 9],
  ["y = 5(x + 7)² − 4", 5, false, -7, -4],
  ["y = −(3/4)(x − 6)² − 2", 3 / 4, true, 6, -2],
  ["y = −2(x − 8)² + 5", 2, true, 8, 5],
  ["y = (x − 9)² + 7", 1, false, 9, 7],
];

/** a, h, k, half of the window width, input of the second point. */
const vertexGraphs: [number, number, number, number, number][] = [
  [2, 1, -4, 2, 3],
  [-1, -2, 4, 3, 0],
  [1 / 2, -1, -2, 4, 3],
  [-2, 3, 5, 2, 4],
  [3, -2, -1, 1.7, -1],
  [-1 / 2, 2, 3, 4, 4],
  [1 / 4, 2, 1, 5, 4],
  [-3, 1, 6, 1.7, 2],
  [1, -3, 2, 2.8, -1],
  [-1 / 4, -1, 2, 5, 3],
  [3 / 2, 4, -5, 2.4, 6],
  [-1 / 3, 2, 3, 5, 5],
];

const count = "Number of real solutions";
const integers = (low: number, high: number): Field[] => [
  [count, 2],
  ["The smaller solution is between two consecutive integers. The lesser integer", low],
  ["The larger solution is between two consecutive integers. The lesser integer", high],
];
const exact = (low: number, high: number): Field[] => [
  [count, 2],
  ["Smaller solution, x", low],
  ["Larger solution, x", high],
];
const lowHigh = (n: number, h: number, k: number): Field[] => [
  [count, n],
  ["Vertex, x-coordinate", h],
  ["Vertex, y-coordinate", k],
];
/** Equation, coefficients of the related function, window, inputs that the text names, fields. */
const byGraph: [string, [number, number, number], number, number[], Field[]][] = [
  ["x² + 2x − 3 = 0", [1, 2, -3], 3, [-2, -1, 0], exact(-3, 1)],
  ["−x² + 4x − 3 = 0", [-1, 4, -3], 2.9, [0, 2, 4], exact(1, 3)],
  ["x² − 6x + 9 = 0", [1, -6, 9], 3, [1, 2, 4, 5], lowHigh(1, 3, 0)],
  ["x² − 4x + 1 = 0", [1, -4, 1], 3, [0, 1, 2, 3, 4], integers(0, 3)],
  ["x² + 2x + 3 = 0", [1, 2, 3], 2.8, [-3, -2, 0, 1], lowHigh(0, -1, 2)],
  ["x² − x = 6", [1, -1, -6], 3, [-1, 0, 1, 2], exact(-2, 3)],
  ["−x² − 2x + 5 = 0", [-1, -2, 5], 3, [-4, -3, -1, 1, 2], integers(-4, 1)],
  ["", [1, 1, -12], 0, [], exact(-4, 3)],
  ["−x² − 8x − 16 = 0", [-1, -8, -16], 2.9, [-6, -5, -3, -2], lowHigh(1, -4, 0)],
  ["2x² − 4x − 6 = 0", [2, -4, -6], 2.2, [0, 1, 2], exact(-1, 3)],
  ["−x² + 4x − 6 = 0", [-1, 4, -6], 2.6, [0, 1, 3, 4], lowHigh(0, 2, -2)],
  ["(1/2)x² = x + 4", [1 / 2, -1, -4], 4, [0, 1, 2], exact(-2, 4)],
];

/** a, b, c of the function. */
const squares: [number, number, number][] = [
  [1, -10, 18],
  [-1, 4, 1],
  [1, 6, 13],
  [2, 16, 30],
  [-1, -8, -9],
  [1, -3, 5],
  [-2, 12, -10],
  [3, -6, -5],
  [-1, 5, 1],
  [1 / 2, -6, 20],
  [-1, 2, -6],
  [-3, -12, -2],
];

type Sale = {
  seller: string;
  item: string;
  price: number;
  step: number;
  sales: number;
  change: number;
  up: boolean;
  cost?: number;
};
const sale = (
  seller: string,
  item: string,
  price: number,
  step: number,
  sales: number,
  change: number,
  up: boolean,
  cost?: number,
): Sale => ({ seller, item, price, step, sales, change, up, cost });
const dollars = (n: number) => "$" + (Number.isInteger(n) ? String(n) : n.toFixed(2));
const story = (s: Sale) =>
  `${s.seller} sells ${s.sales} ${s.item} each week at ${dollars(s.price)} each.${
    s.cost ? ` Each one costs the seller ${dollars(s.cost)}.` : ""
  } Each ${dollars(s.step)} price ${s.up ? "increase" : "cut"} ${s.up ? "loses" : "adds"} ${
    s.change
  } sales. Let x be the number of price ${s.up ? "increases" : "cuts"}.`;

const sales: Sale[] = [
  sale("A museum", "passes", 15, 2, 300, 10, true),
  sale("A park", "permits", 60, 5, 240, 12, true),
  sale("A shop", "bags", 40, 2, 50, 6, false),
  sale("A bakery", "cakes", 25, 1, 90, 3, true, 10),
  sale("A cinema", "tickets", 12, 1, 400, 50, false),
  sale("A farm", "baskets", 18, 3, 160, 20, true, 6),
  sale("A store", "lamps", 75, 5, 30, 4, false, 45),
  sale("A club", "shirts", 20, 4, 120, 15, true),
  sale("A studio", "prints", 90, 10, 24, 3, false),
  sale("A school", "calendars", 14, 1, 150, 8, true, 5),
  sale("A cafe", "mugs", 16, 2, 70, 25, false, 6),
  sale("A gym", "day passes", 9, 0.5, 200, 10, true),
];

const modelFields = (s: Sale): Field[] => {
  const first = s.price - (s.cost ?? 0);
  const d = s.up ? s.step : -s.step;
  const m = s.up ? -s.change : s.change;
  return [
    [`${s.cost ? "Profit per item" : "Price"} rule, coefficient of x`, d],
    ["Sales rule, coefficient of x", m],
    ["a", d * m],
    ["b", first * m + s.sales * d],
    ["c", first * s.sales],
  ];
};

const best = (
  s: Sale,
  x: number,
  price: number,
  most: number,
  prompt?: string,
): [string, Field[]] => [
  prompt ??
    `${story(s)} Write the ${s.cost ? "profit" : "revenue"} as a function of x. Then find its maximum.`,
  [
    [`Number of price ${s.up ? "increases" : "cuts"} at the maximum, x`, x],
    ["Price of one item at the maximum ($)", price],
    [`Maximum weekly ${s.cost ? "profit" : "revenue"} ($)`, most],
  ],
];
const maxima: [string, Field[]][] = [
  best(sale("A theater", "tickets", 10, 1, 300, 10, true), 10, 20, 4000),
  [
    "A workshop makes x tables in one week. Its weekly profit is P(x) = −2x² + 80x − 350 dollars. Find its maximum.",
    [
      ["Value of x at the maximum", 20],
      ["Maximum value of P(x)", 450],
      choice(
        "Meaning of the value of x at the maximum",
        "The number of tables that gives the greatest profit",
        "The greatest profit in dollars",
        "The number of tables that gives zero profit",
      ),
    ],
  ],
  best(sale("A shop", "coats", 60, 2, 80, 8, false), 10, 40, 6400),
  best(
    sale("", "", 24, 2, 180, 10, true),
    3,
    30,
    4500,
    "A museum sells passes. After x price increases, one pass costs 24 + 2x dollars and the museum sells 180 − 10x passes each week. The revenue is R(x) = (24 + 2x)(180 − 10x) dollars. Find its maximum.",
  ),
  best(sale("A bakery", "pies", 25, 1, 200, 8, true, 10), 5, 30, 3200),
  [
    "A band sells tickets at x dollars each. Its profit from one show is P(x) = −5x² + 150x − 625 dollars. Find its maximum.",
    [
      ["Value of x at the maximum", 15],
      ["Maximum value of P(x)", 500],
      choice(
        "Meaning of the maximum value of P(x)",
        "The greatest profit in dollars",
        "The best ticket price in dollars",
        "The number of tickets that the band sells",
      ),
    ],
  ],
  best(sale("A store", "lamps", 90, 5, 30, 15, false, 50), 3, 75, 1875),
  best(sale("A park", "permits", 50, 5, 360, 20, true), 4, 70, 19600),
  [
    "A factory makes x bikes in one month. Its monthly profit is P(x) = −(1/2)x² + 60x − 1000 dollars. Find its maximum.",
    [
      ["Value of x at the maximum", 60],
      ["Maximum value of P(x)", 800],
      ["Profit in dollars if the factory makes 10 more bikes than the best number", 750],
    ],
  ],
  best(sale("A cafe", "sandwiches", 8, 0.5, 100, 10, false), 3, 6.5, 845),
  best(
    sale("", "", 10, 2, 150, 6, true),
    10,
    30,
    2700,
    "After x price increases, a club sells a shirt for 10 + 2x dollars. Its weekly revenue is R(x) = −12x² + 240x + 1500 dollars. Find its maximum.",
  ),
  [
    "A store sells 110 games each week at $40 each. The store can raise the price by any amount. Each increase of $1 loses 2 sales. Let x be the price increase in dollars. Write the revenue as a function of x. Then find its maximum.",
    [
      ["Price increase at the maximum, x ($)", 15 / 2],
      ["Price of one game at the maximum ($)", 95 / 2],
      ["Maximum weekly revenue ($)", 9025 / 2],
    ],
  ],
];

const between = (low: number, high: number, correct: number): Field[] => {
  // The letters keep the values of the intercepts out of the options.
  const options = ["[p, r]", "(p, r)", "(−∞, p] ∪ [r, ∞)", "(−∞, p) ∪ (r, ∞)"];
  return [
    ["Left x-intercept, p", low],
    ["Right x-intercept, r", high],
    pick("Solution set", options, options[correct]),
  ];
};
const special = (n: number, h: number, k: number, correct: number): Field[] => {
  const options = [
    "All real numbers",
    "No real solutions",
    `Only x = ${show(h)}`,
    `All real numbers except x = ${show(h)}`,
  ];
  return [
    ["Number of x-intercepts", n],
    ["Vertex, y-coordinate", k],
    pick("Solution set", options, options[correct]),
  ];
};
/** Inequality, coefficients of the related function, window, inputs that the text names, fields. */
const inequalities: [string, [number, number, number], number, number[], Field[]][] = [
  ["x² − 2x − 3 ≤ 0", [1, -2, -3], 3, [0, 1, 2], between(-1, 3, 0)],
  ["x² + 2x − 3 > 0", [1, 2, -3], 3, [-2, -1, 0], between(-3, 1, 3)],
  ["−x² + 4x ≥ 0", [-1, 4, 0], 3, [1, 2, 3], between(0, 4, 0)],
  ["x² − 4x + 5 > 0", [1, -4, 5], 2.9, [0, 1, 3, 4], special(0, 2, 1, 0)],
  ["−x² − 6x − 5 < 0", [-1, -6, -5], 3, [-4, -3, -2], between(-5, -1, 3)],
  ["x² − 4 < 0", [1, 0, -4], 3, [-1, 0, 1], between(-2, 2, 1)],
  ["x² + 6x + 9 ≤ 0", [1, 6, 9], 3, [-5, -4, -2, -1], special(1, -3, 0, 2)],
  ["2x² − 8x + 6 ≥ 0", [2, -8, 6], 2, [0, 2, 4], between(1, 3, 2)],
  ["−x² + 2x − 3 ≥ 0", [-1, 2, -3], 2.6, [-1, 0, 2, 3], special(0, 1, -2, 1)],
  ["−x² + 4x + 5 > 0", [-1, 4, 5], 3.2, [0, 2, 4], between(-1, 5, 1)],
  ["x² − x ≥ 6", [1, -1, -6], 3, [-1, 0, 1, 2], between(-2, 3, 2)],
  ["−x² − 4x − 4 < 0", [-1, -4, -4], 3, [-4, -3, -1, 0], special(1, -2, 0, 3)],
];

/** Equation, domain boundary, domain goes up, range boundary, range goes up. */
const roots: [string, number, boolean, number, boolean][] = [
  ["y = √(3x − 5) + 2", 5 / 3, true, 2, true],
  ["y = −√(x + 4) + 1", -4, true, 1, false],
  ["y = √(8 − 2x) − 3", 4, false, -3, true],
  ["y = −2√(5 − x) + 6", 5, false, 6, false],
  ["y = 4√(2x + 7)", -7 / 2, true, 0, true],
  ["y = 5 − √(4x − 3)", 3 / 4, true, 5, false],
  ["y = √(−3x − 18) + 8", -6, false, 8, true],
  ["y = −3√(1 − 4x) − 2", 1 / 4, false, -2, false],
  ["y = 2√(5x + 10) − 7", -2, true, -7, true],
  ["y = −√(6x − 9) − 4", 3 / 2, true, -4, false],
  ["y = 10 + √(7 − 5x)", 7 / 5, false, 10, true],
  ["y = −√(−x − 8) + 3", -8, false, 3, false],
];
const limit = (name: string, up: boolean) =>
  pick(
    `${name} of the function`,
    ["At or above the boundary", "At or below the boundary", "All real numbers"],
    up ? "At or above the boundary" : "At or below the boundary",
  );

/** Function, slope, intercept, remainder and the remainder label. */
const slants: [string, number, number, number, string?][] = [
  ["(x² + 3x − 3)/(x + 5)", 1, -2, 7],
  ["(3x² − 5x − 6)/(x − 2)", 3, 1, -4],
  ["(−x² + 3x + 6)/(x + 1)", -1, 4, 2],
  ["(4x² − 4x + 2)/(2x + 1)", 2, -3, 5],
  ["(x² + 2)/(x − 3)", 1, 3, 11],
  ["(5x² − 2x)/(x + 2)", 5, -12, 24],
  ["(2x³ + x² − 4x + 3)/(x² − 1)", 2, 1, -2, "Coefficient of x in the remainder"],
  ["(x² + 4x + 1)/(2x − 2)", 1 / 2, 5 / 2, 6],
  ["(−2x² + 3x + 5)/(x − 4)", -2, -5, -15],
  ["(4x² + 12x + 7)/(x + 3)", 4, 0, 7],
  ["(3x³ − x + 5)/(x² + 2x)", 3, -6, 11, "Coefficient of x in the remainder"],
  ["(1 + 9x − 2x²)/(x − 3)", -2, 3, 10],
];

const lines = (vertical: number, m: number, b: number): Field[] => [
  ["Vertical asymptote, x =", vertical],
  ["Oblique asymptote y = mx + b, m", m],
  ["Oblique asymptote y = mx + b, b", b],
];
const right = (correct: string) =>
  pick(
    "Position of the right branch",
    ["Above the oblique asymptote", "Below the oblique asymptote", "On the oblique asymptote"],
    correct,
  );
/** Two branches as solid curves and the oblique asymptote as a dashed line. */
function branches(
  f: (x: number) => number,
  line: (x: number) => number,
  [x0, x1, x2, x3]: number[],
  description: string,
): Chart {
  const left = samples(x0, x1, 60, f);
  return {
    kind: "curve",
    points: [...left, ...samples(x2, x3, 60, f)],
    split: left.length,
    comparison: samples(x0, x3, 1, line),
    description,
  };
}
const analyze = (rule: string, more = "") =>
  `Analyze the graph of f(x) = ${rule}.${more && " " + more}`;
const rational: [string, Field[], Chart?][] = [
  [
    analyze("(x² − 2x − 8)/(x + 3)", "Find its zeros and asymptotes."),
    [["Smaller zero", -2], ["Larger zero", 4], ...lines(-3, 1, -5)],
  ],
  [
    analyze("(x² + 2x)/(x − 3)", "Find its asymptotes and one table point on each branch."),
    [...lines(3, 1, 5), ["f(2)", -8], ["f(4)", 24]],
  ],
  [
    "The solid curves are the two branches of a rational function f. The dashed line is its oblique asymptote. Find the asymptotes and the equation of f.",
    [
      ...lines(1, 1, 2),
      choice(
        "f(x)",
        "(x² + x − 6)/(x − 1)",
        "(x² + x − 6)/(x + 1)",
        "(x² − x − 6)/(x − 1)",
        "(x² + x + 6)/(x − 1)",
      ),
    ],
    branches(
      (x) => (x * x + x - 6) / (x - 1),
      (x) => x + 2,
      [-4, 0.4, 1.4, 6],
      "The left branch passes through (−3, 0), (−1, 3) and (0, 6), then rises steeply. The right branch rises steeply, then passes through (2, 0), (3, 3) and (5, 6). The dashed line passes through (−4, −2) and (3, 5).",
    ),
  ],
  [
    analyze("(2x² + 5x − 3)/(x − 2)", "Find its zeros and asymptotes."),
    [["Smaller zero", -3], ["Larger zero", 1 / 2], ...lines(2, 2, 9)],
  ],
  [
    analyze("(2x² − 3x + 4)/(x + 2)", "Find its asymptotes and one table point on each branch."),
    [...lines(-2, 2, -7), ["f(−4)", -24], ["f(1)", 1]],
  ],
  [
    analyze("(x² − 2x + 5)/(x − 1)", "The right branch is to the right of the vertical asymptote."),
    [["Number of real zeros", 0], ...lines(1, 1, -1), right("Above the oblique asymptote")],
  ],
  [
    analyze("(9 − x²)/(x − 1)", "Find its zeros and asymptotes."),
    [["Smaller zero", -3], ["Larger zero", 3], ...lines(1, -1, -1)],
  ],
  [
    analyze("(−x² + 6x − 1)/(x − 4)", "Find its asymptotes and one table point on each branch."),
    [...lines(4, -1, 2), ["f(3)", -8], ["f(5)", 4]],
  ],
  [
    "The solid curves are the two branches of a rational function f. The dashed line is its oblique asymptote. Find the asymptotes and the equation of f.",
    [
      ...lines(-1, -1, 2),
      choice(
        "f(x)",
        "(−x² + x + 6)/(x + 1)",
        "(x² − x − 6)/(x + 1)",
        "(−x² + x + 6)/(x − 1)",
        "(−x² − x + 6)/(x + 1)",
      ),
    ],
    branches(
      (x) => (-x * x + x + 6) / (x + 1),
      (x) => 2 - x,
      [-5, -1.4, -0.4, 5],
      "The left branch passes through (−5, 6), (−3, 3) and (−2, 0), then falls steeply. The right branch falls steeply, then passes through (0, 6), (1, 3) and (3, 0). The dashed line passes through (−2, 4) and (5, −3).",
    ),
  ],
  [
    analyze(
      "[(x − 1)(x + 5)(x − 2)]/[(x − 1)(x + 4)]",
      "The graph has a hole at x = 1. Find its zeros and asymptotes.",
    ),
    [["Smaller zero", -5], ["Larger zero", 2], ...lines(-4, 1, -1)],
  ],
  [
    analyze("(3x² + 1)/(x + 1)", "Find its asymptotes and one table point on each branch."),
    [...lines(-1, 3, -3), ["f(−3)", -14], ["f(1)", 2]],
  ],
  [
    analyze(
      "(−2x² − 4x − 2)/(x + 3)",
      "The right branch is to the right of the vertical asymptote.",
    ),
    [["Number of real zeros", 1], ...lines(-3, -2, 2), right("Below the oblique asymptote")],
  ],
];

export const set13: SkillQuestions[] = [
  {
    id: "math.us-hs.skill.understand-experimental-vs-theoretical-probability-and-sampl",
    make: (form) => {
      const [prompt, fields] = sampleSpaces[form];
      return q(
        `${prompt} Describe the sample space.`,
        fields,
        "Make an organized list, a table or a tree. Look for a pattern. Does the list end? Can you list the outcomes one by one?",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-probabilities-of-complementary-events",
    make: (form) => {
      const [prompt, fields] = complements[form];
      return q(
        `${prompt} Describe the complement of A and find the probabilities.`,
        fields,
        "The complement contains every outcome that is not in A. The two probabilities add to 1.",
      );
    },
  },
  {
    id: "math.us-hs.skill.identify-unions-and-intersections",
    make: (form) => {
      const [n, [textA, inA], [textB, inB]] = eventPairs[form];
      const list = (test: (x: number) => boolean) =>
        Array.from({ length: n }, (_, j) => j + 1).filter(test);
      const both = list((x) => inA(x) && inB(x));
      const either = list((x) => inA(x) || inB(x));
      const neither = list((x) => !inA(x) && !inB(x));
      const text = (xs: number[]) => xs.join(", ") || "No numbers";
      const [label, correct] = [
        ["Numbers in the intersection of A and B", text(both)],
        ["Numbers in the union of A and B", text(either)],
        ["Numbers in neither A nor B", text(neither)],
      ][form % 3];
      const others = [
        text(both),
        text(either),
        text(list((x) => inA(x) !== inB(x))),
        text(neither),
        text(list(inA)),
        text(list(inB)),
      ].filter((option, j, all) => option !== correct && all.indexOf(option) === j);
      return q(
        `Choose a whole number from 1 to ${n} at random. Event A is “the number is ${textA}”. Event B is “the number is ${textB}”.`,
        [
          choice(label, correct, ...others.slice(0, 3)),
          ["Number of outcomes in both A and B", both.length],
          ["P(A or B), the probability of the union", either.length / n],
          ["Number of outcomes in neither A nor B", neither.length],
        ],
        "List the outcomes of A. List the outcomes of B. Mark the numbers that are in both lists. Count each number once in the union.",
      );
    },
  },
  {
    id: "math.us-hs.skill.apply-the-conditional-product-rule",
    make: (form) => {
      const [prompt, fields] = conditional[form];
      return q(
        `${prompt} Find each value.`,
        fields,
        "Use P(A and B) = P(A) · P(B, given A). For two draws, count what is left after the first draw.",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-probabilities-of-independent-and-dependent-events",
    make: (form) => {
      const [prompt, fields] = independence[form];
      return q(
        prompt,
        fields,
        "Ask if the first event changes the probability of the second event. Multiply P(A) by the probability of B after A occurs.",
      );
    },
  },
  {
    id: "math.us-hs.skill.multiply-independent-event-probabilities",
    make: (form) => {
      const [prompt, fields] = products[form];
      return q(
        `${prompt} Find each value.`,
        fields,
        "The first result does not change the second probability. For independent events, P(A and B) = P(A) · P(B).",
      );
    },
  },
  {
    id: "math.us-hs.skill.calculate-expected-value-to-evaluate-outcomes-of-random-proc",
    make: (form) => {
      const [prompt, fields] = expected[form];
      return q(
        `${prompt} Use expected value.`,
        fields,
        "Multiply each value by its probability. Then add the products. The probabilities add to 1. Write a loss as a negative value.",
      );
    },
  },
  {
    id: "math.us-hs.skill.describe-how-the-graph-of-a-quadratic-relates-to-y-x-based-o",
    make: (form) => {
      const [rule, scale, reflected, right, up] = transformations[form];
      return q(
        `Describe how the graph of ${rule} relates to the graph of y = x².`,
        [
          pick(
            "Dilation",
            ["Vertical stretch", "Vertical compression", "No dilation"],
            scale > 1 ? "Vertical stretch" : scale < 1 ? "Vertical compression" : "No dilation",
          ),
          ["Vertical scale factor, as a positive number (1 if there is no dilation)", scale],
          yes("Is the graph reflected across the x-axis?", reflected),
          ["Units moved right (a negative number for left, 0 for no move)", right],
          ["Units moved up (a negative number for down, 0 for no move)", up],
        ],
        "Compare the equation with y = a(x − h)² + k. Look at the size of a, the sign of a, then h and k.",
      );
    },
  },
  {
    id: "math.us-hs.skill.write-quadratic-equations-given-a-graph-using-transformation",
    make: (form) => {
      const [a, h, k, width, x] = vertexGraphs[form];
      const y = a * (x - h) ** 2 + k;
      return q(
        `The graph shows a parabola that passes through ${pair(x, Math.round(y))}. Write its equation as y = a(x − h)² + k.`,
        [
          ["a", a],
          ["h", h],
          ["k", k],
        ],
        "Read the vertex from the graph. Put the vertex and the given point into the equation. Then solve for a.",
        {
          kind: "curve",
          points: samples(h - width, h + width, 80, (t) => a * (t - h) ** 2 + k),
          description: `A parabola through ${[2 * h - x, h, x]
            .map((t) => pair(t, Math.round(a * (t - h) ** 2 + k)))
            .join(", ")}. Both arms continue beyond the window.`,
        },
      );
    },
  },
  {
    id: "math.us-hs.skill.solve-quadratic-equations-by-finding-x-intercepts-of-the-rel",
    make: (form) => {
      const [equation, [a, b, c], width, named, fields] = byGraph[form];
      const rule = quadratic(a, b, c);
      const hint =
        "The real solutions are the x-intercepts of the related function. Count the points where the graph meets the x-axis.";
      if (!equation) {
        const points = [-5, -4, -2, 0, 1, 3, 4].map((x) => pair(x, a * x * x + b * x + c));
        return q(
          `A table for the quadratic function f gives the points ${points.join(", ")}. Plot the points. Use the graph to solve f(x) = 0.`,
          fields,
          hint,
        );
      }
      return q(
        `The graph shows y = ${rule}. Use the graph to solve ${equation}.`,
        fields,
        hint,
        graph(a, b, c, width, named),
      );
    },
  },
  {
    id: "math.us-hs.skill.connect-completing-the-square-to-vertex-form",
    make: (form) => {
      const [a, b, c] = squares[form];
      const p = b / a;
      return q(
        `Complete the square to write y = ${quadratic(a, b, c)} as y = a(x − h)² + k. Then describe the vertex.`,
        [
          [
            a === 1
              ? `Number that completes the square for ${quadratic(1, p, 0)}`
              : "Factor a out of the x² and x terms. Number that completes the square in the parentheses",
            (p * p) / 4,
          ],
          ["Axis of symmetry, x =", -p / 2],
          ["y-coordinate of the vertex, k", c - (b * p) / 4],
          pick(
            "The vertex is",
            ["A maximum", "A minimum", "Neither a maximum nor a minimum"],
            a > 0 ? "A minimum" : "A maximum",
          ),
        ],
        "Take half of the x coefficient in the parentheses and square it. Add and subtract it, so that the function does not change.",
      );
    },
  },
  {
    id: "math.us-hs.skill.build-and-simplify-a-quadratic-profit-model-from-context",
    make: (form) => {
      const s = sales[form];
      return q(
        `${story(s)} Write the rule for the ${
          s.cost ? "profit per item" : "price"
        } and the rule for the sales. Then write the weekly ${
          s.cost ? "profit" : "revenue"
        } in dollars as ax² + bx + c.`,
        modelFields(s),
        `${
          s.cost
            ? "Profit per item is price minus cost. Profit is profit per item"
            : "Revenue is price"
        } times the number of sales. Write each rule with x. Then multiply the two rules.`,
      );
    },
  },
  {
    id: "math.us-hs.skill.find-and-interpret-the-maximum-of-a-quadratic-profit-model",
    make: (form) => {
      const [prompt, fields] = maxima[form];
      return q(
        prompt,
        fields,
        "Write the function as ax² + bx + c. The maximum is at x = −b/(2a). Put this value into the function and read the units.",
      );
    },
  },
  {
    id: "math.us-hs.skill.solve-quadratic-inequalities-in-one-variable-by-graphing",
    make: (form) => {
      const [inequality, [a, b, c], width, named, fields] = inequalities[form];
      return q(
        `The graph shows y = ${quadratic(a, b, c)}. Use the graph to solve ${inequality}.`,
        fields,
        "Compare one side of the inequality with 0. Find where the graph meets the x-axis. Then find where the graph is above or below the x-axis. Check if the inequality includes 0.",
        graph(a, b, c, width, named),
      );
    },
  },
  {
    id: "math.us-hs.skill.find-domain-and-range-of-a-square-root-function-algebraically",
    make: (form) => {
      const [rule, x, right, y, up] = roots[form];
      return q(
        `Find the domain and range of ${rule}. Give the boundary value and the direction for each.`,
        [
          ["Boundary of the domain, x =", x],
          limit("Domain", right),
          ["Boundary of the range, y =", y],
          limit("Range", up),
        ],
        "The expression under the root must be at least 0. Solve that inequality. Then use the sign in front of the root and the number that is added to it.",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-slant-asymptotes-by-long-division",
    make: (form) => {
      const [rule, m, b, remainder, label = "Remainder"] = slants[form];
      return q(
        `Use long division to find the oblique (slant) asymptote y = mx + b of f(x) = ${rule}.`,
        [
          ["m", m],
          ["b", b],
          [label, remainder],
        ],
        "Write the terms in order of power. Use 0 for a missing term. The quotient without the remainder gives the asymptote.",
      );
    },
  },
  {
    id: "math.us-hs.skill.graph-and-analyze-rational-functions-with-oblique-asymptotes",
    make: (form) => {
      const [prompt, fields, chart] = rational[form];
      return q(
        prompt,
        fields,
        "Zeros of the numerator that are in the domain are zeros of f. Zeros of the reduced denominator give vertical asymptotes. The quotient of the long division gives the oblique asymptote.",
        chart,
      );
    },
  },
];
