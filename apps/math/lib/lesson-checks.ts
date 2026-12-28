import type { LessonCheck } from "@math-platform/lesson-renderer/components";

const maximumHeight = {
  earlierLesson: "This lesson, finding the peak of a flight",
  step: {
    prompt:
      "For 0 ≤ t ≤ 4, the height is h(t) = 28 − 3(t − 2)² meters. What is the maximum height?",
    choices: ["16 m", "28 m", "25 m"],
    answer: "28 m",
    explanation:
      "The square cannot be negative. At t = 2 it is zero, so the maximum is 28 m. The launch height is 16 m.",
  },
  retry: {
    prompt: "For 0 ≤ t ≤ 6, find the greatest height in meters if h(t) = 45 − 5(t − 3)².",
    choices: ["45 m", "40 m", "0 m"],
    answer: "45 m",
    explanation:
      "At t = 3 the subtracted term is zero. At every other time it is positive, so the peak is 45 m.",
  },
};

const squareSign = {
  earlierLesson: "Integrated Math 2, Lesson 12.5",
  step: {
    prompt: "Which linear term appears in the expansion of (x − 6)²?",
    choices: ["−6x", "12x", "−12x"],
    answer: "−12x",
    explanation: "The two products x(−6) and (−6)x give −12x in total.",
  },
  retry: {
    prompt: "Which linear term appears in (x + 9)²?",
    choices: ["18x", "−18x", "9x"],
    answer: "18x",
    explanation:
      "The linear term is twice the product of x and 9. It is positive because both factors contain +9.",
  },
};

const imaginaryPair = {
  earlierLesson: "Integrated Math 3, Lesson 1.3",
  step: {
    prompt: "Which values solve u² = −64? Give every solution.",
    choices: ["±8", "±8i", "8i only"],
    answer: "±8i",
    explanation: "Both 8i and −8i square to 64i² = −64. Include both signs.",
  },
  retry: {
    prompt: "Find the complete solution set of v² = −121.",
    choices: ["11i only", "±11", "±11i"],
    answer: "±11i",
    explanation: "Since i² = −1, the squares of 11i and −11i both equal −121.",
  },
};

const zeroBoundary = {
  earlierLesson: "This lesson, including or excluding a zero",
  step: {
    prompt: "At x = 5 the product (x − 5)(x + 1) is zero. Does 5 satisfy (x − 5)(x + 1) < 0?",
    choices: ["Yes", "No", "The product is undefined"],
    answer: "No",
    explanation: "Substitution gives 0 < 0. This is false. A strict inequality excludes the zero.",
  },
  retry: {
    prompt: "Does x = −3 belong to the solution of (x + 3)(x − 8) ≥ 0?",
    choices: ["No", "The product is undefined", "Yes"],
    answer: "Yes",
    explanation: "The factor x + 3 is zero. The product is zero and 0 ≥ 0 is true. Include −3.",
  },
};

const productSign = {
  earlierLesson: "This lesson, testing a point between two zeros",
  step: {
    prompt: "What is the sign of (x + 4)(x − 5) at x = 1?",
    choices: ["Positive", "Negative", "Zero"],
    answer: "Negative",
    explanation:
      "The factors are 5 and −4. The product of a positive and a negative number is negative.",
  },
  retry: {
    prompt: "What is the sign of −(x + 1)(x − 6) at x = 2?",
    choices: ["Zero", "Negative", "Positive"],
    answer: "Positive",
    explanation:
      "The product of 3 and −4 is −12. The minus sign outside the product changes −12 to 12.",
  },
};

const powerSigns = {
  earlierLesson: "This lesson, signs of powers",
  step: {
    prompt: "Give the signs of −4x⁶ at x = −10 and x = 10, in that order.",
    choices: ["Positive, negative", "Negative, negative", "Positive, positive"],
    answer: "Negative, negative",
    explanation:
      "Both sixth powers are positive. Multiplying each by −4 makes both results negative.",
  },
  retry: {
    prompt: "Give the signs of 3x³ at x = −20 and x = 20, in that order.",
    choices: ["Positive, negative", "Positive, positive", "Negative, positive"],
    answer: "Negative, positive",
    explanation:
      "An odd power keeps the sign of the input. Multiplication by 3 preserves each sign.",
  },
};

const squareTest = {
  earlierLesson: "This lesson, classifying a positive discriminant",
  step: {
    prompt: "Classify √58.",
    choices: ["Irrational", "Rational", "Nonreal"],
    answer: "Irrational",
    explanation: "The integer 58 lies between 7² and 8². Its square root is real and irrational.",
  },
  retry: {
    prompt: "Classify √169.",
    choices: ["Nonreal", "Rational", "Irrational"],
    answer: "Rational",
    explanation: "The positive square root is 13 because 13² = 169. Every integer is rational.",
  },
};

const formulaDivisor = {
  earlierLesson: "This lesson, the denominator in the quadratic formula",
  step: {
    prompt:
      "For 4x² + 5x + 7 = 0, what denominator divides the entire numerator in the quadratic formula before simplification?",
    choices: ["4", "5", "8"],
    answer: "8",
    explanation:
      "The denominator is 2a. The coefficient of x² is 4, so both terms in the numerator are divided by 8.",
  },
  retry: {
    prompt:
      "For 3t² − 8t + 9 = 0, what is the denominator in the quadratic formula before simplification?",
    choices: ["6", "3", "−8"],
    answer: "6",
    explanation: "Use the leading coefficient a = 3. The denominator is 2 × 3 = 6.",
  },
};

const linearProduct = {
  earlierLesson: "This lesson, multiplying binomials",
  step: {
    prompt: "What is the linear term in (2x + 3)(x − 5)?",
    choices: ["−10x", "−7x", "−13x"],
    answer: "−7x",
    explanation: "The products with one x give −10x and 3x. Their sum is −7x.",
  },
  retry: {
    prompt: "Find the linear term in (3x − 4)(x + 5).",
    choices: ["19x", "15x", "11x"],
    answer: "11x",
    explanation: "Add 3x times 5 and −4 times x. This gives 15x − 4x = 11x.",
  },
};

const zeroDivisor = {
  earlierLesson: "This lesson, excluded inputs",
  step: {
    prompt: "Which input makes 5/(x + 6) undefined?",
    choices: ["6", "0", "−6"],
    answer: "−6",
    explanation: "Set the denominator equal to zero. Then x + 6 = 0, so exclude −6.",
  },
  retry: {
    prompt: "Which value must you exclude from the domain of (x + 2)/(x − 9)?",
    choices: ["9", "−2", "−9"],
    answer: "9",
    explanation: "The denominator vanishes at x = 9. A zero numerator at x = −2 is allowed.",
  },
};

const negativePower = {
  earlierLesson: "This lesson, negative exponents",
  step: {
    prompt: "Evaluate 6^(−2).",
    choices: ["−36", "1/36", "−1/36"],
    answer: "1/36",
    explanation: "Take the reciprocal of the positive power. Since 6² = 36, the result is 1/36.",
  },
  retry: {
    prompt: "What is 5^(−3)?",
    choices: ["1/125", "−125", "1/15"],
    answer: "1/125",
    explanation: "The negative exponent gives 1/(5 × 5 × 5). The value is 1/125.",
  },
};

const horizontalLimit = {
  earlierLesson: "This lesson, horizontal asymptotes",
  step: {
    prompt: "As x increases without bound, which horizontal line does y = 8/(x − 3) + 6 approach?",
    choices: ["y = 3", "y = −6", "y = 6"],
    answer: "y = 6",
    explanation: "The fraction approaches zero. Adding 6 makes the output approach 6.",
  },
  retry: {
    prompt: "Which horizontal line does y = −3/(x + 2) − 4 approach as x decreases without bound?",
    choices: ["y = −4", "y = 4", "y = −2"],
    answer: "y = −4",
    explanation:
      "The fraction tends to zero even for large negative inputs. Subtract 4 to get the limiting height −4.",
  },
};

const sampleDesign = {
  earlierLesson: "Integrated Math 1, Lesson 9.3",
  step: {
    prompt:
      "Each group of 25 names on a roster has the same chance of selection. Identify the sampling method.",
    choices: ["Convenience", "Simple random", "Voluntary response"],
    answer: "Simple random",
    explanation:
      "All groups of the specified size are equally likely. That defines a simple random sample.",
  },
  retry: {
    prompt:
      "A company randomly selects five workers from each department. Identify the sampling method.",
    choices: ["Cluster", "Convenience", "Stratified"],
    answer: "Stratified",
    explanation:
      "The departments are strata. The company samples within each one. Cluster sampling would select entire groups.",
  },
};

const surveyWording = {
  earlierLesson: "Integrated Math 1, Lesson 9.3",
  step: {
    prompt: "Classify the wording of “Do you favor or oppose the proposed change?”",
    choices: ["Neutral", "Leading", "Two questions in one"],
    answer: "Neutral",
    explanation: "The question presents both positions without language that favors either one.",
  },
  retry: {
    prompt: "Classify the wording of “Should the city keep this harmful policy?”",
    choices: ["Neutral", "Leading", "Two questions in one"],
    answer: "Leading",
    explanation: "The word “harmful” suggests a negative judgment. It can influence the response.",
  },
};

const cosineSign = {
  earlierLesson: "This lesson, the sign of the cosine",
  step: {
    prompt: "An angle has its terminal ray in quadrant III. What is the sign of its cosine?",
    choices: ["Positive", "Zero", "Negative"],
    answer: "Negative",
    explanation:
      "In quadrant III the x-coordinate is negative. Divide it by the positive radius to get a negative cosine.",
  },
  retry: {
    prompt:
      "The terminal ray of an angle in standard position passes through (7, −24). What is the sign of the cosine?",
    choices: ["Negative", "Positive", "Zero"],
    answer: "Positive",
    explanation:
      "The x-coordinate is 7 and the radius is 25. The cosine is 7/25, which is positive.",
  },
};

const cosineMagnitude = {
  earlierLesson: "This lesson, the magnitude of the cosine",
  step: {
    prompt: "An angle has a reference angle of 45°. Find the magnitude of its cosine.",
    choices: ["√2/2", "1/2", "1"],
    answer: "√2/2",
    explanation:
      "Use a right triangle with two legs of length 1. The hypotenuse is √2. Divide the adjacent leg by the hypotenuse to get 1/√2 = √2/2.",
  },
  retry: {
    prompt: "An angle has a reference angle of π/6 radians. Find the magnitude of its cosine.",
    choices: ["1/2", "√3/3", "√3/2"],
    answer: "√3/2",
    explanation:
      "The reference angle is 30°. In a 30°–60°–90° triangle with hypotenuse 2, the adjacent leg has length √3. The ratio is √3/2.",
  },
};

const reciprocalRatios = {
  earlierLesson: "This lesson, reciprocal trigonometric ratios",
  step: {
    prompt: "For an acute angle A, sin A = 8/17 and cos A = 15/17. Find csc A.",
    choices: ["17/15", "8/17", "17/8"],
    answer: "17/8",
    explanation: "Cosecant is the reciprocal of sine. Invert 8/17 to obtain 17/8.",
  },
  retry: {
    prompt: "For an acute angle B, sin B = 5/13 and cos B = 12/13. Find sec B.",
    choices: ["13/12", "13/5", "12/13"],
    answer: "13/12",
    explanation: "Secant is the reciprocal of cosine. The product of 12/13 and 13/12 is 1.",
  },
};

const seriesCount = {
  earlierLesson: "This lesson, counting terms in a series",
  step: {
    prompt: "A sum includes one term for each integer from 5 through 10. How many terms are there?",
    choices: ["5", "6", "10"],
    answer: "6",
    explanation: "Count both endpoints. The indices are 5, 6, 7, 8, 9 and 10. There are 6 terms.",
  },
  retry: {
    prompt:
      "A series includes one term for each integer from 7 through 15. How many terms are there?",
    choices: ["15", "8", "9"],
    answer: "9",
    explanation:
      "The difference 15 − 7 counts 8 gaps. Include the first term to get 8 + 1 = 9 terms.",
  },
};

