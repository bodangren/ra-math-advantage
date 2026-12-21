# Topic 3.1: Periodic Phenomena

## CED Identity

- Unit: 3
- Unit title: Trigonometric and Polar Functions
- AP Exam status: `assessed-on-ap-exam`
- CED topic ID: `3.1`
- Learning-objective families: `3.1.A`, `3.1.B`
- Essential-knowledge families: `3.1.A.*`, `3.1.B.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: `source/passwater/unit-3.md`

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

Use the [College Board objectives for periodic phenomena](https://apcentral.collegeboard.org/media/pdf/ap-precalculus-course-and-exam-description.pdf#page=89).

- LO 3.1.A: Construct graphs of periodic relationships based on verbal representations. Use **Example 4**. Check **Problem 3** in Independent Practice.
- LO 3.1.B: Describe key characteristics of a periodic function based on a verbal representation. Use **Example 4**. Check **Problem 3** in Independent Practice.

## CED Essential Knowledge

- EK 3.1.A.1. The output pattern repeats at equal input intervals.
- EK 3.1.A.2. Copy the full cycle to draw the graph over a longer interval.
- EK 3.1.B.1. The fundamental period is the smallest positive step P for which f(t + P) = f(t) throughout the domain.
- EK 3.1.B.2. Compare successive sections to estimate the shortest period. Two equal outputs alone are insufficient.
- EK 3.1.B.3. Describe intervals of increase and decrease. Check the rate of change and concavity within a cycle.

## Passwater Scaffolding Notes

Passwater introduces Topic 3.1 with fill-in-the-blank vocabulary definitions: "A **periodic** relationship between two variables occurs when the output values demonstrate a repeating pattern over successive equal-length intervals." Students fill in the blanks for period, interval, and repeating pattern before encountering any symbols.

The conceptual framework establishes that periodic functions can be understood as horizontal translations of themselves: "A periodic function starts with a basic pattern and translates the pattern repeatedly over its domain." The key equation h(x) = h(x − period) is introduced as the defining property students must internalize.

Common misconceptions addressed: (1) Students confuse the interval shown on a graph with the period — the period is the minimum distance for one full cycle, not the width of the visible window. (2) Students struggle with negative inputs — the scaffold shows that h(−2) requires shifting by positive multiples of the period. (3) Students do not recognize composition like h(h(9)) — multiple steps of periodic reasoning are needed.

The scaffolding moves from graph extension (Example 1: "Draw two additional periods"), to reading the period from a graph (Example 2: "What is the least possible value of the period?"), to evaluating at specific inputs (Example 3: g(14), g(72), g(−17)), to table-based evaluation with composition (Example 4: h(h(9)), h(5k − 3)), to inverse reasoning on periodic graphs (Example 5: find all inputs yielding output 1). This builds from concrete visual extension to abstract symbolic reasoning.

## Guided Practice

**Example 1:** "The function f is periodic with period 4. A portion of the graph of f is shown. Draw two additional periods for the graph of f on the axes." — Students copy the visible cycle and translate it right and left by 4 units.

**Example 2:** "A portion of the graph of the periodic function g is shown. What is the least possible value of the period of g?" — Students measure the minimum horizontal distance for a full repeating unit.

**Example 3:** "Using the function g and the period found in Example 2, find: a) g(14) b) g(72) c) g(−17)." — Students subtract multiples of the period to reduce inputs to the known interval.

**Example 4:** "The graph of h is periodic with a period of 5. Values of h are shown in a table: x = 1, 3, 4, 7; h(x) = −2, 0, 3, 2. Find: a) h(−2) b) h(6) c) h(h(9)) d) h(5k − 3)." — For h(−2), shift by 5: h(−2) = h(3) = 0. For h(h(9)), first h(9) = h(4) = 3, then h(3) = 0.

**Example 6 — FRQ 3 Task Model:** "A large clock has an 8-inch-long minute hand. Center is 120 inches above floor. At t = 0, minute hand points directly up. It moves twice as fast, so period is 30 minutes. Part (A): Determine coordinates for five labeled points F, G, J, K, P on the graph of h(t). Part (B): On interval (t₁, t₂), is h positive/negative and increasing/decreasing? Part (B)(ii): Describe how the rate of change of h is changing."

## Independent Practice Description

Worksheet A covers graph-reading problems: find the least period from a graph, evaluate g(9), g(−12), g(29) using periodicity. Worksheet B (FRQ 3 Model): Steve on a seesaw — at t = 0 distance is 24 inches, highest point 60 inches, cycle every 3 seconds. Part (A): determine coordinates for F, G, J, K, P. Part (B): multiple choice on interval behavior and rate of change description. Worksheet C: Prize wheel — center 30 inches from point A, 15 inches from table, 4 rotations per second. Worksheets D/D2/D3: Boat motor contexts with different rotation rates (50, 60, 80 rotations/sec) and distances. Worksheet E: Merry-go-round — counterclockwise, one rotation every 3 seconds, point B is 4 feet from center, center 10 feet from fence. Worksheet F: Ferris wheel — clockwise, one rotation every 30 seconds, B is 40 feet from center, center 50 feet above ground. Worksheet G: "Box O' Fun" toy crank — table 36 inches above ground, crank center 9 inches above table, highest distance 50 inches, one rotation every 4 seconds.

## FRQ Expectations

FRQ 3 (Modeling a Periodic Context, NO calculator) applies to Topics 3.1–3.7. Subskills for 3.1: (A) extending a periodic graph by translating a known cycle; (B)(i) reading a graph to determine sign and monotonicity on a sub-interval; (B)(ii) describing whether the rate of change is increasing or decreasing on a sub-interval. AP practices: 1.A (identify), 1.B (describe), 2.A (represent graphically).

## App-Build Notes

- Recommended componentKey: `fill-in-the-blank`
- Rationale: Periodic vocabulary (period, interval, repeating pattern) is best introduced through fill-in-the-blank definitions before students encounter graphs.
- Calculator requirement: FRQ 3 is NO calculator; practice should be done without calculators.
- Graphing needs: Students must be able to sketch periodic extensions on coordinate axes. Annotate-at-point is needed to read coordinates from periodic graphs.
- Phase package daily phases:
  - Warm-Up: Ask students to list real-world phenomena that repeat (tides, heartbeat, seasons) and describe what "period" means informally.
  - Topic Introduction: Passwater fill-in-the-blank vocabulary — periodic relationship, period, repeating pattern. Introduce h(x) = h(x − period).
  - Scaffolded Examples: Examples 1–3 (extend graph, find period, evaluate g(14)/g(72)/g(−17)).
  - Guided Practice: Example 4 (table with h(h(9)), h(5k − 3)) with teacher prompting.
  - Independent Practice: Worksheet A Problems 1–6 (graph reading and evaluation).
  - Exit Evidence: Given f is periodic with period 6 and f(2) = 5, find f(14).
  - CAP Reflection: "What does it mean for a function to repeat every P units? How do you find the output when the input is far from the visible interval?"

## Additional Notes

Space F, G, J, K and P a quarter of a cycle apart in these examples. J occurs half a cycle after F. In the clock example the hand starts at its highest point. J(15,112) is the minimum in minutes and inches. In the car task the car starts at the wall. J is the maximum.

Passwater uses physical contexts that appear repeatedly across worksheets: the clock with the 8-inch hand, the seesaw with Steve, the prize wheel, boat motors with varying rotation rates, the merry-go-round, the Ferris wheel, and the toy crank. These same contexts appear with increasing mathematical complexity in Topics 3.4, 3.5, and 3.7.

The quiz after Topic 3.1 tests graph extension, period identification, periodic evaluation from graphs and tables, and the FRQ 3 task model with coordinates and interval behavior.

## Lesson answers

Use these answers only for [Version 4](../modules/unit-03-trigonometric-polar/lesson-3-1/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Problem 1.** Join the points in each row with line segments. Shift each input by 4 in either direction. Keep each output unchanged.

- Left cycle. $(-4,1),(-3,4),(-1,-2),(0,1)$.
- Given cycle. $(0,1),(1,4),(3,-2),(4,1)$.
- Right cycle. $(4,1),(5,4),(7,-2),(8,1)$.

**Problem 2.** Shift inputs by multiples of 8. Since $18-16=2$ and $-6+8=2$, both $g(18)$ and $g(-6)$ equal $g(2)=5$.
First find $g(10)=g(2)=5$. Then $g(g(10))=g(5)=-3$.

**Problem 3.** Both $21-3(6)$ and $-9+2(6)$ equal 3. Thus $p(21)=p(-9)=p(3)=11$.

**Problem 4.** Use seconds horizontally and meters vertically. Join $(0,1),(3,7),(5,7),(6,1)$ with straight segments. The stop gives a horizontal segment. The period is $3+2+1=6$ seconds. Continue through $(9,7),(11,7),(12,1)$. Check that the descent is steeper than the ascent.

## Independent Practice Key

**Problem 1.** Join $(0,0),(3,9),(5,12),(10,0)$ with straight segments in order.
The graph rises to a peak at $(5,12)$ and first returns to zero at $x=10$. The period is 10.
Shift by multiples of 10 to get $q(25)=q(5)=12$, $q(-5)=q(5)=12$ and $q(33)=q(3)=9$.

**Problem 2.** The period is 7. Thus $w(15)=w(1)=4$ and $w(-3)=w(4)=9$.
Since $w(8)=w(1)=4$, the outer function gives $w(w(8))=w(4)=9$.
For any integer $k$, a shift of $7k$ preserves the output. Thus $w(7k+3)=w(3)=-2$.

**Problem 3.**

- **(A)** Plot time in seconds horizontally and distance in inches vertically. A quarter lap takes $8/4=2$ seconds. The car starts at the wall. It passes the center distance of 20 inches twice. Draw a smooth sinusoidal curve through $F(0,0)$, $G(2,20)$, $J(4,40)$, $K(6,20)$ and $P(8,0)$. Use horizontal tangents at the minima F and P and the maximum J.
- **(B)** On $2<t<4$, the car moves farther from the wall. The distance is positive and increases from 20 toward 40 inches.

## Exit Ticket Key

Since $14-2(6)=2$ and $-4+6=2$, both $f(14)$ and $f(-4)$ equal $f(2)=5$.

## Prerequisite check

If the student stops at the inner output in Independent Practice Problem 2, check function composition.

- **Check.** If $a(2)=6$ and $a(6)=1$, find $a(a(2))$. The answer is $a(6)=1$.
- **Model.** Let $b$ have period 5, with $b(2)=3$ and $b(3)=8$. Shift the inner input first. Then $b(b(12))=b(b(2))=b(3)=8$.
- **Retry.** Let $c$ have period 4, with $c(1)=2$ and $c(2)=-5$. Find $c(c(-3))$. Since $-3+4=1$, the answer is $c(2)=-5$.
- **Return.** Ask for $w(w(8))$ in Independent Practice Problem 2. Check both evaluations before awarding credit for this part.
