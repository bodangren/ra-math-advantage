/** Course descriptions for the published IM3 sequence. */
export const lessonDescriptions: Record<string, string> = {
  "1.1": "Analyze quadratic graphs through Worked, Guided, and Independent practice.",
  "1.2": "Find and interpret quadratic zeros through Worked, Guided, and Independent practice.",
  "1.3": "Work with complex numbers through Worked, Guided, and Independent practice.",
  "1.4": "Solve quadratic equations by factoring through Worked, Guided, and Independent practice.",
  "1.5": "Use the Square Root Property, solve by completing the square, and write quadratic functions in vertex form.",
  "1.6": "Use the Quadratic Formula and discriminant through Worked, Guided, and Independent practice.",
  "1.7": "Graph quadratic inequalities and use quadratic graphs to solve inequalities.",
  "1.8": "Solve systems with quadratic relations by algebra and graphing.",
  "2.1": "Graph and analyze power functions and polynomial functions.",
  "2.2": "Locate zeros and extrema and analyze models and average rates.",
  "2.3": "Classify, add, subtract, multiply, and use polynomials in models.",
  "2.4": "Divide polynomials by monomials and use long and synthetic division.",
  "2.5": "Expand binomials and calculate probabilities for independent trials.",
  "3.1": "Graph polynomials and use zeros and intersections to solve equations.",
  "3.2": "Factor and use quadratic form to solve polynomial equations.",
  "3.3": "Use algebra and geometry to prove polynomial identities.",
  "3.4": "Use synthetic substitution to evaluate polynomials and test factors.",
  "3.5": "Count and find polynomial roots and use zeros to graph models.",
  "4.1": "Combine and compose functions and describe domain and range.",
  "4.2": "Graph, find, and verify inverse relations and functions.",
  "4.3": "Simplify roots, convert between forms, and use rational exponents.",
  "4.4": "Graph, analyze, and compare square root and cube root functions.",
  "4.5": "Simplify, combine, multiply, and rationalize radicals.",
  "4.6": "Solve radical equations algebraically and by graphing, and check solutions.",
  "5.1": "Graph, transform, and compare exponential growth and decay functions.",
  "5.2": "Solve exponential equations and inequalities, graph model intersections, and use compound interest.",
  "5.3": "Simplify expressions with e, graph natural exponential functions, and apply continuous growth.",
  "5.4": "Graph geometric sequences, write and convert formulas, and evaluate finite geometric sums.",
  "5.5": "Use scatter plots to select model families and compare regression fits and predictions.",
  "6.1": "Convert exponential and logarithmic equations, analyze log graphs, and find inverse models.",
  "6.2": "Solve logarithmic equations and apply the product, quotient, and power properties.",
  "6.3": "Evaluate common logarithms, change bases, and solve equations and inequalities.",
  "6.4": "Use natural logarithms to simplify expressions, solve equations, and model data.",
  "6.5": "Build continuous growth and decay models and solve equations and inequalities in context.",
  "7.1": "Simplify, multiply, and divide rational expressions and keep the original exclusions.",
  "7.2": "Use common denominators to add, subtract, and simplify rational expressions and complex fractions.",
  "7.3": "Graph and analyze reciprocal functions and write reciprocal rules from graphs.",
  "7.4": "Graph rational functions, compare graph features, and identify asymptotes and holes.",
  "7.5": "Build and solve direct, joint, inverse, and combined variation models.",
  "7.6": "Solve rational equations and inequalities and check original domains and contexts.",
  "8.1": "Classify samples and studies, identify bias, write survey questions, and evaluate study conclusions.",
  "8.2": "Compare theoretical and experimental probabilities and evaluate claims with simulations.",
  "8.3": "Calculate and compare population means and standard deviations.",
  "8.4": "Build distributions, evaluate their shapes, and calculate areas under the normal curve.",
  "8.5": "Estimate population means and proportions and evaluate confidence interval claims.",
  "9.1": "Draw angles, find coterminal angles, convert units, and calculate arc length.",
  "9.2": "Evaluate trigonometric ratios, use reference angles, and model right-triangle situations.",
  "9.3": "Use the unit circle and build periodic models from measurements.",
  "9.4": "Analyze, graph, and model periodic situations with sine and cosine.",
  "9.5": "Graph and analyze tangent, cotangent, secant, and cosecant functions.",
  "9.6": "Graph, interpret, and model translations of trigonometric functions.",
  "9.7": "Evaluate inverse trigonometric functions and find angles in context.",
};

