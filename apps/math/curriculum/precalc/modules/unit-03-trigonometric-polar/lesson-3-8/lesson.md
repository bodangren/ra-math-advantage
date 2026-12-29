# Lesson 3-8 — The Tangent Function

Unit: 3
Topic: 3.8
AP Exam: assessed-on-ap-exam

## Explore

### Section: text

Recall that $\tan \theta = \sin \theta / \cos \theta$ and also $\tan \theta$ equals the slope of the terminal ray. As $\theta$ increases from $0$ toward $\pi/2$, what happens to the slope of the terminal ray? What happens as $\theta$ passes through $\pi/2$?

Trace the slope of the terminal ray for one full revolution from $0$ to $2\pi$. The pattern you discover is the graph of the tangent function — and it looks very different from sine and cosine.

## Vocabulary

### Section: text

- **Tangent function**: Defined as $\tan \theta = \sin \theta / \cos \theta$, or equivalently the slope of the terminal ray. Range: all real numbers.
- **Vertical asymptote**: The line $x=a$ is a vertical asymptote if $f(x)$ approaches $+\infty$ or $-\infty$ as $x$ approaches $a$ from at least one side. For $\tan \theta$, vertical asymptotes occur at $\theta = \pi/2 + k\pi$ where $\cos \theta = 0$.
- **Period of tangent**: The least positive period is $\pi$. A half turn reverses both coordinates and preserves the slope. A full turn of $2\pi$ also preserves the slope.

## Learn

### Section: text

The tangent function $\tan \theta = \sin \theta / \cos \theta$ has fundamentally different behavior from sine and cosine:

- **Domain**: All real numbers except $\theta = \pi/2 + k\pi$ (where $\cos \theta = 0$).
- **Range**: All real numbers — tangent is unbounded, so it has **no amplitude** in the traditional sense.
- **Least positive period**: $\pi$. The graph repeats after a half turn. The first positive zero is $\pi$, so no smaller positive shift can repeat the graph.
- **Vertical asymptotes**: At $\theta = \pi/2 + k\pi$ for every integer $k$.

Between consecutive asymptotes, the tangent function increases. On $(-\pi/2,\pi/2)$, its values approach $-\infty$ near the left endpoint and $+\infty$ near the right endpoint. The graph passes through $(0,0)$. The function has no value at either endpoint. The branch is concave down to the left of its center and concave up to the right of its center.

**Transformed tangent.** Use $f(\theta)=a\tan(b(\theta-c))+d$ with $a\ne0$ and $b\ne0$.
- Vertical stretch by $|a|$ (no amplitude — the range is still all reals)
- If $a<0$ and $b>0$, each branch decreases. For example, $y=-\tan\theta$ falls through $(-\pi/4,1)$, $(0,0)$ and $(\pi/4,-1)$.
- Period = $\pi/|b|$
- Phase shift of $c$ units
- Vertical translation by $d$. Each branch crosses $y=d$ halfway between its asymptotes.

**Exact values** derive from $\tan \theta = \sin \theta / \cos \theta$:
$\tan(\pi/6) = \frac{\sqrt{3}}{3}$, $\tan(\pi/4) = 1$, $\tan(\pi/3) = \sqrt{3}$, $\tan(\pi/2) = \text{undefined}$

## Worked Example

### Section: text

**Example 1:** Find the period of $h(x) = 7\tan(3x) - 4$.

**Solution:** Period = $\pi/|b| = \pi/3$.

**Example 2:** Find the vertical asymptotes of $j(\theta) = \tan(2\theta)$.

**Solution:** Asymptotes occur where $2\theta = \pi/2 + k\pi$, so $\theta = \pi/4 + k\pi/2$. The asymptotes are at $\ldots, -\pi/4, \pi/4, 3\pi/4, 5\pi/4, \ldots$

**Example 3:** Find the vertical asymptotes of $g(\theta) = 2\tan(\theta - 1/3)$.

**Solution:** Start with the standard asymptotes at $\theta = \pi/2 + k\pi$, then shift right by $1/3$: $\theta = \pi/2 + k\pi + 1/3$.

**Example 4:** Find exact values: $\tan(5\pi/6)$, $\tan(4\pi/3)$, $\tan(7\pi/4)$.

**Solution:**
- $\tan(5\pi/6) = \sin(5\pi/6)/\cos(5\pi/6) = (1/2)/(-\sqrt{3}/2) = -\frac{\sqrt{3}}{3}$
- $\tan(4\pi/3) = \sin(4\pi/3)/\cos(4\pi/3) = (-\sqrt{3}/2)/(-1/2) = \sqrt{3}$
- $\tan(7\pi/4) = \sin(7\pi/4)/\cos(7\pi/4) = (-\sqrt{2}/2)/(\sqrt{2}/2) = -1$

