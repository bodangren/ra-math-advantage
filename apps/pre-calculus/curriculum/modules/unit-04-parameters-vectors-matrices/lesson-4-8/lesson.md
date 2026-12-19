# Lesson 4-8 — Vectors

Unit: 4
Topic: 4.8
AP Exam: not-assessed-on-ap-exam

## Explore

### Section: text

A hiker walks 3 miles east and 4 miles north. How far is she from the starting point? The direct distance is 5 miles — but the *displacement* is more than a number. It has both magnitude (5 miles) and direction (about 53° north of east). A **vector** captures both of these quantities in a single mathematical object.

## Vocabulary

### Section: text

- **Vector**: A quantity with both magnitude and direction, written as $\langle a, b\rangle$ (component form).
- **Component**: The individual entries $a$ and $b$ of $\langle a, b\rangle$. $a$ is the horizontal component; $b$ is the vertical.
- **Magnitude**: The length of the vector: $|\langle a, b\rangle| = \sqrt{a^2 + b^2}$.
- **Unit vector**: A vector with magnitude 1. The standard unit vectors are $\mathbf{i} = \langle 1, 0\rangle$ and $\mathbf{j} = \langle 0, 1\rangle$.
- **Direction angle**: Measure $\theta$ counterclockwise from the positive $x$-axis. Use $0° \leq \theta < 360°$. The zero vector has no direction.
- The **dot product** of two vectors is a number. Multiply the corresponding components. Then add the products.

## Learn

### Section: text

A **vector** $\mathbf{v} = \langle a, b\rangle$ has two components. Its **magnitude** is:

$$|\mathbf{v}| = \sqrt{a^2 + b^2}$$

**Find the direction angle in degrees**

For $a \ne 0$, first find $\alpha = \arctan\left(\frac{b}{a}\right)$ in degrees.

- If $a > 0$ and $b \geq 0$, use $\theta = \alpha$.
- If $a > 0$ and $b < 0$, use $\theta = \alpha + 360°$.
- If $a < 0$, use $\theta = \alpha + 180°$.
- If $a = 0$ and $b > 0$, use $\theta = 90°$.
- If $a = 0$ and $b < 0$, use $\theta = 270°$.

**Find the components**

For a vector with magnitude $r > 0$ and direction angle $\theta$, use $a = r\cos\theta$ and $b = r\sin\theta$. Check the signs. A leftward component is negative. A downward component is negative.

**Find the angle between two vectors**

Place their tails together. For two nonzero vectors, find $d = |\theta_1 - \theta_2|$. If $d \leq 180°$, use $d$. Otherwise, use $360° - d$. The angle between the vectors is undefined if either vector is the zero vector.

**Operations**:
- **Addition**: $\langle a_1, b_1\rangle + \langle a_2, b_2\rangle = \langle a_1 + a_2, b_1 + b_2\rangle$
- **Scalar multiplication**: $c \langle a, b\rangle = \langle ca, cb\rangle$
- **Subtraction**: $\mathbf{u} - \mathbf{v} = \mathbf{u} + (-\mathbf{v})$

**Geometric meaning**. Place vectors tip-to-tail to add them. Multiplying a vector by a scalar $c$ gives a vector. Its length is $|c|$ times the original length. A negative scalar reverses the direction of a nonzero vector.

**Calculate a dot product**

Let $\mathbf{u} = \langle a_1, b_1\rangle$ and $\mathbf{v} = \langle a_2, b_2\rangle$. Multiply the horizontal components. Add the product of the vertical components.

$$\mathbf{u}\cdot\mathbf{v} = a_1a_2 + b_1b_2$$

For two nonzero vectors, let $\phi$ be the angle between them, from $0°$ to $180°$. The dot product also satisfies

$$\mathbf{u}\cdot\mathbf{v} = |\mathbf{u}||\mathbf{v}|\cos\phi.$$

Divide by both magnitudes. Use the inverse cosine in degree mode to find $\phi$.

$$\phi = \arccos\left(\frac{\mathbf{u}\cdot\mathbf{v}}{|\mathbf{u}||\mathbf{v}|}\right)$$

Two nonzero vectors are perpendicular if and only if their dot product is zero. This follows from $\cos 90° = 0$. The zero vector has a dot product of zero with every vector. Its magnitude is zero, so the angle formula would divide by zero.

**Unit vector in the direction of a nonzero vector $\mathbf{v}$**: $\frac{\mathbf{v}}{|\mathbf{v}|}$ — same direction, magnitude 1.

## Worked Example

