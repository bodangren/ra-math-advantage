import type { LessonCheck } from "@math-platform/lesson-renderer/components";
import { lessonChecks } from "../lesson-checks";

type Check = Omit<LessonCheck, "entry">;
function question(
  prompt: string,
  choices: string[],
  answer: string,
  explanation: string,
  choiceChecks?: Record<string, string>,
): Check["step"] {
  return { prompt, choices, answer, explanation, ...(choiceChecks && { choiceChecks }) };
}

const [interval, tank] = lessonChecks["1.1"];
const [average, , , axis, quantity] = lessonChecks["1.2"];
const [, sample] = lessonChecks["1.3"];
const formula = "Integrated Math 1, Lesson 2.7";
const time = "Integrated Math 1, Lesson 2.2";
const expression = "Integrated Math 1, Lesson 1.1";

const increasing: Check = {
  title: "Join consecutive rising segments",
  earlierLesson: interval.earlierLesson,
  step: interval.step,
  retry: question(
    "A straight segment rises from (1, −3) to (5, −1). What is its input interval?",
    ["[−3, −1]", "[1, 5]", "[1, 2]"],
    "[1, 5]",
    "Read the first coordinate of each endpoint. The inputs run from 1 to 5.",
  ),
  returnTask: question(
    "Join (−4, 3), (0, 5), (3, 11) and (6, 11) in order with segments. Which is the longest closed interval of increase?",
    ["[0, 3]", "[−4, 6]", "[−4, 3]"],
    "[−4, 3]",
    "Both of the first two segments rise. The rise ends when the graph becomes level at x = 3.",
    {
      "[0, 3]": "Compare the heights at x = −4 and x = 0. Can the interval extend farther left?",
      "[−4, 6]": "From x = 3 to x = 6, does the output continue to rise?",
    },
  ),
};
const decreasing: Check = {
  title: "Join consecutive falling segments",
  earlierLesson: interval.earlierLesson,
  step: interval.retry,
  retry: question(
    "A straight segment falls from (−6, 8) to (−2, 1). What is its input interval?",
    ["[1, 8]", "[−6, −2]", "[−6, 1]"],
    "[−6, −2]",
    "The first coordinates give the inputs. The change in output is negative as the input increases.",
  ),
  returnTask: question(
    "Join (−3, 2), (1, 9), (4, 8) and (8, −2) in order with segments. Which is the longest closed interval of decrease?",
    ["[1, 8]", "[4, 8]", "[−2, 9]"],
    "[1, 8]",
    "The output falls from 9 to 8 and then to −2. A change in steepness does not end the decrease.",
    {
      "[4, 8]": "Check the segment just before x = 4. Can it join the decreasing interval?",
      "[−2, 9]":
        "Are −2 and 9 the input coordinates or the heights of the turning point and endpoint?",
    },
  ),
};
const constant: Check = {
  title: "Locate a horizontal segment",
  earlierLesson: interval.earlierLesson,
  step: question(
    "What must the endpoints of a horizontal segment have in common?",
    ["Equal inputs", "Zero outputs", "Equal outputs"],
    "Equal outputs",
    "A horizontal segment stays at the same height. The height can be any value.",
  ),
  retry: question(
    "A horizontal segment joins (−4, 7) to (1, 7). What is its input interval?",
    ["[−4, 1]", "[1, 7]", "[−4, 7]"],
    "[−4, 1]",
    "The output is 7. The inputs extend from −4 to 1.",
  ),
  returnTask: question(
    "Join (−2, −5), (2, −3), (5, −3) and (9, −3) in order with segments. Which is the longest closed interval of constant output?",
    ["[2, 5]", "[2, 9]", "[−2, 9]"],
    "[2, 9]",
    "The last two segments have output −3. Combine their input intervals.",
    {
      "[2, 5]": "What is the height from x = 5 to x = 9? Can the interval extend farther?",
      "[−2, 9]": "Compare the outputs at x = −2 and x = 2. Does the first segment stay level?",
    },
  ),
};
const height: Check = {
  title: "Convert volume flow to height change",
  earlierLesson: formula,
  step: question(
    "A water layer has volume V = Ah. Its area A is 12 cm² and its volume is 36 cm³. What is its height h?",
    ["3 cm", "24 cm", "432 cm"],
    "3 cm",
    "Divide volume by area. The height is 36 ÷ 12 = 3 cm.",
  ),
  retry: question(
    "Water enters at 72 cm³/s. Each centimeter of height needs 18 cm³. How fast does the water rise?",
    ["0.25 cm/s", "54 cm/s", "4 cm/s"],
    "4 cm/s",
    "Divide 72 by 18. In each second, the water fills four layers of height 1 cm.",
  ),
  returnTask: question(
    "Water enters at 96 cm³/s. The horizontal area is 32 cm² below a joint and 16 cm² above it. What are the height rates in cm/s, in time order?",
    ["6 then 3", "3 then 6", "3 then 3"],
    "3 then 6",
    "Divide 96 by 32, then by 16. Half the area gives twice the rate.",
    {
      "6 then 3":
        "Which area should you use for the first stage, the area below the joint or above it?",
      "3 then 3":
        "If the same amount of water spreads over a smaller area, how does the height gain change?",
    },
  ),
};
const joinTime: Check = {
  title: "Find the time to a change of rate",
  earlierLesson: time,
  step: question(
    "Water starts at 5 cm and reaches a joint at 13 cm. Solve 5 + h = 13 for the rise h in centimeters.",
    ["13 cm", "8 cm", "18 cm"],
    "8 cm",
    "Subtract 5 from both sides. The rise is h = 13 − 5 = 8 cm. Check that 5 + 8 = 13.",
  ),
  retry: question(
    "A lift rises 12 cm at 4 cm/s. How long does this take?",
    ["3 s", "8 s", "48 s"],
    "3 s",
    "The rise is 4t = 12. Divide by 4 to find t = 3 seconds.",
  ),
  returnTask: question(
    "Water starts at 8 cm and rises at 4 cm/s until it reaches 28 cm. When does this first stage end?",
    ["7 s", "9 s", "5 s"],
    "5 s",
    "Solve 8 + 4t = 28. The water rises 20 cm in 5 seconds.",
    {
      "7 s": "Does the water need to rise the full 28 cm from its starting level?",
      "9 s": "At 4 cm per second, how high would the water be 9 seconds after starting at 8 cm?",
    },
  ),
};
const fillTime: Check = {
  title: "Combine the times for two stages",
  earlierLesson: time,
  step: question(
    "Water rises 20 cm at 5 cm/s. Let t be the time in seconds. Which equation and time fit the rise?",
    ["5 + t = 20, t = 15", "5t = 20, t = 4", "t ÷ 5 = 20, t = 100"],
    "5t = 20, t = 4",
    "Multiply the rate by the time to get the rise. Divide both sides of 5t = 20 by 5. Check that 5 × 4 = 20 cm.",
  ),
  retry: question(
    "A pump fills the lower section in 2 seconds. Water then rises 15 cm at 3 cm/s. How long does filling both sections take?",
    ["3 s", "5 s", "7 s"],
    "7 s",
    "Solve 3t = 15 for the second stage. It takes 5 seconds. Add the two times to get 2 + 5 = 7 seconds.",
  ),
  returnTask: question(
    "A water level rises from 3 to 15 cm at 4 cm/s. It then rises to 27 cm at 2 cm/s. Find the total time.",
    ["9 s", "6 s", "12 s"],
    "9 s",
    "The first rise takes (15 − 3) ÷ 4 = 3 seconds. The second takes (27 − 15) ÷ 2 = 6 seconds. Add the durations.",
    {
      "6 s": "Does 6 seconds cover the entire fill or only the rise from 15 to 27 cm?",
      "12 s":
        "Which part of the rise occurs at 4 cm per second? How does that affect the total time?",
    },
  ),
};
const graph: Check = {
  title: "Place the bend and endpoint on a height graph",
  earlierLesson: tank.earlierLesson,
  step: tank.step,
  retry: tank.retry,
  returnTask: question(
    "Water starts at 3 cm. It rises at 3 cm/s for 2 seconds, then at 1 cm/s for 3 seconds. Give the bend and endpoint as (seconds, cm).",
    ["(2, 6), (5, 9)", "(2, 9), (5, 12)", "(2, 9), (3, 12)"],
    "(2, 9), (5, 12)",
    "At 2 seconds the height is 3 + 6 = 9 cm. At 2 + 3 = 5 seconds the height is 9 + 3 = 12 cm.",
    {
      "(2, 6), (5, 9)":
        "Is the first 6 cm of rise the height or the change from the starting height?",
      "(2, 9), (3, 12)": "Do the 3 seconds measure the second stage alone or all the elapsed time?",
    },
  ),
};
const rate: Check = {
  title: "Calculate a signed rate from table values",
  earlierLesson: sample.earlierLesson,
  step: sample.step,
  retry: sample.retry,
  returnTask: question(
    "A tank reads 81 cm at minute 4 and 46 cm at minute 11. What is the average height rate?",
    ["−35 cm/min", "5 cm/min", "−5 cm/min"],
    "−5 cm/min",
    "Divide 46 − 81 by 11 − 4. The result is −35 ÷ 7 = −5 cm/min.",
    {
      "−35 cm/min": "What interval in minutes should divide the total change in height?",
      "5 cm/min":
        "Which reading comes later? What is the sign of the later height minus the earlier height?",
    },
  ),
};
const fastest: Check = {
  title: "Compare rates on unequal intervals",
  earlierLesson: average.earlierLesson,
  step: question(
    "A quantity rises by 24 units in 6 minutes. What is its average rate in units per minute?",
    ["4", "18", "24"],
    "4",
    "The rate is 24 ÷ 6 = 4 units per minute.",
  ),
  retry: question(
    "In A a level rises by 18 cm in 6 minutes. In B it rises by 12 cm in 3 minutes. Which rate is greater?",
    ["A", "B", "Equal rates"],
    "B",
    "A gives 3 cm/min. B gives 4 cm/min even though the total rise is smaller.",
  ),
  returnTask: question(
    "A level changes by +20 cm in 5 minutes in A, −30 cm in 3 minutes in B and +12 cm in 2 minutes in C. Which has the greatest signed average rate?",
    ["A", "B", "C"],
    "C",
    "The rates are 4, −10 and 6 cm/min. The greatest signed rate is 6 cm/min.",
    {
      A: "Compare the gains per minute in A and C. Does the greater total gain also give the greater rate?",
      B: "Does the change in B represent a rise or a fall? How does its sign affect the ranking?",
    },
  ),
};
const largest: Check = {
  title: "Compare total rises without dividing by time",
  earlierLesson: expression,
  step: question(
    "The water level rises from 4 cm to 13 cm in 3 minutes. Which expression gives the total rise in centimeters?",
    ["(13 − 4) ÷ 3", "13 − 4", "13 + 4"],
    "13 − 4",
    "Subtract the starting level from the final level. The rise is 13 − 4 = 9 cm. Dividing by 3 minutes gives a rate.",
  ),
  retry: question(
    "A rises from 3 cm to 14 cm. B rises from 20 cm to 33 cm. Which has the greater rise?",
    ["Equal rises", "A", "B"],
    "B",
    "Compare 14 − 3 = 11 with 33 − 20 = 13. B rises more.",
  ),
  returnTask: question(
    "A gauge reads 6, 26, 38 and 17 cm at minutes 0, 5, 7 and 8. Call the consecutive intervals A, B and C. Which has the greatest rise?",
    ["A", "B", "C"],
    "A",
    "The changes are +20, +12 and −21 cm. A has the greatest rise. B rises faster.",
    {
      B: "Compare the total rises from 6 to 26 and from 26 to 38. Which is greater?",
      C: "Does the change from 38 to 17 represent a rise or a drop?",
    },
  ),
};
const displacement: Check = {
  title: "Use the signed difference of endpoint positions",
  earlierLesson: expression,
  step: question(
    "A cart moves from position 10 m to position 3 m. Which expression gives its signed displacement in meters?",
    ["10 − 3", "3 − 10", "10 + 3"],
    "3 − 10",
    "Subtract the starting position from the ending position. The result is 3 − 10 = −7 m.",
  ),
  retry: question(
    "A cart moves from position −6 m to position 2 m. What is its displacement?",
    ["−8 m", "−4 m", "8 m"],
    "8 m",
    "Subtract the negative starting value. The result is 2 − (−6) = 8 m.",
  ),
  returnTask: question(
    "A cart passes positions 9 m, 13 m and 4 m in order. What is its net displacement?",
    ["−5 m", "5 m", "13 m"],
    "−5 m",
    "Use the endpoints. The net change is 4 − 9 = −5 m. The turn affects distance traveled.",
    {
      "5 m":
        "Is the final position to the left or to the right of the starting position on a number line?",
      "13 m": "Does 13 measure the path length or the signed change in position?",
    },
  ),
};
const velocity: Check = {
  title: "Use signed displacement for average velocity",
  earlierLesson: average.earlierLesson,
  step: average.step,
  retry: average.retry,
  returnTask: question(
    "At times 2, 4 and 7 seconds, a cart is at positions 8, 13 and −7 meters. Find its average velocity from 2 to 7 seconds.",
    ["5 m/s", "−3 m/s", "3 m/s"],
    "−3 m/s",
    "Divide the signed displacement −7 − 8 = −15 m by the elapsed time 7 − 2 = 5 s.",
    {
      "5 m/s":
        "What is the change from the first position to the last? How many seconds does that change cover?",
      "3 m/s":
        "Compare the positions at 2 and 7 seconds. What sign does their difference have in time order?",
    },
  ),
};
const speed: Check = {
  title: "Use total distance for average speed",
  earlierLesson: "Integrated Math 1, Lesson 1.5",
  step: question(
    "A cart moves along a straight track from 0 m to 7 m and back to 3 m. It turns only at 7 m. Which expression gives the total distance in meters?",
    ["|3 − 0|", "|7 − 0| + |3 − 0|", "|7 − 0| + |3 − 7|"],
    "|7 − 0| + |3 − 7|",
    "Use the absolute value of each change in position. The return trip starts at 7 m. Add the distances to get 7 + 4 = 11 m.",
  ),
  retry: question(
    "A cart travels 12 m forward and 6 m back in 6 seconds in total. Find the average speed.",
    ["3 m/s", "1 m/s", "2 m/s"],
    "3 m/s",
    "Add the distances to get 12 + 6 = 18 m. Divide 18 m by 6 seconds to get 3 m/s.",
  ),
  returnTask: question(
    "A cart moves from 2 m to 11 m and then to 4 m in 4 seconds in total. It turns only at 11 m. Find the average speed.",
    ["0.5 m/s", "4 m/s", "2 m/s"],
    "4 m/s",
    "Add the lengths 9 m and 7 m. Divide the distance of 16 m by 4 seconds.",
    {
      "0.5 m/s":
        "Should the return trip count toward total distance even though it reduces displacement?",
      "2 m/s":
        "Add the distance from 2 to 11 and the distance from 11 to 4. How far did the cart travel?",
    },
  ),
};
const branch: Check = {
  title: "Select the falling branch and restrict its domain",
  earlierLesson: "AP Precalculus, Topic 1.1",
  step: question(
    "A parabola opens upward. Its vertex is (3, −5). On which side of the vertex is the average rate of change negative for every pair of distinct inputs on that side?",
    ["Left", "Right", "Both"],
    "Left",
    "To the left of the vertex, the output falls as the input increases. This gives a negative rate. The height of the vertex does not determine the sign of the rate.",
  ),
  retry: question(
    "A downward-opening parabola has its vertex at x = −6. On which side of the vertex does it fall as x increases?",
    ["Both", "Left", "Right"],
    "Right",
    "The vertex is a maximum. To its right the output decreases.",
  ),
  returnTask: question(
    "For f(x) = 9 − (x + 2)² on [−7, 6], give the longest closed interval of decrease.",
    ["[−7, −2]", "[−2, 6]", "[−2, 9]"],
    "[−2, 6]",
    "The graph opens down. It starts to fall at the vertex, where x = −2. It stops at the right boundary of the domain, where x = 6.",
    {
      "[−7, −2]": "Compare f(−7) and f(−6). Is the graph falling on that part of the interval?",
      "[−2, 9]":
        "Which value belongs on the horizontal axis, the limit of the domain or the vertex height?",
    },
  ),
};
const quadraticRate: Check = {
  title: "Evaluate a factored quadratic before finding a rate",
  earlierLesson: average.earlierLesson,
  step: question(
    "For f(x) = (x + 4)(x − 2), find f(−1).",
    ["9", "−9", "0"],
    "−9",
    "Substitute −1 into both factors. Their product is 3 × (−3) = −9.",
  ),
  retry: question(
    "For f(x) = x², find the average rate on [−4, 0].",
    ["−16", "4", "−4"],
    "−4",
    "The output falls from 16 to 0 over 4 input units. Divide −16 by 4.",
  ),
  returnTask: question(
    "A quadratic has zeros 0 and 6 and leading coefficient −1. Find its average rate on [3, 8].",
    ["−5", "−25", "5"],
    "−5",
    "Use f(x) = −x(x − 6). The endpoint outputs are 9 and −16. Divide −16 − 9 by 8 − 3.",
    {
      "−25": "How wide is the interval from 3 to 8? What should you divide by that width?",
      "5": "Compare the values at the vertex and at x = 8. Which is higher?",
    },
  ),
};
const intercept: Check = {
  title: "Identify the balance when time starts",
  earlierLesson: "Integrated Math 1, Lesson 4.3",
  step: question(
    "A balance of y credits remains after t weeks. If y = 18 − 3t, what is the starting balance?",
    ["−3", "15", "18"],
    "18",
    "At time zero the term −3t is zero. The intercept is 18.",
  ),
  retry: question(
    "A rider has 40 credits before paying 5 to unlock a bike. Time starts after payment. How many credits remain at time zero?",
    ["35", "40", "45"],
    "35",
    "Subtract the fixed charge first. No time charge applies yet.",
  ),
  returnTask: question(
    "A player owes 60 credits. The player pays 8 now and then earns 4 per minute toward the debt. In y = b − 4t for the amount still owed after the payment, find b.",
    ["60", "52", "48"],
    "52",
    "At t = 0 the player owes 60 − 8 = 52. The first minute of work comes later.",
    {
      "60": "At t = 0, has the player already made the payment of 8 credits?",
      "48": "Does the intercept describe the debt before or after the first minute of earnings?",
    },
  ),
};
const slope: Check = {
  title: "Find the signed rate of a decreasing balance",
  earlierLesson: quantity.earlierLesson,
  step: question(
    "A tank loses 6 liters each minute. What is the signed rate of change of the water volume in liters per minute?",
    ["6", "−6", "0"],
    "−6",
    "The volume falls by 6 liters in one minute. A loss gives a negative rate.",
  ),
  retry: question(
    "A balance falls from 34 to 24 credits in 2 minutes. What is the signed average rate in credits per minute?",
    ["5", "−10", "−5"],
    "−5",
    "Divide 24 − 34 by 2. The rate is −5 credits per minute.",
  ),
  returnTask: question(
    "A robot starts with 70 energy units. It spends 6 units to start and 4 per minute after that. Write the remaining energy as E = b + mt. What is m?",
    ["−4", "4", "−6"],
    "−4",
    "The remaining energy falls by 4 each minute. The fixed cost changes the intercept.",
    {
      "4": "When the robot spends energy, does its remaining energy rise or fall?",
      "−6": "Which cost repeats each minute, the startup cost or the operating cost?",
    },
  ),
};
const stop: Check = {
  title: "Find when the remaining amount reaches zero",
  earlierLesson: "Integrated Math 1, Lesson 3.4",
  step: question(
    "A balance is y = b − kt with b > 0 and k > 0. Which value of y marks the time when the funds run out?",
    ["b", "0", "k"],
    "0",
    "The funds run out at the horizontal intercept. Its output is zero.",
  ),
  retry: question(
    "For y = 42 − 7t, at what time t does the graph cross the time axis?",
    ["−6", "35", "6"],
    "6",
    "Set y to zero. Solve 7t = 42 to get t = 6.",
  ),
  returnTask: question(
    "A rider has 33 credits. A bicycle costs 6 credits at the start and 3 per minute. How many minutes can the rider pay for?",
    ["9", "11", "13"],
    "9",
    "The balance is 33 − 6 − 3t. Solve 27 − 3t = 0 to get 9 minutes.",
    {
      "11": "How many credits remain for riding after the initial charge?",
      "13": "Should the starting fee increase or decrease the credits available for minutes?",
    },
  ),
};

const byPart: Record<number, Record<string, Check>> = {
  856: { increasing, decreasing, constant },
  857: { lowerRate: height, upperRate: height, joinTime, fillTime, graph },
  858: { rate1: rate, rate2: rate, rate3: rate, fastest, largest },
  860: { displacement, velocity, speed },
  861: {
    axis: {
      title: axis.title,
      earlierLesson: axis.earlierLesson,
      step: axis.step,
      retry: axis.retry,
      returnTask: axis.returnTask,
    },
    left: branch,
    right: branch,
    rate: quadraticRate,
  },
  863: {
    quantity: {
      title: quantity.title,
      earlierLesson: quantity.earlierLesson,
      step: quantity.step,
      retry: quantity.retry,
      returnTask: quantity.returnTask,
    },
    intercept,
    slope,
    stop,
  },
};

export function changeRecovery(row: number, part: string): Check | undefined {
  const checks = byPart[row];
  return checks && Object.hasOwn(checks, part) ? checks[part] : undefined;
}
