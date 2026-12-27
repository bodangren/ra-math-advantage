# Topic 3.6: Sinusoidal Function Transformations

## CED Identity

- Unit: 3
- Unit title: Trigonometric and Polar Functions
- AP Exam status: `assessed-on-ap-exam`
- CED topic ID: `3.6`
- Learning-objective family: `3.6.A`
- Essential-knowledge family: `3.6.A.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: `source/passwater/unit-3.md`

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 3.6.A: Identify the amplitude, vertical shift, period, and phase shift of a sinusoidal function. Use **Example 2**. Check **Problem 1** in Independent Practice.

## CED Essential Knowledge

- EK 3.6.A.1: Use a sin(bt + c) + d or a cos(bt + c) + d with a ≠ 0 and b ≠ 0. A shift of π/2 relates the two parent functions.
- EK 3.6.A.2: Adding d to the output moves the graph vertically. The new midline is y = d.
- EK 3.6.A.3: Replacing t with t + c shifts the graph horizontally by −c.
- EK 3.6.A.4: Multiplication by a changes the vertical scale by |a|. A negative a also reflects the parent graph across the horizontal axis.
- EK 3.6.A.5: Replacing t with bt changes the horizontal scale by 1/|b|. A negative b also reflects the graph across the vertical axis.
- EK 3.6.A.6: In the combined form, the amplitude is |a|, the period is 2π/|b| and the midline is y = d. Factor b from bt + c to find the phase shift −c/b.

## Passwater Scaffolding Notes

Passwater connects transformations from Unit 1 directly: "The midline of a sinusoidal function is simply a vertical translation." "The amplitude of a sinusoidal function is the vertical dilation." "The period of a sinusoidal function is the result of a horizontal dilation." This anchoring helps students transfer transformation knowledge to trig.

The general form f(θ) = a sin(bθ) + d or k(θ) = a cos(bθ) + d is introduced with three properties:
1. Vertical dilation by |a| (amplitude = |a|)
2. Vertical translation of d units (midline = d)
3. Use the horizontal scale 1/|b|. The period is 2π/|b|. Reflect across the vertical axis if b < 0.

For h(t) = a sin(bt + c) + d, write bt + c as b(t + c/b). The phase shift is −c/b. Check the starting height and the direction of change.

Scaffolding moves: find a, b, d from a labeled graph (Example 1) → write expression from graph (Example 2) → multiple choice on period/amplitude (Examples 3–4) → match graph to equation (Examples 5–7) → find all four constants from five labeled points (Example 8: F(2,16), G(5,11), J(8,6), K(11,11), P(14,16)). The five-point method is the capstone skill: a = (max − min)/2, d = (max + min)/2, period from horizontal span, c from phase offset.

## Guided Practice

**Example 1:** Use h(θ) = a sin(bθ) + d with b > 0. Read |a| from the amplitude and d from the midline. Set b = 2π/P for period P. Check the direction at θ = 0 to choose the sign of a.

**Example 4:** "k has a maximum at (0, 6). Next minimum at (π/2, −4). Which could be k(x)?" a = (6 − (−4))/2 = 5, d = (6 + (−4))/2 = 1, period = 2(π/2 − 0) = π, b = 2π/π = 2. Answer: k(x) = 5 cos(2x) + 1.

**Example 5:** f(θ) = 3 sin(2θ) − 1. Which graph matches? Students identify amplitude 3, period π, midline −1.

**Example 8:** F(2, 16), G(5, 11), J(8, 6), K(11, 11) and P(14, 16) are consecutive quarter-cycle points. F and P are successive maxima.
- a = (16 − 6)/2 = 5, d = (16 + 6)/2 = 11
- The period is 14 − 2 = 12. Thus b = 2π/12 = π/6.
- At t = 2, choose 2π/6 + c = π/2. This gives c = π/6. The model h(t) = 5 sin(πt/6 + π/6) + 11 gives 16, 11, 6, 11, 16 in order.

## Independent Practice Description

Worksheet A: 14 problems. Problems 1–3: Graphs with h = a sin(bθ) + d, f = a cos(bθ) + d — find constants. Problem 4: MC on period/amplitude. Problems 5–7: k has max/min at given points, find expression. Problem 8: San Diego daylight — D(t) = 2.715 cos(0.017(t − ?)) + 12.250. Problems 12–14: Five labeled points, find a, b, c, d.

Worksheet B: 14 problems — same structure. Problem 8: Seattle daylight hours model. Problems 12–14: Five points with different coordinates.

Worksheet C: 15 problems. Problem 12: F(0,12), G(5,9), J(10,6), K(15,9), P(20,12) — find h(t) = a sin(bt + c) + d. Problem 13: F(π/2, 6), G(3π/4, 1), J(π, −4), K(5π/4, 1), P(3π/2, 6). Problem 14: F(π, 40), G(2π, 30), J(3π, 20), K(4π, 30), P(5π, 40) — form with cos. Problem 15: F(0, 12), G(1/100, 7), J(1/50, 2), K(3/100, 7), P(1/25, 12).

## FRQ Expectations

FRQ 3 (NO calculator): Subskills for 3.6: writing h(t) = a sin(bt + c) + d from five labeled points, determining amplitude/period/midline/phase shift from graph or context. Part (C) interval behavior. AP practices: 1.A, 2.A, 2.B, 3.A, 3.C.

## App-Build Notes

- Recommended componentKey: `graphing-explorer`
- Rationale: Transformation graphing is inherently visual — students need to see how changing a, b, c, d affects the sinusoidal graph.
- Calculator requirement: NO calculator for FRQ 3 practice.
- Graphing needs: Interactive sliders for a, b, c, d in a sin(bx + c) + d. Five-point annotation. Period/amplitude/midline overlay.
- Phase package daily phases:
  - Warm-Up: What does changing "a" in f(x) = a sin(x) do? What about changing "d"?
  - Topic Introduction: Passwater transformation framework — connect Unit 1 transformations to sinusoidal form.
  - Scaffolded Examples: Examples 1–4 (find a, b, d from graph; MC on period/amplitude).
  - Guided Practice: Examples 5–7 (match graph to equation).
  - Independent Practice: Example 8 type — five points, find a, b, c, d (Worksheet A Problems 12–14 or C Problems 12–15).
  - Exit Evidence: Given five points F(0, 10), G(3, 5), J(6, 0), K(9, 5), P(12, 10), find h(t) = a sin(bt + c) + d.
  - CAP Reflection: "How do you determine the phase shift from a graph? Why might sine or cosine be the better base function depending on where the graph starts?"

## Lesson answers

Use these answers only for [Version 3](../modules/unit-03-trigonometric-polar/lesson-3-6/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Problem 1.** The amplitude is 5. The period is $2\pi/2=\pi$ and the midline is $y=1$. At cosine values $1$ and $-1$, the outputs are 6 and $-4$. Their half-difference is 5 and their mean is 1.

**Problem 2.** The maximum 10 and minimum 0 give $a=5$ and $d=5$. The period is 12, so $b=2\pi/12=\pi/6$. Start at a maximum with $h(t)=5\sin(\pi t/6+\pi/2)+5$. It gives $10,5,0,5,10$ in order.

**Problem 3.** The midline is $y=6$ and the amplitude is 4. The adjacent extrema are $\pi$ apart, so the period is $2\pi$. Use $h(t)=6-4\cos t$. This gives $h(0)=2$ and $h(\pi)=10$.

## Independent Practice Key

**Problem 1.** Use the interval from the first maximum to the next as the period. **(a)** The period is 20, the amplitude is 3 and the midline is $y=9$. Use $h(t)=3\sin(\pi t/10+\pi/2)+9$. **(b)** The period is $\pi$, the amplitude is 5 and the midline is $y=1$. Use $h(t)=5\sin(2t-\pi/2)+1$. At the first point each argument is $\pi/2$. It increases by $\pi/2$ per step.

**Problem 2.** Use $b=2\pi/(6\pi)=1/3$. The model $h(t)=4\cos(t/3)-3$ starts at its maximum 1 and has minimum $-7$. Accept equivalent forms.

**Problem 3.** The amplitude is 2.715 hours. Daylight varies by this amount above and below the midline of 12.250 hours. The angle increases by 0.017 radians per day. One cycle lasts $2\pi/0.017\approx369.6$ days in this model.

## Exit Ticket Key

The amplitude is $(10-2)/2=4$ and the midline is $y=6$. The period is $9-1=8$, so $b=\pi/4$. Use $h(t)=4\sin(\pi t/4-3\pi/4)+6$. At $t=1$ and $9$ the arguments are $-\pi/2$ and $3\pi/2$. Both give 2. At $t=5$ the output is 10.

## Prerequisite check

If the student uses the first input as the phase constant in Independent Practice Problem 1(b), check the sine argument.

- **Check.** What is $\sin(\pi/2)$? The value 1 gives the maximum of sine.
- **Model.** For a maximum at $t=3$ in $\sin(\pi t/4+c)$, solve $3\pi/4+c=\pi/2$. One choice is $c=-\pi/4$.
- **Retry.** Make $\sin(3t+c)$ reach a maximum at $t=\pi/9$. Solve $\pi/3+c=\pi/2$ to get $c=\pi/6$.
- **Return.** Repeat Independent Practice Problem 1(b). Check the first maximum and the minimum halfway through the cycle.
