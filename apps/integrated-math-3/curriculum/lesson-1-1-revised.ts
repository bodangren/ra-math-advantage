import type { Lesson11Example } from '../lib/activities/lesson-1-1-practice';

export const lesson11Examples: Lesson11Example[] = [
  {
    number: 1,
    title: 'Graph a quadratic function from a table',
    worked:
      'For f(x) = x² + 2x − 3, a = 1 and b = 2. The axis is x = −b/(2a) = −1. Since a > 0, the vertex is a minimum. f(−1) = −4, so the vertex is (−1, −4). Choose offsets 1 and 2 from the axis. The symmetric inputs are −3, −2, −1, 0, and 1. Their outputs are 0, −3, −4, −3, and 0. Plot these points and draw the upward-opening parabola. A quadratic is defined for every real x, so the domain is (−∞, ∞). Its least output is −4, so the range is [−4, ∞).',
    workedGraph: {
      domain: [-4, 2],
      range: [-5, 2],
      functions: [{ expression: 'x^2 + 2x - 3' }],
      points: [
        { x: -3, y: 0 },
        { x: -2, y: -3 },
        { x: -1, y: -4 },
        { x: 0, y: -3 },
        { x: 1, y: 0 },
      ],
    },
    guided: {
      prompt:
        'Graph g(x) = x² − 4x + 1. Find its axis and vertex. Choose two different positive offsets, each no greater than 3, from the axis. Use the five resulting symmetric inputs to calculate outputs. Plot the points, then state the domain and range.',
      quadraticTable: { a: 1, b: -4, c: 1 },
      fields: [
        { id: 'axis', label: 'Axis of symmetry', hint: 'Use x = −b/(2a).', answer: 'x=2' },
        { id: 'vertex', label: 'Vertex', hint: 'Substitute the axis value into g.', answer: '(2,-3)' },
        { id: 'domain', label: 'Domain', hint: 'Look for any real input at which you cannot evaluate g.', answer: ['all real numbers', '(-infinity,infinity)', 'R'] },
        { id: 'range', label: 'Range', hint: 'Use the vertex and the direction the parabola opens.', answer: ['y>=-3', '[-3,infinity)', '-3<=y'] },
      ],
      graph: { domain: [-2, 6], range: [-5, 15], instruction: 'Plot the five points from your table and sketch the parabola.' },
    },
    independent: {
      prompt:
        'Graph h(x) = −x² + 6x − 5. Find its axis and vertex. Choose two different positive offsets, each no greater than 3, from the axis. Use the five resulting symmetric inputs to calculate outputs. Plot the points, then state the domain and range.',
      quadraticTable: { a: -1, b: 6, c: -5 },
      fields: [
        { id: 'axis', label: 'Axis of symmetry', answer: 'x=3' },
        { id: 'vertex', label: 'Vertex', answer: '(3,4)' },
        { id: 'domain', label: 'Domain', answer: ['all real numbers', '(-infinity,infinity)', 'R'] },
        { id: 'range', label: 'Range', answer: ['y<=4', '(-infinity,4]', '4>=y'] },
      ],
      graph: { domain: [-1, 7], range: [-7, 6], instruction: 'Plot the five points from your table and sketch the parabola.' },
    },
  },
  {
    number: 2,
    title: 'Compare maxima from graphs and features',
    worked:
      'The red graph of f has vertex (3, 5), so its maximum value is 5. Function g has vertex (1, 2) and y-intercept (0, −1). The axis is x = 1. Reflect (0, −1) across the axis to get (2, −1). Both points lie below the vertex, so the blue parabola opens down and has maximum value 2. The maximum of f is greater because 5 > 2.',
    workedGraph: {
      domain: [-3, 5],
      range: [-4, 6],
      functions: [
        { expression: '-3*(x-1)^2 + 2', color: 'blue' },
        { expression: '-(x-3)^2 + 5', color: 'red' },
      ],
      points: [{ x: 1, y: 2, label: true }, { x: 0, y: -1, label: true }, { x: 2, y: -1, label: true }, { x: 3, y: 5, label: true }],
      instruction: 'The red curve is f. The blue curve is g.',
    },
    guided: {
      prompt:
        'The red curve shows p. Function q has vertex (−1, 3) and y-intercept (0, 1). Sketch q from these features. Give the maximum value of each function, state which is greater, and support the comparison with an inequality.',
      fields: [
        { id: 'q-reflection', label: 'Reflected point on q', hint: 'Reflect the y-intercept across the vertical axis through the vertex.', answer: '(-2,1)' },
        { id: 'p-maximum', label: 'Maximum value of p', hint: 'Read the highest y-value on the given graph.', answer: 4 },
        { id: 'q-maximum', label: 'Maximum value of q', hint: 'The vertex gives the maximum because q opens down.', answer: 3 },
        { id: 'greater', label: 'Function with the greater maximum', answer: ['p', 'p(x)'] },
        { id: 'evidence', label: 'Compare the two maximum values with an inequality', hint: 'Use the two maximum y-values.', answer: ['4>3', '3<4'] },
      ],
      graph: {
        domain: [-5, 3],
        range: [-4, 6],
        functions: [{ expression: '-(x-1)^2 + 4', color: 'red' }],
        points: [{ x: -1, y: 0 }, { x: 1, y: 4 }, { x: 3, y: 0 }],
        expectedPoints: [{ x: -1, y: 3 }, { x: 0, y: 1 }, { x: -2, y: 1 }],
        instruction: 'Plot the given vertex and intercept, add the reflected point, and sketch q.',
      },
    },
    independent: {
      prompt:
        'The red curve shows r. Function s has vertex (2, 1) and y-intercept (0, −3). Sketch s from these features. Give both maximum values, state which is greater, and support the comparison with an inequality.',
      fields: [
        { id: 's-reflection', label: 'Reflected point on s', answer: '(4,-3)' },
        { id: 'r-maximum', label: 'Maximum value of r', answer: 6 },
        { id: 's-maximum', label: 'Maximum value of s', answer: 1 },
        { id: 'greater', label: 'Function with the greater maximum', answer: ['r', 'r(x)'] },
        { id: 'evidence', label: 'Compare the two maximum values with an inequality', answer: ['6>1', '1<6'] },
      ],
      graph: {
        domain: [-2, 6],
        range: [-6, 8],
        functions: [{ expression: '-(x-1)^2 + 6', color: 'red' }],
        points: [{ x: -1, y: 2 }, { x: 1, y: 6 }, { x: 3, y: 2 }],
        expectedPoints: [{ x: 2, y: 1 }, { x: 0, y: -3 }, { x: 4, y: -3 }],
        instruction: 'Plot the vertex and intercept, add the reflected point, and sketch s.',
      },
    },
  },
  {
    number: 3,
    title: 'Build and maximize a quadratic revenue model',
    worked:
      'A ski resort sells 680 passes at 120 dollars each. It expects to sell 20 fewer passes for each increase of 5 dollars. Let x be the number of increases. Use the continuous model for the domain and range. The price is 120 + 5x dollars and sales are 680 − 20x passes. Revenue is P(x) = (120 + 5x)(680 − 20x) = −100x² + 1000x + 81,600. The axis is x = −1000/[2(−100)] = 5. Since a = −100 < 0, the vertex is a maximum. The price is 120 + 5(5) = 145 dollars, and the revenue is P(5) = 84,100 dollars. Sales cannot be negative, so 680 − 20x ≥ 0; with x ≥ 0, the feasible domain is [0, 34]. The endpoint revenues are P(0) = 81,600 and P(34) = 0. The feasible revenue range is [0, 84,100] dollars.',
    guided: {
      prompt:
        'A theater sells 500 tickets at 30 dollars each. For each price increase of 2 dollars, it expects to sell 20 fewer tickets. Let x be the number of increases. Use the continuous model for the domain and range. Build the revenue model, find the maximizing x and ticket price, calculate maximum revenue, and state the feasible domain and revenue range.',
      fields: [
        { id: 'price-rule', label: 'Price rule', hint: 'Add 2 dollars for each increase.', answer: '30+2x' },
        { id: 'sales-rule', label: 'Sales rule', hint: 'Subtract 20 tickets for each increase.', answer: '500-20x' },
        { id: 'model', label: 'Expanded revenue model', hint: 'Multiply the price and sales rules, then combine like terms.', answer: 'R(x)=-40x^2+400x+15000' },
        { id: 'optimal-x', label: 'Maximizing number of increases', hint: 'Find the axis x = −b/(2a).', answer: 5 },
        { id: 'price', label: 'Price at the maximum', hint: 'Substitute the maximizing x into the price rule.', answer: 40 },
        { id: 'revenue', label: 'Maximum revenue', hint: 'Evaluate the revenue model at the maximizing x.', answer: 16000 },
        { id: 'domain', label: 'Feasible domain for x', hint: 'Require x ≥ 0 and sales ≥ 0.', answer: ['0<=x<=25', '[0,25]'] },
        { id: 'range', label: 'Feasible revenue range', hint: 'Evaluate the model on its feasible domain.', answer: ['0<=R<=16000', '[0,16000]'] },
      ],
    },
    independent: {
      prompt:
        'A museum sells 400 evening passes at 18 dollars each. For each price increase of 3 dollars, it expects to sell 20 fewer passes. Let x be the number of increases. Use the continuous model for the domain and range. Build the revenue model, find the maximizing x and pass price, calculate maximum revenue, and state the feasible domain and revenue range.',
      fields: [
        { id: 'price-rule', label: 'Price rule', answer: '18+3x' },
        { id: 'sales-rule', label: 'Sales rule', answer: '400-20x' },
        { id: 'model', label: 'Expanded revenue model', answer: 'R(x)=-60x^2+840x+7200' },
        { id: 'optimal-x', label: 'Maximizing number of increases', answer: 7 },
        { id: 'price', label: 'Price at the maximum', answer: 39 },
        { id: 'revenue', label: 'Maximum revenue', answer: 10140 },
        { id: 'domain', label: 'Feasible domain for x', answer: ['0<=x<=20', '[0,20]'] },
        { id: 'range', label: 'Feasible revenue range', answer: ['0<=R<=10140', '[0,10140]'] },
      ],
    },
  },
  {
    number: 4,
    title: 'Find average rate of change from an equation',
    worked:
      'Find the average rate for f(x) = −x² + 2x − 1 on [−4, 4]. First calculate f(−4) = −16 − 8 − 1 = −25 and f(4) = −16 + 8 − 1 = −9. Divide the change in output by the change in input. The rate is [−9 − (−25)]/[4 − (−4)] = 16/8 = 2.',
    guided: {
      prompt: 'For g(x) = 2x² − 3x + 4 on [−2, 3], calculate both endpoint outputs. Then find the average rate of change over the interval.',
      fields: [
        { id: 'left-output', label: 'g(−2)', hint: 'Substitute −2 for x, including the square.', answer: 18 },
        { id: 'right-output', label: 'g(3)', hint: 'Substitute 3 for x.', answer: 13 },
        { id: 'average-rate', label: 'Average rate of change', hint: 'Divide the output change by 3 − (−2).', answer: -1 },
      ],
    },
    independent: {
      prompt: 'For h(x) = −3x² + 4x + 2 on [−1, 2], calculate both endpoint outputs. Then find the average rate of change over the interval.',
      fields: [
        { id: 'left-output', label: 'h(−1)', answer: -5 },
        { id: 'right-output', label: 'h(2)', answer: -2 },
        { id: 'average-rate', label: 'Average rate of change', answer: 1 },
      ],
    },
  },
  {
    number: 5,
    title: 'Find average rate of change from a table',
    worked:
      'Find the average rate of change from x = 2 to x = 5.\n\n| x | f(x) |\n|---:|---:|\n| 2 | 7 |\n| 3 | 12 |\n| 4 | 19 |\n| 5 | 28 |\n\nRead f(2) = 7 and f(5) = 28 from the endpoint rows. The output changes by 28 − 7 = 21 while the input changes by 5 − 2 = 3. The average rate is 21/3 = 7 output units per input unit.',
    guided: {
      prompt: 'Use the table to find the average rate of change of p from x = 1 to x = 5. Identify both endpoint outputs before you calculate the rate.\n\n| x | p(x) |\n|---:|---:|\n| 0 | 3 |\n| 1 | 8 |\n| 2 | 15 |\n| 3 | 24 |\n| 4 | 35 |\n| 5 | 48 |',
      fields: [
        { id: 'left-output', label: 'p(1)', hint: 'Read the output in the row where x = 1.', answer: 8 },
        { id: 'right-output', label: 'p(5)', hint: 'Read the output in the row where x = 5.', answer: 48 },
        { id: 'average-rate', label: 'Average rate of change', hint: 'Divide the change in output by 5 − 1.', answer: 10 },
      ],
    },
    independent: {
      prompt: 'Use the table to find the average rate of change of q from x = −2 to x = 4. Identify both endpoint outputs before you calculate the rate.\n\n| x | q(x) |\n|---:|---:|\n| −2 | 30 |\n| −1 | 21 |\n| 0 | 14 |\n| 1 | 9 |\n| 2 | 6 |\n| 3 | 5 |\n| 4 | 6 |',
      fields: [
        { id: 'left-output', label: 'q(−2)', answer: 30 },
        { id: 'right-output', label: 'q(4)', answer: 6 },
        { id: 'average-rate', label: 'Average rate of change', answer: -4 },
      ],
    },
  },
  {
    number: 6,
    title: 'Estimate and interpret average rate from a graph',
    worked:
      'On the footwear graph, spending is 15.72 billion dollars in 2005 and 20.99 billion dollars in 2015. The graph suggests an increase of about 5.5 billion dollars over 10 years, so the estimated average rate is about 0.55 billion dollars per year. The exact calculation is (20.99 − 15.72)/(10 − 0) = 5.27/10 = 0.527 billion dollars per year. Thus, from 2005 to 2015, United States spending on sports footwear increased by an average of 527 million dollars per year.',
    workedGraph: {
      domain: [0, 10],
      range: [14, 22],
      points: [{ x: 0, y: 15.72, label: true }, { x: 10, y: 20.99, label: true }],
      instruction: 'The horizontal axis is years since 2005. The vertical axis is spending in billions of dollars.',
    },
    guided: {
      prompt:
        'The graph shows annual electric bicycle sales. Estimate the average rate from 2012 to 2020. After you enter an estimate, use the exact values to verify and interpret it.',
      verification: 'Exact data. Sales were 2.4 million units in 2012 and 4.1 million units in 2020. Calculate the exact average rate. State the interval, direction, and units of change.',
      fields: [
        { id: 'estimate', label: 'Estimated average rate', hint: 'Estimate the change in sales, then divide by the number of years.', answer: { value: 0.21, tolerance: 0.04 } },
        { id: 'exact-rate', label: 'Exact average rate', hint: 'Use (4.1 − 2.4)/(2020 − 2012).', answer: { value: 0.2125, tolerance: 0.0001 } },
        { id: 'start-year', label: 'Start year of the interval', answer: 2012 },
        { id: 'end-year', label: 'End year of the interval', answer: 2020 },
        { id: 'direction', label: 'Direction of change in annual sales', hint: 'Use the sign of the rate.', answer: ['increased', 'increase', 'increasing', 'rose'] },
        { id: 'units', label: 'Units of the average rate', hint: 'Use the units of the vertical axis divided by the units of the horizontal axis.', answer: ['million units per year', 'millions of units per year', 'million units/year', 'million bicycles per year'] },
      ],
      graph: {
        domain: [2011, 2021],
        range: [0, 5],
        points: [{ x: 2012, y: 2.4 }, { x: 2020, y: 4.1 }],
        instruction: 'The horizontal axis is year. The vertical axis is annual sales in millions of units.',
      },
    },
    independent: {
      prompt:
        'The graph shows a city’s annual water use. Estimate the average rate from 2014 to 2022. After you enter an estimate, use the exact values to verify and interpret it.',
      verification: 'Exact data. Use was 86 million cubic meters in 2014 and 74 million cubic meters in 2022. Calculate the exact average rate. State the interval, direction, and units of change.',
      fields: [
        { id: 'estimate', label: 'Estimated average rate', answer: { value: -1.5, tolerance: 0.3 } },
        { id: 'exact-rate', label: 'Exact average rate', answer: { value: -1.5, tolerance: 0.0001 } },
        { id: 'start-year', label: 'Start year of the interval', answer: 2014 },
        { id: 'end-year', label: 'End year of the interval', answer: 2022 },
        { id: 'direction', label: 'Direction of change in annual water use', answer: ['decreased', 'decrease', 'decreasing', 'fell'] },
        { id: 'units', label: 'Units of the average rate', answer: ['million cubic meters per year', 'millions of cubic meters per year', 'million cubic meters/year', 'million m^3 per year'] },
      ],
      graph: {
        domain: [2013, 2023],
        range: [60, 100],
        points: [{ x: 2014, y: 86 }, { x: 2022, y: 74 }],
        instruction: 'The horizontal axis is year. The vertical axis is annual water use in millions of cubic meters.',
      },
    },
  },
];
