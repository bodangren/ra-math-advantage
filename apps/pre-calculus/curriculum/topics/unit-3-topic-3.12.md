# Topic 3.12: Equivalent Representations of Trigonometric Functions

## CED Identity

- Unit: 3
- Unit title: Trigonometric and Polar Functions
- AP Exam status: `assessed-on-ap-exam`
- CED topic ID: `3.12`
- Learning-objective families: `3.12.A`, `3.12.B`, `3.12.C`
- Essential-knowledge families: `3.12.A.*`, `3.12.B.*`, `3.12.C.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: `source/passwater/unit-3.md`

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 3.12.A: Rewrite trigonometric expressions in equivalent forms with the Pythagorean identity. Use **Example 4**. Check **Problem 2** in Independent Practice.
- LO 3.12.B: Rewrite trigonometric expressions in equivalent forms with sine and cosine sum identities. Use **Example 6**. Check **Problem 5** in Independent Practice.
- LO 3.12.C: Solve equations using equivalent analytic representations of trigonometric functions. Use **Example 5**. Check **Problem 4** in Independent Practice.

See the [equation objective](https://apcentral.collegeboard.org/media/pdf/ap-precalculus-course-and-exam-description.pdf#page=104).

## CED Essential Knowledge

- EK 3.12.A.1: Apply the Pythagorean theorem to a point on the unit circle. Its coordinates give cos² θ + sin² θ = 1.
- EK 3.12.A.2: Divide by cos² θ to get 1 + tan² θ = sec² θ. Divide by sin² θ to get 1 + cot² θ = csc² θ. Each divisor must be nonzero.
- EK 3.12.B.1: Use sin(α + β) = sin α cos β + cos α sin β.
- EK 3.12.B.2: Use cos(α + β) = cos α cos β − sin α sin β.
- EK 3.12.B.3: Replace β with −β for difference identities. Set β = α for double angles. For example, sin(2α) = 2 sin α cos α.
- EK 3.12.B.4: Verify a new identity by transforming one side into the other. Retain the common domain at each step.
- EK 3.12.C.1: Choose an equivalent form that shows a useful feature. For example, rewrite cos(2θ) as 1 − 2 sin² θ to use one trigonometric function.
- EK 3.12.C.2: Use equivalent forms to solve equations and inequalities. Check solutions against the original restrictions.

## Passwater Scaffolding Notes

For −1 ≤ x ≤ 1, arcsin x + arccos x = π/2.

Passwater dedicates two sets of notes (8 total pages) to this topic, reflecting its depth. The first set covers reciprocal identities and the Pythagorean identity: "This identity is pretty remarkable: for any angle, the square of the sine of the angle plus the square of the cosine of the angle always equals 1." The derived forms 1 + tan²θ = sec²θ and 1 + cot²θ = csc²θ are obtained by dividing by cos²θ and sin²θ respectively.

For x = −1, the principal values are −π/2 and π. Their sum is π/2. The square root of 1 − x² alone cannot recover the sign of x.

Sum/difference identities and double angle identities are presented with worked examples. The double angle formulas have three equivalent forms for cos(2θ): cos²θ − sin²θ, 1 − 2 sin²θ, 2 cos²θ − 1. Students must recognize all forms and choose strategically.

The second set of notes (Pages 159–162) focuses on rewriting expressions: "Rewrite f(x) = (sin²x · sec x) / csc x involving tan x only." The strategy is systematic: convert everything to sin and cos, simplify, then express in the target function.

Scaffolding moves: reciprocal substitution → Pythagorean identity application → inverse trig identities → sum/difference → double angle → combined rewriting exercises → matching/simplification activity.

## Guided Practice

**Example 1:** Require sin x ≠ 0 and cos x ≠ 0 in the original product tan x · csc x. On that domain, (sin x / cos x)(1 / sin x) = 1 / cos x. Keep both restrictions after cancellation.

**Example 2:** Which is equivalent to 2 sin(π/14) cos(π/14)? By double angle: 2 sin θ cos θ = sin(2θ). Answer: sin(π/7).

**Example 3:** k(x) = 4 cos(2x). Equivalent form? Options: 8 sin x cos x (that's 4 sin(2x) — no), 4 − 8 sin²x (using cos(2x) = 1 − 2 sin²x, so 4(1 − 2 sin²x) = 4 − 8 sin²x — yes), 8 cos²x − 4 (using 2 cos²x − 1: 4(2 cos²x − 1) = 8 cos²x − 4 — yes).

**Example 4:** Start with cos(π/6) cos(π/12) − sin(π/6) sin(π/12). The minus sign gives cos(π/6 + π/12) = cos(π/4). A plus sign between the products gives cos(π/6 − π/12) = cos(π/12). Keep the angles in Problem 3 for independent work.

**Example 8:** P(−5, 11) and Q(2, 5) on circles. Find: a) cos(2α) = 1 − 2 sin²α where sin α = 11/√146. b) sin(α + β). c) cos(α − β).

## Independent Practice Description

Worksheet A: 18 problems. Problems 1–6: Rewrite in terms of a single function — g(x) = tan x · sec x → sin x powers; h(x) = (1 − cos²x)/cos²x → tan x; f(x) = (sec²x − 1)/sin²x → sec x; k(x) = csc x · tan x → sec x; j(x) = sec²x · cot x · tan x → sin x powers; m(x) = (cot x · cos x)/csc x → cos x powers. Problems 7–9: Two circles, P(4,3), Q(5,12). Find sin 2α, sin(α+β), cos(α−β). Problems 10–12: P(−2,5), Q(3,7). Find cos 2α, sin(α−β), cos(α+β). Problems 13–18: MC equivalent expressions (4 cos(2x), (sin x + cos x)², (cos²x − 1)/cos²x, etc.).

Worksheet B: 8 matching/simplification problems. Answers: A. −1, B. sec θ, C. 1, D. sin²θ, E. 2, F. cos²θ, G. sec θ csc θ, H. cos θ. Problems include: tan²θ − sec²θ → −1; tan θ sin θ + cos θ → sec θ; tan²θ/(1 + tan²θ) → sin²θ; (sin θ − cos θ)² + (sin θ + cos θ)² → 2.

## FRQ Expectations

FRQ 4 (Symbolic Manipulations, NO calculator): Subskills for 3.12: applying Pythagorean identity, using double angle formulas, rewriting expressions in equivalent form, matching/simplifying trig expressions. AP practices: 1.A, 1.C, 2.A, 3.A, 3.B, 3.C.

## App-Build Notes

- Recommended componentKey: `step-by-step-solver`
- Rationale: Identity application requires step-by-step algebraic reasoning — show each substitution and simplification step.
- Calculator requirement: NO calculator — FRQ 4 is NO calculator.
- Graphing needs: Unit circle with points P and Q labeled for coordinate-based identity problems.
- Phase package daily phases:
  - Warm-Up: If sin θ = 3/5, what is cos²θ? How do you know?
  - Topic Introduction: Passwater identity catalog — reciprocal, Pythagorean, sum/difference, double angle.
  - Scaffolded Examples: Examples 1–4 (reciprocal substitution, double angle recognition).
  - Guided Practice: Worksheet A Problems 1–6 (rewrite in single function).
  - Independent Practice: Worksheet B (matching/simplification) or A Problems 13–18 (MC equivalents).
  - Exit Evidence: Rewrite tan²θ − sec²θ in simplified form. Rewrite 2 sin(π/10) cos(π/10) using a double angle identity.
  - CAP Reflection: "Which identity do you reach for first when simplifying? Why does sin²θ + cos²θ = 1 always work?"

## Additional Notes

The matching activity in Worksheet B is a high-engagement format: each simplified expression maps to exactly one answer from a fixed set (A through H). This constraint forces students to verify their work — if two expressions simplify to the same answer, something is wrong. The activity also reveals common patterns: tan²θ − sec²θ always equals −1 (from the Pythagorean identity rearranged), and (sin θ − cos θ)² + (sin θ + cos θ)² always equals 2 (expanding both squares gives sin²θ − 2 sin θ cos θ + cos²θ + sin²θ + 2 sin θ cos θ + cos²θ = 2(sin²θ + cos²θ) = 2).

## Lesson answers

Use these answers only for [Version 5](../modules/unit-03-trigonometric-polar/lesson-3-12/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Problem 1.** Use $\cos^2\theta=1-\sin^2\theta=1-9/25=16/25$. The square has the same value in both possible quadrants.

**Problem 2.** Replace $1-\cos^2 x$ with $\sin^2 x$. Then $\sin^2 x/\cos^2 x=\tan^2 x$ for $\cos x\ne0$.

**Problem 3.** The square expands to $\sin^2 x+2\sin x\cos x+\cos^2 x$. The two squares sum to 1. The result is $1+2\sin x\cos x=1+\sin(2x)$ for all real $x$.

**Problem 4.** The identity gives $1-2\sin^2 x=-\sin x$. Factor to get $(2\sin x+1)(\sin x-1)=0$. The values $-1/2$ and $1$ give $x=7\pi/6,11\pi/6$ and $x=\pi/2$, respectively. Substitution gives $1/2$ on both sides for the first two angles and $-1$ for the last angle.

## Independent Practice Key

**Problem 1.** For $g$, $\tan x\sec x=\sin x/\cos^2 x=\sin x/(1-\sin^2 x)$ with $\cos x\ne0$. For $h$, $(1-\sin^2 x)/\sin^2 x=\cos^2 x/\sin^2 x=\cot^2 x$ with $\sin x\ne0$. For $f$, $(\sec^2 x-1)/\sin^2 x=\tan^2 x/\sin^2 x=1/\cos^2 x=\sec^2 x$. Keep both restrictions $\sin x\ne0$ and $\cos x\ne0$.

**Problem 2.** **(a)** $\cot^2\theta-\csc^2\theta=-1$ since $\csc^2\theta=1+\cot^2\theta$. Require $\sin\theta\ne0$. **(b)** The cross terms cancel. The sum is $2(\sin^2\theta+\cos^2\theta)=2$ for all real $\theta$. **(c)** $\tan^2\theta/(1+\tan^2\theta)=\tan^2\theta/\sec^2\theta=\sin^2\theta$. Keep $\cos\theta\ne0$.

**Problem 3.** Apply the cosine sum identity. The result is $\cos(\pi/8+\pi/16)=\cos(3\pi/16)$.

**Problem 4.**

- **(a)** Both sides exist on the full interval. Substitute $2\cos^2 x-1=\cos x$. Factor to get $(2\cos x+1)(\cos x-1)=0$. Thus $\cos x=-1/2$ or $\cos x=1$. The solutions are $0,2\pi/3,4\pi/3$. Both sides equal $1$ at zero and $-1/2$ at the other two angles. Exclude $2\pi$.
- **(b)** Require $\sin x\ne0$ and $\cos x\ne0$. Exclude $0,\pi/2,\pi,3\pi/2$. On the remaining domain, the product equals $1/\cos x$. The equation requires $\cos x=1$. The only candidate in the interval is zero. The original cosecant is undefined there. The equation has no solution.

**Problem 5.** For (a), the sine sum identity gives $\sin(5x+2x)=\sin(7x)$. For (b), the cosine sum identity gives $\cos(4x+x)=\cos(5x)$. Check the sign between the products in each identity.

## Exit Ticket Key

Factor out 3. Then $3(\sec^2\theta-\tan^2\theta)=3$. The domain excludes $\theta=\pi/2+k\pi$ for integers $k$ because $\cos\theta$ must be nonzero. The identity $2\sin u\cos u=\sin(2u)$ gives $\sin(\pi/5)$.

## Prerequisite check

If the student accepts $x=0$ for $f$ in Independent Practice Problem 1, check how the student retains a restriction after cancellation.

- **Check.** Simplify $(u-2)/(u-2)$. The answer is 1 only when $u\ne2$. At 2 the original denominator is zero.
- **Model.** In $\sin t\cos t/\sin t$, record $\sin t\ne0$ first. Then cancel $\sin t$ to get $\cos t$ on that domain.
- **Retry.** Simplify $\cot t/\cos t$. Use $(\cos t/\sin t)/\cos t=\csc t$. Retain $\sin t\ne0$ and $\cos t\ne0$.
- **Return.** Repeat Independent Practice Problem 1 for $f$. Ask the student to list the exclusions before cancelling.
