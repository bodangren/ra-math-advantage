# Topic 3.9: Inverse Trigonometric Functions

## CED Identity

- Unit: 3
- Unit title: Trigonometric and Polar Functions
- AP Exam status: `assessed-on-ap-exam`
- CED topic ID: `3.9`
- Learning-objective family: `3.9.A`
- Essential-knowledge family: `3.9.A.*`
- Suggested skills: `1.C`, `2.B`

## Source References

- [College Board AP Precalculus Course and Exam Description (CED), Fall 2026, page 93](https://apcentral.collegeboard.org/sites/default/files/pdf/ap-precalculus-course-and-exam-description.pdf#page=100)
- [Local CED topic index](../source/college-board/ced-topic-index.json)
- [CED clarifications and corrections](../source/college-board/clarification-guidance.md)
- [Passwater Unit 3 notes, Topic 3.9](../source/passwater/unit-3.md#topic-39-inverse-trigonometric-functions)
- [Student lesson and diagrams](../modules/unit-03-trigonometric-polar/lesson-3-9/lesson.md)

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 3.9.A: Construct analytical and graphical representations of the inverse of the sine, cosine, and tangent functions over a restricted domain. Use **Example 1**. Check **Problem 1** in Independent Practice.

## CED Essential Knowledge

- EK 3.9.A.1: Exchange inputs and outputs. Each inverse accepts values from the range of the corresponding function. The output here is an angle in radians.
- EK 3.9.A.2: Arcsine, arccosine, and arctangent also use the notation $\sin^{-1}$, $\cos^{-1}$, and $\tan^{-1}$. Periodicity makes the original functions repeat values. Choose a one-to-one branch before inversion.
- EK 3.9.A.3: Restrict sine to $[-\pi/2,\pi/2]$, cosine to $[0,\pi]$, and tangent to $(-\pi/2,\pi/2)$. These angle intervals become the inverse ranges.

## Passwater Scaffolding Notes

Use the reference triangle from the notes for $\sin(\arccos(3/5))$.
Use Worksheet A for further evaluation and composition.
Use the three drawings in the lesson to assess construction.
A correct value at one input gives only one point.

## Explore and Worked Example Key

Both $\pi/6$ and $5\pi/6$ have sine $1/2$.
The exchanged points have the same first coordinate and different second coordinates.
Only $\pi/6$ is in the chosen sine domain.

Use the plotted examples in the lesson.
Ask students to trace a point across $y=x$ with the same scale on both axes.
Check both the rule and the graph against these features.

| Inverse rule | Domain | Range | Graph features |
| --- | --- | --- | --- |
| $y=\arcsin x$ | $[-1,1]$ | $[-\pi/2,\pi/2]$ | Increases from $(-1,-\pi/2)$ through $(0,0)$ to $(1,\pi/2)$. Include both ends. |
| $y=\arccos x$ | $[-1,1]$ | $[0,\pi]$ | Decreases from $(-1,\pi)$ through $(0,\pi/2)$ to $(1,0)$. Include both ends. |
| $y=\arctan x$ | All real numbers | $(-\pi/2,\pi/2)$ | Increases through $(0,0)$. Approaches $y=-\pi/2$ on the left and $y=\pi/2$ on the right. |

## App-Build Notes

- The lesson uses written responses for teacher review. Students show all three paper drawings to the teacher. The response field accepts text.
- Check each graph separately. Require a labeled curve, corresponding points, direction, and correct endpoints or asymptotes. A list of values alone gives insufficient evidence.
- The worked and guided drafts use the componentKey `lesson-written-response`. The planned quiz can check values only. It cannot assess a drawing.
- Independent Practice needs about 35 minutes. Assign one graph pair in class. Assign the other two pairs as homework.
- Learn also shows an angle outside the chosen branch and the inverse of a shifted function. The two skill checks use these ideas.
- Use this as a no-calculator classroom task. The graph check supports skills 1.C and 2.B.

## Lesson answers

Use these answers only for [Version 4](../modules/unit-03-trigonometric-polar/lesson-3-9/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

1. Sine gives $(\pi/6,1/2)$. Its reflection is $(1/2,\pi/6)$. Check the two closed endpoints in the table.
2. Cosine gives $(\pi/3,1/2)$. Its reflection is $(1/2,\pi/3)$. The left endpoint has height $\pi$. The right endpoint has height zero.
3. Tangent gives $(\pi/3,\sqrt{3})$. Its reflection is $(\sqrt{3},\pi/3)$. Reflect $x=\pm\pi/2$ to $y=\pm\pi/2$. Neither limiting angle gives a defined tangent. The inverse has no endpoints.

## Independent Practice Key

**Problem 1.** Inspect each drawing. Check the restricted original, the coordinate exchange, and the inverse rule.
Use the table for intervals, direction, and endpoints or asymptotes.
The following pairs check the three new inputs.

- Sine maps $-\pi/3$ to $-\sqrt{3}/2$. The inverse graph contains $(-\sqrt{3}/2,-\pi/3)$.
- Cosine maps $5\pi/6$ to $-\sqrt{3}/2$. The inverse graph contains $(-\sqrt{3}/2,5\pi/6)$.
- Tangent maps $-\pi/6$ to $-1/\sqrt{3}$. The inverse graph contains $(-1/\sqrt{3},-\pi/6)$.

Require two other correct pairs per graph. Accept any points on the chosen branches.
For example, use both endpoints for sine and cosine.
For tangent, use the origin and $(\pi/4,1)$ with its reflection $(1,\pi/4)$.
Exchanging coordinates preserves the direction of a strictly increasing or decreasing function.

**Problem 2.** The point is $(-x,|y|)$.
The cosine fixes the first coordinate at $-x$.
The unit circle gives a second coordinate with square $1-x^2=y^2$.
The range $[0,\pi]$ puts the point on the upper semicircle, including its ends.
Choose the nonnegative coordinate $|y|$.
For $(3/5,-4/5)$ the point is $(-3/5,4/5)$.
Reflecting across the horizontal axis alone would preserve the first coordinate.

**Problem 3.** Let $\theta=\arcsin(2/3)$.
The positive input puts $\theta$ in the first quadrant of the principal interval.
The adjacent side of the reference triangle is $\sqrt{3^2-2^2}=\sqrt{5}$.
Thus $\cos\theta=\sqrt{5}/3$.

## Exit Ticket Key

Only the inverse sine graph contains $(1,\pi/2)$.
Inverse tangent approaches $\pi/2$ from below as its input grows without bound.
Sine never reaches 2, so $\arcsin(2)$ has no real value.

## Prerequisite check

- If an inverse fails the vertical line test, check the original restriction. Remove any repeated branch. Ask for a new inverse cosine sketch through $(\sqrt{2}/2,\pi/4)$.
- If a student closes a tangent endpoint, ask whether $\tan(\pi/2)$ exists. Have the student redraw both asymptotes and mark $(-\sqrt{3},-\pi/3)$ on the inverse.
- If a student exchanges the restriction and the inverse domain, use $\sin(-\pi/4)=-\sqrt{2}/2$. Ask for both points and the two input intervals. Check $(-\sqrt{2}/2,-\pi/4)$ on the inverse.

- **Check.** Find the range of tangent on $(-\pi/2,\pi/2)$. It takes every real value. Neither endpoint belongs to the input interval.
- **Model.** Exchange the coordinates of $(\pi/4,1)$ to get $(1,\pi/4)$. Exchange the vertical asymptotes for horizontal asymptotes.
- **Retry.** Does the inverse tangent graph contain $(\sqrt{3},\pi/2)$? Its output at $\sqrt{3}$ is $\pi/3$. The limiting angle $\pi/2$ is excluded.
- **Return.** Repeat the exit ticket. Ask which graph contains the endpoint. Require the limit and the domain explanation.