// Existing publications can still have the original third-person summary.
export function studentDescription(key: string, description: string | null) {
  const current = lessonDescriptions[key];
  if (!current) return description;
  return description === "Students " + current[0].toLowerCase() + current.slice(1) ? current : description;
}

const oldDirection = (tool: string) => `Use ${tool} to complete the explore.`;

// The five Module 2 opening phases contain the graph alone.
export const polynomialExplore: Record<string, [equation: string, question: string]> = {
  "module-2-lesson-1": ["y = x^3", "Set Input x to −2, 0 and 2. How do the outputs for opposite inputs compare?"],
  "module-2-lesson-2": ["y = x^4 - 2x^3 - x^2 + 1", "Check the sign of the output at 0, 1, 2 and 3. In which two intervals must the graph cross the x-axis?"],
  "module-2-lesson-3": ["y = (x+2)(x-1)(x+3)", "Set Input x to −3, −2 and 1. Which factor makes the product zero at each input?"],
  "module-2-lesson-4": ["y = x^2 - 4", "Set Input x to 2. Divide the polynomial by x − 2. How does the remainder compare with the output?"],
  "module-2-lesson-5": ["y = x^2", "Keep a at 1. Set b to 2 and c to 1. Expand the square of the binomial x + 1. Does your result match the equation on the graph?"],
};

const exploreDirections: Record<string, [string, string]> = {
  "3.1": [oldDirection("graphing technology"), "Find where the graph crosses the x-axis. Check each input by substitution."],
  "3.2": [oldDirection("algebraic techniques"), "Factor $x^3-4x$. Compare the zeros of the factors with the x-intercepts."],
  "3.3": [oldDirection("graphing technology"), "Expand $x(x-2)(x+2)$. Compare your result with the rule for the graph."],
  "3.4": [oldDirection("the interactive tool"), "Divide $x^3-4x$ by $x-2$. Compare the remainder with the graph value at $x=2$."],
  "3.5": [oldDirection("graphing technology"), "Count the zeros of $x^2-4$. Then consider the complex roots of $x^2+4$."],
  "4.1": [oldDirection("graphing technology"), "Change the slope of $g$. Compare the slopes of the three lines."],
  "4.2": [oldDirection("graphing technology"), "Compare the outputs for $x=2$ and $x=-2$ on the starting graph. Repeat for $y=x^3$ on paper."],
  "4.3": [oldDirection("a calculator"), "Select Show the cube root. Compare a point on the cubic with the point that has its coordinates reversed."],
  "4.4": [oldDirection("graphing technology"), "Find three points on the graph. Sketch what happens when you add 2 to each output."],
  "4.5": [oldDirection("what you know about radicals"), "Set the input to 6. Use the output to check your simplification of $\\sqrt{24}$."],
  "4.6": [oldDirection("graphing technology"), "Use the graph to compare the solutions of $\\sqrt{x}=2$ and $\\sqrt{x}=-2$."],
  "5.1": [oldDirection("graphing technology"), "Change the vertical shift. Compare the new graph with the starting graph."],
  "5.2": [oldDirection("the interactive tool"), "Set the base to 2. Find the input that gives an output of 8."],
  "5.3": [oldDirection("a table"), "Set the input to 1. Use the output to estimate $e$."],
  "5.4": [oldDirection("a concrete model"), "Set the common ratio to 2. Record the first four terms and describe the pattern."],
  "5.5": [oldDirection("a concrete model"), "Keep the reciprocal base selected. Compare the outputs at inputs 0, 1, and 2."],
  "6.1": [oldDirection("graphing technology"), "Set the base to 2. Change the vertical shift and compare the graphs."],
  "6.2": [oldDirection("the interactive tool"), "Set the base to 2. Compare the outputs at 1, 2, and 4."],
  "6.3": [oldDirection("the interactive tool"), "Set Input x to 5. Use the common logarithm to estimate the solution of $10^x=5$."],
  "6.5": ["Use the interactive tool to explore exponential growth and decay models.", "Compare the outputs at 0, 2, and 4. Calculate the ratio for each consecutive pair."],
  "7.1": ["Use the interactive tool to explore simplifying complex fractions.", "Simplify $\\frac{1/x}{1/2}$. At $x=4$, divide the graph output by $1/2$. Does the result match your expression?"],
  "7.2": [oldDirection("the interactive tool"), "Multiply $1/x$ by itself and identify the excluded input."],
  "7.3": ["Use the interactive tool to explore the parent reciprocal function.", "Compare the outputs at $x=-0.25$ and $x=0.25$. Then try 0."],
  "7.4": [oldDirection("graphing technology"), "Move the input toward 0 from each side. Compare the signs of the outputs."],
  "7.5": [oldDirection("the interactive tool"), "Set Input x to 2. Change Width k from 2 to 4. Compare the areas."],
  "7.6": [oldDirection("a real-world situation"), "Find the input where the graph reaches $y=2$. Check your answer in $1/x=2$."],
  "8.2": [oldDirection("a real-world situation"), "Compare the chances of two customers winning the restaurant draw."],
  "8.3": ["Use the interactive tool to explore how data is spread around the mean.", "Find the mean of 2, 4, 6, 8, and 10. Find each value’s distance from the mean."],
  "8.4": [oldDirection("a simulation"), "Toss a fair coin 20 times. Record 1 for heads and 0 for tails. Compare the means after 5 and 20 tosses with 0.5."],
  "8.5": ["Use the interactive tool to explore how sample size affects the precision of population estimates.", "Compare two random samples of sizes 25 and 100. Assume the same population standard deviation and confidence level."],
  "9.1": [oldDirection("the online activity"), "Sketch a circle of radius 5. Mark a central angle of 2 radians and its arc."],
  "9.2": [oldDirection("the online activity"), "Compare the sine values at 30° and 150°. Identify the reference angle for each."],
  "9.3": [oldDirection("the online activity"), "Select Show cosine. Compare the outputs at 30°, 45°, and 60° with the unit circle."],
  "9.4": ["Use the online activity to explore how sine and cosine functions behave.", "Select Show cosine. Change the multiplier and the frequency factor one at a time."],
  "9.5": ["Use the online activity to explore how tangent and reciprocal trigonometric functions behave.", "Change the frequency factor. Compare the distances between consecutive vertical asymptotes."],
  "9.6": [oldDirection("the online activity"), "Change the vertical shift and then the multiplier. Describe each change to the curve."],
  "9.7": [oldDirection("the online activity"), "Find an angle from −90° to 90° with a sine of 0.5. Check it on the graph."],
};

