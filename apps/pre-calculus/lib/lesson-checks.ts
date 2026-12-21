import type { LessonCheck } from "@math-platform/lesson-renderer/components";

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
      returnTask: {
        prompt:
          "Water enters an empty vessel at 90 cm³ per second. The horizontal cross section has area 45 cm² in the base and 15 cm² in the neck. Which slopes, in centimeters per second, describe the graph of height against time as water fills the base and then the neck?",
        choices: ["6 then 2", "2 then 6", "2 then −6", "45 then 15"],
        answer: "2 then 6",
        explanation:
          "The height increases by 90/45 = 2 cm each second in the base. It increases by 90/15 = 6 cm each second in the narrower neck.",
      },
    },
  ],
  "1.2": [
    {
      title: "Average rate of change",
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
      returnTask: {
        prompt:
          "P, Q and R lie inside straight segments of a graph. Moving right, the segment at P falls 9 units in 6 horizontal units. At Q it falls 6 in 2 horizontal units. At R it rises 1 in 4 horizontal units. Which point has the least rate of change?",
        choices: ["P", "Q", "R"],
        answer: "Q",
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
      returnTask: {
        prompt:
          "P, Q and R lie inside straight segments of a graph. Moving right, the graph at P rises 4 units in 2 horizontal units. At Q it is level. At R it rises 6 units in 4 horizontal units. Order the points by rate of change from least to greatest.",
        choices: ["Q, P, R", "P, R, Q", "R, Q, P", "Q, R, P"],
        answer: "Q, R, P",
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
      returnTask: {
        prompt:
          "For −7 ≤ t ≤ 5, let h(t) = 9 − 8t − 2t². Which interval has a negative average rate of change on every subinterval of positive length?",
        choices: ["[−7, −2]", "[−2, 5]", "[−5, 1]", "[−6, −3]"],
        answer: "[−2, 5]",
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
        explanation:
          "For each meter the cart moves away from the gate, the distance to the wall falls by one meter. These distances add to the fixed track length.",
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
      returnTask: {
        prompt:
          "At inputs 0, 1, 4 and 9, the outputs are 23, 21, 15 and 5 in order. Which model fits all four points exactly?",
        choices: ["Neither linear nor quadratic", "Quadratic of degree 2", "Linear"],
        answer: "Linear",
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
      returnTask: {
        prompt:
          "For q(x) = 11 − 2x⁵ + 3x⁶ + 9x⁵ − 3x⁶, what are the degree and the leading coefficient, in that order?",
        choices: ["6 and 3", "5 and 9", "5 and 7", "5 and −2"],
        answer: "5 and 7",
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
      returnTask: {
        prompt: "For r(x) = 16x⁵ − 2x⁸ − 1, where do the left and right ends of the graph go?",
        choices: [
          "Left up and right down.",
          "Both go down.",
          "Both go up.",
          "Left down and right up.",
        ],
        answer: "Both go down.",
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
      returnTask: {
        prompt:
          "Both ends of a polynomial graph fall without bound. Its only turning points are (−4, 9), (1, −3) and (3, 5). Which inputs give the relative minimum and the absolute maximum, in that order?",
        choices: ["1 and −4", "1 and 3", "−3 and 9", "−4 and 1"],
        answer: "1 and −4",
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
        explanation:
          "The slope is negative because the graph falls. As the graph gets less steep, the slope moves closer to zero. A change from −6 to −2 is an increase.",
      },
    },
  ],
  "1.5": [
    {
      title: "Real zeros and graph behavior",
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
        explanation:
          "Only the first two factors have real zeros. The graph crosses at −3 with odd multiplicity 5. It touches and turns at 4 with even multiplicity 4.",
      },
    },
    {
      title: "Least polynomial degree",
      earlierLesson: "Integrated Math 3, Lesson 3.5",
      entry: {
        prompt:
          "A nonzero polynomial with real coefficients has a triple zero at 2 and a zero at −1 + 4i. What is its least possible degree?",
        choices: ["2", "3", "4", "5"],
        answer: "5",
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
      returnTask: {
        prompt:
          "A nonzero polynomial with real coefficients has a double zero at −2. It also has zeros at 2 + i and 3i. What is its least possible degree?",
        choices: ["6", "4", "5", "8"],
        answer: "6",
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
      returnTask: {
        prompt: "Use a sign chart to solve (x − 4)²(x + 2) ≤ 0. What is the complete solution?",
        choices: ["[−2, 4]", "(−∞, −2]", "(−∞, 4]", "(−∞, −2] ∪ {4}"],
        answer: "(−∞, −2] ∪ {4}",
        explanation:
          "The zeros are −2 and 4. The square is positive on each open interval. The product is negative left of −2 and positive on both sides of 4 near that zero. Include both zeros because equality is allowed.",
      },
    },
  ],
  "1.6": [
    {
      title: "Limits at the ends of a graph",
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
        explanation: "Both arrows point down. The output approaches −∞ in both input directions.",
      },
    },
  ],
  "1.7": [
    {
      title: "End behavior of rational functions",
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
        explanation:
          "The numerator of C becomes 6x² + 1. Equal degrees give the limit 6/2 = 3. Division gives D(x) = x − 4 + 1/(x − 2). The fraction approaches 0.",
      },
    },
  ],
  "1.8": [
    {
      title: "Sign intervals of rational functions",
      earlierLesson: "Integrated Math 3, Lesson 7.4",
      entry: {
        prompt: "Which set solves [(x + 1)(x + 4)]/[(x + 1)(x − 2)] ≤ 0?",
        choices: ["[−4, 2)", "[−4, −1) ∪ (−1, 2)", "(−4, −1) ∪ (−1, 2]", "(−∞, −4] ∪ (2, ∞)"],
        answer: "[−4, −1) ∪ (−1, 2)",
        explanation:
          "Exclude −1 and 2 before canceling x + 1. The ratio (x + 4)/(x − 2) is negative between −4 and 2 except at the hole. Include the zero −4. Omit −1 and 2.",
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
      returnTask: {
        prompt: "Which set solves [(x − 5)(x − 2)]/[(x − 5)(x + 3)] ≥ 0?",
        choices: [
          "(−∞, −3) ∪ [2, ∞)",
          "(−3, 2]",
          "(−∞, −3] ∪ (2, 5) ∪ (5, ∞)",
          "(−∞, −3) ∪ [2, 5) ∪ (5, ∞)",
        ],
        answer: "(−∞, −3) ∪ [2, 5) ∪ (5, ∞)",
        explanation:
          "Exclude −3 and 5. After cancellation, x − 2 and x + 3 have the same sign below −3 or above 2. Include the zero 2. Split the upper interval at the hole x = 5.",
      },
    },
  ],
  "1.10": [
    {
      title: "Rational functions with a hole and asymptotes",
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
        explanation:
          "Cancel x + 1 and keep −1 excluded. The reduced rule −15/(x − 4) gives the missing height −15/(−5) = 3. The vertical asymptote is x = 4. The rule approaches 0 at both ends.",
      },
    },
  ],
  "2.6": [
    {
      title: "Comparing models with residuals",
      earlierLesson: "Integrated Math 1, Lesson 5.5",
      entry: {
        prompt:
          "At x = 0, 1, 2 the observed values are 3, 6, 11. Compare L(x) = 4x + 1 and Q(x) = x² + 2x + 4. Which model has the smaller maximum absolute error? Give its signed residuals in input order.",
        choices: ["Q with 1, 1, 1", "L with 2, 1, 2", "L with −2, −1, −2", "Q with −1, −1, −1"],
        answer: "Q with −1, −1, −1",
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
      returnTask: {
        prompt:
          "At x = 0, 1, 2 the observations are 2, 7, 11. Compare L(x) = 4x + 3 and Q(x) = x² + 2x + 2. Which model has the smaller maximum absolute error? Give its signed residuals in input order.",
        choices: ["Q with 0, 2, 1", "L with −1, 0, 0", "L with 1, 0, 0", "Q with 0, −2, −1"],
        answer: "L with −1, 0, 0",
        explanation:
          "L predicts 3, 7, 11. Its residuals are −1, 0, 0. Q predicts 2, 5, 10. Its residuals are 0, 2, 1. The largest absolute errors are 1 for L and 2 for Q.",
      },
    },
  ],
  "2.7": [
    {
      title: "Composition and the time domain",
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
        prompt: "Let f(x) = 12 − 3x and g(x) = √x. Find g(f(x)) and its real domain.",
        choices: [
          "√(12 − 3x), x ≥ 4",
          "12 − 3√x, x ≥ 0",
          "√(12 − 3x), 0 ≤ x ≤ 4",
          "√(12 − 3x), x ≤ 4",
        ],
        answer: "√(12 − 3x), x ≤ 4",
        explanation:
          "Substitute 12 − 3x into g. Solve 12 − 3x ≥ 0 to get x ≤ 4. Negative inputs also work here.",
      },
      returnTask: {
        prompt:
          "A braking model gives a cart’s squared speed as S(t) = 64 − 4t in (m/s)². Time t runs from 0 s through the instant the cart stops. Choose the speed rule, the time domain and the speed at 7 s.",
        choices: [
          "√(64 − 4t), 0 ≤ t ≤ 16, 36 m/s",
          "√(64 − 4t), t ≥ 0, 6 m/s",
          "√(64 − 4t), 0 ≤ t ≤ 16, 6 m/s",
          "8 − 2t, 0 ≤ t ≤ 4, no value at 7 s",
        ],
        answer: "√(64 − 4t), 0 ≤ t ≤ 16, 6 m/s",
        explanation:
          "Speed is the nonnegative square root of squared speed. Solve 64 − 4t = 0 to get the stopping time 16 s. At 7 s the speed is √(64 − 28) = 6 m/s.",
      },
    },
  ],
  "2.10": [
    {
      title: "The inverse graph of an exponential function",
      earlierLesson: "Integrated Math 1, Lesson 5.6",
      entry: {
        prompt:
          "The graph of y = 3ˣ + 2 has points at x = 0 and x = 1. Which choice gives their images on the inverse graph and the asymptote of that graph?",
        choices: [
          "(0, 3) and (1, 5), y = 2",
          "(3, 0) and (5, 1), y = 2",
          "(3, 0) and (5, 1), x = 2",
          "(1, 0) and (3, 1), x = 0",
        ],
        answer: "(3, 0) and (5, 1), x = 2",
        explanation:
          "The original points are (0, 3) and (1, 5). Swap each pair of coordinates to get (3, 0) and (5, 1). The horizontal asymptote y = 2 reflects to x = 2.",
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
      returnTask: {
        prompt:
          "For y = 2ˣ − 4, take the points at x = 0 and x = 1. Find their images on the inverse graph and the asymptote of the inverse.",
        choices: [
          "(−3, 0) and (−2, 1), y = −4",
          "(0, −3) and (1, −2), x = −4",
          "(5, 0) and (6, 1), x = 4",
          "(−3, 0) and (−2, 1), x = −4",
        ],
        answer: "(−3, 0) and (−2, 1), x = −4",
        explanation:
          "The original points (0, −3) and (1, −2) reflect to (−3, 0) and (−2, 1). The line y = −4 reflects to the vertical asymptote x = −4.",
      },
    },
  ],
  "3.8": [
    {
      title: "Branches of a transformed tangent graph",
      earlierLesson: "Integrated Math 3, Lesson 9.3",
      entry: {
        prompt:
          "Consider y = 2 tan(2θ) + 1 in radians. Which choice describes the branch through θ = 0? Give its direction, center, two bounding asymptote angles and the graph’s least positive period.",
        choices: [
          "Increasing, (0, 1), ±π/2, period π",
          "Increasing, (0, 1), ±π/4, period π/2",
          "Decreasing, (0, 1), ±π/4, period π/2",
          "Increasing, (0, 2), ±π/4, period π/2",
        ],
        answer: "Increasing, (0, 1), ±π/4, period π/2",
        explanation:
          "The branch increases through (0, 1). At angles ±π/2 on the unit circle, x = 0 and y/x is undefined. Solve 2θ = ±π/2 to get θ = ±π/4. The next branch repeats after π/2.",
      },
      step: {
        prompt:
          "Two angles have terminal rays through (−6, 3) and (0, 5), respectively. What are their tangent values in that order?",
        choices: ["−2 and 0", "1/2 and undefined", "−1/2 and undefined", "−1/2 and 0"],
        answer: "−1/2 and undefined",
        explanation:
          "Tangent is the slope y/x. The first ray gives 3/(−6) = −1/2. On the vertical ray the horizontal coordinate is zero, so 5/0 is undefined.",
      },
      retry: {
        prompt:
          "One terminal ray passes through (2, −8). A second passes through (0, −7). Find the two tangent values in order.",
        choices: ["−4 and 0", "−1/4 and undefined", "4 and undefined", "−4 and undefined"],
        answer: "−4 and undefined",
        explanation:
          "Divide y by x. The first tangent is −8/2 = −4. The second ray is vertical, so its tangent is undefined.",
      },
      returnTask: {
        prompt:
          "For y = −tan(θ/3) − 2 in radians, describe the branch through θ = 0. Give its direction, center, two bounding asymptote angles and the graph’s least positive period.",
        choices: [
          "Decreasing, (0, −2), ±3π/2, period 3π",
          "Increasing, (0, −2), ±3π/2, period 3π",
          "Decreasing, (0, −2), ±π/6, period π/3",
          "Decreasing, (0, 2), ±3π/2, period 3π",
        ],
        answer: "Decreasing, (0, −2), ±3π/2, period 3π",
        explanation:
          "The negative sign makes the branch decrease through (0, −2). At angles ±π/2 the ray is vertical, so y/x is undefined. Solve θ/3 = ±π/2 to get θ = ±3π/2. The next branch repeats after 3π.",
      },
    },
  ],
  "4.3": [
    {
      title: "Parametric rates and secant slope",
      earlierLesson: "Integrated Math 1, Lesson 4.2",
      entry: {
        prompt:
          "A particle has x(t) = (t − 4)² and y(t) = 2t + 1 in meters. From 2 s to 6 s, find the average horizontal and vertical rates in m/s, then the slope through the two positions.",
        choices: ["0, 2, 0", "0, 8, undefined", "0, 2, undefined", "2, 0, 0"],
        answer: "0, 2, undefined",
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
      returnTask: {
        prompt:
          "A moving point has x(t) = t² − 3t and y(t) = 10 − 9t in meters. From 2 s to 4 s, find the average horizontal and vertical rates in m/s, then the slope through the two positions.",
        choices: ["6, −18, −3", "3, −9, −1/3", "3, −9, −3", "3, 9, 3"],
        answer: "3, −9, −3",
        explanation:
          "The positions are (−2, −8) and (4, −26). Divide each change by 2 s. The rates are 6/2 = 3 m/s and −18/2 = −9 m/s. The slope is −18/6 = −3.",
      },
    },
  ],
};
