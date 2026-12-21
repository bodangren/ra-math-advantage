# Topic 3.8: The Tangent Function

## CED Identity

- Unit: 3
- Unit title: Trigonometric and Polar Functions
- AP Exam status: `assessed-on-ap-exam`
- CED topic ID: `3.8`
- Learning-objective families: `3.8.A`, `3.8.B`, `3.8.C`
- Essential-knowledge families: `3.8.A.*`, `3.8.B.*`, `3.8.C.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: `source/passwater/unit-3.md`

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 3.8.A: Construct representations of the tangent function using the unit circle. Use **Example 5**. Check **Problem 4** in Independent Practice.
- LO 3.8.B: Describe key characteristics of the tangent function. Use **Example 2**. Check **Problem 2** in Independent Practice.
- LO 3.8.C: Describe additive and multiplicative transformations involving the tangent function. Use **Example 6**. Check **Problem 5** in Independent Practice.

See the [tangent objectives](https://apcentral.collegeboard.org/media/pdf/ap-precalculus-course-and-exam-description.pdf#page=98).

Check the period and asymptotes of transformed graphs separately under 3.8.B and 3.8.C.

## CED Essential Knowledge

- EK 3.8.A.1: Plot each angle against the slope of the ray from the origin to its unit circle point. Omit vertical rays.
- EK 3.8.A.2: The slope gives tan θ = sin θ / cos θ when cos θ ≠ 0.
- EK 3.8.B.1: The same slope occurs after a half-turn. The period is π.
- EK 3.8.B.2: Vertical asymptotes occur at θ = π/2 + kπ for each integer k. Cosine is zero at these angles.
- EK 3.8.B.3: On each branch, tangent increases. The graph changes from concave down to concave up at its center.
- EK 3.8.C.1: Adding d shifts the graph vertically. The branch centers move to y = d.
- EK 3.8.C.2: Replacing θ with θ + c shifts each branch horizontally by −c.
- EK 3.8.C.3: Multiplication by a nonzero a changes the vertical scale by |a|. A negative a reflects the parent graph across the horizontal axis.
- EK 3.8.C.4: For nonzero b, the horizontal scale in tan(bθ) is 1/|b|. A negative b also reflects the graph across the vertical axis.
- EK 3.8.C.5: In y = a tan(b(θ − c)) + d, take a ≠ 0 and b ≠ 0. The period is π/|b|. One branch has center (c, d) and asymptotes at θ = c ± π/(2|b|).

## Passwater Scaffolding Notes

Passwater reintroduces tangent as slope: "We first introduced the tangent of an angle in Topic 3.2. We defined the tangent of an angle as the slope of the terminal ray, or as the ratio of the angle's sine to its cosine values." The graph development traces the slope of the terminal ray as θ increases: from 0 at θ = 0, to +∞ as θ → π/2⁻, undefined at π/2 ("The slope of a vertical line is **undefined**"), then from −∞ to 0 on (π/2, π). Key fill-in-the-blank: "Each time that the terminal ray is vertical, the slopes are **undefined**. When we graph the tangent function, this means that we will see **vertical asymptotes** when θ = π/2, 3π/2, etc."

The asymptote pattern is reinforced: "Each half-turn around the circle will create another vertical asymptote!" The period is π (not 2π like sin/cos) because the tangent pattern repeats every half-rotation.

For transformed tangent f(θ) = a tan(b(θ − c)) + d: vertical dilation by |a|, period = π/|b|, phase shift c units, vertical translation d units. Scaffolding moves from graph reading (find a, b, d from graph) → asymptote identification → slope/angle connections → exact value evaluation.

## Guided Practice

**Example 1:** Graph of f shown. f(x) = a tan(bx) + d. Students read a from vertical stretch, b from period (P = π/|b|), d from midline.

**Example 2:** h(θ) = 4 tan(2θ) + 5. Period = π/2.

**Example 3:** For g(θ) = 2 tan(θ − 1/3), solve θ − 1/3 = π/2 + kπ. The vertical asymptotes are θ = 1/3 + π/2 + kπ for all integers k.

**Example 5:** Exact values using unit circle:
- tan(π/6) = √3/3, tan(π/4) = 1, tan(π/3) = √3
- tan(5π/6) = −√3/3, tan(4π/3) = √3, tan(7π/4) = −1
- tan(3π/2) = undefined, tan π = 0, tan(π/2) = undefined

## Independent Practice Description

Worksheet A: 28 problems. Problems 1–5: Find periods of tangent functions from graphs and equations (e.g., h(x) = 7 tan(3x) − 4, period = π/3). Problems 6–9: Vertical asymptotes — j(θ) = tan(2θ), f(θ) = tan(θ/4), g(θ) = tan(πθ), h(θ) = tan(πθ/2 − π/3). Problems 10–11: Graph analysis — which is true about a and b in f(x) = a tan(bx). Problems 14–19: Terminal ray slope problems — given slope find angle, or given angle find slope. Problems 20–28: Exact values — tan(17π/6), tan(3π/4), tan(2π/3), tan(5π/3), tan(11π/6), tan π, tan(−π/2), tan(−5π/4), tan(7π/3).

Worksheet B: 28 problems — same structure with different values.

## FRQ Expectations

FRQ 4 (Symbolic Manipulations, NO calculator) begins here. Subskills for 3.8: identifying vertical asymptotes of transformed tangent, finding exact tan values using unit circle, determining period from equation. AP practices: 1.A, 1.C, 2.A, 3.A.

## App-Build Notes

- Recommended componentKey: `fill-in-the-blank`
- Rationale: Tangent function properties (asymptote locations, period = π, tan = sin/cos) benefit from fill-in-the-blank scaffolding and vocabulary reinforcement.
- Calculator requirement: NO calculator — FRQ 4 is NO calculator.
- Graphing needs: Tangent graph with asymptotes marked, showing one period between consecutive asymptotes.
- Phase package daily phases:
  - Warm-Up: What happens to the slope of the terminal ray as θ approaches π/2 from the left?
  - Topic Introduction: Passwater slope-based development of tangent — trace slope from 0 to +∞ to −∞.
  - Scaffolded Examples: Examples 1–3 (read graph, find period, find asymptotes).
  - Guided Practice: Worksheet A Problems 1–6 (period and asymptote problems).
  - Independent Practice: Worksheet A Problems 20–28 (exact tan values).
  - Exit Evidence: Find the period and vertical asymptotes of f(θ) = 3 tan(2θ − π).
  - CAP Reflection: "Why is the period of tangent π instead of 2π? How does the unit circle explain the asymptotes?"

## Additional Notes

The tangent function has no amplitude in the traditional sense — it is unbounded (range is all real numbers). This contrasts with sin and cos which have range [−1, 1]. When working with transformed tangent functions f(θ) = a tan(b(θ − c)) + d, the factor |a| controls the vertical stretch but does not bound the range. The period of tan is π, half that of sin/cos, because the tangent pattern repeats every half-rotation of the terminal ray.

Exact tangent values at standard angles derive from sin/cos: tan(π/6) = sin(π/6)/cos(π/6) = (1/2)/(√3/2) = √3/3. Students should be comfortable computing these from known sin/cos values rather than memorizing separately. The quiz after Topic 3.8 tests period, asymptote, and exact value skills for tangent.

Tangent has period π rather than 2π because the terminal ray reaches a vertical position (undefined slope) twice per full revolution — at π/2 and 3π/2 — and the slope pattern between these asymptotes repeats.

## Lesson answers

Use these answers only for [Version 5](../modules/unit-03-trigonometric-polar/lesson-3-8/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Problem 1.** Tangent repeats after $\pi$ radians. The period is $\pi/2$. Set $2\theta-\pi=\pi/2+k\pi$. The vertical asymptotes are $\theta=3\pi/4+k\pi/2$ for integers $k$.

**Problem 2.** Divide sine by cosine. At $\pi/6$, $(1/2)/(\sqrt3/2)=\sqrt3/3$. At $\pi/4$, $(\sqrt2/2)/(\sqrt2/2)=1$. At $\pi/3$, $(\sqrt3/2)/(1/2)=\sqrt3$.

**Problem 3.** At $3\pi/2$, sine is $-1$ and cosine is 0. The quotient $-1/0$ is undefined.

**Problem 4.** The point $(-\sqrt{2}/2,-\sqrt{2}/2)$ gives slope $1$. Plot $(-3\pi/4,1)$. Shift the worked branch left by $\pi$. The graph increases through $(-\pi,0)$ between the asymptotes $\theta=-3\pi/2$ and $\theta=-\pi/2$.

## Independent Practice Key

**Problem 1.** Use $\pi/|b|$ for the coefficient $b$ of $\theta$ in the argument. **(a)** $\pi/3$. **(b)** $\pi/(1/4)=4\pi$. **(c)** $\pi/\pi=1$ radian.

**Problem 2.** The argument must be $\pi/2+k\pi$ for an integer $k$. **(a)** $2\theta=\pi/2+k\pi$ gives $\theta=\pi/4,3\pi/4,5\pi/4,7\pi/4$. **(b)** $\theta/2=\pi/2+k\pi$ gives only $\theta=\pi$ in the interval.

**Problem 3.** Reduce the arguments modulo $\pi$ to $-\pi/6,-\pi/4,-\pi/3,-\pi/3,-\pi/6,0$. In order, the tangent values are $-\sqrt3/3,-1,-\sqrt3,-\sqrt3,-\sqrt3/3,0$.

**Problem 4.** The circle points are $(-\sqrt{2}/2,\sqrt{2}/2),(-1,0),(-\sqrt{2}/2,-\sqrt{2}/2)$. Divide each vertical coordinate by its horizontal coordinate. Plot angle in radians horizontally and slope vertically. Draw one increasing curve through $(3\pi/4,-1),(\pi,0),(5\pi/4,1)$.
The horizontal coordinate is negative. The vertical coordinate changes from positive to negative at $\pi$. Thus the slope changes from negative to positive through zero. The horizontal coordinate vanishes at both ends. Draw vertical asymptotes at $\theta=\pi/2$ and $\theta=3\pi/2$. From inside the interval the slope approaches $-\infty$ at the left and $+\infty$ at the right. Exclude both ends.

**Problem 5.** Apply a horizontal stretch by 4, then shift right by $\pi$. Apply a vertical stretch by 5, then shift down by 2. The period is $4\pi$. The branch extends half a period to either side of $\pi$, so the asymptotes are $\theta=-\pi$ and $\theta=3\pi$. Accept an equivalent description that gives the same graph.

## Exit Ticket Key

The period is $\pi/4$ because an increase of $\pi/4$ in $\theta$ adds $\pi$ to the argument. Set $4\theta-\pi/3=\pi/2+k\pi$. The vertical asymptotes are $\theta=5\pi/24+k\pi/4$ for integers $k$. The outside multiplier and vertical shift do not change these locations.

## Prerequisite check

If the student lists only $\theta=\pi/2$ for Independent Practice Problem 2(a), check how the student solves for the angle.

- **Check.** Solve $2u=3\pi/2$. Divide both sides by 2 to get $u=3\pi/4$.
- **Model.** For $\tan(3u)$, set $3u=\pi/2+k\pi$. Divide both terms by 3 to get $u=\pi/6+k\pi/3$ for integers $k$.
- **Retry.** Find the asymptotes of $\tan(4u)$ on $[0,\pi)$. The rule $u=\pi/8+k\pi/4$ gives $\pi/8,3\pi/8,5\pi/8,7\pi/8$.
- **Return.** Repeat Independent Practice Problem 2(a). Check the first asymptote and the spacing of the others.
