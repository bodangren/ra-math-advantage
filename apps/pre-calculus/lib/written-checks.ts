export function phaseTitleFor(target: string) {
  return target === "exit ticket"
    ? "Reflection"
    : target.startsWith("Guided")
      ? "Guided Practice"
      : "Independent Practice";
}

const checks = {
  "1.1": {
    title: "Read intervals below the horizontal axis",
    earlierLesson: "Integrated Math 1, Lesson 3.5",
    entry: {
      prompt:
        "Connect (1, −6), (4, −1), (6, −8) and (10, −8) in order with line segments. Which intervals show increase, decrease and constant value, in that order?",
      choices: ["[4, 6], [1, 4], [6, 10]", "[1, 4], [4, 6], [6, 10]", "None, [1, 6], [6, 10]"],
      answer: "[1, 4], [4, 6], [6, 10]",
      explanation:
        "From left to right, the output rises from −6 to −1. It falls to −8 and then stays at −8. Use the input values for the interval endpoints.",
    },
    step: {
      prompt:
        "A line segment starts at (2, −12) and ends at (5, −5). How does its height change from left to right?",
      choices: ["It increases.", "It decreases.", "It stays constant."],
      answer: "It increases.",
      explanation:
        "The number −5 is greater than −12. The segment rises even though both heights are negative.",
    },
    retry: {
      prompt:
        "The endpoints of a line segment are (−3, −2) and (1, −11). How does the output change as x increases?",
      choices: ["It stays constant.", "It increases.", "It decreases."],
      answer: "It decreases.",
      explanation:
        "The right endpoint has the smaller output because −11 < −2. The segment falls from left to right.",
    },
    returnTask: {
      prompt:
        "Connect (−4, −3), (0, −3), (2, −10) and (5, −6) in order with line segments. Give the intervals of increase, decrease and constant value, in that order.",
      choices: ["[2, 5], [0, 2], [−4, 0]", "[0, 2], [2, 5], [−4, 0]", "None, [0, 5], [−4, 0]"],
      answer: "[2, 5], [0, 2], [−4, 0]",
      explanation:
        "The first segment is level. The output then falls from −3 to −10. It rises from −10 to −6 as x increases from 2 to 5.",
    },
    target: "Independent Practice Problem 1",
    version: 4,
  },
  "1.2": {
    title: "Recover the final output from the average rate",
    earlierLesson: "Integrated Math 1, Lesson 4.2",
    entry: {
      prompt: "The average rate of change of f on [3, 9] is −3. If f(3) = 14, what is f(9)?",
      choices: ["11", "32", "−4"],
      answer: "−4",
      explanation:
        "The input increases by 6. The output changes by −3 × 6 = −18. Add this change to 14 to get −4.",
    },
    step: {
      prompt: "The average rate of change is −5 on [1, 6]. What is the total change in output?",
      choices: ["−25", "−5", "−30"],
      answer: "−25",
      explanation: "Multiply the rate by the interval width. The change is −5 × (6 − 1) = −25.",
    },
    retry: {
      prompt:
        "A tank loses an average of 3 L per minute from minute 2 to minute 10. What is the signed change in volume?",
      choices: ["−30 L", "−24 L", "−3 L"],
      answer: "−24 L",
      explanation:
        "The time interval lasts 8 minutes. Multiply −3 L per minute by 8 minutes to get −24 L.",
    },
    returnTask: {
      prompt: "The average rate of change of g on [−2, 5] is −6. If g(−2) = 35, what is g(5)?",
      choices: ["29", "−7", "5"],
      answer: "−7",
      explanation:
        "The width is 5 − (−2) = 7. The output changes by −6 × 7 = −42. The final output is 35 − 42 = −7.",
    },
    target: "Independent Practice Problem 3",
    version: 4,
  },
  "1.3": {
    title: "Use consecutive average rates to determine concavity",
    earlierLesson: "AP Precalculus, Topic 1.2",
    entry: {
      prompt:
        "A quadratic has outputs 1, 13, 22 and 28 at inputs 0, 3, 6 and 9. Which statement describes the average rates on consecutive intervals and the concavity?",
      choices: [
        "The rates are 4, 3 and 2. The graph is concave down.",
        "The rates are 4, 3 and 2. The graph is concave up.",
        "The rates are 12, 9 and 6. The graph is concave down.",
      ],
      answer: "The rates are 4, 3 and 2. The graph is concave down.",
      explanation:
        "Divide each output change by 3. The rates decrease from 4 to 3 to 2. The graph is concave down even though the outputs increase.",
    },
    step: {
      prompt:
        "A graph passes through (1, 2), (5, 22) and (9, 34). What are the average rates on the two consecutive intervals?",
      choices: ["20 and 12", "5 and 3", "3 and 5"],
      answer: "5 and 3",
      explanation:
        "Each interval has width 4. Divide 22 − 2 by 4 to get 5. Divide 34 − 22 by 4 to get 3.",
    },
    retry: {
      prompt:
        "For inputs −2, 0 and 2, the outputs are 3, 7 and 19. Which pair gives the average rates in order?",
      choices: ["4 and 12", "6 and 2", "2 and 6"],
      answer: "2 and 6",
      explanation: "Divide the first output change by 2 to get 4/2 = 2. The next rate is 12/2 = 6.",
    },
    returnTask: {
      prompt:
        "A quadratic has outputs 30, 15, 6 and 3 at inputs 2, 5, 8 and 11. Which statement describes the average rates on consecutive intervals and the concavity?",
      choices: [
        "The rates are −5, −3 and −1. The graph is concave down.",
        "The rates are −15, −9 and −3. The graph is concave up.",
        "The rates are −5, −3 and −1. The graph is concave up.",
      ],
      answer: "The rates are −5, −3 and −1. The graph is concave up.",
      explanation:
        "Divide the changes by 3. The rates increase from −5 to −3 to −1. The graph is concave up even though the outputs decrease.",
    },
    target: "Independent Practice Problem 3",
    version: 4,
  },
  "1.4": {
    title: "Find where the graph rises as its slope decreases",
    earlierLesson: "Integrated Math 2, Lesson 12.2",
    entry: {
      prompt:
        "For p(x) = −2(x − 4)² + 7 on [−6, 9], find the full open interval where the rate is positive and decreasing.",
      choices: ["(4, 9)", "(−6, 4)", "(−6, −4)"],
      answer: "(−6, 4)",
      explanation:
        "The vertex occurs at x = 4. The parabola opens down, so its slope decreases throughout. Its slope is positive to the left of 4.",
    },
    step: {
      prompt: "At what input does y = −3(x + 6)² + 8 reach its maximum?",
      choices: ["8", "6", "−6"],
      answer: "−6",
      explanation:
        "The squared term is zero when x + 6 = 0. At x = −6 the output is 8. Every other output is smaller.",
    },
    retry: {
      prompt: "What is the x-coordinate of the vertex of y = −(x − 7)² − 2?",
      choices: ["7", "−7", "−2"],
      answer: "7",
      explanation:
        "Set x − 7 equal to zero. The squared term is smallest at x = 7, where the graph reaches its highest point.",
    },
    returnTask: {
      prompt:
        "On [−10, 8], where does q(x) = 9 − (x + 4)² have a positive and decreasing rate? Choose the full open interval.",
      choices: ["(−10, 4)", "(−4, 8)", "(−10, −4)"],
      answer: "(−10, −4)",
      explanation:
        "The vertex has input −4. The graph opens down. Its slope is positive from −10 to −4 and falls to zero at the vertex.",
    },
    target: "Independent Practice Problem 3",
    version: 3,
  },
  "1.5": {
    title: "Count conjugate pairs and repeated zeros",
    earlierLesson: "Integrated Math 3, Lesson 3.5",
    entry: {
      prompt:
        "A nonzero polynomial with real coefficients has a triple zero at 6 and zeros at 2i and 4 + 3i. Which additional zeros are required, and what is the least degree?",
      choices: ["−2i and 4 − 3i, degree 7", "−2i and 4 − 3i, degree 5", "−2i only, degree 6"],
      answer: "−2i and 4 − 3i, degree 7",
      explanation:
        "Each nonreal zero requires its conjugate. The conjugates are −2i and 4 − 3i. Count the triple zero three times. The least degree is 3 + 2 + 2 = 7.",
    },
    step: {
      prompt:
        "A real polynomial has a zero at −3 + 2i. Which zero does the conjugate rule require?",
      choices: ["3 + 2i", "−3 − 2i", "3 − 2i"],
      answer: "−3 − 2i",
      explanation: "Keep the real part −3. Reverse the sign of the imaginary part to get −3 − 2i.",
    },
    retry: {
      prompt:
        "A nonzero real polynomial has a double zero at 8 and a zero at −4i. What is the least degree?",
      choices: ["3", "2", "4"],
      answer: "4",
      explanation:
        "The zero −4i requires 4i. Count 8 twice and each member of the conjugate pair once. The least degree is 2 + 2 = 4.",
    },
    returnTask: {
      prompt:
        "A nonzero polynomial with real coefficients has a zero of multiplicity 4 at 1 and zeros at −2 − i and 6i. Which additional zeros are required, and what is the least degree?",
      choices: ["2 + i and −6i, degree 8", "−2 + i and −6i, degree 8", "−2 + i and −6i, degree 6"],
      answer: "−2 + i and −6i, degree 8",
      explanation:
        "Conjugation preserves the real part. Add −2 + i and −6i. The four copies of 1 and the two pairs give a least degree of 4 + 2 + 2 = 8.",
    },
    target: "Independent Practice Problem 2",
    version: 4,
  },
  "1.6": {
    title: "Identify the dominant power and both end limits",
    earlierLesson: "Integrated Math 3, Lesson 2.1",
    entry: {
      prompt:
        "For p(x) = 8x⁴ − 3x⁹ + 12, give the leading term and the limits as x → −∞ and x → +∞, in that order.",
      choices: ["8x⁴, +∞, +∞", "−3x⁹, −∞, −∞", "−3x⁹, +∞, −∞"],
      answer: "−3x⁹, +∞, −∞",
      explanation:
        "The highest exponent is 9. The odd power changes sign. The negative coefficient makes −3x⁹ positive on the left and negative on the right. This term controls both limits.",
    },
    step: {
      prompt: "Which term leads when you write 12x³ − 4x⁸ + 2x in descending powers?",
      choices: ["−4x⁸", "12x³", "2x"],
      answer: "−4x⁸",
      explanation:
        "Compare the exponents 3, 8 and 1. The greatest is 8. Keep the coefficient and its sign to get −4x⁸.",
    },
    retry: {
      prompt: "What is the leading term of −17x² + 21 − x⁷ + 3x⁴?",
      choices: ["−17x²", "−x⁷", "3x⁴"],
      answer: "−x⁷",
      explanation:
        "The exponent 7 is greater than 4 and 2. The coefficient of x⁷ is −1, so the leading term is −x⁷.",
    },
    returnTask: {
      prompt:
        "For q(x) = 11x³ + 6 − 2x⁸, give the leading term and the limits as x → −∞ and x → +∞, in that order.",
      choices: ["−2x⁸, −∞, −∞", "11x³, −∞, +∞", "−2x⁸, +∞, −∞"],
      answer: "−2x⁸, −∞, −∞",
      explanation:
        "The highest power is x⁸. It grows without bound in both directions. The factor −2 makes the leading term and the polynomial tend to −∞ at both ends.",
    },
    target: "Independent Practice Problem 2",
    version: 4,
  },
  "1.7": {
    title: "Keep the intercept of a slant asymptote",
    earlierLesson: "Integrated Math 3, Lesson 2.4",
    entry: {
      prompt: "Which line is the slant asymptote of f(x) = (2x² + 3)/(x − 4)?",
      choices: ["y = 2x", "y = 2x + 8", "y = 2x − 8"],
      answer: "y = 2x + 8",
      explanation:
        "Since (x − 4)(2x + 8) = 2x² − 32, the remainder is 35. The term 35/(x − 4) tends to zero at both ends. The quotient gives the line y = 2x + 8.",
    },
    step: {
      prompt: "When you divide x² + 6 by x − 5, what is the polynomial quotient?",
      choices: ["x", "x − 5", "x + 5"],
      answer: "x + 5",
      explanation:
        "Subtract x(x − 5) to get 5x + 6. Divide 5x by x to get 5. The product (x − 5)(x + 5) = x² − 25 leaves a remainder of 31.",
    },
    retry: {
      prompt: "What polynomial quotient do you get when you divide 3x² − 2 by x + 2?",
      choices: ["3x − 6", "3x", "3x + 6"],
      answer: "3x − 6",
      explanation:
        "Subtract 3x(x + 2) to get −6x − 2. The next term is −6. The product (x + 2)(3x − 6) = 3x² − 12 leaves a remainder of 10.",
    },
    returnTask: {
      prompt: "Which line is the slant asymptote of g(x) = (4x² − 5)/(x + 3)?",
      choices: ["y = 4x + 12", "y = 4x − 12", "y = 4x"],
      answer: "y = 4x − 12",
      explanation:
        "The numerator equals (x + 3)(4x − 12) + 31. The remainder term 31/(x + 3) tends to zero as x → ±∞. The line is y = 4x − 12.",
    },
    target: "Independent Practice Problem 3",
    version: 3,
  },
  "1.9": {
    title: "Check the sign on each side of a vertical asymptote",
    earlierLesson: "AP Precalculus, Topic 1.8",
    entry: {
      prompt:
        "For f(x) = (x − 6)(x + 3)/((x + 3)(x − 2)), give the vertical asymptote and the limits from the left and right, in that order.",
      choices: ["x = 2, +∞, −∞", "x = 2, −∞, +∞", "x = −3, +∞, −∞"],
      answer: "x = 2, +∞, −∞",
      explanation:
        "Cancel x + 3 to get (x − 6)/(x − 2) away from the excluded inputs. At 2 the numerator tends to −4. The denominator approaches zero through negative values on the left and positive values on the right. The limits are +∞ and −∞.",
    },
    step: {
      prompt: "For −5/(x − 8), what signs do you get at x = 7.99 and x = 8.01, in that order?",
      choices: ["Negative, positive", "Negative, negative", "Positive, negative"],
      answer: "Positive, negative",
      explanation:
        "The denominators are −0.01 and 0.01. Dividing −5 by them gives 500 and −500, respectively.",
    },
    retry: {
      prompt: "What are the signs of 6/(x + 5) at x = −5.02 and x = −4.98, in that order?",
      choices: ["Positive, negative", "Negative, positive", "Positive, positive"],
      answer: "Negative, positive",
      explanation: "The denominators are −0.02 and 0.02. The quotients are −300 and 300.",
    },
    returnTask: {
      prompt:
        "For g(x) = (x + 9)(x − 1)/((x + 4)(x − 1)), give the vertical asymptote and the limits from the left and right, in that order.",
      choices: ["x = 1, −∞, +∞", "x = −4, +∞, −∞", "x = −4, −∞, +∞"],
      answer: "x = −4, −∞, +∞",
      explanation:
        "Cancel x − 1 for x ≠ 1. Near −4 the numerator x + 9 is positive. The denominator x + 4 approaches zero from below on the left and from above on the right. The limits are −∞ and +∞.",
    },
    target: "Independent Practice Problem 1",
    version: 3,
  },
  "1.10": {
    title: "Count distinct excluded inputs after factoring",
    earlierLesson: "AP Precalculus, Topic 1.5",
    entry: {
      prompt:
        "For f(x) = (x − 3)/((x − 3)(x + 5)²(x − 8)), how many vertical asymptotes and holes are there?",
      choices: ["3 asymptotes and 1 hole", "2 asymptotes and 1 hole", "3 asymptotes and 0 holes"],
      answer: "2 asymptotes and 1 hole",
      explanation:
        "The factor x − 3 cancels completely, so x = 3 gives a hole. The remaining denominator vanishes at −5 and 8. The repeated root −5 gives one vertical asymptote.",
    },
    step: {
      prompt: "How many distinct real solutions does (x − 2)³(x + 7)² = 0 have?",
      choices: ["2", "5", "3"],
      answer: "2",
      explanation:
        "Set each factor equal to zero. The solutions are 2 and −7. Repetition changes multiplicity but adds no new solution.",
    },
    retry: {
      prompt: "List the distinct real zeros of (x² − 16)(x − 4)²(x + 1).",
      choices: ["4 and −1", "−4 and 4", "−4, 4 and −1"],
      answer: "−4, 4 and −1",
      explanation:
        "Factor x² − 16 as (x − 4)(x + 4). Count 4 once even though x − 4 occurs three times. The other zeros are −4 and −1.",
    },
    returnTask: {
      prompt:
        "For g(x) = (x² − 9)/((x + 3)²(x − 3)(x + 6)³(x − 7)), how many vertical asymptotes and holes are there?",
      choices: ["3 asymptotes and 1 hole", "2 asymptotes and 2 holes", "5 asymptotes and 1 hole"],
      answer: "3 asymptotes and 1 hole",
      explanation:
        "Cancel (x − 3)(x + 3). The denominator still has factors x + 3, x + 6 and x − 7. Each gives one vertical asymptote. Only x = 3 gives a hole.",
    },
    target: "Independent Practice Problem 3",
    version: 3,
  },
  "1.11": {
    title: "Divide by a linear expression with leading coefficient greater than one",
    earlierLesson: "Integrated Math 3, Lesson 2.4",
    entry: {
      prompt:
        "Divide 6x² + 11x + 8 by 3x + 1. Which quotient gives the slant asymptote, and what is the remainder?",
      choices: ["2x with remainder 8", "2x + 3 with remainder 8", "2x + 3 with remainder 5"],
      answer: "2x + 3 with remainder 5",
      explanation:
        "The first term is 2x. Subtract 2x(3x + 1) to get 9x + 8. The next term is 3. Check that (3x + 1)(2x + 3) + 5 = 6x² + 11x + 8. The line is y = 2x + 3.",
    },
    step: {
      prompt: "When you divide 15x² + 7x + 1 by 5x − 2, what is the first term of the quotient?",
      choices: ["3x²", "3x", "5x"],
      answer: "3x",
      explanation:
        "Divide the leading terms. The coefficients give 15/5 = 3. The powers give x²/x = x for x ≠ 0. The first term is 3x.",
    },
    retry: {
      prompt:
        "After subtraction, the expression is −12x + 7. The divisor is 4x + 3. What is the next quotient term?",
      choices: ["−3", "−3x", "3"],
      answer: "−3",
      explanation:
        "Divide −12x by 4x to get −3. The product −3(4x + 3) has leading term −12x, as required.",
    },
    returnTask: {
      prompt:
        "Divide 12x² − 14x + 7 by 4x − 2. Which quotient gives the slant asymptote, and what is the remainder?",
      choices: ["3x with remainder 7", "3x − 2 with remainder 3", "3x − 2 with remainder 11"],
      answer: "3x − 2 with remainder 3",
      explanation:
        "Subtract 3x(4x − 2) to get −8x + 7. Divide −8x by 4x to get −2. Check that (4x − 2)(3x − 2) + 3 = 12x² − 14x + 7. The line is y = 3x − 2.",
    },
    target: "Independent Practice Problem 2",
    version: 4,
  },
  "1.12": {
    title: "Reverse inequalities when transforming the domain and range",
    earlierLesson: "Integrated Math 1, Lesson 6.3",
    entry: {
      prompt:
        "The domain of f is [−3, 8]. Its range is [−2, 5]. Give the domain and range of g(x) = 1 − 3f(2 − x).",
      choices: [
        "Domain [−6, 5], range [−14, 7]",
        "Domain [−5, 6], range [−14, 7]",
        "Domain [−6, 5], range [−5, 16]",
      ],
      answer: "Domain [−6, 5], range [−14, 7]",
      explanation:
        "Solve −3 ≤ 2 − x ≤ 8. Subtract 2 and reverse both inequalities when multiplying by −1. This gives −6 ≤ x ≤ 5. The outputs 1 − 3(5) and 1 − 3(−2) give −14 and 7.",
    },
    step: {
      prompt: "Which interval solves −12 ≤ −2x ≤ 8?",
      choices: ["[−6, 4]", "[−4, 6]", "[−8, 12]"],
      answer: "[−4, 6]",
      explanation:
        "Divide all three parts by −2. Reverse both signs to get 6 ≥ x ≥ −4. Put the endpoints in increasing order.",
    },
    retry: {
      prompt: "The domain of h is [−5, 9]. What is the domain of h(1 − x)?",
      choices: ["[−6, 8]", "[−4, 10]", "[−8, 6]"],
      answer: "[−8, 6]",
      explanation:
        "Solve −5 ≤ 1 − x ≤ 9. Subtract 1 to get −6 ≤ −x ≤ 8. Multiply by −1 and reverse both inequality signs to get 6 ≥ x ≥ −8.",
    },
    returnTask: {
      prompt:
        "The domain of p is [−4, 7]. Its range is [−1, 6]. Give the domain and range of q(x) = 3 − 2p(6 − x).",
      choices: [
        "Domain [−10, 1], range [−9, 5]",
        "Domain [−1, 10], range [1, 15]",
        "Domain [−1, 10], range [−9, 5]",
      ],
      answer: "Domain [−1, 10], range [−9, 5]",
      explanation:
        "Solve −4 ≤ 6 − x ≤ 7. Subtract 6 and reverse both inequality signs when multiplying by −1. This gives −1 ≤ x ≤ 10. The endpoint outputs are 3 − 2(6) = −9 and 3 − 2(−1) = 5.",
    },
    target: "Guided Practice Problem 1",
    version: 3,
  },
  "1.13": {
    title: "Choose a model from rates over unequal time intervals",
    earlierLesson: "AP Precalculus, Topic 1.2",
    entry: {
      prompt:
        "A price is 15, 21, 36 and 39 euros on days 1, 3, 8 and 9. Which model fits the data exactly, and why?",
      choices: [
        "Quadratic because the first two price changes increase.",
        "Linear because all three rates are 3 euros per day.",
        "Cubic because the price changes rise and then fall.",
      ],
      answer: "Linear because all three rates are 3 euros per day.",
      explanation:
        "Divide each price change by the elapsed time. The rates are 6/2, 15/5 and 3/1. Each equals 3 euros per day. A line fits all four points. A future price can change at a different rate.",
    },
    step: {
      prompt:
        "A price rises from 16 to 36 euros between days 3 and 7. What is the average rate in euros per day?",
      choices: ["20", "4", "5"],
      answer: "5",
      explanation:
        "The increase is 36 − 16 = 20 euros. The elapsed time is 7 − 3 = 4 days. The rate is 20/4 = 5 euros per day.",
    },
    retry: {
      prompt:
        "A price is 10, 28 and 46 euros on days 1, 4 and 10. What are the two successive rates in euros per day?",
      choices: ["6 and 3", "18 and 18", "3 and 6"],
      answer: "6 and 3",
      explanation:
        "The price increases by 18 euros both times. The intervals last 3 and 6 days. The rates are 18/3 = 6 and 18/6 = 3 euros per day.",
    },
    returnTask: {
      prompt:
        "A price is 12, 13, 21 and 48 euros on days 0, 1, 3 and 6. Which model fits all four points exactly?",
      choices: [
        "Linear with a constant rate of 1 euro per day",
        "Quadratic with price 12 + t² on day t",
        "Quadratic with price 12 + 3t² on day t",
      ],
      answer: "Quadratic with price 12 + t² on day t",
      explanation:
        "The rates are 1/1 = 1, 8/2 = 4 and 27/3 = 9. They rule out a line. Substitution into 12 + t² gives 12, 13, 21 and 48. The fit does not guarantee future prices.",
    },
    target: "Independent Practice Problem 1",
    version: 3,
  },
  "1.14": {
    title: "Interpret a residual outside the observed years",
    earlierLesson: "Integrated Math 1, Lesson 5.5",
    entry: {
      prompt:
        "A model predicts a percentage with P(t) = 30 + 1.5t. The data cover 0 ≤ t ≤ 8, where t counts years since 2005. In 2017 the observed value was 45%. Which statement is correct?",
      choices: [
        "The residual is −3 percentage points. The prediction for 2017 is too high. That year is outside the data interval.",
        "The residual is 3 percentage points. The prediction for 2017 is too low. That year is outside the data interval.",
        "The residual is −3 percentage points. The year 2017 is inside the data interval.",
      ],
      answer:
        "The residual is −3 percentage points. The prediction for 2017 is too high. That year is outside the data interval.",
      explanation:
        "In 2017, t = 12. The prediction is 48%. The residual is 45 − 48 = −3 percentage points. The model predicts too high. Since 12 exceeds 8, check whether the trend continued.",
    },
    step: {
      prompt:
        "A model predicts 54%. The observed value is 48%. What is the residual in percentage points?",
      choices: ["+6", "−6", "−3"],
      answer: "−6",
      explanation:
        "Subtract the prediction from the observation. The residual is 48 − 54 = −6 percentage points. The model overestimates.",
    },
    retry: {
      prompt:
        "The observed value is 72.5%. The prediction is 68%. Which statement describes the residual?",
      choices: [
        "−4.5 percentage points, an overestimate",
        "+4.5 percentage points, an overestimate",
        "+4.5 percentage points, an underestimate",
      ],
      answer: "+4.5 percentage points, an underestimate",
      explanation:
        "The residual is 72.5 − 68 = +4.5 percentage points. The observation exceeds the prediction, so the model underestimates.",
    },
    returnTask: {
      prompt:
        "The model D(t) = 80 − 2t predicts a percentage for years t since 2000. The original data cover 0 ≤ t ≤ 10. In 2014 the observed value was 57%. Which statement is correct?",
      choices: [
        "The residual is −5 percentage points. The prediction for 2014 is too high. That year is outside the data interval.",
        "The residual is +5 percentage points. The year 2014 is inside the data interval.",
        "The residual is +5 percentage points. The prediction for 2014 is too low. That year is outside the data interval.",
      ],
      answer:
        "The residual is +5 percentage points. The prediction for 2014 is too low. That year is outside the data interval.",
      explanation:
        "Use t = 14. The predicted value is 80 − 28 = 52%. The residual is 57 − 52 = +5 percentage points. The model underestimates. The year is outside the data interval, so check the trend before using the model again.",
    },
    target: "Independent Practice Problem 3",
    version: 5,
  },
  "2.1": {
    title: "Common ratio between separated terms",
    earlierLesson: "Integrated Math 1, Lesson 8.5",
    entry: {
      prompt:
        "A geometric sequence with a real ratio has term 3 equal to 56 and term 6 equal to 7. What is the common ratio?",
      choices: ["1/8", "1/2", "2"],
      answer: "1/2",
      explanation:
        "Three steps separate the terms. The ratio r satisfies r³ = 7/56 = 1/8. Take the cube root to get 1/2.",
    },
    step: {
      prompt:
        "In a geometric sequence, how many times do you multiply term 5 by the common ratio to reach term 9?",
      choices: ["4", "5", "9"],
      answer: "4",
      explanation:
        "Each multiplication increases the index by one. From term 5 to term 9, count 9 − 5 = 4 steps.",
    },
    retry: {
      prompt: "A geometric sequence has common ratio r. Which factor takes term 6 to term 11?",
      choices: ["r¹¹", "r⁶", "r⁵"],
      answer: "r⁵",
      explanation: "The index increases by 11 − 6 = 5. Multiply by r once for each step to get r⁵.",
    },
    returnTask: {
      prompt:
        "Term 5 of a geometric sequence with a real ratio is 6. Term 8 is 384. What is term 9?",
      choices: ["24,576", "1,536", "96"],
      answer: "1,536",
      explanation:
        "The factor across three steps is 384/6 = 64. The common ratio is 4 because 4³ = 64. Multiply 384 by 4.",
    },
    target: "Independent Practice Problem 3",
    version: 4,
  },
  "2.2": {
    title: "Annual change in a geometric model",
    earlierLesson: "AP Precalculus, Topic 2.1",
    entry: {
      prompt:
        "A collection grew from 12 samples in 2011 to 192 in 2015. Assume a constant annual growth factor. How many samples does the model give for 2012?",
      choices: ["192", "57", "24"],
      answer: "24",
      explanation:
        "The factor over four years is 192/12 = 16. Since 2⁴ = 16, multiply 12 by 2 for one year.",
    },
    step: {
      prompt:
        "A geometric model has annual factor r. Which factor takes the 2007 value to the 2012 value?",
      choices: ["r⁵", "r⁶", "r"],
      answer: "r⁵",
      explanation:
        "Subtract the years to count the intervals. Each of the 2012 − 2007 = 5 intervals contributes a factor of r.",
    },
    retry: {
      prompt:
        "An account grows by a factor of 3 from 2013 to 2020. Which equation gives its constant annual factor b?",
      choices: ["b = 3", "b⁷ = 3", "b⁸ = 3"],
      answer: "b⁷ = 3",
      explanation:
        "There are 2020 − 2013 = 7 yearly intervals. The product of seven equal annual factors is b⁷.",
    },
    returnTask: {
      prompt:
        "An orchard grew from 25 trees in 2016 to 675 in 2022. Assume a constant annual growth factor. How many trees does the model give for 2020?",
      choices: ["225", "675", "18,225"],
      answer: "225",
      explanation:
        "The six-year factor is 675/25 = 27. Each two-year interval has factor 3 because 3³ = 27. Four years give 25 × 3² = 225.",
    },
    target: "Independent Practice Problem 3",
    version: 4,
  },
  "2.3": {
    title: "End behavior with a negative exponent",
    earlierLesson: "Integrated Math 2, Lesson 10.3",
    entry: {
      prompt: "For f(x) = (1/6)^(−x), what happens as x increases without bound?",
      choices: ["f(x) approaches 0.", "f(x) increases without bound.", "f(x) approaches 1."],
      answer: "f(x) increases without bound.",
      explanation:
        "Use the reciprocal to write f(x) = 6^x. The base exceeds 1, so the output increases without bound.",
    },
    step: {
      prompt: "What is the value of (2/7)^(−2)?",
      choices: ["4/49", "−49/4", "49/4"],
      answer: "49/4",
      explanation:
        "Take the reciprocal of the base and use a positive exponent. The result is (7/2)² = 49/4.",
    },
    retry: {
      prompt: "Which expression equals (3/8)^(−t) for all real t?",
      choices: ["(8/3)^t", "−(3/8)^t", "(3/8)^t"],
      answer: "(8/3)^t",
      explanation:
        "A negative exponent takes the reciprocal of the power. The reciprocal of 3/8 is 8/3.",
    },
    returnTask: {
      prompt: "For h(x) = (2/3)^(−2x), which pair gives the limits as x approaches −∞ and then +∞?",
      choices: ["+∞ and 0", "0 and 0", "0 and +∞"],
      answer: "0 and +∞",
      explanation:
        "Rewrite the function as (9/4)^x. The base exceeds 1. The left end approaches 0 and the right end rises without bound.",
    },
    target: "Independent Practice Problem 1",
    version: 3,
  },
  "2.4": {
    title: "Write an exponential function as a square",
    earlierLesson: "Integrated Math 2, Lesson 10.1",
    entry: {
      prompt: "Which square equals 36 × 25^x for every real x?",
      choices: ["(6 × 5^x)²", "(6 × 25^x)²", "(36 × 5^x)²"],
      answer: "(6 × 5^x)²",
      explanation: "Square both factors. The first gives 6² = 36. The second gives (5^x)² = 25^x.",
    },
    step: {
      prompt: "Which expression equals (7u)² for all real u?",
      choices: ["49u", "49u²", "7u²"],
      answer: "49u²",
      explanation:
        "Multiply 7u by 7u. The two coefficients give 49 and the two variable factors give u².",
    },
    retry: {
      prompt: "What is the square of 4 × 3^t?",
      choices: ["16 × 3^t", "4 × 9^t", "16 × 9^t"],
      answer: "16 × 9^t",
      explanation: "Square the coefficient to get 16. Square the power to get 3^(2t) = 9^t.",
    },
    returnTask: {
      prompt: "Which square equals 81 × 6^x for all real x?",
      choices: ["(9 × 6^x)²", "(9 × (√6)^x)²", "(81 × (√6)^x)²"],
      answer: "(9 × (√6)^x)²",
      explanation:
        "Take positive square roots of 81 and 6. Squaring 9 gives 81. Squaring (√6)^x gives 6^x.",
    },
    target: "Independent Practice Problem 4",
    version: 3,
  },
  "2.5": {
    title: "Find the time factor from two measurements",
    earlierLesson: "Integrated Math 2, Lesson 10.2",
    entry: {
      prompt:
        "A model M(t) = a × b^t gives mass in grams after t hours. M(4) = 320 and M(7) = 5. What is the positive hourly factor b?",
      choices: ["1/64", "4", "1/4"],
      answer: "1/4",
      explanation:
        "Divide the later mass by the earlier mass. This gives b³ = 5/320 = 1/64. Take the cube root to get 1/4.",
    },
    step: {
      prompt: "For b > 0, which expression equals b¹¹/b⁷?",
      choices: ["b⁴", "b¹⁸", "b⁷⁷"],
      answer: "b⁴",
      explanation: "Cancel seven factors of b. There are 11 − 7 = 4 factors left in the numerator.",
    },
    retry: {
      prompt: "For positive a and b, simplify (a × b¹⁴)/(a × b⁸).",
      choices: ["a × b⁶", "b⁶", "b²²"],
      answer: "b⁶",
      explanation:
        "Cancel a in the numerator and denominator. Subtract the exponents to get b^(14 − 8) = b⁶.",
    },
    returnTask: {
      prompt:
        "A model N(t) = a × b^t gives the number of cells after t minutes. N(7) = 30 and N(12) = 960. What is the positive factor per minute?",
      choices: ["2", "32", "1/2"],
      answer: "2",
      explanation:
        "Divide the equations to get b^(12 − 7) = 960/30. Thus b⁵ = 32. Since 2⁵ = 32, the factor is 2.",
    },
    target: "Guided Practice Problem 2",
    version: 3,
  },
  "2.6": {
    title: "Use a residual to check a supply order",
    earlierLesson: "Integrated Math 1, Lesson 5.5",
    entry: {
      prompt:
        "A shop orders the predicted 16.2 m of fabric. The job requires 17.1 m. What are the residual, absolute error and effect on the order?",
      choices: ["+0.9 m, 0.9 m, surplus", "+0.9 m, 0.9 m, shortage", "−0.9 m, 0.9 m, shortage"],
      answer: "+0.9 m, 0.9 m, shortage",
      explanation:
        "Subtract the prediction from the actual length. The residual is 17.1 − 16.2 = +0.9 m. Its absolute value is 0.9 m. The shop needs 0.9 m more.",
    },
    step: {
      prompt: "A model predicts 34 kg. The measured mass is 31 kg. What is the residual?",
      choices: ["+3 kg", "65 kg", "−3 kg"],
      answer: "−3 kg",
      explanation:
        "Use the measured mass minus the predicted mass. The residual is 31 − 34 = −3 kg.",
    },
    retry: {
      prompt: "The measured length is 8.6 m. The predicted length is 8.2 m. What is the residual?",
      choices: ["+0.4 m", "−0.4 m", "16.8 m"],
      answer: "+0.4 m",
      explanation:
        "Subtract the predicted length from the measured length. The residual is 8.6 − 8.2 = +0.4 m.",
    },
    returnTask: {
      prompt:
        "A crew buys the predicted 42.5 L of paint. The job requires 41.3 L. What are the residual, absolute error and effect on the order?",
      choices: ["+1.2 L, 1.2 L, surplus", "−1.2 L, 1.2 L, shortage", "−1.2 L, 1.2 L, surplus"],
      answer: "−1.2 L, 1.2 L, surplus",
      explanation:
        "The residual is 41.3 − 42.5 = −1.2 L. Its absolute value is 1.2 L. The crew has 1.2 L left. One job cannot show whether the model usually overestimates.",
    },
    target: "exit ticket",
    version: 2,
  },
  "2.7": {
    title: "Expand a square in a composition",
    earlierLesson: "Integrated Math 2, Lesson 11.4",
    entry: {
      prompt: "Let f(x) = 3x − 4 and g(t) = t² + 2t. Which expression equals g(f(x))?",
      choices: ["9x² − 18x + 8", "9x² + 6x + 8", "9x² − 30x + 24"],
      answer: "9x² − 18x + 8",
      explanation:
        "Substitute 3x − 4 for t. The square gives 9x² − 24x + 16. Add 6x − 8 and combine like terms.",
    },
    step: {
      prompt: "Which expression equals (x − 6)²?",
      choices: ["x² + 36", "x² − 12x + 36", "x² − 6x + 36"],
      answer: "x² − 12x + 36",
      explanation:
        "Multiply (x − 6) by (x − 6). The two products −6x and −6x give the middle term −12x.",
    },
    retry: {
      prompt: "What is the middle term when you expand (5x + 3)²?",
      choices: ["15x", "8x", "30x"],
      answer: "30x",
      explanation: "Each product of 5x and 3 gives 15x. Add the two products to get 30x.",
    },
    returnTask: {
      prompt: "Let u(x) = 2x + 5 and v(t) = t² − 3t. Which expression equals v(u(x))?",
      choices: ["4x² − 6x + 10", "4x² + 14x + 10", "4x² + 17x + 10"],
      answer: "4x² + 14x + 10",
      explanation: "Expand (2x + 5)² to get 4x² + 20x + 25. Subtract 3(2x + 5) = 6x + 15.",
    },
    target: "Independent Practice Problem 2",
    version: 4,
  },
  "2.8": {
    title: "Isolate the output of a rational inverse",
    earlierLesson: "Integrated Math 2, Lesson 11.5",
    entry: {
      prompt: "For f(x) = (x + 6)/(x − 2), which expression gives f⁻¹(x) when x ≠ 1?",
      choices: ["(2x + 6)/(x + 1)", "(2x + 6)/(x − 1)", "(6 − 2x)/(x − 1)"],
      answer: "(2x + 6)/(x − 1)",
      explanation:
        "Start with x = (y + 6)/(y − 2). Multiply by y − 2 to get xy − 2x = y + 6. Factor y(x − 1) = 2x + 6. Divide by x − 1.",
    },
    step: {
      prompt: "Which expression gives 3xy − 5y in factored form?",
      choices: ["y(3x − 5)", "y(3x − 5y)", "x(3y − 5)"],
      answer: "y(3x − 5)",
      explanation:
        "Each term contains a factor of y. Write 3xy as y(3x) and 5y as y(5). This gives y(3x − 5).",
    },
    retry: {
      prompt: "If 4y + xy = 7 and x ≠ −4, what is y?",
      choices: ["(7/4) + x", "7/(4x)", "7/(4 + x)"],
      answer: "7/(4 + x)",
      explanation: "Factor out y to get y(4 + x) = 7. Divide by the nonzero factor 4 + x.",
    },
    returnTask: {
      prompt: "For h(x) = (3x − 7)/(x + 4), which expression gives h⁻¹(x) when x ≠ 3?",
      choices: ["(4x + 7)/(3 − x)", "(4x + 7)/(x − 3)", "(4x − 7)/(3 − x)"],
      answer: "(4x + 7)/(3 − x)",
      explanation:
        "Write x(y + 4) = 3y − 7. Collect the terms with y to get 3y − xy = 4x + 7. Factor out y and divide by 3 − x.",
    },
    target: "Independent Practice Problem 2",
    version: 4,
  },
  "2.9": {
    title: "Logarithms with a fractional base",
    earlierLesson: "Integrated Math 2, Lesson 10.3",
    entry: {
      prompt: "What is the logarithm of 125 to base 1/5?",
      choices: ["3", "−1/3", "−3"],
      answer: "−3",
      explanation:
        "Find the exponent that changes 1/5 to 125. The negative exponent gives (1/5)^(−3) = 5³ = 125.",
    },
    step: {
      prompt: "What is the value of 7^(−2)?",
      choices: ["−49", "1/49", "49"],
      answer: "1/49",
      explanation: "A negative exponent gives the reciprocal. Since 7² = 49, the result is 1/49.",
    },
    retry: {
      prompt: "Which power of 1/6 equals 216?",
      choices: ["(1/6)^(−3)", "(1/6)³", "(1/6)^(−2)"],
      answer: "(1/6)^(−3)",
      explanation: "The reciprocal of 1/6 is 6. Since 6³ = 216, the exponent on 1/6 must be −3.",
    },
    returnTask: {
      prompt: "What is the logarithm of 25/4 to base 2/5?",
      choices: ["2", "−2", "−1/2"],
      answer: "−2",
      explanation: "The reciprocal of 2/5 is 5/2. Squaring 5/2 gives 25/4. Thus (2/5)^(−2) = 25/4.",
    },
    target: "Independent Practice Problem 3",
    version: 3,
  },
  "2.10": {
    title: "Average rate of change of an inverse",
    earlierLesson: "AP Precalculus, Topic 2.8",
    entry: {
      prompt: "What is the average rate of change of log₄(x) on [4, 64]?",
      choices: ["30", "1/60", "1/30"],
      answer: "1/30",
      explanation:
        "The points (1, 4) and (3, 64) on y = 4^x give inverse points (4, 1) and (64, 3). Divide 3 − 1 by 64 − 4 to get 1/30.",
    },
    step: {
      prompt:
        "A one-to-one function has the point (3, 27) on its graph. Which point does this give on the inverse graph?",
      choices: ["(27, 3)", "(3, 27)", "(−3, −27)"],
      answer: "(27, 3)",
      explanation: "The inverse takes the output 27 as its input. It returns the original input 3.",
    },
    retry: {
      prompt:
        "The graph of y = 5^x contains (−1, 1/5). Which point does this give on the graph of y = log₅(x)?",
      choices: ["(−1, 1/5)", "(1/5, −1)", "(5, −1)"],
      answer: "(1/5, −1)",
      explanation:
        "Exchange the input and output. Since 5^(−1) = 1/5, the logarithm of 1/5 to base 5 is −1.",
    },
    returnTask: {
      prompt: "What is the average rate of change of log₃(x) on [9, 81]?",
      choices: ["1/36", "36", "1/72"],
      answer: "1/36",
      explanation:
        "Since 3² = 9 and 3⁴ = 81, the inverse points are (9, 2) and (81, 4). The rate is (4 − 2)/(81 − 9) = 1/36.",
    },
    target: "Independent Practice Problem 3",
    version: 3,
  },
  "2.11": {
    title: "Exclude the boundary of a logarithmic domain",
    earlierLesson: "Integrated Math 1, Lesson 8.1",
    entry: {
      prompt: "What is the domain of h(x) = log₂(14 − 2x)?",
      choices: ["x ≤ 7", "x < 7", "x > 7"],
      answer: "x < 7",
      explanation:
        "The argument must be positive. Solve 14 − 2x > 0 to get x < 7. At x = 7 the argument is zero.",
    },
    step: {
      prompt: "Which values can 4^t take for real t?",
      choices: [
        "All real values",
        "All values greater than or equal to zero",
        "All values greater than zero",
      ],
      answer: "All values greater than zero",
      explanation:
        "The graph approaches zero as t decreases without bound. Every output is positive, and the graph reaches each positive value.",
    },
    retry: {
      prompt: "For which values of u does 6^t = u have a real solution t?",
      choices: ["u > 0", "u ≥ 0", "u ≠ 0"],
      answer: "u > 0",
      explanation:
        "The range of the exponential function is (0, ∞). No real power of 6 gives zero or a negative number.",
    },
    returnTask: {
      prompt: "What is the domain of p(x) = log₅(−12 − 3x)?",
      choices: ["x ≥ −4", "x ≤ −4", "x < −4"],
      answer: "x < −4",
      explanation:
        "Solve −12 − 3x > 0. Divide −3x > 12 by −3 and reverse the inequality. The result excludes −4.",
    },
    target: "Guided Practice Problem 4",
    version: 3,
  },
  "2.12": {
    title: "Use coefficients as powers in a logarithm",
    earlierLesson: "Write a power as a repeated product.",
    entry: {
      prompt: "For x > 0, which single logarithm equals 2 ln(7) − ln(x)?",
      choices: ["ln(49/x)", "ln(14/x)", "ln(49 − x)"],
      answer: "ln(49/x)",
      explanation:
        "Write 2 ln(7) as ln(7 × 7) = ln(49). The difference of the logarithms gives ln(49/x).",
    },
    step: {
      prompt: "Which expression writes 6⁴ as a product of equal factors?",
      choices: ["6 × 4", "6 × 6 × 6 × 6", "4 × 4 × 4 × 4 × 4 × 4"],
      answer: "6 × 6 × 6 × 6",
      explanation:
        "The base 6 gives the factor. The exponent 4 gives the number of copies of that factor.",
    },
    retry: {
      prompt: "Which power equals (2u)(2u)(2u) for every real u?",
      choices: ["2u³", "6u³", "(2u)³"],
      answer: "(2u)³",
      explanation:
        "The entire factor 2u occurs three times. Put 2u inside parentheses and use the exponent 3.",
    },
    returnTask: {
      prompt: "For z > 0, which single logarithm equals 3 ln(6) − 4 ln(z)?",
      choices: ["ln(18/(4z))", "ln(216/z⁴)", "ln(216 − z⁴)"],
      answer: "ln(216/z⁴)",
      explanation:
        "Move each coefficient to an exponent. This gives ln(6³) − ln(z⁴). Divide the arguments to get ln(216/z⁴).",
    },
    target: "Independent Practice Problem 1",
    version: 3,
  },
  "2.13": {
    title: "Solve an inequality with a decreasing logarithm",
    earlierLesson: "AP Precalculus, Topic 2.3",
    entry: {
      prompt:
        "Let f(t) be the logarithm of t to base 1/2. Find the full set of real solutions to f(x − 3) ≥ −2.",
      choices: ["x ≥ 7", "x ≤ 7", "3 < x ≤ 7"],
      answer: "3 < x ≤ 7",
      explanation:
        "The logarithm decreases. Its argument must satisfy 0 < x − 3 ≤ (1/2)^(−2) = 4. Add 3 throughout.",
    },
    step: {
      prompt: "Which comparison of powers is true?",
      choices: ["(1/4)² > (1/4)³", "(1/4)² < (1/4)³", "(1/4)² = (1/4)³"],
      answer: "(1/4)² > (1/4)³",
      explanation:
        "The values are 1/16 and 1/64. The smaller exponent gives the larger value because each step multiplies by 1/4.",
    },
    retry: {
      prompt: "If a < b, how do (2/3)^a and (2/3)^b compare?",
      choices: ["(2/3)^a < (2/3)^b", "(2/3)^a > (2/3)^b", "(2/3)^a = (2/3)^b"],
      answer: "(2/3)^a > (2/3)^b",
      explanation:
        "The base lies between 0 and 1. The exponential function decreases as the exponent increases.",
    },
    returnTask: {
      prompt:
        "Let g(t) be the logarithm of t to base 1/5. Find the full set of real solutions to g(x + 4) > −1.",
      choices: ["−4 < x < 1", "x > 1", "x < 1"],
      answer: "−4 < x < 1",
      explanation:
        "The logarithm decreases and its argument must be positive. This gives 0 < x + 4 < (1/5)^(−1) = 5. Subtract 4 throughout.",
    },
    target: "Independent Practice Problem 1(d)",
    version: 5,
  },
  "2.14": {
    title: "Fit a logarithmic model from two values",
    earlierLesson: "AP Precalculus, Topic 2.12",
    entry: {
      prompt: "The model L(t) = a + b ln(t) has L(4) = 15 and L(24) = 29. What is b?",
      choices: ["14/ln(20)", "14/ln(6)", "14/ln(96)"],
      answer: "14/ln(6)",
      explanation:
        "Subtract the equations to get 14 = b(ln(24) − ln(4)). The difference is ln(24/4) = ln(6). Divide by ln(6).",
    },
    step: {
      prompt: "Which single logarithm equals ln(42) − ln(7)?",
      choices: ["ln(35)", "ln(294)", "ln(6)"],
      answer: "ln(6)",
      explanation: "Divide the arguments in order. The difference is ln(42/7) = ln(6).",
    },
    retry: {
      prompt: "For t > 0, which single logarithm equals ln(18t) − ln(9t)?",
      choices: ["ln(2)", "ln(9t)", "ln(162t²)"],
      answer: "ln(2)",
      explanation:
        "The quotient of the arguments is 18t/(9t) = 2. The common positive factor t cancels.",
    },
    returnTask: {
      prompt:
        "A model P(t) = a + b ln(t) has P(6) = 21 and P(18) = 33. Which expression gives P(72)?",
      choices: ["33 + 12 ln(54)/ln(12)", "33 + 12 ln(3)/ln(4)", "33 + 12 ln(4)/ln(3)"],
      answer: "33 + 12 ln(4)/ln(3)",
      explanation:
        "The first increase is 12 = b ln(18/6), so b = 12/ln(3). The next increase is b ln(72/18) = b ln(4). Add it to 33.",
    },
    target: "Independent Practice Problem 3",
    version: 3,
  },
  "2.15": {
    title: "Find the slope on a semi-log plot",
    earlierLesson: "AP Precalculus, Topic 2.5",
    entry: {
      prompt:
        "An exponential model passes through (2, 7) and (5, 56). What is the slope when you plot log₁₀(y) against x?",
      choices: ["log₁₀(2)", "log₁₀(8)", "8/3"],
      answer: "log₁₀(2)",
      explanation:
        "The factor across three steps is 56/7 = 8. Divide the change in log₁₀(y) by 3 to get log₁₀(8)/3 = log₁₀(2).",
    },
    step: {
      prompt:
        "A quantity grows by a factor of 36 as x increases from 5 to 7. What constant positive factor applies to each unit step?",
      choices: ["36", "6", "18"],
      answer: "6",
      explanation: "There are 7 − 5 = 2 steps. The unit factor is 6 because 6² = 36.",
    },
    retry: {
      prompt:
        "An exponential function has f(2) = 10 and f(6) = 810. What is the factor for an increase of 1 in x?",
      choices: ["81", "9", "3"],
      answer: "3",
      explanation: "The four-step factor is 810/10 = 81. Take the positive fourth root to get 3.",
    },
    returnTask: {
      prompt:
        "The plot of log₁₀(y) against x is a straight line. The original data include (0, 5) and (3, 320). Which model fits the data?",
      choices: ["y = 5 × 64^x", "y = 5 × 4^x", "y = 5 × 8^x"],
      answer: "y = 5 × 4^x",
      explanation:
        "The initial value is 5. The factor across three units is 320/5 = 64. Since 4³ = 64, the unit factor is 4.",
    },
    target: "Independent Practice Problem 3",
    version: 4,
  },
  "3.1": {
    title: "Two evaluations of a periodic function",
    earlierLesson: "AP Precalculus, Topic 2.7",
    entry: {
      prompt: "The function p has period 9. You know p(2) = 5 and p(5) = −4. What is p(p(20))?",
      choices: ["5", "−4", "2"],
      answer: "−4",
      explanation:
        "Subtract two periods from 20 to get 2. Then p(20) = 5. Use 5 as the next input to get p(5) = −4.",
    },
    step: {
      prompt: "Given f(4) = 9 and f(9) = 11, what is f(f(4))?",
      choices: ["11", "9", "4"],
      answer: "11",
      explanation:
        "The inner value is f(4) = 9. Use 9 as the input for the outer function. This gives f(9) = 11.",
    },
    retry: {
      prompt: "A table gives g(−1) = 7 and g(7) = −6. Find g(g(−1)).",
      choices: ["−1", "7", "−6"],
      answer: "−6",
      explanation: "Replace g(−1) with 7. The outer function then gives g(7) = −6.",
    },
    returnTask: {
      prompt:
        "The function q has period 6. Its values include q(1) = −3 and q(3) = 8. Find q(q(−11)).",
      choices: ["−3", "8", "1"],
      answer: "8",
      explanation:
        "Add 12 to −11 to get 1. Then q(−11) = −3. Add one period to −3 to get 3. Thus q(−3) = q(3) = 8.",
    },
    target: "Independent Practice Problem 2",
    version: 4,
  },
  "3.2": {
    title: "Coordinate signs on a terminal ray",
    earlierLesson: "Integrated Math 3, Lesson 9.2",
    entry: {
      prompt:
        "The terminal ray of t lies on y = −12x/5 in quadrant II. Which list gives sin t, cos t and tan t in order?",
      choices: ["12/13, −5/13, −12/5", "−12/13, 5/13, −12/5", "5/13, −12/13, −5/12"],
      answer: "12/13, −5/13, −12/5",
      explanation:
        "Choose x = −5 to get y = 12. The radius is √(25 + 144) = 13. Use y/r, x/r and y/x in order.",
    },
    step: {
      prompt: "Which point lies in quadrant II on the line y = −4x?",
      choices: ["(2, −8)", "(−2, −8)", "(−2, 8)"],
      answer: "(−2, 8)",
      explanation:
        "Quadrant II requires x negative and y positive. With x = −2, the line gives y = −4(−2) = 8.",
    },
    retry: {
      prompt: "Which point lies on the quadrant IV ray of y = −2x/7?",
      choices: ["(−7, 2)", "(7, −2)", "(7, 2)"],
      answer: "(7, −2)",
      explanation: "Quadrant IV requires x positive and y negative. Use x = 7 to get y = −2.",
    },
    returnTask: {
      prompt:
        "The terminal ray of u lies on y = −7x/24 in quadrant IV. Find sin u, cos u and tan u in order.",
      choices: ["7/25, −24/25, −7/24", "−24/25, 7/25, −24/7", "−7/25, 24/25, −7/24"],
      answer: "−7/25, 24/25, −7/24",
      explanation:
        "Use (24, −7) in quadrant IV. The radius is √(576 + 49) = 25. Divide y and x by 25 for sine and cosine. The ratio y/x is −7/24.",
    },
    target: "Independent Practice Problem 2",
    version: 3,
  },
  "3.3": {
    title: "Select the cosine sign after squaring",
    earlierLesson: "Integrated Math 3, Lesson 1.5",
    entry: {
      prompt: "If sin t = −20/29 and t lies in quadrant III, what is cos t?",
      choices: ["21/29", "−20/29", "−21/29"],
      answer: "−21/29",
      explanation:
        "Use cos² t = 1 − 400/841 = 441/841. The two roots are ±21/29. Cosine is negative in quadrant III.",
    },
    step: {
      prompt: "Which list contains all real solutions of z² = 49/100?",
      choices: ["7/10 only", "−7/10 and 7/10", "−49/100 and 49/100"],
      answer: "−7/10 and 7/10",
      explanation: "Both 7/10 and −7/10 give 49/100 when squared. Include both signs.",
    },
    retry: {
      prompt: "If v² = 16/81 and v is negative, which value is v?",
      choices: ["−4/9", "4/9", "−16/81"],
      answer: "−4/9",
      explanation: "The two roots are ±4/9. The condition v < 0 selects −4/9.",
    },
    returnTask: {
      prompt: "An angle u lies in quadrant II and sin u = 9/41. Find cos u.",
      choices: ["40/41", "−40/41", "−9/41"],
      answer: "−40/41",
      explanation:
        "Subtract 81/1681 from 1 to get cos² u = 1600/1681. In quadrant II the horizontal coordinate is negative. Use −40/41.",
    },
    target: "Independent Practice Problem 4",
    version: 3,
  },
  "3.4": {
    title: "One full cycle from a peak and a trough",
    earlierLesson: "AP Precalculus, Topic 3.1",
    entry: {
      prompt:
        "A sinusoid has a minimum at 5 s and its next maximum at 12 s. Find its period in seconds and frequency in cycles per second.",
      choices: ["7 and 1/7", "14 and 1/14", "14 and 14"],
      answer: "14 and 1/14",
      explanation:
        "The 7 seconds from the minimum to the next maximum give half a cycle. Double 7 to get 14 seconds. The frequency is 1/14 cycle per second.",
    },
    step: {
      prompt: "A sinusoid has consecutive peaks at 6 s and 19 s. How long is one full cycle?",
      choices: ["13 s", "26 s", "6.5 s"],
      answer: "13 s",
      explanation:
        "The interval between consecutive peaks gives a full cycle. Subtract 6 from 19 to get 13 seconds.",
    },
    retry: {
      prompt:
        "A sinusoid has a trough at 8 s, the next peak at 17 s and the next trough at 26 s. What is its period?",
      choices: ["9 s", "36 s", "18 s"],
      answer: "18 s",
      explanation:
        "Use the two consecutive troughs. Their times differ by 26 − 8 = 18 seconds. The peak separates two equal halves of the cycle.",
    },
    returnTask: {
      prompt:
        "A sinusoidal signal reaches a peak at 2π seconds and its next trough at 7π seconds. Find the period in seconds and frequency in cycles per second.",
      choices: ["10π and 1/(10π)", "5π and 1/(5π)", "10π and π/10"],
      answer: "10π and 1/(10π)",
      explanation:
        "The half cycle lasts 7π − 2π = 5π seconds. A full cycle lasts 10π seconds. Take the reciprocal of the entire period to get 1/(10π).",
    },
    target: "Independent Practice Problem 2",
    version: 4,
  },
  "3.5": {
    title: "Concavity when a sinusoid falls",
    earlierLesson: "AP Precalculus, Topic 1.3",
    entry: {
      prompt: "How does y = cos x behave on (π/2, π)?",
      choices: [
        "It falls and gets steeper. It is concave down.",
        "It rises and gets less steep. It is concave up.",
        "It falls and gets less steep. It is concave up.",
      ],
      answer: "It falls and gets less steep. It is concave up.",
      explanation:
        "Cosine falls from 0 toward −1. The slope increases from −1 toward 0 as the graph approaches its minimum. The graph is concave up.",
    },
    step: {
      prompt:
        "A curve has slopes −9 and −3 at two points. Which slope is greater? Which is steeper?",
      choices: [
        "−3 is greater. −9 is steeper.",
        "−9 is greater. −9 is steeper.",
        "−3 is greater. −3 is steeper.",
      ],
      answer: "−3 is greater. −9 is steeper.",
      explanation:
        "On a number line, −3 lies to the right of −9. Steepness depends on magnitude. The magnitude of −9 is 9, which exceeds 3.",
    },
    retry: {
      prompt:
        "The slope of a smooth curve increases steadily from −8 to −1. How does the graph change?",
      choices: [
        "It rises and is concave up.",
        "It falls and is concave up.",
        "It falls and is concave down.",
      ],
      answer: "It falls and is concave up.",
      explanation:
        "Every slope is negative, so the graph falls. The slopes increase toward zero, so the graph is concave up.",
    },
    returnTask: {
      prompt: "Describe y = 2 sin x on (3π, 7π/2).",
      choices: [
        "It falls and becomes less steep. It is concave up.",
        "It falls and becomes steeper. It is concave down.",
        "It rises and becomes steeper. It is concave up.",
      ],
      answer: "It falls and becomes less steep. It is concave up.",
      explanation:
        "Subtract 2π to get the interval (π, 3π/2). The graph falls toward its minimum of −2. Its slope increases from −2 toward 0, so it is concave up.",
    },
    target: "Independent Practice Problem 1(c)",
    version: 3,
  },
  "3.6": {
    title: "Set the sine argument at a maximum",
    earlierLesson: "AP Precalculus, Topic 3.4",
    entry: {
      prompt:
        "A sinusoid has a peak at (π/8, 9) and the next trough at (5π/8, 1). Which c fits h(t) = 4 sin(2t + c) + 5?",
      choices: ["π/8", "−π/4", "π/4"],
      answer: "π/4",
      explanation:
        "At t = π/8, set 2(π/8) + c = π/2. This gives c = π/4. At t = 5π/8 the argument is 3π/2, which gives the minimum 1.",
    },
    step: {
      prompt: "Which angle gives the maximum value of sin x on [0, 2π]?",
      choices: ["π", "π/2", "3π/2"],
      answer: "π/2",
      explanation:
        "Sine gives the vertical coordinate on the unit circle. At π/2 the point is (0, 1), so sine reaches its maximum of 1.",
    },
    retry: {
      prompt: "Which value of b makes sin(5π/6 + b) equal to 1?",
      choices: ["−π/3", "π/3", "π/2"],
      answer: "−π/3",
      explanation: "Set 5π/6 + b = π/2. Subtract 5π/6 to get b = −2π/6 = −π/3.",
    },
    returnTask: {
      prompt:
        "A sinusoid has a maximum at (π/4, 8) and its next minimum at (7π/12, −2). Which c fits g(t) = 5 sin(3t + c) + 3?",
      choices: ["π/4", "−π/4", "3π/4"],
      answer: "−π/4",
      explanation:
        "At the maximum, solve 3π/4 + c = π/2. This gives c = −π/4. At the minimum the argument is 7π/4 − π/4 = 3π/2.",
    },
    target: "Independent Practice Problem 1(b)",
    version: 3,
  },
  "3.7": {
    title: "Turn rate in a height model",
    earlierLesson: "Integrated Math 3, Lesson 9.1",
    entry: {
      prompt:
        "A wheel has radius 4 cm. Its center is 11 cm high. A mark starts at the bottom. The wheel turns uniformly 4 times per second. Which model gives height in cm after t seconds?",
      choices: ["4 sin(8πt − π/2) + 11", "4 sin(4t − π/2) + 11", "4 sin(8πt + π/2) + 11"],
      answer: "4 sin(8πt − π/2) + 11",
      explanation:
        "Each turn covers 2π radians, so the angular speed is 8π radians per second. The phase −π/2 gives a starting height of 7 cm. One turn takes 1/4 second.",
    },
    step: {
      prompt:
        "A disc makes 2.5 full turns counterclockwise. What is its change in angle in radians?",
      choices: ["2.5π", "2.5", "5π"],
      answer: "5π",
      explanation: "Each full turn adds 2π radians. Multiply 2.5 by 2π to get 5π radians.",
    },
    retry: {
      prompt:
        "A rotor makes 7 turns in 4 seconds at constant speed. Find its angular speed in radians per second.",
      choices: ["7/4", "7π/2", "7π/4"],
      answer: "7π/2",
      explanation:
        "The rate is 7/4 turn per second. Multiply by 2π radians per turn to get 7π/2 radians per second.",
    },
    returnTask: {
      prompt:
        "A wheel of radius 5 m makes 2 turns every 9 seconds at constant speed. Its center is 8 m high. A lamp starts at the bottom of the rim. Which model gives its height in meters after t seconds?",
      choices: ["5 sin(2t/9 − π/2) + 8", "5 sin(4πt/9 + π/2) + 8", "5 sin(4πt/9 − π/2) + 8"],
      answer: "5 sin(4πt/9 − π/2) + 8",
      explanation:
        "Two turns cover 4π radians. Divide by 9 to get 4π/9 radians per second. The model starts at 8 − 5 = 3 m and repeats after 9/2 seconds.",
    },
    target: "Independent Practice Problem 1",
    version: 3,
  },
  "3.8": {
    title: "Spacing of vertical asymptotes for tangent",
    earlierLesson: "Integrated Math 1, Lesson 2.2",
    entry: {
      prompt: "Where are all the vertical asymptotes of y = tan(5u) on [0, π/2)?",
      choices: ["π/10 only", "π/10 and 3π/10", "π/10, 3π/10 and π/2"],
      answer: "π/10 and 3π/10",
      explanation:
        "Solve 5u = π/2 + kπ for integers k. Divide both terms by 5 to get u = π/10 + kπ/5. Only k = 0 and k = 1 fit. The interval excludes π/2.",
    },
    step: {
      prompt: "For an integer k, solve 8v = π/2 + kπ for v.",
      choices: ["v = π/16 + kπ/8", "v = π/16 + kπ", "v = π/2 + kπ/8"],
      answer: "v = π/16 + kπ/8",
      explanation: "Divide the entire right side by 8. This changes π/2 to π/16 and kπ to kπ/8.",
    },
    retry: {
      prompt: "Which equation gives w in terms of the integer k if 7w = 3π/2 + kπ?",
      choices: ["w = 3π/14 + kπ", "w = 3π/2 + kπ/7", "w = 3π/14 + kπ/7"],
      answer: "w = 3π/14 + kπ/7",
      explanation: "Divide each term by 7. The first term becomes 3π/14. The second becomes kπ/7.",
    },
    returnTask: {
      prompt: "Find all vertical asymptotes of y = tan(6x) on [0, π/2].",
      choices: ["π/12, π/4 and 5π/12", "π/12 only", "π/12 and 5π/12"],
      answer: "π/12, π/4 and 5π/12",
      explanation:
        "Divide 6x = π/2 + kπ by 6 to get x = π/12 + kπ/6. The integers 0, 1 and 2 give π/12, 3π/12 and 5π/12. The next value exceeds π/2.",
    },
    target: "Independent Practice Problem 2(a)",
    version: 5,
  },
  "3.9": {
    title: "Endpoints and limits of inverse trigonometric graphs",
    earlierLesson: "AP Precalculus, Topic 3.8",
    entry: {
      prompt:
        "Which graph contains (0, π/2)? What happens to arctan x as x increases without bound? Why is arcsin 4 undefined over the reals?",
      choices: [
        "Arctangent contains it. Arctangent reaches π/2. Sine cannot equal 4.",
        "Arccosine contains it. Arctangent approaches π/2. Sine cannot equal 4.",
        "Arccosine contains it. Arctangent approaches π/2. Sine cannot take inputs greater than 1.",
      ],
      answer: "Arccosine contains it. Arctangent approaches π/2. Sine cannot equal 4.",
      explanation:
        "Cosine equals 0 at π/2, so arccos 0 = π/2. Tangent has a vertical asymptote there. Its inverse approaches π/2 without reaching it. Sine only takes values in [−1, 1].",
    },
    step: {
      prompt:
        "Which interval gives the inputs of the central tangent branch between the asymptotes nearest 0?",
      choices: ["[−π/2, π/2]", "(−π, π)", "(−π/2, π/2)"],
      answer: "(−π/2, π/2)",
      explanation:
        "Cosine is zero at −π/2 and π/2. The quotient sin x / cos x is undefined there. Exclude both endpoints.",
    },
    retry: {
      prompt: "Which point lies on the graph of y = arctan x?",
      choices: ["(−1, −π/4)", "(−1, −π/2)", "(−1, 3π/4)"],
      answer: "(−1, −π/4)",
      explanation: "Only −π/4 lies in the central branch and has tangent −1.",
    },
    returnTask: {
      prompt:
        "Which inverse graph contains (−1, −π/2)? What happens to arctan x as x decreases without bound? Why is arccos(−3) undefined over the reals?",
      choices: [
        "Arctangent contains it. Arctangent reaches −π/2. Cosine cannot equal −3.",
        "Arcsine contains it. Arctangent approaches −π/2. Cosine cannot equal −3.",
        "Arcsine contains it. Arctangent approaches −π/2. Cosine cannot take negative inputs.",
      ],
      answer: "Arcsine contains it. Arctangent approaches −π/2. Cosine cannot equal −3.",
      explanation:
        "Since sin(−π/2) = −1, arcsin(−1) = −π/2. The left asymptote of the central tangent branch gives the lower limit −π/2 for arctangent. Cosine has range [−1, 1], which excludes −3.",
    },
    target: "exit ticket",
    version: 3,
  },
  "3.10": {
    title: "Exclude zeros from strict inequalities",
    earlierLesson: "Integrated Math 3, Lesson 1.7",
    entry: {
      prompt: "Solve (cos x + 1)(sin x − 1/2) < 0 on [0, 2π).",
      choices: ["[0, π/6) ∪ (5π/6, 2π)", "(π/6, 5π/6)", "[0, π/6) ∪ (5π/6, π) ∪ (π, 2π)"],
      answer: "[0, π/6) ∪ (5π/6, π) ∪ (π, 2π)",
      explanation:
        "The first factor is positive except at π, where it is zero. The second is negative before π/6 and after 5π/6. Exclude π because a zero product is not negative.",
    },
    step: {
      prompt: "Does u = 4 satisfy (u − 4)(u − 9) < 0?",
      choices: [
        "No. The product is zero.",
        "Yes. The second factor is negative.",
        "Yes. Zero satisfies the inequality.",
      ],
      answer: "No. The product is zero.",
      explanation:
        "Substitute 4 to get 0 times −5. The product is zero. A strict inequality requires a value below zero.",
    },
    retry: {
      prompt: "Which values satisfy (v + 6)(v − 2) < 0?",
      choices: ["[−6, 2]", "(−6, 2)", "(−∞, −6) ∪ (2, ∞)"],
      answer: "(−6, 2)",
      explanation:
        "The factors have opposite signs between −6 and 2. Both endpoints give a zero product, so exclude them.",
    },
    returnTask: {
      prompt: "Solve (1 − sin t)(cos t + √2/2) > 0 on [0, 2π).",
      choices: [
        "[0, π/2) ∪ (π/2, 3π/4) ∪ (5π/4, 2π)",
        "[0, 3π/4) ∪ (5π/4, 2π)",
        "[0, π/2) ∪ (π/2, 3π/4] ∪ (5π/4, 2π)",
      ],
      answer: "[0, π/2) ∪ (π/2, 3π/4) ∪ (5π/4, 2π)",
      explanation:
        "Cosine is above −√2/2 before 3π/4 and after 5π/4. The first factor is positive except at π/2. Remove that point because the product is zero.",
    },
    target: "Independent Practice Problem 3",
    version: 4,
  },
  "3.11": {
    title: "Find intersections by taking the reciprocal of secant",
    earlierLesson: "Integrated Math 3, Lesson 7.6",
    entry: {
      prompt: "Where do y = 3 sec x + 4 and y = 4 + 2√3 intersect on [0, 2π)? Give the x-values.",
      choices: ["π/6 and 11π/6", "π/3 and 5π/3", "No intersections"],
      answer: "π/6 and 11π/6",
      explanation:
        "Subtract 4 and divide by 3 to get sec x = 2√3/3. Its reciprocal gives cos x = 3/(2√3) = √3/2. Both π/6 and 11π/6 give that cosine.",
    },
    step: {
      prompt: "Which value of a solves 1/a = −7/3?",
      choices: ["−7/3", "−3/7", "3/7"],
      answer: "−3/7",
      explanation: "Multiply both sides by 3a to get 3 = −7a. Divide by −7 to get a = −3/7.",
    },
    retry: {
      prompt: "Solve 1/b = 3√2/2 for b.",
      choices: ["3√2/2", "√2/2", "√2/3"],
      answer: "√2/3",
      explanation: "Multiply by 2b to get 2 = 3√2 b. Divide by 3√2 and simplify to get b = √2/3.",
    },
    returnTask: {
      prompt:
        "Find all x in [0, 2π) where the graphs of y = 6 sec x − 1 and y = −1 − 4√3 intersect.",
      choices: ["2π/3 and 4π/3", "5π/6 and 7π/6", "No intersections"],
      answer: "5π/6 and 7π/6",
      explanation:
        "Add 1 and divide by 6 to get sec x = −2√3/3. Thus cos x = −√3/2. The two angles are 5π/6 and 7π/6. Each gives 6 sec x = −4√3.",
    },
    target: "Independent Practice Problem 4",
    version: 3,
  },
  "3.12": {
    title: "Retain domain restrictions when factors cancel",
    earlierLesson: "Integrated Math 3, Lesson 7.1",
    entry: {
      prompt:
        "Simplify (csc² x − 1)/cos² x. Which expression and restrictions preserve the original domain?",
      choices: [
        "csc² x with sin x ≠ 0 only",
        "sec² x with sin x ≠ 0 and cos x ≠ 0",
        "csc² x with sin x ≠ 0 and cos x ≠ 0",
      ],
      answer: "csc² x with sin x ≠ 0 and cos x ≠ 0",
      explanation:
        "Cosecant requires sin x ≠ 0. The denominator requires cos x ≠ 0. Replace csc² x − 1 with cos² x / sin² x. Cancel cos² x and retain both restrictions.",
    },
    step: {
      prompt: "Simplify (u² − 25)/(u − 5). Which answer retains the original domain?",
      choices: ["u + 5 for u ≠ 5", "u + 5 for all real u", "u + 5 for u ≠ −5"],
      answer: "u + 5 for u ≠ 5",
      explanation:
        "The denominator excludes 5. Factor the numerator as (u − 5)(u + 5). Cancel u − 5 only where it is nonzero.",
    },
    retry: {
      prompt: "Which expression has the same values and domain as (v + 7)/(v(v + 7))?",
      choices: ["1/v for v ≠ 0 only", "1/v for v ≠ 0 and v ≠ −7", "1/v for v ≠ 0 and v ≠ 7"],
      answer: "1/v for v ≠ 0 and v ≠ −7",
      explanation:
        "The original denominator is zero at 0 and −7. Cancel v + 7 to get 1/v. Keep both exclusions.",
    },
    returnTask: {
      prompt: "Simplify 3 tan² t / sin² t and retain all original restrictions.",
      choices: [
        "3 sec² t with sin t ≠ 0 and cos t ≠ 0",
        "3 sec² t with cos t ≠ 0 only",
        "3 csc² t with sin t ≠ 0 and cos t ≠ 0",
      ],
      answer: "3 sec² t with sin t ≠ 0 and cos t ≠ 0",
      explanation:
        "Tangent requires cos t ≠ 0. Division by sin² t requires sin t ≠ 0. Write tan² t as sin² t / cos² t. Cancel sin² t to obtain 3 sec² t with both exclusions.",
    },
    target: "Independent Practice Problem 1",
    version: 5,
  },
  "3.13": {
    title: "Multiply both coordinates by a negative radius",
    earlierLesson: "AP Precalculus, Topic 3.3",
    entry: {
      prompt: "Which rectangular point represents the polar point (−10, π/6)?",
      choices: ["(5√3, 5)", "(−5√3, −5)", "(−5√3, 5)"],
      answer: "(−5√3, −5)",
      explanation:
        "The unit circle point is (√3/2, 1/2). Multiply both coordinates by −10. Both results are negative, so the point lies in quadrant III.",
    },
    step: {
      prompt: "Multiply both coordinates of (3/5, 4/5) by −15. Which point results?",
      choices: ["(−9, 12)", "(9, 12)", "(−9, −12)"],
      answer: "(−9, −12)",
      explanation: "Multiply −15 by 3/5 to get −9. Multiply −15 by 4/5 to get −12.",
    },
    retry: {
      prompt: "What point results when you multiply both coordinates of (−5/13, 12/13) by −26?",
      choices: ["(10, −24)", "(−10, 24)", "(10, 24)"],
      answer: "(10, −24)",
      explanation:
        "The first product is positive because both factors are negative. The second is negative. The products are 10 and −24.",
    },
    returnTask: {
      prompt: "Convert the polar point (−12, 5π/6) to rectangular coordinates.",
      choices: ["(−6√3, 6)", "(6√3, 6)", "(6√3, −6)"],
      answer: "(6√3, −6)",
      explanation:
        "At 5π/6 the unit circle point is (−√3/2, 1/2). Multiply both coordinates by −12. This gives (6√3, −6) in quadrant IV.",
    },
    target: "Independent Practice Problem 1",
    version: 3,
  },
  "3.14": {
    title: "Trace a polar curve across a change in radius sign",
    earlierLesson: "AP Precalculus, Topic 3.13",
    entry: {
      prompt:
        "Trace r = 5 cos(2θ) as θ increases from 0 to π/2. Which path gives the endpoints, quadrants and direction?",
      choices: [
        "(5, 0) through I to the pole, then through III to (0, −5)",
        "(5, 0) through I to the pole, then through I to (0, 5)",
        "(0, −5) through III to the pole, then through I to (5, 0)",
      ],
      answer: "(5, 0) through I to the pole, then through III to (0, −5)",
      explanation:
        "The radius starts at 5 and reaches 0 at π/4. It then becomes negative. The ray points into quadrant I, so the point moves through III. At π/2 the radius is −5.",
    },
    step: {
      prompt: "Which polar point with positive radius gives the same location as (−7, π/3)?",
      choices: ["(7, π/3)", "(7, 4π/3)", "(7, 2π/3)"],
      answer: "(7, 4π/3)",
      explanation:
        "Reverse the ray by adding π to π/3. This gives 4π/3. Use the positive radius 7.",
    },
    retry: {
      prompt: "Which quadrant contains the polar point (−9, 7π/6)?",
      choices: ["III", "IV", "I"],
      answer: "I",
      explanation:
        "Add π to 7π/6 to get 13π/6. Subtract 2π to get π/6. A radius of 9 on that ray gives a point in quadrant I.",
    },
    returnTask: {
      prompt:
        "Trace r = 7 cos(2θ) as θ increases from π to 3π/2. Which path gives the endpoints, quadrants and direction?",
      choices: [
        "(−7, 0) through III to the pole, then through III to (0, −7)",
        "(−7, 0) through III to the pole, then through I to (0, 7)",
        "(0, 7) through I to the pole, then through III to (−7, 0)",
      ],
      answer: "(−7, 0) through III to the pole, then through I to (0, 7)",
      explanation:
        "The radius falls from 7 to 0 at θ = 5π/4. The point moves through quadrant III to the pole. A negative radius then places it in quadrant I. The final radius −7 gives (0, 7).",
    },
    target: "Independent Practice Problem 2",
    version: 4,
  },
  "3.15": {
    title: "Distance from the pole with negative radii",
    earlierLesson: "Integrated Math 1, Lesson 1.5",
    entry: {
      prompt:
        "As θ increases, r rises steadily from −11 to −5. What happens to the distance from the pole?",
      choices: ["It increases by 6 units.", "It stays at 11 units.", "It decreases by 6 units."],
      answer: "It decreases by 6 units.",
      explanation:
        "Distance equals |r|. The distances are 11 and 5. As the negative radius increases, the distance decreases by 11 − 5 = 6 units.",
    },
    step: {
      prompt: "Which comparison of absolute values is true?",
      choices: ["|−13| > |−9|", "|−13| < |−9|", "|−13| = |−9|"],
      answer: "|−13| > |−9|",
      explanation:
        "The distances from zero are 13 and 9. Since 13 > 9, the first absolute value is greater.",
    },
    retry: {
      prompt: "A number changes from −4 to −12. What is the change in its absolute value?",
      choices: ["It decreases by 8.", "It increases by 8.", "It increases by 16."],
      answer: "It increases by 8.",
      explanation:
        "The absolute value changes from 4 to 12. Subtract 4 from 12 to get an increase of 8.",
    },
    returnTask: {
      prompt:
        "A polar radius falls steadily from −2 to −9 and then rises steadily to −6. How does the distance from the pole change?",
      choices: [
        "It increases by 7, then decreases by 3.",
        "It decreases by 7, then increases by 3.",
        "It increases by 7, then increases by 3.",
      ],
      answer: "It increases by 7, then decreases by 3.",
      explanation:
        "Take the absolute values to get distances of 2, 9 and 6. The distance first increases by 7 units. It then decreases by 3 units.",
    },
    target: "Independent Practice Problem 1",
    version: 3,
  },
  "4.1": {
    title: "Limit the arc to the given time interval",
    earlierLesson: "Integrated Math 1, Lesson 3.2",
    entry: {
      prompt: "For x = 3t + 1 and y = t² with 1 ≤ t ≤ 4, which x-values occur?",
      choices: ["1 ≤ x ≤ 4", "4 ≤ x ≤ 13", "All real numbers"],
      answer: "4 ≤ x ≤ 13",
      explanation: "The x-coordinate increases from 3(1) + 1 = 4 to 3(4) + 1 = 13.",
    },
    step: {
      prompt: "If h(t) = 2t − 5, what are h(1) and h(6), in order?",
      choices: ["1 and 6", "−3 and 12", "−3 and 7"],
      answer: "−3 and 7",
      explanation: "Substitute each time. The values are 2 − 5 and 12 − 5.",
    },
    retry: {
      prompt: "If x(t) = 7 − 3t, find x(0) and x(2), in order.",
      choices: ["7 and 1", "0 and 2", "7 and 13"],
      answer: "7 and 1",
      explanation: "The first value is 7. Subtract 3 times 2 from 7 for the second value.",
    },
    returnTask: {
      prompt: "For x = 6 − 2t and y = t² with 0 ≤ t ≤ 5, which part of the parabola do you trace?",
      choices: ["From x = 0 to x = 5", "From x = 6 to x = −4", "The entire parabola"],
      answer: "From x = 6 to x = −4",
      explanation: "At t = 0 the point is (6, 0). At t = 5 it is (−4, 25). The motion goes left.",
    },
    target: "exit ticket",
    version: 3,
  },
  "4.2": {
    title: "Test both coordinates at the same time",
    earlierLesson: "Compare the coordinates of two ordered pairs.",
    entry: {
      prompt: "A(t) = (t, 2t) and B(t) = (6 − t, 5). Do the objects collide?",
      choices: ["Yes, at t = 3", "Yes, at t = 2.5", "No"],
      answer: "No",
      explanation: "Only t = 3 gives equal first coordinates. The heights are then 6 and 5.",
    },
    step: {
      prompt: "Which condition makes (4, k) and (h, 9) equal?",
      choices: ["h = 4 and k = 9", "h = 9 and k = 4", "k = h"],
      answer: "h = 4 and k = 9",
      explanation: "Match first coordinates with first coordinates. Then match second coordinates.",
    },
    retry: {
      prompt: "Which point equals (2 + 5, 3 − 7)?",
      choices: ["(7, 4)", "(7, −4)", "(−4, 7)"],
      answer: "(7, −4)",
      explanation: "Keep the coordinate order. The second difference is negative.",
    },
    returnTask: {
      prompt: "When do A(t) = (2t, t + 6) and B(t) = (12 − t, 14 − t) meet?",
      choices: ["At t = 4", "At t = 6", "Never"],
      answer: "At t = 4",
      explanation: "Solving 2t = 12 − t gives 4. At that time both objects are at (8, 10).",
    },
    target: "Independent Practice Problem 3",
    version: 3,
  },
  "4.3": {
    title: "Divide the vertical rate by the horizontal rate",
    earlierLesson: "Integrated Math 1, Lesson 4.2",
    entry: {
      prompt:
        "The average rates of x and y on the same interval are −4 and 10. Find the secant slope in the xy-plane.",
      choices: ["−5/2", "10", "−2/5"],
      answer: "−5/2",
      explanation: "Divide the change in y by the change in x. The time factors cancel in 10/(−4).",
    },
    step: {
      prompt: "A line rises 12 units as you move 3 units left. What is its slope?",
      choices: ["4", "−1/4", "−4"],
      answer: "−4",
      explanation: "The horizontal change is −3. Divide 12 by −3.",
    },
    retry: {
      prompt: "A line passes through (1, 8) and (6, 2). Find its slope.",
      choices: ["−6/5", "−5/6", "6/5"],
      answer: "−6/5",
      explanation: "Use (2 − 8)/(6 − 1) = −6/5.",
    },
    returnTask: {
      prompt:
        "Over 3 seconds, the average horizontal and vertical rates are 5 and −2 units per second. Find the path's secant slope.",
      choices: ["−2", "−5/2", "−2/5"],
      answer: "−2/5",
      explanation: "The displacements are 15 and −6. Divide −6 by 15 to get −2/5.",
    },
    target: "Independent Practice Problem 2",
    version: 3,
  },
  "4.4": {
    title: "Use signed rates in a line segment model",
    earlierLesson: "AP Precalculus, Topic 4.3",
    entry: {
      prompt:
        "A point moves at constant velocity from (9, 1) to (1, 13) in 4 seconds. Starting at t = 0, which equations fit?",
      choices: ["x = 9 − 8t, y = 1 + 12t", "x = 9 + 2t, y = 1 + 3t", "x = 9 − 2t, y = 1 + 3t"],
      answer: "x = 9 − 2t, y = 1 + 3t",
      explanation: "The changes are −8 and 12. Divide each by 4 to get the two rates.",
    },
    step: {
      prompt: "A coordinate changes from 14 to 2 in 6 seconds. Find its average rate per second.",
      choices: ["2", "−2", "−12"],
      answer: "−2",
      explanation: "Subtract the initial value from the final value. Divide −12 by 6.",
    },
    retry: {
      prompt: "A height changes from −3 to 12 in 5 seconds. Find its average rate per second.",
      choices: ["15", "−3", "3"],
      answer: "3",
      explanation: "The change is 12 − (−3) = 15. Divide by 5.",
    },
    returnTask: {
      prompt:
        "A point moves at constant velocity from (−2, 7) at t = 0 to (13, 1) at t = 3. Which equations fit for 0 ≤ t ≤ 3?",
      choices: ["x = −2 + 15t, y = 7 − 6t", "x = −2 + 5t, y = 7 + 2t", "x = −2 + 5t, y = 7 − 2t"],
      answer: "x = −2 + 5t, y = 7 − 2t",
      explanation: "The rates are 15/3 and −6/3. At t = 3 the coordinates must be 13 and 1.",
    },
    target: "Independent Practice Problem 4",
    version: 3,
  },
  "4.5": {
    title: "Compare secant signs on two semicircles",
    earlierLesson: "Integrated Math 1, Lesson 4.2",
    entry: {
      prompt:
        "On x² + y² = 25, x changes from 3 to 4. Find the upper and lower secant slopes, in order.",
      choices: ["−1 and 1", "1 and 1", "1 and −1"],
      answer: "−1 and 1",
      explanation:
        "The upper y-values change from 4 to 3. The lower values change from −4 to −3. Both runs are 1.",
    },
    step: {
      prompt: "What is the signed vertical change from (1, −8) to (3, −5)?",
      choices: ["3", "−3", "−13"],
      answer: "3",
      explanation: "Subtract the starting value. The result is −5 − (−8) = 3.",
    },
    retry: {
      prompt: "As x increases, y moves from −2 to −9. What is the change in y?",
      choices: ["7", "−7", "−11"],
      answer: "−7",
      explanation: "Compute the final value minus the initial value. Use −9 − (−2).",
    },
    returnTask: {
      prompt:
        "On x² + y² = 289, find the upper and lower secant slopes from (17, 0) to x = 15, in order.",
      choices: ["−4 and 4", "4 and −4", "−4 and −4"],
      answer: "−4 and 4",
      explanation: "The heights are 8 and −8. Divide each by 15 − 17 = −2.",
    },
    target: "Guided Practice Problem 1",
    version: 3,
  },
  "4.6": {
    title: "Recover the center by completing both squares",
    earlierLesson: "Integrated Math 2, Lesson 11.4",
    entry: {
      prompt: "Find the center of x² + 10x + y² − 6y = 2.",
      choices: ["(5, −3)", "(−5, 3)", "(−10, 6)"],
      answer: "(−5, 3)",
      explanation: "Add 25 and 9 to both sides. The equation becomes (x + 5)² + (y − 3)² = 36.",
    },
    step: {
      prompt: "Which expression equals (u − 9)²?",
      choices: ["u² − 18u + 81", "u² − 9u + 81", "u² − 81"],
      answer: "u² − 18u + 81",
      explanation: "Both cross products are −9u. Add them to get −18u.",
    },
    retry: {
      prompt: "What constant makes v² + 16v a perfect square when you add it?",
      choices: ["16", "64", "256"],
      answer: "64",
      explanation: "Half of 16 is 8. Add 8² to get (v + 8)².",
    },
    returnTask: {
      prompt: "Find the center of x² − 14x + y² + 4y = 11.",
      choices: ["(−7, 2)", "(7, −2)", "(14, −4)"],
      answer: "(7, −2)",
      explanation: "Add 49 and 4 to obtain (x − 7)² + (y + 2)² = 64.",
    },
    target: "Independent Practice Problem 3",
    version: 3,
  },
  "4.7": {
    title: "Choose the inverse that respects the parameter domain",
    earlierLesson: "Integrated Math 3, Lesson 4.2",
    entry: {
      prompt: "If x = t² + 5 for t ≤ 0, which inverse gives t for x ≥ 5?",
      choices: ["t = √(x − 5)", "t = −√(x − 5)", "t = ±√(x − 5)"],
      answer: "t = −√(x − 5)",
      explanation:
        "The inverse must return a nonpositive parameter. Only the negative branch does this for all x ≥ 5.",
    },
    step: {
      prompt: "Which solution of z² = 81 satisfies z ≤ 0?",
      choices: ["9", "−9", "Both roots"],
      answer: "−9",
      explanation: "Both squares equal 81. Only −9 meets the restriction.",
    },
    retry: {
      prompt: "Solve (t − 2)² = 16 for t ≥ 2.",
      choices: ["6", "−2", "Both −2 and 6"],
      answer: "6",
      explanation: "The difference t − 2 must be nonnegative. Set it equal to 4.",
    },
    returnTask: {
      prompt: "For x = (t + 3)² and t ≥ −3, find the inverse on x ≥ 0.",
      choices: ["t = −3 − √x", "t = −3 + √x", "t = 3 + √x"],
      answer: "t = −3 + √x",
      explanation: "Here t + 3 is nonnegative. Take the principal square root and subtract 3.",
    },
    target: "Independent Practice Problem 4",
    version: 3,
  },
  "4.8": {
    title: "Scale the dot product to find the cosine",
    earlierLesson: "AP Precalculus, Topic 4.8",
    entry: {
      prompt:
        "Two vectors have lengths 4 and 6. Their dot product is −12. Find the angle between them.",
      choices: ["120°", "60°", "90°"],
      answer: "120°",
      explanation: "The cosine is −12/(4 × 6) = −1/2. The angle between the vectors is 120°.",
    },
    step: {
      prompt: "What is the product of the lengths of (6, 8) and (0, 4)?",
      choices: ["14", "40", "32"],
      answer: "40",
      explanation: "The lengths are √(36 + 64) = 10 and 4. Their product is 40.",
    },
    retry: {
      prompt:
        "Two vectors have lengths 3 and 10 and dot product 18. Find the cosine of the angle between them.",
      choices: ["6", "5/3", "3/5"],
      answer: "3/5",
      explanation: "Compute 18/(3 × 10) and reduce the fraction.",
    },
    returnTask: {
      prompt: "Vectors of lengths 5 and 8 have dot product 20. Find the angle between them.",
      choices: ["30°", "120°", "60°"],
      answer: "60°",
      explanation: "Divide 20 by 40. The cosine is 1/2, so the angle is 60°.",
    },
    target: "Independent Practice Problem 4",
    version: 3,
  },
  "4.9": {
    title: "Distinguish distance traveled from distance to the origin",
    earlierLesson: "AP Precalculus, Topic 4.8",
    entry: {
      prompt:
        "A point starts at (4, 0) and moves with constant velocity (3, 4) for 2 seconds. How far does it travel?",
      choices: ["√164", "5", "10"],
      answer: "10",
      explanation:
        "The speed is 5 units per second. The distance traveled is 5 × 2 = 10 units. The final point (10, 8) is √164 units from the origin.",
    },
    step: {
      prompt: "Find the length of the vector (−8, 6).",
      choices: ["2", "14", "10"],
      answer: "10",
      explanation: "The length is √(64 + 36) = 10.",
    },
    retry: {
      prompt: "Find the length of the vector (8, −15).",
      choices: ["17", "23", "7"],
      answer: "17",
      explanation: "The squared length is 64 + 225 = 289. Its square root is 17.",
    },
    returnTask: {
      prompt:
        "A point starts at (−6, 0) and moves with constant velocity (2, 0) for 5 seconds. Find the distance traveled and the final distance from the origin, in order.",
      choices: ["10 and 4", "4 and 10", "10 and 10"],
      answer: "10 and 4",
      explanation: "The point travels 2 × 5 units. Its final position is (4, 0).",
    },
    target: "Independent Practice Problem 4",
    version: 3,
  },
  "4.10": {
    title: "Use a row and a column for each product entry",
    earlierLesson: "AP Precalculus, Topic 4.8",
    entry: {
      prompt:
        "A = [[2, 5], [3, 1]] and B = [[4, 2], [1, 6]]. Find the entry in row 1, column 2 of AB.",
      choices: ["34", "10", "13"],
      answer: "34",
      explanation: "Use row 1 of A and column 2 of B. Compute 2 × 2 + 5 × 6.",
    },
    step: {
      prompt: "What is the dot product of (3, −2) and (5, 4)?",
      choices: ["23", "−8", "7"],
      answer: "7",
      explanation: "Multiply the first components and the second components. Add 15 and −8.",
    },
    retry: {
      prompt: "Compute the product of row [4, 1] and column [−3, 5]ᵀ.",
      choices: ["−12", "17", "−7"],
      answer: "−7",
      explanation: "Add the products 4 × (−3) and 1 × 5.",
    },
    returnTask: {
      prompt:
        "A = [[1, 3], [−2, 4]] and B = [[5, 6], [2, 3]]. Find the entry in row 2, column 1 of AB.",
      choices: ["−4", "−2", "0"],
      answer: "−2",
      explanation: "Take row 2 of A and column 1 of B. The result is −10 + 8 = −2.",
    },
    target: "Independent Practice Problem 2",
    version: 3,
  },
  "4.11": {
    title: "Subtract signed products to test for an inverse",
    earlierLesson: "Multiply signed numbers.",
    entry: {
      prompt: "For [[3, −2], [6, 4]], what is the determinant and does an inverse exist?",
      choices: ["0, no", "24, yes", "−24, yes"],
      answer: "24, yes",
      explanation:
        "Subtract the second product from the first. The result 12 − (−12) = 24 is nonzero.",
    },
    step: {
      prompt: "What is the product of −7 and 3?",
      choices: ["−21", "21", "−4"],
      answer: "−21",
      explanation: "One factor is negative. The product is negative.",
    },
    retry: {
      prompt: "What is (−4) × (−6)?",
      choices: ["−24", "24", "−10"],
      answer: "24",
      explanation: "Two negative factors give a positive product.",
    },
    returnTask: {
      prompt: "For [[−2, 5], [4, −10]], what is the determinant and does an inverse exist?",
      choices: ["0, no", "40, yes", "−40, yes"],
      answer: "0, no",
      explanation: "The determinant is 20 − 20 = 0. The second row is −2 times the first.",
    },
    target: "Independent Practice Problem 1",
    version: 3,
  },
  "4.12": {
    title: "Use the magnitude of the determinant for area",
    earlierLesson: "Integrated Math 1, Lesson 1.5",
    entry: {
      prompt: "A linear map has determinant −6. What is the image area of a triangle of area 7?",
      choices: ["−42", "13", "42"],
      answer: "42",
      explanation:
        "Multiply the area by |−6| = 6. The negative sign indicates a reversal of orientation.",
    },
    step: {
      prompt: "What is the absolute value of −11?",
      choices: ["−11", "11", "0"],
      answer: "11",
      explanation: "The distance from −11 to zero is 11.",
    },
    retry: {
      prompt: "What is |3 − 12|?",
      choices: ["−9", "15", "9"],
      answer: "9",
      explanation: "Evaluate 3 − 12 first. The magnitude of −9 is 9.",
    },
    returnTask: {
      prompt: "The matrix [[0, 3], [2, 0]] acts on a region of area 9. Find the image area.",
      choices: ["−54", "15", "54"],
      answer: "54",
      explanation: "The determinant is 0 − 6 = −6. Multiply 9 by its absolute value.",
    },
    target: "exit ticket",
    version: 3,
  },
  "4.13": {
    title: "Apply two transformations in the specified order",
    earlierLesson: "AP Precalculus, Topic 4.12",
    entry: {
      prompt:
        "First multiply the x-coordinate by 4. Then swap coordinates. What is the image of (2, 3)?",
      choices: ["(3, 8)", "(12, 2)", "(8, 3)"],
      answer: "(3, 8)",
      explanation: "The first step gives (8, 3). Swap those coordinates to get (3, 8).",
    },
    step: {
      prompt: "What is the image of (−2, 5) when you swap coordinates?",
      choices: ["(2, −5)", "(−5, 2)", "(5, −2)"],
      answer: "(5, −2)",
      explanation: "The old second coordinate becomes the new first coordinate.",
    },
    retry: {
      prompt: "Stretch only the horizontal coordinate by a factor of 3. Where does (4, −1) go?",
      choices: ["(12, −1)", "(4, −3)", "(12, −3)"],
      answer: "(12, −1)",
      explanation: "Multiply 4 by 3. The vertical coordinate stays at −1.",
    },
    returnTask: {
      prompt:
        "Using column vectors, which matrix first swaps the coordinates and then doubles the y-coordinate?",
      choices: ["[[0, 1], [2, 0]]", "[[0, 2], [1, 0]]", "[[2, 0], [0, 1]]"],
      answer: "[[0, 1], [2, 0]]",
      explanation:
        "The point (x, y) becomes (y, x) and then (y, 2x). Read each output from one row.",
    },
    target: "Independent Practice Problem 2",
    version: 3,
  },
  "4.14": {
    title: "Recover a state two periods earlier",
    earlierLesson: "AP Precalculus, Topic 4.10",
    entry: {
      prompt:
        "The inverse transition sends (a, b) to (a − b, 2b). Today the state is (17, 3). What was it two periods ago?",
      choices: ["(14, 6)", "(8, 12)", "(11, 9)"],
      answer: "(8, 12)",
      explanation: "One inverse step gives (14, 6). The next gives (14 − 6, 2 × 6) = (8, 12).",
    },
    step: {
      prompt:
        "Multiply [[1, −1], [0, 2]] by the column vector (13, 4)ᵀ. Which pair gives the entries?",
      choices: ["(9, 8)", "(17, 8)", "(9, 4)"],
      answer: "(9, 8)",
      explanation: "The top entry is 13 − 4. The bottom entry is 2 × 4.",
    },
    retry: {
      prompt: "The rule for one inverse step is (a, b) → (a − b, 2b). Apply it once to (12, 5).",
      choices: ["(17, 10)", "(7, 10)", "(7, 5)"],
      answer: "(7, 10)",
      explanation: "Use the original value of b in both calculations. Subtract 5 and double 5.",
    },
    returnTask: {
      prompt:
        "The inverse transition matrix is [[1, −1], [0, 2]]. The current column has entries (26, 4). Find the entries two periods earlier.",
      choices: ["(22, 8)", "(14, 16)", "(18, 12)"],
      answer: "(14, 16)",
      explanation:
        "Apply the inverse to get (22, 8). Apply it again to get (14, 16). The total stays at 30.",
    },
    target: "Independent Practice Problem 2",
    version: 3,
  },
};

export const writtenChecks: Record<string, (typeof checks)[keyof typeof checks]> = checks;