### Section: text

**Example 1:** Given $\mathbf{u} = \langle 3, -4\rangle$ and $\mathbf{v} = \langle -1, 7\rangle$:

**(a)** Find $\mathbf{u} + \mathbf{v}$:
$$\langle 3 + (-1), -4 + 7\rangle = \langle 2, 3\rangle$$

**(b)** Find $|\mathbf{u}|$:
$$\sqrt{3^2 + (-4)^2} = \sqrt{9 + 16} = \sqrt{25} = 5$$

**(c)** Find the unit vector in the direction of $\mathbf{v}$:
$$|\mathbf{v}| = \sqrt{(-1)^2 + 7^2} = \sqrt{50} = 5\sqrt{2}$$
$$\frac{\mathbf{v}}{|\mathbf{v}|} = \left\langle \frac{-1}{5\sqrt{2}}, \frac{7}{5\sqrt{2}}\right\rangle = \left\langle \frac{-\sqrt{2}}{10}, \frac{7\sqrt{2}}{10}\right\rangle$$

**(d)** Is $\mathbf{u}$ perpendicular to $\mathbf{w} = \langle 4, 3\rangle$?

Both vectors have length 5. Calculate $\mathbf{u}\cdot\mathbf{w} = 3(4) + (-4)(3) = 0$. Their angle is $90°$, so they are perpendicular.

**Example 2.** Two vectors each have magnitude 4. Their direction angles are $300°$ and $60°$. Find their components, their dot product, the angle between them and the magnitude of their sum.

- At $300°$, the vector points right and down. Calculate $4\cos 300° = 2$ and $4\sin 300° = -2\sqrt{3}$. The vector is $\langle 2, -2\sqrt{3}\rangle$.
- At $60°$, the vector points right and up. Calculate $4\cos 60° = 2$ and $4\sin 60° = 2\sqrt{3}$. The vector is $\langle 2, 2\sqrt{3}\rangle$.
- The dot product is $2(2) + (-2\sqrt{3})(2\sqrt{3}) = -8$.
- Divide by the product of the magnitudes. This gives $\cos\phi = \frac{-8}{4(4)} = -\frac{1}{2}$. Thus $\phi = \arccos(-1/2) = 120°$.
- Check the angle. The directions differ by $300° - 60° = 240°$. The smaller angle is $360° - 240° = 120°$.
- The sum is $\langle 4, 0\rangle$. Its magnitude is $\sqrt{4^2 + 0^2} = 4$.

## Guided Practice

### Section: text

**Problem 1:** Find $\mathbf{u} + \mathbf{v}$ and $|\mathbf{u} + \mathbf{v}|$ for $\mathbf{u} = \langle 5, 2\rangle$ and $\mathbf{v} = \langle -3, 4\rangle$.

**Hint:** Add components, then compute the magnitude of the result.

**Problem 2:** Find $3\mathbf{u} - 2\mathbf{v}$ for $\mathbf{u} = \langle 1, -1\rangle$ and $\mathbf{v} = \langle 4, 3\rangle$. Then find $\mathbf{u}\cdot\mathbf{v}$. Are the vectors perpendicular?

**Hint.** Multiply the corresponding components and add the two products. Check whether the sum is zero.

## Independent Practice

### Section: text

**Problem 1:** A displacement vector has magnitude 10 and direction angle $\theta = 60°$. Find its component form.

**Problem 2:** Find the magnitude and direction angle of $\langle -6, 8\rangle$.

**Problem 3.** Let $\mathbf{v} = \langle 3, -1\rangle$ and $\mathbf{w} = \langle 1, 3\rangle$. Find the unit vector in the direction of $\mathbf{v}$. Calculate $2\mathbf{v}$ and $\mathbf{v}\cdot\mathbf{w}$. Which product is a vector? Use the other product to decide whether the two vectors are perpendicular. Explain.

**Problem 4.** One vector has magnitude $4\sqrt{2}$ and direction angle $225°$. A second vector has magnitude 4 and direction angle $0°$. Find both vectors in component form. Show the products of the corresponding components. Use the dot product and cosine to find the angle between the vectors. Find the magnitude of their sum. Can you still find the angle if the second vector is the zero vector? Explain.

## Reflection

### Section: text

**Exit Ticket:** Find the magnitude of $\langle 7, -24\rangle$ and the direction angle.

**Lesson Summary.** A unit vector has length 1. Scalar multiplication gives a vector. A dot product gives a number. Use it to find the angle between two nonzero vectors or test whether they are perpendicular.