const scatterQuestion = "How can you use a scatter plot to determine the type of function that best models a set of data?";

// Adjust only the course's old directions. Never write back to the lesson or its attempts.
export function studentMarkdown(key: string, type: "explore" | "worked_example", markdown: string) {
  if (type === "explore") {
    if (key === "1.8") {
      return markdown.replace(
        "3. $y = x^2$ and $y = -x + 1$",
        "3. $y = x^2$ and $y = x - 0.25$\n4. $y = x^2$ and $y = x - 1$\n\nSet Line intercept to 2, 0, −0.25 and −1. Count the intersections for each setting.",
      );
    }
    if (key === "6.4" && markdown ===
      "## Explore: Using a Scatter Plot to Analyze Data\n\nUse the video to complete the explore.\n\n**Inquiry Question:**\n" + scatterQuestion) {
      return "## Explore: Natural Logarithms\n\nSet the input to 1, 2, and 4. Record each value of $\\ln(x)$.\n\n**Inquiry Question:**\nHow much does the output change each time you double the input? Round each change to the nearest thousandth.";
    }
    const direction = exploreDirections[key];
    if (!direction) return markdown;
    const [previous, current] = direction;
    return markdown.replace("\n\n" + previous + "\n", "\n\n" + current + "\n");
  }

  switch (key) {
    case "1.5":
      return markdown.replace("Worksheet substitute for the unavailable online Example 6: ", "");
    case "2.3":
      return markdown.replace("## Multiply two trinomials in a worksheet analog\n\nThe printed lesson directs students to an online example. The original Example 6 is unavailable. This demonstration uses Word worksheet Exercise 25 as an analog.\n\n", "## Multiply two trinomials\n\n");
    case "4.1":
      return markdown.replace("This worked example uses Word exercise 7. The original online example is unavailable. ", "");
    case "4.2":
      return markdown.replace("The online graph task for Part B is unavailable. This is a local equivalent graph task. ", "");
    case "6.4":
      return markdown.replace("## Examine Logarithmic Data\n\nThe table gives", "## Examine Logarithmic Data\n\n" + scatterQuestion + "\n\nThe table gives");
    default:
      return markdown;
  }
}

export const parabolaWidthQuestion =
  "At y = 4, do the two sides of the parabola move closer together or farther apart?";