**Example 5:** Use the unit circle to construct the tangent graph between $-\pi/2$ and $\pi/2$. Explain how to repeat this branch.

**Solution:** For the circle point $(x,y)$, the slope of the terminal ray is $y/x$ when $x\ne0$.

| Angle in radians | Circle point | Slope |
| --- | --- | --- |
| $-\pi/2$ | $(0,-1)$ | Undefined |
| $-\pi/4$ | $(\sqrt{2}/2,-\sqrt{2}/2)$ | $-1$ |
| $0$ | $(1,0)$ | $0$ |
| $\pi/4$ | $(\sqrt{2}/2,\sqrt{2}/2)$ | $1$ |
| $\pi/2$ | $(0,1)$ | Undefined |

Plot angle horizontally and slope vertically. At both ends, $x=0$. Draw vertical asymptotes there.
Inside this interval, $x$ is positive. As $x$ approaches zero, the slope approaches $-\infty$ near the left end and $+\infty$ near the right end.
Draw a smooth increasing curve through $(-\pi/4,-1),(0,0),(\pi/4,1)$.
A half turn changes $(x,y)$ to $(-x,-y)$ and preserves the slope. Repeat the branch every $\pi$ radians. Never connect branches across $\theta=\pi/2+k\pi$ for integer $k$.

![An increasing tangent branch crosses zero at angle zero. The slope is negative one at negative pi over four and one at pi over four. Dashed vertical lines mark the excluded angles.](/circle-tangent.svg)

**Example 6.** Describe $y=2\tan(3(x-1))+4$ using the graph of $y=\tan x$.

The factor 3 gives a horizontal compression to one third of the original width. Then shift right by 1. Double each output and shift up by 4. The center of one branch moves to $(1,4)$. The period is $\pi/3$. Its nearest asymptotes are $x=1-\pi/6$ and $x=1+\pi/6$.

## Guided Practice

### Section: text

**Problem 1:** Find the period and vertical asymptotes of $f(\theta) = 3\tan(2\theta - \pi)$.

**Hint:** Period = $\pi/2$. Asymptotes where $2\theta - \pi = \pi/2 + k\pi$.

**Problem 2:** Find $\tan(\pi/6)$, $\tan(\pi/4)$, and $\tan(\pi/3)$ using $\tan \theta = \sin \theta / \cos \theta$.

**Hint:** Use the known unit circle values for sine and cosine, then divide.

**Problem 3:** Explain why $\tan(3\pi/2)$ is undefined.

**Hint:** $\tan(3\pi/2) = \sin(3\pi/2)/\cos(3\pi/2) = (-1)/0$. Division by zero is undefined.

**Problem 4:** Find the unit circle point at $-3\pi/4$. Plot its slope on the tangent graph. Sketch the branch that contains this point. Label its zero and both asymptotes.

**Hint:** Which angle in the worked branch differs by a half turn?

## Independent Practice

### Section: text

**Problem 1:** Find the periods: (a) $f(\theta) = \tan(3\theta)$, (b) $g(\theta) = 5\tan(\theta/4) - 2$, (c) $h(\theta) = \tan(\pi\theta)$.

**Problem 2:** Find all vertical asymptotes on $[0, 2\pi]$: (a) $j(\theta) = \tan(2\theta)$, (b) $f(\theta) = \tan(\theta/2)$.

**Problem 3:** Find exact values without a calculator: $\tan(17\pi/6)$, $\tan(3\pi/4)$, $\tan(2\pi/3)$, $\tan(5\pi/3)$, $\tan(11\pi/6)$, $\tan(\pi)$.

**Problem 4:** Use unit circle coordinates to make a slope table at $3\pi/4,\pi,5\pi/4$. Draw the tangent graph on $(\pi/2,3\pi/2)$. Label both axes, the zero and both asymptotes. Explain the sign of the slope on each side of the zero. Describe the behavior near each end. Show your table and graph to your teacher.

**Problem 5.** Describe the transformations from $y=\tan\theta$ to $y=5\tan((\theta-\pi)/4)-2$. State the period. Find the two vertical asymptotes of the branch with center $(\pi,-2)$.

## Reflection

### Section: text

**Exit Ticket:** Find the period and all vertical asymptotes of $f(\theta)=2\tan(4\theta-\pi/3)+1$. Explain how you found them.

**Lesson Summary:** The least positive period of tangent is $\pi$. Its vertical asymptotes occur where $\cos \theta=0$. Its range is all real numbers. It has no amplitude. The tangent graph rises from $-\infty$ to $+\infty$ between consecutive asymptotes. Transformed tangent $a\tan(b(\theta - c)) + d$ has period $\pi/|b|$ and asymptotes shifted by $c$. Each branch crosses $y = d$ halfway between its asymptotes. Exact tangent values come from dividing known sine and cosine values.