export const lessonChecks: Record<string, (LessonCheck & { examples?: number[] })[]> = {
  "1.1": [
    {
      title: "Domain and range of a flight",
      savedPracticePath: "prerequisites?pair=638-740",
      earlierLesson: "Integrated Math 2, Lesson 8.1",
      entry: {
        prompt:
          "A ball leaves a platform at t = 0. Its height in meters is h(t) = 20 − 5(t − 1)² until it hits the ground. Find the time interval in seconds and the height interval in meters, in that order.",
        choices: ["[−1, 3] and [0, 20]", "[0, 3] and [0, 20]", "[0, 3] and [0, 15]"],
        answer: "[0, 3] and [0, 20]",
        choiceChecks: {
          "[−1, 3] and [0, 20]":
            "Does the flight include times before the ball leaves the platform?",
          "[0, 3] and [0, 15]": "Compare the launch height with the height at the vertex.",
        },
        choicePractice: { "[0, 3] and [0, 15]": maximumHeight },
        explanation:
          "At ground level, (t − 1)² = 4. The times are −1 and 3. Only 3 follows the launch. The ball reaches 20 m at t = 1 and lands at 0 m.",
      },
      step: {
        prompt:
          "An empty tank fills at 4 liters per minute for 8 minutes. Include the start and end. Which times t and volumes V occur during filling?",
        choices: ["t ≥ 0 and V ≥ 0", "0 ≤ t ≤ 8 and 0 ≤ V ≤ 32", "0 ≤ t ≤ 32 and 0 ≤ V ≤ 8"],
        answer: "0 ≤ t ≤ 8 and 0 ≤ V ≤ 32",
        explanation:
          "The time runs from 0 to 8 minutes. The volume V = 4t increases from 0 to 32 liters.",
      },
      retry: {
        prompt:
          "A candle starts at 18 cm and burns down 2 cm per hour. Stop the clock when the candle reaches 6 cm. Which times t and heights h occur, including both endpoints?",
        choices: [
          "0 ≤ t ≤ 6 and 6 ≤ h ≤ 18",
          "0 ≤ t ≤ 9 and 0 ≤ h ≤ 18",
          "0 ≤ t ≤ 6 and 0 ≤ h ≤ 12",
        ],
        answer: "0 ≤ t ≤ 6 and 6 ≤ h ≤ 18",
        explanation:
          "The candle loses 18 − 6 = 12 cm. That takes 12 ÷ 2 = 6 hours. The height stays between 6 and 18 cm.",
      },
      confirmation: {
        prompt:
          "A ball leaves a ledge at time t = 0 seconds. Its height is h(t) = 64 − 4(t − 2)² meters until it lands at ground level. Give the time interval and the height interval in order.",
        choices: [
          "[−2, 6] and [0, 64]",
          "[0, 6] and [0, 64]",
          "[0, 6] and [0, 48]",
          "[0, 4] and [0, 64]",
        ],
        answer: "[0, 6] and [0, 64]",
        explanation:
          "Set h(t) = 0. Then (t − 2)² = 16 gives −2 and 6. Discard the time before launch. The ball rises from 48 m to 64 m at 2 s and falls to 0 m at 6 s.",
      },
      returnTask: {
        prompt:
          "A stone flies upward from a cliff at t = 0. Its height above the water is h(t) = 80 − 5(t − 3)² meters until water contact. Find the time interval in seconds and the height interval in meters, in that order.",
        choices: ["[0, 7] and [0, 35]", "[−1, 7] and [0, 80]", "[0, 7] and [0, 80]"],
        answer: "[0, 7] and [0, 80]",
        choiceChecks: {
          "[0, 7] and [0, 35]": "When does the squared term vanish? Compare that height with 35 m.",
          "[−1, 7] and [0, 80]":
            "Which water contact time occurs after the stone leaves the cliff?",
        },
        choicePractice: { "[0, 7] and [0, 35]": maximumHeight },
        explanation:
          "Water contact gives (t − 3)² = 16. The positive solution is 7 seconds. The stone starts at 35 m, reaches 80 m at t = 3 and ends at 0 m.",
      },
    },
    {
      examples: [6],
      title: "Average rate from a graph",
      savedPracticePath: "prerequisites?pair=49-741",
      earlierLesson: "Integrated Math 1, Lesson 4.2",
      entry: {
        prompt:
          "A graph shows liters of water against minutes. Its endpoints read about (2, 62) and (8, 39). Estimate the average rate to the nearest whole liter per minute. The exact volumes are 61.8 and 38.4 liters. Which pair gives the estimate and the exact rate?",
        choices: ["4 and 3.9", "−23 and −23.4", "−4 and −3.9"],
        answer: "−4 and −3.9",
        choiceChecks: {
          "4 and 3.9": "Which sign should the rate have when the volume falls as time increases?",
          "−23 and −23.4":
            "How many minutes pass between the readings? Use that interval for both rates.",
        },
        explanation:
          "The interval lasts 8 − 2 = 6 minutes. The estimate is −23/6, about −4. The exact rate is (38.4 − 61.8)/6 = −3.9 liters per minute.",
      },
      step: {
        prompt:
          "A line segment runs from (−1, 25) to (5, 7). What are the vertical change, horizontal change and slope from left to right?",
        choices: ["−18, 4, −4.5", "18, 6, 3", "−18, 6, −3"],
        answer: "−18, 6, −3",
        explanation:
          "The vertical change is 7 − 25 = −18. The horizontal change is 5 − (−1) = 6. The slope is −18/6 = −3.",
      },
      retry: {
        prompt:
          "A graph joins (4, −5) to (7, 19). Find the vertical change, horizontal change and slope from left to right.",
        choices: ["14, 3, 14/3", "24, 3, 1/8", "24, 3, 8"],
        answer: "24, 3, 8",
        explanation: "The changes are 19 − (−5) = 24 and 7 − 4 = 3. Divide 24 by 3 to get 8.",
      },
      confirmation: {
        prompt:
          "A graph of water volume in liters against time in minutes shows about (4, 92) and (9, 60). Use these graph readings to estimate the average rate to the nearest whole liter per minute. The exact readings are 92.4 and 59.6 liters. Give the estimate and the exact rate.",
        choices: ["−7 and −6.56", "−6 and −6.4", "−6 and −6.56"],
        answer: "−6 and −6.56",
        explanation:
          "The interval lasts 9 − 4 = 5 minutes. The graph gives (60 − 92)/5 = −6.4. This rounds to −6 liters per minute. The exact rate is (59.6 − 92.4)/5 = −6.56 liters per minute.",
      },
      returnTask: {
        prompt:
          "A graph shows distance in meters against seconds. The endpoints read about (3, 30) and (7, 51). Estimate the average rate to the nearest whole meter per second. The exact distances are 29.6 and 50.4 meters. Choose the estimate and the exact rate.",
        choices: ["5 and 5.2", "−5 and −5.2", "21 and 20.8"],
        answer: "5 and 5.2",
        choiceChecks: {
          "−5 and −5.2":
            "Compare the distance at 7 seconds with the distance at 3 seconds. Which is greater?",
          "21 and 20.8": "Do these differences measure meters or meters per second?",
        },
        explanation:
          "The elapsed time is 4 seconds. The graph gives 21/4, about 5. The exact rate is (50.4 − 29.6)/4 = 5.2 meters per second.",
      },
    },
    {
      title: "Interpret a rate over an interval",
      savedPracticePath: "prerequisites?pair=745-735",
      earlierLesson: "Integrated Math 3, Lesson 1.1",
      entry: {
        prompt:
          "A pond is 85 cm deep at hour 3 and 55 cm deep at hour 8. How does the depth change over this interval?",
        choices: [
          "Falls by 30 cm per hour on average",
          "Rises by 6 cm per hour on average",
          "Falls by 6 cm per hour on average",
          "Falls by exactly 6 cm in every hour",
        ],
        answer: "Falls by 6 cm per hour on average",
        choiceChecks: {
          "Falls by 30 cm per hour on average":
            "Does 30 cm measure the change over one hour or over the whole interval?",
          "Rises by 6 cm per hour on average":
            "Compare the depth at hour 8 with the depth at hour 3. Which way did it change?",
          "Falls by exactly 6 cm in every hour":
            "What do the readings tell you about the hours between the two measurements?",
        },
        explanation:
          "The depth changes by 55 − 85 = −30 cm in 8 − 3 = 5 hours. The rate is −6 cm per hour on average. Two measurements cannot show a constant rate.",
      },
      step: {
        prompt:
          "The average rate of change in air temperature from noon to 4 p.m. is −2 °C per hour. What does this mean?",
        choices: [
          "The temperature fell by 2 °C in all.",
          "The temperature fell by 2 °C per hour on average.",
          "The temperature ended at −2 °C.",
        ],
        answer: "The temperature fell by 2 °C per hour on average.",
        explanation:
          "The sign shows a fall. The units show the average change per hour. The total fall is 4 × 2 = 8 °C.",
      },
      retry: {
        prompt:
          "The average rate of change of a tank volume over five minutes is 3 liters per minute. What is the total change?",
        choices: ["A gain of 15 liters", "A loss of 15 liters", "A gain of 3 liters"],
        answer: "A gain of 15 liters",
        explanation:
          "Multiply the positive rate by the time. The volume increases by 3 × 5 = 15 liters.",
      },
      confirmation: {
        prompt:
          "A tank contains 103 L at minute 5 and 47 L at minute 12. What can you conclude about the volume between the readings?",
        choices: [
          "Loses 8 L per minute on average",
          "Loses exactly 8 L in every minute",
          "Gains 8 L per minute on average",
          "Loses 56 L per minute on average",
        ],
        answer: "Loses 8 L per minute on average",
        explanation:
          "The change is 47 − 103 = −56 L in 7 minutes. The average is −8 L per minute. Two readings do not establish how much the tank lost in each minute.",
      },
      returnTask: {
        prompt:
          "At minute 4, a tank contains 22 L. At minute 10, it contains 64 L. How does the volume change between those times?",
        choices: [
          "Gains 42 L per minute on average",
          "Gains 6.4 L per minute on average",
          "Loses 7 L per minute on average",
          "Gains 7 L per minute on average",
        ],
        answer: "Gains 7 L per minute on average",
        choiceChecks: {
          "Gains 42 L per minute on average": "How long did it take the tank to gain 42 L?",
          "Gains 6.4 L per minute on average":
            "Use minute 4 as the start. Which two differences belong in the rate?",
          "Loses 7 L per minute on average":
            "Does the change from 22 L to 64 L describe a gain or a loss?",
        },
        explanation:
          "The change is 64 − 22 = 42 L. Divide by 10 − 4 = 6 minutes. The positive rate means a gain of 7 L per minute on average.",
      },
    },
  ],
  "1.5": [
    {
      examples: [8],
      title: "Solve a quadratic by completing the square",
      savedPracticePath: "prerequisites?pair=708-755",
      earlierLesson: "Integrated Math 2, Lesson 12.5",
      entry: {
        prompt:
          "Complete the square for 2x² − 16x + 50 = 0. Which squared equation and solutions are correct?",
        choices: [
          "(x + 4)² = −9 and x = −4 ± 3i",
          "(x − 4)² = 9 and x = 4 ± 3",
          "(x − 4)² = −9 and x = 4 ± 3i",
        ],
        answer: "(x − 4)² = −9 and x = 4 ± 3i",
        choiceChecks: {
          "(x + 4)² = −9 and x = −4 ± 3i":
            "Expand (x + 4)². Does the middle term match the equation after division by 2?",
          "(x − 4)² = 9 and x = 4 ± 3":
            "After dividing by 2, move the constant to the right. What sign does that side have after adding 16?",
        },
        choicePractice: { "(x + 4)² = −9 and x = −4 ± 3i": squareSign },
        explanation:
          "Divide by 2 to get x² − 8x = −25. Add 16 to both sides. Then (x − 4)² = −9, so x − 4 = ±3i.",
      },
      step: {
        prompt: "Which constant c makes x² + 14x + c a perfect square?",
        choices: ["196", "49", "7"],
        answer: "49",
        explanation: "Half of 14 is 7. Square 7 to get 49. Then (x + 7)² = x² + 14x + 49.",
      },
      retry: {
        prompt: "Find c so that x² − 18x + c is the square of a binomial.",
        choices: ["81", "−9", "−81"],
        answer: "81",
        explanation: "Half of −18 is −9. The constant is (−9)² = 81. The trinomial is (x − 9)².",
      },
      confirmation: {
        prompt:
          "Solve 4x² − 24x + 100 = 0 by completing the square. Which squared equation and solutions follow?",
        choices: [
          "(x + 3)² = −16, x = −3 ± 4i",
          "(x − 3)² = 16, x = 3 ± 4",
          "(x − 3)² = −16, x = 3 ± 4i",
          "(x − 6)² = 11, x = 6 ± √11",
        ],
        answer: "(x − 3)² = −16, x = 3 ± 4i",
        explanation:
          "Divide by 4 to get x² − 6x = −25. Half of −6 is −3. Add 9 to both sides to get (x − 3)² = −16. Therefore x − 3 = ±4i.",
      },
      returnTask: {
        prompt:
          "Solve 3x² + 30x + 87 = 0 by completing the square. Which squared equation and solutions match?",
        choices: [
          "(x + 5)² = −4 and x = −5 ± 4i",
          "(x + 5)² = −4 and x = −5 ± 2i",
          "(x − 5)² = −4 and x = 5 ± 2i",
        ],
        answer: "(x + 5)² = −4 and x = −5 ± 2i",
        choiceChecks: {
          "(x + 5)² = −4 and x = −5 ± 4i":
            "Square 4i. Does the result match the right side of the squared equation?",
          "(x − 5)² = −4 and x = 5 ± 2i":
            "Compare the linear term in (x − 5)² with the linear term after dividing by 3.",
        },
        choicePractice: {
          "(x − 5)² = −4 and x = 5 ± 2i": squareSign,
          "(x + 5)² = −4 and x = −5 ± 4i": imaginaryPair,
        },
        explanation:
          "Divide by 3 and move 29 to get x² + 10x = −29. Add 25. Then (x + 5)² = −4 and x + 5 = ±2i.",
      },
    },
    // 750 → 755
    {
      title: "Keep both imaginary roots after completing the square",
      savedPracticePath: "prerequisites?pair=750-755",
      earlierLesson: "Integrated Math 3, Lesson 1.3",
      entry: {
        prompt:
          "Complete the square in 2x² + 12x + 90 = 0. Which squared equation and solutions follow?",
        choices: [
          "(x + 3)² = −36, x = −3 ± 6",
          "(x + 3)² = −36, x = −3 ± 6i",
          "(x + 3)² = −36, x = −3 + 6i only",
        ],
        answer: "(x + 3)² = −36, x = −3 ± 6i",
        choiceChecks: {
          "(x + 3)² = −36, x = −3 ± 6": "Can the square of a real number equal −36?",
          "(x + 3)² = −36, x = −3 + 6i only":
            "Compare the squares of 6i and −6i. How many values of x + 3 work?",
        },
        choicePractice: { "(x + 3)² = −36, x = −3 + 6i only": imaginaryPair },
        explanation:
          "Divide by 2 and move the constant. In x² + 6x = −45, add 3² = 9 to both sides. Then (x + 3)² = −36. Both 6i and −6i square to −36. Subtract 3 to get x = −3 ± 6i.",
      },
      step: {
        prompt: "What is the principal square root of −81?",
        choices: ["9i", "−9i", "9"],
        answer: "9i",
        explanation:
          "Both 9i and −9i square to −81. For a negative real number, take the root with positive imaginary part as the principal root.",
      },
      retry: {
        prompt: "Which answer gives all solutions of u² = −49?",
        choices: ["7i only", "±7", "±7i"],
        answer: "±7i",
        explanation:
          "Both 7i and −7i square to −49 because i² = −1. The equation asks for both solutions.",
      },
      confirmation: {
        prompt:
          "Complete the square in 2x² + 32x + 146 = 0. Which equation and complete solution set are correct?",
        choices: [
          "(x + 8)² = −9, x = −8 + 3i only",
          "(x + 8)² = −9, x = −8 ± 3i",
          "(x + 8)² = −9, x = −8 ± 9i",
          "(x + 8)² = −9, x = −8 ± 3",
        ],
        answer: "(x + 8)² = −9, x = −8 ± 3i",
        explanation:
          "Divide by 2 and subtract 73. Add 64 to each side to get (x + 8)² = −9. Both 3i and −3i square to −9. Subtract 8 from each value.",
      },
      returnTask: {
        prompt:
          "Solve 3x² − 42x + 222 = 0 by completing the square. Choose the squared equation and both roots.",
        choices: [
          "(x − 7)² = −25, x = 7 ± 5i",
          "(x − 7)² = −25, x = 7 ± 5",
          "(x + 7)² = −25, x = −7 ± 5i",
        ],
        answer: "(x − 7)² = −25, x = 7 ± 5i",
        choiceChecks: {
          "(x − 7)² = −25, x = 7 ± 5":
            "Substitute x = 7 + 5 into the squared equation. Does the square have the required sign?",
          "(x + 7)² = −25, x = −7 ± 5i":
            "After dividing by 3, check the sign of the x term against the expansion of (x + 7)².",
        },
        choicePractice: { "(x + 7)² = −25, x = −7 ± 5i": squareSign },
        explanation:
          "Divide by 3 to get x² − 14x + 74 = 0. Move 74 to the right and add (−7)² = 49 on both sides. Then (x − 7)² = −25. Solve x − 7 = ±5i to obtain x = 7 ± 5i.",
      },
    },
  ],
  "1.6": [
    {
      examples: [4],
      title: "Classify the roots of a quadratic",
      savedPracticePath: "prerequisites?pair=714-756",
      earlierLesson: "Integrated Math 2, Lesson 12.6",
      entry: {
        prompt: "What is the discriminant of 3x² − 4x − 2 = 0? Classify the roots.",
        choices: [
          "−8, two nonreal roots",
          "40, two irrational real roots",
          "40, two rational real roots",
        ],
        answer: "40, two irrational real roots",
        choiceChecks: {
          "−8, two nonreal roots":
            "Check the sign of 4ac when c = −2. What happens when you subtract it?",
          "40, two rational real roots":
            "Which consecutive perfect squares surround 40? What does that tell you about √40?",
        },
        choicePractice: { "40, two rational real roots": squareTest },
        explanation:
          "D = (−4)² − 4(3)(−2) = 40. It is positive and lies between 6² and 7². Its square root is irrational.",
      },
      step: {
        prompt: "Use the discriminant of 4x² − 4x + 1 = 0 to count the distinct real roots.",
        choices: ["2", "1", "0"],
        answer: "1",
        explanation:
          "D = (−4)² − 4(4)(1) = 0. The two signs in the quadratic formula give the same root.",
      },
      retry: {
        prompt: "How many distinct real roots does x² + 3x − 10 = 0 have? Use its discriminant.",
        choices: ["2", "1", "0"],
        answer: "2",
        explanation:
          "D = 3² − 4(1)(−10) = 49. A positive discriminant gives two distinct real roots.",
      },
      confirmation: {
        prompt: "Find the discriminant of 5x² − 2x − 3 = 0. Classify the two roots.",
        choices: [
          "−56, two nonreal roots",
          "64, two irrational real roots",
          "56, two irrational real roots",
          "64, two rational real roots",
        ],
        answer: "64, two rational real roots",
        explanation:
          "Use b² − 4ac = (−2)² − 4(5)(−3) = 64. This positive number is a perfect square. The formula gives (2 ± 8)/10, so both roots are rational.",
      },
      returnTask: {
        prompt: "Find the discriminant of 2x² + 7x + 8 = 0. What types of roots does it have?",
        choices: [
          "−15, two irrational real roots",
          "15, two irrational real roots",
          "−15, two nonreal roots",
        ],
        answer: "−15, two nonreal roots",
        choiceChecks: {
          "−15, two irrational real roots": "Can a real number have a square of −15?",
          "15, two irrational real roots":
            "Compare 7² with 4 × 2 × 8. Which term is subtracted in the discriminant?",
        },
        explanation:
          "D = 7² − 4(2)(8) = 49 − 64 = −15. The square root of D is nonreal, so both roots are nonreal.",
      },
    },
    // 750 → 757
    {
      examples: [3],
      title: "Simplify a negative discriminant in the quadratic formula",
      savedPracticePath: "prerequisites?pair=750-757",
      earlierLesson: "Integrated Math 3, Lesson 1.3",
      entry: {
        prompt:
          "Use the quadratic formula for 2x² − 6x + 13 = 0. Which discriminant and pair of roots are correct?",
        choices: ["−68, (3 ± √17)/2", "−68, 3 ± i√17", "−68, (3 ± i√17)/2"],
        answer: "−68, (3 ± i√17)/2",
        choiceChecks: {
          "−68, (3 ± √17)/2":
            "Square the proposed real radical. Could that account for the sign of the discriminant?",
          "−68, 3 ± i√17":
            "What is 2a before simplification? Divide both terms in the numerator by the same denominator.",
        },
        choicePractice: { "−68, 3 ± i√17": formulaDivisor },
        explanation:
          "Compute D = (−6)² − 4(2)(13) = −68. The principal square root is 2i√17. The denominator is 2(2) = 4. Both roots come from x = (6 ± 2i√17)/4 = (3 ± i√17)/2.",
      },
      step: {
        prompt: "Simplify the principal square root of −48.",
        choices: ["4√3", "4i√3", "−4i√3"],
        answer: "4i√3",
        explanation:
          "Use 48 = 16 × 3 and i² = −1. The principal square root is 4i√3. Its square is −48.",
      },
      retry: {
        prompt: "Simplify the principal square root of −72.",
        choices: ["6i√2", "−6i√2", "6√2"],
        answer: "6i√2",
        explanation:
          "Use 72 = 36 × 2. The principal root is i times the positive square root of 72, which gives 6i√2.",
      },
      confirmation: {
        prompt:
          "Use the quadratic formula for 2x² − 8x + 15 = 0. Find the discriminant and both roots.",
        choices: [
          "−56, x = 2 ± i√14/2",
          "−56, x = 2 ± i√14",
          "−56, x = −2 ± i√14/2",
          "−56, x = 2 ± √14/2",
        ],
        answer: "−56, x = 2 ± i√14/2",
        explanation:
          "The discriminant is 64 − 120 = −56. Use √(−56) = 2i√14. Divide both terms of 8 ± 2i√14 by 4 to get 2 ± i√14/2.",
      },
      returnTask: {
        prompt:
          "Use the quadratic formula for 3x² + 12x + 17 = 0. Select the discriminant and both solutions.",
        choices: ["−60, (6 ± i√15)/3", "−60, (−6 ± √15)/3", "−60, (−6 ± i√15)/3"],
        answer: "−60, (−6 ± i√15)/3",
        choiceChecks: {
          "−60, (6 ± i√15)/3": "Check the sign of −b in the numerator when b = 12.",
          "−60, (−6 ± √15)/3":
            "What factor must remain when you simplify the square root of a negative discriminant?",
        },
        explanation:
          "Compute D = 12² − 4(3)(17) = −60. Its principal square root is 2i√15. Divide both parts of the numerator by 2(3) = 6. Then x = (−12 ± 2i√15)/6 = (−6 ± i√15)/3.",
      },
    },
  ],
  "3.4": [
    {
      examples: [2],
      title: "Evaluate a polynomial by synthetic substitution",
      savedPracticePath: "prerequisites?pair=32-774",
      earlierLesson: "Integrated Math 1, Lesson 3.2",
      entry: {
        prompt:
          "Evaluate p(−2) by synthetic substitution for p(x) = 2x³ − 3x + 4. Choose the bottom row ending with the value of p(−2).",
        choices: ["2, −4, 5, −6", "2, 4, 5, 14", "2, −4, −11, 26"],
        answer: "2, −4, 5, −6",
        choiceChecks: {
          "2, 4, 5, 14":
            "Which signed input multiplies the first coefficient before you add the zero for x²?",
          "2, −4, −11, 26":
            "Multiply the second entry by −2. What sign should that product have before you add −3?",
        },
        explanation:
          "Use coefficients 2, 0, −3, 4. Bring down 2. Multiply each new entry by −2 and add the next coefficient. This gives −4, 5 and p(−2) = −6.",
      },
      step: {
        prompt: "For f(t) = 3t² + 5t, what is f(−4)?",
        choices: ["68", "−68", "28"],
        answer: "28",
        explanation: "Substitute −4 in both terms. Then 3(−4)² + 5(−4) = 48 − 20 = 28.",
      },
      retry: {
        prompt: "Let g(u) = 3 − 4u². Evaluate g(−3).",
        choices: ["−33", "−9", "39"],
        answer: "−33",
        explanation: "First calculate (−3)² = 9. Then g(−3) = 3 − 4(9) = −33.",
      },
      confirmation: {
        prompt:
          "Use synthetic substitution at x = −3 for f(x) = 3x³ − 5x + 8. Choose the bottom row ending with f(−3).",
        choices: ["3, 9, 22, 74", "3, −9, 22, −58", "3, −14, 50", "3, −9, −32, 104"],
        answer: "3, −9, 22, −58",
        explanation:
          "Use coefficients 3, 0, −5, 8. The zero holds the place for x². Bring down 3. Multiply by −3 and add at each step to obtain −9, 22 and −58.",
      },
      returnTask: {
        prompt:
          "Use synthetic substitution for q(x) = −x³ + 2x² − 9 at x = 3. Which bottom row ends in q(3)?",
        choices: ["−1, −1, −3, −18", "−1, 5, −15, 36", "−1, −1, −12, −36"],
        answer: "−1, −1, −3, −18",
        choiceChecks: {
          "−1, 5, −15, 36":
            "Use the input 3 with the leading coefficient −1. What do you add to the coefficient of x²?",
          "−1, −1, −12, −36":
            "Write a coefficient for every power. Which column holds the constant −9?",
        },
        explanation:
          "Use −1, 2, 0, −9. Bring down −1. Then 2 + 3(−1) = −1, 0 + 3(−1) = −3 and −9 + 3(−3) = −18.",
      },
    },
  ],
  "4.1": [
    {
      examples: [1, 2],
      title: "Four operations on functions",
      savedPracticePath: "prerequisites?pair=721-779",
      earlierLesson: "Integrated Math 2, Lesson 12.9",
      entry: {
        prompt:
          "For f(x) = 2x + 1 and g(x) = x − 3, find f + g, f − g, f · g and f/g in order. Include the quotient restriction.",
        choices: [
          "3x − 2, x + 4, 2x² − 3, (2x + 1)/(x − 3) with x ≠ 3",
          "3x − 2, x − 2, 2x² − 5x − 3, (2x + 1)/(x − 3) with x ≠ 3",
          "3x − 2, x + 4, 2x² − 5x − 3, (2x + 1)/(x − 3) with x ≠ 3",
          "3x − 2, x + 4, 2x² − 5x − 3, (2x + 1)/(x − 3) with x ≠ −3",
        ],
        answer: "3x − 2, x + 4, 2x² − 5x − 3, (2x + 1)/(x − 3) with x ≠ 3",
        choiceChecks: {
          "3x − 2, x + 4, 2x² − 3, (2x + 1)/(x − 3) with x ≠ 3":
            "Which two products contribute an x term when you expand (2x + 1)(x − 3)?",
          "3x − 2, x − 2, 2x² − 5x − 3, (2x + 1)/(x − 3) with x ≠ 3":
            "Distribute the subtraction over (x − 3). What sign does the constant have now?",
          "3x − 2, x + 4, 2x² − 5x − 3, (2x + 1)/(x − 3) with x ≠ −3":
            "Substitute −3 into the denominator x − 3. Does the denominator vanish?",
        },
        choicePractice: {
          "3x − 2, x + 4, 2x² − 3, (2x + 1)/(x − 3) with x ≠ 3": linearProduct,
          "3x − 2, x + 4, 2x² − 5x − 3, (2x + 1)/(x − 3) with x ≠ −3": zeroDivisor,
        },
        explanation:
          "Add like terms to get 3x − 2. Subtract x and add 3 to get x + 4. The product is 2x² − 6x + x − 3. The denominator x − 3 excludes 3.",
      },
      step: {
        prompt: "If a(x) = 2x − 7 and b(x) = x + 6, find (a + b)(x) and (a − b)(x), in order.",
        choices: ["3x − 1 and x − 1", "3x − 13 and x − 1", "3x − 1 and x − 13"],
        answer: "3x − 1 and x − 13",
        explanation:
          "Add the constants to get −7 + 6 = −1. For the difference, subtract both terms of b. This gives 2x − 7 − x − 6 = x − 13.",
      },
      retry: {
        prompt: "Let p(x) = 5x + 2 and q(x) = 2x − 8. Which pair gives p + q and p − q?",
        choices: ["7x + 10 and 3x + 10", "7x − 6 and 3x + 10", "7x − 6 and 3x − 6"],
        answer: "7x − 6 and 3x + 10",
        explanation:
          "The sum is 7x + 2 − 8 = 7x − 6. Subtracting q gives 5x + 2 − 2x + 8 = 3x + 10.",
      },
      confirmation: {
        prompt:
          "Let f(x) = 2x − 5 and g(x) = x − 6. Give f + g, f − g, f · g and f/g in order. Include the quotient restriction.",
        choices: [
          "3x − 11, x − 11, 2x² − 17x + 30, (2x − 5)/(x − 6) with x ≠ 6",
          "3x − 11, x + 1, 2x² − 17x + 30, (2x − 5)/(x − 6) with x ≠ −6",
          "3x − 11, x + 1, 2x² − 17x + 30, (2x − 5)/(x − 6) with x ≠ 6",
          "3x − 11, x + 1, 2x² + 30, (2x − 5)/(x − 6) with x ≠ 6",
        ],
        answer: "3x − 11, x + 1, 2x² − 17x + 30, (2x − 5)/(x − 6) with x ≠ 6",
        explanation:
          "Add to get 3x − 11. Subtract all of x − 6 to get x + 1. In the product, −12x − 5x gives −17x. For the quotient, exclude 6 because x − 6 must be nonzero.",
      },
      returnTask: {
        prompt:
          "Take f(x) = 3x − 2 and g(x) = x + 4. Choose f + g, f − g, f · g and f/g, in order, with the quotient restriction.",
        choices: [
          "4x + 2, 2x − 6, 3x² + 10x − 8, (3x − 2)/(x + 4) with x ≠ −4",
          "4x + 2, 2x − 6, 3x² + 10x − 8, (3x − 2)/(x + 4) with x ≠ 4",
          "4x + 2, 2x − 6, 3x² + 14x − 8, (3x − 2)/(x + 4) with x ≠ −4",
          "4x + 2, 2x + 2, 3x² + 10x − 8, (3x − 2)/(x + 4) with x ≠ −4",
        ],
        answer: "4x + 2, 2x − 6, 3x² + 10x − 8, (3x − 2)/(x + 4) with x ≠ −4",
        choiceChecks: {
          "4x + 2, 2x − 6, 3x² + 10x − 8, (3x − 2)/(x + 4) with x ≠ 4":
            "Which input makes x + 4 equal to zero?",
          "4x + 2, 2x − 6, 3x² + 14x − 8, (3x − 2)/(x + 4) with x ≠ −4":
            "Check the signs of the two linear terms from 3x times 4 and −2 times x.",
          "4x + 2, 2x + 2, 3x² + 10x − 8, (3x − 2)/(x + 4) with x ≠ −4":
            "Write (3x − 2) − (x + 4). What happens to the sign of the 4?",
        },
        choicePractice: {
          "4x + 2, 2x − 6, 3x² + 14x − 8, (3x − 2)/(x + 4) with x ≠ −4": linearProduct,
          "4x + 2, 2x − 6, 3x² + 10x − 8, (3x − 2)/(x + 4) with x ≠ 4": zeroDivisor,
        },
        explanation:
          "The sum is 4x + 2. Subtract x + 4 to get 2x − 6. Expand the product as 3x² + 12x − 2x − 8. The divisor x + 4 vanishes at −4.",
      },
    },
  ],
  "4.2": [
    {
      examples: [5, 6],
      title: "Verify inverses in both orders",
      savedPracticePath: "prerequisites?pair=780-782",
      earlierLesson: "Integrated Math 2, Lesson 12.9",
      entry: {
        prompt:
          "Let f(x) = x² for all real x. Let g(x) = √x for x ≥ 0. Find f(g(x)) and g(f(x)) in order. Give each domain. Are f and g inverses?",
        choices: [
          "x for x ≥ 0, x for all real x. Yes.",
          "x for x ≥ 0, |x| for all real x. No.",
          "|x| for all real x, x for x ≥ 0. No.",
        ],
        answer: "x for x ≥ 0, |x| for all real x. No.",
        choiceChecks: {
          "x for x ≥ 0, x for all real x. Yes.":
            "Test g(f(x)) with x = −2. Does the principal square root recover the input?",
          "|x| for all real x, x for x ≥ 0. No.":
            "Which function acts first in f(g(x))? Check whether it accepts a negative input.",
        },
        explanation:
          "Squaring √x returns x for x ≥ 0. But √(x²) = |x|. For example, g(f(−2)) = 2. The second composition fails to return −2.",
      },
      step: {
        prompt: "Let f(x) = x − 3 and g(x) = x² + 2. Find f(g(5)) and g(f(5)) in order.",
        choices: ["6 and 24", "54 and 54", "24 and 6"],
        answer: "24 and 6",
        explanation:
          "Use the inner output as the next input. First g(5) = 27, so f(27) = 24. In the other order, f(5) = 2, so g(2) = 6.",
      },
      retry: {
        prompt: "Let a(x) = x + 1 and b(x) = 3x. Find a(b(2)) and b(a(2)) in order.",
        choices: ["7 and 9", "9 and 7", "18 and 18"],
        answer: "7 and 9",
        explanation:
          "First b(2) = 6, so a(6) = 7. In the other order, a(2) = 3, so b(3) = 9. Multiplying the two outputs gives a different result.",
      },
      confirmation: {
        prompt:
          "Let p(t) = t² + 4 for t ≤ 0. Let q(s) = −√(s − 4) for s ≥ 4. Give p(q(s)) and q(p(t)) with their domains. Are p and q inverses?",
        choices: [
          "s for s ≥ 4, t for t ≤ 0. Yes.",
          "s for s ≥ 4, −t for t ≤ 0. No.",
          "s for all real s, t for all real t. Yes.",
        ],
        answer: "s for s ≥ 4, t for t ≤ 0. Yes.",
        explanation:
          "For s ≥ 4, squaring −√(s − 4) and adding 4 gives s. For t ≤ 0, −√(t²) = −|t| = t. Each composition returns the original input on its domain.",
      },
      returnTask: {
        prompt:
          "Let p(t) = t² + 1 for t ≥ 0. Let q(s) = √(s − 1) for s ≥ 1. Find p(q(s)) and q(p(t)) in order. Give each domain. Are p and q inverses?",
        choices: [
          "s for s ≥ 0, t for t ≥ 1. Yes.",
          "s for s ≥ 1, −t for t ≥ 0. No.",
          "s for s ≥ 1, t for t ≥ 0. Yes.",
        ],
        answer: "s for s ≥ 1, t for t ≥ 0. Yes.",
        choiceChecks: {
          "s for s ≥ 0, t for t ≥ 1. Yes.":
            "Try s = 0 in q and t = 0 in p. Which starting inputs are allowed?",
          "s for s ≥ 1, −t for t ≥ 0. No.":
            "Try a positive t in q(p(t)). Can a principal square root be negative?",
        },
        explanation:
          "For s ≥ 1, p(q(s)) = (s − 1) + 1 = s. For t ≥ 0, q(p(t)) = √(t²) = t. Each rule returns the original input on the required domain.",
      },
    },
  ],
  "4.3": [
    {
      examples: [5],
      title: "Evaluate a rational power",
      savedPracticePath: "prerequisites?pair=675-783",
      earlierLesson: "Integrated Math 2, Lesson 10.4",
      entry: {
        prompt: "Which radical expression and exact value equal 125^(−2/3)?",
        choices: ["−(∛125)² = −25", "1/(√125)³ = 1/(625√5)", "1/(∛125)² = 1/25"],
        answer: "1/(∛125)² = 1/25",
        choiceChecks: {
          "−(∛125)² = −25":
            "Does a negative exponent change the sign of a positive base or take a reciprocal?",
          "1/(√125)³ = 1/(625√5)": "Which part of the exponent −2/3 sets the root index?",
        },
        choicePractice: { "−(∛125)² = −25": negativePower },
        explanation:
          "The negative exponent gives a reciprocal. The denominator 3 gives a cube root. Since ∛125 = 5, the value is 1/5² = 1/25.",
      },
      step: {
        prompt: "Which radical equals 7^(4/5)?",
        choices: ["4 × ⁵√7", "(⁴√7)⁵", "(⁵√7)⁴"],
        answer: "(⁵√7)⁴",
        explanation:
          "Use 5 as the root index. The numerator 4 raises that root to the fourth power.",
      },
      retry: {
        prompt: "Which rational power equals ∛(11²)?",
        choices: ["11^(2/3)", "11^(3/2)", "11^(1/6)"],
        answer: "11^(2/3)",
        explanation:
          "The cube root raises 11² to the power 1/3. Multiply the exponents to get 2/3.",
      },
      confirmation: {
        prompt: "Express 216^(−2/3) with a radical and find its exact value.",
        choices: ["(∛216)² = 36", "1/∛216 = 1/6", "−1/(∛216)² = −1/36", "1/(∛216)² = 1/36"],
        answer: "1/(∛216)² = 1/36",
        explanation:
          "A negative exponent calls for a reciprocal. The denominator 3 gives a cube root and the numerator 2 gives a square. Since ∛216 = 6, the value is 1/36.",
      },
      returnTask: {
        prompt: "Write 16^(−3/4) with a radical and evaluate it exactly.",
        choices: ["1/(⁴√16)³ = 1/8", "−(⁴√16)³ = −8", "1/(∛16)⁴ = 1/(32∛2)"],
        answer: "1/(⁴√16)³ = 1/8",
        choiceChecks: {
          "−(⁴√16)³ = −8": "Multiply the proposed value by 16^(3/4). Does the product equal 1?",
          "1/(∛16)⁴ = 1/(32∛2)":
            "Check which number in −3/4 sets the root index and which sets the power.",
        },
        choicePractice: { "−(⁴√16)³ = −8": negativePower },
        explanation:
          "Take the reciprocal of 16^(3/4). Its denominator is the cube of the fourth root of 16, so the value is 1/2³ = 1/8.",
      },
    },
    {
      examples: [2],
      title: "Simplify a real square root",
      savedPracticePath: "prerequisites?pair=676-783",
      earlierLesson: "Integrated Math 2, Lesson 10.5",
      entry: {
        prompt: "Simplify (98x²)^(1/2) for every real x. Then find its value at x = −3.",
        choices: ["7|x|√2 and 21√2", "7x√2 and −21√2", "49|x|√2 and 147√2"],
        answer: "7|x|√2 and 21√2",
        choiceChecks: {
          "7x√2 and −21√2": "At x = −3, can the principal square root have a negative value?",
          "49|x|√2 and 147√2": "Factor 98 as 49 × 2. Which number squared gives 49?",
        },
        explanation:
          "Factor 98 as 49 × 2. The principal square root of x² is |x|. The expression is 7|x|√2, which gives 21√2 at −3.",
      },
      step: {
        prompt: "Simplify √(45a²) for every real a.",
        choices: ["3|a|√5", "3a√5", "9|a|√5"],
        answer: "3|a|√5",
        explanation:
          "Write 45a² = 9a² × 5. The principal square root of 9a² is 3|a|, including when a is negative.",
      },
      retry: {
        prompt: "Which expression equals √(112b²) for all real b?",
        choices: ["4b√7", "4|b|√7", "16|b|√7"],
        answer: "4|b|√7",
        explanation:
          "The largest square factor of 112 is 16. The square root of 16b² is 4|b|. Keep 7 under the radical.",
      },
      confirmation: {
        prompt: "Simplify (180v²)^(1/2) for every real v. Then evaluate at v = −5.",
        choices: ["6v√5 and −30√5", "6|v|√5 and 30√5", "36|v|√5 and 180√5"],
        answer: "6|v|√5 and 30√5",
        explanation:
          "Use 180 = 36 × 5. The principal square root of v² is |v|. Thus the expression is 6|v|√5. At −5 the absolute value is 5.",
      },
      returnTask: {
        prompt: "Simplify (75t²)^(1/2) for all real t. Evaluate the result at t = −4.",
        choices: ["5|t|√3 and 20√3", "5t√3 and −20√3", "25|t|√3 and 100√3"],
        answer: "5|t|√3 and 20√3",
        choiceChecks: {
          "5t√3 and −20√3":
            "Compare the principal roots at t = 4 and t = −4. Should their signs differ?",
          "25|t|√3 and 100√3": "Square the coefficient 25 and multiply by 3. Does that recover 75?",
        },
        explanation:
          "Take the square root of 25t² to get 5|t|. The factor 3 stays inside the root. At t = −4, the result is 5(4)√3 = 20√3.",
      },
    },
  ],
  "4.5": [
    {
      examples: [5],
      title: "Simplify a radical expression with parentheses",
      savedPracticePath: "prerequisites?pair=680-786",
      earlierLesson: "Integrated Math 2, Lesson 10.6",
      entry: {
        prompt: "Simplify √5 × (√15 + √20) − √27.",
        choices: ["2 + 2√3", "10 + 2√3", "10 + 8√3"],
        answer: "10 + 2√3",
        choiceChecks: {
          "2 + 2√3": "Multiply √5 by √20. What perfect square is under the resulting radical?",
          "10 + 8√3": "After distributing √5, what sign belongs to the √27 term?",
        },
        explanation: "Distribute √5 to get √75 + √100 − √27. This is 5√3 + 10 − 3√3 = 10 + 2√3.",
      },
      step: {
        prompt: "Expand and simplify √7 × (√3 + 2√7).",
        choices: ["√21 + 14", "√21 + 2√7", "√21 + 7"],
        answer: "√21 + 14",
        explanation:
          "Multiply both terms by √7. The first product is √21. The second product is 2 × 7 = 14.",
      },
      retry: {
        prompt: "Which expression equals 2√3 × (√5 − √3)?",
        choices: ["2√15 − 3", "2√15 − √3", "2√15 − 6"],
        answer: "2√15 − 6",
        explanation: "The first product is 2√15. Multiply 2√3 by −√3 to get −2 × 3 = −6.",
      },
      confirmation: {
        prompt: "Simplify √3 × (√48 − √6) + √8.",
        choices: ["12 + √2", "12 − 5√2", "12 − √2", "12 − √6 + 2√2"],
        answer: "12 − √2",
        explanation:
          "Multiply both terms by √3. The result is √144 − √18 + √8 = 12 − 3√2 + 2√2. Combine the last two terms to get 12 − √2.",
      },
      returnTask: {
        prompt: "Find the exact simplified form of √2 × (√32 − √10) + √45.",
        choices: ["8 + 5√5", "8 − √5", "8 + √5"],
        answer: "8 + √5",
        choiceChecks: {
          "8 + 5√5": "Trace the minus sign in the parentheses. Which product carries it?",
          "8 − √5": "Which term has the greater magnitude, √45 or √2 × √10?",
        },
        explanation: "The expression becomes √64 − √20 + √45. Combine 8 − 2√5 + 3√5 to get 8 + √5.",
      },
    },
    {
      examples: [3],
      title: "Simplify a sum and difference of radicals",
      savedPracticePath: "prerequisites?pair=681-786",
      earlierLesson: "Integrated Math 2, Lesson 10.6",
      entry: {
        prompt: "Find the exact value of √112 − √63 + √2 × √14.",
        choices: ["√7", "9√7", "3√7"],
        answer: "3√7",
        choiceChecks: {
          "√7": "Where does the product √2 × √14 enter after you combine the first two terms?",
          "9√7": "Check the sign on √63 when you combine the coefficients of √7.",
        },
        explanation:
          "Multiply √2 by √14 to get √28. Simplify each root to get 4√7 − 3√7 + 2√7 = 3√7.",
      },
      step: {
        prompt: "Simplify √147 − √12.",
        choices: ["3√15", "5√3", "9√3"],
        answer: "5√3",
        explanation:
          "Factor 147 = 49 × 3 and 12 = 4 × 3. Subtract the coefficients to get 7√3 − 2√3 = 5√3.",
      },
      retry: {
        prompt: "Simplify √50 + √32.",
        choices: ["√82", "9√2", "9√4"],
        answer: "9√2",
        explanation: "Since 50 = 25 × 2 and 32 = 16 × 2, the sum is 5√2 + 4√2 = 9√2.",
      },
      confirmation: {
        prompt: "Find the exact simplified value of √147 + √2 × √6 − √27.",
        choices: ["6√3", "12√3", "4√3", "8√3"],
        answer: "6√3",
        explanation:
          "Multiply first to get √12. Simplify the three radicals to 7√3 + 2√3 − 3√3. Combine coefficients to get 6√3.",
      },
      returnTask: {
        prompt: "Simplify √125 + √3 × √15 − √80.",
        choices: ["12√5", "2√5", "4√5"],
        answer: "4√5",
        choiceChecks: {
          "12√5": "Does the coefficient from √80 enter the sum with a plus or a minus?",
          "2√5": "Is the product √3 × √15 larger or smaller than √5? Compare their squares.",
        },
        explanation:
          "The product is √45 = 3√5. The other roots are 5√5 and 4√5. The coefficient is 5 + 3 − 4 = 4.",
      },
    },
  ],
  "7.3": [
    {
      examples: [2, 4],
      title: "Sketch a reciprocal function",
      savedPracticePath: "prerequisites?pair=32-814",
      earlierLesson: "Integrated Math 1, Lesson 3.2",
      entry: {
        prompt:
          "For f(x) = 6/(x − 2) − 1, make a table at x = −1, 1, 2, 3, 5. Sketch both branches on paper. Which ordered outputs and asymptotes match your graph?",
        choices: [
          "−3, −7, undefined, 5, 1 with x = 2 and y = 1",
          "1, 5, undefined, −7, −3 with x = 2 and y = −1",
          "−3, −7, undefined, 5, 1 with x = 2 and y = −1",
          "−3, −7, 0, 5, 1 with x = 2 and y = −1",
        ],
        answer: "−3, −7, undefined, 5, 1 with x = 2 and y = −1",
        choiceChecks: {
          "−3, −7, undefined, 5, 1 with x = 2 and y = 1":
            "When the fraction gets close to zero, what effect does subtracting 1 have on the graph?",
          "1, 5, undefined, −7, −3 with x = 2 and y = −1":
            "At x = −1, check the sign of 6/(x − 2) before subtracting 1.",
          "−3, −7, 0, 5, 1 with x = 2 and y = −1":
            "Substitute x = 2 into the denominator. Is division possible?",
        },
        choicePractice: {
          "−3, −7, 0, 5, 1 with x = 2 and y = −1": zeroDivisor,
          "−3, −7, undefined, 5, 1 with x = 2 and y = 1": horizontalLimit,
        },
        explanation:
          "The denominators are −3, −1, 0, 1 and 3. Divide 6 by each nonzero value and subtract 1. Draw the branch left of x = 2 below y = −1 and the right branch above it.",
      },
      step: {
        prompt: "For h(x) = 7 − 3x, find h(−2).",
        choices: ["−8", "13", "1"],
        answer: "13",
        explanation: "Replace x with −2. Then 7 − 3(−2) = 7 + 6 = 13.",
      },
      retry: {
        prompt: "What is p(5) when p(x) = 12/(x − 2) + 1?",
        choices: ["5", "13/3", "4"],
        answer: "5",
        explanation: "The denominator at 5 is 5 − 2 = 3. Divide 12 by 3 and then add 1.",
      },
      confirmation: {
        prompt:
          "Make a table for h(x) = 12/(x − 5) + 4 at x = 1, 4, 5, 6, 9. Sketch the branches on paper. Choose the outputs in order and both asymptotes.",
        choices: [
          "1, −8, 4, 16, 7 with x = 5 and y = 4",
          "1, −8, undefined, 16, 7 with x = −5 and y = 4",
          "1, −8, undefined, 16, 7 with x = 5 and y = 0",
          "1, −8, undefined, 16, 7 with x = 5 and y = 4",
        ],
        answer: "1, −8, undefined, 16, 7 with x = 5 and y = 4",
        explanation:
          "The denominators are −4, −1, 0, 1 and 4. Divide 12 by each nonzero value and add 4. The graph approaches x = 5 vertically. The fraction approaches zero at both ends, so y = 4 is the horizontal asymptote.",
      },
      returnTask: {
        prompt:
          "Make a table for g(x) = −8/(x + 3) + 2 at x = −7, −4, −3, −2, 1. Sketch the graph on paper. Choose its ordered outputs and asymptotes.",
        choices: [
          "4, 10, undefined, −6, 0 with x = −3 and y = 2",
          "4, 10, undefined, −6, 0 with x = 3 and y = 2",
          "4, 10, undefined, −6, 0 with x = −3 and y = −2",
          "0, −6, undefined, 10, 4 with x = −3 and y = 2",
        ],
        answer: "4, 10, undefined, −6, 0 with x = −3 and y = 2",
        choiceChecks: {
          "4, 10, undefined, −6, 0 with x = 3 and y = 2":
            "Which x makes the denominator x + 3 vanish?",
          "4, 10, undefined, −6, 0 with x = −3 and y = −2":
            "Follow the vertical shift as the fraction approaches zero. Which direction does adding 2 move the graph?",
          "0, −6, undefined, 10, 4 with x = −3 and y = 2":
            "At x = −7, check the signs of both −8 and x + 3 before adding 2.",
        },
        choicePractice: {
          "4, 10, undefined, −6, 0 with x = 3 and y = 2": zeroDivisor,
          "4, 10, undefined, −6, 0 with x = −3 and y = −2": horizontalLimit,
        },
        explanation:
          "Use denominators −4, −1, 0, 1 and 4. The denominator vanishes at −3. The fraction approaches 0 far from −3. Draw the left branch above y = 2 and the right branch below it.",
      },
    },
  ],
  "8.1": [
    {
      examples: [3],
      title: "Review a school survey",
      savedPracticePath: "prerequisites?pair=345-825",
      earlierLesson: "Integrated Math 1, Lesson 9.3",
      entry: {
        prompt:
          "A school selects 40 students from its full roster. Each group of 40 is equally likely. All respond to “Should we protect our wonderful music program?” Identify the sampling method and the wording bias.",
        choices: [
          "Simple random sampling. The wording favors ending the program.",
          "Convenience sampling. The wording favors keeping the program.",
          "Simple random sampling. The wording favors keeping the program.",
        ],
        answer: "Simple random sampling. The wording favors keeping the program.",
        choiceChecks: {
          "Simple random sampling. The wording favors ending the program.":
            "How might the words “protect” and “wonderful” influence a student’s response?",
          "Convenience sampling. The wording favors keeping the program.":
            "If every group of 40 has the same chance, does ease of access determine selection?",
        },
        choicePractice: {
          "Convenience sampling. The wording favors keeping the program.": sampleDesign,
        },
        explanation:
          "All groups of 40 have equal chances. This is a simple random sample. “Wonderful” praises the program. Ask “Do you support or oppose keeping the music program?”",
      },
      step: {
        prompt:
          "Which word suggests a preferred response in “How would you rate our excellent cafeteria?”",
        choices: ["cafeteria", "excellent", "rate"],
        answer: "excellent",
        explanation:
          "“Excellent” gives a favorable opinion before the respondent answers. Remove that word to ask for a rating.",
      },
      retry: {
        prompt: "What makes “Should the town waste money on a skate park?” a leading question?",
        choices: [
          "“waste” suggests the expense is bad",
          "“town” describes a place",
          "“skate park” names the project",
        ],
        answer: "“waste” suggests the expense is bad",
        explanation:
          "“Waste” encourages a negative response. Ask whether residents support or oppose funding the park.",
      },
      confirmation: {
        prompt:
          "A school draws 25 students from its full roster. Each group of 25 has the same chance. All respond to “Should we fix our terrible start time?” Identify the sampling method and choose neutral wording.",
        choices: [
          "Stratified sample. Should the school start earlier, later or at the same time?",
          "Simple random sample. Should the school start earlier, later or at the same time?",
          "Simple random sample. Should the school improve its start time?",
        ],
        answer: "Simple random sample. Should the school start earlier, later or at the same time?",
        explanation:
          "All groups of 25 have equal chances, so this is a simple random sample. Both terrible and improve suggest a change is necessary. Give all three options without judging the current time.",
      },
      returnTask: {
        prompt:
          "A school randomly selects 15 students from each grade. Every selected student answers “Should we end the unfair locker fee?” Identify the sampling method and choose a neutral replacement.",
        choices: [
          "Stratified sampling. Should students still pay this unfair fee?",
          "Cluster sampling. Should the school keep or end the locker fee?",
          "Stratified sampling. Should the school keep or end the locker fee?",
        ],
        answer: "Stratified sampling. Should the school keep or end the locker fee?",
        choiceChecks: {
          "Stratified sampling. Should students still pay this unfair fee?":
            "Which word in the replacement question still judges the fee?",
          "Cluster sampling. Should the school keep or end the locker fee?":
            "Did the school choose whole grades or select students within every grade?",
        },
        choicePractice: {
          "Cluster sampling. Should the school keep or end the locker fee?": sampleDesign,
        },
        explanation:
          "The sample includes students from each grade, so it is stratified. “Unfair” favors ending the fee. The neutral question presents both options without a judgment.",
      },
    },
    {
      examples: [2],
      title: "Review a community survey",
      savedPracticePath: "prerequisites?pair=347-825",
      earlierLesson: "Integrated Math 1, Lesson 9.3",
      entry: {
        prompt:
          "A city wants all residents’ views on bus routes. A worker asks the first 50 riders at one stop, “Do you support or oppose adding a route?” Which method and risk apply?",
        choices: [
          "Convenience sampling. The question leads riders to support a new route.",
          "Convenience sampling. The sample misses residents who do not use that stop.",
          "Simple random sampling. Every resident has the same chance.",
        ],
        answer: "Convenience sampling. The sample misses residents who do not use that stop.",
        choiceChecks: {
          "Convenience sampling. The question leads riders to support a new route.":
            "Compare “support” and “oppose”. Does the question favor either response?",
          "Simple random sampling. Every resident has the same chance.":
            "How could a resident who never visits this stop enter the sample?",
        },
        choicePractice: {
          "Convenience sampling. The question leads riders to support a new route.": surveyWording,
        },
        explanation:
          "The worker asks nearby riders. Residents who avoid that stop have no chance to respond. The wording presents both support and opposition.",
      },
      step: {
        prompt:
          "A school asks only team athletes about the sports interests of all students. Which group has no chance of selection?",
        choices: ["Students on one team", "Students on no team", "Students on two teams"],
        answer: "Students on no team",
        explanation:
          "The selection rule requires team membership. Students on no team may have different interests.",
      },
      retry: {
        prompt:
          "A shop estimates the views of all its customers by surveying only online buyers. Which customers does this rule exclude?",
        choices: [
          "Customers who buy only in stores",
          "Customers who buy only online",
          "Customers who buy online and in stores",
        ],
        answer: "Customers who buy only in stores",
        explanation:
          "Customers who never order online cannot enter the sample. Their views may differ from online buyers’ views.",
      },
      confirmation: {
        prompt:
          "A town wants all residents’ views on a park expansion. An interviewer asks the first 80 residents leaving the park whether they favor or oppose expansion. Which sampling method and risk apply?",
        choices: [
          "Voluntary response sample. Only people who chose to join a public poll respond.",
          "Simple random sample. The only risk is the small sample size.",
          "Convenience sample. People who do not use the park are missing.",
        ],
        answer: "Convenience sample. People who do not use the park are missing.",
        explanation:
          "The interviewer chooses people who are easy to reach at one location. Residents who never use the park cannot enter this sample. They may have different views on expansion.",
      },
      returnTask: {
        prompt:
          "A club emails all members an optional poll. Members decide whether to reply to “Do you prefer morning or evening meetings, or have no preference?” Which method and risk apply?",
        choices: [
          "Voluntary response sampling. Members with strong preferences may reply more often.",
          "Voluntary response sampling. The wording favors evening meetings.",
          "Simple random sampling. Every member receives an invitation.",
        ],
        answer:
          "Voluntary response sampling. Members with strong preferences may reply more often.",
        choiceChecks: {
          "Voluntary response sampling. The wording favors evening meetings.":
            "Which words, if any, make evening meetings sound better than morning meetings?",
          "Simple random sampling. Every member receives an invitation.":
            "Who determines the final sample after the club sends the invitations?",
        },
        choicePractice: {
          "Voluntary response sampling. The wording favors evening meetings.": surveyWording,
        },
        explanation:
          "Members select themselves by responding. Strong preferences can affect who replies. The question gives both times and a no-preference option.",
      },
    },
  ],
  "8.3": [
    {
      title: "Find the mean and spread of book counts",
      savedPracticePath: "prerequisites?pair=311-831",
      examples: [1],
      earlierLesson: "Integrated Math 1, Lesson 9.1",
      entry: {
        prompt:
          "The four members of a book club read 2, 4, 4 and 10 books. Find the mean and population standard deviation, in that order.",
        choices: ["4 and 3", "5 and 3", "5 and 9"],
        answer: "5 and 3",
        explanation:
          "The sum is 20. The mean is 20 ÷ 4 = 5. The squared deviations total 9 + 1 + 1 + 25 = 36. The population standard deviation is √(36 ÷ 4) = 3 books.",
        choiceChecks: {
          "4 and 3": "Does the middle value account for every book that the members read?",
          "5 and 9": "What operation converts the variance in squared books to a spread in books?",
        },
        choicePractice: {
          "5 and 9": {
            earlierLesson: "Integrated Math 1, Lesson 9.4",
            step: {
              prompt:
                "A population is 6, 6, 14, 14. Its mean is 10. Find the population standard deviation.",
              choices: ["16", "4", "8"],
              answer: "4",
              explanation: "Each squared deviation is 16. Their mean is 16. Its square root is 4.",
            },
            retry: {
              prompt:
                "A population is 2, 2, 6, 6. The mean is 4. Find the population standard deviation.",
              choices: ["2", "4", "16"],
              answer: "2",
              explanation:
                "All four squared deviations equal 4. Divide their sum of 16 by 4 and take the square root to get 2.",
            },
          },
        },
      },
      step: {
        prompt:
          "Five readers borrowed 2, 5, 5, 8 and 10 books. How many books did they borrow on average?",
        choices: ["5", "7.5", "6"],
        answer: "6",
        explanation:
          "Count both readers who borrowed 5 books. Divide the total of 30 books by 5 readers to get 6 books per reader.",
      },
      retry: {
        prompt: "Four readers finished 3, 7, 7 and 15 books. Find the arithmetic mean.",
        choices: ["7", "8", "32"],
        answer: "8",
        explanation:
          "The middle two counts are both 7, so the median is 7. The four readers finished 32 books. The mean is 32 ÷ 4 = 8 books.",
      },
      returnTask: {
        prompt:
          "A class has four reading groups. They finished 3, 3, 6 and 8 books. Find the mean and population standard deviation of these counts, in that order. Round to the nearest hundredth.",
        choices: ["5.00 and 2.45", "4.50 and 2.12", "5.00 and 2.12"],
        answer: "5.00 and 2.12",
        explanation:
          "The mean is 20 ÷ 4 = 5. The squared deviations total 4 + 4 + 1 + 9 = 18. All four groups are included, so the standard deviation is √(18 ÷ 4) ≈ 2.12 books.",
        choiceChecks: {
          "5.00 and 2.45": "Do the counts describe every group or a sample of the groups?",
          "4.50 and 2.12":
            "Does averaging only the middle pair give the arithmetic mean of the whole list?",
        },
        choicePractice: {
          "5.00 and 2.45": {
            earlierLesson: "Integrated Math 1, Lesson 9.4",
            step: {
              prompt:
                "The complete population is 3, 9, 9, 15. The mean is 9. Find the population standard deviation to the nearest hundredth.",
              choices: ["4.90", "18.00", "4.24"],
              answer: "4.24",
              explanation:
                "The squared deviations total 72. Divide by 4 for the full population. The square root of 18 is about 4.24.",
            },
            retry: {
              prompt:
                "A population has values 6, 12, 12, 18 and mean 12. Which expression gives its standard deviation?",
              choices: ["√(72 ÷ 3)", "√(72 ÷ 4)", "72 ÷ 4"],
              answer: "√(72 ÷ 4)",
              explanation:
                "The four squared deviations are 36, 0, 0 and 36. Use all four values in the divisor and take the square root.",
            },
          },
        },
      },
      confirmation: {
        prompt:
          "Each of the five students in a group logs a book count. The counts are 2, 4, 4, 8 and 12. Find the mean and population standard deviation, in that order. Round to the nearest hundredth.",
        choices: ["6.00 and 3.58", "6.00 and 4.00", "4.00 and 3.58"],
        answer: "6.00 and 3.58",
        explanation:
          "The mean is 30 ÷ 5 = 6. The squared deviations total 16 + 4 + 4 + 4 + 36 = 64. The population standard deviation is √(64 ÷ 5) ≈ 3.58 books.",
      },
    },
    {
      title: "Compare population standard deviations",
      savedPracticePath: "prerequisites?pair=356-831",
      examples: [2, 3],
      earlierLesson: "Integrated Math 1, Lesson 9.4",
      entry: {
        prompt:
          "Two teams record all four scores. Team A scores 11, 11, 11 and 23. Team B scores 9, 9, 15 and 15. Treat each list as a population. Find the means and standard deviations in A, B order. Which group varies less? Round to the nearest hundredth.",
        choices: [
          "Means 14, 12. Spreads 6.00, 3.46. B varies less.",
          "Means 11, 12. Spreads 5.20, 3.00. B varies less.",
          "Means 14, 12. Spreads 5.20, 3.00. B varies less.",
          "Means 14, 12. Spreads 5.20, 3.00. A varies less.",
        ],
        answer: "Means 14, 12. Spreads 5.20, 3.00. B varies less.",
        explanation:
          "The totals are 56 and 48. Divide by 4 to get means of 14 and 12. The squared deviations total 108 and 36. The population standard deviations are √27 ≈ 5.20 and √9 = 3. Team B varies less.",
        choiceChecks: {
          "Means 14, 12. Spreads 6.00, 3.46. B varies less.":
            "Which calculator output uses the full population size as the divisor?",
          "Means 11, 12. Spreads 5.20, 3.00. B varies less.":
            "How does the score of 23 affect the average of all four scores?",
          "Means 14, 12. Spreads 5.20, 3.00. A varies less.":
            "Which standard deviation indicates scores closer to their mean?",
        },
        choicePractice: {
          "Means 14, 12. Spreads 5.20, 3.00. A varies less.": {
            earlierLesson: "Integrated Math 1, Lesson 9.6",
            step: {
              prompt:
                "Two teams have the same mean score. The standard deviations are 2 points for A and 6 points for B. Which team has less spread?",
              choices: ["B", "Equal spread", "A"],
              answer: "A",
              explanation:
                "Compare the standard deviations. Team A has less spread because 2 points is less than 6 points.",
            },
            retry: {
              prompt:
                "Group A has a mean of 20 points and a standard deviation of 5 points. Group B has a mean of 25 points and a standard deviation of 3 points. Which group has less spread?",
              choices: ["A", "B", "Equal spread"],
              answer: "B",
              explanation:
                "The means give the centers of the groups. Group B has less spread because its standard deviation is smaller. Compare 3 points with 5 points.",
            },
          },
          "Means 11, 12. Spreads 5.20, 3.00. B varies less.": {
            earlierLesson: "Integrated Math 1, Lesson 9.1",
            step: {
              prompt: "A team scores 3, 3, 3 and 15. Find its mean score.",
              choices: ["3", "6", "9"],
              answer: "6",
              explanation:
                "The total is 24. Divide by the four scores to get 6. Three scores are below that average.",
            },
            retry: {
              prompt: "The scores are 6, 8, 8 and 18. What is their arithmetic mean?",
              choices: ["10", "8", "12"],
              answer: "10",
              explanation: "Add all four scores to get 40. Divide by 4 to get a mean of 10.",
            },
          },
        },
      },
      step: {
        prompt:
          "All four scores for a team are 4, 4, 14 and 14 points. Which 1-Var Stats output gives the population standard deviation?",
        choices: ["Sx = 5.77", "σx = 5.00", "x̄ = 9.00"],
        answer: "σx = 5.00",
        explanation:
          "The mean is 9. The squared deviations total 100. For the full population, use σx = √(100 ÷ 4) = 5 points. The sample standard deviation uses Sx = √(100 ÷ 3) ≈ 5.77 points.",
      },
      retry: {
        prompt:
          "A population contains 1, 5, 5 and 9. Its mean is 5. Find the population standard deviation to the nearest hundredth.",
        choices: ["8.00", "3.27", "2.83"],
        answer: "2.83",
        explanation:
          "The squared deviations total 16 + 0 + 0 + 16 = 32. Divide by 4. The square root of 8 is about 2.83.",
      },
      returnTask: {
        prompt:
          "Two groups take a quiz. All scores in group A are 14, 14, 18 and 18. All scores in group B are 10, 10, 10 and 18. Treat each list as a population. Find the means and standard deviations in A, B order. Which group varies less? Round to the nearest hundredth.",
        choices: [
          "Means 16, 12. Spreads 2.00, 3.46. B varies less.",
          "Means 16, 12. Spreads 4.00, 12.00. A varies less.",
          "Means 16, 10. Spreads 2.00, 3.46. A varies less.",
          "Means 16, 12. Spreads 2.00, 3.46. A varies less.",
        ],
        answer: "Means 16, 12. Spreads 2.00, 3.46. A varies less.",
        explanation:
          "The sums are 64 and 48. The means are 16 and 12. The squared deviations total 16 and 48. Divide each by 4 and take square roots. The standard deviations are 2 and about 3.46. Group A varies less.",
        choiceChecks: {
          "Means 16, 12. Spreads 2.00, 3.46. B varies less.":
            "Which group has the smaller standard deviation?",
          "Means 16, 12. Spreads 4.00, 12.00. A varies less.":
            "Are 4 and 12 variances or standard deviations?",
          "Means 16, 10. Spreads 2.00, 3.46. A varies less.":
            "Does the most common value in group B equal the balance point of all four scores?",
        },
        choicePractice: {
          "Means 16, 12. Spreads 2.00, 3.46. B varies less.": {
            earlierLesson: "Integrated Math 1, Lesson 9.6",
            step: {
              prompt:
                "Two classes take the same test. The standard deviation is 4.5 points for A and 4.2 points for B. Which class has less spread?",
              choices: ["B", "A", "Equal spread"],
              answer: "B",
              explanation:
                "Class B has the smaller standard deviation. Its scores vary less because 4.2 is less than 4.5.",
            },
            retry: {
              prompt:
                "Class A has a mean of 80 points and a standard deviation of 7 points. Class B has a mean of 75 points and a standard deviation of 9 points. Which class has less spread?",
              choices: ["Equal spread", "A", "B"],
              answer: "A",
              explanation:
                "Class A has the higher mean. Its standard deviation is only 7 points compared with 9 points for B. Class A has less spread.",
            },
          },
          "Means 16, 10. Spreads 2.00, 3.46. A varies less.": {
            earlierLesson: "Integrated Math 1, Lesson 9.1",
            step: {
              prompt:
                "A student earns 2, 4, 4 and 18 points on four tasks. Find the mean points per task.",
              choices: ["4", "9", "7"],
              answer: "7",
              explanation:
                "The four scores total 28 points. The mean is 28 ÷ 4 = 7 points. The most common score is 4.",
            },
            retry: {
              prompt: "A player earns 6, 6, 12 and 16 points. Find the mean score.",
              choices: ["9", "10", "6"],
              answer: "10",
              explanation: "The total is 40. Divide by the four scores to get 10 points.",
            },
          },
        },
      },
      confirmation: {
        prompt:
          "A contest has two groups of four players. The scores for A are 40, 40, 52 and 52. The scores for B are 41, 45, 45 and 49. Treat each list as a population. Find the means and standard deviations in A, B order. Which group varies less? Round to the nearest hundredth.",
        choices: [
          "Means 46, 45. Spreads 6.93, 3.27. B varies less.",
          "Means 46, 45. Spreads 6.00, 2.83. B varies less.",
          "Means 46, 45. Spreads 6.00, 2.83. A varies less.",
        ],
        answer: "Means 46, 45. Spreads 6.00, 2.83. B varies less.",
        explanation:
          "The means are 184 ÷ 4 = 46 and 180 ÷ 4 = 45. The squared deviations total 144 and 32. The standard deviations are √36 = 6 and √8 ≈ 2.83. Group B has less variation.",
      },
    },
  ],
  "9.2": [
    {
      examples: [1, 2],
      title: "Six trigonometric ratios",
      savedPracticePath: "prerequisites?pair=577-838",
      earlierLesson: "Integrated Math 2, Lesson 4.5",
      entry: {
        prompt:
          "Triangle ABC has a right angle at C. AC = 20 and BC = 21. For angle A, find sin, cos, tan, csc, sec and cot in order.",
        choices: [
          "20/29, 21/29, 20/21, 29/20, 29/21, 21/20",
          "21/29, 20/29, 20/21, 29/21, 29/20, 21/20",
          "21/29, 20/29, 21/20, 29/21, 29/20, 20/21",
        ],
        answer: "21/29, 20/29, 21/20, 29/21, 29/20, 20/21",
        choiceChecks: {
          "20/29, 21/29, 20/21, 29/20, 29/21, 21/20":
            "Which leg lies across from angle A? Check which leg belongs in the sine ratio.",
          "21/29, 20/29, 20/21, 29/21, 29/20, 21/20":
            "Divide your sine by your cosine. Does the result match your tangent?",
        },
        explanation:
          "AB = √(20² + 21²) = 29. For A, BC is opposite and AC is adjacent. The first ratios are 21/29, 20/29 and 21/20. Invert each to get the last three.",
      },
      step: {
        prompt:
          "Triangle PQR has a right angle at Q. PQ = 9, QR = 12 and PR = 15. Name the opposite and adjacent legs for P. Find sin P, cos P and tan P.",
        choices: [
          "QR, PQ and 4/5, 3/5, 3/4",
          "QR, PQ and 4/5, 3/5, 4/3",
          "PQ, QR and 3/5, 4/5, 3/4",
        ],
        answer: "QR, PQ and 4/5, 3/5, 4/3",
        explanation:
          "QR lies across from P. PQ is the leg that meets P. Divide 12 and 9 by 15 for sine and cosine. Tangent is 12/9 = 4/3.",
      },
      retry: {
        prompt:
          "Triangle XYZ has a right angle at Y. XY = 12, YZ = 35 and XZ = 37. Give the opposite and adjacent legs for Z, then sin Z, cos Z and tan Z.",
        choices: [
          "YZ, XY and 35/37, 12/37, 35/12",
          "XY, YZ and 12/37, 35/37, 12/35",
          "XY, YZ and 12/37, 35/37, 35/12",
        ],
        answer: "XY, YZ and 12/37, 35/37, 12/35",
        explanation:
          "XY lies opposite Z. YZ is adjacent. Use the hypotenuse 37 for sine and cosine. Divide the opposite leg by the adjacent leg to get 12/35.",
      },
      confirmation: {
        prompt:
          "In triangle PQR, angle R is a right angle. PR = 35 and QR = 12. For angle P, find sin, cos, tan, csc, sec and cot in order.",
        choices: [
          "12/37, 35/37, 12/35, 37/12, 37/35, 35/12",
          "35/37, 12/37, 35/12, 37/35, 37/12, 12/35",
          "12/37, 35/37, 12/35, 37/35, 37/12, 35/12",
        ],
        answer: "12/37, 35/37, 12/35, 37/12, 37/35, 35/12",
        explanation:
          "The hypotenuse is √(35² + 12²) = 37. For angle P, the opposite leg is 12 and the adjacent leg is 35. Form the first three ratios, then take each reciprocal in the same order.",
      },
      returnTask: {
        prompt:
          "In triangle JKL, angle J is a right angle. JK = 28 and JL = 45. For angle K, give sin, cos, tan, csc, sec and cot in order.",
        choices: [
          "28/53, 45/53, 28/45, 53/28, 53/45, 45/28",
          "45/53, 28/53, 45/28, 53/28, 53/45, 28/45",
          "45/53, 28/53, 45/28, 53/45, 53/28, 28/45",
        ],
        answer: "45/53, 28/53, 45/28, 53/45, 53/28, 28/45",
        choiceChecks: {
          "28/53, 45/53, 28/45, 53/28, 53/45, 45/28":
            "Which leg of triangle JKL does not touch angle K?",
          "45/53, 28/53, 45/28, 53/28, 53/45, 28/45":
            "Multiply sine by cosecant and cosine by secant. Do both products equal 1?",
        },
        choicePractice: { "45/53, 28/53, 45/28, 53/28, 53/45, 28/45": reciprocalRatios },
        explanation:
          "KL = √(28² + 45²) = 53. For K, JL is opposite and JK is adjacent. Use 45/53, 28/53 and 45/28. Their reciprocals are 53/45, 53/28 and 28/45.",
      },
    },
    {
      examples: [6, 10, 11],
      title: "Find the reference angle before choosing the sign",
      savedPracticePath: "prerequisites?pair=1005-840",
      earlierLesson: "Integrated Math 3, Lesson 9.2",
      entry: {
        prompt:
          "For 17π/6 radians, find the reference angle and the exact cosine of the original angle.",
        choices: ["π/3 and −√3/2", "π/6 and √3/2", "π/6 and −√3/2", "π/6 and −1/2"],
        answer: "π/6 and −√3/2",
        choiceChecks: {
          "π/3 and −√3/2":
            "Subtract one full turn. How far is the terminal ray from the nearer half of the x-axis?",
          "π/6 and √3/2":
            "Is the x-coordinate of the point on the unit circle positive or negative?",
          "π/6 and −1/2": "Which leg of the reference triangle lies next to the reference angle?",
        },
        choicePractice: {
          "π/6 and √3/2": cosineSign,
          "π/6 and −1/2": cosineMagnitude,
        },
        explanation:
          "Subtract 2π to get 5π/6 in quadrant II. The reference angle is π − 5π/6 = π/6. The cosine has magnitude √3/2. The x-coordinate is negative, so the cosine is −√3/2.",
      },
      step: {
        prompt: "Find the reference angle for 221°.",
        choices: ["49°", "41°", "139°"],
        answer: "41°",
        explanation:
          "The ray lies in quadrant III. Measure from the negative x-axis to get 221° − 180° = 41°.",
      },
      retry: {
        prompt: "Find the reference angle for 9π/5 radians.",
        choices: ["π/5", "4π/5", "3π/10"],
        answer: "π/5",
        explanation:
          "The ray lies in quadrant IV. Measure from the positive x-axis to get 2π − 9π/5 = π/5.",
      },
      returnTask: {
        prompt:
          "For −2π/3 radians, find the reference angle and the exact cosine of the original angle.",
        choices: ["π/3 and −1/2", "π/6 and −1/2", "π/3 and −√3/2", "π/3 and 1/2"],
        answer: "π/3 and −1/2",
        choiceChecks: {
          "π/6 and −1/2":
            "Add one full turn. What angle separates the terminal ray from the negative x-axis?",
          "π/3 and −√3/2":
            "In a right triangle with a 60° angle, which leg gives the magnitude of the cosine when you divide by the hypotenuse?",
          "π/3 and 1/2": "Does the terminal ray point to the left or right of the y-axis?",
        },
        choicePractice: {
          "π/3 and −√3/2": cosineMagnitude,
          "π/3 and 1/2": cosineSign,
        },
        explanation:
          "Add 2π to get 4π/3 in quadrant III. The reference angle is 4π/3 − π = π/3. The cosine has magnitude 1/2. The x-coordinate is negative, so the cosine is −1/2.",
      },
      confirmation: {
        prompt:
          "For 11π/3 radians, find the reference angle and the exact cosine of the original angle.",
        choices: ["π/3 and −1/2", "π/6 and 1/2", "π/3 and √3/2", "π/3 and 1/2"],
        answer: "π/3 and 1/2",
        explanation:
          "Subtract 2π to get 5π/3 in quadrant IV. The reference angle is 2π − 5π/3 = π/3. The x-coordinate is positive, so the cosine is 1/2.",
      },
    },
  ],
  "2.4": [
    {
      examples: [1],
      title: "Divide a polynomial by a monomial",
      savedPracticePath: "prerequisites?pair=946-978",
      earlierLesson: "Integrated Math 2, Lesson 10.2",
      entry: {
        prompt:
          "Divide (12x⁵ − 9x⁴ + 6x²) by 3x² term by term. Give the quotient and the restriction from the original divisor.",
        choices: ["4x³ − 3x² + 2, all real x", "4x³ − 3x² + 2, x ≠ 0", "4x³ − 3x² + 2x², x ≠ 0"],
        answer: "4x³ − 3x² + 2, x ≠ 0",
        choiceChecks: {
          "4x³ − 3x² + 2, all real x": "Which value makes the original divisor 3x² zero?",
          "4x³ − 3x² + 2x², x ≠ 0": "When x is nonzero, what does x² divided by x² equal?",
        },
        explanation:
          "The divisor 3x² cannot be zero. Divide the coefficients by 3 and subtract 2 from each exponent. The three quotients are 4x³, −3x² and 2. Keep x ≠ 0.",
      },
      step: {
        prompt: "Simplify a⁷/a³. Which result keeps the original restriction?",
        choices: ["a⁴, a ≠ 0", "a¹⁰, a ≠ 0", "a⁴, all real a"],
        answer: "a⁴, a ≠ 0",
        explanation:
          "The denominator a³ must be nonzero. Cancel three factors of a. This leaves a raised to the power 7 − 3 = 4.",
      },
      retry: {
        prompt: "Simplify b⁵/b⁵ and give the allowed values of b.",
        choices: ["0, b ≠ 0", "1, all real b", "1, b ≠ 0"],
        answer: "1, b ≠ 0",
        explanation:
          "The original denominator excludes b = 0. For any other b, the quotient is b raised to the power 5 − 5 = 0, which equals 1.",
      },
      returnTask: {
        prompt:
          "Divide (6m³n − 4mn² + 10mn) by 2mn. Give the three term quotients as a polynomial. Keep the original restrictions.",
        choices: [
          "3m² − 2n + 5, m ≠ 0 and n ≠ 0",
          "3m² − 2n + 5, only n ≠ 0",
          "3m²n − 2n² + 5n, m ≠ 0 and n ≠ 0",
        ],
        answer: "3m² − 2n + 5, m ≠ 0 and n ≠ 0",
        choiceChecks: {
          "3m² − 2n + 5, only n ≠ 0": "What happens to the divisor if m is zero and n is 1?",
          "3m²n − 2n² + 5n, m ≠ 0 and n ≠ 0":
            "After dividing each term by 2m, which factor of the divisor remains?",
        },
        explanation:
          "Neither m nor n can be zero. Divide each term by 2mn. Cancel one m and one n in each term to get 3m², −2n and 5.",
      },
      confirmation: {
        prompt: "Simplify (10t⁷ + 15t⁴ − 35t³)/(5t³) term by term. State the original restriction.",
        choices: ["2t⁴ + 3t − 7, all real t", "2t⁴ + 3t − 35t³, t ≠ 0", "2t⁴ + 3t − 7, t ≠ 0"],
        answer: "2t⁴ + 3t − 7, t ≠ 0",
        explanation:
          "Exclude zero because the denominator is 5t³. Divide all three coefficients by 5. The exponents become 4, 1 and 0, so the last term is −7.",
      },
    },

    {
      examples: [2, 3],
      title: "Multiply the divisor in polynomial long division",
      savedPracticePath: "prerequisites?pair=954-767",
      earlierLesson: "Integrated Math 2, Lesson 11.2",
      entry: {
        prompt:
          "Use long division to divide 2x² + 7x + 5 by x + 2. Which first product do you subtract? What row remains after you bring down 5?",
        choices: ["2x² + 2x, 5x + 5", "2x² + 4x, 3x + 5", "2x² − 4x, 11x + 5"],
        answer: "2x² + 4x, 3x + 5",
        choiceChecks: {
          "2x² + 2x, 5x + 5":
            "What is the product of the entire first quotient term 2x and the constant 2?",
          "2x² − 4x, 11x + 5":
            "Before you subtract the product, what sign does 2x times positive 2 have?",
        },
        explanation:
          "Divide 2x² by x to get 2x. Multiply both terms of x + 2 by 2x to get 2x² + 4x. Subtract the product and bring down 5. The new row is 3x + 5.",
      },
      step: {
        prompt: "Expand 3a(2a − 5).",
        choices: ["6a² − 15a", "6a² − 5a", "6a² + 15a"],
        answer: "6a² − 15a",
        explanation:
          "Multiply 3a by each term. The first product is 6a². The second is 3a times −5, which gives −15a.",
      },
      retry: {
        prompt: "Multiply −2b by the polynomial b + 4.",
        choices: ["−2b² + 8b", "−2b² − 4b", "−2b² − 8b"],
        answer: "−2b² − 8b",
        explanation:
          "The factor −2b multiplies both b and 4. The first term is −2b². The second is −8b.",
      },
      returnTask: {
        prompt:
          "Use long division to divide 3t² − 14t + 8 by t − 4. Give the first product to subtract and the new row after you bring down 8.",
        choices: ["3t² + 12t, −26t + 8", "3t² − 4t, −10t + 8", "3t² − 12t, −2t + 8"],
        answer: "3t² − 12t, −2t + 8",
        choiceChecks: {
          "3t² + 12t, −26t + 8": "In the divisor t − 4, which signed constant multiplies 3t?",
          "3t² − 4t, −10t + 8": "How does the coefficient of 3t affect the product with −4?",
        },
        explanation:
          "The first quotient term is 3t. Multiply to get 3t(t − 4) = 3t² − 12t. Subtract the product. The linear term is −14t − (−12t) = −2t. Bring down 8. The new row is −2t + 8, so the quotient is 3t − 2 with no remainder.",
      },
      confirmation: {
        prompt:
          "Use long division to divide 4w² − 9w + 2 by w − 3. Write each product and subtraction. Which quotient and remainder do you obtain?",
        choices: ["4w + 3, remainder 11", "4w + 3, remainder −7", "4w − 6, remainder −16"],
        answer: "4w + 3, remainder 11",
        explanation:
          "The first product is 4w(w − 3) = 4w² − 12w. Subtract it to get 3w + 2. The next product is 3(w − 3) = 3w − 9. Subtract it to get 11. Check that (w − 3)(4w + 3) + 11 = 4w² − 9w + 2.",
      },
    },
  ],
  "3.2": [
    {
      examples: [4],
      title: "Keep every zero when factoring",
      savedPracticePath: "prerequisites?pair=753-771",
      earlierLesson: "Integrated Math 3, Lesson 1.4",
      entry: {
        prompt:
          "Solve x³ − 10x² + 25x = 0 by factoring. Which list gives all distinct real solutions?",
        choices: ["5 only", "0 and 5", "0 and −5", "−5 and 5"],
        answer: "0 and 5",
        choiceChecks: {
          "5 only": "What happens to the original equation when x = 0? Check before dividing by x.",
          "0 and −5":
            "Expand (x + 5)². Does its middle term match the quadratic after factoring out x?",
          "−5 and 5": "Which factor is common to all three terms? Check the zero of that factor.",
        },
        explanation:
          "Factor to get x(x − 5)² = 0. Either x = 0 or x − 5 = 0. The repeated factor gives one distinct value, 5. Dividing by x would lose zero.",
      },
      step: {
        prompt: "What are the distinct real zeros of (x + 4)(x − 2)²?",
        choices: ["4 and −2", "2 only", "−4 and 2"],
        answer: "−4 and 2",
        explanation:
          "Set each factor equal to zero. The factor x + 4 gives −4. The repeated factor x − 2 gives 2.",
      },
      retry: {
        prompt: "Find all distinct zeros of 3t²(t + 7).",
        choices: ["0 and −7", "−7 only", "0 and 7"],
        answer: "0 and −7",
        explanation:
          "The constant 3 cannot be zero. The factor t² gives zero. The factor t + 7 gives −7.",
      },
      confirmation: {
        prompt: "Factor x³ + 4x² − 12x = 0. Give all distinct real roots.",
        choices: ["−6 and 2", "−6, 0 and 2", "−2, 0 and 6", "−4, 0 and 3"],
        answer: "−6, 0 and 2",
        explanation:
          "Factor out x to get x(x² + 4x − 12) = x(x + 6)(x − 2). Set each factor equal to zero. Dividing by x would discard the solution 0.",
      },
      returnTask: {
        prompt:
          "Factor and solve x³ + 2x² − 15x − 36 = 0. Which list gives all distinct real solutions?",
        choices: ["3 and −4", "−3 and 4", "−3 only", "−4 and 4"],
        answer: "−3 and 4",
        choiceChecks: {
          "3 and −4": "Substitute 3 into the cubic. Do the four terms sum to zero?",
          "−3 only": "Divide by x + 3. What zeros does the remaining quadratic have?",
          "−4 and 4": "Substitute −4 in the original polynomial. Does the result vanish?",
        },
        explanation:
          "Regroup as x²(x − 4) + 6x(x − 4) + 9(x − 4). This gives (x − 4)(x + 3)² = 0. Thus x = 4 or x = −3.",
      },
    },
    {
      examples: [6, 7],
      title: "Write a polynomial in quadratic form",
      savedPracticePath: "prerequisites?pair=944-981",
      earlierLesson: "Integrated Math 2, Lesson 10.1",
      entry: {
        prompt:
          "Rewrite 4x⁶ − 7x³ + 2 as a quadratic in u. Use u = xᵏ for a positive integer k. Which substitution and expression work?",
        choices: ["u = x², 4u² − 7u + 2", "u = x³, 4u² − 7u³ + 2", "u = x³, 4u² − 7u + 2"],
        answer: "u = x³, 4u² − 7u + 2",
        choiceChecks: {
          "u = x², 4u² − 7u + 2": "Square x². Does its exponent match the leading exponent 6?",
          "u = x³, 4u² − 7u³ + 2": "If u already represents x³, how many factors of u replace x³?",
        },
        explanation:
          "Choose u = x³ for the middle power. Its square is (x³)² = x⁶. Replace x⁶ by u² and x³ by u to obtain 4u² − 7u + 2.",
      },
      step: {
        prompt: "Write (y⁵)² as a single power of y.",
        choices: ["y⁷", "y¹⁰", "y²⁵"],
        answer: "y¹⁰",
        explanation:
          "The square is y⁵ times y⁵. Add the exponents 5 + 5, or multiply 5 by 2, to get 10.",
      },
      retry: {
        prompt: "If v = z⁶, which power of z equals v²?",
        choices: ["z¹²", "z⁸", "z³⁶"],
        answer: "z¹²",
        explanation: "Square both sides to get v² = (z⁶)². Multiply 6 by 2 to get the exponent 12.",
      },
      returnTask: {
        prompt:
          "Can 5x⁸ − 2x³ + 1 be written as au² + bu + c with constant coefficients, a ≠ 0 and u = xᵏ for a positive integer k?",
        choices: ["Yes. Use u = x⁴.", "No. Twice 3 is 6, not 8.", "Yes. Use u = x³."],
        answer: "No. Twice 3 is 6, not 8.",
        choiceChecks: {
          "Yes. Use u = x⁴.": "If the middle term is b times x⁴, can it match −2x³ for every x?",
          "Yes. Use u = x³.": "What exponent do you get when you square x³? Compare it with 8.",
        },
        explanation:
          "The two positive exponents must be k and 2k. The smaller exponent requires k = 3. Then u² = x⁶, so the leading term cannot have exponent 8.",
      },
      confirmation: {
        prompt:
          "Write 9t⁵ − 4 + 2t¹⁰ in quadratic form. Use u = tᵏ for a positive integer k. Which pair is correct?",
        choices: ["u = t⁵, 2u² + 9u − 4", "u = t⁵, 9u² + 2u − 4", "u = t², 2u² + 9u − 4"],
        answer: "u = t⁵, 2u² + 9u − 4",
        explanation:
          "Order the terms as 2t¹⁰ + 9t⁵ − 4. Choose u = t⁵ because (t⁵)² = t¹⁰. This gives 2u² + 9u − 4.",
      },
    },
  ],
  "3.5": [
    {
      examples: [2],
      title: "Count possible zeros with Descartes’ Rule of Signs",
      savedPracticePath: "prerequisites?pair=777-982",
      earlierLesson: "Integrated Math 3, Lesson 3.5",
      entry: {
        prompt:
          "For f(x) = x³ − 2x² − 5x + 4, use Descartes’ Rule of Signs. Which list gives all possible counts of (positive, negative, nonreal) zeros? Count multiplicity.",
        choices: ["(2, 1, 0) only", "(2, 1, 0) or (0, 1, 2)", "(1, 2, 0) or (1, 0, 2)"],
        answer: "(2, 1, 0) or (0, 1, 2)",
        choiceChecks: {
          "(2, 1, 0) only":
            "If the signs change twice, which smaller count differs from two by an even number?",
          "(1, 2, 0) or (1, 0, 2)": "Which polynomial gives the positive count, f(x) or f(−x)?",
        },
        explanation:
          "The signs +, −, −, + change twice. This allows 2 or 0 positive zeros. For f(−x) the signs −, −, +, + change once, so there is 1 negative zero. Zero is not a root. The degree is 3, leaving 0 or 2 nonreal zeros.",
      },
      step: {
        prompt:
          "How many complex zeros does (x − 2)³(x + 1)²(x − 5) have in total? Include real zeros and count multiplicity.",
        choices: ["3", "5", "6"],
        answer: "6",
        explanation:
          "The zero 2 counts three times, −1 counts twice and 5 counts once. The total 3 + 2 + 1 = 6 equals the degree.",
      },
      retry: {
        prompt:
          "A real polynomial of degree 7 has exactly two positive and three negative zeros, counting multiplicity. Its constant term is 4. How many zeros are nonreal?",
        choices: ["2", "5", "7"],
        answer: "2",
        explanation:
          "The nonzero constant rules out zero as a root. The degree gives 7 complex zeros in total. Subtract the 2 positive and 3 negative zeros to get 2 nonreal zeros.",
      },
      returnTask: {
        prompt:
          "For g(x) = x⁴ + x³ − x² + x + 3, list all triples of (positive, negative, nonreal) zero counts allowed by Descartes’ Rule of Signs. Count multiplicity.",
        choices: [
          "(2, 2, 0) or (0, 0, 4)",
          "(2, 2, 0) or (2, 0, 1) or (0, 2, 1) or (0, 0, 2)",
          "(2, 2, 0) or (2, 0, 2) or (0, 2, 2) or (0, 0, 4)",
        ],
        answer: "(2, 2, 0) or (2, 0, 2) or (0, 2, 2) or (0, 0, 4)",
        choiceChecks: {
          "(2, 2, 0) or (0, 0, 4)":
            "Can you reduce the positive count by two while leaving the negative count unchanged?",
          "(2, 2, 0) or (2, 0, 1) or (0, 2, 1) or (0, 0, 2)":
            "The last number counts individual zeros. How many zeros are in each conjugate pair?",
        },
        explanation:
          "For g(x) the signs are +, +, −, +, +. For g(−x) they are +, −, −, −, +. Both lists have two changes. Choose 2 or 0 independently for each real count. Zero is not a root. Subtract both real counts from 4 to get the nonreal count.",
      },
      confirmation: {
        prompt:
          "For h(x) = x⁵ + 2x⁴ − x − 7, which list gives every (positive, negative, nonreal) zero count allowed by Descartes’ Rule of Signs? Count multiplicity.",
        choices: ["(1, 2, 2) only", "(1, 2, 2) or (1, 0, 4)", "(1, 2, 0) or (1, 0, 2)"],
        answer: "(1, 2, 2) or (1, 0, 4)",
        explanation:
          "Skip the missing powers. The signs +, +, −, − change once. For h(−x) the signs −, +, +, − change twice. This gives 1 positive zero and 2 or 0 negative zeros. Zero is not a root. Subtract from the degree 5 to get 2 or 4 nonreal zeros.",
      },
    },
  ],
  "5.3": [
    {
      examples: [3],
      title: "Calculate a continuously compounded balance",
      savedPracticePath: "prerequisites?pair=32-983",
      earlierLesson: "Integrated Math 1, Lesson 3.2",
      entry: {
        prompt:
          "You deposit 730 dollars at 4.5% annual interest compounded continuously. Write the balance A(t) after t years. Find the balance after 4 years to the nearest cent.",
        choices: [
          "A(t) = 730(1.045)^t, 870.54 dollars",
          "A(t) = 730e^(0.045t), 873.97 dollars",
          "A(t) = 730e^(0.045t), 763.60 dollars",
        ],
        answer: "A(t) = 730e^(0.045t), 873.97 dollars",
        choiceChecks: {
          "A(t) = 730(1.045)^t, 870.54 dollars":
            "Which model uses the base e for continuous compounding?",
          "A(t) = 730e^(0.045t), 763.60 dollars":
            "How many years of growth does the exponent 0.045 represent?",
        },
        explanation:
          "Use A(t) = Pe^(rt). Convert 4.5% to 0.045. Then A(t) = 730e^(0.045t). At t = 4, the exponent is 0.18. Round 730e^0.18 to 873.97 dollars.",
      },
      step: {
        prompt: "For f(t) = 5 × 2^(3t), find f(2).",
        choices: ["320", "80", "40"],
        answer: "320",
        explanation: "Substitute 2 for t. The exponent is 3 × 2 = 6. Multiply 5 by 2⁶ to get 320.",
      },
      retry: {
        prompt: "For g(x) = 3 × 4^(2x), find g(2).",
        choices: ["48", "96", "768"],
        answer: "768",
        explanation:
          "Replace x with 2. Calculate 2 × 2 = 4 in the exponent. Then 3 × 4⁴ = 3 × 256 = 768.",
      },
      confirmation: {
        prompt:
          "An account starts with 850 dollars and earns 2.5% annual interest compounded continuously. Give the balance model for t years. Calculate the balance after 3 years to the nearest cent.",
        choices: [
          "A(t) = 850e^(0.025t), 916.20 dollars",
          "A(t) = 850e^(0.025t), 66.20 dollars",
          "A(t) = 850(1.025)^t, 915.36 dollars",
        ],
        answer: "A(t) = 850e^(0.025t), 916.20 dollars",
        explanation:
          "Use P = 850 and r = 0.025 in A(t) = Pe^(rt). This gives A(t) = 850e^(0.025t). At t = 3, the balance is 850e^0.075 ≈ 916.20 dollars.",
      },
      returnTask: {
        prompt:
          "A deposit of 1240 dollars earns 3.5% annual interest compounded continuously. Write A(t) for the balance after t years. Evaluate A(6) to the nearest cent.",
        choices: [
          "A(t) = 1240e^(0.035t), 289.76 dollars",
          "A(t) = 1240(1.035)^t, 1524.28 dollars",
          "A(t) = 1240e^(0.035t), 1529.76 dollars",
        ],
        answer: "A(t) = 1240e^(0.035t), 1529.76 dollars",
        choiceChecks: {
          "A(t) = 1240e^(0.035t), 289.76 dollars":
            "Does the account balance include the original deposit as well as the interest?",
          "A(t) = 1240(1.035)^t, 1524.28 dollars":
            "Does (1 + r)^t represent interest compounded once per year or continuously?",
        },
        explanation:
          "Write 3.5% as 0.035. The continuous model A(t) = Pe^(rt) gives A(t) = 1240e^(0.035t). Multiply 0.035 by 6 to get 0.21. Round 1240e^0.21 to 1529.76 dollars.",
      },
    },
  ],
  "5.4": [
    {
      examples: [2],
      title: "Extend and graph a geometric sequence",
      earlierLesson: "Integrated Math 1, Lesson 8.5",
      entry: {
        prompt:
          "A geometric sequence starts with 5, −10, 20. Find the next three terms. On paper, draw the graph of the first six terms starting at n = 1. Which description gives the last three points and shows how to plot them?",
        choices: [
          "(4, −40), (5, 80), (6, −160). Connected points.",
          "(4, 40), (5, 80), (6, 160). Separate points.",
          "(4, −40), (5, 80), (6, −160). Separate points.",
        ],
        answer: "(4, −40), (5, 80), (6, −160). Separate points.",
        choiceChecks: {
          "(4, −40), (5, 80), (6, −160). Connected points.":
            "Is there a sequence term at n = 4.5? What would a line between terms suggest?",
          "(4, 40), (5, 80), (6, 160). Separate points.":
            "Divide −10 by 5. How does the sign of the ratio affect each new term?",
        },
        explanation:
          "The ratio is −10/5 = −2. Multiply by −2 each time to get −40, 80 and −160. Plot (1, 5), (2, −10), (3, 20), (4, −40), (5, 80) and (6, −160). Leave gaps because the indices are integers.",
      },
      step: {
        prompt:
          "A geometric sequence has a term of 7 and a common ratio of −2. What are the next two terms?",
        choices: ["14, 28", "−14, 28", "5, 3"],
        answer: "−14, 28",
        explanation: "Multiply 7 by −2 to get −14. Multiply −14 by −2 to get 28.",
      },
      retry: {
        prompt:
          "A geometric sequence begins at 54. Its common ratio is 1/3. Find the second and third terms.",
        choices: ["18, 6", "162, 486", "18, 18"],
        answer: "18, 6",
        explanation: "Multiply each term by 1/3. This gives 54 × 1/3 = 18 and 18 × 1/3 = 6.",
      },
      confirmation: {
        prompt:
          "The first three terms of a geometric sequence are −2, 6, −18. Calculate terms 4 through 6. Draw the first six terms on paper with indices 1 through 6. How should the last three points appear?",
        choices: [
          "(54, 4), (−162, 5), (486, 6). Separate points.",
          "(4, −54), (5, −162), (6, −486). Separate points.",
          "(4, 54), (5, −162), (6, 486). Separate points.",
          "(4, 54), (5, −162), (6, 486). Connected points.",
        ],
        answer: "(4, 54), (5, −162), (6, 486). Separate points.",
        explanation:
          "The ratio is 6/(−2) = −3. Multiply −18 by −3 to get 54. Repeat to get −162 and 486. Plot each index first and its term second. Leave the six points separate because only integer indices occur.",
      },
      returnTask: {
        prompt:
          "A geometric sequence begins with 160, 80, 40. Calculate the next three terms. Draw all six terms on paper starting at n = 1. Which description matches the last three points on your graph?",
        choices: [
          "(4, 20), (5, 10), (6, 5). Separate points.",
          "(4, 80), (5, 160), (6, 320). Separate points.",
          "(4, 20), (5, 10), (6, 5). Connected points.",
        ],
        answer: "(4, 20), (5, 10), (6, 5). Separate points.",
        choiceChecks: {
          "(4, 80), (5, 160), (6, 320). Separate points.":
            "Divide the second term by the first. Should the next term be larger or smaller than 40?",
          "(4, 20), (5, 10), (6, 5). Connected points.":
            "Which indices between 5 and 6 belong to the domain of this sequence?",
        },
        explanation:
          "The ratio is 80/160 = 1/2. Halve 40 three times to get 20, 10 and 5. Plot (4, 20), (5, 10) and (6, 5) after the first three points. The domain contains only the integers 1 through 6. Leave gaps between points.",
      },
    },
    {
      examples: [9],
      title: "Sum a geometric series from a later index",
      savedPracticePath: "prerequisites?pair=298-987",
      earlierLesson: "Integrated Math 1, Lesson 8.5",
      entry: {
        prompt:
          "Sum 3 × 2^(k − 1) for integers k = 3 through 6. Give the first included term, the number of terms and the sum in that order.",
        choices: ["6, 4, 90", "12, 4, 180", "12, 3, 84"],
        answer: "12, 4, 180",
        choiceChecks: {
          "6, 4, 90": "Substitute the lower index 3 into k − 1. What exponent do you get?",
          "12, 3, 84": "List the integers from 3 through 6. Did you count both endpoints?",
        },
        choicePractice: { "12, 3, 84": seriesCount },
        explanation:
          "Start at k = 3 with 3 × 2² = 12. Count 6 − 3 + 1 = 4 terms. With ratio 2, the sum is 12(1 − 2⁴)/(1 − 2) = 180.",
      },
      step: {
        prompt: "Given aₙ = 7(−2)^(n − 1), what is a₄?",
        choices: ["112", "56", "−56"],
        answer: "−56",
        explanation:
          "Substitute n = 4. The exponent is 4 − 1 = 3. The fourth term is 7(−2)³ = 7(−8) = −56.",
      },
      retry: {
        prompt: "Use bₙ = 4 × 3^(n − 1) to find b₅.",
        choices: ["972", "324", "108"],
        answer: "324",
        explanation: "Set n = 5. The exponent is 5 − 1 = 4. Multiply 4 by 3⁴ to get 4 × 81 = 324.",
      },
      confirmation: {
        prompt:
          "For integers k = 4 through 6, add the terms 2 × 3^(k − 1). Which choice lists the first included term, the term count and the sum?",
        choices: ["54, 3, 702", "18, 3, 234", "54, 2, 216"],
        answer: "54, 3, 702",
        explanation:
          "At k = 4, the term is 2 × 3³ = 54. Count 6 − 4 + 1 = 3 terms. With ratio 3, the sum is 54(1 − 3³)/(1 − 3) = 702.",
      },
      returnTask: {
        prompt:
          "Find the sum of 9(−2)^(k − 1) for integers k = 2 through 6. Select the first included term, the number of terms and the sum in that order.",
        choices: ["−18, 4, 90", "18, 5, 198", "−18, 5, −198"],
        answer: "−18, 5, −198",
        choiceChecks: {
          "−18, 4, 90":
            "Count every index starting with 2 and ending with 6. How many terms does that give?",
          "18, 5, 198":
            "At k = 2, is the exponent on −2 even or odd? Check the sign of the first included term.",
        },
        choicePractice: { "−18, 4, 90": seriesCount },
        explanation:
          "At k = 2, the first included term is 9(−2)¹ = −18. There are 6 − 2 + 1 = 5 terms. Use the ratio −2 to get −18(1 − (−2)⁵)/(1 − (−2)) = −198.",
      },
    },
  ],
  "6.1": [
    {
      examples: [4],
      title: "Switch between logarithms and powers to find an inverse",
      savedPracticePath: "prerequisites?pair=800-904",
      earlierLesson: "Integrated Math 3, Lesson 6.1",
      entry: {
        prompt: "Find the inverse rule and its domain for f(x) = 2^x + 5.",
        choices: ["log₂(x) − 5, x > 0", "log₂(x − 5), x > 5", "log₂(x + 5), x > −5"],
        answer: "log₂(x − 5), x > 5",
        choiceChecks: {
          "log₂(x) − 5, x > 0":
            "In y = 2^x + 5, which operation must you undo before taking a logarithm?",
          "log₂(x + 5), x > −5":
            "Which expression isolates 2^x when you move the 5 across the equation?",
        },
        explanation:
          "Exchange the variables to get x − 5 = 2^y. Then y = log₂(x − 5). The argument must be positive, so x > 5. The range is all real numbers.",
      },
      step: {
        prompt: "Rewrite log₃(81) = 4 in exponential form.",
        choices: ["4³ = 81", "81⁴ = 3", "3⁴ = 81"],
        answer: "3⁴ = 81",
        explanation: "The base is 3. Raise it to the logarithm, 4, to obtain the argument, 81.",
      },
      retry: {
        prompt: "Rewrite 5^(−2) = 1/25 as a logarithmic equation.",
        choices: ["log₅(1/25) = −2", "log₅(−2) = 1/25", "log₅(25) = −2"],
        answer: "log₅(1/25) = −2",
        explanation:
          "Keep the base 5. The power gives the argument 1/25. The exponent −2 gives the logarithm.",
      },
      confirmation: {
        prompt: "Find the inverse rule and its domain for h(x) = 5^x − 7.",
        choices: ["log₅(x − 7), x > 7", "log₅(x + 7), all real x", "log₅(x + 7), x > −7"],
        answer: "log₅(x + 7), x > −7",
        explanation:
          "Exchange input and output to get x = 5^y − 7. Then x + 7 = 5^y and y = log₅(x + 7). The logarithm requires x + 7 > 0.",
      },
      returnTask: {
        prompt: "Find the inverse rule and its domain for g(x) = log₃(x − 4).",
        choices: [
          "3^(x − 4), all real x",
          "3^x + 4, x > 4",
          "3^x + 4, all real x",
          "3^x − 4, all real x",
        ],
        answer: "3^x + 4, all real x",
        choiceChecks: {
          "3^(x − 4), all real x":
            "Rewrite y = log₃(x − 4) in exponential form. Is the shift part of the exponent?",
          "3^x + 4, x > 4":
            "Which values can the original logarithm produce? Use its range as the inverse domain.",
          "3^x − 4, all real x":
            "After rewriting the logarithm as a power, what operation isolates x from x − 4?",
        },
        explanation:
          "From x = log₃(y − 4), obtain 3^x = y − 4. Thus y = 3^x + 4 for every real x. Its range is y > 4.",
      },
    },
  ],
  "1.3": [
    // 750 → 751
    {
      examples: [6],
      title: "Use i² in a complex product and quotient",
      savedPracticePath: "prerequisites?pair=750-751",
      earlierLesson: "Integrated Math 3, Lesson 1.3",
      entry: {
        prompt: "Multiply (3 − 2i)(4 + 5i). Write the product in the form a + bi.",
        choices: ["2 + 7i", "22 + 7i", "22 + 23i"],
        answer: "22 + 7i",
        choiceChecks: {
          "2 + 7i":
            "Evaluate (−2i)(5i) using i². Should that term increase or decrease the real part?",
          "22 + 23i":
            "Check the sign of the product (−2i)(4) before combining the imaginary terms.",
        },
        explanation:
          "Expand to get 12 + 15i − 8i − 10i². Replace i² by −1. The real part is 12 + 10 = 22. The imaginary terms give 7i.",
      },
      step: {
        prompt: "What is the value of i² for the imaginary unit i?",
        choices: ["−1", "1", "−i"],
        answer: "−1",
        explanation: "By definition, the imaginary unit satisfies i² = −1.",
      },
      retry: {
        prompt: "Find (4i)(7i).",
        choices: ["28i", "28", "−28"],
        answer: "−28",
        explanation:
          "Multiply the coefficients and then the imaginary units. The result is 28i² = 28(−1) = −28.",
      },
      confirmation: {
        prompt: "Divide 7 + 4i by 2 − i. Use the conjugate and give the result in the form a + bi.",
        choices: ["2 + 3i", "2 − 3i", "6 + i", "10 + 15i"],
        answer: "2 + 3i",
        explanation:
          "Multiply both parts by 2 + i. The numerator is 14 + 15i + 4i² = 10 + 15i. The denominator is 4 − i² = 5. Divide both terms by 5.",
      },
      returnTask: {
        prompt:
          "Divide (7 + 9i) by (1 + 2i). Use the conjugate of the denominator. Write the result in the form a + bi.",
        choices: ["5 + i", "5 − i", "−11 + 23i"],
        answer: "5 − i",
        choiceChecks: {
          "5 + i": "Multiply 5 + i by the original denominator. Does the imaginary part match 9i?",
          "−11 + 23i":
            "Which sign on the imaginary term makes the denominator times its conjugate real?",
        },
        explanation:
          "Multiply the numerator and denominator by 1 − 2i. The numerator is 7 − 5i − 18i² = 25 − 5i. The denominator is 1 − 4i² = 5. Divide both parts by 5.",
      },
    },
  ],
  "1.4": [
    // 750 → 754
    {
      examples: [7],
      title: "Factor a sum of squares over the complex numbers",
      savedPracticePath: "prerequisites?pair=750-754",
      earlierLesson: "Integrated Math 3, Lesson 1.3",
      entry: {
        prompt:
          "Solve x² = −121 by factoring over the complex numbers. Which factorization and complete solution set are correct?",
        choices: [
          "(x − 11)(x + 11) = 0, x = ±11",
          "(x − 11i)² = 0, x = 11i",
          "(x − 11i)(x + 11i) = 0, x = ±11i",
        ],
        answer: "(x − 11i)(x + 11i) = 0, x = ±11i",
        choiceChecks: {
          "(x − 11)(x + 11) = 0, x = ±11":
            "Multiply the proposed real factors. Does the constant have the sign required after moving −121 to the left?",
          "(x − 11i)² = 0, x = 11i":
            "Expand the repeated factor. Does the original equation have a term in x?",
        },
        explanation:
          "Write x² + 121 = 0. Since (11i)² = −121, factor x² − (11i)² as (x − 11i)(x + 11i). Set each factor equal to zero. Both 11i and −11i square to −121.",
      },
      step: {
        prompt: "What is (8i)²?",
        choices: ["64", "64i", "−64"],
        answer: "−64",
        explanation: "Square each factor. The result is 8²i² = 64(−1) = −64.",
      },
      retry: {
        prompt: "Which number is the square of −13i?",
        choices: ["−169", "169", "−169i"],
        answer: "−169",
        explanation: "The square of −13 is 169. Multiply by i² = −1 to get −169.",
      },
      confirmation: {
        prompt:
          "Factor 9x² + 16 = 0 over the complex numbers. Which factorization gives the complete solution set?",
        choices: [
          "(3x − 4)(3x + 4) = 0, x = ±4/3",
          "(3x − 4i)(3x + 4i) = 0, x = 4i/3 only",
          "(3x − 4i)(3x + 4i) = 0, x = ±4i/3",
        ],
        answer: "(3x − 4i)(3x + 4i) = 0, x = ±4i/3",
        explanation:
          "Use 9x² − (4i)² because (4i)² = −16. The factors are 3x − 4i and 3x + 4i. Setting each to zero gives 3x = ±4i.",
      },
      returnTask: {
        prompt:
          "Factor 4x² + 25 = 0 over the complex numbers. Which factors and solutions give every root?",
        choices: [
          "(2x − 5)(2x + 5) = 0, x = ±5/2",
          "(2x − 5i)(2x + 5i) = 0, x = ±5i/2",
          "(2x − 5i)(2x + 5i) = 0, x = ±5i",
        ],
        answer: "(2x − 5i)(2x + 5i) = 0, x = ±5i/2",
        choiceChecks: {
          "(2x − 5)(2x + 5) = 0, x = ±5/2":
            "Compare the constant from (2x − 5)(2x + 5) with the constant in 4x² + 25.",
          "(2x − 5i)(2x + 5i) = 0, x = ±5i":
            "Set each factor equal to zero. What must you do to isolate x from 2x?",
        },
        explanation:
          "Write (2x)² − (5i)² = 0. The factors are 2x − 5i and 2x + 5i. Set each equal to zero to get 2x = ±5i. Both roots square to −25/4, so each satisfies the equation.",
      },
    },
  ],
  "1.7": [
    // 753 → 760
    {
      title: "Mark the zeros before using a sign chart",
      savedPracticePath: "prerequisites?pair=753-760",
      earlierLesson: "Integrated Math 3, Lesson 1.4",
      entry: {
        prompt:
          "Solve (x + 6)(x − 3) < 0 with a sign chart. List the signs from left to right on the open intervals. Which signs and solution set are correct?",
        choices: [
          "+, −, + and −6 ≤ x ≤ 3",
          "+, −, + and −6 < x < 3",
          "−, +, − and x < −6 or x > 3",
          "+, −, + and −3 < x < 6",
        ],
        answer: "+, −, + and −6 < x < 3",
        choicePractice: {
          "+, −, + and −6 ≤ x ≤ 3": zeroBoundary,
          "−, +, − and x < −6 or x > 3": productSign,
        },
        choiceChecks: {
          "+, −, + and −3 < x < 6": "Which input makes x + 6 zero? What about x − 3?",
          "+, −, + and −6 ≤ x ≤ 3":
            "Test either endpoint. Does a product of zero satisfy the strict inequality?",
          "−, +, − and x < −6 or x > 3":
            "Test x = 0 between the zeros. Do the two factors have the same sign?",
        },
        explanation:
          "The factors vanish at −6 and 3. Test −7, 0 and 4 to get 10, −18 and 10. Only the middle interval has a negative product. Exclude both zeros.",
      },
      step: {
        prompt: "Find every real zero of (t − 4)(t + 8).",
        choices: ["−4 and 8", "4 only", "−8 and 4"],
        answer: "−8 and 4",
        explanation:
          "Set each factor equal to zero. The equations t − 4 = 0 and t + 8 = 0 give 4 and −8.",
      },
      retry: {
        prompt: "Which numbers are all the real zeros of −2x(x + 5)?",
        choices: ["0 and 5", "−5 only", "−5 and 0"],
        answer: "−5 and 0",
        explanation:
          "The constant −2 is nonzero. The product vanishes when x = 0 or x + 5 = 0. Both 0 and −5 are zeros.",
      },
      confirmation: {
        prompt:
          "Use a sign chart to solve (x + 5)(x − 9) ≤ 0. Give the signs on the open intervals from left to right and the solution set.",
        choices: [
          "+, −, + and −5 < x < 9",
          "+, −, + and −5 ≤ x ≤ 9",
          "−, +, − and x ≤ −5 or x ≥ 9",
        ],
        answer: "+, −, + and −5 ≤ x ≤ 9",
        explanation:
          "The zeros are −5 and 9. Outside them the factors have the same sign. Between them they have opposite signs. Include both zeros because equality is allowed.",
      },
      returnTask: {
        prompt:
          "Solve −(x + 2)(x − 7) ≤ 0 with a sign chart. Which signs from left to right and solution set are correct?",
        choices: [
          "−, +, − and x ≤ −2 or x ≥ 7",
          "−, +, − and x < −2 or x > 7",
          "+, −, + and −2 ≤ x ≤ 7",
          "−, +, − and x ≤ −7 or x ≥ 2",
        ],
        answer: "−, +, − and x ≤ −2 or x ≥ 7",
        choicePractice: {
          "−, +, − and x < −2 or x > 7": zeroBoundary,
          "+, −, + and −2 ≤ x ≤ 7": productSign,
        },
        choiceChecks: {
          "−, +, − and x ≤ −7 or x ≥ 2":
            "Set each factor equal to zero. Which values make the product zero?",
          "−, +, − and x < −2 or x > 7": "Does the inequality allow equality at the two zeros?",
          "+, −, + and −2 ≤ x ≤ 7":
            "Test x = 0. What does the minus sign outside the parentheses do to the product?",
        },
        explanation:
          "The zeros are −2 and 7. At −3, 0 and 8 the expression gives −10, 14 and −10. Take both outer intervals. Include both zeros because equality is allowed.",
      },
    },
  ],
  "2.1": [
    // 868 → 867
    {
      examples: [1],
      title: "Combine terms before predicting both ends of a polynomial",
      savedPracticePath: "prerequisites?pair=868-867",
      earlierLesson: "Integrated Math 3, Lesson 2.1",
      entry: {
        prompt:
          "Let f(x) = 5x⁵ + x⁴ − 5x⁵ − 4x⁴ + 9. What is the leading term? Describe the left and right ends, in that order.",
        choices: ["5x⁵, down and up", "−3x⁴, down and down", "−3x⁴, up and down"],
        answer: "−3x⁴, down and down",
        choicePractice: { "−3x⁴, up and down": powerSigns },
        choiceChecks: {
          "5x⁵, down and up": "Combine the two x⁵ terms. Is their total coefficient nonzero?",
          "−3x⁴, up and down": "Compare the signs of x⁴ at large positive and negative inputs.",
        },
        explanation:
          "The fifth powers cancel. The fourth powers give −3x⁴. An even power is positive at both ends. The negative coefficient makes f(x) tend to −∞ as x tends to either −∞ or +∞.",
      },
      step: {
        prompt:
          "What are the degree and leading coefficient, in that order, of 3x⁴ − 7x³ + 2 − 3x⁴?",
        choices: ["4 and 3", "3 and −7", "3 and 7"],
        answer: "3 and −7",
        explanation:
          "The two fourth powers sum to zero. The highest remaining power is x³ and its coefficient is −7.",
      },
      retry: {
        prompt: "Find the degree and leading coefficient of 6x² − x⁷ + 9x⁶ + x⁷ − 5x⁶.",
        choices: ["6 and 4", "7 and −1", "6 and 9"],
        answer: "6 and 4",
        explanation:
          "The seventh powers cancel. Combine 9x⁶ − 5x⁶ to get 4x⁶. Its exponent is 6 and its coefficient is 4.",
      },
      confirmation: {
        prompt:
          "For f(x) = 6x⁴ − 7x³ − 6x⁴ + 2x³ + 10x, find the leading term. Describe the left and right ends in order.",
        choices: ["6x⁴, up and up", "−5x³, down and up", "−5x³, up and down"],
        answer: "−5x³, up and down",
        explanation:
          "The fourth powers cancel. The cubic terms give −5x³. The degree is odd and the leading coefficient is negative. The graph rises on the left and falls on the right.",
      },
      returnTask: {
        prompt:
          "Let p(x) = −8x⁶ + 7x⁵ + 8x⁶ − 5x⁵ − 3x. Identify the leading term and the left and right ends, in that order.",
        choices: ["−8x⁶, down and down", "2x⁵, up and down", "2x⁵, down and up"],
        answer: "2x⁵, down and up",
        choicePractice: { "2x⁵, up and down": powerSigns },
        choiceChecks: {
          "−8x⁶, down and down": "What coefficient remains when you combine −8x⁶ and 8x⁶?",
          "2x⁵, up and down":
            "Check the sign of 2x⁵ at a large negative x. Which end of the graph is that?",
        },
        explanation:
          "The sixth powers cancel. The leading term is 2x⁵. It has odd degree and positive coefficient. Thus p(x) tends to −∞ as x tends to −∞ and to +∞ as x tends to +∞.",
      },
    },
  ],
  "7.4": [
    // 767 → 819
    {
      examples: [4],
      title: "Use long division to justify a slant asymptote",
      savedPracticePath: "prerequisites?pair=767-819",
      earlierLesson: "Integrated Math 3, Lesson 2.4",
      entry: {
        prompt:
          "Use polynomial long division on (2x² + 1)/(x − 3). Which line is the slant asymptote? What happens to the remainder term as x tends to either infinity?",
        choices: [
          "y = 2x + 6, 19/(x − 3) tends to 0",
          "y = 2x − 6, 19/(x − 3) tends to 0",
          "y = 2x + 6, 19/(x − 3) tends to 19",
        ],
        answer: "y = 2x + 6, 19/(x − 3) tends to 0",
        choiceChecks: {
          "y = 2x − 6, 19/(x − 3) tends to 0":
            "Write the missing linear term as 0x. Subtract 2x(x − 3) and check the sign of the linear term.",
          "y = 2x + 6, 19/(x − 3) tends to 19":
            "Compare 19/(x − 3) at x = 100 and x = 1000. Does it approach the numerator?",
        },
        explanation:
          "Write 2x² + 0x + 1. Subtract 2x(x − 3) to get 6x + 1. Subtract 6(x − 3) to get 19. The quotient is 2x + 6. The difference from this line is 19/(x − 3), which approaches zero at both ends.",
      },
      step: {
        prompt:
          "Divide 4x² + 9 by x + 3 using long division. Give the first quotient term and the row after the first subtraction.",
        choices: ["4x, 12x + 9", "4x, 9", "4x, −12x + 9"],
        answer: "4x, −12x + 9",
        explanation:
          "Write 4x² + 0x + 9. Divide 4x² by x to get 4x. Subtract 4x² + 12x and bring down 9. The row is −12x + 9.",
      },
      retry: {
        prompt:
          "Use long division for (3x² − 5)/(x − 2). Which first quotient term and first subtraction row do you obtain?",
        choices: ["3x, −6x − 5", "3x, 6x − 5", "3x, 6x + 5"],
        answer: "3x, 6x − 5",
        explanation:
          "Write 3x² + 0x − 5. Multiply the first quotient term 3x by x − 2 to get 3x² − 6x. Subtract this product and bring down −5 to get 6x − 5.",
      },
      confirmation: {
        prompt:
          "Use long division on (4x² − 3x + 7)/(x − 2). Find the slant asymptote and describe the remainder term as x tends to either infinity.",
        choices: [
          "y = 4x + 5, 17/(x − 2) tends to 0",
          "y = 4x − 3, 1/(x − 2) tends to 0",
          "y = 4x + 5, 17/(x − 2) tends to 17",
        ],
        answer: "y = 4x + 5, 17/(x − 2) tends to 0",
        explanation:
          "Subtract 4x(x − 2) to get 5x + 7. Subtract 5(x − 2) to leave 17. As |x| grows, 17/(x − 2) approaches zero. The graph approaches the line y = 4x + 5.",
      },
      returnTask: {
        prompt:
          "Divide (3x² − x + 8) by x + 2 using long division. Identify the slant asymptote and the behavior of the remainder term as x tends to either infinity.",
        choices: [
          "y = 3x − 7, 22/(x + 2) tends to 0",
          "y = 3x + 7, 22/(x + 2) tends to 0",
          "y = 3x − 7, 22/(x + 2) tends to 22",
        ],
        answer: "y = 3x − 7, 22/(x + 2) tends to 0",
        choiceChecks: {
          "y = 3x + 7, 22/(x + 2) tends to 0":
            "Subtract 3x(x + 2) from the dividend. What sign remains on the linear term?",
          "y = 3x − 7, 22/(x + 2) tends to 22":
            "What happens to the size of the fraction as the denominator grows in magnitude?",
        },
        explanation:
          "Subtract 3x(x + 2) to get −7x + 8. Subtract −7(x + 2) to get 22. The quotient is 3x − 7. The difference 22/(x + 2) approaches zero as x tends to −∞ or +∞. The line is y = 3x − 7.",
      },
    },
  ],
};
