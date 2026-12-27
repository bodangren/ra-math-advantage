// Supply review text for published questions without changing stored activities or grading.
const feedback: Record<string, { answer: string; explanation: string; prompt?: string }> = {
  "The x-intercepts of y = f(x) are also called:": {
    answer: "the zeros",
    explanation: "At each x-intercept, $f(x)=0$. The x-coordinate of that point is a zero of $f$.",
    prompt:
      "What is another name for the x-coordinates of the points where $y=f(x)$ meets the x-axis?",
  },
  "A parabola that doesn't cross the x-axis has:": {
    answer: "no real solutions",
    explanation:
      "If the parabola never meets the x-axis, $f(x)=0$ has no real solutions. If it touches the axis at its vertex without crossing it, there is one real solution.",
    prompt:
      "If the graph of a quadratic function $f$ never meets the x-axis, how many real solutions does $f(x)=0$ have?",
  },
  "What is i^2?": {
    answer: "-1",
    explanation:
      "The imaginary unit $i$ satisfies $i^2=-1$. Replace each pair of factors of $i$ with $-1$.",
  },
  "What is the conjugate of 3 + 4i?": {
    answer: "3 - 4i",
    explanation:
      "Keep the real part, $3$. Change the sign of the imaginary part from $4$ to $-4$ to get $3-4i$.",
  },
  "If (x-3)(x+5) = 0, what are the solutions?": {
    answer: "x = 3 or x = -5",
    explanation:
      "A product is zero if at least one factor is zero. Solve $x-3=0$ and $x+5=0$ to get $3$ and $-5$.",
  },
  "What comes FIRST when factoring?": {
    answer: "Look for a GCF",
    explanation:
      "Check all terms for a greatest common factor (GCF). Factoring it out can simplify the remaining expression.",
  },
  "What value completes x^2 + 10x + ___ to make a perfect square?": {
    answer: "25",
    explanation: "Half of $10$ is $5$. Square $5$ to get $25$, so $x^2+10x+25=(x+5)^2$.",
  },
  "If (x - 3)^2 = 16, what are the solutions?": {
    answer: "x = 7 or x = -1",
    explanation:
      "Both $4$ and $-4$ have a square of $16$. Add $3$ to each value to get $x=7$ or $x=-1$.",
  },
  "If the inequality is x^2 - 4 > 0, are the boundary values included?": {
    answer: "No",
    explanation:
      "At $x=-2$ and $x=2$, the expression equals zero. The strict inequality $x^2-4>0$ excludes both values.",
  },
  "What divides the number line into intervals for a quadratic inequality?": {
    answer: "The boundary values",
    explanation:
      "Move all terms to one side. Set the quadratic equal to zero to find the boundary values. Its sign stays the same between consecutive boundaries.",
  },
  "What is the maximum number of solutions for a linear-quadratic system?": {
    answer: "2",
    explanation:
      "Set the linear and quadratic expressions for $y$ equal. The resulting quadratic equation has at most two real solutions, so the graphs can meet at most twice.",
  },
  "When a line is tangent to a parabola, how many solutions are there?": {
    answer: "1",
    explanation:
      "A tangent line and a parabola share one point. The corresponding quadratic equation has one repeated root.",
  },
  "The degree of a polynomial tells you:": {
    answer: "The number of times the graph intersects the x-axis at maximum",
    explanation:
      "Each distinct real zero gives a different linear factor. A polynomial of degree $n$ can have at most $n$ such factors, so it has at most $n$ x-intercepts.",
  },
  "A polynomial function is always:": {
    answer: "Continuous",
    explanation:
      "Each power of $x$ with a nonnegative integer exponent is continuous. Multiplication by constants and addition preserve continuity.",
  },
  "If f(a) < 0 and f(b) > 0 for a polynomial function, what can you conclude?": {
    answer: "There is at least one zero between a and b",
    explanation:
      "A polynomial is continuous. To go from a negative value to a positive value, its graph must meet the x-axis at least once.",
  },
  "A polynomial of degree 4 can have at most how many turning points?": {
    answer: "3",
    explanation:
      "A polynomial of degree $n$ has at most $n-1$ turning points. For degree $4$, the limit is $4-1=3$.",
  },
  "When multiplying $x^2 \\cdot x^3$, the result is:": {
    answer: "$x^5$",
    explanation: "Both powers have the same base. Count the factors of $x$ to get $x^{2+3}=x^5$.",
  },
  "The FOIL method is used to multiply:": {
    answer: "Two binomials",
    explanation:
      "FOIL stands for first, outer, inner, and last. These four products pair each term of one binomial with each term of the other.",
  },
  "If the remainder is 0 when dividing by $(x - a)$, what can you conclude?": {
    answer: "$x - a$ is a factor",
    explanation:
      "A zero remainder gives $p(x)=(x-a)q(x)$, where $q(x)$ is the quotient. This product shows that $x-a$ is a factor.",
  },
  "In Pascal's Triangle, each interior number is the sum of:": {
    answer: "The two numbers directly above it",
    explanation:
      "Use the two entries in the row above. Add the one on the left to the one on the right. For example, the adjacent entries $3$ and $3$ give $6$.",
  },
  "The expansion of $(a + b)^n$ has how many terms?": {
    answer: "n + 1",
    explanation:
      "For a nonnegative integer $n$, the powers of $b$ in the binomial expansion run from $0$ through $n$. That gives $n+1$ terms before simplification.",
    prompt:
      "For a nonnegative integer $n$, how many terms are in the binomial expansion of $(a+b)^n$ before simplification?",
  },
  "The real zeros of a related function correspond to:": {
    answer: "The solutions of the polynomial equation",
    explanation:
      "Write the equation as $p(x)=0$. Each real zero of $p$ gives a real solution of that equation.",
    prompt:
      "For a polynomial equation $p(x)=0$ over the real numbers, what do the real zeros of $p$ represent?",
  },
  "To solve a polynomial equation by graphing, you first:": {
    answer: "Write the equation with 0 on one side",
    explanation:
      "Move all terms to one side to get $p(x)=0$. Graph $y=p(x)$. The x-coordinates where the graph meets the x-axis are the real solutions.",
  },
  "To factor 8x³ + 125y³, what formulas apply?": {
    answer: "Sum of cubes formula",
    explanation:
      "Write $8x^3+125y^3$ as $(2x)^3+(5y)^3$. The sum of cubes factors as $(2x+5y)(4x^2-10xy+25y^2)$.",
  },
  "What is the first step when factoring any polynomial?": {
    answer: "Look for a greatest common factor",
    explanation:
      "Find the greatest common factor of all terms. For example, $3x^2-12=3(x^2-4)$. Now you can factor the difference of squares.",
  },
  "What is the best approach to proving a polynomial identity?": {
    answer: "Transform one side until it matches the other",
    explanation:
      "Use algebraic rules to rewrite one side until it matches the other. Each step must hold for every allowed value of the variables.",
  },
  "Which of the following is a polynomial identity?": {
    answer: "x² - y² = (x - y)(x + y)",
    explanation:
      "Expand $(x-y)(x+y)$ to get $x^2+xy-xy-y^2$. The middle terms cancel for all $x$ and $y$.",
  },
  "If p(3) = 0 when dividing by x - 3, what does this tell us?": {
    answer: "3 is a root of the polynomial",
    explanation:
      "A root is an input that makes the polynomial zero. Since $p(3)=0$, $3$ is a root and $x-3$ is a factor.",
  },
  "What is the depressed polynomial?": {
    answer: "The polynomial with reduced degree after factoring",
    explanation:
      "Here, dividing out a linear factor leaves a quotient whose degree is one less. This lesson calls that quotient the depressed polynomial.",
    prompt:
      "In this lesson, what does “depressed polynomial” mean after you divide out a linear factor?",
  },
  "A polynomial of degree 4 has exactly how many roots in the complex numbers?": {
    answer: "4",
    explanation:
      "The fundamental theorem of algebra gives four complex roots when you count repetitions. For example, $(x-1)^4$ has the root $1$ four times.",
    prompt:
      "Counting multiplicity, which choice gives the exact number of complex roots of a degree 4 polynomial?",
  },
  "If 2 + 3i is a zero of a polynomial with real coefficients, what else must be a zero?": {
    answer: "2 - 3i",
    explanation:
      "For a polynomial with real coefficients, nonreal zeros occur in conjugate pairs. The conjugate of $2+3i$ is $2-3i$.",
  },
  "Which operation on functions requires checking for values that make the denominator zero?": {
    answer: "Division",
    explanation:
      "Division gives the quotient $\\frac{f(x)}{g(x)}$. Exclude each value of $x$ that makes $g(x)=0$ because division by zero is undefined.",
  },
  "For functions f(x) and g(x), [f o g](x) is equal to:": {
    answer: "f(g(x))",
    explanation: "Apply $g$ to $x$ first. Use the result as the input to $f$ to get $f(g(x))$.",
  },
  "To find the inverse of f(x) = 2x + 5, what is the first step?": {
    answer: "Replace f(x) with y",
    explanation: "Write $y=2x+5$ to name the output. Then switch $x$ and $y$ and solve for $y$.",
    prompt:
      "Before you switch $x$ and $y$ to find the inverse of $f(x)=2x+5$, how do you label the output?",
  },
  "If f(a) = b, then f^{-1}(b) equals:": {
    answer: "a",
    explanation:
      "An inverse function reverses the input and output. If $f$ sends $a$ to $b$, then $f^{-1}$ sends $b$ to $a$.",
    prompt: "If $f$ has an inverse and $f(a)=b$, what is $f^{-1}(b)$?",
  },
  "What is the value of 16^(3/4)?": {
    answer: "8",
    explanation: "The fourth root of $16$ is $2$. Raise it to the third power to get $2^3=8$.",
  },
  "The expression x^(2/3) in radical form is:": {
    answer: "cuberoot(x^2)",
    explanation:
      "The denominator $3$ gives the root index. The numerator $2$ gives the power. You can square before or after you take the cube root, so $\\sqrt[3]{x^2}=(\\sqrt[3]{x})^2$.",
    prompt: "Which form of $x^{2/3}$ shows the square inside the cube root?",
  },
  "Which function has a domain of all real numbers?": {
    answer: "g(x) = cuberoot(x)",
    explanation:
      "Every real number has a real cube root. For example, $\\sqrt[3]{-8}=-2$. A negative number has no real square root.",
  },
  "For g(x) = a*sqrt(x - h) + k, what does h represent?": {
    answer: "Horizontal shift",
    explanation:
      "The square root starts where $x-h=0$, so the endpoint has $x$-coordinate $h$. A positive $h$ shifts the graph right. A negative $h$ shifts it left.",
  },
  "Which pair of expressions are like radicals?": {
    answer: "sqrt(8) and 2*sqrt(2)",
    explanation:
      "Simplify $\\sqrt{8}=\\sqrt{4\\cdot 2}=2\\sqrt{2}$. Both expressions now have the same radical, $\\sqrt{2}$.",
    prompt: "Which pair consists of like radicals after simplification?",
  },
  "To rationalize 1/(sqrt(3) - 1), by what would you multiply?": {
    answer: "sqrt(3) + 1",
    explanation:
      "Multiply the numerator and denominator by the conjugate $\\sqrt{3}+1$. The denominator becomes $(\\sqrt{3}-1)(\\sqrt{3}+1)=3-1=2$.",
    prompt:
      "To rationalize $\\frac{1}{\\sqrt{3}-1}$, what do you multiply both the numerator and denominator by?",
  },
  "In √(3x − 5) + 2 = 6, which step leaves the square root alone on the left?": {
    answer: "Subtract 2 from both sides",
    explanation:
      "Subtract $2$ from both sides to cancel the $+2$ on the left. This gives $\\sqrt{3x-5}=4$.",
  },
  "Squaring both sides of √x = −3 gives x = 9. Which equations does 9 satisfy?": {
    answer: "Only the squared equation",
    explanation:
      "The value $9$ satisfies $x=9$. In the original equation, $\\sqrt{9}=3$, so the left side cannot equal $-3$.",
  },
  "Which function represents exponential decay?": {
    answer: "f(x) = (2/3)^x",
    explanation:
      "Each time $x$ increases by $1$, the function value is multiplied by $\\frac{2}{3}$. This factor is between $0$ and $1$, so the values decrease.",
  },
  "What is the horizontal asymptote of f(x) = 2^x?": {
    answer: "y = 0",
    explanation:
      "As $x$ decreases without bound, $2^x$ stays positive and approaches $0$. The graph approaches the line $y=0$.",
  },
  "Consider 4^(5x+1) = 64^7. Keep the left side unchanged. Which base must you use to write 64 as a power with the same base?":
    {
      answer: "4",
      explanation:
        "The left side has base $4$. Since $64=4^3$, you can write the right side as $(4^3)^7=4^{21}$.",
    },
  "If b > 1 and b^x < b^y, what can you conclude about x and y?": {
    answer: "x < y",
    explanation:
      "For $b>1$, the value of $b^x$ increases as $x$ increases. The smaller power must have the smaller exponent.",
  },
  "What is the approximate value of e?": {
    answer: "2.71828...",
    explanation:
      "The constant $e$ is the base of the natural logarithm. Its decimal expansion starts with $2.7182818\\ldots$.",
  },
  "In continuously compounded interest, what does A = Pe^(rt) represent?": {
    answer: "A is the amount after t years",
    explanation:
      "The initial amount is $P$. Multiply it by the growth factor $e^{rt}$ to get the total amount $A$ after $t$ years.",
  },
  "What is the common ratio in the sequence 3, 6, 12, 24, ...?": {
    answer: "2",
    explanation:
      "Divide each term by the term before it. The ratios are $\\frac{6}{3}=\\frac{12}{6}=\\frac{24}{12}=2$.",
  },
  "For a geometric series with a_1 = 2, r = 3, and n = 4, what is S_4?": {
    answer: "80",
    explanation:
      "Start with $2$ and multiply by $3$ to get each next term. Add the first four terms to get $S_4=2+6+18+54=80$.",
  },
  "What does an r^2 value close to 1 indicate about a regression model?": {
    answer: "A strong fit",
    explanation:
      "An $r^2$ close to $1$ means the model explains most of the variation in the observed response values. This indicates a strong fit to those data.",
  },
  "Which type of function grows the fastest for large values of x?": {
    answer: "Exponential",
    explanation:
      "An exponential growth function multiplies a positive value by the same factor greater than $1$ at each unit step. For large enough $x$, it grows faster than linear and quadratic functions.",
    prompt: "For large positive $x$, which grows fastest among $x$, $x^2$ and $b^x$ with $b>1$?",
  },
  "Which equation is the exponential form of $\\log_2 8 = 3$?": {
    answer: "$2^3 = 8$",
    explanation:
      "The logarithm gives the exponent on the base $2$. That exponent is $3$ because $2^3=8$.",
  },
  "What is the domain of $f(x) = \\log_b x$?": {
    answer: "All positive real numbers",
    explanation:
      "For a valid base $b$, the equation $y=\\log_b x$ means $b^y=x$. The values of $b^y$ cover all positive real numbers and never reach zero.",
  },
  "If logb x = logb y, what must be true about x and y?": {
    answer: "x = y",
    explanation:
      "Raise $b$ to the power on each side of the equation. Since $b^{\\log_b x}=x$ and $b^{\\log_b y}=y$, the inputs must be equal.",
  },
  "What property allows you to rewrite logb(m^n) as n logb(m)?": {
    answer: "Power Property",
    explanation:
      "The power property lets you move the exponent outside the logarithm as a factor. For $m>0$, $\\log_b(m^n)=n\\log_b m$.",
  },
  "What is the approximate value of log 8 to the nearest ten-thousandth?": {
    answer: "0.9031",
    explanation:
      "The common logarithm uses base $10$. Since $\\log_{10}8\\approx 0.90308999$, round the fourth decimal place up to get $0.9031$.",
    prompt: "What is $\\log_{10}8$ to the nearest ten-thousandth?",
  },
  "Which expression is equivalent to log_2 11 using the Change of Base Formula?": {
    answer: "log 11 / log 2",
    explanation:
      "Divide the logarithm of the argument by the logarithm of the base. Use the same base for both logarithms to get $\\log_2 11=\\frac{\\log 11}{\\log 2}$.",
  },
  "What is the value of ln(e^3)?": {
    answer: "3",
    explanation:
      "The natural logarithm returns the exponent on base $e$. The exponent in $e^3$ is $3$.",
  },
  "Which equation is equivalent to ln(x) = 5?": {
    answer: "x = e^5",
    explanation:
      "The natural logarithm has base $e$. The equation $\\ln(x)=5$ means that raising $e$ to the fifth power gives $x$.",
  },
  "What is an excluded value for the expression `(x^2 - 4) / (x^2 - x - 6)`?": {
    answer: "x = 3",
    explanation:
      "Factor the denominator as $(x-3)(x+2)$. Exclude both $3$ and $-2$ from the original expression. Only $3$ is positive.",
    prompt: "Which choice lists only the positive excluded value of $\\frac{x^2-4}{x^2-x-6}$?",
  },
  "To divide rational expressions, you should:": {
    answer: "Multiply by the reciprocal of the divisor",
    explanation:
      "Dividing by $\\frac{a}{b}$ is equivalent to multiplying by $\\frac{b}{a}$. Keep the original restrictions and exclude zeros of the divisor.",
  },
  "What is the first step when adding rational expressions with unlike denominators?": {
    answer: "Find the least common denominator",
    explanation:
      "Use a common denominator to express both fractions in the same units. The least common denominator uses each required factor to its highest power.",
  },
  "To simplify a complex fraction, you can multiply the numerator and denominator by:": {
    answer: "The least common denominator",
    explanation:
      "Multiply the top and bottom by the least common denominator of the smaller fractions. This clears those fractions and preserves the value where the original expression is defined.",
  },
  "What is the vertical asymptote of g(x) = 1/(x - 3)?": {
    answer: "x = 3",
    explanation:
      "The denominator $x-3$ is zero at $x=3$. The numerator stays at $1$, so the size of the quotient grows without bound near $3$.",
  },
  "What type of graph does the parent reciprocal function f(x) = 1/x produce?": {
    answer: "Hyperbola",
    explanation:
      "The equation $y=1/x$ gives $xy=1$. Its two branches approach the coordinate axes in Quadrants I and III.",
  },
  "Where do vertical asymptotes of a rational function occur?": {
    answer: "Where the denominator equals zero (with no common factors)",
    explanation:
      "Cancel common factors first. At a real zero of the remaining denominator, the quotient grows without bound in magnitude. A fully canceled zero gives a hole.",
  },
  "A rational function has an oblique asymptote when the degree of the numerator is how much greater than the denominator?":
    {
      answer: "1",
      explanation:
        "Polynomial division gives a linear quotient when the degrees differ by one. The remainder divided by the denominator approaches zero as $|x|$ increases.",
    },
  "Which equation represents direct variation?": {
    answer: "y = kx",
    explanation:
      "Direct variation gives a constant ratio $y/x=k$ for $x\\ne 0$. Multiplying by $x$ gives $y=kx$.",
  },
  "If y varies jointly as x and z, which equation represents this relationship?": {
    answer: "y = kxz",
    explanation:
      "Joint variation makes $y$ proportional to the product $xz$. Multiply that product by the constant $k$.",
  },
  "What is the first step in solving a rational equation?": {
    answer: "Find the LCD",
    explanation:
      "First exclude the zeros of the denominators. Then find the least common denominator (LCD) and multiply both sides by it to clear the fractions.",
    prompt:
      "After you exclude values that make a denominator zero, what should you do to clear all denominators in a rational equation?",
  },
  "Which value must be excluded when solving x/(x - 3) = 2?": {
    answer: "x = 3",
    explanation: "At $x=3$, the denominator is $3-3=0$. Division by zero is undefined.",
  },
  "Which sampling method gives every member an equal chance of selection?": {
    answer: "Simple random",
    explanation:
      "In a simple random sample, every group of the specified size has the same chance of selection. This gives each member the same chance.",
  },
  "In which type of study is the effect of a treatment compared?": {
    answer: "Experiment",
    explanation:
      "In an experiment, researchers assign treatments and compare the outcomes of the groups. An observational study records what happens without assigning a treatment.",
    prompt:
      "In which type of study do researchers assign a treatment and compare its effects across groups?",
  },
  "A restaurant uses a random number generator to pick a daily winner from 200 customers. Which best describes the probability of any single customer winning?":
    {
      answer: "1/200",
      explanation:
        "There is one winning number among $200$ equally likely numbers. Each customer has probability $1/200$ of winning.",
    },
  "What does the Law of Large Numbers describe?": {
    answer: "Experimental probability approaches theoretical probability as sample size increases",
    explanation:
      "In independent trials with the same probability, the relative frequency tends toward that probability as the number of trials increases. Individual trials can still move it away.",
  },
  "What is a simulation used for?": {
    answer: "To imitate a process when real experimentation is impractical",
    explanation:
      "A simulation uses a model to repeat a process. The fraction of runs with a given outcome estimates its probability under the model.",
  },
  "A population has values {2, 4, 6, 8, 10}. What is the mean of this population?": {
    answer: "6",
    explanation: "Add the five values and divide by five. The mean is $(2+4+6+8+10)/5=30/5=6$.",
  },
  "For symmetric distributions, which measure describes the center well?": {
    answer: "Mean",
    explanation:
      "In a symmetric data set, equal deviations on opposite sides of the center cancel. The mean and median both give the center.",
    prompt: "Which measure gives the center of a symmetric data set even when there are two modes?",
  },
  "What describes the spread of a symmetric distribution?": {
    answer: "Variance and standard deviation",
    explanation:
      "Variance measures squared distances from the mean. Its square root, the standard deviation, measures spread in the original units.",
  },
  "What does it mean when a z-value is negative?": {
    answer: "The value is below the mean",
    explanation:
      "The formula is $z=(x-\\mu)/\\sigma$. Since $\\sigma>0$, a negative score means $x<\\mu$.",
  },
  "Why might we prefer z-scores over raw values for comparison?": {
    answer: "Z-scores standardize different scales to a common scale",
    explanation:
      "A z-score tells how many standard deviations a value lies above or below its mean. You can compare these positions even when the original units differ.",
  },
  "What happens to the width of a confidence interval as sample size increases?": {
    answer: "It gets narrower",
    explanation:
      "With the same confidence level and variability, the standard error decreases as $1/\\sqrt{n}$. A smaller standard error gives a smaller margin of error.",
    prompt:
      "If confidence level and variability stay the same, what happens to the width of a confidence interval for a mean as the sample size increases?",
  },
  "Which of the following is a way estimates can be misleading?": {
    answer: "Reporting the most favorable point estimate instead of the actual sample proportion",
    explanation:
      "Selecting the most favorable estimate can hide the observed result. Report the sample proportion and the uncertainty of the estimate.",
  },
  "A circle has radius 5. What is the arc length subtended by a central angle of 2 radians?": {
    answer: "10",
    explanation:
      "For an angle in radians, multiply the radius by the angle. Here $s=r\\theta=5(2)=10$ length units.",
  },
  "How many radians are in one full revolution?": {
    answer: "2π",
    explanation:
      "One revolution covers the circumference $2\\pi r$. Divide this length by the radius to get $2\\pi$ radians.",
  },
  "How many radians are in a full circle?": {
    answer: "2π",
    explanation:
      "A half turn is $\\pi$ radians. Two half turns make a full circle of $2\\pi$ radians.",
  },
  "What is the formula for arc length?": {
    answer: "s = rθ",
    explanation:
      "Radian measure is the ratio $\\theta=s/r$. Multiply both sides by the radius to get $s=r\\theta$.",
    prompt: "What is the formula for arc length when the central angle is in radians?",
  },
  "What is the reference angle for an angle in Quadrant II?": {
    answer: "180° minus the angle",
    explanation:
      "In Quadrant II, the nearest part of the x-axis is the negative side at $180^\\circ$. The angle to that axis is $180^\\circ-\\theta$.",
    prompt: "For $90^\\circ < \\theta < 180^\\circ$, how do you find the reference angle?",
  },
  "Which trigonometric functions are positive in Quadrant III?": {
    answer: "tangent only",
    explanation:
      "In Quadrant III, both coordinates are negative. Sine and cosine are negative, so their ratio, tangent, is positive.",
    prompt: "Of sine, cosine and tangent, which are positive in Quadrant III?",
  },
  "What is the period of sine and cosine?": {
    answer: "2pi",
    explanation:
      "A full turn of $2\\pi$ radians returns both unit circle coordinates to their starting values. This is the smallest positive period of each function.",
    prompt: "What is the period of the basic sine and cosine functions in radians?",
  },
  "If P(x, y) is on the unit circle, what is sin theta?": {
    answer: "y",
    explanation:
      "The unit circle point at angle $\\theta$ is $(\\cos\\theta,\\sin\\theta)$. Its vertical coordinate is $\\sin\\theta$.",
    prompt:
      "If the terminal side of angle $\\theta$ meets the unit circle at $P(x,y)$, what is $\\sin\\theta$?",
  },
  "What does amplitude measure?": {
    answer: "Half the distance between max and min",
    explanation:
      "The midline lies halfway between the maximum and minimum. The amplitude is the distance from the midline to the maximum.",
    prompt: "What does the amplitude of a sinusoidal graph measure?",
  },
  "What does frequency measure?": {
    answer: "The number of cycles per unit time",
    explanation:
      "Divide the number of complete cycles by the elapsed time. For a period of $T$ time units, the frequency is $1/T$.",
  },
  "For y = sin(x), what is the amplitude?": {
    answer: "1",
    explanation:
      "The maximum is $1$ and the minimum is $-1$. Half the distance between them is $(1-(-1))/2=1$.",
  },
  "Where do the vertical asymptotes of y = tan x occur?": {
    answer: "Where cos x = 0",
    explanation:
      "Since $\\tan x=\\sin x/\\cos x$, the denominator is zero at $x=\\pi/2+k\\pi$ for any integer $k$. The numerator is nonzero there.",
  },
  "What is the period of y = cot x?": {
    answer: "180°",
    explanation:
      "After a half turn, sine and cosine both change sign. Their ratio $\\cos x/\\sin x$ repeats every $180^\\circ$.",
  },
  "Which function is the reciprocal of sin x?": {
    answer: "csc x",
    explanation: "By definition, $\\csc x=1/\\sin x$ wherever $\\sin x\\ne 0$.",
  },
  "How does a phase shift affect the domain?": {
    answer: "It shifts the domain left or right",
    explanation:
      "For $y=\\tan(x-h)$, each excluded input moves from $\\pi/2+k\\pi$ to $h+\\pi/2+k\\pi$ for each integer $k$. A positive $h$ moves it right.",
    prompt: "How does a phase shift move the excluded values in the domain of a tangent function?",
  },
  "How does a vertical shift affect the range?": {
    answer: "It moves the range up or down",
    explanation:
      "Adding $k$ to the sine function adds $k$ to every output. The range changes from $[-1,1]$ to $[k-1,k+1]$.",
    prompt: "How does a vertical shift affect the range of a sine function?",
  },
  "Why must domains be restricted for inverse trig functions?": {
    answer: "Sine, cosine, and tangent are not one-to-one over all real numbers",
    explanation:
      "The same output occurs at many angles. Choose an interval where each output occurs once so the inverse gives one angle for each input.",
    prompt:
      "Why do we restrict the domains of sine, cosine and tangent before we define their inverse functions?",
  },
  "Which inverse trig function has all real numbers as its domain?": {
    answer: "Arctan",
    explanation:
      "Tangent takes every real value on $(-\\pi/2,\\pi/2)$. Its inverse accepts every real number. Arcsine and arccosine accept only inputs from $-1$ to $1$.",
    prompt: "Which of arcsine, arccosine and arctangent has all real numbers as its domain?",
  },
};

export function withQuizFeedback(
  componentKey: string,
  props: Record<string, unknown>,
): Record<string, unknown> {
  if (componentKey !== "comprehension-quiz" || !Array.isArray(props.questions)) return props;
  return {
    ...props,
    questions: props.questions.map((question) => {
      if (
        typeof question?.prompt !== "string" ||
        typeof question.correctAnswer !== "string" ||
        question.explanation
      )
        return question;
      const entry = feedback[question.prompt];
      if (entry?.answer !== question.correctAnswer) return question;
      return {
        ...question,
        prompt: entry.prompt ?? question.prompt,
        explanation: entry.explanation,
      };
    }),
  };
}
