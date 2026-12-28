import type { LessonCheck } from "@math-platform/lesson-renderer/components";

const countFactors = {
  earlierLesson: "This lesson, zero multiplicity",
  step: {
    prompt:
      "A nonzero polynomial has a quadruple zero at 7 and a triple zero at −5. What is the least possible degree?",
    choices: ["2", "4", "7"],
    answer: "7",
    explanation:
      "The factor x − 7 occurs four times. The factor x + 5 occurs three times. Their product has degree 7.",
  },
  retry: {
    prompt: "What is the degree of (x + 6)²(x − 9)⁵(x − 1)?",
    choices: ["8", "3", "7"],
    answer: "8",
    explanation: "Count each linear factor with its multiplicity. The degree is 2 + 5 + 1 = 8.",
  },
};

export const compareErrors = {
  earlierLesson: "AP Precalculus, Topic 2.6",
  step: {
    prompt: "The signed errors of a model are −7, 2 and 4. What is its largest absolute error?",
    choices: ["4", "7", "−7"],
    answer: "7",
    explanation: "Compare distances from zero. The distances are 7, 2 and 4.",
  },
  retry: {
    prompt:
      "Model A has residuals 3 and −2. Model B has residuals 1 and −4. Which has the smaller worst error in magnitude?",
    choices: ["A", "B", "Tie"],
    answer: "A",
    explanation: "The largest distances from zero are 3 for A and 4 for B.",
  },
};

export const compositionOrder = {
  earlierLesson: "Integrated Math 2, Lesson 12.9",
  step: {
    prompt: "If f(t) = t + 3 and g(t) = 2t, find f(g(4)).",
    choices: ["14", "11", "8"],
    answer: "11",
    explanation: "Double 4 first. Then add 3 to 8 to obtain 11.",
  },
  retry: {
    prompt: "Let p(t) = t² and q(t) = t − 3. What is q(p(5))?",
    choices: ["4", "25", "22"],
    answer: "22",
    explanation: "Square 5 to obtain 25. Then subtract 3.",
  },
};

const evaluateRoot = {
  earlierLesson: "This lesson, evaluating a square root",
  step: {
    prompt: "A square has area 64 m². What is its side length in meters?",
    choices: ["64", "8", "16"],
    answer: "8",
    explanation: "Square the side length to get the area. The side is positive and 8² = 64.",
  },
  retry: {
    prompt: "If h(s) = 30/√s, what is h(36)?",
    choices: ["5/6", "180", "5"],
    answer: "5",
    explanation:
      "Evaluate the square root before division. The denominator is √36 = 6, so h(36) = 30/6 = 5.",
  },
};

const inverseDomain = {
  earlierLesson: "AP Precalculus, Topic 2.8",
  step: {
    prompt:
      "An invertible function has domain ℝ and range y > 3. What is the domain of its inverse?",
    choices: ["All real x", "x > 3", "x ≥ 3"],
    answer: "x > 3",
    explanation:
      "Each output becomes an inverse input. The outputs exceed 3, so the inverse requires x > 3.",
  },
  retry: {
    prompt: "The range of an invertible function is (−∞, 7). Which inputs can its inverse accept?",
    choices: ["x ≤ 7", "x > 7", "x < 7"],
    answer: "x < 7",
    explanation:
      "The inverse domain is the original range. The function never outputs 7, so the inverse excludes 7.",
  },
};

const tangentScale = {
  earlierLesson: "This lesson, scaling the tangent input",
  step: {
    prompt:
      "For y = tan(3θ), find the nearest asymptotes on each side of zero and the distance between them.",
    choices: ["±π/6 and π/3", "±π/2 and π", "±π/3 and 2π/3"],
    answer: "±π/6 and π/3",
    explanation:
      "The nearest vertical rays have 3θ = ±π/2. Divide by 3 to get θ = ±π/6. The distance is π/3.",
  },
  retry: {
    prompt: "For y = tan(θ/4), give the asymptotes of the branch through the origin and its width.",
    choices: ["±π/8 and π/4", "±2π and 4π", "±π and 2π"],
    answer: "±2π and 4π",
    explanation: "Solve θ/4 = ±π/2. Multiply by 4 to get θ = ±2π. The width is 2π − (−2π) = 4π.",
  },
};

const transformOutput = {
  earlierLesson: "AP Precalculus, Topic 1.12",
  step: {
    prompt: "Given f(a) = 2 and g(x) = 3f(x) + 4, find g(a).",
    choices: ["6", "18", "10"],
    answer: "10",
    explanation: "Multiply the output by 3 and then add 4. This gives 3(2) + 4 = 10.",
  },
  retry: {
    prompt: "If h(b) = −4, what is the value of −2h(b) − 3?",
    choices: ["5", "−11", "11"],
    answer: "5",
    explanation: "The product of −2 and −4 is 8. Subtract 3 to get 5.",
  },
};

const polarDistance = {
  earlierLesson: "AP Precalculus, Topic 3.13",
  step: {
    prompt:
      "A polar radius changes from 4 to −5. Give the change in signed radius and the change in distance from the pole, in order.",
    choices: ["1 and −9", "−9 and −9", "−9 and 1"],
    answer: "−9 and 1",
    explanation: "The signed change is −5 − 4 = −9. Distance is |r|, so it increases by 5 − 4 = 1.",
  },
  retry: {
    prompt: "A polar radius changes from −7 to 3. Find the change in r and then the change in |r|.",
    choices: ["10 and −4", "10 and 10", "−4 and 10"],
    answer: "10 and −4",
    explanation: "The radius changes by 3 − (−7) = 10. The distance changes by 3 − 7 = −4.",
  },
};

const ratePerSecond = {
  earlierLesson: "AP Precalculus, Topic 1.2",
  step: {
    prompt: "The height is 7 m at 3 s and 27 m at 8 s. Find the average rate of change in m/s.",
    choices: ["20", "4", "5"],
    answer: "4",
    explanation: "The height increases by 20 m over 5 s. Divide 20 by 5 to get 4 m/s.",
  },
  retry: {
    prompt:
      "A coordinate decreases from 19 m at 2 s to 4 m at 7 s. Find its average rate of change in m/s.",
    choices: ["−15", "3", "−3"],
    answer: "−3",
    explanation: "The change is 4 − 19 = −15 m. Divide by 7 − 2 = 5 s to get −3 m/s.",
  },
};

const secantSlope = {
  earlierLesson: "Integrated Math 1, Lesson 4.2",
  step: {
    prompt: "A secant has horizontal change 5 and vertical change −15. What is its slope?",
    choices: ["−1/3", "−3", "3"],
    answer: "−3",
    explanation: "Divide vertical change by horizontal change. The slope is −15/5 = −3.",
  },
  retry: {
    prompt: "What is the slope of the secant through (3, 1) and (13, 5)?",
    choices: ["5/2", "−2/5", "2/5"],
    answer: "2/5",
    explanation: "Divide the rise by the run. The slope is (5 − 1)/(13 − 3) = 4/10 = 2/5.",
  },
};

const verticalSecant = {
  earlierLesson: "Integrated Math 1, Lesson 4.2",
  step: {
    prompt: "A secant passes through (5, −2) and (5, 10). What is its slope?",
    choices: ["Undefined", "0", "12"],
    answer: "Undefined",
    explanation: "The horizontal change is zero. The quotient 12/0 is undefined.",
  },
  retry: {
    prompt: "Give the slopes of y = −5 and x = 8, in order.",
    choices: ["Undefined and 0", "0 and undefined", "−5 and 8"],
    answer: "0 and undefined",
    explanation:
      "The first line has no rise, so its slope is zero. The second line has no run, so its slope is undefined.",
  },
};

const feasibleCounts = {
  earlierLesson: "This lesson, possible counts",
  step: {
    prompt:
      "Two groups contain 16 students in total. Which proposed pair of counts is possible, (−1, 17) or (3.5, 12.5)?",
    choices: ["Only (−1, 17)", "Neither", "Only (3.5, 12.5)", "Both"],
    answer: "Neither",
    explanation:
      "Both sums are 16. Counts must be nonnegative integers. The first pair has a negative count. The second has fractions.",
  },
  retry: {
    prompt:
      "Two groups can be empty. Together they contain 12 students. Which pair can give their counts?",
    choices: ["(14, −2)", "(5, 8)", "(0, 12)"],
    answer: "(0, 12)",
    explanation: "Zero is allowed. Both counts must be whole numbers and their sum must be 12.",
  },
};

const modulus = {
  earlierLesson: "Integrated Math 1, Lesson 10.4",
  step: {
    prompt: "How far is (−3, 4) from the origin?",
    choices: ["5", "7", "25"],
    answer: "5",
    explanation:
      "Square both coordinates and add to get 25. The distance is the positive square root, 5.",
  },
  retry: {
    prompt: "What is the distance from (0, 0) to (5, −12)?",
    choices: ["17", "169", "13"],
    answer: "13",
    explanation:
      "The sum of the squares is 25 + 144 = 169. Take the positive square root to get 13.",
  },
};

const indexSteps = {
  earlierLesson: "Integrated Math 1, Lesson 4.5",
  step: {
    prompt:
      "An arithmetic sequence falls by 30 from term 4 to term 9. What is the signed change per step?",
    choices: ["−30", "−6", "−5"],
    answer: "−6",
    explanation:
      "Count the gaps between terms. From index 4 to index 9 there are 9 − 4 = 5 steps. Divide −30 by 5 to get −6.",
  },
  retry: {
    prompt:
      "In an arithmetic sequence, term 6 exceeds term 2 by 32. What is the common difference?",
    choices: ["8", "6.4", "32"],
    answer: "8",
    explanation:
      "The index changes by 6 − 2 = 4. Four equal increases add to 32. Each increase is 32 ÷ 4 = 8.",
  },
};

const positiveBase = {
  earlierLesson: "Integrated Math 1, Lesson 8.3",
  step: {
    prompt: "The model f(x) = b^x has a positive base. If f(2) = 25/4, what is b?",
    choices: ["−5/2", "25/4", "5/2"],
    answer: "5/2",
    explanation:
      "Both 5/2 and −5/2 have square 25/4. Only 5/2 is positive. With a negative base, f(1/2) has no real value.",
  },
  retry: {
    prompt: "A positive factor b acts twice. The combined factor is 1/16. What is b?",
    choices: ["1/4", "−1/4", "1/8"],
    answer: "1/4",
    explanation: "Solve b² = 1/16. The positive square root is 1/4. Check that (1/4)(1/4) = 1/16.",
  },
};

const initialOutput = {
  earlierLesson: "Integrated Math 1, Lesson 8.3",
  step: {
    prompt: "The model f(x) = a·3^x gives f(2) = 45. What is f(0)?",
    choices: ["45", "5", "15"],
    answer: "5",
    explanation:
      "At x = 2, the output is 9a. Divide 45 by 9 to find a = 5. At x = 0, the output is a.",
  },
  retry: {
    prompt:
      "A quantity halves each hour. After 3 hours, 7 grams remain. How many grams were there at hour 0?",
    choices: ["14", "7", "56"],
    answer: "56",
    explanation:
      "Double the mass for each hour you go back. The masses at hours 2, 1 and 0 were 14, 28 and 56 grams.",
  },
};

