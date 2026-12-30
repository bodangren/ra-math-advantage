import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

const polynomial = (expression: string) => ({ polynomial: expression });
const point = (x: number, y: number, label = false) => ({ x, y, ...(label ? { label: true } : {}) });
const polyField = (id: string, label: string, expression: string, hint?: string) => ({
  id,
  label,
  answer: polynomial(expression),
  ...(hint ? { hint } : {}),
});
const numberField = (id: string, label: string, answer: number) => ({ id, label, answer });
const textField = (id: string, label: string, answer: string[]) => ({ id, label, answer });

export const lesson42Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Find an inverse relation",
    worked: String.raw`The vertices of $\triangle ABC$ are $A(2,4)$, $B(-3,2)$, and $C(4,1)$. Find the inverse relation. Graph both relations.

### Step 1. Record the original relation.

$$\{(2,4),(-3,2),(4,1)\}$$

### Step 2. Exchange the coordinates in each ordered pair.

$$\begin{aligned}
(2,4)&\longrightarrow(4,2)\\
(-3,2)&\longrightarrow(2,-3)\\
(4,1)&\longrightarrow(1,4)
\end{aligned}$$

The inverse relation is $\{(4,2),(2,-3),(1,4)\}$. Graph each set of vertices. Connect the vertices in the order shown to make the two triangles. The inverse triangle reflects the original triangle across $y=x$.`,
    workedGraph: {
      domain: [-5, 6],
      range: [-4, 6],
      axisLabels: ["x", "y"],
      functions: [{ expression: "x", color: "#64748b", dashed: true }],
      polygonSizes: [3, 3],
      points: [
        point(2, 4, true), point(-3, 2, true), point(4, 1, true),
        point(4, 2, true), point(2, -3, true), point(1, 4, true),
      ],
      instruction: "The dashed line is y=x. Each inverse vertex swaps the coordinates of its matching original vertex.",
    },
    guided: {
      prompt: String.raw`Find the inverse relation for the triangle with vertices $(-8,6)$, $(6,-2)$, and $(4,-6)$. Enter the inverse coordinates in the same vertex order. Plot the original vertices in the given order. Then plot the inverse vertices in the matching order. The graph closes each triangle after its last vertex.`,
      fields: [
        { ...numberField("inverse-a-x", "Inverse of first vertex: x-coordinate", 6), hint: "The new x-coordinate is the original y-coordinate." },
        numberField("inverse-a-y", "Inverse of first vertex: y-coordinate", -8),
        numberField("inverse-b-x", "Inverse of second vertex: x-coordinate", -2),
        numberField("inverse-b-y", "Inverse of second vertex: y-coordinate", 6),
        numberField("inverse-c-x", "Inverse of third vertex: x-coordinate", -6),
        numberField("inverse-c-y", "Inverse of third vertex: y-coordinate", 4),
      ],
      graph: {
        domain: [-10, 8],
        range: [-10, 8],
        axisLabels: ["x", "y"],
        functions: [{ expression: "x", color: "#64748b", dashed: true }],
        coordinateEntry: true,
        polygonSizes: [3, 3],
        expectedPoints: [point(-8, 6), point(6, -2), point(4, -6), point(6, -8), point(-2, 6), point(-6, 4)],
        instruction: "Plot the six vertices. The dashed line is y=x.",
      },
    },
    independent: {
      prompt: String.raw`Find the inverse relation of trapezoid $QRST$ with vertices $(8,-1)$, $(-8,-1)$, $(-2,-8)$, and $(2,-8)$. Enter the inverse coordinates in vertex order. Plot the original trapezoid in order $Q,R,S,T$. Then plot the inverse vertices in the matching order. The graph closes each trapezoid after its last vertex.`,
      fields: [
        numberField("inverse-q-x", "Inverse of first vertex: x-coordinate", -1),
        numberField("inverse-q-y", "Inverse of first vertex: y-coordinate", 8),
        numberField("inverse-r-x", "Inverse of second vertex: x-coordinate", -1),
        numberField("inverse-r-y", "Inverse of second vertex: y-coordinate", -8),
        numberField("inverse-s-x", "Inverse of third vertex: x-coordinate", -8),
        numberField("inverse-s-y", "Inverse of third vertex: y-coordinate", -2),
        numberField("inverse-t-x", "Inverse of fourth vertex: x-coordinate", -8),
        numberField("inverse-t-y", "Inverse of fourth vertex: y-coordinate", 2),
      ],
      graph: {
        domain: [-10, 10],
        range: [-10, 10],
        axisLabels: ["x", "y"],
        functions: [{ expression: "x", color: "#64748b", dashed: true }],
        coordinateEntry: true,
        polygonSizes: [4, 4],
        expectedPoints: [
          point(8, -1), point(-8, -1), point(-2, -8), point(2, -8),
          point(-1, 8), point(-1, -8), point(-8, -2), point(-8, 2),
        ],
        instruction: "Plot the eight vertices. The dashed line is y=x.",
      },
    },
  },
  {
    number: 2,
    title: "Find and graph a linear inverse function",
    worked: String.raw`Find the inverse of $f(x)=3x+2$. Graph $f$ and $f^{-1}$.

### Step 1. Write the function as an equation.

$$y=3x+2$$

### Step 2. Exchange $x$ and $y$.

$$x=3y+2$$

### Step 3. Solve for $y$.

$$\begin{aligned}
x-2&=3y\\
y&=\frac{x-2}{3}
\end{aligned}$$

Therefore, $f^{-1}(x)=\frac{x-2}{3}$. The graphs are reflections across $y=x$.

### Step 4. Check a pair of swapped points.

$$f(0)=2,\qquad f^{-1}(2)=0$$

The points $(0,2)$ and $(2,0)$ are reflections across $y=x$.

The graph shows the two lines and their reflection line $y=x$.`,
    workedGraph: {
      domain: [-3, 6],
      range: [-3, 8],
      axisLabels: ["x", "y"],
      functions: [
        { expression: "3x+2", color: "#12665a" },
        { expression: "(x-2)/3", color: "#b54708" },
        { expression: "x", color: "#64748b", dashed: true },
      ],
      points: [point(0, 2, true), point(2, 0, true)],
      instruction: "The two function graphs reflect across y=x.",
    },
    guided: {
      prompt: String.raw`For $f(x)=-\frac12x+1$, find $f^{-1}(x)$. Write the equation after exchanging $x$ and $y$. Enter the original and inverse functions in expanded form. Plot the original points at $x=0$ and $x=2$, then plot their reflections on the inverse.`,
      fields: [
        { ...polyField("swapped-equation", "Equation after exchanging x and y", "x=-1/2y+1"), hint: "The two variables switch positions. Isolate y after you exchange them." },
        polyField("original-function", "Original function in expanded form", "-1/2x+1"),
        polyField("inverse-function", "Inverse function in expanded form", "-2x+2"),
      ],
      graph: {
        domain: [-3, 6],
        range: [-3, 6],
        axisLabels: ["x", "y"],
        functions: [{ expression: "x", color: "#64748b", dashed: true }],
        functionFields: ["original-function", "inverse-function"],
        coordinateEntry: true,
        expectedPoints: [point(0, 1), point(2, 0), point(1, 0), point(0, 2)],
        instruction: "Enter both functions. Plot two points on each graph. The dashed line is y=x.",
      },
    },
    independent: {
      prompt: String.raw`For $f(x)=-8x+9$, find $f^{-1}(x)$. Write the equation after exchanging $x$ and $y$. Enter both functions in expanded form. Plot the original points at $x=0$ and $x=2$, then plot their reflections on the inverse.`,
      fields: [
        polyField("swapped-equation", "Equation after exchanging x and y", "x=-8y+9"),
        polyField("original-function", "Original function in expanded form", "-8x+9"),
        polyField("inverse-function", "Inverse function in expanded form", "-1/8x+9/8"),
      ],
      graph: {
        domain: [-8, 10],
        range: [-8, 10],
        axisLabels: ["x", "y"],
        functions: [{ expression: "x", color: "#64748b", dashed: true }],
        functionFields: ["original-function", "inverse-function"],
        coordinateEntry: true,
        expectedPoints: [point(0, 9), point(2, -7), point(9, 0), point(-7, 2)],
        instruction: "Enter both functions. Plot two points on each graph. The dashed line is y=x.",
      },
    },
  },
  {
    number: 3,
    title: "Find an inverse with a restricted domain",
    worked: String.raw`Examine $f(x)=x^2+2x+4$. Find its inverse relation. Then restrict the domain of $f$ so that its inverse is a function.

### Step 1. Complete the square.

$$f(x)=x^2+2x+4=(x+1)^2+3$$

### Step 2. Exchange $x$ and $y$ and solve for $y$.

$$\begin{aligned}
y&=(x+1)^2+3\\
x&=(y+1)^2+3\\
x-3&=(y+1)^2\\
y+1&=\pm\sqrt{x-3}\\
y&=-1\pm\sqrt{x-3}
\end{aligned}$$

The inverse relation is $y=-1\pm\sqrt{x-3}$, with domain $x\ge3$. It is not a function because most inputs have two outputs.

### Step 3. Choose a one-to-one branch.

Restrict $f$ to $x\ge-1$. This keeps the right branch of the parabola. Its range is $y\ge3$. The inverse function is

$$f^{-1}(x)=-1+\sqrt{x-3},\qquad x\ge3.$$

The left branch is another valid choice: if the domain of $f$ is $x\le-1$, then $f^{-1}(x)=-1-\sqrt{x-3}$ for $x\ge3$.

### Step 4. Graph the selected branch and its inverse.

The right branch of $f$ and the positive-radical inverse reflect across $y=x$.`,
    workedGraph: {
      domain: [-5, 8],
      range: [-5, 12],
      axisLabels: ["x", "y"],
      functions: [
        { expression: "x^2+2x+4", color: "#12665a", samplingBounds: [-1, 8] },
        { expression: "-1+sqrt(x-3)", color: "#b54708", samplingBounds: [3, 8] },
        { expression: "x", color: "#64748b", dashed: true },
      ],
      points: [point(-1, 3, true), point(0, 4, true), point(1, 7, true), point(3, -1, true), point(4, 0, true), point(7, 1, true)],
      instruction: "The original uses its right branch, x≥−1. The inverse uses the positive square root, with input x≥3.",
    },
    guided: {
      prompt: String.raw`Find the inverse of $f(x)=5x^2$. Use the increasing branch of $f$ and include its vertex. Enter the swapped equation, both inverse branches, the selected inverse, and both domains. Use sqrt(...) for the square root. Graph both functions. Plot the original points at $x=0,1,2$ and their swapped points. Plot a shared point only once.`,
      fields: [
        { ...polyField("swapped-equation", "Equation after exchanging x and y", "x=5y^2"), hint: "The inverse restricts the original to one side of the vertex." },
        textField("inverse-relation", "Inverse relation before choosing a branch", ["±sqrt(x/5)", "sqrt(x/5),-sqrt(x/5)", "-sqrt(x/5),sqrt(x/5)", "±√(x/5)"]),
        textField("inverse-function", "Selected inverse function", ["sqrt(x/5)", "√(x/5)"]),
        textField("original-domain", "Restricted domain of f", ["x>=0", "x≥0", "[0,infinity)", "[0,∞)", "[0,+infinity)", "[0,+∞)"]),
        textField("inverse-domain", "Domain of the inverse function", ["x>=0", "x≥0", "[0,infinity)", "[0,∞)", "[0,+infinity)", "[0,+∞)"]),
        polyField("original-function", "Original function for the graph", "5x^2"),
      ],
      graph: {
        domain: [-5, 22],
        range: [-5, 22],
        axisLabels: ["x", "y"],
        functions: [{ expression: "x", color: "#64748b", dashed: true }],
        restrictedFunctions: [
          { fieldId: "original-function", domainFieldId: "original-domain", kind: "polynomial" },
          { fieldId: "inverse-function", domainFieldId: "inverse-domain", kind: "squareRoot" },
        ],
        coordinateEntry: true,
        expectedPoints: [point(0, 0), point(1, 5), point(2, 20), point(5, 1), point(20, 2)],
        instruction: "Each graph appears when you enter its function and domain. The dashed line is y=x.",
      },
    },
    independent: {
      prompt: String.raw`Find the inverse relation of $f(x)=x^2+4$. Use the decreasing branch of $f$ and include its vertex. Enter the swapped equation, both inverse branches, the selected inverse, and both domains. Use sqrt(...) for the square root. Graph both functions. Plot the original points at $x=-2,-1,0$ and their swapped points.`,
      fields: [
        polyField("swapped-equation", "Equation after exchanging x and y", "x=y^2+4"),
        textField("inverse-relation", "Inverse relation before choosing a branch", ["±sqrt(x-4)", "sqrt(x-4),-sqrt(x-4)", "-sqrt(x-4),sqrt(x-4)", "±√(x-4)"]),
        textField("inverse-function", "Selected inverse function", ["-sqrt(x-4)", "-√(x-4)"]),
        textField("original-domain", "Restricted domain of f", ["x<=0", "x≤0", "(-infinity,0]", "(-∞,0]"]),
        textField("inverse-domain", "Domain of the inverse function", ["x>=4", "x≥4", "[4,infinity)", "[4,∞)", "[4,+infinity)", "[4,+∞)"]),
        polyField("original-function", "Original function for the graph", "x^2+4"),
      ],
      graph: {
        domain: [-4, 10],
        range: [-4, 10],
        axisLabels: ["x", "y"],
        functions: [{ expression: "x", color: "#64748b", dashed: true }],
        restrictedFunctions: [
          { fieldId: "original-function", domainFieldId: "original-domain", kind: "polynomial" },
          { fieldId: "inverse-function", domainFieldId: "inverse-domain", kind: "squareRoot" },
        ],
        coordinateEntry: true,
        expectedPoints: [point(-2, 8), point(-1, 5), point(0, 4), point(8, -2), point(5, -1), point(4, 0)],
        instruction: "Each graph appears when you enter its function and domain. The dashed line is y=x.",
      },
    },
  },
  {
    number: 4,
    title: "Interpret and graph an inverse function",
    worked: String.raw`The temperature function $T(x)=\frac59(x-32)$ converts $x$ degrees Fahrenheit to degrees Celsius. Find and interpret its inverse.

### Step 1. Write the function as an equation.

$$y=\frac59(x-32)$$

### Step 2. Exchange $x$ and $y$.

$$x=\frac59(y-32)$$

### Step 3. Solve for $y$.

$$\begin{aligned}
\frac95x&=y-32\\
y&=\frac95x+32
\end{aligned}$$

Therefore, $T^{-1}(x)=\frac95x+32$. The inverse converts degrees Celsius to degrees Fahrenheit.

### Step 4. Graph both functions.

The online graph task for Part B is unavailable. This is a local equivalent graph task. Graph the temperature function and its inverse. The anchor pairs are $(32,0)$ and $(212,100)$. Their inverse pairs are $(0,32)$ and $(100,212)$. The graph of the inverse reflects the original graph across $y=x$.`,
    workedGraph: {
      domain: [-25, 250],
      range: [-25, 250],
      axisLabels: ["Input", "Output"],
      coordinateEntry: true,
      functions: [
        { expression: "(5/9)*(x-32)", color: "#12665a" },
        { expression: "(9/5)*x+32", color: "#b54708" },
        { expression: "x", color: "#64748b", dashed: true },
      ],
      points: [point(32, 0), point(212, 100), point(0, 32), point(100, 212)].map((entry) => ({ ...entry, label: true })),
      instruction: "The first two points show Fahrenheit-to-Celsius values. The other two show the swapped Celsius-to-Fahrenheit values.",
    },
    guided: {
      prompt: String.raw`A function $p(x)=\frac{x}{14}$ converts $x$ pounds to stones. Enter the original function and its inverse in expanded form. Interpret and graph both functions. Plot the conversion points for 14 and 35 pounds and their swapped points. Use the inverse graph to find the weight in pounds of a dog that weighs $2.5$ stones.`,
      fields: [
        polyField("swapped-equation", "Equation after exchanging x and y", "x=y/14", "In the inverse, the units of the input and output switch."),
        polyField("original-function", "Pounds-to-stones function in expanded form", "1/14x"),
        polyField("inverse-function", "Stones-to-pounds inverse function", "14x"),
        { id: "inverse-meaning", label: "Meaning of the inverse", options: ["Pounds to stones", "Stones to pounds", "Stones to kilograms"], answer: ["Stones to pounds", "converts stones to pounds", "converts a weight in stones to pounds", "converts stone measurements to pounds"] },
        numberField("dog-pounds", "Dog's weight in pounds", 35),
      ],
      graph: {
        domain: [0, 39],
        range: [0, 39],
        axisLabels: ["Input weight", "Output weight"],
        functions: [{ expression: "x", color: "#64748b", dashed: true }],
        functionFields: ["original-function", "inverse-function"],
        coordinateEntry: true,
        expectedPoints: [point(14, 1), point(35, 2.5), point(1, 14), point(2.5, 35)],
        instruction: "Enter both functions. Plot two points on each graph. The dashed line is y=x.",
      },
    },
    independent: {
      prompt: String.raw`DeAndre uses $c(x)=4x-9$ to encode letter numbers. A=1, B=2, and so on. Find and interpret $c^{-1}(x)$. Decode the message codes in order. Re-encode each result with $c$ to check your table. Then use the letter numbers to read the message.`,
      fields: [
        polyField("swapped-equation", "Equation after exchanging x and y", "x=4y-9"),
        polyField("inverse-function", "Inverse function in expanded form", "1/4x+9/4"),
        numberField("decode-15", "Letter number for code 15", 6),
        numberField("decode-75", "Letter number for code 75", 21),
        numberField("decode-47", "Letter number for code 47", 14),
        numberField("decode-3", "Letter number for code 3", 3),
        numberField("decode-71", "Letter number for code 71", 20),
        numberField("decode-27", "Letter number for code 27", 9),
        numberField("decode-51", "Letter number for code 51", 15),
        numberField("decode-47-second", "Letter number for the second code 47", 14),
        numberField("decode-67", "Letter number for code 67", 19),
        numberField("encode-6", "Re-encoded value in position 1", 15),
        numberField("encode-21", "Re-encoded value in position 2", 75),
        numberField("encode-14", "Re-encoded value in position 3", 47),
        numberField("encode-3", "Re-encoded value in position 4", 3),
        numberField("encode-20", "Re-encoded value in position 5", 71),
        numberField("encode-9", "Re-encoded value in position 6", 27),
        numberField("encode-15", "Re-encoded value in position 7", 51),
        numberField("encode-14-second", "Re-encoded value in position 8", 47),
        numberField("encode-19", "Re-encoded value in position 9", 67),
        textField("message", "Decoded message", ["FUNCTIONS"]),
        { id: "inverse-meaning", label: "Meaning of the inverse", options: ["Letter number to code", "Code to letter number", "Position in the word to code"], answer: ["Code to letter number", "converts code values to letter numbers", "decodes code values into letter numbers", "converts encoded values back to letter numbers"] },
      ],
      table: {
        rows: [
          { input: "Code 15", fieldId: "decode-15" },
          { input: "Code 75", fieldId: "decode-75" },
          { input: "Code 47", fieldId: "decode-47" },
          { input: "Code 3", fieldId: "decode-3" },
          { input: "Code 71", fieldId: "decode-71" },
          { input: "Code 27", fieldId: "decode-27" },
          { input: "Code 51", fieldId: "decode-51" },
          { input: "Second code 47", fieldId: "decode-47-second" },
          { input: "Code 67", fieldId: "decode-67" },
        ],
      },
    },
  },
  {
    number: 5,
    title: "Use compositions to verify inverse functions",
    worked: String.raw`Determine whether $h(x)=\sqrt{x+13}$ and $k(x)=(x-13)^2$ are inverse functions. Find both compositions.

### Step 1. State the domains.

The domain of $h$ is $x\ge-13$. The function $k$ is defined for every real number. Since $k(x)\ge0$, the composition $h(k(x))$ is defined for every real $x$.

### Step 2. Substitute $k(x)$ into $h$.

$$\begin{aligned}
(h\circ k)(x)&=h(k(x))\\
&=\sqrt{(x-13)^2+13}\\
&=\sqrt{x^2-26x+182}
\end{aligned}$$

This is not the identity function. For example, $(h\circ k)(0)=\sqrt{182}\ne0$.

### Step 3. Substitute $h(x)$ into $k$.

$$\begin{aligned}
(k\circ h)(x)&=k(h(x))\\
&=(\sqrt{x+13}-13)^2\\
&=x+182-26\sqrt{x+13}
\end{aligned}$$

This composition has domain $x\ge-13$. It does not give $x$ for every input in its domain. Therefore, $h$ and $k$ are not inverse functions.`,
    guided: {
      prompt: String.raw`Determine whether $f(x)=2x+3$ and $g(x)=\frac{x-3}{2}$ are inverse functions. Substitute each function into the other. Simplify both compositions. State each domain and your conclusion.`,
      fields: [
        polyField("f-after-g", "Composition f(g(x))", "x", "Substitute g(x) for the x in f(x)."),
        polyField("g-after-f", "Composition g(f(x))", "x"),
        textField("domain-f", "Domain of f", ["all real numbers", "all reals"]),
        textField("domain-g", "Domain of g", ["all real numbers", "all reals"]),
        textField("inverse-conclusion", "Are f and g inverse functions?", ["yes", "Yes"]),
      ],
    },
    independent: {
      prompt: String.raw`Determine whether $h(x)=6x-2$ and $g(x)=\frac{x}{6}+3$ are inverse functions. Substitute each function into the other. Simplify both compositions, state the domains, and explain the conclusion.`,
      fields: [
        polyField("h-after-g", "Composition h(g(x))", "x+16"),
        polyField("g-after-h", "Composition g(h(x))", "x+8/3"),
        textField("domain-h", "Domain of h", ["all real numbers", "all reals"]),
        textField("domain-g", "Domain of g", ["all real numbers", "all reals"]),
        textField("inverse-conclusion", "Are h and g inverse functions?", ["no", "No"]),
      ],
    },
  },
  {
    number: 6,
    title: "Verify inverse functions in geometry",
    worked: String.raw`A cylinder has a height of $5$ inches. Its volume as a function of radius is $V(r)=5\pi r^2$. Check whether $R(V)=\sqrt{\frac{V}{5\pi}}$ is its inverse.

The physical radius and volume satisfy $r\ge0$ and $V\ge0$.

### Step 1. Find $V(R(V))$ for $V\ge0$.

$$\begin{aligned}
V(R(V))&=5\pi\left(\sqrt{\frac{V}{5\pi}}\right)^2\\
&=5\pi\left(\frac{V}{5\pi}\right)\\
&=V
\end{aligned}$$

### Step 2. Find $R(V(r))$ for $r\ge0$.

$$\begin{aligned}
R(V(r))&=\sqrt{\frac{5\pi r^2}{5\pi}}\\
&=\sqrt{r^2}\\
&=|r|\\
&=r\qquad\text{because }r\ge0
\end{aligned}$$

Both compositions are identity functions on their physical domains. Therefore, $R$ is the inverse of $V$.`,
    guided: {
      prompt: String.raw`A right circular cone has height $2$ feet and volume $C(r)=\frac23\pi r^2$. A proposed inverse is $R(V)=\sqrt{\frac{3V}{2\pi}}$. Substitute each function into the other. Simplify both compositions. State the physical domains and decide whether the functions are inverses.`,
      fields: [
        { ...textField("c-after-r", "Composition C(R(V))", ["V", "V for V>=0", "V for V≥0"]), hint: "The cone volume formula squares the entire radius." },
        textField("r-after-c", "Composition R(C(r))", ["r", "r for r>=0", "r for r≥0"]),
        textField("radius-domain", "Physical domain of the radius", ["r>=0", "r≥0"]),
        textField("volume-domain", "Physical domain of the volume", ["V>=0", "V≥0"]),
        textField("inverse-conclusion", "Is R the inverse of C on these domains?", ["yes", "Yes"]),
      ],
    },
    independent: {
      caseSensitive: true,
      prompt: String.raw`For a trapezoid with fixed bases, let $B=a+b>0$. Its area is $A(h)=\frac{Bh}{2}$ for a nonnegative height. Test the proposed inverse $H(A)=2A-B$. Simplify both compositions. Give the output of $H$ at zero area and decide whether it can be a physical height. Then give the correct inverse formula and its domain.`,
      fields: [
        polyField("area-after-height", "Expanded composition A(H(A))", "BA-B^2/2"),
        polyField("height-after-area", "Expanded composition H(A(h))", "Bh-B"),
        polyField("zero-area-height", "Proposed inverse at an area of zero", "-B"),
        textField("height-domain", "Physical domain of h", ["h>=0", "h≥0"]),
        textField("area-domain", "Range of A and domain required for an inverse", ["A>=0", "A≥0"]),
        textField("inverse-conclusion", "Is the proposed H an inverse of A?", ["no", "No"]),
        textField("correct-inverse", "Correct inverse formula", ["2A/B", "2A/(a+b)", "h=2A/B", "H(A)=2A/B", "h=2A/(a+b)", "H(A)=2A/(a+b)", "(2/B)A"]),
        textField("correct-inverse-domain", "Domain of the correct inverse", ["A>=0", "A≥0"]),
      ],
    },
  },
];