export const lessonChecks: Record<string, LessonCheck[]> = {
  "1.1": [
    {
      title: "Intervals of increase, decrease and constant value",
      earlierLesson: "Integrated Math 1, Lesson 3.5",
      entry: {
        prompt:
          "Join (−6, −8), (−2, −3), (3, −3) and (7, −5) in order with line segments. Which list gives the full intervals of increase, decrease and constant value, in that order?",
        choices: [
          "[−6, −2], [−2, 3], [3, 7]",
          "[−6, −2], [3, 7], [−2, 3]",
          "[3, 7], [−6, −2], [−2, 3]",
          "None, [−6, 7], none",
        ],
        answer: "[−6, −2], [3, 7], [−2, 3]",
        choiceChecks: {
          "[−6, −2], [−2, 3], [3, 7]":
            "Compare the outputs at x = −2 and x = 3. Does the middle segment fall?",
          "[3, 7], [−6, −2], [−2, 3]":
            "Trace the first segment from left to right. Is −3 above or below −8?",
          "None, [−6, 7], none":
            "Can two outputs both be negative while the second is greater than the first?",
        },
        explanation:
          "Read from left to right. The output rises from −8 to −3, stays at −3 and falls to −5. Use the input coordinates to give each interval.",
      },
      step: {
        prompt:
          "A segment joins (−9, −11) to (−4, −6). How does the output change as the input increases from −9 to −4?",
        choices: ["It decreases.", "It stays constant.", "It increases."],
        answer: "It increases.",
        explanation:
          "The output changes from −11 to −6. Since −6 is greater than −11, the segment rises.",
      },
      retry: {
        prompt:
          "A graph consists of the segment from (2, −1) to (9, −7). What happens to the output from left to right?",
        choices: ["It decreases.", "It increases.", "It stays constant."],
        answer: "It decreases.",
        explanation:
          "The right endpoint has output −7. This is less than −1, so the segment falls.",
      },
      confirmation: {
        prompt:
          "Connect (−7, 8), (−4, 5), (1, 5) and (6, 9) in order with line segments. Give the full intervals of increase, decrease and constant value, in that order.",
        choices: [
          "[−7, −4], [1, 6], [−4, 1]",
          "[1, 6], [−7, −4], [−4, 1]",
          "[1, 6], [−4, 1], [−7, −4]",
        ],
        answer: "[1, 6], [−7, −4], [−4, 1]",
        explanation:
          "Read from left to right. The output falls from 8 to 5, stays at 5, then rises to 9. List the last input interval first because the question asks for increase first.",
      },
      returnTask: {
        prompt:
          "Join (−5, 2), (0, −4), (4, −4) and (8, −1) in order with line segments. Which list gives the full intervals of increase, decrease and constant value, in that order?",
        choices: [
          "[−5, 0], [4, 8], [0, 4]",
          "[4, 8], [−5, 4], none",
          "[0, 4], [−5, 0], [4, 8]",
          "[4, 8], [−5, 0], [0, 4]",
        ],
        answer: "[4, 8], [−5, 0], [0, 4]",
        choiceChecks: {
          "[−5, 0], [4, 8], [0, 4]":
            "Trace the first segment from 2 to −4. In which direction does the output change?",
          "[4, 8], [−5, 4], none": "Do the outputs keep falling between x = 0 and x = 4?",
          "[0, 4], [−5, 0], [4, 8]": "What is the change in height from (0, −4) to (4, −4)?",
        },
        explanation:
          "The output rises from −4 to −1 on [4, 8]. It falls from 2 to −4 on [−5, 0]. The middle segment stays at −4 on [0, 4].",
      },
    },
    {
      title: "Water height in a filling container",
      earlierLesson: "Integrated Math 1, Lesson 4.2",
      entry: {
        prompt:
          "Water enters an empty tank at 120 cm³ per second. The horizontal cross section has area 30 cm² in the lower section and 60 cm² in the upper section. Which graph shows water height against time?",
        choices: [
          "It rises in a straight line, then falls.",
          "It rises at the same rate throughout.",
          "It rises in a straight line, then rises at half the initial rate.",
          "It rises in a straight line, then rises at twice the initial rate.",
        ],
        answer: "It rises in a straight line, then rises at half the initial rate.",
        choiceChecks: {
          "It rises in a straight line, then falls.":
            "Water still enters the upper section. What would have to happen for the height to fall?",
          "It rises at the same rate throughout.":
            "How much water raises the height by 1 cm in each section?",
          "It rises in a straight line, then rises at twice the initial rate.":
            "If the same volume spreads over twice the area, does the new layer get thicker or thinner?",
        },
        explanation:
          "Divide the flow rate by each area. The water rises at 120/30 = 4 cm per second, then at 120/60 = 2 cm per second. Both slopes are positive.",
      },
      step: {
        prompt:
          "A graph shows time in seconds on the horizontal axis and water height in centimeters on the vertical axis. The first segment has slope 6. The next has slope 2. What happens in the second segment?",
        choices: [
          "The height rises more slowly.",
          "The height falls.",
          "The height rises faster.",
          "The height stays at 2 cm.",
        ],
        answer: "The height rises more slowly.",
        explanation:
          "Both slopes are positive. The water gains 2 cm each second after it gained 6 cm each second.",
      },
      retry: {
        prompt:
          "A platform rises at 1 meter per second. It then rises at 3 meters per second. How does its height graph change as time increases?",
        choices: [
          "It turns downward.",
          "It becomes horizontal.",
          "It rises less steeply.",
          "It rises more steeply.",
        ],
        answer: "It rises more steeply.",
        explanation:
          "Height increases in both stages. The second slope is 3 times the first slope, so the graph rises more steeply.",
      },
      confirmation: {
        prompt:
          "A vessel fills at 144 cm³ per second. Its horizontal cross section has area 36 cm² below a ledge and 24 cm² above it. What are the slopes of the height graph in cm per second, from bottom to top?",
        choices: ["6 then 4", "36 then 24", "4 then 6"],
        answer: "4 then 6",
        explanation:
          "Divide the volume added each second by the area of the current section. The height rises at 144/36 = 4 cm per second, then 144/24 = 6 cm per second in the narrower part.",
      },
      returnTask: {
        prompt:
          "Water enters an empty vessel at 90 cm³ per second. The horizontal cross section has area 45 cm² in the base and 15 cm² in the neck. Which slopes, in centimeters per second, describe the graph of height against time as water fills the base and then the neck?",
        choices: ["6 then 2", "2 then 6", "2 then −6", "45 then 15"],
        answer: "2 then 6",
        choiceChecks: {
          "6 then 2": "Which area should divide 90 first, the area of the base or the neck?",
          "2 then −6": "What sign does 90 divided by the neck area have?",
          "45 then 15":
            "The areas have units of cm². What calculation with the flow rate gives cm per second?",
        },
        explanation:
          "The height increases by 90/45 = 2 cm each second in the base. It increases by 90/15 = 6 cm each second in the narrower neck.",
      },
    },
  ],
  "1.2": [
    {
      title: "Average rate of change",
      savedPracticePath: "prerequisites?pair=745-860",
      earlierLesson: "Integrated Math 3, Lesson 1.1",
      entry: {
        prompt:
          "A lift is 218 m above ground at 3 s and 162 m above ground at 11 s. What is its average vertical rate and overall direction?",
        choices: [
          "7 m/s, rising",
          "−7 m/s, descending",
          "−56 m/s, descending",
          "−4 m/s, descending",
        ],
        answer: "−7 m/s, descending",
        choiceChecks: {
          "7 m/s, rising": "What sign does the difference 162 − 218 have?",
          "−56 m/s, descending":
            "Does −56 measure the change over the whole trip or the change per second?",
          "−4 m/s, descending": "How many seconds pass from 3 s to 11 s?",
        },
        explanation:
          "The height changes by 162 − 218 = −56 m in 11 − 3 = 8 s. The rate is −56/8 = −7 m/s. The lift ends lower.",
      },
      step: {
        prompt:
          "Over 10 minutes the average rate of change of the water volume in a tank is −6 L/min. What does this mean?",
        choices: [
          "The volume decreases by 6 L in total.",
          "The volume increases by 6 L per minute on average.",
          "The volume decreases by 6 L every second.",
          "The volume decreases by 6 L per minute on average.",
        ],
        answer: "The volume decreases by 6 L per minute on average.",
        explanation:
          "The negative sign means a decrease. L/min means liters per minute. A decrease of 6 L per minute on average gives a total decrease of 60 L.",
      },
      retry: {
        prompt:
          "The average rate of change of a balloon’s height over 8 seconds is +5 cm/s. What does this mean?",
        choices: [
          "The height increases by 5 cm per second on average.",
          "The height decreases by 5 cm per second on average.",
          "The height increases by 5 cm in total.",
          "The height increases by 5 cm per minute on average.",
        ],
        answer: "The height increases by 5 cm per second on average.",
        explanation:
          "The positive sign means an increase. At an average of 5 centimeters per second, the height increases by 40 cm in 8 seconds.",
      },
      confirmation: {
        prompt:
          "A balloon is 67 m above the ground at 4 s and 157 m above the ground at 19 s. Give its average vertical rate and overall direction.",
        choices: ["6 m/s, ascending", "−6 m/s, descending", "90 m/s, ascending"],
        answer: "6 m/s, ascending",
        explanation:
          "The height increases by 157 − 67 = 90 m. Divide by the elapsed time of 19 − 4 = 15 s to get 6 m/s. The positive sign gives the overall direction.",
      },
      returnTask: {
        prompt:
          "At 5 s a drone flies 90 m above a field. At 14 s it flies 18 m above the field. What is its average vertical rate and overall direction?",
        choices: [
          "−72 m/s, descending",
          "8 m/s, rising",
          "−8 m/s, descending",
          "−9 m/s, descending",
        ],
        answer: "−8 m/s, descending",
        choiceChecks: {
          "−72 m/s, descending": "How many seconds does the change of −72 m cover?",
          "8 m/s, rising": "Is the drone higher or lower at 14 s than at 5 s?",
          "−9 m/s, descending":
            "Multiply the proposed rate by the elapsed time. Does it give the change from 90 m to 18 m?",
        },
        explanation:
          "The change in height is 18 − 90 = −72 m. Divide by 14 − 5 = 9 s to get −8 m/s. The drone ends lower.",
      },
    },
    {
      title: "Least rate at a point",
      earlierLesson: "Integrated Math 1, Lesson 4.2",
      entry: {
        prompt:
          "A, B, C and D lie inside straight segments of a graph. For each unit to the right, the graph falls 2 units at A, rises 7 at B, falls 5 at C and stays level at D. At which point is the rate of change least?",
        choices: ["A", "B", "C", "D"],
        answer: "C",
        choiceChecks: {
          A: "Which signed rate lies farther left on the number line, −2 or −5?",
          B: "How does the sign of a rise compare with the sign of each fall?",
          D: "Where is the rate of a level segment relative to the rates of falling segments?",
        },
        explanation:
          "The slopes at A, B, C and D are −2, 7, −5 and 0. The least is −5 at C. The steep rise at B has a positive rate.",
      },
      step: {
        prompt: "A line passes through (1, 8) and (4, −4). What is its slope?",
        choices: ["−4", "4", "−12", "−1/4"],
        answer: "−4",
        explanation:
          "The change in output is −4 − 8 = −12. The change in input is 4 − 1 = 3. The slope is −12/3 = −4.",
      },
      retry: {
        prompt: "Find the slope of the line through (−2, 5) and (2, −1).",
        choices: ["3/2", "−2/3", "−6", "−3/2"],
        answer: "−3/2",
        explanation: "The output falls by 6 as the input increases by 4. The slope is −6/4 = −3/2.",
      },
      confirmation: {
        prompt:
          "M, N and P lie inside straight segments of a graph. Moving right, the segment at M falls 12 units in 8 horizontal units. At N it falls 8 in 2 horizontal units. At P it falls 3 in 6 horizontal units. Where is the rate of change least?",
        choices: ["P", "N", "M"],
        answer: "N",
        explanation:
          "The rates at M, N and P are −12/8 = −1.5, −8/2 = −4 and −3/6 = −0.5. The least signed rate is −4 at N, even though M has the largest total drop.",
      },
      returnTask: {
        prompt:
          "P, Q and R lie inside straight segments of a graph. Moving right, the segment at P falls 9 units in 6 horizontal units. At Q it falls 6 in 2 horizontal units. At R it rises 1 in 4 horizontal units. Which point has the least rate of change?",
        choices: ["P", "Q", "R"],
        answer: "Q",
        choiceChecks: {
          P: "Compare a fall of 9 over 6 units with a fall of 6 over 2. Which falls more per unit?",
          R: "How does the slope of a rising segment compare with either falling slope?",
        },
        explanation:
          "The slopes are −9/6 = −1.5 at P, −6/2 = −3 at Q and 1/4 at R. The rate at Q is the least, even though the total fall is greater at P.",
      },
    },
    {
      title: "Order rates at three points",
      earlierLesson: "Integrated Math 1, Lesson 4.2",
      entry: {
        prompt:
          "A, B and C lie inside straight segments of a graph. For each unit to the right, the graph falls 1 unit at A, rises 3 at B and falls 4 at C. Order the points by rate of change from least to greatest.",
        choices: ["A, C, B", "C, A, B", "B, A, C", "A, B, C"],
        answer: "C, A, B",
        choiceChecks: {
          "A, C, B": "Which signed change is smaller, a fall of 1 or a fall of 4 per unit?",
          "B, A, C": "Is a rise of 3 the least or the greatest signed change?",
          "A, B, C": "Which side of zero contains a fall of 4 per unit?",
        },
        explanation:
          "The steepest fall gives the least rate, −4 at C. Next comes −1 at A. The positive rate of 3 at B is greatest.",
      },
      step: {
        prompt:
          "On a straight segment, the graph falls 10 units as you move 5 units to the right. What is the rate of change?",
        choices: ["−1/2", "2", "−2", "−10"],
        answer: "−2",
        explanation: "The vertical change is −10. Divide by the horizontal change of 5 to get −2.",
      },
      retry: {
        prompt:
          "On another straight segment, the graph rises 3 units as you move 6 units to the right. What is the rate of change?",
        choices: ["1/2", "2", "−1/2", "3"],
        answer: "1/2",
        explanation: "A rise gives a positive vertical change. The rate is 3/6 = 1/2.",
      },
      confirmation: {
        prompt:
          "Points X, Y and Z lie inside straight segments of a graph. Moving right, the graph at X falls 3 units over 6 horizontal units. At Y it rises 2 over 8. At Z it falls 2 over 1. Rank the points by rate from least to greatest.",
        choices: ["Y, X, Z", "X, Z, Y", "Z, X, Y"],
        answer: "Z, X, Y",
        explanation:
          "Use signed changes per horizontal unit. The rates at X, Y and Z are −1/2, 1/4 and −2. Since −2 < −1/2 < 1/4, the order is Z, X, Y.",
      },
      returnTask: {
        prompt:
          "P, Q and R lie inside straight segments of a graph. Moving right, the graph at P rises 4 units in 2 horizontal units. At Q it is level. At R it rises 6 units in 4 horizontal units. Order the points by rate of change from least to greatest.",
        choices: ["Q, P, R", "P, R, Q", "R, Q, P", "Q, R, P"],
        answer: "Q, R, P",
        choiceChecks: {
          "Q, P, R": "Compare 4/2 with 6/4. Which rise per unit is smaller?",
          "P, R, Q": "Where does the slope of a level segment belong among two positive slopes?",
          "R, Q, P": "Is a rise of 6 over 4 units less than the rate on a horizontal segment?",
        },
        explanation:
          "The slope at Q is 0. The slope at R is 6/4 = 1.5. The slope at P is 4/2 = 2. Compare these rates even though the total rise at R is larger.",
      },
    },
    {
      title: "Negative rates on a parabola",
      earlierLesson: "Integrated Math 2, Lesson 12.1",
      entry: {
        prompt:
          "For −6 ≤ x ≤ 8, let f(x) = 12 + 6x − x². Which interval has a negative average rate of change on every subinterval of positive length?",
        choices: ["[−6, 0]", "[0, 3]", "[3, 8]", "[1, 5]"],
        answer: "[3, 8]",
        choiceChecks: {
          "[−6, 0]": "Compare f(−6) with f(−5). What is the sign of their change as x increases?",
          "[0, 3]": "From x = 0 to x = 1, how do the terms 6x and −x² change the output?",
          "[1, 5]": "Check f(1) and f(5). Is the rate over that full interval strictly negative?",
        },
        explanation:
          "The graph opens down. The vertex occurs at x = −6/(−2) = 3. The graph falls from x = 3 to x = 8. The interval [1, 5] includes part of the rising branch.",
      },
      step: {
        prompt:
          "A parabola opens down. Its graph crosses the x-axis at −4 and 10. At what x-value does it turn?",
        choices: ["3", "6", "7", "10"],
        answer: "3",
        explanation:
          "Both intercepts have height zero. The axis of symmetry is halfway between them. The vertex has x-coordinate (−4 + 10)/2 = 3.",
      },
      retry: {
        prompt:
          "The graph of a quadratic function passes through (−9, 4) and (1, 4). Which line passes vertically through its vertex?",
        choices: ["x = 4", "x = −8", "x = 5", "x = −4"],
        answer: "x = −4",
        explanation:
          "The points have the same height. Their x-coordinates have midpoint (−9 + 1)/2 = −4. The vertical line x = −4 is the axis of symmetry.",
      },
      confirmation: {
        prompt:
          "On −4 ≤ x ≤ 9, let g(x) = 5 + 12x − 3x². Give the longest interval where every subinterval of positive length has a negative average rate of change.",
        choices: ["[−4, 2]", "[2, 9]", "[−2, 9]"],
        answer: "[2, 9]",
        explanation:
          "Write g(x) = 17 − 3(x − 2)². The maximum occurs at 2. To its right each later output is lower, so every secant on [2, 9] has negative slope.",
      },
      returnTask: {
        prompt:
          "For −7 ≤ t ≤ 5, let h(t) = 9 − 8t − 2t². Which interval has a negative average rate of change on every subinterval of positive length?",
        choices: ["[−7, −2]", "[−2, 5]", "[−5, 1]", "[−6, −3]"],
        answer: "[−2, 5]",
        choiceChecks: {
          "[−7, −2]": "What is the sign of h(−6) − h(−7)?",
          "[−5, 1]":
            "Compare two shorter intervals on either side of the vertex. Does the direction stay the same?",
          "[−6, −3]": "Compute h(−4) and h(−3). Which value is greater?",
        },
        explanation:
          "The vertex occurs at t = 8/(−4) = −2. The graph opens down and falls to the right of the vertex. Every pair of increasing inputs in [−2, 5] gives decreasing outputs.",
      },
    },
    {
      title: "Quantities that change in opposite directions",
      earlierLesson: "Integrated Math 1, Lesson 4.2",
      entry: {
        prompt:
          "A pump moves water from a full tank to an empty tank at 4 liters per minute. Neither tank leaks. Let x be the time since pumping started. Which output y has a negative rate throughout the transfer?",
        choices: [
          "Volume in the receiving tank",
          "Volume in the original tank",
          "Total volume in both tanks",
        ],
        answer: "Volume in the original tank",
        choiceChecks: {
          "Volume in the receiving tank":
            "Track the receiving tank during the transfer. Does water enter it or leave it?",
          "Total volume in both tanks":
            "How does a transfer of 4 liters change the sum of the two volumes?",
        },
        explanation:
          "Each minute the original tank loses 4 liters. Its rate is −4 liters per minute. The receiving tank gains water. The total volume stays constant.",
      },
      step: {
        prompt:
          "A trail profile gives elevation in meters as a function of distance along the trail in kilometers. A straight segment 3 kilometers long has slope −18. What happens on this segment?",
        choices: [
          "Elevation falls 18 meters in total.",
          "Elevation rises 18 meters per kilometer.",
          "Elevation falls 18 meters per kilometer.",
        ],
        answer: "Elevation falls 18 meters per kilometer.",
        explanation:
          "The sign gives the direction of change. The units are meters per kilometer. A slope of −18 means a drop of 18 meters for each kilometer traveled.",
      },
      retry: {
        prompt:
          "A printer uses 7 milliliters of ink per poster. Which slope models the ink left in the cartridge as a function of the number of posters printed?",
        choices: [
          "−7 milliliters per poster",
          "7 milliliters per poster",
          "−1/7 poster per milliliter",
        ],
        answer: "−7 milliliters per poster",
        explanation:
          "Each extra poster reduces the amount left by 7 milliliters. The change in the amount left divided by the change in poster count is −7/1.",
      },
      confirmation: {
        prompt:
          "A machine cuts ribbon from a roll at a constant positive rate. It cuts equal lengths for each package. As the number of completed packages increases, which quantity has a negative rate of change?",
        choices: ["Length left on the roll", "Total length cut", "Length of each piece"],
        answer: "Length left on the roll",
        explanation:
          "Each added package uses another piece. The remaining length decreases, the total length cut increases and the piece length stays constant.",
      },
      returnTask: {
        prompt:
          "A cart travels at a constant positive speed from a gate to a wall on a straight track. Which pair of variables gives a negative rate for y as x increases during the trip?",
        choices: [
          "x = time elapsed, y = speed",
          "x = time elapsed, y = distance from the gate",
          "x = distance from the gate, y = distance to the wall",
          "x = distance from the gate, y = time elapsed",
        ],
        answer: "x = distance from the gate, y = distance to the wall",
        choiceChecks: {
          "x = time elapsed, y = speed":
            "How much does the speed change over any part of the trip?",
          "x = time elapsed, y = distance from the gate":
            "As time passes, is the cart nearer to or farther from the gate?",
          "x = distance from the gate, y = time elapsed":
            "When the cart travels farther from the gate, what happens to the elapsed time?",
        },
        explanation:
          "For each meter the cart moves away from the gate, the distance to the wall falls by one meter. These distances add to the fixed track length.",
      },
    },
    // 859 → 862
    {
      title: "Rank local slopes on a graph",
      savedPracticePath: "prerequisites?pair=859-862",
      earlierLesson: "AP Precalculus, Topic 1.2",
      entry: {
        prompt:
          "Join (0, 6), (4, 2), (6, −4) and (10, 4) in order with straight segments. Label the points at x = 1, 5 and 8 as A, B and C, respectively. Which point has the least rate of change? Order the rates from least to greatest.",
        choices: ["A, B, C", "B, C, A", "B, A, C", "C, A, B"],
        answer: "B, A, C",
        choiceChecks: {
          "A, B, C":
            "Compare the drops per horizontal unit on the segments containing A and B. Which is steeper?",
          "B, C, A":
            "Which segment rises as x increases, the one containing C or the one containing A?",
          "C, A, B":
            "Calculate the change from −4 to 4. Where does its sign place C relative to the falling segments?",
        },
        explanation:
          "Each point lies inside a segment. The slopes are −4/4 = −1 at A, −6/2 = −3 at B and 8/4 = 2 at C. The least rate is −3 at B. Then come A and C.",
      },
      step: {
        prompt:
          "Plot (0, −1), (2, −7) and (6, −3). Join them in order with segments. Mark K at x = 1 and L at x = 4. Which has the smaller local rate?",
        choices: ["K", "L", "The rates are equal."],
        answer: "K",
        explanation:
          "Both points are below the axis. At K the graph falls at a rate of −6/2 = −3. At L it rises at 4/4 = 1. The smaller rate is at K.",
      },
      retry: {
        prompt:
          "Join (0, −2), (6, −8) and (8, −12) with consecutive line segments. Mark M at x = 3 and N at x = 7. At which point is the slope smaller?",
        choices: ["M", "The slopes are equal.", "N"],
        answer: "N",
        explanation:
          "The first segment falls farther but spans more horizontal units. Its slope at M is −6/6 = −1. At N the slope is −4/2 = −2. The smaller slope is at N.",
      },
      confirmation: {
        prompt:
          "Connect (−3, 1), (0, 7), (2, −1) and (7, −6) in order with line segments. Label the points at x = −1, 1 and 4 as U, V and W. Rank their local slopes from least to greatest.",
        choices: ["W, V, U", "U, W, V", "V, W, U"],
        answer: "V, W, U",
        explanation:
          "At U the slope is 6/3 = 2. At V it is −8/2 = −4. At W it is −5/5 = −1. The steepest fall gives the least rate, followed by the gentler fall and then the rise.",
      },
      returnTask: {
        prompt:
          "Graph consecutive segments through (0, −6), (2, −6), (6, 6) and (10, −2). Label the points at x = 1, 4 and 8 as P, Q and R. Identify the least rate and rank all three from least to greatest.",
        choices: ["P, R, Q", "R, P, Q", "Q, P, R", "R, Q, P"],
        answer: "R, P, Q",
        choiceChecks: {
          "P, R, Q":
            "Compare the horizontal segment at P with the segment from (6, 6) to (10, −2). Which slope is smaller?",
          "Q, P, R": "At Q, does the graph rise or fall as x moves from 2 to 6?",
          "R, Q, P":
            "Compare the rise per unit on the first two segments. Which of P and Q has the greater slope?",
        },
        explanation:
          "The graph is horizontal at P, so the rate is 0. At Q it is 12/4 = 3. At R it is −8/4 = −2. R has the least slope even though P has the lowest height.",
      },
    },
  ],
  "1.3": [
    {
      title: "Linear and quadratic rate patterns",
      earlierLesson: "Integrated Math 1, Lesson 4.2",
      entry: {
        prompt:
          "At inputs 1, 3, 5 and 7, the outputs are 8, 6, 12 and 26 in order. Which model fits all four points exactly?",
        choices: ["Linear", "Neither linear nor quadratic", "Quadratic of degree 2"],
        answer: "Quadratic of degree 2",
        choiceChecks: {
          Linear: "Do the first two equal input steps give the same output change?",
          "Neither linear nor quadratic":
            "Subtract consecutive output changes. What pattern do the second differences show?",
        },
        explanation:
          "Each input interval has width 2. The rates are −2/2, 6/2 and 14/2, or −1, 3 and 7. Each rate increases by 4. This constant nonzero change gives a quadratic pattern.",
      },
      step: {
        prompt:
          "At inputs 0, 2 and 6, a function has outputs 11, 17 and 29 in order. Can a line pass through all three points?",
        choices: [
          "No. The output changes differ.",
          "Yes. Both slopes are 3.",
          "Yes. Both slopes are 6.",
        ],
        answer: "Yes. Both slopes are 3.",
        explanation:
          "The slopes are (17 − 11)/(2 − 0) = 3 and (29 − 17)/(6 − 2) = 3. Equal slopes place the three points on one line.",
      },
      retry: {
        prompt:
          "At inputs 1, 4 and 10, the outputs are 20, 14 and 8 in order. Can a line pass through all three points?",
        choices: [
          "No. The slopes are −2 and −1.",
          "Yes. Both changes are −6.",
          "No. The slopes are −3 and −6.",
        ],
        answer: "No. The slopes are −2 and −1.",
        explanation:
          "The first rate is −6/3 = −2. The second is −6/6 = −1. Equal output changes over different input widths give different slopes here.",
      },
      confirmation: {
        prompt:
          "The inputs are −3, 0, 3 and 6. Their respective outputs are 11, 2, 11 and 38. Which model and differences fit all four points?",
        choices: [
          "Linear with first differences of 9",
          "Quadratic with second differences of 18",
          "Quadratic with second differences of 9",
        ],
        answer: "Quadratic with second differences of 18",
        explanation:
          "For equal input steps, the first differences are −9, 9 and 27. Both second differences equal 18. The rule y = x² + 2 fits every pair.",
      },
      returnTask: {
        prompt:
          "At inputs 0, 1, 4 and 9, the outputs are 23, 21, 15 and 5 in order. Which model fits all four points exactly?",
        choices: ["Neither linear nor quadratic", "Quadratic of degree 2", "Linear"],
        answer: "Linear",
        choiceChecks: {
          "Neither linear nor quadratic":
            "The input steps are 1, 3 and 5. How do the output changes compare after division by each step?",
          "Quadratic of degree 2":
            "Compare the three secant slopes. Does the slope change as a degree 2 model would require?",
        },
        explanation:
          "The changes in output are −2, −6 and −10. Divide by the widths 1, 3 and 5. Each rate is −2. The line y = 23 − 2x fits all four points.",
      },
    },
    {
      title: "Concavity from changing rates",
      earlierLesson: "Integrated Math 3, Lesson 1.1",
      entry: {
        prompt:
          "A quadratic function has values 31, 19, 11 and 7 at inputs 0, 2, 4 and 6 in order. How does the graph bend?",
        choices: [
          "Concave up because the rates increase",
          "Concave down because all rates are negative",
          "Concave down because the rates decrease",
          "Neither because all rates have the same sign",
        ],
        answer: "Concave up because the rates increase",
        choiceChecks: {
          "Concave down because all rates are negative":
            "Does a negative slope tell you whether the next slope is steeper or flatter?",
          "Concave down because the rates decrease":
            "Compare (19 − 31)/2 with (11 − 19)/2. Which rate is greater?",
          "Neither because all rates have the same sign":
            "Can three rates have the same sign but different values?",
        },
        explanation:
          "The average rates are −12/2 = −6, −8/2 = −4 and −4/2 = −2. The rates increase toward zero. The quadratic graph is concave up even while the outputs fall.",
      },
      step: {
        prompt:
          "A table gives f(2) = 25 and f(6) = 13. What is the average rate of change on [2, 6]?",
        choices: ["−12", "3", "−3", "−2"],
        answer: "−3",
        explanation:
          "Subtract the outputs in the same order as the inputs. Divide to get (13 − 25)/(6 − 2) = −12/4 = −3.",
      },
      retry: {
        prompt:
          "A table gives g(−3) = −8 and g(2) = 12. Find the average rate of change on [−3, 2].",
        choices: ["20", "4", "−4", "1/4"],
        answer: "4",
        explanation:
          "The output change is 12 − (−8) = 20. The input change is 2 − (−3) = 5. The average rate is 20/5 = 4.",
      },
      confirmation: {
        prompt:
          "A quadratic function takes the values 42, 24, 12 and 6 at inputs −3, 0, 3 and 6. Find its average rates of change on consecutive intervals from left to right. State the concavity.",
        choices: [
          "−6, −4, −2. Concave up.",
          "−6, −4, −2. Concave down.",
          "−18, −12, −6. Concave up.",
        ],
        answer: "−6, −4, −2. Concave up.",
        explanation:
          "Divide each change by 3. The rates are −6, −4 and −2. The outputs fall, but the signed rates increase. The graph is concave up.",
      },
      returnTask: {
        prompt:
          "A quadratic function has values −5, 10, 19 and 22 at inputs 1, 4, 7 and 10 in order. How does the graph bend?",
        choices: [
          "Concave up because all rates are positive",
          "Concave up because the rates increase",
          "Neither because the outputs stay in increasing order",
          "Concave down because the rates decrease",
        ],
        answer: "Concave down because the rates decrease",
        choiceChecks: {
          "Concave up because all rates are positive":
            "How can a graph keep rising while the size of each rise changes?",
          "Concave up because the rates increase":
            "Compare the rises from −5 to 10 and from 10 to 19 over equal steps. Which is larger?",
          "Neither because the outputs stay in increasing order":
            "How much does the output increase over each of the three intervals?",
        },
        explanation:
          "The average rates are 15/3 = 5, 9/3 = 3 and 3/3 = 1. The rates decrease. The quadratic graph is concave down even while the outputs rise.",
      },
    },
  ],
  "1.4": [
    {
      title: "Polynomial degree and leading coefficient",
      earlierLesson: "Integrated Math 2, Lesson 11.1",
      entry: {
        prompt:
          "For p(x) = 6x⁵ + 9x² − 4x⁴ − 6x⁵ + 7, what are the degree and the leading coefficient, in that order?",
        choices: ["5 and 6", "4 and −4", "4 and 4", "2 and 9"],
        answer: "4 and −4",
        choiceChecks: {
          "5 and 6": "What remains when you combine the two x⁵ terms?",
          "4 and 4": "Which sign belongs to the coefficient of x⁴?",
          "2 and 9": "Compare the exponents in 9x² and −4x⁴. Which term has higher degree?",
        },
        explanation:
          "The two fifth powers cancel. In standard form, p(x) = −4x⁴ + 9x² + 7. The highest remaining power is 4. Its coefficient is −4.",
      },
      step: {
        prompt: "Write 8x − 3x³ + 2x² − 5 in standard form. Which term comes first?",
        choices: ["8x", "−5", "2x²", "−3x³"],
        answer: "−3x³",
        explanation:
          "Order the powers from greatest to least. The highest exponent is 3. Keep the minus sign with −3x³.",
      },
      retry: {
        prompt:
          "Combine like terms in 9x⁴ − 7x + 5x³ − 9x⁴. Which term comes first in standard form?",
        choices: ["5x³", "9x⁴", "−7x", "−9x⁴"],
        answer: "5x³",
        explanation:
          "The coefficients of x⁴ add to zero. The remaining terms in descending order are 5x³ and −7x.",
      },
      confirmation: {
        prompt:
          "For p(x) = 4x⁶ − 9x³ + 2x + 3x³ − 4x⁶, find the degree and leading coefficient in that order.",
        choices: ["6 and 4", "3 and −9", "3 and −6"],
        answer: "3 and −6",
        explanation:
          "The sixth powers cancel. Combine −9x³ and 3x³ to get −6x³. The remaining polynomial is −6x³ + 2x, so its degree is 3 and its leading coefficient is −6.",
      },
      returnTask: {
        prompt:
          "For q(x) = 11 − 2x⁵ + 3x⁶ + 9x⁵ − 3x⁶, what are the degree and the leading coefficient, in that order?",
        choices: ["6 and 3", "5 and 9", "5 and 7", "5 and −2"],
        answer: "5 and 7",
        choiceChecks: {
          "6 and 3": "What is the coefficient of x⁶ after you combine 3x⁶ and −3x⁶?",
          "5 and 9": "Which term must you combine with 9x⁵ before reading its coefficient?",
          "5 and −2": "What is the sum of the coefficients of all terms of degree 5?",
        },
        explanation:
          "The sixth powers cancel. The coefficient of x⁵ is −2 + 9 = 7. Thus q(x) = 7x⁵ + 11 has degree 5.",
      },
    },
    {
      title: "Polynomial end behavior from the leading term",
      earlierLesson: "Integrated Math 3, Lesson 2.1",
      entry: {
        prompt: "For f(x) = 9x² − 5x⁷ + 4, where do the left and right ends of the graph go?",
        choices: [
          "Both go up.",
          "Both go down.",
          "Left down and right up.",
          "Left up and right down.",
        ],
        answer: "Left up and right down.",
        choiceChecks: {
          "Both go up.":
            "For large positive x, what sign does the term with the highest exponent have?",
          "Both go down.":
            "For large negative x, what sign does x⁷ have before multiplication by −5?",
          "Left down and right up.":
            "How does the factor −5 affect the two ends of the graph of x⁷?",
        },
        explanation:
          "The term −5x⁷ controls both ends. A large negative input gives a large positive output. A large positive input gives a large negative output.",
      },
      step: {
        prompt:
          "For g(x) = 12x³ − 8x⁶ + 15, which pair gives the degree and the leading coefficient?",
        choices: ["6 and −8", "3 and 12", "6 and 8", "−8 and 6"],
        answer: "6 and −8",
        explanation:
          "The term −8x⁶ has the greatest exponent. The exponent is 6 and the signed coefficient is −8.",
      },
      retry: {
        prompt:
          "For h(x) = 7 − x⁹ + 20x⁴, which pair gives the degree and the leading coefficient?",
        choices: ["4 and 20", "9 and 1", "9 and −1", "4 and −1"],
        answer: "9 and −1",
        explanation:
          "The leading term is −x⁹. Its exponent is 9. The minus sign gives a coefficient of −1.",
      },
      confirmation: {
        prompt: "For f(x) = −11x⁴ + 3x⁹ − 20, where do the two ends of the graph go?",
        choices: ["Both go down.", "Left down and right up.", "Left up and right down."],
        answer: "Left down and right up.",
        explanation:
          "The leading term is 3x⁹. Its sign is negative far to the left and positive far to the right. The lower powers do not determine the ends.",
      },
      returnTask: {
        prompt: "For r(x) = 16x⁵ − 2x⁸ − 1, where do the left and right ends of the graph go?",
        choices: [
          "Left up and right down.",
          "Both go down.",
          "Both go up.",
          "Left down and right up.",
        ],
        answer: "Both go down.",
        choiceChecks: {
          "Left up and right down.":
            "Compare (−10)⁸ with 10⁸. Can an even leading power give opposite signs?",
          "Both go up.":
            "Which sign does the leading coefficient give to the term −2x⁸ when x is large?",
          "Left down and right up.":
            "Which grows faster in magnitude as x increases, 16x⁵ or −2x⁸?",
        },
        explanation:
          "The leading term is −2x⁸. The eighth power is positive for large inputs of either sign. The negative coefficient sends both ends down.",
      },
    },
    {
      title: "Relative and absolute extrema of a polynomial",
      earlierLesson: "Integrated Math 2, Lesson 8.3",
      entry: {
        prompt:
          "Both ends of a polynomial graph rise without bound. Its only turning points are (−3, −2), (0, 6) and (4, −5). Which inputs give the relative maximum and the absolute minimum, in that order?",
        choices: ["0 and −3", "6 and −5", "0 and 4", "4 and 0"],
        answer: "0 and 4",
        choiceChecks: {
          "0 and −3": "Compare the heights −2 and −5. Which turning point is lower?",
          "6 and −5": "Which coordinate of each turning point gives the requested input?",
          "4 and 0":
            "At x = 4, does the graph turn from rising to falling or from falling to rising?",
        },
        explanation:
          "The peak is at x = 0. The lower valley has height −5 at x = 4. Use the input at each point.",
      },
      step: {
        prompt:
          "A graph rises to (−6, 8), then falls to (2, 1). At which input does it switch from rising to falling?",
        choices: ["8", "−6", "2", "1"],
        answer: "−6",
        explanation:
          "The peak is at (−6, 8). The input is the first coordinate, −6. The height is 8.",
      },
      retry: {
        prompt:
          "A graph falls to (5, −7), then rises to (9, 2). At which input does it have the relative minimum at this turn?",
        choices: ["−7", "9", "2", "5"],
        answer: "5",
        explanation: "The graph switches from falling to rising at (5, −7). The input there is 5.",
      },
      confirmation: {
        prompt:
          "Both ends of a polynomial graph rise without bound. Its only turning points are (−5, −9), (2, 7) and (6, −3). Which inputs give the relative maximum and the absolute minimum, in that order?",
        choices: ["7 and −9", "2 and 6", "2 and −5"],
        answer: "2 and −5",
        explanation:
          "The graph turns from rising to falling at x = 2. The lower of the two valleys has output −9 at x = −5. Use inputs for both answers.",
      },
      returnTask: {
        prompt:
          "Both ends of a polynomial graph fall without bound. Its only turning points are (−4, 9), (1, −3) and (3, 5). Which inputs give the relative minimum and the absolute maximum, in that order?",
        choices: ["1 and −4", "1 and 3", "−3 and 9", "−4 and 1"],
        answer: "1 and −4",
        choiceChecks: {
          "1 and 3": "Compare the peak heights at x = −4 and x = 3. Which peak is higher?",
          "−3 and 9": "In the pair (1, −3), which number tells where the minimum occurs?",
          "−4 and 1": "Both ends point down. At x = −4, does the graph turn at a peak or a valley?",
        },
        explanation:
          "The valley occurs at x = 1. Compare the peak heights 9 and 5. The greater height occurs at x = −4.",
      },
    },
    {
      title: "Sign and trend of a rate of change",
      earlierLesson: "AP Precalculus, Topic 1.3",
      entry: {
        prompt:
          "On an open interval, a quadratic graph rises from left to right and gets less steep throughout. What are the sign and trend of its rate of change?",
        choices: [
          "Positive and increasing",
          "Positive and decreasing",
          "Negative and increasing",
          "Negative and decreasing",
        ],
        answer: "Positive and decreasing",
        choiceChecks: {
          "Positive and increasing":
            "As a rising graph flattens, do equal steps to the right give larger or smaller rises?",
          "Negative and increasing":
            "What sign does the rise over a positive horizontal step have?",
          "Negative and decreasing":
            "Can a graph have a negative slope while its output rises from left to right?",
        },
        explanation:
          "The graph rises, so its slope is positive. It gets less steep, so its positive slope decreases toward zero.",
      },
      step: {
        prompt:
          "A quadratic function has average rates of −9, −5 and −1 on three consecutive intervals of equal width, from left to right. What does this show?",
        choices: ["The graph is concave down.", "The graph is a line.", "The graph is concave up."],
        answer: "The graph is concave up.",
        explanation:
          "The rate increases by 4 each time. Increasing rates on equal intervals give concave up behavior for this quadratic.",
      },
      retry: {
        prompt:
          "A quadratic function has average rates of 11, 8 and 5 on three consecutive intervals of equal width, from left to right. What is its concavity?",
        choices: ["Concave down", "Concave up", "Neither"],
        answer: "Concave down",
        explanation:
          "Each rate is 3 less than the previous rate. The decreasing rates show that the quadratic is concave down.",
      },
      confirmation: {
        prompt:
          "A quadratic passes through (0, 14), (1, 12), (2, 8) and (3, 2). What are the sign and trend of its average rates of change on these three unit intervals from left to right?",
        choices: [
          "Negative and decreasing",
          "Negative and increasing",
          "Positive and decreasing",
          "Positive and increasing",
        ],
        answer: "Negative and decreasing",
        explanation:
          "Each interval has width 1. Subtract consecutive outputs to get the rates −2, −4 and −6. All three rates are negative. Each rate is less than the previous rate.",
      },
      returnTask: {
        prompt:
          "On an open interval, a quadratic graph falls from left to right and gets less steep throughout. What are the sign and trend of its rate of change?",
        choices: [
          "Positive and decreasing",
          "Negative and decreasing",
          "Positive and increasing",
          "Negative and increasing",
        ],
        answer: "Negative and increasing",
        choiceChecks: {
          "Positive and decreasing":
            "Check the direction of the graph first. What sign does a fall give the slope?",
          "Negative and decreasing":
            "As a negative slope moves closer to zero, which way does it move on a number line?",
          "Positive and increasing":
            "Take a positive step in x. Is the corresponding change in y above or below zero?",
        },
        explanation:
          "The slope is negative because the graph falls. As the graph gets less steep, the slope moves closer to zero. A change from −6 to −2 is an increase.",
      },
    },
    {
      title: "Read the sign before describing the trend",
      savedPracticePath: "prerequisites?pair=853-866",
      earlierLesson: "AP Precalculus, Topic 1.1",
      entry: {
        prompt:
          "A quadratic graph falls as x increases. Its downward slope gets steeper throughout the interval. What are the sign and trend of its rate of change?",
        choices: [
          "Positive and decreasing",
          "Negative and increasing",
          "Negative and decreasing",
          "Positive and increasing",
        ],
        answer: "Negative and decreasing",
        choiceChecks: {
          "Positive and decreasing":
            "When the graph falls, is the change in y positive or negative for a step to the right?",
          "Negative and increasing":
            "Compare slopes of −1 and −3. Which describes a steeper fall, and which is smaller?",
          "Positive and increasing":
            "Sketch two downward segments, the second steeper. What are the signs of both slopes?",
        },
        explanation:
          "The graph falls, so the rate is negative. As the descent gets steeper, the slope becomes more negative. For example, a change from −2 to −6 is a decrease.",
      },
      step: {
        prompt: "A straight segment joins (−5, −7) to (3, −7). What is the sign of its slope?",
        choices: ["Negative", "Zero", "Positive"],
        answer: "Zero",
        explanation:
          "The output is negative but constant. The vertical change is zero. Divide by the horizontal change of 8 to get a slope of zero.",
      },
      retry: {
        prompt:
          "A graph is a straight segment from (−6, 12) to (−2, 7). What is the sign of its rate of change?",
        choices: ["Negative", "Positive", "Zero"],
        answer: "Negative",
        explanation:
          "Read from left to right. The output falls by 5 as the input increases by 4. The slope is −5/4.",
      },
      confirmation: {
        prompt:
          "Throughout an open interval, a quadratic graph lies below the x-axis and rises more steeply as x increases. Describe its rate of change.",
        choices: [
          "Negative and increasing",
          "Positive and decreasing",
          "Positive and increasing",
          "Negative and decreasing",
        ],
        answer: "Positive and increasing",
        explanation:
          "The graph rises, so the rate is positive even when the outputs are negative. The slope increases because the rise gets steeper.",
      },
      returnTask: {
        prompt:
          "A quadratic graph stays below the x-axis and rises throughout an interval. Its slope moves closer to zero. Describe the rate of change.",
        choices: [
          "Negative and decreasing",
          "Positive and increasing",
          "Negative and increasing",
          "Positive and decreasing",
        ],
        answer: "Positive and decreasing",
        choiceChecks: {
          "Negative and decreasing":
            "Does the position below the x-axis tell you the sign of the output or of the slope?",
          "Positive and increasing":
            "What happens to the size of a positive slope as it approaches zero?",
          "Negative and increasing":
            "Take a step right on this rising graph. How does the new height compare with the old one?",
        },
        explanation:
          "The output is negative, but the graph rises. Its slope is positive. A positive slope that approaches zero decreases.",
      },
    },
  ],
  "1.5": [
    {
      title: "Real zeros and graph behavior",
      savedPracticePath: "prerequisites?pair=753-872",
      earlierLesson: "Integrated Math 3, Lesson 1.4",
      entry: {
        prompt:
          "For p(x) = (3x − 6)²(x + 5)³(x² + 1), which list gives all real zeros and the graph behavior at each? The number in parentheses is the multiplicity.",
        choices: [
          "−5 touches (3), 2 crosses (2)",
          "−5 crosses (2), 2 touches (3)",
          "−5 crosses (3), 2 touches (2)",
          "−5 crosses (3), 6 touches (2)",
        ],
        answer: "−5 crosses (3), 2 touches (2)",
        choiceChecks: {
          "−5 touches (3), 2 crosses (2)":
            "Which power changes sign across its zero, an odd power or an even power?",
          "−5 crosses (2), 2 touches (3)":
            "Read the exponent on the factor that vanishes at x = −5. Which multiplicity goes with that zero?",
          "−5 crosses (3), 6 touches (2)": "Substitute x = 6 into 3x − 6. Does the factor vanish?",
        },
        explanation:
          "The factor x² + 1 is always positive. The odd power at −5 makes the graph cross the axis. The even power at 2 makes it touch and turn.",
      },
      step: {
        prompt: "What are all the distinct real zeros of (x + 7)⁴(x − 1)(x² + 9)?",
        choices: ["−7 and 1", "7 and −1", "−7, −3, 1 and 3", "1 only"],
        answer: "−7 and 1",
        explanation:
          "Solve x + 7 = 0 and x − 1 = 0. The zeros are −7 and 1. Count −7 only once. The factor x² + 9 is always positive.",
      },
      retry: {
        prompt: "Find all distinct real zeros of (2x − 6)³(x + 4)²(x² + 25).",
        choices: ["−4 and 6", "−3 and 4", "−4 and 3", "−5, −4, 3 and 5"],
        answer: "−4 and 3",
        explanation:
          "The equations 2x − 6 = 0 and x + 4 = 0 give 3 and −4. The factor x² + 25 has no real zeros.",
      },
      confirmation: {
        prompt:
          "For p(x) = (x + 6)²(2x − 6)³(x² + 9), which list shows all real zeros and the behavior at each? Parentheses show multiplicity.",
        choices: [
          "−6 crosses (2), 3 touches (3)",
          "−6 touches (2), 3 crosses (3)",
          "−6 touches (2), 6 crosses (3)",
          "−6 touches (2), −3 crosses (1), 3 touches (4)",
        ],
        answer: "−6 touches (2), 3 crosses (3)",
        explanation:
          "The factor x + 6 vanishes at −6 and its even power gives a touch. The factor 2x − 6 vanishes at 3 and its odd power gives a crossing. The factor x² + 9 is positive for all real x.",
      },
      returnTask: {
        prompt:
          "For q(x) = (2x + 6)⁵(x − 4)⁴(x² + 2), which list gives all real zeros and the graph behavior at each? The number in parentheses is the multiplicity.",
        choices: [
          "−6 crosses (5), 4 touches (4)",
          "−3 crosses (5), 4 touches (4)",
          "−3 touches (5), 4 crosses (4)",
          "−3 touches (4), 4 crosses (5)",
        ],
        answer: "−3 crosses (5), 4 touches (4)",
        choiceChecks: {
          "−6 crosses (5), 4 touches (4)": "What value of x makes 2x + 6 equal to zero?",
          "−3 touches (5), 4 crosses (4)":
            "Check the sign of (2x + 6)⁵ on each side of its zero. Does the sign change?",
          "−3 touches (4), 4 crosses (5)": "Which exponent belongs to the factor x − 4?",
        },
        explanation:
          "Only the first two factors have real zeros. The graph crosses at −3 with odd multiplicity 5. It touches and turns at 4 with even multiplicity 4.",
      },
    },
    {
      title: "Least polynomial degree",
      savedPracticePath: "prerequisites?pair=776-870",
      earlierLesson: "Integrated Math 3, Lesson 3.5",
      entry: {
        prompt:
          "A nonzero polynomial with real coefficients has a triple zero at 2 and a zero at −1 + 4i. What is its least possible degree?",
        choices: ["2", "3", "4", "5"],
        answer: "5",
        choicePractice: {
          "2": countFactors,
        },
        choiceChecks: {
          "2": "How many linear factors does the triple zero alone require?",
          "3": "After accounting for the triple zero, what factors must represent the nonreal roots?",
          "4": "Which conjugate must accompany −1 + 4i for the coefficients to be real?",
        },
        explanation:
          "Real coefficients require the conjugate −1 − 4i. The triple zero and this pair give degree 3 + 2 = 5. The product (x − 2)³[(x + 1)² + 16] works.",
      },
      step: {
        prompt:
          "A polynomial with real coefficients has a zero at 5 − 2i. Which other zero must it have?",
        choices: ["−5 + 2i", "5 + 2i", "−5 − 2i"],
        answer: "5 + 2i",
        explanation:
          "Nonreal zeros of real polynomials occur in conjugate pairs. Keep 5 and reverse the sign of the imaginary part to get 5 + 2i.",
      },
      retry: {
        prompt:
          "A polynomial has real coefficients. If −4 + 3i is a zero, which other zero is required?",
        choices: ["4 + 3i", "4 − 3i", "−4 − 3i"],
        answer: "−4 − 3i",
        explanation: "The conjugate of −4 + 3i is −4 − 3i. The real part stays −4.",
      },
      confirmation: {
        prompt:
          "A nonzero polynomial with real coefficients has a zero of multiplicity four at 1, a simple zero at −7 and a zero at 5 − 3i. What is its least possible degree?",
        choices: ["6", "5", "7", "8"],
        answer: "7",
        explanation:
          "A real polynomial also has the conjugate zero 5 + 3i. Counting multiplicity gives at least 4 + 1 + 1 + 1 = 7. The product (x − 1)⁴(x + 7)((x − 5)² + 9) attains degree 7.",
      },
      returnTask: {
        prompt:
          "A nonzero polynomial with real coefficients has a double zero at −2. It also has zeros at 2 + i and 3i. What is its least possible degree?",
        choices: ["6", "4", "5", "8"],
        answer: "6",
        choicePractice: {
          "8": countFactors,
        },
        choiceChecks: {
          "4": "Write the conjugates of both nonreal zeros. How many distinct nonreal factors must you count?",
          "5": "Does the pure imaginary zero 3i also need a conjugate?",
          "8": "Which zeros must repeat, and which can occur just once in a polynomial of least degree?",
        },
        explanation:
          "Include 2 − i and −3i. The double zero and two pairs give 2 + 2 + 2 = 6. The product (x + 2)²[(x − 2)² + 1](x² + 9) works.",
      },
    },
    {
      title: "Polynomial inequalities with a sign chart",
      earlierLesson: "Integrated Math 3, Lesson 1.4",
      entry: {
        prompt:
          "Use a sign chart to solve (x + 5)(x − 2)(x − 7) > 0. Which intervals form the solution?",
        choices: ["(−5, 2) ∪ (7, ∞)", "(−∞, −5) ∪ (2, 7)", "[−5, 2] ∪ [7, ∞)", "(−5, 7)"],
        answer: "(−5, 2) ∪ (7, ∞)",
        choiceChecks: {
          "(−∞, −5) ∪ (2, 7)":
            "Test x = 0 in the product. Is its sign consistent with excluding that point?",
          "[−5, 2] ∪ [7, ∞)":
            "What is the product at an endpoint, and does it satisfy a strict inequality?",
          "(−5, 7)": "Compare the signs at x = 1 and x = 3. What happens as x passes through 2?",
        },
        explanation:
          "The zeros are −5, 2 and 7. Test −6, 0, 3 and 8. The signs in order are −, +, − and +. Select the positive intervals. Exclude the zeros.",
      },
      step: {
        prompt: "Which inputs make (2x + 8)(x − 3) equal to zero?",
        choices: ["−8 and 3", "4 and −3", "−4 and 3", "−4 and −3"],
        answer: "−4 and 3",
        explanation:
          "Set each factor equal to zero. Solve 2x + 8 = 0 to get −4. Solve x − 3 = 0 to get 3.",
      },
      retry: {
        prompt: "List the distinct real zeros of (x − 6)²(3x + 9).",
        choices: ["−9 and 6", "−3 and 6", "−6 and 3", "6 only"],
        answer: "−3 and 6",
        explanation:
          "The squared factor vanishes only at 6. Solving 3x + 9 = 0 gives −3. Use each zero once to divide the number line.",
      },
      confirmation: {
        prompt: "Use a sign chart to solve (x + 3)²(x − 5) ≥ 0. What is the complete solution?",
        choices: ["{−3} ∪ [5, ∞)", "[5, ∞)", "[−3, 5]", "(−∞, −3] ∪ [5, ∞)"],
        answer: "{−3} ∪ [5, ∞)",
        explanation:
          "Except at −3 the square is positive, so the sign follows x − 5. Include 5 and the isolated zero −3 because equality is allowed. The sign does not change at −3.",
      },
      returnTask: {
        prompt: "Use a sign chart to solve (x − 4)²(x + 2) ≤ 0. What is the complete solution?",
        choices: ["[−2, 4]", "(−∞, −2]", "(−∞, 4]", "(−∞, −2] ∪ {4}"],
        answer: "(−∞, −2] ∪ {4}",
        choiceChecks: {
          "[−2, 4]":
            "Test x = 0. Does the product satisfy the inequality inside the proposed interval?",
          "(−∞, −2]":
            "What value does the product have at x = 4, and does the inequality allow equality?",
          "(−∞, 4]":
            "Check the product just to the left of 4. Does the squared factor change sign at 4?",
        },
        explanation:
          "The zeros are −2 and 4. The square is positive on each open interval. The product is negative left of −2 and positive on both sides of 4 near that zero. Include both zeros because equality is allowed.",
      },
    },
  ],
  "1.6": [
    {
      title: "Limits at the ends of a graph",
      savedPracticePath: "prerequisites?pair=40-873",
      earlierLesson: "Integrated Math 1, Lesson 3.5",
      entry: {
        prompt:
          "On a polynomial graph, the left arrow points down and left. The right arrow points up and right. What are the limits of the output as x → −∞ and x → +∞, in that order?",
        choices: [
          "Left +∞, right −∞",
          "Left −∞, right +∞",
          "Left +∞, right +∞",
          "Left −∞, right −∞",
        ],
        answer: "Left −∞, right +∞",
        choiceChecks: {
          "Left +∞, right −∞": "Which arrow corresponds to x approaching negative infinity?",
          "Left +∞, right +∞":
            "Follow the left arrow farther left. Does its vertical coordinate rise or fall?",
          "Left −∞, right −∞": "Which way does the right arrow move vertically as x increases?",
        },
        explanation:
          "Follow each arrow away from the center. As x → −∞, the output falls to −∞. As x → +∞, the output rises to +∞.",
      },
      step: {
        prompt:
          "As you follow a graph to the left, its height decreases without bound. What does the height approach?",
        choices: ["+∞", "0", "−∞"],
        answer: "−∞",
        explanation:
          "The height is the vertical coordinate. It becomes more negative without bound, so it approaches −∞.",
      },
      retry: {
        prompt:
          "Follow a curve from the center to the right. The height increases without bound. What does the height approach?",
        choices: ["+∞", "−∞", "0"],
        answer: "+∞",
        explanation: "The height exceeds every fixed value as you move right. It approaches +∞.",
      },
      confirmation: {
        prompt:
          "The right arrow of a polynomial graph points down and right. The left arrow points up and left. What are the output limits as x → −∞ and x → +∞, in that order?",
        choices: [
          "Left −∞, right +∞",
          "Left +∞, right +∞",
          "Left −∞, right −∞",
          "Left +∞, right −∞",
        ],
        answer: "Left +∞, right −∞",
        explanation:
          "Read the left end first. The outputs increase without bound as x moves left. They decrease without bound as x moves right.",
      },
      returnTask: {
        prompt:
          "A polynomial graph has one arrow pointing down and right and another pointing down and left. What are the limits of the output as x → −∞ and x → +∞, in that order?",
        choices: [
          "Left −∞, right +∞",
          "Left +∞, right −∞",
          "Left +∞, right +∞",
          "Left −∞, right −∞",
        ],
        answer: "Left −∞, right −∞",
        choiceChecks: {
          "Left −∞, right +∞":
            "For the arrow pointing down and right, which coordinate increases and which decreases?",
          "Left +∞, right −∞": "When x decreases along the left arrow, what happens to the output?",
          "Left +∞, right +∞":
            "Can both outputs grow without bound above if both arrows point downward?",
        },
        explanation: "Both arrows point down. The output approaches −∞ in both input directions.",
      },
    },
  ],
  "1.7": [
    {
      title: "End behavior of rational functions",
      savedPracticePath: "prerequisites?pair=868-878",
      earlierLesson: "Integrated Math 3, Lesson 2.1",
      entry: {
        prompt:
          "Let A(x) = (2x³ + x² − 2x³)/(x³ + 1) and B(x) = (2x² + 5x + 1)/(x + 1). Which lines do A and B approach at both ends, in that order?",
        choices: [
          "y = 2 and y = 2x + 3",
          "y = 0 and y = 2x + 5",
          "y = 0 and y = 2x + 3",
          "y = 0 and y = 2",
        ],
        answer: "y = 0 and y = 2x + 3",
        choiceChecks: {
          "y = 2 and y = 2x + 3":
            "Combine the cubic terms in A. What is the remaining numerator degree?",
          "y = 0 and y = 2x + 5":
            "Multiply (x + 1)(2x + 5). Does its linear term match the numerator of B?",
          "y = 0 and y = 2":
            "Compare the degrees in B. Does division give a constant or a linear quotient?",
        },
        explanation:
          "The cubic terms in the first numerator cancel. Its degree is 2, less than 3, so A approaches 0. Division gives B(x) = 2x + 3 − 2/(x + 1). The fraction approaches 0.",
      },
      step: {
        prompt: "What is the leading term of 7x⁴ − 8x² + 1 − 7x⁴ + 5x²?",
        choices: ["7x⁴", "−3x²", "−8x²", "1"],
        answer: "−3x²",
        explanation:
          "The x⁴ terms cancel. The x² terms combine to give (−8 + 5)x² = −3x². This is the term of greatest remaining degree.",
      },
      retry: {
        prompt: "Find the leading term of 2x³ + 6x⁵ − 4x + 3x³ − 6x⁵.",
        choices: ["6x⁵", "2x³", "−4x", "5x³"],
        answer: "5x³",
        explanation:
          "The x⁵ terms add to zero. The two cubic terms give 5x³, which has higher degree than −4x.",
      },
      confirmation: {
        prompt:
          "Let F(x) = (7x⁴ − 6x² + 1 − 7x⁴)/(3x² + 5) and G(x) = (3x² + x − 7)/(x + 2). Which lines do F and G approach at both ends, in that order?",
        choices: ["y = 0 and y = 3x − 5", "y = −2 and y = 3x − 5", "y = −2 and y = 3x + 1"],
        answer: "y = −2 and y = 3x − 5",
        explanation:
          "Cancel the fourth powers in F. The leading coefficient ratio is −6/3 = −2. Division gives G(x) = 3x − 5 + 3/(x + 2). The remainder term tends to zero at both ends.",
      },
      returnTask: {
        prompt:
          "Let C(x) = (5x³ + 6x² − 5x³ + 1)/(2x² + 1) and D(x) = (x² − 6x + 9)/(x − 2). Which lines do C and D approach at both ends, in that order?",
        choices: [
          "y = 3 and y = x − 4",
          "y = 3 and y = x − 6",
          "y = 0 and y = x − 4",
          "y = 6 and y = x − 4",
        ],
        answer: "y = 3 and y = x − 4",
        choiceChecks: {
          "y = 3 and y = x − 6":
            "Multiply (x − 2)(x − 6). What linear term would this produce in the numerator of D?",
          "y = 0 and y = x − 4":
            "After the cubic terms cancel in C, how do the degrees of its numerator and denominator compare?",
          "y = 6 and y = x − 4": "What coefficient of x² appears in the denominator of C?",
        },
        explanation:
          "The numerator of C becomes 6x² + 1. Equal degrees give the limit 6/2 = 3. Division gives D(x) = x − 4 + 1/(x − 2). The fraction approaches 0.",
      },
    },
  ],
  "1.8": [
    {
      title: "Sign intervals of rational functions",
      savedPracticePath: "lesson/1.8/checks/879?from=880",
      earlierLesson: "Integrated Math 3, Lesson 7.4",
      entry: {
        prompt: "Use a sign chart. Which set solves [(x − 3)²(x + 2)]/[(x + 2)(x − 1)] ≤ 0?",
        choices: [
          "(−∞, 1) ∪ {3}",
          "(−∞, −2) ∪ (−2, 1) ∪ {3}",
          "(−∞, −2) ∪ (−2, 1)",
          "(−∞, −2) ∪ (−2, 1] ∪ {3}",
        ],
        answer: "(−∞, −2) ∪ (−2, 1) ∪ {3}",
        choiceChecks: {
          "(−∞, 1) ∪ {3}":
            "At x = −2, what is the value of the original denominator before cancellation?",
          "(−∞, −2) ∪ (−2, 1)": "When x = 3, is the fraction zero, undefined or nonzero?",
          "(−∞, −2) ∪ (−2, 1] ∪ {3}": "What happens to the denominator at x = 1?",
        },
        explanation:
          "Exclude −2 and 1 before canceling x + 2. The quotient (x − 3)²/(x − 1) is negative below 1 except at the hole. It is positive on both sides of 3 near that point. Include 3 alone above 1 because the quotient equals zero there.",
      },
      step: {
        prompt:
          "For [(x − 3)(x + 2)]/[(x − 3)(x + 6)], which inputs are excluded and which inputs give zero?",
        choices: [
          "Exclude −6. Zeros at −2 and 3.",
          "Exclude −6 and 3. Zero at 2.",
          "Exclude −6 and 3. Zero at −2.",
        ],
        answer: "Exclude −6 and 3. Zero at −2.",
        explanation:
          "The original denominator is zero at 3 and −6. Cancel x − 3 only after excluding both. The remaining numerator x + 2 is zero at −2.",
      },
      retry: {
        prompt:
          "For [(x + 5)(x − 1)]/[(x + 5)(x − 4)], identify the excluded inputs and all zeros.",
        choices: [
          "Exclude −5 and 4. Zero at 1.",
          "Exclude 4. Zeros at −5 and 1.",
          "Exclude −5 and 1. Zero at 4.",
        ],
        answer: "Exclude −5 and 4. Zero at 1.",
        explanation:
          "Both −5 and 4 make the denominator zero. Of the two numerator zeros, only 1 belongs to the domain.",
      },
      confirmation: {
        prompt: "Use a sign chart. Which set solves [(x − 7)²(x + 5)]/[(x + 5)(x − 2)] ≤ 0?",
        choices: [
          "(−∞, 2) ∪ {7}",
          "(−∞, −5) ∪ (−5, 2)",
          "(−∞, −5) ∪ (−5, 2) ∪ {7}",
          "(−∞, −5) ∪ (−5, 2] ∪ {7}",
        ],
        answer: "(−∞, −5) ∪ (−5, 2) ∪ {7}",
        explanation:
          "Exclude −5 and 2 before canceling. The reduced ratio (x − 7)²/(x − 2) is negative below 2 wherever defined. Above 2 it is positive except at 7, where equality holds.",
      },
      returnTask: {
        prompt: "Use a sign chart. Which set solves [(x + 4)²(x − 6)]/[(x − 6)(x + 1)] ≥ 0?",
        choices: [
          "{−4} ∪ (−1, ∞)",
          "(−1, 6) ∪ (6, ∞)",
          "[−4, −1) ∪ (−1, 6) ∪ (6, ∞)",
          "{−4} ∪ (−1, 6) ∪ (6, ∞)",
        ],
        answer: "{−4} ∪ (−1, 6) ∪ (6, ∞)",
        choiceChecks: {
          "{−4} ∪ (−1, ∞)":
            "Substitute x = 6 before cancellation. Is the original fraction defined there?",
          "(−1, 6) ∪ (6, ∞)":
            "At x = −4, what happens to the numerator and the denominator separately?",
          "[−4, −1) ∪ (−1, 6) ∪ (6, ∞)":
            "Try x = −3 between −4 and −1. What sign does the fraction have?",
        },
        explanation:
          "Exclude −1 and 6. After cancellation, (x + 4)²/(x + 1) is positive above −1 except at the hole. It is negative on both sides of −4 near that point. Include −4 because the numerator is zero there and the denominator is nonzero.",
      },
    },
  ],
  "1.10": [
    {
      title: "Rational functions with a hole and asymptotes",
      savedPracticePath: "prerequisites?pair=818-883",
      earlierLesson: "Integrated Math 3, Lesson 7.4",
      entry: {
        prompt:
          "Choose a function with a hole at (4, 2), a vertical asymptote at x = −2 and a horizontal asymptote at y = 0.",
        choices: [
          "12(x − 4)/[(x − 4)(x + 2)]",
          "2(x − 4)/[(x − 4)(x + 2)]",
          "12(x + 2)/[(x − 4)(x + 2)]",
          "12/(x + 2)",
        ],
        answer: "12(x − 4)/[(x − 4)(x + 2)]",
        choiceChecks: {
          "2(x − 4)/[(x − 4)(x + 2)]":
            "After canceling x − 4, what value does the simpler expression approach as x approaches 4?",
          "12(x + 2)/[(x − 4)(x + 2)]":
            "Which factor cancels, and which zero of the denominator remains a vertical asymptote?",
          "12/(x + 2)": "Is the original expression defined at x = 4? What would a hole require?",
        },
        explanation:
          "Cancel x − 4 but keep 4 excluded. The reduced rule 12/(x + 2) gives height 12/6 = 2 at 4. Its denominator vanishes at −2. Its value approaches 0 at both ends.",
      },
      step: {
        prompt: "Find the hole and vertical asymptote of 15(x − 3)/[(x − 3)(x + 2)].",
        choices: [
          "Hole at (3, 0), asymptote x = −2",
          "Hole at (−2, −3), asymptote x = 3",
          "Hole at (3, 3), asymptote x = −2",
        ],
        answer: "Hole at (3, 3), asymptote x = −2",
        explanation:
          "The canceled factor excludes 3. Evaluate 15/(x + 2) at 3 to get the missing height 3. The remaining denominator gives a vertical asymptote at −2.",
      },
      retry: {
        prompt: "Find the hole and vertical asymptote of 8(x + 2)/[(x + 2)(x − 2)].",
        choices: [
          "Hole at (−2, 0), asymptote x = 2",
          "Hole at (−2, −2), asymptote x = 2",
          "Hole at (2, 2), asymptote x = −2",
        ],
        answer: "Hole at (−2, −2), asymptote x = 2",
        explanation:
          "Cancel x + 2 and keep −2 excluded. The missing height is 8/(−2 − 2) = −2. The reduced denominator x − 2 is zero at 2.",
      },
      confirmation: {
        prompt:
          "Which function has a hole at (5, 3), a vertical asymptote at x = −3 and a horizontal asymptote at y = 0?",
        choices: [
          "24(x − 5)/[(x − 5)(x + 3)]",
          "3(x − 5)/[(x − 5)(x + 3)]",
          "24(x + 5)/[(x + 5)(x + 3)]",
          "24(x − 5)/[(x − 5)(x − 3)]",
        ],
        answer: "24(x − 5)/[(x − 5)(x + 3)]",
        explanation:
          "Cancel x − 5 and keep 5 excluded. The reduced rule 24/(x + 3) approaches 24/8 = 3 near 5. Its denominator vanishes at −3 and its values approach zero at both ends.",
      },
      returnTask: {
        prompt:
          "Which function has a hole at (−1, 3), a vertical asymptote at x = 4 and a horizontal asymptote at y = 0?",
        choices: [
          "15(x + 1)/[(x + 1)(x − 4)]",
          "−15(x − 4)/[(x + 1)(x − 4)]",
          "−15(x + 1)/[(x + 1)(x − 4)]",
          "−15/(x − 4)",
        ],
        answer: "−15(x + 1)/[(x + 1)(x − 4)]",
        choiceChecks: {
          "15(x + 1)/[(x + 1)(x − 4)]":
            "What sign does 15/(−1 − 4) have? Does it match the required limiting height?",
          "−15(x − 4)/[(x + 1)(x − 4)]": "Which factor must cancel to give a hole at x = −1?",
          "−15/(x − 4)": "Does the denominator of this rule exclude x = −1?",
        },
        explanation:
          "Cancel x + 1 and keep −1 excluded. The reduced rule −15/(x − 4) gives the missing height −15/(−5) = 3. The vertical asymptote is x = 4. The rule approaches 0 at both ends.",
      },
    },
  ],
  "2.1": [
    {
      title: "Find the change for one index step",
      savedPracticePath: "prerequisites?pair=70-891",
      earlierLesson: "Integrated Math 1, Lesson 4.5",
      entry: {
        prompt:
          "An arithmetic sequence has A(2) = 22 and A(6) = 10. How much does the term change when the index increases by one? Include the sign.",
        choices: ["−12", "3", "−3", "−2.4"],
        answer: "−3",
        choiceChecks: {
          "−12": "Does 10 − 22 measure the change for one step or for all steps from 2 to 6?",
          "3": "As the index increases from 2 to 6, does the value rise or fall?",
          "−2.4": "Write the indices 2, 3, 4, 5 and 6. How many gaps separate them?",
        },
        choicePractice: { "−12": indexSteps, "−2.4": indexSteps },
        explanation:
          "The change is 10 − 22 = −12 over 6 − 2 = 4 steps. Each step adds −12 ÷ 4 = −3. Check the terms 22, 19, 16, 13 and 10.",
      },
      step: {
        prompt:
          "The consecutive terms of an arithmetic sequence are 9, 4 and −1. What is the common difference?",
        choices: ["−5", "5", "−10"],
        answer: "−5",
        explanation: "Subtract the earlier term from the next term. Both 4 − 9 and −1 − 4 give −5.",
      },
      retry: {
        prompt: "An arithmetic sequence starts −13, −6, 1. What number do you add at each step?",
        choices: ["−7", "14", "7"],
        answer: "7",
        explanation:
          "The terms increase. Subtract consecutive terms to get −6 − (−13) = 7 and 1 − (−6) = 7.",
      },
      returnTask: {
        prompt: "An arithmetic sequence has B(4) = −11 and B(7) = 1. Find the common difference.",
        choices: ["3", "4", "12", "−4"],
        answer: "4",
        choiceChecks: {
          "3": "From term 4 to term 7, how many times do you add the common difference?",
          "12": "How many equal changes add up to 1 − (−11)?",
          "−4": "Can a negative step take the value from −11 up to 1?",
        },
        choicePractice: { "3": indexSteps, "12": indexSteps },
        explanation:
          "The increase is 1 − (−11) = 12 over 7 − 4 = 3 steps. The common difference is 12 ÷ 3 = 4. Check that −11 + 3(4) = 1.",
      },
      confirmation: {
        prompt:
          "A sensor records a temperature each minute. The readings form an arithmetic sequence. At minute 5 the temperature is 8 °C. At minute 9 it is −2 °C. What is the signed change in °C per minute?",
        choices: ["−10", "−2.5", "2.5", "−2"],
        answer: "−2.5",
        explanation:
          "The temperature changes by −2 − 8 = −10 °C over 9 − 5 = 4 minutes. The signed change is −10 ÷ 4 = −2.5 °C per minute.",
      },
    },
  ],
  "2.6": [
    {
      title: "Comparing models with residuals",
      savedPracticePath: "prerequisites?pair=141-898",
      earlierLesson: "Integrated Math 1, Lesson 5.5",
      entry: {
        prompt:
          "At x = 0, 1, 2 the observed values are 3, 6, 11. Compare L(x) = 4x + 1 and Q(x) = x² + 2x + 4. Which model has the smaller maximum absolute error? Give its signed residuals in input order.",
        choices: ["Q with 1, 1, 1", "L with 2, 1, 2", "L with −2, −1, −2", "Q with −1, −1, −1"],
        answer: "Q with −1, −1, −1",
        choiceChecks: {
          "Q with 1, 1, 1":
            "At x = 0, subtract Q(0) from the observation. What sign does the residual have?",
          "L with 2, 1, 2":
            "Compare the largest absolute residual for L with the largest for Q. Which model stays closer?",
          "L with −2, −1, −2":
            "At x = 0, which is larger, the observation or L(0)? What sign should the residual have?",
        },
        choicePractice: { "L with 2, 1, 2": compareErrors },
        explanation:
          "Subtract each prediction from its observation. L gives residuals 2, 1, 2. Q gives −1, −1, −1. Q has the smaller maximum absolute error, 1 instead of 2. It overestimates each value by 1.",
      },
      step: {
        prompt:
          "A model predicts 25 visitors. The observed count is 22. What is the signed residual?",
        choices: ["−3", "3", "22"],
        answer: "−3",
        explanation:
          "The residual is the observation minus the prediction. Here 22 − 25 = −3. The model predicted too many visitors.",
      },
      retry: {
        prompt:
          "A model predicts a score of 68. The actual score is 72. What is the signed residual?",
        choices: ["−4", "68", "4"],
        answer: "4",
        explanation:
          "Subtract the predicted score from the actual score. The residual is 72 − 68 = 4.",
      },
      confirmation: {
        prompt:
          "At inputs 0, 1 and 2, the observations are 6, 9 and 16. Compare L(x) = 4x + 5 and Q(x) = 2x² + x + 5. Select the model with the smaller maximum absolute error and list its signed residuals in order.",
        choices: ["L with 1, 0, 3", "Q with −1, −1, −1", "L with −1, 0, −3", "Q with 1, 1, 1"],
        answer: "Q with 1, 1, 1",
        explanation:
          "Subtract predicted values from observations. L predicts 5, 9 and 13, giving residuals 1, 0 and 3. Q predicts 5, 8 and 15, giving 1, 1 and 1. The smaller maximum absolute error is 1.",
      },
      returnTask: {
        prompt:
          "At x = 0, 1, 2 the observations are 2, 7, 11. Compare L(x) = 4x + 3 and Q(x) = x² + 2x + 2. Which model has the smaller maximum absolute error? Give its signed residuals in input order.",
        choices: ["Q with 0, 2, 1", "L with −1, 0, 0", "L with 1, 0, 0", "Q with 0, −2, −1"],
        answer: "L with −1, 0, 0",
        choiceChecks: {
          "Q with 0, 2, 1":
            "Compare the error of Q at x = 1 with the largest absolute error of L. Which is smaller?",
          "L with 1, 0, 0":
            "What sign do you get when you subtract L(0) from the observed value 2?",
          "Q with 0, −2, −1":
            "At x = 1, how does the observation 7 compare with Q(1)? Which value comes first in the subtraction?",
        },
        choicePractice: { "Q with 0, 2, 1": compareErrors },
        explanation:
          "L predicts 3, 7, 11. Its residuals are −1, 0, 0. Q predicts 2, 5, 10. Its residuals are 0, 2, 1. The largest absolute errors are 1 for L and 2 for Q.",
      },
    },
    {
      title: "Fit the exponential model through two points",
      savedPracticePath: "prerequisites?pair=290-963",
      earlierLesson: "Integrated Math 1, Lesson 8.3",
      entry: {
        prompt:
          "Which exponential model f(x) = a·b^x with b > 0 passes through (2, 16) and (4, 64)?",
        choices: ["4^x", "4·2^x", "4·(−2)^x", "16·2^x"],
        answer: "4·2^x",
        choiceChecks: {
          "4^x": "How many input steps produce the output factor 64 ÷ 16?",
          "4·(−2)^x": "Both given inputs are even. Does a negative base meet the condition on b?",
          "16·2^x": "Is 16 the output at x = 0 or at x = 2?",
        },
        choicePractice: { "4·(−2)^x": positiveBase, "16·2^x": initialOutput },
        explanation:
          "The factor over two steps is 64 ÷ 16 = 4. Thus b² = 4 and the positive base is 2. Use 16 = a·2² to get a = 4. Check that 4·2⁴ = 64.",
      },
      step: {
        prompt:
          "An exponential model with a positive base gives 9 at x = 0 and 81 at x = 2. What is the factor for one input step?",
        choices: ["9", "3", "36"],
        answer: "3",
        explanation:
          "Two steps give a factor of 81 ÷ 9 = 9. Take the positive square root to get 3. The outputs are 9, 27 and 81.",
      },
      retry: {
        prompt:
          "An exponential model falls from 40 at x = 1 to 10 at x = 3. What positive factor applies at each unit step?",
        choices: ["1/2", "1/4", "2"],
        answer: "1/2",
        explanation:
          "The output ratio is 10 ÷ 40 = 1/4 for two steps. The positive square root is 1/2. The outputs are 40, 20 and 10.",
      },
      returnTask: {
        prompt: "Find the exponential model a·b^x with b > 0 through (2, 4) and (4, 1).",
        choices: ["4·(1/2)^x", "16·(−1/2)^x", "64·(1/4)^x", "16·(1/2)^x"],
        answer: "16·(1/2)^x",
        choiceChecks: {
          "4·(1/2)^x": "What output does this rule give when you substitute 2 for x?",
          "16·(−1/2)^x": "Which square root of 1/4 is a positive base?",
          "64·(1/4)^x": "Does the output shrink by a factor of 1/4 in one step or two steps?",
        },
        choicePractice: { "4·(1/2)^x": initialOutput, "16·(−1/2)^x": positiveBase },
        explanation:
          "Two steps give b² = 1/4. Take b = 1/2 because b is positive. Solve 4 = a·(1/2)² to get a = 16. At x = 4 the model gives 16·(1/2)⁴ = 1.",
      },
      confirmation: {
        prompt:
          "A culture has mass 15 mg at hour 1 and 405 mg at hour 4. Which exponential model gives its mass in milligrams at hour x? Use a positive base.",
        choices: ["15·3^x", "5·27^x", "5·3^x"],
        answer: "5·3^x",
        explanation:
          "The ratio 405 ÷ 15 = 27 spans three hours. The hourly factor is the positive cube root of 27, which is 3. The initial mass is 15 ÷ 3 = 5 mg. Check that 5·3⁴ = 405.",
      },
    },
  ],
  "2.7": [
    {
      title: "Composition and the time domain",
      savedPracticePath: "prerequisites?pair=780-899",
      earlierLesson: "Integrated Math 3, Lesson 4.1",
      entry: {
        prompt:
          "A square image has area A(t) = 49 − 5t square meters at t seconds. It shrinks from t = 0 until its area reaches zero. Include both endpoints. Which choice gives the side length, the time domain and the length at 8 s?",
        choices: [
          "√(49 − 5t), 0 ≤ t ≤ 9.8, 3 m",
          "√(49 − 5t), t ≥ 0, 3 m",
          "49 − 5√t, 0 ≤ t ≤ 9.8, (49 − 5√8) m",
          "√(49 − 5t), 0 ≤ t ≤ 9.8, 9 m",
        ],
        answer: "√(49 − 5t), 0 ≤ t ≤ 9.8, 3 m",
        choicePractice: {
          "49 − 5√t, 0 ≤ t ≤ 9.8, (49 − 5√8) m": compositionOrder,
          "√(49 − 5t), 0 ≤ t ≤ 9.8, 9 m": evaluateRoot,
        },
        choiceChecks: {
          "√(49 − 5t), t ≥ 0, 3 m":
            "What area does the rule give at t = 10? Can a square have that area?",
          "49 − 5√t, 0 ≤ t ≤ 9.8, (49 − 5√8) m":
            "Which quantity goes under the square root, the time or the whole area expression?",
          "√(49 − 5t), 0 ≤ t ≤ 9.8, 9 m":
            "At 8 seconds, does 9 measure the area in square meters or a side in meters?",
        },
        explanation:
          "Apply the square root to the area. The area stays nonnegative from t = 0 to t = 49/5 = 9.8. At 8 s the area is 9 m², so the side length is 3 m.",
      },
      step: {
        prompt: "Let g(x) = 2x − 6 and h(x) = √x. Find h(g(x)) and its real domain.",
        choices: ["2√x − 6, x ≥ 0", "√(2x − 6), x ≥ 3", "√(2x − 6), x ≤ 3", "√(2x − 6), x ≥ 0"],
        answer: "√(2x − 6), x ≥ 3",
        explanation:
          "Apply h to the whole output of g. For √(2x − 6) to be real, 2x − 6 must be at least 0. Thus x ≥ 3.",
      },
      retry: {
        prompt: "Let f(x) = 12 − 3x and g(x) = 1/√x. Find g(f(x)) and its real domain.",
        choices: [
          "1/√(12 − 3x), x ≥ 4",
          "12 − 3/√x, x > 0",
          "1/√(12 − 3x), x ≤ 4",
          "1/√(12 − 3x), x < 4",
        ],
        answer: "1/√(12 − 3x), x < 4",
        explanation:
          "Substitute 12 − 3x into g. The square root is in the denominator, so 12 − 3x > 0. Divide by −3 and reverse the inequality. Only x < 4 works. At 4 the denominator is zero.",
      },
      confirmation: {
        prompt:
          "A reading is R(t) = 54 − 6t for 0 ≤ t ≤ 11 seconds. A display uses D(r) = 18/√r. Give the rule for D(R(t)), its real time domain and its value at 3 seconds.",
        choices: [
          "18/√(54 − 6t), 0 ≤ t ≤ 9, 3",
          "18/√(54 − 6t), 0 ≤ t < 9, 3",
          "18/(54 − 6t), 0 ≤ t < 9, 0.5",
          "18/√(54 − 6t), 0 ≤ t ≤ 11, 3",
        ],
        answer: "18/√(54 − 6t), 0 ≤ t < 9, 3",
        explanation:
          "Substitute 54 − 6t under the square root. A square root in the denominator requires 54 − 6t > 0. With t ≥ 0, this gives 0 ≤ t < 9. At t = 3 the display reads 18/√36 = 3.",
      },
      returnTask: {
        prompt:
          "A sensor records S(t) = 40 − 4t for 0 ≤ t ≤ 12 seconds. Its display uses D(s) = 12/√s. Choose the rule for D(S(t)), the times when the display has a real value and its value at 6 seconds.",
        choices: [
          "12/√(40 − 4t), 0 ≤ t ≤ 10, 3",
          "12/√(40 − 4t), 0 ≤ t ≤ 12, 3",
          "12/√(40 − 4t), 0 ≤ t < 10, 3",
          "12/(40 − 4t), 0 ≤ t < 10, 0.75",
        ],
        answer: "12/√(40 − 4t), 0 ≤ t < 10, 3",
        choicePractice: {
          "12/(40 − 4t), 0 ≤ t < 10, 0.75": evaluateRoot,
        },
        choiceChecks: {
          "12/√(40 − 4t), 0 ≤ t ≤ 10, 3": "At t = 10, what is the denominator of the display rule?",
          "12/√(40 − 4t), 0 ≤ t ≤ 12, 3":
            "At t = 12, is the quantity under the square root nonnegative?",
          "12/(40 − 4t), 0 ≤ t < 10, 0.75":
            "Does the display divide 12 by the sensor value or by its square root?",
        },
        explanation:
          "Use the entire reading as the input to D. A square root in the denominator requires 40 − 4t > 0. Intersect t < 10 with the recording interval to get 0 ≤ t < 10. At 6 seconds the reading is 16. The display gives 12/√16 = 3.",
      },
    },
  ],
  "2.10": [
    {
      title: "The inverse graph of an exponential function",
      savedPracticePath: "prerequisites?pair=157-902",
      earlierLesson: "Integrated Math 1, Lesson 5.6",
      entry: {
        prompt:
          "Sketch y = 9ˣ. Reflect the points at x = −1, 0, 1 and 2 across y = x. Draw the inverse. Which choice gives the images of the points at x = 0 and x = 1, the inverse asymptote and the inverse domain?",
        choices: [
          "(0, 1) and (1, 9), x = 0, x > 0",
          "(1, 0) and (9, 1), y = 0, x > 0",
          "(1, 0) and (9, 1), x = 0, x > 0",
          "(1, 0) and (9, 1), x = 0, all real x",
        ],
        answer: "(1, 0) and (9, 1), x = 0, x > 0",
        choicePractice: {
          "(1, 0) and (9, 1), x = 0, all real x": inverseDomain,
        },
        choiceChecks: {
          "(0, 1) and (1, 9), x = 0, x > 0":
            "Reflect (0, 1) across y = x. Which coordinate becomes the new input?",
          "(1, 0) and (9, 1), y = 0, x > 0":
            "What happens to the horizontal line y = 0 when you reflect it across y = x?",
          "(1, 0) and (9, 1), x = 0, all real x":
            "Could x = −1 be an inverse input? Can 9 raised to a real power equal −1?",
        },
        explanation:
          "Exchange the coordinates. The point (0, 1) becomes (1, 0). The four reflected points in order are (1/9, −1), (1, 0), (9, 1) and (81, 2). The asymptote y = 0 becomes x = 0. All exponential outputs are positive, so the inverse has domain x > 0. Its graph is increasing and concave down.",
      },
      step: {
        prompt: "Reflect the point (−1, 6) and the line y = 4 across y = x. What are their images?",
        choices: ["(6, −1), x = 4", "(6, −1), y = 4", "(1, −6), x = −4"],
        answer: "(6, −1), x = 4",
        explanation:
          "Exchange x and y. The point becomes (6, −1). All points on y = 4 now have x = 4.",
      },
      retry: {
        prompt: "What are the reflections of (0, −3) and y = −5 across the line y = x?",
        choices: ["(−3, 0), y = −5", "(−3, 0), x = −5", "(3, 0), x = 5"],
        answer: "(−3, 0), x = −5",
        explanation:
          "Switch the coordinates to get (−3, 0). The fixed output −5 becomes a fixed input, so the line becomes x = −5.",
      },
      confirmation: {
        prompt:
          "Sketch y = 6ˣ. Reflect the points at x = −1, 0, 1 and 2 across y = x. Draw the inverse. Give the reflected points for x = 0 and x = 1 of the original function, the inverse asymptote and the inverse domain.",
        choices: [
          "(0, 1) and (1, 6), y = 0, all real x",
          "(1, 0) and (6, 1), y = 0, x > 0",
          "(1, 0) and (6, 1), x = 0, x > 0",
          "(1, 0) and (6, 1), x = 0, all real x",
        ],
        answer: "(1, 0) and (6, 1), x = 0, x > 0",
        explanation:
          "Swap each pair of coordinates. The reflected points are (1/6, −1), (1, 0), (6, 1) and (36, 2). The horizontal asymptote y = 0 becomes x = 0. The original positive range gives the inverse domain x > 0.",
      },
      returnTask: {
        prompt:
          "Sketch y = 10ˣ. Reflect the points at x = −1, 0, 1 and 2 across y = x. Draw the inverse. Which choice gives the images of the points at x = 0 and x = 1, the inverse asymptote and the inverse domain?",
        choices: [
          "(0, 1) and (1, 10), x = 0, x > 0",
          "(1, 0) and (10, 1), x = 0, x > 0",
          "(1, 0) and (10, 1), y = 0, x > 0",
          "(1, 0) and (10, 1), x = 0, all real x",
        ],
        answer: "(1, 0) and (10, 1), x = 0, x > 0",
        choicePractice: {
          "(1, 0) and (10, 1), x = 0, all real x": inverseDomain,
        },
        choiceChecks: {
          "(0, 1) and (1, 10), x = 0, x > 0":
            "After reflection, which coordinate of (1, 10) gives the new horizontal position?",
          "(1, 0) and (10, 1), y = 0, x > 0":
            "Reflect two points on the line y = 0. Which coordinate stays constant after reflection?",
          "(1, 0) and (10, 1), x = 0, all real x":
            "Which outputs of the original exponential become possible inputs of the inverse?",
        },
        explanation:
          "Exchange the coordinates. The point (0, 1) becomes (1, 0). The four reflected points in order are (1/10, −1), (1, 0), (10, 1) and (100, 2). The asymptote y = 0 becomes x = 0. All exponential outputs are positive, so the inverse has domain x > 0. Its graph is increasing and concave down.",
      },
    },
  ],
  "3.8": [
    {
      title: "Branches of a transformed tangent graph",
      savedPracticePath: "prerequisites?pair=942-919",
      earlierLesson: "Integrated Math 3, Lesson 9.2",
      entry: {
        prompt:
          "Use unit circle coordinates to sketch the branch of y = 2 tan(5θ/2) + 1 through θ = 0. Mark the outputs at θ = −π/10, 0 and π/10. Which choice gives those outputs in order, the direction, the two bounding asymptotes and the least positive period?",
        choices: [
          "−1, 1, 3. Increasing. Asymptotes ±π/2. Period π.",
          "−1, 1, 3. Increasing. Asymptotes ±π/5. Period 2π/5.",
          "3, 1, −1. Decreasing. Asymptotes ±π/5. Period 2π/5.",
          "−2, 0, 2. Increasing. Asymptotes ±π/5. Period 2π/5.",
        ],
        answer: "−1, 1, 3. Increasing. Asymptotes ±π/5. Period 2π/5.",
        choicePractice: {
          "−1, 1, 3. Increasing. Asymptotes ±π/2. Period π.": tangentScale,
          "−2, 0, 2. Increasing. Asymptotes ±π/5. Period 2π/5.": transformOutput,
        },
        choiceChecks: {
          "−1, 1, 3. Increasing. Asymptotes ±π/2. Period π.":
            "At which values of θ does the inner angle 5θ/2 first reach a vertical ray on either side of zero?",
          "3, 1, −1. Decreasing. Asymptotes ±π/5. Period 2π/5.":
            "Compare the unit circle slopes at inner angles −π/4 and π/4. Does multiplying by 2 reverse their order?",
          "−2, 0, 2. Increasing. Asymptotes ±π/5. Period 2π/5.":
            "At θ = 0, what effect does the final +1 have on the output?",
        },
        explanation:
          "The angles 5θ/2 are −π/4, 0 and π/4. Divide the vertical coordinate by the horizontal coordinate. The slopes are −1, 0 and 1. Double each slope and add 1. The branch increases through (0, 1). At angles ±π/2 the horizontal coordinate is zero, so y/x is undefined. Solve 5θ/2 = ±π/2 to get θ = ±π/5. A half turn repeats the slopes after a change of 2π/5 in θ.",
      },
      step: {
        prompt:
          "Two angles have terminal rays through (−6, 3) and (0, 5), respectively. What are their tangent values in that order?",
        choices: ["−2 and 0", "1/2 and undefined", "−1/2 and undefined", "−1/2 and 0"],
        answer: "−1/2 and undefined",
        explanation:
          "Tangent is the slope y/x. The first ray gives 3/(−6) = −1/2. On the vertical ray the horizontal coordinate is zero, so 5/0 is undefined. Review Examples 3 and 4 in Integrated Math 3, Lesson 9.2 for these two cases.",
      },
      retry: {
        prompt:
          "One terminal ray passes through (2, −8). A second passes through (0, −11). Find the two tangent values in order.",
        choices: ["−4 and 0", "−1/4 and undefined", "4 and undefined", "−4 and undefined"],
        answer: "−4 and undefined",
        explanation:
          "Divide y by x. The first tangent is −8/2 = −4. The second ray is vertical, so its tangent is undefined.",
      },
      confirmation: {
        prompt:
          "Use the unit circle to sketch the branch of y = 3 tan(3θ) − 2 through θ = 0. Give the outputs at −π/12, 0 and π/12 in order, the direction, the bounding asymptotes and the least positive period.",
        choices: [
          "−5, −2, 1. Increasing. Asymptotes ±π/6. Period π/3.",
          "−3, 0, 3. Increasing. Asymptotes ±π/6. Period π/3.",
          "−5, −2, 1. Increasing. Asymptotes ±π/2. Period π.",
          "1, −2, −5. Decreasing. Asymptotes ±π/6. Period π/3.",
        ],
        answer: "−5, −2, 1. Increasing. Asymptotes ±π/6. Period π/3.",
        explanation:
          "At inner angles −π/4, 0 and π/4 the unit circle ratios y/x are −1, 0 and 1. Multiply by 3 and subtract 2 to get −5, −2 and 1. The branch rises. At 3θ = ±π/2 the ratio y/x is undefined, giving θ = ±π/6. The period is π/3.",
      },
      returnTask: {
        prompt:
          "Use the unit circle to sketch the branch of y = −tan(θ/5) − 2 through θ = 0. Mark the outputs at θ = −5π/4, 0 and 5π/4. Which choice gives those outputs in order, the direction, the two bounding asymptotes and the least positive period?",
        choices: [
          "−3, −2, −1. Increasing. Asymptotes ±5π/2. Period 5π.",
          "−1, −2, −3. Decreasing. Asymptotes ±5π. Period 10π.",
          "3, 2, 1. Decreasing. Asymptotes ±5π/2. Period 5π.",
          "−1, −2, −3. Decreasing. Asymptotes ±5π/2. Period 5π.",
        ],
        answer: "−1, −2, −3. Decreasing. Asymptotes ±5π/2. Period 5π.",
        choicePractice: {
          "−1, −2, −3. Decreasing. Asymptotes ±5π. Period 10π.": tangentScale,
          "3, 2, 1. Decreasing. Asymptotes ±5π/2. Period 5π.": transformOutput,
          "−3, −2, −1. Increasing. Asymptotes ±5π/2. Period 5π.": transformOutput,
        },
        choiceChecks: {
          "−3, −2, −1. Increasing. Asymptotes ±5π/2. Period 5π.":
            "How does the minus sign before tangent affect the order of the three outputs?",
          "−1, −2, −3. Decreasing. Asymptotes ±5π. Period 10π.":
            "Which two values of θ nearest zero make cos(θ/5) vanish? How far apart are they?",
          "3, 2, 1. Decreasing. Asymptotes ±5π/2. Period 5π.":
            "At θ = 0, which term remains after you evaluate the tangent?",
        },
        explanation:
          "The angles θ/5 are −π/4, 0 and π/4. The unit circle slopes y/x are −1, 0 and 1. Reverse each sign and subtract 2. The branch decreases through (0, −2). At angles ±π/2 the ray is vertical, so y/x is undefined. Solve θ/5 = ±π/2 to get θ = ±5π/2. Each half turn in the argument takes 5π radians in θ.",
      },
    },
  ],
  "4.3": [
    {
      title: "Parametric rates and secant slope",
      savedPracticePath: "prerequisites?pair=52-929",
      earlierLesson: "Integrated Math 1, Lesson 4.2",
      entry: {
        prompt:
          "A particle has x(t) = (t − 4)² and y(t) = 2t + 1 in meters. From 2 s to 6 s, find the average horizontal and vertical rates in m/s, then the slope through the two positions.",
        choices: ["0, 2, 0", "0, 8, undefined", "0, 2, undefined", "2, 0, 0"],
        answer: "0, 2, undefined",
        choicePractice: {
          "0, 8, undefined": ratePerSecond,
        },
        choiceChecks: {
          "0, 2, 0":
            "If the two x-coordinates agree, what happens to the denominator of the secant slope?",
          "0, 8, undefined": "Is 8 the vertical change over four seconds or the change per second?",
          "2, 0, 0": "Compare x(2) with x(6). Which entry should record the horizontal rate?",
        },
        explanation:
          "The positions are (4, 5) and (4, 13). In 4 s the average rates are 0/4 = 0 m/s and 8/4 = 2 m/s. The secant is vertical, so its slope is undefined.",
      },
      step: {
        prompt: "What is the slope of the line through (−3, 1) and (−3, 7)?",
        choices: ["Undefined", "0", "6", "−6"],
        answer: "Undefined",
        explanation:
          "The vertical change is 6. The horizontal change is 0. The slope would be 6/0, which is undefined.",
      },
      retry: {
        prompt:
          "One line passes through (1, 7) and (4, 1). Another passes through (6, 2) and (6, −4). Find their slopes in order.",
        choices: ["2 and undefined", "−2 and undefined", "−2 and 0", "−1/2 and 0"],
        answer: "−2 and undefined",
        explanation:
          "The first slope is (1 − 7)/(4 − 1) = −6/3 = −2. The second line is vertical. Its horizontal change is 0, so the slope is undefined.",
      },
      confirmation: {
        prompt:
          "A particle has x(t) = t² − 8t + 3 and y(t) = 4t + 5 in meters. From t = 1 to t = 5 seconds, find the average horizontal and vertical rates in m/s, then the secant slope.",
        choices: ["−8, 16, −2", "−2, 4, −2", "−2, 4, −1/2"],
        answer: "−2, 4, −2",
        explanation:
          "The positions are (−4, 9) and (−12, 25). Divide the changes −8 and 16 by 4 seconds to get −2 and 4 m/s. Divide the vertical change by the horizontal change to get 16/(−8) = −2.",
      },
      returnTask: {
        prompt:
          "A moving point has x(t) = t² − 3t and y(t) = 10 − 9t in meters. From 2 s to 4 s, find the average horizontal and vertical rates in m/s, then the slope through the two positions.",
        choices: ["6, −18, −3", "3, −9, −1/3", "3, −9, −3", "3, 9, 3"],
        answer: "3, −9, −3",
        choicePractice: {
          "6, −18, −3": ratePerSecond,
          "3, −9, −1/3": secantSlope,
        },
        choiceChecks: {
          "6, −18, −3":
            "How long does the motion from t = 2 to t = 4 take? How does that affect each rate?",
          "3, −9, −1/3":
            "For a graph of y against x, which change belongs in the numerator of the slope?",
          "3, 9, 3": "What is the sign of y(4) − y(2) for y(t) = 10 − 9t?",
        },
        explanation:
          "The positions are (−2, −8) and (4, −26). Divide each change by 2 s. The rates are 6/2 = 3 m/s and −18/2 = −9 m/s. The slope is −18/6 = −3.",
      },
    },
    // 860 → 929
    {
      title: "Compare coordinate changes per second with slope",
      savedPracticePath: "prerequisites?pair=860-929",
      earlierLesson: "AP Precalculus, Topic 1.2",
      entry: {
        prompt:
          "A point has coordinates x(t) = t² − 9t and y(t) = 6t + 2 in meters. From t = 2 to t = 4 seconds, find the average x and y rates in m/s and then the secant slope.",
        choices: ["−6, 12, −2", "−3, 6, −1/2", "−3, 6, −2", "3, 6, 2"],
        answer: "−3, 6, −2",
        choicePractice: {
          "−3, 6, −1/2": secantSlope,
        },
        choiceChecks: {
          "−6, 12, −2":
            "Do −6 and 12 measure total changes or changes per second over this interval?",
          "−3, 6, −1/2":
            "A slope measures vertical change per horizontal unit. Which rate should divide the other?",
          "3, 6, 2": "Compare x(2) and x(4) for x(t) = t² − 9t. Which position is farther left?",
        },
        explanation:
          "The point moves from (−14, 14) to (−20, 26). Divide each change by 2 seconds. The horizontal rate is −3 m/s and the vertical rate is 6 m/s. The secant slope is 12/(−6) = −2.",
      },
      step: {
        prompt:
          "A plant is 9 cm tall on day 2 and 44 cm tall on day 7. What does its average rate of change in height represent?",
        choices: ["A gain of 7 cm per day", "A gain of 35 cm per day", "A loss of 7 cm per day"],
        answer: "A gain of 7 cm per day",
        explanation:
          "Height increases by 44 − 9 = 35 cm over 7 − 2 = 5 days. The plant gains an average of 35/5 = 7 cm per day.",
      },
      retry: {
        prompt:
          "A balloon is 32 m above the ground at 6 seconds and 14 m above it at 15 seconds. Interpret the average rate of change in height.",
        choices: [
          "A loss of 18 m per second",
          "A loss of 2 m per second",
          "A gain of 2 m per second",
        ],
        answer: "A loss of 2 m per second",
        explanation:
          "The change is 14 − 32 = −18 m in 15 − 6 = 9 seconds. The average rate is −18/9 = −2 m per second. The balloon ends lower.",
      },
      confirmation: {
        prompt:
          "A point has x(t) = (t − 6)² and y(t) = 7t − 3 in meters. From 4 to 8 seconds, give its average x and y rates in m/s, then the slope between its positions.",
        choices: ["0, 7, 0", "0, 28, undefined", "0, 7, undefined"],
        answer: "0, 7, undefined",
        explanation:
          "The positions are (4, 25) and (4, 53). The rates are 0/4 = 0 and 28/4 = 7. The secant is vertical. Its slope 28/0 is undefined.",
      },
      returnTask: {
        prompt:
          "A particle has x(t) = t² − 10t and y(t) = 50 − 5t in meters. From 3 to 7 seconds, give its average horizontal and vertical rates in m/s and then its secant slope.",
        choices: ["0, −5, 0", "0, −20, undefined", "−5, 0, 0", "0, −5, undefined"],
        answer: "0, −5, undefined",
        choicePractice: {
          "0, −5, 0": verticalSecant,
        },
        choiceChecks: {
          "0, −5, 0":
            "When the x-coordinates agree but the y-coordinates differ, what kind of secant joins the points?",
          "0, −20, undefined": "How many seconds does the vertical change of −20 meters cover?",
          "−5, 0, 0": "Compare x(3) with x(7). Which position change gives the horizontal rate?",
        },
        explanation:
          "The endpoints are (−21, 35) and (−21, 15). The average rates are 0/4 = 0 m/s and −20/4 = −5 m/s. The endpoints are distinct and have the same x-coordinate. The vertical secant has undefined slope.",
      },
    },
  ],
  "2.13": [
    {
      title: "Invert a shifted logarithm or exponential function",
      savedPracticePath: "lesson/2.13/checks/904",
      earlierLesson: "Integrated Math 3, Lesson 6.1",
      entry: {
        prompt: "Let f(x) = 1 + log₂(x + 3). Which rule and domain describe its inverse?",
        choices: [
          "2^(x + 1) − 3, all real x",
          "2^(x − 1) − 3, all real x",
          "2^(x − 1) + 3, x > −3",
          "2^(x − 1) − 3, x > −3",
        ],
        answer: "2^(x − 1) − 3, all real x",
        choiceChecks: {
          "2^(x + 1) − 3, all real x":
            "After swapping x and y, how do you undo the 1 added outside the logarithm?",
          "2^(x − 1) + 3, x > −3": "Once you isolate y + 3, which operation leaves y alone?",
          "2^(x − 1) − 3, x > −3":
            "Does the inverse domain come from the original inputs or the original outputs?",
        },
        explanation:
          "Exchange x and y. Convert x − 1 = log₂(y + 3) to 2^(x − 1) = y + 3. Subtract 3. The inverse accepts every real input and has range y > −3.",
      },
      step: {
        prompt: "Which exponential equation is equivalent to log₅(125) = 3?",
        choices: ["3⁵ = 125", "125³ = 5", "5³ = 125"],
        answer: "5³ = 125",
        explanation:
          "The logarithm is the exponent. Raise the base 5 to the third power to get 125.",
      },
      retry: {
        prompt: "Which logarithmic equation restates 4^(−2) = 1/16?",
        choices: ["log₄(1/16) = −2", "log₄(16) = −2", "log₄(−2) = 1/16"],
        answer: "log₄(1/16) = −2",
        explanation:
          "The argument is the positive result 1/16. The exponent −2 is the value of the logarithm to base 4.",
      },
      confirmation: {
        prompt: "Let h(x) = log₄(x − 5) − 3. Which rule and domain describe its inverse?",
        choices: [
          "4^(x + 3) + 5, all real x",
          "4^(x − 3) + 5, all real x",
          "4^(x + 3) + 5, x > 5",
          "4^(x + 3) − 5, all real x",
        ],
        answer: "4^(x + 3) + 5, all real x",
        explanation:
          "Swap variables to get x = log₄(y − 5) − 3. Then y − 5 = 4^(x + 3). Add 5. The exponential accepts every real input. The restriction x > 5 belongs to the original function.",
      },
      returnTask: {
        prompt: "Let g(x) = 3^(x − 4) − 2. Which rule and domain describe its inverse?",
        choices: ["log₃(x − 2) − 4, x > 2", "log₃(x + 2) − 4, x > −2", "log₃(x + 2) + 4, x > −2"],
        answer: "log₃(x + 2) + 4, x > −2",
        choiceChecks: {
          "log₃(x − 2) − 4, x > 2":
            "When you exchange x and y, what operation first isolates the power of 3?",
          "log₃(x + 2) − 4, x > −2":
            "After taking the logarithm, which operation undoes the subtraction in y − 4?",
        },
        explanation:
          "Exchange x and y to get x + 2 = 3^(y − 4). Take the logarithm to base 3. Add 4 to obtain y = log₃(x + 2) + 4. The input must exceed −2. The range is all real numbers.",
      },
    },
  ],
  "4.14": [
    {
      title: "Check whether a past state is possible and unique",
      savedPracticePath: "prerequisites?pair=937-968",
      earlierLesson: "AP Precalculus, Topic 4.10",
      entry: {
        prompt:
          "A transition multiplies a column of two nonnegative counts by [[0.5, 0.5], [0.5, 0.5]]. Today the counts are (12, 12). How many past states can give this result in one step?",
        choices: ["Exactly one", "No feasible state", "More than one"],
        answer: "More than one",
        choiceChecks: {
          "Exactly one":
            "Move one count from the first group to the second. How does each row of the product change?",
          "No feasible state":
            "Try equal past counts. What value of a makes half of a plus half of a equal 12?",
        },
        explanation:
          "Both rows give half the total. Any pair of nonnegative counts with sum 24 works. For example, both (24, 0) and (10, 14) give (12, 12). The matrix is singular.",
      },
      step: {
        prompt:
          "Multiply [[1, 0.5], [0, 0.5]] by the column with entries (8, 12). What are the new entries?",
        choices: ["(14, 6)", "(8, 6)", "(6, 14)"],
        answer: "(14, 6)",
        explanation:
          "Multiply each row by the column. The first entry is 8 + 0.5 × 12 = 14. The second is 0.5 × 12 = 6.",
      },
      retry: {
        prompt:
          "The next state is [[0.5, 0.25], [0.5, 0.75]] times the current column (16, 8). Which pair gives the next state?",
        choices: ["(8, 16)", "(14, 10)", "(10, 14)"],
        answer: "(10, 14)",
        explanation:
          "The first row gives 8 + 2 = 10. The second row gives 8 + 6 = 14. The total remains 24.",
      },
      confirmation: {
        prompt:
          "A transition multiplies a column of nonnegative counts by [[0.75, 0], [0.25, 1]]. Today the counts are (9, 11). Which past state could give these counts in one step?",
        choices: ["(9, 11)", "(8, 12)", "No feasible state", "(12, 8)"],
        answer: "(12, 8)",
        explanation:
          "Let the earlier state be (a, b). The first row gives 0.75a = 9, so a = 12. The second row gives 3 + b = 11, so b = 8. Both counts are nonnegative. Each equation determines one count uniquely.",
      },
      returnTask: {
        prompt:
          "A transition multiplies a column of nonnegative counts by [[1, 0.5], [0, 0.5]]. Today the counts are (3, 7). Which past state could give this result in one step?",
        choices: ["(−4, 14)", "(4, 6)", "No feasible state", "(3, 7)"],
        answer: "No feasible state",
        choicePractice: {
          "(−4, 14)": feasibleCounts,
        },
        choiceChecks: {
          "(−4, 14)": "Can the first entry be negative when both entries represent counts?",
          "(4, 6)": "Apply the second row to (4, 6). Does the result match the second count today?",
          "(3, 7)": "Would applying the transition to today’s pair leave both entries unchanged?",
        },
        explanation:
          "The second count must have been 14. The first count must then have been 3 − 7 = −4. This unique algebraic solution would require a negative count. No past state is feasible.",
      },
    },
  ],
  "3.3": [
    // 911 → 913
    {
      title: "Find exact values from a reference triangle",
      savedPracticePath: "lesson/3.2/checks/911?from=913",
      earlierLesson: "AP Precalculus, Topic 3.2",
      entry: {
        prompt:
          "Bisect an equilateral triangle of side 2 with an altitude. Use the resulting right triangle to find the unit circle point at π/3. Reflect across the y-axis. What are the sine, cosine and tangent at 2π/3, in that order?",
        choices: ["−√3/2, 1/2, −√3", "√3/2, −1/2, −√3", "1/2, −√3/2, −√3/3", "√3/2, −1/2, √3"],
        answer: "√3/2, −1/2, −√3",
        choiceChecks: {
          "−√3/2, 1/2, −√3":
            "When you reflect a point across the y-axis, which coordinate changes sign?",
          "1/2, −√3/2, −√3/3":
            "In the bisected triangle, which leg gives the vertical coordinate at π/3?",
          "√3/2, −1/2, √3":
            "If sine and cosine have opposite signs, what sign does their quotient have?",
        },
        explanation:
          "The half base is 1 and the altitude is √(4 − 1) = √3. Divide both by the hypotenuse 2. Reflection changes (1/2, √3/2) to (−1/2, √3/2). Use y for sine, x for cosine and y/x = −√3 for tangent.",
      },
      step: {
        prompt:
          "The terminal ray of an angle meets the unit circle at (3/5, −4/5). Find its sine, cosine and tangent in that order.",
        choices: ["3/5, −4/5, −3/4", "−4/5, 3/5, −3/4", "−4/5, 3/5, −4/3"],
        answer: "−4/5, 3/5, −4/3",
        explanation:
          "Sine is the y-coordinate −4/5. Cosine is the x-coordinate 3/5. Divide y by x to get (−4/5)/(3/5) = −4/3.",
      },
      retry: {
        prompt:
          "At the unit circle point (0, 1), which list gives sine, cosine and tangent in that order?",
        choices: ["1, 0, undefined", "0, 1, 0", "1, 0, 0"],
        answer: "1, 0, undefined",
        explanation: "Sine is 1 and cosine is 0. Tangent is y/x. Division by zero is undefined.",
      },
      confirmation: {
        prompt:
          "Bisect an equilateral triangle of side 2 with an altitude to find the unit circle point at π/6. Reflect across the x-axis. Give the sine, cosine and tangent at 11π/6, in that order.",
        choices: ["1/2, √3/2, √3/3", "−1/2, √3/2, −√3/3", "√3/2, −1/2, −√3", "−1/2, √3/2, −√3"],
        answer: "−1/2, √3/2, −√3/3",
        explanation:
          "The triangle has legs 1 and √3 and hypotenuse 2. Reflection sends (√3/2, 1/2) to (√3/2, −1/2). Read sine from y and cosine from x. The tangent is y/x = −1/√3 = −√3/3.",
      },
      returnTask: {
        prompt:
          "Use an isosceles right triangle with hypotenuse 1 to locate the point at π/4. Rotate it half a turn about the origin. Give the sine, cosine and tangent at 5π/4, in that order.",
        choices: ["√2/2, √2/2, 1", "−√2/2, −√2/2, −1", "−√2/2, √2/2, −1", "−√2/2, −√2/2, 1"],
        answer: "−√2/2, −√2/2, 1",
        choiceChecks: {
          "√2/2, √2/2, 1": "How does a half turn change the signs of the two coordinates at π/4?",
          "−√2/2, −√2/2, −1": "What sign does y/x have when both coordinates are negative?",
          "−√2/2, √2/2, −1":
            "After the half turn, is the point to the left or to the right of the y-axis?",
        },
        explanation:
          "For equal legs of length a, 2a² = 1, so a = √2/2. A half turn makes both coordinates negative. Sine and cosine are each −√2/2. Their quotient is 1.",
      },
    },
  ],
  "3.13": [
    {
      title: "Change the radius sign without moving the point",
      earlierLesson: "AP Precalculus, Topic 3.3",
      entry: {
        prompt:
          "Use a negative radius to represent the same point as (5, π/3). Which polar pair works?",
        choices: ["(−5, π/3)", "(−5, 4π/3)", "(−5, 5π/3)"],
        answer: "(−5, 4π/3)",
        explanation:
          "A negative radius reverses the ray. Add π to π/3 to reverse the ray a second time and keep the same point.",
        choiceChecks: {
          "(−5, π/3)": "If only the sign changes, which way does the point move?",
          "(−5, 5π/3)": "Does reflecting across the horizontal axis reverse both coordinates?",
        },
      },
      step: {
        prompt:
          "The vector (3, −4) turns through π about the origin. What are its new rectangular coordinates?",
        choices: ["(3, 4)", "(−3, −4)", "(−3, 4)"],
        answer: "(−3, 4)",
        explanation: "A half turn changes both signs. The opposite vector is (−3, 4).",
      },
      retry: {
        prompt: "Where does a half turn about the origin send (−2, 7)?",
        choices: ["(2, −7)", "(−2, −7)", "(2, 7)"],
        answer: "(2, −7)",
        explanation: "Reverse both coordinates. Negate −2 to get 2 and negate 7 to get −7.",
      },
      returnTask: {
        prompt: "Write (−7, −π/4) with positive radius and angle in [0, 2π).",
        choices: ["(7, 7π/4)", "(7, π/4)", "(7, 3π/4)"],
        answer: "(7, 3π/4)",
        choiceChecks: {
          "(7, 7π/4)": "Does a full turn compensate for a change in the radius sign?",
          "(7, π/4)": "Does the opposite of a ray in quadrant IV lie in quadrant I or II?",
        },
        explanation:
          "The new radius is 7. Add π to −π/4 to get 3π/4. This is the opposite direction in quadrant II.",
      },
      confirmation: {
        prompt:
          "For the point (8, 7π/6), choose a polar pair with negative radius and angle in [0, 2π).",
        choices: ["(−8, π/6)", "(−8, 7π/6)", "(−8, 5π/6)"],
        answer: "(−8, π/6)",
        explanation:
          "Subtract π from 7π/6. The new ray at π/6 points into quadrant I. A negative radius puts the point back in quadrant III.",
      },
    },
    {
      title: "Find the modulus and argument of a complex number",
      earlierLesson: "AP Precalculus, Topic 3.3",
      entry: {
        prompt:
          "Write −3√3 + 3i as r(cos θ + i sin θ). Choose r > 0 and θ in [0, 2π), in that order.",
        choices: ["6, π/6", "36, 5π/6", "6, 5π/6"],
        answer: "6, 5π/6",
        choiceChecks: {
          "6, π/6": "Which quadrant has a negative real part and a positive imaginary part?",
          "36, 5π/6": "Does the sum of the squares give the distance or its square?",
        },
        choicePractice: { "36, 5π/6": modulus },
        explanation:
          "The modulus is √(27 + 9) = 6. Divide the coordinates by 6. The unit point (−√3/2, 1/2) has angle 5π/6.",
      },
      step: {
        prompt: "Which angle in [0, 2π) gives the unit point (−1/2, √3/2)?",
        choices: ["π/3", "2π/3", "4π/3"],
        answer: "2π/3",
        explanation:
          "The reference angle is π/3. The point lies in quadrant II, so subtract π/3 from π.",
      },
      retry: {
        prompt: "Which angle in [0, 2π) gives the unit point (√2/2, −√2/2)?",
        choices: ["7π/4", "π/4", "5π/4"],
        answer: "7π/4",
        explanation:
          "The point lies in quadrant IV. Subtract the reference angle π/4 from 2π to get 7π/4.",
      },
      returnTask: {
        prompt: "Find the positive modulus and the argument in [0, 2π) of −5√3 − 5i.",
        choices: ["10, 7π/6", "10, 5π/6", "100, 7π/6"],
        answer: "10, 7π/6",
        choiceChecks: {
          "10, 5π/6": "Is the imaginary part above or below zero?",
          "100, 7π/6": "What step converts a squared distance into a distance?",
        },
        choicePractice: { "100, 7π/6": modulus },
        explanation:
          "The distance is √(75 + 25) = 10. Both coordinates are negative. Add π/6 to π to reach the point in quadrant III.",
      },
      confirmation: {
        prompt: "Write 6(cos(2π/3) + i sin(2π/3)) in rectangular form.",
        choices: ["3 + 3√3i", "−3 + 3√3i", "−3√3 + 3i"],
        answer: "−3 + 3√3i",
        explanation:
          "Multiply the cosine −1/2 and the sine √3/2 by 6. The real part is −3 and the imaginary part is 3√3.",
      },
    },
  ],
  "3.15": [
    // 860 → 926
    {
      title: "Compare signed radial change and change in distance",
      savedPracticePath: "prerequisites?pair=860-926",
      earlierLesson: "AP Precalculus, Topic 1.2",
      entry: {
        prompt:
          "For r(θ) = 1 + 3 cos(2θ), use θ from 0 to π/2. Find the average rates of change per radian of r and of distance from the pole, in that order.",
        choices: ["−4/π and −12/π", "−12/π and −4/π", "−12/π and −12/π", "−6 and −2"],
        answer: "−12/π and −4/π",
        choicePractice: {
          "−4/π and −12/π": polarDistance,
          "−12/π and −12/π": polarDistance,
        },
        choiceChecks: {
          "−4/π and −12/π":
            "Which rate uses the signed endpoint value of r at π/2, and which uses its magnitude?",
          "−12/π and −12/π":
            "At θ = π/2, does a negative radius give a negative distance from the pole?",
          "−6 and −2": "What angle change in radians should divide each total change?",
        },
        explanation:
          "The cosine changes from 1 to −1 at the endpoints. The signed radius goes from 4 to −2. Distance is |r|, so it goes from 4 to 2. Divide −6 and −2 by π/2 to get −12/π and −4/π per radian.",
      },
      step: {
        prompt:
          "A reservoir contains 46 L at minute 4 and 25 L at minute 11. What does the average rate of change mean for this interval?",
        choices: [
          "A loss of 21 L per minute",
          "A gain of 3 L per minute",
          "A loss of 3 L per minute",
        ],
        answer: "A loss of 3 L per minute",
        explanation:
          "The volume changes by 25 − 46 = −21 L. The interval lasts 11 − 4 = 7 minutes. The rate is −21/7 = −3 L per minute. The reservoir loses 3 L per minute on average.",
      },
      retry: {
        prompt:
          "A lift moves from a height of −7 m at 3 seconds to 23 m at 9 seconds. Interpret its average rate of change in height.",
        choices: [
          "A gain of 5 m per second",
          "A gain of 30 m per second",
          "A loss of 5 m per second",
        ],
        answer: "A gain of 5 m per second",
        explanation:
          "The change in height is 23 − (−7) = 30 m. The elapsed time is 9 − 3 = 6 seconds. The rate is 30/6 = 5 m per second. The lift ends higher.",
      },
      confirmation: {
        prompt:
          "For r(θ) = −2 + 5 cos θ, the angle increases from 0 to π. Find the average changes per radian of signed radius and distance from the pole, in that order.",
        choices: ["−10/π and −10/π", "4/π and −10/π", "−10/π and 4/π"],
        answer: "−10/π and 4/π",
        explanation:
          "The radius changes from 3 to −7. Its change is −10. Distance is |r|, so it changes from 3 to 7, a gain of 4. Divide each change by π radians.",
      },
      returnTask: {
        prompt:
          "For r(θ) = 3 − 4 cos θ, the angle increases from 0 to π/2. Which pair gives the average changes in signed radius and distance from the pole per radian, respectively?",
        choices: ["4/π and 8/π", "8/π and 8/π", "4 and 2", "8/π and 4/π"],
        answer: "8/π and 4/π",
        choicePractice: {
          "4/π and 8/π": polarDistance,
          "8/π and 8/π": polarDistance,
        },
        choiceChecks: {
          "4/π and 8/π": "Which quantity keeps the sign of r at θ = 0, the first or the second?",
          "8/π and 8/π":
            "At the starting angle, what distance corresponds to the initial signed radius?",
          "4 and 2":
            "Do 4 and 2 measure changes over one radian or over the entire angle interval?",
        },
        explanation:
          "At the endpoints r is −1 and 3, so its change is 4. Distance changes from 1 to 3, a gain of 2. Divide each change by π/2. The rates are 8/π and 4/π per radian.",
      },
    },
  ],
  "4.13": [
    // 939 → 940
    {
      title: "Compare both orders of two matrix transformations",
      savedPracticePath: "prerequisites?pair=939-940",
      earlierLesson: "AP Precalculus, Topic 4.12",
      entry: {
        prompt:
          "Use column vectors. First apply [[1, 0], [0, −1]], then [[1, 2], [0, 1]]. Give the combined matrix, the image of (1, 3) and the image if you reverse the order.",
        choices: [
          "[[1, 2], [0, −1]], (7, −3), (−5, −3)",
          "[[1, −2], [0, −1]], (−5, −3), (7, −3)",
          "[[1, −2], [0, −1]], (−5, −3), (−5, −3)",
        ],
        answer: "[[1, −2], [0, −1]], (−5, −3), (7, −3)",
        choiceChecks: {
          "[[1, 2], [0, −1]], (7, −3), (−5, −3)":
            "For a column vector, which matrix must be next to the vector to apply the reflection first?",
          "[[1, −2], [0, −1]], (−5, −3), (−5, −3)":
            "In reverse order, what is the sign of the second coordinate when the shear acts?",
        },
        explanation:
          "Reflect (x, y) to (x, −y). The second map gives (x − 2y, −y), so the product has rows (1, −2) and (0, −1). The image is (−5, −3). In reverse, (1, 3) goes to (7, 3) and then (7, −3).",
      },
      step: {
        prompt:
          "Apply [[3, 1], [2, −1]] to the column vectors (1, 0) and (2, 1), in that order. What are the images?",
        choices: ["(3, 1) and (8, 1)", "(3, 2) and (7, 5)", "(3, 2) and (7, 3)"],
        answer: "(3, 2) and (7, 3)",
        explanation:
          "The first basis vector selects the first column, (3, 2). The second input gives twice that column plus (1, −1). The result is (6 + 1, 4 − 1) = (7, 3).",
      },
      retry: {
        prompt:
          "A matrix has rows (1, −2) and (−3, 1). Multiply it by the column vectors (0, 1) and (−1, 3). Which outputs match the inputs in order?",
        choices: ["(−2, 1) and (−7, 6)", "(−3, 1) and (−10, 5)", "(−2, 1) and (−7, 0)"],
        answer: "(−2, 1) and (−7, 6)",
        explanation:
          "The second basis vector selects the second column (−2, 1). Multiply each row by the other input to get (−1 − 6, 3 + 3) = (−7, 6).",
      },
      confirmation: {
        prompt:
          "Use column vectors. First apply [[1, 3], [0, 1]], then reflect across the y-axis. Give the combined matrix, the image of (2, 2) and the image if you reverse the order.",
        choices: [
          "[[−1, −3], [0, 1]], (−8, 2), (4, 2)",
          "[[−1, 3], [0, 1]], (4, 2), (−8, 2)",
          "[[−1, −3], [0, 1]], (−8, 2), (−8, 2)",
        ],
        answer: "[[−1, −3], [0, 1]], (−8, 2), (4, 2)",
        explanation:
          "The first matrix sends (x, y) to (x + 3y, y). Reflection then gives (−x − 3y, y), so the first row is [−1, −3]. The point becomes (−8, 2). In reverse order, (−2, 2) becomes (4, 2).",
      },
      returnTask: {
        prompt:
          "Use column vectors. Rotate 90° counterclockwise about the origin. Then triple the horizontal coordinate. Find the product matrix, the image of (−1, 2) and the image in reverse order.",
        choices: [
          "[[0, −1], [3, 0]], (−2, −3), (−6, −1)",
          "[[0, 3], [−1, 0]], (6, 1), (2, 3)",
          "[[0, −3], [1, 0]], (−6, −1), (−2, −3)",
        ],
        answer: "[[0, −3], [1, 0]], (−6, −1), (−2, −3)",
        choiceChecks: {
          "[[0, −1], [3, 0]], (−2, −3), (−6, −1)":
            "Trace (1, 0) through the two steps. Does the horizontal stretch act before or after the turn?",
          "[[0, 3], [−1, 0]], (6, 1), (2, 3)":
            "Where does a 90° counterclockwise turn send the vector (1, 0)?",
        },
        explanation:
          "Rotation gives (−y, x). Tripling the first coordinate gives (−3y, x), so the product has rows (0, −3) and (1, 0). This gives (−6, −1). Reversing the order gives (−3, 2) before rotation and (−2, −3) after it.",
      },
    },
  ],
};
